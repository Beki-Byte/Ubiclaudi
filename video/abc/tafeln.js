// Was bei The MentalABC über dem Bild liegt: Alarmlicht, ≠-Tafel, Gedanken, Knäuel, Sturm in der Brust. Jede Funktion wie in januar/tafeln.js.
const TAU = Math.PI * 2, R = (i, k = 1) => { const x = Math.sin(i * 12.9898 * k + 4.1) * 43758.5453; return x - Math.floor(x); };
const SCHATTEN = (g) => { g.shadowColor = 'rgba(20,14,24,.38)'; g.shadowBlur = 30; g.shadowOffsetY = 9; }, OHNE = (g) => { g.shadowColor = 'transparent'; g.shadowBlur = 0; g.shadowOffsetY = 0; };
const federn = (d) => (d <= 0 ? 0 : 1 - Math.exp(-d * 9) * Math.cos(d * 17));
// Wirrwarr über dem Kopf: eine lange Linie, u von 0 bis 1
const wirr = (u, t, r) => [Math.sin(u * 47 + t * 0.5) * r * (0.62 + 0.38 * Math.sin(u * 13 + 1)), Math.cos(u * 39 - t * 0.4) * r * 0.62 * (0.66 + 0.34 * Math.cos(u * 17))];
const linie = (g, n, f, breit, farbe) => { g.lineCap = g.lineJoin = 'round'; for (const [b, c] of [[breit + 9, 'rgba(255,250,240,.9)'], [breit, farbe]]) { g.lineWidth = b; g.strokeStyle = c; g.beginPath(); for (let i = 0; i <= n; i++) { const p = f(i / n); if (i) g.lineTo(...p); else g.moveTo(...p); } g.stroke(); } };
export const ABC = {
  // Alarmlicht. an(t): 0 bis 1, gross(t): Größe. Blinkt langsam (1,3 mal je Sekunde), damit es für die Augen ruhig bleibt
  alarm(g, x, t, { B, HO, kopf, da }) {
    const an = typeof x.an === 'function' ? x.an(t) : x.an ?? 1, k = (typeof x.gross === 'function' ? x.gross(t) : x.gross ?? 1) * federn(t - x.a + (x.a <= 0 || x.voll ? 9 : 0)), [px, py0] = x.at || kopf(x.wer), py = py0 - (x.hoch ?? 30), puls = an * (0.5 + 0.5 * Math.sin(t * TAU * 1.3)), wackel = an * Math.sin(t * 27) * 0.045; if (k <= 0) return;
    if (an > 0.02 && x.schein !== 0) { const q = g.createRadialGradient(px, py - 60 * k, 20, px, py - 60 * k, HO * 0.75); q.addColorStop(0, `rgba(255,60,50,${(0.12 + 0.2 * puls) * an})`); q.addColorStop(1, `rgba(255,40,50,${(0.03 + 0.12 * puls) * an})`); g.fillStyle = q; g.fillRect(0, 0, B, HO); }
    g.save(); g.translate(px, py); g.rotate(wackel); g.scale(k, k);
    if (an > 0.02) { g.lineCap = 'round'; for (let i = 0; i < 7; i++) { const w = -Math.PI + (i + 0.5) / 7 * Math.PI, r0 = 118 + 14 * puls, r1 = r0 + 30 + 26 * puls; g.globalAlpha = da * an * (0.45 + 0.55 * puls); g.lineWidth = 15; g.strokeStyle = '#ff5a48'; g.beginPath(); g.moveTo(Math.cos(w) * r0, -62 + Math.sin(w) * r0); g.lineTo(Math.cos(w) * r1, -62 + Math.sin(w) * r1); g.stroke(); } g.globalAlpha = da; }
    SCHATTEN(g); g.fillStyle = '#3a3346'; g.beginPath(); g.roundRect(-88, -30, 176, 44, 18); g.fill(); OHNE(g); const f = g.createLinearGradient(0, -140, 0, -30), hell = 0.25 + 0.75 * puls; f.addColorStop(0, an > 0.02 ? `rgb(255,${100 + 70 * hell},${84 + 60 * hell})` : '#c98d88'); f.addColorStop(1, an > 0.02 ? `rgb(${215 + 40 * hell},${42 + 40 * hell},46)` : '#a36964'); g.fillStyle = f; g.beginPath(); g.moveTo(-66, -28); g.lineTo(-66, -78); g.arc(0, -78, 66, Math.PI, 0); g.lineTo(66, -28); g.closePath(); g.fill();
    if (an > 0.02) { const w = Math.sin(t * TAU * 1.3 + 1) * 34; g.fillStyle = `rgba(255,240,200,${0.35 + 0.5 * puls})`; g.beginPath(); g.ellipse(w, -78, 18, 32, 0, 0, TAU); g.fill(); } g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.ellipse(-34, -104, 10, 24, 0.5, 0, TAU); g.fill(); g.restore();
  },
  // Zwei Schilder mit ≠ dazwischen
  ungleich(g, x, t, { B, da }) {
    const y = x.y || 300, k1 = federn(t - x.a), k2 = federn(t - x.a - 0.55), k3 = federn(t - x.a - 0.3); g.textAlign = 'center'; g.textBaseline = 'middle';
    const schild = ([en, de], yy, f, rand, k, dreh) => { if (k <= 0) return; g.save(); g.translate(B / 2 - 10, yy); g.rotate(dreh); g.scale(k, k); let gr = 92; g.font = `${gr}px Titel`; gr = Math.min(gr, gr * 800 / g.measureText(en).width); g.font = `${gr}px Titel`; const b = Math.max(430, g.measureText(en).width + 110); SCHATTEN(g); g.fillStyle = rand; g.beginPath(); g.roundRect(-b / 2, -84, b, 176, 56); g.fill(); OHNE(g); g.fillStyle = f; g.beginPath(); g.roundRect(-b / 2, -88, b, 166, 52); g.fill(); g.fillStyle = '#fffaf0'; g.fillText(en, 0, -22); g.font = '700 40px Lese'; g.fillStyle = 'rgba(255,250,240,.92)'; g.fillText(de, 0, 44); g.restore(); };
    schild(x.l, y, '#2f9c8f', '#1f7269', k1, -0.025); schild(x.r, y + 262, '#e4573f', '#a93a28', k2, 0.02);
    if (k3 > 0) { g.save(); g.translate(B / 2 - 10, y + 128); g.scale(k3, k3); g.rotate(0.3 * (1 - Math.min(1, k3))); SCHATTEN(g); g.fillStyle = '#ffd45c'; g.beginPath(); g.arc(0, 0, 64, 0, TAU); g.fill(); OHNE(g); g.strokeStyle = '#3a2a3a'; g.lineCap = 'round'; g.lineWidth = 14; for (const q of [-14, 14]) { g.beginPath(); g.moveTo(-31, q); g.lineTo(31, q); g.stroke(); } g.beginPath(); g.moveTo(17, -40); g.lineTo(-17, 40); g.stroke(); g.restore(); }
  },
  // Gedankenblasen: worte = [[ab, en, de, x, y], …]
  gedanken(g, x, t, { da }) {
    g.textAlign = 'center'; g.textBaseline = 'middle'; for (const [ab, en, de, px, py] of x.worte) { const k = federn(t - ab); if (k <= 0) continue; g.save(); g.translate(px, py + Math.sin(t * 2.2 + px) * 7); g.scale(k, k); g.font = '700 48px Lese'; const b1 = g.measureText(en).width; g.font = '600 35px Lese'; const b = Math.max(b1, g.measureText(de).width) + 84; SCHATTEN(g); g.fillStyle = '#fffaf0'; g.beginPath(); g.roundRect(-b / 2, -66, b, 132, 62); g.fill(); OHNE(g); const s = px < 540 ? 1 : -1; for (const [dx, dy, r] of [[b * 0.28 * s, 84, 17], [b * 0.28 * s + 20 * s, 116, 10]]) { g.beginPath(); g.arc(dx, dy, r, 0, TAU); g.fill(); } g.font = '700 48px Lese'; g.fillStyle = '#33283a'; g.fillText(en, 0, -18); g.font = '600 35px Lese'; g.fillStyle = '#7b6c80'; g.fillText(de, 0, 34); g.restore(); }
  },
  // Grübeln: das Knäuel wächst
  knaeuel(g, x, t, { kopf }) { const [px, py] = kopf('M'), d = t - x.a, n = Math.min(1, 0.12 + d * 0.5), r = 130 + 90 * Math.min(1, d * 0.5); linie(g, Math.round(620 * n), (u) => { const p = wirr(u * n, t, r); return [px + p[0], py - 130 + p[1]]; }, 11, '#5a4a78'); },
  // Aus dem Knäuel wird im Gespräch eine ruhige Spirale
  entwirren(g, x, t, { B, HO, raum, um }) {
    if (!raum?.ziel) return; const [px, py] = raum.kopf(B, HO), [zx, zy] = [B / 2 + 5, py - 95], f = um(t, x.ab, x.ab + 2.6); linie(g, 620, (u) => { const p = wirr(u, t, 118), q = Math.max(0, Math.min(1, f * 1.7 - u * 0.7)), k = q * q * (3 - 2 * q), w = u * TAU * 5.2 + t * 0.4 * 0, r = 12 + u * 118; return [(px + 25 + p[0]) * (1 - k) + (zx + Math.cos(w) * r) * k, (py - 95 + p[1]) * (1 - k) + (zy + Math.sin(w) * r * 0.94) * k - Math.sin(k * Math.PI) * 70]; }, 9, f > 0.5 ? '#2f9c8f' : '#5a4a78');
  },
  // Von außen lächelt der Mensch, in der Brust tobt es
  sturm(g, x, t, { B, HO, raum, um }) {
    if (!raum?.brust) return;
    const k = federn(t - x.a) * (t > x.a ? 1 : 0), [px, py] = raum.brust(B, HO), r = 168 * k * (1 + 0.35 * um(t, x.a, x.a + 1.4)); if (r <= 1) return; g.save(); g.translate(px, py); SCHATTEN(g); g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(0, 0, r + 12, 0, TAU); g.fill(); OHNE(g); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.clip(); const f = g.createLinearGradient(0, -r, 0, r); f.addColorStop(0, '#2b2750'); f.addColorStop(1, '#5a4a86'); g.fillStyle = f; g.fillRect(-r, -r, 2 * r, 2 * r); g.lineCap = 'round';
    for (let i = 0; i < 46; i++) { const n = R(i), y = ((R(i, 2) + t * (0.9 + n * 0.7)) % 1.1 - 0.05) * 2 * r - r, xx = ((R(i, 3) - (y / r) * 0.12 + 1) % 1) * 2 * r - r; g.strokeStyle = `rgba(190,205,255,${0.25 + 0.4 * n})`; g.lineWidth = 3 + 2 * n; g.beginPath(); g.moveTo(xx, y); g.lineTo(xx - r * 0.03, y + r * 0.17); g.stroke(); }
    for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? '#7d76ad' : '#8f89bd'; g.beginPath(); g.arc((i / 8 - 0.5) * 2.1 * r + Math.sin(t * 1.4 + i) * 7, -r * 0.72 + (i % 3) * r * 0.09, r * 0.27, 0, TAU); g.fill(); }
    // kleines Boot auf hohen Wellen
    const welle = (q, o) => r * 0.42 + Math.sin(q / r * 4 + t * 2.6 + o) * r * 0.15; const bx = Math.sin(t * 1.1) * r * 0.12, by = welle(bx, 0); g.save(); g.translate(bx, by - r * 0.06); g.rotate(Math.cos(bx / r * 4 + t * 2.6) * 0.42); g.fillStyle = '#e4573f'; g.beginPath(); g.moveTo(-r * 0.3, 0); g.lineTo(r * 0.3, 0); g.quadraticCurveTo(r * 0.2, r * 0.2, 0, r * 0.2); g.quadraticCurveTo(-r * 0.2, r * 0.2, -r * 0.3, 0); g.fill(); g.strokeStyle = '#fffaf0'; g.lineWidth = r * 0.03; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -r * 0.42); g.stroke(); g.fillStyle = '#ffd45c'; g.beginPath(); g.moveTo(r * 0.03, -r * 0.42); g.lineTo(r * 0.27, -r * 0.08); g.lineTo(r * 0.03, -r * 0.08); g.fill(); g.restore();
    for (const [o, c] of [[0, 'rgba(76,124,196,.92)'], [1.9, 'rgba(48,88,160,.95)']]) { g.fillStyle = c; g.beginPath(); g.moveTo(-r, r); for (let q = -r; q <= r; q += 8) g.lineTo(q, welle(q, o) + (o ? r * 0.17 : r * 0.04)); g.lineTo(r, r); g.fill(); } g.restore();
  },
  haken(g, x, t, { um }) { const k = federn(t - x.a); g.save(); g.translate(...x.at); g.scale(k, k); SCHATTEN(g); g.fillStyle = '#2f9c8f'; g.beginPath(); g.arc(0, 0, 80, 0, TAU); g.fill(); OHNE(g); g.strokeStyle = '#fffaf0'; g.lineWidth = 20; g.lineCap = g.lineJoin = 'round'; const q = um(t, x.a + 0.15, x.a + 0.45); g.beginPath(); g.moveTo(-36, 2); g.lineTo(-36 + 26 * Math.min(1, q * 2.5), 2 + 28 * Math.min(1, q * 2.5)); if (q > 0.4) g.lineTo(-10 + 50 * (q - 0.4) / 0.6, 30 - 62 * (q - 0.4) / 0.6); g.stroke(); g.restore(); },
};
// Untertitel für die Erzählerin: Englisch groß, Wort für Wort heller, Deutsch klein
// Zeilen gleich lang machen, damit kein Wort allein steht
const ausgewogen = (zeilen, s, breit) => { const n = zeilen(s, breit).length; let b = breit; while (b > 300 && zeilen(s, b - 20).length === n) b -= 20; return zeilen(s, b); };
export function untertitel(g, s, t, { B, weich, zeilen }) {
  const a = weich((t - s.a + 0.12) * 9) * weich((s.e - t) * 9), y0 = s.y || 1375; g.save(); g.globalAlpha = a; g.lineJoin = 'round'; g.textBaseline = 'middle'; g.font = '800 66px Lese'; const l = ausgewogen(zeilen, s.en, 860), worte = s.en.split(' ').length; let da = 0;
  for (const [von, bis, x] of s.takt) { const n = x.split(' ').length, q = (t - s.a - von + 0.12) / Math.max(0.15, bis - von); if (q > 0) da += Math.min(n, Math.ceil(q * n)); } let i = 0;
  l.forEach((z, j) => { let x = B / 2 - 10 - g.measureText(z).width / 2; g.textAlign = 'left'; g.lineWidth = 19; g.strokeStyle = 'rgba(33,24,34,.94)'; g.strokeText(z, x, y0 + j * 78); for (const w of z.split(' ')) { g.fillStyle = i < da ? (i === da - 1 && da < worte ? '#ffd45c' : '#fffaf0') : '#b3a6a8'; g.fillText(w, x, y0 + j * 78); x += g.measureText(w + ' ').width; i++; } });
  g.textAlign = 'center'; g.font = '600 43px Lese'; g.lineWidth = 13; const d = ausgewogen(zeilen, s.de, 860); d.forEach((z, j) => { const y = y0 + l.length * 78 + 4 + j * 53; g.strokeText(z, B / 2 - 10, y); g.fillStyle = '#f0dcb8'; g.fillText(z, B / 2 - 10, y); }); g.restore();
}
