import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PROFILE, PROFIL, BRAUCHT, NAMEN, NERVT, HILFT, NICHT, ABGLEICH, zuCode, suchen, klar, einrichten, vorne, erkennen, terminText } from '../src/mich.js';
import { KARTE } from '../src/ticks.js';
import { suggest } from '../src/insight.js';
import { saetze, daemmerung } from '../src/rooms/laternen.js';
import { sun } from '../src/almanac.js';
import { kapitel } from '../src/icd.js';

const icd = readFileSync(new URL('../node_modules/icd10-gm/data/icd10gm2024syst_kodes.txt', import.meta.url), 'utf8').trim().split('\n').map((z) => z.split(';')).map((s) => [s[6], s[8], klar(s[8])]);

test('jedes Profil ist vollständig und zeigt nur auf Dinge, die es gibt', () => {
  assert.equal(new Set(PROFILE.map((p) => p.id)).size, PROFILE.length);
  const teile = [...PROFILE, ...NERVT.map((x) => x[2]), ...HILFT.map((x) => x[2])];
  for (const p of PROFILE) {
    assert.ok(p.kurz && p.sagen && p.hilft.length === 3, p.id);
    for (const c of p.codes) assert.ok(icd.some((x) => x[0].startsWith(c)), `${p.id}: ${c} gibt es nicht`);
    if (p.weg.length) assert.ok(p.warumweg, p.id);
    if (p.q) assert.match(p.q[1], /^https:\/\//);
    assert.ok(!/[–—]/.test(p.kurz + p.hilft.join('') + p.sagen + (p.zeig || '')), p.id);
    assert.ok(!/Tablette|Medikament|Dosis/i.test(p.kurz + p.hilft.join('')), p.id);
  }
  for (const p of teile) { for (const t of p.ticks || []) assert.ok(KARTE[t], t); for (const t in p.gut || {}) assert.ok(NAMEN[t], t); for (const b of p.br || []) assert.ok(BRAUCHT[b], b); }
  for (const id in ABGLEICH) assert.ok(PROFIL[id], id);
  for (const n of NICHT) if (n[2]) assert.ok(BRAUCHT[n[2]]);
});

test('Codes finden das genaueste Profil', () => {
  for (const [c, id] of [['F90.0', 'adhs'], ['F98.80', 'adhs'], ['F98.88', 'sammel'], ['F41.0', 'panik'], ['F41.1', 'angst'], ['F40.1', 'sozial'], ['G43.1', 'migraene'], ['G90.80', 'kreislauf'], ['E10.90', 'diabetes'], ['C50.1', 'krebs'], ['X60.9', 'krise']]) assert.equal(zuCode(c)?.id, id, c);
  assert.equal(zuCode('A37.0'), null);
  assert.equal(kapitel('G43.1'), 'Nervensystem'); assert.equal(kapitel('H93.1'), 'Ohren');
});

test('Suche kennt Alltagswörter, Codes und amtliche Namen', () => {
  const eins = (q) => suchen(q, icd)[0];
  for (const [q, id] of [['ADS', 'adhs'], ['asperger', 'autismus'], ['kopfweh', 'migraene'], ['Heuschnupfen', 'allergie'], ['hashimoto', 'schilddruese'], ['long covid', 'mecfs'], ['PMS', 'zyklus'], ['Dyslexie', 'lrs'], ['ohrensausen', 'tinnitus'], ['rheuma', 'gelenke']]) assert.equal(eins(q)?.p, id, q);
  assert.equal(eins('F90.0').c, 'F90.0'); assert.equal(eins('keuchhusten').c, 'A37'); assert.equal(suchen('g43', icd).length, 7);
  assert.deepEqual(suchen('qqqq', icd), []); assert.ok(suchen('diabetes', icd).length > 10); assert.equal(suchen('migräne')[0].p, 'migraene');
});

test('einrichten nennt Gründe, hört auf Schalter und auf früher', () => {
  const e = einrichten({ d: [{ n: 'Migräne', p: 'migraene', v: 'ja' }] });
  assert.ok(e.br.dunkel && e.br.leise); assert.ok(e.alle.every((a) => a.text && a.wer[0]));
  const o = einrichten({ d: [{ n: 'Migräne', p: 'migraene', v: 'ja' }], aus: { br_dunkel: true } }); assert.ok(!o.br.dunkel && o.br.leise);
  const m = einrichten({ d: [{ c: 'G93.3', n: 'x', v: 'ja' }] }); assert.ok('bewegen' in m.weg); assert.ok(!vorne(m).includes('bewegen')); assert.equal(vorne(m).length, 4);
  const f = einrichten({ d: [{ n: 'Migräne', p: 'migraene', v: 'alt' }] }); assert.deepEqual(f.br, {});
  assert.deepEqual(vorne(einrichten(null)), ['atmen', 'kraulen', 'abgeben', 'bewegen', 'schlafen', 'licht']);
  assert.ok(einrichten({ nicht: ['essen'] }).br.essen); assert.ok(einrichten({ plus: { gross: true } }).br.gross);
  assert.deepEqual(einrichten({ d: [{ c: 'A37', n: 'Keuchhusten' }] }).alle, []);
});

test('Text heraussuchen: Verneintes bleibt draußen, Alltag löst nichts aus', () => {
  const r = erkennen('Diagnosen: G43.1, H93.1\n- hat Asthma\n- Verdacht auf Zöliakie\n- kein Diabetes, keine Epilepsie\n- hatte früher eine Essstörung', icd);
  assert.deepEqual(r.d.map((x) => x.p).sort(), ['darm', 'essen', 'lunge', 'migraene', 'tinnitus', 'zoeliakie'].filter((x) => x !== 'darm').sort());
  assert.deepEqual(r.ohne.sort(), ['Diabetes', 'Epilepsie']);
  assert.equal(r.d.find((x) => x.p === 'zoeliakie').v, 'mal'); assert.equal(r.d.find((x) => x.p === 'essen').v, 'alt'); assert.equal(r.d.find((x) => x.c === 'G43.1').n, 'Migräne mit Aura [Klassische Migräne]');
  for (const t of ['Morgen gehen wir essen und danach ins Kino.', 'Er sucht seine Schlüssel und ist müde vom Sport.', 'Die Therapie läuft gut, der nächste Termin ist im Mai.', 'Das Kind spielt gern mit Zahlen und singt.']) assert.deepEqual(erkennen(t, icd).d, [], t);
});

test('Zettel für den Termin sammelt nur, was angekreuzt ist', () => {
  const t = terminText({ d: [{ c: 'F42', n: 'Zwangsstörung', p: 'zwang', v: 'mal' }], passt: { zwang_0: 'ja', zwang_1: 'nein', notiz: 'Seit zwei Jahren.' } });
  assert.ok(t.includes('F42 Zwangsstörung (vermutet)') && t.includes('Stimmt: Gedanken') && t.includes('Stimmt nicht: Ich muss') && t.includes('Seit zwei Jahren.') && !t.includes('Zeit am Tag'));
});

test('Vorschlag bevorzugt Ausgesuchtes und lässt Weggeräumtes weg', () => {
  const now = new Date(2026, 5, 1, 14).getTime();
  assert.equal(suggest({ x: -0.5, y: 0.5, now }).tool, 'atmen');
  assert.equal(suggest({ x: -0.5, y: 0.5, now, gern: ['bewegen'] }).tool, 'bewegen');
  assert.notEqual(suggest({ x: -0.5, y: 0.5, now, skip: ['atmen'] }).tool, 'atmen');
});

test('Laternen: immer genug Sätze, Dämmerung stimmt', () => {
  const leer = { all: () => [], one: () => null }, l = saetze(leer); assert.equal(l.length, 9); assert.equal(new Set(l).size, 9);
  const voll = { all: (k) => (k === 'moment' ? [{ d: { text: 'Kakao' } }] : []), one: () => null }; assert.ok(saetze(voll).includes('Kakao'));
  for (const d of [new Date(2026, 5, 21, 14), new Date(2026, 11, 21, 12)]) { const a = sun(daemmerung(+d)).alt; assert.ok(a < -4 && a > -7, a); }
});
