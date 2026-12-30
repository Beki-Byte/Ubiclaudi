// Die Katze: Sie taucht erst spät auf, und nur bei jemandem, der hier auch wirklich etwas macht. Pausen machen nichts.
// Gespeichert wird: ab (Besuchstage beim ersten Hinsehen), da (wie nah man sie zuletzt gesehen hat), name.
import { visitDays } from './insight.js';
export const AB_TAG = 40, GEMACHT = 10, ABSTAND = [0, 0, 4, 9];
// Was als „etwas gemacht“ zählt: alles, was man selbst einträgt oder abgibt. Nur Vorbeischauen zählt nicht.
export const ARTEN = ['mood', 'moment', 'worry', 'sleep', 'stein', 'brief', 'bild', 'probe', 'use', 'need', 'schritte', 'gedanke', 'laterne', 'lied'];
export const gemacht = (store) => ARTEN.reduce((n, k) => n + store.all(k).length, 0);
export function katzeStand(store) {
  const d = store.one('katze') || {}, da = d.da || 0, tage = visitDays(store); let soll = 0;
  if (da) soll = ABSTAND.findLastIndex((x) => x <= Math.max(0, tage - (d.ab || 0))); else if (tage >= AB_TAG && gemacht(store) >= GEMACHT) soll = 1;
  return { da, name: d.name || '', naechste: soll > da ? da + 1 : 0 };        // nie eine Stufe überspringen
}
export function katzeKommt(store) {
  const s = katzeStand(store); if (!s.naechste) return s.da;
  store.setOne('katze', { da: s.naechste, ...(s.da ? {} : { ab: visitDays(store) }) }); return s.naechste;
}
export const HINWEIS = [null, 'Im Gras leuchten zwei Augen.', 'Da sitzt jemand und guckt extra weg.', 'Auf deiner Jacke liegt etwas.'];
export const KAPITEL = [null,
  { titel: 'Zwei Augen im Gras', text: ['Sie gucken her. Sie sind gelb und nicht besonders begeistert.', 'Der Große hat ein Ohr gedreht. Er kennt sie wohl.'], hand: 'Die Augen gehen einmal langsam zu und wieder auf. Bei Katzen heißt das etwas Nettes.' },
  { titel: 'Ein Rücken', text: ['Eine graue Katze. Sie hat sich mitten auf die Wiese gesetzt, mit dem Rücken zu dir.', 'Sie weiß genau, dass du da bist. Einer Person, der man nicht traut, dreht man nicht den Rücken zu.'], hand: 'Ein Ohr dreht sich zu dir. Der Rest bleibt, wo er ist.' },
  { titel: 'Das ist jetzt ihre Jacke', text: ['Du hast sie nur kurz hingelegt. Jetzt liegt die Katze drauf und tut so, als wäre das Zufall.', 'Ihr fällt nichts aus Versehen. Das hier auch nicht.'], hand: 'Sie macht die Augen einen Spalt auf, seufzt und schnurrt. Aber nur ganz leise, damit es keiner merkt.' },
];
