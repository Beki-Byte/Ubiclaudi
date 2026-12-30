// Setzt den Text auf die Bilder eines Wisch-Posts: node video/januar/karussell.mjs <id> <Ziel> <Bild 1> <Bild 2> …
import { createRequire } from 'node:module'; import { readFileSync, mkdirSync } from 'node:fs'; import { extname } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const [id, ziel, ...bilder] = process.argv.slice(2), W = new URL('../../', import.meta.url).pathname;
// art: H = der Hund sagt es (Blase), E = er (Hmm.), T = Text ohne Sprecher
const TEXTE = {
  '01-03': [
    { art: 'H', en: 'Don’t ask what’s wrong.', de: 'Frag nicht, was los ist.' }, { art: 'E', en: 'Hmm.' }, { art: 'H', en: 'Don’t you ever get up?', de: 'Stehst du eigentlich nie auf?' }, { art: 'E', en: 'Hmm.' }, { art: 'H', en: 'Good.', de: 'Gut.' },
    null, null, null, { art: 'H', en: 'Thank you.', de: 'Danke.' }, { art: 'T', en: 'He doesn’t ask.<br>He stays.', de: 'Er fragt nicht. Er bleibt.' }],
};
const T = TEXTE[id]; if (!T || T.length !== bilder.length) throw new Error(`Für ${id} braucht es ${T?.length} Bilder, es sind ${bilder.length}.`);
const b64 = (f) => readFileSync(f).toString('base64'), schrift = (n, f, g = 400) => `@font-face{font-family:${n};font-weight:${g};src:url(data:font/woff2;base64,${b64(W + 'node_modules/' + f)}) format('woff2')}`;
const css = `${schrift('Titel', '@fontsource/bagel-fat-one/files/bagel-fat-one-latin-400-normal.woff2')}${schrift('Lese', '@fontsource-variable/atkinson-hyperlegible-next/files/atkinson-hyperlegible-next-latin-wght-normal.woff2', '200 800')}
*{margin:0;box-sizing:border-box}body{width:1080px;height:1350px;overflow:hidden;position:relative}img{width:1080px;height:1350px;object-fit:cover;display:block}
.H{position:absolute;left:70px;top:96px;width:max-content;max-width:620px;text-wrap:balance;padding:38px 54px 40px;background:#f8ecd6;color:#2a2126;border-radius:56px;font:700 74px/1.12 Lese;box-shadow:0 10px 34px #0005}
.H:after{content:'';position:absolute;left:104px;bottom:-62px;width:74px;height:64px;background:#f8ecd6;clip-path:polygon(0 0,100% 0,38% 100%)}
.H small{display:block;font:700 40px/1.2 Lese;color:#6d5a55;margin-top:14px}
.E,.T{position:absolute;left:0;right:0;text-align:center;font-family:Titel;color:#fdf3dd;-webkit-text-stroke:22px #2a1d1c;paint-order:stroke fill;filter:drop-shadow(0 8px 18px #0006)}
.E{top:150px;left:190px;font-size:210px;line-height:1;color:#efae4c;transform:rotate(-3deg)}.T{top:96px;font-size:116px;line-height:1.08}
.T small{display:block;font:700 46px/1.2 Lese;-webkit-text-stroke:10px #2a1d1c;margin-top:20px}`;
mkdirSync(ziel, { recursive: true }); const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
for (const [i, f] of bilder.entries()) {
  const t = T[i], typ = extname(f) === '.png' ? 'png' : 'jpeg';
  await p.setContent(`<style>${css}</style><img src="data:image/${typ};base64,${b64(f)}">${t ? `<div class="${t.art}">${t.en}${t.de ? `<small>${t.de}</small>` : ''}</div>` : ''}`); await p.evaluate(async () => { await document.fonts.ready; await document.querySelector('img').decode(); });
  await p.screenshot({ path: `${ziel}/${String(i + 1).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 93 });
}
await b.close();
