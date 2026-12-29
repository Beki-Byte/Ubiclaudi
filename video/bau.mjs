// Baut ein Video: [FOLGE=streuner] node video/bau.mjs <Zielordner> [probe] [Einstellungen] [Zeiten für Proben]; BIS=5 rechnet nur die ersten fünf Bilder
import { createRequire } from 'node:module';
import { build } from 'esbuild';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const ordner = process.env.FOLGE ? `video/${process.env.FOLGE}` : 'video', { DREH } = await import(new URL(`../${ordner}/drehbuch.js`, import.meta.url)), zeiten = process.argv[5]?.split(',').map(Number);
const ziel = process.argv[2], probe = process.argv[3] === 'probe', nur = process.argv[4]?.split(','); mkdirSync(ziel, { recursive: true });
await build({ entryPoints: [`${ordner}/szene.js`], bundle: true, format: 'iife', outfile: `${ziel}/szene.js`, logLevel: 'error' });
const f = (p) => `data:font/woff2;base64,${readFileSync(`node_modules/${p}`).toString('base64')}`;
writeFileSync(`${ziel}/szene.html`, `<!doctype html><meta charset=utf8><style>@font-face{font-family:Titel;src:url(${f('@fontsource/bagel-fat-one/files/bagel-fat-one-latin-400-normal.woff2')})}@font-face{font-family:Lese;font-weight:200 800;src:url(${f('@fontsource-variable/atkinson-hyperlegible-next/files/atkinson-hyperlegible-next-latin-wght-normal.woff2')})}html,body{margin:0;height:100%}canvas{width:100%;height:100%;display:block}</style><canvas id=c></canvas><script src="szene.js"></script>`);
// Jede Einstellung bekommt ihren eigenen Browser (sonst rechnet nur ein Kern), höchstens vier zugleich, die längsten zuerst
const offen = Object.entries(DREH.bilder).filter(([n]) => !nur || nur.includes(n)).sort(([, x], [, y]) => (y.bis - y.von) - (x.bis - x.von));
const dreh = async ([name, e]) => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: +(process.env.BREITE || 720), height: +(process.env.BREITE || 720) * 16 / 9 } }); p.setDefaultTimeout(0); p.on('pageerror', (x) => console.log('!!', name, x.stack.slice(0, 500)));
  await p.addInitScript(() => { globalThis.requestAnimationFrame = () => 0; }); await p.goto(`file://${ziel}/szene.html`); const a = await p.evaluate((n) => window.bereit(n), name); if (probe) console.log(name, JSON.stringify(a));
  const erst = Math.round(e.von * 25), n = Math.round(e.bis * 25) - erst, t0 = Date.now();
  const l = probe && zeiten ? zeiten.filter((t) => t >= e.von && t < e.bis).map((t) => Math.round(t * 25) - erst) : probe ? DREH.text.filter((x) => x.von >= e.von && x.von < e.bis).filter((_, i, q) => i === 0 || i === q.length - 1 || q[i].wer === 'er').slice(0, 2).map((x) => Math.round((x.von + 0.95) * 25) - erst) : [...Array(Math.min(n, +(process.env.BIS || n))).keys()];
  for (const i of l) writeFileSync(`${ziel}/${probe ? `p-${name}-${i}` : String(erst + i).padStart(5, '0')}.jpg`, Buffer.from((await p.evaluate(([k, v]) => window.schuss(k, v), [i, probe])).split(',')[1], 'base64'));
  console.log(name, l.length, 'Bilder', ((Date.now() - t0) / l.length / 1000).toFixed(2), 's je Bild'); await b.close();
};
await Promise.all(Array.from({ length: Math.min(4, offen.length) }, async () => { while (offen.length) await dreh(offen.shift()); }));
