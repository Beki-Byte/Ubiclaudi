// Läuft im Browser: spielt eine Einstellung Bild für Bild ab, mit Sprechblasen.
import { createWorld } from '../src/world/index.js';
import { POSES, blend } from '../src/world/camp.js';
import * as THREE from 'three';
import { DREH } from './drehbuch.js';

const B = 1080, H = 1920, FPS = 25, bild = Object.assign(document.createElement('canvas'), { width: B, height: H }), g = bild.getContext('2d'); g.imageSmoothingQuality = 'high';
let w, e, v = new THREE.Vector3(), posen = {};
const voll = (p) => ({ ...POSES.stand, ...p });
const weich = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
window.bereit = async (name) => {
  await Promise.all([document.fonts.load('80px Titel'), document.fonts.load('700 50px Lese')]);
  w = await createWorld(document.getElementById('c'), { reduced: true }); e = DREH.bilder[name];
  Object.assign(w.VIEWS.heim, { pt: undefined }, e.kamera); w.clock(new Date(e.uhr).getTime()); w.inner(...(e.wetter || [0.7, -0.1])); w.view('heim'); w.act(e.wer || 'sit'); w.person.setCoat('#c08a3a');
  if (e.gaeste) w.guests.show(e.gaeste); if (e.momente) w.moments.set(Array.from({ length: e.momente }, (_, i) => ({ id: `m${i * 7}x`, d: { hue: i % 6 } })));
  w.onFrame(() => { if (!e.platz) return; w.person.root.position.set(...e.platz); const t = e.jetzt || e.von; w.person.root.rotation.y = e.wende ? e.dreh + (e.wende[1] - e.dreh) * weich((t - e.wende[0]) * 1.8) : e.dreh; const s = rede(t, 'ich'); let p = voll(e.pose || {});
    if (s) { const k = weich((t - s.von) * 4) * weich((s.bis - t) * 4), q = Math.sin((t - s.von) * 7); p = blend(p, voll({ ...(e.pose || {}), nod: (e.pose?.nod || 0) + q * 4, l: [26 + q * 8, 16, 52, 20], r: [14 - q * 7, 12, 34, 12], bend: 2 }), k); }
    w.person.pose(p, 'stand', w.st.breath); });
  for (let i = 0; i < 14; i++) w.renderOnce(0.5);
  return [w.anchor.nose.toArray(), w.anchor.head.toArray(), w.anchor.crown.toArray()].map((a) => a.map((x) => +x.toFixed(1)));
};
const rede = (t, wer) => DREH.text.find((x) => x.wer === wer && t >= x.von && t < x.bis);
const mal = (s) => { const r = e.zoom ? 1 + e.zoom * (e.jetzt - e.von) : 1; w.st.zoom = 1 / r; return s; };
window.schuss = (n, vor) => {
  const t = e.von + n / FPS; e.jetzt = t; mal(); if (vor) { w.eye(e.auge ? 1 : 0); for (let i = 0; i < 6; i++) w.renderOnce(0.4); } w.eye(e.auge && t >= e.auge[0] && t < e.auge[1] ? 1 : 0); if (e.ohr && Math.abs(t - e.ohr) < 0.5 / FPS) w.twitch();
  w.renderOnce(n ? 1 / FPS : 0.001); g.globalAlpha = 1; g.drawImage(document.getElementById('c'), 0, 0, B, H);
  const er = rede(t, 'er'), ich = rede(t, 'ich');
  if (ich) blase(ich, t); if (er) brumm(er, t); if (t >= DREH.ende) karte(t);
  return bild.toDataURL('image/jpeg', 0.95);
};
function punkt(o) { const p = w.project(o); return [p.x / innerWidth * B, p.y / innerHeight * H]; }
function zeilen(s, breit) { const l = ['']; for (const x of s.split(' ')) { const n = `${l.at(-1)} ${x}`.trim(); if (g.measureText(n).width > breit) l.push(x); else l[l.length - 1] = n; } return l; }
function blase(s, t) {
  const a = weich((t - s.von) * 7) * weich((s.bis - t) * 7), k = 0.86 + 0.14 * a; g.save(); g.globalAlpha = a; g.font = '700 56px Lese'; g.textBaseline = 'middle'; g.textAlign = 'center';
  const wort = s.en.split(' '), da = wort.slice(0, Math.max(1, Math.ceil((t - s.von) / 0.19))).join(' '), l = zeilen(s.en, 700); let br = Math.max(...l.map((x) => g.measureText(x).width)); g.font = '600 38px Lese'; br = Math.max(br, g.measureText(s.de).width) + 92; const ho = l.length * 72 + 106;
  v.copy(w.person.root.position); v.y += e.wer === 'lean' ? 1.25 : e.wer === 'sit' ? 1.75 : 2.15; const [px, py] = punkt(v); const x = Math.max(70 + br / 2, Math.min(B - 110 - br / 2, px + (e.schieb || 0))), y = Math.max(300 + ho / 2, py - 60 - ho / 2);
  g.translate(px, py); g.scale(k, k); g.translate(-px, -py); g.shadowColor = 'rgba(20,12,8,.35)'; g.shadowBlur = 34; g.shadowOffsetY = 8; g.fillStyle = '#f7ead2';
  g.beginPath(); g.roundRect(x - br / 2, y - ho / 2, br, ho, 46); const zx = Math.max(x - br / 2 + 70, Math.min(x + br / 2 - 70, px)); g.moveTo(zx - 28, y + ho / 2 - 2); g.lineTo(px, y + ho / 2 + 44); g.lineTo(zx + 28, y + ho / 2 - 2); g.fill();
  g.shadowColor = 'transparent'; g.fillStyle = '#7a5f4a'; g.fillText(s.de, x, y + ho / 2 - 50); g.font = '700 56px Lese'; g.fillStyle = '#2c221e'; let rest = da.length; l.forEach((z, i) => { const br0 = g.measureText(z).width; g.textAlign = 'left'; g.fillText(z.slice(0, Math.max(0, rest)), x - br0 / 2, y - ho / 2 + 28 + 36 + i * 72 + 3); rest -= z.length + 1; }); g.restore();
}
function brumm(s, t) {
  const a = weich((t - s.von) * 6) * weich((s.bis - t) * 3), n = punkt(v.copy(w.anchor.nose)), px = Math.max(230, Math.min(B - 230, n[0] + e.hm[0])), py = n[1] + e.hm[1]; g.save(); g.globalAlpha = a; g.font = `${s.gross || 190}px Titel`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.translate(px + Math.sin(t * 55) * 3 * a, py + 12 * (1 - a)); g.rotate(-0.05); g.lineJoin = 'round'; g.lineWidth = 26; g.strokeStyle = 'rgba(44,34,30,.9)'; g.strokeText(s.en, 0, 0); g.fillStyle = '#eab155'; g.fillText(s.en, 0, 0); g.restore();
}
function karte(t) {
  const a = weich((t - DREH.ende) * 1.4); g.save(); g.globalAlpha = a * 0.5; g.fillStyle = '#1c130e'; g.fillRect(0, 0, B, H); g.globalAlpha = a; g.textAlign = 'center'; g.fillStyle = '#f7ead2'; g.font = '176px Titel'; g.fillText(DREH.karte[0], B / 2, 800); g.font = '600 54px Lese'; g.globalAlpha = weich((t - DREH.ende - 0.7) * 1.4); g.fillText(DREH.karte[1], B / 2, 905); g.font = '600 38px Lese'; g.fillStyle = '#cdb99c'; g.fillText('Ja, wirklich. Das heißt so.', B / 2, 970); g.restore();
}
