import * as THREE from 'three';
import { G, LIGHT, U, merge, propMaterial, uniforms, mulberry } from './shared.js';
import { sdf, grad, breathW } from './giant.js';
import { stricken } from '../decke.js';
import { hoehe } from '../stapel.js';

// ---- Die Decke auf seiner Hüfte -------------------------------------------
export function buildDecke() {
  const NX = 44, NT = 30, g = new THREE.BufferGeometry(), cnt = (NX + 1) * (NT + 1);
  const pos = new Float32Array(cnt * 3), nor = new Float32Array(cnt * 3), uv = new Float32Array(cnt * 2), w = new Float32Array(cnt), idx = [];
  for (let i = 0; i < NX; i++) for (let k = 0; k < NT; k++) { const a = i * (NT + 1) + k, b = a + NT + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  for (const [n, a, s] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2], ['aW', w, 1]]) g.setAttribute(n, new THREE.BufferAttribute(a, s));
  g.setIndex(idx);
  const cv = document.createElement('canvas'); cv.width = cv.height = 8;
  let tex = new THREE.CanvasTexture(cv);
  const uTex = { value: tex };
  const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: uniforms({ uTex }), side: THREE.DoubleSide,
    vertexShader: `${LIGHT} attribute float aW; varying vec2 vU; varying vec3 vN, vP; void main(){ vU = uv; vN = normal; vP = position + (normal * .42 + vec3(0., .3, 0.)) * aW * uBreath; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }`,
    fragmentShader: `${LIGHT} uniform sampler2D uTex; varying vec2 vU; varying vec3 vN, vP; void main(){ vec3 a = texture2D(uTex, vU).rgb; float r = min(min(vU.x, 1. - vU.x) * 14., min(vU.y, 1. - vU.y) * 14.); vec3 n = normalize(vN);
      a = mix(a, vec3(.95, .97, 1.), uSnow * smoothstep(.72, .98, n.y) * .35); gl_FragColor = vec4(fogged(lit(a * mix(.72, 1.04, smoothstep(0., .9, r)), n, vP, 1., 1.), vP), 1.); }`,
  }));
  mesh.frustumCulled = false; mesh.visible = false;
  const mitte = new THREE.Vector3(8.4, 6, 4.2);
  let sig = '';
  return {
    mesh, mitte,
    set(rows) {
      const s = `${rows.length}${rows.map((r) => r.c.join()).join('|')}${rows.filter((r) => r.knopf).length}`;
      if (s === sig) return; sig = s;
      mesh.visible = rows.length > 0; if (!rows.length) return;
      const L = 1.5 + 6.2 * (1 - Math.exp(-rows.length / 55)), x0 = 12.1, h = Math.max(4, Math.min(16, Math.floor(1500 / rows.length)));
      stricken(cv, rows, 512, h); tex.dispose(); tex = new THREE.CanvasTexture(cv); tex.anisotropy = 4; tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.flipY = false; uTex.value = tex;
      for (let i = 0; i <= NX; i++) for (let k = 0; k <= NT; k++) {
        const j = i * (NT + 1) + k, x = x0 - (i / NX) * L, th = 0.3 + (k / NT) * 1.95;
        let p = [x, 2.4, 0.9]; const d = [0, Math.sin(th), Math.cos(th)];
        for (let q = 0; q < 90; q++) { const e = sdf(p); if (e > -0.01) break; const st = Math.max(0.03, -e * 0.7); p = p.map((v, m) => v + d[m] * st); }
        const n = grad(p, 0.5), off = 0.74 + Math.sin(k * 0.9 + i * 0.2) * 0.04 + Math.sin(i * 1.3) * 0.03;
        pos.set(p.map((v, m) => v + n[m] * off), j * 3); uv.set([k / NT, i / NX], j * 2); w[j] = breathW(p);
      }
      g.computeVertexNormals(); for (let j = 0; j < cnt; j++) { const y = nor[j * 3 + 1], z = nor[j * 3 + 2]; if (y + z < 0) for (let m = 0; m < 3; m++) nor[j * 3 + m] *= -1; }
      for (const a of ['position', 'normal', 'uv', 'aW']) g.attributes[a].needsUpdate = true;
      mitte.set(x0 - L / 2, 6.4, 4);
    },
  };
}

// ---- Steine zum Stapeln ---------------------------------------------------
export const PLATZ = [-0.4, 0, 19.6];
const FARBE = ['#8d877d', '#b3a48c', '#77736e', '#a0705a', '#6f7f86', '#c4b49a', '#8f7f70'];
function steinForm(s) {
  const rnd = mulberry(Math.floor(s.s * 1000)), g = new THREE.SphereGeometry(1, 26, 18), p = g.attributes.position, a = rnd() * 6, b = rnd() * 6;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const k = 1 + 0.07 * Math.sin(x * 2.3 + a) * Math.cos(z * 2 + b) + 0.035 * Math.sin(x * 5 + z * 4 + a);
    y = Math.sign(y) * Math.pow(Math.abs(y), 0.78); p.setXYZ(i, x * k, y * (0.98 + 0.03 * Math.sin(x * 3 + b)), z * k);
  }
  g.computeVertexNormals();
  return merge([{ geo: g, color: FARBE[s.c], scale: [s.w, s.h, s.w * (0.74 + rnd() * 0.16)] }, ...(rnd() < 0.4 ? [{ geo: new THREE.TorusGeometry(1, 0.035, 5, 30), color: '#e4dccb', rot: [Math.PI / 2 + (rnd() - 0.5) * 0.3, (rnd() - 0.5) * 0.25, 0], scale: [s.w * 0.985, s.w * 0.78, s.h * 1.5] }] : [])]);
}
export function buildStapel() {
  const g = new THREE.Group(), mat = propMaterial(), all = []; g.position.set(...PLATZ);
  let hand = null, wob = 0, wobTo = 0, time = 0, dir = 1;
  const mk = (s) => { const m = new THREE.Mesh(steinForm(s), mat); g.add(m); return { s, m, v: null, y: 0, x: s.x }; };
  const y = (n) => 0.04 + hoehe(all.slice(0, n).map((q) => q.s)) + all[n].s.h * 0.93;
  return {
    group: g, get height() { return hoehe(all.map((q) => q.s)); },
    set(list) { all.splice(0).forEach((q) => { g.remove(q.m); q.m.geometry.dispose(); }); for (const s of list) all.push(mk(s)); all.forEach((q, i) => { q.y = y(i); q.x = q.s.x; }); wob = wobTo = 0; },
    hold(s) { if (hand) { g.remove(hand.m); hand.m.geometry.dispose(); hand = null; } if (s) { hand = mk(s); hand.y = this.height + 1.5; hand.x = s.x; } },
    halt: () => hand?.s || null,
    move(x) { if (hand) hand.s.x = x; },
    drop() { if (!hand) return; all.push(hand); hand.v = [0, 0]; hand = null; },
    // alles ab Stein k rutscht herunter
    fall(k, d) { all.splice(k).forEach((q, i) => { q.gone = 2.6; q.v = [d * (0.7 + i * 0.35), 0.5]; loose.push(q); }); },
    wobble(v, d) { wobTo = v; dir = d || 1; wob = Math.max(wob, v); },
    tick(dt) {
      time += dt; wob += (wobTo * 0.25 - wob) * Math.min(1, dt * 0.8); if (wob < 0.004) wob = 0;
      let lean = 0;
      all.forEach((q, i) => {
        const to = y(i); if (q.y > to + 0.002) { q.v ||= [0, 0]; q.v[1] -= 14 * dt; q.y = Math.max(to, q.y + q.v[1] * dt); if (q.y === to) { q.v = null; q.hit?.(); } } else q.y = to;
        q.x += (q.s.x - q.x) * Math.min(1, dt * 12); lean = Math.sin(time * 6.5) * wob * 0.028 * i; q.m.position.set(q.x + lean * (0.4 + i * 0.13), q.y, 0); q.m.rotation.set(0, q.s.s, -lean * 0.5 - dir * wob * 0.01 * i);
      });
      if (hand) { const h = this.height + 1.15 + hand.s.h; hand.y += (h - hand.y) * Math.min(1, dt * 5); hand.x += (hand.s.x - hand.x) * Math.min(1, dt * 14); hand.m.position.set(hand.x, hand.y + Math.sin(time * 1.7) * 0.04, 0); hand.m.rotation.set(0, hand.s.s, Math.sin(time * 1.3) * 0.02); }
      for (let i = loose.length - 1; i >= 0; i--) { const q = loose[i]; q.v[1] -= 12 * dt; q.x += q.v[0] * dt; q.y += q.v[1] * dt; if (q.y < q.s.h * 0.8) { q.y = q.s.h * 0.8; q.v[1] *= -0.28; q.v[0] *= 0.72; } q.m.position.set(q.x, q.y, i * 0.05); q.m.rotation.z -= q.v[0] * dt * 1.6; q.gone -= dt; if (q.gone < 0.6) q.m.scale.setScalar(Math.max(0.01, q.gone / 0.6)); if (q.gone <= 0) { g.remove(q.m); q.m.geometry.dispose(); loose.splice(i, 1); } }
    },
    onLand(f) { if (all.length) all.at(-1).hit = f; },
  };
}
const loose = [];
export { U };
