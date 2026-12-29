// Läuft im Browser: spielt Folge 1 Bild für Bild ab, mit Sprechblasen und Untertiteln.
import { createWorld } from '../../src/world/index.js';
import { groundAt } from '../../src/world/land.js';
import { U } from '../../src/world/shared.js';
import * as THREE from 'three';
import { DREH } from './drehbuch.js';
import { baueHund, HALTUNG as H, mischH } from '../../src/world/hundmodell.js';
const B = 1080, HO = 1920, FPS = 25, bild = Object.assign(document.createElement('canvas'), { width: B, height: HO }), g = bild.getContext('2d'); g.imageSmoothingQuality = 'high';
const weich = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }, um = (t, a, b) => weich((t - a) / (b - a)), v = new THREE.Vector3(), pfote = { value: 0 }, GR = 1.6;
let w, e, hund, fleck, weg = [];
const rede = (t, wer) => DREH.text.find((x) => x.wer === wer && t >= x.von && t < x.bis);

// Wo der Hund ist und was er tut. Alles hängt nur an der Zeit, damit jede Einstellung für sich gerechnet werden kann.
const WEG1 = [[-17.4, 19.6], [-14.6, 15.2]], WEG2 = [[-14.6, 15.2], [-12.6, 14.4], [-10.1, 12.45]];
export function spiel(t) {
  const ab = (n) => t > DREH.bilder[n].von - 0.02;   // ab dem ersten Bild dieser Einstellung
  let x, z, ry, p, lauf = 0; const zit = Math.sin(t * 31) * 0.4 * (1 - um(t, 43, 46)); // er friert ein bisschen
  if (t < 5) { const k = Math.min(1, (t + 0.6) / 5.2), q = 1 - (1 - k) ** 1.35; x = WEG1[0][0] + (WEG1[1][0] - WEG1[0][0]) * q; z = WEG1[0][1] + (WEG1[1][1] - WEG1[0][1]) * q; lauf = um(t, 4.9, 4.2); ry = Math.atan2(WEG1[1][0] - WEG1[0][0], WEG1[1][1] - WEG1[0][1]); p = { ...H.steh, neck: 62, head: 26, tail: -30, ohr: 0.6, braue: 0.7 }; p = mischH(p, { ...H.steh, neck: 40, head: -22, tail: -12, ohr: 0.3, braue: 0.6 }, um(t, 4.1, 5)); }
  else if (t < 43.6) {
    x = WEG1[1][0]; z = WEG1[1][1]; ry = 2.32; const hoch = { ...H.steh, neck: 40, head: -22, tail: -12, ohr: 0.3, braue: 0.6 }, schreck = { ...H.steh, y: 0.44, neck: 58, head: -20, ohr: 1, tail: -45, braue: 0.9, vl: [0.33, 0], vr: [0.35, 0] }, neig = { ...hoch, roll: 20, ohr: -0.2, tail: 0 };
    p = mischH(hoch, schreck, um(t, 7.15, 7.4) - um(t, 8.4, 9.1)); p = mischH(p, neig, um(t, 9.1, 9.5)); const zur = um(t, 7.15, 7.45) * 0.5; x -= 0.55 * zur; z += 0.62 * zur; lauf = 0;
    const still = { ...H.sitz, neck: 30, head: 4, ohr: 0.55, tail: 62, braue: 0.9 }, tief = { ...still, neck: 50, head: 30, ohr: 1, braue: 1.15 }, auf = { ...H.sitz, neck: 22, head: -16, ohr: 0.1, tail: 60, braue: 0.7 };
    p = mischH(p, still, um(t, 10.4, 11.3)); if (ab('nah')) ry = -0.2;                                     // Nahaufnahme: halb zu uns gedreht
    p = mischH(p, tief, um(t, 13.4, 14.8) - um(t, 15.8, 16.6)); p = mischH(p, tief, um(t, 18.6, 20) - um(t, 21, 21.9)); p = mischH(p, { ...tief, neck: 60, head: 42 }, um(t, 23.4, 24.8));
    if (ab('auge')) ry = 2.32; p = mischH(p, auf, um(t, 29.4, 30.6)); if (ab('mich')) { ry = -0.2; p = mischH({ ...auf, neck: 28, head: 8 }, { ...auf, neck: 20, head: 5, roll: -17, ohr: -0.5, braue: 0.35, yaw: 8 }, um(t, 37.9, 38.4)); p = mischH(p, { ...auf, neck: 22, head: 1, ohr: -0.6, braue: 0.1, tail: 48, wag: 0.55 }, um(t, 40.4, 41)); }
    if (ab('platz')) { ry = 2.32; p = mischH({ ...auf, wag: 0.5, tail: 48, ohr: -0.4, braue: 0.2 }, { ...H.steh, neck: 40, head: 8, wag: 0.6, tail: 20, braue: 0.2 }, um(t, 42.4, 43.4)); }
  } else {
    const k = um(t, 43.5, 46.6) * 2, i = Math.min(1, Math.floor(k)), f = k - i, a = WEG2[i], b = WEG2[i + 1]; x = a[0] + (b[0] - a[0]) * f - 0.275 * (1 - Math.min(1, k)); z = a[1] + (b[1] - a[1]) * f + 0.31 * (1 - Math.min(1, k)); lauf = um(t, 43.5, 43.9) * um(t, 46.7, 46.2);
    ry = 2.32 - um(t, 46, 47.4) * 1.75; p = { ...H.steh, neck: 42, head: 10, wag: 0.6, tail: 18, braue: 0.2 }; p = mischH(p, { ...H.lieg, neck: 38, head: 6, wag: 0.3, braue: 0.15 }, um(t, 46.9, 48)); p = mischH(p, { ...H.lieg, neck: 30, head: -18, yaw: -28, wag: 0.55, braue: 0.1, ohr: -0.2 }, um(t, 53.6, 54.2)); p = mischH(p, { ...H.lieg, y: 0.165, neck: 88, head: 22, yaw: 10, wag: 0.12, ohr: 0.35 }, um(t, 55.9, 57));
  }
  if (lauf > 0.01) { const ph = t * 11.5; for (const [n, o] of [['vl', 0], ['hr', 0.25], ['vr', Math.PI], ['hl', Math.PI + 0.25]]) p[n] = [p[n][0] + Math.sin(ph + o) * 0.15 * lauf, Math.max(0, Math.cos(ph + o)) * 0.1 * lauf]; p.y += Math.abs(Math.sin(ph)) * 0.022 * lauf; p.neck += Math.sin(ph * 2) * 2.5 * lauf; p.roll += Math.sin(ph) * 2 * lauf; }
  const s = DREH.text.find((r) => r.wer === 'hund' && t >= r.von && t < r.von + r.lang); if (s) { const q = weich((t - s.von) * 6) * weich((s.von + s.lang - t) * 6); p.head += Math.sin((t - s.von) * 15) * 3.2 * q - 2 * q; p.neck -= 2 * q; }
  p.y += Math.sin(t * 5) * 0.003; p.roll += zit * 0.5; const bl = (t + 0.7) % 3.7, schlaf = um(t, 56.6, 57.6);
  return { x, z, ry, p, blinz: Math.max(bl < 0.16 ? Math.sin((bl / 0.16) * Math.PI) : 0, um(t, 24.2, 24.8) * um(t, 26.2, 25.6) * 0.75, schlaf) };
}
window.bereit = async (name) => {
  await Promise.all([document.fonts.load('80px Titel'), document.fonts.load('700 50px Lese'), document.fonts.load('600 40px Lese')]);
  w = await createWorld(document.getElementById('c'), { reduced: true }); e = DREH.bilder[name]; const sz = w.guests.group.parent; weg = sz.children.slice(3, 9);   // vor dem Zelt, vor dem Feuer, vor dem Menschen
  hund = baueHund(); hund.root.scale.setScalar(GR); sz.add(hund.root); fleck = new THREE.Mesh(new THREE.CircleGeometry(1, 24), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 q; void main(){ q = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 q; void main(){ gl_FragColor = vec4(.07, .06, .04, .5 * smoothstep(1., .15, length(q))); }' })); fleck.rotation.x = -Math.PI / 2; fleck.scale.set(0.75, 0.95, 1); sz.add(fleck);
  sz.children[1].traverse((o) => { if (!o.material?.vertexShader?.includes('vec3 breathe')) return; o.material.uniforms.uPfote = pfote;                       // die vordere Pfote rückt zur Seite
    o.material.vertexShader = o.material.vertexShader.replace('uniform vec3 uTwitch;', 'uniform vec3 uTwitch; uniform float uPfote;').replace('* uTwitch.z; return o; }', '* uTwitch.z; { vec3 a = vec3(-4.6, 1.1, 5.2), b = vec3(-7.4, .85, 10.2) - a, q = p - a; float h = clamp(dot(q, b) / dot(b, b), 0., 1.2); float m = smoothstep(.12, .75, h) * smoothstep(2.3, 1.45, length(q - b * min(h, 1.))); o += vec3(2.3, .35 * sin(uPfote * 3.1416), .55) * m * uPfote; } return o; }'); if (!o.material.vertexShader.includes('uPfote * 3.1416')) throw new Error('Pfote nicht gefunden'); o.material.needsUpdate = true; });
  Object.assign(w.VIEWS.heim, { pt: undefined }, e.kamera); w.clock(new Date(e.uhr + 'Z').getTime()); w.inner(...e.wetter); w.view('heim'); w.act('stand'); w.guests.show([]);
  w.onFrame(() => { const t = e.jetzt ?? e.von, s = spiel(t); weg.forEach((o) => { o.visible = false; }); U.uFire.value = 0; pfote.value = um(t, 42, 44.2); hund.root.position.set(s.x, groundAt(s.x, s.z) - 0.02, s.z); hund.root.rotation.y = s.ry; fleck.position.set(s.x, groundAt(s.x, s.z) + 0.04, s.z); fleck.rotation.z = s.ry; hund.pose(s.p, { t, blinz: s.blinz }); });
  if (e.auge?.[0] <= e.von) w.eye(0.78); // schon wach, wenn die Einstellung beginnt
  for (let i = 0; i < 16; i++) w.renderOnce(0.5);
  return ['nose', 'head', 'crown'].map((n) => w.anchor[n].toArray().map((x) => +x.toFixed(1)));
};
window.schuss = (n, vor) => {
  const t = e.von + n / FPS; e.jetzt = t; w.st.zoom = 1 / (1 + e.zoom * (t - e.von)); const wach = e.auge && t >= e.auge[0] && t < e.auge[1] ? 0.78 : 0, klar = t > DREH.regenBis; w.inner(...(klar ? [0.75, -0.15] : e.wetter)); w.eye(wach);
  if (vor || !n) for (let i = 0; i < 8; i++) w.renderOnce(vor && !klar ? 0.4 : vor ? Math.min(0.4, (t - DREH.regenBis) / 8) : 0.02);
  w.renderOnce(1 / FPS); g.globalAlpha = 1; g.drawImage(document.getElementById('c'), 0, 0, B, HO); regen(t); const a = rede(t, 'er'), b = rede(t, 'hund'); if (a) brumm(a, t); if (b) blase(b, t); if (t >= DREH.ende) karte(t); return bild.toDataURL('image/jpeg', 0.95);
};
// Naher Regen vor der Kamera, so stark wie der in der Szene
const TROPFEN = Array.from({ length: 210 }, (_, i) => { const h = (k) => { const x = Math.sin(i * k + 1.7) * 43758.5453; return x - Math.floor(x); }; return { x: h(12.99), y: h(78.23), n: h(39.42) }; });
function regen(t) {
  const st = Math.min(1, w.st.now.rain * 2.2); if (st < 0.03) return; g.save(); g.lineCap = 'round';
  for (const d of TROPFEN) { const l = 34 + d.n ** 2 * 120, y = ((d.y + t * (1.5 + d.n * 1.3)) % 1.15 - 0.1) * HO, x = ((d.x - y / HO * 0.07 + 1) % 1) * (B + 60) - 30; g.globalAlpha = st * (0.1 + d.n ** 2 * 0.22); g.strokeStyle = '#dfe7ea'; g.lineWidth = 1.4 + d.n ** 2 * 2.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x - l * 0.04, y + l); g.stroke(); }
  g.restore();
}
const punkt = (o) => { const p = w.project(o); return [p.x / innerWidth * B, p.y / innerHeight * HO]; };
function zeilen(s, breit) { const l = ['']; for (const x of s.split(' ')) { const n = `${l.at(-1)} ${x}`.trim(); if (g.measureText(n).width > breit) l.push(x); else l[l.length - 1] = n; } return l; }
function blase(s, t) {
  const a = weich((t - s.von + 0.08) * 8) * weich((s.bis - t) * 7), k = 0.88 + 0.12 * a; g.save(); g.globalAlpha = a; g.textBaseline = 'middle'; g.textAlign = 'center'; g.font = '700 60px Lese'; const l = zeilen(s.en, 790), be = Math.max(...l.map((x) => g.measureText(x).width)); g.font = '600 41px Lese'; const d = zeilen(s.de, 780), br = Math.max(be, ...d.map((x) => g.measureText(x).width)) + 96, ho = l.length * 74 + d.length * 52 + 60;
  hund.head.getWorldPosition(v); v.y += 0.42 * GR; const [px, py] = punkt(v), x = Math.max(60 + br / 2, Math.min(B - 100 - br / 2, px)), y = Math.max(270 + ho / 2, py - 70 - ho / 2); g.translate(px, py); g.scale(k, k); g.translate(-px, -py);
  g.shadowColor = 'rgba(15,12,10,.4)'; g.shadowBlur = 34; g.shadowOffsetY = 8; g.fillStyle = '#f7ead2'; g.beginPath(); g.roundRect(x - br / 2, y - ho / 2, br, ho, 48); const zx = Math.max(x - br / 2 + 74, Math.min(x + br / 2 - 74, px)); g.fill(); g.shadowColor = 'transparent'; g.beginPath(); g.moveTo(zx - 28, y + ho / 2 - 8); g.lineTo(px, Math.min(py + 6, y + ho / 2 + 62)); g.lineTo(zx + 28, y + ho / 2 - 8); g.fill();
  g.fillStyle = '#7a5f4a'; d.forEach((z, i) => g.fillText(z, x, y - ho / 2 + 34 + l.length * 74 + 28 + i * 52)); g.font = '700 60px Lese'; g.fillStyle = '#2c221e'; g.textAlign = 'left'; let rest = Math.ceil(s.en.length * Math.min(1, (t - s.von + 0.12) / (s.lang * 0.86)));   // Wörter erscheinen mit der Stimme
  l.forEach((z, i) => { const da = z.length <= rest ? z : z.slice(0, rest).replace(/\S*$/, ''); g.fillText(da, x - g.measureText(z).width / 2, y - ho / 2 + 30 + 37 + i * 74 + 3); rest = Math.max(0, rest - z.length - 1); }); g.restore();
}
function brumm(s, t) {
  const a = weich((t - s.von) * 6) * weich((s.bis - t) * 4), [px, py] = e.fest;
  g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.save(); g.translate(px + Math.sin(t * 55) * 3 * a, py + 12 * (1 - a)); g.rotate(-0.04); g.font = `${s.gross}px Titel`; g.lineWidth = 28; g.strokeStyle = 'rgba(38,29,25,.92)'; g.strokeText(s.en, 0, 0); g.fillStyle = '#eab155'; g.fillText(s.en, 0, 0); g.restore();
  if (s.sinn.length) { g.globalAlpha = a * weich((t - s.von - 0.35) * 5); let y = py + s.gross * 0.62 + 30; const schr = (txt, f, farbe, h) => { g.font = f; for (const z of zeilen(`(${txt})`, 860)) { g.lineWidth = 14; g.strokeStyle = 'rgba(28,21,18,.85)'; g.strokeText(z, px, y); g.fillStyle = farbe; g.fillText(z, px, y); y += h; } }; schr(s.sinn[0], '700 60px Lese', '#fbf1de', 70); schr(s.sinn[1], '600 42px Lese', '#e2cda8', 52); } g.restore();
}
function karte(t) {
  const a = weich((t - DREH.ende) * 1.4); g.save(); g.globalAlpha = a * 0.55; g.fillStyle = '#1c130e'; g.fillRect(0, 0, B, HO); g.globalAlpha = a; g.textAlign = 'center'; g.fillStyle = '#f7ead2'; g.font = '176px Titel'; g.fillText(DREH.karte[0], B / 2, 800); g.font = '600 56px Lese'; g.globalAlpha = weich((t - DREH.ende - 0.6) * 1.4); g.fillText(DREH.karte[1], B / 2, 905); g.font = '600 41px Lese'; g.fillStyle = '#cdb99c'; g.fillText(DREH.karte[2], B / 2, 972); g.restore();
}
