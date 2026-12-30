// Läuft im Browser: spielt Folge 2 Bild für Bild ab, auf der Wiese und im Zimmer, mit Sprechblasen und Untertiteln.
import { createWorld } from '../../src/world/index.js';
import { groundAt } from '../../src/world/land.js';
import { U } from '../../src/world/shared.js';
import * as THREE from 'three';
import { DREH } from './drehbuch.js';
import { baueZimmer } from './zimmer.js';
import { baueHund, HALTUNG as H, mischH } from '../../src/world/hundmodell.js';
import { baueKatze, HALTUNG_K as K } from '../../src/world/katzemodell.js';
const B = 1080, HO = 1920, FPS = 25, bild = Object.assign(document.createElement('canvas'), { width: B, height: HO }), g = bild.getContext('2d'); g.imageSmoothingQuality = 'high';
const weich = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }, um = (t, a, b) => weich((t - a) / (b - a)), v = new THREE.Vector3(), GH = 1.6, GK = 1.75, atem = (t) => 0.5 - 0.5 * Math.cos(t / 4.6 * Math.PI * 2);
let w, e, hund, katze, fl = [], weg = [], zimmer;
const satz = (n) => DREH.text[n], bl = (t, ...z) => Math.max(0, ...z.map((a) => (t > a && t < a + 0.18 ? Math.sin((t - a) / 0.18 * Math.PI) : 0)));
// Kopfnicken beim Sprechen, nur solange wirklich gesprochen wird (die Pausen stehen im takt)
function redet(t, wer) {
  const s = DREH.text.find((x) => x.wer === wer && t >= x.von && t < x.von + x.lang); if (!s) return 0; const d = t - s.von; let i = s.takt.length - 1; while (i > 0 && s.takt[i][0] > d) i--;
  const a = s.takt[i][0], b = i + 1 < s.takt.length ? s.takt[i + 1][0] : s.lang, sprech = Math.min(b - a, 0.18 + s.takt[i][1].length * 0.074); return weich((d - a) * 9) * weich((a + sprech - d) * 7);
}
// Alles hängt nur an der Zeit, damit jede Einstellung für sich gerechnet werden kann.
export function spiel(t) {
  const kn = e.kamera?.wer === 'K', hn = e.kamera?.wer === 'H', S = (n, x = 0) => satz(n).von + x, bei = (a, b, k = 0.35) => um(t, a, a + k) * (1 - um(t, b, b + k));
  // Katze: guckt den Hund fast nie an. yaw plus dreht zum Hund hin, minus weg.
  let k = { ...K.sitz, neck: 12, head: -1, yaw: 2, wag: 1, lid: 0.45 }, seh = [0, 0], kb = bl(t, 1.9, 6.1, 8.6, 13.1, 20.2, 24.6, 31, 34.1, 38, 41.9, 44.2, 47, 58.6, 61.2, 63.4, 66.9, 69.9);
  const ka = (p, a, b, z) => { k = mischH(k, { ...k, ...p }, bei(a, b, z)); }, blick = (x, y, a, b) => { const q = bei(a, b, 0.14); seh = [seh[0] + (x - seh[0]) * q, seh[1] + (y - seh[1]) * q]; };
  ka({ lid: 0.6, head: 3 }, 0, 0.65); ka({ yaw: 24 }, S(0, 2.0), S(1, 0.4)); blick(0.9, 0, S(0, 1.9), S(1, 0.4));            // „Mein Mensch ist kaputt“, dann ein Seitenblick
  ka({ yaw: 30, lid: 0.56 }, S(1, 1.5), S(2, 1.8)); blick(1, 0, S(1, 1.4), S(2, 1.7)); ka({ head: -9, lid: 0.7, ohr: 0.4 }, S(2, 1.9), S(2, 3.0)); ka({ head: 6, lid: 0.6 }, S(2, 3.2), S(3, 0.6));
  ka({ yaw: 18, head: 2 }, S(6), S(6, 1.9)); ka({ yaw: 34, lid: 0.32, head: -4 }, S(6, 1.95), S(6, 3.6)); blick(0.9, -0.1, S(6, 1.9), S(6, 3.6));
  ka({ yaw: 36, lid: 0.66, head: 3 }, S(9, -0.75), S(9, 2.3)); blick(1, 0, S(9, -0.8), S(9, 2.2));                                            // langer Blick: Der Stuhl ist nicht das Problem.
  ka({ yaw: -20, head: 9, lid: 0.56, ohr: 0.35 }, S(11, 1.75), S(12, 1.4), 0.7); blick(-0.6, -0.7, S(11, 1.7), S(12, 1.4)); ka({ yaw: -6, head: -5, lid: 0.5 }, S(12, 1.7), 99, 0.4);
  if (t > 57) { k = { ...K.sitz, neck: 12, head: 6, yaw: -13, wag: 0.5, lid: 0.34, ohr: 0.12 }; ka({ head: 15, lid: 0.5, yaw: -20 }, S(16, 1.4), S(17, 0.4), 0.6); seh = [0, 0]; blick(-0.4, -0.7, S(16, 0.9), S(17, 0.3));
    ka({ head: -5, yaw: 4, lid: 0.5, wag: 1.2, ohr: 0 }, S(17, 0.9), 200, 0.5); ka({ yaw: 30, lid: 0.55 }, S(18, -0.55), S(18, 1.3)); blick(1, 0, S(18, -0.6), S(18, 1.2)); ka({ yaw: 0, head: 0, lid: 0.38, neck: 14 }, S(18, 1.6), 200, 0.4);
    ka({ lid: 1, head: -6 }, S(18, 3.7), S(18, 4.15), 0.2); }
  // Hund: guckt fast immer die Katze an (yaw minus)
  let h = { ...H.sitz, neck: 24, head: 0, yaw: -30, ohr: 0.05, tail: 60, braue: 0.35, wag: 0 }, hb = bl(t, 0.8, 3.4, 5.7, 9.2, 12.9, 19.9, 22.8, 31.6, 35, 37.9, 42, 46.4, 52.6, 60, 63, 66, 68.6);
  const ha = (p, a, b, z) => { h = mischH(h, { ...h, ...p }, bei(a, b, z)); };
  ha({ roll: -17, ohr: -0.2, braue: 0.7 }, S(1, -0.2), S(1, 3.0)); ha({ head: 26, neck: 40, ohr: 0.9, braue: 1.1, yaw: -8 }, S(3, -0.1), S(3, 1.7), 0.5); ha({ head: -36, neck: 6, ohr: -0.3, braue: 0.6, yaw: -10 }, S(5, -0.35), S(6, 0.8), 0.5); ha({ ohr: 0.3, roll: 8 }, S(6, 2), S(6, 4));
  ha({ roll: 15, braue: 1.15, ohr: 0.6, head: 6 }, S(8, -0.1), S(9, 0.4)); ha({ head: 12, ohr: 0.6, braue: 0.9 }, S(10, -0.2), S(11, 1.8)); ha({ neck: 34, head: 14, ohr: 0.7, braue: 1.1 }, S(11, 2.2), S(12, 0.9), 0.6); ha({ roll: -9, ohr: 0.1, braue: 0.9 }, S(12, 1), S(13));
  ha({ y: 0.31, head: -14, ohr: -0.7, braue: 1.2, yaw: -14, neck: 12 }, S(14, 0.05), S(14, 2.1), 0.16); ha({ neck: 32, head: 10, ohr: 0.75, braue: 1.2, roll: 8 }, S(17, -0.2), S(18, 1.4)); ha({ wag: 0.75, tail: 46, ohr: -0.45, braue: 0.05, head: -4, yaw: -26 }, S(18, 1.9), 200, 0.5);
  if (t > DREH.bilder.ende.von) { // Am Ende rutscht die Katze an den Hund heran. Aus Versehen natürlich nicht.
    k = mischH({ ...K.sitz, neck: 14, head: 0, yaw: 0, wag: 0.8, lid: 0.45 }, { ...K.lieg, neck: 58, head: 20, yaw: 8, wag: 0.3, lid: 1 }, um(t, 73.4, 74.6)); h = mischH(h, { ...H.lieg, neck: 74, head: 18, yaw: -12, wag: 0.25, ohr: 0.3, braue: 0.05 }, um(t, 73.0, 74.3)); hb = Math.max(hb, um(t, 74.2, 75)); }
  const rk = redet(t, 'K'), rh = redet(t, 'H'), q = t > DREH.bilder.ende.von ? um(t, 72.2, 73.3) : 0; k = { ...k }; h = { ...h }; k.head += Math.sin(t * 17) * 2 * rk - 1.5 * rk; h.head += Math.sin(t * 15) * 2.8 * rh - 2 * rh; k.y += Math.sin(t * 2.1) * 0.0022; h.y += Math.sin(t * 4.4) * 0.003;
  return { k, h, seh, kb, hb, kx: -14.35 + 1.05 * q, kz: 15.6 + 0.05 * q, kr: (kn ? -0.1 : 0.14) + 0.35 * q, hx: -12.35, hz: 15.5, hr: hn ? 0.05 : -0.16 };
}
const schatten = () => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 24), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 q; void main(){ q = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 q; void main(){ gl_FragColor = vec4(.07, .06, .04, .5 * smoothstep(1., .15, length(q))); }' })); m.rotation.x = -Math.PI / 2; m.scale.set(0.75, 0.9, 1); return m; };
window.bereit = async (name) => {
  await Promise.all([document.fonts.load('80px Titel'), document.fonts.load('700 50px Lese'), document.fonts.load('600 40px Lese')]); e = DREH.bilder[name];
  if (e.zimmer) { zimmer = baueZimmer(e.zimmer, innerWidth, innerHeight); return e.zimmer; }
  w = await createWorld(document.getElementById('c'), { reduced: true }); const sz = w.guests.group.parent; weg = sz.children.slice(3, 9);   // vor dem Zelt, vor dem Feuer, vor dem Menschen
  hund = baueHund(); hund.root.scale.setScalar(GH); katze = baueKatze(); katze.root.scale.setScalar(GK); fl = [schatten(), schatten()]; sz.add(hund.root, katze.root, ...fl);
  Object.assign(w.VIEWS.heim, { pt: undefined }, e.kamera); w.clock(new Date(e.uhr + 'Z').getTime()); w.inner(...e.wetter); w.view('heim'); w.act('stand'); w.guests.show([]);
  w.onFrame(() => {
    const t = e.jetzt ?? e.von, s = spiel(t); weg.forEach((o) => { o.visible = false; }); U.uFire.value = 0; U.uBreath.value = atem(t);
    for (const [o, f, x, z, r] of [[katze.root, fl[0], s.kx, s.kz, s.kr], [hund.root, fl[1], s.hx, s.hz, s.hr]]) { const y = groundAt(x, z); o.position.set(x, y - 0.02, z); o.rotation.y = r; f.position.set(x, y + 0.04, z); f.rotation.z = r; }
    katze.pose(s.k, { t, blinz: s.kb, seh: s.seh }); hund.pose(s.h, { t, blinz: s.hb });
  });
  for (let i = 0; i < 16; i++) w.renderOnce(0.5);
  return [katze, hund].map((o) => { o.head.getWorldPosition(v); return punkt(v).map(Math.round); });
};
window.schuss = (n, vor) => {
  const t = e.von + n / FPS; e.jetzt = t; g.globalAlpha = 1;
  if (zimmer) { zimmer.bild(t, e.von); g.drawImage(zimmer.canvas, 0, 0, B, HO); const r = g.createRadialGradient(B / 2, HO / 2, HO * 0.3, B / 2, HO / 2, HO * 0.62); r.addColorStop(0, 'rgba(12,10,26,0)'); r.addColorStop(1, 'rgba(12,10,26,.42)'); g.fillStyle = r; g.fillRect(0, 0, B, HO); }
  else { w.breathe(atem(t)); w.st.zoom = 1 / (1 + e.zoom * (t - e.von)); w.eye(e.auge && t >= e.auge[0] && t < 73.2 ? 0.5 : 0); if (vor || !n) for (let i = 0; i < 6; i++) w.renderOnce(0.02); w.renderOnce(1 / FPS); g.drawImage(document.getElementById('c'), 0, 0, B, HO); }
  for (const s of DREH.text) if (t >= s.von - 0.05 && t < s.bis && (s.von >= e.von - 0.05 || s.wer === 'E')) (s.wer === 'E' ? brumm : blase)(s, t);
  if (t >= DREH.ende) karte(t); return bild.toDataURL('image/jpeg', 0.95);
};
const punkt = (o) => { const p = w.project(o); return [p.x / innerWidth * B, p.y / innerHeight * HO]; };
function zeilen(s, breit) { const l = ['']; for (const x of s.split(' ')) { const n = `${l.at(-1)} ${x}`.trim(); if (g.measureText(n).width > breit) l.push(x); else l[l.length - 1] = n; } return l; }
// Wie viele Buchstaben schon gesagt sind: jedes Stück ab seinem Zeitpunkt, Wort für Wort
function gesagt(s, t) { let n = 0; const d = t - s.von + 0.1; s.takt.forEach(([a, x]) => { if (d >= a) n += (n ? 1 : 0) + Math.ceil(x.length * Math.min(1, (d - a + 0.05) / Math.max(0.25, x.length * 0.056))); }); return n; }
function blase(s, t) {
  const a = weich((t - s.von + 0.08) * 8) * weich((s.bis - t) * 7), k = 0.88 + 0.12 * a, kz = s.wer === 'K'; g.save(); g.globalAlpha = a; g.textBaseline = 'middle'; g.textAlign = 'center'; g.font = '700 62px Lese'; const l = zeilen(s.en, 780), be = Math.max(...l.map((x) => g.measureText(x).width)); g.font = '600 42px Lese'; const d = zeilen(s.de, 770), br = Math.max(be, ...d.map((x) => g.measureText(x).width)) + 100, ho = l.length * 76 + d.length * 53 + 60;
  let px = B / 2, py = 250 + ho, x = B / 2, y = 235 + ho / 2; if (!zimmer) { const o = kz ? katze : hund; o.head.getWorldPosition(v); v.y += kz ? 0.4 * GK : 0.42 * GH; [px, py] = punkt(v); x = Math.max(60 + br / 2, Math.min(B - 100 - br / 2, px)); y = Math.max(270 + ho / 2, py - 70 - ho / 2); }
  g.translate(px, py); g.scale(k, k); g.translate(-px, -py); g.shadowColor = 'rgba(15,12,10,.4)'; g.shadowBlur = 34; g.shadowOffsetY = 8; g.fillStyle = kz ? '#e6e6ee' : '#f7ead2'; g.beginPath(); g.roundRect(x - br / 2, y - ho / 2, br, ho, 48); g.fill(); g.shadowColor = 'transparent';
  if (!zimmer) { const zx = Math.max(x - br / 2 + 74, Math.min(x + br / 2 - 74, px)); g.beginPath(); g.moveTo(zx - 28, y + ho / 2 - 8); g.lineTo(px, Math.min(py + 6, y + ho / 2 + 62)); g.lineTo(zx + 28, y + ho / 2 - 8); g.fill(); }
  g.fillStyle = kz ? '#5f6076' : '#7a5f4a'; d.forEach((z, i) => g.fillText(z, x, y - ho / 2 + 34 + l.length * 76 + 28 + i * 53)); g.font = '700 62px Lese'; g.fillStyle = kz ? '#22232c' : '#2c221e'; g.textAlign = 'left'; let rest = gesagt(s, t);
  l.forEach((z, i) => { const da = z.length <= rest ? z : z.slice(0, rest).replace(/\S*$/, ''); g.fillText(da, x - g.measureText(z).width / 2, y - ho / 2 + 30 + 38 + i * 76 + 3); rest = Math.max(0, rest - z.length - 1); }); g.restore();
}
function brumm(s, t) {
  const a = weich((t - s.von) * 6) * weich((s.bis - t) * 4), [px, py] = e.fest; g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.translate(px + Math.sin(t * 55) * 3 * a, py + 12 * (1 - a)); g.rotate(-0.04); g.font = `${s.gross}px Titel`; g.lineWidth = 28; g.strokeStyle = 'rgba(38,29,25,.92)'; g.strokeText(s.en, 0, 0); g.fillStyle = '#eab155'; g.fillText(s.en, 0, 0); g.restore();
}
function karte(t) {
  const a = weich((t - DREH.ende) * 1.4); g.save(); g.globalAlpha = a * 0.5; const f = g.createLinearGradient(0, 300, 0, 1250); f.addColorStop(0, 'rgba(28,19,14,1)'); f.addColorStop(1, 'rgba(28,19,14,.35)'); g.fillStyle = f; g.fillRect(0, 0, B, HO); g.globalAlpha = a; g.textAlign = 'center'; g.fillStyle = '#f7ead2'; g.font = '176px Titel'; g.fillText(DREH.karte[0], B / 2, 640); g.font = '600 56px Lese'; g.globalAlpha = weich((t - DREH.ende - 0.6) * 1.4); g.fillText(DREH.karte[1], B / 2, 745); g.font = '600 41px Lese'; g.fillStyle = '#cdb99c'; g.fillText(DREH.karte[2], B / 2, 812); g.restore();
}
