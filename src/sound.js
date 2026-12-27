// Alle Klänge werden hier berechnet, keine Aufnahmen.
const rand = (a, b) => a + Math.random() * (b - a);
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19];           // Dur-Pentatonik
const BASE = 146.83;                                      // d

export class Sound {
  constructor() { this.ctx = null; this.on = false; this.volume = 0.8; this.levels = {}; this.layers = {}; this.timers = []; }

  start() {
    if (this.ctx) { this.ctx.resume?.().catch(() => {}); return true; }
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AC) return false;
    const c = (this.ctx = new AC({ latencyHint: 'playback' }));
    this.master = c.createGain();
    this.master.gain.value = 0;
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -16; comp.ratio.value = 5;
    this.master.connect(comp).connect(c.destination);
    // Hall aus Rauschen
    const ir = c.createBuffer(2, c.sampleRate * 2.6, c.sampleRate);
    for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3.2); }
    this.verb = c.createConvolver(); this.verb.buffer = ir;
    const vg = c.createGain(); vg.gain.value = 0.35;
    this.verb.connect(vg).connect(this.master);
    this.white = this.noise(5, false);
    this.brown = this.noise(7, true);
    this.build();
    c.resume?.().catch(() => {});
    return true;
  }
  noise(sec, brown) {
    const c = this.ctx, b = c.createBuffer(2, c.sampleRate * sec, c.sampleRate);
    const fade = Math.floor(c.sampleRate * 0.25);
    for (let k = 0; k < 2; k++) {
      const d = b.getChannelData(k), n = d.length;
      const t = new Float32Array(n + fade);
      let v = 0;
      for (let i = 0; i < t.length; i++) { const w = Math.random() * 2 - 1; if (brown) { v = (v + 0.02 * w) / 1.02; t[i] = v * 3.4; } else t[i] = w; }
      // nahtlose Schleife
      for (let i = 0; i < n; i++) d[i] = t[i];
      for (let i = 0; i < fade; i++) { const q = i / fade; d[i] = t[i] * Math.sqrt(q) + t[n + i] * Math.sqrt(1 - q); }
    }
    return b;
  }
  src(buf, rate = 1) { const s = this.ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.playbackRate.value = rate; s.start(0, Math.random() * buf.duration); return s; }
  filt(type, f, q = 0.7) { const n = this.ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; return n; }
  layer(id) { const g = this.ctx.createGain(); g.gain.value = 0; g.connect(this.master); this.layers[id] = g; return g; }
  every(fn, a, b) { const run = () => { if (this.on) fn(); this.timers.push(setTimeout(run, rand(a, b) * 1000)); if (this.timers.length > 200) this.timers.splice(0, 100); }; run(); }
  active(id) { return this.on && (this.levels[id] || 0) > 0.01; }

  build() {
    const c = this.ctx;
    { // sein Atem
      const g = this.layer('atem');
      this.brF = this.filt('bandpass', 380, 0.8); this.brG = c.createGain(); this.brG.gain.value = 0;
      this.src(this.white).connect(this.brF).connect(this.brG).connect(g);
      const p = c.createOscillator(); p.type = 'triangle'; p.frequency.value = 41;
      const trem = c.createOscillator(); trem.frequency.value = 21; const tg = c.createGain(); tg.gain.value = 0.5;
      const pg = c.createGain(); pg.gain.value = 0.5; trem.connect(tg).connect(pg.gain);
      this.purr = c.createGain(); this.purr.gain.value = 0;
      p.connect(pg).connect(this.purr).connect(g); p.start(); trem.start();
    }
    { // Schnurren beim Kraulen: tiefes Rauschen, 23-mal in der Sekunde an- und abgeschwollen
      this.petG = c.createGain(); this.petG.gain.value = 0; this.petG.connect(this.master);
      const am = c.createGain(); am.gain.value = 0.5; const o = c.createOscillator(), og = c.createGain(); o.type = 'sine'; o.frequency.value = 23; og.gain.value = 0.5; o.connect(og).connect(am.gain); o.start();
      const lp = this.filt('bandpass', 190, 0.7), hi = this.filt('bandpass', 520, 0.8), hg = c.createGain(); hg.gain.value = 0.35;
      const s = this.src(this.brown, 1.5); s.connect(lp).connect(am); s.connect(hi).connect(hg).connect(am); am.connect(this.petG);
      this.petO = o;
      this.brush = c.createGain(); this.brush.gain.value = 0; this.brushF = this.filt('bandpass', 2300, 0.5); this.src(this.white, 0.7).connect(this.brushF).connect(this.brush).connect(this.master);
    }
    { // Herz
      const g = this.layer('herz');
      const beat = () => { if (this.active('herz')) for (const [dt, f, v] of [[0.05, 58, 0.95], [0.33, 50, 0.6]]) { const t = c.currentTime + dt, o = c.createOscillator(), e = c.createGain(); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(34, t + 0.16); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(v, t + 0.018); e.gain.exponentialRampToValueAtTime(0.001, t + 0.24); o.connect(e).connect(g); o.start(t); o.stop(t + 0.3); } };
      this.every(beat, 1.12, 1.12);
    }
    { // Wind
      const g = this.layer('wind'); const f = this.filt('bandpass', 420, 0.6), a = c.createGain(); a.gain.value = 0.5;
      this.src(this.brown).connect(f).connect(a).connect(g);
      const h = this.filt('highpass', 2600), hg = c.createGain(); hg.gain.value = 0.03; this.src(this.white, 0.8).connect(h).connect(hg).connect(g);
      this.every(() => { const t = c.currentTime, k = rand(0.25, 1); f.frequency.setTargetAtTime(260 + k * 520, t, 1.6); a.gain.setTargetAtTime(0.35 + k * 1.3, t, 1.5); hg.gain.setTargetAtTime(0.012 + k * 0.05, t, 1.3); }, 2, 5);
    }
    { // Regen auf Zeltstoff
      const g = this.layer('regen'); const hp = this.filt('highpass', 700), lp = this.filt('lowpass', 5200), a = c.createGain(); a.gain.value = 0.16;
      this.src(this.white).connect(hp).connect(lp).connect(a).connect(g);
      const b = c.createGain(); b.gain.value = 0.35; this.src(this.brown).connect(this.filt('lowpass', 420)).connect(b).connect(g);
      this.every(() => { if (!this.active('regen')) return; for (let i = 0; i < 5; i++) { const t = c.currentTime + rand(0, 0.3), o = c.createOscillator(), e = c.createGain(), f = rand(420, 1500), pan = c.createStereoPanner(); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.6, t + 0.05); e.gain.setValueAtTime(rand(0.01, 0.06), t); e.gain.exponentialRampToValueAtTime(0.0005, t + rand(0.03, 0.09)); pan.pan.value = rand(-0.8, 0.8); o.connect(e).connect(pan).connect(g); o.start(t); o.stop(t + 0.12); } }, 0.18, 0.34);
    }
    { // Feuer
      const g = this.layer('feuer'); const a = c.createGain(); a.gain.value = 0.55; this.src(this.brown, 1.3).connect(this.filt('bandpass', 240, 0.5)).connect(a).connect(g);
      this.every(() => a.gain.setTargetAtTime(rand(0.35, 0.8), c.currentTime, 0.4), 0.4, 1.2);
      this.every(() => { if (!this.active('feuer')) return; const n = Math.random() < 0.2 ? 6 : 1; for (let i = 0; i < n; i++) { const t = c.currentTime + rand(0, 0.25), s = c.createBufferSource(), e = c.createGain(), f = this.filt('bandpass', rand(900, 4200), 1.6); s.buffer = this.white; e.gain.setValueAtTime(rand(0.08, 0.55), t); e.gain.exponentialRampToValueAtTime(0.001, t + rand(0.008, 0.05)); s.connect(f).connect(e).connect(g); s.start(t, rand(0, 4), 0.08); } }, 0.08, 0.7);
    }
    { // Grillen
      const g = this.layer('grillen');
      for (const [f, pan, r] of [[4150, -0.6, 0.9], [4480, 0.5, 1.15], [3900, 0.1, 1.6]]) {
        const o = c.createOscillator(), e = c.createGain(), p = c.createStereoPanner(); o.frequency.value = f; e.gain.value = 0; p.pan.value = pan; o.connect(e).connect(p).connect(g); o.start();
        this.every(() => { if (!this.active('grillen')) return; const t = c.currentTime + 0.02; const n = 3 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) { e.gain.setTargetAtTime(0.035, t + i * 0.055, 0.006); e.gain.setTargetAtTime(0, t + i * 0.055 + 0.026, 0.008); } }, r * 0.5, r * 0.9);
      }
    }
    { // Wellen: drei Brandungen, jede in ihrem eigenen Takt
      const g = this.layer('wellen');
      const u = c.createGain(); u.gain.value = 0.3; this.src(this.brown, 0.7).connect(this.filt('lowpass', 300)).connect(u).connect(g);
      for (const [f, pan, T] of [[700, -0.45, 9.5], [980, 0.4, 12.3], [560, 0.05, 15.1]]) {
        const lp = this.filt('lowpass', f, 0.5), a = c.createGain(), p = c.createStereoPanner(); a.gain.value = 0.02; p.pan.value = pan; this.src(this.white, 0.9).connect(lp).connect(a).connect(p).connect(g);
        this.every(() => { const t = c.currentTime + 0.05, k = rand(0.7, 1.1); a.gain.cancelScheduledValues(t); a.gain.setTargetAtTime(0.24 * k, t, T * 0.12); a.gain.setTargetAtTime(0.02, t + T * 0.36, T * 0.17); lp.frequency.setTargetAtTime(f * 2.3, t, T * 0.12); lp.frequency.setTargetAtTime(f * 0.7, t + T * 0.34, T * 0.16); }, T * 0.9, T * 1.1);
      }
    }
    { // Vögel: kurze gepfiffene Rufe, jeder Vogel hat zwei, drei eigene
      const g = this.layer('voegel'); g.connect(this.verb);
      const RUF = [[[3100, 3900, 0.07], [3900, 3100, 0.09], [3100, 3900, 0.07]], [[2500, 2350, 0.22], [2050, 2000, 0.3]], [[4300, 3500, 0.05], [4300, 3500, 0.05], [4300, 3500, 0.05], [4500, 3300, 0.12]], [[2800, 3300, 0.12], [3300, 2700, 0.16]]];
      this.every(() => { if (!this.active('voegel')) return; const ruf = RUF[Math.floor(Math.random() * RUF.length)], k = rand(0.92, 1.1), p = c.createStereoPanner(), v = rand(0.05, 0.16); p.pan.value = rand(-0.9, 0.9); p.connect(g); let t = c.currentTime + 0.03; for (let n = Math.random() < 0.5 ? 1 : 2; n > 0; n--) { for (const [a, b, d] of ruf) { const o = c.createOscillator(), e = c.createGain(); o.frequency.setValueAtTime(a * k, t); o.frequency.exponentialRampToValueAtTime(b * k, t + d); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(v, t + d * 0.25); e.gain.linearRampToValueAtTime(0, t + d); o.connect(e).connect(p); o.start(t); o.stop(t + d + 0.02); t += d + 0.045; } t += rand(0.2, 0.5); } }, 0.7, 3.6);
    }
    { // tiefes Rauschen
      const g = this.layer('brumm'); this.src(this.brown, 0.8).connect(this.filt('lowpass', 380)).connect(g);
    }
    { // Saiten
      const g = this.layer('saiten'); g.connect(this.verb);
      this.strings = SCALE.map((s) => this.string(BASE * 2 ** (s / 12)));
      let at = 4;
      this.every(() => { if (!this.active('saiten') || Math.random() < 0.3) return; at = Math.max(0, Math.min(8, at + Math.round(rand(-2.4, 2.4)))); this.pluck(at, rand(0.25, 0.5), 0, g); if (Math.random() < 0.3) this.pluck(Math.max(0, at - 3), 0.22, 0.02, g); if (Math.random() < 0.25) this.pluck(Math.min(8, at + 1), 0.25, rand(0.3, 0.6), g); }, 1.4, 4.2);
      this.cue = c.createGain(); this.cue.gain.value = 0.5; this.cue.connect(this.master); this.cue.connect(this.verb);
    }
  }
  // Gezupfte Saite (Karplus-Strong), einmal vorgerechnet
  string(f) {
    const c = this.ctx, sr = c.sampleRate, n = Math.floor(sr * 3.2), p = sr / f, N = Math.floor(p), fr = p - N;
    const b = c.createBuffer(1, n, sr), d = b.getChannelData(0), z = new Float32Array(N + 2);
    let l = 0;
    for (let i = 0; i < z.length; i++) { l += ((Math.random() * 2 - 1) - l) * 0.42; z[i] = l; }
    let q = 0, prev = 0;
    for (let i = 0; i < n; i++) { const a = z[q], e = z[(q + 1) % z.length]; const v = a * (1 - fr) + e * fr; const o = (v * 0.52 + prev * 0.48) * 0.9975; prev = v; z[q] = o; q = (q + 1) % z.length; d[i] = o * Math.min(1, i / 60) * Math.min(1, (n - i) / (sr * 0.4)); }
    let m = 0; for (const v of d) m = Math.max(m, Math.abs(v)); for (let i = 0; i < n; i++) d[i] *= 0.8 / m;
    return b;
  }
  pluck(i, v = 0.4, delay = 0, to = this.cue) { if (!this.on || !this.strings) return; const c = this.ctx, s = c.createBufferSource(), g = c.createGain(); s.buffer = this.strings[i]; g.gain.value = v; s.connect(g).connect(to); s.start(c.currentTime + delay); }
  chime(kind = 'ok') { const m = { ok: [2, 4, 5], ein: [2, 4], aus: [4, 0], traum: [5, 7, 8, 6], ende: [4, 2, 0] }[kind] || [2]; m.forEach((n, i) => this.pluck(n, 0.32, i * 0.16)); }
  // Stein auf Stein: kurzes, trockenes Klacken
  stein(m = 0.2) {
    if (!this.on) return;
    const c = this.ctx, t = c.currentTime, f = 520 - Math.min(0.5, m) * 520;
    for (const [q, v, d] of [[1, 0.5, 0.07], [2.7, 0.28, 0.035], [4.3, 0.12, 0.02]]) { const o = c.createOscillator(), e = c.createGain(); o.frequency.setValueAtTime(f * q * rand(0.96, 1.04), t); o.frequency.exponentialRampToValueAtTime(f * q * 0.8, t + d); e.gain.setValueAtTime(v, t); e.gain.exponentialRampToValueAtTime(0.001, t + d * 1.6); o.connect(e).connect(this.cue); o.start(t); o.stop(t + d * 2); }
    const s = c.createBufferSource(), e = c.createGain(); s.buffer = this.white; e.gain.setValueAtTime(0.16, t); e.gain.exponentialRampToValueAtTime(0.001, t + 0.05); s.connect(this.filt('bandpass', 1500, 0.8)).connect(e).connect(this.cue); s.start(t, rand(0, 4), 0.08);
  }
  // Ein großer Fuß: tief und weich, im Wasser mit Platschen
  tritt(nass, v = 0.5) {
    if (!this.on) return;
    const c = this.ctx, t = c.currentTime, o = c.createOscillator(), g = c.createGain(), s = c.createBufferSource(), e = c.createGain(), f = this.filt(nass ? 'bandpass' : 'lowpass', nass ? 900 : 240, 0.6);
    o.frequency.setValueAtTime(64, t); o.frequency.exponentialRampToValueAtTime(34, t + 0.3); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.03); g.gain.exponentialRampToValueAtTime(0.001, t + 0.5); o.connect(g).connect(this.cue); o.start(t); o.stop(t + 0.55);
    s.buffer = this.white; e.gain.setValueAtTime(0.0001, t); e.gain.linearRampToValueAtTime(nass ? 0.12 : 0.2, t + 0.04); e.gain.exponentialRampToValueAtTime(0.001, t + (nass ? 0.7 : 0.35)); s.connect(f).connect(e).connect(this.cue); s.start(t, rand(0, 3), 0.8);
  }
  // „Hm.“
  hum(up = false) {
    if (!this.on) return;
    const c = this.ctx, t = c.currentTime, o = c.createOscillator(), f = this.filt('lowpass', 260, 2.2), g = c.createGain(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(up ? 58 : 66, t); o.frequency.linearRampToValueAtTime(up ? 74 : 54, t + 0.7);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.5, t + 0.12); g.gain.setTargetAtTime(0, t + 0.45, 0.16); f.frequency.linearRampToValueAtTime(420, t + 0.2); f.frequency.linearRampToValueAtTime(180, t + 0.9);
    o.connect(f).connect(g); g.connect(this.master); g.connect(this.verb); o.start(t); o.stop(t + 1.4);
  }

  enable(v) {
    if (v && !this.start()) return false;
    this.on = v;
    if (this.ctx) { this.master.gain.setTargetAtTime(v ? this.volume : 0, this.ctx.currentTime, v ? 0.8 : 0.25); if (!v) this.sleepT = setTimeout(() => !this.on && this.ctx.suspend?.(), 1500); else clearTimeout(this.sleepT); }
    return true;
  }
  setVolume(v) { this.volume = v; if (this.on) this.master.gain.setTargetAtTime(v, this.ctx.currentTime, 0.1); }
  mix(levels, glide = 1.2) { this.levels = { ...levels }; if (!this.ctx) return; for (const id in this.layers) this.layers[id].gain.setTargetAtTime(levels[id] || 0, this.ctx.currentTime, glide); }
  purring(joy, speed) {
    if (!this.petG) return;
    const t = this.ctx.currentTime;
    this.petG.gain.setTargetAtTime(joy * joy * 2.6, t, 0.4); this.petO.frequency.setTargetAtTime(21 + joy * 4, t, 0.6);
    this.brush.gain.setTargetAtTime(speed * 0.05, t, 0.06); this.brushF.frequency.setTargetAtTime(1500 + speed * 1800, t, 0.08);
  }
  // Jedes Bild: Atemhöhe 0..1
  breath(level, dt) {
    if (!this.on || !this.brG || dt <= 0) return;
    const v = (level - (this.pl ?? level)) / dt; this.pl = level;
    const t = this.ctx.currentTime, a = Math.min(1, Math.abs(v) * 2.6);
    this.brG.gain.setTargetAtTime(a * (v > 0 ? 1 : 1.35), t, 0.12); this.brF.frequency.setTargetAtTime(v > 0 ? 620 : 330, t, 0.25); this.purr.gain.setTargetAtTime(v < 0 ? a * 0.6 : 0, t, 0.2);
  }
  fadeOut(seconds) { if (this.ctx) { const t = this.ctx.currentTime; this.master.gain.cancelScheduledValues(t); this.master.gain.setTargetAtTime(0, t, seconds / 3.5); } }
  restore() { if (this.on) { this.master.gain.cancelScheduledValues(this.ctx.currentTime); this.master.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.4); } }
}

export function autoMix(w, night, season, ort = 'steppe') {
  const leise = w.rain < 0.3 ? 1 - w.rain * 2 : 0;
  return { wellen: ort === 'meer' ? 0.55 : 0, voegel: night < 0.45 && season.winter < 0.6 ? leise * (ort === 'wald' ? 0.6 : 0.16) : 0, atem: 0.4, wind: 0.12 + w.wind * 0.5, regen: season.winter > 0.4 ? 0 : w.rain * 0.7, feuer: 0.3, grillen: night > 0.5 && w.rain < 0.2 ? season.summer * 0.4 : 0, saiten: 0.3 };
}
