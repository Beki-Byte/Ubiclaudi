import { h, btn, toggle } from '../ui.js';
import { STORIES } from '../stories.js';
import { speak as laut, hush, hasVoice } from '../voice.js';

export function geschichten(app) {
  const { ui, world } = app;
  world.view('kopf'); world.act('lean');
  const s = ui.sheet('Eine Geschichte');
  const dauer = (x) => Math.round(x.lines.reduce((n, l) => n + zeit(l), 0) / 60);
  s.add(h('p', {}, 'Leg dich hin. Es passiert nicht viel darin, das ist Absicht.'),
    ...STORIES.map((x) => h('button.gang', { type: 'button', onclick: () => erzaehlen(app, x) }, h('b', {}, x.name), h('span', {}, `Etwa ${dauer(x)} Minuten`))),
    hasVoice() ? toggle('Vorlesen lassen', app.pref('erzaehler', true), (v) => app.setPref('erzaehler', v)) : h('p.leise.klein', {}, 'Dieses Gerät hat hier keine deutsche Stimme. Die Sätze kommen von allein, einer nach dem anderen.'),
    btn('Zurück', () => app.go('schlafen')));
}
const zeit = (l) => 3.6 + l.length * 0.085;

function erzaehlen(app, x) {
  const { ui, world, sound } = app;
  world.view('himmel'); world.act('lie'); app.needSound(); app.dim(0.62);
  const satz = h('p.erzaehlt', { 'aria-live': 'polite' }), pb = btn('Pause', () => { pause = !pause; pb.textContent = pause ? 'Weiter' : 'Pause'; if (pause) hush(); else { t = 0; if (voice) sprich(); } });
  ui.stage([h('div', {}, x.name), btn('Aufhören', () => app.go('schlafen'))], [satz, pb]);
  sound.mix({ atem: 0.4, brumm: 0.25, feuer: 0.14, saiten: 0.1 }, 3);
  const wake = app.keepAwake(), voice = hasVoice() && app.pref('erzaehler', true);
  let i = -1, t = 0, pause = false, spricht = false, ende = false, tok = 0;
  const sprich = () => { const my = ++tok; spricht = true; const k = i / x.lines.length; laut(x.lines[i], { rate: 0.82 - k * 0.1, volume: 0.85 - k * 0.45, pitch: 0.85, long: true, onend: () => { if (my === tok) { spricht = false; t = 0; } } }); };
  const next = () => {
    i++; t = 0;
    if (i >= x.lines.length) { ende = true; satz.textContent = ''; pb.remove(); app.dim(0.97); sound.fadeOut(480); return; }
    satz.classList.remove('da'); void satz.offsetWidth; satz.textContent = x.lines[i]; satz.classList.add('da');
    app.dim(0.62 + 0.24 * (i / x.lines.length));
    if (voice) sprich();
  };
  const off = world.onFrame((dt) => {
    if (pause || ende) return;
    t += dt;
    const z = i < 0 ? 1.5 : zeit(x.lines[i]);
    // Mit Stimme: warten, bis sie fertig ist, dann atmen lassen. Falls sie hängt, geht es trotzdem weiter.
    if (voice && i >= 0 ? (!spricht && t > 1.6 + 1.6 * (i / x.lines.length)) || t > z * 2.4 + 5 : t > z) next();
  });
  app.onLeave(() => { off(); wake(); tok++; hush(); app.dim(0); sound.restore(); app.autoSound(); });
}
