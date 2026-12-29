import test from 'node:test';
import assert from 'node:assert/strict';
import { stufeAm, hundStand, hundKommt, hundBeginnt, KAPITEL, HINWEIS } from '../src/hund.js';

function laden(tage = 0) {
  const T = 864e5, t0 = new Date(2026, 0, 5, 12).getTime(), meta = {}, visits = []; let tag = 0;
  const s = { one: (n) => meta[n] || null, setOne: (n, d) => { meta[n] = { ...meta[n], ...d }; }, all: (k) => (k === 'visit' ? visits : []), meta, besuch: (pause = 0) => { tag += pause; visits.push({ d: { t: t0 + tag++ * T } }); } };
  for (let i = 0; i < tage; i++) s.besuch(); return s;
}
test('Tag 1, 3, 5 und 7', () => { assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 400].map(stufeAm), [1, 1, 1, 2, 2, 3, 3, 4, 4, 4]); });
for (const vorher of [0, 1, 40]) test(`Nach ${vorher} Tagen fängt er vorne an und bleibt am siebten`, () => {
  const s = laden(vorher), sah = [];
  for (let i = 0; i < 8; i++) { if (i || !vorher) s.besuch(i === 3 ? 25 : 0); hundBeginnt(s); if (hundStand(s).naechste) hundKommt(s); sah.push(hundStand(s).da); }
  assert.deepEqual(sah, [1, 1, 2, 2, 3, 3, 4, 4]); assert.equal(hundStand(s).naechste, 0); assert.equal(hundKommt(s), 4);
});
test('Wer lange nicht hinsieht, verpasst keine Stufe', () => {
  const s = laden(5); hundBeginnt(s); const ab = s.meta.hund.ab; for (let i = 0; i < 20; i++) s.besuch(); hundBeginnt(s); assert.equal(s.meta.hund.ab, ab);
  assert.deepEqual([1, 2, 3, 4].map(() => hundKommt(s)), [1, 2, 3, 4]); assert.equal(hundStand(s).naechste, 0);
});
test('Texte vollständig, ohne Gedankenstrich', () => {
  assert.equal(KAPITEL.length, 5); assert.equal(HINWEIS.length, 5);
  for (const k of KAPITEL.slice(1)) assert.ok(k.titel && k.text.length === 2 && k.hand); assert.doesNotMatch(JSON.stringify([KAPITEL, HINWEIS]), /[–—]/);
});
