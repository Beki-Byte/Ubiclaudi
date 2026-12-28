import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { rateSprache, rateLand, fuellen, LAENDER, notrufFuer } from '../src/sprache.js';
import { hilfen, schreiben, LANDNAMEN } from '../src/hilfen.js';
import { DATEIEN, laden, sammeln, sprachPlugin } from '../sprachen/werkzeug.mjs';

// Namen, die auch auf Türkisch q, w oder x haben dürfen
const FREMD = /Down|down|graves basedow|\biq\b|Pollux|Quadrantid|Aquariid|shutdown|Firefox|White|bazen W,/g;
const luecken = (s) => [...s.matchAll(/\{\d\}/g)].map((m) => m[0]).sort().join();
test('Übersetzungen: gleiche Platzhalter, gleiche Zeilen, nichts leer, kein Deutsch', () => {
  for (const s of ['en', 'tr']) for (const [k, v] of Object.entries(laden(s))) {
    assert.ok(v && typeof v === 'string', k); assert.equal(luecken(v), luecken(k), k); assert.equal(v.split('\n').length, k.split('\n').length, k.slice(0, 80));
    if (!/schritte|Psychiater im Netz|^Bundesinstitut/.test(v)) assert.ok(!/[„–—]|(?<!\p{L})(und|nicht|dein|deine|ist|eine|oder|für)(?!\p{L})/iu.test(v), v.slice(0, 120));
    if (s === 'tr') assert.ok(!/[qwx]|(?<!\p{L})(the|and|you|your|with)(?!\p{L})/iu.test(v.replace(FREMD, '')), v.slice(0, 120));
  }
  assert.deepEqual(Object.keys(laden('tr')).sort(), Object.keys(laden('en')).sort());
  const nr = sammeln([laden('en')]); assert.ok(nr.size > 2850); assert.ok(DATEIEN.length > 40);
  assert.deepEqual(Object.keys(laden('en')).filter((k) => !nr.has(k)), [], 'unbenutzte Übersetzungen');
});
test('Sprache raten', () => {
  const gibt = ['de', 'en']; assert.equal(rateSprache({ geraet: ['tr-TR'], gibt: ['de', 'en', 'tr'] }), 'tr');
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
async function laufe(s, l) {
  const ort = { localStorage: { getItem: (k) => (k === 'anlehnen-sprache' ? s : k === 'anlehnen-land' ? l : null) } };
  const r = await build({ stdin: { contents: "export * from './src/mich.js'; export * from './src/schritte.js'; export { sprache } from './src/sprache.js'; export { WEATHER } from './src/content.js';".replace(/ export \{ WEATHER.*/, ''), resolveDir: process.cwd() }, bundle: true, write: false, format: 'iife', globalName: 'M', plugins: [sprachPlugin(['en', 'tr']).plugin], define: { __SPRACHEN__: '["de","en","tr"]' } });
  const M = new Function('localStorage', 'globalThis', `${r.outputFiles[0].text};return M`)(ort.localStorage, ort);
  assert.equal(M.sprache, s);
  return { M, e: (t) => { const x = M.erkennen(t); return { ids: x.d.map((d) => d.p).sort(), x }; } };
}
test('Diagnosen aus englischem Text', async () => {
  const { M, e } = await laufe('en', 'US');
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
test('Diagnosen aus türkischem Text', async () => {
  const { M, e } = await laufe('tr', 'TR');
  const ist = (t, ids) => assert.deepEqual(e(t).ids, ids, t);
  ist('Orta depresyon, sosyal fobi ve skolyoz. DEHB yok.', ['depression', 'skoliose', 'sozial']); assert.deepEqual(e('DEHB yok').x.ohne, ['DEHB']);
  ist('DEHB’m yok ama depresyonum var', ['depression']); ist('Depresyonum var ve DEHB’m yok', ['depression']); ist('DEHB ve otizm değil', []);
  ist('Sınırda kişilik bozukluğu', ['borderline']); ist('borderline kişilik bozukluğu', ['borderline']); ist('çekingen kişilik bozukluğu', ['person']); ist('manik depresif', ['bipolar']); ist('majör depresif bozukluk', ['depression']);
  ist('Yaygın anksiyete bozukluğu', ['angst']); ist('SOSYAL ANKSİYETE', ['sozial']); ist('sosyal anksiyetem', ['sozial']); ist('takıntılıyım, narkolepsi', ['narkolepsie', 'zwang']); ist('huzursuz bağırsak, bahar alerjisi', ['allergie', 'darm']);
  ist('Pazartesi doktora gidiyorum, sınırı geçtim, sinirliyim, bugün hava güzel ve müzik dinliyorum', []); ist('Annem ses çıkarma dedi, okulda matematik ve dil dersi var', []);
  assert.equal(e('otizm şüphesi').x.d[0].v, 'mal'); assert.equal(e('eskiden kendime zarar verdim').x.d[0].v, 'alt'); assert.equal(e('eskiden kendime zarar verdim').x.d[0].p, 'krise'); assert.equal(e('panik atak artık yok').x.d[0].v, 'alt');
  assert.deepEqual(e('Kafamda kuruyorum, ruh hali değişimleri, uyuyamıyorum').x.nervt.sort(), ['gefuehle', 'kreisen', 'schlaf']);
  for (const [q, id] of [['anoreksi', 'essen'], ['tssb', 'ptbs'], ['okb', 'zwang'], ['disleksi', 'lrs'], ['çölyak', 'zoeliakie'], ['colyak', 'zoeliakie'], ['tourette', 'tic'], ['sosyal', 'sozial'], ['migren', 'migraene'], ['İŞİTME', 'hoeren'], ['isitme', 'hoeren'], ['kaygı', 'angst'], ['dikkat', 'adhs'], ['marfan', 'marfan'], ['F32', 'depression']]) assert.ok(M.suchen(q, [['F32.1', 'Mittelgradige depressive Episode', 'mittelgradige depressive episode']]).some((x) => x.p === id || M.zuCode(x.c)?.id === id), q);
  for (const t of ['Ölmek istiyorum', 'olmek istiyorum', 'Artık yaşamak istemiyorum', 'kendime zarar vermek', 'İNTİHAR', 'kendimi kesmek']) assert.ok(M.klingtNachNot(t), t); for (const t of ['odamı toplamak', 'daha iyi olmak istiyorum', 'saçımı kesmek']) assert.ok(!M.klingtNachNot(t), t);
  assert.ok(M.ohneEssen('Uzun nefes ver') && M.ohneEssen('Yeni bir plan') && !M.ohneEssen('Dalmadan önce su iç, bir şey ye') && !M.ohneEssen('Su, yemek ve tuvaleti sabit saatlere bağlamak'));
  assert.match(M.auftrag('odamı toplamak', 'ayağa kalk'), /Türkçe[\s\S]*<task>odamı toplamak<\/task>[\s\S]*ayağa kalk/);
});
