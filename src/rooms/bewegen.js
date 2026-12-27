import { h, btn, toggle, buzz } from '../ui.js';
import { ROUTINES, MOVES } from '../content.js';
import { speak, hush, hasVoice } from '../voice.js';

const len = (r) => r.moves.reduce((s, m) => s + (r.secs || MOVES[m].secs) + 4, 0);

export function bewegen(app) {
  const { world, ui } = app;
  world.view('lager'); world.act('sit');
  const s = ui.sheet('Bewegen');
  s.add(h('p', {}, 'Der kleine Mensch macht vor. Du machst mit, so weit es sich gut anfühlt.'),
    app.mich.br.kraft ? h('p.zitat', {}, 'Hör auf, solange du noch könntest. Das zählt als gut gemacht.') : null,
    ...ROUTINES.filter((r) => !app.mich.br.sitzen || r.sitz).map((r) => h('button.gang', { type: 'button', onclick: () => spielen(app, r) }, h('b', {}, r.name), h('span', {}, `${r.why} ${Math.round(len(r) / 60) || 1} Min.`))),
    h('button.gang', { type: 'button', onclick: () => app.go('raus') }, h('b', {}, 'Kurz raus'), h('span', {}, 'Eine Karte, ein kleiner Grund, vor die Tür zu gehen.')),
    h('button.gang', { type: 'button', onclick: () => app.go('augen') }, h('b', {}, 'Augen ausruhen'), h('span', {}, 'Nach langem Schauen auf Bildschirme. 1 ½ Min.')),
    hasVoice() ? toggle('Übungen vorlesen', app.pref('vorlesen', true), (v) => app.setPref('vorlesen', v)) : null,
    h('p.leise.klein', {}, 'Nichts davon soll wehtun. Bei Verletzungen oder wenn du unsicher bist, frag vorher jemanden vom Fach.'));
}

function spielen(app, r) {
  const { world, sound, ui } = app;
  let i = 0, t = 0, paused = false, lead = 3.2, off, started = Date.now();
  const big = h('div.ansage', { 'aria-live': 'polite' }), sub = h('p.dazu');
  const num = h('span'), ring = h('div.ring', {}, num);
  const pb = btn('Pause', () => { paused = !paused; pb.textContent = paused ? 'Weiter' : 'Pause'; world.st.moveOn = !paused && lead <= 0; if (paused) hush(); });
  ui.stage([h('div', {}, r.name), btn('Aufhören', () => ende(), 'neben')], [ring, big, sub, h('div.reihe', { style: { 'justify-content': 'center' } }, btn('Zurück', () => { i = Math.max(0, i - 1); los(); }), pb, btn('Nächste', () => next()))], true);
  world.view('buehne');
  const wake = app.keepAwake();
  const cur = () => MOVES[r.moves[i]], secs = () => r.secs || cur().secs;
  function los() {
    const m = cur();
    t = 0; lead = 3.2;
    big.textContent = m.name; sub.textContent = m.say;
    world.act('move', { move: r.moves[i], moveT: 0, half: 0, moveOn: false, turn: (m.view * Math.PI) / 180 });
    sound.pluck(4, 0.4); if (app.pref('vorlesen', true)) speak(`${m.name}. ${m.say}`);
  }
  const next = () => { if (i < r.moves.length - 1) { i++; los(); } else ende(true); };
  function ende() { off(); wake(); hush(); world.st.moveOn = false; world.act('sit'); const d = (Date.now() - started) / 1000; if (d < 15) { bewegen(app); return; } sound.chime('ende'); const s = ui.sheet('Fertig bewegt.'); world.view('lager'); s.add(h('p', {}, 'Bleib kurz stehen und merk, was sich verändert hat. Vielleicht Wärme, vielleicht nichts.')); app.after(s, 'bewegen', { routine: r.id, secs: Math.round(d) }); }
  off = world.onFrame((dt) => {
    if (paused) return;
    if (lead > 0) { lead -= dt; num.textContent = Math.max(1, Math.ceil(lead)); ring.style.setProperty('--p', 0); if (lead <= 0) { world.st.moveOn = true; sound.pluck(6, 0.45); buzz(40); } return; }
    t += dt;
    const S = secs();
    if (cur().swap && !world.st.half && t > S / 2) { world.st.half = 1; sub.textContent = 'Und jetzt das andere Bein.'; sound.pluck(5, 0.4); buzz(40); }
    num.textContent = Math.max(0, Math.ceil(S - t)); ring.style.setProperty('--p', Math.min(1, t / S));
    if (t >= S) next();
  });
  app.onLeave(() => { off(); wake(); hush(); world.st.moveOn = false; });
  los();
}
