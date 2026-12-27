import * as THREE from 'three';
import { LIGHT, uniforms, mulberry } from './shared.js';
import { glowScale } from './guests.js';

// Papierlaternen, die aus der Wiese aufsteigen. Einige tragen einen Satz, die sind größer und näher.
const N = 74, SATZ = 9;
export function buildLaternen() {
  const pts = [[0.3, 0], [0.4, 0.16], [0.47, 0.42], [0.46, 0.72], [0.36, 0.98], [0.24, 1.06]].map((p) => new THREE.Vector2(...p));
  const geo = new THREE.LatheGeometry(pts, 14), an = { value: 0 };
  const hell = new THREE.InstancedBufferAttribute(new Float32Array(N * 2), 2); geo.setAttribute('aH', hell);
  const mesh = new THREE.InstancedMesh(geo, new THREE.ShaderMaterial({
    uniforms: uniforms({ uAn: an }), side: THREE.DoubleSide,
    vertexShader: `attribute vec2 aH; varying vec3 vP; varying vec2 vUv, vH; void main(){ vUv = uv; vH = aH; vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `${LIGHT} uniform float uAn; varying vec3 vP; varying vec2 vUv, vH; void main(){
      float fl = .9 + .1 * sin(uTime * 5. + vH.y * 60.) * sin(uTime * 3.1 + vH.y * 20.);
      float glut = exp(-vUv.y * 2.1) * fl; vec3 papier = mix(vec3(.93,.47,.2), vec3(.96,.66,.32), vH.y);
      float rippe = .9 + .1 * smoothstep(.0, .12, abs(fract(vUv.x * 7.) - .5));
      vec3 c = papier * (.42 + 1.05 * glut) * rippe + vec3(1.,.86,.5) * pow(glut, 3.) * .7; c = mix(c, vec3(1.,.93,.74), vH.x * .55);
      if(!gl_FrontFacing) c *= 1.25; c = mix(c, uFogCol, 1. - exp(-distance(vP, cameraPosition) * uFog * .5)); gl_FragColor = vec4(c, 1.); }`,
  }), N);
  mesh.frustumCulled = false; mesh.visible = false;
  const gp = new Float32Array(N * 3), gs = new Float32Array(N), gg = new THREE.BufferGeometry();
  gg.setAttribute('position', new THREE.BufferAttribute(gp, 3)); gg.setAttribute('aS', new THREE.BufferAttribute(gs, 1));
  const schein = new THREE.Points(gg, new THREE.ShaderMaterial({ uniforms: uniforms({ uScale: glowScale }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute float aS; uniform float uScale; varying float vS; void main(){ vS = aS; vec4 v = viewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * v; gl_PointSize = uScale * 4.6 * aS / -v.z; }`,
    fragmentShader: `varying float vS; void main(){ float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(vec3(1.,.55,.2) * pow(max(0., 1. - d), 2.4) * .34 * min(1., vS), 1.); }` }));
  schein.frustumCulled = false; schein.visible = false;
  const r = mulberry(77), l = Array.from({ length: N }, (_, i) => {
    const s = i < SATZ; // die mit Satz schweben vorn in einem Fächer um ihn herum
    return { satz: s, x: s ? [-20.5, i < 3 ? -16 : -14.6, i < 3 ? -3.4 : -7.5][i % 3] + r() * 1.6 : -58 + r() * 100, z: s ? 9 + r() * 5 : -34 + r() * 46, h: s ? 4.9 + Math.floor(i / 3) * 2.9 + r() * 1.1 : 34, v: 0.55 + r() * 0.5, g: s ? 1.05 : 0.75 + r() * 0.5, p: r() * 40, dreh: r() * 6, blitz: 0, weg: 0 };
  });
  for (const o of l) if (!o.satz && Math.hypot(o.x + 9, o.z - 6) < 9) o.z -= 20;
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), pos = new THREE.Vector3(), sc = new THREE.Vector3();
  let t = 0, zahl = 0, still = false, eigene = null;
  const ort = (o) => {
    if (o === eigene) { const k = Math.max(0, t - o.t0); return pos.set(-6.5 - k * 0.5, 7 + k * 0.9 + k * k * 0.03, 10 - k * 0.7); }
    if (o.satz) { const k = Math.min(1, Math.max(0, (t - o.p * 0.12) / 7)), s = 1 - (1 - k) ** 3; return pos.set(o.x + Math.sin(t * 0.23 + o.p) * (still ? 0 : 0.5), -1.5 + (o.h + 1.5) * s + (still ? 0 : Math.sin(t * 0.5 + o.p) * 0.22), o.z); }
    const lauf = ((t * o.v * (still ? 0.15 : 1) + o.p * 0.9) % 40); return pos.set(o.x + Math.sin(t * 0.13 + o.p) * 1.2 + lauf * 0.16, -2 + lauf, o.z);
  };
  return {
    objs: [mesh, schein],
    start(n, ruhig) { zahl = Math.min(SATZ, n); still = !!ruhig; t = 0; eigene = null; mesh.visible = schein.visible = true; },
    stop() { mesh.visible = schein.visible = false; zahl = 0; },
    los() { eigene = { satz: false, p: 3, g: 1.25, dreh: 0, blitz: 1, t0: t }; l[N - 1] = eigene; },
    blink(i) { if (l[i]) l[i].blitz = 1; },
    // Welche Laterne liegt unter dem Finger?
    pick(project, x, y) { let b = null, bd = 58; for (let i = 0; i < zahl; i++) { const p = project(ort(l[i]).clone().setY(pos.y + 0.55)), d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; b = i; } } return b; },
    tick(dt) {
      if (!mesh.visible) return; t += dt;
      l.forEach((o, i) => {
        ort(o); o.blitz *= Math.exp(-dt * 0.7);
        const hoch = pos.y, an2 = (o.satz && i >= zahl ? 0 : 1) * Math.min(1, t / 2) * (o.satz || o === eigene ? 1 : THREE.MathUtils.smoothstep(hoch, -1.5, 1) * (1 - THREE.MathUtils.smoothstep(hoch, 30, 37)));
        const g = o.g * an2 * (1 + o.blitz * 0.22); e.set(still ? 0 : Math.sin(t * 0.7 + o.p) * 0.07, o.dreh + t * 0.1, still ? 0 : Math.cos(t * 0.6 + o.p) * 0.07);
        m.compose(pos, q.setFromEuler(e), sc.setScalar(Math.max(0.0001, g))); mesh.setMatrixAt(i, m); hell.setXY(i, o.blitz, (o.p * 0.137) % 1);
        gp[i * 3] = pos.x; gp[i * 3 + 1] = pos.y + 0.45 * g; gp[i * 3 + 2] = pos.z; gs[i] = g * (1 + o.blitz * 0.6);
      });
      mesh.instanceMatrix.needsUpdate = hell.needsUpdate = gg.attributes.position.needsUpdate = gg.attributes.aS.needsUpdate = true;
    },
  };
}
