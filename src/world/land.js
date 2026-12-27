import * as THREE from 'three';
import { LIGHT, uniforms, mulberry } from './shared.js';
import { sdf } from './giant.js';

export const groundAt = (x, z) => {
  const r = Math.hypot(x * 0.8, z);
  const k = Math.min(1, Math.max(0, (r - 17) / 26));
  return k * k * (Math.sin(x * 0.055 + 1.3) * 1.5 + Math.sin(z * 0.07 + x * 0.03) * 1.2 + 0.6) + Math.sin(x * 0.31) * Math.cos(z * 0.27) * 0.12;
};

export function buildLand({ blades = 52000, clear = [] } = {}) {
  const group = new THREE.Group();
  const g = new THREE.PlaneGeometry(360, 320, 120, 110);
  g.rotateX(-Math.PI / 2);
  g.translate(0, 0, -90);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    const far = Math.max(0, -z - 50);
    p.setY(i, groundAt(x, z) + far * 0.05 * (1 + Math.sin(x * 0.03 + z * 0.02) * 0.7));
  }
  g.computeVertexNormals();
  const ground = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: uniforms(),
    vertexShader: `${LIGHT} varying vec3 vP, vN; void main(){ vP = position; float u = ufer(vP.xz); vP.y = mix(vP.y, -4.5, u); vN = normalize(mix(normal, vec3(0., 1., 0.), u)); gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }`,
    fragmentShader: `${LIGHT} uniform vec3 uGrassA, uGrassB; varying vec3 vP, vN;
      void main(){ float n = noise(vP.xz * .16) * .6 + noise(vP.xz * .9) * .4;
        vec3 a = mix(uGrassA, uGrassB, n) * (.62 + .3 * noise(vP.xz * vec2(1.4, 3.8)));
        float d = distance(vP, cameraPosition); a = mix(a, mix(uGrassA, uGrassB, .5 + .4 * (noise(vP.xz * .05) - .5)) * .92, smoothstep(30., 90., d));
        float sand = smoothstep(.02, .2, ufer(vP.xz)) * step(vP.z, 0.); a = mix(a, vec3(.82, .72, .54) * (.9 + .16 * noise(vP.xz * 2.4)) * mix(1., .72, smoothstep(-.7, -1.2, vP.y)), sand);
        a = mix(a, vec3(.9, .93, .98), uSnow * (1. - sand * .8) * smoothstep(.28, .6, noise(vP.xz * .22) * .55 + noise(vP.xz * 1.1) * .25 + .22));
        gl_FragColor = vec4(fogged(lit(a, normalize(vN), vP, contact(vP), shadow(vP)), vP), 1.); }`,
  }));
  group.add(ground);

  const rnd = mulberry(21);
  const iPos = [], iPar = [];
  let guard = 0;
  while (iPos.length < blades * 3 && guard++ < blades * 6) {
    // vorne dichter
    const u = rnd();
    const z = 50 - Math.pow(u, 0.8) * 102;
    const x = (rnd() - 0.5) * (62 + (50 - z) * 0.9);
    const y = groundAt(x, z);
    if (clear.some(([cx, cz, r]) => Math.hypot(x - cx, z - cz) < r * (0.86 + rnd() * 0.22))) continue;
    if (Math.abs(x) < 17 && z > -9 && z < 13 && sdf([x, 0.5, z]) < 0.12) continue;
    iPos.push(x, y - 0.04, z);
    iPar.push(0.3 + rnd() * rnd() * 0.85, rnd(), rnd() * Math.PI * 2, rnd());
  }
  const n = iPos.length / 3;
  const b = new THREE.InstancedBufferGeometry();
  b.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, -0.7, 0.5, 0, 0.7, 0.5, 0, 0, 1, 0], 3));
  b.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4]);
  b.setAttribute('iPos', new THREE.InstancedBufferAttribute(new Float32Array(iPos), 3));
  b.setAttribute('iPar', new THREE.InstancedBufferAttribute(new Float32Array(iPar), 4));
  b.instanceCount = n;
  const grass = new THREE.Mesh(b, new THREE.ShaderMaterial({
    uniforms: uniforms(), side: THREE.DoubleSide,
    vertexShader: `${LIGHT} uniform vec3 uGrassA, uGrassB; attribute vec3 iPos; attribute vec4 iPar; varying vec3 vCol;
      void main(){
        float t = position.y, L = iPar.x * mix(1., .72, uSnow) * (1. - step(.06, ufer(iPos.xz)));
        float g = gust(iPos.xz) * uWind;
        vec2 lean = vec2(cos(iPar.z), sin(iPar.z)) * .28 + vec2(.95, .2) * g * 1.15;
        vec3 view = normalize(cameraPosition - iPos);
        vec3 side = normalize(vec3(view.z, 0., -view.x) + vec3(cos(iPar.z), 0., sin(iPar.z)) * .5);
        float d = distance(cameraPosition, iPos);
        float w = mix(.026, .044, iPar.w) * (1. + smoothstep(14., 60., d) * 2.4);
        vec3 p = iPos + vec3(lean.x, 0., lean.y) * L * t * t + vec3(0., L * t * (1. - .28 * dot(lean, lean) * t), 0.) + side * position.x * w;
        p.x += sin(uTime * 3. + iPar.y * 30.) * .03 * uWind * t;
        float k = noise(iPos.xz * .16) * .6 + noise(iPos.xz * .9) * .4;
        vec3 a = mix(uGrassA, uGrassB, k * .75 + iPar.w * .3) * mix(.55, 1.18, t) * (.85 + iPar.y * .28);
        a = mix(a, vec3(.94, .96, 1.), uSnow * smoothstep(.45, 1., t) * .72 * step(.3, iPar.y));
        vec3 n = normalize(vec3(lean.x * .4, 1., lean.y * .4 + .25));
        float back = pow(max(0., dot(-view, uKey)), 3.) * t;
        vec3 c = lit(a, n, p, contact(iPos) * mix(.7, 1., t), shadow(iPos + vec3(0., .3, 0.)));
        c += a * uKeyCol * back * .7;
        vCol = fogged(c, p);
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
      }`,
    fragmentShader: 'varying vec3 vCol; void main(){ gl_FragColor = vec4(vCol, 1.); }',
  }));
  grass.frustumCulled = false;
  group.add(grass);
  return { group, setDensity(k) { b.instanceCount = Math.floor(n * k); } };
}
