// Steine stapeln: hält der Turm? Reine Rechnung, ohne Bild.
// Stein: { x, w, h, m }  Mitte, halbe Breite, halbe Höhe, Gewicht
const AUF = 0.62;                              // so breit ist die flache Stelle, auf der etwas liegen kann
export function neuerStein(rnd, n = 0) {
  const w = (0.92 - Math.min(n, 9) * 0.045) * (0.72 + rnd() * 0.5), h = 0.23 + rnd() * 0.17;
  return { w, h, m: w * w * h, x: 0, c: Math.floor(rnd() * 7), s: rnd() * 100 };
}
// fall: ab welchem Stein alles rutscht (oder -1). ruhe: 1 ganz sicher … 0 gerade noch. neigung: wohin es zieht
export function pruefen(st) {
  let ruhe = 1, neigung = 0;
  for (let k = st.length - 2; k >= 0; k--) {     // von oben: was oben kippt, rettet den Rest
    const a = st[k], b = st[k + 1];
    const l = Math.max(a.x - a.w * AUF, b.x - b.w * AUF), r = Math.min(a.x + a.w * AUF, b.x + b.w * AUF);
    let M = 0, X = 0;
    for (let i = k + 1; i < st.length; i++) { M += st[i].m; X += st[i].m * st[i].x; }
    X /= M;
    if (r <= l || X < l || X > r) return { fall: k + 1, ruhe: 0, neigung: Math.sign(X - (l + r) / 2) || 1 };
    const q = Math.min(X - l, r - X) / ((r - l) / 2 || 1) * Math.min(1, (r - l) / (b.w * AUF));
    if (q < ruhe) { ruhe = q; neigung = Math.sign(X - (l + r) / 2); }
  }
  return { fall: -1, ruhe, neigung };
}
export const hoehe = (st) => st.reduce((s, q) => s + q.h * 1.86, 0);
