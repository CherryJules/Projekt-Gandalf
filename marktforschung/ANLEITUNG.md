# Marktforschungs-Tool: Anleitung

Das Tool macht zwei Dinge und speichert das Ergebnis jeweils als Excel-Datei im Ordner `ergebnisse`:

| Befehl | Was es macht |
|---|---|
| `etsy` | Wertet aktive Etsy-Angebote zu deinen Suchbegriffen aus: Wie viel Konkurrenz gibt es, welche Preise sind typisch (Min/Median/Max), welche Angebote haben die meisten Favoriten, welche Tags benutzt die Konkurrenz? |
| `modelle` | Sucht Druckmodelle auf Thingiverse und sortiert sie nach Lizenz: Darfst du Drucke davon verkaufen (ja / eingeschränkt / nein / prüfen)? |

Beides läuft über die **offiziellen Schnittstellen (APIs)** von Etsy und Thingiverse, nicht über das Auslesen der Webseiten. Das ist erlaubt und wird nicht gesperrt.

---

## 1. Einmalig einrichten

**Python** ist auf deinem PC schon installiert (Befehl `py`). Die zwei nötigen Pakete installierst du einmal mit:

```powershell
py -m pip install requests openpyxl
```

### Etsy-Schlüssel holen (kostenlos)
1. Auf [developers.etsy.com](https://developers.etsy.com) mit deinem Etsy-Konto anmelden.
2. **„Your Apps“ → „Create a New App“**: Name z. B. „Marktforschung“, Beschreibung „Persönliche Marktanalyse“, Typ „Personal“ bzw. nur für mich.
3. Danach siehst du **Keystring** und **Shared Secret**. Die Freischaltung durch Etsy kann ein paar Tage dauern.

### Thingiverse-Token holen (kostenlos)
1. Auf [thingiverse.com](https://www.thingiverse.com) anmelden und **thingiverse.com/developers** öffnen.
2. **„Create an App“**, Typ **„Web App“** oder „Desktop App“.
3. Den **App Token** kopieren.

### Schlüssel eintragen
1. Die Datei `schluessel_vorlage.json` kopieren und die Kopie in **`schluessel.json`** umbenennen.
2. Die Platzhalter durch deine Schlüssel ersetzen.
3. ⚠️ **`schluessel.json` niemandem schicken und nirgends hochladen.** Das sind deine Zugangsdaten.

---

## 2. Benutzen

PowerShell im Ordner `marktforschung` öffnen (im Explorer in den Ordner gehen, in die Adresszeile `powershell` tippen, Enter).

**Etsy-Marktanalyse**, mehrere Suchbegriffe auf einmal:

```powershell
py marktforschung.py etsy "schlüsselanhänger personalisiert" "namensschild tür" "gridfinity"
```

Optionen:
- `--anzahl 300`: wie viele Angebote pro Begriff ausgewertet werden (Standard 200)
- `--land Germany`: nur Shops aus Deutschland

**Druckmodelle mit Verkaufslizenz finden.** Englische Begriffe finden deutlich mehr:

```powershell
py marktforschung.py modelle "keychain" "name sign" "headphone stand" --anzahl 60
```

Die Excel-Datei landet in `marktforschung\ergebnisse\`.

---

### Noch einfacher: per Doppelklick in die App
**`Modelle aktualisieren.cmd`** in diesem Ordner doppelklicken, Suchbegriffe eingeben, fertig. Die Modelle landen automatisch in der Druckwerk-App unter „Markt“. Die Thingiverse-Suche geht nur so (vom PC aus), weil Thingiverse Anfragen von GitHub-Servern blockiert.

---

## 3. Ergebnisse richtig lesen

**Etsy**
- **„Angebote gesamt“** zeigt die Konkurrenz. Interessant sind Begriffe mit *wenigen* Angeboten, deren Top-Angebote aber *viele Favoriten* haben: Es gibt Nachfrage, aber wenig Anbieter.
- Etsy gibt **keine Verkaufszahlen** über die API heraus. **Favoriten** sind der beste verfügbare Hinweis.
- Der **Median-Preis** ist der typische Marktpreis. Vergleiche ihn mit deiner Kalkulations-Tabelle: Kannst du bei diesem Preis noch gut verdienen?
- Die **häufigsten Tags** kannst du als Ideen für deine eigenen Angebote übernehmen.

**Modelle**
- Blatt **„Verkauf erlaubt“**: nur Modelle mit „ja“ oder „eingeschränkt“ (eingeschränkt heißt: Modell nicht verändern)
- Bei **Attribution-Lizenzen (CC BY)** musst du den Designer nennen, z. B. „Design: Name, Lizenz CC BY 4.0“ in der Artikelbeschreibung.
- **Immer vor dem Verkauf die Lizenz auf der Modellseite selbst prüfen.** Das Tool ist eine Vorauswahl, keine Rechtsberatung.
- Auch bei freier Lizenz gilt: **keine Marken, Logos oder Figuren**.

---

## Wenn etwas nicht klappt

| Meldung | Lösung |
|---|---|
| „Schlüssel fehlen“ | `schluessel.json` anlegen und ausfüllen (siehe Schritt 1) |
| „Etsy lehnt den Schlüssel ab (401/403)“ | App ist noch nicht freigeschaltet, oder Keystring/Secret falsch kopiert |
| „Thingiverse lehnt den Token ab“ | Token neu kopieren und auf Leerzeichen am Anfang/Ende achten |
| „Limit erreicht“ | Das Tool wartet automatisch. Bei Etsy sind ca. 5.000 Anfragen pro Tag erlaubt. |
| „No module named requests“ | `py -m pip install requests openpyxl` ausführen |

**Hinweis:** Die Thingiverse-Abfrage ist nach der bekannten API (Suche über `/search/<begriff>`, Details über `/things/<id>`) gebaut, aber noch nicht mit einem echten Token getestet. Falls sie beim ersten echten Lauf einen Fehler zeigt, schick mir die Meldung.
