import { build } from 'esbuild';
import { sprachPlugin } from './sprachen/werkzeug.mjs';
import { deflateSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';

const font = (p) => `data:font/woff2;base64,${readFileSync(new URL(`node_modules/${p}`, import.meta.url)).toString('base64')}`;
const F = {
  FONT_TITLE: '@fontsource/bagel-fat-one/files/bagel-fat-one-latin-400-normal.woff2',
  FONT_TITLE_EXT: '../schrift/titel-tuerkisch.woff2',
  FONT_TEXT: '@fontsource-variable/atkinson-hyperlegible-next/files/atkinson-hyperlegible-next-latin-wght-normal.woff2',
  FONT_TEXT_EXT: '@fontsource-variable/atkinson-hyperlegible-next/files/atkinson-hyperlegible-next-latin-ext-wght-normal.woff2',
};
const SPRACHEN = ['en', 'tr'], { plugin, nr } = sprachPlugin(SPRACHEN);
const { outputFiles } = await build({ plugins: [plugin], define: { __SPRACHEN__: JSON.stringify(['de', ...SPRACHEN]) }, entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', target: 'es2022', write: false, legalComments: 'inline', charset: 'utf8' });
const js = outputFiles[0].text.replaceAll('</script', '<\\/script');
let css = readFileSync('src/style.css', 'utf8');
for (const [k, p] of Object.entries(F)) css = css.replace(`url(${k})`, `url(${font(p)})`);
let html = readFileSync('src/index.html', 'utf8');
html = html.replace('/*CSS*/', () => css).replace('/*JS*/', () => js);
mkdirSync('dist', { recursive: true });
writeFileSync('dist/index.html', html);
// Fassung für claude.ai: dieselbe Seite ohne Verweise auf Dateien daneben
mkdirSync('dist/artifact', { recursive: true });
// Hier und in docs liegt die amtliche Diagnosenliste (ICD-10-GM 2024, BfArM) unverändert bei: Code und Titel, gepackt.
const icd = readFileSync(new URL('node_modules/icd10-gm/data/icd10gm2024syst_kodes.txt', import.meta.url), 'utf8').trim().split('\n').map((z) => z.split(';')).map((s) => `${s[6]}|${s[8]}`).join('\n');
const beilage = `<script type="application/octet-stream" id="icd">${deflateSync(icd, { level: 9 }).toString('base64')}</script>`;
const kopie = html.replace(/<link rel="(?:manifest|icon|apple-touch-icon)"[^>]*>\n/g, '');
const i = kopie.lastIndexOf('<script>');
if (i < 0) throw new Error('Kein Platz für die Beilage gefunden');
writeFileSync('dist/artifact/index.html', kopie.slice(0, i) + beilage + kopie.slice(i));
// Fassung für GitHub Pages: zum Installieren, mit Liste, ohne Suchmaschinen
const j = html.lastIndexOf('<script>'), seite = (html.slice(0, j) + beilage + html.slice(j)).replace(/<meta name="claude:search"[^>]*>\n/, '<meta name="description" content="Ein ruhiger Ort mit jemandem zum Anlehnen.">\n<meta name="robots" content="noindex">\n<meta property="og:title" content="Lean On">\n<meta property="og:description" content="Ein ruhiger Ort mit jemandem zum Anlehnen.">\n<meta property="og:image" content="https://beki-byte.github.io/Ubiclaudi/icon-512.png">\n');
if (seite.includes('claude:search')) throw new Error('Suchtext steht noch in der öffentlichen Fassung');
mkdirSync('docs', { recursive: true });
writeFileSync('docs/index.html', seite); writeFileSync('docs/.nojekyll', '');
for (const [ziel, inhalt] of [['dist', html], ['docs', seite]]) {
  for (const f of ['manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png']) copyFileSync(`static/${f}`, `${ziel}/${f}`);
  writeFileSync(`${ziel}/sw.js`, readFileSync('static/sw.js', 'utf8').replace('FASSUNG', createHash('sha256').update(inhalt).digest('hex').slice(0, 10)));
}
console.log(`dist/index.html ${(html.length / 1024).toFixed(0)} KB, ${nr.size} Texte, Sprachen: de ${SPRACHEN.join(' ')}`);
