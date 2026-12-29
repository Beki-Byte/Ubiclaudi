// Der Streuner in der App: kommt mit den Tagen näher, bis er bleibt. Wo er sitzt, wie er läuft, wie er antwortet.
import * as THREE from 'three';
import { groundAt } from './land.js';
import { CAMP } from './camp.js';
import { baueHund, HALTUNG as H, mischH } from './hundmodell.js';
const GR = 1.5, S = THREE.MathUtils.smoothstep, zu = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]), feuer = [CAMP.fire[0], CAMP.fire[2]];
// Platz [x, z], Blickrichtung, Weg dorthin (ab: wo er ins Bild läuft, sonst vom vorigen Platz) und von wo man ihn ansieht
export const PLAETZE = [null,
  { at: [-25, -19], ry: zu([-25, -19], [-20, 10]), gr: 2.1, von: [3.5, 1.6, 12] },
  { at: [-9.2, 18.4], ry: zu([-9.2, 18.4], [3, 24]), ab: [-18.2, 12.5], weg: [[-14.5, 17.4]], von: [2, 1.9, 9.5] },
  { at: [6.6, 16.7], ry: zu([6.6, 16.7], feuer) + 0.45, weg: [[1, 21.6], [5.2, 18.8]], von: [-2.5, 1.8, 10] },
  { at: [-9.1, 12], ry: 0.3, weg: [[5.2, 18.8], [1.5, 21], [-6.5, 18.7], [-8.2, 15]], von: [3.5, 2, 10] },
];
const steh = { ...H.steh, neck: 44, head: 0, tail: 0, ohr: 0.2, braue: 0.4 };
const RUHE = [null,
  { ...H.sitz, neck: 24, head: -4, ohr: 0.35, tail: 62, braue: 0.8 },
  { ...H.sitz, neck: 24, head: -6, ohr: 0.1, tail: 60, braue: 0.5 },
  { ...H.sitz, neck: 28, head: 4, ohr: 0, tail: 58, braue: 0.3 },
  { ...H.lieg, y: 0.19, neck: 72, head: 14, yaw: 10, ohr: 0.35, braue: 1 },
];
export function buildHund(klein) {
  const hund = baueHund(klein ? 1.7 : 2.4), kopf = new THREE.Vector3(); hund.root.scale.setScalar(GR);
  const fleck = new THREE.Mesh(new THREE.CircleGeometry(1, 20), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 q; void main(){ q = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 q; void main(){ gl_FragColor = vec4(.07, .06, .04, .42 * smoothstep(1., .15, length(q))); }' }));
  fleck.rotation.x = -Math.PI / 2; 
  let stufe = 0, gang = null, froh = 0, ry = 0; const sicht = (v) => { hund.root.visible = fleck.visible = v; }; sicht(false);
  const setze = (x, z, r) => { const y = groundAt(x, z); hund.root.position.set(x, y - 0.02, z); hund.root.rotation.y = r; fleck.position.set(x, y + 0.04, z); fleck.rotation.z = r; };
  const o = {
    objs: [hund.root, fleck], get stufe() { return stufe; }, get unterwegs() { return !!gang; },
    set(n) { if (gang && n === stufe) return; stufe = Math.max(0, Math.min(4, n | 0)); gang = null; sicht(stufe > 0); hund.tuch.visible = stufe === 4; if (stufe) { const p = PLAETZE[stufe], g = p.gr || GR; hund.root.scale.setScalar(g); fleck.scale.set(0.47 * g, 0.6 * g, 1); ry = p.ry; setze(...p.at, ry); } },
    // Vom letzten Platz zum nächsten laufen. Ohne Bewegung ist er einfach da.
    geh(n, still) {
      const p = PLAETZE[n]; if (!p) return; if (!p.weg) { o.set(n); return; } const von = p.ab || PLAETZE[n - 1].at, pkt = [von, ...p.weg, p.at], l = [0];
      o.set(n); if (still) return; for (let i = 1; i < pkt.length; i++) l.push(l[i - 1] + Math.hypot(pkt[i][0] - pkt[i - 1][0], pkt[i][1] - pkt[i - 1][1]));
      gang = { t: -0.5, pkt, l, dauer: l.at(-1) / 3.1 }; ry = zu(pkt[0], pkt[1]); setze(...von, ry);
    },
    antwort() { froh = 1; },
    blick() { if (!stufe) return {}; const p = PLAETZE[stufe], y = groundAt(...p.at), t = [p.at[0], y + (stufe === 4 ? 0.7 : stufe === 1 ? 1.4 : 0.95), p.at[1]], v = [t[0] + p.von[0], y + p.von[1], t[2] + p.von[2]]; return { p: v, t, tt: t, wide: stufe === 1 ? 11 : 8.5, tall: stufe === 1 ? 6.4 : 5 }; },
    tick(dt, t, still) {
      if (!stufe || !hund.root.visible) return; froh = Math.max(0, froh - dt / 3.2); const T = still ? 0 : t; let p = RUHE[stufe], lauf = 0, schlaf = 0;
      if (stufe === 4) { const wach = still ? 0 : S(Math.sin(t * 0.13), 0.72, 0.86); p = mischH(p, { ...H.lieg, neck: 36, head: 4, ohr: 0, braue: 0.1, wag: 0.12, yaw: 14 * Math.sin(t * 0.4) }, Math.max(wach, S(froh, 0, 0.12))); schlaf = 1 - Math.max(wach, S(froh, 0, 0.12)); }
      else p = { ...p, yaw: 16 * Math.sin(T * 0.31) * Math.sin(T * 0.13), head: p.head + 3 * Math.sin(T * 0.23), ohr: p.ohr + 0.25 * S(Math.sin(T * 0.9), 0.93, 1) };
      if (gang) {
        gang.t += dt; const k = Math.max(0, Math.min(1, gang.t / gang.dauer)), w = gang.l.at(-1) * (k < 0.9 ? k * 1.05 : 0.945 + 0.055 * S(k, 0.9, 1)); let i = 1; while (i < gang.l.length - 1 && gang.l[i] < w) i++;
        const a = gang.pkt[i - 1], b = gang.pkt[i], f = (w - gang.l[i - 1]) / (gang.l[i] - gang.l[i - 1]), da = gang.t - gang.dauer, ziel = da > 0 ? PLAETZE[stufe].ry : zu(a, b); let d = ((ziel - ry + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; ry += d * Math.min(1, dt * 6);
        setze(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, ry); lauf = S(gang.t, -0.1, 0.3) * (1 - S(da, -0.25, 0.1)); p = mischH({ ...steh, wag: stufe > 2 ? 0.5 : 0, tail: stufe > 2 ? 18 : -10 }, p, S(da, 0.5, 1.3)); schlaf *= S(da, 1.2, 2); if (da > 2) { gang = null; ry = PLAETZE[stufe].ry; }
      }
      if (lauf > 0.01) { p = { ...p }; const ph = t * 12; for (const [n, v] of [['vl', 0], ['hr', 0.25], ['vr', Math.PI], ['hl', Math.PI + 0.25]]) p[n] = [p[n][0] + Math.sin(ph + v) * 0.15 * lauf, Math.max(0, Math.cos(ph + v)) * 0.1 * lauf]; p.y += Math.abs(Math.sin(ph)) * 0.022 * lauf; }
      if (froh > 0) { const q = S(froh, 0, 0.12) * S(1 - froh, 0, 0.1); p = stufe === 1 ? mischH(p, { ...p, ohr: -0.4, neck: p.neck + 14, head: p.head - 14, y: p.y - 0.02 }, q) : mischH(p, { ...p, roll: stufe === 4 ? 9 : -19, ohr: -0.4, wag: still ? 0 : 0.7, braue: 0.05 }, q); }
      p = { ...p, y: p.y + Math.sin(T * (schlaf > 0.5 ? 1.5 : 3.4)) * (schlaf > 0.5 ? 0.006 : 0.003) }; const bl = (T + 1.1) % 4.3; hund.pose(p, { t: T, blinz: Math.max(bl < 0.15 && T ? Math.sin((bl / 0.15) * Math.PI) : 0, schlaf) });
    },
    pick(project, x, y) { if (!stufe) return false; hund.root.updateMatrixWorld(); hund.head.getWorldPosition(kopf); const a = project(kopf), b = project(kopf.clone().setY(kopf.y + 0.55)); if (a.z > 1) return false; const c = project(hund.root.position.clone().setY(hund.root.position.y + 0.5)), r = Math.max(24, Math.abs(a.y - b.y) * 1.2); return Math.min(Math.hypot(a.x - x, a.y - y), Math.hypot(c.x - x, c.y - y)) < r; },
  };
  return o;
}
