import { h, btn, choice, buzz, say } from '../ui.js';
import { PATTERNS, pace, PressTracker, Leader, BreathSense } from '../breath.js';

const WORD = { in: 'Ein', mehr: 'und noch ein Schluck', halt: 'Halten', out: 'Aus', pause: 'Leer bleiben' };

export function atmen(app) {
  const { world, sound, ui } = app;
  world.view('anlehnen'); world.act('lean');
  const s = ui.sheet('Anlehnen');
  const why = { finger: 'Du drückst beim Einatmen und lässt los beim Ausatmen. Er übernimmt erst dein Tempo und wird dann langsam ruhiger. Du musst nichts richtig machen.', bauch: 'Leg das Handy oder Tablet auf deinen Bauch und mach die Augen zu. Er atmet, wie du atmest. Du hörst es.', vor: 'Er gibt den Takt vor, du gehst mit.' };
  let mode = app.pref('atemart', 'finger'), sanft = app.mich.br.atem, pat = sanft ? 'lang' : app.pref('atemmuster', 'lang');
  const text = h('p', {}, why[mode]);
  const pats = h('div', { hidden: mode !== 'vor' }, choice('Muster', Object.entries(PATTERNS).filter(([k]) => !sanft || k === 'lang').map(([k, p]) => [k, p.name]), pat, (v) => { pat = v; app.setPref('atemmuster', v); hint.textContent = PATTERNS[v].hint; }), h('p.leise', { style: { 'margin-top': '10px' } }));
  const hint = pats.lastChild; hint.textContent = PATTERNS[pat].hint;
  const canFeel = !app.noMotion && 'DeviceMotionEvent' in window && matchMedia('(pointer: coarse)').matches;
  s.add(
    choice('Wie', [['finger', 'Mit dem Finger'], ...(canFeel ? [['bauch', 'Auf dem Bauch']] : []), ['vor', 'Takt vorgeben']], canFeel || mode !== 'bauch' ? mode : (mode = 'finger'), (v) => { mode = v; app.setPref('atemart', v); text.textContent = why[v]; pats.hidden = v !== 'vor'; }),
    text, pats,
    btn('Los', () => ({ finger, bauch, vor })[mode](app, PATTERNS[pat]), 'haupt'),
    h('p.leise.klein', {}, 'Wird dir schwindlig oder unangenehm, hör auf und atme ganz normal weiter.'),
  );
}

function stage(app, onEnd) {
  const { world, ui } = app;
  world.view('anlehnen'); world.act('lean');
  const big = h('div.ansage', { 'aria-live': 'off' }), sub = h('p.dazu', { role: 'status' });
  const el = ui.stage([h('div'), btn('Genug', () => onEnd(), 'neben')], [big, sub]);
  const t0 = performance.now();
  return { el, big, sub, secs: () => (performance.now() - t0) / 1000 };
}
const word = (el, w) => { if (el.textContent !== w) el.textContent = w; };

function done(app, { secs, from, to }) {
  app.world.breathe(null);
  app.sound.chime('ende');
  if (secs < 20) { app.home(); return; }
  const min = Math.round(secs / 60);
  const s = app.ui.sheet('Gut so.');
 
  s.add(h('p', {}, min >= 1 ? `Ihr habt etwa ${min === 1 ? 'eine Minute' : `${min} Minuten`} zusammen geatmet.` : 'Ein kurzes Stück ist auch ein Stück.'));
  if (from && to && from - to >= 1) s.add(h('p', {}, `Am Anfang waren es ungefähr ${Math.round(from)} Atemzüge pro Minute, am Ende ${Math.round(to)}.`));
  app.after(s, 'atmen', { secs: Math.round(secs), from: from || null, to: to || null });
}

function finger(app) {
  const { world, sound } = app;
  const tr = new PressTracker();
  let leader = null, from = null, off, level = 0;
  const end = () => { off?.(); clean(); done(app, { secs: st.secs(), from, to: tr.rate(3) || (leader ? 60 / leader.period : null) }); };
  const st = stage(app, end);
  word(st.big, 'Drück beim Einatmen');
  word(st.sub, 'Irgendwo auf den Bildschirm oder die Leertaste. Beim Ausatmen loslassen. In deinem Tempo.');
  const now = () => performance.now() / 1000;
  const dn = (e) => { if (e.target.closest?.('button')) return; tr.down(now()); if (!leader) sound.pluck(2, 0.2); };
  const up = () => { if (tr.pressed) { tr.up(now()); if (!leader) sound.pluck(0, 0.16); } };
  const kd = (e) => { if (e.code === 'Space' && !e.repeat && e.target.tagName !== 'BUTTON') { e.preventDefault(); dn(e); } };
  const ku = (e) => e.code === 'Space' && up();
  st.el.addEventListener('pointerdown', dn); addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('keydown', kd); addEventListener('keyup', ku);
  const clean = () => { removeEventListener('pointerup', up); removeEventListener('pointercancel', up); removeEventListener('keydown', kd); removeEventListener('keyup', ku); };
  let ph = '', told = 0;
  off = world.onFrame((dt) => {
    if (!leader) {
      // Er folgt dir: weich hinterher, in deinem Tempo
      const per = tr.period() || 4;
      const to = tr.pressed ? 1 : 0;
      level += (to - level) * (1 - Math.exp(-dt / (per * (to ? 0.16 : 0.24))));
      if (tr.starts.length) word(st.big, tr.pressed ? 'Ein' : 'Aus');
      if (tr.breaths === 2 && told < 1) { told = 1; word(st.sub, 'Genau so. Er hört zu.'); }
      if (tr.breaths >= 5 && !tr.pressed && level < 0.12) {
        from = tr.rate(); leader = new Leader(tr.period());
        word(st.sub, leader.arrived ? 'Du bist schon ruhig. Bleibt so.' : 'Jetzt führt er, erst in deinem Tempo. Geh mit, drücken musst du nicht mehr.');
        buzz(30);
      }
    } else {
      const quiet = now() - (tr.starts.at(-1) || 0) > 14;
      const s = leader.step(dt, quiet ? null : tr.period(3));
      level += (s.level - level) * Math.min(1, dt * 9);
      if (s.phase !== ph) { ph = s.phase; word(st.big, WORD[ph]); sound.pluck(ph === 'in' ? 3 : 0, 0.22); buzz(ph === 'in' ? 25 : 12); if (ph === 'in' && leader.arrived && told < 3) { told = 3; word(st.sub, 'So bleibt ihr jetzt, solange du magst.'); } else if (s.n === 3 && told < 2) { told = 2; word(st.sub, 'Er wird langsamer. Es eilt nicht.'); } }
    }
    world.breathe(level);
  });
  app.onLeave(() => { off(); clean(); world.breathe(null); });
}

export function vor(app, pattern, { quiet = false, onEnd } = {}) {
  const { world, sound } = app;
  let t = -1.5, off, ph = '';
  const end = onEnd || (() => { off(); done(app, { secs: st.secs() }); });
  const st = stage(app, end);
  word(st.big, 'Gleich …'); word(st.sub, pattern.hint);
  off = world.onFrame((dt) => {
    t += dt;
    if (t < 0) { world.breathe(0); return; }
    const s = pace(pattern, t);
    if (s.phase !== ph) { ph = s.phase; word(st.big, WORD[ph]); if (!quiet) { sound.pluck({ in: 2, mehr: 4, halt: 3, out: 0, pause: 1 }[ph], 0.24); buzz(ph === 'in' ? 25 : 12); } if (s.n === 2) word(st.sub, ''); }
    world.breathe(s.level);
  });
  app.onLeave(() => { off(); world.breathe(null); });
  return { stop: () => off() };
}

async function bauch(app) {
  const { world, sound } = app;
  app.needSound();
  let ok = true;
  try {
    const perms = await globalThis.claude?.use?.('permissions');
    if (perms?.request) await perms.request(['motion']);
    if (typeof DeviceMotionEvent.requestPermission === 'function') ok = (await DeviceMotionEvent.requestPermission()) === 'granted';
  } catch { ok = false; }
  const sense = new BreathSense();
  let got = 0, off, from = null, to = null, phase = 'warten', t = 0, level = 0, lead = new Leader(5.5, 5.5), ph = '', check = 0, lost = 0;
  const onMotion = (e) => { const a = e.accelerationIncludingGravity; if (!a || a.x === null) return; got++; sense.push(performance.now() / 1000, a.x, a.y, a.z); };
  if (ok) addEventListener('devicemotion', onMotion);
  const clean = () => { removeEventListener('devicemotion', onMotion); off?.(); };
  const st = stage(app, () => { clean(); done(app, { secs: st.secs(), from, to }); });
  word(st.big, 'Leg mich auf deinen Bauch'); word(st.sub, 'Bildschirm nach oben. Hör auf den Klang: Wenn er steigt, atme ein.');
  const wake = app.keepAwake();
  off = world.onFrame((dt) => {
    t += dt;
    if (phase === 'warten' && t > 5) {
      if (!got) { clean(); wake(); app.setPref('atemart', 'finger'); say('Der Bewegungssensor ist hier leider nicht erreichbar. Mit dem Finger geht es genauso.'); atmen(app); return; }
      phase = 'lernen'; t = 0;
    }
    if (phase === 'lernen') {
      const s = lead.step(dt); level = s.level; sense.teach(level);
      if (s.phase !== ph) { ph = s.phase; word(st.big, WORD[ph]); sound.pluck(ph === 'in' ? 3 : 0, 0.3); }
      if (s.n >= 4) { sense.learn(); phase = 'folgen'; t = 0; word(st.sub, 'Jetzt folgt er dir. Augen zu, wenn du magst.'); buzz([20, 80, 20]); }
    } else if (phase === 'folgen') {
      level += (sense.level() - level) * Math.min(1, dt * 4);
      word(st.big, 'Er atmet mit dir');
      check += dt;
      if (check > 2) {
        check = 0;
        const e = sense.estimate();
        if (e.rate) { from ??= e.rate; to = e.rate; lost = 0; if (t > 25) word(st.sub, e.rate < 8 ? 'Sehr ruhig. Bleib da.' : 'Lass das Ausatmen ein kleines bisschen länger werden.'); }
        else if ((lost += 2) > 16) word(st.sub, 'Ich spüre gerade wenig. Leg mich etwas tiefer, unter die Rippen.');
      }
    }
    world.breathe(level);
  });
  app.onLeave(() => { clean(); wake(); world.breathe(null); });
}
