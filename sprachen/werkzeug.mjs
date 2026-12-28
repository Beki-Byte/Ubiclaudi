// Findet deutsche Texte im Quelltext und tauscht sie beim Bauen gegen _t(…). Der Quelltext selbst bleibt deutsch.
import { parse } from 'acorn';
import { full, ancestor } from 'acorn-walk';
import { readFileSync, readdirSync, existsSync } from 'node:fs';

export const DATEIEN = ['src', 'src/rooms', 'src/world'].flatMap((d) => readdirSync(d).filter((f) => f.endsWith('.js')).map((f) => `${d}/${f}`)).filter((f) => f !== 'src/sprache.js');
export const schluessel = (n) => (n.type === 'Literal' ? n.value : n.quasis.map((q, i) => q.value.cooked + (i < n.expressions.length ? `{${i}}` : '')).join(''));
export function texte(code) {
  const l = [], baum = parse(code, { ecmaVersion: 2024, sourceType: 'module' });
  ancestor(baum, {
    Literal(n, _, a) { if (typeof n.value !== 'string') return; const p = a.at(-2); if (/^(Import|Export)/.test(p.type) || (p.type === 'Property' && p.key === n && !p.computed)) return; l.push(n); },
    TemplateLiteral(n, _, a) { if (a.at(-2).type !== 'TaggedTemplateExpression') l.push(n); },
  });
  return l;
}
export const laden = (s) => (existsSync(`sprachen/${s}.json`) ? JSON.parse(readFileSync(`sprachen/${s}.json`, 'utf8')) : {});
const KURZ = JSON.parse(readFileSync('sprachen/kurz.json', 'utf8')), ALLE_KURZEN = new Set(Object.values(KURZ).flat());
// Kurze Wörter sind im Code oft zugleich Kennungen. Sie gelten nur in den Dateien, die kurz.json nennt.
export const giltIn = (datei, k) => !ALLE_KURZEN.has(k) || !!KURZ[datei]?.includes(k);
export function sammeln(sprachen) {
  const nr = new Map();
  for (const f of DATEIEN) for (const n of texte(readFileSync(f, 'utf8'))) { const k = schluessel(n); if (!nr.has(k) && giltIn(f, k) && sprachen.some((s) => k in s)) nr.set(k, nr.size); }
  return nr;
}
export function tauschen(code, bekannt) {
  const alle = texte(code).filter((n) => bekannt.has(schluessel(n))); if (!alle.length) return null;
  const um = (a, b) => { let s = '', i = a; for (const n of alle.filter((n) => n.start >= a && n.end <= b).sort((x, y) => x.start - y.start || y.end - x.end)) { if (n.start < i) continue; s += code.slice(i, n.start); const k = bekannt.get(schluessel(n)); s += n.type === 'Literal' ? `_t(${k})` : `_t(${[k, ...n.expressions.map((e) => `(${innen(e.start, e.end)})`)].join(',')})`; i = n.end; } return s + code.slice(i, b); };
  const innen = (a, b) => um(a, b);
  return um(0, code.length);
}

// esbuild: hängt die Sprachen an und tauscht die Texte
export function sprachPlugin(namen) {
  const buch = Object.fromEntries(namen.map((n) => [n, laden(n)])), nr = sammeln(Object.values(buch)), wurzel = process.cwd();
  return { nr, plugin: { name: 'sprachen', setup(b) {
    b.onResolve({ filter: /^sprachen:/ }, (a) => ({ path: a.path, namespace: 'sprachen' }));
    b.onLoad({ filter: /.*/, namespace: 'sprachen' }, () => ({ resolveDir: wurzel, contents: `import { sprache, fuellen } from './src/sprache.js';
const T = ${JSON.stringify({ de: [...nr.keys()], ...Object.fromEntries(namen.map((n) => [n, [...nr.keys()].map((k) => buch[n][k] ?? 0)])) })};
const A = T[sprache] || T.de;
export const _t = (i, ...a) => fuellen(A[i] || T.de[i], a);` }));
    b.onLoad({ filter: /src\/.*\.js$/ }, (a) => {
      const datei = a.path.slice(wurzel.length + 1), code = readFileSync(a.path, 'utf8'); if (!DATEIEN.includes(datei)) return;
      const neu = tauschen(code, new Map([...nr].filter(([k]) => giltIn(datei, k)))); return { contents: neu ? `import { _t } from 'sprachen:alle';\n${neu}` : code, loader: 'js' };
    });
  } } };
}
