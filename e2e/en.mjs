// Dieselben Klickwege auf Englisch: tauscht die deutschen Beschriftungen in run.mjs über das Wörterbuch.
import { readFileSync, writeFileSync } from 'node:fs';
import { laden, schluessel, tauschen, texte } from '../sprachen/werkzeug.mjs';
const en = laden('en');
// Was im Test nur ein Teil eines Satzes ist
const TEILE = JSON.parse(readFileSync('e2e/en.json', 'utf8'));
let code = readFileSync('e2e/run.mjs', 'utf8').replaceAll("locale: 'de-DE'", "locale: 'en-US'");
for (const [a, b] of Object.entries(TEILE.muster)) { if (!code.includes(a)) throw new Error(`Muster fehlt: ${a}`); code = code.replaceAll(a, b); }
const buch = { ...en, ...TEILE.saetze }, liste = [], nr = new Map();
for (const n of texte(code)) { const k = schluessel(n); if (k in buch && !TEILE.lassen.includes(k) && !nr.has(k)) { nr.set(k, liste.length); liste.push(buch[k]); } }
if (process.argv.includes('--rest')) { console.log([...new Set(texte(code).map(schluessel).filter((k) => !nr.has(k) && /[äöüßÄÖÜ„]|^[A-Z][a-zäöüß]+/.test(k)))].join('\n')); process.exit(0); }
// Feste Texte direkt einsetzen, denn manche Stücke laufen im Browser und kennen _t nicht
code = tauschen(code, nr).replace(/\b_t\((\d+)\)/g, (m, i) => JSON.stringify(liste[i]));
writeFileSync('e2e/run-en.mjs', `const _t = (i, ...a) => ${JSON.stringify(liste)}[i].replace(/\\{(\\d)\\}/g, (m, j) => a[j]);\n${code}`);
if (!process.argv.includes('--nur-bauen')) await import('./run-en.mjs');
