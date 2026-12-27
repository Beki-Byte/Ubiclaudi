// Aufnäher: kleine Bilder aus Farbflächen, die danach Stich für Stich gestickt werden.
import { KARTEN } from './ticks.js';
const TAU = Math.PI * 2;
const O = (x, y, r, r2 = r) => `M${x - r} ${y}a${r} ${r2} 0 1 0 ${r * 2} 0a${r} ${r2} 0 1 0 ${-r * 2} 0z`;
// [Form, Grund, Rand, [Farbe, Pfad, Linienbreite?], …] auf einem Raster von 64
const M = {
  hyperfokus: ['kreis', '#1f3f5c', '#eab155', ['#3f8293', 'M13 38c4-13 23-17 33-4l8-7v22l-8-7c-11 10-29 7-33-4z'], ['#cfe3e0', 'M17 41l5 2 3-3 4 3', 2], ['#cfe3e0', 'M25 27C24 16 15 14 12 20', 2], ['#ffe08a', O(11.5, 22, 4.6)], ['#fff', O(23, 34, 3.4)], ['#1a1412', O(23.6, 34, 1.7)]],
  anfangen: ['schild', '#3f5d4a', '#e7c68c', ['#ecd3a2', 'M17 51L38 27', 4.6], ['#ff9d3c', 'M41 27c-9-6-1-12-2-20 10 6 14 16 7 23z'], ['#ffdf7a', 'M42 26c-4-4 0-6 0-10 5 4 6 8 3 12z'], ['#c23d2a', O(39, 26, 4)]],
  zeit: ['sechs', '#7d3f3b', '#e9c98a', ['#d9e8e4', 'M23 16h18c0 8-6 12-7 16 1 4 7 8 7 16H23c0-8 6-12 7-16-1-4-7-8-7-16z'], ['#dd8f42', 'M26 23h12c-2 4-5 6-6 9-1-3-4-5-6-9zM24.500 47c1-5 4-7 7.500-8 3.500 1 6.500 3 7.500 8z'], ['#e9c98a', 'M19 14.500h26M19 49.500h26', 4.6]],
  wechsel: ['kreis', '#587243', '#f2e3c4', ['#8f5d3c', 'M25 49h14M25 42h14M18 27l9-3M37 24l9 3M15 18l9-2M40 16l9 2', 3.4], ['#f0e4ca', 'M29 53V40c0-9-11-11-12-27M35 53V40c0-9 11-11 12-27', 2.8], ['#f0e4ca', 'M32 34c-4-5-7-9-8-20M32 34c4-5 7-9 8-20', 2.2]],
  vergessen: ['oval', '#2c6b60', '#f0c860', ['#f2cd68', 'M29 29l19 19M42 42l6-6M36 36l5-5', 4.8], ['#f2cd68', 'M14.500 23a8.500 8.500 0 1 0 17 0a8.500 8.500 0 1 0-17 0z', 4.8]],
  drachen: ['sechs', '#7eb0c6', '#c8452f', ['#f0be4e', 'M36 10l14 15-16 4z'], ['#d8583f', 'M50 25L30 45l4-16z'], ['#8b5aa0', 'M36 10L22 28l12 1z'], ['#5a9a6a', 'M22 28l8 17 4-16z'], ['#fff3da', 'M30 45c-6 1-2 7-8 7s-3 5-8 4', 2.4]],
  sensibel: ['oval', '#5d4a7c', '#e9cfa6', ['#e2b98c', 'M31 37c-11 0-15 9-9 14 6 3 9-5 9-14zM33 37c11 0 15 9 9 14-6 3-9-5-9-14z'], ['#f4e0bd', 'M31 37C22 14 7 17 10 30c2 8 13 9 21 7zM33 37c9-23 24-20 21-7-2 8-13 9-21 7z'], ['#b5567c', `${O(18, 28, 3)}${O(46, 28, 3)}`], ['#3a2a2c', 'M32 29v19', 4], ['#f4e0bd', 'M31 28c-1-8-5-12-10-13M33 28c1-8 5-12 10-13', 1.9]],
  reize: ['schild', '#c4743a', '#fff0d2', ['#8fd3e2', 'M15 49c0-5 8-5 17-5s17 0 17 5c0 4-34 4-34 0z'], ['#e4f1f0', 'M20 20h24l-4 28H24z'], ['#2f83a6', 'M21.500 23h21l-3.400 23H24.800z'], ['#8fd3e2', 'M18 20c3-5 25-5 28 0 2 3-1 5-3 4-7 2-15 2-22 0-2 1-5-1-3-4z'], ['#8fd3e2', 'M44.500 22c2 4 0 8 1 13', 3.6], ['#8fd3e2', `${O(18, 32, 2.2)}${O(25, 11, 1.8)}${O(35, 9.500, 2.4)}${O(43, 12, 1.700)}`]],
  signale: ['kreis', '#514785', '#f0bf55', ['#d99b34', O(32, 46, 4)], ['#f3c65f', 'M17 43c6-4 3-15 7-21 4-6 12-6 16 0 4 6 1 17 7 21z'], ['#f3c65f', 'M32 18v-4', 4], ['#e9ddf5', 'M13 23c-2 4-2 8 0 12M51 23c2 4 2 8 0 12', 2.6]],
  zappeln: ['sechs', '#b9573a', '#f6e6c6', ['#f3e8d2', 'M20 50h24l-22-7h20l-20-7h20l-20-7h20l-20-7h20l-20-6h24', 3.3]],
  eule: ['kreis', '#26335c', '#f7e2a0', ['#f9e6a8', 'M41 13c-18 1-28 14-23 27 5 11 20 14 30 5-17 1-23-18-7-32z'], ['#fff', `${O(45, 24, 1.900)}${O(50, 34, 1.500)}${O(40, 33, 1.400)}`]],
  gefuehle: ['schild', '#2f4d62', '#f08a42', ['#ffb443', 'M32 24c-8-4-5-9-10-12M32 24c0-6 1-9 0-15M32 24c7-4 5-8 11-11', 3.4], ['#70483b', 'M11 49l15-26h12l15 26z'], ['#f47d38', 'M25.500 24h13l4 8-5 5-3-4-4 8-4-9-4 2z']],
  dicht: ['oval', '#3b6672', '#f0c9b4', ['#eabda4', 'M12 41c0-17 10-26 20-26s20 9 20 26c-8 5-32 5-40 0z'], ['#b77b63', 'M32 17v26M24 19l-6 23M40 19l6 23', 2.2], ['#cf9a84', 'M12 41c8 5 32 5 40 0-3 10-37 10-40 0z']],
  kreisen: ['kreis', '#3d5182', '#f3dba6', ['#f5dfae', 'M32 33c1-4 7-2 6 3-2 7-13 6-14-3-1-10 11-16 20-10 11 8 7 24-5 27-12 3-25-5-25-18', 4]],
  perfekt: ['sechs', '#45707b', '#f4e3c4', ['#f4e6cc', 'M17 47l3-10 7 7z'], ['#efb94d', 'M20 37l19-19 7 7-19 19z'], ['#cfd6d6', 'M39 18l2-2 7 7-2 2z'], ['#e48a8c', 'M41 16l2-2c3-2 9 4 7 7l-2 2z'], ['#2b2320', 'M17 47l1-3.500 2.500 2.500z'], ['#f4e6cc', 'M30 50h17', 2.4]],
  akku: ['oval', '#86a067', '#33443c', ['#eef0e2', 'M15 21h31v7h5v8h-5v7H15z'], ['#33443c', 'M19 25h23v14H19z'], ['#e4583c', 'M20.500 26.500h6v11h-6z']],
  maske: ['schild', '#8c3f5c', '#f5e5cb', ['#f7ead3', 'M15 20c11-4 23-4 34 0 1 15-6 29-17 32-11-3-18-17-17-32z'], ['#dfbf93', 'M32 17c6 0 11 1 17 3 1 15-6 29-17 32z'], ['#2b2320', 'M20 29c3-4 7-4 9 0-3 2-6 2-9 0zM35 29c2-4 6-4 9 0-3 2-6 2-9 0z'], ['#b8433a', 'M25 39c4 5 10 5 14 0', 2.8]],
  ablehnung: ['kreis', '#e9c793', '#9e3f2e', ['#cf4f42', 'M32 52C12 39 12 19 24 18c5 0 7 4 8 8 1-4 3-8 8-8 12 1 12 21-8 34z'], ['#5c1f1c', 'M32 26l-4 6 6 4-3 8', 2], ['#fff4df', 'M26 28l7 3M27 36l9-3M29 42l7-1', 2.2]],
  nachhall: ['sechs', '#a34f40', '#f2dcb0', ['#f5e2ba', 'M19 33c8 0 13 5 13 13M19 24c13 0 22 9 22 22M19 15c18 0 31 13 31 31', 3.6], ['#ffd06a', O(19, 45, 4.4)]],
};
const rand = { kreis: () => 28.5, oval: (a) => 28 / Math.hypot(Math.cos(a) * 0.98, Math.sin(a) * 1.14), sechs: (a) => { const s = Math.PI / 3, b = ((a + Math.PI / 6) % s + s) % s - s / 2; return Math.min(29, 26.5 / Math.cos(b)); }, schild: (a) => 27.5 * (1 + 0.075 * Math.cos(3 * (a + Math.PI / 2) + Math.PI)) };
const umriss = (form, k = 1) => Array.from({ length: 96 }, (_, i) => { const a = (i / 96) * TAU, r = rand[form](a) * k; return [32 + Math.cos(a) * r, 32 + Math.sin(a) * r, a]; });
const pfad = (p) => { const q = new Path2D(); p.forEach(([x, y], i) => (i ? q.lineTo(x, y) : q.moveTo(x, y))); q.closePath(); return q; };

// Zeichnet einen Aufnäher an (x, y) mit Kantenlänge s
function sticken(g, id, x, y, s) {
  const [form, grund, kante, ...teile] = M[id], f = s / 64;
  g.save(); g.translate(x, y); g.scale(f, f); g.lineCap = g.lineJoin = 'round';
  const n = 128, fl = document.createElement('canvas'); fl.width = fl.height = n; const c = fl.getContext('2d', { willReadFrequently: true });
  c.scale(n / 64, n / 64); c.lineCap = c.lineJoin = 'round'; c.fillStyle = grund; c.fill(pfad(umriss(form, 0.95)));
  c.clip(pfad(umriss(form, 0.92)));
  for (const [farbe, d, w] of teile) { const p = new Path2D(d); if (w) { c.strokeStyle = farbe; c.lineWidth = w; c.stroke(p); } else { c.fillStyle = farbe; c.fill(p); } }
  g.drawImage(fl, 0, 0, 64, 64);
  const px = c.getImageData(0, 0, n, n).data; let z = 7; const zufall = () => (z = (z * 16807) % 2147483647) / 2147483647;
  const [gr, gg, gb] = [1, 3, 5].map((i) => parseInt(grund.slice(i, i + 2), 16));
  for (let j = 0; j < 58; j++) for (let i = 0; i < 24; i++) {     // Plattstich: der Grund liegt quer, die Motive schräg
    const u = 3.500 + i * 2.450 + (j % 2) * 1.200, v = 3.500 + j, k = (Math.min(n - 1, Math.round(v * 2)) * n + Math.min(n - 1, Math.round(u * 2))) * 4; if (px[k + 3] < 200) continue;
    const r = px[k], q = px[k + 1], b = px[k + 2], bg = Math.abs(r - gr) + Math.abs(q - gg) + Math.abs(b - gb) < 24, h = 0.86 + zufall() * 0.3, dy = bg ? 0 : 0.75;
    g.strokeStyle = `rgb(${Math.min(255, r * h)} ${Math.min(255, q * h)} ${Math.min(255, b * h)} / ${bg ? 0.8 : 0.72})`; g.lineWidth = 0.72; g.beginPath(); g.moveTo(u - 1.1, v + dy); g.lineTo(u + 1.1, v - dy); g.stroke();
  }
  for (const [a, b, w] of umriss(form)) { const h = 0.8 + zufall() * 0.34; g.strokeStyle = kante; g.lineWidth = 2.3; g.beginPath(); g.moveTo(32 + Math.cos(w) * (Math.hypot(a - 32, b - 32) - 2.4), 32 + Math.sin(w) * (Math.hypot(a - 32, b - 32) - 2.4)); g.lineTo(a, b); g.stroke(); g.strokeStyle = h < 0.95 ? 'rgb(40 20 10 / .22)' : 'rgb(255 250 235 / .25)'; g.lineWidth = 0.9; g.stroke(); }
  g.restore();
}
// Alle auf einem Bogen, einmal gestickt und dann nur noch ausgeschnitten
export const SPALTEN = 5, ZEILEN = Math.ceil(KARTEN.length / SPALTEN), KASTEN = 192;
let bogenCv = null;
export function bogen() {
  if (bogenCv) return bogenCv;
  bogenCv = document.createElement('canvas'); bogenCv.width = SPALTEN * KASTEN; bogenCv.height = ZEILEN * KASTEN;
  const g = bogenCv.getContext('2d'); KARTEN.forEach((k, i) => sticken(g, k.id, (i % SPALTEN) * KASTEN, Math.floor(i / SPALTEN) * KASTEN, KASTEN));
  return bogenCv;
}
export function malen(g, id, x, y, s) { const i = KARTEN.findIndex((k) => k.id === id); g.drawImage(bogen(), (i % SPALTEN) * KASTEN, Math.floor(i / SPALTEN) * KASTEN, KASTEN, KASTEN, x, y, s, s); }
// lose: liegt noch im Heft, ist noch nicht angenäht
export function flicken(id, s = 52, lose = false) {
  const cv = document.createElement('canvas'), q = Math.min(2, globalThis.devicePixelRatio || 1); cv.width = cv.height = s * q; cv.style.width = cv.style.height = `${s}px`; cv.className = lose ? 'flicken lose' : 'flicken'; cv.setAttribute('aria-hidden', 'true');
  const g = cv.getContext('2d'); g.imageSmoothingQuality = 'high'; malen(g, id, 0, 0, s * q); return cv;
}

// Die Gebrauchsanweisung als Bild
export function anleitungBild(a, W = 1080) {
  const cv = document.createElement('canvas'), g = cv.getContext('2d'), P = 72, T = "Titel, system-ui, sans-serif", L = "Lese, system-ui, sans-serif";
  const zeilen = (text, font, w) => { g.font = font; const out = []; for (const abs of String(text).split('\n')) { let z = ''; for (let wort of abs.split(' ')) { while (g.measureText(wort).width > w) { let n = wort.length - 1; while (n > 1 && g.measureText(wort.slice(0, n)).width > w) n--; if (z) { out.push(z); z = ''; } out.push(wort.slice(0, n)); wort = wort.slice(n); } const v = z ? `${z} ${wort}` : wort; if (g.measureText(v).width > w && z) { out.push(z); z = wort; } else z = v; } out.push(z); } return out; };
  const lauf = (malt) => {
    let y = P;
    const text = (t, font, farbe, x, w, lh) => { for (const z of zeilen(t, font, w)) { if (malt) { g.font = font; g.fillStyle = farbe; g.fillText(z, x, y + lh * 0.76); } y += lh; } };
    text(a.titel, `76px ${T}`, '#f7ead2', P, W - P * 2, 84); y += 34; if (a.dabei) { text(a.dabei, `400 33px ${L}`, '#f7ead2', P, W - P * 2, 45); y += 26; }
    for (const k of a.karten) { const y0 = y; if (malt) malen(g, k.id, P, y, 138); text(k.name + (k.mal ? ' (manchmal)' : ''), `40px ${T}`, '#eab155', P + 168, W - P * 2 - 168, 50); text(k.text, `400 33px ${L}`, '#f7ead2', P + 168, W - P * 2 - 168, 45); y = Math.max(y, y0 + 138) + 34; }
    const teil = (kopf, li) => { y += 16; text(kopf, `44px ${T}`, '#a9bd87', P, W - P * 2, 58); for (const t of li) { if (malt && li.length > 1) { g.fillStyle = '#a9bd87'; g.beginPath(); g.arc(P + 10, y + 23, 6, 0, 7); g.fill(); } text(t, `400 33px ${L}`, '#f7ead2', P + (li.length > 1 ? 34 : 0), W - P * 2 - 34, 45); } y += 18; };
    if (a.hilft.length) teil('Das hilft mir', a.hilft); if (a.zeichen) teil('Daran merkst du, dass es zu viel wird', [a.zeichen]); if (a.nicht) teil('Das hilft mir nicht', [a.nicht]);
    return y + P * 0.6;
  };
  const H = Math.min(12000, Math.ceil(lauf(false))); cv.width = W; cv.height = H;
  g.fillStyle = '#2c221e'; g.fillRect(0, 0, W, H); g.strokeStyle = '#eab155'; g.lineWidth = 5; g.setLineDash([22, 16]); g.lineCap = 'round'; g.strokeRect(26, 26, W - 52, H - 52); g.setLineDash([]);
  lauf(true); return cv;
}
