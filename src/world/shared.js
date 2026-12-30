import * as THREE from 'three';

// Gemeinsame Uniforms: alles in der Welt steht im selben Licht.
export const PET = 10;
export const U = {
  uPetOn: { value: 0 }, uPet: { value: Array.from({ length: PET }, () => new THREE.Vector4(0, -99, 0, 0)) }, uPetDir: { value: Array.from({ length: PET }, () => new THREE.Vector3(1, 0, 0)) },
  uMeer: { value: 0 }, uTwitch: { value: new THREE.Vector3() },
  uTime: { value: 0 }, uWind: { value: 0.3 }, uBreath: { value: 0 },
  uKey: { value: new THREE.Vector3(0.3, 0.8, 0.4) }, uKeyCol: { value: new THREE.Color(1, 0.95, 0.85) },
  uSky: { value: new THREE.Color(0.6, 0.7, 0.8) }, uGnd: { value: new THREE.Color(0.4, 0.35, 0.25) },
  uFogCol: { value: new THREE.Color(0.8, 0.8, 0.75) }, uFog: { value: 0.006 },
  uNight: { value: 0 }, uSnow: { value: 0 }, uGrassA: { value: new THREE.Color() }, uGrassB: { value: new THREE.Color() },
  uMoss: { value: new THREE.Color() }, uFirePos: { value: new THREE.Vector3() }, uFire: { value: 0 },
};

// Der Körper als grobe Ellipsoide: für Schatten und Dunkelheit am Boden.
export const BLOBS = [
  [2, 3.4, -1, 9.6, 5.4, 6.2], [8.4, 2.8, 1.2, 5.6, 4.6, 5.2], [-10, 2.7, 5.2, 4.3, 3.2, 4], [3.5, 1.2, 8, 9.5, 1.7, 2.2],
];

export const LIGHT = /* glsl */ `
  uniform float uTime, uWind, uBreath, uFog, uNight, uSnow, uFire, uMeer;
  uniform vec3 uKey, uKeyCol, uSky, uGnd, uFogCol, uFirePos;
  float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
    return mix(mix(h1(i), h1(i+vec2(1,0)), f.x), mix(h1(i+vec2(0,1)), h1(i+vec2(1,1)), f.x), f.y); }
  // Liegt der Körper zwischen Punkt und Licht? Weicher Rand.
  float blobShade(vec3 p, vec3 c, vec3 r){
    vec3 q = (p - c) / r; vec3 d = normalize(uKey / r);
    float t = -dot(q, d);
    return t <= 0. ? 1. : smoothstep(.7, 1.12, length(q + d * t));
  }
  float shadow(vec3 p){
    float s = 1.;
    ${BLOBS.map((b) => `s *= blobShade(p, vec3(${b.slice(0, 3).map((v) => v.toFixed(2))}), vec3(${b.slice(3).map((v) => v.toFixed(2))}));`).join('\n    ')}
    return s;
  }
  float contact(vec3 p){
    float s = 1.;
    ${BLOBS.map((b) => `s *= mix(.42, 1., smoothstep(.85, 1.5, length((p - vec3(${b.slice(0, 3).map((v) => v.toFixed(2))})) / vec3(${b.slice(3).map((v) => (v * 1.02).toFixed(2))}))));`).join('\n    ')}
    return s;
  }
  vec3 lit(vec3 alb, vec3 n, vec3 p, float ao, float sh){
    float nl = dot(n, uKey) * .5 + .5; nl *= nl;
    vec3 c = alb * uKeyCol * nl * mix(.16, 1., sh) + alb * mix(uGnd, uSky, n.y * .5 + .5) * ao;
    vec3 f = uFirePos - p; float d2 = dot(f, f);
    float fl = uFire * (dot(n, f) / sqrt(d2 + .01) * .5 + .5) * 9. / (d2 + 9.);
    c += alb * vec3(1.25, .62, .24) * fl;
    vec3 o = max(c - .68, 0.);          // helle Stellen weich abfangen
    return min(c, .68) + o / (1. + o * 2.4);
  }
  vec3 fogged(vec3 c, vec3 p){
    float d = distance(p, cameraPosition);
    float f = 1. - exp(-d * uFog - max(0., d - 45.) * .006);
    f *= mix(1.25, .75, clamp(p.y / 14., 0., 1.));
    return mix(c, uFogCol, clamp(f, 0., 1.));
  }
  // Am Meer fällt der Boden hinter ihm zum Wasser ab (bis auf eine kleine Insel)
  float ufern(float x){ return -20.5 + sin(x * .07) * 1.8 + sin(x * .19 + 2.) * .7 + smoothstep(24., 46., abs(x)) * 15.; }
  float ufer(vec2 p){ float s = ufern(p.x); return smoothstep(6., -9., p.y - s) * (1. - smoothstep(9., 4.5, distance(p, vec2(31., -38.)))) * uMeer; }
  float gust(vec2 p){ return (sin(p.x * .22 + uTime * 1.3 + sin(p.y * .17 + uTime * .5) * 1.4) * .5 + .5) * (.35 + noise(p * .07 - uTime * .22)) ; }
`;

export const uniforms = (extra = {}) => ({ ...U, ...extra });

// Ein Material für alle Gegenstände: Farbe pro Ecke, Licht wie überall.
export function propMaterial(opts = {}) {
  return new THREE.ShaderMaterial({
    uniforms: uniforms({ uGlow: { value: opts.glow || 0 }, uTint: { value: new THREE.Color(1, 1, 1) }, uFade: { value: 1 }, uSchnee: { value: opts.schnee ?? 1 } }),
    side: opts.double ? THREE.DoubleSide : THREE.FrontSide,
    vertexShader: `attribute vec3 color; varying vec3 vC, vN, vP; void main(){ vC = color; vec4 w = modelMatrix * vec4(position,1.);
      vP = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `${LIGHT} uniform float uGlow, uFade, uSchnee; uniform vec3 uTint; varying vec3 vC, vN, vP;
      void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; vec3 a = vC * uTint;
      a = mix(a, vec3(.93,.95,1.), smoothstep(.55,.95,n.y) * uSnow * .8 * uSchnee * (1. - uGlow));
      vec3 c = lit(a, n, vP, .92, shadow(vP)); c = mix(c, a * 1.25, uGlow * uNight); gl_FragColor = vec4(fogged(c, vP), uFade); }`,
  });
}

export const mulberry = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };

// Mehrere einfache Körper zu einer Geometrie mit Eckfarben verschmelzen.
export function merge(parts) {
  const pos = [], nor = [], col = [], idx = [];
  let base = 0;
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (const { geo, color, at = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1] } of parts) {
    const g = geo.clone();
    m.compose(new THREE.Vector3(...at), q.setFromEuler(e.set(...rot)), new THREE.Vector3(...(typeof scale === 'number' ? [scale, scale, scale] : scale)));
    g.applyMatrix4(m);
    const c = new THREE.Color(color);
    c.convertLinearToSRGB();
    const p = g.attributes.position, n = g.attributes.normal;
    for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); col.push(c.r, c.g, c.b); }
    if (g.index) for (const i of g.index.array) idx.push(i + base); else for (let i = 0; i < p.count; i++) idx.push(i + base);
    base += p.count;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  out.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  out.setIndex(idx);
  return out;
}
export const srgb = (hex) => { const c = new THREE.Color(hex); c.convertLinearToSRGB(); return c; };
export const G = {
  ball: (d = 14) => new THREE.SphereGeometry(1, d, Math.round(d * 0.7)),
  cyl: (a = 1, b = 1, n = 12, open = false) => new THREE.CylinderGeometry(a, b, 1, n, 1, open),
  cone: (n = 12) => new THREE.ConeGeometry(1, 1, n),
  box: () => new THREE.BoxGeometry(1, 1, 1),
  caps: (r, l, n = 8) => new THREE.CapsuleGeometry(r, l, 4, n),
  torus: (r = 1, t = 0.1, n = 24) => new THREE.TorusGeometry(r, t, 6, n),
};
