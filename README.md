# Anlehnen

Erst öffnen, dann lesen. Sonst ist die Überraschung weg.

<details>
<summary>Für alle, die in den Code schauen wollen</summary>

Eine Seite ohne Server. 3D-Bild, Klänge und Texte entstehen im Browser, Einträge bleiben auf dem Gerät (oder privat im eigenen Claude-Konto, wenn die Seite dort läuft).

```
npm install
npm run build     # dist/index.html, alles in einer Datei
npm test          # Logik
npm run check     # Logik, Bau und einmal alles durchklicken
```

- `src/world` Landschaft, Fell, Himmel, Lager (Three.js, eigene Shader)
- `src/rooms` alles, was man dort tun kann
- `src/sound.js` Klänge, vollständig berechnet
- `src/sterne.js` echter Sternenhimmel: Sterne, Planeten, Sternschnuppen, berechnet für Mitteleuropa
- `src/stapel.js`, `src/decke.js`, `src/schritte.js` Steintürme, Strickdecke, kleine Schritte
- `src/ticks.js`, `src/flicken.js` Karten „Wie ticke ich?“ und gestickte Aufnäher
- `src/breath.js` Atemführung und Erkennung über Finger oder Bewegungssensor
- `src/store.js` Speichern, Abgleich, Verschlüsselung (AES-GCM)

Kein Medizinprodukt. Die Quellen stehen in der App unter Einstellungen.

Schriften: Bagel Fat One und Atkinson Hyperlegible Next (SIL Open Font License). 3D: Three.js (MIT).
</details>
