// Atem: Muster, Mitlesen per Finger, Mitlesen per Bewegungssensor, sanftes Verlangsamen.

export const PATTERNS = {
  lang:    { name: 'Langes Ausatmen', hint: '4 ein, 6 aus', steps: [['in', 4, 1], ['out', 6, 0]] },
  seufzer: { name: 'Doppelter Seufzer', hint: 'ein, noch ein Schluck, lang aus', steps: [['in', 2.6, 0.78], ['mehr', 1.2, 1], ['out', 6.4, 0]] },
  kasten:  { name: 'Kästchen', hint: '4 ein, 4 halten, 4 aus, 4 halten', steps: [['in', 4, 1], ['halt', 4, 1], ['out', 4, 0], ['pause', 4, 0]] },
};
export const TARGET_PERIOD = 10;            // Sekunden pro Atemzug, also 6 pro Minute
export const IN_SHARE = 0.4;

const ease = (x) => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, x)));

export const patternLength = (p) => p.steps.reduce((s, x) => s + x[1], 0);

// Zustand eines festen Musters zur Zeit t (Sekunden seit Beginn).
export function pace(pattern, t) {
  const len = patternLength(pattern);
  const n = Math.floor(t / len);
  let r = t - n * len;
  let from = pattern.steps.at(-1)[2];
  for (const [phase, dur, to] of pattern.steps) {
    if (r < dur) return { phase, level: from + (to - from) * ease(r / dur), left: dur - r, n };
    r -= dur;
    from = to;
  }
  return { phase: pattern.steps[0][0], level: from, left: pattern.steps[0][1], n };
}

const median = (a) => {
  const s = [...a].sort((x, y) => x - y);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

// Liest den eigenen Rhythmus: drücken = einatmen, loslassen = ausatmen.
export class PressTracker {
  constructor() { this.starts = []; this.holds = []; this.downAt = null; }
  down(t) {
    if (this.downAt !== null) return;
    this.downAt = t;
    const last = this.starts.at(-1);
    if (last !== undefined && t - last < 1.2) return;      // Zappeln, kein Atemzug
    if (last !== undefined && t - last > 25) this.starts = [];
    this.starts.push(t);
  }
  up(t) {
    if (this.downAt === null) return;
    this.holds.push(t - this.downAt);
    this.downAt = null;
  }
  get pressed() { return this.downAt !== null; }
  get breaths() { return Math.max(0, this.starts.length - 1); }
  period(n = 4) {
    const s = this.starts.slice(-(n + 1));
    if (s.length < 3) return null;
    return median(s.slice(1).map((x, i) => x - s[i]));
  }
  rate(n) { const p = this.period(n); return p ? 60 / p : null; }
}

// Führt vom eigenen Tempo in kleinen Schritten zum ruhigen Tempo.
// Kommt der Mensch nicht mit, wartet der Führende.
export class Leader {
  constructor(period, target = TARGET_PERIOD) {
    this.period = Math.min(target, Math.max(2.4, period));
    this.target = target;
    this.t = 0;
    this.n = 0;
  }
  get arrived() { return this.period >= this.target - 0.05; }
  // followed: gemessene Periode des Menschen oder null, wenn nicht gemessen wird
  step(dt, followed = null) {
    this.t += dt;
    if (this.t >= this.period) {
      this.t -= this.period;
      this.n++;
      const behind = followed !== null && followed < this.period * 0.75;
      if (!behind) this.period = Math.min(this.target, this.period * 1.07);
    }
    return this.state();
  }
  state() {
    const tin = this.period * IN_SHARE;
    const phase = this.t < tin ? 'in' : 'out';
    const level = phase === 'in' ? ease(this.t / tin) : 1 - ease((this.t - tin) / (this.period - tin));
    return { phase, level, n: this.n, left: phase === 'in' ? tin - this.t : this.period - this.t };
  }
}

// Liest den Atem aus dem Lagesensor, wenn das Gerät auf dem Bauch liegt.
// Eingabe: Beschleunigung mit Schwerkraft in m/s². Ausgabe: Pegel 0..1, Tempo, Güte.
export class BreathSense {
  constructor(hz = 20) {
    this.hz = hz;
    this.dt = 1 / hz;
    this.acc = null;
    this.tNext = null;
    this.buf = [];           // gefilterte Dreiervektoren
    this.slow = null;
    this.lp = [0, 0, 0];
    this.axis = [0, 0, 1];
    this.sig = [];
    this.sign = 1;
    this.cue = [];
  }
  push(t, x, y, z) {
    if (![x, y, z].every(Number.isFinite)) return;
    // Auf festes Raster mitteln: Sensoren liefern unregelmäßig.
    this.acc ??= { n: 0, v: [0, 0, 0] };
    this.tNext ??= t + this.dt;
    this.acc.n++;
    this.acc.v[0] += x; this.acc.v[1] += y; this.acc.v[2] += z;
    if (t < this.tNext) return;
    const v = this.acc.v.map((c) => c / this.acc.n);
    this.acc = { n: 0, v: [0, 0, 0] };
    const gap = t - this.tNext;
    this.tNext = gap > 1 ? t + this.dt : this.tNext + this.dt;
    this.sample(v);
  }
  sample(v) {
    this.slow ??= [...v];
    const aSlow = this.dt / 9;                  // Lage und Drift
    const aLp = 1 - Math.exp(-this.dt / 0.32);  // Zittern und Herzschlag
    const f = v.map((c, i) => {
      this.slow[i] += (c - this.slow[i]) * aSlow;
      this.lp[i] += (c - this.slow[i] - this.lp[i]) * aLp;
      return this.lp[i];
    });
    this.buf.push(f);
    if (this.buf.length > this.hz * 24) this.buf.shift();
    if (this.buf.length % (this.hz >> 1) === 0 || this.buf.length === this.hz * 24) this.findAxis();
    this.sig.push(f[0] * this.axis[0] + f[1] * this.axis[1] + f[2] * this.axis[2]);
    if (this.sig.length > this.hz * 40) this.sig.shift();
  }
  findAxis() {
    const c = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    for (const f of this.buf) for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) c[i][j] += f[i] * f[j];
    let a = this.axis;
    for (let k = 0; k < 6; k++) {
      const b = c.map((r) => r[0] * a[0] + r[1] * a[1] + r[2] * a[2]);
      const l = Math.hypot(...b);
      if (l < 1e-9) return;
      a = b.map((x) => x / l);
    }
    // Achse stetig halten, sonst springt das Vorzeichen.
    const dot = a[0] * this.axis[0] + a[1] * this.axis[1] + a[2] * this.axis[2];
    this.axis = dot < 0 ? a.map((x) => -x) : a;
  }
  // Während der ersten geführten Atemzüge: Vorgabe (0..1) mitgeben, daraus folgt, welche Richtung „ein“ ist.
  teach(level) { this.cue.push([this.sig.length ? this.sig.at(-1) : 0, level - 0.5]); }
  learn() {
    if (this.cue.length < 10) return;
    const m = this.cue.reduce((s, c) => s + c[0], 0) / this.cue.length;
    const r = this.cue.reduce((s, c) => s + (c[0] - m) * c[1], 0);
    if (r) this.sign = Math.sign(r);
    this.cue = [];
  }
  spread(sec = 14) {
    const s = this.sig.slice(-this.hz * sec);
    if (s.length < this.hz * 3) return null;
    const o = [...s].sort((a, b) => a - b);
    return [o[Math.floor(o.length * 0.08)], o[Math.floor(o.length * 0.92)]];
  }
  level() {
    const r = this.spread();
    if (!r || r[1] - r[0] < 1e-4) return 0.5;
    const x = (this.sig.at(-1) - r[0]) / (r[1] - r[0]);
    const v = Math.min(1, Math.max(0, x));
    return this.sign > 0 ? v : 1 - v;
  }
  // Periode per Autokorrelation über die letzten ~28 s.
  estimate() {
    const s = this.sig.slice(-this.hz * 28);
    if (s.length < this.hz * 12) return { rate: null, quality: 0 };
    const m = s.reduce((a, b) => a + b, 0) / s.length;
    const x = s.map((v) => v - m);
    const e = x.reduce((a, b) => a + b * b, 0) / x.length;
    if (Math.sqrt(e) < 0.004) return { rate: null, quality: 0 };       // liegt auf dem Tisch
    const lo = Math.round(this.hz * 1.7);
    const hi = Math.min(Math.round(this.hz * 15), Math.floor(s.length * 0.62));
    const ac = [];
    for (let lag = lo - 1; lag <= hi + 1; lag++) {
      let c = 0;
      for (let i = 0; i + lag < x.length; i++) c += x[i] * x[i + lag];
      ac[lag] = c / (x.length - lag) / e;
    }
    let best = 0, at = 0;
    for (let lag = lo; lag <= hi; lag++) {
      if (ac[lag] > ac[lag - 1] && ac[lag] >= ac[lag + 1]) {
        const v = ac[lag] - (0.1 * lag) / hi;                          // kürzeste gute Periode, nicht ihr Vielfaches
        if (v > best) { best = v; at = lag; }
      }
    }
    // Rauschen trifft bei langen Abständen leichter zufällig: dort strenger sein,
    // und eine halbe Periode weiter muss es deutlich gegenläufig sein.
    const anti = ac[Math.max(lo, Math.round(at / 2))];
    if (!at || ac[at] < 0.42 + (0.12 * at) / hi || anti > 0.05) return { rate: null, quality: Math.max(0, ac[at] || 0) };
    const [a, b, c] = [ac[at - 1], ac[at], ac[at + 1]];
    const fine = at + (a - c) / (2 * (a - 2 * b + c) || 1);
    return { rate: (60 * this.hz) / fine, quality: Math.min(1, ac[at]) };
  }
}
