import { h, btn, say, dateText, buzz } from '../ui.js';
import { WALKS, EYES } from '../stories.js';
import { speak, hush } from '../voice.js';

const dunkel = () => { const x = new Date().getHours(); return x >= 20 || x < 7; };
export function raus(app) {
  const { ui, world, store } = app;
  world.view('lager'); world.act('sit');
  const weg = app.pref('weg', null);
  if (weg && Date.now() - weg.t < 12 * 3600e3) return zurueck(app, weg);
  let drin = dunkel(), i = Math.floor(Math.random() * WALKS.length);
  const s = ui.sheet('Kurz raus');
  const karte = h('p.zitat', { style: { 'font-size': '20px' }, 'aria-live': 'polite' }), wo = btn('', () => { drin = !drin; draw(); });
  const draw = () => { karte.textContent = WALKS[i][drin ? 1 : 0]; wo.textContent = drin ? 'Ich kann doch raus' : 'Ich kann gerade nicht raus'; };
  draw();
  s.add(h('p', {}, dunkel() ? 'Draußen ist es dunkel. Das Fenster zählt genauso.' : 'Zieh an, was du brauchst. Das hier wartet.'), karte,
    btn('Mach ich', () => { const w = { t: Date.now(), k: WALKS[i][drin ? 1 : 0] }; app.setPref('weg', w); zurueck(app, w); }, 'haupt'),
    h('div.reihe', {}, btn('Andere Karte', () => { i = (i + 1 + Math.floor(Math.random() * (WALKS.length - 1))) % WALKS.length; draw(); }), wo));
  const st = store.all('stein');
  if (st.length) s.add(h('details', {}, h('summary', {}, st.length === 1 ? 'Ein Stein liegt schon am Zelt' : `${st.length} Steine liegen schon am Zelt`), h('ul.liste', {}, st.reverse().slice(0, 60).map((x) => h('li', {}, h('span.leise', {}, dateText(x.d.t, { day: 'numeric', month: 'long' })), h('p', { style: { 'overflow-wrap': 'anywhere' } }, x.d.text || x.d.k))))));
}
function zurueck(app, w) {
  const { ui, store, sound, world } = app;
  const s = ui.sheet('Bis gleich', { onClose: () => app.home() });
  const t = h('input', { type: 'text', id: 'gesehen', maxLength: 200, placeholder: 'Was war da? (wenn du magst)', 'aria-label': 'Was war da?' });
  s.add(h('p.zitat', { style: { 'font-size': '20px' } }, w.k), h('p', {}, 'Leg das Gerät weg oder steck es ein. Wenn du wieder da bist, legst du einen Stein ans Zelt.'), t,
    btn('Bin wieder da', () => { store.add('stein', { text: t.value.trim(), k: w.k }); app.setPref('weg', null); app.applyStones(); world.view('lager'); sound.chime('ok'); const n = store.all('stein').length, b = ui.sheet(n === 1 ? 'Dein erster Stein.' : 'Noch ein Stein.'); b.add(h('p', {}, n === 1 ? 'Er liegt jetzt neben dem Zelt. Mit der Zeit wird ein kleiner Turm daraus.' : `Es sind jetzt ${n}. Der Turm wird höher.`)); app.after(b, 'raus'); }, 'haupt'),
    btn('Doch nicht', () => { app.setPref('weg', null); say('Auch in Ordnung.'); app.home(); }));
}

// Augen ausruhen: vier kurze Schritte
export function augen(app) {
  const { ui, world, sound } = app;
  world.view('himmel'); world.act('lie');
  const num = h('span'), ring = h('div.ring', {}, num), big = h('div.ansage', { 'aria-live': 'polite' }), sub = h('p.dazu');
  const fertig = () => { sound.chime('ende'); world.view('heim'); const s = ui.sheet('Wieder scharf.'); s.add(h('p', {}, 'Nach langem Starren blinzelt man kaum. Das hier darfst du jede Stunde.')); app.after(s, 'bewegen', { routine: 'augen' }); };
  ui.stage([h('div', {}, 'Augen ausruhen'), btn('Aufhören', () => app.go('bewegen'))], [ring, big, sub]);
  let i = -1, t = 0, dur = 0; const vor = app.pref('vorlesen', true);
  const next = () => { i++; if (i >= EYES.length) { fertig(); return; } const [a, b, s] = EYES[i]; big.textContent = a; sub.textContent = b; dur = s; t = 0; sound.pluck(i + 2, 0.4); buzz(40); if (vor) speak(`${a}. ${b}`); };
  const off = world.onFrame((dt) => { t += dt; if (t >= dur) { next(); return; } num.textContent = Math.max(0, Math.ceil(dur - t)); ring.style.setProperty('--p', t / dur); });
  app.onLeave(() => { off(); hush(); });
  next();
}
