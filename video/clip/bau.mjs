// Baut einen Clip: node video/clip/bau.mjs <Name aus clips.json> <Zielordner> [Zeiten für Standbilder, z. B. 0,1.5,4]
import { createRequire } from 'node:module';
import { build } from 'esbuild';
import { createServer } from 'node:http';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const { chromium } = createRequire(import.meta.url)('playwright'), FPS = 25;
const [name, ziel, zeiten] = process.argv.slice(2), clip = JSON.parse(readFileSync(new URL('./clips.json', import.meta.url)))[name]; if (!clip) throw new Error(`Clip ${name} steht nicht in clips.json`);
mkdirSync(`${ziel}/bilder`, { recursive: true }); await build({ entryPoints: ['video/clip/szene.js'], bundle: true, format: 'iife', outfile: `${ziel}/szene.js`, logLevel: 'error' });
execFileSync('python3', ['-c', 'import sys;from fontTools.ttLib import TTFont;f=TTFont(sys.argv[1]);f.flavor=None;f.save(sys.argv[2])', 'node_modules/@fontsource/bagel-fat-one/files/bagel-fat-one-latin-400-normal.woff2', `${ziel}/schrift.ttf`]);
writeFileSync(`${ziel}/szene.html`, '<!doctype html><meta charset=utf8><canvas id=c></canvas><script src="szene.js"></script>');
const srv = createServer((q, a) => { try { const d = readFileSync(`${ziel}${q.url}`); a.writeHead(200, { 'content-type': q.url.endsWith('html') ? 'text/html' : q.url.endsWith('js') ? 'text/javascript' : 'font/ttf' }); a.end(d); } catch { a.writeHead(404); a.end(); } }); await new Promise((f) => srv.listen(0, f));
const alle = zeiten ? zeiten.split(',').map((t) => Math.round(t * FPS)) : [...Array(clip.dauer * FPS).keys()], t0 = Date.now();
await Promise.all([0, 1, 2, 3].map(async (k) => {
  const l = alle.filter((_, i) => i % 4 === k); if (!l.length) return; const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage(); p.setDefaultTimeout(0); p.on('pageerror', (x) => console.log('!!', x.stack.slice(0, 600))); p.on('console', (m) => m.type() === 'error' && console.log('!', m.text().slice(0, 500)));
  await p.goto(`http://localhost:${srv.address().port}/szene.html`); await p.evaluate((c) => window.bereit(c), clip); for (const i of l) writeFileSync(`${ziel}/bilder/${String(i).padStart(4, '0')}.jpg`, Buffer.from((await p.evaluate((t) => window.schuss(t), i / FPS)).split(',')[1], 'base64')); await b.close();
})); srv.close(); console.log(alle.length, 'Bilder', ((Date.now() - t0) / 1000).toFixed(0), 's');
if (!zeiten) { execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', `${FPS}`, '-i', `${ziel}/bilder/%04d.jpg`, '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', `${ziel}/${name}.mp4`]); console.log(`${ziel}/${name}.mp4`); }
