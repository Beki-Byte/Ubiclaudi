import { h, btn, say, dateText, buzz } from '../ui.js';

const FARBE = ['#f7ead2', '#f3dfb4', '#eab155', '#e39a55', '#d8694f', '#c9728a', '#a98bc0', '#8fb0c9', '#a9bd87'];
const paare = (a) => { const o = []; for (let i = 0; i + 1 < a.length; i += 2) o.push([a[i], a[i + 1]]); return o; };
// Neun Saiten. Sie sind so gestimmt, dass nichts falsch klingen kann.
export function zupfen(app) {
  const { ui, world, sound, store } = app;
  world.view('lager'); world.act('sit'); app.needSound();
  const t0 = Date.now();
  const cv = h('canvas.harfe', { tabIndex: 0, role: 'application', 'aria-label': 'Neun Saiten. Tasten 1 bis 9 zupfen.' }), sub = h('p.dazu', { role: 'status' }, 'Tipp oder streich über die Saiten. Falsche Töne gibt es hier nicht.'), row = h('div.reihe', { style: { 'justify-content': 'center' } });
  const S = FARBE.map(() => ({ a: 0, t: 0 }));
  let rec = null, spiel = null, lied = null, summ = 0;
  const zupf = (i, v = 0.5, eigen = true) => { S[i].a = 1; S[i].t = 0; sound.pluck(i, v); world.flare(); if (eigen) { buzz(8); if (rec) { rec.n.push([Math.round(performance.now() - rec.t), i]); if (rec.n.length >= 400) fertig(); } if (++summ % 14 === 0) { sound.hum(summ % 28 === 0); sub.textContent = 'Er summt mit. Ein bisschen daneben, aber mit Gefühl.'; } } };
  const knoepfe = () => row.replaceChildren(...(rec ? [btn('Fertig', fertig, 'haupt')] : spiel ? [btn('Stopp', () => { spiel = null; knoepfe(); }, 'haupt')] : [btn('Aufnehmen', () => { rec = { t: performance.now(), n: [] }; sub.textContent = 'Er hört zu.'; knoepfe(); }, lied ? 'neben' : 'haupt'), ...(lied ? [btn('Noch mal hören', () => los(lied), 'haupt')] : []), ...(store.all('lied').length ? [btn('Deine Lieder', liste)] : [])]));
  function fertig() { const r = rec; rec = null; if (!r || r.n.length < 2) { sub.textContent = 'Das war sehr leise. Noch mal?'; knoepfe(); return; } const o = Math.max(0, r.n[0][0] - 200); lied = { n: r.n.map(([t, i]) => [t - o, i]) }; lied.d = Math.min(12e4, lied.n.at(-1)[0] + 1600); lied.id = store.add('lied', { n: lied.n.flat(), d: lied.d, name: '' }).id; sub.textContent = 'Er merkt es sich.'; knoepfe(); los(lied); }
  function los(l) { spiel = { l, t: performance.now(), k: 0, runde: 0 }; sub.textContent = 'Es läuft im Kreis. Spiel ruhig dazu.'; knoepfe(); }
  function liste() {
    const s = ui.sheet('Deine Lieder', { onClose: () => zupfen(app) });
    s.add(h('ul.liste', {}, store.all('lied').reverse().map((l) => { const n = h('input', { type: 'text', value: l.d.name || '', maxLength: 40, placeholder: `Lied vom ${dateText(l.d.t, { day: 'numeric', month: 'long' })}`, 'aria-label': 'Name des Lieds', onchange: () => store.patch(l.id, { name: n.value.trim() }) }); return h('li', {}, n, h('div.reihe', {}, btn('Anhören', () => { zupfen(app); zupfen.los?.({ d: l.d.d, n: paare(l.d.n) }); }, 'mini'), app.confirmBtn('Löschen', 'Wirklich löschen', () => { store.remove(l.id); if (store.all('lied').length) liste(); else zupfen(app); }, 'mini'))); })));
  }
  const ende = () => { const s = (Date.now() - t0) / 1000; if (s < 20) { app.home(); return; } const b = ui.sheet('Der letzte Ton steht noch.'); b.add(h('p', {}, 'Warte, bis du ihn nicht mehr hörst.')); app.after(b, 'zupfen', { secs: Math.round(s) }); };
  ui.stage([h('div'), btn('Genug', ende)], [cv, sub, row]);
  const alt = { ...sound.levels }; sound.mix({ atem: 0.25, feuer: 0.25, wind: 0.08 }, 1);
  zupfen.los = los;
  const g = cv.getContext('2d'); let W = 1, HH = 1;
  const groesse = () => { const r = cv.getBoundingClientRect(), q = Math.min(2, devicePixelRatio || 1); W = r.width; HH = r.height; cv.width = W * q; cv.height = HH * q; g.setTransform(q, 0, 0, q, 0, 0); };
  const ro = new ResizeObserver(groesse); ro.observe(cv); groesse();
  const X = (i) => ((i + 0.5) / 9) * W, von = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const last = new Map();
  cv.addEventListener('pointerdown', (e) => { cv.setPointerCapture(e.pointerId); const [x] = von(e); last.set(e.pointerId, x); zupf(Math.max(0, Math.min(8, Math.floor((x / W) * 9))), 0.55); });
  cv.addEventListener('pointermove', (e) => { const a = last.get(e.pointerId); if (a === undefined) return; const [x] = von(e); for (let i = 0; i < 9; i++) if ((a - X(i)) * (x - X(i)) < 0) zupf(i, Math.min(0.6, 0.25 + Math.abs(x - a) / 90)); last.set(e.pointerId, x); });
  const up = (e) => last.delete(e.pointerId); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  const key = (e) => { if (e.repeat || e.target.tagName === 'INPUT') return; const i = Number(e.key) - 1; if (i >= 0 && i < 9) zupf(i); };
  addEventListener('keydown', key);
  const off = world.onFrame((dt) => {
    if (spiel) { const p = performance.now() - spiel.t; while (spiel.k < spiel.l.n.length && spiel.l.n[spiel.k][0] <= p) zupf(spiel.l.n[spiel.k++][1], 0.42, false); if (p > spiel.l.d) { spiel.t += spiel.l.d; spiel.k = 0; if (++spiel.runde > 40) { spiel = null; knoepfe(); } } }
    g.clearRect(0, 0, W, HH); g.lineCap = 'round';
    S.forEach((s, i) => { s.t += dt; s.a *= Math.exp(-dt * 1.5); const x = X(i), amp = s.a * Math.min(11, W / 30) * Math.sin(s.t * (34 + i * 3)); g.strokeStyle = FARBE[i]; g.globalAlpha = 0.8 + 0.2 * Math.min(1, s.a * 2); g.lineWidth = 4.6 - i * 0.3 + s.a * 1.5; g.beginPath(); g.moveTo(x, 8); g.quadraticCurveTo(x + amp * 2, HH * 0.52, x, HH - 8); g.stroke(); g.globalAlpha = 1; g.fillStyle = '#54382a'; for (const y of [7, HH - 7]) { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); } });
  });
  knoepfe();
  app.onLeave(() => { off(); ro.disconnect(); spiel = null; if (rec) rec = null; removeEventListener('keydown', key); zupfen.los = null; sound.mix(alt, 1); });
}
