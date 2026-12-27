import * as THREE from 'three';
import { U, uniforms } from './shared.js';
import { glowScale } from './guests.js';
import { STARS, KEYS, BILDER, altaz, planets } from '../sterne.js';

const R = 380, D = Math.PI / 180;
// Blickrichtung der Bühne: Azimut 292 liegt hinter dem Großen.
export const skyDir = (alt, az, out = new THREE.Vector3()) => { const a = alt * D, b = (az - 292) * D; return out.set(Math.sin(b) * Math.cos(a), Math.sin(a), -Math.cos(b) * Math.cos(a)); };
const TINT = { beteigeuze: '#ffc09a', aldebaran: '#ffc89c', arktur: '#ffd0a0', antares: '#ffab8a', pollux: '#ffe0bd', capella: '#fff0d0', rigel: '#cfe0ff', spica: '#c6dcff', wega: '#e2ecff', sirius: '#e8f0ff', bellatrix: '#d2e2ff', Mars: '#ffb08a', Jupiter: '#fff1d8', Saturn: '#ffe9bd', Venus: '#ffffff' };

export function buildHimmel() {
  const names = [...KEYS, 'Venus', 'Mars', 'Jupiter', 'Saturn'], n = names.length, idx = Object.fromEntries(names.map((k, i) => [k, i]));
  const g = new THREE.BufferGeometry(), pos = new Float32Array(n * 3), col = new Float32Array(n * 3), par = new Float32Array(n * 2);
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aC', new THREE.BufferAttribute(col, 3)); g.setAttribute('aM', new THREE.BufferAttribute(par, 2));
  const c = new THREE.Color();
  names.forEach((k, i) => { c.set(TINT[k] || '#eef2ff').convertLinearToSRGB(); col.set([c.r, c.g, c.b], i * 3); });
  const on = { value: 0 }, lines = { value: 0 };
  const pts = new THREE.Points(g, new THREE.ShaderMaterial({
    uniforms: uniforms({ uOn: on, uScale: glowScale }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec3 aC; attribute vec2 aM; uniform float uOn, uTime, uScale; varying vec3 vC; varying float vA; void main(){ vC = aC; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.); gl_Position = p.xyww;
      float y = position.y / ${R.toFixed(1)}; float b = pow(10., -.16 * aM.x); vA = uOn * smoothstep(-.01, .12, y) * (1. - .22 * (1. - smoothstep(0., .5, y)) * (.5 + .5 * sin(uTime * (3. + aM.y * 4.) + aM.y * 60.)) * step(aM.y, 1.));
      gl_PointSize = clamp(uScale * .015 * (.6 + b * 1.6), 4., 64.); }`,
    fragmentShader: 'varying vec3 vC; varying float vA; void main(){ float d = length(gl_PointCoord - .5) * 2.; float a = (smoothstep(.34, .16, d) + pow(max(0., 1. - d), 3.) * .45) * vA; if (a < .004) discard; gl_FragColor = vec4(mix(vC, vec3(1.), smoothstep(.3, .05, d) * .6) * a, a); }',
  }));
  const MAX = 700, lg = new THREE.BufferGeometry(), lp = new Float32Array(MAX * 6), lc = new Float32Array(MAX * 6);
  lg.setAttribute('position', new THREE.BufferAttribute(lp, 3)); lg.setAttribute('aC', new THREE.BufferAttribute(lc, 3)); lg.setDrawRange(0, 0);
  const seg = new THREE.LineSegments(lg, new THREE.ShaderMaterial({
    uniforms: uniforms({ uOn: on, uL: lines }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec3 aC; uniform float uOn, uL; varying vec3 vC; void main(){ vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.); gl_Position = p.xyww; vC = aC * uOn * uL * smoothstep(0., 40., position.y); }`,
    fragmentShader: 'varying vec3 vC; void main(){ gl_FragColor = vec4(vC, 1.); }',
  }));
  // Sternschnuppe: ein Strich, der verglüht
  const mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.Float32BufferAttribute([0, -1, 0, 0, 1, 0, 1, -1, 0, 1, 1, 0], 3)); mg.setIndex([0, 2, 1, 1, 2, 3]);
  const mA = { value: new THREE.Vector3() }, mB = { value: new THREE.Vector3() }, mT = { value: 2 };
  const met = new THREE.Mesh(mg, new THREE.ShaderMaterial({
    uniforms: uniforms({ uA: mA, uB: mB, uT: mT, uOn: on }), transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    vertexShader: `uniform vec3 uA, uB; uniform float uT; varying vec2 vU; void main(){ vU = vec2(position.x, position.y); float h = min(1., uT * 1.6), t = max(0., h - .42 - .2 * uT); vec3 d = mix(uA, uB, mix(t, h, position.x)); vec3 s = normalize(cross(uB - uA, d)); d += s * position.y * .0035 * ${R.toFixed(1)}; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(d, 1.); gl_Position = p.xyww; }`,
    fragmentShader: 'uniform float uT, uOn; varying vec2 vU; void main(){ float a = pow(vU.x, 2.2) * (1. - abs(vU.y)) * smoothstep(1., .55, uT) * uOn; gl_FragColor = vec4(vec3(1., .97, .88) * a * 1.4, a); }',
  }));
  // Feuerwerk weit weg
  const F = 5, P = 70, fg = new THREE.BufferGeometry(), fp = [], fs = [];
  for (let b = 0; b < F; b++) for (let i = 0; i < P; i++) { const y = 1 - (i / (P - 1)) * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996; fp.push(Math.cos(a) * r, y, Math.sin(a) * r); fs.push(b); }
  fg.setAttribute('position', new THREE.Float32BufferAttribute(fp, 3)); fg.setAttribute('aB', new THREE.Float32BufferAttribute(fs, 1));
  const fOn = { value: 0 };
  const works = new THREE.Points(fg, new THREE.ShaderMaterial({
    uniforms: uniforms({ uOn: fOn, uScale: glowScale }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute float aB; uniform float uTime, uOn, uScale; varying vec3 vC; varying float vA; float h(float n){ return fract(sin(n) * 43758.5453); }
      void main(){ float c = uTime / 3.4 + aB * .37, k = floor(c), f = fract(c), s = aB * 7.1 + k * 3.3; vec3 o = vec3(mix(-46., 60., h(s)), mix(21., 33., h(s + 1.)), -92.);
        float r = (1. - exp(-f * 4.)) * mix(4., 7.5, h(s + 2.)); vec3 p = o + position * r - vec3(0., f * f * 5., 0.); vec4 v = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * v; gl_PointSize = clamp(uScale * .5 / -v.z, 2., 9.);
        vA = uOn * smoothstep(1., .45, f) * smoothstep(0., .03, f); float q = h(s + 4.); vC = q < .25 ? vec3(1., .78, .4) : q < .5 ? vec3(1., .5, .45) : q < .75 ? vec3(.55, .8, 1.) : vec3(.7, 1., .65); }`,
    fragmentShader: 'varying vec3 vC; varying float vA; void main(){ float d = length(gl_PointCoord - .5) * 2.; float a = pow(max(0., 1. - d), 1.6) * vA; gl_FragColor = vec4(vC * a, a); }',
  }));
  const grp = new THREE.Group();
  pts.renderOrder = seg.renderOrder = met.renderOrder = -9;
  for (const m of [pts, seg, met, works]) { m.frustumCulled = false; grp.add(m); }
  const dirs = names.map(() => new THREE.Vector3());
  let own = [], show = false, pick = [], next = 14, rate = 0, last = 0;
  function draw() {
    let k = 0;
    const put = (a, b, col3) => { if (k >= MAX || dirs[idx[a]] === undefined || dirs[idx[b]] === undefined) return; const p = dirs[idx[a]], q = dirs[idx[b]]; lp.set([p.x * R, p.y * R, p.z * R, q.x * R, q.y * R, q.z * R], k * 6); lc.set([...col3, ...col3], k * 6); k++; };
    if (show) for (const b of BILDER) for (const [a, z] of b.l) put(a, z, b.id === show ? [0.62, 0.52, 0.3] : [0.15, 0.17, 0.25]);
    for (const o of own) for (const [a, z] of o.l) put(a, z, o.id === show ? [0.85, 0.62, 0.28] : [0.42, 0.3, 0.16]);
    for (const [a, z] of pick) put(a, z, [0.95, 0.7, 0.3]);
    lg.attributes.position.needsUpdate = lg.attributes.aC.needsUpdate = true; lg.setDrawRange(0, k * 2);
  }
  return {
    group: grp, dirs, names, idx, on,
    place(t) {
      last = t; const pl = planets(t);
      names.forEach((k, i) => { const s = STARS[k], q = s ? null : pl.find((x) => x.name === k), a = s ? altaz(s[0], s[1], t) : altaz(q.ra, q.dec, t); skyDir(a.alt, a.az, dirs[i]); pos.set([dirs[i].x * R, dirs[i].y * R, dirs[i].z * R], i * 3); par.set([s ? s[2] : q.mag, s ? (i * 0.618) % 1 : 2], i * 2); });
      g.attributes.position.needsUpdate = g.attributes.aM.needsUpdate = true; draw();
    },
    lines(v) { show = v; lines.value = 1; draw(); },
    own(list) { own = list; lines.value = 1; draw(); },
    chosen(l) { pick = l; draw(); },
    meteors(perMinute) { rate = perMinute; }, fire(v) { fOn.value = v ? 1 : 0; works.visible = !!v; },
    shoot(alt = 34, az = 292) { const a = skyDir(alt + (Math.random() - 0.3) * 26, az + (Math.random() - 0.5) * 60), l = 14 + Math.random() * 16, w = Math.random() < 0.5 ? 1 : -1; mA.value.copy(a).multiplyScalar(R); const b = a.clone().add(new THREE.Vector3(w * Math.cos((az - 292) * D), -0.62, w * Math.sin((az - 292) * D)).multiplyScalar(l * D)).normalize(); mB.value.copy(b).multiplyScalar(R); mT.value = 0; },
    tick(dt, lookAz) { if (mT.value < 1.2) mT.value += dt * 0.95; met.visible = mT.value < 1.1; if (on.value > 0.5) { next -= dt; if (next <= 0) { this.shoot(36, lookAz); next = (60 / Math.max(0.4, rate)) * (0.4 + Math.random() * 1.2); } } grp.visible = on.value > 0.01 || fOn.value > 0; },
    get time() { return last; },
  };
}
