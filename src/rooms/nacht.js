import { h, btn, choice, toggle, say, dateText } from '../ui.js';
import { SHUFFLE, BODY } from '../content.js';
import { speak, hush, hasVoice } from '../voice.js';
import { sleptFor } from '../insight.js';
import { dayKey } from '../store.js';

export function schlafen(app) {
  const { world, ui, store } = app;
  world.view('kopf'); world.act('lean');
  const s = ui.sheet('Schlafen');
  const go = (name, text, fn) => h('button.gang', { type: 'button', onclick: fn }, h('b', {}, name), h('span', {}, text));
  s.add(
    go('Morgen auf Papier', 'Schreib auf, was morgen ansteht. Dann muss es nicht im Kopf wach bleiben.', () => zettel(app)),
    go('Eine Geschichte', 'Leise, lang und ohne Aufregung. Er hört auch zu.', () => app.go('geschichten')),
    go('Kopfkino mischen', 'Lose Bilder, eins nach dem anderen. Grübeln kommt dabei schlecht mit.', () => mischen(app)),
    go('Schwer werden', 'Von den Händen bis zu den Füßen: anspannen, loslassen.', () => koerper(app)),
    go('Nur sein Atem', 'Klang, der von allein leiser wird. Der Bildschirm wird dunkel.', () => klang(app)),
  );
  const today = store.all('sleep').find((i) => dayKey(i.d.t) === dayKey());
  s.add(btn(today ? 'Nacht von heute ändern' : 'Letzte Nacht eintragen', () => morgen(app)));
  s.add(h('p.leise.klein', {}, 'Wach liegen ist auch Ruhe. Wenn es lange nicht klappt: kurz aufstehen, gedämpftes Licht, später wieder hinlegen.'));
}

function zettel(app) {
  const { ui, store, sound } = app;
  app.world.view('ablegen');
  const s = ui.sheet('Morgen');
  const ta = h('textarea', { id: 'morgen', 'aria-label': 'Was morgen ansteht', placeholder: 'Eine Sache pro Zeile. Je genauer, desto besser.', style: { 'min-height': '150px' } });
  s.add(h('p', {}, 'Fünf Minuten, auch Krümel zählen.'), ta, btn('Er passt darauf auf', () => {
    const lines = ta.value.split('\n').map((l) => l.trim()).filter(Boolean).slice(0, 20);
    if (!lines.length) { ta.focus(); return; }
    const d = new Date(); if (d.getHours() >= 5) d.setDate(d.getDate() + 1); d.setHours(8, 0, 0, 0);
    store.add('worry', { text: lines.map((l) => `• ${l}`).join('\n'), step: '', due: d.getTime(), state: 'offen', list: true });
    app.applyBundles(); sound.hum(); say('Er hat den Zettel. Morgen früh liegt er hier.'); schlafen(app);
  }, 'haupt'));
}

function dunkelBuehne(app, inner, dark = 0.72) {
  const { ui, world } = app;
  world.view('himmel'); world.act('lie');
  app.needSound(); app.dim(dark);
  const el = ui.stage([h('div'), btn('Aufhören', () => { stop(); schlafen(app); }, 'neben')], inner);
  const wake = app.keepAwake();
  const stop = () => { wake(); hush(); app.dim(0); app.autoSound(); app.sound.restore(); };
  app.onLeave(stop);
  return { el, stop };
}
const NIGHT = { atem: 0.55, brumm: 0.32, herz: 0.22 };

function mischen(app) {
  const w = h('div.schlafwort', { 'aria-live': 'polite' }, 'Augen zu.'), sub = h('p.dazu.leise', {}, 'Stell dir jedes Ding kurz vor. Kein Zusammenhang, kein Ziel.');
  dunkelBuehne(app, [w, sub], 0.8);
  app.sound.mix(NIGHT, 3);
  const order = [...SHUFFLE].sort(() => Math.random() - 0.5);
  let i = -1, t = -3, total = 0;
  const every = hasVoice() ? 8 : 7;
  const off = app.world.onFrame((dt) => {
    t += dt; total += dt;
    if (t < 0 || t < every) { if (i >= 0 || t < 0) return; }
    t = 0; i = (i + 1) % order.length;
    w.textContent = order[i]; if (i === 1) sub.textContent = '';
    speak(order[i], { rate: 0.75, volume: Math.max(0.18, 0.7 - total / 1500), pitch: 0.8 });
    if (total > 20 * 60) { off(); w.textContent = ''; app.dim(0.97); app.sound.fadeOut(240); }
  });
  app.onLeave(off);
}

function koerper(app) {
  const big = h('div.schlafwort', { 'aria-live': 'polite' }, 'Leg dich hin.'), sub = h('p.dazu', {}, 'Nimm die Decke. Wir gehen einmal durch den Körper.');
  dunkelBuehne(app, [big, sub], 0.62);
  app.sound.mix(NIGHT, 3);
  const voice = (t) => speak(t, { rate: 0.8, volume: 0.75, pitch: 0.85 });
  voice('Leg dich hin. Wir gehen einmal durch den Körper.');
  const steps = BODY.flatMap(([n, a, b]) => [[n, a, 9, true], [n, b, 17, false]]);
  let i = -1, left = 8;
  const off = app.world.onFrame((dt) => {
    left -= dt;
    if (left > 0) return;
    i++;
    if (i >= steps.length) { off(); big.textContent = ''; sub.textContent = 'Bleib liegen. Er ist da.'; voice('Bleib liegen.'); app.dim(0.95); app.sound.fadeOut(600); return; }
    const [n, t, s, tense] = steps[i];
    big.textContent = n; sub.textContent = t; left = s; app.world.breathe(tense ? 0.9 : null);
    app.sound.pluck(tense ? 3 : 0, 0.18); voice(tense ? `${n}. ${t}` : t);
  });
  app.onLeave(() => { off(); app.world.breathe(null); });
}

function klang(app) {
  let min = app.pref('klangzeit', 30), left = min * 60;
  const big = h('div.schlafwort', {}, 'Gute Nacht.');
  const sub = h('p.dazu.leise', {}, 'Leg das Gerät weg. Es wird von allein still.');
  const { stop } = dunkelBuehne(app, [big, sub, h('div', { style: { display: 'grid', 'justify-items': 'center' } }, choice('Dauer', [[15, '15 Min.'], [30, '30 Min.'], [60, '60 Min.']], min, (v) => { min = Number(v); left = min * 60; app.setPref('klangzeit', min); }))], 0.6);
  app.sound.mix({ atem: 0.6, herz: 0.35, brumm: 0.4 }, 3);
  let t = 0, faded = false;
  const off = app.world.onFrame((dt) => { t += dt; left -= dt; if (t > 25 && t - dt <= 25) app.dim(0.97); if (left < 120 && !faded) { faded = true; app.sound.fadeOut(120); } if (left <= 0) { off(); stop(); app.sound.enable(false); app.dim(0.97); } });
  app.onLeave(off);
}

export function morgen(app) {
  const { ui, store, world } = app;
  world.view('heim'); world.act('sit');
  const old = store.all('sleep').find((i) => dayKey(i.d.t) === dayKey());
  const last = old || store.all('sleep').at(-1);
  const bed = h('input', { type: 'time', id: 'bett', value: last?.d.bed || '22:30' }), up = h('input', { type: 'time', id: 'auf', value: last?.d.wake || '07:00' });
  let feel = old?.d.feel ?? null;
  const s = ui.sheet('Wie war die Nacht?');
  const save = btn('Eintragen', () => { if (!bed.value || !up.value) return; const d = { bed: bed.value, wake: up.value, feel: feel ? Number(feel) : 3 }; if (old) store.patch(old.id, d); else store.add('sleep', d); const m = sleptFor(d.bed, d.wake); say(`Eingetragen. Ungefähr ${Math.floor(m / 60)} Stunden${m % 60 ? ` ${m % 60} Minuten` : ''} im Bett.`); app.home(); }, 'haupt');
  s.add(choice('Wie erholt', [[1, 'gerädert'], [2, 'müde'], [3, 'geht so'], [4, 'erholt'], [5, 'hellwach']], feel, (v) => { feel = v; }), h('div', { style: { display: 'grid', 'grid-template-columns': '1fr 1fr', gap: '12px' } }, h('label.feld', {}, 'Licht aus', bed), h('label.feld', {}, 'Aufgewacht', up)), h('p.leise.klein', {}, 'Ungefähr reicht. Es gibt hier keine Schlafnote.'), save);
}
export { dateText, toggle };
