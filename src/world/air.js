import * as THREE from 'three';
import { U, uniforms, mulberry, hash } from './shared.js';
import { glowScale } from './guests.js';

// Regen und Schnee in einer Kiste, die mit der Kamera wandert
export function buildFall() {
  const N = 1500, rnd = mulberry(3);
  const pos = [], par = [];
  for (let i = 0; i < N; i++) { const a = [rnd(), rnd(), rnd()], s = rnd(); for (const e of [0, 1]) { pos.push(...a); par.push(e, s); } }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aP', new THREE.Float32BufferAttribute(par, 2));
  const amount = { value: 0 }, snow = { value: 0 };
  const rain = new THREE.LineSegments(g, new THREE.ShaderMaterial({
    uniforms: uniforms({ uAmt: amount }), transparent: true, depthWrite: false,
    vertexShader: `attribute vec2 aP; uniform float uTime, uAmt, uWind; varying float vA; void main(){ vec3 b = vec3(38., 22., 34.);
      vec3 p = position; float sp = 1.1 + aP.y * .35; p.y = fract(p.y - uTime * sp); p.x = fract(p.x + uTime * uWind * .22); vec3 c = floor(vec3(cameraPosition.x, 0., cameraPosition.z - 14.));
      vec3 w = (p - vec3(.5, 0., .5)) * b + c; w += aP.x * vec3(-.14 * uWind * 2., .62, 0.);
      vA = step(aP.y, uAmt) * .3 * (1. - aP.x * .8); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`,
    fragmentShader: 'uniform vec3 uSky, uFogCol; varying float vA; void main(){ if (vA < .004) discard; gl_FragColor = vec4(mix(uSky, uFogCol, .5) * 1.25, vA); }',
  }));
  const M = 1100, sp = [], sr = [];
  for (let i = 0; i < M; i++) { sp.push(rnd(), rnd(), rnd()); sr.push(rnd()); }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  sg.setAttribute('aR', new THREE.Float32BufferAttribute(sr, 1));
  const flakes = new THREE.Points(sg, new THREE.ShaderMaterial({
    uniforms: uniforms({ uAmt: snow, uScale: glowScale }), transparent: true, depthWrite: false,
    vertexShader: `attribute float aR; uniform float uTime, uAmt, uWind, uScale; varying float vA; void main(){ vec3 b = vec3(40., 20., 36.); vec3 p = position;
      p.y = fract(p.y - uTime * (.035 + aR * .03)); p.x = fract(p.x + uTime * uWind * .05 + sin(uTime * .5 + aR * 40.) * .012); p.z = fract(p.z + cos(uTime * .4 + aR * 30.) * .01);
      vec3 w = (p - vec3(.5, 0., .5)) * b + floor(vec3(cameraPosition.x, 0., cameraPosition.z - 15.)); vec4 v = viewMatrix * vec4(w, 1.);
      vA = step(aR, uAmt) * smoothstep(0., .06, p.y) * smoothstep(1., .9, p.y) * smoothstep(1., 5., -v.z); gl_Position = projectionMatrix * v; gl_PointSize = clamp(uScale * (.07 + aR * .07) / -v.z, 1.5, 14.); }`,
    fragmentShader: 'uniform vec3 uSky, uKeyCol; varying float vA; void main(){ float d = length(gl_PointCoord - .5) * 2.; float a = smoothstep(1., .3, d) * vA; if (a < .01) discard; gl_FragColor = vec4(min(vec3(1.), uSky * .7 + uKeyCol * .35 + .1), a * .9); }',
  }));
  rain.frustumCulled = flakes.frustumCulled = false;
  const g2 = new THREE.Group();
  g2.add(rain, flakes);
  return { group: g2, set(r, s) { amount.value = r; snow.value = s; rain.visible = r > 0.01; flakes.visible = s > 0.01; } };
}

// Lichtblicke: bei Tag Blumen, bei Nacht Lichter in seinem Fell
export const HUES = ['#f2c14e', '#e88d67', '#d96c75', '#b58ec9', '#7fb0d6', '#8ec5a4'];
export function buildMoments(spots) {
  const MAX = 700;
  const g = new THREE.BufferGeometry();
  const pos = new Float32Array(MAX * 3), nor = new Float32Array(MAX * 3), col = new Float32Array(MAX * 3), par = new Float32Array(MAX * 3);
  for (const [n, a, s] of [['position', pos, 3], ['aN', nor, 3], ['aC', col, 3], ['aP', par, 3]]) g.setAttribute(n, new THREE.BufferAttribute(a, s));
  g.setDrawRange(0, 0);
  const pts = new THREE.Points(g, new THREE.ShaderMaterial({
    uniforms: uniforms({ uScale: glowScale }), transparent: true, depthWrite: false,
    vertexShader: `attribute vec3 aN, aC; attribute vec3 aP; uniform float uBreath, uScale, uTime, uNight, uWind; varying vec3 vC; varying float vR, vPick; void main(){ vC = aC; vR = aP.x; vPick = aP.z;
      vec3 p = position + (aN * .42 + vec3(0., .3, 0.)) * aP.y * uBreath + aN * .62; p.x += sin(uTime * 1.4 + aP.x * 20.) * .06 * uWind; vec4 v = viewMatrix * vec4(p, 1.); v.z += .5;
      gl_Position = projectionMatrix * v; gl_PointSize = uScale * mix(.62, 1.9, uNight) * (.85 + aP.x * .3) * (1. + vPick * .7) / -v.z; }`,
    fragmentShader: `varying vec3 vC; varying float vR, vPick; uniform float uNight, uTime; uniform vec3 uSky, uKeyCol; void main(){ vec2 p = (gl_PointCoord - .5) * 2.; float d = length(p), a = atan(p.y, p.x) + vR * 6.;
      float petal = smoothstep(.06, -.06, d - (.52 + .34 * cos(a * 5.))); float core = smoothstep(.27, .2, d);
      vec3 day = mix(vC * (.72 + .5 * d), vec3(.98, .84, .5), core) * (uSky * .7 + uKeyCol * .5);
      float pulse = .78 + .22 * sin(uTime * .9 + vR * 40.); float gl = pow(max(0., 1. - d), 2.6) * pulse + smoothstep(.17, .08, d);
      vec4 A = vec4(day, petal); vec4 B = vec4(mix(vC, vec3(1.), smoothstep(.2, .05, d) * .75) * 1.1, min(1., gl));
      vec4 o = mix(A, B, uNight); if (o.a < .01) discard; gl_FragColor = o; }`,
  }));
  pts.frustumCulled = false;
  let list = [];
  const used = new Map();
  return {
    points: pts,
    set(moments) {
      list = moments.slice(-MAX).map((m) => {
        if (!used.has(m.id)) {
          let i = hash(m.id) % spots.length;
          const taken = new Set([...used.values()]);
          for (let k = 0; k < spots.length && taken.has(i); k++) i = (i + 1) % spots.length;
          used.set(m.id, i);
        }
        return { id: m.id, spot: spots[used.get(m.id)], hue: m.d.hue || 0 };
      });
      const c = new THREE.Color();
      list.forEach((m, i) => { pos.set(m.spot.p, i * 3); nor.set(m.spot.n, i * 3); c.set(HUES[m.hue % HUES.length]).convertLinearToSRGB(); col.set([c.r, c.g, c.b], i * 3); par.set([(hash(m.id) % 997) / 997, m.spot.w, 0], i * 3); });
      for (const k of ['position', 'aN', 'aC', 'aP']) g.attributes[k].needsUpdate = true;
      g.setDrawRange(0, list.length);
    },
    mark(id) { list.forEach((m, i) => { par[i * 3 + 2] = m.id === id ? 1 : 0; }); g.attributes.aP.needsUpdate = true; },
    at(id) { const m = list.find((q) => q.id === id); return m && new THREE.Vector3(...m.spot.p); },
    pick(project, x, y, r = 26) {
      let best = null, bd = r;
      const v = new THREE.Vector3();
      for (const m of list) { v.set(m.spot.p[0] + m.spot.n[0] * 0.6, m.spot.p[1] + m.spot.n[1] * 0.6, m.spot.p[2] + m.spot.n[2] * 0.6); const s = project(v); const d = Math.hypot(s.x - x, s.y - y); if (d < bd) { bd = d; best = m.id; } }
      return best;
    },
  };
}

// Ein wartender Traum: kleiner Schein über dem Kopf. Dazu Glühwürmchen in warmen Nächten.
export function buildWisps(crown) {
  const mk = (n, f, uni, vs, fs) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(f, 3));
    const p = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: uniforms({ uScale: glowScale, ...uni }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: vs, fragmentShader: fs }));
    p.frustumCulled = false;
    return p;
  };
  const on = { value: 0 };
  const dream = mk(1, crown.toArray(), { uOn: on }, `uniform float uTime, uScale; void main(){ vec3 p = position + vec3(sin(uTime * .5) * .35, 1.5 + sin(uTime * .8) * .25, .3); vec4 v = viewMatrix * vec4(p,1.); gl_Position = projectionMatrix * v; gl_PointSize = uScale * 3.6 / -v.z; }`,
    `uniform float uTime, uOn; void main(){ vec2 p = (gl_PointCoord - .5) * 2.; p.y = -p.y; float t = sin(uTime * .9) * .012;
      float d = min(min(length(p - vec2(-.2, .06)) - .15 - t, length(p - vec2(.02, .14)) - .2 + t), min(length(p - vec2(.22, .05)) - .15 - t, length(p - vec2(.02, .0)) - .15));
      d = min(d, min(length(p - vec2(-.1, -.27)) - .055, length(p - vec2(-.03, -.42)) - .032));
      float body = smoothstep(.02, -.02, d), glow = pow(max(0., 1. - max(d, 0.) / .55), 3.) * .42 * smoothstep(1., .7, length(p));
      vec3 c = mix(vec3(.93, .72, .5), vec3(1., .93, .8), smoothstep(-.12, .22, p.y)); gl_FragColor = vec4(c, max(body * .96, glow) * uOn); }`);
  dream.material.blending = THREE.NormalBlending;
  const rnd = mulberry(5), fp = [];
  for (let i = 0; i < 46; i++) fp.push((rnd() - 0.5) * 44, 0.5 + rnd() * 2.6, 11 + rnd() * 16);
  const warm = { value: 0 };
  const flies = mk(46, fp, { uOn: warm }, `uniform float uTime, uScale, uOn, uNight; varying float vA; void main(){ float s = position.x * 3.7 + position.z; vec3 p = position + vec3(sin(uTime * .31 + s) * 1.6, sin(uTime * .47 + s * 2.) * .5, cos(uTime * .27 + s) * 1.3);
      vA = pow(max(0., sin(uTime * .8 + s * 5.)), 3.) * uOn * uNight; vec4 v = viewMatrix * vec4(p,1.); gl_Position = projectionMatrix * v; gl_PointSize = uScale * .55 / -v.z; }`,
    'varying float vA; void main(){ float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(vec3(.95, .9, .45) * vA * pow(max(0., 1. - d), 2.), vA); }');
  let want = 0;
  return {
    objs: [dream, flies], pos: crown.clone().add(new THREE.Vector3(0, 1.5, 0.3)),
    dream(v) { want = v ? 1 : 0; }, season(s) { warm.value = s.summer + s.spring * 0.3; },
    tick(dt) { on.value += (want - on.value) * Math.min(1, dt * 1.5); dream.visible = on.value > 0.01; flies.visible = warm.value > 0.05 && U.uNight.value > 0.05; },
  };
}
