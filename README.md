# Lean On

Erst öffnen, dann lesen. Sonst ist die Überraschung weg.

<details>
<summary>Für alle, die in den Code schauen wollen</summary>

Eine Seite ohne Server. 3D-Bild, Klänge und Texte entstehen im Browser, Einträge bleiben auf dem Gerät (oder privat im eigenen Claude-Konto, wenn die Seite dort läuft).

```
npm install
npm run build     # dist/index.html, alles in einer Datei; docs/ für GitHub Pages
npm test          # Logik
npm run check     # Logik, Bau und einmal alles durchklicken
```

- `schrift` Die Buchstaben ş, ğ und İ für die Überschriften, abgeleitet aus Bagel Fat One (SIL OFL 1.1), gebaut mit `schrift/tuerkisch.py`
- `sprachen` Übersetzungen: Der Text im Code ist Deutsch und zugleich der Schlüssel, `sprachen/en.json` und `sprachen/tr.json` halten das Englische und Türkische dazu, `node e2e/uebersetzt.mjs en` oder `tr` klickt es durch
- `src/world` Landschaft, Fell, Himmel, Lager (Three.js, eigene Shader)
- `src/rooms` alles, was man dort tun kann
- `src/sound.js` Klänge, vollständig berechnet
- `src/sterne.js` echter Sternenhimmel: Sterne, Planeten, Sternschnuppen, berechnet für Mitteleuropa
- `src/stapel.js`, `src/decke.js`, `src/schritte.js` Steintürme, Strickdecke, kleine Schritte
- `src/mich.js`, `src/icd.js` „Das gehört zu mir“: Einträge werden zu Einstellungen, jede mit Grund und Schalter. Die Namensliste (ICD-10-GM 2024, BfArM, unverändert, aus dem npm-Paket `icd10-gm`) packt `build.mjs` in `dist/artifact` und `docs`, nicht in `dist/index.html`
- `src/world/laternen.js`, `src/rooms/laternen.js` ein Abend mit Laternen
- `src/world/laeufer.js`, `src/world/reise.js`, `src/world/platz.js`, `src/rooms/reise.js`, `src/proben.js` unterwegs und in der Stadt üben
- `src/ticks.js`, `src/flicken.js` Karten „Wie ticke ich?“ und gestickte Aufnäher
- `src/breath.js` Atemführung und Erkennung über Finger oder Bewegungssensor
- `video/` kurze Hochkant-Videos aus derselben Szene: Drehbuch, Bilder, Ton
- `src/store.js` Speichern, Abgleich, Verschlüsselung (AES-GCM)

Kein Medizinprodukt. Die Quellen stehen in der App unter Einstellungen.

Schriften: Bagel Fat One und Atkinson Hyperlegible Next (SIL Open Font License). 3D: Three.js (MIT).
</details>
