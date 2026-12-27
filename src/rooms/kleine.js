import { h, btn, choice, say, icon, weatherIcon, dateText, timeText } from '../ui.js';
import { weatherName, FEELINGS, quadrant, NEEDS, GUESTS, DREAMS, MOMENT_PROMPTS } from '../content.js';
import { suggest, TOOLS, visitDays } from '../insight.js';
import { dayKey } from '../store.js';
import { HUES } from '../world/air.js';

const DAY = 86_400_000;

// --- Wie ist das Wetter in dir? -------------------------------------------
// tag (JJJJ-MM-TT): für einen vergangenen Tag nachtragen, danach zurück in den Rückblick
export function wetter(app, tag) {
  const { world, store, ui } = app;
  world.view('heim'); world.act('sit');
  const nach = /^\d{4}-\d\d-\d\d$/.test(tag || '') && tag < dayKey() ? new Date(`${tag}T12:00`) : null;
  const last = store.all('mood').at(-1);
  let { x, y } = !nach && last && Date.now() - last.d.t < 6 * 3600e3 ? last.d : { x: 0.1, y: 0 };
  const words = new Set();
  const s = ui.sheet(nach ? `Wie war der ${dateText(nach, { day: 'numeric', month: 'long' })}?` : 'Wie ist das Wetter in dir?', { onClose: () => { app.applyWeather(); if (nach) app.go('rueckblick', tag); else app.home(); } });
  const name = h('h3', { 'aria-live': 'polite', style: { 'margin-top': '0' } });
  const dot = h('div.punkt');
  const pad = h('div.wetterfeld', { tabIndex: 0, role: 'application', 'aria-label': 'Wetterfeld. Pfeiltasten: links schwer, rechts leicht, oben viel Kraft, unten wenig Kraft.' }, h('span.o', {}, 'viel Strom'), h('span.u', {}, 'wenig Strom'), h('span.l', {}, 'schwer'), h('span.r', {}, 'leicht'), dot);
  const chips = h('div.reihe', { role: 'group', 'aria-label': 'Passende Wörter' });
  let q = '';
  const draw = () => {
    dot.style.left = `${(x * 0.5 + 0.5) * 100}%`; dot.style.top = `${(-y * 0.5 + 0.5) * 100}%`;
    name.textContent = weatherName(x, y); world.inner(x, y);
    const nq = quadrant(x, y);
    if (nq !== q) { q = nq; words.clear(); chips.replaceChildren(...FEELINGS[q].map((w) => h('button.wort', { type: 'button', 'aria-pressed': 'false', onclick: (e) => { const on = !words.has(w); if (on) words.add(w); else words.delete(w); e.currentTarget.setAttribute('aria-pressed', String(on)); } }, w))); }
  };
  const move = (e) => { const r = pad.getBoundingClientRect(); x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1)); y = Math.max(-1, Math.min(1, 1 - ((e.clientY - r.top) / r.height) * 2)); draw(); };
  pad.addEventListener('pointerdown', (e) => { pad.setPointerCapture(e.pointerId); move(e); });
  pad.addEventListener('pointermove', (e) => { if (pad.hasPointerCapture(e.pointerId)) move(e); });
  pad.addEventListener('keydown', (e) => { const d = { ArrowLeft: [-0.12, 0], ArrowRight: [0.12, 0], ArrowUp: [0, 0.12], ArrowDown: [0, -0.12] }[e.key]; if (!d) return; e.preventDefault(); x = Math.max(-1, Math.min(1, x + d[0])); y = Math.max(-1, Math.min(1, y + d[1])); draw(); });
  const note = h('textarea', { id: 'wetter-notiz', placeholder: 'Magst du etwas dazu schreiben?', 'aria-label': 'Notiz', style: { 'min-height': '76px' } });
  s.add(name, pad, h('p.leise', {}, nach ? 'Schieb den Punkt. Ungefähr reicht.' : 'Schieb den Punkt. Der Himmel über ihm zieht mit. Ihn stört kein Wetter.'), chips, note,
    btn(nach ? 'So war es' : 'So ist es', () => { store.add('mood', { x: +x.toFixed(2), y: +y.toFixed(2), words: [...words], note: note.value.trim(), ...(nach ? { t: nach.getTime(), nach: true } : {}) }); app.sound.hum(); app.applyWeather(); if (nach) app.go('rueckblick', tag); else vorschlag(app, x, y); }, 'haupt'));
  draw();
}

function vorschlag(app, x, y, skip = []) {
  const v = suggest({ x, y, uses: app.store.all('use'), skip: [...skip, ...Object.keys(app.mich.weg)], gern: app.mich.gut.map((g) => g.t) });
  if (!v || skip.length > 2) { app.home(); return; }
  const s = app.ui.sheet(weatherName(x, y));
  s.add(h('p', {}, x < 0 ? 'Das darf so sein. Falls du etwas tun magst:' : 'Schön, dass du kurz hingeschaut hast. Falls du magst:'),
    h('button.gang.fort', { type: 'button', onclick: () => app.go(v.tool) }, h('b', {}, TOOLS[v.tool]), h('span', {}, v.why)),
    h('div.reihe', {}, btn('Was anderes', () => vorschlag(app, x, y, [...skip, v.tool])), btn('Nein, das reicht', () => app.home())));
}

// --- Etwas abgeben ---------------------------------------------------------
export function abgeben(app) {
  const { world, store, ui, sound } = app;
  world.view('ablegen'); world.act('sit');
  const s = ui.sheet('Gib es ihm');
  const ta = h('textarea', { id: 'last', placeholder: 'Was trägst du gerade mit dir herum?', 'aria-label': 'Was trägst du gerade mit dir herum?' });
  const more = h('div', { hidden: true, style: { display: 'contents' } });
  const go = btn('Weiter', () => { if (!ta.value.trim()) { ta.focus(); return; } go.remove(); frage(); }, 'haupt');
  s.add(h('p', {}, 'Für dich ist es schwer. Er merkt es kaum.'), ta, go, more);
  const due = offen(store).filter((w) => w.d.due && w.d.due <= Date.now());
  const rest = offen(store).filter((w) => !due.includes(w));
  if (due.length) { s.add(h('h3', {}, 'Wie abgemacht zurück'), liste(app, due, true)); }
  if (rest.length) s.add(h('h3', {}, rest.length === 1 ? 'Das trägt er gerade' : `Das trägt er gerade (${rest.length})`), liste(app, rest, false));

  function frage() {
    more.replaceChildren(h('h3', {}, 'Kannst du selbst etwas daran tun?'), h('div.reihe', {}, btn('Ja, etwas Kleines', schritt), btn('Gerade nicht', () => wann('')), btn('Erst sortieren', () => app.go('sortieren', ta.value.trim())))); more.hidden = false;
    more.querySelector('button').focus();
  }
  function schritt() {
    const i = h('input', { type: 'text', id: 'schritt', placeholder: 'z. B. kurz nachfragen', maxLength: 140 });
    more.replaceChildren(h('label.feld', {}, 'Der kleinste erste Schritt', i), btn('Weiter', () => wann(i.value.trim()), 'haupt')); i.focus();
  }
  function wann(step) {
    const now = new Date(), at = (d, hh) => { const t = new Date(now); t.setDate(t.getDate() + d); t.setHours(hh, 0, 0, 0); return t.getTime(); };
    const opts = [];
    if (now.getHours() < 17) opts.push(['Heute um 18 Uhr', at(0, 18)]);
    opts.push(['Morgen Nachmittag', at(1, 16)], ['In einer Woche', at(7, 16)]);
    more.replaceChildren(h('h3', {}, step ? 'Wann bist du dran?' : 'Wann willst du wieder daran denken?'), h('p.leise', {}, 'Bis dahin ist es seine Sache. Fällt es dir vorher ein, reicht ein Satz: Er hat es.'),
      h('div.reihe', {}, ...opts.map(([t, v]) => btn(t, () => geben(step, v))), step ? null : btn('Gar nicht mehr', () => geben(step, 0))));
    more.querySelector('button').focus();
  }
  function geben(step, due) {
    store.add('worry', { text: ta.value.trim(), step, due, state: 'offen' });
    app.applyBundles(); sound.hum(); app.world.breathe(null);
    const b = ui.sheet('Hm.');
    b.add(h('p', {}, due ? `Er hat es. ${dateText(due)}, ${timeText(due)} Uhr bekommst du es hier wieder.` : 'Er hat es. Du musst es nicht zurückholen.'), step ? h('p', {}, `Dein Schritt: ${step}`) : null);
    app.after(b, 'abgeben');
  }
}
export const offen = (store) => store.all('worry').filter((w) => w.d.state === 'offen');
function liste(app, items, due) {
  const { store } = app;
  const set = (w, d, msg) => { store.patch(w.id, d); app.applyBundles(); app.sound.hum(true); say(msg); abgeben(app); };
  return h('ul.liste', {}, items.map((w) => h('li', {}, h('p', { style: { 'white-space': 'pre-wrap', 'overflow-wrap': 'anywhere' } }, w.d.text), w.d.step ? h('p.leise', {}, `Schritt: ${w.d.step}`) : null, !due && w.d.due ? h('p.leise.klein', {}, `bis ${dateText(w.d.due, { weekday: 'short', day: 'numeric', month: 'short' })}, ${timeText(w.d.due)} Uhr`) : null,
    h('div.reihe', {}, btn(w.d.step ? 'Erledigt' : 'Kann weg', () => set(w, { state: 'fertig', end: Date.now() }, 'Weg damit. Er streckt kurz die Pfote.'), 'mini'), due ? btn('Trag es noch bis morgen', () => { const t = new Date(); t.setDate(t.getDate() + 1); t.setHours(16, 0, 0, 0); set(w, { due: t.getTime() }, 'Er behält es bis morgen.'); }, 'mini') : null, w.d.due ? btn('Er soll es behalten', () => set(w, { due: 0 }, 'Dann bleibt es bei ihm.'), 'mini') : null))));
}

// --- Lichtblick ------------------------------------------------------------
export function licht(app, showId) {
  const { world, store, ui, sound } = app;
  world.view('ruecken'); world.act('sit');
  const all = store.all('moment');
  if (showId) return zeigen(app, all.find((m) => m.id === showId));
  let hue = all.length % HUES.length;
  const s = ui.sheet('Ein Lichtblick');
  const ta = h('textarea', { id: 'licht', 'aria-label': 'Dein Lichtblick', placeholder: MOMENT_PROMPTS[Math.floor(Math.random() * MOMENT_PROMPTS.length)] });
  const names = ['gelb', 'orange', 'rot', 'lila', 'blau', 'grün'];
  const cols = h('div.maentel', { role: 'radiogroup', 'aria-label': 'Farbe' }, HUES.map((c, i) => h('button', { type: 'button', role: 'radio', 'aria-label': names[i], 'aria-checked': String(i === hue), style: { background: c }, onclick: (e) => { hue = i; for (const b of cols.children) b.setAttribute('aria-checked', String(b === e.currentTarget)); } })));
  s.add(h('p', {}, all.length ? 'Tagsüber blüht er in seinem Fell, nachts leuchtet er.' : 'Schreib etwas auf, das gut war. Es darf winzig sein. Tagsüber blüht es in seinem Fell, nachts leuchtet es.'), ta, cols,
    btn('In sein Fell stecken', () => { const v = ta.value.trim(); if (!v) { ta.focus(); return; } const it = store.add('moment', { text: v, hue }); app.applyMoments(); world.moments.mark(it.id); sound.chime('ok'); const b = ui.sheet('Steckt.'); b.add(h('p.zitat', {}, v)); app.after(b, 'licht'); }, 'haupt'));
  s.add(btn('Einen Brief an später schreiben', () => app.go('brief')));
  if (all.length) s.add(btn(all.length === 1 ? 'Den einen anschauen' : `Zeig mir einen von ${all.length}`, () => zeigen(app, all[Math.floor(Math.random() * all.length)])));
}
function zeigen(app, m) {
  if (!m) return licht(app);
  app.world.moments.mark(m.id);
  const s = app.ui.sheet(dateText(m.d.t, { day: 'numeric', month: 'long', year: 'numeric' }), { onClose: () => { app.world.moments.mark(null); app.home(); } });
  const all = app.store.all('moment');
  s.add(h('p.zitat', {}, m.d.text), h('div.reihe', {}, all.length > 1 ? btn('Noch einen', () => { let n; do n = all[Math.floor(Math.random() * all.length)]; while (n.id === m.id); zeigen(app, n); }) : null, btn('Neuen sammeln', () => { app.world.moments.mark(null); licht(app); }), app.confirmBtn('Löschen', 'Wirklich löschen', () => { app.store.remove(m.id); app.applyMoments(); say('Gelöscht.'); licht(app); })));
}

// --- Lager -----------------------------------------------------------------
export function lager(app) {
  const { world, store, ui, sound } = app;
  world.view('lager'); world.act('sit');
  const today = dayKey();
  const s = ui.sheet('Heute schon?');
  const nudge = h('p.leise', { 'aria-live': 'polite' });
  const NB = NEEDS.filter((n) => !(n.id === 'essen' && app.mich.br.essen) && !(n.id === 'koerper' && ('bewegen' in app.mich.weg || app.mich.br.kraft)));
  const list = h('div', {}, NB.map((n) => {
    const has = () => store.all('need').find((i) => i.d.need === n.id && dayKey(i.d.t) === today);
    const b = h('button.schalter', { type: 'button', role: 'switch', 'aria-checked': String(!!has()), onclick: () => { const it = has(); if (it) store.remove(it.id); else { store.add('need', { need: n.id }); sound.pluck(NEEDS.indexOf(n) + 1, 0.4); } b.setAttribute('aria-checked', String(!it)); hint(); } }, h('span', {}, n.name), h('i'));
    return b;
  }));
  const hint = () => { const done = new Set(store.all('need').filter((i) => dayKey(i.d.t) === today).map((i) => i.d.need)); const miss = NB.filter((n) => !done.has(n.id)); nudge.textContent = miss.length ? miss[0].nudge : 'Alles da. Mehr braucht ein Tag nicht.'; };
  hint();
  s.add(nudge, list, h('p.leise.klein', {}, 'Kein Punktestand. Morgen fängt es einfach neu an.'), btn('Fertig', () => { store.add('use', { tool: 'lager', q: app.q() }); app.home(); }, 'haupt'));
  const days = visitDays(store), here = GUESTS.filter((g) => g.day <= days);
  if (here.length) s.add(h('h3', {}, 'Wer schon hier ist'), h('ul.liste', {}, here.map((g) => h('li', {}, h('b', {}, g.name), h('p.leise', {}, g.line)))));
}
export function gast(app, id) { const g = GUESTS.find((x) => x.id === id); if (g) { say(`${g.name}. ${g.line}`); app.sound.pluck(5, 0.35); } }

// --- Traum -----------------------------------------------------------------
export function traum(app) {
  const { world, store, ui, sound } = app;
  const had = store.all('dream');
  world.view('kopf'); sound.chime('traum');
  let n = had.length;
  if (!had.some((d) => dayKey(d.d.t) === dayKey())) { store.add('dream', { n: n % DREAMS.length }); } else n = had.at(-1).d.n;
  world.dream(false);
  const s = ui.sheet('Er hat geträumt');
  s.add(h('p.zitat', { style: { 'font-size': '19px' } }, DREAMS[n % DREAMS.length]), h('p.leise', {}, 'Morgen wieder, wenn du magst.'), btn('Weiterschlafen lassen', () => app.home(), 'haupt'));
}
export { DAY, icon, weatherIcon };
