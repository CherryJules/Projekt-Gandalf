# Dein erster zweifarbiger Namens-Schlüsselanhänger

**Bambu Lab A1 + AMS Lite · Tinkercad · Bambu Studio**

Ziel: ein Anhänger mit erhabenem Namen in einer zweiten Farbe, z. B. weiße Schrift auf schwarzem Grund. Zeitaufwand beim ersten Mal ca. 30–45 Minuten, danach ca. 5 Minuten pro neuem Namen.

---

## Teil 1: Design in Tinkercad

1. **Account anlegen:** Auf [tinkercad.com](https://www.tinkercad.com) kostenlos registrieren, dann **„Erstellen“ → „3D-Design“**.

2. **Grundplatte**
   - Ziehe aus der rechten Leiste (Grundformen) einen **Quader** auf die Arbeitsebene.
   - Klicke ihn an und stelle die Maße ein: **Länge 60 mm, Breite 20 mm, Höhe 3 mm**. Zum Ändern auf die weißen Punkte klicken und den Wert eintippen.
   - Im Formen-Fenster den **Radius auf ca. 3** stellen, dann sind die Ecken abgerundet.

3. **Loch für den Schlüsselring**
   - Ziehe einen **Zylinder** daneben, Größe **5 × 5 mm**, Höhe **10 mm**.
   - Stell ihn oben rechts im Formen-Fenster auf **„Bohrung“** (durchsichtig gestreift).
   - Schieb ihn an ein Ende der Platte, mit **ca. 3 mm Abstand zum Rand**.
   - Markiere Platte und Zylinder (Shift + Klick) und drück **Strg + G**. Jetzt ist das Loch ausgeschnitten.

4. **Name als Text**
   - Ziehe die Form **„Text“** auf die Arbeitsebene und tippe den Namen ins Textfeld.
   - **Schriftart:** etwas Dickes und Fettes, z. B. „Sans“ oder „Serif“. Dünne Schreibschriften drucken schlecht.
   - **Höhe des Texts: 1 mm** (Z-Richtung).
   - Länge und Breite so skalieren, dass der Text auf die Platte passt und **ca. 3 mm Rand** bleibt. Achte darauf, dass das Loch frei bleibt.
   - Text anheben: Markieren, den **schwarzen Kegel oben** greifen und auf **3 mm** hochziehen. Jetzt liegt er genau auf der Platte.
   - Text und Platte markieren → oben **„Ausrichten“** → mittig in der Breite ausrichten.
   - ⚠️ **Text und Platte NICHT gruppieren.** Sie müssen getrennte Teile bleiben, damit du ihnen zwei Farben geben kannst.

5. **Exportieren:** Zwei getrennte Dateien
   - **Nur die Platte** markieren → **„Exportieren“** → „Die ausgewählten Formen“ → **.STL** → z. B. `platte.stl`
   - **Nur den Text** markieren → genauso exportieren → `text.stl`

**Faustregeln für gute Drucke**
- Buchstaben brauchen **mindestens 0,8 mm Strichstärke**, sonst brechen sie oder werden unsauber.
- Text **1 mm hoch** reicht, das sind 5 Schichten bei 0,2 mm.
- Gesamtlänge **50–70 mm** ist eine angenehme Anhängergröße.

> **Noch einfacher (ohne Tinkercad-Text):** Bambu Studio kann selbst Text erzeugen. Importiere nur die Platte, dann **Rechtsklick auf die Platte → „Teil hinzufügen“ → „Text“**, Namen eintippen und auf die Oberfläche setzen. Die Menüs heißen je nach Version leicht anders.

---

## Teil 2: Slicen in Bambu Studio

1. **Beide STL-Dateien gleichzeitig** in Bambu Studio ziehen. Auf die Frage, ob sie als **ein Objekt mit mehreren Teilen** geladen werden sollen: **„Ja“**.

2. **Drucker und Platte:** Bambu Lab A1, Druckplatte z. B. *Textured PEI Plate*.

3. **Filamente im AMS Lite:** Oben links unter „Filament“ die Slots so einstellen, wie sie im AMS Lite stecken, z. B. Slot 1 Schwarz PLA, Slot 2 Weiß PLA. Mit dem Sync-Knopf übernimmt Bambu Studio die Belegung direkt vom Drucker.

4. **Farben zuweisen:** In der Objektliste links das Objekt aufklappen. Bei jedem Teil steht eine Filament-Nummer: **Platte = 1 (Schwarz)**, **Text = 2 (Weiß)**.

5. **Einstellungen**
   - Profil: **0.20 mm Standard**
   - Infill: **15 %** reicht völlig
   - Stützstrukturen: **aus**

6. **Slicen:** Auf **„Platte slicen“** klicken. Rechts unten siehst du:
   - **Druckzeit**
   - **Filamentverbrauch in Gramm**
   - **„Gespült/Flushed“**: das ist der Abfall durch den Farbwechsel

   👉 Trag diese drei Werte in die **Kalkulations-Tabelle** ein (Spalten Filament, Abfall/Purge und Druckzeit).

7. **Drucken:** Auf „Drucken“ klicken, das sendet den Auftrag an den A1.

### Geld und Filament sparen: Mehrere auf einmal drucken
- Der Farbwechsel kostet bei jedem Wechsel Filament, **egal wie viele Teile auf der Platte liegen**. Druck deshalb **5–10 Anhänger gleichzeitig**. Der Abfall pro Stück sinkt dann stark.
- Mit **Rechtsklick → „Kopieren/Einfügen“** oder **„Anordnen“ (Taste A)** füllst du die Platte. Jede Kopie kann einen anderen Namen bekommen.
- Weil die Farbe nur **einmal schichtweise wechselt** (Platte unten, Schrift oben), bleibt der Abfall sowieso gering. Das ist der effizienteste Mehrfarbdruck.

---

## Teil 3: Fertigstellen und Verkaufen

**Zubehör**
- **Schlüsselringe** (25 mm) im 100er-Pack kosten ca. 5–8 € online, also ca. 5–8 Cent pro Stück.
- Kleine **Kärtchen oder Tütchen** zum Verpacken machen einen professionellen Eindruck.

**Gute Fotos**
- Tageslicht am Fenster, heller und ruhiger Hintergrund
- 1 Foto einzeln, 1 Foto mit Schlüsselbund in der Hand, 1 Foto mit allen Farbvarianten
- Einen Namen zeigen, den viele haben (z. B. „Lena“, „Papa“, „Oma“), statt eines ausgefallenen Namens

**Beispiel-Anzeigentext für Kleinanzeigen**

> **Personalisierter Schlüsselanhänger mit Wunschnamen – 3D-gedruckt**
>
> Schlüsselanhänger mit deinem Wunschnamen oder Wunschtext, zweifarbig im 3D-Druck gefertigt. Perfekt als kleines Geschenk zu Weihnachten, Geburtstag, für die Schultüte oder als Taschenanhänger.
>
> ✔ Wunschtext bis ca. 10 Zeichen
> ✔ Farbe frei wählbar: Schwarz, Weiß, Rot, Grün, Gold …
> ✔ ca. 6 × 2 cm, inkl. Schlüsselring
> ✔ Mengenrabatt: 3 Stück für X €
>
> Versand möglich oder Abholung in [Ort].
> Schreib mir einfach den Namen und deine Wunschfarben!

**Noch beachten**
- Sobald du regelmäßig verkaufst: **Gewerbe anmelden**. Etsy und eBay verlangen bei gewerblichem Verkauf außerdem ein Impressum.
- **Produktsicherheit (GPSR):** Deinen Namen und deine Adresse als Hersteller auf ein kleines Kärtchen oder die Verpackung drucken.
- **Nicht als Spielzeug für Kleinkinder** bewerben, denn Kleinteile bedeuten Verschluckungsgefahr. Dafür gelten strenge Spielzeugregeln.
- **Keine geschützten Logos oder Figuren** (Vereinswappen, Marken, Comicfiguren) drucken.

---

## Nächste Übungsprojekte (gleiche Technik)
1. **Türschild mit Namen:** größere Platte (z. B. 150 × 50 × 4 mm), zwei Löcher oder Klebepads hinten
2. **Geschenkanhänger und Weihnachtsbaum-Anhänger** mit Namen
3. **Kühlschrankmagnet:** Platte mit einer Vertiefung für einen Rundmagneten. Dafür einen Zylinder als „Bohrung“ nur 2 mm tief einsetzen.
4. **Lesezeichen** mit Schriftzug

Für jedes neue Produkt gilt: Slicen, Werte in die Kalkulation eintragen, Preis prüfen, dann verkaufen.
