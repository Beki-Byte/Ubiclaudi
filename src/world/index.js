import { buildLaternen } from './laternen.js';
import * as THREE from 'three';
import { U, srgb } from './shared.js';
import { buildGiant } from './giant.js';
import { buildLand } from './land.js';
import { buildSky } from './sky.js';
import { buildTent, buildFire, buildSmoke, buildPerson, buildBundles, buildCairn, movePose, blend, POSES, CAMP, COATS } from './camp.js';
import { buildGuests, glowScale } from './guests.js';
import { buildFall, buildMoments, buildWisps } from './air.js';
import { buildHimmel } from './himmel.js';
import { buildOrte, ORTE } from './orte.js';
import { buildReise } from './reise.js';
import { buildDecke, buildStapel, PLATZ, buildFlicken } from './dinge.js';
import { sun, moonPhase, season } from '../almanac.js';
import { nacht } from '../sterne.js';
import { buildHund, PLAETZE } from './hund.js';
import { buildKatze } from './katze.js';

// Blickwinkel: von, nach, Bildbreite in Metern, die mindestens zu sehen sein soll (quer / hoch)
const VIEWS = {
  heim:    { p: [-1, 6.2, 45], t: [0.6, 4.6, 3], wide: 36, tall: 22, tt: [-3.4, 3, 8], pt: [6, 6.5, 44] },
  weit:    { p: [-3, 4.2, 54], t: [0, 9, 0], wide: 42, tall: 26, tt: [-1, 7, 0] },
  anlehnen:{ p: [-6.5, 3.4, 27], t: [-4.4, 3.6, 6], wide: 19, tall: 12, tt: [-6, 3.4, 6] },
  kopf:    { p: [-13, 3.6, 25], t: [-9.8, 3.2, 6], wide: 15, tall: 11, tt: [-9.6, 2.9, 6] },
  ablegen: { p: [-3.5, 3.1, 24], t: [-5.6, 1.8, 10], wide: 12, tall: 9, tt: [-5.8, 1.8, 10] },
  buehne:  { p: [1.2, 1.75, 28], t: [1.2, 1.2, 19], wide: 6.4, tall: 3.4, tt: [1.2, 1, 19] },
  ruecken: { p: [3, 9.4, 25], t: [2.5, 6, 0], wide: 20, tall: 14, tt: [2, 5.4, 1] },
  lager:   { p: [5.5, 3, 30], t: [6.4, 1.5, 15], wide: 14, tall: 11, tt: [6.4, 1.6, 15] },
  fell:    { p: [-13.5, 5.6, 22], t: [-8.6, 3.9, 6], wide: 15, tall: 9.5, tt: [-9.2, 3.2, 6] },
  decke:   { p: [11, 8.6, 27], t: [7.4, 4.9, 2], wide: 17, tall: 11.5, tt: [7.6, 4.3, 2] },
  stapeln: { p: [PLATZ[0], 2.3, 29], t: [PLATZ[0], 1.55, 19.6], wide: 7.4, tall: 4.4, tt: [PLATZ[0], 1.3, 19.6] },
  zelt:    { p: [8, 3.6, 28], t: [9.9, 1.45, 15.8], wide: 9.5, tall: 6.2, tt: [10, 0.75, 15.8] },
  ort:     { p: [4, 8.5, 56], t: [1, 5.6, 0], wide: 60, tall: 34, tt: [-1, 5, 2] },
  laternen:{ p: [-17, 5.4, 32], t: [-9.6, 5.7, 6], wide: 25, tall: 14, tt: [-9.6, 4.6, 6], pt: [-15, 4.6, 34] },
  hund:    { p: [0, 3, 30], t: [0, 1, 18], wide: 9, tall: 6.5, tt: [0, 1, 18] },
  katze:   { p: [-8, 3, 30], t: [-8, 1, 18], wide: 9, tall: 6.5, tt: [-8, 1, 18] },
  himmel:  { p: [-1, 2.6, 34], t: [-2, 13, 0], wide: 26, tall: 17, tt: [-3, 11, 0] },
};
const S = THREE.MathUtils.smoothstep;
const mixC = (a, b, t) => a.clone().lerp(b, t);
const GRASS = { winter: ['#a08f6a', '#b9aa84'], spring: ['#6f8a48', '#9aa858'], summer: ['#8f9650', '#c4a95c'], autumn: ['#a5793f', '#c49a55'] };
const MOSS = { winter: '#6c7348', spring: '#7c9a4c', summer: '#7d9150', autumn: '#927a3f' };

export async function createWorld(canvas, { reduced = false, onProgress = () => {} } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;   // Farben sind direkt fürs Auge gemischt
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(34, 1, 0.5, 600);
  const small = Math.min(innerWidth, innerHeight) < 560;
  const pause = () => new Promise((r) => setTimeout(r));

  const sky = buildSky();
  scene.add(sky.mesh);
  onProgress(0.15); await pause();
  const giant = buildGiant({ tufts: small ? 42000 : 64000, step: small ? 0.46 : 0.4 });
  scene.add(giant.group);
  onProgress(0.6); await pause();
  const clear = [[...CAMP.tent.filter((_, i) => i !== 1), 2.9], [CAMP.fire[0], CAMP.fire[2], 1.7], [CAMP.stage[0], CAMP.stage[2], 1.7], [CAMP.stage[0], CAMP.stage[2] + 2.6, 1.9], [CAMP.stage[0], CAMP.stage[2] + 5.4, 2.4], ...PLAETZE.slice(2).map((p) => [p.at[0], p.at[1] + 0.9, 1.6]), [CAMP.seat[0], CAMP.seat[2], 0.9], [CAMP.bundles[0], CAMP.bundles[2], 1.2], [CAMP.cairn[0], CAMP.cairn[2], 1.2], [PLATZ[0], PLATZ[2], 1.3], [PLATZ[0], PLATZ[2] + 2.2, 1.5]];
  const land = buildLand({ blades: small ? 46000 : 78000, clear });
  scene.add(land.group);
  onProgress(0.85); await pause();
  const tent = buildTent(), fire = buildFire(), smoke = buildSmoke(), person = buildPerson(), bundles = buildBundles(), cairn = buildCairn(), flicken = buildFlicken();
  tent.add(flicken.group);
  const guests = buildGuests(giant.spots), fall = buildFall(), moments = buildMoments(giant.spots), wisps = buildWisps(giant.crown);
  scene.add(cairn.group, tent, fire, smoke, person.root, bundles.group, guests.group, fall.group, moments.points, ...wisps.objs);
  const himmel = buildHimmel(), orte = buildOrte(scene), decke = buildDecke(), stapel = buildStapel();
  scene.add(himmel.group, decke.mesh, stapel.group);
  smoke.material.uniforms.uScale = glowScale;
  const laternen = buildLaternen(); scene.add(...laternen.objs);
  const hund = buildHund(small); scene.add(...hund.objs);
  const katze = buildKatze(small, scene);
  const probe = new THREE.Object3D();

  // --- Zustand ---
  const st = {
    view: 'heim', inner: { x: 0.35, y: -0.1 }, now: { gloom: 0.1, cloud: 0.35, fog: 0, wind: 0.3, rain: 0 },
    breath: 0, breathAuto: true, person: 'sit', move: null, moveT: 0, half: 0, eye: 0, eyeTo: 0, dim: 0, dimTo: 0, clock: null, drag: { x: 0, y: 0, tx: 0, ty: 0 }, zoom: 1, fps: 60, sky: null, flare: 0,
  };
  let W = 1, H = 1, ratio = 1;
  const camP = new THREE.Vector3(), camT = new THREE.Vector3(), wantP = new THREE.Vector3(), wantT = new THREE.Vector3();
  const pet = { i: 0, last: null, at: null, dir: null };
  let first = true, sheet = 0, sheetTo = 0;

  function resize() {
    W = canvas.clientWidth || innerWidth; H = canvas.clientHeight || innerHeight;
    renderer.setPixelRatio(ratio * Math.min(devicePixelRatio || 1, small ? 2 : 1.75));
    renderer.setSize(W, H, false);
    cam.aspect = W / H;
    cam.fov = 34 + 16 * S(H / W, 0.9, 1.7);
    cam.updateProjectionMatrix();
    glowScale.value = (renderer.getPixelRatio() * H) / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)));
  }
  let reise = null, rLicht = 0;
  const goal = () => {
    const v = st.reise ? reise.blickDaten() : VIEWS[st.view];
    const tallness = S(H / W, 0.75, 1.5);
    const t = new THREE.Vector3(...v.t).lerp(new THREE.Vector3(...(v.tt || v.t)), tallness);
    const need = THREE.MathUtils.lerp(v.wide, v.tall, tallness);
    const dir = new THREE.Vector3(...v.p).sub(new THREE.Vector3(...v.t));
    if (v.pt) dir.lerp(new THREE.Vector3(...v.pt).sub(new THREE.Vector3(...v.tt)), tallness);
    if (st.view === 'stapeln') t.y += (st.lift || 0) * 0.5;
    const tanH = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * cam.aspect;
    const dist = Math.max(need / (2 * tanH), Math.min(dir.length(), 60) * 0.55) * st.zoom * (st.view === 'stapeln' ? 1 + (st.lift || 0) * 0.22 : 1);
    dir.normalize();
    const yaw = st.drag.x, pit = st.drag.y;
    dir.applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
    dir.y = Math.max(0.02, dir.y + pit); dir.normalize();
    wantT.copy(t); wantP.copy(t).addScaledVector(dir, dist);
    wantP.y = Math.max(st.reise ? Math.max(0, reise.hoeheBei(wantP.x, wantP.z)) + (v.frei || 1.2) : 1.1, wantP.y);
  };

  const cache = { min: -1 };
  function light(force) {
    const t = st.clock ?? Date.now();
    const key = Math.floor(t / 20000);
    if (!force && cache.min === key && cache.w === st.now.sig) return;
    cache.min = key; cache.w = st.now.sig;
    const se = season(t);
    const ph = moonPhase(t);
    const s = sun(t), m = sun(t - ph * 86400000);
    const ev = nacht(t); st.ev = ev;
    sky.set({ sun: s, moon: m, phase: ph, w: st.now, season: se, polar: st.sanft ? 0 : ev.nordlicht });
    himmel.on.value = Math.max(0, U.uNight.value - 0.25) / 0.75 * (1 - st.now.gloom * 0.9);
    himmel.place(t); himmel.meteors(st.sanft ? 0 : ev.strom ? 1 + 5 * ev.strom.nah : 0.5); himmel.fire(!st.sanft && ev.feuerwerk); orte.season(se);
    const w = (o, k) => ['winter', 'spring', 'summer', 'autumn'].reduce((c, n) => c.add(srgb(k === undefined ? o[n] : o[n][k]).multiplyScalar(se[n])), new THREE.Color(0, 0, 0));
    U.uGrassA.value.copy(w(GRASS, 0)); U.uGrassB.value.copy(w(GRASS, 1)); U.uMoss.value.copy(w(MOSS));
    U.uSnow.value = S(se.winter, 0.45, 1) * 0.9;
    wisps.season(se);
    st.season = se; st.sun = s;
    document.documentElement.style.setProperty('--sky', '#' + mixC(U.uFogCol.value, U.uSky.value, 0.3).getHexString(THREE.LinearSRGBColorSpace));
  }

  function weather(dt) {
    const { x, y } = st.inner;
    const bad = Math.max(0, -x), hot = Math.max(0, y), low = Math.max(0, -y);
    const to = { gloom: Math.min(0.95, bad * 1.05), cloud: 0.26 + bad * 0.62 + Math.max(0, x) * low * 0.08, fog: bad * low * 1.15, wind: 0.14 + hot * 0.62 + bad * hot * 0.5, rain: Math.min(1, S(bad, 0.3, 0.95) * (0.35 + hot * 0.75)) };
    const k = Math.min(1, dt * 0.9);
    let moved = 0;
    for (const n in to) { const d = to[n] - st.now[n]; st.now[n] += d * k; moved += Math.abs(d); }
    st.now.sig = moved > 0.004 ? Math.random() : 0;
    U.uWind.value = st.now.wind * (reduced || st.still ? 0.3 : 1);
    const snowy = st.season ? S(st.season.winter, 0.35, 0.7) : 0;
    fall.set(st.now.rain * (1 - snowy), Math.max(st.now.rain * snowy, 0));
    person.umbrella(st.now.rain > 0.12 && st.person === 'sit' ? 1 : 0, dt);
  }

  let feuerort = null, pose = POSES.sit, breathT = 0;
  function people(dt, time) {
    let target, mode = 'stand', place = CAMP.seat, ry = 0.9;
    if (st.person === 'move' && st.move) { target = movePose(st.move, st.moveT, st.half); place = CAMP.stage; ry = st.turn ?? 0.4; }
    else if (st.person === 'lean') { target = POSES.lean; mode = 'ground'; place = CAMP.lean; ry = 0.15; }
    else if (st.person === 'lie') { target = POSES.lie; mode = 'lie'; place = [CAMP.lean[0], 0.05, CAMP.lean[2] + 0.4]; ry = 1.9; }
    else if (st.person === 'kopf') { target = blend(POSES.sit, { ...POSES.sit, nod: -10, look: -14 }, 0.5 + 0.5 * Math.sin(time * 0.17)); mode = 'sit'; place = [giant.crown.x + 0.5, giant.crown.y - 0.42 + U.uBreath.value * 0.25, giant.crown.z + 0.25]; ry = 0.35; }
    else { target = blend(POSES.sit, { ...POSES.sit, nod: -6, look: 22 }, 0.5 + 0.5 * Math.sin(time * 0.21)); mode = 'sit'; }
    if (st.lastPerson !== st.person) { pose = target; st.lastPerson = st.person; }
    pose = blend(pose, target, st.move && st.person === 'move' && movesFast(st.move) ? 1 : Math.min(1, dt * 9));
    person.root.position.set(...place);
    person.root.rotation.y = ry;
    person.pose(pose, mode, st.breath);
  }
  const movesFast = (m) => m === 'schuetteln' || m === 'knie';

  // Ab und zu regt sich etwas: ein Ohr, die Schwanzspitze, ein Seufzer
  const tw = { x: 0, y: 0, z: 0, next: 5 };
  function alive(dt) {
    tw.next -= dt;
    if (tw.next <= 0) { const r = Math.random(); if (r < 0.62) { const k = Math.random() < 0.5 ? 'x' : 'y'; tw[k] = 1; if (Math.random() < 0.3) tw[k] = 1.7; } else tw.z = 1; tw.next = reduced || st.still ? 30 : 5 + Math.random() * 11; }
    for (const k of ['x', 'y', 'z']) if (tw[k] > 0) tw[k] = Math.max(0, tw[k] - dt / (k === 'z' ? 2.6 : 0.62));
    const f = (v) => { const p = v % 1; return v > 0 ? Math.sin(p * Math.PI) * (0.75 + 0.25 * Math.sin(p * 18)) : 0; };
    U.uTwitch.value.set(f(tw.x) * 0.8, f(tw.y) * 0.8, tw.z > 0 ? Math.sin(tw.z * Math.PI) ** 2 * 0.75 : 0);
  }
  let last = 0, time = 0, slow = 0, frames = 0, acc = 0, running = true, raf = 0, sinceInput = 0;
  const calls = new Set();
  function frame(ms) {
    raf = requestAnimationFrame(frame);
    if (!running) return;
    const raw = (ms - last) / 1000;
    // Ruhiges Bild, wenn nichts passiert: halbe Bildrate schont den Akku
    if (st.lazy && raw < 1 / 32) return;
    last = ms;
    const dt = Math.min(0.1, raw);
    step(dt);
    // Qualität anpassen
    if (raw < 0.5) { acc += raw; frames++; }
    if (acc > 2.5) {
      const f = frames / acc; st.fps = f; acc = frames = 0;
      const want = st.lazy ? 24 : 42;
      if (f < want && slow < 5) { slow++; quality(); }
    }
  }
  function quality() {
    ratio = [1, 0.85, 0.75, 0.65, 0.55, 0.5][slow];
    giant.setDensity([1, 0.85, 0.7, 0.55, 0.45, 0.35][slow]);
    land.setDensity([1, 0.8, 0.65, 0.5, 0.4, 0.3][slow]); reise?.dichte([1, 0.85, 0.7, 0.55, 0.45, 0.35][slow]);
    resize(); renderer.render(st.reise ? reise.scene : scene, cam);      // Größe ändern leert das Bild: sofort neu zeichnen
  }
  // Unterwegs: eigene Landschaft, gleicher Himmel, gleiches Licht
  function fahrt(dt) {
    const pl = reise.platz; U.uFire.value = pl.belebt ? U.uNight.value * 1.5 : 0; if (pl.belebt) { feuerort ??= U.uFirePos.value.clone(); U.uFirePos.value.set(-21.2, 3, pl.ich.z + reise.weg - reise.platzBei()); }
    if (st.raffer && st.clock) st.clock += dt * 1000 * st.raffer;
    weather(dt); person.umbrella(0, 9); rLicht += dt; if (rLicht > 0.25) { rLicht = 0; light(!!st.raffer); reise.jahr(st.season); }
    reise.tick(dt, st.breath); for (const fn of calls) fn(dt, time);
    sheet += (sheetTo - sheet) * Math.min(1, dt * 4); goal();
    if (first || reduced || st.still) { camP.copy(wantP); camT.copy(wantT); first = false; }
    const k = 1 - Math.exp(-dt * 1.5); camP.lerp(wantP, k); camT.lerp(wantT, k); cam.position.copy(camP);
    if (!reduced && !st.still && reise.blick === 'reiten') cam.position.y += (reise.er.koerper.position.y) * 0.3;
    cam.lookAt(camT);
    if (H > W * 0.9) cam.setViewOffset(W, H, 0, sheet * H * 0.5, W, H); else cam.setViewOffset(W, H, sheet * W * 0.5, 0, W, H);
    renderer.render(reise.scene, cam);
  }
  function step(dt) {
    time += dt;
    U.uTime.value = time;
    if (st.breathAuto) { breathT = (breathT + dt) % 12; const p = breathT < 5 ? breathT / 5 : 1 - (breathT - 5) / 7; st.breath = 0.5 - 0.5 * Math.cos(Math.PI * p); }
    U.uBreath.value += (st.breath - U.uBreath.value) * Math.min(1, dt * 7);
    if (st.reise) { fahrt(dt); return; }
    st.flare *= Math.exp(-dt * 0.9);
    U.uFire.value = st.flare * 0.9 + (0.86 + 0.14 * Math.sin(time * 9.1) * Math.sin(time * 5.3)) * (st.person === 'lie' ? 0.45 : 1) * (1 - st.now.rain * 0.3);
    const oben = st.person === 'kopf';      // Oben sind die Laternen das warme Licht, nicht das Lagerfeuer
    if (oben !== st.oben) { st.oben = oben; feuerort ??= U.uFirePos.value.clone(); if (oben) U.uFirePos.value.set(-14.5, 5.6, 15.5); else U.uFirePos.value.copy(feuerort); }
    if (oben) U.uFire.value *= 3.4;
    weather(dt); light();
    people(dt, time);
    bundles.tick(dt); guests.tick(time); wisps.tick(dt); laternen.tick(dt); hund.tick(dt, time, reduced || st.still); katze.tick(dt, time, reduced || st.still);
    cairn.tick(dt); stapel.tick(dt); flicken.tick(dt); orte.tick(time); himmel.tick(dt, st.sky ? 292 + st.sky.yaw : 292); alive(dt);
    if (U.uPetOn.value > 0) { let m = 0; for (const p of U.uPet.value) { p.w *= Math.exp(-dt / 5.5); m = Math.max(m, p.w); } if (m < 0.01) U.uPetOn.value = 0; }
    st.eye += (st.eyeTo - st.eye) * Math.min(1, dt * 5);
    const blink = st.eyeTo > 0 && time % 4.6 < 0.16 ? 0.1 : 1;
    giant.look(st.eye * blink);
    if (st.moveOn) st.moveT += dt;
    for (const fn of calls) fn(dt, time);
    // Kamera
    sheet += (sheetTo - sheet) * Math.min(1, dt * 4);
    goal();
    if (first || reduced || st.still) { camP.copy(wantP); camT.copy(wantT); first = false; }
    const k = 1 - Math.exp(-dt * 1.9);
    camP.lerp(wantP, k); camT.lerp(wantT, k);
    cam.position.copy(camP);
    if (!reduced && !st.still) { cam.position.x += Math.sin(time * 0.11) * 0.25; cam.position.y += Math.sin(time * 0.17) * 0.1; }
    cam.lookAt(camT);
    if (st.sky) { // auf seinem Rücken liegen und sich umsehen
      const s = st.sky; s.yaw += (s.toYaw - s.yaw) * Math.min(1, dt * 6); s.pit += (s.toPit - s.pit) * Math.min(1, dt * 6);
      cam.position.set(1.5, 10.6 + U.uBreath.value * 0.5, 0.4); const a = THREE.MathUtils.degToRad(s.yaw), b = THREE.MathUtils.degToRad(s.pit);
      cam.lookAt(1.5 + Math.sin(a) * Math.cos(b), cam.position.y + Math.sin(b), 0.4 - Math.cos(a) * Math.cos(b)); camP.copy(cam.position); camT.set(1.5, 14, -20);
    }
    // Platz für das Blatt: Bild nach oben bzw. zur Seite schieben
    if (H > W * 0.9) cam.setViewOffset(W, H, 0, sheet * H * 0.5, W, H); else cam.setViewOffset(W, H, sheet * W * 0.5, 0, W, H);
    renderer.render(scene, cam);
  }
  const project = (v) => { const p = v.clone().project(cam); return { x: (p.x * 0.5 + 0.5) * W, y: (-p.y * 0.5 + 0.5) * H, z: p.z }; };
  const ray = new THREE.Raycaster();

  document.addEventListener('visibilitychange', () => { running = !document.hidden; last = performance.now(); });
  new ResizeObserver(() => { resize(); step(0); }).observe(canvas);
  resize();
  light(true);
  raf = requestAnimationFrame((t) => { last = t; frame(t); });
  onProgress(1);

  return {
    st, COATS, CAMP, VIEWS, ORTE, himmel, orte, decke, stapel, flicken, moments, guests, bundles, person,
    onFrame(fn) { calls.add(fn); return () => calls.delete(fn); },
    // Der Streuner: 0 = noch nicht da, 1 bis 4 = immer näher
    hund: { set(n) { hund.set(n); guests.schafWeicht(hund.stufe === 1); }, geh(n) { hund.geh(n, reduced || st.still); guests.schafWeicht(n === 1); }, antwort: hund.antwort, blick() { Object.assign(VIEWS.hund, hund.blick()); }, get stufe() { return hund.stufe; }, get unterwegs() { return hund.unterwegs; } },
    // Die Katze: 0 = noch nicht da, 1 = zwei Augen, 2 = ein Rücken, 3 = auf der Jacke
    katze: { set: katze.set, farbe: katze.farbe, antwort: katze.antwort, blick() { Object.assign(VIEWS.katze, katze.blick()); }, get stufe() { return katze.stufe; } },
    view(name) { if (st.view !== name) { st.view = name; st.drag.x = st.drag.y = 0; st.zoom = 1; } },
    // Aufbruch und Rückkehr
    reise: {
      los(o) { reise ??= buildReise({ klein: small, sky, fall }); reise.dichte([1, 0.85, 0.7, 0.55, 0.45, 0.35][slow]); reise.uebernehmen(person, scene); U.uMeer.value = 0; reise.start(o); st.reise = true; st.raffer = o.raffer || 0; st.clock ??= Date.now(); st.drag.x = st.drag.y = 0; st.zoom = 1; first = true; light(true); reise.jahr(st.season); return reise; },
      ende() { if (!st.reise) return; reise.zurueck(); st.reise = false; st.raffer = 0; st.lastPerson = null; person.root.visible = true; if (feuerort) U.uFirePos.value.copy(feuerort); orte.set(st.ort || 'steppe'); first = true; },
      neu() { first = true; }, foto(f) { renderer.render(reise.scene, cam); canvas.toBlob(f, 'image/png'); }, get da() { return reise; },
    },
    ruhe({ still, sanft }) { st.still = still; if (st.sanft !== sanft) { st.sanft = sanft; light(true); } },
    laternen: { start: laternen.start, stop: laternen.stop, los: laternen.los, blink: laternen.blink, pick: (x, y) => laternen.pick(project, x, y) },
    sheet(v) { sheetTo = v; },                       // Anteil, den ein Blatt verdeckt
    drag(dx, dy) { st.drag.x = THREE.MathUtils.clamp(st.drag.x - dx / W * 1.6, st.reise ? -1.3 : -0.75, st.reise ? 1.3 : 0.75); st.drag.y = THREE.MathUtils.clamp(st.drag.y + dy / H * 0.7, st.reise ? -0.5 : -0.12, 0.42); },
    sky(on, az = 292, alt = 34) { sky.echt(on ? 1 : 0); if (!on) { st.sky = null; return; } const y = ((az - 292 + 540) % 360) - 180; st.sky = { yaw: y, pit: alt, toYaw: y, toPit: alt }; first = false; },
    skyDrag(dx, dy) { const s = st.sky; if (!s) return; const k = cam.fov / H; s.toYaw -= dx * k * 1.05; s.toPit = THREE.MathUtils.clamp(s.toPit + dy * k, 4, 84); },
    skyLook(az, alt) { const s = st.sky; if (!s) return; let d = ((az - 292 - s.toYaw + 540) % 360 + 360) % 360 - 180; s.toYaw += d; s.toPit = THREE.MathUtils.clamp(alt, 8, 78); },
    // Bildschirmpunkt eines Sterns (oder null, wenn er hinter der Kamera liegt)
    starAt(d) { const v = cam.position.clone().addScaledVector(d, 300), f = cam.getWorldDirection(new THREE.Vector3()); return f.dot(d) < 0.2 || d.y < 0.03 ? null : project(v); },
    // Punkt auf der Stapelebene unter dem Finger
    planeX(x, y) { ray.setFromCamera(new THREE.Vector2((x / W) * 2 - 1, -(y / H) * 2 + 1), cam); const o = ray.ray.origin, d = ray.ray.direction, k = (PLATZ[2] - o.z) / d.z; return o.x + d.x * k - PLATZ[0]; },
    lift(v) { st.lift = v; },
    ort(id) { orte.set(id); st.ort = id; light(true); }, flare() { st.flare = 1; },
    twitch() { tw.next = 0; },
    zoom(f) { st.zoom = THREE.MathUtils.clamp(st.zoom * f, 0.5, 1.35); },
    inner(x, y) { st.inner = { x, y }; },
    breathe(level) { if (level === null) { st.breathAuto = true; } else { st.breathAuto = false; st.breath = level; } },
    stones(n) { cairn.set(n); },
    // Hand im Fell: legt eine Spur, der die Haare folgen
    pet(x, y, start) {
      ray.setFromCamera(new THREE.Vector2((x / W) * 2 - 1, -(y / H) * 2 + 1), cam);
      const hit = giant.hit(ray);
      if (!hit) { pet.last = null; return null; }
      const p = hit.point;
      if (start || !pet.last) { pet.last = p.clone(); pet.dir = null; } else {
        const d = p.clone().sub(pet.last), l = d.length();
        if (l > 0.06) {
          d.divideScalar(l); pet.dir = pet.dir ? pet.dir.lerp(d, Math.min(1, l * 2)).normalize() : d;
          if (!pet.at || pet.at.distanceTo(p) > 0.5) { pet.i = (pet.i + 1) % 10; pet.at = p.clone(); }
          U.uPet.value[pet.i].set(p.x, p.y, p.z, 1); U.uPetDir.value[pet.i].copy(pet.dir); U.uPetOn.value = 1; pet.last = p.clone();
        }
      }
      const near = (v, r) => v.distanceTo(p) < r, H0 = giant.head;
      const spot = near(giant.nosePos, 1.7) ? 'nase' : p.y > H0.y + 1.2 && near(H0, 4.6) ? (Math.abs(p.clone().sub(H0).dot(giant.side)) > 1.35 ? 'ohr' : 'stirn') : near(H0, 3.6) ? 'stirn' : p.y < 2.1 && p.z > 6 ? 'pfote' : 'fell';
      return { p, spot };
    },
    petEnd() { pet.last = pet.at = null; },
    eye(v) { st.eyeTo = v; },
    clock(t) { st.clock = t; light(true); },
    dream(v) { wisps.dream(v); },
    act(who, opts = {}) { st.person = who; Object.assign(st, opts); },
    pick(x, y) {
      const w = project(wisps.pos);
      if (wisps.objs[0].visible && Math.hypot(w.x - x, w.y - y) < 46) return { what: 'traum' };
      const m = moments.pick(project, x, y);
      if (m) return { what: 'licht', id: m };
      if (hund.pick(project, x, y)) return { what: 'hund' };
      if (katze.pick(project, x, y)) return { what: 'katze' };
      const g = guests.pick(project, x, y);
      if (g) return { what: 'gast', id: g };
      const hit = (o, r, h = 0.8) => { probe.position.set(o[0], h, o[2]); const p = project(probe.position); return Math.hypot(p.x - x, p.y - y) < r; };
      if (bundles.group.children[0].visible && hit(CAMP.bundles, 44, 0.4)) return { what: 'buendel' };
      if (cairn.n && hit(CAMP.cairn, 34, 0.5)) return { what: 'steine' };
      if (stapel.height && hit(PLATZ, 38, stapel.height / 2)) return { what: 'stapel' };
      if (decke.mesh.visible) { ray.setFromCamera(new THREE.Vector2((x / W) * 2 - 1, -(y / H) * 2 + 1), cam); if (ray.intersectObject(decke.mesh, false)[0]) return { what: 'decke' }; }
      if (flicken.mesh.visible) { ray.setFromCamera(new THREE.Vector2((x / W) * 2 - 1, -(y / H) * 2 + 1), cam); const f = ray.intersectObject(flicken.mesh, false)[0]; if (f) return { what: 'flicken', id: flicken.treffer(f) }; }
      if (hit(CAMP.fire, 40) || hit(CAMP.tent, 60, 1.4)) return { what: 'lager' };
      ray.setFromCamera(new THREE.Vector2((x / W) * 2 - 1, -(y / H) * 2 + 1), cam);
      if (giant.hit(ray.ray ? ray : ray)) return { what: 'riese' };
      return null;
    },
    project, anchor: { nose: giant.nosePos, head: giant.head, crown: giant.crown },
    daylight: () => 1 - U.uNight.value,
    renderOnce: step, info: () => ({ fps: st.fps, slow, tris: renderer.info.render.triangles }),
    destroy() { cancelAnimationFrame(raf); renderer.dispose(); },
  };
}
