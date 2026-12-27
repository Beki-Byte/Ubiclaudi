import * as THREE from 'three';
import { U, G, merge, propMaterial, srgb, uniforms, LIGHT } from './shared.js';
import { MOVES } from '../content.js';

export const CAMP = { fire: [4.6, 0, 16.4], tent: [10.2, 0, 15.8], seat: [2.75, 0, 16.9], lean: [-2.4, 0, 12.6], stage: [1.2, 0, 19.4], bundles: [-4.6, 0, 12.4], cairn: [6.9, 0, 19.1] };
const PI = Math.PI;

export function buildTent() {
  const g = new THREE.Group();
  const parts = [
    { geo: G.cyl(2.25, 2.35, 28, true), color: '#e8dcc6', at: [0, 0.85, 0], scale: [1, 1.7, 1] },
    { geo: G.cyl(0.5, 2.5, 28, true), color: '#d8c5a4', at: [0, 2.28, 0], scale: [1, 1.2, 1] },
    { geo: G.torus(0.5, 0.09), color: '#7a4a34', at: [0, 2.9, 0], rot: [PI / 2, 0, 0] },
    { geo: G.torus(2.33, 0.045, 40), color: '#9c4a3c', at: [0, 1.25, 0], rot: [PI / 2, 0, 0] },
    { geo: G.torus(2.36, 0.045, 40), color: '#4d6a72', at: [0, 0.6, 0], rot: [PI / 2, 0, 0] },
    { geo: G.cyl(0.13, 0.13, 10), color: '#5a5450', at: [0.18, 3.2, 0], scale: [1, 0.9, 1] },
    { geo: G.box(), color: '#8c3f34', at: [-0.95, 0.78, 2.16], rot: [0, -0.42, 0], scale: [1.12, 1.5, 0.12] },
    { geo: G.box(), color: '#d29a4a', at: [-0.97, 0.78, 2.23], rot: [0, -0.42, 0], scale: [0.1, 1.32, 0.05] },
  ];
  g.add(new THREE.Mesh(merge(parts), propMaterial({ double: true })));
  const glow = new THREE.Mesh(merge([
    { geo: G.cyl(1, 1, 20), color: '#ffc169', at: [0.95, 1.05, 2.08], rot: [PI / 2, 0, -0.42], scale: [0.3, 0.1, 0.3] },
    { geo: G.cyl(0.42, 0.42, 16), color: '#ffc169', at: [0, 2.9, 0], scale: [1, 0.06, 1] },
  ]), propMaterial({ glow: 1 }));
  g.add(glow);
  g.position.set(...CAMP.tent);
  g.rotation.y = -0.35;
  return g;
}

export function buildFire() {
  const g = new THREE.Group();
  const parts = [];
  for (let i = 0; i < 9; i++) { const a = (i / 9) * PI * 2; parts.push({ geo: G.ball(8), color: i % 2 ? '#8a8279' : '#6e675f', at: [Math.cos(a) * 0.62, 0.1, Math.sin(a) * 0.62], scale: [0.19, 0.14, 0.17] }); }
  for (let i = 0; i < 4; i++) parts.push({ geo: G.cyl(0.07, 0.08, 7), color: '#4a3527', at: [0, 0.2, 0], rot: [PI / 2 - 0.35, (i / 4) * PI * 2, 0], scale: [1, 0.95, 1] });
  // Dreibein mit Kessel
  for (let i = 0; i < 3; i++) { const a = (i / 3) * PI * 2 + 0.4; parts.push({ geo: G.cyl(0.03, 0.035, 6), color: '#5d4530', at: [Math.cos(a) * 0.36, 0.85, Math.sin(a) * 0.36], rot: [Math.sin(a) * -0.42, 0, Math.cos(a) * 0.42], scale: [1, 1.85, 1] }); }
  parts.push({ geo: G.ball(14), color: '#3d4a4d', at: [0, 1.02, 0], scale: [0.24, 0.2, 0.24] }, { geo: G.cyl(0.012, 0.012, 5), color: '#333', at: [0, 1.42, 0], scale: [1, 0.55, 1] });
  // Sitzbalken
  parts.push({ geo: G.cyl(0.2, 0.22, 10), color: '#6b4c33', at: [-1.85, 0.2, 0.55], rot: [PI / 2, 0.35, 0], scale: [1, 1.7, 1] });
  g.add(new THREE.Mesh(merge(parts), propMaterial()));
  const flame = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.5), new THREE.ShaderMaterial({
    uniforms: uniforms(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 vU; void main(){ vU = uv; vec4 c = modelViewMatrix * vec4(0.,0.,0.,1.); c.xy += position.xy; gl_Position = projectionMatrix * c; }',
    fragmentShader: `${LIGHT} varying vec2 vU; void main(){ vec2 p = vec2((vU.x - .5) * 2., vU.y);
      float t = uTime * 1.7; p.x += (noise(vec2(p.y * 3. - t * 1.6, t * .4)) - .5) * .7 * p.y;
      float w = mix(.62, .02, pow(p.y, .62)) * (.8 + .4 * noise(vec2(t * 1.3, 2.)));
      float a = smoothstep(w, w * .25, abs(p.x)) * smoothstep(1., .55, p.y + noise(vec2(p.x * 3., p.y * 3. - t * 2.)) * .4) * smoothstep(0., .08, p.y);
      vec3 c = mix(vec3(.85, .25, .06), vec3(1., .74, .3), smoothstep(.15, .9, a * (1.2 - p.y)));
      gl_FragColor = vec4(c * a * uFire, a); }`,
  }));
  flame.position.y = 0.88;
  g.add(flame);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.ShaderMaterial({
    uniforms: uniforms(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 vU; void main(){ vU = uv; vec4 c = modelViewMatrix * vec4(0.,0.,0.,1.); c.xy += position.xy; c.z += .5; gl_Position = projectionMatrix * c; }',
    fragmentShader: 'varying vec2 vU; uniform float uFire, uNight; void main(){ float d = length(vU - .5) * 2.; float a = pow(max(0., 1. - d), 2.4) * .34 * uFire * mix(.25, 1., uNight); gl_FragColor = vec4(vec3(1., .55, .22) * a, a); }',
  }));
  glow.position.y = 0.8;
  g.add(glow);
  g.position.set(...CAMP.fire);
  U.uFirePos.value.set(CAMP.fire[0], 0.9, CAMP.fire[2]);
  return g;
}

export function buildSmoke() {
  const n = 26;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3));
  g.setAttribute('aI', new THREE.Float32BufferAttribute(Array.from({ length: n }, (_, i) => i / n), 1));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({
    uniforms: uniforms({ uOrigin: { value: new THREE.Vector3(CAMP.tent[0] + 0.2, 3.7, CAMP.tent[2]) }, uScale: { value: 600 } }), transparent: true, depthWrite: false,
    vertexShader: `attribute float aI; uniform float uTime, uWind, uScale; uniform vec3 uOrigin; varying float vA; void main(){ float t = fract(aI + uTime * .035);
      vec3 p = uOrigin + vec3(t * t * (1. + uWind * 9.) + sin(t * 9. + uTime * .3) * .25 * t, t * 6.5 * (1. - uWind * .45), t * .6 + cos(t * 7.) * .2 * t);
      vA = smoothstep(0., .1, t) * (1. - t) * .3; vec4 v = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * v; gl_PointSize = uScale * (.35 + t * 2.2) / -v.z; }`,
    fragmentShader: 'uniform vec3 uFogCol, uSky; varying float vA; void main(){ float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(mix(uFogCol, uSky, .4) * 1.04, vA * smoothstep(1., .1, d)); }',
  }));
  m.frustumCulled = false;
  return m;
}

// ---- Der kleine Mensch -----------------------------------------------------
export const COATS = { rost: '#a24c3c', senf: '#c08a3a', moos: '#66764a', tinte: '#40566b', beere: '#7d4560' };
const D = THREE.MathUtils.degToRad;
const ZERO = { bend: 0, chest: 0, nod: 0, look: 0, tilt: 0, side: 0, twist: 0, shrug: 0, roll: 0, heel: 0, l: [0, 6, 6, 0], r: [0, 6, 6, 0], lb: [0, 3, 0], rb: [0, 3, 0] };
const lerp = (a, b, t) => a + (b - a) * t;
const full = (p) => { const o = {}; for (const k in ZERO) { const z = ZERO[k]; const v = p[k]; o[k] = Array.isArray(z) ? z.map((d, i) => v?.[i] ?? (v ? 0 : d)) : v ?? z; } return o; };
export const blend = (a, b, t) => { const o = {}; for (const k in ZERO) o[k] = Array.isArray(a[k]) ? a[k].map((v, i) => lerp(v, b[k][i], t)) : lerp(a[k], b[k], t); return o; };

export function movePose(id, t, half = 0) {
  const m = MOVES[id];
  const n = m.poses.length;
  const f = t / m.beat;
  const i = Math.floor(f) % n;
  let e = f - Math.floor(f);
  if (m.beat >= 1) e = Math.min(1, e / 0.72);           // kurz bleiben
  e = e * e * (3 - 2 * e);
  let p = blend(full(m.poses[i]), full(m.poses[(i + 1) % n]), e);
  if (m.swap && half) p = { ...p, l: p.r, r: p.l, lb: p.rb, rb: p.lb };
  return p;
}

const SIT = full({ l: [38, 10, 58, 40], r: [38, 10, 58, 40], lb: [86, 9, 78], rb: [86, 9, 78], bend: 8, nod: 6 });
const LEAN = full({ bend: -24, chest: 6, nod: 16, tilt: 8, l: [22, 6, 74, 70], r: [22, 6, 74, 70], lb: [78, 7, 66], rb: [64, 9, 44] });
const LIE = full({ l: [12, 12, 40, 60], r: [12, 12, 40, 60], lb: [8, 5, 14], rb: [20, 6, 36], nod: 4 });
export const POSES = { sit: SIT, lean: LEAN, lie: LIE, stand: full({}) };

export function buildPerson() {
  const mat = propMaterial(), coat = propMaterial();
  const J = (parent, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const M = (parent, parts, m = mat) => { const x = new THREE.Mesh(merge(parts), m); parent.add(x); return x; };
  const root = new THREE.Group();
  const hip = J(root, 0, 0.92, 0);
  const torso = J(hip, 0, 0, 0);
  const chest = J(torso, 0, 0.27, 0);
  const W = '#ffffff', SKIN = '#c99a77', DARK = '#3f3a3c', BOOT = '#6b4a35', SCARF = '#e0b15e';
  M(torso, [{ geo: G.cyl(0.19, 0.255, 18), color: W, at: [0, -0.02, 0], scale: [1, 0.36, 0.84] }, { geo: G.ball(16), color: W, at: [0, 0.14, 0], scale: [0.2, 0.22, 0.165] }, { geo: G.torus(0.252, 0.02, 24), color: SCARF, at: [0, -0.19, 0], rot: [PI / 2, 0, 0], scale: [1, 0.84, 1] }], coat);
  M(chest, [{ geo: G.ball(16), color: W, at: [0, 0.1, 0], scale: [0.23, 0.27, 0.17] }], coat);
  M(chest, [{ geo: G.torus(0.115, 0.06, 18), color: SCARF, at: [0, 0.33, 0.01], rot: [PI / 2 + 0.15, 0, 0] }, { geo: G.caps(0.045, 0.2), color: SCARF, at: [0.09, 0.2, 0.17], rot: [-0.1, 0, 0.12] }]);
  const head = J(chest, 0, 0.36, 0);
  M(head, [{ geo: G.ball(18), color: SKIN, at: [0, 0.17, 0.045], scale: [0.125, 0.145, 0.125] },
    { geo: G.ball(8), color: DARK, at: [0.05, 0.18, 0.163], scale: [0.013, 0.017, 0.01] }, { geo: G.ball(8), color: DARK, at: [-0.05, 0.18, 0.163], scale: [0.013, 0.017, 0.01] },
    { geo: G.ball(8), color: '#b98667', at: [0, 0.15, 0.172], scale: [0.017, 0.018, 0.018] }]);
  // Kapuze: hinten rund, vorn offen
  const hood = new THREE.SphereGeometry(1, 20, 14, PI * 0.5 + 0.92, PI * 2 - 1.84);
  coat.side = THREE.DoubleSide;
  M(head, [{ geo: hood, color: '#f2f2f2', at: [0, 0.165, 0], rot: [-0.12, 0, 0], scale: [0.175, 0.2, 0.18] }], coat);
  const arm = (s) => {
    const sh = J(chest, s * 0.215, 0.24, 0);
    M(sh, [{ geo: G.caps(0.066, 0.24), color: W, at: [0, -0.13, 0] }], coat);
    const el = J(sh, 0, -0.29, 0);
    el.rotation.order = 'YXZ';
    M(el, [{ geo: G.caps(0.058, 0.2), color: W, at: [0, -0.11, 0] }], coat);
    M(el, [{ geo: G.ball(10), color: SKIN, at: [0, -0.285, 0], scale: [0.05, 0.068, 0.045] }]);
    return { sh, el, s };
  };
  const leg = (s) => {
    const th = J(hip, s * 0.1, 0, 0);
    M(th, [{ geo: G.caps(0.09, 0.3), color: DARK, at: [0, -0.21, 0] }]);
    const kn = J(th, 0, -0.44, 0);
    M(kn, [{ geo: G.caps(0.072, 0.28), color: DARK, at: [0, -0.18, 0] }]);
    const ft = J(kn, 0, -0.42, 0);
    M(ft, [{ geo: G.ball(10), color: BOOT, at: [0, -0.005, 0.05], scale: [0.075, 0.058, 0.135] }, { geo: G.cyl(0.082, 0.078, 10), color: BOOT, at: [0, 0.07, 0], scale: [1, 0.15, 1] }]);
    return { th, kn, ft, s };
  };
  const L = arm(1), R = arm(-1), LL = leg(1), RL = leg(-1);
  const v = new THREE.Vector3(), w = new THREE.Vector3();

  // Schirm
  const umb = new THREE.Group();
  const cloth = [];
  for (let i = 0; i < 8; i++) {
    const s = new THREE.SphereGeometry(1, 3, 6, (i / 8) * PI * 2, PI / 4, 0, 1.12);
    cloth.push({ geo: s, color: i % 2 ? '#d9b25f' : '#a3483a', at: [0, -0.02, 0], scale: [0.95, 0.7, 0.95] });
  }
  const top = new THREE.Mesh(merge(cloth), propMaterial({ double: true }));
  const stick = new THREE.Mesh(merge([{ geo: G.cyl(0.014, 0.014, 6), color: '#5a4030', at: [0, 0.12, 0], scale: [1, 1.2, 1] }]), mat);
  umb.add(top, stick);
  root.add(umb);

  let open = 0;
  return {
    root, coat,
    setCoat(hex) { coat.uniforms.uTint.value.copy(srgb(hex)); },
    umbrella(target, dt) {
      open += (target - open) * Math.min(1, dt * 2.5);
      umb.visible = open > 0.02;
      top.scale.set(0.12 + open * 0.88, 1.5 - open * 0.5, 0.12 + open * 0.88);
      umb.position.set(-0.2, 1.05 + open * 0.25, 0.08);
      umb.rotation.z = 0.1;
    },
    pose(p, mode = 'stand', breath = 0) {
      torso.rotation.set(D(p.bend), D(p.twist * 0.45), D(p.side * 0.55));
      chest.rotation.set(D(p.chest), D(p.twist * 0.55), D(p.side * 0.45));
      chest.scale.setScalar(1 + breath * 0.025);
      head.rotation.set(D(p.nod), D(p.look), D(p.tilt));
      for (const [a, q] of [[L, p.l], [R, p.r]]) {
        a.sh.position.y = 0.24 + p.shrug * 0.075;
        a.sh.position.z = p.roll * 0.05;
        a.sh.rotation.set(-D(q[0]), 0, a.s * D(q[1]));
        a.el.rotation.set(-D(q[2]), -a.s * D(q[3] || 0), 0);
      }
      for (const [a, q] of [[LL, p.lb], [RL, p.rb]]) {
        a.th.rotation.set(-D(q[0]), 0, a.s * D(q[1]));
        a.kn.rotation.x = D(q[2]);
        a.ft.rotation.x = D(q[0] - q[2]) + p.heel * 0.62;
      }
      hip.rotation.set(0, 0, 0);
      hip.position.set(0, 0.92, 0);
      if (mode === 'sit') { hip.position.y = 0.5; return; }
      if (mode === 'ground') { hip.position.y = 0.17; return; }
      if (mode === 'lie') { hip.rotation.x = -PI / 2; hip.position.y = 0.2; return; }
      // Auf dem tieferen Fuß stehen
      root.updateMatrixWorld(true);
      const a = root.worldToLocal(LL.ft.getWorldPosition(v)), b = root.worldToLocal(RL.ft.getWorldPosition(w));
      const low = Math.min(a.y, b.y);
      const wa = Math.max(0, 0.05 - (a.y - low)) , wb = Math.max(0, 0.05 - (b.y - low));
      hip.position.y -= low - 0.06 - p.heel * 0.085;
      hip.position.z -= (a.z * wa + b.z * wb) / (wa + wb) + p.heel * 0.02;
    },
  };
}

// ---- Steinturm: ein Stein für jedes Mal draußen ---------------------------
export function buildCairn() {
  const g = new THREE.Group(), all = [], cols = ['#8d877d', '#a39a8a', '#77736e', '#b3a48c', '#8f7f70', '#9aa098'];
  const rings = [[9, 0.62], [7, 0.44], [5, 0.29], [3, 0.16], [1, 0], [1, 0], [1, 0]];
  let y = 0.12, i = 0;
  rings.forEach(([n, r], k) => {
    for (let j = 0; j < n; j++, i++) {
      const a = (j / n) * PI * 2 + k * 0.7, s = (k < 4 ? 0.2 : 0.22 - (k - 4) * 0.04) * (0.88 + 0.24 * Math.abs(Math.sin(i * 5.3)));
      const m = new THREE.Mesh(merge([{ geo: G.ball(10), color: cols[(i * 5 + k) % 6], at: [0, 0, 0], scale: [s * 1.12, s * 0.66, s * 0.95] }]), propMaterial());
      m.position.set(Math.cos(a) * r, y, Math.sin(a) * r); m.rotation.set(Math.sin(i) * 0.18, i * 1.9, 0); m.visible = false; all.push(m); g.add(m);
    }
    y += k < 3 ? 0.215 : 0.23 - Math.max(0, k - 3) * 0.02;
  });
  g.position.set(...CAMP.cairn);
  const me = { group: g, n: 0, set(k) { me.n = Math.min(all.length, k); }, tick(dt) { all.forEach((m, j) => { const on = j < me.n; if (on && !m.visible) { m.visible = true; m.scale.setScalar(0.01); } if (!on) m.visible = false; m.scale.setScalar(m.scale.x + (1 - m.scale.x) * Math.min(1, dt * 4)); }); } };
  return me;
}

// ---- Bündel: was er gerade für dich trägt ---------------------------------
export function buildBundles(max = 9) {
  const g = new THREE.Group();
  const cols = ['#7c6a8a', '#8a5a4a', '#5f7480', '#9a7d4c', '#6d7a58'];
  const all = [];
  for (let i = 0; i < max; i++) {
    const m = new THREE.Mesh(merge([
      { geo: G.ball(14), color: cols[i % 5], at: [0, 0.3, 0], scale: [0.42, 0.33, 0.4] }, { geo: G.cone(8), color: cols[i % 5], at: [0, 0.68, 0], rot: [PI, 0, 0], scale: [0.2, 0.24, 0.2] },
      { geo: G.torus(0.09, 0.035, 12), color: '#dcb873', at: [0, 0.57, 0], rot: [PI / 2, 0, 0] },
    ]), propMaterial());
    const row = i < 5 ? 0 : i < 8 ? 1 : 2;
    const k = row === 0 ? i - 2 : row === 1 ? i - 5 - 1 : 0;
    m.position.set(k * 0.78 + Math.sin(i * 7) * 0.08, row * 0.5, Math.cos(i * 5) * 0.12 - row * 0.05);
    m.rotation.y = i * 1.7;
    m.scale.setScalar(0.92 + 0.16 * Math.sin(i * 3.1));
    m.visible = false;
    m.userData.s = m.scale.x;
    all.push(m); g.add(m);
  }
  g.position.set(...CAMP.bundles);
  let n = 0;
  return { group: g, set(k) { n = Math.min(max, k); }, tick(dt) { all.forEach((m, i) => { const on = i < n; m.visible = on || m.scale.x > 0.05; const t = on ? m.userData.s : 0; m.scale.setScalar(m.scale.x + (t - m.scale.x) * Math.min(1, dt * 5)); }); } };
}
