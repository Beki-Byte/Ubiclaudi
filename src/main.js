import { h, btn, icon, weatherIcon, say, buzz, dateText } from './ui.js';
import { Store, openLocal, claudeCloud, dayKey } from './store.js';
import { createWorld } from './world/index.js';
import { Sound, autoMix } from './sound.js';
import { partOfDay } from './almanac.js';
import { weatherName, GUESTS, quadrant } from './content.js';
import { visitDays } from './insight.js';
import { atmen } from './rooms/atmen.js';
import { wetter, abgeben, licht, lager, traum, gast, offen } from './rooms/kleine.js';
import { bewegen } from './rooms/bewegen.js';
import { schlafen, morgen } from './rooms/nacht.js';
import { viel, hilfe } from './rooms/viel.js';
import { arbeiten } from './rooms/arbeiten.js';
import { kraulen } from './rooms/kraulen.js';
import { sortieren, brief, post } from './rooms/denken.js';
import { raus, augen } from './rooms/raus.js';
import { geschichten } from './rooms/geschichten.js';
import { rueckblick } from './rooms/rueckblick.js';
import { mehr, klangraum, maentel, sprachwahl } from './rooms/mehr.js';
import { orte } from './rooms/orte.js';
import { sterne, linien } from './rooms/sterne.js';
import { decke } from './rooms/decke.js';
import { zupfen } from './rooms/zupfen.js';
import { stapeln } from './rooms/stapeln.js';
import { kleiner } from './rooms/kleiner.js';
import { tee } from './rooms/tee.js';
import { warum } from './rooms/warum.js';
import { alles, RUNDEN } from './rooms/alles.js';
import { ich } from './rooms/ich.js';
import { mich } from './rooms/mich.js';
import { zeigen } from './rooms/zeigen.js';
import { plan } from './rooms/plan.js';
import { laternen } from './rooms/laternen.js';
import { meinung } from './rooms/meinung.js';
import { hund, hundAntwort } from './rooms/hund.js';
import { katze, katzeAntwort } from './rooms/katze.js';
import { katzeStand, HINWEIS as KHINWEIS } from './katze.js';
import { hundStand, hundBeginnt, HINWEIS } from './hund.js';
import { installieren, gehtInstallieren } from './rooms/installieren.js';
import { reise, draussen, funde, offeneProbe } from './rooms/reise.js';
import { einrichten, vorne, NAMEN } from './mich.js';
import { kenne } from './ticks.js';
import { reihen } from './decke.js';
import { nacht } from './sterne.js';

const root = document.getElementById('app');
const canvas = document.getElementById('welt');
const dark = document.getElementById('dunkel');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = new Store(openLocal());
const sound = new Sound();
const ROOMS = { atmen, abgeben, bewegen, schlafen, licht, arbeiten, lager, viel, wetter, rueckblick, mehr, klang: klangraum, morgen, traum, hilfe, kraulen, sortieren, brief, raus, augen, geschichten, orte, sterne, decke, zupfen, stapeln, kleiner, tee, warum, alles, ich, mich, zeigen, plan, laternen, reise, draussen, funde, installieren, hund, katze, meinung };

// --- Oberfläche: immer nur eines zur Zeit --------------------------------
let leavers = [], back = null, room = 'home', watching = null, runde = null;
const cover = (el) => { watching?.disconnect(); watching = null; if (!el) { world.sheet(0); return; } const f = () => { const r = el.getBoundingClientRect(), side = r.height > 0 && innerWidth > innerHeight * 1.1 && r.width < innerWidth * 0.8; world.sheet(Math.min(0.74, side ? (el.offsetWidth + 24) / innerWidth : el.offsetHeight / innerHeight)); }; watching = new ResizeObserver(f); watching.observe(el); };
const leave = () => { const l = leavers; leavers = []; for (const f of l) try { f(); } catch (e) { console.error(e); } };
const show = (el, focus) => { root.replaceChildren(el); (focus || el).focus?.({ preventScroll: true }); };
const ui = {
  root,
  sheet(title, { big = false, onClose } = {}) {
    leave();
    const id = 'titel', head = h('h2', { id, tabIndex: -1 }, title);
    back = onClose || (() => app.home());
    const body = h('div.inhalt');
    const el = h(`section.blatt${big ? '.gross' : ''}`, { role: 'dialog', 'aria-labelledby': id }, h('header', {}, head, h('button.zu', { type: 'button', 'aria-label': 'Schließen', onclick: () => back() }, icon('zu'))), body);
    show(el, head); cover(el);
    world.st.lazy = true;
    return { el, add: (...k) => body.append(...k.flat().filter(Boolean)) };
  },
  stage(top, bottom, side = false) {
    leave();
    const close = top.at(-1);
    back = () => close.click();
    const el = h(`section.buehne${side ? '.seite' : ''}`, { tabIndex: -1 }, h('div.unten', {}, bottom), h('div.oben', {}, top));
    show(el); cover(side && innerWidth >= 820 ? el.firstChild : null);
    world.st.lazy = false;
    return el;
  },
};

const app = {
  store, sound, ui, world: null,
  onLeave: (f) => leavers.push(f),
  go(name, arg) { if (store.locked) return; room = name; if (runde && runde.steps[runde.i]?.[0] === name) runde.drin = true; ROOMS[name](app, arg); },
  runde(k) { runde = { k, i: 0, drin: false, steps: RUNDEN[k].steps.filter(([id]) => !(id in app.mich.weg) && !(id === 'morgen' && app.mich.br.schlaf)) }; app.go(runde.steps[0][0]); },
  pref: (k, d) => store.one('wahl')?.[k] ?? d,
  setPref: (k, v) => store.setOne('wahl', { [k]: v }),
  q() { const m = store.all('mood').at(-1); return m && Date.now() - m.d.t < 3 * 3600e3 ? quadrant(m.d.x, m.d.y) : null; },
  dim: (v) => { dark.style.opacity = Math.max(v, app.mich.br.dunkel ? 0.3 : 0); },
  // Was gehört zu dir? Daraus wird die Einrichtung. Gesperrt gilt nichts davon.
  mich: einrichten(null),
  applyMich() {
    app.mich = einrichten(store.locked ? null : store.one('mich')); const b = app.mich.br, c = document.documentElement.classList;
    for (const k of ['gross', 'lesen', 'ruhig']) c.toggle(k, !!b[k]);
    world?.ruhe?.({ still: !!b.ruhig, sanft: !!b.sanft }); if (sound.on) sound.setVolume(app.laut()); if (room === 'home') app.dim(0);
  },
  laut: (v = app.pref('laut', 0.8)) => v * (app.mich.br.leise ? 0.5 : 1),

  // Nach jedem Werkzeug dieselbe kurze Frage. Daraus lernt der Vorschlag.
  after(sheet, tool, extra = {}) {
    if (store.locked) { sheet.add(btn('Zurück', () => app.home())); return; }
    const it = store.add('use', { tool, q: app.q(), ...extra });
    const row = h('div.reihe', {}, [[-1, 'schwerer'], [0, 'gleich'], [1, 'leichter']].map(([v, t]) => btn(t, () => { store.patch(it.id, { before: 0, after: v }); if (v < 0) { row.replaceChildren(h('p', {}, 'Danke fürs Ehrlichsein. Dann war es heute nicht das Richtige.'), btn('Etwas anderes', () => app.go('wetter')), btn('Zurück', () => app.home())); row.querySelector('button').focus(); } else app.home(); })));
    sheet.add(h('h3', {}, 'Und jetzt?'), row);
  },
  confirmBtn(a, b, fn, cls = 'neben') { let armed = false, t; const x = btn(a, () => { if (armed) { clearTimeout(t); fn(); return; } armed = true; x.textContent = b; t = setTimeout(() => { armed = false; x.textContent = a; }, 4000); }, cls); return x; },

  // --- Ton ---
  needSound() { if (!sound.on) app.setSound(true, false); },
  setSound(v, keep = true) { if (v) sound.volume = app.laut(); if (!sound.enable(v)) { say('Ton geht in diesem Browser leider nicht.'); return; } if (v) app.autoSound(0.8); if (keep) app.setPref('ton', v); const b = document.getElementById('tonknopf'); if (b) tonKnopf(b); },
  autoSound(glide = 2.5) { if (!sound.on) return; const own = app.pref('mischung', null); sound.mix(own || autoMix(world.st.now, 1 - world.daylight(), world.st.season || { summer: 0, winter: 0 }, app.pref('ort', 'steppe')), glide); },

  // --- Welt an die Daten anpassen ---
  applyWeather() { const m = store.all('mood').at(-1); const age = m ? (Date.now() - m.d.t) / 3600e3 : 99; const k = Math.max(0, 1 - Math.max(0, age - 3) / 9); world.inner(m ? 0.35 + (m.d.x - 0.35) * k : 0.35, m ? -0.1 + (m.d.y + 0.1) * k : -0.1); },
  applyMoments() { world.moments.set(store.all('moment')); },
  applyBundles() { world.bundles.set(offen(store).length); },
  applyStones() { world.stones(store.all('stein').length); },
  applyGuests() { const n = visitDays(store); world.guests.show(GUESTS.filter((g) => g.day <= n).map((g) => g.id)); },
  applyHund() { if (store.locked || !store.one('ich')?.seit) { world.hund.set(0); return; } if (!globalThis.claude?.use || store.settled || app.ohneKonto) hundBeginnt(store); world.hund.set(Math.max(1, hundStand(store).da)); },
  applyKatze() { world.katze.set(store.locked ? 0 : katzeStand(store).da); },
  applyDecke() { world.decke.set(reihen(store)); },
  applyOrt() { world.ort(app.pref('ort', 'steppe')); },
  applyBilder() { world.himmel.own(store.all('bild').map((b) => ({ id: b.id, l: linien(b.d) }))); },
  applyTurm() { if (room !== 'stapeln') world.stapel.set(app.pref('turm', null) || []); },
  applyFlicken(neu) { const d = store.one('ticke') || {}; world.flicken.set([...kenne(d), ...kenne(d, 'mal')].map((k) => k.id), neu); },
  applyNeu() { app.applyMich(); app.applyFlicken(); app.applyDecke(); app.applyOrt(); app.applyBilder(); app.applyTurm(); app.applyHund(); app.applyKatze(); },
  applyAll() { app.applyNeu(); app.applyWeather(); app.applyMoments(); app.applyBundles(); app.applyStones(); app.applyGuests(); app.setCoat(store.one('ich')?.mantel || 'rost', false); world.dream(dreamWaits()); },
  applyTraum() { world.dream(dreamWaits()); },
  setCoat(k, keep = true) { world.person.setCoat(world.COATS[k] || world.COATS.rost); world.katze.farbe(world.COATS[k] || world.COATS.rost); if (keep) store.setOne('ich', { mantel: k }); },

  keepAwake() { let lock = null, gone = false; const ask = () => navigator.wakeLock?.request?.('screen').then((l) => { if (gone) l.release(); else lock = l; }).catch(() => {}); ask(); const v = () => !document.hidden && !gone && ask(); document.addEventListener('visibilitychange', v); return () => { if (gone) return; gone = true; lock?.release?.().catch?.(() => {}); document.removeEventListener('visibilitychange', v); }; },
  async saveFile(filename, data) {
    try {
      if (globalThis.claude?.use) { const d = await claude.use('downloads'); if (!d) { say('Speichern geht in dieser Ansicht leider nicht.'); return; } await d.save({ filename, data }); say('Gespeichert.'); return; }
      const a = h('a', { href: URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type: 'application/json' })), download: filename }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    } catch { say('Nicht gespeichert.'); }
  },
  // Eine Sicherung einlesen, zum Beispiel beim Umzug in die installierte App
  sicherungKnopf(danach) {
    const file = h('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: async () => { try { const n = await store.import(JSON.parse(await file.files[0].text())); app.applyAll(); say(n ? `${n} Einträge übernommen.` : 'Alles davon war schon da.'); danach?.(); } catch { say('Diese Datei konnte ich nicht lesen. Es muss eine Sicherung von hier sein.'); } file.value = ''; } });
    return [btn('Sicherung laden', () => file.click(), 'neben', danach ? { style: { 'align-self': 'flex-start' } } : {}), file];
  },
  whereText() {
    if (store.cloud && store.settled) return `Deine Einträge liegen in diesem Browser und privat in deinem Claude-Konto, damit sie auf all deinen Geräten da sind.${store.cloudError ? ' Gerade klappt der Abgleich nicht, er wird von allein nachgeholt.' : ''}`;
    if (!store.localOk) return 'Dieser Browser lässt nichts speichern. Was du schreibst, ist nach dem Schließen weg. Mach dir vorher eine Sicherung.';
    return 'Deine Einträge liegen nur in diesem Browser. Mach ab und zu eine Sicherung.';
  },
  home,
};
let world = null;
try { globalThis.claude?.use?.('permissions').then((p) => p?.state?.('motion')).then((s) => { app.noMotion = s === 'unavailable'; }).catch(() => {}); } catch { /* egal */ }

const dreamWaits = () => { const me = store.one('ich'); return !!me && !store.all('dream').some((d) => dayKey(d.d.t) === dayKey()); };
const tonKnopf = (b) => { b.setAttribute('aria-pressed', String(sound.on)); b.setAttribute('aria-label', sound.on ? 'Ton aus' : 'Ton an'); b.replaceChildren(icon(sound.on ? 'ton' : 'stumm')); };

// Eine einzige Zeile, die gerade am wichtigsten ist.
function hinweis() {
  const due = offen(store).filter((w) => w.d.due && w.d.due <= Date.now());
  if (due.length) return [due[0].d.list ? 'Er hat noch deinen Zettel von gestern.' : due.length === 1 ? 'Er gibt dir etwas zurück, wie abgemacht.' : `Er gibt dir ${due.length} Sachen zurück, wie abgemacht.`, 'Ansehen', () => app.go('abgeben')];
  const p = post(store)[0];
  if (p) return [`Er hat Post für dich. Sie ist vom ${dateText(p.d.t, { day: 'numeric', month: 'long' })}.`, 'Öffnen', () => app.go('brief')];
  const weg = app.pref('weg', null);
  if (weg && Date.now() - weg.t < 12 * 3600e3) return ['Wieder da?', 'Stein hinlegen', () => app.go('raus')];
  const hd = hundStand(store); if (hd.naechste) return [HINWEIS[hd.naechste], 'Hingucken', () => app.go('hund')];
  const kt = katzeStand(store); if (kt.naechste && !world.flach) return [KHINWEIS[kt.naechste], 'Hingucken', () => app.go('katze')];
  if (!app.pref('meinung', 0) && visitDays(store) >= 7) return ['Du bist schon eine Woche hier. Wie findest du es?', 'Sagen', () => app.go('meinung'), 'Lieber nicht', () => { app.setPref('meinung', 1); home(); }];
  const hr = new Date().getHours();
  if (!app.pref('laterne', 0) && (store.one('mich')?.t || kenne(store.one('ticke') || {}).length > 2)) return ['Er hat sich bewegt.', 'Nachsehen', () => app.go('laternen')];
  const pr = offeneProbe(store); if (pr) return ['Hast du dich draußen getraut? Beide Antworten sind gut.', 'Erzählen', () => { store.patch(pr.id, { gefragt: true }); app.go('draussen', pr); }];
  if (!app.pref('reise', 0) && app.pref('laterne', 0) && !world.flach) return ['Der Boden wackelt.', 'Nachsehen', () => app.go('reise')];
  if (hr >= 5 && hr < 12 && !app.mich.br.schlaf && store.all('sleep').length && !store.all('sleep').some((s) => dayKey(s.d.t) === dayKey())) return ['Wie war die Nacht?', 'Eintragen', () => app.go('morgen')];
  if (dreamWaits() && store.all('visit').length > 1) return ['Über seinem Kopf hängt noch ein Traum.', 'Anschauen', () => app.go('traum')];
  if (!app.pref('heft', 0)) return ['Er hat dir ein Heft ans Zelt gelegt.', 'Aufschlagen', () => app.go('ich')];
  if (!app.pref('michda', 0)) return ['Soll hier etwas anders sein, damit es zu dir passt?', 'Einrichten', () => app.go('mich')];
  const ev = nacht(), nachts = world.daylight() < 0.3;
  if (nachts && !world.flach && !app.mich.br.sanft && app.pref('sah', '') !== dayKey()) {
    const f = () => { app.setPref('sah', dayKey()); app.go('sterne'); };
    if (ev.strom) return ['Heute Nacht fallen Sternschnuppen.', 'Hinsehen', f];
    if (ev.nordlicht) return ['Über ihm hängt heute ein Nordlicht.', 'Hinsehen', f];
  }
  if (hr >= 20 && store.all('visit').length > 2 && !store.all('mood').some((m) => dayKey(m.d.t) === dayKey())) return ['Magst du den Tag mit ihm zumachen?', 'Ja', () => app.runde('abend')];
  return null;
}
// Läuft gerade eine Runde? Dann geht die vor.
function naechste() {
  if (!runde) return null;
  const r = RUNDEN[runde.k];
  if (runde.drin) { runde.drin = false; runde.i++; }
  if (runde.i >= runde.steps.length) { runde = null; say(r.ende, 5000); return null; }
  const [id, text] = runde.steps[runde.i];
  return [`Als Nächstes: ${text}`, 'Weiter', () => app.go(id), 'Reicht', () => { runde = null; home(); }];
}

function home() {
  if (store.locked) { schloss(); return; }
  leave(); room = 'home'; back = null;
  cover(null); world.view('heim'); world.act('sit'); world.breathe(null); world.moments.mark(null); world.st.lazy = false; app.dim(0); app.applyWeather();
  const me = store.one('ich') || {}, m = store.all('mood').at(-1), fresh = m && Date.now() - m.d.t < 12 * 3600e3;
  const x = fresh ? m.d.x : 0.35, y = fresh ? m.d.y : -0.1;
  const ton = h('button.rund', { type: 'button', id: 'tonknopf', onclick: () => app.setSound(!sound.on) });
  tonKnopf(ton);
  const note = naechste() || hinweis(); app.applyDecke();
  const go = (n) => () => app.go(n);
  const q = h('h1', { tabIndex: -1 }, me.name ? `Was brauchst du, ${me.name}?` : 'Was brauchst du?');
  const el = h('div', { style: { display: 'contents' } },
    h('header.kopf', {},
      h('button.wer', { type: 'button', onclick: go('wetter') }, h('b', {}, me.riese || 'Großer'), h('span', {}, icon(weatherIcon(x, y)), fresh ? `${weatherName(x, y)} in dir` : 'Und dein Wetter?')),
      h('div.knoepfe', {}, ton, h('button.rund', { type: 'button', 'aria-label': 'Rückblick', onclick: go('rueckblick') }, icon('buch')), h('button.rund', { type: 'button', 'aria-label': 'Einstellungen', onclick: go('mehr') }, icon('mehr')))),
    h('main.fuss', {},
      note ? h(`div.hinweis${note[3] ? '.zwei' : ''}`, {}, h('span', {}, note[0]), btn(note[1], note[2], 'mini'), note[3] ? btn(note[3], note[4], 'mini') : null) : null, q,
      h('nav.wahl', { 'aria-label': 'Was brauchst du' }, vorne(app.mich, world.flach).map((n) => btn(NAMEN[n], go(n), '')), btn('Noch mehr', go('alles'), ''), btn('Zu viel gerade', go('viel'), 'viel'))));
  root.replaceChildren(el);
  // Hochkant: Reichen die Knöpfe hoch hinauf, rutscht das Bild mit, damit Feuer, Figur und Hund zu sehen bleiben
  const unten = root.querySelector('.fuss'), f = () => { const W = innerWidth, H = innerHeight; world.sheet(H > W * 1.2 ? Math.min(0.32, Math.max(0, (H / 2 + W * 0.21 - unten.firstElementChild.getBoundingClientRect().top) * 2 / H)) : 0); };
  watching = new ResizeObserver(f); watching.observe(unten);
  q.focus({ preventScroll: true });
}

// --- Die Welt anfassen -----------------------------------------------------
function touch() {
  const pts = new Map(); let moved = 0, start = 0, pinch = 0;
  canvas.addEventListener('pointerdown', (e) => { canvas.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; start = performance.now(); pinch = 0; });
  canvas.addEventListener('pointermove', (e) => {
    const p = pts.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p[0], dy = e.clientY - p[1]; pts.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.abs(dx) + Math.abs(dy);
    if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) world.zoom(pinch / d); pinch = d; } else if (moved > 8) world.drag(dx, dy);
  });
  const up = (e) => { if (!pts.delete(e.pointerId)) return; if (e.type === 'pointerup' && moved < 9 && performance.now() - start < 500 && !pts.size && room === 'home' && store.one('ich')) tap(e.clientX, e.clientY); };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); world.zoom(Math.exp(e.deltaY * 0.0012)); }, { passive: false });
}
let pets = 0, petT;
function tap(x, y) {
  const p = world.pick(x, y);
  if (!p) return;
  if (p.what === 'traum') app.go('traum');
  else if (p.what === 'licht') app.go('licht', p.id);
  else if (p.what === 'gast') gast(app, p.id);
  else if (p.what === 'hund') { const s = hundStand(store); if (s.naechste || (s.da === 4 && !s.name)) app.go('hund'); else hundAntwort(app); }
  else if (p.what === 'katze') { const s = katzeStand(store); if (s.naechste || (s.da === 3 && !s.name)) app.go('katze'); else katzeAntwort(app); }
  else if (p.what === 'buendel') app.go('abgeben');
  else if (p.what === 'steine') app.go('raus');
  else if (p.what === 'lager') app.go('lager');
  else if (p.what === 'decke') app.go('decke');
  else if (p.what === 'flicken') app.go('ich', p.id);
  else if (p.what === 'stapel') app.go('stapeln');
  else {
    clearTimeout(petT); pets++; petT = setTimeout(() => { pets = 0; world.eye(0); }, 2600);
    sound.hum(pets % 2 === 0); buzz(35);
    world.twitch();
    if (pets === 3) { world.eye(1); say(`${store.one('ich')?.riese || 'Er'} blinzelt dich an.`); } else if (pets === 6) say('Hmmm.'); 
  }
}

// --- Anfang ----------------------------------------------------------------
function anfang() {
  room = 'anfang'; world.view('weit'); world.act('sit');
  const page = (kids, focus) => { const el = h('section.anfang', {}, kids); root.replaceChildren(el); (focus || el.querySelector('h1'))?.focus({ preventScroll: true }); };
  const T = (t) => h('h1', { tabIndex: -1 }, t);
  page([sprachwahl(), T('Da liegt einer.'), h('p', {}, 'Er ist sehr groß und sehr müde. Er will nichts von dir. Er ist einfach da, bei jedem Wetter.'), btn('Näher rangehen', zwei, 'haupt', { style: { 'align-self': 'flex-start' } }), gehtInstallieren() ? btn('Erst als App installieren', () => installieren(app, () => { leave(); cover(null); root.replaceChildren(); anfang(); }), 'neben', { style: { 'align-self': 'flex-start' } }) : null, ...(globalThis.claude ? [] : [h('p.leise', {}, 'Du hast schon Einträge von woanders?'), ...app.sicherungKnopf(() => { if (store.one('ich')?.seit) start(); })])]);
  function zwei() {
    world.view('kopf'); app.setSound(true); sound.hum();
    const i = h('input', { type: 'text', id: 'sein-name', maxLength: 24, placeholder: 'Sein Name', 'aria-label': 'Sein Name', autocomplete: 'off' });
    const ok = () => { store.setOne('ich', { riese: i.value.trim() || 'Großer' }); world.eye(1); sound.hum(true); setTimeout(() => world.eye(0), 2600); drei(); };
    i.addEventListener('keydown', (e) => e.key === 'Enter' && ok());
    page([T('Wie heißt er?'), h('p', {}, 'Das darfst du entscheiden. Ihm ist fast jeder Name recht.'), i, btn('So heißt er', ok, 'haupt', { style: { 'align-self': 'flex-start' } })]);
  }
  function drei() {
    world.view('lager');
    const i = h('input', { type: 'text', id: 'dein-name', maxLength: 24, placeholder: 'Dein Name (wenn du magst)', 'aria-label': 'Dein Name', autocomplete: 'off' });
    page([T('Und das bist du.'), h('p', {}, 'Das Zelt gehört dir. Such dir einen Mantel aus.'), maentel(app), i, btn('Einziehen', () => { store.setOne('ich', { name: i.value.trim() }); vier(); }, 'haupt', { style: { 'align-self': 'flex-start' } })]);
  }
  function vier() {
    world.view('heim');
    page([T('Gut zu wissen'), h('p', {}, 'Nichts hier zählt mit, ob du jeden Tag kommst. Nichts geht ein, wenn du wegbleibst.'), h('p', {}, 'Was du schreibst, ist nur für dich. In den Einstellungen kannst du es zusätzlich abschließen.'), h('p', {}, 'Tipp ihn ruhig mal an. Und schau, was sich mit der Zeit einfindet.'), btn('Ankommen', () => { store.setOne('ich', { seit: Date.now() }); if (!globalThis.claude) navigator.storage?.persist?.().catch(() => {}); besuch(); app.applyAll(); app.home(); }, 'haupt', { style: { 'align-self': 'flex-start' } })]);
  }
}

function besuch() {
  if (store.locked || !store.one('ich')?.seit) return;
  if (store.all('visit').some((v) => dayKey(v.d.t) === dayKey())) return;
  store.add('visit');
  const n = visitDays(store), g = GUESTS.find((x) => x.day === n);
  app.applyGuests(); app.applyHund(); world.dream(dreamWaits());
  if (g) setTimeout(() => say(`${g.name}: neu hier. ${g.line}`, 7000), 1800);
}

function schloss() {
  leave(); room = 'schloss'; app.applyMich(); back = null; app.dim(0); cover(null); world.view('kopf'); world.act('sit'); world.moments.set([]); world.bundles.set(0); world.hund.set(0); world.katze.set(0); world.flicken.set([]); world.decke.set([]); world.himmel.own([]);
  const i = h('input', { type: 'password', autocomplete: 'current-password', 'aria-label': 'Schlosswort', placeholder: 'Dein Schlosswort' });
  const msg = h('p', { role: 'alert' });
  const ok = btn('Aufschließen', async () => { ok.disabled = true; ok.textContent = 'Moment …'; const r = await store.unlock(i.value); ok.disabled = false; ok.textContent = 'Aufschließen'; if (!r) { msg.textContent = 'Das war es nicht. Versuch es noch einmal.'; i.select(); } }, 'haupt', { style: { 'align-self': 'flex-start' } });
  i.addEventListener('keydown', (e) => e.key === 'Enter' && ok.click());
  root.replaceChildren(h('section.anfang', {}, h('h1', {}, 'Er passt auf.'), i, msg, h('div.reihe', {}, ok, btn('Zu viel gerade', () => { room = 'viel'; viel(app); }))));
  i.focus({ preventScroll: true });
}

function start() {
  if (store.locked) { schloss(); return; }
  if (!store.one('ich')?.seit) { anfang(); return; }
  app.applyAll(); besuch(); home();
}

// --- Los -------------------------------------------------------------------
const bar = h('i'), load = h('div.laden', { role: 'status' }, h('b', {}, 'Leise …'), h('span', {}, 'da schläft jemand'), bar);
document.body.append(load);

function fallbackWorld() {
  // Ohne 3D bleibt alles bedienbar, nur ohne Bild.
  const calls = new Set(); let last = performance.now();
  const loop = (t) => { const dt = Math.min(0.1, (t - last) / 1000); last = t; for (const f of calls) f(dt, t / 1000); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  const no = () => {};
  const dinge = { set: no, hold: no, move: no, drop: no, fall: no, wobble: no, onLand: no }, him = { own: no, lines: no, chosen: no, shoot: no, dirs: [], names: [] };
  return { flach: true, hund: { set: no, geh: no, antwort: no, blick: no }, katze: { set: no, farbe: no, antwort: no, blick: no }, reise: { los: () => null, ende: no, neu: no, foto: no }, ruhe: no, laternen: { start: no, stop: no, los: no, pick: () => null, blink: no }, flicken: dinge, decke: dinge, stapel: dinge, himmel: him, ort: no, sky: no, skyDrag: no, skyLook: no, starAt: () => null, planeX: () => 0, lift: no, flare: no, twitch: no, st: { now: { gloom: 0, cloud: 0, fog: 0, wind: 0.3, rain: 0 }, breath: 0 }, COATS: { rost: '#a24c3c' }, moments: { set: no, mark: no }, guests: { show: no }, bundles: { set: no }, stones: no, pet: () => null, petEnd: no, person: { setCoat: no }, onFrame: (f) => { calls.add(f); return () => calls.delete(f); }, view: no, sheet: no, drag: no, zoom: no, inner: no, breathe: no, eye: no, clock: no, dream: no, act: no, pick: () => null, daylight: () => 1 };
}

(async () => {
  const cloud = claudeCloud().catch(() => null);
  const loaded = store.load();
  try { world = await createWorld(canvas, { reduced, onProgress: (p) => bar.style.setProperty('--p', p) }); }
  catch (e) { console.warn('Ohne 3D:', e.message); world = fallbackWorld(); }
  app.world = world;
  await loaded;
  let lp = 0;
  world.onFrame((dt) => { sound.breath(world.st.breath, dt); lp += dt; if (lp > 20) { lp = 0; if (room === 'home') app.autoSound(6); } });
  touch();

  // Neues Gerät: kurz auf die Cloud warten, damit der Anfang nicht doppelt kommt
  let started = false;
  const begin = () => { if (started) return; started = true; start(); load.style.opacity = 0; setTimeout(() => load.remove(), 900); hot(); };
  const known = store.locked || store.one('ich')?.seit;
  cloud.then((c) => {
    if (!c) { app.ohneKonto = true; begin(); return; }
    store.on((w) => { if (w === 'cloud' && store.settled) begin(); });
    store.connect(c);
  });
  if (known || !globalThis.claude?.use) begin(); else setTimeout(begin, 9000);

  let wasLocked = store.locked;
  store.on((w) => {
    if (!started) return;
    if (w === 'lock' && store.locked !== wasLocked) { wasLocked = store.locked; if (store.locked) schloss(); else if (room === 'schloss' || room === 'viel') start(); }
    if (w === 'cloud' && !store.locked) { if (room === 'anfang' && store.one('ich')?.seit) start(); else if (store.one('ich')?.seit) { app.applyMoments(); app.applyBundles(); app.applyStones(); app.applyNeu(); } }
    if (w === 'storage') say('Dieser Browser konnte gerade nicht speichern.');
  });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && back) { e.preventDefault(); back(); } });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && started) { if (sound.on) sound.ctx?.resume?.().catch(() => {}); besuch(); if (room === 'home') home(); } });
  // Wer Ton mochte, bekommt ihn mit der ersten Berührung zurück (Browser erlauben ihn vorher nicht).
  addEventListener('pointerdown', () => { if (!store.locked && app.pref('ton', false) && !sound.on) app.setSound(true, false); }, { once: true });
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost') && !globalThis.claude) navigator.serviceWorker.register('sw.js').catch(() => {});
})();

// Neue Fassung der Seite: Getipptes nicht verlieren (Wörter für das Schloss bleiben draußen).
function hot() {
  const hs = globalThis.claude?.hot; if (!hs) return;
  hs.snapshot?.(() => ({ room, f: [...root.querySelectorAll('textarea[id],input[id]:not([type=password])')].map((e) => [e.id, e.value]) }));
  const put = (d) => { if (!d?.room || store.locked) return; if (ROOMS[d.room] && !['viel', 'traum', 'kraulen', 'augen', 'sortieren', 'sterne', 'stapeln', 'zupfen', 'tee', 'laternen', 'zeigen'].includes(d.room)) app.go(d.room); for (const [i, v] of d.f || []) { const e = document.getElementById(i); if (e && v) e.value = v; } };
  if (hs.ready) hs.ready(put); else put(hs.data);
}
if (location.hash === '#probe') Object.assign(globalThis, { __app: app });
export { dateText };
