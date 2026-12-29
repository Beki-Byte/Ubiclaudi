import { h, btn, choice, say } from '../ui.js';
import { klingtNachNot } from '../schritte.js';

// Nach einer Woche einmal nachfragen. Nichts geht von allein raus: Man sieht den Text, kopiert ihn und schickt ihn selbst.
export const KONTO = 'lean_on.app', DM = `https://ig.me/m/${KONTO}`;
const WIE = [['gut', 'Voll schön'], ['ok', 'Ganz okay'], ['nein', 'Eher nicht meins']];
const MAG = ['Den Großen', 'Den kleinen Hund', 'Anlehnen und atmen', 'Das Kraulen', 'Dass ich etwas abgeben kann', 'Die Karten über mich', 'Etwas anderes'];
const STOERT = ['Es ruckelt', 'Zu viel Text', 'Ich finde nicht alles', 'Etwas klappt nicht', 'Gar nichts'];
export function alsNachricht({ wie, mag, stoert, frei }) {
  const w = WIE.find(([k]) => k === wie)?.[1];
  return ['Lean On 🐾', w ? `Wie ist es hier? ${w}` : '', mag.length ? `Das mag ich: ${mag.join(', ')}` : '', stoert.length ? `Das stört mich: ${stoert.join(', ')}` : '', frei ? `Und noch: ${frei}` : ''].filter(Boolean).join('\n');
}
export function meinung(app) {
  const { ui, world } = app; world.view('heim'); world.act('sit');
  const s = ui.sheet('Wie findest du es hier?', { big: true }), a = { wie: null, mag: new Set(), stoert: new Set() };
  const mehrere = (name, l, set) => h('div.reihe', { role: 'group', 'aria-label': name }, l.map((t) => h('button.wort', { type: 'button', 'aria-pressed': 'false', onclick: (e) => { set.has(t) ? set.delete(t) : set.add(t); e.currentTarget.setAttribute('aria-pressed', String(set.has(t))); } }, t)));
  const frei = h('textarea', { id: 'meinung-frei', maxLength: 400, placeholder: 'Zum Beispiel, was du dir wünschst' });
  s.add(h('p', {}, 'Lean On ist noch ganz neu. Deine Antwort hilft, es besser zu machen.'),
    h('h3', {}, 'Wie ist es hier?'), choice('Wie ist es hier?', WIE, null, (v) => { a.wie = v; }),
    h('h3', {}, 'Was magst du?'), mehrere('Was magst du?', MAG, a.mag),
    h('h3', {}, 'Was stört dich?'), mehrere('Was stört dich?', STOERT, a.stoert),
    h('label', { htmlFor: 'meinung-frei' }, 'Noch etwas?'), frei,
    h('p.leise', {}, 'Schreib nichts rein, was sehr privat ist. Deine Einträge kommen nicht mit.'),
    btn('Nachricht ansehen', () => {
      const text = frei.value.trim(); if (klingtNachNot(text)) { app.go('hilfe'); return; }
      if (!a.wie && !a.mag.size && !a.stoert.size && !text) { say('Tipp erst etwas an.'); return; }
      app.setPref('meinung', 1); schicken(app, alsNachricht({ wie: a.wie, mag: [...a.mag], stoert: [...a.stoert], frei: text }));
    }, 'haupt'), btn('Lieber nicht', () => { app.setPref('meinung', 1); app.home(); }));
}
function schicken(app, text) {
  const s = app.ui.sheet('Deine Nachricht'), feld = h('textarea', { readOnly: true, 'aria-label': 'Deine Nachricht', value: text, rows: Math.min(9, text.split('\n').length + 2) });
  const los = h('a.haupt.knopf', { href: DM, target: '_blank', rel: 'noopener' }, 'Insta öffnen');
  s.add(h('p', {}, `Kopier sie und füg sie in eine Nachricht an @${KONTO} ein. Vorher geht nichts raus.`), feld,
    btn('Text kopieren', async () => { try { await navigator.clipboard.writeText(text); say('Kopiert.'); los.focus(); } catch { feld.focus(); feld.select(); say('Halte den Text gedrückt und kopier ihn.'); } }), los,
    h('p.leise', {}, `Dort sieht man deinen Insta-Namen. Wenn es dir gerade schlecht geht, ist das nicht der richtige Ort. Dafür gibt es „Zu viel gerade“.`), btn('Fertig', () => app.home()));
}
