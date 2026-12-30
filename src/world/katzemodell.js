// Die Katze: rund, weich, blaugrau, eine weiße Pfote. Große Augen, halb zu, weil sie so tut, als wäre ihr alles egal.
import * as THREE from 'three';
import { G } from './shared.js';
import { mesh, fell, misch, pinsel } from './hundmodell.js';
const L = 0.15, GRAU = '#878c9c', DUNKEL = '#6b7081', HELL = '#b4b8c4', WEISS = '#f4f0e8', rad = Math.PI / 180;
export const HALTUNG_K = {
  steh: { y: 0.36, pitch: 0, neck: 20, head: 0, yaw: 0, roll: 0, vl: [0.15, 0], vr: [0.15, 0], hl: [-0.16, 0], hr: [-0.15, 0], ohr: 0, tail: -30, ring: 0.2, wag: 0, lid: 0.3 },
  sitz: { y: 0.27, pitch: -46, neck: 0, head: 0, yaw: 0, roll: 0, vl: [0.165, 0], vr: [0.18, 0], hl: [0.12, 0], hr: [0.13, 0], ohr: 0, tail: 38, ring: 1, wag: 0, lid: 0.3 },
  lieg: { y: 0.15, pitch: 0, neck: 26, head: 8, yaw: 0, roll: 0, vl: [0.3, 0.01], vr: [0.28, 0.01], hl: [0.0, 0], hr: [0.01, 0], ohr: 0, tail: 70, ring: 1, wag: 0, lid: 0.5 },
};
export function baueKatze({ straehnen = 4.2, material = null } = {}) {
  pinsel({ saat: 23, straehnen, u: '#5d6272', l: '#c3c7d2', s: '#666b7c', material, zaus: 0.35 });
  const root = new THREE.Group(), body = new THREE.Group(), neck = new THREE.Group(), head = new THREE.Group(); root.add(body);
  const leib = (k) => (k[1] > 0.6 ? misch(GRAU, DUNKEL, 0.5) : k[1] < -0.35 ? HELL : GRAU), brust = (k) => (k[2] > 0.35 && k[1] < 0.4 ? misch(HELL, WEISS, 0.45) : leib(k));
  body.add(mesh([...fell([0, 0, 0.1], [0.135, 0.145, 0.16], 230, 0.05, [0, -0.4, -0.8], brust, 0.017), ...fell([0, -0.005, -0.06], [0.158, 0.16, 0.19], 270, 0.05, [0, -0.4, -0.8], leib, 0.017)]));
  neck.position.set(0, 0.06, 0.17); neck.add(mesh(fell([0, 0.03, 0], [0.105, 0.09, 0.1], 130, 0.05, [0, -0.95, -0.1], (k) => (k[2] > 0.3 ? misch(HELL, WEISS, 0.45) : GRAU), 0.016))); body.add(neck);
  head.position.set(0, 0.125, 0.03); head.scale.setScalar(1.5); neck.add(head);
  const frei = ([x, y, z]) => THREE.MathUtils.smoothstep(Math.min(...[1, -1].map((s) => Math.hypot(x - s * 0.06, y - 0.05, z - 0.11))), 0.055, 0.12);
  head.add(mesh([...fell([0, 0.05, 0], [0.152, 0.122, 0.128], 330, 0.03, [0, 0.12, -0.95], (k) => (k[1] < -0.4 ? HELL : k[1] > 0.7 ? misch(GRAU, DUNKEL, 0.4) : GRAU), 0.014, frei),
    { geo: G.ball(18), color: misch(HELL, WEISS, 0.7), at: [0, 0.0, 0.106], scale: [0.052, 0.034, 0.034] },
    ...[1, -1].map((s) => ({ geo: G.ball(16), color: misch(HELL, WEISS, 0.8), at: [s * 0.021, 0.002, 0.119], scale: [0.029, 0.023, 0.023] })),
    { geo: G.ball(12), color: '#d98d8d', at: [0, 0.021, 0.14], scale: [0.0135, 0.0088, 0.008] },
    ...[1, -1].map((s) => ({ geo: new THREE.TorusGeometry(0.0115, 0.0019, 6, 14, Math.PI), color: '#59485a', at: [s * 0.0113, 0.0035, 0.1405], rot: [0.1, s * 0.25, Math.PI], scale: [1, 0.8, 1] })),
    ...[1, -1].map((s) => ({ geo: G.ball(12), color: '#c99aa3', at: [s * 0.107, 0.008, 0.078], rot: [0, s * 0.85, 0], scale: [0.021, 0.012, 0.006] })),
    ...[1, -1].flatMap((s) => [-0.1, 0.14].map((w) => ({ geo: new THREE.CylinderGeometry(0.0008, 0.0014, 0.075, 4), color: '#e9e6e0', at: [s * 0.09, 0.004 + w * 0.07, 0.118], rot: [0.3, 0, s * (-Math.PI / 2 + w * 0.8)] })))]));
  const matt = (farbe) => new THREE.MeshBasicMaterial({ color: new THREE.Color(farbe).convertLinearToSRGB() });
  const augen = [1, -1].map((s) => {
    const a = new THREE.Group(); a.position.set(s * 0.061, 0.05, 0.092); a.rotation.set(-0.04, s * 0.36, 0); a.scale.set(1.12, 1.18, 0.86);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 20), matt('#dcae55')), pup = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 18), matt('#2a2024')), gl = new THREE.Mesh(new THREE.SphereGeometry(0.0088, 10, 8), matt('#ffffff')), g2 = new THREE.Mesh(new THREE.SphereGeometry(0.0042, 8, 6), matt('#fff3d6'));
    iris.scale.setScalar(0.0365); pup.scale.set(0.0265, 0.0305, 0.0385); gl.position.set(0.0095, 0.0045, 0.0355); g2.position.set(-0.0095, -0.0125, 0.0345); a.add(iris, pup, gl, g2);
    const lid = new THREE.Group(), unten = new THREE.Group(); lid.add(mesh([{ geo: new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), color: misch(GRAU, DUNKEL, 0.12), scale: 0.0402 }, { geo: new THREE.TorusGeometry(1, 0.05, 6, 32), color: '#4b4d5c', rot: [Math.PI / 2, 0, 0], scale: 0.0398 }])); unten.add(mesh([{ geo: new THREE.SphereGeometry(1, 20, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), color: misch(GRAU, HELL, 0.3), scale: 0.0396 }]));
    a.add(lid, unten); a.lid = lid; a.unten = unten; a.pup = pup; a.iris = iris; a.gl = gl; a.g2 = g2; a.s = s; head.add(a); return a;
  });
  const ohren = [1, -1].map((s) => {
    const o = new THREE.Group(); o.position.set(s * 0.09, 0.135, -0.005); const u = new THREE.SphereGeometry(1, 20, 14), p = u.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = Math.max(0.05, 1 - (y + 1) * 0.44); p.setXYZ(i, p.getX(i) * k * 1.25, y, p.getZ(i) * k * 1.25); } u.computeVertexNormals();
    o.add(mesh([{ geo: u, color: misch(GRAU, DUNKEL, 0.35), at: [0, 0.03, 0], scale: [0.052, 0.062, 0.024] }, { geo: u, color: '#d9a9ab', at: [0, 0.027, 0.0095], scale: [0.034, 0.045, 0.019] }])); head.add(o); o.s = s; return o;
  });
  // Schwanz: neun Glieder, rollt sich um die Pfoten
  const tail = []; Array.from({ length: 9 }).reduce((p, _, i) => { const g = new THREE.Group(), r = 0.034 - i * 0.0006; g.add(mesh(fell([0, 0.026, 0], [r, 0.044, r], 30, 0.032, [0, 0.9, 0], () => (i > 6 ? misch(HELL, WEISS, 0.5) : misch(GRAU, DUNKEL, 0.35)), 0.014))); g.position.set(0, i ? 0.052 : 0.0, i ? 0 : -0.2); p.add(g); tail.push(g); return g; }, body);
  const bein = (s, vorn) => {
    const o = new THREE.Group(), u = new THREE.Group(), weiss = vorn && s > 0; o.add(mesh(fell([0, -L * 0.42, 0], vorn ? [0.05, 0.1, 0.055] : [0.075, 0.105, 0.095], 60, 0.036, [0, -0.9, -0.3], () => GRAU, 0.015)));
    u.add(mesh([...fell([0, -L * 0.42, 0], [0.041, 0.085, 0.044], 50, 0.028, [0, -0.9, -0.2], () => (weiss ? WEISS : GRAU), 0.013), ...fell([0, -L + 0.018, 0.018], [0.05, 0.036, 0.06], 34, 0.018, [0, -0.3, 0.3], () => (weiss ? WEISS : misch(GRAU, HELL, 0.35)), 0.012)])); root.add(o, u); return { o, u, s, vorn };
  };
  const beine = { vl: bein(1, true), vr: bein(-1, true), hl: bein(1, false), hr: bein(-1, false) };
  root.traverse((o) => { o.frustumCulled = false; }); pinsel();
  return {
    root, head, augen,
    pose(p, { t = 0, blinz = 0, seh = [0, 0] } = {}) {
      body.position.y = p.y; body.rotation.x = p.pitch * rad; neck.rotation.x = (p.neck - p.pitch) * rad; head.rotation.set((p.head - p.neck) * rad, p.yaw * rad, p.roll * rad, 'YXZ');
      for (const [n, b] of Object.entries(beine)) {
        const hz = b.vorn ? 0.11 : -0.12, hy = b.vorn ? -0.05 : -0.04, c = Math.cos(p.pitch * rad), s = Math.sin(p.pitch * rad), Hy = p.y + hy * c - hz * s, Hz = hy * s + hz * c, Fy = p[n][1] + 0.025, Fz = p[n][0];
        const dy = Fy - Hy, dz = Fz - Hz, d = Math.min(Math.hypot(dy, dz), 2 * L * 0.995), a = Math.atan2(-dz, -dy), k = Math.acos(Math.min(1, d / (2 * L))) * (b.vorn ? 1 : -1), w = a + k, X = b.s * (b.vorn ? 0.066 : 0.108);
        b.o.position.set(X, Hy, Hz); b.o.rotation.x = w; b.u.position.set(X, Hy - Math.cos(w) * L, Hz - Math.sin(w) * L); b.u.rotation.x = a - k;
      }
      // ring 0: hängt oder steht frei, ring 1: liegt am Boden um die Pfoten
      tail.forEach((g, i) => { const zuck = Math.sin(t * 2.1 - i * 0.55) * p.wag * 0.14 * (i / 8); g.rotation.set(i ? (1 - p.ring) * -7 * rad : (-90 - p.pitch - (p.ring < 0.5 ? p.tail : 0)) * rad, 0, (i === 1 ? 46 : i ? 17 : 24) * p.ring * rad + zuck); });
      for (const a of augen) { const l = Math.max(p.lid, blinz); a.lid.rotation.set(-1.15 + 1.5 * l, 0, a.s * -0.13 * (1 - blinz)); a.unten.rotation.x = 0.95 - 0.62 * blinz; const x = seh[0] * 0.0085, y = seh[1] * 0.0075; a.pup.position.set(x, y, 0); a.iris.position.set(x * 0.4, y * 0.4, 0); a.gl.visible = l < 0.62; a.g2.visible = l < 0.8; }
      for (const o of ohren) o.rotation.set((-4 - p.ohr * 22) * rad, o.s * (0.22 + p.ohr * 0.6), o.s * (-20 - p.ohr * 30) * rad);
    },
  };
}
