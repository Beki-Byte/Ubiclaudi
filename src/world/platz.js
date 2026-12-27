import * as THREE from 'three';
import { G, merge } from './shared.js';
import { uni, LICHT } from './laeufer.js';
import { haus, dingMat } from './reise.js';
import { buildPerson, POSES, blend } from './camp.js';

// Eine kleine Straße mit allem, was man üben kann. Fronten zeigen nach -x, die Straße läuft bei x = -28.
const PI = Math.PI, VORN = -18.6;
const FARBEN = ['#6d7f5a', '#b0785a', '#5f7391', '#8d6a86'];

function schild(text, breite, grund, schrift) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 112; const g = c.getContext('2d'); g.fillStyle = grund; g.fillRect(0, 0, 512, 112); g.fillStyle = schrift; g.font = '64px Titel, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, 60);
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(breite, breite * 0.219), new THREE.ShaderMaterial({ uniforms: uni({ uBild: { value: t } }), vertexShader: `${LICHT} varying vec2 vU; varying vec3 vP; void main(){ vU = uv; vP = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(bieg(vP), 1.); }`,
    fragmentShader: `${LICHT} uniform sampler2D uBild; varying vec2 vU; varying vec3 vP; void main(){ vec3 a = texture2D(uBild, vU).rgb; gl_FragColor = vec4(fogged(a * mix(uSky * .75 + uKeyCol * .35, vec3(1.), uNight * .75), vP), 1.); }` }));
  m.rotation.y = -PI / 2; return m;
}
export function buildPlatz({ klein }) {
  const group = new THREE.Group(), fest = [], glut = [], add = (l, parts, at, ry = -PI / 2) => { const m = new THREE.Matrix4().makeRotationY(ry).setPosition(...at); for (const p of parts) l.push({ ...p, m }); };
  // Häuserzeile: [Name, z, Breite, Höhe, Wand, Dach]
  const ZEILE = [['Schule', 22, 17, 6.4, '#d8c3a0', '#8f4a38'], ['', 8.4, 8.4, 5.4, '#c5d0cd', '#5d6470'], ['Bäckerei', 0, 7.6, 4.2, '#f1dfbf', '#a4553f'], ['Praxis', -8.4, 8, 4.6, '#dfe5de', '#6d7a74'], ['Laden', -18.6, 11, 4.2, '#e9d3bb', '#7a4a3a'], ['', -29.6, 9, 6.2, '#dcb99a', '#6b4436'], ['', -40, 10, 5, '#d9d6c4', '#8f4a38']];
  for (const [n, z, w, h, wand, dach] of ZEILE) {
    const q = haus({ w, d: 7, h, wand, dach, first: n === 'Schule' ? 0.3 : 0.42, tuer: n === 'Praxis' ? '#4f7a72' : '#7a4632' }); add(fest, q.fest, [VORN + 3.5, 0, z]); add(glut, q.fenster, [VORN + 3.5, 0, z]);
    if (n) { const s = schild(n, n === 'Schule' ? 4.6 : 4, n === 'Praxis' ? '#eef3ee' : n === 'Laden' ? '#3f6a5a' : '#5a3426', n === 'Praxis' ? '#2f5a52' : '#fff1d6'); s.position.set(VORN - 0.16, 3.15, z); group.add(s); }
    if (n === 'Bäckerei' || n === 'Laden') { for (let i = 0; i < 6; i++) add(fest, [{ geo: G.box(), color: i % 2 ? '#f6ecd9' : n === 'Laden' ? '#4f8a74' : '#c25a45', at: [(i - 2.5) * (w / 6.6), 2.62, 4.1], rot: [0.5, 0, 0], scale: [w / 6.6, 0.07, 1.5] }], [VORN + 3.5, 0, z]);
      for (const s of [1, -1]) { add(glut, [{ geo: G.box(), color: '#ffe0a0', at: [s * w * 0.29, 1.35, 3.56], scale: [w * 0.3, 1.7, 0.1] }], [VORN + 3.5, 0, z]); } }
  }
  const wo = (x, z, parts, l = fest, ry = 0) => add(l, parts, [x, 0, z], ry);
  // Haltestelle: Schild, Dach, Bank
  wo(-23.6, 8.4, [{ geo: G.cyl(1, 1, 8), color: '#7d8488', at: [0, 1.5, 0], scale: [0.05, 3, 0.05] }, { geo: G.cyl(1, 1, 20), color: '#e8b93c', at: [0, 2.9, 0], rot: [PI / 2, 0, 0], scale: [0.42, 0.06, 0.42] }, { geo: G.box(), color: '#2f6b46', at: [-0.13, 2.9, 0], scale: [0.07, 0.42, 0.16] }, { geo: G.box(), color: '#2f6b46', at: [0.13, 2.9, 0], scale: [0.07, 0.42, 0.16] }, { geo: G.box(), color: '#2f6b46', at: [0, 2.9, 0], scale: [0.2, 0.07, 0.16] }, { geo: G.box(), color: '#f4f0e4', at: [0, 1.7, 0], scale: [0.4, 0.55, 0.07] }]);
  wo(-20.6, 13, [...[-2, 2].map((z) => ({ geo: G.box(), color: '#59636a', at: [0.7, 1.25, z], scale: [0.1, 2.5, 0.1] })), ...[-2, 2].map((z) => ({ geo: G.box(), color: '#59636a', at: [-0.8, 1.25, z], scale: [0.1, 2.5, 0.1] })), { geo: G.box(), color: '#6f7b82', at: [0, 2.55, 0], scale: [2.1, 0.12, 4.6] }, { geo: G.box(), color: '#a8bcc2', at: [0.72, 1.3, 0], scale: [0.05, 1.7, 3.8] }, { geo: G.box(), color: '#9a6f4c', at: [0.35, 0.5, 0], scale: [0.45, 0.08, 3] }, ...[-1.2, 1.2].map((z) => ({ geo: G.box(), color: '#59636a', at: [0.35, 0.25, z], scale: [0.3, 0.5, 0.08] }))]);
  // Bank am Rand, Bäume, Laternen, Kübel, Fahrradständer, Briefkasten
  wo(-36.5, -4, [{ geo: G.box(), color: '#9a6f4c', at: [0, 0.48, 0], scale: [0.6, 0.09, 2.3] }, { geo: G.box(), color: '#9a6f4c', at: [-0.3, 0.92, 0], scale: [0.08, 0.5, 2.3] }, ...[-0.9, 0.9].map((z) => ({ geo: G.box(), color: '#4a4f52', at: [0, 0.24, z], scale: [0.5, 0.48, 0.1] }))]);
  const kronen = []; for (const [x, z, r] of [[-40, 6, 1], [-41, -16, 1.15], [-39.5, 26, 1.1], [-21.5, -13.6, 0.6], [-21.5, -34, 0.65]]) { wo(x, z, [{ geo: G.cyl(0.6, 1, 7), color: '#6b5140', at: [0, 1.9 * r, 0], scale: [0.32 * r, 4 * r, 0.32 * r] }]); for (let i = 0; i < 8; i++) kronen.push({ geo: new THREE.IcosahedronGeometry(1, 1), color: ['#e8e8e8', '#d2d2d2', '#f6f6f6'][i % 3], at: [x + Math.cos(i * 2.4) * 1.5 * r * Math.sqrt(i / 8), (4.2 + Math.sin(i * 1.9) * 0.9) * r, z + Math.sin(i * 2.4) * 1.5 * r * Math.sqrt(i / 8)], scale: 1.35 * r }); }
  for (const z of [4.4, -13, -24, 30]) { wo(-23.9, z, [{ geo: G.cyl(1, 1, 6), color: '#3d4348', at: [0, 2.1, 0], scale: [0.08, 4.2, 0.08] }, { geo: G.cone(8), color: '#3d4348', at: [0, 4.5, 0], scale: [0.4, 0.32, 0.4] }]); wo(-23.9, z, [{ geo: G.ball(8), color: '#ffdf9a', at: [0, 4.2, 0], scale: 0.25 }], glut); }
  for (const z of [2.9, -5.4, -12.6]) wo(-19.6, z, [{ geo: G.cyl(1, 0.75, 9), color: '#a0593f', at: [0, 0.35, 0], scale: [0.42, 0.7, 0.42] }, { geo: G.ball(9), color: '#6f8a4c', at: [0, 0.95, 0], scale: [0.55, 0.5, 0.55] }, ...[0, 1, 2, 3].map((i) => ({ geo: G.ball(6), color: ['#e88d67', '#f2c14e', '#d96c75'][i % 3], at: [Math.cos(i * 1.7) * 0.4, 1.2, Math.sin(i * 1.7) * 0.4], scale: 0.13 }))]);
  wo(-20, -25.4, [{ geo: G.box(), color: '#e8b93c', at: [0, 1.05, 0], scale: [0.45, 0.7, 0.55] }, { geo: G.cyl(1, 1, 6), color: '#59636a', at: [0, 0.4, 0], scale: [0.06, 0.8, 0.06] }]);
  // Zäune und Hecke auf der anderen Seite
  for (let i = 0; i < 9; i++) wo(-46.5, -44 + i * 9.4, [{ geo: G.box(), color: '#5f7a48', at: [0, 0.6, 0], scale: [1.2, 1.2, 8.6] }]);
  const baue = (l) => { const a = l.map(({ m, ...p }) => { if (!m) return p; const g = p.geo.clone(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(...(p.rot || [0, 0, 0]))), s = p.scale ?? 1; g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...(p.at || [0, 0, 0])), q, new THREE.Vector3(...(typeof s === 'number' ? [s, s, s] : s)))); g.applyMatrix4(m); return { geo: g, color: p.color }; }); return merge(a); };
  const o = { beid: 1, einzeln: 1 }, laub = new THREE.Mesh(merge(kronen), dingMat({ laub: 1, einzeln: 1 })); group.add(new THREE.Mesh(baue(fest), dingMat(o)), new THREE.Mesh(baue(glut), dingMat({ glut: 1, einzeln: 1 })), laub);

  // Der Bus. Fährt nach -z, Türen rechts, also zum Gehweg hin (+x).
  const bus = new THREE.Group(), B = [], F = [];
  B.push({ geo: G.box(), color: '#b8463a', at: [0, 1.15, 0], scale: [2.5, 1.5, 10.4] }, { geo: G.box(), color: '#f3e7cf', at: [0, 2.75, 0], scale: [2.42, 0.45, 10.3] }, { geo: G.box(), color: '#f3e7cf', at: [0, 1.86, 0], scale: [2.54, 0.14, 10.44] });
  for (let i = 0; i < 7; i++) for (const s of [1, -1]) { F.push({ geo: G.box(), color: '#cfe0df', at: [s * 1.2, 2.22, -4.2 + i * 1.42], scale: [0.06, 0.66, 1.26] }); B.push({ geo: G.box(), color: '#f3e7cf', at: [s * 1.2, 2.22, -4.92 + i * 1.42], scale: [0.09, 0.66, 0.16] }); }
  F.push({ geo: G.box(), color: '#d8e8e6', at: [0, 2.05, -5.2], scale: [2.2, 1.0, 0.08] }, { geo: G.box(), color: '#ffd88c', at: [0, 2.78, -5.2], scale: [1.5, 0.3, 0.06] }); for (const s of [1, -1]) F.push({ geo: G.ball(8), color: '#fff0c0', at: [s * 0.9, 0.95, -5.22], scale: [0.17, 0.17, 0.08] });
  for (const z of [-3.2, 3.3]) for (const s of [1, -1]) B.push({ geo: G.cyl(1, 1, 16), color: '#2f3033', at: [s * 1.15, 0.5, z], rot: [0, 0, PI / 2], scale: [0.5, 0.35, 0.5] }, { geo: G.cyl(1, 1, 10), color: '#a9acad', at: [s * 1.3, 0.5, z], rot: [0, 0, PI / 2], scale: [0.22, 0.1, 0.22] });
  bus.add(new THREE.Mesh(merge(B), dingMat({ einzeln: 1 })), new THREE.Mesh(merge(F), dingMat({ einzeln: 1, glut: 1 })));
  const tuer = new THREE.Mesh(merge([{ geo: G.box(), color: '#8fa7a8', at: [0, 1.35, 0], scale: [0.09, 1.95, 1.05] }, { geo: G.box(), color: '#4c5a5c', at: [0.02, 1.35, 0], scale: [0.09, 1.95, 0.06] }]), dingMat({ einzeln: 1 })); const loch = new THREE.Mesh(merge([{ geo: G.box(), color: '#4a3b34', at: [1.235, 1.35, -4.1], scale: [0.05, 1.95, 1.05] }]), dingMat({ einzeln: 1 })); tuer.position.set(1.28, 0, -4.1); bus.add(tuer, loch); bus.position.set(-26.4, 0, 90); bus.visible = false; group.add(bus);
  const HALT = 12.6; let busZ = 90, busZiel = null, busV = 0, offen = 0, offenZu = 0;

  // Leute
  const leute = []; const mach = () => { while (leute.length < 4) { const p = buildPerson(); p.setCoat(FARBEN[leute.length]); p.umbrella(0, 9); p.root.scale.setScalar([1.04, 0.97, 1.08, 1][leute.length]); leute.push({ p, i: leute.length }); group.add(p.root); } };
  const ich = { x: -21, z: 6, ry: 0, ziel: null, mode: 'stand', pose: POSES.stand, t: 0, drin: false };
  const GEH = (t) => { const a = Math.sin(t * 6.2), z = POSES.stand; return { ...z, bend: 3, l: [-a * 26, 7, 14, 0], r: [a * 26, 7, 14, 0], lb: [Math.max(-14, a * 26), 2, Math.max(0, -Math.cos(t * 6.2)) * 34], rb: [Math.max(-14, -a * 26), 2, Math.max(0, Math.cos(t * 6.2)) * 34] }; };
  const STEH = (t, i) => ({ ...POSES.stand, look: Math.sin(t * 0.35 + i * 2) * 26, nod: 5 + Math.sin(t * 0.27 + i) * 5, l: [i % 2 ? 34 : 4, 7, i % 2 ? 74 : 10, 0], r: [4, 7, 10, 0], side: Math.sin(t * 0.5 + i) * 1.5 });
  const api = {
    group, belebt: false, ich, HALT,
    // Leute verteilen: [[x, z, Blickrichtung], …]
    leute(l) { mach(); leute.forEach((q, i) => { q.p.root.visible = !!l[i]; if (l[i]) { q.p.root.position.set(l[i][0], 0, l[i][1]); q.p.root.rotation.y = l[i][2]; q.sitzt = l[i][3]; } }); },
    stelle(x, z, ry, sitzt) { Object.assign(ich, { x, z, ry, ziel: null, sitzt, drin: false }); api.belebt = true; },
    geh(x, z, ry, sitzt, drin) { ich.ziel = [x, z, ry]; ich.sitztDann = sitzt; ich.sitzt = false; ich.drinDann = drin; ich.drin = false; api.belebt = true; },
    bus(wohin) { bus.visible = wohin !== null; if (wohin === 'kommt') { busZ = 62; busZiel = HALT; offenZu = 0; } else if (wohin === 'da') { busZ = busZiel = HALT; offenZu = 1; } else if (wohin === 'fährt') { busZiel = -120; offenZu = 0; } },
    busDa: () => bus.visible && Math.abs(busZ - HALT) < 0.1,
    leer() { api.belebt = false; bus.visible = false; busZ = 90; ich.ziel = null; },
    jahr(t, l) { laub.material.uniforms.uTint.value.copy(t); laub.visible = l; },
    tick(dt, zeit, person, atem) {
      if (!group.visible) return;
      if (bus.visible && busZiel !== null) { const r = busZ - busZiel, zu = busZiel === HALT ? Math.min(13, Math.max(0.6, r * 0.55)) : 9; busV += THREE.MathUtils.clamp(zu - busV, -9 * dt, 3 * dt); if (r > 0.03) busZ -= Math.min(r, busV * dt); else { busZ = busZiel; busV = 0; if (busZiel === HALT) offenZu = 1; else bus.visible = false; } }
      offen += (offenZu - offen) * Math.min(1, dt * 2.4); tuer.position.z = -4.1 + offen * 1.08; bus.position.set(-26.4, Math.sin(zeit * 21) * 0.008 - offen * 0.05, busZ); bus.rotation.z = -offen * 0.012;
      for (const q of leute) if (q.p.root.visible) q.p.pose(q.sitzt ? { ...POSES.sit, look: Math.sin(zeit * 0.3 + q.i) * 20 } : STEH(zeit, q.i), q.sitzt ? 'sit' : 'stand', 0.5 + 0.5 * Math.sin(zeit * 0.8 + q.i));
      if (!api.belebt || !person) return;
      let soll = ich.sitzt ? POSES.sit : { ...STEH(zeit, 0), look: Math.sin(zeit * 0.4) * 14 };
      if (ich.ziel) { const [x, z, ry] = ich.ziel, dx = x - ich.x, dz = z - ich.z, d = Math.hypot(dx, dz), s = Math.min(d, 1.5 * dt); if (d < 0.06) { ich.ry = ry; ich.sitzt = ich.sitztDann; ich.drin = !!ich.drinDann; ich.ziel = null; } else { ich.x += (dx / d) * s; ich.z += (dz / d) * s; const r = Math.atan2(dx, dz); ich.ry += Math.atan2(Math.sin(r - ich.ry), Math.cos(r - ich.ry)) * Math.min(1, dt * 7); ich.t += dt; soll = GEH(ich.t); } }
      ich.pose = blend(ich.pose, soll, Math.min(1, dt * (ich.ziel ? 14 : 6))); const y = ich.drin ? 0.45 : 0;
      person.root.visible = true; person.root.position.set(ich.x, y, ich.z + group.parent.position.z + group.position.z); person.root.rotation.set(0, ich.ry, 0); person.pose(ich.pose, ich.sitzt ? 'sit' : 'stand', atem);
    },
  };
  api.leute([]);
  return api;
}
