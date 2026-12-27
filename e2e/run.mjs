// Klickt die ganze Seite durch: node e2e/run.mjs [Bilderordner]
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
const out = resolve(process.argv[2] || 'node_modules/.bilder');
mkdirSync(out, { recursive: true });
const url = `file://${resolve('dist/index.html')}#probe`;
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const problems = [];
const only = process.env.NUR;

async function open(name, opts) {
  const c = await b.newContext({ locale: 'de-DE', timezoneId: 'Europe/Berlin', deviceScaleFactor: 1, ...opts });
  const p = await c.newPage();
  // Ohne Grafikkarte ist jedes Bild teuer: im Test nur etwa 11 Bilder pro Sekunde
  await p.addInitScript(() => { globalThis.requestAnimationFrame = (f) => setTimeout(() => f(performance.now()), 90); globalThis.cancelAnimationFrame = clearTimeout; });
  p.setDefaultTimeout(45000);
  p.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver|swiftshader|Automatic fallback|ERR_FILE_NOT_FOUND|manifest/i.test(m.text())) problems.push(`${name}: ${m.text().slice(0, 300)}`); });
  p.on('console', (m) => /Context (Lost|Restored)/.test(m.text()) && problems.push(`${name}: ${m.text()}`));
  p.on('pageerror', (e) => problems.push(`${name}: ${e.stack.slice(0, 400)}`));
  await p.goto(url);
  await p.waitForFunction(() => globalThis.__app?.world && !document.querySelector('.laden'));
  // Im Test rechnet die Grafik auf dem Prozessor: Bilder bei Bedarf statt am laufenden Band
  p.shot = async (n) => { await p.waitForTimeout(450); await p.evaluate(() => { for (let i = 0; i < 7; i++) __app.world.renderOnce?.(0.6); }); const png = await p.screenshot({ path: `${out}/${name}-${n}.png`, timeout: 90000 }); if (png.length < 60000 && !/still/.test(n)) problems.push(`${name}/${n}: Bild wirkt leer`); await p.check(n); };
  p.check = async (n) => {
    const r = await p.evaluate(() => {
      const bad = [], W = innerWidth, vis = (e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden';
      if (document.documentElement.scrollWidth > W + 1) bad.push(`Seite breiter als Bildschirm: ${document.documentElement.scrollWidth}`);
      for (const e of document.querySelectorAll('#app button,#app a,#app input,#app textarea,#app summary')) {
        if (!vis(e)) continue;
        const q = e.getBoundingClientRect(), t = (e.getAttribute('aria-label') || e.textContent || e.labels?.[0]?.textContent || '').trim();
        if (!t) bad.push(`ohne Namen: ${e.outerHTML.slice(0, 90)}`);
        if (q.height < 43.5 && !(e.tagName === 'A' && !e.className) && !e.classList.contains('tag')) bad.push(`zu klein ${Math.round(q.width)}x${Math.round(q.height)}: ${t}`);
        if (q.left < -1 || q.right > W + 1) bad.push(`ragt raus: ${t}`);
        if (e.scrollWidth > e.clientWidth + 2 && e.tagName === 'BUTTON') bad.push(`Text zu breit: ${t}`);
      }
      return bad;
    });
    for (const x of r) problems.push(`${name}/${n}: ${x}`);
  };
  p.tap = (t) => p.getByRole('button', { name: t, exact: true }).first().click();
  p.home = () => p.getByRole('heading', { name: /Was brauchst du/ }).waitFor();
  return p;
}
async function onboard(p, shots) {
  if (shots) await p.shot('00-anfang');
  await p.tap('Näher rangehen'); await p.getByLabel('Sein Name').fill('Brumm'); if (shots) await p.shot('01-name');
  await p.tap('So heißt er'); await p.getByRole('radio', { name: 'moosgrün' }).click(); await p.getByLabel('Dein Name').fill('Kim'); if (shots) await p.shot('02-mantel');
  await p.tap('Einziehen'); if (shots) await p.shot('03-gut'); await p.tap('Ankommen'); await p.home();
}
const seed = (p) => p.evaluate(() => {
  const s = __app.store, D = 864e5, now = Date.now(); let r = 7; const R = () => (r = (r * 16807) % 2147483647) / 2147483647;
  for (let i = 32; i > 0; i--) {
    const t = now - i * D; if (R() < 0.15) continue;
    s.add('visit', { t }); const x = Math.sin(i / 3) * 0.7 + (R() - 0.5) * 0.5;
    s.add('mood', { t, x: Math.max(-1, Math.min(1, x)), y: R() * 2 - 1, words: ['ruhig'], note: i % 5 ? '' : 'Ein ganz normaler Tag.' });
    if (R() < 0.5) s.add('moment', { t: t + 1000, text: `Der Kakao war genau richtig (${i}).`, hue: i % 6 });
    if (x > 0 || R() < 0.2) s.add('need', { t, need: 'draussen' });
    if (i < 13) s.add('sleep', { t, bed: ['22:10', '22:45', '23:20', '21:55'][i % 4], wake: ['06:30', '07:10', '08:45'][i % 3], feel: 1 + (i % 5) });
    s.add('dream', { t, n: 33 - i });
    if (R() < 0.6) s.add('use', { t, tool: ['atmen', 'bewegen', 'licht'][i % 3], before: 0, after: R() < 0.7 ? 1 : 0 });
  }
  s.add('worry', { t: now - D, text: 'Ob ich das alles schaffe', step: 'Eine Seite anfangen', due: now - 1000, state: 'offen' });
  s.add('worry', { t: now - D, text: 'Der Streit von neulich', step: '', due: 0, state: 'offen' });
  __app.applyAll(); __app.home();
});
const flows = {
  async handy() {
    const p = await open('handy', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    await onboard(p, true); await p.shot('04-start');
    // Wetter
    await p.getByRole('button', { name: /dein Wetter/ }).click();
    const pad = p.getByRole('application'); const q = await pad.boundingBox(); await p.mouse.click(q.x + q.width * 0.2, q.y + q.height * 0.75);
    await p.locator('.wort').first().click(); await p.shot('05-wetter'); await p.tap('So ist es'); await p.shot('06-vorschlag');
    assert.equal(await p.evaluate(() => __app.store.all('mood').length), 1);
    await p.tap('Was anderes'); await p.tap('Nein, das reicht'); await p.home(); await p.shot('07-start-trueb');
    // Abgeben
    await p.tap('Abgeben'); await p.getByRole('textbox').fill('Dass ich etwas vergessen habe'); await p.shot('08-abgeben'); await p.tap('Weiter'); await p.tap('Ja, etwas Kleines');
    await p.getByRole('textbox').last().fill('Liste schreiben'); await p.tap('Weiter'); await p.shot('09-wann'); await p.tap('In einer Woche'); await p.shot('10-hm'); await p.tap('leichter'); await p.home();
    assert.equal(await p.evaluate(() => __app.store.all('use').at(-1).d.after), 1);
    // Lichtblick
    await p.tap('Lichtblick'); await p.getByRole('textbox').fill('Sonne auf dem Küchentisch'); await p.shot('11-licht'); await p.tap('In sein Fell stecken'); await p.shot('12-steckt'); await p.tap('gleich'); await p.home();
    // Neu laden: alles noch da
    await p.reload(); await p.waitForFunction(() => globalThis.__app?.world && !document.querySelector('.laden')); await p.home();
    assert.deepEqual(await p.evaluate(() => ['worry', 'moment', 'mood'].map((k) => __app.store.all(k).length)), [1, 1, 1]);
    // Schloss
    await p.getByRole('button', { name: 'Einstellungen' }).click(); await p.shot('13-mehr');
    await p.getByLabel('Schlosswort', { exact: true }).fill('steppengras'); await p.getByLabel('Schlosswort wiederholen').fill('steppengras'); await p.tap('Abschließen'); await p.getByText('Jetzt zusperren').waitFor();
    assert.ok(!(await p.evaluate(() => JSON.stringify({ ...localStorage }))).includes('Küchentisch'), 'verschlüsselt');
    await p.tap('Jetzt zusperren'); await p.getByLabel('Schlosswort').fill('falsch!'); await p.tap('Aufschließen'); await p.getByText('Das war es nicht').waitFor(); await p.shot('14-schloss');
    await p.reload(); await p.waitForFunction(() => globalThis.__app?.world && !document.querySelector('.laden')); await p.getByLabel('Schlosswort').fill('steppengras'); await p.keyboard.press('Enter'); await p.home();
    assert.equal(await p.evaluate(() => __app.store.all('moment')[0].d.text), 'Sonne auf dem Küchentisch');
  },
  async raeume1() {
    const p = await open('raum', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    await onboard(p); await seed(p); await p.shot('20-start-voll');
    await p.tap('Ansehen'); await p.shot('21-zurueck'); await p.tap('Erledigt'); await p.getByLabel('Schließen').click(); await p.home();
    await p.tap('Anlehnen'); await p.shot('22-anlehnen'); await p.getByRole('radio', { name: 'Mit dem Finger' }).click(); await p.tap('Los');
    // Ruhiges Drücken: 2 s ein, 2 s aus
    for (let i = 0; i < 6; i++) { await p.keyboard.down('Space'); await p.waitForTimeout(1500); await p.keyboard.up('Space'); await p.waitForTimeout(1700); }
    await p.waitForFunction(() => /er wird langsamer|führt er|schon ruhig/i.test(document.querySelector('.dazu')?.textContent)); await p.shot('23-atmen');
    await p.waitForTimeout(3000); await p.tap('Genug'); await p.getByText('Und jetzt?').waitFor(); await p.shot('24-atmen-ende'); await p.tap('leichter'); await p.home();
    await p.tap('Bewegen'); await p.shot('25-bewegen'); await p.locator('.gang').first().click(); await p.waitForTimeout(4500); await p.shot('26-uebung'); await p.tap('Pause'); await p.tap('Nächste'); await p.tap('Aufhören');
    await p.getByLabel('Schließen').click(); await p.home();
  },
  async raeume2() {
    const p = await open('raum', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    await onboard(p); await seed(p);
    await p.tap('Schlafen'); await p.shot('27-schlafen'); await p.getByRole('button', { name: /Kopfkino/ }).click(); await p.waitForTimeout(5000); await p.shot('28-mischen'); await p.keyboard.press('Escape');
    await p.getByRole('button', { name: /Schwer werden/ }).click(); await p.waitForTimeout(9000); await p.shot('29-koerper'); await p.tap('Aufhören');
    await p.getByRole('button', { name: /Nur sein Atem/ }).click(); await p.shot('30-klang'); await p.tap('Aufhören');
    await p.getByRole('button', { name: /Morgen auf Papier/ }).click(); await p.getByRole('textbox').fill('Tasche packen\nFlasche füllen'); await p.tap('Er passt darauf auf');
    await p.getByRole('button', { name: 'Letzte Nacht eintragen' }).click(); await p.getByRole('radio', { name: 'müde' }).click(); await p.shot('31-nacht'); await p.tap('Eintragen'); await p.home();
    await p.tap('In Ruhe arbeiten'); await p.shot('32-arbeiten'); await p.tap('Anfangen'); await p.waitForTimeout(1200); await p.shot('33-lauf'); await p.tap('Beenden'); await p.getByLabel('Schließen').click(); await p.home();
  },
  async raeume3() {
    const p = await open('raum', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    await onboard(p); await seed(p);
    await p.tap('Zu viel gerade'); await p.waitForTimeout(800); await p.shot('34-viel'); await p.tap('Weiter'); await p.waitForTimeout(2500); await p.shot('35-viel-atem'); await p.tap('Weiter'); await p.shot('36-sinne');
    for (let k = 5; k > 0; k--) { await p.waitForFunction((k) => document.querySelector('.ansage').textContent.startsWith(String(k)), k); for (const x of await p.locator('.sinne button').all()) await x.click(); }
    await p.getByText('Es wird schon leiser.').waitFor(); await p.shot('37-leiser');
    await p.tap('Unauffällig'); await p.waitForTimeout(500); await p.screenshot({ path: `${out}/raum-38-still.png` }); await p.keyboard.press('Escape');
    await p.tap('Menschen erreichen'); await p.shot('39-hilfe'); await p.getByLabel('Ein Satz an dich selbst').fill('Das geht vorbei.'); await p.tap('Zettel merken'); await p.home();
  },
  async raeume4() {
    const p = await open('raum', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    await onboard(p); await seed(p);
    await p.evaluate(() => __app.go('lager')); await p.shot('40-lager'); await p.getByRole('switch').first().click(); await p.tap('Fertig'); await p.home();
    await p.evaluate(() => __app.go('traum')); await p.shot('41-traum'); await p.tap('Weiterschlafen lassen'); await p.home();
    await p.getByRole('button', { name: 'Rückblick' }).click(); await p.shot('42-rueckblick'); await p.locator('button.tag').last().click(); await p.locator('.inhalt').evaluate((e) => { e.scrollTop = 420; }); await p.waitForTimeout(500); await p.shot('43-rueckblick-2'); await p.locator('.inhalt').evaluate((e) => { e.scrollTop = 1100; }); await p.shot('44-rueckblick-3');
    await p.getByLabel('In deinen Texten suchen').fill('kakao'); assert.ok(await p.locator('ul.liste li', { hasText: 'Kakao' }).count() > 2); await p.getByLabel('Schließen').click(); await p.home();
    await p.evaluate(() => __app.go('klang')); await p.shot('45-klang'); await p.getByLabel('Schließen').click(); await p.home();
    await p.waitForTimeout(3000);
    // Ihn antippen
    const g = await p.evaluate(() => { for (let y = 250; y < 560; y += 14) for (let x = 40; x < 380; x += 14) if (__app.world.pick(x, y)?.what === 'riese') return [x, y]; return null; });
    assert.ok(g, 'antippbar'); 
    // Export und Import
    const n = await p.evaluate(async () => { const s = __app.store, e = JSON.parse(JSON.stringify(s.export())), k = s.all('moment').length; for (const m of s.all('moment')) s.remove(m.id); return [k, e, s.all('moment').length]; });
    assert.ok(n[0] > 3 && n[2] === 0);
  },
  async neu() {
    const p = await open('neu', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    await onboard(p); await seed(p); await p.shot('70-start');
    await p.tap('Kraulen'); await p.waitForTimeout(2500); await p.shot('71-kraulen');
    await p.mouse.move(120, 330); await p.mouse.down();
    for (let k = 0; k < 90; k++) { await p.mouse.move(195 + Math.cos(k / 7) * 110, 330 + Math.sin(k / 5) * 60); await p.waitForTimeout(90); }
    await p.shot('72-kraulen'); await p.mouse.up();
    await p.waitForTimeout(4000); await p.tap('Genug'); await p.getByText('Und jetzt?').waitFor(); await p.tap('leichter'); await p.home();
    await p.tap('Schlafen'); await p.getByRole('button', { name: /Eine Geschichte/ }).click(); await p.shot('73-geschichten'); await p.getByRole('button', { name: /Postboot/ }).click(); await p.waitForTimeout(9000); await p.shot('74-erzaehlt'); await p.tap('Pause'); await p.tap('Aufhören'); await p.getByLabel('Schließen').click(); await p.home();
    await p.tap('Abgeben'); await p.getByRole('textbox').fill('Alle finden mich komisch'); await p.tap('Weiter'); await p.tap('Erst sortieren'); await p.shot('75-sortieren'); await p.getByRole('textbox').fill('Sicher ist, dass einer gelacht hat.'); await p.tap('Weiter'); await p.tap('Weiter');
    await p.getByRole('textbox').fill('Zwei haben sich gefreut, dass ich da war.'); await p.shot('76-satz'); await p.tap('Fertig'); await p.shot('77-beides'); await p.tap('leichter'); await p.home();
    await p.tap('Lichtblick'); await p.tap('Einen Brief an später schreiben'); await p.getByLabel('Dein Brief').fill('Hallo du, gerade schneit es.'); await p.tap('in einem Jahr'); await p.shot('78-brief'); await p.tap('Zukleben'); await p.home();
    await p.evaluate(() => { const s = __app.store; for (const w of s.all('worry')) s.patch(w.id, { state: 'fertig' }); s.patch(s.all('brief')[0].id, { am: Date.now() - 5 }); __app.home(); });
    await p.tap('Öffnen'); await p.shot('79-post'); await p.getByLabel('Schließen').click(); await p.home();
    await p.tap('Bewegen'); await p.getByRole('button', { name: /Kurz raus/ }).click(); await p.shot('80-raus'); await p.tap('Mach ich'); await p.shot('81-bisgleich'); await p.getByLabel('Schließen').click(); await p.home(); await p.tap('Stein hinlegen'); await p.getByLabel('Was war da?').fill('Eine Amsel'); await p.tap('Bin wieder da');
    await p.evaluate(() => { for (let i = 0; i < 26; i++) __app.store.add('stein', { text: '', k: 'x' }); __app.applyStones(); }); await p.waitForTimeout(3000); await p.shot('82-steine'); await p.tap('gleich'); await p.home();
    await p.evaluate(() => __app.go('augen')); await p.waitForTimeout(1500); await p.shot('83-augen'); await p.keyboard.press('Escape');
  },
  async tablet() {
    const p = await open('tablet', { viewport: { width: 1194, height: 834 }, hasTouch: true });
    await onboard(p); await seed(p); await p.shot('50-start'); await p.tap('Lichtblick'); await p.shot('51-licht'); await p.keyboard.press('Escape'); await p.home();
    await p.tap('Anlehnen'); await p.getByRole('radio', { name: 'Takt vorgeben' }).click(); await p.shot('52-vor'); await p.tap('Los'); await p.waitForTimeout(4000); await p.shot('53-vor-lauf'); await p.keyboard.press('Escape'); await p.home();
    await p.getByRole('button', { name: 'Rückblick' }).click(); await p.shot('54-rueckblick'); await p.keyboard.press('Escape'); await p.home();
    await p.tap('Bewegen'); await p.locator('.gang').nth(1).click(); await p.waitForTimeout(4500); await p.shot('55-uebung');
  },
  async klein() {
    const p = await open('klein', { viewport: { width: 360, height: 640 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
    await onboard(p); await seed(p); await p.shot('60-start');
    for (const r of ['wetter', 'atmen', 'abgeben', 'bewegen', 'schlafen', 'licht', 'arbeiten', 'lager', 'viel', 'rueckblick', 'mehr', 'klang', 'morgen', 'hilfe', 'kraulen', 'sortieren', 'brief', 'raus', 'augen', 'geschichten']) { await p.evaluate((r) => __app.go(r), r); await p.waitForTimeout(150); await p.check(r); }
    await p.setViewportSize({ width: 740, height: 360 }); await p.evaluate(() => __app.home()); await p.shot('61-quer'); await p.evaluate(() => __app.go('viel')); await p.shot('62-quer-viel');
  },
  // Klang: jede Schicht hörbar, nichts übersteuert
  async ton() {
    const p = await open('ton', { viewport: { width: 390, height: 844 } }); await onboard(p);
    const r = await p.evaluate(async () => {
      const s = __app.sound, c = s.ctx, a = c.createAnalyser(); a.fftSize = 32768; s.master.connect(a); s.setVolume(1); const buf = new Float32Array(a.fftSize), out = { zustand: c.state };
      const wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const m = async (ms) => { let pk = 0, e = 0, n = 0; for (let t = 0; t < ms; t += 400) { await wait(400); a.getFloatTimeDomainData(buf); for (const v of buf) { pk = Math.max(pk, Math.abs(v)); e += v * v; n++; } } return [+Math.sqrt(e / n).toFixed(4), +pk.toFixed(2)]; };
      __app.autoSound = () => {}; const back = __app.world.st; back.lazy = true;
      for (const id of Object.keys(s.layers)) { s.mix({ [id]: 0.6 }, 0.05); await wait(400); out[id] = await m({ saiten: 11000, atem: 5000 }[id] || 2400); }
      s.mix({}, 0.05); await wait(500); s.purring(1, 0.6); await wait(900); out.kraulen = await m(1200); s.purring(0, 0); await wait(1500);
      s.hum(); out.hm = await m(1200); s.chime('ok'); out.glocke = await m(1200); return out;
    });
    console.log('Klang [Lautheit, Spitze]:', JSON.stringify(r));
    for (const [k, v] of Object.entries(r)) if (Array.isArray(v)) { assert.ok(v[0] > 0.002, `${k} ist stumm`); assert.ok(v[1] < 1.6, `${k} zu laut: ${v[1]}`); }
  },
  // Als Seite in claude.ai: nachgebautes Konto mit Speicher, zweites Gerät bekommt alles
  async konto() {
    const mock = (seed) => { const docs = new Map(Object.entries(seed || {})), subs = new Set(); const snap = () => ({ docs: [...docs].map(([id, d]) => ({ id, data: () => d })), metadata: { fromCache: false, hasPendingWrites: false } }); globalThis.__docs = docs; const fire = () => subs.forEach((f) => f(snap()));
      globalThis.claude = { use: async (n) => ({ db: { collection: () => ({ doc: (id) => ({ set: async (d) => { docs.set(id, JSON.parse(JSON.stringify(d))); setTimeout(fire, 5); } }), onSnapshot: (f) => { subs.add(f); setTimeout(() => f(snap()), 300); } }) }, user: { id: async () => 'u1' }, tts: { speak: async (t) => { (globalThis.__gesagt ||= []).push(t); await new Promise((r) => setTimeout(r, 400)); }, stop: async () => {} }, downloads: { save: async (o) => { globalThis.__saved = o; } } })[n] || null }; };
    const one = async (seed) => { const c = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'de-DE' }); const p = await c.newPage(); p.setDefaultTimeout(30000); p.on('pageerror', (e) => problems.push(`konto: ${e.message}`)); await p.addInitScript(() => { globalThis.requestAnimationFrame = (f) => setTimeout(() => f(performance.now()), 90); }); await p.addInitScript(mock, seed); await p.goto(url.replace('dist/index', 'dist/artifact/index')); await p.waitForFunction(() => globalThis.__app?.world && !document.querySelector('.laden')); p.tap = (t) => p.getByRole('button', { name: t, exact: true }).first().click(); p.home = () => p.getByRole('heading', { name: /Was brauchst du/ }).waitFor(); return p; };
    const p = await one(); await onboard(p); await p.tap('Lichtblick'); await p.getByRole('textbox').fill('Warme Socken'); await p.tap('In sein Fell stecken'); await p.tap('leichter'); await p.home();
    await p.getByRole('button', { name: 'Einstellungen' }).click(); await p.getByText('privat in deinem Claude-Konto').waitFor(); await p.tap('Sicherung speichern'); await p.waitForFunction(() => globalThis.__saved?.data.includes('Warme Socken')); await p.waitForTimeout(1200);
    await p.evaluate(() => __app.go('geschichten')); await p.getByRole('button', { name: /Fluss/ }).click(); await p.waitForFunction(() => globalThis.__gesagt?.length >= 3); await p.tap('Aufhören');
    const docs = await p.evaluate(() => Object.fromEntries(__docs)); assert.ok(JSON.stringify(docs).includes('Warme Socken'));
    const q = await one(docs); await q.home(); assert.equal(await q.evaluate(() => __app.store.one('ich').riese), 'Brumm'); assert.equal(await q.evaluate(() => __app.store.all('moment').length), 1);
  },
  async ohne3d() {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'de-DE' }); const p = await c.newPage();
    p.on('pageerror', (e) => problems.push(`ohne3d: ${e.message}`));
    await p.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : g.call(this, t, ...a); }; });
    await p.goto(url); await p.getByRole('button', { name: 'Näher rangehen' }).click({ timeout: 30000 }); await p.screenshot({ path: `${out}/ohne3d.png` });
  },
};
const res = await Promise.all(Object.entries(flows).filter(([k]) => !only || only.split(',').includes(k)).map(async ([k, f]) => { const t = Date.now(); try { await f(); return `ok      ${k} (${Math.round((Date.now() - t) / 1000)} s)`; } catch (e) { return `FEHLER  ${k}: ${e.stack.slice(0, 700)}`; } }));
await b.close();
console.log(res.join('\n'));
console.log(problems.length ? `\n${problems.length} Auffälligkeiten:\n${[...new Set(problems)].join('\n')}` : '\nKeine Auffälligkeiten.');
process.exit(res.some((r) => r.startsWith('FEHLER')) || problems.length ? 1 : 0);
