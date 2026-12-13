# Projekt-Gandalf – Marktforschung für den 3D-Druck

**Die App Druckwerk ist am 13.12.2026 umgezogen.** Sie läuft jetzt nur noch privat als Bereich „3D-Druck“ in der
Studio-Verwaltung (Kalkulator, Produkte, Filamente, Verkäufe, Markt, Anleitung, Einstellungen). Die frühere
öffentliche Web-App und die Android-App gibt es nicht mehr; die Adresse https://cherryjules.github.io/Projekt-Gandalf/
zeigt nur noch einen Hinweis.

Dieses Repository liefert weiter die **Marktdaten**: Etsy-Preise und -Konkurrenz sowie Druckmodelle mit Verkaufslizenz.
Sie liegen in `data/*.json`, werden über GitHub Pages bereitgestellt und von Druckwerk unter **Markt** angezeigt.

---

## Marktforschung starten

### Einmalig: Schlüssel hinterlegen
Die Zugangsdaten liegen verschlüsselt als **GitHub-Secrets** im Repository. Niemand sonst sieht sie, auch nicht im Code.

1. Kostenlose Schlüssel holen (Anleitung in [marktforschung/ANLEITUNG.md](marktforschung/ANLEITUNG.md)):
   - Etsy: **Keystring** und **Shared Secret** von developers.etsy.com
   - Thingiverse: **App Token** von thingiverse.com/developers
2. Auf GitHub: Repository → **Settings → Secrets and variables → Actions → New repository secret**, und diese drei anlegen:
   - `ETSY_KEYSTRING`
   - `ETSY_SHARED_SECRET`
   - `THINGIVERSE_TOKEN`

### Jedes Mal
**Druckmodelle (Thingiverse)** laufen am PC, weil Thingiverse Anfragen von GitHub-Servern blockiert:
im Projektordner **`marktforschung\Modelle aktualisieren.cmd`** doppelklicken, Suchbegriffe eingeben und fertig. Die Datei lädt die Ergebnisse automatisch zu GitHub hoch. Voraussetzung ist `marktforschung\schluessel.json` mit deinem Token.

**Etsy** läuft auf GitHub:

1. Repository → **Actions → Marktforschung → Run workflow**
2. Modus wählen (`etsy` oder `modelle`) und die Suchbegriffe mit Komma getrennt eintragen
3. Nach 1–3 Minuten stehen die Ergebnisse in Druckwerk (Studio-Verwaltung) unter **Markt**. Die ausführliche Excel-Datei findest du im Workflow-Lauf unter **Artifacts**.

---

## Weitere Dateien
- [Kalkulation_3D-Druck.xlsx](Kalkulation_3D-Druck.xlsx): die ursprüngliche Kalkulation als Excel-Datei
- [Anleitung_Schluesselanhaenger.md](Anleitung_Schluesselanhaenger.md): Anleitung für den ersten Namens-Schlüsselanhänger
- [marktforschung/](marktforschung/): das Python-Tool, läuft auch lokal am PC

## Technik
Die Marktforschung läuft als GitHub Action (`.github/workflows/marktforschung.yml`) bzw. am PC, schreibt `data/*.json`
und veröffentlicht sie über GitHub Pages (`.github/workflows/pages.yml`). Die Lizenz-Einordnung der Modelle ist eine
Vorauswahl und keine Rechtsberatung.
