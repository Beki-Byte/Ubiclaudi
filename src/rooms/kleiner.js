import { h, btn, say } from '../ui.js';
import { klingtNachNot, saeubern, auftrag, naechster } from '../schritte.js';

let claude3 = null;                       // Claude, falls die Seite in claude.ai läuft
try { globalThis.claude?.use?.('sample').then((s) => { claude3 = s; }).catch(() => {}); } catch { /* geht auch ohne */ }

export const offeneSchritte = (store) => store.all('schritte').filter((s) => !s.d.end && naechster(s.d) >= 0);

export function kleiner(app, text = '') {
  const { ui, world, store } = app;
  world.view('lager'); world.act('sit');
  const s = ui.sheet('Kleiner machen'), da = offeneSchritte(store);
  const t = h('textarea', { id: 'brocken', 'aria-label': 'Was ist gerade zu groß?', placeholder: 'z. B. Zimmer aufräumen' }); t.value = text;
  const ok = (f) => () => { const v = t.value.trim(); if (!v) { t.focus(); return; } if (klingtNachNot(v)) { not(app); return; } f(v); };
  if (da.length && !text) s.add(...da.slice(-4).reverse().map((x) => h('button.gang.fort', { type: 'button', onclick: () => nur(app, x.id) }, h('b', {}, x.d.text), h('span', {}, `Als Nächstes: ${x.d.steps[naechster(x.d)].t}`))), h('h3', {}, 'Etwas Neues'));
  s.add(h('p', {}, 'Was liegt da so groß herum, dass man gar nicht anfangen mag?'), t, h('div.reihe', {}, claude3 ? btn('Claude soll zerlegen', ok((v) => fragen(app, v)), 'haupt') : null, btn('Selbst zerlegen', ok((v) => selbst(app, v)), claude3 ? 'neben' : 'haupt')), claude3 ? h('p.leise.klein', {}, 'Nur dieser eine Text geht dafür an Claude, sonst nichts von hier.') : null);
}
function not(app) { const s = app.ui.sheet('Das klingt nach mehr als einem Brocken.'); s.add(h('p', {}, 'Dafür sind kleine Schritte nicht das Richtige. Es gibt Menschen, die jetzt gern zuhören, auch wenn du nicht weißt, wie du anfangen sollst.'), btn('Menschen erreichen', () => app.go('hilfe'), 'haupt'), btn('Zu ihm', () => app.go('viel'))); }

async function fragen(app, ziel, von) {
  if (klingtNachNot(`${ziel} ${von?.t || ''}`)) { not(app); return; }
  const { ui } = app, ab = new AbortController(); let weg = false;
  const s = ui.sheet('Moment …', { onClose: () => (von ? nur(app, von.id) : kleiner(app, ziel)) });
  app.onLeave(() => { weg = true; ab.abort(); });
  s.add(h('p', { role: 'status' }, 'Es wird gerade klein geschnitten.'), btn('Doch selbst', () => selbst(app, ziel, von)));
  const uhr = setTimeout(() => ab.abort(), 60000);
  try {
    const a = await claude3.json(auftrag(ziel, von?.t), { modelTier: 'default', signal: ab.signal });
    if (weg) return;
    if (a?.not) { not(app); return; }
    const l = saeubern(a?.schritte); if (l.length < 2) throw new Error('leer');
    pruefe(app, ziel, l, von);
  } catch (e) { if (weg) return; if (e?.code === 'not_granted') claude3 = null; say(e?.code === 'rate_limited' ? 'Claude hat gerade viel zu tun. Mach es solange selbst.' : 'Das hat gerade nicht geklappt. Mach es solange selbst.'); selbst(app, ziel, von); } finally { clearTimeout(uhr); }
}
function selbst(app, ziel, von) { pruefe(app, ziel, ['', '', ''], von); }
function pruefe(app, ziel, l, von) {
  const leer = !l[0], { ui, store } = app, s = ui.sheet(von ? 'Noch kleiner' : ziel.length > 40 ? 'Dein Brocken' : ziel, { onClose: () => (von ? nur(app, von.id) : kleiner(app, ziel)) });
  const HINT = ['Was tun deine Hände zuerst?', 'Und dann?', 'Wo darfst du aufhören?'], box = h('div', { style: { display: 'grid', gap: '9px' } });
  const feld = (v, i) => h('input', { type: 'text', maxLength: 160, value: v, 'aria-label': `Schritt ${i + 1}`, placeholder: HINT[i] || 'Und dann?' });
  box.append(...l.map(feld));
  s.add(von ? h('p.zitat', {}, von.t) : ziel.length > 40 ? h('p.zitat', {}, ziel) : null, h('p', {}, leer ? 'Der erste Schritt darf albern klein sein: Heft aus der Tasche nehmen. Aufstehen.' : 'So könnte es gehen. Änder ruhig alles.'), box, h('div.reihe', {}, btn('Noch einer', () => { if (box.children.length < 9) { box.append(feld('', box.children.length)); box.lastChild.focus(); } }), btn('So machen wir es', () => {
    const steps = saeubern([...box.children].map((i) => i.value)).map((t) => ({ t, done: 0 })); if (!steps.length) { box.firstChild.focus(); return; }
    if (von) { const it = store.get(von.id), a = [...it.d.steps]; a.splice(von.i, 1, ...steps); store.patch(von.id, { steps: a }); nur(app, von.id); } else nur(app, store.add('schritte', { text: ziel.slice(0, 200), steps }).id);
  }, 'haupt')));
  if (leer) box.firstChild.focus({ preventScroll: true });
}
// Immer nur ein Schritt. Der Rest ist noch gar nicht dran.
function nur(app, id) {
  const { ui, store, sound, world } = app, it = store.get(id); if (!it) { kleiner(app); return; }
  const i = naechster(it.d), st = it.d.steps;
  if (i < 0) { store.patch(id, { end: Date.now() }); world.eye(1); setTimeout(() => world.eye(0), 2400); sound.chime('ok'); const s = ui.sheet('Das war alles.'); s.add(h('p', {}, `${it.d.text}: weg vom Tisch. Er hat ein Auge aufgemacht, um es zu sehen.`)); app.after(s, 'kleiner'); return; }
  const s = ui.sheet('Nur das:');
  s.add(h('p.zitat.schritt', {}, st[i].t), btn('Erledigt', () => { sound.pluck(Math.min(8, 2 + i), 0.45); store.patch(id, { steps: st.map((x, k) => (k === i ? { ...x, done: Date.now() } : x)) }); nur(app, id); }, 'haupt'),
    h('div.reihe', {}, btn('Noch zu groß', () => { const von = { id, i, t: st[i].t }; if (claude3) fragen(app, it.d.text, von); else selbst(app, it.d.text, von); }), i < st.length - 1 ? btn('Später', () => { const a = [...st]; a.push(...a.splice(i, 1)); store.patch(id, { steps: a }); nur(app, id); }) : null, btn('Reicht für heute', () => { sound.hum(); say('Gut. Es liegt hier und wartet nicht.'); app.home(); })),
    i ? h('details', {}, h('summary', {}, i === 1 ? 'Einer ist schon geschafft' : `${i} sind schon geschafft`), h('ul.liste', {}, st.slice(0, i).map((x) => h('li.leise', {}, x.t)))) : null,
    app.confirmBtn('Ganz weglegen', 'Wirklich weglegen', () => { store.remove(id); app.home(); }));
}
