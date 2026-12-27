import * as THREE from 'three';
import { U, LIGHT, uniforms, mulberry, srgb } from './shared.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const norm = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };

// Kopf: Mitte und Blickrichtung
const HC = [-9.6, 2.9, 5.6];
const FD = norm([-0.3, -0.2, 0.93]);
const SD = norm([FD[2], 0, -FD[0]]);            // zu seiner linken Seite (im Bild rechts)
const UP = norm([-FD[0] * FD[1], 1 - FD[1] * FD[1], -FD[2] * FD[1]]);
const at = (f, s, u) => [0, 1, 2].map((i) => HC[i] + FD[i] * f + SD[i] * s + UP[i] * u);

// Bausteine: Ellipsoid e (Mitte, Radien) oder verjüngte Kapsel c (von, bis, r1, r2)
// flow: Strichrichtung des Fells, reg: Färbung, fur: Haarlänge
const PARTS = [
  { e: [[2, 3.3, -1], [9, 5.1, 5.8]], flow: [1, -0.25, 0.15], reg: 'body', fur: 1 },
  { e: [[8.6, 2.9, 1.2], [5, 4.4, 4.7]], flow: [0.8, -0.6, 0.3], reg: 'body', fur: 1 },
  { e: [[-4.8, 3.1, 0.6], [4.8, 4.3, 4.8]], flow: [0.9, -0.5, 0.2], reg: 'body', fur: 1 },
  { c: [[-4.5, 3.6, 1.6], [-8.6, 3.1, 4.6], 3.2, 2.8], flow: [0.7, -0.3, -0.4], reg: 'neck', fur: 1.15 },
  { e: [HC, [3.5, 2.85, 3.3]], flow: 'head', reg: 'head', fur: 0.6 },
  { c: [at(1.8, 0, -0.55), at(4.5, 0, -0.95), 1.75, 1.12], flow: 'head', reg: 'muzzle', fur: 0.32 },
  { c: [at(-0.7, 1.75, 1.9), at(-1.35, 2.75, 3.95), 1.2, 0.42], flow: [0, 1, 0], reg: 'ear', fur: 0.42 },
  { c: [at(-0.7, -1.75, 1.9), at(-1.35, -2.75, 3.95), 1.2, 0.42], flow: [0, 1, 0], reg: 'ear', fur: 0.42 },
  { c: [[-4.6, 1.1, 5.2], [-7.4, 0.85, 10.2], 1.5, 1.25], flow: [-0.5, -0.1, 0.85], reg: 'paw', fur: 0.5 },
  { c: [[-11.5, 1, 4.2], [-13.6, 0.8, 8.4], 1.4, 1.2], flow: [-0.4, -0.1, 0.9], reg: 'paw', fur: 0.5 },
  { c: [[7.6, 1.2, 5.4], [3.2, 0.8, 6.9], 1.6, 1.25], flow: [-0.95, -0.1, 0.3], reg: 'paw', fur: 0.5 },
  { c: [[13, 1.8, -0.5], [13.6, 1.3, 4.6], 1.4, 1.6], flow: [0.1, 0, 1], reg: 'tail', fur: 1.25 },
  { c: [[13.6, 1.3, 4.6], [9.8, 1.25, 8.6], 1.6, 1.7], flow: [-0.7, 0, 0.72], reg: 'tail', fur: 1.35 },
  { c: [[9.8, 1.25, 8.6], [3.6, 1.15, 10.2], 1.7, 1.5], flow: [-1, 0, 0.25], reg: 'tail', fur: 1.35 },
  { c: [[3.6, 1.15, 10.2], [-0.8, 0.95, 10.1], 1.5, 0.6], flow: [-1, 0.05, 0], reg: 'tip', fur: 1.2 },
];

export function partDist(p, a) {
  if (a.e) {
    const [c, r] = a.e;
    const qx = (p[0] - c[0]) / r[0], qy = (p[1] - c[1]) / r[1], qz = (p[2] - c[2]) / r[2];
    const k0 = Math.hypot(qx, qy, qz);
    const k1 = Math.hypot(qx / r[0], qy / r[1], qz / r[2]) || 1e-6;
    return (k0 * (k0 - 1)) / k1;
  }
  const [A, B, r1, r2] = a.c;
  const bx = B[0] - A[0], by = B[1] - A[1], bz = B[2] - A[2];
  const px = p[0] - A[0], py = p[1] - A[1], pz = p[2] - A[2];
  const h = Math.min(1, Math.max(0, (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz)));
  return Math.hypot(px - bx * h, py - by * h, pz - bz * h) - (r1 + (r2 - r1) * h);
}
const SMOOTH = 0.85;
export function sdf(p) {
  let d = 1e9;
  for (const a of PARTS) {
    const b = partDist(p, a);
    const k = a.reg === 'paw' || a.reg === 'tail' || a.reg === 'tip' ? 0.35 : a.reg === 'ear' ? 0.5 : SMOOTH;
    const h = Math.max(k - Math.abs(d - b), 0) / k;
    d = Math.min(d, b) - h * h * k * 0.25;
  }
  return d;
}
export function grad(p, e = 0.05) {
  return norm([0, 1, 2].map((i) => { const a = [...p], b = [...p]; a[i] += e; b[i] -= e; return sdf(a) - sdf(b); }));
}
export function toSurface(from, dir) {
  let p = [...from];
  for (let i = 0; i < 80; i++) { const d = sdf(p); if (d > -0.01) break; const s = Math.max(0.04, -d * 0.7); p = p.map((v, j) => v + dir[j] * s); }
  return p;
}

// Oberflächennetz (naive surface nets)
const skin = (step) => netz(sdf, [-17, -0.6, -8.5], [17, 10.5, 13.5], step);
export function netz(sdf, lo, hi, step) {
  const n = lo.map((l, i) => Math.ceil((hi[i] - l) / step) + 1);
  const f = new Float32Array(n[0] * n[1] * n[2]);
  const id = (x, y, z) => x + n[0] * (y + n[1] * z);
  for (let z = 0; z < n[2]; z++) for (let y = 0; y < n[1]; y++) for (let x = 0; x < n[0]; x++) f[id(x, y, z)] = sdf([lo[0] + x * step, lo[1] + y * step, lo[2] + z * step]);
  const vid = new Int32Array(f.length).fill(-1);
  const pos = [];
  for (let z = 0; z < n[2] - 1; z++) for (let y = 0; y < n[1] - 1; y++) for (let x = 0; x < n[0] - 1; x++) {
    let c = 0, sx = 0, sy = 0, sz = 0;
    const g = [];
    for (let k = 0; k < 8; k++) g.push(f[id(x + (k & 1), y + ((k >> 1) & 1), z + (k >> 2))]);
    for (let a = 0; a < 8; a++) for (const bit of [1, 2, 4]) {
      if (a & bit) continue;
      const b = a | bit;
      if ((g[a] < 0) === (g[b] < 0)) continue;
      const t = g[a] / (g[a] - g[b]);
      sx += (a & 1) + (bit === 1 ? t : 0); sy += ((a >> 1) & 1) + (bit === 2 ? t : 0); sz += (a >> 2) + (bit === 4 ? t : 0);
      c++;
    }
    if (!c) continue;
    vid[id(x, y, z)] = pos.length / 3;
    pos.push(lo[0] + (x + sx / c) * step, lo[1] + (y + sy / c) * step, lo[2] + (z + sz / c) * step);
  }
  const idx = [];
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; flip ? idx.push(a, c, b, a, d, c) : idx.push(a, b, c, a, c, d); };
  for (let z = 1; z < n[2] - 1; z++) for (let y = 1; y < n[1] - 1; y++) for (let x = 1; x < n[0] - 1; x++) {
    const a = f[id(x, y, z)] < 0;
    if (a !== f[id(x + 1, y, z)] < 0) quad(vid[id(x, y - 1, z - 1)], vid[id(x, y, z - 1)], vid[id(x, y, z)], vid[id(x, y - 1, z)], !a);
    if (a !== f[id(x, y + 1, z)] < 0) quad(vid[id(x - 1, y, z - 1)], vid[id(x - 1, y, z)], vid[id(x, y, z)], vid[id(x, y, z - 1)], !a);
    if (a !== f[id(x, y, z + 1)] < 0) quad(vid[id(x - 1, y - 1, z)], vid[id(x, y - 1, z)], vid[id(x, y, z)], vid[id(x - 1, y, z)], !a);
  }
  return { pos, idx };
}

export const COL = Object.fromEntries(Object.entries({ back: '#8a5f42', side: '#c8935a', pale: '#f4e2bd', dark: '#4c3a30', ear: '#9c6a4a' }).map(([k, h]) => [k, srgb(h)]));
export const vnoise = (x, y, z) => Math.sin(x * 0.9 + Math.sin(z * 0.7) * 1.3) * Math.cos(z * 0.8 + Math.sin(y * 0.9)) * 0.5 + Math.sin(x * 2.3 + z * 1.9 + y) * 0.22;

// Welche Farbe, Haarlänge, Strichrichtung hat das Fell hier?
function coat(p, n) {
  let ws = 0, fur = 0;
  const fl = [0, 0, 0];
  const reg = { body: 0, neck: 0, head: 0, muzzle: 0, ear: 0, paw: 0, tail: 0, tip: 0 };
  for (const a of PARTS) {
    const w = Math.exp(-5 * Math.max(0, partDist(p, a) + 0.05));
    if (w < 1e-4) continue;
    ws += w; fur += a.fur * w; reg[a.reg] += w;
    const f = a.flow === 'head' ? norm([p[0] - at(4.6, 0, -0.7)[0], p[1] - at(4.6, 0, -0.7)[1], p[2] - at(4.6, 0, -0.7)[2]]) : a.flow;
    for (let i = 0; i < 3; i++) fl[i] += f[i] * w;
  }
  ws ||= 1;
  for (const k in reg) reg[k] /= ws;
  fur /= ws;
  const nz = vnoise(...p);
  const c = COL.side.clone().lerp(COL.back, THREE.MathUtils.smoothstep(n[1] + nz * 0.35, 0.15, 0.85));
  c.lerp(COL.pale, 0.55 * THREE.MathUtils.smoothstep(-n[1] - nz * 0.2, -0.1, 0.6) * (reg.body + reg.neck));
  c.lerp(COL.pale, Math.min(1, reg.tip * 1.1) * 0.92);
  c.lerp(COL.pale, reg.paw * THREE.MathUtils.smoothstep(p[2], 5.5, 8.5) * 0.7);
  c.lerp(COL.ear, reg.ear * 0.75);
  // Gesicht: helle Schnauze, helle Blesse, dunklere Augenpartie
  const q = [p[0] - HC[0], p[1] - HC[1], p[2] - HC[2]];
  const s = q[0] * SD[0] + q[2] * SD[2];
  const u = q[0] * UP[0] + q[1] * UP[1] + q[2] * UP[2];
  const f = q[0] * FD[0] + q[1] * FD[1] + q[2] * FD[2];
  const face = reg.head + reg.muzzle;
  c.lerp(COL.pale, reg.muzzle * 0.85);
  c.lerp(COL.pale, face * 0.8 * THREE.MathUtils.smoothstep(0.62 - Math.abs(s) + nz * 0.1, 0, 0.35) * THREE.MathUtils.smoothstep(f, 0.4, 1.6));
  c.lerp(COL.pale, face * 0.6 * THREE.MathUtils.smoothstep(-u, 0.5, 1.6));
  // Moos und Wiese auf dem Rücken
  const moss = Math.max(0, THREE.MathUtils.smoothstep(n[1], 0.45, 0.9)) * THREE.MathUtils.smoothstep(nz, -0.05, 0.45) * (reg.body + 0.5 * reg.neck);
  return { c, fur, flow: fl, moss, reg };
}
export const breathW = (p) => Math.exp(-(((p[0] - 0.5) / 7.5) ** 2) - (((p[1] - 4) / 5) ** 2) * 0.6) * (p[2] > 7 ? 0.35 : 1);

// Atem, dazu kleine Bewegungen: ein Ohr zuckt, die Schwanzspitze hebt sich
const v3 = (a) => `vec3(${a.map((v) => v.toFixed(3)).join(', ')})`;
const EAR = [1, -1].map((s) => ({ b: at(-0.7, s * 1.75, 1.9), d: norm(at(-1.35, s * 2.75, 3.95).map((v, i) => v - at(-0.7, s * 1.75, 1.9)[i])) }));
const BREATHE = `uniform vec3 uTwitch; float ohr(vec3 p, vec3 b, vec3 d){ vec3 q = p - b; float h = dot(q, d); return smoothstep(.1, 2.3, h) * smoothstep(1.7, 1.1, length(q - d * h)); }
  vec3 breathe(vec3 p, vec3 n, float w){ vec3 o = p + (n * .42 + vec3(0., .3, 0.)) * w * uBreath;
    o += ${v3(SD.map((v, i) => v * 0.9 - UP[i] * 0.35))} * ohr(p, ${v3(EAR[0].b)}, ${v3(EAR[0].d)}) * uTwitch.x + ${v3(SD.map((v, i) => -v * 0.9 - UP[i] * 0.35))} * ohr(p, ${v3(EAR[1].b)}, ${v3(EAR[1].d)}) * uTwitch.y;
    o.y += smoothstep(4.6, -.6, p.x) * smoothstep(8.2, 9.2, p.z) * step(-2.7, p.x) * step(p.y, 3.2) * uTwitch.z; return o; }`;

export function buildGiant({ tufts = 60000, step = 0.42 } = {}) {
  const group = new THREE.Group();
  const { pos, idx } = skin(step);
  const count = pos.length / 3;
  const nor = [], col = [], wgt = [], coats = [];
  for (let i = 0; i < count; i++) {
    const p = [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]];
    const n = grad(p);
    const k = coat(p, n);
    coats.push(k);
    nor.push(...n);
    col.push(k.c.r * 0.62, k.c.g * 0.6, k.c.b * 0.6);
    wgt.push(breathW(p));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('aW', new THREE.Float32BufferAttribute(wgt, 1));
  g.setIndex(idx);
  const body = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: uniforms(),
    vertexShader: `${LIGHT} ${BREATHE} attribute vec3 color; attribute float aW; varying vec3 vC, vN, vP;
      void main(){ vC = color; vN = normal; vP = breathe(position, normal, aW); gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }`,
    fragmentShader: `${LIGHT} varying vec3 vC, vN, vP; void main(){ vec3 n = normalize(vN);
      float ao = mix(.45, 1., smoothstep(-.2, 4., vP.y)); gl_FragColor = vec4(fogged(lit(vC, n, vP, ao, 1.), vP), 1.); }`,
  }));
  body.frustumCulled = false;
  group.add(body);

  // Fell: gebogene Büschel, gleichmäßig nach Fläche verteilt
  const rnd = mulberry(7);
  const tri = idx.length / 3;
  const cdf = new Float32Array(tri);
  let area = 0;
  const A = V(), B = V(), C = V(), E1 = V(), E2 = V();
  for (let t = 0; t < tri; t++) {
    A.fromArray(pos, idx[t * 3] * 3); B.fromArray(pos, idx[t * 3 + 1] * 3); C.fromArray(pos, idx[t * 3 + 2] * 3);
    const low = (A.y + B.y + C.y) / 3 < 0.05 ? 0 : 1;
    area += E1.subVectors(B, A).cross(E2.subVectors(C, A)).length() * low;
    cdf[t] = area;
  }
  const eyes = [1, -1].map((s) => {
    const dir = norm([0, 1, 2].map((i) => FD[i] * 0.8 + SD[i] * s * 0.56 + UP[i] * 0.3));
    return toSurface(HC, dir);
  });
  const iPos = new Float32Array(tufts * 3), iNor = new Float32Array(tufts * 3), iFlow = new Float32Array(tufts * 3), iCol = new Float32Array(tufts * 4), iPar = new Float32Array(tufts * 4);
  const spots = [];
  for (let i = 0; i < tufts; i++) {
    const r = rnd() * area;
    let a = 0, b = tri - 1;
    while (a < b) { const m = (a + b) >> 1; cdf[m] < r ? (a = m + 1) : (b = m); }
    const ia = idx[a * 3], ib = idx[a * 3 + 1], ic = idx[a * 3 + 2];
    let s = rnd(), t = rnd();
    if (s + t > 1) { s = 1 - s; t = 1 - t; }
    const w = [1 - s - t, s, t], v = [ia, ib, ic];
    const p = [0, 0, 0], n = [0, 0, 0];
    v.forEach((q, j) => { for (let d = 0; d < 3; d++) { p[d] += pos[q * 3 + d] * w[j]; n[d] += nor[q * 3 + d] * w[j]; } });
    const nn = norm(n);
    const k = coats[w[0] > w[1] ? (w[0] > w[2] ? ia : ic) : w[1] > w[2] ? ib : ic];
    const dot = k.flow[0] * nn[0] + k.flow[1] * nn[1] + k.flow[2] * nn[2];
    const fl = norm([0, 1, 2].map((d) => k.flow[d] - nn[d] * dot + (rnd() - 0.5) * 0.35));
    let len = k.fur * (0.72 + rnd() * 0.62);
    const de = Math.min(...eyes.map((e) => Math.hypot(e[0] - p[0], e[1] - p[1], e[2] - p[2])));
    len *= THREE.MathUtils.lerp(0.28, 1, THREE.MathUtils.smoothstep(de, 0.5, 1.7));
    const isMoss = rnd() < k.moss * 0.8;
    const v3 = 0.86 + rnd() * 0.3;
    iPos.set(p, i * 3); iNor.set(nn, i * 3); iFlow.set(fl, i * 3);
    iCol.set([k.c.r * v3, k.c.g * v3, k.c.b * v3, isMoss ? 1 : 0], i * 4);
    iPar.set([len, rnd(), breathW(p), k.reg.muzzle + k.reg.ear > 0.4 ? 0.62 : 1], i * 4);
    if (nn[1] > 0.3 && nn[2] > -0.15 && p[1] > 2.6 && k.reg.body > 0.7 && spots.length < 900) spots.push({ p, n: nn, w: breathW(p) });
  }
  const blade = new THREE.InstancedBufferGeometry();
  // zwei Segmente, spitz
  blade.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, -0.78, 0.45, 0, 0.78, 0.45, 0, 0, 1, 0], 3));
  blade.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4]);
  blade.setAttribute('iPos', new THREE.InstancedBufferAttribute(iPos, 3));
  blade.setAttribute('iNor', new THREE.InstancedBufferAttribute(iNor, 3));
  blade.setAttribute('iFlow', new THREE.InstancedBufferAttribute(iFlow, 3));
  blade.setAttribute('iCol', new THREE.InstancedBufferAttribute(iCol, 4));
  blade.setAttribute('iPar', new THREE.InstancedBufferAttribute(iPar, 4));
  blade.instanceCount = tufts;
  const fur = new THREE.Mesh(blade, new THREE.ShaderMaterial({
    uniforms: uniforms(), side: THREE.DoubleSide,
    vertexShader: `${LIGHT} ${BREATHE} uniform vec3 uMoss; uniform float uPetOn; uniform vec4 uPet[10]; uniform vec3 uPetDir[10];
      attribute vec3 iPos, iNor, iFlow; attribute vec4 iCol, iPar; varying vec3 vCol;
      void main(){
        float t = position.y, L = iPar.x * mix(1., 1.15, iCol.a);
        vec3 b = breathe(iPos, iNor, iPar.z);
        float g = gust(b.xz) * uWind;
        vec3 fl = normalize(iFlow + vec3(.5, 0., .15) * g * 1.3);
        float lay = mix(.72, .3, iCol.a), pressed = 0.;
        if (uPetOn > .01) {
          for (int i = 0; i < 10; i++) { float w = uPet[i].w * smoothstep(1.9, .5, distance(iPos, uPet[i].xyz)); fl = mix(fl, normalize(uPetDir[i] - iNor * dot(uPetDir[i], iNor) + vec3(1e-4)), w); pressed = max(pressed, w); }
          fl = normalize(fl); lay = mix(lay, .97, pressed);
        }
        vec3 side = normalize(cross(fl, iNor)) ;
        vec3 view = normalize(cameraPosition - b);
        side = normalize(mix(side, normalize(cross(view, fl + iNor * .6)), .55));
        float wob = sin(uTime * 2.1 + iPar.y * 40. + b.x) * .05 * uWind * t;
        vec3 p = b + iNor * L * t * (1. - lay * .72 * t) + fl * L * lay * t * t * 1.05 + side * (position.x * iPar.w * mix(.095, .06, iCol.a) * (1. + iPar.y * .5) + wob);
        vec3 n = normalize(iNor + fl * .25 + (iPar.y - .5) * .35 * side);
        vec3 alb = mix(iCol.rgb, uMoss * (.8 + iPar.y * .45), iCol.a);
        alb *= mix(.58, 1.12, t) * (1. + pressed * .3);
        alb = mix(alb, vec3(.95, .97, 1.), smoothstep(.55, .92, iNor.y + (iPar.y - .5) * .4) * uSnow * (1. - pressed * .7) * mix(.35, .95, t));
        float ao = mix(.5, 1.08, smoothstep(-.3, 4.2, b.y)) * mix(.74, 1.12, t);
        vec3 c = lit(alb, n, p, ao, 1.);
        float rim = pow(1. - abs(dot(view, iNor)), 3.) * t;
        c += uKeyCol * rim * .16 * alb;
        vCol = fogged(c, p);
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
      }`,
    fragmentShader: 'varying vec3 vCol; void main(){ gl_FragColor = vec4(vCol, 1.); }',
  }));
  fur.frustumCulled = false;
  group.add(fur);

  // Gesicht
  const face = new THREE.Group();
  const dark = new THREE.ShaderMaterial({
    uniforms: uniforms({ uCol: { value: srgb('#2a1f1c') }, uShine: { value: 0.35 } }),
    vertexShader: 'varying vec3 vN, vP; void main(){ vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position,1.); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `${LIGHT} uniform vec3 uCol; uniform float uShine; varying vec3 vN, vP; void main(){ vec3 n = normalize(vN); vec3 v = normalize(cameraPosition - vP);
      float s = pow(max(0., dot(reflect(-normalize(vec3(.3,.9,.5)), n), v)), 26.) * uShine; gl_FragColor = vec4(fogged(lit(uCol, n, vP, 1., 1.) + s * (uSky + .1), vP), 1.); }`,
  });
  const nose = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), dark);
  nose.position.set(...at(5.5, 0, -0.62));
  nose.scale.set(0.72, 0.5, 0.46);
  nose.lookAt(V(...at(9, 0, -0.9)));
  face.add(nose);
  // Mund
  for (const s of [1, -1]) {
    const pts = [];
    for (let i = 0; i <= 8; i++) {
      const t = i / 8;
      const start = at(3.6, s * t * 0.55, -1.2 - Math.sin(t * Math.PI) * 0.18 + t * 0.16);
      const dir = norm([0, 1, 2].map((d) => FD[d] * (1 - t * 0.3) + SD[d] * s * t * 0.55 - UP[d] * 0.12));
      const q = toSurface(start, dir);
      const n = grad(q);
      pts.push(V(...q.map((v, d) => v + n[d] * 0.26)));
    }
    face.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.065, 6), dark));
  }
  const lids = [], balls = [];
  for (const [i, e] of eyes.entries()) {
    const s = i ? -1 : 1;
    const n = grad(e);
    const side = norm(SD.map((v, d) => v * s - n[d] * (SD[0] * s * n[0] + SD[2] * s * n[2])));
    const up = norm([n[1] * side[2] - n[2] * side[1], n[2] * side[0] - n[0] * side[2], n[0] * side[1] - n[1] * side[0]].map((v) => v * -s));
    if (up[1] < 0) up.forEach((v, d) => { up[d] = -v; });
    const pts = [];
    for (let k = 0; k <= 12; k++) {
      const t = (k / 12) * 2 - 1;
      const raw = e.map((v, d) => v + side[d] * t * 0.86 + up[d] * (t * t * 0.34 - 0.2 - t * 0.06));
      const nn = grad(raw);
      const dd = sdf(raw);
      pts.push(V(...raw.map((v, d) => v - nn[d] * dd + nn[d] * 0.24)));
    }
    const lid = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.085, 8), dark);
    lids.push(lid);
    face.add(lid);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.62, 20, 16), dark.clone());
    ball.material.uniforms = uniforms({ uCol: { value: srgb('#3a2415') }, uShine: { value: 1.4 } });
    ball.position.set(...e.map((v, d) => v - n[d] * 0.18));
    ball.quaternion.setFromUnitVectors(V(0, 0, 1), V(...n));
    ball.scale.set(1, 0.01, 1);
    ball.visible = false;
    balls.push(ball);
    face.add(ball);
  }
  group.add(face);

  return {
    group, spots, eyes, side: V(...SD),
    head: V(...at(1, 0, 1)), crown: V(...at(-0.4, 0, 3.4)), nosePos: V(...at(5.9, 0, -0.6)),
    // 0 zu … 1 offen
    look(v) {
      for (const b of balls) { b.visible = v > 0.02; b.scale.y = Math.max(0.01, v); }
      for (const l of lids) l.visible = v < 0.5;
    },
    setDensity(k) { blade.instanceCount = Math.floor(tufts * k); },
    hit(ray) { return ray.intersectObject(body, false)[0] || null; },
  };
}
export { U };
