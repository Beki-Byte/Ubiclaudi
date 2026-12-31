// Läuft im Browser: der Baukasten für die kurzen Januar-Reels. Eine Seite, eine Welt, viele Einstellungen nacheinander.
import { createWorld } from '../../src/world/index.js';
import { groundAt } from '../../src/world/land.js';
import { U } from '../../src/world/shared.js';
import * as THREE from 'three';
import { POSTS } from './posts.js';
import { requisite } from './requisiten.js';
import { baueMenschKopf } from '../katze/menschkopf.js';
import { baueZimmer } from '../katze/zimmer.js';
import { baueKueche } from './kueche.js';
import { baueParty, baueBalkon } from '../silvester/szenen.js';
import { zeichneExtra } from './tafeln.js';
import { baueBuehne, baueMensch, baueTuer, baueGespraech } from '../abc/szenen.js';
import { untertitel } from '../abc/tafeln.js';
const ABC_RAUM = { buehne: baueBuehne, mensch: baueMensch, tuer: baueTuer, gespraech: baueGespraech };
import { baueHund, HALTUNG as H, mischH, mesh, pinsel } from '../../src/world/hundmodell.js';
import { POSES } from '../../src/world/camp.js';
import { baueKatze, HALTUNG_K as K } from '../../src/world/katzemodell.js';
const B = 1080, FPS = 25, bild = document.createElement('canvas'), g = bild.getContext('2d'); let HO = 1920;
const weich = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }, um = (t, a, b) => weich((t - a) / (b - a)), v = new THREE.Vector3(), GH = 1.6, GK = 1.75, ATEM = 5.2, atem = (t) => 0.5 - 0.5 * Math.cos(t / ATEM * Math.PI * 2);
let w, post, e, hund, katze, fl = [], weg = [], raum = null, pfote = { value: 0 }, extra = {};
const RUHE = { x: 0, z: 0, r: 0, zu: 0, sx: 0, sy: 0, lauf: 0, hop: 0 };
// Eine Bahn: [[Zeit, Haltung, Dauer], …]. b wechselt die Grundhaltung, alles andere ändert nur, was dasteht.
function bahn(k, t, G) {
  let ziel = { ...RUHE, ...G.sitz }, p = null;
  for (const [a, q, d = 0.35] of k) { const { b, ...rest } = q; ziel = b ? { ...Object.fromEntries(Object.keys(RUHE).map((n) => [n, n === 'zu' || n === 'lauf' ? 0 : ziel[n]])), ...G[b], ...rest } : { ...ziel, ...rest }; p = p ? mischH(p, ziel, um(t, a, a + d)) : ziel; }
  return p;
}
const zwinker = (t, s) => { const r = Math.floor(t / 2.9 + s), a = (r - s) * 2.9 + 0.5 + ((r * 7.31 + s * 3) % 1) * 1.7; return t > a && t < a + 0.18 ? Math.sin((t - a) / 0.18 * Math.PI) : 0; };
const spricht = (t, wer) => { const s = post.text?.find((x) => (x.wer || x.w) === wer && t >= x.a && t < x.a + dauer(x)); return !s ? 0 : s.takt ? Math.max(...s.takt.map(([a, b]) => weich((t - s.a - a) * 12) * weich((s.a + b - t) * 10))) : weich((t - s.a) * 9) * weich((s.a + dauer(s) - t) * 7); }, dauer = (x) => x.takt ? x.takt.at(-1)[1] + 0.05 : Math.min(x.e - x.a - 0.3, 0.3 + x.en.length * 0.056);
function tier(m, p, t, wer) {
  const q = spricht(t, wer); p = { ...p }; p.head += (Math.sin(t * 16) * 2.4 - 1.8) * q; p.y += Math.sin(t * (wer === 'K' ? 2.1 : 4.4)) * 0.0026 + (p.zu > 0.8 ? atem(t) * 0.012 : 0);
  if (p.lauf > 0.01) { const ph = t * 11.5; for (const [n, o] of [['vl', 0], ['hr', 0.25], ['vr', Math.PI], ['hl', Math.PI + 0.25]]) p[n] = [p[n][0] + Math.sin(ph + o) * (wer === 'K' ? 0.09 : 0.15) * p.lauf, Math.max(0, Math.cos(ph + o)) * 0.09 * p.lauf]; p.y += Math.abs(Math.sin(ph)) * 0.022 * p.lauf; }
  const h = p.hop * Math.abs(Math.sin(t * 9)) * 0.12, y = groundAt(p.x, p.z), f = fl[wer === 'K' ? 0 : 1]; m.root.visible = f.visible = true; m.root.position.set(p.x, y - 0.02 + h, p.z); m.root.rotation.y = p.r; f.position.set(p.x, y + 0.04, p.z); f.rotation.z = p.r;
  m.pose(p, { t, blinz: Math.max(p.zu, zwinker(t, wer === 'K' ? 0.4 : 0)), seh: [p.sx, p.sy] });
}
// Der Mensch auf der Wiese: steht, geht (geh 1), setzt sich an ihn (setz 0 bis 1)
function menschPose(m, t) {
  const misch = (a, b, k) => Object.fromEntries(Object.keys(a).map((n) => [n, Array.isArray(a[n]) ? a[n].map((x, i) => x + (b[n][i] - x) * k) : a[n] + (b[n] - a[n]) * k])), k = weich(m.setz || 0), sw = Math.sin(t * 6.2) * (m.geh || 0), steh = { ...POSES.stand, l: [sw * -18 + 4, 6, 14, 0], r: [sw * 18 + 4, 6, 14, 0], lb: [sw * 20, 2, 6 + 22 * Math.max(0, -Math.cos(t * 6.2)) * (m.geh || 0)], rb: [-sw * 20, 2, 6 + 22 * Math.max(0, Math.cos(t * 6.2)) * (m.geh || 0)], nod: m.nod || 0, look: m.look || 0 };
  const p = misch(steh, { ...POSES.lean, nod: 14 }, k); w.person.pose(p, k > 0.98 ? 'ground' : 'stand', atem(t));
}
const schatten = () => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 24), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 q; void main(){ q = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 q; void main(){ gl_FragColor = vec4(.07, .06, .04, .5 * smoothstep(1., .15, length(q))); }' })); m.rotation.x = -Math.PI / 2; m.scale.set(0.75, 0.92, 1); return m; };
async function welt() {
  if (w) return; w = await createWorld(document.getElementById('c'), { reduced: true }); const sz = w.guests.group.parent; weg = sz.children.slice(3, 9);
  hund = baueHund(); hund.root.scale.setScalar(GH); katze = baueKatze(); katze.root.scale.setScalar(GK); fl = [schatten(), schatten()]; sz.add(hund.root, katze.root, ...fl); extra = requisite(sz, groundAt); { let k = null; w.person.root.traverse((o) => { if (o.type === 'Group' && Math.abs(o.position.y - 0.36) < 1e-6) k = o; }); if (!k) throw new Error('Kopf nicht gefunden'); k.children.forEach((o) => { o.visible = false; }); pinsel(); const { kopf, mund } = baueMenschKopf(mesh); mund.scale.set(0.013, 0.004, 0.02); kopf.scale.setScalar(1.75); kopf.position.set(0, 0.24, 0.02); k.add(kopf); }
  sz.children[1].traverse((o) => { if (!o.material?.vertexShader?.includes('vec3 breathe')) return; o.material.uniforms.uPfote = pfote;
    o.material.vertexShader = o.material.vertexShader.replace('uniform vec3 uTwitch;', 'uniform vec3 uTwitch; uniform float uPfote;').replace('* uTwitch.z; return o; }', '* uTwitch.z; { vec3 a = vec3(-4.6, 1.1, 5.2), b = vec3(-7.4, .85, 10.2) - a, q = p - a; float h = clamp(dot(q, b) / dot(b, b), 0., 1.2); float m = smoothstep(.12, .75, h) * smoothstep(2.3, 1.45, length(q - b * min(h, 1.))); o += vec3(2.3, .35 * sin(uPfote * 3.1416), .55) * m * uPfote; } return o; }'); if (!o.material.vertexShader.includes('uPfote * 3.1416')) throw new Error('Pfote nicht gefunden'); o.material.needsUpdate = true; });
  w.guests.show([]); w.view('heim');
  w.onFrame(() => {
    if (!e || raum) return; const t = e.jetzt ?? e.von, mensch = w.person.root; weg.forEach((o) => { o.visible = o === mensch && !!e.mensch; }); mensch.visible = !!e.mensch; if (e.menschAn && e.mensch) { const m = e.menschAn(t); mensch.position.set(m.x, groundAt(m.x, m.z) + (m.y || 0), m.z); mensch.rotation.y = m.r; mensch.scale.setScalar(1.3); menschPose(m, t); }
    U.uFire.value = 0; U.uBreath.value = atem(t); U.uTwitch.value.set(e.ohr ? e.ohr(t) : 0, 0, 0); pfote.value = e.pfote ? (typeof e.pfote === 'function' ? e.pfote(t) : e.pfote) : 0; if (e.schneeGrund !== undefined) U.uSnow.value = e.schneeGrund;
    hund.root.visible = katze.root.visible = fl[0].visible = fl[1].visible = false; if (e.k) tier(katze, bahn(e.k, t, K), t, 'K'); if (e.h) tier(hund, bahn(e.h, t, H), t, 'H'); extra.tick(e, t, { hund, katze });
  });
}
window.stell = async (id, nr) => {
  await Promise.all([document.fonts.load('80px Titel'), document.fonts.load('700 50px Lese'), document.fonts.load('600 40px Lese')]); post = POSTS[id]; HO = post.hoch || 1920; if (bild.height !== HO || bild.width !== B) { bild.width = B; bild.height = HO; } g.imageSmoothingQuality = 'high'; e = post.shots[nr]; e.jetzt = undefined; raum?.frei?.(); raum = null;
  if (e.zimmer) { raum = ABC_RAUM[e.zimmer] ? ABC_RAUM[e.zimmer](innerWidth, innerHeight, e.opt || {}) : e.zimmer === 'party' ? baueParty(innerWidth, innerHeight) : e.zimmer === 'balkon' ? baueBalkon(innerWidth, innerHeight, e.opt || {}) : e.zimmer === 'kueche' ? baueKueche(innerWidth, innerHeight, e.opt || {}) : baueZimmer(e.zimmer, innerWidth, innerHeight, e.opt || {}); return; }
  await welt(); Object.assign(w.VIEWS.heim, { pt: undefined }, e.kamera); w.clock(new Date((e.uhr || post.uhr) + 'Z').getTime()); w.inner(...(e.wetter || post.wetter || [0.72, -0.3])); w.act(e.mensch || 'stand'); w.person.setCoat('#a24c3c'); w.eye(0); w.st.zoom = 1; for (let i = 0; i < 16; i++) w.renderOnce(0.5);
};
window.schuss = (n, vor) => {
  const t = e.von + n / FPS, tt = e.start === undefined ? t : e.start + n / FPS; e.jetzt = tt; g.globalAlpha = 1;   // tt läuft, wenn eine Einstellung aus einem anderen Reel kommt
  if (raum) { raum.bild(tt, e.vonO ?? e.von); g.drawImage(raum.canvas, 0, 0, B, HO); const r = g.createRadialGradient(B / 2, HO / 2, HO * 0.3, B / 2, HO / 2, HO * 0.62); r.addColorStop(0, 'rgba(12,10,26,0)'); r.addColorStop(1, 'rgba(12,10,26,.4)'); g.fillStyle = r; g.fillRect(0, 0, B, HO); }
  else { if (e.uhrLauf) w.clock(new Date((e.uhr || post.uhr) + 'Z').getTime() + e.uhrLauf(tt) * 60000); w.breathe(atem(tt)); w.st.zoom = 1 / (1 + (e.zoom ?? 0.01) * (t - e.von)); w.eye(e.auge && t >= e.auge[0] && t < e.auge[1] ? e.auge[2] || 0.5 : 0); if (post.folge) w.inner(...(e.wetter || post.wetter || [0.72, -0.3])); if (vor || !n) for (let i = 0; i < 6; i++) w.renderOnce(0.02); w.renderOnce(1 / FPS); g.drawImage(document.getElementById('c'), 0, 0, B, HO); }
  if (e.schnee) flocken(t, e.schnee); if (e.regen) regen(t); if (e.dunkel) { g.fillStyle = `rgba(14,12,28,${e.dunkel})`; g.fillRect(0, 0, B, HO); }
  for (const x of post.extra || []) if (t >= x.a - (x.voll ? 1e-4 : 0.05) && t < x.e - (x.dran ? 1e-4 : 0)) { g.save(); zeichneExtra(g, x, t, { B, HO, um, weich, kopf, raum }); g.restore(); }
  for (const s of post.text || []) if (t >= s.a - 0.05 && t < s.e) ({ T: titel, E: brumm, H: blase, K: blase, X: () => {}, U: (q, z) => untertitel(g, q, z, { B, weich, zeilen }) }[s.w])(s, t);
  if (post.folge && t >= post.folge[2]) karte(t);
  const aus = Math.min(1, um(t, post.lang - 0.25, post.lang - 0.02)) * (post.aus || 0); if (aus) { g.fillStyle = `rgba(20,15,20,${aus})`; g.fillRect(0, 0, B, HO); }
  return bild.toDataURL('image/jpeg', 0.95);
};
function karte(t) {
  const [en, de, ab] = post.folge, a = weich((t - ab) * 1.8); g.save(); g.globalAlpha = a * 0.5; const f = g.createLinearGradient(0, 300, 0, 1250); f.addColorStop(0, 'rgba(28,19,14,1)'); f.addColorStop(1, 'rgba(28,19,14,.35)'); g.fillStyle = f; g.fillRect(0, 0, B, HO); g.globalAlpha = a; g.textAlign = 'center'; g.fillStyle = '#f7ead2'; g.font = '176px Titel'; g.fillText('Lean On', B / 2, 640); g.font = '600 56px Lese'; g.globalAlpha = weich((t - ab - 0.4) * 1.8); g.fillText(en, B / 2, 745); g.font = '600 41px Lese'; g.fillStyle = '#cdb99c'; g.fillText(de, B / 2, 812); g.restore();
}
const Z = (i, k) => { const x = Math.sin(i * k + 1.7) * 43758.5453; return x - Math.floor(x); };
function regen(t) { g.save(); g.lineCap = 'round'; for (let i = 0; i < 190; i++) { const n = Z(i, 39.42), l = 34 + n * n * 120, y = ((Z(i, 78.23) + t * (1.5 + n * 1.3)) % 1.15 - 0.1) * HO, x = ((Z(i, 12.99) - y / HO * 0.07 + 1) % 1) * (B + 60) - 30; g.globalAlpha = 0.1 + n * n * 0.22; g.strokeStyle = '#dfe7ea'; g.lineWidth = 1.4 + n * n * 2.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x - l * 0.04, y + l); g.stroke(); } g.restore(); }
function flocken(t, viel) { g.save(); g.fillStyle = '#fffaf0'; for (let i = 0; i < 130 * viel; i++) { const n = Z(i, 39.42), y = ((Z(i, 78.23) + t * (0.055 + n * 0.09)) % 1.06 - 0.03) * HO, x = ((Z(i, 12.99) + Math.sin(t * 0.7 + i) * 0.018 + 1) % 1) * B; g.globalAlpha = 0.35 + n * 0.5; g.beginPath(); g.arc(x, y, 2.4 + n * n * 9, 0, 7); g.fill(); } g.restore(); }
const punkt = (o) => { const p = w.project(o); return [p.x / innerWidth * B, p.y / innerHeight * HO]; };
function kopf(wer) { if (raum) return raum.kopf ? raum.kopf(B, HO) : [B / 2, HO / 2]; const kz = wer === 'K', o = kz ? katze : hund; o.head.getWorldPosition(v); v.y += kz ? 0.4 * GK : 0.42 * GH; return punkt(v); }
function zeilen(s, breit) { const l = ['']; for (const x of s.split(' ')) { const n = `${l.at(-1)} ${x}`.trim(); if (g.measureText(n).width > breit) l.push(x); else l[l.length - 1] = n; } return l; }
function blase(s, t) {
  const a = weich((t - s.a + 0.08) * 8) * weich((s.e - t) * 7), k = 0.88 + 0.12 * a, kz = s.w === 'K'; g.save(); g.globalAlpha = a; g.textBaseline = 'middle'; g.textAlign = 'center'; g.font = '700 64px Lese'; const l = zeilen(s.en, 760), be = Math.max(...l.map((x) => g.measureText(x).width)); g.font = '600 42px Lese'; const d = zeilen(s.de, 760), br = Math.max(be, ...d.map((x) => g.measureText(x).width)) + 100, ho = l.length * 78 + d.length * 53 + 60;
  let [px, py] = s.at || kopf(s.w); const x = Math.max(50 + br / 2, Math.min(B - 90 - br / 2, px)), y = s.unten ? py + 70 + ho / 2 : Math.max(280 + ho / 2, py - 70 - ho / 2);
  g.translate(px, py); g.scale(k, k); g.translate(-px, -py); g.shadowColor = 'rgba(15,12,10,.4)'; g.shadowBlur = 34; g.shadowOffsetY = 8; g.fillStyle = kz ? '#e6e6ee' : '#f7ead2'; g.beginPath(); g.roundRect(x - br / 2, y - ho / 2, br, ho, 48); g.fill(); g.shadowColor = 'transparent';
  const zx = Math.max(x - br / 2 + 74, Math.min(x + br / 2 - 74, px)); const u = s.unten ? -1 : 1; g.beginPath(); g.moveTo(zx - 28, y + u * (ho / 2 - 8)); g.lineTo(px, s.unten ? Math.max(py - 6, y - ho / 2 - 62) : Math.min(py + 6, y + ho / 2 + 62)); g.lineTo(zx + 28, y + u * (ho / 2 - 8)); g.fill();
  g.fillStyle = kz ? '#5f6076' : '#7a5f4a'; d.forEach((z, i) => g.fillText(z, x, y - ho / 2 + 34 + l.length * 78 + 28 + i * 53)); g.font = '700 64px Lese'; g.fillStyle = kz ? '#22232c' : '#2c221e'; g.textAlign = 'left'; let rest = s.takt ? s.takt.reduce((n, [a, b, x]) => n + (t - s.a >= a - 0.06 ? Math.ceil((x.length + 1) * Math.min(1, (t - s.a - a + 0.14) / Math.max(0.2, (b - a) * 0.9))) : 0), 0) : Math.ceil(s.en.length * Math.min(1, (t - s.a + 0.1) / Math.max(0.2, dauer(s))));
  l.forEach((z, i) => { const da = z.length <= rest ? z : z.slice(0, rest).replace(/\S*$/, ''); g.fillText(da, x - g.measureText(z).width / 2, y - ho / 2 + 30 + 39 + i * 78 + 3); rest = Math.max(0, rest - z.length - 1); }); g.restore();
}
// Großer Text oben, auch über mehrere Zeilen
function titel(s, t) {
  const a = (s.a <= 0 ? 1 : weich((t - s.a) * 5)) * weich((s.e - t) * 5); g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; let gr = s.gr || 112; g.font = `${gr}px Titel`; const l = s.en.split('|'); gr = Math.min(gr, ...l.map((z) => gr * 930 / g.measureText(z).width)); let y = (s.y || 400) + 16 * (1 - a);
  g.font = `${gr}px Titel`; g.lineWidth = gr * 0.17; g.strokeStyle = 'rgba(42,31,28,.93)'; l.forEach((z, i) => g.strokeText(z, B / 2, y + i * gr * 1.08)); g.fillStyle = s.farbe || '#fff3da'; l.forEach((z, i) => g.fillText(z, B / 2, y + i * gr * 1.08)); y += (l.length - 1) * gr * 1.08 + gr * 0.6 + 42; if (s.de) { g.font = '600 46px Lese'; g.lineWidth = 13; const d = s.de.split('|').flatMap((z) => zeilen(z, 900)); d.forEach((z, i) => { g.strokeText(z, B / 2, y + i * 56); }); g.fillStyle = '#f0dcb8'; d.forEach((z, i) => g.fillText(z, B / 2, y + i * 56)); } g.restore();
}
function brumm(s, t) {
  const a = weich((t - s.a) * 6) * weich((s.e - t) * 4), [px, py] = s.at || [540, 420]; g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.translate(px + Math.sin(t * 55) * 3 * a, py + 12 * (1 - a)); g.rotate(-0.04); g.font = `${s.gr || 200}px Titel`; g.lineWidth = 28; g.strokeStyle = 'rgba(38,29,25,.92)'; g.strokeText(s.en, 0, 0); g.fillStyle = '#eab155'; g.fillText(s.en, 0, 0);
  if (s.sinn) { const b = weich((t - s.a - 0.5) * 4); g.globalAlpha = a * b; g.rotate(0.04); g.font = '600 56px Lese'; g.lineWidth = 15; g.strokeText(s.sinn, 0, 150); g.fillStyle = '#fff3da'; g.fillText(s.sinn, 0, 150); g.font = '600 44px Lese'; g.strokeText(s.de, 0, 214); g.fillStyle = '#f0dcb8'; g.fillText(s.de, 0, 214); } g.restore();
}
