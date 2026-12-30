// Kleine Dinge auf der Wiese: Stöckchen, Blatt, Wecker, Schneeball.
import * as THREE from 'three';
import { G, merge, propMaterial } from '../../src/world/shared.js';
export function requisite(sz, boden) {
  const m = (teile) => { const x = new THREE.Mesh(merge(teile), propMaterial({ double: true })); x.visible = false; sz.add(x); return x; };
  const stock = () => m([{ geo: G.caps(0.035, 0.8), color: '#7a5539', rot: [0, 0, Math.PI / 2] }, { geo: G.caps(0.022, 0.2), color: '#86603f', at: [0.18, 0.09, 0.02], rot: [0, 0, -0.7] }, { geo: G.caps(0.018, 0.13), color: '#86603f', at: [-0.2, 0.05, -0.05], rot: [0.5, 0, 0.8] }]);
  const stoecke = Array.from({ length: 9 }, stock);
  const wecker = m([{ geo: G.cyl(0.26, 0.26, 28), color: '#c2452f', rot: [Math.PI / 2, 0, 0], at: [0, 0.32, 0], scale: [1, 0.16, 1] }, { geo: G.cyl(0.22, 0.22, 28), color: '#fbf1de', rot: [Math.PI / 2, 0, 0], at: [0, 0.32, 0.03], scale: [1, 0.17, 1] }, { geo: G.box(), color: '#2c221e', at: [0, 0.38, 0.12], scale: [0.02, 0.13, 0.01] }, { geo: G.box(), color: '#2c221e', at: [0.05, 0.33, 0.12], scale: [0.1, 0.02, 0.01] }, { geo: G.ball(14), color: '#e0b15e', at: [-0.17, 0.56, 0], scale: [0.11, 0.09, 0.09] }, { geo: G.ball(14), color: '#e0b15e', at: [0.17, 0.56, 0], scale: [0.11, 0.09, 0.09] }, { geo: G.caps(0.03, 0.1), color: '#6d4a35', at: [-0.15, 0.06, 0], rot: [0, 0, -0.4] }, { geo: G.caps(0.03, 0.1), color: '#6d4a35', at: [0.15, 0.06, 0], rot: [0, 0, 0.4] }]);
  const v = new THREE.Vector3();
  return {
    // e.stoecke: [[ab, x, z, dreh], …] am Boden; e.maul: [[von, bis], …] trägt der Hund eins
    tick(e, t, { hund }) {
      stoecke.forEach((s, i) => { const d = e.stoecke?.[i]; s.visible = !!d && t >= d[0]; if (s.visible) { const n = d[4] || 0; s.position.set(d[1], boden(d[1], d[2]) + 0.12 + n * 0.085, d[2]); s.rotation.set(0, d[3], n * 0.09); s.scale.setScalar(1.5); } });
      if (e.maul?.some(([a, b]) => t >= a && t < b)) { const s = stoecke[8]; s.visible = true; hund.head.updateWorldMatrix(true, false); v.set(0, 0.0, 0.235).applyMatrix4(hund.head.matrixWorld); s.position.copy(v); s.quaternion.setFromRotationMatrix(new THREE.Matrix4().extractRotation(hund.head.matrixWorld)); s.scale.setScalar(1.25); }
      wecker.visible = !!e.wecker; if (e.wecker) { const [x, z, a, b] = e.wecker, r = t > a && t < b ? 1 : 0; wecker.position.set(x, boden(x, z) + 0.05 + r * Math.abs(Math.sin(t * 38)) * 0.05, z); wecker.rotation.set(0, 0.15, r * Math.sin(t * 60) * 0.09); wecker.scale.setScalar(1.25); }
    },
  };
}
