import { h, btn, dateText } from '../ui.js';
import { reihen, stricken, garn } from '../decke.js';
import { weatherName } from '../content.js';

export function decke(app) {
  const { ui, world, store } = app, rows = reihen(store);
  world.view('decke'); world.act('sit');
  const s = ui.sheet('Seine Decke', { big: true });
  if (rows.length < 1) { s.add(h('p', {}, 'Noch ist sie leer.')); return; }
  const cv = h('canvas.stoff', { role: 'img', 'aria-label': `Gestrickte Decke mit ${rows.length} Reihen` });
  const rh = rows.length < 12 ? 22 : rows.length < 40 ? 14 : 9, R = 14;
  stricken(cv, rows, 760, rh * 2, R * 2);
  const was = h('p', { 'aria-live': 'polite' }, rows.length === 1 ? 'Das ist die erste Reihe. Jeder Tag, an dem du hier warst, wird eine.' : `${rows.length} Reihen, für jeden Tag, an dem du hier warst, eine. Lücken gibt es nicht, sie wartet einfach.`);
  cv.addEventListener('click', (e) => { const b = cv.getBoundingClientRect(), i = Math.floor(((e.clientY - b.top) / b.height * cv.height - R * 2) / (rh * 2)), r = rows[Math.max(0, Math.min(rows.length - 1, i))]; was.textContent = `${dateText(new Date(`${r.day}T12:00`), { day: 'numeric', month: 'long', year: 'numeric' })}: ${r.x === undefined ? 'einfach da gewesen' : weatherName(r.x, r.y)}${r.knopf ? ', mit Lichtblick' : ''}.`; });
  const probe = (x, y, t) => h('span.probe', {}, h('i', { style: { background: `rgb(${garn(x, y).join(' ')})` } }), t);
  s.add(was, cv, h('div.reihe', {}, probe(0.8, 0.8, 'leicht, viel Strom'), probe(0.8, -0.8, 'leicht, wenig Strom'), probe(-0.8, 0.8, 'schwer, viel Strom'), probe(-0.8, -0.8, 'schwer, wenig Strom'), probe(undefined, 0, 'ohne Wetter')),
    h('p.leise.klein', {}, 'Knöpfe sind Lichtblicke. Auch die schweren Tage halten warm.'),
    h('div.reihe', {}, btn('Als Bild speichern', () => bild(app, rows), 'haupt'), btn('Wetter eintragen', () => app.go('wetter'))));
}
function bild(app, rows) {
  const cv = document.createElement('canvas'), rh = Math.max(8, Math.min(40, Math.floor(1500 / rows.length)));
  stricken(cv, rows, 1200, rh, 40);
  cv.toBlob((b) => { if (b) app.saveFile('decke.png', b); }, 'image/png');
}
