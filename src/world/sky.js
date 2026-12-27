import * as THREE from 'three';
import { U, uniforms, srgb } from './shared.js';

// Lichtstimmung nach Sonnenhöhe (Grad)
const KEYS = [
  // alt, zenit, horizont, licht, stärke, himmelslicht, bodenlicht
  [-18, '#141a33', '#28304f', '#8fa3d8', 0.34, '#3a4672', '#221f2c'],
  [-9, '#1f2a4d', '#4a4a6b', '#93a2d2', 0.32, '#4a5480', '#2a2530'],
  [-3, '#3b4a73', '#c98a72', '#d79a86', 0.4, '#737a9c', '#443436'],
  [2, '#6d86a8', '#f2b178', '#ffb070', 0.85, '#a39da6', '#6b4f40'],
  [9, '#7fa5bf', '#f4d9a8', '#ffd59a', 1.0, '#a8adac', '#7d6446'],
  [24, '#6fa3c4', '#dfe6dc', '#fff0d0', 1.05, '#a9b1ae', '#857050'],
  [60, '#5b98c2', '#d6e6e4', '#fff6e2', 1.1, '#aab4b2', '#8a7755'],
].map(([a, z, h, l, s, k, g]) => ({ a, z: srgb(z), h: srgb(h), l: srgb(l).multiplyScalar(s), k: srgb(k), g: srgb(g) }));

const mix = (out, name, alt) => {
  let i = 0;
  while (i < KEYS.length - 2 && alt > KEYS[i + 1].a) i++;
  const t = Math.min(1, Math.max(0, (alt - KEYS[i].a) / (KEYS[i + 1].a - KEYS[i].a)));
  return out.copy(KEYS[i][name]).lerp(KEYS[i + 1][name], t);
};

export function buildSky() {
  const u = uniforms({
    uZen: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uSunDir: { value: new THREE.Vector3() }, uMoonDir: { value: new THREE.Vector3() },
    uSunC: { value: new THREE.Color() }, uCloud: { value: 0.3 }, uPhase: { value: 0.5 }, uDay: { value: 1 }, uStars: { value: 0 }, uPolar: { value: 0 }, uEcht: { value: 0 },
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(400, 40, 24), new THREE.ShaderMaterial({
    uniforms: u, side: THREE.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.); gl_Position = p.xyww; }',
    fragmentShader: `precision highp float; varying vec3 vD; uniform vec3 uZen, uHor, uSunDir, uMoonDir, uSunC, uFogCol; uniform float uTime, uCloud, uPhase, uDay, uStars, uWind, uPolar, uEcht;
      float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      float fbm(vec2 p){ float a = .5, s = 0.; for(int i=0;i<5;i++){ s += a*n(p); p = mat2(1.6,1.2,-1.2,1.6)*p; a *= .5; } return s; }
      float stars(vec3 d, float sc, float cut){
        vec2 q = vec2(atan(d.z, d.x) * 3.2, asin(clamp(d.y,-1.,1.)) * 3.6) * sc; vec2 i = floor(q), f = fract(q) - .5;
        float r = h(i); vec2 o = vec2(h(i + 7.1), h(i + 3.7)) - .5;
        float tw = .7 + .3 * sin(uTime * (1. + r * 2.) + r * 50.);
        return step(cut, r) * smoothstep(.1, .02, length(f - o * .7)) * tw * (.35 + .65 * h(i + 1.3)); }
      void main(){
        vec3 d = normalize(vD); float y = max(d.y, 0.);
        vec3 c = mix(uHor, uZen, pow(smoothstep(0., .62, y), .72));
        float sd = max(dot(d, uSunDir), 0.);
        c += uSunC * (pow(sd, 6.) * .16 + pow(sd, 60.) * .28) * smoothstep(-.18, .05, uSunDir.y);
        // Sterne und ein Band
        float band = exp(-pow(dot(d, normalize(vec3(.55, .35, .76))) * 3.4, 2.));
        float st = stars(d, 9., .72) + stars(d, 17., .82) * .6 + stars(d, 30., .8) * .35 * (.3 + band);
        c += (vec3(.95,.93,1.) * st * mix(.75, .3, uEcht) + vec3(.2,.2,.32) * band * fbm(d.xz * 4. + d.y * 3.) * .6) * uStars * smoothstep(.02, .3, y);
        // Mond mit Phase
        vec3 mr = normalize(cross(vec3(0,1,0), uMoonDir)), mu = cross(uMoonDir, mr);
        vec2 m = vec2(dot(d, mr), dot(d, mu)) / .042; float md = length(m);
        if (dot(d, uMoonDir) > 0. && md < 1.) {
          float z = sqrt(1. - md * md); float ph = (uPhase * 2. - 1.) * 3.14159; vec3 ld = vec3(-sin(ph), 0., cos(ph));
          float lt = smoothstep(-.08, .2, dot(vec3(m, z), ld)); float cr = .86 + .16 * fbm(m * 2.6 + 4.);
          c = mix(c, mix(c * 1.12, vec3(1., .97, .88) * cr, lt), smoothstep(1., .94, md) * mix(1., .45, uDay)); }
        float illum = .5 - .5 * cos(uPhase * 6.28318);
        c += vec3(.55,.6,.8) * exp(-md * .28) * .2 * illum * (1. - uDay);
        // Nordlicht: Vorhänge, die sich langsam falten
        if (uPolar > .01 && y > .02) { float az = atan(d.x, -d.z); vec3 au = vec3(0.);
          for (int i = 0; i < 3; i++) { float fi = float(i); float x = az * (2.2 + fi * .7) + uTime * (.012 + fi * .006) + fi * 2.1; float fold = fbm(vec2(x, uTime * .018 + fi * 4.)); float base = .1 + fi * .075 + (fold - .5) * .3;
            float up = y - base; float ray = .45 + .55 * n(vec2(x * 13. + fold * 6., uTime * .11)); float c1 = smoothstep(0., .025, up) * exp(-max(0., up) * mix(8., 4.2, ray)) * ray * smoothstep(.28, .6, fbm(vec2(x * .8 + 3., uTime * .01 + fi)));
            au += mix(vec3(.22, .95, .55), vec3(.55, .3, .85), smoothstep(.03, .3, up)) * c1; }
          c += au * uPolar * (1. - uDay) * .62 * (1. - uCloud * .6); }
        // Wolken
        vec2 q = d.xz / (d.y + .16) * 1.05; float t = uTime * (.004 + uWind * .012);
        float f1 = fbm(q * .85 + vec2(t, t * .3)), f2 = fbm(q * 1.9 + vec2(t * 1.7, 0.) + f1 * 1.3);
        float dens = smoothstep(1. - uCloud, 1.32 - uCloud * .72, f1 * .72 + f2 * .42 + .06);
        float edge = fbm(q * .85 + vec2(t, t * .3) + uSunDir.xz * .18);
        vec3 lightC = mix(uHor, vec3(1.), .32) + uSunC * .12; vec3 darkC = mix(uZen, uHor, .45) * mix(.8, .62, uCloud);
        vec3 cl = mix(lightC, darkC, clamp((f2 - .25) * 1.1 + (edge - f1) * 1.8 + uCloud * .25, 0., 1.));
        cl = mix(cl, mix(uZen, uHor, .5) * 1.12, 1. - uDay);
        c = mix(c, cl, dens * smoothstep(.0, .16, y) * .92);
        c = mix(c, uFogCol, smoothstep(.1, -.01, d.y) * .85);
        c += (h(gl_FragCoord.xy * .713) - .5) / 200.;
        gl_FragColor = vec4(c, 1.); }`,
  }));
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;

  const tmp = new THREE.Color();
  const grey = new THREE.Color();
  const dirOf = (alt, az, out) => {
    const a = THREE.MathUtils.degToRad(alt), b = THREE.MathUtils.degToRad(az - 292);
    return out.set(Math.sin(b) * Math.cos(a), Math.sin(a), -Math.cos(b) * Math.cos(a));
  };
  const S = new THREE.Vector3(), M = new THREE.Vector3();

  return {
    mesh, echt(v) { u.uEcht.value = v; },
    // sunAlt/az, moonAlt/az in Grad; w: { cloud, fog, wind }
    set({ sun, moon, phase, w, season, polar = 0 }) {
      dirOf(sun.alt, sun.az, S); dirOf(moon.alt, moon.az, M);
      u.uSunDir.value.copy(S); u.uMoonDir.value.copy(M); u.uPhase.value = phase;
      const day = THREE.MathUtils.smoothstep(sun.alt, -8, 6);
      u.uDay.value = day;
      U.uNight.value = 1 - THREE.MathUtils.smoothstep(sun.alt, -9, 3);
      const gloom = w.gloom;                        // 0 klar … 1 schwer
      mix(u.uZen.value, 'z', sun.alt); mix(u.uHor.value, 'h', sun.alt);
      const l = u.uZen.value.r * 0.3 + u.uZen.value.g * 0.6 + u.uZen.value.b * 0.1;
      grey.setRGB(l * 0.96, l, l * 1.05);
      u.uZen.value.lerp(grey, gloom * 0.62).multiplyScalar(1 - gloom * 0.2);
      const l2 = u.uHor.value.r * 0.3 + u.uHor.value.g * 0.6 + u.uHor.value.b * 0.1;
      grey.setRGB(l2 * 0.95, l2 * 0.97, l2);
      u.uHor.value.lerp(grey, gloom * 0.72).multiplyScalar(1 - gloom * 0.16);
      mix(u.uSunC.value, 'l', sun.alt).multiplyScalar(1 - gloom * 0.85);
      u.uCloud.value = w.cloud; u.uPolar.value = polar;
      u.uStars.value = U.uNight.value * (1 - gloom * 0.9);
      // Hauptlicht: Sonne, nachts Mond (sanft überblendet)
      mix(U.uKeyCol.value, 'l', sun.alt).multiplyScalar(1 - gloom * 0.5);
      const useMoon = sun.alt < -4;
      U.uKey.value.copy(useMoon ? M : S);
      if (U.uKey.value.y < 0.22) { U.uKey.value.y = 0.22; U.uKey.value.normalize(); }
      if (!useMoon) U.uKeyCol.value.multiplyScalar(THREE.MathUtils.smoothstep(sun.alt, -4.2, 3) * 0.75 + 0.25);
      mix(U.uSky.value, 'k', sun.alt).multiplyScalar(1 - gloom * 0.12);
      mix(U.uGnd.value, 'g', sun.alt);
      if (season.winter > 0.3) U.uGnd.value.lerp(tmp.copy(U.uSky.value), season.winter * 0.35);
      U.uFogCol.value.copy(u.uHor.value).lerp(u.uZen.value, 0.16);
      U.uFog.value = 0.0035 + w.fog * 0.03 + gloom * 0.003;
      return { day, fog: U.uFogCol.value };
    },
  };
}
