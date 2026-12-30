import { h, btn } from '../ui.js';
import { offeneSchritte } from './kleiner.js';
import { hundStand } from '../hund.js';
import { katzeStand } from '../katze.js';
import { NAMEN } from '../mich.js';

const GRUPPEN = [
  ['Für dich selbst', [['ich', 'Wie ticke ich?', 'Hyperfokus, hochsensibel, leerer Akku: kurz erklärt.'], ['mich', 'Das gehört zu mir', 'Diagnosen eintragen, dann passt sich alles an.'], ['zeigen', 'Zeigekarten', 'Hinhalten statt erklären.'], ['plan', 'Mein Plan', 'Für schlimme Stunden, vorher aufgeschrieben.']]],
  ['Wenn der Kopf voll ist', [['abgeben', 'Etwas abgeben', 'Er trägt es, bis du Zeit dafür hast.'], ['sortieren', 'Gedanken sortieren', 'Vier Fragen, dann ein Satz, der auch stimmt.'], ['kleiner', 'Kleiner machen', 'Aus einem Brocken werden Krümel.'], ['warum', 'Warum ist das so?', 'Kurze Antworten über Herzklopfen, Nächte und Aufschieben.']]],
  ['Für die Hände', [['stapeln', 'Steine stapeln', 'Einer auf den anderen. Fallen ist erlaubt.', 1], ['zupfen', 'Saiten zupfen', 'Neun Saiten, keine falschen Töne.'], ['kraulen', 'Kraulen', 'Langsam durchs Fell.', 1], ['tee', 'Tee', 'Ein paar Minuten, die nur aus Warten bestehen.']]],
  ['Für die Augen', [['sterne', 'Sterne', 'Der echte Himmel von heute, mit Platz für eigene Bilder.', 1], ['decke', 'Seine Decke', 'Aus jedem Tag wird eine Reihe.'], ['orte', 'Umziehen', 'Wald, Meer, Berge oder Steppe.', 1], ['laternen', 'Laternen', 'Einen Satz fliegen lassen.', 1], ['reise', 'Losreiten', 'Meer, Berge oder in die Stadt, etwas üben.'], ['augen', 'Augen ausruhen', 'Zwanzig Sekunden in die Ferne.']]],
  ['Für den Tag', [['arbeiten', 'In Ruhe arbeiten', 'Er bleibt daneben liegen.'], ['raus', 'Kurz raus', 'Ein kleiner Grund, vor die Tür zu gehen.'], ['lager', 'Heute schon?', 'Trinken, essen, Himmel.'], ['hund', 'Der Kleine', 'Nach ihm sehen.'], ['katze', 'Die Katze', 'Nur mal gucken, ob sie noch da ist.'], ['brief', 'Brief an später', 'Er kommt an, wenn du ihn vergessen hast.'], ['klang', 'Klang mischen', 'Regen, Feuer, Wellen, sein Atem.']]],
];
export const RUNDEN = {
  abend: { name: 'Den Tag zumachen', text: 'Wetter, ablegen, ein Lichtblick, dann schlafen.', ende: 'Der Tag ist zu.', steps: [['wetter', 'Wie war der Tag?'], ['abgeben', 'Etwas hier lassen'], ['licht', 'Ein Lichtblick'], ['schlafen', 'Zudecken']] },
  morgen: { name: 'Langsam anfangen', text: 'Nacht eintragen, strecken, eine kleine Sache.', ende: 'Du bist da. Mehr muss ein Morgen nicht.', steps: [['morgen', 'Wie war die Nacht?'], ['bewegen', 'Einmal strecken'], ['kleiner', 'Eine Sache für heute']] },
  pause: { name: 'Zehn Minuten weg', text: 'Tee, kraulen, Fenster.', ende: 'Das war eine echte Pause.', steps: [['tee', 'Etwas Warmes'], ['kraulen', 'Fell'], ['raus', 'Kurz raus oder ans Fenster']] },
};
export function alles(app) {
  const { ui, world, store } = app, e = app.mich, da = (x) => !(x[3] && world.flach) && !(x[0] in e.weg) && (x[0] !== 'hund' || hundStand(store).da) && (x[0] !== 'katze' || katzeStand(store).da) && (x[0] !== 'laternen' || app.pref('laterne', 0)) && (x[0] !== 'reise' || app.pref('reise', 0));
  world.view('heim'); world.act('sit');
  const s = ui.sheet('Was es hier noch gibt', { big: true }), n = offeneSchritte(store).length, gang = (name, text, f) => h('button.gang', { type: 'button', onclick: f }, h('b', {}, name), h('span', {}, text));
  if (e.gut.length) s.add(h('h3', {}, 'Für dich ausgesucht'), ...e.gut.filter((g) => !(world.flach && ['stapeln', 'sterne'].includes(g.t))).map((g) => gang(NAMEN[g.t], g.why, () => app.go(g.t))));
  s.add(h('h3', {}, 'Runden'), h('p.leise', {}, 'Ein paar Dinge hintereinander. Aufhören geht jederzeit.'), ...Object.entries(RUNDEN).map(([k, r]) => gang(r.name, r.text, () => app.runde(k))));
  for (const [t, l] of GRUPPEN) s.add(h('h3', {}, t), ...l.filter(da).map(([id, name, text]) => gang(id === 'hund' ? hundStand(store).name || name : id === 'katze' ? katzeStand(store).name || name : name, id === 'kleiner' && n ? (n === 1 ? 'Einer ist noch angefangen.' : `${n} sind noch angefangen.`) : text, () => app.go(id))));
}
