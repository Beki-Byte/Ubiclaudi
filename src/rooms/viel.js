import { h, btn, buzz, say } from '../ui.js';
import { SENSES } from '../content.js';
import { hilfen, LANDNAMEN } from '../hilfen.js';
import { LAENDER, land, setLand } from '../sprache.js';
import { PATTERNS, pace } from '../breath.js';

// Zu viel gerade. Sofort da, nichts zu lesen, nichts zu entscheiden.
export function viel(app) {
  const { world, sound, ui, store } = app;
  world.view('kopf'); world.act('lean'); world.eye(1); app.dim(0.22);
  setTimeout(() => world.eye(0), 5200);
  if (sound.on) sound.mix({ herz: 0.6, atem: 0.6, brumm: 0.25 }, 0.6);
  const big = h('div.ansage', { 'aria-live': 'polite' }), sub = h('p.dazu', { 'aria-live': 'polite' }), box = h('div');
  const nextB = btn('Weiter', () => step(n + 1), 'haupt');
  ui.stage([btn('Menschen erreichen', () => hilfe(app)), btn('Schließen', () => ende(), 'neben')], [big, sub, box, h('div.reihe', {}, btn('Unauffällig', () => still(app)), nextB)]);
  let n = -1, off = null;
  const quit = () => { off?.(); off = null; world.breathe(null); };
  app.onLeave(() => { quit(); world.eye(0); app.dim(0); app.autoSound(); });
  const ohneAtem = 'atmen' in app.mich.weg;
  const steps = [
    () => { big.textContent = 'Er ist da.'; sub.textContent = 'Du musst gerade nichts entscheiden. Drück beide Füße fest in den Boden.'; box.replaceChildren(); },
    () => {
      sub.textContent = 'Nur das Ausatmen ist wichtig. Lang, wie durch einen Strohhalm.'; box.replaceChildren();
      let t = 0, ph = '';
      off = world.onFrame((dt) => { t += dt; const s = pace(app.mich.br.atem ? PATTERNS.lang : PATTERNS.seufzer, t); if (s.phase !== ph) { ph = s.phase; big.textContent = { in: 'Ein', mehr: 'noch ein bisschen', out: 'Laaang aus' }[ph]; buzz(ph === 'out' ? [12, 60, 12, 60, 12, 60, 12] : 30); sound.pluck({ in: 2, mehr: 4, out: 0 }[ph], 0.25); } world.breathe(s.level); });
    },
    ...SENSES.map((q) => () => {
      big.textContent = `${q.n} ${q.text}`; sub.textContent = q.tip; let left = q.n;
      box.replaceChildren(h('div.sinne', {}, Array.from({ length: q.n }, (_, i) => h('button', { type: 'button', 'aria-pressed': 'false', 'aria-label': `Gefunden ${i + 1}`, onclick: (e) => { if (e.currentTarget.getAttribute('aria-pressed') === 'true') return; e.currentTarget.setAttribute('aria-pressed', 'true'); sound.pluck(5 - left + i, 0.35); buzz(20); if (!--left) setTimeout(() => step(n + 1), 700); } }))));
    }),
    () => {
      const z = store.one('zettel');
      big.textContent = 'Es wird schon leiser.';
      sub.textContent = z?.text || 'So ein Moment hat immer ein Ende, auch wenn er anders tut.';
      box.replaceChildren(z?.who ? h('p', {}, `Du kannst dich melden bei: ${z.who}`) : '');
      nextB.textContent = 'Ich bleibe noch kurz'; nextB.onclick = null;
    },
  ];
  if (ohneAtem) steps.splice(1, 1);
  function step(i) { if (i === n) return; if (i >= steps.length) { i = 1; nextB.textContent = 'Weiter'; } quit(); n = i; steps[i](); }
  function ende() { if (n < 1) { app.home(); return; } const s = ui.sheet('Du hast das geschafft.'); s.add(h('p', {}, 'Trink einen Schluck Wasser. Sonst muss heute nichts mehr sein.'), h('div.reihe', {}, btn('Menschen erreichen', () => hilfe(app)), !store.locked && store.one('plan') ? btn('Mein Plan', () => app.go('plan')) : null)); app.after(s, 'viel'); }
  step(0);
}

// Schwarzer Bildschirm, ein Punkt, ein leises Vibrieren: für Orte, an denen niemand etwas merken soll.
function still(app) {
  const dot = h('i'), tip = h('span', {}, 'Doppelt tippen zum Beenden');
  const el = h('button.still', { type: 'button', 'aria-label': 'Unauffälliger Atemtakt. Doppelt tippen oder Escape zum Beenden.', ondblclick: () => out() }, dot, tip);
  app.ui.root.append(el); el.focus();
  const was = app.sound.on; if (was) app.sound.enable(false);
  setTimeout(() => { tip.style.opacity = 0; }, 3500);
  let t = 0, ph = '', lastTap = 0;
  el.addEventListener('pointerup', () => { const n = performance.now(); if (n - lastTap < 380) out(); lastTap = n; });
  const wake = app.keepAwake();
  const off = app.world.onFrame((dt) => { t += dt; const s = pace(PATTERNS.lang, t); dot.style.transform = `scale(${0.35 + s.level * 1.5})`; if (s.phase !== ph) { ph = s.phase; buzz(ph === 'in' ? 60 : [18, 90, 18]); } });
  let gone = false;
  const out = () => { if (gone) return; gone = true; off(); wake(); el.remove(); if (was) app.sound.enable(true); };
  app.onLeave(out);
  el.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); out(); } });
}

function landwahl() {
  const s = h('select', { id: 'land', onchange: () => { if (setLand(s.value)) location.reload(); else say('Hier lässt sich leider nichts speichern.'); } }, LAENDER.map((l) => h('option', { value: l }, LANDNAMEN[l])));
  s.value = land; return s;
}
export function hilfe(app) {
  const { ui, world, store } = app;
  world.view('kopf');
  const s = ui.sheet('Menschen erreichen', { big: true });
  const z = store.one('zettel') || {};
  if (!store.locked) s.add(h('div.reihe', {}, btn(store.one('plan') ? 'Mein Plan' : 'Einen Plan machen', () => app.go('plan'), 'haupt'), btn('Etwas zeigen statt sagen', () => app.go('zeigen'))));
  s.add(z.who ? h('p.zitat', {}, `Deine Leute: ${z.who}`) : null,
    h('ul.liste', {}, hilfen().map((k) => h('li', {}, h('b', {}, k.name), !k.number ? null : h('div', {}, h('a.nummer', k.url ? { href: k.url, target: '_blank', rel: 'noopener' } : { href: `tel:${k.tel}` }, k.number)), h('p.leise', {}, k.when)))),
    h('label.feld', {}, 'Nummern für', landwahl()), h('p.leise.klein', {}, 'Es muss nicht „schlimm genug“ sein, um anzurufen.'));
  if (store.locked) return;
  s.add(h('h3', {}, 'Dein Zettel für solche Momente'), h('p.leise', {}, 'Schreib ihn, wenn es dir gut geht. Er taucht dann auf, wenn es zu viel ist.'));
  const a = h('textarea', { id: 'zettel', placeholder: 'Ein Satz an dich selbst', 'aria-label': 'Ein Satz an dich selbst' }), b = h('input', { type: 'text', id: 'leute', placeholder: 'Wer dir guttut, gern mit Nummer', 'aria-label': 'Wer dir guttut' });
  a.value = z.text || ''; b.value = z.who || '';
  s.add(a, b, btn('Zettel merken', () => { store.setOne('zettel', { text: a.value.trim(), who: b.value.trim() }); say('Gemerkt.'); app.home(); }, 'haupt'));
}
