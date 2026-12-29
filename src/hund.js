// Der Streuner: Er zählt Tage, an denen jemand da war, und kommt danach näher. Pausen machen nichts, er wartet.
// Gespeichert wird: ab (Besuchstage, bevor er kam), da (wie nah man ihn zuletzt gesehen hat), name.
import { visitDays } from './insight.js';
export const TAGE = [0, 1, 3, 5, 7];
export const stufeAm = (tag) => TAGE.findLastIndex((t) => t <= Math.max(1, tag));
export function hundStand(store) {
  const d = store.one('hund') || {}, da = d.da || 0, tag = d.ab >= 0 ? visitDays(store) - d.ab : 1;
  return { da, tag, name: d.name || '', naechste: stufeAm(tag) > da ? da + 1 : 0 };        // nie eine Stufe überspringen
}
// Ab heute zählt er mit. Vorher muss der Abgleich fertig sein, sonst finge er auf einem zweiten Gerät neu an.
export function hundBeginnt(store) { if (!(store.one('hund')?.ab >= 0)) store.setOne('hund', { ab: Math.max(0, visitDays(store) - 1) }); }
// Er kommt einen Platz näher, sobald jemand hinsieht.
export function hundKommt(store) {
  const s = hundStand(store); if (!s.naechste) return s.da;
  hundBeginnt(store); store.setOne('hund', { da: s.naechste }); return s.naechste;
}
export const HINWEIS = [null, 'Ganz weit hinten sitzt etwas Kleines.', 'Der Kleine sitzt heute näher.', 'Am Feuer sitzt noch jemand.', 'Der Kleine hat einen neuen Schlafplatz.'];
export const KAPITEL = [null,
  { titel: 'Da hinten sitzt etwas', text: ['Klein, struppig, und ein Ohr hängt. Es guckt her und tut so, als würde es nicht gucken.', 'Du musst nichts machen. Manche brauchen ein paar Tage, bis sie jemandem glauben.'], hand: 'Der Kleine duckt sich. Aber er läuft nicht weg.' },
  { titel: 'Er ist näher gekommen', text: ['Ein kleiner Streuner. Er hat sich genau so weit hergesetzt, dass er noch wegrennen könnte.', 'Bis jetzt ist er sitzen geblieben.'], hand: 'Der Kleine legt den Kopf schief.' },
  { titel: 'Er sitzt am Feuer', text: ['Irgendwann in der Nacht hat er sich getraut. Er hat ganz leise gefragt, ob er zu viel Platz braucht.', 'Der Große hat „Hmm“ gesagt. Das hieß Nein.'], hand: 'Der Kleine schnuppert an deiner Hand. Dann lehnt er sich kurz dagegen.' },
  { titel: 'Er bleibt', text: ['Der Große hat seine Pfote ein Stück zur Seite geschoben. Seitdem schläft da jemand.', 'Er ist nicht zu viel. Er ist genau einer.'], hand: 'Der Kleine wedelt im Liegen.' },
];
