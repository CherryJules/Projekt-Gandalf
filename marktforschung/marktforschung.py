"""
Marktforschung für den 3D-Druck-Verkauf.

  etsy     – wertet aktive Etsy-Angebote zu Suchbegriffen über die offizielle Etsy-API aus
             (Konkurrenz, Preise, beliebteste Angebote, häufige Tags).
  modelle  – sucht Druckmodelle auf Thingiverse über die offizielle API und sortiert sie
             nach Lizenz: Darf man Drucke davon verkaufen?

Ergebnis: eine Excel-Datei im Ordner "ergebnisse".
Schlüssel kommen aus schluessel.json (Vorlage: schluessel_vorlage.json) oder aus
Umgebungsvariablen ETSY_KEYSTRING, ETSY_SHARED_SECRET, THINGIVERSE_TOKEN.

Beispiele:
  py marktforschung.py etsy "schlüsselanhänger personalisiert" "namensschild tür"
  py marktforschung.py modelle "keychain" "gridfinity" --anzahl 60
"""
import argparse
import json
import os
import re
import statistics
import sys
import time
from collections import Counter
from datetime import datetime
from pathlib import Path

import requests
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment

HIER = Path(__file__).resolve().parent
ERGEBNISSE = HIER / "ergebnisse"
ETSY_URL = "https://api.etsy.com/v3/application/listings/active"
THINGIVERSE_URL = "https://api.thingiverse.com"
PAUSE = 0.3  # Sekunden zwischen Anfragen, schont die Rate-Limits


# ---------------------------------------------------------------- Schlüssel
def lade_schluessel():
    daten = {}
    datei = HIER / "schluessel.json"
    if datei.exists():
        daten = json.loads(datei.read_text(encoding="utf-8"))
    for name in ("ETSY_KEYSTRING", "ETSY_SHARED_SECRET", "THINGIVERSE_TOKEN"):
        if os.environ.get(name):
            daten[name] = os.environ[name]
    return daten


def abbruch(text):
    print(f"\nFehler: {text}\n", file=sys.stderr)
    sys.exit(1)


# ---------------------------------------------------------------- Excel-Helfer
F = "Arial"
KOPF = Font(name=F, bold=True, color="FFFFFF")
KOPF_FILL = PatternFill("solid", fgColor="404040")
NORMAL = Font(name=F)
LINK = Font(name=F, color="0563C1", underline="single")
EUR = '#,##0.00'


def schreibe_tabelle(ws, kopf, zeilen, breiten, link_spalte=None, formate=None):
    for j, h in enumerate(kopf, start=1):
        c = ws.cell(1, j, h)
        c.font, c.fill = KOPF, KOPF_FILL
        c.alignment = Alignment(wrap_text=True, vertical="center")
        ws.column_dimensions[c.column_letter].width = breiten[j - 1]
    for i, zeile in enumerate(zeilen, start=2):
        for j, wert in enumerate(zeile, start=1):
            c = ws.cell(i, j, wert)
            c.font = NORMAL
            if formate and j in formate:
                c.number_format = formate[j]
            if link_spalte == j and wert:
                c.hyperlink = wert
                c.font = LINK
    ws.freeze_panes = "A2"
    ws.auto_filter.ref = ws.dimensions


def speichere(wb, praefix):
    ERGEBNISSE.mkdir(exist_ok=True)
    pfad = ERGEBNISSE / f"{praefix}_{datetime.now():%Y-%m-%d_%H-%M}.xlsx"
    wb.save(pfad)
    return pfad


def json_zusammenfuehren(pfad, schluessel_liste, neue, schluessel_feld):
    """Neue Einträge in eine bestehende JSON-Datei der Web-App übernehmen.
    Gleiche Einträge (gleicher Suchbegriff bzw. Link) werden ersetzt, alte bleiben erhalten."""
    pfad = Path(pfad)
    pfad.parent.mkdir(parents=True, exist_ok=True)
    daten = {}
    if pfad.exists():
        try:
            daten = json.loads(pfad.read_text(encoding="utf-8"))
        except json.JSONDecodeError:
            daten = {}
    neu_keys = {e[schluessel_feld] for e in neue}
    alt = [e for e in daten.get(schluessel_liste, []) if e.get(schluessel_feld) not in neu_keys]
    daten[schluessel_liste] = neue + alt
    daten["aktualisiert"] = datetime.now().astimezone().isoformat(timespec="seconds")
    pfad.write_text(json.dumps(daten, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"Web-App-Daten aktualisiert: {pfad}")


def sicherer_blattname(text, vorhanden):
    name = re.sub(r"[\[\]\*\?/\\:]", "", text)[:28] or "Suche"
    basis, n = name, 2
    while name in vorhanden:
        name = f"{basis[:25]}_{n}"
        n += 1
    return name


# ---------------------------------------------------------------- Etsy
def etsy_suche(begriff, schluessel, anzahl, land=None):
    key = schluessel.get("ETSY_KEYSTRING")
    secret = schluessel.get("ETSY_SHARED_SECRET")
    if not key or not secret:
        abbruch("Etsy-Keystring und Shared Secret fehlen. Trag sie in schluessel.json ein (siehe ANLEITUNG.md).")
    kopf = {"x-api-key": f"{key}:{secret}"}
    angebote, gesamt, offset = [], 0, 0
    while len(angebote) < anzahl:
        params = {"keywords": begriff, "limit": min(100, anzahl - len(angebote)),
                  "offset": offset, "sort_on": "score"}
        if land:
            params["shop_location"] = land
        r = requests.get(ETSY_URL, headers=kopf, params=params, timeout=30)
        if r.status_code in (401, 403):
            abbruch(f"Etsy lehnt den Schlüssel ab ({r.status_code}): {r.text[:300]}")
        if r.status_code == 429:
            print("  Etsy-Limit erreicht, warte 10 Sekunden …")
            time.sleep(10)
            continue
        r.raise_for_status()
        daten = r.json()
        gesamt = daten.get("count", 0)
        neu = daten.get("results", [])
        angebote.extend(neu)
        offset += len(neu)
        if not neu or offset >= gesamt:
            break
        time.sleep(PAUSE)
    return gesamt, angebote


def preis(angebot):
    p = angebot.get("price") or {}
    try:
        return p["amount"] / p["divisor"], p.get("currency_code", "")
    except (KeyError, TypeError, ZeroDivisionError):
        return None, ""


def lauf_etsy(args):
    schluessel = lade_schluessel()
    wb = Workbook()
    uebersicht = wb.active
    uebersicht.title = "Übersicht"
    zeilen_ueb, fuer_app = [], []
    for begriff in args.begriffe:
        print(f"Etsy: suche '{begriff}' …")
        gesamt, angebote = etsy_suche(begriff, schluessel, args.anzahl, args.land)
        zeilen, preise_eur, tags = [], [], Counter()
        for a in angebote:
            betrag, waehrung = preis(a)
            if betrag is not None and waehrung == "EUR":
                preise_eur.append(betrag)
            tags.update(t.lower() for t in (a.get("tags") or []))
            zeilen.append([a.get("title", ""), betrag, waehrung, a.get("num_favorers", 0),
                           a.get("quantity"), ", ".join(a.get("tags") or []), a.get("url", "")])
        zeilen.sort(key=lambda z: z[3] or 0, reverse=True)
        ws = wb.create_sheet(sicherer_blattname(begriff, wb.sheetnames))
        schreibe_tabelle(ws, ["Titel", "Preis", "Währung", "Favoriten", "Bestand", "Tags", "Link"],
                         zeilen, [60, 10, 9, 10, 9, 60, 50], link_spalte=7, formate={2: EUR})
        top_tags = ", ".join(f"{t} ({n})" for t, n in tags.most_common(10))
        zeilen_ueb.append([
            begriff, gesamt, len(angebote), len(preise_eur),
            min(preise_eur) if preise_eur else None,
            statistics.median(preise_eur) if preise_eur else None,
            statistics.mean(preise_eur) if preise_eur else None,
            max(preise_eur) if preise_eur else None,
            top_tags,
        ])
        print(f"  {gesamt} Angebote insgesamt, {len(angebote)} ausgewertet.")
        rund = lambda v: round(v, 2) if v is not None else None
        fuer_app.append({
            "begriff": begriff, "gesamt": gesamt, "ausgewertet": len(angebote),
            "abgefragt": datetime.now().astimezone().isoformat(timespec="seconds"),
            "preis_min": rund(zeilen_ueb[-1][4]), "preis_median": rund(zeilen_ueb[-1][5]),
            "preis_mittel": rund(zeilen_ueb[-1][6]), "preis_max": rund(zeilen_ueb[-1][7]),
            "top_tags": tags.most_common(12),
            "top_angebote": [{"titel": z[0][:120], "preis": rund(z[1]), "waehrung": z[2],
                              "favoriten": z[3], "url": z[6]} for z in zeilen[:10]],
        })
    schreibe_tabelle(
        uebersicht,
        ["Suchbegriff", "Angebote gesamt (Konkurrenz)", "Ausgewertet", "davon in EUR",
         "Preis min (€)", "Preis Median (€)", "Preis Ø (€)", "Preis max (€)", "Häufigste Tags"],
        zeilen_ueb, [32, 16, 12, 12, 12, 14, 12, 12, 80],
        formate={5: EUR, 6: EUR, 7: EUR, 8: EUR})
    n = len(zeilen_ueb) + 3
    uebersicht.cell(n, 1, "So liest du das:").font = Font(name=F, bold=True)
    for i, t in enumerate([
        "Viele Angebote = viel Konkurrenz. Ein Begriff mit wenig Angeboten, aber Angeboten mit vielen Favoriten, ist interessant.",
        "Etsy gibt über die API keine Verkaufszahlen heraus. Favoriten sind der beste verfügbare Hinweis auf Beliebtheit.",
        "Preis-Statistik nur aus Angeboten in Euro. Der Median ist der 'typische' Preis, an dem du dich orientieren kannst.",
        "Die Tags der Konkurrenz sind gute Ideen für die Tags deiner eigenen Angebote.",
    ], start=1):
        uebersicht.cell(n + i, 1, t).font = Font(name=F, italic=True)
    pfad = speichere(wb, "etsy")
    print(f"\nFertig: {pfad}")
    if args.json:
        json_zusammenfuehren(Path(args.json) / "etsy.json", "begriffe", fuer_app, "begriff")


# ---------------------------------------------------------------- Thingiverse
MARKEN = re.compile(
    r"pok[eé]mon|pikachu|nintendo|mario|zelda|marvel|avengers|spider-?man|batman|dc comics|disney|"
    r"mickey|star ?wars|mandalorian|harry potter|hogwarts|lego|minecraft|fortnite|hello kitty|"
    r"sonic|transformers|warhammer|naruto|one piece|dragon ?ball|stranger things|game of thrones|"
    r"ferrari|porsche|bmw|mercedes|audi|tesla|apple|nike|adidas|fc bayern|bvb|real madrid", re.I)


def bewerte_lizenz(lizenz, name=""):
    """Gibt (Verkauf erlaubt?, Hinweis) zurück."""
    erlaubt, hinweis = _lizenz(lizenz)
    treffer = MARKEN.search(name or "")
    if treffer and erlaubt in ("ja", "eingeschränkt"):
        return "prüfen", (f"Lizenz erlaubt Verkauf, aber '{treffer.group(0)}' ist vermutlich eine geschützte Marke "
                          f"oder Figur: nicht verkaufen.")
    return erlaubt, hinweis


def _lizenz(lizenz):
    l = (lizenz or "").lower()
    if not l:
        return "prüfen", "Keine Lizenz angegeben: auf der Modellseite nachsehen oder Designer fragen."
    if "non-commercial" in l or "noncommercial" in l or re.search(r"\bnc\b", l):
        return "nein", "Nicht-kommerziell: Verkauf von Drucken nicht erlaubt (außer mit Extra-Lizenz vom Designer)."
    if "no derivative" in l or re.search(r"\bnd\b", l):
        return "eingeschränkt", "Verkauf erlaubt, aber Modell nicht verändern. Designer namentlich nennen."
    if "public domain" in l or "cc0" in l:
        return "ja", "Gemeinfrei: Verkauf erlaubt, keine Namensnennung nötig."
    if "attribution" in l or "gpl" in l or "bsd" in l or "creative commons" in l:
        return "ja", "Verkauf erlaubt. Designer und Lizenz nennen (z. B. in der Artikelbeschreibung)."
    return "prüfen", "Unbekannte Lizenz: auf der Modellseite nachlesen."


def tv_get(pfad, token, params=None):
    for _ in range(3):
        r = requests.get(f"{THINGIVERSE_URL}{pfad}", params=params,
                         headers={"Authorization": f"Bearer {token}"}, timeout=30)
        if r.status_code == 429:
            print("  Thingiverse-Limit erreicht, warte 10 Sekunden …")
            time.sleep(10)
            continue
        if r.status_code in (401, 403):
            antwort = " ".join(r.text[:300].split())
            abbruch(f"Thingiverse lehnt die Anfrage ab ({r.status_code}, Server: {r.headers.get('server')}). "
                    f"Antwort: {antwort}")
        r.raise_for_status()
        return r.json()
    abbruch("Thingiverse antwortet dauerhaft mit 'zu viele Anfragen'. Später erneut versuchen.")


def lauf_modelle(args):
    token = lade_schluessel().get("THINGIVERSE_TOKEN")
    if not token:
        abbruch("THINGIVERSE_TOKEN fehlt. Trag ihn in schluessel.json ein (siehe ANLEITUNG.md).")
    wb = Workbook()
    alle = wb.active
    alle.title = "Verkauf erlaubt"
    gesammelt = []
    for begriff in args.begriffe:
        print(f"Thingiverse: suche '{begriff}' …")
        treffer, seite = [], 1
        while len(treffer) < args.anzahl:
            daten = tv_get(f"/search/{requests.utils.quote(begriff)}",
                           token, {"type": "things", "page": seite, "per_page": 30, "sort": "popular"})
            hits = daten.get("hits", daten if isinstance(daten, list) else [])
            if not hits:
                break
            treffer.extend(hits)
            seite += 1
            time.sleep(PAUSE)
        treffer = treffer[:args.anzahl]
        for i, t in enumerate(treffer, start=1):
            lizenz = t.get("license")
            if not lizenz:  # Lizenz steht ggf. nur in den Details
                details = tv_get(f"/things/{t['id']}", token)
                lizenz = details.get("license")
                t = {**t, **details}
                time.sleep(PAUSE)
            erlaubt, hinweis = bewerte_lizenz(lizenz, t.get("name", ""))
            gesammelt.append([begriff, t.get("name", ""), erlaubt, lizenz or "", hinweis,
                              t.get("like_count"), t.get("collect_count"),
                              (t.get("creator") or {}).get("name", ""), t.get("public_url", "")])
            print(f"  {i}/{len(treffer)}", end="\r")
        print(f"  {len(treffer)} Modelle geprüft.          ")
    gesammelt.sort(key=lambda z: z[5] or 0, reverse=True)
    kopf = ["Suchbegriff", "Modell", "Verkauf erlaubt?", "Lizenz", "Was bedeutet das?",
            "Likes", "Sammlungen", "Designer", "Link"]
    breiten = [22, 45, 14, 40, 70, 8, 11, 20, 50]
    schreibe_tabelle(alle, kopf, [z for z in gesammelt if z[2] in ("ja", "eingeschränkt")],
                     breiten, link_spalte=9)
    rest = wb.create_sheet("Alle Ergebnisse")
    schreibe_tabelle(rest, kopf, gesammelt, breiten, link_spalte=9)
    hinweis = wb.create_sheet("Wichtig")
    for i, t in enumerate([
        "Diese Liste ist eine Vorauswahl, keine Rechtsberatung.",
        "Prüfe vor dem Verkauf immer die Lizenz direkt auf der Modellseite: Designer ändern Lizenzen manchmal.",
        "Bei 'Attribution'-Lizenzen musst du den Designer nennen, z. B. 'Design: <Name>, Lizenz CC BY 4.0' in der Beschreibung.",
        "Auch bei freier Lizenz: keine Marken, Logos oder Figuren (z. B. Pokémon, Vereinswappen) verkaufen.",
        "Viele Designer verkaufen günstige kommerzielle Lizenzen, z. B. über Patreon oder Cults3D. Das lohnt sich bei NC-Modellen.",
    ], start=1):
        hinweis.cell(i, 1, t).font = NORMAL
    hinweis.column_dimensions["A"].width = 120
    pfad = speichere(wb, "modelle")
    print(f"\nFertig: {pfad}")
    if args.json:
        fuer_app = [{"suchbegriff": z[0], "name": z[1], "verkauf": z[2], "lizenz": z[3], "hinweis": z[4],
                     "likes": z[5], "sammlungen": z[6], "designer": z[7], "url": z[8]}
                    for z in gesammelt if z[8]]
        json_zusammenfuehren(Path(args.json) / "modelle.json", "modelle", fuer_app, "url")


# ---------------------------------------------------------------- Start
def main():
    p = argparse.ArgumentParser(description="Marktforschung für den 3D-Druck-Verkauf")
    sub = p.add_subparsers(dest="modus", required=True)
    e = sub.add_parser("etsy", help="Etsy-Angebote zu Suchbegriffen auswerten")
    e.add_argument("begriffe", nargs="+", help="Suchbegriffe, mehrere Wörter in Anführungszeichen")
    e.add_argument("--anzahl", type=int, default=200, help="Angebote pro Begriff (Standard 200)")
    e.add_argument("--land", help="Nur Shops aus diesem Land, z. B. Germany")
    m = sub.add_parser("modelle", help="Druckmodelle mit Verkaufslizenz auf Thingiverse finden")
    m.add_argument("begriffe", nargs="+", help="Suchbegriffe (englisch findet mehr, z. B. keychain)")
    m.add_argument("--anzahl", type=int, default=60, help="Modelle pro Begriff (Standard 60)")
    for unter in (e, m):
        unter.add_argument("--json", metavar="ORDNER",
                           help="Ergebnisse zusätzlich für die Web-App in ORDNER (z. B. data) speichern")
    args = p.parse_args()
    # Erlaubt auch "begriff1, begriff2" als ein einziges Argument
    args.begriffe = [t.strip() for b in args.begriffe for t in b.split(",") if t.strip()]
    if not args.begriffe:
        abbruch("Bitte mindestens einen Suchbegriff angeben.")
    try:
        lauf_etsy(args) if args.modus == "etsy" else lauf_modelle(args)
    except requests.RequestException as fehler:
        abbruch(f"Verbindungsproblem: {fehler}")


if __name__ == "__main__":
    main()
