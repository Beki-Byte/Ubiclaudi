// Wer sagt wann was. Zeiten in Sekunden, Uhrzeiten in UTC.
const ich = (von, bis, en, de) => ({ wer: 'ich', von, bis, en, de }), er = (von, bis, en = 'Hm.', gross) => ({ wer: 'er', von, bis, en, gross });
export const DREH = {
  laenge: 46.4, ende: 42.4, karte: ['Lean On', 'He doesn’t say much.', 'Er sagt nicht viel.'],
  text: [
    ich(0.2, 2.4, 'I have a question.', 'Ich hab mal eine Frage.'), er(3, 4.2),
    ich(4.6, 6.6, 'Are you a fox?', 'Bist du ein Fuchs?'), er(7.2, 8.4),
    ich(9, 11, 'Or a raccoon?', 'Oder ein Waschbär?'), er(11.7, 12.9),
    ich(13.4, 16.1, 'That was the exact same hm.', 'Das war genau dasselbe Hm.'), er(18.3, 19.8, 'Hm!', 260),
    ich(21.2, 23.8, 'I got nothing done today.', 'Ich hab heute gar nichts geschafft.'), er(24.6, 25.8),
    ich(26.4, 28.4, 'You neither?', 'Du auch nicht?'), er(29.6, 30.8),
    ich(31.4, 33.4, 'That helps, actually.', 'Das beruhigt mich.'),
    ich(34.6, 37, 'Can I lean on you?', 'Darf ich mich bei dir anlehnen?'), ich(37.8, 39.6, 'I’m already leaning.', 'Ich lehn schon.'), er(40.4, 42, 'Hm.', 150),
  ],
  bilder: {
    frage: { von: 0, bis: 8.7, uhr: '2026-09-26T15:40', wer: 'stand', platz: [-14.4, 0, 14.6], dreh: 2.45, pose: { nod: -22, look: 8 }, hm: [250, 190], schieb: -150, kamera: { p: [-22, 2.6, 30], t: [-10, 3.4, 8], tt: [-11.4, 4.2, 10], wide: 15, tall: 11.4 }, zoom: 0.006 },
    nah: { von: 8.7, bis: 16.4, uhr: '2026-09-26T15:44', wer: 'stand', platz: [-14.4, 0, 14.6], dreh: 2.2, wende: [14.7, 4.95], pose: { nod: -20, look: 0, bend: 2 }, hm: [-150, 210], kamera: { p: [-24, 2, 20], t: [-13, 2.4, 12], tt: [-13.2, 3.1, 12.6], wide: 9, tall: 6.8 }, zoom: 0.01 },
    auge: { von: 16.4, bis: 20.8, uhr: '2026-09-26T15:46', wer: 'stand', platz: [-14.2, 0, 40], dreh: 2.2, auge: [17.2, 20.1], hm: [0, -1010], kamera: { p: [-16, 4, 30], t: [-10, 3.6, 8], tt: [-10.4, 4, 9], wide: 7, tall: 7.6 }, zoom: 0.02 },
    abend: { von: 20.8, bis: 33.9, uhr: '2026-09-26T16:52', wer: 'sit', hm: [150, 190], kamera: { p: [-2, 5, 45], t: [-2, 4, 6], tt: [-3, 5, 9], wide: 20, tall: 23.5 }, zoom: 0.004 },
    lehnen: { von: 33.9, bis: 46.4, uhr: '2026-09-26T17:52', wer: 'lean', ohr: 41.2, hm: [150, 170], kamera: { p: [-7, 2.8, 27], t: [-4.4, 3, 6], tt: [-5.6, 3.7, 9], wide: 15, tall: 14 }, zoom: 0.006 },
  },
};
