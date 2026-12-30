// Bildprobe, parallel: node e2e/look.mjs name BxH '{"clock":"2026-12-27T16:00","inner":[0.3,0],"view":"heim"}' …
import { createRequire } from 'node:module';
import { build } from 'esbuild';
import { mkdirSync, copyFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const out = process.env.OUT || new URL('../node_modules/.bilder', import.meta.url).pathname;
mkdirSync(out, { recursive: true });
await build({ entryPoints: ['e2e/world-entry.js'], bundle: true, format: 'iife', outfile: `${out}/world.js`, logLevel: 'error' });
copyFileSync('e2e/world.html', `${out}/world.html`);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const args = process.argv.slice(2), jobs = [];
for (let i = 0; i < args.length; i += 3) jobs.push(args.slice(i, i + 3));
async function shot([name, size, opt]) {
  const [width, height] = size.split('x').map(Number);
  const p = await b.newPage({ viewport: { width, height } });
  p.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver/.test(m.text()) && console.log('!', m.text().slice(0, 900)));
  p.on('pageerror', (e) => console.log('!!', e.stack.slice(0, 600)));
  await p.goto(`file://${out}/world.html`);
  await p.evaluate(() => window.start());
  await p.evaluate((o) => {
    const w = window.w; if (o.clock) w.clock(new Date(o.clock).getTime()); if (o.inner) w.inner(...o.inner); if (o.views) Object.assign(w.VIEWS[o.view || 'heim'], o.views); if (o.view) w.view(o.view);
    if (o.act) w.act(...o.act); if (o.guests) w.guests.show(Object.keys(w.guests.reg)); if (o.dream) w.dream(1); if (o.eye) w.eye(1); if (o.ort) w.ort(o.ort); if (o.sky) { w.sky(true, ...o.sky); } if (o.flicken) w.flicken.set(window.karten.slice(0, o.flicken)); if (o.lines) w.himmel.lines(o.lines); if (o.decke) w.decke.set(Array.from({ length: o.decke }, (_, i) => { const x = Math.sin(i / 5) * 0.8, y = Math.cos(i / 3.3) * 0.8, c = window.garn(x, y); return { c, knopf: i % 4 === 0 }; })); if (o.stapel) w.stapel.set(o.stapel.map((x, i) => ({ x, w: 0.9 - i * 0.07, h: 0.27, c: i % 7, s: i * 3.3, m: 1 }))); if (o.twitch) { w.renderOnce(0.1); } if (o.bundles) w.bundles.set(o.bundles); if (o.sheet) w.sheet(o.sheet);
    if (o.reise) { const r = w.reise.los({ route: o.reise.map((art) => ({ art, len: 260 })), saat: 3, still: false, ab: o.ab || 10 }); window.r = r; if (o.blick) r.setBlick(o.blick); r.geh(o.v ?? 5); if (o.code) eval(o.code); for (let i = 0; i < (o.n || 30); i++) w.renderOnce(0.1); w.reise.neu(); w.renderOnce(0.03); return; }
    if (o.hund) { w.hund.set(o.hund); if (o.nah) { w.hund.blick(); w.view('hund'); if (o.eng) { w.VIEWS.hund.tall = o.eng; } } }
    if (o.katze) { w.katze.set(o.katze); w.katze.farbe("#a24c3c"); if (o.nah) { w.katze.blick(); w.view("katze"); } if (o.froh) w.katze.antwort(); }
    if (o.lat) { w.laternen.start(9); for (let i = 0; i < 30; i++) w.renderOnce(0.6); }
    if (o.moments) w.moments.set(Array.from({ length: o.moments }, (_, i) => ({ id: `m${i * 7}x`, d: { hue: i % 6 } })));
    if (o.breath !== undefined) w.breathe(o.breath); w.person.setCoat(o.coat || '#a24c3c');
    for (let i = 0; i < 8; i++) w.renderOnce(0.6);
    if (o.pet) { for (let k = 0; k < 40; k++) { const t = k / 39; w.pet(innerWidth * (0.25 + 0.5 * t), innerHeight * (0.38 + 0.05 * Math.sin(t * 9)), k === 0); } w.renderOnce(0.1); }
    if (o.stones) { w.stones(o.stones); for (let i = 0; i < 9; i++) w.renderOnce(0.3); }
  }, JSON.parse(opt));
  await p.screenshot({ path: `${out}/${name}.png`, timeout: 90000 });
  await p.close();
}
await Promise.all([0, 1, 2].map(async () => { while (jobs.length) await shot(jobs.shift()); }));
await b.close();
