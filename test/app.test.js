import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.addEventListener ??= () => {};
const { geraet } = await import('../src/rooms/installieren.js');
test('Jedes Gerät bekommt die passende Anleitung', () => {
  assert.equal(geraet('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Version/18.0 Safari/604.1', 5), 'ios');
  assert.equal(geraet('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Version/18.0 Safari/605.1.15', 5), 'ios');
  assert.equal(geraet('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Version/18.0 Safari/605.1.15', 0), 'rechner');
  assert.equal(geraet('Mozilla/5.0 (Linux; Android 15; Pixel 9) Chrome/140 Mobile Safari/537.36', 5), 'android');
  assert.equal(geraet('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Mobile/15E148 Instagram 350.0', 5), 'drin');
});
