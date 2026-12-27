import test from 'node:test';
import assert from 'node:assert/strict';
import { PROBEN, UNTERWEGS, WEGE, FUNDE, los } from '../src/proben.js';

test('Proben sind vollständig und lassen immer eine Wahl', () => {
  assert.equal(new Set(PROBEN.map((p) => p.id)).size, PROBEN.length);
  for (const p of PROBEN) {
    assert.equal(p.raus.length, 5, p.id); assert.ok(p.st.length >= 5 && p.blick && p.st[0].wo && p.st[0].l, p.id);
    for (const s of p.st) { assert.ok(s.da && s.o.length >= 2 && s.o.length <= 3, p.id); assert.equal(new Set(s.o.map((o) => o[0])).size, s.o.length); for (const [k, a] of s.o) assert.ok(k.length < 48 && a.length > 5, k); if (s.l) assert.ok(s.l.length <= 4); }
  }
});
test('Kein Gedankenstrich und keine Bewertung in den Texten', () => {
  const alles = JSON.stringify([PROBEN, UNTERWEGS, WEGE, FUNDE]);
  assert.doesNotMatch(alles, /[–—]/); assert.doesNotMatch(alles, /Punkte|Level|geschafft|versagt|falsch gemacht/);
});
test('Strecken gehen nur durch bekannte Landschaften', () => {
  for (const w of Object.values(WEGE)) for (const [k, l] of w.route) assert.ok(UNTERWEGS[k] && l >= 80, k);
  let n = 1; const z = () => (n = (n * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 50; i++) { const r = los(7, z); assert.equal(r.length, 7); r.forEach((x, j) => { assert.ok(UNTERWEGS[x[0]]); if (j) assert.notEqual(x[0], r[j - 1][0]); }); }
});
test('Fundstücke haben eindeutige Namen', () => { const a = Object.values(FUNDE).flat().map((f) => f[0]); assert.equal(new Set(a).size, a.length); });
