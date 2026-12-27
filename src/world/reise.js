import * as THREE from 'three';
import { U, G, merge, mulberry, srgb } from './shared.js';
import { buildLaeufer, LICHT, uni, KURVE } from './laeufer.js';
import { POSES, blend } from './camp.js';
import { buildPlatz } from './platz.js';

const PI = Math.PI, S = THREE.MathUtils.smoothstep, C = THREE.MathUtils.clamp;
// Landschaften: was wächst wo (Gegenstand, Anzahl auf 60 Meter, Abstand vom Weg von/bis, Größe von/bis)
export const LAND = {
  steppe: { dinge: [['busch', 12, 13, 120, 0.7, 1.5], ['fels', 5, 14, 110, 0.5, 1.8], ['baum', 3, 24, 160, 0.8, 1.2], ['schaf', 3, 16, 60, 1, 1.2], ['buschel', 60, 10.5, 60, 0.7, 1.5], ['blume', 26, 10.5, 60, 0.7, 1.3]] },
  wald: { dinge: [['tanne', 46, 12, 170, 0.75, 1.35], ['birke', 16, 13, 100, 0.8, 1.2], ['baum', 12, 13, 140, 0.8, 1.3], ['busch', 14, 11, 60, 0.6, 1.2], ['fels', 4, 13, 60, 0.4, 1], ['farn', 50, 10.5, 60, 0.7, 1.4]] },
  felder: { dinge: [['blume', 30, 10.5, 40, 0.7, 1.3], ['buschel', 24, 10.5, 40, 0.6, 1.2], ['ballen', 7, 16, 110, 0.9, 1.1], ['muehle', 0.7, 38, 130, 0.9, 1.15], ['haus1', 0.6, 34, 110, 1, 1.1], ['baum', 5, 18, 160, 0.7, 1.1], ['zaun', 6, 13, 70, 1, 1], ['schaf', 3, 16, 60, 1, 1.2], ['busch', 6, 13, 110, 0.6, 1.1]] },
  dorf: { dinge: [['haus1', 5, 19, 105, 0.95, 1.1], ['haus2', 5, 19, 105, 0.95, 1.1], ['haus3', 3, 22, 95, 0.95, 1.05], ['lampe', 5, 7.6, 8.4, 1, 1], ['baum', 7, 15, 130, 0.6, 0.9], ['busch', 10, 14, 90, 0.6, 1], ['zaun', 4, 14, 60, 1, 1], ['blume', 16, 11, 60, 0.7, 1.1]] },
  see: { dinge: [['tanne', 14, 140, 210, 0.8, 1.3], ['boot', 1, 26, 80, 0.9, 1.2], ['schilf', 12, 14, 70, 0.8, 1.4]] },
  heide: { dinge: [['lila', 80, 10.5, 90, 0.8, 1.7], ['birke', 4, 18, 120, 0.7, 1.1], ['fels', 3, 16, 90, 0.5, 1.4], ['busch', 5, 13, 90, 0.5, 0.9]] },
  berge: { dinge: [['tanne', 20, 14, 80, 0.7, 1.15], ['fels', 16, 13, 120, 0.8, 3.6], ['busch', 6, 12, 60, 0.5, 0.9]] },
  meer: { dinge: [['schilf', 14, 11, 60, 0.7, 1.2, -1], ['fels', 5, 13, 70, 0.5, 1.6], ['boot', 1.2, 60, 190, 1, 1.4, 1], ['baum', 2, 40, 160, 0.7, 1, -1], ['haus1', 0.5, 40, 100, 1, 1, -1]] },
  platz: { dinge: [['baum', 5, 22, 120, 0.7, 1, 1], ['haus2', 3, 24, 110, 1, 1.1, 1], ['haus1', 3, 24, 110, 1, 1.1, 1]] },
};
const ARTEN = Object.keys(LAND);

function formen() {
  const f = {}, P = (parts, o = {}) => ({ geo: merge(parts), ...o }), rnd = mulberry(9);
  const tanne = [{ geo: G.cyl(0.6, 1, 6), color: '#5d4636', at: [0, 1.2, 0], scale: [0.4, 2.8, 0.4] }]; for (let i = 0; i < 6; i++) { const t = i / 6, w = (1 - t) * 3 + 0.5; tanne.push({ geo: G.cone(9), color: ['#3f5a45', '#476648', '#37503f'][i % 3], at: [0, 3 + t * 9.6, 0], rot: [0, i * 1.1, 0], scale: [w, 3.7, w] }); }
  f.tanne = P(tanne);
  const laub = (n, R, y, h, c) => Array.from({ length: n }, (_, i) => { const a = i * 2.4, q = R * Math.sqrt((i + 0.5) / n); return { geo: new THREE.IcosahedronGeometry(1, 1), color: c[i % c.length], at: [Math.cos(a) * q, y + h * (0.5 + 0.5 * Math.sin(i * 1.7)) * (1 - q / R * 0.4), Math.sin(a) * q], rot: [i, i * 2, 0], scale: [1.7 + rnd() * 0.8, 1.4 + rnd() * 0.6, 1.7 + rnd() * 0.8] }; });
  const ast = (n, y, l, c) => Array.from({ length: n }, (_, i) => ({ geo: G.cyl(0.3, 1, 4), color: c, at: [Math.sin(i * 2.4) * l * 0.38, y + i * 0.45 + l * 0.35, Math.cos(i * 2.4) * l * 0.38], rot: [Math.cos(i * 2.4) * 0.8, 0, -Math.sin(i * 2.4) * 0.8], scale: [0.1, l, 0.1] }));
  f.baum = P([{ geo: G.cyl(0.6, 1, 7), color: '#6b5140', at: [0, 2.2, 0], scale: [0.5, 5, 0.5] }, ...ast(6, 3.2, 3.4, '#6b5140')]); f.baum_laub = P(laub(11, 3.2, 5, 3.4, ['#e8e8e8', '#d2d2d2', '#f6f6f6']), { laub: 1 });
  const bi = [{ geo: G.cyl(0.45, 1, 7), color: '#e6e0d2', at: [0, 5, 0], scale: [0.28, 10.5, 0.28] }, ...ast(5, 5, 2.4, '#8b8078')]; for (let i = 0; i < 6; i++) bi.push({ geo: G.box(), color: '#3f3936', at: [Math.sin(i * 2) * 0.13, 1 + i * 1.3, Math.cos(i * 2) * 0.13], scale: [0.3, 0.13, 0.3] });
  f.birke = P(bi); f.birke_laub = P(laub(9, 1.8, 5.8, 4.6, ['#f4f0d8', '#e2dfc6', '#fffbe6']), { laub: 1 });
  f.busch = P([[0, 0, 1.2], [1, 0.3, 0.9], [-0.9, -0.2, 0.95], [0.2, 0.9, 0.8]].map(([x, z, r], i) => ({ geo: new THREE.IcosahedronGeometry(1, 1), color: ['#e2e2e2', '#cfcfcf', '#f2f2f2'][i % 3], at: [x, r * 0.5, z], scale: [r, r * 0.8, r] })), { laub: 2 });
  f.fels = P([[0, 0, 1.3], [1, 0.4, 0.8], [-0.7, 0.6, 0.7]].map(([x, z, r], i) => ({ geo: new THREE.IcosahedronGeometry(1, 0), color: ['#8b857c', '#7b756e', '#98928a'][i], at: [x, r * 0.35, z], rot: [i, i * 2.1, 0.3], scale: [r, r * 0.75, r * 1.1] })), { hart: 1 });
  const bu = (c, n, h, w) => Array.from({ length: n }, (_, i) => ({ geo: G.cone(4), color: c[i % c.length], at: [Math.sin(i * 2.4) * 0.12 * i * w, h * 0.42, Math.cos(i * 2.4) * 0.12 * i * w], rot: [Math.cos(i * 2.4) * 0.35, i, -Math.sin(i * 2.4) * 0.35], scale: [0.09, h, 0.09] }));
  f.buschel = P(bu(['#b5a25f', '#a39a56', '#c4b06a'], 9, 1.5, 0.8)); f.schilf = P(bu(['#a9a25e', '#8c9a58', '#7c5a3c'], 12, 3, 1)); f.lila = P([...bu(['#8d6bb0', '#a27fc4', '#7a5a9c'], 14, 1.15, 0.9), { geo: G.ball(7), color: '#6d7a52', at: [0, 0.1, 0], scale: [0.9, 0.35, 0.9] }]);
  f.farn = P(bu(['#5f8048', '#4f6f42', '#6d8c50'], 9, 1.5, 1.5)); f.blume = P([...bu(['#7d8f4e', '#8d9c58'], 6, 0.9, 1.2), ...[0, 1, 2, 3, 4, 5, 6].map((i) => ({ geo: G.ball(6), color: ['#f2c14e', '#e8e2d2', '#d96c75', '#f2c14e', '#b58ec9'][i % 5], at: [Math.sin(i * 2.4) * 0.16 * i, 0.75 + (i % 3) * 0.14, Math.cos(i * 2.4) * 0.16 * i], scale: [0.13, 0.09, 0.13] }))]);
  f.schaf = P([{ geo: G.ball(9), color: '#efe8da', at: [0, 1, 0], scale: [0.72, 0.68, 1] }, { geo: G.ball(8), color: '#4a423d', at: [0, 1.25, 1.05], scale: [0.27, 0.33, 0.36] }, ...[[-0.35, -0.5], [0.35, -0.5], [-0.35, 0.5], [0.35, 0.5]].map(([x, z]) => ({ geo: G.cyl(1, 1, 5), color: '#4a423d', at: [x, 0.3, z], scale: [0.09, 0.7, 0.09] }))]);
  f.ballen = P([{ geo: G.cyl(1, 1, 14), color: '#d8b866', at: [0, 1, 0], rot: [0, 0, PI / 2], scale: [1, 1.7, 1] }, { geo: G.cyl(1, 1, 14), color: '#c3a052', at: [0, 1, 0], rot: [0, 0, PI / 2], scale: [0.6, 1.74, 0.6] }]);
  const zaun = []; for (let i = -3; i <= 3; i++) zaun.push({ geo: G.box(), color: '#8b6f55', at: [0, 0.55, i * 1.7], scale: [0.13, 1.2, 0.13] }); for (const y of [0.5, 0.95]) zaun.push({ geo: G.box(), color: '#9a7d61', at: [0, y, 0], scale: [0.07, 0.12, 10.4] }); f.zaun = P(zaun, { gerade: 1 });
  f.boot = P([{ geo: G.ball(12), color: '#a14b3a', at: [0, 0.2, 0], scale: [0.95, 0.6, 2.7] }, { geo: G.cyl(1, 1, 6), color: '#5a4030', at: [0, 3, 0], scale: [0.07, 6, 0.07] }, { geo: new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(0.2, 0), new THREE.Vector2(2.4, 0), new THREE.Vector2(0.2, 4.6)])), color: '#f2e4c8', at: [0, 1.1, 0], rot: [0, PI / 2, 0] }], { wasser: 1, beid: 1 });
  f.lampe = P([{ geo: G.cyl(1, 1, 6), color: '#3d4348', at: [0, 2.2, 0], scale: [0.09, 4.4, 0.09] }, { geo: G.cone(8), color: '#3d4348', at: [0, 4.75, 0], scale: [0.42, 0.35, 0.42] }]); f.lampe_licht = P([{ geo: G.ball(8), color: '#ffdf9a', at: [0, 4.4, 0], scale: [0.27, 0.27, 0.27] }], { glut: 1 });
  f.muehle = P([{ geo: G.cyl(0.62, 1, 12), color: '#ece2cf', at: [0, 4.5, 0], scale: [2.6, 9, 2.6] }, { geo: G.cone(12), color: '#7c4a38', at: [0, 10, 0], scale: [2, 2.2, 2] }, { geo: G.box(), color: '#5a4030', at: [0, 1.1, 2.4], scale: [1.1, 2.1, 0.4] }], { gerade: 2 });
  const fl = [{ geo: G.cyl(1, 1, 8), color: '#5a4030', at: [0, 0, -0.5], rot: [PI / 2, 0, 0], scale: [0.25, 1.4, 0.25] }]; for (let i = 0; i < 4; i++) { const a = (i * PI) / 2; fl.push({ geo: G.box(), color: '#6b4d3a', at: [Math.sin(a) * 2.6, Math.cos(a) * 2.6, 0], rot: [0, 0, -a], scale: [0.16, 5.2, 0.12] }, { geo: G.box(), color: '#f0e6d2', at: [Math.sin(a) * 3.1 + Math.cos(a) * 0.45, Math.cos(a) * 3.1 - Math.sin(a) * 0.45, 0], rot: [0, 0, -a], scale: [0.85, 3.8, 0.05] }); }
  f.muehle_rad = P(fl, { dreh: [0, 8.6, 2.6], gerade: 2 });
  for (const [n, wand, dach, w, d, h] of [['haus1', '#efe2c8', '#a4553f', 7, 8.5, 4.6], ['haus2', '#d9c2a2', '#7a4a3a', 8, 7, 6.6], ['haus3', '#c9d2cf', '#5d6470', 9, 8, 5.6]]) { const q = haus({ w, d, h, wand, dach }); f[n] = P(q.fest, { gerade: 2 }); f[`${n}_licht`] = P(q.fenster, { glut: 1, gerade: 2 }); }
  return f;
}
// Ein Haus, Front zeigt nach +z
export function haus({ w, d, h, wand, dach, tuer = '#6b4632', first = 0.55, fenster = 1 }) {
  const fest = [{ geo: G.box(), color: wand, at: [0, h / 2, 0], scale: [w, h, d] }], f = [], r = w * first, l = Math.hypot(w / 2 + 0.4, r + 0.2);
  const gi = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(0, r)]);
  for (const s of [1, -1]) fest.push({ geo: new THREE.ShapeGeometry(gi), color: wand, at: [0, h, (s * d) / 2], rot: [0, s > 0 ? 0 : PI, 0] }, { geo: G.box(), color: dach, at: [(s * w) / 4 + s * 0.12, h + r / 2, 0], rot: [0, 0, -s * Math.atan2(r, w / 2)], scale: [l, 0.24, d + 0.9] });
  fest.push({ geo: G.box(), color: '#8a5a46', at: [w * 0.24, h + r * 0.85, -d * 0.2], scale: [0.7, 1.9, 0.7] }, { geo: G.box(), color: tuer, at: [0, 1.1, d / 2 + 0.03], scale: [1.15, 2.2, 0.12] });
  if (fenster) for (let y = 1.6; y < h - 0.7; y += 2.4) { const n = Math.max(2, Math.floor(w / 2.6)); for (const [ax, L, off, m] of [[0, w, d / 2, 1], [0, w, -d / 2, -1], [1, d, w / 2, 1], [1, d, -w / 2, -1]]) for (let i = 0; i < n; i++) { const u = ((i + 0.5) / n - 0.5) * L; if (y < 2 && !ax && m > 0 && Math.abs(u) < 1.2) continue; const at = ax ? [off + m * 0.02, y, u] : [u, y, off + m * 0.02], sc = ax ? [0.1, 1.2, 0.9] : [0.9, 1.2, 0.1]; f.push({ geo: G.box(), color: (i * 7 + y * 3) % 5 < 3.4 ? '#ffd88c' : '#6d7f8c', at, scale: sc }); fest.push({ geo: G.box(), color: '#f7f1e2', at: at.map((v, j) => v - (j === (ax ? 0 : 2) ? m * 0.03 : 0)), scale: sc.map((v, j) => (j === (ax ? 0 : 2) ? v : v + 0.24)) }); } }
  return { fest, fenster: f };
}
// Gegenstände, vielfach: Licht wie überall, Farbe pro Ecke, Ort pro Stück
export function dingMat(o = {}) {
  return new THREE.ShaderMaterial({ uniforms: uni({ uGlow: { value: o.glut || 0 }, uTint: { value: new THREE.Color(1, 1, 1) }, uDreh: { value: new THREE.Vector3(...(o.dreh || [0, 0, 0])) } }), side: o.beid || o.laub ? THREE.DoubleSide : THREE.FrontSide,
    vertexShader: `${LICHT} attribute vec3 color; varying vec3 vC, vN, vP; uniform vec3 uDreh; void main(){ vC = color; vec3 q = position, m = normal;
      ${o.dreh ? 'float w = uTime * .55; mat3 D = mat3(cos(w), sin(w), 0., -sin(w), cos(w), 0., 0., 0., 1.); q = D * q + uDreh; m = D * m;' : ''}
      ${o.laub ? 'q += normal * sin(uTime * 1.6 + position.x * 3. + position.y * 2.) * .06 * uWind;' : ''}
      mat4 M = modelMatrix; ${o.einzeln ? '' : '\n#ifdef USE_INSTANCING\n M = modelMatrix * instanceMatrix;\n#endif\n'}
      vec4 w4 = M * vec4(q, 1.); vN = normalize(mat3(M) * m); vP = w4.xyz; gl_Position = projectionMatrix * viewMatrix * vec4(bieg(vP), 1.); }`,
    fragmentShader: `${LICHT} uniform float uGlow; uniform vec3 uTint; varying vec3 vC, vN, vP; void main(){ vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n; vec3 a = vC * uTint;
      a = mix(a, vec3(.93, .95, 1.), smoothstep(.45, .9, n.y) * uSnow * .8 * (1. - uGlow)); vec3 c = lit(a, n, vP, mix(.7, 1., smoothstep(-.4, .6, n.y)), shadow(vP)); c = mix(c, a * 1.2, uGlow * uNight);
      gl_FragColor = vec4(fogged(c, vP), 1.); }` });
}

const CH = 60, VOR = 9, ZURUECK = 4;      // Stückelung des Weges in Metern
export function buildReise({ klein, sky, fall }) {
  const scene = new THREE.Scene(), welt = new THREE.Group(); scene.add(welt);
  const er = buildLaeufer({ klein }); scene.add(er.root);
  let plan = [], weg = 0, v = 0, vZu = 0, ruhig = false, blick = 'reiten', onTritt = null, onAnkunft = null, halt = Infinity, zeit = 0, saat = 1;
  const F = formen(), inst = {};
  for (const k in F) { const MAX = /buschel|lila|farn|blume/.test(k) ? 900 : /tanne|busch|schilf/.test(k) ? 620 : 260, m = new THREE.InstancedMesh(F[k].geo, dingMat(F[k]), MAX); m.frustumCulled = false; m.count = 0; inst[k] = m; welt.add(m); }

  // Welche Landschaft gilt bei Meter s? (weiche Übergänge)
  const cum = []; let ende = 0;
  const lage = (s) => { const o = {}; let i = 0; while (i < plan.length - 1 && s > cum[i]) i++; const vor = i ? cum[i - 1] : -1e9, nach = cum[i], B = 34; const a = i ? S(s, vor - B, vor + B) : 1, b = i < plan.length - 1 ? S(s, nach - B, nach + B) : 0; if (i && a < 1) o[plan[i - 1].art] = (o[plan[i - 1].art] || 0) + 1 - a; o[plan[i].art] = (o[plan[i].art] || 0) + Math.min(a, 1 - b); if (b > 0) o[plan[i + 1].art] = (o[plan[i + 1].art] || 0) + b; return o; };
  const w = (L, k) => L[k] || 0;
  const grat = (x, s) => { let h = 0, a = 1, f = 0.013; for (let i = 0; i < 4; i++) { h += a * (1 - Math.abs(Math.sin(x * f + i * 2.1 + Math.sin(s * f * 0.8 + i) * 1.4) * Math.cos(s * f * 1.1 + i * 1.3 + Math.sin(x * f * 0.7) * 1.1))); a *= 0.5; f *= 2.07; } return h / 1.87; };
  function hoehe(x, s, L = lage(s)) {
    const ax = Math.abs(x), r = S(ax, 11, 62), flach = 1 - w(L, 'platz') * (x > -70 ? 1 : 0);
    let h = ((Math.sin(x * 0.05 + 1.3 + s * 0.012) * 1.6 + Math.sin(s * 0.043 + x * 0.021) * 1.4 + 1.6) * r + Math.max(0, Math.sin(x * 0.31) * Math.cos(s * 0.27)) * 0.16) * (1 + w(L, 'wald') * 0.7 - w(L, 'dorf') * 0.55) * flach;
    h += S(ax, 95, 330) * (16 + 11 * Math.sin(s * 0.009 + (x > 0 ? 2 : 0))) * (1 - w(L, 'berge')) * (1 - w(L, 'see') * 0.4) * (x > 0 ? 1 - w(L, 'meer') : 1);
    const b = w(L, 'berge'); if (b > 0) h += b * (S(ax, 17, 150) * 88 * (0.25 + grat(x, s) * 0.95) + S(ax, 13, 40) * 5 * grat(x * 3, s * 3));
    const m = w(L, 'meer'); if (m > 0) h += (-7 - h) * m * S(x + Math.sin(s * 0.03) * 5, 19, 40);
    const q = w(L, 'see'); if (q > 0) h += (-5.2 - h) * q * (1 - S(ax + Math.sin(s * 0.021 + (x > 0 ? 1 : 3)) * 16, 84, 128));
    return h;
  }

  // Boden in Stücken
  const NX = klein ? 44 : 60, NZ = 14, boden = new THREE.ShaderMaterial({ uniforms: uni(), vertexShader: `${LICHT} attribute vec4 aA, aB; varying vec4 vA, vB; varying vec3 vP, vN, vQ; void main(){ vA = aA; vB = aB; vQ = position; vN = normal; vP = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(bieg(vP), 1.); }`,
    fragmentShader: `${LICHT} uniform vec3 uGrassA, uGrassB; varying vec4 vA, vB; varying vec3 vP, vN, vQ; void main(){ vec3 n = normalize(vN); vec2 q = vQ.xz; float a1 = noise(q * .16) * .6 + noise(q * .9) * .4, gross = noise(q * .035);
      vec3 a = mix(uGrassA, uGrassB, a1) * (.7 + .22 * noise(q * vec2(1.4, 3.8)) + .16 * gross);
      a = mix(a, a * vec3(.62, .74, .6), vA.x * (.55 + .45 * a1));
      vec2 fz = floor((q + vec2(sin(q.y * .02) * 6., 0.)) / vec2(34., 46.)); float fh = h1(fz + 3.); vec2 fr = fract((q + vec2(sin(q.y * .02) * 6., 0.)) / vec2(34., 46.)); float rand = smoothstep(.0, .03, fr.x) * smoothstep(1., .97, fr.x) * smoothstep(0., .022, fr.y) * smoothstep(1., .978, fr.y);
      vec3 feld = fh < .28 ? vec3(.83, .68, .34) : fh < .5 ? vec3(.55, .62, .3) : fh < .68 ? vec3(.48, .36, .27) : fh < .84 ? vec3(.88, .78, .3) : vec3(.42, .55, .3); float rille = .88 + .12 * sin((fh > .5 ? q.x : q.y) * 3.4); a = mix(a, mix(a * .8, feld * rille * (.85 + .25 * a1), rand), vA.y * smoothstep(11., 17., abs(q.x)));
      a = mix(a, mix(vec3(.47, .37, .56), vec3(.6, .47, .7), a1) * .95, vA.z * smoothstep(.3, .62, noise(q * .11) * .6 + noise(q * .5) * .4) * .85);
      a = mix(a, vec3(.82, .73, .56) * (.9 + .16 * noise(q * 2.4)), clamp(vA.w * smoothstep(-6., 16., q.x + 7. * noise(q * .06)) + smoothstep(.5, -.5, vQ.y) * step(vQ.y, .6) * max(vA.w, vB.y), 0., 1.));
      float fels = vB.x * smoothstep(.93, .72, n.y + (a1 - .5) * .2); a = mix(a, mix(vec3(.45, .43, .42), vec3(.6, .57, .54), noise(q * .4)), fels);
      a = mix(a, vec3(.93, .95, 1.), vB.x * smoothstep(34., 52., vQ.y + a1 * 16.) * smoothstep(.45, .75, n.y));
      float pfad = max(vB.z * smoothstep(6.9, 6.1, abs(q.x) + noise(q * .5)), 0.); a = mix(a, vec3(.6, .53, .44) * (.86 + .24 * noise(q * vec2(3., 3.))), pfad * .85);
      if (vB.w > .01 && q.x < 9. && q.x > -52.) { float st = smoothstep(-31.4, -31.2, q.x) * smoothstep(-24.6, -24.8, q.x); vec3 pf = vec3(.66, .61, .55) * (.88 + .12 * step(.08, fract(q.x * .8)) * step(.08, fract(q.y * .8 + floor(q.x * .8) * .5))), as = vec3(.36, .36, .38) * (.94 + .1 * noise(q * 5.)); as = mix(as, vec3(.86), step(abs(q.x + 28.), .09) * step(.5, fract(q.y * .22))); a = mix(a, mix(pf, as, st), vB.w * smoothstep(-52., -47., q.x)); }
      a = mix(a, vec3(.9, .93, .98), uSnow * smoothstep(.28, .6, noise(q * .22) * .55 + noise(q * 1.1) * .25 + .22) * (1. - vB.w * .7) * (1. - pfad * .6));
      gl_FragColor = vec4(fogged(lit(a, n, vP, contact(vP), shadow(vP)), vP), 1.); }` });
  const stuecke = new Map();
  function stueck(c) {
    const g = new THREE.PlaneGeometry(1, CH, NX, NZ).rotateX(-PI / 2), p = g.attributes.position, A = [], B = [], s0 = c * CH + CH / 2, Ls = new Map();
    for (let i = 0; i < p.count; i++) { const u = p.getX(i) * 2, x = Math.sign(u) * (Math.abs(u) * 60 + Math.pow(Math.abs(u), 2.6) * 330), s = s0 - p.getZ(i), key = Math.round(s * 10); let L = Ls.get(key); if (!L) Ls.set(key, L = lage(s)); p.setXYZ(i, x, hoehe(x, s, L), -s); A.push(w(L, 'wald'), w(L, 'felder'), w(L, 'heide'), w(L, 'meer')); B.push(w(L, 'berge'), w(L, 'see'), w(L, 'dorf'), w(L, 'platz')); }
    // Normalen aus der Höhe selbst, damit keine Naht zu sehen ist
    const N = g.attributes.normal; for (let i = 0; i < p.count; i++) { const x = p.getX(i), s = -p.getZ(i), e = 0.8 + Math.abs(x) * 0.02, L = Ls.get(Math.round(s * 10)); const n = new THREE.Vector3(hoehe(x - e, s, L) - hoehe(x + e, s, L), 2 * e, -(hoehe(x, s + e) - hoehe(x, s - e)) * -1).normalize(); N.setXYZ(i, n.x, n.y, n.z); }
    g.setAttribute('aA', new THREE.Float32BufferAttribute(A, 4)); g.setAttribute('aB', new THREE.Float32BufferAttribute(B, 4));
    const mesh = new THREE.Mesh(g, boden); mesh.frustumCulled = false; welt.add(mesh);
    const rnd = mulberry(saat * 977 + c * 131), dinge = [], M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), haeuser = [];
    for (const art of ARTEN) for (const [was, n, von, bis, g0, g1, seite] of LAND[art].dinge) for (let i = 0; i < n * (klein && n > 30 ? 0.6 : 1); i++) {
      const s = (c + rnd()) * CH, r1 = rnd(), r2 = rnd(), r3 = rnd(), r4 = rnd(); if (rnd() > w(lage(s), art) || (n < 1 && r4 > n)) continue;
      const x = (seite || (r1 < 0.5 ? -1 : 1)) * (von + Math.pow(r2, 1.5) * (bis - von)); let gr = g0 + r3 * (g1 - g0); const hoch = /tanne|baum|birke|haus|muehle/.test(was);
      if (w(lage(s), 'platz') > 0.02 && x < 12) continue;
      if (hoch && x < 0 && x > -50 && !/haus/.test(was)) { if (r4 < 0.6) continue; gr *= 0.7; }       // Blick von der Seite freihalten
      if (/haus|muehle/.test(was)) { if (haeuser.some(([a, b]) => Math.hypot(a - x, b - s) < 13)) continue; haeuser.push([x, s]); } else if (hoch && haeuser.some(([a, b]) => Math.hypot(a - x, b - s) < 7)) continue;
      const h = F[was].wasser ? -1.25 : hoehe(x, s); if (!F[was].wasser && h < -1) continue; if (F[was].wasser && hoehe(x, s) > -3) continue;
      const ry = F[was].gerade === 2 ? (x > 0 ? -PI / 2 : PI / 2) + (r4 - 0.5) * 0.3 : F[was].gerade ? (r4 - 0.5) * 0.2 : r4 * PI * 2;
      M.compose(new THREE.Vector3(x, h - (hoch ? 0.25 : 0.05), -s), Q.setFromEuler(E.set(0, ry, 0)), new THREE.Vector3(gr, gr * (0.92 + r1 * 0.2), gr)); dinge.push([was, M.clone()]);
    }
    return { mesh, dinge, weg() { welt.remove(mesh); g.dispose(); } };
  }
  function versorgen() {
    const c0 = Math.floor(weg / CH) - ZURUECK, c1 = Math.floor(weg / CH) + VOR; let neu = false;
    for (const [c, q] of stuecke) if (c < c0 || c > c1) { q.weg(); stuecke.delete(c); neu = true; }
    let n = 0; const erst = stuecke.size < 4; for (let c = Math.floor(weg / CH); c <= c1; c++) if (!stuecke.has(c) && (erst || n++ < 1)) { stuecke.set(c, stueck(c)); neu = true; }
    for (let c = c0; c < Math.floor(weg / CH); c++) if (!stuecke.has(c) && (erst || n++ < 1)) { stuecke.set(c, stueck(c)); neu = true; }
    if (!neu) return;
    const z = {}; for (const k in inst) z[k] = 0;
    for (const q of stuecke.values()) for (const [was, m] of q.dinge) for (const k of [was, `${was}_laub`, `${was}_licht`, `${was}_rad`]) { const I = inst[k]; if (I && z[k] < I.instanceMatrix.count) I.setMatrixAt(z[k]++, m); }
    for (const k in inst) { inst[k].count = z[k]; inst[k].instanceMatrix.needsUpdate = true; }
  }
  const wasser = new THREE.Mesh(new THREE.PlaneGeometry(900, 900, 60, 60).rotateX(-PI / 2), new THREE.ShaderMaterial({ uniforms: uni({ uWeg: { value: 0 } }), transparent: true,
    vertexShader: `${LICHT} varying vec3 vP; void main(){ vP = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(bieg(vP), 1.); }`,
    fragmentShader: `${LICHT} uniform float uWeg; varying vec3 vP; void main(){ vec3 v = normalize(cameraPosition - vP); float d = distance(vP, cameraPosition), fl = 1. / (1. + d * .03); vec2 q = (vP.xz - vec2(0., uWeg)) * .32; float t = uTime;
      float a = noise(q + vec2(t * .3, t * .4)) + noise(q * 2.3 + vec2(-t * .3, t * .5)) * .5, b = noise(q.yx + vec2(t * .3, -t * .2)) + noise(q.yx * 2.1 + t * .4) * .5; vec3 n = normalize(vec3((a - .75) * .34 * fl, 1., (b - .75) * .34 * fl));
      float f = .03 + .97 * pow(1. - max(0., dot(n, v)), 4.); vec3 r = reflect(-v, n), sky = mix(uFogCol, uSky, smoothstep(0., .6, r.y)), deep = vec3(.13, .33, .37) * (uSky * .7 + uKeyCol * .4), c = mix(deep, sky, clamp(f + .1, 0., .9));
      c += uKeyCol * pow(max(0., dot(r, uKey)), 90.) * 1.1; for (int i = 0; i < 4; i++) { float e = distance(vP.xz, uFuss[i].xy); c += (uSky * .5 + uKeyCol * .3) * smoothstep(.35, 0., abs(fract(e * .22 - t * .5) - .5)) * exp(-e * .28) * step(1.4, e) * .5; }
      gl_FragColor = vec4(fogged(c, vP), .93); }` })); wasser.position.y = -1.3; wasser.frustumCulled = false; wasser.renderOrder = 2; scene.add(wasser);

  // Vögel, die ein Stück mitfliegen
  const vg = new THREE.BufferGeometry(); vg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -0.5, 0, 0, 0.6, -1.5, 0, 0.1, 0, 0, -0.5, 0, 0, 0.6, 1.5, 0, 0.1], 3)); vg.setAttribute('aO', new THREE.InstancedBufferAttribute(new Float32Array(Array.from({ length: 9 }, (_, i) => { const r = Math.ceil(i / 2), s = i % 2 ? 1 : -1; return [s * r * 2.3, Math.sin(i * 2) * 0.5, r * 2, i * 1.3]; }).flat()), 4)); const vgi = new THREE.InstancedBufferGeometry(); vgi.attributes = vg.attributes; vgi.instanceCount = 9;
  const voegel = new THREE.Mesh(vgi, new THREE.ShaderMaterial({ uniforms: uni(), side: THREE.DoubleSide, vertexShader: 'attribute vec4 aO; uniform float uTime; varying float vW; void main(){ vec3 p = position; float f = sin(uTime * 7. + aO.w * 4.) * smoothstep(-.4, .5, sin(uTime * .7 + aO.w)); p.y += abs(p.x) * (.12 + f * .55); vW = abs(position.x); p.x *= .9; vec4 w = modelMatrix * vec4(p + aO.xyz, 1.); gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: 'uniform vec3 uSky, uKeyCol; varying float vW; void main(){ gl_FragColor = vec4(mix(vec3(.9), vec3(.32, .33, .36), smoothstep(.7, 1.3, vW)) * (uSky * .6 + uKeyCol * .5), 1.); }' }));
  voegel.frustumCulled = false; scene.add(voegel);

  const platz = buildPlatz({ klein }); platz.group.visible = false; welt.add(platz.group);
  const BLICKE = {
    reiten: { p: [0, 30, 12], t: [0, 19.4, -26], wide: 28, tall: 17, frei: 1.5 },
    seite: { p: [-62, 13, -14], t: [0, 12.4, -3], wide: 50, tall: 47, frei: 1.2 },
    vorn: { p: [-17, 9, -60], t: [0, 14.6, -9], wide: 40, tall: 27, frei: 1.2 },
    kueste: { p: [-46, 21, 26], t: [16, 9, -36], wide: 62, tall: 44, frei: 1.2 },
    gipfel: { p: [-30, 7, 40], t: [2, 21, -30], wide: 58, tall: 46, frei: 1.2 },
    weit: { p: [-90, 34, 62], t: [0, 9, -24], wide: 110, tall: 70, frei: 1.2 },
  };
  const LAUB = { spring: srgb('#8fae55'), summer: srgb('#6f9147'), autumn: srgb('#d5953a'), winter: srgb('#8a7f62') }, tint = new THREE.Color();
  let person = null, pose = POSES.sit, eltern = null, licht = 0;
  return {
    scene, er, platz, BLICKE,
    get weg() { return weg; }, get v() { return v; }, get blick() { return blick; }, get gelaende() { const L = lage(weg); return Object.keys(L).sort((a, b) => L[b] - L[a])[0]; },
    start({ route, saat: s = 1, still = false, ab = 0 }) {
      saat = s; ruhig = still; for (const q of stuecke.values()) q.weg(); stuecke.clear();
      plan = route.map((r) => ({ art: r.art, len: r.len })); cum.length = 0; ende = 0; for (const r of plan) cum.push(ende += r.len);
      weg = ab; v = 0; vZu = 0; halt = Infinity; blick = 'reiten'; er.zu.dreh = er.zu.nick = er.zu.senk = 0; er.zu.auge = 1; platz.group.visible = false;
      const i = plan.findIndex((r) => r.art === 'platz'); if (i >= 0) { const m = cum[i] - plan[i].len / 2; platz.group.position.z = -m; platz.group.visible = true; }
      versorgen();
    },
    laenge: () => ende, hier: () => { let i = 0; while (i < plan.length - 1 && weg > cum[i]) i++; return i; }, mitte: (i) => cum[i] - plan[i].len / 2,
    // Eine Endlosreise bekommt hinten neue Stücke
    mehr(r) { plan.push(r); cum.push(ende += r.len); },
    geh(x) { vZu = x; }, halteBei(m, f) { halt = m; onAnkunft = f; }, tritt(f) { onTritt = f; },
    setBlick(b) { blick = b; }, eigenerBlick(b) { const z = weg + platz.group.position.z, f = (q) => q && [q[0], q[1], q[2] + z]; BLICKE.eigen = { ...b, p: f(b.p), t: f(b.t), tt: f(b.tt), pt: f(b.pt), frei: 0.6 }; blick = 'eigen'; }, platzBei: () => -platz.group.position.z,
    blickDaten: () => BLICKE[blick],
    hoeheBei: (x, z) => hoehe(x, weg - z),
    uebernehmen(p, alt) { person = p; eltern = alt; scene.add(p.root, sky.mesh, fall.group); }, zurueck() { eltern?.add(person.root, sky.mesh, fall.group); person = null; platz.leer(); },
    dichte(f) { er.dichte(f); },
    jahr(se) { const l = se.winter < 0.55; for (const k in inst) if (F[k].laub === 1) inst[k].visible = l; tint.setRGB(0, 0, 0); for (const k in LAUB) tint.add(LAUB[k].clone().multiplyScalar(se[k])); for (const k in inst) if (F[k].laub) inst[k].material.uniforms.uTint.value.copy(tint); platz.jahr(tint, l); },
    tick(dt, atem) {
      zeit += dt; const rest = halt - weg; let ziel = vZu; if (rest < 26) ziel = Math.min(ziel, Math.max(0.9, rest * 0.22));
      v += C(ziel - v, -dt * 2.2, dt * 1.6); if (rest <= 0.02 && halt < 1e9) { v = 0; vZu = 0; halt = Infinity; const f = onAnkunft; onAnkunft = null; f?.(); }
      weg += Math.min(v * dt, Math.max(0, halt - weg)); welt.position.z = weg; wasser.material.uniforms.uWeg.value = weg; versorgen();
      KURVE.value = ruhig || platz.belebt ? 0 : Math.sin(weg * 0.0075) * 0.6 * S(Math.abs(platz.group.visible ? weg + platz.group.position.z : 999), 90, 260);
      er.tick(dt, v, (x, z) => hoehe(x, weg - z), ruhig, (x, z) => onTritt?.(x, z, hoehe(x, weg - z) < -2)); er.beineZeigen(blick !== 'reiten');
      const f = (zeit * 0.011 + 0.35) % 1; voegel.visible = f < 0.55 && U.uNight.value < 0.7 && blick !== 'eigen'; voegel.position.set(-26 + Math.sin(f * 9) * 9, 25 + Math.sin(f * 14) * 3, 40 - f * 260);
      if (person && !platz.belebt) { const k = er.krone(); pose = blend(pose, { ...POSES.sit, nod: -4, look: 16 * Math.sin(zeit * 0.31), bend: 4, side: Math.sin(zeit * 2.5) * 1.5 * Math.min(1, v) }, Math.min(1, dt * 5)); person.root.position.set(k.x, k.y - 0.5, k.z); person.root.rotation.set(0, PI - er.hals.rotation.y * -1, 0); person.pose(pose, 'sit', atem); }
      platz.tick(dt, zeit, person, atem);
    },
  };
}
