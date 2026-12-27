// Eine Decke aus Tagen: jeder Tag, an dem man da war, ist eine Reihe. Farbe nach dem inneren Wetter.
import { days } from './insight.js';
import { dayKey } from './store.js';
const E = { pp: [236, 176, 70], pm: [143, 176, 112], mp: [94, 104, 168], mm: [120, 150, 166], roh: [226, 210, 182] };
const MITTE = [205, 160, 138];
export function garn(x, y) {
  if (x === undefined) return E.roh;
  const u = Math.max(0, Math.min(1, x * 0.6 + 0.5)), v = Math.max(0, Math.min(1, y * 0.6 + 0.5)), r = Math.min(1, Math.hypot(x, y) * 1.5);
  return MITTE.map((m, i) => { const c = (E.mm[i] * (1 - u) + E.pm[i] * u) * (1 - v) + (E.mp[i] * (1 - u) + E.pp[i] * u) * v; return Math.round(m + (c - m) * r); });
}
export function reihen(store) {
  const m = days(store), out = new Map();
  for (const v of store.all('visit')) out.set(dayKey(v.d.t), { day: dayKey(v.d.t) });
  for (const [k, d] of m) if (d.x !== undefined || d.moments || d.tools.size) out.set(k, { day: k, x: d.x, y: d.y, knopf: d.moments > 0 });
  return [...out.values()].sort((a, b) => (a.day < b.day ? -1 : 1)).map((r) => ({ ...r, c: garn(r.x, r.y) }));
}
// Gestricktes Bild. rowH: Pixel pro Reihe
export function stricken(cv, rows, W, rowH, rand = 0) {
  const H = Math.max(1, rows.length) * rowH + rand * 2; cv.width = W; cv.height = H;
  const g = cv.getContext('2d'), n = Math.max(8, Math.round((W - rand * 2) / (rowH * 1.15))), sw = (W - rand * 2) / n;
  g.fillStyle = '#e6d3b3'; g.fillRect(0, 0, W, H);
  const rows2 = rows.length ? rows : [{ c: E.roh }];
  rows2.forEach((r, i) => {
    const y = rand + i * rowH, [a, b, c] = r.c;
    g.fillStyle = `rgb(${a * 0.72} ${b * 0.7} ${c * 0.7})`; g.fillRect(rand, y, W - rand * 2, rowH + 0.5);
    g.lineCap = 'round'; g.lineWidth = Math.max(1, sw * 0.36);
    for (let k = 0; k < n; k++) {
      const x = rand + (k + 0.5) * sw, f = 0.95 + 0.1 * Math.abs(Math.sin(k * 12.9 + i * 4.1));
      g.strokeStyle = `rgb(${Math.min(255, a * f)} ${Math.min(255, b * f)} ${Math.min(255, c * f)})`;
      g.beginPath(); g.moveTo(x - sw * 0.3, y + rowH * 0.02); g.lineTo(x - sw * 0.03, y + rowH * 0.86); g.moveTo(x + sw * 0.3, y + rowH * 0.02); g.lineTo(x + sw * 0.03, y + rowH * 0.86); g.stroke();
    }
    if (r.knopf) { const x = rand + ((i * 0.381966) % 1) * (W - rand * 2 - rowH * 2) + rowH, q = Math.max(1.6, rowH * 0.42); g.fillStyle = '#fff6dc'; g.beginPath(); g.arc(x, y + rowH / 2, q, 0, 7); g.fill(); g.fillStyle = `rgb(${a * 0.6} ${b * 0.55} ${c * 0.5})`; g.beginPath(); g.arc(x, y + rowH / 2, q * 0.32, 0, 7); g.fill(); }
  });
  if (rand) { g.strokeStyle = '#9e3f2e'; g.lineWidth = rand * 0.42; g.setLineDash([rand * 0.9, rand * 0.9]); g.strokeRect(rand * 0.5, rand * 0.5, W - rand, H - rand); g.setLineDash([]); }
  return cv;
}
