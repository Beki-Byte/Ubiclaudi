// Ein Satz als 3D-Clip: Kamera fliegt an leuchtenden Buchstaben vorbei durch eine Nachtwiese. Läuft im Browser, Bild für Bild.
import * as THREE from 'three';
import { Font } from 'three/examples/jsm/loaders/FontLoader.js';
import { TTFLoader } from 'three/examples/jsm/loaders/TTFLoader.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { baueHund, HALTUNG as H, mischH } from '../../src/world/hundmodell.js';
import { U, mulberry } from '../../src/world/shared.js';
const B = 1080, HO = 1920, um = (t, a, b) => { t = Math.max(0, Math.min(1, (t - a) / (b - a))); return t * t * (3 - 2 * t); };
const V = (...a) => new THREE.Vector3(...a);
// Kameraflüge: Orte, Blickziele, Ankunft in Sekunden. Der letzte Punkt zeigt den ganzen Satz.
const FLUG = {
  schwenk: { ort: [[-3.4, 6.7, 2.3], [-0.4, 6.3, 2.5], [2.9, 5, 3], [3.7, 2.5, 6], [1.5, 1.9, 11.5], [0, 3.9, 17.2]], ziel: [[-0.4, 6.1, 0], [1.9, 5.5, 0], [0.9, 4.3, 0], [0, 3.4, 0], [0, 3.6, 0], [0, 3.55, 0]], da: 2.9 },
  gras: { ort: [[-5.5, 0.42, 19], [-3.4, 0.5, 12], [-2.6, 0.75, 6.2], [0.6, 1.5, 4.4], [2.6, 3.6, 9], [0, 3.9, 17.2]], ziel: [[0, 1.6, 0], [0, 2, 0], [0.2, 3.2, 0], [0.4, 4.6, 0], [0, 4.1, 0], [0, 3.55, 0]], da: 2.9 },
};
let r, sz, cam, comp, buch = [], hund, gras, funken, nah, C, pf, zf, himmel, warm = { value: 0 }, uT = { value: 0 };
const MITTE = V(0, 3.6, 0.4), LICHT = `uniform float uWarm, uT; float wl(vec3 p){ vec3 q = (p - vec3(0.,2.6,.6)) / vec3(1.5,1.,1.); return uWarm * 7. / (dot(q,q) + 7.); }
 vec3 nebel(vec3 c, vec3 p){ float f = 1. - exp(-distance(p, cameraPosition) * .021); return mix(c, vec3(.115,.14,.25), f); }`;
window.bereit = async (clip) => {
  C = clip; r = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: false, preserveDrawingBuffer: true }); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.setSize(B, HO, false);
  sz = new THREE.Scene(); cam = new THREE.PerspectiveCamera(46, B / HO, 0.05, 400); const rnd = mulberry(5), F = FLUG[C.flug]; pf = new THREE.CatmullRomCurve3(F.ort.map((p) => V(...p)), false, 'centripetal'); zf = new THREE.CatmullRomCurve3(F.ziel.map((p) => V(...p)), false, 'centripetal');
  // Himmel mit Sternen
  himmel = new THREE.Mesh(new THREE.SphereGeometry(200, 40, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { uT }, vertexShader: 'varying vec3 q; void main(){ q = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `varying vec3 q; uniform float uT; float h(vec3 p){ return fract(sin(dot(p, vec3(12.98,78.2,37.7))) * 43758.5); } void main(){ vec3 d = normalize(q); float y = d.y; vec3 c = mix(vec3(.17,.19,.31), vec3(.045,.06,.15), smoothstep(-.02,.55,y)); c += vec3(.16,.09,.05) * exp(-pow(max(y,0.) * 7., 1.3)) * .6;
      vec3 g = d * 60., i = floor(g), f = fract(g) - .5; float s = h(i); vec3 o = vec3(h(i+3.), h(i+7.), h(i+11.)) - .5; float st = smoothstep(.16, .0, length(f - o * .6)) * step(.93, s) * smoothstep(.02,.2,y); c += st * (.5 + .5 * sin(uT * 2. + s * 900.)) * vec3(.9,.92,1.) * .9; gl_FragColor = vec4(c,1.); }` })); sz.add(himmel);
  const mat = (frag, x = {}) => new THREE.ShaderMaterial({ uniforms: { uWarm: warm, uT, ...(x.u || {}) }, vertexShader: 'varying vec3 n, w; void main(){ n = normalize(mat3(modelMatrix) * normal); vec4 p = modelMatrix * vec4(position,1.); w = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }', fragmentShader: `${LICHT} varying vec3 n, w; ${x.f || ''} void main(){ ${frag} }` });
  // Der Große, ganz hinten, als schlafender Berg
  const berg = mat('vec3 m = normalize(n); float k = pow(1. - abs(dot(m, normalize(cameraPosition - w))), 2.2); gl_FragColor = vec4(mix(vec3(.075,.085,.15), vec3(.24,.25,.38), k * .8), 1.);');
  const fell = new THREE.SphereGeometry(1, 260, 150), fp = fell.attributes.position; for (let i = 0; i < fp.count; i++) { const k = 1 + rnd() ** 3 * 0.035; fp.setXYZ(i, fp.getX(i) * k, fp.getY(i) * k, fp.getZ(i) * k); }
  const ball = (p, s) => { const m = new THREE.Mesh(fell, berg); m.position.set(...p); m.scale.set(...s); sz.add(m); return m; };
  ball([9, 0, -52], [26, 15.5, 12]); ball([-24, 0, -48], [13, 9.4, 8]);
  const boden = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), mat('gl_FragColor = vec4(nebel(vec3(.035,.05,.06) + vec3(.34,.19,.07) * wl(w), w), 1.);')); boden.rotation.x = -Math.PI / 2; sz.add(boden);
  // Gras: gebogene Halme, von den Buchstaben angestrahlt
  const halm = new THREE.BufferGeometry(), hp = [], ix = []; for (let i = 0; i <= 4; i++) { const t = i / 4, b = 0.028 * (1 - t ** 1.6); hp.push(-b, t, 0, b, t, 0); if (i) { const k = i * 2; ix.push(k - 2, k - 1, k, k, k - 1, k + 1); } } halm.setAttribute('position', new THREE.Float32BufferAttribute(hp, 3)); halm.setIndex(ix);
  const N = 60000, ig = new THREE.InstancedBufferGeometry(); ig.index = halm.index; ig.setAttribute('position', halm.attributes.position); const o = new Float32Array(N * 4), q = new Float32Array(N * 2);
  for (let i = 0; i < N; i++) { const a = i < 46000; let x, z; { x = (rnd() - 0.5) * (a ? 22 : 90); z = a ? -5 + rnd() * 27 : -45 + rnd() * 62; } const vorn = x > -1.7 && x < 1.7 && z > 1 && z < 4; o.set([x, z, (0.32 + rnd() ** 2 * 0.62) * (vorn ? 0.55 : 1) * (a ? 1 : 1.2), rnd() * 6.28], i * 4); q.set([rnd(), rnd()], i * 2); }
  ig.setAttribute('o', new THREE.InstancedBufferAttribute(o, 4)); ig.setAttribute('q', new THREE.InstancedBufferAttribute(q, 2)); ig.instanceCount = N;
  gras = new THREE.Mesh(ig, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uWarm: warm, uT }, vertexShader: `attribute vec4 o; attribute vec2 q; varying vec3 w; varying float h, s; uniform float uT; void main(){ h = position.y; s = q.x; float c = cos(o.w), a = sin(o.w); vec3 p = position; p.x *= 1. + q.y * .8; p.y *= o.z; float b = (.18 + q.y * .5) * h * h * o.z; float wi = sin(uT * 1.6 + o.x * .5 + o.y * .35) * .12 * h * h; vec3 r = vec3(p.x * c - b * a + wi, p.y, p.x * a + b * c); w = r + vec3(o.x, 0., o.y); gl_Position = projectionMatrix * viewMatrix * vec4(w,1.); }`,
    fragmentShader: `${LICHT} varying vec3 w; varying float h, s; void main(){ vec3 c = mix(vec3(.03,.05,.06), mix(vec3(.10,.17,.17), vec3(.15,.19,.24), s), h); c += mix(vec3(.55,.36,.12), vec3(.95,.62,.22), h) * h * wl(w) * .95; gl_FragColor = vec4(nebel(c, w), 1.); }` })); gras.frustumCulled = false; sz.add(gras);
  // Buchstaben: jede Zeile gleich breit, wie ein Block
  const font = new Font(new TTFLoader().parse(await (await fetch('schrift.ttf')).arrayBuffer())); let y = 0; const zeilen = [...C.zeilen].reverse();
  zeilen.forEach((z, i) => { const g = new TextGeometry(z.text, { font, size: 1, depth: 0.42, curveSegments: 10, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.028, bevelSegments: 4 }); g.computeBoundingBox(); const b = g.boundingBox.clone(), k = Math.min(6.1 / (b.max.x - b.min.x), 2.6); g.translate(-(b.max.x + b.min.x) / 2, -b.min.y, 0); g.scale(k, k, 1.15);
    const an = { value: 0 }, m = new THREE.Mesh(g, mat('vec3 m = normalize(n); float v = smoothstep(.75,.98,m.z); vec3 aus = vec3(.09,.11,.19) + vec3(.16,.18,.28) * max(m.y,0.) + vec3(.5,.3,.12) * wl(w) * .5; vec3 vorn = mix(vec3(1.,.68,.27), vec3(1.,.90,.64), smoothstep(-1.1,.6,w.y - uM)); vec3 seit = mix(vec3(.62,.25,.09), vec3(.98,.58,.22), m.y * .5 + .5); gl_FragColor = vec4(mix(nebel(aus, w), mix(seit, vorn, v) , uAn), 1.);', { u: { uAn: an, uM: { value: 0 } }, f: 'uniform float uAn, uM;' }));
    const h = (b.max.y - b.min.y) * k; m.position.y = 2.05 + y; m.material.uniforms.uM.value = 2.05 + y + h / 2; y += h + 0.34; sz.add(m); buch.unshift({ an, ab: C.zeilen[C.zeilen.length - 1 - i].an }); });
  // Glühwürmchen und ein paar ganz nah an der Linse
  const punkte = (n, f, gr, st) => { const g = new THREE.BufferGeometry(), p = [], z = []; for (let i = 0; i < n; i++) { p.push(...f(i)); z.push(rnd()); } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('z', new THREE.Float32BufferAttribute(z, 1)); const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT, uWarm: warm }, vertexShader: `attribute float z; uniform float uT; varying float a; void main(){ vec3 p = position + vec3(sin(uT * (.6 + z) + z * 40.), sin(uT * (.8 + z) + z * 70.), cos(uT * .7 + z * 50.)) * .3; vec4 m = modelViewMatrix * vec4(p,1.); gl_Position = projectionMatrix * m; float d = -m.z; gl_PointSize = min(${gr.toFixed(1)} * (.6 + z) / max(d,.1), 330.); a = (.45 + .55 * sin(uT * (1.5 + z * 2.) + z * 90.)) * smoothstep(.15,.9,d) * ${st.toFixed(2)} * min(1., 60. / gl_PointSize + .16); }`, fragmentShader: 'varying float a; void main(){ float l = length(gl_PointCoord - .5) * 2.; float k = smoothstep(1.,.55,l) * .35 + smoothstep(.45,0.,l); gl_FragColor = vec4(vec3(1.,.8,.42) * k * a, 1.); }' })); m.frustumCulled = false; sz.add(m); return m; };
  funken = punkte(150, () => [(rnd() - 0.5) * 22, 0.3 + rnd() ** 1.5 * 6, -9 + rnd() * 24], 130, 0.9); nah = punkte(90, () => { const k = pf.getPoint(rnd() * 0.93); return [k.x + (rnd() - 0.5) * 2.6, k.y + (rnd() - 0.5) * 2.4, k.z + (rnd() - 0.5) * 2.4 - 0.4]; }, 260, 1.1);
  // Der Streuner sitzt unter dem Satz
  U.uKey.value.set(0.2, 0.75, -0.62).normalize(); U.uFog.value = 0.012; U.uFogCol.value.setRGB(0.115, 0.14, 0.25); hund = baueHund(); hund.root.scale.setScalar(2.2); hund.root.position.set(0.15, 0, 4.1); hund.root.rotation.y = -0.42; sz.add(hund.root);
  comp = new EffectComposer(r, new THREE.WebGLRenderTarget(B, HO, { type: THREE.HalfFloatType, samples: 4 })); comp.setPixelRatio(1); comp.addPass(new RenderPass(sz, cam)); comp.addPass(new UnrealBloomPass(new THREE.Vector2(B / 2, HO / 2), 0.2, 0.7, 0.66));
};
// Bewegungsunschärfe: sechs Zwischenbilder übereinander
window.schuss = (t) => { const c = window.zwei ??= Object.assign(document.createElement('canvas'), { width: B, height: HO }), g = c.getContext('2d'); [0, 1, 2, 3, 4, 5].forEach((i) => { bild(t + i * 0.003); g.globalAlpha = 1 / (i + 1); g.drawImage(r.domElement, 0, 0); }); return c.toDataURL('image/jpeg', 0.95); };
function bild(t) {
  const F = FLUG[C.flug], k = Math.min(1, t / F.da), e = 0.45 * (1 - (1 - k) ** 1.75) + 0.55 * k * k * (3 - 2 * k), ruhe = Math.max(0, t - F.da); uT.value = U.uTime.value = t;
  buch.forEach((b) => { const x = b.ab < 0 ? 9 : t - b.ab; b.an.value = x < 0 ? 0 : x < 0.07 ? 0.75 : x < 0.13 ? 0.2 : Math.min(1, 0.55 + x * 1.6); }); const w = buch.reduce((s, b) => s + b.an.value, 0) / buch.length; warm.value = w;
  U.uKeyCol.value.setRGB(0.42 + 0.75 * w, 0.44 + 0.42 * w, 0.62 + 0.02 * w); U.uSky.value.setRGB(0.24 + 0.34 * w, 0.27 + 0.2 * w, 0.42); U.uGnd.value.setRGB(0.12 + 0.2 * w, 0.12 + 0.12 * w, 0.16); U.uFirePos.value.set(0.6, 3.2, 1.2); U.uFire.value = w * 0.75;
  const p = pf.getPoint(e), z = zf.getPoint(e); p.z -= um(t, F.da - 0.5, F.da + 3) * 1.1; p.x += Math.sin(t * 0.8) * 0.05 + ruhe * 0.05; p.y += Math.sin(t * 1.1) * 0.03; cam.position.copy(p); cam.up.set(Math.sin((1 - e) * 2.4) * 0.16, 1, 0); cam.lookAt(z); himmel.position.copy(p);
  const auf = { ...H.sitz, neck: 14, head: -26, yaw: -14, ohr: -0.15, tail: 60, braue: 0.35 }, um2 = { ...H.sitz, neck: 24, head: -4, yaw: 16, roll: -13, ohr: -0.4, tail: 52, wag: 0.6, braue: 0.1 }; const bl = (t + 1.1) % 2.6; hund.pose(mischH(auf, um2, um(t, 3.1, 3.6)), { t, blinz: bl < 0.16 ? Math.sin(bl / 0.16 * Math.PI) : 0 });
  comp.render();
}
