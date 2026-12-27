import * as THREE from 'three';
import { G, LIGHT, U, merge, propMaterial, uniforms, mulberry } from './shared.js';
import { sdf, grad, breathW } from './giant.js';
import { stricken } from '../decke.js';
import { hoehe } from '../stapel.js';
import { KARTEN } from '../ticks.js';
import { bogen, SPALTEN, ZEILEN } from '../flicken.js';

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

// ---- Aufnäher am Zelt ------------------------------------------------------
// Plätze am Zelt: Dach [Winkel, Höhe], Wand [Winkel]. Was man vom Lager aus gut sieht, kommt zuerst.
const PLAETZE = [[-0.12, 0.28], [0.05], [0.3, 0.28], [-0.54, 0.28], [0.72, 0.28], [0.86], [-0.96, 0.28], [0.09, 0.62], [-0.42, 0.62], [0.6, 0.62], [1.14, 0.28], [-0.86], [-0.93, 0.62], [1.13], [1.11, 0.62], [-1.38, 0.28], [-1.13], [1.4], [1.56, 0.28]];
export function buildFlicken() {
  const g = new THREE.Group(); let tex = null; const uTex = { value: null }, uNeu = { value: new THREE.Vector2(-1, 0) };
  const mat = new THREE.ShaderMaterial({
    uniforms: uniforms({ uTex, uNeu }), side: THREE.DoubleSide,
    vertexShader: 'attribute float aI; varying float vI; varying vec2 vU; varying vec3 vN, vP; void main(){ vU = uv; vI = aI; vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `${LIGHT} uniform sampler2D uTex; uniform vec2 uNeu; varying float vI; varying vec2 vU; varying vec3 vN, vP; void main(){ vec4 t = texture2D(uTex, vU); if (t.a < .5) discard; vec3 a = t.rgb / max(t.a, .01); vec3 n = normalize(vN); vec3 c = lit(a, n, vP, 1., 1.); if (abs(vI - uNeu.x) < .5) c = mix(c, a * 1.35 + .06, uNeu.y); gl_FragColor = vec4(fogged(c, vP), 1.); }`,
  });
  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), mat); mesh.frustumCulled = false; mesh.visible = false; g.add(mesh);
  let ids = [], sig = '';
  const punkt = (i) => { // Mittelpunkt, Winkel, Neigung
    const [a, t] = PLAETZE[i]; if (t === undefined) return { a, y: 0.925, r: 2.35, wand: true, s: 0.6 };
    return { a, y: 1.68 + t * 1.2, r: 2.5 - t * 2, s: t > 0.5 ? 0.62 : 0.74 };
  };
  return {
    group: g, mesh, get ids() { return ids; },
    set(list, neu) {
      const s = list.join(); if (neu) uNeu.value.set(list.indexOf(neu), 1); if (s === sig) return; sig = s; ids = list.slice(0, PLAETZE.length); mesh.visible = ids.length > 0; if (!ids.length) return;
      if (!tex) { tex = new THREE.CanvasTexture(bogen()); tex.anisotropy = 4; tex.flipY = false; tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.premultiplyAlpha = true; uTex.value = tex; }
      const pos = [], nor = [], uv = [], nr = [], idx = [], N = 6;
      ids.forEach((id, i) => {
        const p = punkt(i), k = KARTEN.findIndex((q) => q.id === id), c = k % SPALTEN, z = Math.floor(k / SPALTEN), base = pos.length / 3;
        for (let v = 0; v <= N; v++) for (let u = 0; u <= N; u++) {
          const du = u / N - 0.5, dv = 0.5 - v / N, up = dv * p.s; let y, r, n;
          if (p.wand) { y = p.y + up; r = 2.35 - (y / 1.7) * 0.1 + 0.02; } else { const L = Math.hypot(2, 1.2); y = p.y + (up * 1.2) / L; r = p.r - (up * 2) / L; }
          const a = p.a + (du * p.s) / (p.wand ? 2.35 : p.r); n = p.wand ? [Math.sin(a), 0.05, Math.cos(a)] : [Math.sin(a) * 0.515, 0.857, Math.cos(a) * 0.515];
          const o = 0.03; pos.push(Math.sin(a) * r + n[0] * o, y + n[1] * o, Math.cos(a) * r + n[2] * o); nor.push(...n); uv.push((c + u / N) / SPALTEN, (z + v / N) / ZEILEN); nr.push(i);
          if (u < N && v < N) { const b = base + v * (N + 1) + u; idx.push(b, b + N + 1, b + 1, b + 1, b + N + 1, b + N + 2); }
        }
      });
      const G2 = new THREE.BufferGeometry(); G2.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G2.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); G2.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); G2.setAttribute('aI', new THREE.Float32BufferAttribute(nr, 1)); G2.setIndex(idx);
      mesh.geometry.dispose(); mesh.geometry = G2;
    },
    treffer: (h) => ids[Math.round(mesh.geometry.attributes.aI.getX(h.face.a))],
    tick(dt) { uNeu.value.y *= Math.exp(-dt * 0.55); },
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
