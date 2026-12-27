import * as THREE from 'three';
import { U, G, merge, propMaterial } from './shared.js';
import { groundAt } from './land.js';
import { CAMP } from './camp.js';
const PI = Math.PI;
const mesh = (parts, o) => new THREE.Mesh(merge(parts), propMaterial(o));

const bird = (c) => mesh([
  { geo: G.ball(10), color: c, at: [0, 0.16, 0], scale: [0.13, 0.13, 0.17] }, { geo: G.ball(10), color: '#6b4a38', at: [0, 0.3, 0.1], scale: [0.09, 0.085, 0.09] },
  { geo: G.cone(6), color: '#d99b4a', at: [0, 0.29, 0.21], rot: [PI / 2, 0, 0], scale: [0.025, 0.07, 0.025] }, { geo: G.box(), color: '#5a4032', at: [0, 0.2, -0.2], rot: [-0.4, 0, 0], scale: [0.07, 0.02, 0.18] },
  { geo: G.ball(6), color: '#1d1715', at: [0.06, 0.32, 0.16], scale: 0.013 }, { geo: G.ball(6), color: '#1d1715', at: [-0.06, 0.32, 0.16], scale: 0.013 },
]);
const hare = () => mesh([
  { geo: G.ball(14), color: '#a58561', at: [0, 0.33, -0.06], rot: [-0.3, 0, 0], scale: [0.24, 0.3, 0.33] }, { geo: G.ball(12), color: '#a98a66', at: [0, 0.66, 0.2], scale: [0.16, 0.16, 0.2] },
  { geo: G.caps(0.045, 0.32), color: '#9a7a58', at: [0.07, 0.98, 0.1], rot: [-0.25, 0, -0.12] }, { geo: G.caps(0.045, 0.32), color: '#9a7a58', at: [-0.07, 0.98, 0.1], rot: [-0.35, 0, 0.16] },
  { geo: G.ball(8), color: '#efe3cc', at: [0, 0.28, -0.4], scale: 0.1 }, { geo: G.caps(0.05, 0.18), color: '#a58561', at: [0.09, 0.14, 0.18] }, { geo: G.caps(0.05, 0.18), color: '#a58561', at: [-0.09, 0.14, 0.18] },
  { geo: G.ball(6), color: '#1d1715', at: [0.12, 0.7, 0.3], scale: 0.025 }, { geo: G.ball(6), color: '#1d1715', at: [-0.12, 0.7, 0.3], scale: 0.025 },
]);
const sheep = (dark) => {
  const w = dark ? '#5b5048' : '#eadfca', p = [];
  for (let i = 0; i < 16; i++) { const a = i * 2.4, y = 1 - (i / 15) * 1.6; const r = Math.sqrt(Math.max(0, 1 - y * y)); p.push({ geo: G.ball(9), color: w, at: [Math.cos(a) * r * 0.36, 0.78 + y * 0.28, Math.sin(a) * r * 0.52], scale: 0.25 }); }
  p.push({ geo: G.ball(10), color: '#4a3d36', at: [0, 0.98, 0.72], rot: [0.5, 0, 0], scale: [0.14, 0.15, 0.21] }, { geo: G.ball(8), color: w, at: [0, 1.12, 0.62], scale: 0.14 });
  for (const s of [1, -1]) { p.push({ geo: G.ball(8), color: '#4a3d36', at: [s * 0.18, 1.02, 0.66], rot: [0, 0, s * 0.5], scale: [0.1, 0.035, 0.05] }); for (const z of [0.3, -0.3]) p.push({ geo: G.cyl(0.045, 0.04, 6), color: '#4a3d36', at: [s * 0.18, 0.2, z], scale: [1, 0.42, 1] }); }
  return mesh(p);
};
const hedgehog = () => {
  const p = [{ geo: G.ball(12), color: '#5c4636', at: [0, 0.17, 0], scale: [0.2, 0.18, 0.25] }, { geo: G.ball(10), color: '#c9a67c', at: [0, 0.12, 0.2], scale: [0.1, 0.09, 0.14] }, { geo: G.ball(6), color: '#1d1715', at: [0, 0.13, 0.34], scale: 0.028 }];
  for (let i = 0; i < 70; i++) { const a = i * 2.399, y = i / 70; const r = Math.sqrt(1 - y * y); const n = [Math.cos(a) * r, y, Math.sin(a) * r - 0.15]; if (n[2] > 0.62) continue; p.push({ geo: G.cone(4), color: i % 3 ? '#4d392c' : '#8d7355', at: [n[0] * 0.21, 0.16 + n[1] * 0.18, n[2] * 0.25], rot: [Math.atan2(Math.hypot(n[0], n[2]), n[1]) * (n[2] >= 0 ? 1 : -1) * Math.abs(n[2] / (r || 1)), 0, -n[0] * 1.2], scale: [0.02, 0.12, 0.02] }); }
  return mesh(p);
};
const owl = () => mesh([
  { geo: G.ball(14), color: '#8a6d52', at: [0, 0.32, 0], scale: [0.2, 0.3, 0.19] }, { geo: G.ball(12), color: '#d8c3a0', at: [0, 0.28, 0.07], scale: [0.14, 0.22, 0.14] }, { geo: G.ball(14), color: '#94765a', at: [0, 0.64, 0.02], scale: [0.21, 0.18, 0.18] },
  ...[1, -1].flatMap((s) => [{ geo: G.ball(12), color: '#efe2c4', at: [s * 0.085, 0.66, 0.14], scale: [0.085, 0.085, 0.05] }, { geo: G.ball(8), color: '#231a15', at: [s * 0.08, 0.66, 0.185], scale: 0.035 }, { geo: G.cone(5), color: '#7a5f48', at: [s * 0.14, 0.82, 0.02], rot: [0, 0, -s * 0.4], scale: [0.05, 0.14, 0.05] }, { geo: G.ball(10), color: '#765a43', at: [s * 0.19, 0.32, -0.02], rot: [0, 0, s * 0.12], scale: [0.06, 0.24, 0.14] }]),
  { geo: G.cone(5), color: '#d99b4a', at: [0, 0.6, 0.2], rot: [PI * 0.8, 0, 0], scale: [0.03, 0.08, 0.03] },
]);
const horse = () => {
  const c = '#8b6342', d = '#3f2e25';
  const p = [{ geo: G.ball(16), color: c, at: [0, 1.72, 0], scale: [0.46, 0.5, 0.98] }, { geo: G.caps(0.27, 0.75), color: c, at: [0, 1.75, 1.18], rot: [1.25, 0, 0] }, { geo: G.caps(0.19, 0.42), color: c, at: [0, 1.18, 1.78], rot: [0.35, 0, 0] }, { geo: G.ball(10), color: '#caa57e', at: [0, 0.9, 1.7], scale: [0.16, 0.18, 0.16] }];
  for (let i = 0; i < 7; i++) p.push({ geo: G.ball(7), color: d, at: [0.05 * (i % 2 ? 1 : -1), 2.18 - i * 0.12, 0.72 + i * 0.15], scale: [0.1, 0.16, 0.13] });
  for (const s of [1, -1]) { p.push({ geo: G.cone(6), color: c, at: [s * 0.12, 1.62, 1.72], rot: [0.5, 0, -s * 0.2], scale: [0.06, 0.2, 0.05] }); for (const z of [0.62, -0.68]) p.push({ geo: G.cyl(0.13, 0.085, 8), color: c, at: [s * 0.24, 0.82, z], scale: [1, 1.2, 1] }, { geo: G.cyl(0.095, 0.12, 8), color: d, at: [s * 0.24, 0.12, z], scale: [1, 0.25, 1] }); }
  p.push({ geo: G.caps(0.1, 0.95), color: d, at: [0, 1.3, -1.12], rot: [0.16, 0, 0] });
  return mesh(p);
};

export function buildGuests(spots) {
  const g = new THREE.Group();
  const reg = {};
  const put = (m, x, z, ry = 0, s = 1) => { m.position.set(x, groundAt(x, z), z); m.rotation.y = ry; m.scale.setScalar(s); return m; };
  const add = (id, objs, tick, anchor) => { const h = new THREE.Group(); objs.forEach((o) => h.add(o)); h.visible = false; g.add(h); reg[id] = { h, tick, objs, anchor: anchor || objs[0] }; };

  const back = spots.filter((s) => s.n[1] > 0.88).sort((a, b) => b.p[1] - a.p[1]);
  const seat = [back[4] || spots[0], back[Math.floor(back.length * 0.5)] || spots[1], back[Math.floor(back.length * 0.85)] || spots[2]];
  const birds = seat.map((s, i) => { const b = bird(['#a88660', '#94765a', '#b0906c'][i]); b.position.set(s.p[0], s.p[1] + 0.55, s.p[2]); b.rotation.y = [0.6, -0.7, 0.2][i]; b.scale.setScalar(1.9); b.userData = { y: s.p[1] + 0.55, w: s.w, r: b.rotation.y }; return b; });
  add('spatzen', birds, (t) => birds.forEach((b, i) => { const k = (t * 0.45 + i * 2.1) % 7; const hop = k < 0.4 ? Math.sin((k / 0.4) * PI) * 0.3 : 0; b.position.y = b.userData.y + b.userData.w * 0.65 * U.uBreath.value + hop; b.rotation.y = b.userData.r + Math.round(Math.sin(t * 0.35 + i * 2)) * 0.7; }));
  const h = put(hare(), -8.4, 15.6, 0.7, 1.15);
  add('hase', [h], (t) => { h.scale.y = 1.15 * (1 + Math.sin(t * 5) * 0.008); h.rotation.y = 0.7 + Math.sin(t * 0.21) * 0.35; });
  const sh = [[-19, -9, 1.9], [-22.5, -12, 0.6], [-16.4, -14, 2.6], [-25.5, -8, 1.2]].map(([x, z, r], i) => put(sheep(i === 3), x, z, r, 1.45));
  add('schafe', sh, (t) => sh.forEach((s, i) => { s.rotation.x = Math.max(0, Math.sin(t * 0.23 + i * 1.9)) * 0.16; }));
  const ig = put(hedgehog(), 6.6, 19.4, -0.5, 1.25);
  add('igel', [ig], (t) => { ig.position.x = 6.6 + Math.sin(t * 0.09) * 0.8; ig.rotation.y = Math.cos(t * 0.09) > 0 ? 1.1 : -1.3; });
  // Wimpel vom Zelt zu einem Pfahl
  const flags = [{ geo: G.cyl(0.05, 0.06, 7), color: '#6b4c33', at: [15.2, 1.4, 14.6], scale: [1, 2.8, 1] }];
  const A = new THREE.Vector3(CAMP.tent[0] + 0.4, 3.05, CAMP.tent[2]), B = new THREE.Vector3(15.2, 2.75, 14.6);
  const fc = ['#a3483a', '#d9a850', '#5d7a80', '#e6d8bd', '#6d7a48'];
  for (let i = 1; i < 12; i++) { const k = i / 12; const q = A.clone().lerp(B, k); q.y -= Math.sin(k * PI) * 0.6; flags.push({ geo: G.cone(3), color: fc[i % 5], at: [q.x, q.y - 0.17, q.z], rot: [PI, 0.3, 0], scale: [0.16, 0.34, 0.025] }); }
  for (let i = 0; i < 12; i++) { const f = (k) => { const q = A.clone().lerp(B, k); q.y -= Math.sin(k * PI) * 0.6; return q; }; const a = f(i / 12), b = f((i + 1) / 12), m = a.clone().add(b).multiplyScalar(0.5), d = b.clone().sub(a); flags.push({ geo: G.cyl(0.012, 0.012, 4), color: '#4a3a30', at: m.toArray(), rot: [0, 0, Math.atan2(d.y, d.x) - PI / 2], scale: [1, d.length(), 1] }); }
  const fl = mesh(flags, { double: true });
  const fa = new THREE.Object3D(); fa.position.set(13, 2.4, 15.4);
  add('wimpel', [fl, fa], null, fa);
  const ow = owl(); ow.position.set(CAMP.tent[0] - 0.42, 2.92, CAMP.tent[2] + 0.2); ow.scale.setScalar(1.25);
  add('eule', [ow], (t) => { ow.rotation.y = -0.2 + Math.round(Math.sin(t * 0.18) * 1.4) * 0.5; });
  const ho = put(horse(), 22, -11, -1.9, 1.35);
  add('pferd', [ho], (t) => { ho.rotation.x = Math.sin(t * 0.12) * 0.02; });
  const nb = new THREE.Group();
  nb.add(mesh([{ geo: G.cyl(2.2, 2.3, 16), color: '#d8c9ad', at: [0, 0.8, 0], scale: [1, 1.6, 1] }, { geo: G.cone(16), color: '#c3ad88', at: [0, 2.1, 0], scale: [2.45, 1.1, 2.45] }]), mesh([{ geo: G.ball(10), color: '#ffca74', at: [0.4, 0.9, 2.25], scale: [0.5, 0.6, 0.1] }], { glow: 1 }));
  put(nb, 31, -38, -0.3, 1.2);
  const gl = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([0.4, 1, 2.6], 3)), glowMat('#ffbe66', 5));
  nb.add(gl);
  add('nachbar', [nb]);
  const ba = new THREE.Group();
  const gore = [];
  for (let i = 0; i < 12; i++) gore.push({ geo: new THREE.SphereGeometry(1, 3, 12, (i / 12) * PI * 2, PI / 6), color: ['#b0523f', '#e3c07a', '#5e7d84'][i % 3], at: [0, 3.2, 0], scale: [2.1, 2.4, 2.1] });
  gore.push({ geo: G.cyl(1.05, 0.42, 12, true), color: '#b0523f', at: [0, 1.05, 0], scale: [1, 0.8, 1] }, { geo: G.box(), color: '#80593a', at: [0, -0.35, 0], scale: [0.72, 0.55, 0.72] });
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) gore.push({ geo: G.cyl(0.02, 0.02, 4), color: '#5a4030', at: [x * 0.36, 0.3, z * 0.36], scale: [1, 0.9, 1] });
  ba.add(mesh(gore, { double: true, glow: 0.35 })); ba.scale.setScalar(1.5);
  add('ballon', [ba], (t) => { const k = ((t * 0.004 + 0.35) % 1) * 2 - 1; ba.position.set(k * 62, 25 + Math.sin(t * 0.13) * 0.8, -62); ba.rotation.y = t * 0.03; });

  return {
    group: g, reg,
    show(ids) { for (const id in reg) reg[id].h.visible = ids.includes(id); },
    tick(t) { for (const id in reg) if (reg[id].h.visible) reg[id].tick?.(t); },
    // Nächster Gast zu einem Bildschirmpunkt
    pick(project, x, y) {
      let best = null, bd = 44;
      const v = new THREE.Vector3();
      for (const id in reg) { if (!reg[id].h.visible) continue; for (const o of reg[id].objs) { if (o.isMesh || o.isGroup || o.isObject3D) { o.getWorldPosition(v); if (o === reg.wimpel?.objs[0]) continue; v.y += 0.5; const s = project(v); const d = Math.hypot(s.x - x, s.y - y); if (s.z < 1 && d < bd) { bd = d; best = id; } } } }
      return best;
    },
  };
}

export function glowMat(color, size) {
  return new THREE.ShaderMaterial({
    uniforms: { uNight: U.uNight, uC: { value: new THREE.Color(color).convertLinearToSRGB() }, uS: { value: size }, uScale: glowScale },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'uniform float uS, uScale; void main(){ vec4 v = modelViewMatrix * vec4(position,1.); gl_Position = projectionMatrix * v; gl_PointSize = uS * uScale / -v.z; }',
    fragmentShader: 'uniform vec3 uC; uniform float uNight; void main(){ float d = length(gl_PointCoord - .5) * 2.; float a = pow(max(0., 1. - d), 2.2) * uNight; gl_FragColor = vec4(uC * a, a); }',
  });
}
export const glowScale = { value: 800 };
