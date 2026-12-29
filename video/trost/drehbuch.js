// Trost: vier ruhige Bilder ohne Reden. Zeiten in Sekunden, Uhrzeit in UTC. Den Song legt man beim Hochladen in Instagram dazu.
const T = '2026-10-10T15:50', klar = [0.8, -0.35];
export const DREH = {
  laenge: 13.2, atem: 4.4,
  text: [
    { von: -0.4, bis: 3.95, en: 'Sometimes comfort', de: 'Manchmal sitzt Trost' },
    { von: 4.15, bis: 7.95, en: 'just sits next to you.', de: 'einfach neben dir.' },
    { von: 10.95, bis: 14, en: 'Who sits next to you?', de: 'Wer sitzt neben dir?' },
  ],
  bilder: {
    fell: { von: 0, bis: 4, uhr: T, wetter: klar, kamera: { p: [-15.5, 4.2, 26], t: [-9, 4.4, 8], tt: [-7.6, 4.7, 9], wide: 8, tall: 5 }, zoom: 0.012 },
    kuschel: { von: 4, bis: 8, uhr: T, wetter: klar, kamera: { p: [-12.5, 2.1, 24], t: [-9, 1.3, 12], tt: [-8.7, 1.95, 12.4], wide: 4.4, tall: 3.3 }, zoom: 0.01 },
    blick: { von: 8, bis: 11, uhr: T, wetter: klar, kamera: { p: [-8.5, 2.3, 19], t: [-8.7, 1.1, 13], tt: [-8.6, 1.08, 13], wide: 3, tall: 1.9 }, zoom: 0.014 },
    wiese: { von: 11, bis: 13.2, uhr: T, wetter: klar, kamera: { p: [-13, 2.9, 38], t: [-6, 4, 8], tt: [-8.3, 4.3, 10], wide: 20, tall: 11.5 }, zoom: 0.012 },
  },
};
