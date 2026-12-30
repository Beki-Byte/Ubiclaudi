// Der Blick aus dem Kühlschrank nach draußen: Tür auf, Mensch guckt rein, Tür zu.
import * as THREE from 'three';
import { G, merge } from '../../src/world/shared.js';
import { mesh as mesh0, pinsel } from '../../src/world/hundmodell.js';
import { baueMenschKopf, HAUT, HEMD } from '../katze/menschkopf.js';
import { baueKatze, HALTUNG_K as H } from '../../src/world/katzemodell.js';
const S = THREE.MathUtils.smoothstep;
// opt.tuer: [[auf, zu], …] in Sekunden, opt.katze: ab wann die Katze drin sitzt
export function baueKueche(B, HO, opt) {
  const c = document.createElement('canvas'), r = new THREE.WebGLRenderer({ canvas: c, antialias: true, preserveDrawingBuffer: true }); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.setSize(B, HO, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.setClearColor('#0d0f1c');
  const s = new THREE.Scene(), cam = new THREE.PerspectiveCamera(52, B / HO, 0.02, 30), stoff = () => new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), dunkel = (h) => new THREE.Color(h).convertLinearToSRGB(), mesh = (t) => { pinsel({ material: stoff }); const m = mesh0(t); pinsel(); return m; };
  const dazu = (teile, p = s) => { const m = new THREE.Mesh(merge(teile), stoff()); m.castShadow = m.receiveShadow = true; p.add(m); return m; }, kasten = (color, at, scale, rot) => ({ geo: G.box(), color, at, scale, rot });
  s.add(new THREE.HemisphereLight(dunkel('#8f94c4'), dunkel('#4a4060'), 1.15)); const lampe = new THREE.PointLight(dunkel('#ffeccd'), 3, 5, 1.3); lampe.position.set(0, 0.6, 0.3); lampe.castShadow = true; lampe.shadow.mapSize.set(1024, 1024); lampe.shadow.bias = -0.004; lampe.shadow.normalBias = 0.02; s.add(lampe); const vorn = new THREE.PointLight(dunkel('#ffeed6'), 0, 4, 1.2); vorn.position.set(0.1, 0.35, -0.5); s.add(vorn);
  // Innen: Wände, Boden, Glasplatte, ein paar Reste
  dazu([kasten('#e9eef2', [-0.33, 0.1, 0.1], [0.04, 1.6, 0.9]), kasten('#e9eef2', [0.33, 0.1, 0.1], [0.04, 1.6, 0.9]), kasten('#e9eef2', [0, 0.7, 0.1], [0.7, 0.04, 0.9]), kasten('#dfe6ec', [0, -0.52, 0.1], [0.7, 0.04, 0.9]), kasten('#b9cbd6', [0, -0.5, 0.52], [0.66, 0.03, 0.03])]);
  dazu([{ geo: G.ball(18), color: '#e8c53f', at: [0.2, -0.43, 0.42], scale: [0.085, 0.07, 0.068] }, { geo: G.ball(10), color: '#dcb52f', at: [0.275, -0.43, 0.42], scale: [0.02, 0.02, 0.02] }, { geo: G.cyl(0.075, 0.075, 24), color: '#b5564a', at: [-0.21, -0.4, 0.42], scale: [1, 0.2, 1] }, { geo: G.cyl(0.08, 0.08, 24), color: '#e0cfae', at: [-0.21, -0.29, 0.42], scale: [1, 0.035, 1] }, kasten('#f1ece1', [-0.21, -0.4, 0.343], [0.08, 0.09, 0.004]), kasten('#5f8a83', [-0.02, -0.455, 0.42], [0.2, 0.09, 0.15]), kasten('#d8e6e3', [-0.02, -0.402, 0.42], [0.21, 0.018, 0.16])]);
  // Draußen: Küche im Dunkeln
  dazu([kasten('#6f7396', [0, 0.5, 3.4], [6, 4.5, 0.1]), kasten('#8a6650', [0.9, -0.1, 3.1], [1.5, 0.06, 0.55]), kasten('#5e6386', [0.9, -0.75, 3.1], [1.44, 1.24, 0.5]), kasten('#c9a36a', [-1.0, 0.85, 3.33], [0.5, 0.62, 0.04]), kasten('#46608a', [-1.0, 0.85, 3.3], [0.42, 0.54, 0.04]), { geo: G.cyl(0.13, 0.1, 18), color: '#b5564a', at: [0.65, 0.06, 3.0], scale: [1, 0.24, 1] }, { geo: G.ball(12), color: '#5c8a5a', at: [0.65, 0.3, 3.0], scale: [0.2, 0.2, 0.2] }]);
  const mensch = new THREE.Group(), { kopf, augen, brauen, mund } = baueMenschKopf(mesh); kopf.traverse((o) => { o.castShadow = o.receiveShadow = true; }); kopf.scale.setScalar(1.75); kopf.position.set(0, 0.12, 0); mensch.add(kopf); mensch.rotation.y = Math.PI; s.add(mensch);
  dazu([{ geo: G.caps(0.22, 0.32, 14), color: HEMD, at: [0, -0.46, 0], scale: [1.1, 1, 0.8] }, { geo: G.cyl(0.07, 0.08, 12), color: HAUT, at: [0, -0.12, 0], scale: [1, 0.14, 1] }, ...[1, -1].flatMap((k) => [{ geo: G.caps(0.085, 0.3, 12), color: HEMD, at: [k * 0.29, -0.42, 0.01], rot: [0, 0, k * 0.28] }, { geo: G.caps(0.055, 0.2, 12), color: HAUT, at: [k * 0.34, -0.72, 0.03], rot: [0, 0, k * -0.05] }])], mensch); mensch.position.set(0.02, 0.1, 1.28);
  const kz = baueKatze({ material: stoff }); kz.root.scale.setScalar(0.52); kz.root.position.set(0.1, -0.5, 0.3); kz.root.rotation.y = Math.PI - 0.25; s.add(kz.root); kz.root.traverse((o) => { if (o.isMesh && !o.material.isMeshBasicMaterial) o.castShadow = o.receiveShadow = true; });
  const tuer = new THREE.Group(); tuer.position.set(-0.38, 0.1, 0.58); dazu([kasten('#dfe6ec', [0.4, 0, 0.03], [0.82, 1.5, 0.06]), kasten('#c4d0d8', [0.4, -0.35, -0.05], [0.6, 0.04, 0.14]), kasten('#c4d0d8', [0.4, 0.25, -0.05], [0.6, 0.04, 0.14])], tuer); s.add(tuer);
  return {
    canvas: c, frei() { r.dispose(); r.forceContextLoss(); }, kopf: (b, h) => (opt.wer === 'K' ? [b * 0.42, h * 0.52] : [b * 0.5, h * 0.33]),
    bild(t, von) {
      let auf = 0; const nr = opt.tuer.findIndex(([, b]) => t < b + 0.12), o = opt.tuer[nr]; if (o) auf = S(t, o[0], o[0] + 0.28) * (1 - S(t, o[1] - 0.16, o[1])); tuer.rotation.y = -auf * 1.95; lampe.intensity = auf * 2.7; vorn.intensity = auf * 1.8; const drin = t > opt.katze; kz.root.visible = drin;
      const d = t - von; cam.position.set(0, 0.1, -0.78 - 0.02 * Math.sin(d * 0.4)); cam.lookAt(0.0, 0.05, 1.2); const blick = Math.sin(t * 2.3) * 0.13; kopf.rotation.set(0.05 + 0.03 * Math.sin(t * 1.9), blick, (nr % 2 ? 1 : -1) * 0.07); const z = (t * 0.41) % 1; augen.forEach((a) => { a.scale.set(1, z < 0.06 ? 0.15 : 1, 1); }); mund.scale.set(0.014, drin ? 0.009 : 0.0045, 0.02); brauen.forEach((b, i) => { b.rotation.z = (i ? 1 : -1) * (drin ? 0.4 : 0.15); b.position.y = drin ? 0.05 : 0.038; });
      if (drin) kz.pose({ ...H.sitz, neck: 8, head: -2, yaw: t < opt.katze + 1.4 ? 6 : 168 * 0 + 30, wag: 1, lid: 0.42, ohr: 0 }, { t, blinz: z > 0.5 && z < 0.56 ? 1 : 0 });
      s.updateMatrixWorld(); r.render(s, cam);
    },
  };
}
