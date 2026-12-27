import { h, btn, choice, buzz } from '../ui.js';

export function arbeiten(app) {
  const { world, ui } = app;
  world.view('heim'); world.act('sit');
  let min = app.pref('arbeitszeit', 25);
  const what = h('input', { type: 'text', id: 'arbeit', maxLength: 120, placeholder: 'z. B. nur die erste Aufgabe' });
  const s = ui.sheet('In Ruhe arbeiten');
  s.add(h('label.feld', {}, 'Eine Sache', what), choice('Wie lange', [[10, '10 Min.'], [25, '25 Min.'], [45, '45 Min.']], min, (v) => { min = Number(v); app.setPref('arbeitszeit', min); }), h('p.leise', {}, 'Er schläft, du arbeitest. Am Ende blinzelt er. Solange diese Seite offen ist, läuft die Zeit.'), btn('Anfangen', () => lauf(app, what.value.trim(), min), 'haupt'));
}

function lauf(app, what, min) {
  const { world, sound, ui } = app;
  world.view('weit'); world.act('sit');
  if (sound.on) sound.mix({ brumm: 0.5, feuer: 0.25, atem: 0.2, regen: 0.2 }, 3);
  let end = Date.now() + min * 60_000, left = null, over = false;
  const started = Date.now();
  const big = h('div.ansage', { style: { 'font-variant-numeric': 'tabular-nums' } }), sub = h('p.dazu', {}, what);
  const pb = btn('Pause', () => { if (left === null) { left = end - Date.now(); pb.textContent = 'Weiter'; } else { end = Date.now() + left; left = null; pb.textContent = 'Pause'; } });
  ui.stage([h('div'), btn('Beenden', () => fertig(false), 'neben')], [big, sub, pb]);
  const wake = app.keepAwake();
  const tick = () => { const r = Math.max(0, left ?? end - Date.now()); const m = Math.ceil(r / 60_000); big.textContent = m > 1 ? `noch ${m} Minuten` : r > 0 ? 'gleich geschafft' : ''; if (r <= 0 && !over) { over = true; fertig(true); } };
  const iv = setInterval(tick, 1000); tick();
  const stop = () => { clearInterval(iv); wake(); app.autoSound(); };
  app.onLeave(stop);
  function fertig(full) {
    stop();
    const mins = Math.round((Date.now() - started) / 60_000);
    if (!full && mins < 2) { arbeiten(app); return; }
    if (full) { sound.chime('ok'); sound.hum(true); buzz([60, 120, 60]); world.eye(1); setTimeout(() => world.eye(0), 9000); }
    world.view('kopf');
    const s = ui.sheet(full ? 'Er blinzelt.' : 'Auch gut.');
    s.add(h('p', {}, full ? 'Zeit um. Steh kurz auf, bevor du irgendetwas anderes machst.' : `${mins} Minuten sind ${mins} Minuten.`), btn('Eine Minute strecken', () => app.go('bewegen')));
    app.after(s, 'arbeiten', { mins, what });
  }
}
