import { h, btn, buzz } from '../ui.js';
import { neuerStein, pruefen, hoehe } from '../stapel.js';

// Steine aufeinanderlegen. Es gibt keinen Rekord, nur den nächsten Stein.
const GUT = ['Der sitzt.', 'Als hätte er dort immer gelegen.', 'Ruhig. Der nächste.', 'Hm, sagt er. Das ist viel für ihn.', 'Der Hase schaut kurz her.'], KNAPP = ['Das war knapp.', 'Er wackelt. Atme lieber nicht zu laut.', 'Mutig.'], WEG = ['Und wieder Wiese.', 'Steine können das: einfach liegen bleiben.', 'Schön gefallen.', 'Er hat nichts gesehen. Er schläft ja.'];
const eins = (a) => a[Math.floor(Math.random() * a.length)];
export function stapeln(app) {
  const { ui, world, sound } = app, W = world.stapel, t0 = Date.now();
  world.view('stapeln'); world.act('sit');
  let turm = (app.pref('turm', null) || []).map((s) => ({ ...s })), stein = null, x = 0, frei = 0, gelegt = 0;
  if (pruefen(turm).fall >= 0) turm = [];
  const big = h('div.ansage.mittel', { role: 'status' }), sub = h('p.dazu', {}, 'Zieh den Stein zur Seite, bis er richtig hängt. Loslassen legt ihn ab.');
  const merken = () => app.setPref('turm', turm.map(({ w, h: hh, m, x: xx, c, s }) => ({ w, h: hh, m, x: xx, c, s })));
  const neu = () => { stein = neuerStein(Math.random, turm.length); x = (turm.at(-1)?.x || 0) + (Math.random() - 0.5) * 1.3; stein.x = x; W.hold(stein); world.lift(hoehe(turm)); };
  function ablegen() {
    if (!stein || frei > 0) return;
    stein.x = x; const s = stein; stein = null; W.move(x); W.drop(); turm.push(s); gelegt++; frei = 1.1;
    W.onLand(() => {
      sound.stein(s.m); buzz(22);
      const p = pruefen(turm);
      if (p.fall >= 0) { const n = turm.length - p.fall; W.wobble(1, p.neigung); setTimeout(() => { turm.length = Math.min(turm.length, p.fall); W.fall(p.fall, p.neigung); sound.stein(0.6); setTimeout(() => sound.stein(0.3), 260); buzz([20, 60, 30]); big.textContent = eins(WEG); sub.textContent = n > 1 ? `${n} Steine liegen wieder im Gras.` : 'Einer liegt wieder im Gras.'; merken(); world.lift(hoehe(turm)); }, 420); frei = 1.9; } else { W.wobble(1 - p.ruhe, p.neigung); big.textContent = p.ruhe < 0.25 ? eins(KNAPP) : eins(GUT); sub.textContent = turm.length === 1 ? 'Der erste ist immer der einfachste.' : ''; if (turm.length === 7) { world.eye(0.6); setTimeout(() => world.eye(0), 1800); sub.textContent = 'Er macht ein Auge auf. Nur kurz.'; } merken(); }
    });
  }
  const ende = () => { const s = (Date.now() - t0) / 1000; if (s < 15 || !gelegt) { app.home(); return; } const b = ui.sheet(turm.length ? 'Er steht noch.' : 'Alles liegt.'); b.add(h('p', {}, turm.length ? 'Du kannst ihn so lassen. Er bleibt neben dem Lager stehen, bis du wiederkommst.' : 'Auch gut. Morgen sind es dieselben Steine.')); app.after(b, 'stapeln', { secs: Math.round(s) }); };
  const el = ui.stage([btn('Neu anfangen', () => { if (turm.length) { W.fall(0, 1); sound.stein(0.6); } turm = []; merken(); big.textContent = eins(WEG); sub.textContent = ''; stein = null; W.hold(null); frei = 1; world.lift(0); }), btn('Genug', ende)], [big, sub]);
  let an = false, off0 = 0; const knopf = (e) => e.target.closest('button');
  el.addEventListener('pointerdown', (e) => { if (knopf(e) || !stein) return; an = true; off0 = x - world.planeX(e.clientX, e.clientY); });
  const setz = (v) => { x = Math.max(-1.7, Math.min(1.7, v)); if (stein) { stein.x = x; W.move(x); } };
  const move = (e) => { if (an) setz(world.planeX(e.clientX, e.clientY) + off0); };
  const up = () => { if (!an) return; an = false; ablegen(); };
  const key = (e) => { if (e.target.tagName === 'BUTTON' && [' ', 'Enter'].includes(e.key)) return; if (e.key === 'ArrowLeft') setz(x - 0.06); else if (e.key === 'ArrowRight') setz(x + 0.06); else if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowDown') ablegen(); else return; e.preventDefault(); };
  const weg = () => { an = false; };
  addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', weg); addEventListener('keydown', key);
  W.set(turm); neu(); big.textContent = turm.length ? 'Weiter geht es' : 'Leg einen hin';
  const off = world.onFrame((dt) => { if (frei > 0 && (frei -= dt) <= 0 && !stein) neu(); });
  app.onLeave(() => { off(); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', weg); removeEventListener('keydown', key); W.hold(null); W.set(turm); world.lift(0); world.eye(0); });
}
