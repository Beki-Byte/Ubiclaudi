import { h, btn, say, buzz } from '../ui.js';
import { katzeStand, katzeKommt, KAPITEL } from '../katze.js';

// Nach der Katze gucken. Sie tut so, als hätte sie es nicht gemerkt.
export function katze(app) {
  const { world, store, ui } = app, n = katzeKommt(store), k = KAPITEL[n], name = katzeStand(store).name; if (!k) { app.home(); return; }
  world.katze.set(n); world.katze.blick(); world.view('katze'); world.act('sit');
  const s = ui.sheet(name || k.titel); world.st.lazy = false;
  const da = h('p.leise', { 'aria-live': 'polite' });
  s.add(k.text.map((t) => h('p', {}, t)), da, btn(n === 1 ? 'Langsam blinzeln' : 'Hand hinhalten', () => { katzeAntwort(app, false); da.textContent = k.hand; }, 'neben'));
  if (n === 3) {
    const i = h('input', { type: 'text', id: 'katze-name', maxLength: 24, placeholder: 'Ihr Name', value: name, autocomplete: 'off' });
    const ok = () => { const v = i.value.trim(); if (!v) { i.focus(); return; } store.setOne('katze', { name: v }); katzeAntwort(app, false); say(`${v} hat es gehört. Sie zeigt es nur nicht.`); app.home(); };
    i.addEventListener('keydown', (e) => e.key === 'Enter' && ok());
    s.add(h('label', { htmlFor: 'katze-name' }, 'Wie heißt sie?'), i, btn('So heißt sie', ok, 'haupt'));
  }
  s.add(btn('Zurück', () => app.home(), n === 3 ? 'neben' : 'haupt'));
}
export function katzeAntwort(app, sagen = true) {
  const { da, name } = katzeStand(app.store); if (!da) return;
  app.world.katze.antwort(); app.sound.pluck(3, 0.26); app.sound.pluck(5, 0.2, 0.16); buzz(15);
  if (sagen) say(name && da === 3 ? `${name} schnurrt heimlich.` : KAPITEL[da].hand);
}
