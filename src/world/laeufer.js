import * as THREE from 'three';
import { U, LIGHT, uniforms, mulberry, srgb } from './shared.js';
import { norm, partDist, netz, COL, vnoise } from './giant.js';

// Er, stehend und gehend. Blickt nach -z, Boden bei y = 0. Teile sind starr, das Fell deckt die Gelenke zu.
const a0 = LIGHT.indexOf('  float shadow(vec3 p){'), a1 = LIGHT.indexOf('  vec3 lit(');
export const FUSS = { value: Array.from({ length: 4 }, () => new THREE.Vector3(0, 0, 9)) }, KURVE = { value: 0 };
// Licht für unterwegs: eigener Schatten, weitere Sicht, eine Welt, die sich in der Ferne wegwölbt
export const LICHT = `uniform vec3 uFuss[4]; uniform float uKurve; ${LIGHT.slice(0, a0)}
  float shadow(vec3 p){ return blobShade(p, vec3(0., 12.4, 0.), vec3(5.2, 5., 12.)) * blobShade(p, vec3(0., 18., -13.), vec3(3.4, 3., 4.)); }
  float contact(vec3 p){ float s = 1.; for (int i = 0; i < 4; i++) { vec2 d = p.xz - uFuss[i].xy; s *= 1. - .5 * exp(-dot(d, d) * .14) * max(0., 1. - uFuss[i].z * .45); } return s; }
  vec3 bieg(vec3 p){ float d2 = dot(p.xz, p.xz); p.y -= d2 * .00011; p.x += uKurve * p.z * p.z * .0011; return p; }
${LIGHT.slice(a1).replace('max(0., d - 45.) * .006', 'max(0., d - 130.) * .0026').replace('p.y / 14.', 'p.y / 60.').replace('-d * uFog', '-d * uFog * .55')}`;
export const uni = (x = {}) => uniforms({ uFuss: FUSS, uKurve: KURVE, ...x });

function pelz({ teile, lo, hi, step, tufts, farbe, ausnahme }) {
  const sdf = (p) => { let d = 1e9; for (const a of teile) { const b = partDist(p, a), k = a.weich ?? 0.85, h = Math.max(k - Math.abs(d - b), 0) / k; d = Math.min(d, b) - h * h * k * 0.25; } return d; };
  const grad = (p, e = 0.05) => norm([0, 1, 2].map((i) => { const a = [...p], b = [...p]; a[i] += e; b[i] -= e; return sdf(a) - sdf(b); }));
  const { pos, idx } = netz(sdf, lo, hi, step), n = pos.length / 3, nor = [], col = [], art = [];
  for (let i = 0; i < n; i++) {
    const p = [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]], q = grad(p); let ws = 0, fur = 0; const fl = [0, 0, 0], reg = {};
    for (const a of teile) { const w = Math.exp(-5 * Math.max(0, partDist(p, a) + 0.05)); if (w < 1e-4) continue; ws += w; fur += a.fur * w; reg[a.reg] = (reg[a.reg] || 0) + w; const f = a.flow === 'kopf' ? norm([p[0], p[1] + 0.7, p[2] + 4.6]) : a.flow; for (let j = 0; j < 3; j++) fl[j] += f[j] * w; }
    ws ||= 1; for (const k in reg) reg[k] /= ws;
    const c = COL.side.clone().lerp(COL.back, THREE.MathUtils.smoothstep(q[1] + vnoise(...p) * 0.35, 0.15, 0.85)), moos = farbe(c, p, q, (k) => reg[k] || 0) || 0;
    nor.push(...q); col.push(c.r * 0.62, c.g * 0.6, c.b * 0.6); art.push({ c, fur: fur / ws, fl, moos, schmal: (reg.schnauze || 0) + (reg.ohr || 0) > 0.4 ? 0.62 : 1 });
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
  const rnd = mulberry(teile.length * 31 + tufts), tri = idx.length / 3, cdf = new Float32Array(tri); let area = 0;
  const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3();
  for (let t = 0; t < tri; t++) { A.fromArray(pos, idx[t * 3] * 3); B.fromArray(pos, idx[t * 3 + 1] * 3); C.fromArray(pos, idx[t * 3 + 2] * 3); area += B.sub(A).cross(C.sub(A)).length(); cdf[t] = area; }
  const P = new Float32Array(tufts * 3), N = new Float32Array(tufts * 3), F = new Float32Array(tufts * 3), K = new Float32Array(tufts * 4), L = new Float32Array(tufts * 4);
  for (let i = 0; i < tufts; i++) {
    const r = rnd() * area; let a = 0, b = tri - 1; while (a < b) { const m = (a + b) >> 1; cdf[m] < r ? (a = m + 1) : (b = m); }
    const v = [idx[a * 3], idx[a * 3 + 1], idx[a * 3 + 2]]; let s = rnd(), t = rnd(); if (s + t > 1) { s = 1 - s; t = 1 - t; } const w = [1 - s - t, s, t], p = [0, 0, 0], q = [0, 0, 0];
    v.forEach((j, m) => { for (let d = 0; d < 3; d++) { p[d] += pos[j * 3 + d] * w[m]; q[d] += nor[j * 3 + d] * w[m]; } });
    const nn = norm(q), k = art[v[w.indexOf(Math.max(...w))]], dot = k.fl[0] * nn[0] + k.fl[1] * nn[1] + k.fl[2] * nn[2], fl = norm([0, 1, 2].map((d) => k.fl[d] - nn[d] * dot + (rnd() - 0.5) * 0.35)), h = 0.86 + rnd() * 0.3;
    P.set(p, i * 3); N.set(nn, i * 3); F.set(fl, i * 3); K.set([k.c.r * h, k.c.g * h, k.c.b * h, rnd() < k.moos * 0.8 ? 1 : 0], i * 4); L.set([k.fur * (0.72 + rnd() * 0.62) * (ausnahme ? ausnahme(p) : 1), rnd(), 0, k.schmal], i * 4);
  }
  const b = new THREE.InstancedBufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, -0.78, 0.45, 0, 0.78, 0.45, 0, 0, 1, 0], 3)); b.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4]);
  for (const [k, v, s] of [['iPos', P, 3], ['iNor', N, 3], ['iFlow', F, 3], ['iCol', K, 4], ['iPar', L, 4]]) b.setAttribute(k, new THREE.InstancedBufferAttribute(v, s)); b.instanceCount = tufts;
  return { g, b, tufts, sdf, grad };
}
const HAUT = () => new THREE.ShaderMaterial({ uniforms: uni(),
  vertexShader: 'attribute vec3 color; varying vec3 vC, vN, vP; void main(){ vC = color; vN = mat3(modelMatrix) * normal; vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `${LICHT} varying vec3 vC, vN, vP; void main(){ gl_FragColor = vec4(fogged(lit(vC, normalize(vN), vP, .8, 1.), vP), 1.); }` });
const FELL = () => new THREE.ShaderMaterial({ uniforms: uni(), side: THREE.DoubleSide,
  vertexShader: `${LICHT} uniform vec3 uMoss; attribute vec3 iPos, iNor, iFlow; attribute vec4 iCol, iPar; varying vec3 vCol;
    void main(){ float t = position.y, L = iPar.x * mix(1., 1.15, iCol.a); mat3 R = mat3(modelMatrix); vec3 b = (modelMatrix * vec4(iPos, 1.)).xyz, N = R * iNor;
      float g = gust(b.xz) * uWind; vec3 fl = normalize(R * iFlow + vec3(.5, 0., .15) * g * 1.3); float lay = mix(.72, .3, iCol.a);
      vec3 view = normalize(cameraPosition - b), side = normalize(mix(normalize(cross(fl, N)), normalize(cross(view, fl + N * .6)), .55));
      float wob = sin(uTime * 2.1 + iPar.y * 40. + iPos.x) * .05 * uWind * t;
      vec3 p = b + N * L * t * (1. - lay * .72 * t) + fl * L * lay * t * t * 1.05 + side * (position.x * iPar.w * mix(.095, .06, iCol.a) * (1. + iPar.y * .5) + wob);
      vec3 n = normalize(N + fl * .25 + (iPar.y - .5) * .35 * side), alb = mix(iCol.rgb, uMoss * (.8 + iPar.y * .45), iCol.a) * mix(.58, 1.12, t);
      alb = mix(alb, vec3(.95, .97, 1.), smoothstep(.62, .95, N.y + (iPar.y - .5) * .4) * uSnow * mix(.2, .7, t));
      vec3 c = lit(alb, n, p, mix(.62, 1., smoothstep(-.9, .5, N.y)) * mix(.74, 1.12, t), 1.); c += uKeyCol * pow(1. - abs(dot(view, N)), 3.) * t * .16 * alb;
      vCol = fogged(c, p); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
  fragmentShader: 'varying vec3 vCol; void main(){ gl_FragColor = vec4(vCol, 1.); }' });

export function buildLaeufer({ klein = false } = {}) {
  const S = THREE.MathUtils.smoothstep, k = klein ? 0.62 : 1, st = klein ? 0.5 : 0.42, haut = HAUT(), fell = FELL(), root = new THREE.Group(), teile = [];
  const bau = (q) => { const m = new THREE.Group(), a = new THREE.Mesh(q.g, haut), b = new THREE.Mesh(q.b, fell); a.frustumCulled = b.frustumCulled = false; m.add(a, b); return m; };
  const pel = (o) => { const q = pelz({ ...o, tufts: Math.round(o.tufts * k) }); teile.push(q); return q; };
  const rumpf = pel({ step: st + 0.06, tufts: 25000, lo: [-7, 6, -16], hi: [7, 21, 14.5],
    teile: [{ e: [[0, 13, -4.6], [4.7, 5.1, 6]], flow: [0, -0.35, 1], reg: 'k', fur: 1 }, { e: [[0, 12.7, 1.5], [4.6, 4.7, 7]], flow: [0, -0.3, 1], reg: 'k', fur: 1 }, { e: [[0, 13, 7.2], [4.6, 4.9, 5.2]], flow: [0, -0.5, 1], reg: 'k', fur: 1 }, { c: [[0, 14, -7.6], [0, 17.4, -12], 3.7, 2.9], flow: [0, -0.5, 0.8], reg: 'hals', fur: 1.1 }],
    farbe: (c, p, n, r) => { const z = vnoise(...p); c.lerp(COL.pale, 0.6 * S(-n[1] - z * 0.2, -0.1, 0.6)); c.lerp(COL.pale, 0.5 * r('hals') * S(-n[2], 0.2, 0.9)); return Math.max(0, S(n[1], 0.45, 0.9)) * S(z, -0.05, 0.45) * r('k'); } });
  const augen = [1, -1].map((s) => norm([s * 0.56, 0.3, -0.8]));
  let ort = augen.map(() => [0, 0, 0]);
  const kopfT = [{ e: [[0, 0, 0], [3.5, 2.85, 3.3]], flow: 'kopf', reg: 'kopf', fur: 0.6 }, { c: [[0, -0.55, -1.8], [0, -0.95, -4.5], 1.75, 1.12], flow: 'kopf', reg: 'schnauze', fur: 0.32 }, ...[1, -1].map((s) => ({ c: [[s * 1.75, 1.9, 0.7], [s * 2.75, 3.95, 1.35], 1.2, 0.42], flow: [0, 1, 0], reg: 'ohr', fur: 0.42, weich: 0.5 }))];
  const sd = (p) => Math.min(...kopfT.map((a) => partDist(p, a)));
  ort = augen.map((d) => { let p = d.map((q) => q * 1.2); for (let i = 0; i < 200; i++) { const v = sd(p); if (v > -0.01) break; p = p.map((q, j) => q + d[j] * Math.max(0.03, -v * 0.6)); } return p; });
  const kopf = pel({ step: klein ? 0.34 : 0.28, tufts: 15000, lo: [-5, -4, -7], hi: [5, 5.4, 5], teile: kopfT, ausnahme: (p) => THREE.MathUtils.lerp(0.28, 1, S(Math.min(...ort.map((e) => Math.hypot(e[0] - p[0], e[1] - p[1], e[2] - p[2]))), 0.5, 1.7)),
    farbe: (c, p, n, r) => { const f = -p[2], z = vnoise(...p), g = r('kopf') + r('schnauze'); c.lerp(COL.ear, r('ohr') * 0.75); c.lerp(COL.pale, r('schnauze') * 0.85); c.lerp(COL.pale, g * 0.8 * S(0.62 - Math.abs(p[0]) + z * 0.1, 0, 0.35) * S(f, 0.4, 1.6)); c.lerp(COL.pale, g * 0.6 * S(-p[1], 0.5, 1.6)); return 0; } });
  const oben = pel({ step: st, tufts: 3600, lo: [-3.2, -7.5, -3.4], hi: [3.2, 3.4, 3.4], teile: [{ c: [[0, 0.6, 0], [0, -5.2, 0], 2.5, 1.55], flow: [0, -1, 0.15], reg: 'b', fur: 0.75 }], farbe: () => 0 });
  const unten = pel({ step: st, tufts: 2300, lo: [-2.4, -7, -2.6], hi: [2.4, 2.4, 2.6], teile: [{ c: [[0, 0, 0], [0, -5, 0], 1.6, 1.3], flow: [0, -1, 0.1], reg: 'b', fur: 0.5 }], farbe: (c, p) => { c.lerp(COL.pale, S(-p[1], 1.5, 4.6) * 0.75); return 0; } });
  const tatze = pel({ step: 0.3, tufts: 1500, lo: [-2.4, -1.6, -3.4], hi: [2.4, 1.8, 2.2], teile: [{ e: [[0, 0, -0.7], [1.75, 1.05, 2.05]], flow: [0, 0, -1], reg: 'b', fur: 0.4 }], farbe: (c) => { c.lerp(COL.pale, 0.8); return 0; } });
  const schweif = pel({ step: st, tufts: 6000, lo: [-3, -2.5, -2.5], hi: [3, 11, 12], teile: [{ c: [[0, 0, 0], [0, 2.2, 4], 1.2, 1.6], flow: [0, 0.6, 1], reg: 's', fur: 1.2 }, { c: [[0, 2.2, 4], [0, 5.4, 6.6], 1.6, 1.7], flow: [0, 1, 0.5], reg: 's', fur: 1.35 }, { c: [[0, 5.4, 6.6], [0, 8, 6.2], 1.6, 0.6], flow: [0, 1, -0.3], reg: 'spitze', fur: 1.2 }], farbe: (c, p, n, r) => { c.lerp(COL.pale, Math.min(1, r('spitze') * 1.1) * 0.92); return 0; } });

  const koerper = new THREE.Group(); root.add(koerper); koerper.add(bau(rumpf));
  const hals = new THREE.Group(); hals.position.set(0, 18.3, -13.2); hals.rotation.order = 'YXZ'; koerper.add(hals); hals.add(bau(kopf));
  const heck = new THREE.Group(); heck.position.set(0, 14.6, 11.2); koerper.add(heck); heck.add(bau(schweif));
  // Gesicht
  const dark = (hex, glanz) => new THREE.ShaderMaterial({ uniforms: uni({ uCol: { value: srgb(hex) }, uShine: { value: glanz } }),
    vertexShader: 'varying vec3 vN, vP; void main(){ vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position,1.); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `${LICHT} uniform vec3 uCol; uniform float uShine; varying vec3 vN, vP; void main(){ vec3 n = normalize(vN), v = normalize(cameraPosition - vP); float s = pow(max(0., dot(reflect(-normalize(vec3(.3,.9,.5)), n), v)), 26.) * uShine; gl_FragColor = vec4(fogged(lit(uCol, n, vP, 1., 1.) + s * (uSky + .1), vP), 1.); }` });
  const D = dark('#2a1f1c', 0.35), nase = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), D); nase.position.set(0, -0.62, -5.5); nase.scale.set(0.72, 0.5, 0.46); hals.add(nase);
  for (const s of [1, -1]) { const pts = []; for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push(new THREE.Vector3(s * t * 1.15, -1.62 - Math.sin(t * Math.PI) * 0.28 + t * 0.3, -5.25 + t * t * 1.5)); } hals.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 14, 0.07, 6), D)); }
  const E = dark('#3a2415', 1.4), baelle = ort.map((e, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.62, 20, 16), E); m.position.set(...e.map((v, j) => v - augen[i][j] * 0.16)); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...augen[i])); hals.add(m); return m; });

  const HUEFTE = 10.2, a = 5.1, KN = 0.95;
  const beine = [[1, -6.6, 1, 0.25], [-1, -6.6, 1, 0.75], [1, 7.4, -1, 0], [-1, 7.4, -1, 0.5]].map(([s, z, sg, ph]) => {
    const h = new THREE.Group(), u = new THREE.Group(), t = new THREE.Group(); h.position.set(s * 2.7, HUEFTE, z); h.add(bau(oben)); u.position.y = -a; h.add(u); u.add(bau(unten)); t.position.y = -a; u.add(t); t.add(bau(tatze)); koerper.add(h); return { h, u, t, x: s * 2.7, z, sg, ph, vor: false };
  });
  const zu = { senk: 0, dreh: 0, nick: 0, auge: 1 }, ist = { senk: 0, dreh: 0, nick: 0, auge: 1 }; let ph = 0, y = 0, zeit = 0, gang = 0;
  const T = 2.5, STAND = 0.66, krone = new THREE.Vector3();
  return {
    root, koerper, hals, zu, FUSSE: beine,
    dichte(f) { for (const q of teile) q.b.instanceCount = Math.floor(q.tufts * f); },
    beineZeigen(v) { for (const b of beine) b.h.visible = v; heck.visible = v; },
    // Wo der kleine Mensch sitzt, in Weltkoordinaten
    krone: () => { hals.updateWorldMatrix(true, false); return krone.set(0, 3.05, 0.35).applyMatrix4(hals.matrixWorld); },
    tick(dt, v, boden, ruhig, tritt) {
      zeit += dt; gang += ((v > 0.1 ? 1 : 0) - gang) * Math.min(1, dt * 1.6); const tempo = Math.max(1, v / 5.2); ph = (ph + (dt / T) * tempo * Math.min(1, gang * 1.3)) % 1;
      for (const q in zu) ist[q] += (zu[q] - ist[q]) * Math.min(1, dt * 1.5);
      const A = Math.min(4.2, (v * (T / tempo) * STAND) / 2), bob = ruhig ? 0.25 : 1; let mitte = 0; for (const b of beine) mitte += boden(b.x, b.z) / 4;
      y += (mitte - y) * Math.min(1, dt * 2.2);
      koerper.position.y = y - ist.senk + Math.sin(ph * Math.PI * 4 + 0.6) * 0.24 * gang * bob + Math.sin(zeit * 0.9) * 0.08; koerper.rotation.set(Math.sin(ph * Math.PI * 4 + 1.8) * 0.013 * gang * bob, 0, Math.sin(ph * Math.PI * 2 + 0.4) * 0.022 * gang * bob);
      beine.forEach((b, i) => {
        const f = (ph + b.ph) % 1, luft = f > STAND; let z, hoch = 0;
        if (!luft) z = -A + (f / STAND) * 2 * A; else { const q = (f - STAND) / (1 - STAND), e = q * q * (3 - 2 * q); z = A - e * 2 * A; hoch = Math.sin(q * Math.PI) * 2.1 * gang; }
        if (b.vor && !luft && gang > 0.5) tritt?.(b.x, b.z + z); b.vor = luft;
        const g = boden(b.x, b.z + z), dy = g + KN + hoch - (koerper.position.y + HUEFTE), dz = z + (b.z > 0 ? ist.senk * 0.12 : -ist.senk * 0.12), d = Math.min(a * 2 - 0.03, Math.hypot(dy, dz)), w = Math.atan2(-dz, -dy), al = Math.acos(d / (2 * a));
        b.h.rotation.x = w + b.sg * al; b.u.rotation.x = -b.sg * 2 * al; b.t.rotation.x = -(b.h.rotation.x + b.u.rotation.x) - (luft ? Math.sin(((f - STAND) / (1 - STAND)) * Math.PI) * 0.5 * gang : 0);
        FUSS.value[i].set(b.x, b.z + z, Math.max(0, hoch));
      });
      hals.rotation.set(ist.nick + Math.sin(ph * Math.PI * 4 + 2.6) * 0.028 * gang * bob + Math.sin(zeit * 0.5) * 0.012, ist.dreh + Math.sin(zeit * 0.23) * 0.05 * (ruhig ? 0 : 1), -ist.dreh * 0.04);
      heck.rotation.set(Math.sin(ph * Math.PI * 4) * 0.05 * gang, Math.sin(zeit * 1.1) * 0.13 + Math.sin(ph * Math.PI * 2) * 0.1 * gang, 0);
      const blink = zeit % 4.7 < 0.16 ? 0.12 : 1; for (const m of baelle) m.scale.set(1, Math.max(0.05, ist.auge * blink), 1);
    },
  };
}
