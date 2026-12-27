import { build } from 'esbuild';
import { deflateSync } from 'node:zlib';
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync } from 'node:fs';

const font = (p) => `data:font/woff2;base64,${readFileSync(new URL(`node_modules/${p}`, import.meta.url)).toString('base64')}`;
const F = {
  FONT_TITLE: '@fontsource/bagel-fat-one/files/bagel-fat-one-latin-400-normal.woff2',
  FONT_TEXT: '@fontsource-variable/atkinson-hyperlegible-next/files/atkinson-hyperlegible-next-latin-wght-normal.woff2',
  FONT_TEXT_EXT: '@fontsource-variable/atkinson-hyperlegible-next/files/atkinson-hyperlegible-next-latin-ext-wght-normal.woff2',
};
const { outputFiles } = await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', target: 'es2022', write: false, legalComments: 'inline', charset: 'utf8' });
const js = outputFiles[0].text.replaceAll('</script', '<\\/script');
let css = readFileSync('src/style.css', 'utf8');
for (const [k, p] of Object.entries(F)) css = css.replace(`url(${k})`, `url(${font(p)})`);
let html = readFileSync('src/index.html', 'utf8');
html = html.replace('/*CSS*/', () => css).replace('/*JS*/', () => js);
mkdirSync('dist', { recursive: true });
writeFileSync('dist/index.html', html);
// Fassung für claude.ai: dieselbe Seite ohne Verweise auf Dateien daneben
mkdirSync('dist/artifact', { recursive: true });
// Nur dort liegt die amtliche Diagnosenliste (ICD-10-GM 2024, BfArM) unverändert bei: Code und Titel, gepackt.
const icd = readFileSync(new URL('node_modules/icd10-gm/data/icd10gm2024syst_kodes.txt', import.meta.url), 'utf8').trim().split('\n').map((z) => z.split(';')).map((s) => `${s[6]}|${s[8]}`).join('\n');
const beilage = `<script type="application/octet-stream" id="icd">${deflateSync(icd, { level: 9 }).toString('base64')}</script>`;
const kopie = html.replace(/<link rel="(?:manifest|icon|apple-touch-icon)"[^>]*>\n/g, '');
const i = kopie.lastIndexOf('<script>');
if (i < 0) throw new Error('Kein Platz für die Beilage gefunden');
writeFileSync('dist/artifact/index.html', kopie.slice(0, i) + beilage + kopie.slice(i));
for (const f of ['manifest.webmanifest', 'sw.js', 'icon-192.png', 'icon-512.png']) if (existsSync(`static/${f}`)) copyFileSync(`static/${f}`, `dist/${f}`);
console.log(`dist/index.html ${(html.length / 1024).toFixed(0)} KB`);
