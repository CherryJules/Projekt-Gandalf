# Druckwerk – 3D-Druck-Business-App

Web-App für den Verkauf von 3D-Drucken (Bambu Lab A1 + AMS Lite). Läuft im Browser auf Handy und PC und kann wie eine App installiert werden.

**App öffnen:** https://cherryjules.github.io/Projekt-Gandalf/

| Bereich | Was es macht |
|---|---|
| **Kalkulator** | Selbstkosten (Filament, Abfall, Strom, Verschleiß, Verpackung), Plattformgebühren, Gewinn, Marge, empfohlener Preis und Mindestpreis |
| **Produkte** | Gespeicherte Kalkulationen |
| **Verkäufe** | Verkaufs-Tagebuch mit Umsatz, Gewinn, CSV-Export und Hinweisen zu Finanzamt-Grenzen (DAC7, Kleinunternehmer) |
| **Markt** | Ergebnisse der Marktforschung: Etsy-Preise und -Konkurrenz, Druckmodelle mit Verkaufslizenz |
| **Anleitung** | Erster zweifarbiger Namens-Schlüsselanhänger mit Tinkercad und Bambu Studio |
| **Einstellungen** | Filament-, Strompreis, Gebühren, Sicherung herunterladen und laden |

**Deine Produkte und Verkäufe werden nur im Browser deines Geräts gespeichert**, nie auf GitHub. Nutz „Sicherung herunterladen“ unter Einstellungen, um sie aufs Handy oder einen anderen PC mitzunehmen.

---

## Als App aufs Handy

### Android-App (APK)
1. Auf dem Handy **https://github.com/CherryJules/Projekt-Gandalf/releases/latest** öffnen.
2. **Druckwerk.apk** herunterladen und öffnen.
3. Beim ersten Mal fragt Android, ob der Browser Apps installieren darf: **„Aus dieser Quelle zulassen“**.
4. Updates: Neue APK genauso herunterladen und darüber installieren. Deine Daten bleiben erhalten.

Die APK wird bei jeder Änderung an der App automatisch neu gebaut (`.github/workflows/android.yml`, Capacitor). Signiert wird sie mit dem Schlüssel aus den Secrets `ANDROID_KEYSTORE_BASE64` und `ANDROID_KEYSTORE_PASSWORD`. Diesen Schlüssel nicht verlieren, sonst gehen Updates nur noch nach Deinstallation.

### Ohne APK (Web-App)
- **Android (Chrome):** App-Link öffnen → Menü ⋮ → **„App installieren“** bzw. „Zum Startbildschirm hinzufügen“
- **iPhone (Safari):** App-Link öffnen → Teilen-Symbol → **„Zum Home-Bildschirm“**

Achtung: Web-App und APK speichern ihre Daten getrennt. Mit „Sicherung herunterladen“ und „Sicherung laden“ überträgst du sie.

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
3. Nach 1–3 Minuten stehen die Ergebnisse in der App unter **Markt**. Die ausführliche Excel-Datei findest du im Workflow-Lauf unter **Artifacts**.

---

## Weitere Dateien
- [Kalkulation_3D-Druck.xlsx](Kalkulation_3D-Druck.xlsx): dieselbe Kalkulation als Excel-Datei
- [Anleitung_Schluesselanhaenger.md](Anleitung_Schluesselanhaenger.md): die Anleitung als Text
- [marktforschung/](marktforschung/): das Python-Tool, läuft auch lokal am PC

## Technik
Reines HTML/CSS/JavaScript ohne Build-Schritt, veröffentlicht über GitHub Pages (`.github/workflows/pages.yml`). Die Marktforschung läuft als GitHub Action (`.github/workflows/marktforschung.yml`), schreibt `data/*.json` und veröffentlicht die App neu.

Gebühren und Preise in der App sind Schätzungen (Stand Dezember 2026). Die Lizenz-Einordnung der Modelle ist eine Vorauswahl und keine Rechtsberatung.
