import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { lesen, zeiten } from '../video/vorlage/words.mjs';

test('words.txt: Teile, zweite Sprache, feste Sekunde und Kommentare', () => {
  const w = lesen('# weg\nSTART\nToo much?\n\nTEXT\nToo loud. / Zu laut.\n8 | Too soft.\nENDE: Stay. / Bleib.\n');
  assert.equal(w.start, 'Too much?'); assert.deepEqual(w.zeilen, [{ text: 'Too loud.', dazu: 'Zu laut.', ab: null }, { text: 'Too soft.', dazu: '', ab: 8 }]); assert.equal(w.ende, 'Stay.'); assert.equal(w.endeDazu, 'Bleib.');
  assert.throws(() => lesen('Hallo')); assert.equal(lesen(readFileSync(new URL('../video/vorlage/beispiel/words.txt', import.meta.url), 'utf8')).zeilen.length, 3);
});
test('Zeiten: der Reihe nach, ohne Überlappung, feste Sekunde stimmt, Ende hinten dran', () => {
  const w = lesen('START\nHi\nTEXT\nEins\nZwei ist etwas länger als eins\n8 | Drei\nENDE\nTschüss'), z = zeiten(w, 12), l = z.filter((x) => x.art === 'zeile');
  assert.equal(l[2].von, 8); for (let i = 1; i < l.length; i++) assert.ok(l[i].von >= l[i - 1].bis - 1e-6); assert.ok(l.every((x) => x.bis <= 12 + 1e-6 && x.bis > x.von)); assert.equal(z.at(-1).von, 12); assert.ok(z[0].bis <= l[0].von + 1e-6);
});
