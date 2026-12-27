import { h, btn, choice, buzz } from '../ui.js';
const SAETZE = [['Zuschauen', 'Schau zu, wie die Farbe ins Wasser läuft. Das ist gerade dein ganzer Beruf.'], ['Riechen', 'Halt die Nase drüber. Vorsichtig, es ist heiß.'], ['Hände', 'Leg die Hände in die Nähe der Tasse, bis sie warm werden.'], ['Schultern', 'Die dürfen jetzt runter. Der Tee macht das allein.'], ['Hören', 'Was ist das leiseste Geräusch, das du hörst?'], ['Nichts', 'Hier kommt nichts mehr. Das ist die beste Stelle.']];
export function tee(app) {
  const { ui, world, sound } = app;
  world.view('lager'); world.act('sit');
  let min = app.pref('tee', 5);
  const s = ui.sheet('Tee');
  s.add(h('p', {}, 'Oder Kakao. Oder heißes Wasser mit irgendwas. Setz Wasser auf und komm wieder, wenn es in der Tasse ist.'), choice('Ziehzeit', [[3, '3 Min.'], [5, '5 Min.'], [8, '8 Min.'], [10, '10 Min.']], min, (v) => { min = Number(v); app.setPref('tee', min); }), btn('Ist aufgegossen', () => zieht(app, min), 'haupt'));
  sound.chime('ein');
}
function zieht(app, min) {
  const { ui, world, sound } = app, end = Date.now() + min * 6e4; let k = -1, fertig = false;
  const num = h('span'), ring = h('div.ring', { role: 'timer', 'aria-label': 'Restzeit' }, num), big = h('div.ansage', { 'aria-live': 'polite' }), sub = h('p.dazu'), wake = app.keepAwake();
  ui.stage([h('div', {}, 'Tee'), btn('Schon fertig', () => aus(false))], [ring, big, sub]);
  const aus = (von) => { if (fertig) return; fertig = true; if (von) { sound.chime('traum'); buzz([120, 80, 120]); } const s = ui.sheet('Er ist so weit.'); s.add(h('p', {}, 'Den ersten Schluck ohne Bildschirm. Der Rest ist egal.')); app.after(s, 'tee'); };
  const off = world.onFrame(() => { const l = Math.max(0, end - Date.now()), p = 1 - l / (min * 6e4); num.textContent = `${Math.floor(l / 6e4)}:${String(Math.floor(l / 1000) % 60).padStart(2, '0')}`; ring.style.setProperty('--p', p); const i = Math.min(SAETZE.length - 1, Math.floor(p * SAETZE.length)); if (i !== k) { k = i; [big.textContent, sub.textContent] = SAETZE[i]; sound.pluck(2 + i, 0.22); } if (!l) aus(true); });
  app.onLeave(() => { off(); wake(); });
}
