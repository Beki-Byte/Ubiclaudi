import test from 'node:test';
import assert from 'node:assert/strict';
import { AB_TAG, GEMACHT, ARTEN, katzeStand, katzeKommt, gemacht, KAPITEL, HINWEIS } from '../src/katze.js';

function laden() {
  const T = 864e5, t0 = new Date(2026, 0, 5, 12).getTime(), meta = {}, l = { visit: [] }; let tag = 0;
  return { meta, one: (n) => meta[n] || null, setOne: (n, d) => { meta[n] = { ...meta[n], ...d }; }, all: (k) => l[k] || [], tu: (k, n = 1) => { for (let i = 0; i < n; i++) (l[k] ??= []).push({ d: { t: t0 } }); }, besuch: (n = 1, pause = 0) => { tag += pause; for (let i = 0; i < n; i++) l.visit.push({ d: { t: t0 + tag++ * T } }); } };
}
test('Sie kommt erst am 40. Tag, und nur wenn auch etwas gemacht wurde', () => {
  const s = laden(); s.besuch(AB_TAG - 1); s.tu('mood', 50); assert.equal(katzeStand(s).naechste, 0); assert.equal(katzeKommt(s), 0); assert.equal(s.meta.katze, undefined);
  s.besuch(); assert.equal(katzeStand(s).naechste, 1);
  const nurDa = laden(); nurDa.besuch(200); assert.equal(katzeStand(nurDa).naechste, 0); nurDa.tu('use', GEMACHT - 1); assert.equal(katzeStand(nurDa).naechste, 0); nurDa.tu('stein'); assert.equal(gemacht(nurDa), GEMACHT); assert.equal(katzeStand(nurDa).naechste, 1);
});
test('Drei Stufen mit Abstand, Pausen schaden nicht, keine wird übersprungen', () => {
  const s = laden(), sah = []; s.besuch(AB_TAG); s.tu('moment', 12);
  for (let i = 0; i < 11; i++) { if (i) s.besuch(1, i === 5 ? 60 : 0); sah.push(katzeKommt(s)); } assert.deepEqual(sah, [1, 1, 1, 1, 2, 2, 2, 2, 2, 3, 3]);
  const z = laden(); z.besuch(AB_TAG); z.tu('use', 20); assert.equal(katzeKommt(z), 1); z.besuch(80); assert.deepEqual([katzeKommt(z), katzeKommt(z), katzeKommt(z)], [2, 3, 3]); assert.equal(katzeStand(z).naechste, 0);
});
test('Name bleibt, Texte vollständig, ohne Gedankenstrich', () => {
  const s = laden(); s.besuch(60); s.tu('use', 20); katzeKommt(s); s.setOne('katze', { name: 'Mina' }); assert.equal(katzeStand(s).name, 'Mina'); assert.equal(s.meta.katze.ab, 60);
  assert.equal(KAPITEL.length, 4); assert.equal(HINWEIS.length, 4); assert.equal(new Set(ARTEN).size, ARTEN.length); assert.ok(!ARTEN.includes('visit'));
  for (const k of KAPITEL.slice(1)) assert.ok(k.titel && k.text.length === 2 && k.hand); assert.doesNotMatch(JSON.stringify([KAPITEL, HINWEIS]), /[–—]/);
});
