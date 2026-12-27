import { h, btn, say, dateText } from '../ui.js';

// Einen Gedanken sortieren: vier Fragen, dann ein Satz, der auch stimmt.
export function sortieren(app, text = '') {
  const { ui, store, sound, world } = app;
  world.view('kopf'); world.act('lean');
  const a = { text, sicher: '', freund: '', satz: '' };
  const steps = [
    ['text', 'Was genau sagt der Gedanke?', 'Schreib ihn so auf, wie er im Kopf klingt.', 'z. B. „Das wird bestimmt peinlich.“'],
    ['sicher', 'Was davon weißt du sicher?', 'Und was vermutest du nur? Beides darf hier stehen.', 'Sicher ist … Ich vermute …'],
    ['freund', 'Was würdest du jemandem sagen, den du magst?', 'Stell dir vor, der Gedanke käme von dieser Person.', 'Ich würde sagen …'],
    ['satz', 'Welcher Satz stimmt auch?', 'Er muss nicht fröhlich sein. Nur wahr.', 'z. B. „Es kann komisch werden, und ich überlebe es.“'],
  ];
  const go = (i) => {
    const [k, titel, hilfe, ph] = steps[i];
    const s = ui.sheet(titel, { onClose: () => app.home() });
    const t = h('textarea', { id: `denken-${k}`, 'aria-label': titel, placeholder: ph }); t.value = a[k];
    const keep = () => { a[k] = t.value.trim(); };
    s.add(i > 0 ? h('p.zitat', {}, a.text) : null, h('p', {}, hilfe), t,
      h('div.reihe', {}, i > 0 ? btn('Zurück', () => { keep(); go(i - 1); }) : null, btn(i === 3 ? 'Fertig' : 'Weiter', () => { keep(); if (!a[k] && (i === 0 || i === 3)) { t.focus(); return; } if (i < 3) go(i + 1); else ende(); }, 'haupt')),
      h('p.leise.klein', {}, `Frage ${i + 1} von 4. ${i === 1 || i === 2 ? 'Du kannst sie auch leer lassen.' : ''}`));
    t.focus({ preventScroll: true });
  };
  const ende = () => {
    store.add('gedanke', { ...a }); sound.hum(true);
    const s = ui.sheet('Beides darf dastehen.');
    s.add(h('p.leise', {}, 'Vorher'), h('p.zitat', {}, a.text), h('p.leise', {}, 'Stimmt auch'), h('p.zitat', { style: { background: 'var(--pelz3)' } }, a.satz));
    app.after(s, 'sortieren');
  };
  go(text ? 1 : 0);
}

// --- Brief an später -------------------------------------------------------
export const post = (store) => store.all('brief').filter((b) => !b.d.gelesen && b.d.am <= Date.now());
export function brief(app) {
  const { ui, store, sound, world } = app;
  world.view('lager'); world.act('sit');
  const da = post(store)[0];
  if (da) return lesen(app, da);
  const plus = (m) => { const d = new Date(); const day = d.getDate(); d.setMonth(d.getMonth() + m, 1); d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); d.setHours(8, 0, 0, 0); return d; };
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const s = ui.sheet('Brief an später');
  const t = h('textarea', { id: 'brief', 'aria-label': 'Dein Brief', placeholder: 'Hallo du, gerade ist …', style: { 'min-height': '170px' } });
  const morgen = new Date(Date.now() + 864e5), datum = h('input', { type: 'date', id: 'brief-am', min: iso(morgen), value: iso(plus(3)) });
  const kurz = h('div.reihe', {}, [[1, 'in einem Monat'], [3, 'in drei Monaten'], [12, 'in einem Jahr']].map(([m, n]) => h('button.wort', { type: 'button', onclick: () => { datum.value = iso(plus(m)); } }, n)));
  s.add(h('p', {}, 'Er bewahrt ihn auf, bis der Tag da ist. Erzähl, was gerade los ist, oder frag dich etwas.'), t, h('label.feld', {}, 'Ankommen soll er am', datum), kurz,
    btn('Zukleben', () => { if (!t.value.trim()) { t.focus(); return; } const am = new Date(`${datum.value}T08:00`).getTime(); if (!(am > Date.now())) { say('Such einen Tag, der noch kommt.'); datum.focus(); return; } store.add('brief', { text: t.value.trim(), am, gelesen: 0 }); sound.chime('ok'); say(`Zugeklebt. Er kommt am ${dateText(am, { day: 'numeric', month: 'long', year: 'numeric' })}.`); app.home(); }, 'haupt'));
  const weg = store.all('brief').filter((b) => !b.d.gelesen), alt = store.all('brief').filter((b) => b.d.gelesen);
  if (weg.length) s.add(h('h3', {}, 'Unterwegs'), h('ul.liste', {}, weg.sort((x, y) => x.d.am - y.d.am).map((b) => h('li', {}, `Kommt am ${dateText(b.d.am, { day: 'numeric', month: 'long', year: 'numeric' })}`))));
  if (alt.length) s.add(h('h3', {}, 'Schon angekommen'), ...alt.reverse().map((b) => h('button.gang', { type: 'button', onclick: () => lesen(app, b) }, h('b', {}, dateText(b.d.t, { day: 'numeric', month: 'long', year: 'numeric' })), h('span', {}, `${b.d.text.slice(0, 60)}${b.d.text.length > 60 ? ' …' : ''}`))));
}
function lesen(app, b) {
  const neu = !b.d.gelesen;
  const s = app.ui.sheet(neu ? 'Post von dir' : 'Dein Brief', { big: true });
  app.sound.chime('traum');
  if (neu) app.store.patch(b.id, { gelesen: Date.now() });
  s.add(h('p.leise', {}, `Geschrieben am ${dateText(b.d.t, { day: 'numeric', month: 'long', year: 'numeric' })}`), h('p.zitat', { style: { 'font-size': '19px' } }, b.d.text), h('div.reihe', {}, btn('Antworten', () => brief(app), 'haupt'), app.confirmBtn('Löschen', 'Wirklich löschen', () => { app.store.remove(b.id); app.home(); })));
}
