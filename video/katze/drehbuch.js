// Folge 2: „Mein Mensch ist kaputt“. Katze (Stimme Pixie) und Hund (Stimme Benji). Zeiten in Sekunden, Uhrzeit in UTC.
// takt: ab wann nach dem Beginn welches Stück zu sehen ist, damit die Pausen auch im Bild Pausen sind.
const V = 0.5, z = (wer, von, lang, takt, de) => ({ wer, von: von + V, lang, bis: von + V + lang + 0.5, takt, en: takt.map((x) => x[1]).join(' '), de });
const T = '2026-10-10T15:58', klar = [0.72, -0.3];
const NAHK = { p: [-14.9, 1.9, 21.5], t: [-14.35, 1.3, 15.6], tt: [-14.35, 1.58, 15.6], wide: 4, tall: 1.95, wer: 'K' }, NAHH = { p: [-11.6, 1.9, 21.5], t: [-12.35, 1.4, 15.5], tt: [-12.35, 1.72, 15.5], wide: 4, tall: 2.05, wer: 'H' }, ZWEI = { p: [-13.4, 2.1, 25], t: [-13.35, 1.7, 15.5], tt: [-13.38, 1.85, 15.5], wide: 7, tall: 4 };
const w = (von, bis, kamera, zoom = 0.01, x = {}) => ({ von, bis, uhr: T, wetter: klar, kamera, zoom, ...x }), zi = (von, bis, zimmer) => ({ von, bis, zimmer });
export const DREH = {
  laenge: 77.2, ende: 73.7, karte: ['Lean On', 'Episode 2: My Human Broke', 'Folge 2: Mein Mensch ist kaputt'],
  text: [
    z('K', 0.3, 2.8, [[0, 'I think my human broke.']], 'Ich glaub, mein Mensch ist kaputt.'),
    z('H', 3.85, 2.5, [[0, 'Did you…'], [0.85, 'turn it off and on again?']], 'Hast du ihn … mal aus- und wieder angemacht?'),
    z('K', 7.05, 4.06, [[0, 'Off works.'], [2.1, 'On…'], [3.28, 'doesn’t.']], 'Aus geht. An … geht nicht.'),
    z('H', 12.01, 0.88, [[0, 'Oh.']], 'Oh.'),
    z('K', 13.99, 4.29, [[0, 'At night, it stares at the ceiling.'], [3.3, 'For hours.']], 'Nachts guckt mein Mensch an die Decke. Stundenlang.'),
    z('H', 18.98, 1.1, [[0, 'What’s up there?']], 'Was ist denn da?'),
    z('K', 20.68, 2.9, [[0, 'Nothing.'], [0.92, 'I checked.'], [2.05, 'Twice.']], 'Nichts. Ich hab nachgeguckt. Zweimal.'),
    z('K', 24.88, 3.99, [[0, 'And there’s a chair.'], [2.15, 'It wears all the clothes.']], 'Und da steht ein Stuhl. Der hat alle Klamotten an.'),
    z('H', 29.57, 2.12, [[0, 'Is the chair…'], [1.3, 'cold?']], 'Ist dem Stuhl … kalt?'),
    z('K', 32.79, 2.13, [[0, 'The chair is not the problem.']], 'Der Stuhl ist nicht das Problem.'),
    z('H', 36.12, 2.65, [[0, 'And…'], [1.25, 'what does your human say?']], 'Und … was sagt dein Mensch?'),
    z('K', 39.57, 3.62, [[0, '“Just tired.”'], [2.1, 'Since October.']], '„Bin nur müde.“ Seit Oktober.'),
    z('H', 44.89, 2.4, [[0, 'So…'], [1.15, 'what did you do?']], 'Und … was hast du gemacht?'),
    z('K', 48.09, 2.05, [[0, 'I pushed a cup off the table.']], 'Eine Tasse vom Tisch geschubst.'),
    z('H', 50.64, 1.87, [[0.7, 'Oh no!']], 'Oh nein!'),
    z('K', 53.11, 3.07, [[0, 'My human got up!'], [2.15, 'Yelled at me.']], 'Mein Mensch ist aufgestanden! Hat geschimpft.'),
    z('K', 57.18, 2.92, [[0, 'First words…'], [1.65, 'since yesterday.']], 'Das erste Wort … seit gestern.'),
    z('H', 61.9, 2.1, [[0, 'Was it…'], [0.85, 'an accident?']], 'War das … ein Versehen?'),
    z('K', 65.2, 3.92, [[0, 'I’m a cat.'], [1.75, 'Nothing falls by accident.']], 'Ich bin eine Katze. Bei mir fällt nichts aus Versehen.'),
    { wer: 'E', von: 70.92, lang: 1.5, bis: 72.9, gross: 200, takt: [[0, 'Hmm.']], en: 'Hmm.', de: '' },
  ],
  bilder: {
    k1: w(0, 4.0, NAHK, 0.018), z1: w(4.0, 7.3, ZWEI), k2: w(7.3, 12.0, NAHK), h1: w(12.0, 14.2, NAHH, 0.02),
    decke: zi(14.2, 19.25, 'decke'), z2: w(19.25, 25.05, ZWEI), stuhl: zi(25.05, 29.85, 'stuhl'), h2: w(29.85, 32.95, NAHH), k3: w(32.95, 36.3, NAHK, 0.022),
    z3: w(36.3, 39.85, ZWEI), k4: w(39.85, 45.1, NAHK, 0.014), z4: w(45.1, 48.15, ZWEI), tasse: zi(48.15, 51.05, 'tasse'), h3: w(51.05, 53.35, NAHH, 0.03),
    auf: zi(53.35, 57.3, 'auf'), k5: w(57.3, 62.1, NAHK, 0.016), z5: w(62.1, 65.45, ZWEI), k6: w(65.45, 70.45, NAHK, 0.012),
    ende: w(70.45, 77.2, { p: [-13.6, 2.7, 34], t: [-9, 4, 8], tt: [-11.7, 3.1, 11], wide: 18, tall: 8.4 }, 0.01, { fest: [620, 400], auge: [71, 99] }),
  },
};
