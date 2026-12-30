// Die Katze in der App: erst zwei Augen im Gras, dann ein Rücken, dann schläft sie auf der Jacke.
// Sie wird erst gebaut, wenn sie wirklich da ist. Vorher kostet sie nichts.
import * as THREE from 'three';
import { groundAt } from './land.js';
import { propMaterial, srgb } from './shared.js';
import { baueKatze, HALTUNG_K as K } from './katzemodell.js';
import { mischH } from './hundmodell.js';
const S = THREE.MathUtils.smoothstep, zu = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);
export const PLAETZE_K = [null,
  { at: [-15.2, 18.2], ry: zu([-15.2, 18.2], [-3, 40]), gr: 1.7, hoch: 0.5, von: [1.6, 1.3, 8], w: [6.4, 3.4] },
  { at: [-3.1, 19.8], ry: zu([-3.1, 19.8], [-6, 2]), gr: 1.55, hoch: 0.8, von: [1.2, 1.5, 8], w: [6.4, 3.5] },
  { at: [-3.2, 18.5], ry: 0.75, gr: 1.5, hoch: 0.45, von: [1.8, 4.2, 6.6], w: [5.4, 3] },
];
const RUHE = [null,
  { ...K.lieg, y: 0.06, neck: 30, head: 0, lid: 0.35 },
  { ...K.sitz, neck: 12, head: 0, wag: 1, lid: 0.45 },
  { ...K.lieg, y: 0.17, neck: 62, head: 22, yaw: 24, lid: 1, wag: 0.25 },
];
// Eine hingelegte Jacke: Rumpf mit Reißverschluss, zwei Ärmel mit Bündchen, oben die Kapuze
function baueJacke() {
  const pos = [], col = [], idx = [];
  const teil = (cx, cz, rx, rz, w, h, eckig, farbe) => {
    const n = 40, r = 10, b = pos.length / 3, c = Math.cos(w), s = Math.sin(w);
    for (let j = 0; j <= r; j++) for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2, d = j / r, q = Math.pow(Math.abs(Math.cos(a)) ** eckig + Math.abs(Math.sin(a)) ** eckig, -1 / eckig), u = Math.cos(a) * d * q, v = Math.sin(a) * d * q, x = u * rx, z = v * rz, f = farbe(u, v);
      pos.push(cx + x * c - z * s, h * (1 - d ** 6) + 0.02 * Math.sin(x * 11 + cz * 5) * Math.cos(z * 9 + cx * 3) * (1 - d ** 3), cz + x * s + z * c); col.push(f, f, f);
    }
    for (let j = 0; j < r; j++) for (let i = 0; i < n; i++) { const k = (i + 1) % n, p = b + j * n; idx.push(p + i, p + n + k, p + n + i, p + i, p + k, p + n + k); }
  };
  const aermel = (s) => (u, v) => (u * s > 0.76 ? 1.5 : Math.abs(v) > 0.84 ? 0.62 : 0.92);
  teil(0.98, 0.02, 0.56, 0.2, 0.42, 0.1, 9, aermel(1)); teil(-0.98, 0.02, 0.56, 0.2, -0.42, 0.1, 9, aermel(-1));
  teil(0, 0.05, 0.66, 0.78, 0, 0.13, 7, (u, v) => (v > 0.88 ? 1.5 : Math.abs(u) < 0.06 ? 1.7 : Math.abs(u) > 0.93 ? 0.62 : v > 0.3 && v < 0.36 && Math.abs(u) > 0.35 && Math.abs(u) < 0.8 ? 0.55 : 0.95));
  teil(0, -0.86, 0.46, 0.34, 0, 0.2, 2.4, (u, v) => (Math.hypot(u, v - 0.25) < 0.55 ? 0.5 : Math.hypot(u, v - 0.25) < 0.7 ? 1.4 : 0.95));
  const hell = () => 2.1; teil(0, 0.12, 0.028, 0.66, 0, 0.165, 9, hell); teil(0, 0.79, 0.62, 0.05, 0, 0.11, 9, () => 1.6);        // Reißverschluss und Bund
  for (const s of [1, -1]) { teil(s * 1.43, 0.222, 0.07, 0.19, s * 0.42, 0.13, 9, () => 1.6); teil(s * 0.36, 0.42, 0.17, 0.022, s * -0.35, 0.16, 9, () => 0.35); teil(s * 0.09, -0.36, 0.012, 0.15, s * -0.25, 0.19, 9, hell); }        // Bündchen, Taschen, Kordeln
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, propMaterial({ double: true, schnee: 0.12 })); m.frustumCulled = false; return m;
}
export function buildKatze(klein, scene) {
  let kz = null, fleck, jacke, stufe = 0, froh = 0, farbe = '#b5563c'; const kopf = new THREE.Vector3();
  const bau = () => {
    kz = baueKatze({ straehnen: klein ? 1.7 : 2.4 }); jacke = baueJacke();
    fleck = new THREE.Mesh(new THREE.CircleGeometry(1, 20), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 q; void main(){ q = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 q; void main(){ gl_FragColor = vec4(.07, .06, .04, .42 * smoothstep(1., .15, length(q))); }' })); fleck.rotation.x = -Math.PI / 2; scene.add(kz.root, fleck, jacke);
  };
  const o = {
    get stufe() { return stufe; },
    farbe(hex) { farbe = hex; if (jacke) jacke.material.uniforms.uTint.value.copy(srgb(hex)); },
    set(n) {
      n = Math.max(0, Math.min(3, n | 0)); if (!n && !kz) return; if (!kz) bau(); stufe = n; kz.root.visible = fleck.visible = n > 0; jacke.visible = n === 3; if (!n) return;
      const p = PLAETZE_K[n], [x, z] = p.at, y = groundAt(x, z); kz.root.scale.setScalar(p.gr); kz.root.position.set(x, y + (n === 3 ? 0.1 : -0.02), z); kz.root.rotation.y = p.ry; fleck.position.set(x, y + 0.04, z); fleck.rotation.z = p.ry; fleck.scale.set(0.47 * p.gr, 0.55 * p.gr, 1); fleck.visible = n === 2;
      jacke.position.set(x + 0.1, y + 0.04, z + 0.42); jacke.rotation.y = 0.22; jacke.scale.setScalar(1.05); o.farbe(farbe);
      const nurAugen = n === 1, augen = new Set(kz.augen); kz.root.traverse((m) => { if (m.isMesh) { let q = m; while (q && !augen.has(q)) q = q.parent; m.visible = !nurAugen || !!q; } });
    },
    antwort() { froh = 1; },
    blick() { if (!stufe) return {}; const p = PLAETZE_K[stufe], y = groundAt(...p.at), t = [p.at[0], y + p.hoch, p.at[1]]; return { p: [t[0] + p.von[0], y + p.von[1], t[2] + p.von[2]], t, tt: t, wide: p.w[0], tall: p.w[1] }; },
    tick(dt, t, still) {
      if (!stufe) return; froh = Math.max(0, froh - dt / 3.4); const T = still ? 0 : t, q = S(froh, 0, 0.12) * S(1 - froh, 0, 0.08), bl = (T + 0.6) % 5.7; let p = RUHE[stufe], blinz = bl < 0.16 && T ? Math.sin(bl / 0.16 * Math.PI) : 0, seh = [0.5 * Math.sin(T * 0.21), 0];
      if (stufe === 1) { blinz = Math.max(blinz, S(Math.sin(froh * Math.PI), 0.35, 0.95)); const b = kz.root; if (T) b.visible = Math.sin(t * 0.17) > -0.86 || froh > 0; }   // manchmal sind sie kurz weg
      else if (stufe === 2) { p = mischH(p, { ...p, yaw: 62, ohr: 0.7, lid: 0.55 }, q); p = { ...p, yaw: p.yaw + 9 * Math.sin(T * 0.27), ohr: p.ohr + 0.5 * S(Math.sin(T * 0.7), 0.94, 1) }; }
      else { p = mischH(p, { ...p, neck: 48, head: 8, lid: 0.72 }, q); blinz = 1 - q * 0.35; seh = [0.7, 0]; p = { ...p, y: p.y + Math.sin(T * (froh > 0 ? 9 : 1.4)) * (froh > 0 ? 0.0022 : 0.006) }; }
      kz.pose(p, { t: T, blinz, seh });
    },
    pick(project, x, y) { if (!stufe) return false; kz.root.updateMatrixWorld(); kz.head.getWorldPosition(kopf); const a = project(kopf), b = project(kopf.clone().setY(kopf.y + 0.55)); if (a.z > 1) return false; const c = project(kz.root.position.clone().setY(kz.root.position.y + 0.4)), r = Math.max(24, Math.abs(a.y - b.y) * 1.2); return Math.min(Math.hypot(a.x - x, a.y - y), stufe === 1 ? 1e9 : Math.hypot(c.x - x, c.y - y)) < r; },
  };
  return o;
}
