import { h, btn, say, buzz } from '../ui.js';
import { hundStand, hundKommt, KAPITEL } from '../hund.js';

// Nach dem Streuner sehen: Ist er näher gekommen, läuft er jetzt los.
export function hund(app) {
  const { world, store, ui, sound } = app, neu = hundStand(store).naechste, n = hundKommt(store), k = KAPITEL[n], name = hundStand(store).name;
  if (neu > 1) world.hund.geh(n); else world.hund.set(n);
  world.hund.blick(); world.view('hund'); world.act('sit');
  const s = ui.sheet(name || k.titel); world.st.lazy = false;
  const da = h('p.leise', { 'aria-live': 'polite' });
  s.add(k.text.map((t) => h('p', {}, t)), da, btn('Hand hinhalten', () => { hundAntwort(app, false); da.textContent = k.hand; }, 'neben'));
  if (n === 4) {
    const i = h('input', { type: 'text', id: 'hund-name', maxLength: 24, placeholder: 'Sein Name', value: name, autocomplete: 'off' });
    const ok = () => { const v = i.value.trim(); if (!v) { i.focus(); return; } store.setOne('hund', { name: v }); hundAntwort(app, false); say(`${v} spitzt das Ohr, das nicht hängt.`); app.home(); };
    i.addEventListener('keydown', (e) => e.key === 'Enter' && ok());
    s.add(h('label', { htmlFor: 'hund-name' }, 'Wie heißt er?'), i, btn('So heißt er', ok, 'haupt'));
  }
  s.add(btn('Zurück', () => app.home(), n === 4 ? 'neben' : 'haupt'));
}
export function hundAntwort(app, sagen = true) {
  const { da, name } = hundStand(app.store); if (!da) return;
  app.world.hund.antwort(); app.sound.pluck(6, 0.3); app.sound.pluck(8, 0.22, 0.12); buzz(20);
  if (sagen) say(name && da === 4 ? `${name} wedelt im Liegen.` : KAPITEL[da].hand);
}
