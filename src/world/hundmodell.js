// Der Streuner: klein, struppig, ein Ohr hängt. Beine folgen den Pfoten (zwei Gelenke je Bein).
import * as THREE from 'three';
import { G, merge, propMaterial, mulberry } from './shared.js';
let rnd = mulberry(11), dicht = 4.2, unter = '#54412f', licht = '#f3e6cd', schatten = '#6a5643', stoff = null, zausig = 1; const L = 0.235;
const HELL = '#cdbb9d', MITTE = '#b09a7c', DUNKEL = '#6a5443', CREME = '#eadcc0';
export const misch = (a, b, k) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();
const weichM = () => { const m = propMaterial({ double: true }); m.fragmentShader = m.fragmentShader.replace('if(!gl_FrontFacing) n = -n;', ''); return m; };
// Fester Körper plus Strähnen: gebogene Blättchen, die das Licht vom Körper übernehmen, damit das Fell weich aussieht
export function mesh(teile) {
  const fest = merge(teile.filter((x) => x.geo)), pos = [...fest.attributes.position.array], nor = [...fest.attributes.normal.array], col = [...fest.attributes.color.array], idx = [...fest.index.array], S = new THREE.Vector3(), P = new THREE.Vector3(), c = new THREE.Color();
  for (const h of teile.filter((x) => x.haar)) {
    const b = pos.length / 3, { p, n, d, l, w, farbe } = h.haar; S.crossVectors(d, n).normalize(); if (h.haar.dreh) S.applyAxisAngle(d, h.haar.dreh);
    for (const [x, t] of [[-1, 0], [1, 0], [-0.8, 0.5], [0.8, 0.5], [0, 1]]) { P.copy(p).addScaledVector(d, l * t).addScaledVector(n, l * 0.3 * t * (1 - t) - l * 0.12 * t * t).addScaledVector(S, x * w); pos.push(P.x, P.y, P.z); nor.push(n.x + d.x * 0.25, n.y + d.y * 0.25, n.z + d.z * 0.25); c.set(farbe).convertLinearToSRGB().multiplyScalar(0.74 + 0.34 * t); col.push(c.r, c.g, c.b); }
    idx.push(b, b + 1, b + 2, b + 2, b + 1, b + 3, b + 2, b + 3, b + 4);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); return new THREE.Mesh(g, stoff ? stoff() : weichM());
}
// Ein Körperteil mit Fell: Mitte, Radien, Anzahl, Länge, Strichrichtung, Farbe je Richtung
export function fell(c, r, zahl, len, flow, farbe, dick = 0.022, frei = null) {
  const p = [{ geo: G.ball(16), color: misch(farbe([0, 0, 0]), unter, 0.2), at: c, scale: r }], f = new THREE.Vector3(...flow), anz = Math.round(zahl * dicht);
  for (let i = 0; i < anz; i++) {
    const y = 1 - 2 * (i + 0.5) / anz, s = Math.sqrt(1 - y * y), a = i * 2.39996 + rnd() * 0.5, k = [Math.cos(a) * s, y, Math.sin(a) * s], n = new THREE.Vector3(k[0] / r[0], k[1] / r[1], k[2] / r[2]).normalize(), zaus = (rnd() < 0.12 ? 1.5 : 0.7) * zausig, ort = c.map((v, j) => v + k[j] * r[j] * 0.97), kurz = frei ? frei(ort) : 1; if (kurz < 0.05) continue;
    const d = n.clone().multiplyScalar(0.3 * (0.4 + 0.6 * zausig)).add(f).addScaledVector(n, -f.dot(n) * 0.75).add(new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).multiplyScalar(zaus)).normalize();
    p.push({ haar: { p: new THREE.Vector3(...ort), n, d, l: len * (0.6 + rnd() * 0.6) * kurz, w: dick * (0.42 + rnd() * 0.22) * Math.sqrt(4.2 / dicht), dreh: (rnd() - 0.5) * 0.9 * zausig, farbe: misch(farbe(k), rnd() < 0.5 ? licht : schatten, rnd() * 0.16 * (0.5 + 0.5 * zausig)) } });
  }
  return p;
}
// Farben und Dichte für das nächste Tier einstellen, das gebaut wird
export function pinsel({ saat = 11, straehnen = 4.2, u = '#54412f', l = '#f3e6cd', s = '#6a5643', material = null, zaus = 1 } = {}) { rnd = mulberry(saat); dicht = straehnen; unter = u; licht = l; schatten = s; stoff = material; zausig = zaus; }
export const HALTUNG = {
  steh: { y: 0.5, pitch: 0, neck: 38, head: 4, yaw: 0, roll: 0, vl: [0.23, 0], vr: [0.23, 0], hl: [-0.29, 0], hr: [-0.27, 0], ohr: 0, tail: 25, wag: 0, braue: 0 },
  sitz: { y: 0.35, pitch: -36, neck: 26, head: 2, yaw: 0, roll: 0, vl: [0.21, 0], vr: [0.23, 0], hl: [-0.03, 0], hr: [-0.01, 0], ohr: 0, tail: 62, wag: 0, braue: 0 },
  lieg: { y: 0.175, pitch: 0, neck: 48, head: 8, yaw: 0, roll: 0, vl: [0.65, 0.01], vr: [0.62, 0.01], hl: [-0.08, 0], hr: [-0.05, 0], ohr: 0, tail: 78, wag: 0, braue: 0 },
};
export const mischH = (a, b, k) => Object.fromEntries(Object.keys(a).map((n) => [n, Array.isArray(a[n]) ? a[n].map((v, i) => v + (b[n][i] - v) * k) : a[n] + (b[n] - a[n]) * k]));
// strähnen: wie dicht das Fell ist (im Video 4.2, in der App weniger, damit es flüssig bleibt)
export function baueHund(straehnen = 4.2) {
  pinsel({ straehnen });
  const root = new THREE.Group(), body = new THREE.Group(), neck = new THREE.Group(), head = new THREE.Group(), rad = Math.PI / 180; root.add(body);
  const leib = (k) => (k[1] < -0.35 ? CREME : k[1] > 0.55 ? misch(MITTE, DUNKEL, 0.35) : MITTE);
  body.add(mesh([...fell([0, 0, 0.17], [0.165, 0.185, 0.22], 210, 0.15, [0, -0.45, -0.8], (k) => (k[2] > 0.45 && k[1] < 0.3 ? CREME : leib(k))), ...fell([0, 0.01, -0.08], [0.15, 0.16, 0.25], 200, 0.14, [0, -0.5, -0.8], leib), ...fell([0, 0, -0.27], [0.155, 0.17, 0.16], 170, 0.14, [0, -0.55, -0.7], leib)]));
  neck.position.set(0, 0.07, 0.27); neck.add(mesh(fell([0, 0.09, 0], [0.105, 0.17, 0.115], 150, 0.13, [0, -0.9, -0.1], (k) => (k[2] > 0.2 ? CREME : MITTE)))); body.add(neck);
  head.position.set(0, 0.215, 0.015); head.scale.setScalar(1.2); neck.add(head);
  const frei = ([x, y, z]) => THREE.MathUtils.smoothstep(Math.min(...[1, -1].map((s) => Math.hypot(x - s * 0.064, y - 0.078, z - 0.118))), 0.03, 0.085); // rund um die Augen kurz
  head.add(mesh([...fell([0, 0.05, 0], [0.13, 0.12, 0.135], 210, 0.085, [0, 0.05, -0.9], (k) => (k[0] < -0.12 && k[1] > -0.25 && k[2] > -0.4 ? DUNKEL : k[1] < -0.2 ? CREME : HELL), 0.015, frei),
    ...fell([0, 0.012, 0.15], [0.066, 0.055, 0.115], 80, 0.045, [0, -0.7, -0.35], () => CREME, 0.012, frei), ...[-1, 0, 1].flatMap((s) => fell([s * 0.03, -0.035, 0.17], [0.022, 0.02, 0.05], 12, 0.085, [s * 0.2, -1, 0.05], () => CREME, 0.012)),
    { geo: G.ball(12), color: '#1f1715', at: [0, 0.047, 0.262], scale: [0.034, 0.026, 0.024] }]));
  const augen = [1, -1].map((s) => { const a = new THREE.Group(); a.position.set(s * 0.064, 0.076, 0.12); a.add(mesh([{ geo: G.ball(14), color: '#17100d', scale: [0.034, 0.037, 0.024] }])); const g = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' })), h = new THREE.Mesh(new THREE.SphereGeometry(0.0045, 8, 6), new THREE.MeshBasicMaterial({ color: '#cfd8de' })); g.position.set(0.009, 0.014, 0.022); h.position.set(-0.01, -0.01, 0.023); a.add(g, h); head.add(a); return a; });
  const brauen = [1, -1].map((s) => { const b = new THREE.Group(); b.position.set(s * 0.062, 0.132, 0.108); b.add(mesh(fell([0, 0, 0], [0.03, 0.009, 0.012], 14, 0.036, [s * 0.7, 0.75, 0.1], () => (s < 0 ? '#b99b74' : CREME), 0.011))); head.add(b); return b; });
  const ohren = [1, -1].map((s) => { const o = new THREE.Group(); o.position.set(s * 0.088, 0.135, -0.02); // links steht (mit Knick), rechts hängt
    const f = s > 0 ? MITTE : DUNKEL, u = new THREE.Group(); o.add(mesh(fell([0, 0.05, 0], [0.047, 0.075, 0.022], 60, 0.055, [0, 0.9, -0.1], () => f, 0.014))); u.position.set(0, 0.105, 0); u.add(mesh(fell([0, 0.04, 0], [0.036, 0.06, 0.017], 50, 0.06, [0, 0.95, 0], () => misch(f, '#3b2d24', 0.25), 0.013))); o.add(u); o.u = u; head.add(o); return o; });
  const tuch = new THREE.Mesh(merge([{ geo: G.torus(0.15, 0.036, 22), color: '#c2452f', at: [0, 0.075, 0.005], rot: [Math.PI / 2 - 0.12, 0, 0] }, { geo: G.cone(3), color: '#c2452f', at: [0, -0.03, 0.185], rot: [Math.PI + 0.25, 0, 0], scale: [0.13, 0.2, 0.035] }, { geo: G.ball(8), color: '#a83a28', at: [0, 0.075, -0.17], scale: 0.05 }]), propMaterial({ double: true })); tuch.visible = false; neck.add(tuch);
  const tail = [], glied = (r, l, n) => { const g = new THREE.Group(); g.add(mesh(fell([0, l / 2, 0], [r, l * 0.62, r], n, 0.13, [0, 0.8, 0], () => MITTE, 0.018))); return g; };
  [[0.035, 0.13, 40], [0.038, 0.13, 46], [0.03, 0.12, 50]].reduce((p, [r, l, n], i) => { const g = glied(r, l, n); g.position.set(0, i ? 0.125 : 0.07, i ? 0 : -0.39); p.add(g); tail.push(g); return g; }, body);
  const bein = (s, vorn) => { const o = new THREE.Group(), u = new THREE.Group(); o.add(mesh(fell([0, -L * 0.42, 0], vorn ? [0.05, 0.14, 0.058] : [0.062, 0.145, 0.085], 60, 0.085, [0, -0.9, -0.3], () => MITTE, 0.018)));
    u.add(mesh([...fell([0, -L * 0.45, 0], [0.034, 0.135, 0.036], 46, 0.065, [0, -0.9, -0.25], (k) => (k[1] < -0.2 ? CREME : HELL), 0.015), ...fell([0, -L + 0.012, 0.022], [0.043, 0.03, 0.058], 22, 0.035, [0, -0.3, 0.3], () => CREME, 0.013)])); root.add(o, u); return { o, u, s, vorn }; };
  const beine = { vl: bein(1, true), vr: bein(-1, true), hl: bein(1, false), hr: bein(-1, false) };
  root.traverse((o) => { o.frustumCulled = false; });
  return {
    root, head, tuch,
    pose(p, { t = 0, blinz = 0 } = {}) {
      body.position.y = p.y; body.rotation.x = p.pitch * rad; neck.rotation.x = (p.neck - p.pitch) * rad; head.rotation.set((p.head - p.neck) * rad, p.yaw * rad, p.roll * rad, 'YXZ');
      for (const [n, b] of Object.entries(beine)) {
        const hz = b.vorn ? 0.2 : -0.27, hy = b.vorn ? -0.05 : -0.03, c = Math.cos(p.pitch * rad), s = Math.sin(p.pitch * rad), Hy = p.y + hy * c - hz * s, Hz = hy * s + hz * c, Fy = p[n][1] + 0.03, Fz = p[n][0];
        let dy = Fy - Hy, dz = Fz - Hz, d = Math.min(Math.hypot(dy, dz), 2 * L * 0.995); const a = Math.atan2(-dz, -dy), k = Math.acos(Math.min(1, d / (2 * L))) * (b.vorn ? 1 : -1), x = b.s * (b.vorn ? 0.085 : 0.095);
        const w = a + k, ky = Hy - Math.cos(w) * L, kz = Hz - Math.sin(w) * L; b.o.position.set(x, Hy, Hz); b.o.rotation.x = w; b.u.position.set(x, ky, kz); b.u.rotation.x = a - k;
      }
      tail.forEach((g, i) => { g.rotation.set(i ? -12 * rad : (-p.tail - p.pitch) * rad, 0, Math.sin(t * 11 - i * 0.7) * p.wag * (i ? 0.45 : 0.6)); });
      augen.forEach((a, i) => { a.scale.y = 1 - blinz * 0.93; a.rotation.z = (i ? -1 : 1) * -0.42 * blinz; for (const g of a.children.slice(1)) g.visible = blinz < 0.6; });      // zu: sanft nach außen geneigt
      brauen.forEach((b, i) => { b.rotation.z = (i ? 1 : -1) * p.braue * 0.5; b.position.y = 0.132 + p.braue * 0.006; });
      ohren[0].rotation.set((-8 - p.ohr * 38) * rad, 0, (-16 - p.ohr * 42) * rad); ohren[0].u.rotation.set((22 + p.ohr * 25) * rad, 0, -14 * rad);
      ohren[1].rotation.set(8 * rad, 0, (88 + p.ohr * 28) * rad); ohren[1].u.rotation.set(10 * rad, 0, 62 * rad);
    },
  };
}
