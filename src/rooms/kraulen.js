import { h, btn, buzz } from '../ui.js';

// Mit dem Finger durchs Fell. Langsam ist richtig, mehr Regeln gibt es nicht.
export function kraulen(app) {
  const { world, sound, ui } = app;
  world.view('fell'); world.act('sit');
  app.needSound();
  const big = h('div.ansage', { role: 'status' }), sub = h('p.dazu');
  const t0 = Date.now();
  const ende = () => { const s = (Date.now() - t0) / 1000; if (s < 15) { app.home(); return; } const b = ui.sheet('Er schnurrt noch nach.'); world.view('kopf'); b.add(h('p', {}, 'Merk kurz, wie sich deine Hände anfühlen. Und deine Schultern.')); app.after(b, 'kraulen', { secs: Math.round(s) }); };
  const el = ui.stage([h('div'), btn('Genug', ende)], [big, sub]);
  const word = (a, b) => { if (big.textContent !== a) big.textContent = a; if (sub.textContent !== b) sub.textContent = b; };
  word('Kraul ihn', 'Streich langsam durch sein Fell, in jede Richtung, die dir gefällt.');
  let on = false, x = 0, y = 0, speed = 0, joy = 0, quiet = 0, where = null, lastSpot = '', moved = 0, buzzT = 0, sighed = false, eyeT = 0;
  const down = (e) => { if (e.target.closest?.('button')) return; on = true; x = e.clientX; y = e.clientY; where = world.pet(x, y, true); };
  const move = (e) => { if (!on) return; moved += Math.hypot(e.clientX - x, e.clientY - y); x = e.clientX; y = e.clientY; where = world.pet(x, y) || null; };
  const up = () => { on = false; };
  el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  // Tastatur: Pfeiltasten führen die Hand
  const key = (e) => { const d = { ArrowLeft: [-26, 0], ArrowRight: [26, 0], ArrowUp: [0, -26], ArrowDown: [0, 26] }[e.key]; if (!d) return; e.preventDefault(); if (!x) { x = innerWidth / 2; y = innerHeight * 0.42; world.pet(x, y, true); } x = Math.max(10, Math.min(innerWidth - 10, x + d[0])); y = Math.max(10, Math.min(innerHeight * 0.7, y + d[1])); moved += 26; where = world.pet(x, y); on = true; clearTimeout(key.t); key.t = setTimeout(up, 400); };
  addEventListener('keydown', key);
  const SPOT = { nase: ['Vorsicht, die Nase', 'Er kräuselt sie. Gleich niest er. Doch nicht.'], ohr: ['Genau da', 'Hinter den Ohren kommt er selbst so schlecht hin.'], stirn: ['Die Stirn', 'Da wohnen seine Träume. Er hält ganz still.'], fell: ['Hmmm', 'Er wird schwerer. Falls das noch geht.'], pfote: ['Die Pfote', 'Eine Zehe zuckt. Dann liegt sie wieder.'] };
  const off = world.onFrame((dt) => {
    speed += (moved / Math.max(dt, 0.001) - speed) * Math.min(1, dt * 5); moved = 0;
    const touching = on && where;
    const slow = touching && speed > 15 && speed < 520;
    const fast = touching && speed > 1100;
    joy = Math.max(0, Math.min(1, joy + dt * (slow ? 0.075 : fast ? -0.12 : -0.022)));
    sound.purring(joy, touching ? Math.min(1, speed / 700) : 0);
    quiet = slow ? 0 : quiet + dt;
    if (fast) word('Langsam', 'Er ist sehr groß. Bei ihm kommt alles etwas später an.');
    else if (slow && joy > 0.12 && where.spot !== lastSpot) { lastSpot = where.spot; word(...SPOT[lastSpot]); if (lastSpot === 'nase') { world.eye(0.4); eyeT = 1.2; } }
    else if (joy > 0.92 && !sighed) { sighed = true; word('Er seufzt', 'So tief, dass das Gras sich legt. Atme einmal mit.'); sound.hum(); world.breathe(null); buzz([200, 60, 120]); }
    else if (quiet > 9 && joy < 0.05 && lastSpot) { lastSpot = ''; sighed = false; word('Er wartet nicht', 'Aber er hätte auch nichts gegen mehr.'); }
    if (eyeT > 0 && (eyeT -= dt) <= 0) world.eye(0);
    buzzT -= dt;
    if (joy > 0.25 && touching && buzzT <= 0) { buzzT = 0.36; const k = Math.round(4 + joy * 10); buzz([k, 34, k, 34, k]); }
  });
  app.onLeave(() => { off(); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); removeEventListener('keydown', key); sound.purring(0, 0); world.petEnd(); world.eye(0); });
}
