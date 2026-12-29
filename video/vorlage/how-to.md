# Das nächste Reel in drei Schritten

1. Neuer Ordner in `video/reels`, zum Beispiel `video/reels/folge-2`. Die Clips kommen hinein, sie laufen nach Namen sortiert: `1.mp4`, `2.mp4`.
2. `words.txt` aus `video/vorlage/beispiel` in den Ordner kopieren und die Wörter ändern.
3. `node video/vorlage/reel.mjs video/reels/folge-2` ausführen. Das fertige Video heißt `fertig.mp4`.

Kommt eine Zeile zu früh oder zu spät? Schreib die Sekunde davor: `8 | Too soft.` beginnt genau bei Sekunde 8.
Nach ` / ` steht die kleine zweite Sprache. Farben und Zeiten stehen in `look.json`.
Ordner in `video/reels` bleiben auf dem Rechner und landen nicht im Repo.

Ein neuer 3D-Clip: Satz in `video/clip/clips.json` eintragen, dann `node video/clip/bau.mjs shot-2 <Zielordner>`. Wie er aussehen soll, steht in `video/clip/look.md`.
Gebraucht werden Node, ffmpeg und für 3D-Clips Python mit fonttools und brotli.
