// Der Kopf des Menschen: rund und weich, Punktaugen. Für Zimmer und Küche.
import * as THREE from 'three';
import { G } from '../../src/world/shared.js';
import { misch } from '../../src/world/hundmodell.js';
export const HAUT = '#e2b594', HEMD = '#8fa383', HAAR = '#6b4a3a';
export function baueMenschKopf(mesh, { haut = HAUT, haar = HAAR } = {}) {
  const kopf = new THREE.Group(), kugel = (color, at, scale, rot) => ({ geo: G.ball(24), color, at, scale, rot });
  kopf.add(mesh([kugel(haut, [0, 0, 0], [0.146, 0.138, 0.13]), ...[1, -1].map((k) => kugel(haut, [k * 0.143, -0.022, -0.005], [0.024, 0.03, 0.022])), kugel('#d29d80', [0, -0.03, 0.13], [0.0125, 0.0095, 0.009]), ...[1, -1].map((k) => kugel('#dd9a88', [k * 0.083, -0.043, 0.0985], [0.024, 0.014, 0.008], [0.2, k * 0.62, 0])),
    kugel(haar, [0, 0.04, -0.03], [0.163, 0.143, 0.137]), kugel(haar, [0.045, 0.108, 0.058], [0.102, 0.05, 0.068], [0.35, 0.2, -0.32]), kugel(haar, [-0.076, 0.094, 0.055], [0.066, 0.052, 0.06], [0.3, -0.3, 0.55]), kugel(misch(haar, '#3d2a22', 0.2), [-0.02, 0.172, -0.01], [0.05, 0.034, 0.045], [0, 0, 0.5]), kugel(haar, [0.055, 0.178, -0.02], [0.036, 0.042, 0.034], [0, 0, -0.5]), kugel(haar, [0.0, 0.205, -0.02], [0.02, 0.034, 0.02], [0, 0, 0.35]), kugel(haar, [0.142, 0.02, 0.0], [0.034, 0.06, 0.05]), kugel(haar, [-0.142, 0.02, 0.0], [0.034, 0.06, 0.05])]));
  const augen = [1, -1].map((k) => { const a = new THREE.Group(); a.position.set(k * 0.052, -0.008, 0.119); a.rotation.y = k * 0.36; a.add(mesh([kugel('#33262a', [0, 0, 0], [0.0165, 0.0215, 0.008]), kugel('#ffffff', [0.005, 0.0075, 0.0072], 0.0052), kugel('#ffffff', [-0.0045, -0.007, 0.0072], 0.0025)])); kopf.add(a); return a; });
  const brauen = [1, -1].map((k) => { const b = mesh([{ geo: G.caps(0.0045, 0.022), color: haar, rot: [0, 0, Math.PI / 2] }]); b.position.set(k * 0.054, 0.034, 0.123); kopf.add(b); return b; }), mund = mesh([{ geo: G.ball(16), color: '#8a4a48', scale: [1, 1, 0.4] }]); mund.position.set(0, -0.066, 0.112); kopf.add(mund);
  return { kopf, augen, brauen, mund };
}
