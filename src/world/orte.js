import * as THREE from 'three';
import { G, merge, propMaterial, uniforms, LIGHT, mulberry, U } from './shared.js';
import { groundAt } from './land.js';
import { glowMat } from './guests.js';

const PI = Math.PI;
export const ORTE = {
  steppe: { name: 'Die Steppe', text: 'Gras bis zum Rand der Welt.' },
  wald: { name: 'Der Birkenwald', text: 'Weiße Stämme, viele Vögel, wenig Meinung.' },
  meer: { name: 'Am Meer', text: 'Es kommt, es geht. Nachts ein Leuchtturm.' },
  berge: { name: 'In den Bergen', text: 'Endlich jemand in seiner Größe.' },
};

function wald() {
  const rnd = mulberry(77), stem = [], fir = [], lp = [], ln = [], lc = [], lr = [], li = [];
  const spots = [];
  for (let k = 0; k < 900 && spots.length < 92; k++) {
    const x = (rnd() - 0.5) * 124, z = 16 - rnd() * 84;
    if (z > -11 && Math.abs(x) < 25) continue;
    if (z > 2 && Math.abs(x) < 30) continue;
    if (Math.hypot(x - 22, z + 11) < 5 || Math.hypot(x + 21, z + 11) < 6 || Math.hypot(x - 31, z + 38) < 6) continue;
    if (spots.some(([a, b]) => Math.hypot(a - x, b - z) < 3.1)) continue;
    spots.push([x, z]);
  }
  for (const [x, z] of spots) {
    const y = groundAt(x, z) + Math.max(0, -z - 50) * 0.05, h = 11 + rnd() * 9, lean = (rnd() - 0.5) * 0.09, r = 0.2 + rnd() * 0.13;
    if (rnd() < 0.34) {
      const c = ['#3f5a45', '#4a6549', '#37503f'][Math.floor(rnd() * 3)];
      fir.push({ geo: G.cyl(0.6, 1, 6), color: '#5d4636', at: [x, y + 1, z], scale: [0.32, 2.4, 0.32] });
      for (let i = 0; i < 5; i++) { const t = i / 5, w = (1 - t) * 2.7 + 0.6; fir.push({ geo: G.cone(8), color: c, at: [x, y + 2.6 + t * h * 0.78, z], rot: [0, rnd() * 3, 0], scale: [w, h * 0.3, w] }); }
      continue;
    }
    stem.push({ geo: G.cyl(0.45, 1, 7), color: '#e6e0d2', at: [x + lean * h * 0.5, y + h / 2 - 0.3, z], rot: [0, 0, -lean], scale: [r, h, r] });
    for (let i = 0; i < 7; i++) { const t = 0.06 + rnd() * 0.72; stem.push({ geo: G.box(), color: '#3f3936', at: [x + lean * h * t, y + h * t, z + r * (1 - 0.5 * t) * 0.82], rot: [0, 0, -lean], scale: [r * (0.7 + rnd() * 0.7), 0.05 + rnd() * 0.12, r * 0.5] }); }
    for (let i = 0; i < 5; i++) { const t = 0.5 + i * 0.1, s = i % 2 ? 1 : -1, l = 1.7 + rnd(); stem.push({ geo: G.cyl(0.3, 1, 4), color: '#8b8078', at: [x + lean * h * t + s * l * 0.36, y + h * t + l * 0.36, z + (rnd() - 0.5) * 0.7], rot: [(rnd() - 0.5) * 0.7, 0, -s * 0.8], scale: [0.05, l, 0.05] }); }
    for (let c = 0; c < 8; c++) {
      const a = c * 2.4 + rnd(), t = 0.5 + c * 0.066, q = (1.02 - t) * 3.1 + 0.25, cx = x + lean * h * t + Math.cos(a) * q, cy = y + h * t + 0.3, cz = z + Math.sin(a) * q, R = 1.25 + rnd() * 0.55;
      for (let i = 0; i < 30; i++) {
        const v = [rnd() - 0.5, rnd() - 0.5, rnd() - 0.5], l = Math.hypot(...v) || 1, k = R * (0.45 + 0.55 * Math.cbrt(rnd())), n = v.map((e) => e / l), o = [cx + n[0] * k, cy + n[1] * k * 0.8, cz + n[2] * k];
        const e1 = rnd() * 6.3, w = 0.2 + rnd() * 0.2, u = [Math.cos(e1) * w, Math.sin(e1) * w * 0.8, (rnd() - 0.5) * w], r2 = [-Math.sin(e1) * w * 0.7, Math.cos(e1) * w * 0.7, (rnd() - 0.5) * w], sh = 0.8 + rnd() * 0.34;
        const j = lp.length / 3; for (const [p, m] of [[-1, 0], [0, -1], [1, 0], [0, 1]]) { lp.push(o[0] + u[0] * p + r2[0] * m, o[1] + u[1] * p + r2[1] * m, o[2] + u[2] * p + r2[2] * m); ln.push(n[0], n[1] * 0.8 + 0.35, n[2] + 0.2); lc.push(sh, sh, sh * 0.94); lr.push(e1); }
        li.push(j, j + 1, j + 2, j, j + 2, j + 3);
      }
    }
  }
  const g = new THREE.Group(), lg = new THREE.BufferGeometry();
  for (const [n, a, k] of [['position', lp, 3], ['normal', ln, 3], ['color', lc, 3], ['aR', lr, 1]]) lg.setAttribute(n, new THREE.Float32BufferAttribute(a, k));
  lg.setIndex(li);
  const lm = new THREE.ShaderMaterial({ uniforms: uniforms({ uTint: { value: new THREE.Color() } }), side: THREE.DoubleSide,
    vertexShader: `${LIGHT} attribute vec3 color; attribute float aR; uniform vec3 uTint; varying vec3 vC; void main(){ vec3 p = position; float g = gust(p.xz) * uWind; p.x += g * .35 + sin(uTime * 2.6 + aR * 9.) * .07 * (.3 + uWind); p.y += sin(uTime * 3.1 + aR * 7.) * .05 * (.3 + uWind); vec3 n = normalize(normal);
      vec3 a = color * uTint * (1. + .22 * sin(aR * 5.)); vec3 c = lit(a, n, p, .95, 1.); c += a * uKeyCol * pow(max(0., dot(normalize(p - cameraPosition), uKey)), 2.) * .55; vC = fogged(c, p); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
    fragmentShader: 'varying vec3 vC; void main(){ gl_FragColor = vec4(vC, 1.); }' });
  const leaves = new THREE.Mesh(lg, lm); leaves.frustumCulled = false;
  g.add(new THREE.Mesh(merge(stem), propMaterial()), new THREE.Mesh(merge(fir), propMaterial()), leaves);
  const SP = new THREE.Color('#8fae55'), SU = new THREE.Color('#6f9147'), AU = new THREE.Color('#e0a03c'); [SP, SU, AU].forEach((c) => c.convertLinearToSRGB());
  return { group: g, season(s) { leaves.visible = s.winter < 0.55; const w = s.spring + s.summer + s.autumn || 1; lm.uniforms.uTint.value.setRGB(0, 0, 0); for (const [c, k] of [[SP, s.spring], [SU, s.summer], [AU, s.autumn]]) lm.uniforms.uTint.value.add(c.clone().multiplyScalar(k / w)); } };
}

function meer() {
  const g = new THREE.Group();
  const w = new THREE.Mesh(new THREE.PlaneGeometry(560, 330, 1, 1).rotateX(-PI / 2).translate(0, 0, -178), new THREE.ShaderMaterial({
    uniforms: uniforms(), transparent: true,
    vertexShader: 'varying vec3 vP; void main(){ vP = position + vec3(0., -1.15, 0.); gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }',
    fragmentShader: `${LIGHT} varying vec3 vP; void main(){
      vec3 v = normalize(cameraPosition - vP); float d = distance(vP, cameraPosition), fl = 1. / (1. + d * .07);
      vec2 q = vP.xz * vec2(.22, .62); float t = uTime;
      float a = noise(q + vec2(t * .16, t * .5)) + noise(q * 2.3 + vec2(-t * .22, t * .7)) * .5, b = noise(q.yx + vec2(t * .3, -t * .14)) + noise(q.yx * 2.1 + t * .4) * .5;
      vec3 n = normalize(vec3((a - .75) * .5 * fl, 1., (b - .75) * .6 * fl));
      float f = .03 + .97 * pow(1. - max(0., dot(n, v)), 4.); vec3 r = reflect(-v, n);
      vec3 sky = mix(uFogCol, uSky, smoothstep(0., .6, r.y)); vec3 deep = vec3(.12, .31, .36) * (uSky * .7 + uKeyCol * .4);
      vec3 c = mix(deep, sky, clamp(f + .12, 0., .92));
      c += uKeyCol * pow(max(0., dot(r, uKey)), 90.) * 1.1 + uKeyCol * pow(max(0., dot(r, uKey)), 10.) * .1;
      // Brandung: drei Säume, die ans Ufer laufen
      float shore = ufern(vP.x), z = shore - vP.z;
      float wave = 0.; for (int i = 0; i < 3; i++) { float ph = fract(t * .055 + float(i) / 3.); float at = mix(17., -.6, ph); wave += smoothstep(.9, 0., abs(z - at + noise(vec2(vP.x * .35, float(i) + t * .1)) * 1.6)) * smoothstep(0., .5, ph) * (1. - smoothstep(.93, 1., ph)) * .8; }
      c = mix(c, vec3(.96, .98, 1.) * (uSky * .7 + uKeyCol * .4), clamp(wave * (.55 + .5 * noise(vP.xz * 3. + t)), 0., .9));
      gl_FragColor = vec4(mix(c, fogged(c, vP), .7), smoothstep(-2.6, .8, z)); }`,
  }));
  w.renderOrder = -1; g.add(w);
  // Leuchtturm auf einem Felsen, ein Segelboot
  const LX = -47, LZ = -58, p = [];
  for (let i = 0; i < 9; i++) p.push({ geo: G.ball(9), color: i % 2 ? '#77706a' : '#8c847b', at: [Math.cos(i * 2.2) * 3, -1 + (i % 3) * 0.5, Math.sin(i * 2.2) * 2.3], scale: [2.6 + (i % 4) * 0.5, 1.7, 2.2] });
  for (let i = 0; i < 5; i++) p.push({ geo: G.cyl(1 - (i + 1) * 0.07, 1 - i * 0.07, 16), color: i % 2 ? '#b4503f' : '#efe6d6', at: [0, 1.6 + i * 2.1, 0], scale: [1.5, 2.1, 1.5] });
  p.push({ geo: G.cyl(1, 1, 16), color: '#4a4341', at: [0, 11.2, 0], scale: [1.35, 0.25, 1.35] }, { geo: G.cone(12), color: '#8f3d31', at: [0, 13.6, 0], scale: [1.15, 1.2, 1.15] });
  const turm = new THREE.Group(); turm.position.set(LX, 0, LZ);
  turm.add(new THREE.Mesh(merge(p), propMaterial()), new THREE.Mesh(merge([{ geo: G.cyl(1, 1, 12), color: '#ffd98a', at: [0, 12.2, 0], scale: [0.75, 1.5, 0.75] }]), propMaterial({ glow: 1 })));
  const li = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([0, 12.2, 1], 3)), glowMat('#ffe2a0', 9)); turm.add(li);
  const beam = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 1, 1).translate(0.5, 0, 0), new THREE.ShaderMaterial({ uniforms: uniforms(), transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 vU; void main(){ vU = uv; vec3 p = position; p.y *= mix(.5, 9., uv.x); p.x *= 46.; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }',
    fragmentShader: 'uniform float uNight; varying vec2 vU; void main(){ float a = pow(1. - vU.x, 1.6) * pow(max(0., 1. - abs(vU.y - .5) * 2.), 1.5) * .34 * uNight; gl_FragColor = vec4(vec3(1., .9, .66) * a, a); }' }));
  beam.position.y = 12.2; turm.add(beam); g.add(turm);
  const boot = new THREE.Group(), sail = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(1.9, 0), new THREE.Vector2(0, 4.4)]), jib = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(-1.4, 0), new THREE.Vector2(0, 3.6)]);
  boot.add(new THREE.Mesh(merge([{ geo: G.ball(12), color: '#7a4a34', at: [0, 0, 0], scale: [2.2, 0.55, 0.75] }, { geo: G.cyl(1, 1, 6), color: '#5a4030', at: [0, 2.6, 0], scale: [0.06, 5, 0.06] }, { geo: new THREE.ShapeGeometry(sail), color: '#f2e4c8', at: [0.1, 0.8, 0] }, { geo: new THREE.ShapeGeometry(jib), color: '#c9674f', at: [-0.1, 0.8, 0] }]), propMaterial({ double: true })));
  g.add(boot);
  return { group: g, season() {}, tick(t) { const a = t * 0.42; beam.rotation.y = a; beam.scale.y = 1; const k = ((t * 0.0028 + 0.62) % 1) * 2 - 1; boot.position.set(k * 74, -1.05 + Math.sin(t * 0.8) * 0.12, -66); boot.rotation.z = Math.sin(t * 0.7) * 0.05; boot.scale.setScalar(1.15); } };
}

function berge() {
  const g = new THREE.Group();
  const rnd = mulberry(5), base = Array.from({ length: 40 }, () => rnd());
  const n1 = (x) => { const i = Math.floor(x), f = x - i, s = f * f * (3 - 2 * f); return base[((i % 40) + 40) % 40] * (1 - s) + base[(((i + 1) % 40) + 40) % 40] * s; };
  const n2 = (x, y) => n1(x + Math.sin(y * 1.7) * 0.8 + y * 3.1) * 0.6 + n1(x * 0.6 - y * 1.3 + 11) * 0.4;
  for (const [z0, H, depth, off, snow] of [[-150, 62, 62, 3, 0.36], [-96, 27, 40, 17, 0.7]]) {
    const geo = new THREE.PlaneGeometry(430, depth, 300, 44); geo.rotateX(-PI / 2); geo.translate(0, 0, z0);
    const p = geo.attributes.position, col = [];
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), v = (z - (z0 - depth / 2)) / depth, prof = Math.sin(Math.min(1, (1 - v) * 1.25) * PI * 0.5);
      let h = 0, a = 1, f = 0.018, sum = 0;
      for (let o = 0; o < 6; o++) { const r = 1 - Math.abs(n2(x * f + off + o * 7, z * f * 0.9 + o) * 2 - 1); h += Math.pow(r, 1.5) * a; sum += a; a *= 0.5; f *= 2.1; }
      h /= sum; const mid = 0.62 + 0.38 * Math.min(1, Math.abs(x + 12) / 70);
      p.setY(i, prof * H * (0.18 + h * 1.02) * mid - 2);
    }
    geo.computeVertexNormals(); const nn = geo.attributes.normal;
    const rock = new THREE.Color('#7d7672').convertLinearToSRGB(), low = new THREE.Color('#6f7a5a').convertLinearToSRGB(), sn = new THREE.Color('#f2f5fb').convertLinearToSRGB(), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = y / H, s = nn.getY(i); c.copy(low).lerp(rock, THREE.MathUtils.smoothstep(k, 0.12, 0.42)); c.lerp(sn, THREE.MathUtils.smoothstep(k + (s - 0.62) * 0.55 + Math.sin(p.getX(i) * 0.4) * 0.03, snow, snow + 0.14)); col.push(c.r, c.g, c.b); }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const far = z0 < -120 ? 0.42 : 0.24;
    const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: uniforms(),
      vertexShader: 'attribute vec3 color; varying vec3 vC, vN, vP; void main(){ vC = color; vN = normal; vP = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }',
      fragmentShader: `${LIGHT} varying vec3 vC, vN, vP; void main(){ vec3 n = normalize(vN), a = mix(vC, vec3(.95,.97,1.), uSnow * smoothstep(.5, .8, n.y) * .8); n = normalize(n + (vec3(noise(vP.xy * .9), noise(vP.zy * .9 + 4.), noise(vP.xy * 2.1)) - .5) * vec3(.7, .3, .5)); a *= .86 + .28 * noise(vec2(vP.x * .7 + vP.y * .5, vP.y * 1.6)); float nl = max(0., dot(n, uKey)); vec3 c = a * (uKeyCol * (nl * .95 + .1) + mix(uGnd, uSky, n.y * .5 + .5) * .62);
        c = c / (1. + max(vec3(0.), c - .8)); float mist = ${far.toFixed(2)} * mix(1.15, .7, clamp(vP.y / ${H.toFixed(1)}, 0., 1.)) + min(.5, uFog * 9.); gl_FragColor = vec4(mix(c, uFogCol, clamp(mist, 0., 1.)), 1.); }` }));
    m.renderOrder = -2; g.add(m);
  }
  return { group: g, season() {} };
}

export function buildOrte(scene) {
  const made = {}, make = { wald, meer, berge };
  let cur = 'steppe', se = null;
  return {
    get now() { return cur; },
    set(id) {
      cur = ORTE[id] ? id : 'steppe';
      if (make[cur] && !made[cur]) { made[cur] = make[cur](); scene.add(made[cur].group); if (se) made[cur].season(se); }
      for (const k in made) made[k].group.visible = k === cur;
      U.uMeer.value = cur === 'meer' ? 1 : 0;
    },
    season(s) { se = s; for (const k in made) made[k].season(s); },
    tick(t) { made[cur]?.tick?.(t); },
  };
}
