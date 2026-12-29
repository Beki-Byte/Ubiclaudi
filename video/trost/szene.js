// Läuft im Browser: spielt „Trost“ Bild für Bild ab, mit Text oben.
import { createWorld } from '../../src/world/index.js';
import { groundAt } from '../../src/world/land.js';
import { U } from '../../src/world/shared.js';
import * as THREE from 'three';
import { DREH } from './drehbuch.js';
import { baueHund, HALTUNG as H, mischH } from '../../src/world/hundmodell.js';
const B = 1080, HO = 1920, FPS = 25, GR = 1.6, bild = Object.assign(document.createElement('canvas'), { width: B, height: HO }), g = bild.getContext('2d'); g.imageSmoothingQuality = 'high';
const weich = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }, um = (t, a, b) => weich((t - a) / (b - a));
const atem = (t) => 0.5 - 0.5 * Math.cos((t / DREH.atem) * Math.PI * 2);   // er und der Hund atmen im selben Takt
let w, e, hund, fleck, weg = [];

// Der Hund liegt an der Pfote. Alles hängt nur an der Zeit, damit jede Einstellung für sich gerechnet werden kann.
function spiel(t) {
  const ruh = { ...H.lieg, y: 0.165, neck: 70, head: 16, yaw: 16, roll: 10, tail: 96, wag: 0, ohr: 0.35, braue: 0.1 }, wach = { ...H.lieg, neck: 34, head: 2, tail: 96, wag: 0.12, ohr: 0.1, braue: 0.15 };
  let ry = 0.85, p, blinz;
  if (t < 8) { p = mischH(wach, ruh, um(t, 4.3, 6.1)); p.yaw += Math.sin(um(t, 4.9, 6.6) * Math.PI) * 9; p.roll = (p.roll || 0) + Math.sin(um(t, 4.6, 6.4) * Math.PI) * 5; blinz = um(t, 5.2, 6.2); }
  else if (t < 11) { p = mischH({ ...ruh, yaw: -30, roll: 0 }, { ...wach, neck: 34, head: 7, yaw: -48, roll: 13, wag: 0.4, ohr: -0.1 }, um(t, 8.2, 9.1)); p = mischH(p, { ...p, roll: 3, ohr: -0.35 }, um(t, 9.8, 10.4)); const b = (a) => (t > a && t < a + 0.2 ? Math.sin(((t - a) / 0.2) * Math.PI) : 0); blinz = Math.max(1 - um(t, 8.25, 8.8), b(9.35), b(10.55)); }
  else { p = ruh; blinz = 1; }
  p = { ...p, y: p.y + atem(t) * 0.014, neck: p.neck - atem(t) * 1.6 }; return { x: -9.05, z: 12.75, ry, p, blinz };
}
window.bereit = async (name) => {
  await Promise.all([document.fonts.load('80px Titel'), document.fonts.load('600 40px Lese')]);
  w = await createWorld(document.getElementById('c'), { reduced: true }); e = DREH.bilder[name]; const sz = w.guests.group.parent; weg = sz.children.slice(3, 9);   // vor dem Zelt, vor dem Feuer, vor dem Menschen
  hund = baueHund(); hund.root.scale.setScalar(GR); sz.add(hund.root); fleck = new THREE.Mesh(new THREE.CircleGeometry(1, 24), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 q; void main(){ q = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 q; void main(){ gl_FragColor = vec4(.07, .06, .04, .5 * smoothstep(1., .15, length(q))); }' })); fleck.rotation.x = -Math.PI / 2; fleck.scale.set(0.75, 0.95, 1); sz.add(fleck);
  sz.children[1].traverse((o) => { if (!o.material?.vertexShader?.includes('vec3 breathe')) return;                       // die Pfote liegt schon zur Seite, wie am Ende von Folge 1
    o.material.vertexShader = o.material.vertexShader.replace('* uTwitch.z; return o; }', '* uTwitch.z; { vec3 a = vec3(-4.6, 1.1, 5.2), b = vec3(-7.4, .85, 10.2) - a, q = p - a; float h = clamp(dot(q, b) / dot(b, b), 0., 1.2); o += vec3(1.45, 0., 1.5) * smoothstep(.12, .75, h) * smoothstep(2.3, 1.45, length(q - b * min(h, 1.))); } return o; }'); if (!o.material.vertexShader.includes('vec3(1.45, 0., 1.5)')) throw new Error('Pfote nicht gefunden'); o.material.needsUpdate = true; });
  Object.assign(w.VIEWS.heim, { pt: undefined }, e.kamera); w.clock(new Date(e.uhr + 'Z').getTime()); w.inner(...e.wetter); w.view('heim'); w.act('stand'); w.guests.show([]);
  w.onFrame(() => { const t = e.jetzt ?? e.von, s = spiel(t); weg.forEach((o) => { o.visible = false; }); U.uFire.value = 0; U.uBreath.value = atem(t); hund.root.position.set(s.x, groundAt(s.x, s.z) - 0.02, s.z); hund.root.rotation.y = s.ry; fleck.position.set(s.x, groundAt(s.x, s.z) + 0.04, s.z); fleck.rotation.z = s.ry; hund.pose(s.p, { t, blinz: s.blinz }); });
  for (let i = 0; i < 16; i++) w.renderOnce(0.5);
  return ['nose', 'head', 'crown'].map((n) => w.anchor[n].toArray().map((x) => +x.toFixed(1)));
};
window.schuss = (n, vor) => {
  const t = e.von + n / FPS; e.jetzt = t; w.breathe(atem(t)); w.st.zoom = 1 / (1 + e.zoom * (t - e.von)); w.eye(0); if (vor || !n) for (let i = 0; i < 6; i++) w.renderOnce(0.02);
  w.renderOnce(1 / FPS); g.globalAlpha = 1; g.drawImage(document.getElementById('c'), 0, 0, B, HO); const s = DREH.text.find((x) => t >= x.von && t < x.bis); if (s) schrift(s, t); return bild.toDataURL('image/jpeg', 0.95);
};
function schrift(s, t) {
  const a = weich((t - s.von) * 2.2) * weich((s.bis - t) * 4), y = 400 + 14 * (1 - weich((t - s.von) * 2.2)); g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  let gr = 116; g.font = `${gr}px Titel`; gr = Math.min(gr, gr * 900 / g.measureText(s.en).width); g.font = `${gr}px Titel`; g.shadowColor = 'rgba(28,18,12,.75)'; g.shadowBlur = 34; g.shadowOffsetY = 6; g.lineWidth = 16; g.strokeStyle = 'rgba(48,31,22,.8)'; g.strokeText(s.en, B / 2, y); g.shadowColor = 'transparent'; g.fillStyle = '#fbf1de'; g.fillText(s.en, B / 2, y);
  g.font = '600 48px Lese'; g.lineWidth = 12; g.strokeText(s.de, B / 2, y + gr * 0.62 + 40); g.fillStyle = '#f0dcb8'; g.fillText(s.de, B / 2, y + gr * 0.62 + 40); g.restore();
}
