// Echte Sterne: Rektaszension (Stunden), Deklination (Grad), Helligkeit. Nur was man mit bloßem Auge gut sieht.
export const STARS = {
  dubhe: [11.062, 61.75, 1.8], merak: [11.031, 56.38, 2.4], phecda: [11.897, 53.69, 2.4], megrez: [12.257, 57.03, 3.3], alioth: [12.9, 55.96, 1.8], mizar: [13.399, 54.93, 2.2], alkaid: [13.792, 49.31, 1.9],
  polaris: [2.53, 89.26, 2], umi1: [17.537, 86.59, 4.4], umi2: [16.766, 82.04, 4.2], umi3: [15.734, 77.79, 4.3], umi4: [16.292, 75.76, 5], kochab: [14.845, 74.16, 2.1], pherkad: [15.345, 71.83, 3],
  caph: [0.153, 59.15, 2.3], schedar: [0.675, 56.54, 2.2], navi: [0.945, 60.72, 2.5], ruchbah: [1.43, 60.24, 2.7], segin: [1.907, 63.67, 3.4],
  beteigeuze: [5.919, 7.41, 0.5], bellatrix: [5.419, 6.35, 1.6], mintaka: [5.533, -0.3, 2.2], alnilam: [5.604, -1.2, 1.7], alnitak: [5.679, -1.94, 1.8], saiph: [5.796, -9.67, 2.1], rigel: [5.242, -8.2, 0.1], meissa: [5.585, 9.93, 3.4],
  aldebaran: [4.599, 16.51, 0.9], elnath: [5.438, 28.61, 1.7], tau1: [5.627, 21.14, 3], tau2: [4.33, 15.63, 3.7], tau3: [4.477, 19.18, 3.5], tau4: [4.011, 12.49, 3.4], tau5: [4.382, 17.54, 3.8],
  alcyone: [3.791, 24.11, 2.9], atlas: [3.819, 24.05, 3.6], electra: [3.748, 24.11, 3.7], maia: [3.764, 24.37, 3.9], merope: [3.772, 23.95, 4.2], taygeta: [3.753, 24.47, 4.3],
  castor: [7.577, 31.89, 1.6], pollux: [7.755, 28.03, 1.1], alhena: [6.629, 16.4, 1.9], gem1: [6.732, 25.13, 3], gem2: [6.383, 22.51, 2.9], gem3: [6.248, 22.51, 3.3], gem4: [7.335, 21.98, 3.5], gem5: [7.068, 20.57, 4], gem6: [7.185, 30.25, 4.4],
  sirius: [6.752, -16.72, -1.46], mirzam: [6.378, -17.96, 2], wezen: [7.14, -26.39, 1.8], adhara: [6.977, -28.97, 1.5], aludra: [7.402, -29.3, 2.5], prokyon: [7.655, 5.22, 0.4], gomeisa: [7.453, 8.29, 2.9],
  capella: [5.278, 46, 0.1], menkalinan: [5.992, 44.95, 1.9], aur1: [5.995, 37.21, 2.6], aur2: [4.95, 33.17, 2.7],
  regulus: [10.139, 11.97, 1.4], leo1: [10.122, 16.76, 3.5], algieba: [10.333, 19.84, 2], leo2: [10.278, 23.42, 3.4], leo3: [9.879, 26.01, 3.9], leo4: [9.764, 23.77, 3], zosma: [11.235, 20.52, 2.6], chertan: [11.237, 15.43, 3.3], denebola: [11.818, 14.57, 2.1],
  arktur: [14.261, 19.18, -0.05], izar: [14.75, 27.07, 2.4], boo1: [15.258, 33.31, 3.5], nekkar: [15.032, 40.39, 3.5], seginus: [14.535, 38.31, 3], boo2: [14.531, 30.37, 3.6], boo3: [13.911, 18.4, 2.7],
  gemma: [15.578, 26.71, 2.2], crb1: [15.464, 29.11, 3.7], crb2: [15.549, 31.36, 4.1], crb3: [15.712, 26.3, 3.8], crb4: [15.827, 26.07, 4.6], crb5: [15.96, 26.88, 4.1],
  wega: [18.616, 38.78, 0], lyr1: [18.746, 37.61, 4.3], lyr2: [18.908, 36.9, 4.3], sulafat: [18.982, 32.69, 3.2], sheliak: [18.835, 33.36, 3.5],
  deneb: [20.69, 45.28, 1.25], sadr: [20.371, 40.26, 2.2], cyg1: [19.75, 45.13, 2.9], cyg2: [20.77, 33.97, 2.5], albireo: [19.512, 27.96, 3.1], cyg3: [19.938, 35.08, 3.9],
  atair: [19.846, 8.87, 0.8], tarazed: [19.771, 10.61, 2.7], alshain: [19.922, 6.41, 3.7], aql1: [19.09, 13.86, 3], aql2: [19.425, 3.11, 3.4], aql3: [19.104, -4.88, 3.4], aql4: [20.188, -0.82, 3.2],
  markab: [23.079, 15.21, 2.5], scheat: [23.063, 28.08, 2.4], algenib: [0.22, 15.18, 2.8], alpheratz: [0.14, 29.09, 2.1], enif: [21.736, 9.88, 2.4], peg1: [22.17, 6.2, 3.5], homam: [22.691, 10.83, 3.4], mirach: [1.162, 35.62, 2.1], almach: [2.065, 42.33, 2.2], and1: [0.655, 30.86, 3.3],
  mirfak: [3.405, 49.86, 1.8], algol: [3.136, 40.96, 2.1], per1: [3.08, 53.51, 2.9], per2: [3.715, 47.79, 3], per3: [3.964, 40.01, 2.9], per4: [3.902, 31.88, 2.9],
  hamal: [2.12, 23.46, 2], sheratan: [1.911, 20.81, 2.6], mesarthim: [1.892, 19.29, 3.9],
  spica: [13.42, -11.16, 1], porrima: [12.694, -1.45, 2.7], vir1: [12.927, 3.4, 3.4], vindemiatrix: [13.036, 10.96, 2.8],
  antares: [16.49, -26.43, 1], dschubba: [16.006, -22.62, 2.3], acrab: [16.091, -19.81, 2.6], sco1: [15.981, -26.11, 2.9], sco2: [16.598, -28.22, 2.8],
  del1: [20.661, 15.91, 3.8], del2: [20.626, 14.6, 3.6], del3: [20.777, 16.12, 3.9], del4: [20.724, 15.07, 4.4], del5: [20.554, 11.3, 4],
  eltanin: [17.943, 51.49, 2.2], rastaban: [17.507, 52.3, 2.8], dra1: [17.892, 56.87, 3.7], dra2: [17.538, 55.18, 4.9], dra3: [19.209, 67.66, 3.1], dra4: [18.351, 72.73, 3.6], dra5: [17.146, 65.71, 3.2], dra6: [16.4, 61.51, 2.7], dra7: [15.415, 58.97, 3.3], thuban: [14.073, 64.38, 3.7], dra8: [12.558, 69.79, 3.9], dra9: [11.523, 69.33, 3.8],
  fomalhaut: [22.961, -29.62, 1.2], alphard: [9.46, -8.66, 2],
};
const L = (s) => s.split(' ').flatMap((k) => { const a = k.split('-'); return a.slice(1).map((b, i) => [a[i], b]); });
export const BILDER = [
  { id: 'wagen', name: 'Großer Wagen', l: L('alkaid-mizar-alioth-megrez-dubhe-merak-phecda-megrez'), t: 'Er geht bei uns nie unter. Verlängere die hintere Kante des Kastens fünfmal nach oben, dann landest du beim Polarstern, und der zeigt nach Norden.' },
  { id: 'kleiner', name: 'Kleiner Wagen', l: L('polaris-umi1-umi2-umi3-umi4-pherkad-kochab-umi3'), t: 'Am Ende der Deichsel steht der Polarstern. Der ganze Himmel dreht sich um ihn, nur er bleibt fast stehen.' },
  { id: 'kassiopeia', name: 'Kassiopeia', l: L('caph-schedar-navi-ruchbah-segin'), t: 'Ein W, das je nach Uhrzeit auch ein M ist. Sie war eine Königin, die zu viel über sich geredet hat. Jetzt sitzt sie die halbe Nacht kopfüber.' },
  { id: 'orion', name: 'Orion', l: L('beteigeuze-meissa-bellatrix-mintaka-alnilam-alnitak-beteigeuze mintaka-rigel-saiph-alnitak'), t: 'Der Winterriese. Oben links Beteigeuze, rötlich und riesig, unten rechts Rigel, bläulich. Drei Sterne in einer Reihe halten ihm die Hose.' },
  { id: 'stier', name: 'Stier', l: L('elnath-tau3-tau5-tau2-aldebaran-tau1 tau2-tau4'), t: 'Aldebaran ist sein Auge. Es leuchtet orange, weil der Stern kühler ist als unsere Sonne.' },
  { id: 'plejaden', name: 'Plejaden', l: L('atlas-alcyone-merope-electra-taygeta-maia-alcyone'), t: 'Das Siebengestirn, ein Haufen junger Sterne. Schau ein kleines bisschen daneben, dann siehst du mehr davon. Nachts sehen Augen am Rand besser.' },
  { id: 'zwillinge', name: 'Zwillinge', l: L('castor-gem6-gem1-gem2-gem3 pollux-gem4-gem5-alhena castor-pollux'), t: 'Castor und Pollux, zwei Köpfe nebeneinander. Castor sieht aus wie ein Stern, ist aber eine Familie aus sechs.' },
  { id: 'hund', name: 'Großer Hund', l: L('mirzam-sirius-wezen-adhara wezen-aludra'), t: 'Sirius ist der hellste Stern am Nachthimmel. Tief über dem Horizont funkelt er in allen Farben. Das macht unsere Luft, nicht er.' },
  { id: 'klein', name: 'Kleiner Hund', l: L('prokyon-gomeisa'), t: 'Zwei Sterne. Irgendjemand hat darin einen Hund gesehen. Mehr braucht es dafür nicht.' },
  { id: 'fuhrmann', name: 'Fuhrmann', l: L('capella-menkalinan-aur1-elnath-aur2-capella'), t: 'Capella heißt „kleine Ziege“. Der Fuhrmann trägt sie auf dem Arm. Was er sonst fährt, hat er nie erzählt.' },
  { id: 'loewe', name: 'Löwe', l: L('regulus-leo1-algieba-leo2-leo3-leo4 algieba-zosma-denebola-chertan-regulus chertan-zosma'), t: 'Vorn ein Fragezeichen, spiegelverkehrt, das ist die Mähne. Wenn er abends hoch steht, ist Frühling.' },
  { id: 'bootes', name: 'Bärenhüter', l: L('arktur-izar-boo1-nekkar-seginus-boo2-arktur-boo3'), t: 'Sieht aus wie ein Papierdrachen. Folge dem Bogen der Wagendeichsel, und du stößt auf Arktur, sein helles, orangefarbenes Ende.' },
  { id: 'krone', name: 'Nördliche Krone', l: L('crb2-crb1-gemma-crb3-crb4-crb5'), t: 'Ein kleiner, offener Kreis. In anderen Ländern ist er eine zerbrochene Schüssel oder ein Bärenlager.' },
  { id: 'leier', name: 'Leier', l: L('wega-lyr1-lyr2-sulafat-sheliak-lyr1'), t: 'Wega steht im Sommer fast über deinem Kopf. In ungefähr zwölftausend Jahren wird sie der Polarstern sein. Sie hat es nicht eilig.' },
  { id: 'schwan', name: 'Schwan', l: L('deneb-sadr-cyg3-albireo cyg1-sadr-cyg2'), t: 'Er fliegt die Milchstraße entlang. Deneb, sein Schwanz, ist so weit weg, dass sein Licht losflog, als es noch keine Städte gab.' },
  { id: 'adler', name: 'Adler', l: L('tarazed-atair-alshain aql1-aql2-aql3 aql2-atair aql2-aql4 aql1-tarazed'), t: 'Atair dreht sich in ungefähr neun Stunden einmal um sich selbst. Davon ist er ganz platt geworden.' },
  { id: 'delfin', name: 'Delfin', l: L('del5-del2-del1-del3-del4-del2'), t: 'Klein und schwach, aber wer ihn einmal gefunden hat, freut sich jedes Mal. Er springt gerade.' },
  { id: 'pegasus', name: 'Pegasus und Andromeda', l: L('markab-scheat-alpheratz-algenib-markab-homam-peg1-enif alpheratz-and1-mirach-almach'), t: 'Das große Viereck des Herbstes. Neben Andromedas Gürtel liegt ein blasser Fleck: eine andere Galaxie, zweieinhalb Millionen Lichtjahre weit weg.' },
  { id: 'perseus', name: 'Perseus', l: L('per1-mirfak-per2-per3-per4 mirfak-algol'), t: 'Algol wird alle knapp drei Tage für ein paar Stunden dunkler, weil ein zweiter Stern davor vorbeizieht.' },
  { id: 'widder', name: 'Widder', l: L('hamal-sheratan-mesarthim'), t: 'Drei Sterne mit einem Knick. Das Schaf mit den wenigsten Umständen am ganzen Himmel.' },
  { id: 'jungfrau', name: 'Jungfrau', l: L('spica-porrima-vir1-vindemiatrix'), t: 'Spica heißt „Ähre“. Der Trick zum Finden: von der Wagendeichsel im Bogen zu Arktur und weiter, bis es blau wird.' },
  { id: 'skorpion', name: 'Skorpion', l: L('acrab-dschubba-sco1 dschubba-antares-sco2'), t: 'Bei uns schaut im Sommer nur seine obere Hälfte über den Horizont. Antares ist sein rotes Herz.' },
  { id: 'drache', name: 'Drache', l: L('eltanin-rastaban-dra2-dra1-eltanin dra1-dra3-dra4-dra5-dra6-dra7-thuban-dra8-dra9'), t: 'Er schlängelt sich zwischen den beiden Wagen durch. Thuban war Polarstern, als die Pyramiden gebaut wurden.' },
];
export const KEYS = Object.keys(STARS);

const RAD = Math.PI / 180;
// Höhe und Himmelsrichtung für einen Ort und eine Zeit
export function altaz(raH, dec, t, { lat = 51, lon = 10 } = {}) {
  const d = (t - Date.UTC(2000, 0, 1, 12)) / 864e5;
  const H = (((18.697374558 + 24.06570982441908 * d) - raH) * 15 + lon) * RAD, p = lat * RAD, e = dec * RAD;
  const alt = Math.asin(Math.sin(p) * Math.sin(e) + Math.cos(p) * Math.cos(e) * Math.cos(H));
  const az = Math.atan2(-Math.sin(H) * Math.cos(e), Math.sin(e) * Math.cos(p) - Math.cos(e) * Math.sin(p) * Math.cos(H));
  return { alt: alt / RAD, az: ((az / RAD) % 360 + 360) % 360 };
}

// Planeten nach den Näherungsformeln der NASA (gültig 1800 bis 2050)
const EL = {
  Venus: [0.72333566, 0.00677672, -0.00004107, 3.39467605, -0.0007889, 181.9790995, 58517.81538729, 131.60246718, 0.00268329, 76.67984255, -0.27769418],
  Erde: [1.00000261, 0.01671123, -0.00004392, -0.00001531, -0.01294668, 100.46457166, 35999.37244981, 102.93768193, 0.32327364, 0, 0],
  Mars: [1.52371034, 0.0933941, 0.00007882, 1.84969142, -0.00813131, -4.55343205, 19140.30268499, -23.94362959, 0.44441088, 49.55953891, -0.29257343],
  Jupiter: [5.202887, 0.04838624, -0.00013253, 1.30439695, -0.00183714, 34.39644051, 3034.74612775, 14.72847983, 0.21252668, 100.47390909, 0.20469106],
  Saturn: [9.53667594, 0.05386179, -0.00050991, 2.48599187, 0.00193609, 49.95424423, 1222.49362201, 92.59887831, -0.41897216, 113.66242448, -0.28867794],
};
export const PLANET_TEXT = { Venus: 'Nach Sonne und Mond das Hellste am Himmel. Man sieht sie nur abends oder morgens, nie mitten in der Nacht.', Mars: 'Er ist wirklich rostig. Ein Tag dort dauert vierzig Minuten länger als bei uns, das wäre manchmal praktisch.', Jupiter: 'Ganz ruhiges, helles Licht. Schon mit einem Fernglas siehst du bis zu vier seiner Monde.', Saturn: 'Er braucht für einen Geburtstag 29 Jahre. Für die Ringe brauchst du ein kleines Teleskop.' };
function helio(n, T) {
  const [a, e0, e1, i0, i1, l0, l1, w0, w1, o0, o1] = EL[n];
  const e = e0 + e1 * T, I = (i0 + i1 * T) * RAD, W = w0 + w1 * T, O = (o0 + o1 * T) * RAD, w = W * RAD - O;
  let M = ((l0 + l1 * T - W) % 360) * RAD, E = M;
  for (let k = 0; k < 8; k++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  const x = a * (Math.cos(E) - e), y = a * Math.sqrt(1 - e * e) * Math.sin(E), c = Math.cos, s = Math.sin;
  return [(c(w) * c(O) - s(w) * s(O) * c(I)) * x + (-s(w) * c(O) - c(w) * s(O) * c(I)) * y, (c(w) * s(O) + s(w) * c(O) * c(I)) * x + (-s(w) * s(O) + c(w) * c(O) * c(I)) * y, s(w) * s(I) * x + c(w) * s(I) * y];
}
export function planets(t) {
  const T = (t - Date.UTC(2000, 0, 1, 12)) / 864e5 / 36525, E = helio('Erde', T), e = 23.43928 * RAD;
  return ['Venus', 'Mars', 'Jupiter', 'Saturn'].map((name) => {
    const p = helio(name, T).map((v, i) => v - E[i]), y = p[1] * Math.cos(e) - p[2] * Math.sin(e), z = p[1] * Math.sin(e) + p[2] * Math.cos(e);
    return { name, ra: ((Math.atan2(y, p[0]) / RAD / 15) + 24) % 24, dec: Math.atan2(z, Math.hypot(p[0], y)) / RAD, mag: { Venus: -4, Mars: 0.6, Jupiter: -2.2, Saturn: 0.7 }[name] };
  });
}

// Was am Himmel los ist. Sternschnuppen nach dem Kalender, der Rest nach Gefühl.
const STROEME = [[1, 3, 'Quadrantiden', 1], [4, 22, 'Lyriden', 2], [5, 6, 'Eta-Aquariiden', 3], [8, 12, 'Perseiden', 4], [10, 21, 'Orioniden', 3], [11, 17, 'Leoniden', 2], [12, 14, 'Geminiden', 3]];
export function nacht(t = Date.now()) {
  // Die Nacht gehört zu dem Tag, an dem sie anfängt
  const d = new Date(t - 9 * 36e5), y = d.getFullYear(), tag = Date.UTC(y, d.getMonth(), d.getDate()) / 864e5;
  let strom = null;
  for (const [m, n, name, halb] of STROEME) { const k = Math.abs(tag - Date.UTC(y, m - 1, n) / 864e5); if (k <= halb) strom = { name, nah: 1 - k / (halb + 1) }; }
  const h = Math.abs(Math.sin(tag * 12.9898) * 43758.5453) % 1, winter = d.getMonth() >= 8 || d.getMonth() <= 3;
  const u = new Date(t), md = (u.getMonth() + 1) * 100 + u.getDate(), min = u.getHours() * 60 + u.getMinutes();
  return { strom, nordlicht: winter && h < 0.14 ? 0.6 + h * 2.8 : 0, feuerwerk: (md === 1231 && min >= 1435) || (md === 101 && min < 35) };
}
