// Baut die kurzen Reels: node video/januar/bau.mjs <Ziel> <probe|alles> [01-01,01-02] [BREITE=720 im Umfeld]
import { createRequire } from 'node:module'; import { build } from 'esbuild'; import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { POSTS } from './posts.js';
const { chromium } = createRequire(import.meta.url)('playwright'), [, , ziel, art, nur] = process.argv, probe = art === 'probe', B = +(process.env.BREITE || (probe ? 360 : 720)); mkdirSync(ziel, { recursive: true });
await build({ entryPoints: ['video/januar/szene.js'], bundle: true, format: 'iife', outfile: `${ziel}/szene.js`, logLevel: 'error', loader: { '.jpg': 'dataurl' } }); const f = (p) => `data:font/woff2;base64,${readFileSync(`node_modules/${p}`).toString('base64')}`;
writeFileSync(`${ziel}/szene.html`, `<!doctype html><meta charset=utf8><style>@font-face{font-family:Titel;src:url(${f('@fontsource/bagel-fat-one/files/bagel-fat-one-latin-400-normal.woff2')})}@font-face{font-family:Lese;font-weight:200 800;src:url(${f('@fontsource-variable/atkinson-hyperlegible-next/files/atkinson-hyperlegible-next-latin-wght-normal.woff2')})}html,body{margin:0;height:100%}canvas{display:block;width:100vw;height:100vh}</style><canvas id=c></canvas><script src=szene.js></script>`);
const offen = Object.entries(POSTS).filter(([id]) => !nur || nur.split(',').includes(id)).flatMap(([id, p]) => p.shots.map((e, i) => ({ id, i, e, p, n: Math.round(e.bis * 25) - Math.round(e.von * 25) }))); if (!probe) offen.sort((a, b) => b.n - a.n);
const los = async (nr) => {
  let b, p; const auf = async () => { await b?.close(); b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); p = await b.newPage({ viewport: { width: B, height: B * 16 / 9 } }); p.setDefaultTimeout(0); p.on('pageerror', (x) => console.log('!!', x.stack.slice(0, 500))); await p.addInitScript(() => { globalThis.requestAnimationFrame = () => 0; }); await p.goto(`file://${ziel}/szene.html`); await p.evaluate(() => window.bilderDa()); };
  await auf(); while (offen.length) {
    const { id, i, e, p: post, n } = offen.shift(), erst = Math.round(e.von * 25), t0 = Date.now(); mkdirSync(`${ziel}/${id}`, { recursive: true });
    // Proben: kurz nach jedem Text und in der Mitte
    const z = process.env.ZEITEN ? process.env.ZEITEN.split(',').map(Number).filter((t) => t >= e.von && t < e.bis).map((t) => Math.round(t * 25) - erst) : probe ? [...new Set([...(post.text || []).map((x) => (x.a + Math.min(x.e, e.bis)) / 2 + 0.2), ...(post.extra || []).map((x) => x.a + 2), (e.von + e.bis) / 2].filter((t) => t >= e.von && t < e.bis - 0.04).map((t) => Math.round(t * 25) - erst))].sort((a, c) => a - c) : [...Array(n).keys()].filter((k) => !existsSync(`${ziel}/${id}/${String(erst + k).padStart(5, '0')}.jpg`));
    if (!z.length) continue; try { await p.evaluate(([a, c]) => window.stell(a, c), [id, i]); for (const k of z) writeFileSync(`${ziel}/${id}/${String(erst + k).padStart(5, '0')}.jpg`, Buffer.from((await p.evaluate(([k, v]) => window.schuss(k, v), [k, probe])).split(',')[1], 'base64')); } catch (x) { console.log('!!', id, i, x.message.slice(0, 400)); await auf(); }
    console.log(id, i, z.length, 'Bilder', ((Date.now() - t0) / z.length / 1000).toFixed(2));
  } await b.close();
};
await Promise.all([0, 1, 2, 3].map(los));
