import { h, btn, say } from '../ui.js';
import { speak, hush, hasVoice } from '../voice.js';

const IMMER = ['Ich kann gerade nicht sprechen. Ich verstehe dich aber gut.', 'Mir ist gerade alles zu viel. Ich brauche kurz Ruhe.', 'Kannst du bei mir bleiben? Du musst nichts sagen.', 'Bitte fass mich nicht an.', 'Ich muss kurz raus. Ich komme wieder.', 'Kannst du bitte jemanden für mich anrufen?'];

// Hinhalten statt erklären: ein Satz, sehr groß.
export function zeigen(app, text) {
  const { ui, world, store } = app;
  world.view('lager'); world.act('sit');
  const s = ui.sheet('Zeigekarten', { big: true }), z = store.one('zettel') || {};
  const karte = (t, weg) => h('li', {}, h('button.gang', { type: 'button', onclick: () => gross(app, t) }, t), weg ? h('div.reihe', {}, app.confirmBtn('Karte löschen', 'Wirklich löschen', weg, 'mini')) : null);
  const neu = h('textarea', { id: 'zeigetext', rows: 2, maxLength: 220, placeholder: 'Was soll die andere Person wissen?', 'aria-label': 'Eigene Karte' });
  const eigene = store.all('zeige');
  s.add(h('p', {}, 'Tipp eine Karte an und halte sie jemandem hin. Dann musst du nichts sagen.'),
    app.mich.zeig.length ? h('h3', {}, 'Passend zu dir') : null, app.mich.zeig.length ? h('ul.karten', {}, app.mich.zeig.map((t) => karte(t))) : null,
    eigene.length ? h('h3', {}, 'Deine eigenen') : null, eigene.length ? h('ul.karten', {}, eigene.map((x) => karte(x.d.text, () => { store.remove(x.id); zeigen(app); }))) : null,
    h('h3', {}, 'Für jeden Tag'), h('ul.karten', {}, [...IMMER, ...(z.who ? [`Bitte ruf für mich an: ${z.who}`] : [])].map((t) => karte(t))),
    h('h3', {}, 'Eigene Karte'), neu, btn('Karte machen', () => { const t = neu.value.trim(); if (!t) { neu.focus(); return; } store.add('zeige', { text: t }); neu.value = ''; say('Die Karte liegt bei deinen eigenen.'); zeigen(app); }, 'haupt'));
  if (typeof text === 'string') gross(app, text);
}

function gross(app, text) {
  const satz = h('p', { tabIndex: -1, style: { '--n': Math.max(24, text.length) } }, text), wach = app.keepAwake();
  let um = false, zu = false;
  const el = h('section.zeigekarte', { role: 'dialog', 'aria-label': 'Karte zum Zeigen' }, satz, h('div.reihe', {}, btn('Umdrehen', () => { um = !um; satz.style.rotate = um ? '180deg' : ''; }), hasVoice() ? btn('Vorlesen', () => speak(text, { rate: 0.95 })) : null, btn('Fertig', () => aus())));
  const aus = () => { if (zu) return; zu = true; wach(); hush(); el.remove(); };
  el.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); aus(); } });
  app.onLeave(aus); app.ui.root.append(el); satz.focus();
}
