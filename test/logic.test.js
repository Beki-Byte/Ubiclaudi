import test from 'node:test';
import assert from 'node:assert/strict';
import { Store, MemoryLocal, dayKey } from '../src/store.js';
import { PATTERNS, pace, patternLength, PressTracker, Leader, BreathSense } from '../src/breath.js';
import { suggest, patterns, days, clockMean, sleptFor, visitDays } from '../src/insight.js';
import { sun, moonPhase, season } from '../src/almanac.js';
import { MOVES, ROUTINES, DREAMS, FEELINGS, weatherName, GUESTS } from '../src/content.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const mk = (l) => new Store(l, { iterations: 1000 });
function fakeCloud(state = {}) {
  const subs = [];
  return {
    state, subs,
    put: async (n, b) => { state[n] = JSON.parse(JSON.stringify(b)); for (const s of subs) s(JSON.parse(JSON.stringify(state)), true); },
    watch: (cb) => { subs.push(cb); cb(JSON.parse(JSON.stringify(state)), true); },
  };
}

test('speichert, lädt, ändert, löscht', async () => {
  const l = new MemoryLocal();
  const s = mk(l);
  const a = s.add('mood', { x: 0.5, y: 0 });
  const b = s.add('mood', { x: -0.5, y: 0 });
  s.patch(a.id, { note: 'hm' });
  s.remove(b.id);
  await s.idle();
  const t = mk(l);
  await t.load();
  assert.equal(t.all('mood').length, 1);
  assert.equal(t.all('mood')[0].d.note, 'hm');
});

test('ein kaputter Tag reißt den Rest nicht mit', async () => {
  const l = new MemoryLocal();
  const s = mk(l);
  s.add('mood', { x: 1, y: 1 }); await s.idle();
  l.set('anl:b:2020-01-01', '{kaputt');
  const t = mk(l); await t.load();
  assert.equal(t.all('mood').length, 1);
});

test('Schloss: nichts Lesbares auf der Platte, falsches Wort öffnet nicht', async () => {
  const l = new MemoryLocal();
  const s = mk(l);
  s.add('moment', { text: 'GEHEIMNIS' });
  await s.enableLock('richtig');
  s.add('moment', { text: 'GEHEIMNIS zwei' });
  await s.idle();
  assert.ok(![...l.m.values()].join('').includes('GEHEIMNIS'));
  const t = mk(l); await t.load();
  assert.equal(t.locked, true);
  assert.equal(t.all('moment').length, 0);
  assert.throws(() => t.add('mood', {}));
  assert.equal(await t.unlock('falsch'), false);
  assert.equal(await t.unlock('richtig'), true);
  assert.equal(t.all('moment').length, 2);
  await t.disableLock();
  const u = mk(l); await u.load();
  assert.equal(u.locked, false);
  assert.equal(u.all('moment').length, 2);
});

test('zwei Geräte gleichen sich ab, Neueres gewinnt, Löschen bleibt gelöscht', async () => {
  const cloud = fakeCloud();
  const a = mk(new MemoryLocal()), b = mk(new MemoryLocal());
  const one = a.add('moment', { text: 'A' });
  a.connect(cloud); await wait(500); await a.idle();
  b.connect(cloud); await b.idle();
  assert.equal(b.all('moment').length, 1);
  await wait(5);
  b.patch(one.id, { text: 'B' }); await wait(500); await a.idle();
  assert.equal(a.get(one.id).d.text, 'B');
  a.remove(one.id); await wait(500); await b.idle();
  assert.equal(b.all('moment').length, 0);
});

test('Schloss auf Gerät A sperrt Gerät B; dort Geschriebenes wird nach dem Öffnen mitverschlossen', async () => {
  const cloud = fakeCloud();
  const a = mk(new MemoryLocal()), b = mk(new MemoryLocal());
  a.connect(cloud); b.connect(cloud);
  a.add('moment', { text: 'eins' }); await wait(500); await b.idle();
  await a.enableLock('wort'); await wait(500); await b.idle();
  assert.equal(b.locked, true);
  assert.ok(!JSON.stringify(cloud.state).includes('eins'));
  assert.equal(await b.unlock('wort'), true);
  assert.equal(b.all('moment')[0].d.text, 'eins');
});

test('Export und Import', async () => {
  const s = mk(new MemoryLocal());
  s.add('moment', { text: 'x' }); s.setOne('ich', { name: 'n' });
  const data = JSON.parse(JSON.stringify(s.export()));
  const t = mk(new MemoryLocal());
  assert.equal(await t.import(data), 2);
  assert.equal(t.one('ich').name, 'n');
  assert.equal(await t.import(data), 0);
  await assert.rejects(t.import({ foo: 1 }));
  assert.equal(await t.import({ app: 'anlehnen', items: [{ id: '../x', u: 1, k: 'a', d: {} }] }), 0);
});

test('Atemmuster bleiben in Grenzen und sind stetig', () => {
  for (const p of Object.values(PATTERNS)) {
    let prev = pace(p, 0).level;
    for (let t = 0; t < patternLength(p) * 2; t += 0.02) {
      const s = pace(p, t);
      assert.ok(s.level >= -1e-9 && s.level <= 1 + 1e-9);
      assert.ok(Math.abs(s.level - prev) < 0.05);
      prev = s.level;
    }
  }
});

test('Finger-Atem: Tempo stimmt, Zappeln zählt nicht', () => {
  const p = new PressTracker();
  for (let i = 0; i < 8; i++) { p.down(i * 5); p.up(i * 5 + 0.3); p.down(i * 5 + 0.6); p.up(i * 5 + 2); }
  assert.ok(Math.abs(p.rate() - 12) < 0.2);
});

test('Führung wird langsamer, wartet auf Nachzügler', () => {
  const l = new Leader(4);
  for (let i = 0; i < 60 * 300; i++) l.step(1 / 60);
  assert.ok(l.arrived);
  const w = new Leader(6);
  for (let i = 0; i < 60 * 120; i++) w.step(1 / 60, 3);
  assert.ok(w.period < 6.01);
});

const synth = (rate, { hz = 60, secs = 60, noise = 0.04, drift = 0.002, amp = 0.12, heart = 0.03, seed = 1 } = {}) => {
  const s = new BreathSense();
  let r = seed;
  const rnd = () => { r = (r * 16807) % 2147483647; return r / 2147483647 - 0.5; };
  const levels = [];
  for (let i = 0; i < hz * secs; i++) {
    const t = i / hz + rnd() * 0.004;
    const b = 0.5 - 0.5 * Math.cos(2 * Math.PI * (rate / 60) * t);
    s.push(t, 0.3 + amp * b + noise * rnd() * 2, 1.2 + amp * 0.7 * b + drift * t + noise * rnd() * 2, 9.7 + heart * Math.sin(2 * Math.PI * 1.2 * t) + noise * rnd() * 2);
    if (t < 12) s.teach(b);
    else if (s.cue.length) s.learn();
    if (t > 40) levels.push([b, s.level()]);
  }
  return { s, levels };
};
test('Sensor-Atem: erkennt 5 bis 24 pro Minute trotz Rauschen, Puls und Drift', () => {
  for (const rate of [5, 6, 8, 10, 12, 15, 18, 24]) {
    const { s } = synth(rate);
    const e = s.estimate();
    assert.ok(e.rate && Math.abs(e.rate - rate) < rate * 0.1, `${rate} → ${e.rate}`);
  }
});
test('Sensor-Atem: Richtung stimmt nach der Einführung', () => {
  const { levels } = synth(8);
  const m = [0, 1].map((j) => levels.reduce((q, l) => q + l[j], 0) / levels.length);
  const c = levels.reduce((q, l) => q + (l[0] - m[0]) * (l[1] - m[1]), 0);
  const n = Math.sqrt(levels.reduce((q, l) => q + (l[0] - m[0]) ** 2, 0) * levels.reduce((q, l) => q + (l[1] - m[1]) ** 2, 0));
  assert.ok(c / n > 0.6, `Korrelation ${c / n}`);
});
test('Sensor-Atem: auf dem Tisch meldet er nichts', () => {
  assert.equal(synth(8, { amp: 0, heart: 0, noise: 0.003, drift: 0 }).s.estimate().rate, null);
  for (let seed = 1; seed < 12; seed++) assert.equal(synth(8, { amp: 0, heart: 0, noise: 0.05, drift: 0, seed }).s.estimate().rate, null);
});

test('Vorschlag: Vorwissen, Lernen, Nacht, Überspringen', () => {
  const noon = new Date(2026, 5, 1, 12).getTime();
  assert.equal(suggest({ x: -0.8, y: 0.8, now: noon }).tool, 'atmen');
  const uses = Array.from({ length: 12 }, (_, i) => [
    { d: { t: noon - i * 9e7 - 9e6, tool: 'atmen', before: 3, after: 2, q: 'mp' } },
    { d: { t: noon - i * 9e7 - 9e6, tool: 'bewegen', before: 2, after: 4, q: 'mp' } },
  ]).flat();
  const s = suggest({ x: -0.8, y: 0.8, uses, now: noon });
  assert.equal(s.tool, 'bewegen');
  assert.match(s.why, /12 von 12/);
  assert.equal(suggest({ x: -0.8, y: -0.8, now: new Date(2026, 5, 1, 23, 30).getTime() }).tool, 'schlafen');
  assert.notEqual(suggest({ x: -0.8, y: 0.8, now: noon, skip: ['atmen'] }).tool, 'atmen');
});

test('Muster: findet Deutliches, schweigt bei Rauschen und wenig Tagen', () => {
  const s = mk(new MemoryLocal());
  const base = new Date(2026, 3, 1, 12).getTime();
  for (let i = 0; i < 20; i++) {
    const t = base + i * 86400000;
    s.add('mood', { t, x: (i % 2 ? 0.6 : -0.3) + (i % 3) * 0.05, y: 0 });
    s.add('need', { t, need: 'wasser' });
    if (i % 2) s.add('need', { t, need: 'licht' });
    if (i % 4 < 2) s.add('need', { t, need: 'pause' });
  }
  const p = patterns(days(s));
  assert.equal(p.length, 1);
  assert.match(p[0].label, /draußen/);
  const few = mk(new MemoryLocal());
  for (let i = 0; i < 6; i++) { few.add('mood', { t: base + i * 864e5, x: i % 2 ? 1 : -1, y: 0 }); few.add('need', { t: base + i * 864e5, need: i % 2 ? 'licht' : 'wasser' }); }
  assert.equal(patterns(days(few)).length, 0);
});

test('Uhrzeiten über Mitternacht', () => {
  const c = clockMean([23 * 60 + 30, 30]);
  assert.ok(c.mean === 0 || c.mean === 1440);
  assert.equal(sleptFor('23:30', '07:00'), 450);
});

test('Sonne, Mond, Jahreszeit', () => {
  const noon = sun(Date.UTC(2026, 5, 21, 11, 22));
  assert.ok(Math.abs(noon.alt - 62.4) < 0.6 && Math.abs(noon.az - 180) < 4, JSON.stringify(noon));
  assert.ok(sun(Date.UTC(2026, 11, 21, 23)).alt < -50);
  assert.ok(sun(Date.UTC(2026, 5, 21, 5)).az < 110);
  assert.ok(Math.abs(moonPhase(Date.UTC(2026, 7, 28, 4)) - 0.5) < 0.03);   // Vollmond 28.8.2026
  assert.equal(season(new Date(2026, 11, 27)).name, 'winter');
  assert.equal(season(new Date(2026, 6, 27)).name, 'summer');
});

test('Inhalte sind vollständig', () => {
  for (const r of ROUTINES) for (const m of r.moves) assert.ok(MOVES[m], m);
  assert.equal(new Set(DREAMS).size, DREAMS.length);
  assert.equal(Object.keys(FEELINGS).length, 4);
  for (let x = -1; x <= 1; x += 0.1) for (let y = -1; y <= 1; y += 0.1) assert.ok(weatherName(x, y));
  assert.ok(GUESTS.every((g, i) => !i || g.day > GUESTS[i - 1].day));
  const s = mk(new MemoryLocal());
  s.add('visit', { t: Date.now() }); s.add('visit', { t: Date.now() });
  assert.equal(visitDays(s), 1);
  assert.equal(dayKey(new Date(2026, 0, 5, 1).getTime()), '2026-01-05');
});

test('Geschichten und Karten sind vollständig', async () => {
  const { STORIES, WALKS, EYES } = await import('../src/stories.js');
  assert.equal(new Set(STORIES.map((s) => s.id)).size, STORIES.length);
  for (const s of STORIES) { assert.ok(s.lines.length > 25, s.name); for (const l of s.lines) assert.ok(l.length > 3 && l.length < 170, l); }
  for (const w of WALKS) assert.ok(w.length === 2 && w[0] !== w[1]);
  assert.ok(EYES.every((e) => e[2] >= 10));
});

test('Briefe: kommen erst am Tag, einmal gelesen nicht wieder', async () => {
  globalThis.document ??= { getElementById() {} };
  const { post } = await import('../src/rooms/denken.js');
  const s = new Store(new MemoryLocal()); await s.load();
  s.add('brief', { text: 'a', am: Date.now() + 1e6, gelesen: 0 }); const b = s.add('brief', { text: 'b', am: Date.now() - 1, gelesen: 0 });
  assert.deepEqual(post(s).map((x) => x.d.text), ['b']);
  s.patch(b.id, { gelesen: 1 }); assert.equal(post(s).length, 0);
});

test('Nachts schickt niemand nach draußen', () => {
  for (const [x, y] of [[-0.6, 0.6], [-0.6, -0.6], [0.6, 0.6], [0.6, -0.6]]) {
    const skip = []; let v;
    while ((v = suggest({ x, y, now: new Date(2026, 5, 5, 23, 30).getTime(), skip }))) { assert.notEqual(v.tool, 'raus'); skip.push(v.tool); }
  }
});

// --- Runde 2 ---------------------------------------------------------------
test('Sternbilder kennen ihre Sterne, Planeten stehen dort, wo sie standen', async () => {
  const { STARS, BILDER, planets, altaz, nacht } = await import('../src/sterne.js');
  for (const b of BILDER) for (const k of b.l.flat()) assert.ok(STARS[k], `${b.name}: ${k}`);
  assert.equal(new Set(BILDER.map((b) => b.id)).size, BILDER.length);
  const p = Object.fromEntries(planets(Date.parse('2020-12-21T18:00Z')).map((x) => [x.name, x]));   // große Konjunktion
  assert.ok(Math.abs(p.Jupiter.ra - p.Saturn.ra) * 15 < 0.3 && Math.abs(p.Jupiter.dec - p.Saturn.dec) < 0.3);
  for (const h of [0, 7, 15, 21]) assert.ok(Math.abs(altaz(...STARS.polaris, Date.UTC(2026, 4, 3, h)).alt - 51) < 1);
  assert.equal(nacht(new Date(2026, 7, 13, 1).getTime()).strom.name, 'Perseiden');
  assert.equal(nacht(new Date(2026, 5, 20, 23).getTime()).strom, null);
  assert.ok(nacht(new Date(2027, 0, 1, 0, 10).getTime()).feuerwerk && !nacht(new Date(2027, 0, 1, 3).getTime()).feuerwerk);
});
test('Ein Steinturm hält, wenn er gerade steht, und fällt, wenn er schief ist', async () => {
  const { pruefen, neuerStein } = await import('../src/stapel.js');
  const s = (x) => ({ x, w: 0.8, h: 0.2, m: 1 });
  assert.equal(pruefen([]).fall, -1); assert.equal(pruefen([s(0)]).fall, -1);
  assert.equal(pruefen([s(0), s(0.05), s(-0.05), s(0)]).fall, -1);
  assert.equal(pruefen([s(0), s(0), s(1.4)]).fall, 2);
  assert.ok(pruefen([s(0), s(0.35), s(0.7), s(1.05)]).fall >= 1, 'treppauf kippt');
  assert.ok(pruefen([s(0), s(0)]).ruhe > pruefen([s(0), s(0.4)]).ruhe);
  for (let i = 0; i < 40; i++) { const n = neuerStein(Math.random, i); assert.ok(n.w > 0.2 && n.h > 0.1 && n.m > 0); }
});
test('Die Decke bekommt je Tag eine Reihe, auch ohne Wetter', async () => {
  const { reihen, garn } = await import('../src/decke.js');
  const items = { visit: [{ d: { t: new Date(2026, 1, 1, 12).getTime() } }, { d: { t: new Date(2026, 1, 3, 12).getTime() } }], mood: [{ d: { t: new Date(2026, 1, 3, 13).getTime(), x: 0.8, y: 0.8 } }], moment: [{ d: { t: new Date(2026, 1, 3, 14).getTime() } }] };
  const r = reihen({ all: (k) => items[k] || [] });
  assert.deepEqual(r.map((x) => x.day), ['2026-02-01', '2026-02-03']); assert.equal(r[0].x, undefined); assert.equal(r[1].knopf, true);
  assert.notDeepEqual(garn(0.9, 0.9), garn(-0.9, 0.9)); for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) assert.ok(garn(x, y).every((v) => v >= 0 && v <= 255));
});
test('Kleine Schritte: aufräumen, Reihenfolge, Notlagen erkennen', async () => {
  const { klingtNachNot, saeubern, naechster, auftrag } = await import('../src/schritte.js');
  assert.deepEqual(saeubern(['1. Aufstehen', ' - Licht  an ', '', null, { schritt: 'Fertig' }]), ['Aufstehen', 'Licht an', 'Fertig']);
  assert.deepEqual(saeubern('nichts'), []); assert.equal(saeubern(Array(20).fill('x')).length, 7);
  assert.equal(naechster({ steps: [{ done: 1 }, { done: 0 }] }), 1); assert.equal(naechster({ steps: [{ done: 1 }] }), -1);
  for (const t of ['Ich will nicht mehr leben', 'mich umbringen', 'will mir was antun', 'ich ritze mich', 'Suizidgedanken', 'ich möchte mich selbst verletzen']) assert.ok(klingtNachNot(t), t);
  for (const t of ['Zimmer aufräumen', 'Mathe lernen', 'Koffer packen für Moritz', 'Referat über Ritter halten', 'Kritzeleien sortieren', 'Pflanzen umtopfen']) assert.ok(!klingtNachNot(t), t);
  assert.ok(auftrag('Zimmer').includes('<vorhaben>Zimmer</vorhaben>'));
});

// --- Runde 3: Wie ticke ich? -----------------------------------------------
test('Karten sind vollständig, jede hat ein Motiv, einen Raum und einen Platz', async () => {
  const { KARTEN, KARTE, GRUPPEN, MERKE, deuten } = await import('../src/ticks.js');
  const { readFile } = await import('node:fs/promises');
  const main = await readFile(new URL('../src/main.js', import.meta.url), 'utf8'), rooms = main.match(/const ROOMS = \{([^}]+)\}/)[1].split(',').map((x) => x.split(':')[0].trim());
  const motive = [...(await readFile(new URL('../src/flicken.js', import.meta.url), 'utf8')).matchAll(/^  (\w+): \['(?:kreis|oval|schild|sechs)'/gm)].map((m) => m[1]);
  const plaetze = (await readFile(new URL('../src/world/dinge.js', import.meta.url), 'utf8')).match(/const PLAETZE = (\[\[.+\]\]);/)[1];
  assert.ok(JSON.parse(plaetze).length >= KARTEN.length); assert.equal(new Set(KARTEN.map((k) => k.id)).size, KARTEN.length);
  for (const k of KARTEN) {
    assert.ok(GRUPPEN.some(([g]) => g === k.g), k.id); assert.ok(motive.includes(k.id), `Motiv ${k.id}`); assert.ok(rooms.includes(k.zu[0]), `Raum ${k.zu[0]}`);
    assert.ok(k.was.length === 2 && k.innen.length === 2 && k.hilft.length === 4 && k.gut && k.sagen && k.sicher, k.id);
    if (k.q) assert.match(k.q[1], /^https:\/\//);
    assert.ok(!/[–—]/.test(JSON.stringify(k)), `Gedankenstrich in ${k.id}`);
    assert.ok(MERKE.some(([, w]) => w[k.id] === Math.max(...Object.values(w))), `${k.id} ist über das Antippen nicht erreichbar`);
  }
  for (const [t, w] of MERKE) for (const id of Object.keys(w)) assert.ok(KARTE[id], `${t}: ${id}`);
  MERKE.forEach(([, w], i) => assert.equal(w[deuten([i])[0].id], Math.max(...Object.values(w))));
  assert.deepEqual(deuten([]), []); assert.ok(deuten(MERKE.map((_, i) => i)).length === 3);
  assert.equal(deuten([4, 14])[0].id, 'signale');
});
test('Die eigene Anleitung nimmt nur, was angekreuzt und erlaubt ist', async () => {
  const { anleitung, alsText, KARTE } = await import('../src/ticks.js');
  const d = { hyperfokus: { v: 'ja', h: [1, 9] }, akku: { v: 'mal', n: ' Ich brauche danach Ruhe. ', h: [0] }, maske: { v: 'nein', h: [0] }, eule: { v: 'ja', z: false, h: [0] }, dicht: { h: [1] }, zeichen: 'Ich werde still.' };
  const a = anleitung(d, { name: 'Kim' });
  assert.deepEqual(a.karten.map((k) => k.id), ['hyperfokus', 'akku']); assert.equal(a.karten[0].text, KARTE.hyperfokus.sagen); assert.equal(a.karten[1].text, 'Ich brauche danach Ruhe.');
  assert.deepEqual(a.hilft, [KARTE.hyperfokus.hilft[1], KARTE.akku.hilft[0]]);
  const t = alsText(a); assert.ok(t.startsWith('So funktioniert Kim') && t.includes('(manchmal)') && t.includes('Ich werde still.') && !t.includes('verstellen') && !t.includes('undefined'));
  assert.deepEqual(anleitung({}, {}).karten, []);
});
