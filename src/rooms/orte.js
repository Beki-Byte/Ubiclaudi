import { h, btn } from '../ui.js';
import { ORTE } from '../world/orte.js';

// Er zieht um. Dafür muss er nicht aufwachen.
export function orte(app) {
  const { ui, world } = app;
  const cur = app.pref('ort', 'steppe');
  world.view('ort'); world.act('sit');
  const s = ui.sheet('Wo soll er schlafen?');
  const g = h('div', { role: 'radiogroup', 'aria-label': 'Ort', style: { display: 'grid', gap: '9px' } });
  for (const [k, o] of Object.entries(ORTE)) g.append(h('button.gang.wahlgang', { type: 'button', role: 'radio', 'aria-checked': String(k === cur), onclick: (e) => { for (const b of g.children) b.setAttribute('aria-checked', String(b === e.currentTarget)); app.setPref('ort', k); app.applyOrt(); app.autoSound(1.2); app.sound.chime('ein'); } }, h('b', {}, o.name), h('span', {}, o.text)));
  s.add(g, btn('Hier bleiben wir', () => app.home(), 'haupt'));
}
