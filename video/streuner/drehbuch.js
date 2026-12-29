// Folge 1, der Streuner. Idee und Dialog kommen von der Person, der die App gehört. Zeiten in Sekunden, Uhrzeit in UTC.
const hund = (von, lang, stimme, en, de) => ({ wer: 'hund', von, lang, bis: von + lang + 0.85, stimme, en, de }), er = (von, bis, gross, sinn = [], ton = 'ruhig') => ({ wer: 'er', von, bis, gross, en: ton === 'frage' ? (bis - von > 1.55 ? 'Hmmm?' : 'Hmm?') : bis - von > 2 ? 'Hmmm.' : 'Hmm.', sinn, ton });
const regen = [-0.8, 0.12], T = '2026-10-10T14:50';
export const DREH = {
  laenge: 60.6, ende: 57.2, regenBis: 42.8, karte: ['Lean On', 'Episode 1: The Stray', 'Folge 1: Der Streuner'],
  text: [
    hund(5.3, 1.1, 'hallo', 'Hey… hello?', 'Ha… hallo?'), er(7.1, 8.5, 210), hund(9.3, 0.5, 'hm', 'Hmm?', 'Hmm?'),
    hund(13.1, 1.5, 'verlassen', 'My humans left me.', 'Meine Menschen haben mich verlassen.'), er(15.7, 17.2, 170, ['Why?', 'Warum?'], 'frage'),
    hund(17.9, 1.65, 'zuviel', 'They said I was too much.', 'Sie meinten, ich bin zu viel.'), er(20.9, 22.5, 180, ['Too much?', 'Zu viel?'], 'frage'),
    hund(23.1, 1.4, 'nichtgut', 'And… not good enough.', 'Und nicht gut genug.'),
    hund(27.0, 1.5, 'niemand', 'I do not have anyone.', 'Ich habe niemanden.'), er(30.2, 33.3, 200, ['I don’t have a human either.', 'Ich habe auch keinen Menschen.']), er(33.9, 37.3, 200, ['But I have this meadow. And now you.', 'Aber ich habe die Wiese. Und jetzt dich.']),
    hund(38.3, 0.8, 'mich', 'Oh… me?', '… Mich?'), er(40.1, 41.5, 190),
    hund(48.6, 2.0, 'gut', 'I think… this is good.', 'Ich glaub, das ist gut.'), hund(51.5, 1.6, 'wiese', 'Now I have a meadow too.', 'Jetzt habe ich auch eine Wiese.'), hund(54.0, 1.0, 'dich', 'And… you.', 'Und … dich.'), er(55.6, 57.1, 170),
  ],
  bilder: {
    huegel: { von: 0, bis: 4.6, uhr: T, wetter: regen, fest: [540, 330], kamera: { p: [-13, 2.6, 44], t: [-10, 4, 10], tt: [-11.8, 4.6, 12], wide: 24, tall: 15 }, zoom: 0.014 },
    hallo: { von: 4.6, bis: 12.4, uhr: T, wetter: regen, fest: [600, 340], kamera: { p: [-9.6, 3.3, 27], t: [-12.6, 2.6, 12.5], tt: [-12.75, 3.1, 12.5], wide: 9, tall: 9.4 }, zoom: 0.006 },
    nah: { von: 12.4, bis: 26.4, uhr: T, wetter: regen, fest: [540, 330], kamera: { p: [-17.4, 1.9, 21.5], t: [-14.8, 1.6, 15.5], tt: [-14.75, 1.85, 15.5], wide: 4, tall: 2.7 }, zoom: 0.009 },
    auge: { von: 26.4, bis: 37.6, uhr: T, wetter: regen, auge: [29.2, 99], fest: [540, 300], kamera: { p: [-18, 3, 32], t: [-12.4, 3.3, 10], tt: [-12.5, 3.3, 11], wide: 9, tall: 9 }, zoom: 0.008 },
    mich: { von: 37.6, bis: 41.6, uhr: T, wetter: regen, auge: [37, 99], fest: [540, 330], kamera: { p: [-17.4, 1.9, 21.5], t: [-14.8, 1.6, 15.5], tt: [-14.75, 1.85, 15.5], wide: 4, tall: 2.4 }, zoom: 0.012 },
    platz: { von: 41.6, bis: 50.9, uhr: T, wetter: regen, auge: [41.6, 47.6], fest: [540, 330], kamera: { p: [-13, 3.4, 32], t: [-10.5, 3, 8], tt: [-11.7, 3.3, 11], wide: 14, tall: 10 }, zoom: 0.012 },
    ruhe: { von: 50.9, bis: 60.6, uhr: T, wetter: [0.75, -0.15], fest: [540, 330], kamera: { p: [-10.4, 2.9, 32], t: [-10, 2.2, 10], tt: [-10.2, 2.3, 12], wide: 10, tall: 6.4 }, zoom: 0.008 },
  },
};
