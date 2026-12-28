import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { rateSprache, rateLand, fuellen, LAENDER, notrufFuer } from '../src/sprache.js';
import { hilfen, schreiben, LANDNAMEN } from '../src/hilfen.js';
import { DATEIEN, laden, sammeln, sprachPlugin } from '../sprachen/werkzeug.mjs';

const luecken = (s) => [...s.matchAll(/\{\d\}/g)].map((m) => m[0]).sort().join();
test('Übersetzungen: gleiche Platzhalter, gleiche Zeilen, nichts leer, kein Deutsch', () => {
  for (const s of ['en']) for (const [k, v] of Object.entries(laden(s))) {
    assert.ok(v && typeof v === 'string', k); assert.equal(luecken(v), luecken(k), k); assert.equal(v.split('\n').length, k.split('\n').length, k.slice(0, 80));
    if (!/schritte/.test(v)) assert.ok(!/[„–—]|\b(und|nicht|dein|deine|ist|eine|oder|für)\b/i.test(v), v.slice(0, 120));
  }
  const nr = sammeln([laden('en')]); assert.ok(nr.size > 2850); assert.ok(DATEIEN.length > 40);
  assert.deepEqual(Object.keys(laden('en')).filter((k) => !nr.has(k)), [], 'unbenutzte Übersetzungen');
});
test('Sprache raten', () => {
  const gibt = ['de', 'en'];
  assert.equal(rateSprache({ geraet: ['de-AT'], gibt }), 'de'); assert.equal(rateSprache({ geraet: ['en-US', 'de'], gibt }), 'en');
  assert.equal(rateSprache({ geraet: ['fr-FR', 'de'], gibt }), 'de'); assert.equal(rateSprache({ geraet: ['fr-FR'], gibt }), 'en');
  assert.equal(rateSprache({ geraet: ['en-US'], alt: true, gibt }), 'de'); assert.equal(rateSprache({ gewaehlt: 'en', alt: true, gibt }), 'en'); assert.equal(rateSprache({ gewaehlt: 'xx', geraet: [], gibt }), 'en');
});
test('Land raten: Zeitzone vor Sprache', () => {
  for (const [zone, l] of [['Europe/Berlin', 'DE'], ['Europe/Vienna', 'AT'], ['Europe/Istanbul', 'TR'], ['America/Los_Angeles', 'US'], ['America/Indiana/Knox', 'US'], ['America/Toronto', 'CA'], ['Australia/Perth', 'AU'], ['Europe/Paris', 'EU'], ['Asia/Tokyo', 'XX'], ['America/Sao_Paulo', 'XX']]) assert.equal(rateLand({ zone, geraet: 'de-DE' }), l, zone);
  assert.equal(rateLand({ zone: 'UTC', geraet: 'en-GB' }), 'GB'); assert.equal(rateLand({ zone: '', geraet: 'de' }), 'DE'); assert.equal(rateLand({ zone: 'UTC', geraet: 'en' }), 'XX'); assert.equal(rateLand({ gewaehlt: 'NZ', zone: 'Europe/Berlin' }), 'NZ');
});
test('Notruf passt zum Land, auch mitten im Text', () => {
  assert.equal(fuellen('Dann 112.', [], '911', 'en'), 'Dann 911.'); assert.equal(fuellen('call 112.', [], null, 'en'), 'call the emergency number.');
  assert.equal(fuellen('116 112 {0}', ['112'], '112'), '116 112 112'); assert.equal(fuellen('{0} x {1}', ['112', '{0}'], '911', 'en'), '112 x {0}');
  for (const l of LAENDER) { assert.ok(LANDNAMEN[l], l); const h = hilfen(l); assert.equal(h[0].number, notrufFuer(l) || ''); assert.ok(h.length >= 2); for (const x of h.slice(1)) { assert.ok(x.url || /^\d+$/.test(x.tel), x.name); if (x.tel && /^[\d -]+$/.test(x.number)) assert.equal(x.number.replace(/\D/g, ''), x.tel); } assert.ok(schreiben(l).url); }
});
test('Diagnosen aus englischem Text', async () => {
  const ort = { localStorage: { getItem: (k) => (k === 'anlehnen-sprache' ? 'en' : k === 'anlehnen-land' ? 'US' : null) } };
  const r = await build({ stdin: { contents: "export * from './src/mich.js'; export * from './src/schritte.js'; export { sprache } from './src/sprache.js'; export { WEATHER } from './src/content.js';".replace(/ export \{ WEATHER.*/, ''), resolveDir: process.cwd() }, bundle: true, write: false, format: 'iife', globalName: 'M', plugins: [sprachPlugin(['en']).plugin], define: { __SPRACHEN__: '["de","en"]' } });
  const M = new Function('localStorage', 'globalThis', `${r.outputFiles[0].text};return M`)(ort.localStorage, ort);
  assert.equal(M.sprache, 'en');
  const e = (t) => { const x = M.erkennen(t); return { ids: x.d.map((d) => d.p).sort(), x }; };
  assert.deepEqual(e('Moderate depression, social anxiety and scoliosis. No ADHD.').ids, ['depression', 'skoliose', 'sozial']); assert.deepEqual(e('No ADHD').x.ohne, ['ADHD']);
  assert.deepEqual(e('Borderline personality disorder').ids, ['borderline']); assert.deepEqual(e('avoidant personality disorder').ids, ['person']);
  assert.deepEqual(e('She has physical therapy on Monday for her heart and likes sound and hard music').ids, []); assert.deepEqual(e('childhood abuse').ids, []); assert.deepEqual(e('hay fever, irritable bowel syndrome').ids, ['allergie', 'darm']);
  assert.equal(e('suspected autism').x.d[0].v, 'mal'); assert.equal(e('history of self-harm').x.d[0].v, 'alt'); assert.equal(e('history of self-harm').x.d[0].p, 'krise');
  assert.deepEqual(e('mood swings, overthinking').x.nervt.sort(), ['gefuehle', 'kreisen']);
  for (const [q, id] of [['anorexia', 'essen'], ['ptsd', 'ptbs'], ['ocd', 'zwang'], ['dyslexia', 'lrs'], ['celiac', 'zoeliakie'], ['tourette', 'tic'], ['ibs', 'darm'], ['social', 'sozial'], ['migraine', 'migraene'], ['stutter', 'sprache'], ['F32', 'depression']]) assert.ok(M.suchen(q, [['F32.1', 'Mittelgradige depressive Episode', 'mittelgradige depressive episode']]).some((x) => x.p === id || M.zuCode(x.c)?.id === id), q);
  assert.ok(M.PROFIL.marfan.sagen?.includes('911') || JSON.stringify(M.PROFIL.marfan).includes('911')); assert.ok(!JSON.stringify(M.PROFIL).includes('112'));
  for (const t of ['I want to die', 'I don’t want to live', 'hurt myself', 'self-harm']) assert.ok(M.klingtNachNot(t), t); assert.ok(!M.klingtNachNot('clean my room'));
  assert.ok(M.ohneEssen('Something for your hands') && M.ohneEssen('A later appointment') && !M.ohneEssen('Eating something'));
  assert.match(M.auftrag('clean my room', 'stand up'), /in English[\s\S]*<task>clean my room<\/task>[\s\S]*too big: stand up/);
});
