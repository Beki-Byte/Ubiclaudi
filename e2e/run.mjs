// Klickt die ganze Seite durch: node e2e/run.mjs [Bilderordner]
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
const out = resolve(process.argv[2] || 'node_modules/.bilder');
mkdirSync(out, { recursive: true });
const url = `file://${resolve('dist/index.html')}#probe`;
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const problems = [];
const only = process.env.NUR;

async function open(name, { flach, ...opts }) {
  const c = await b.newContext({ locale: 'de-DE', timezoneId: 'Europe/Berlin', deviceScaleFactor: 1, ...opts });
  const p = await c.newPage();
  if (flach) await p.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : g.call(this, t, ...a); }; });
  // Ohne Grafikkarte ist jedes Bild teuer: im Test nur etwa 11 Bilder pro Sekunde
  await p.addInitScript(() => { globalThis.requestAnimationFrame = (f) => setTimeout(() => f(performance.now()), 90); globalThis.cancelAnimationFrame = clearTimeout; });
  p.setDefaultTimeout(45000);
  const still = !!flach; p.on('console', (m) => { if (still && /WebGL context/.test(m.text())) return; if (['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver|swiftshader|Automatic fallback|ERR_FILE_NOT_FOUND|manifest/i.test(m.text())) problems.push(`${name}: ${m.text().slice(0, 300)}`); });
  p.on('console', (m) => /Context (Lost|Restored)/.test(m.text()) && problems.push(`${name}: ${m.text()}`));
  p.on('pageerror', (e) => problems.push(`${name}: ${e.stack.slice(0, 400)}`));
  await p.goto(opts.seite || url);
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
async function onboard(p, shots, hund) {
  if (shots) await p.shot('00-anfang');
  await p.tap('Näher rangehen'); await p.getByLabel('Sein Name').fill('Brumm'); if (shots) await p.shot('01-name');
  await p.tap('So heißt er'); await p.getByRole('radio', { name: 'moosgrün' }).click(); await p.getByLabel('Dein Name').fill('Kim'); if (shots) await p.shot('02-mantel');
  await p.tap('Einziehen'); if (shots) await p.shot('03-gut'); await p.tap('Ankommen'); await p.home();
  if (!hund) await p.evaluate(() => { __app.store.setOne('hund', { da: 4, name: 'Flocke' }); __app.setPref('meinung', 1); __app.applyHund(); __app.home(); });      // sein Weg hat einen eigenen Test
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
    await p.tap('Noch mehr'); await p.getByRole('button', { name: /In Ruhe arbeiten/ }).click(); await p.shot('32-arbeiten'); await p.tap('Anfangen'); await p.waitForTimeout(1200); await p.shot('33-lauf'); await p.tap('Beenden'); await p.getByLabel('Schließen').click(); await p.home();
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
    await p.getByRole('button', { name: 'Rückblick' }).click(); await p.shot('42-rueckblick'); await p.locator('button.tag.hat').last().click(); await p.locator('.inhalt').evaluate((e) => { e.scrollTop = 420; }); await p.waitForTimeout(500); await p.shot('43-rueckblick-2'); await p.locator('.inhalt').evaluate((e) => { e.scrollTop = 1100; }); await p.shot('44-rueckblick-3');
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
  async orte() {
    const p = await open('orte', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    await onboard(p); await seed(p);
    await p.tap('Noch mehr'); await p.shot('90-alles'); await p.locator('.inhalt').evaluate((e) => { e.scrollTop = 700; }); await p.shot('91-alles'); await p.getByRole('button', { name: /Umziehen/ }).click();
    for (const [n, k] of [['Der Birkenwald', 'wald'], ['In den Bergen', 'berge'], ['Am Meer', 'meer']]) { await p.getByRole('radio', { name: new RegExp(n) }).click(); await p.waitForTimeout(1500); await p.shot(`92-${k}`); }
    await p.tap('Hier bleiben wir'); await p.home(); await p.shot('93-meer-start'); await p.reload(); await p.waitForFunction(() => globalThis.__app?.world && !document.querySelector('.laden')); await p.home(); assert.equal(await p.evaluate(() => __app.world.st.ort), 'meer');
    await p.evaluate(() => __app.go('decke')); await p.waitForTimeout(1500); await p.shot('94-decke'); await p.locator('canvas.stoff').click({ position: { x: 100, y: 60 } }); await p.getByText(/^\d+\. .+ \d{4}: /).waitFor();
    const dl = p.waitForEvent('download'); await p.tap('Als Bild speichern'); assert.equal((await dl).suggestedFilename(), 'decke.png'); await p.getByLabel('Schließen').click(); await p.home();
    // Runde
    await p.evaluate(() => { for (const w of __app.store.all('worry')) __app.store.patch(w.id, { state: 'fertig' }); });
    await p.tap('Noch mehr'); await p.getByRole('button', { name: /Zehn Minuten weg/ }).click(); await p.tap('Ist aufgegossen'); await p.waitForTimeout(900); await p.shot('95-tee'); await p.tap('Schon fertig'); await p.tap('leichter'); await p.home(); await p.getByText('Als Nächstes: Fell').waitFor(); await p.shot('96-runde'); await p.tap('Reicht'); await p.home(); assert.equal(await p.getByText('Als Nächstes').count(), 0);
  },
  async himmel() {
    const p = await open('himmel', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    await onboard(p); await seed(p); await p.evaluate(() => __app.go('sterne')); await p.waitForTimeout(3500); await p.shot('100-sterne');
    await p.tap('Nächstes'); await p.waitForTimeout(3500); await p.shot('101-bild'); await p.tap('Nächstes'); await p.waitForTimeout(3000); await p.shot('102-bild');
    await p.tap('Eigenes malen');
    const punkte = await p.evaluate(() => { const w = __app.world, l = w.himmel.dirs.map((d, i) => [w.himmel.names[i], w.starAt(d)]).filter(([n, q]) => q && !/^[A-Z]/.test(n) && q.x > 30 && q.x < 360 && q.y > 90 && q.y < 520).map(([n, q]) => [n, q.x, q.y]); const o = []; for (const a of l) if (o.every((b) => Math.hypot(a[1] - b[1], a[2] - b[2]) > 60)) o.push(a); return o.slice(0, 4); });
    assert.ok(punkte.length >= 2, `Sterne sichtbar: ${punkte.length}`); for (const [, x, y] of punkte) { await p.mouse.click(x, y); await p.waitForTimeout(200); }
    await p.shot('103-malen'); await p.tap('Fertig'); await p.getByLabel('Name des Sternbilds').fill('Der Löffel'); await p.shot('104-taufe'); await p.tap('So heißt es'); await p.getByText('Dein eigenes Sternbild').waitFor(); await p.waitForTimeout(2500); await p.shot('105-eigenes');
    assert.equal(await p.evaluate(() => __app.store.all('bild')[0].d.l.length), punkte.length - 1); await p.tap('Genug'); await p.home(); assert.equal(await p.evaluate(() => __app.world.st.sky), null);
  },
  async nachtragen() {
    // Feste Uhr: der 20. eines Monats, damit es leere, volle und kommende Tage gibt
    const p = await open('nach', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }); await p.clock.setFixedTime(new Date('2026-11-20T15:00')); await onboard(p);
    const tag = (d) => p.locator(`[data-tag="2026-11-${d}"]`);
    await p.evaluate(() => __app.go('rueckblick')); assert.equal(await p.locator('button.tag').count(), 20); assert.equal(await p.locator('.tag.kommt').count(), 10); await p.shot('150-leer');
    await tag('18').tap(); await p.getByText('Hier steht nichts.').waitFor(); assert.equal(await tag('18').getAttribute('aria-pressed'), 'true'); await p.waitForTimeout(600); await p.shot('151-tag');
    await p.tap('Nachtragen, wie es dir ging'); await p.getByRole('heading', { name: 'Wie war der 18. November?' }).waitFor(); await p.shot('152-nachtragen');
    await p.getByLabel('Schließen').click(); await p.getByText('Hier steht nichts.').waitFor(); await p.tap('Nachtragen, wie es dir ging');
    const r = await p.locator('.wetterfeld').boundingBox(); await p.touchscreen.tap(r.x + r.width * 0.85, r.y + r.height * 0.7); await p.getByLabel('Notiz').fill('Langer Spaziergang.'); await p.tap('So war es');
    await p.getByText('Langer Spaziergang.').waitFor(); await p.getByText(/^Nachgetragen:/).waitFor(); assert.ok((await tag('18').getAttribute('class')).includes('hat')); assert.equal(await p.getByText('Nachtragen, wie es dir ging').count(), 0); await p.waitForTimeout(600); await p.shot('153-fertig');
    const m = await p.evaluate(() => __app.store.all('mood').map((i) => [new Date(i.d.t).getDate(), i.d.nach, i.d.x > 0.5])); assert.deepEqual(m, [[18, true, true]]);
    await tag('20').tap(); await p.tap('Eintragen, wie es dir geht'); await p.getByRole('heading', { name: 'Wie ist das Wetter in dir?' }).waitFor(); await p.getByLabel('Schließen').click();
    await p.evaluate(() => __app.go('rueckblick')); await p.tap('Früher'); assert.equal(await p.locator('button.tag').count(), 31); await p.locator('[data-tag="2026-10-05"]').tap(); await p.tap('Nachtragen, wie es dir ging'); await p.tap('So war es'); await p.getByText('Oktober 2026').first().waitFor();
    await p.tap('Löschen'); await p.tap('Wirklich löschen'); await p.getByText('Hier steht nichts.').waitFor(); await p.getByText('Oktober 2026').first().waitFor(); await p.tap('Später'); await tag('18').tap(); await p.getByText('Langer Spaziergang.').waitFor();
  },
  async ich() {
    const p = await open('ich', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, permissions: ['clipboard-read', 'clipboard-write'] });
    await onboard(p); await seed(p); await p.tap('Noch mehr'); await p.getByRole('button', { name: /Wie ticke ich/ }).click(); await p.waitForTimeout(1500); await p.shot('130-heft');
    await p.getByRole('button', { name: /^Hyperfokus/ }).click(); await p.shot('131-karte'); const runter = (y) => p.locator('.inhalt').evaluate((e, y) => { e.scrollTop = y; }, y);
    await runter(620); await p.shot('132-karte'); await p.getByRole('button', { name: /Wecker ans andere Ende/ }).click(); await p.getByRole('radio', { name: 'kenn ich' }).click(); await p.getByText('Der Aufnäher ist jetzt').waitFor(); await runter(1500); await p.shot('133-karte'); await runter(9999); await p.shot('134-karte');
    assert.deepEqual(await p.evaluate(() => __app.world.flicken.ids), ['hyperfokus']);
    await p.getByLabel('Bei mir ist das so').fill('Ich höre dann wirklich nichts, auch keinen Feueralarm.'); await p.getByRole('button', { name: /^Weiter: / }).click(); await p.getByRole('heading', { name: 'Nicht anfangen können' }).waitFor();
    for (const [n, w] of [['Hochsensibel', 'kenn ich'], ['Leerer Akku nach Leuten', 'manchmal'], ['Sich verstellen', 'nicht meins'], ['Gerade noch gewusst', 'kenn ich'], ['Neues sofort und ganz', 'kenn ich']]) { await p.getByLabel('Schließen').click(); await p.getByRole('button', { name: new RegExp(`^${n}`) }).click(); await p.locator('.tipp').first().click(); await p.getByRole('radio', { name: w }).click(); }
    await p.getByLabel('Schließen').click(); await p.shot('135-heft'); await p.tap('Meine Anleitung'); await p.shot('136-anleitung');
    await p.getByLabel('Daran merkst du, dass es mir zu viel wird').fill('Ich werde sehr still.'); await p.waitForTimeout(700); await p.getByText('Ich werde sehr still.').first().waitFor();
    await p.getByText('Welche Karten draufstehen').click(); await p.locator('details .tipp', { hasText: 'Hochsensibel' }).click(); assert.equal(await p.locator('.vorschau').getByText('Hochsensibel').count(), 0); await runter(9999); await p.shot('137-anleitung');
    await p.tap('Text kopieren'); const t = await p.evaluate(() => navigator.clipboard.readText()); assert.ok(t.includes('Feueralarm') && t.includes('Wecker') && !t.includes('Hochsensibel') && !t.includes('Sich verstellen'));
    const dl = p.waitForEvent('download'); await p.tap('Als Bild speichern'); const f = await dl; assert.equal(f.suggestedFilename(), 'meine-anleitung.png'); await f.saveAs(`${out}/ich-138-bild.png`);
    await p.getByLabel('Schließen').click(); await p.tap('Was ist gerade los?'); await p.shot('139-los'); await p.tap('Alles ist zu laut'); await p.tap('Ich will niemanden sehen'); await p.tap('Zeig mir, was das sein kann'); await p.shot('140-ergebnis'); await p.getByRole('button', { name: /^Reizüberflutung/ }).waitFor(); await p.tap('Noch mal'); await p.tap('Mir geht es richtig schlecht'); await p.getByText('116 111').waitFor();
    await p.evaluate(() => __app.go('ich')); await p.getByRole('button', { name: /fast alles auf mich passt/ }).click(); await p.shot('141-viele'); await p.getByLabel('Schließen').click(); await p.getByRole('button', { name: /die Anleitung/ }).last().click(); await p.waitForTimeout(1500); await p.shot('142-seine'); await p.getByLabel('Schließen').click(); await p.getByLabel('Schließen').click(); await p.home();
    // Aufnäher am Zelt antippen, dann neu laden
    await p.reload(); await p.waitForFunction(() => globalThis.__app?.world && !document.querySelector('.laden')); await p.home(); assert.equal(await p.evaluate(() => __app.world.flicken.ids.length), 5);
    await p.evaluate(() => { for (const x of ['mood']) __app.store.all(x); __app.go('ich'); }); await p.waitForTimeout(2500); await p.locator('.blatt').evaluate((e) => { e.style.visibility = 'hidden'; }); await p.shot('143-zelt');
  },
  async mich() {
    const p = await open('mich', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, permissions: ['clipboard-read', 'clipboard-write'], seite: url.replace('dist/index', 'dist/artifact/index') });
    await onboard(p); await seed(p); const runter = (y) => p.locator('.inhalt').evaluate((e, y) => { e.scrollTop = y; }, y), br = () => p.evaluate(() => __app.mich.br);
    await p.evaluate(() => { __app.setPref('heft', 1); for (const w of __app.store.all('worry')) __app.store.remove(w.id); __app.store.add('sleep', { bed: '22:00', wake: '07:00', feel: 3 }); __app.store.add('dream', { n: 1 }); __app.home(); }); await p.tap('Einrichten');
    await p.getByText('16.793 amtliche').waitFor(); await p.shot('170-suche'); await p.getByLabel('Diagnose suchen').fill('kopfweh'); await p.getByRole('button', { name: /^Migräne/ }).first().waitFor(); await p.shot('171-treffer'); await p.getByRole('button', { name: /^Migräne/ }).first().click();
    await p.getByLabel('Diagnose suchen').fill('J45.0'); await p.getByRole('button', { name: /J45.0/ }).first().click(); await p.getByLabel('Diagnose suchen').fill('Bänderzerrung links hinten'); await p.getByRole('button', { name: /Genau so eintragen/ }).click();
    await p.getByRole('radiogroup', { name: /Migräne/ }).getByRole('radio', { name: 'vermute ich' }).click(); await runter(9999); await p.shot('172-liste');
    assert.deepEqual(await p.evaluate(() => __app.store.one('mich').d.map((x) => [x.c || '', x.v])), [['', 'mal'], ['J45.0', 'ja'], ['', 'ja']]);
    await p.tap('Aus einem Text heraussuchen'); await p.getByLabel('Text mit Diagnosen').fill('Es besteht F42 und ein Verdacht auf Zöliakie. Kein Diabetes.'); await p.tap('Heraussuchen'); await p.getByText('Weggelassen').waitFor(); await p.shot('173-text'); await p.getByRole('button', { name: /Zöliakie/ }).click(); await p.tap('Übernehmen');
    assert.equal(await p.evaluate(() => __app.store.one('mich').d.length), 4); await p.tap('Weiter'); await p.tap('Zu viele Reize'); await p.tap('Musik und Klänge'); await p.tap('Fragen zum Essen'); await p.shot('174-fragen'); await p.tap('Einrichten'); await p.waitForTimeout(400); await p.shot('175-fertig'); await runter(700); await p.shot('176-fertig'); await runter(9999); await p.shot('177-fertig');
    let b1 = await br(); assert.ok(b1.dunkel && b1.atem && b1.essen); await p.getByRole('switch', { name: /Weniger hell/ }).click(); b1 = await br(); assert.ok(!b1.dunkel);
    await p.getByText('Das ginge auch noch').click(); await p.getByRole('switch', { name: /Größere Schrift/ }).click(); assert.ok(await p.evaluate(() => document.documentElement.classList.contains('gross'))); await p.shot('178-gross'); await p.getByRole('switch', { name: /Größere Schrift/ }).click();
    await runter(0); await p.getByRole('button', { name: /^Migräne/ }).click(); await p.shot('179-karte'); await p.tap('Als Karte zum Hinhalten'); await p.waitForTimeout(300); await p.shot('180-still'); await p.tap('Umdrehen'); await p.tap('Fertig'); await p.shot('181-karten'); await p.getByLabel('Eigene Karte').fill('Bitte schreib mir das auf.'); await p.tap('Karte machen'); await p.getByRole('heading', { name: 'Deine eigenen' }).waitFor(); await p.getByLabel('Schließen').click(); await p.home();
    await p.shot('182-start'); await p.evaluate(() => __app.go('mich')); await p.tap('Welche passt wirklich?'); await p.getByRole('radio', { name: 'stimmt', exact: true }).first().click(); await p.shot('183-vergleich'); await p.tap('Zettel für den Termin'); await p.getByText('Für meinen Termin').waitFor(); await p.shot('184-zettel'); await p.getByLabel('Schließen').click(); await p.getByLabel('Schließen').click();
    await p.tap('Noch mehr'); await p.shot('185-alles'); await p.evaluate(() => __app.go('lager')); assert.equal(await p.getByText('Gegessen').count(), 0); await p.evaluate(() => __app.go('ich')); await p.shot('186-heft'); await p.evaluate(() => __app.go('atmen')); assert.equal(await p.getByText('Kästchen').count(), 0);
    await p.evaluate(() => __app.go('plan')); await p.shot('187-plan'); await p.getByLabel('Daran merke ich, dass es kippt').fill('Ich werde still.'); await p.getByLabel('Diesen Menschen sage ich, was los ist').fill('Oma, 0123 456789'); await p.tap('Plan merken'); await p.shot('188-plan'); assert.equal(await p.locator('.plan a').getAttribute('href'), 'tel:0123456789');
    await p.reload(); await p.waitForFunction(() => globalThis.__app?.world && !document.querySelector('.laden')); await p.home(); assert.ok((await br()).atem);
    // zusperren nimmt alles wieder weg, vergessen auch
    await p.evaluate(async () => { await __app.store.enableLock('sechs6'); __app.store.relock(); }); await p.getByText('Er passt auf.').waitFor(); assert.deepEqual(await br(), {}); await p.getByLabel('Schlosswort').fill('sechs6'); await p.tap('Aufschließen'); await p.home(); assert.ok((await br()).atem);
    await p.evaluate(() => __app.go('mich')); await p.tap('Alles hier vergessen'); await p.tap('Wirklich vergessen'); await p.home(); assert.deepEqual(await br(), {});
  },
  async laternen() {
    const p = await open('laternen', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }); await onboard(p); await seed(p);
    await p.evaluate(() => { for (const w of __app.store.all('worry')) __app.store.remove(w.id); __app.store.setOne('mich', { t: 1, nervt: ['schlaf'] }); __app.home(); }); await p.getByText('Er hat sich bewegt.').waitFor(); await p.shot('190-hinweis'); await p.tap('Nachsehen'); await p.waitForTimeout(6000); await p.shot('191-oben');
    await p.tap('Eine Laterne nehmen'); await p.shot('192-satz'); await p.tap('Eigene Laterne'); await p.getByLabel('Satz für die Laterne').fill('Der Schnee heute.'); await p.shot('193-eigene'); await p.tap('Soll wiederkommen'); await p.getByText('Sie kommt wieder.').waitFor(); await p.waitForTimeout(1200); await p.shot('194-fliegt'); assert.equal(await p.evaluate(() => __app.store.all('laterne').length), 1);
    await p.tap('Eigene Laterne'); await p.getByLabel('Satz für die Laterne').fill('Ich will sterben'); await p.tap('Soll weg'); await p.tap('Menschen erreichen'); await p.getByText('116 111').waitFor(); await p.getByLabel('Schließen').click(); await p.home(); await p.waitForTimeout(800); await p.shot('195-zurueck'); await p.tap('Noch mehr'); await p.getByRole('button', { name: /^Laternen/ }).click(); await p.getByText('Da oben ist noch dein Platz.').waitFor(); await p.tap('Runterklettern'); await p.home();
    await p.setViewportSize({ width: 1194, height: 834 }); await p.evaluate(() => __app.go('laternen')); await p.waitForTimeout(7000); await p.shot('196-quer');
  },
  async hund() {
    const p = await open('hund', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }); await onboard(p, false, true);
    const tag = (n) => p.evaluate((n) => { const s = __app.store; for (let i = s.all('visit').length; i < n; i++) s.add('visit', { t: Date.now() - (40 - i) * 864e5 }); __app.applyAll(); __app.home(); }, n), stand = () => p.evaluate(() => [__app.store.one('hund').da || 0, __app.world.hund.stufe]);
    await p.getByText('Ganz weit hinten sitzt etwas Kleines.').waitFor(); assert.deepEqual(await stand(), [0, 1]); await p.shot('230-tag1'); await p.tap('Hingucken'); await p.getByText('Da hinten sitzt etwas').waitFor(); await p.tap('Hand hinhalten'); await p.getByText('Der Kleine duckt sich. Aber er läuft nicht weg.').first().waitFor(); await p.shot('231-weit'); await p.tap('Zurück'); await p.home(); assert.equal(await p.getByText('Ganz weit hinten sitzt etwas Kleines.').count(), 0);
    await tag(2); assert.equal(await p.getByText('Ganz weit hinten sitzt etwas Kleines.').count(), 0);
    await tag(3); await p.getByText('Der Kleine sitzt heute näher.').waitFor(); await p.tap('Hingucken'); assert.equal(await p.evaluate(() => __app.world.hund.unterwegs), true); await p.waitForTimeout(1500); await p.shot('232-laeuft'); await p.waitForFunction(() => !__app.world.hund.unterwegs); await p.tap('Hand hinhalten'); await p.waitForTimeout(500); await p.screenshot({ path: `${out}/hund-233-naeher.png` }); await p.tap('Zurück'); await p.home();
    await tag(5); await p.tap('Hingucken'); await p.getByText('Er sitzt am Feuer').waitFor(); await p.shot('234-feuer'); await p.tap('Zurück'); await p.home();
    await tag(7); await p.shot('235-tag7'); await p.tap('Hingucken'); await p.getByText('Er bleibt').waitFor(); await p.shot('236-bleibt'); await p.getByLabel('Wie heißt er?').fill('Krümel'); await p.tap('So heißt er'); await p.home(); assert.deepEqual(await stand(), [4, 4]); assert.equal(await p.evaluate(() => __app.store.one('hund').name), 'Krümel');
    await p.waitForTimeout(500); await p.shot('237-heim');
    const o = await p.evaluate(() => { const w = __app.world, n = []; for (let y = 200; y < 700; y += 6) for (let x = 0; x < 390; x += 6) { const k = w.pick(x, y); if (k?.what === 'hund') n.push([x, y]); } return n[Math.floor(n.length / 2)]; }); assert.ok(o, 'Hund lässt sich nicht antippen'); await p.touchscreen.tap(...o); await p.getByText('Krümel wedelt im Liegen.').waitFor();
    await p.tap('Noch mehr'); await p.getByRole('button', { name: /^Krümel/ }).click(); await p.getByRole('heading', { name: 'Krümel' }).waitFor(); assert.equal(await p.getByLabel('Wie heißt er?').inputValue(), 'Krümel'); await p.setViewportSize({ width: 1194, height: 834 }); await p.waitForTimeout(700); await p.shot('238-quer'); await p.tap('Zurück'); await p.home(); await p.shot('239-querheim');
  },
  async katze() {
    const p = await open('katze', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }); await onboard(p, false);
    const tag = (n, tun = 0) => p.evaluate(([n, tun]) => { const s = __app.store; for (let i = s.all('visit').length; i < n; i++) s.add('visit', { t: Date.now() - (90 - i) * 864e5 }); for (let i = 0; i < tun; i++) s.add('use', { tool: 'atmen' }); __app.setPref('laterne', 1); __app.setPref('reise', 1); __app.applyAll(); __app.home(); }, [n, tun]), stand = () => p.evaluate(() => [__app.store.one('katze')?.da || 0, __app.world.katze.stufe]);
    await tag(39, 20); assert.equal(await p.getByText('Im Gras leuchten zwei Augen.').count(), 0); assert.deepEqual(await stand(), [0, 0]); await p.tap('Noch mehr'); assert.equal(await p.getByText('Die Katze').count(), 0); await p.evaluate(() => __app.home()); await p.home();
    await tag(41); await p.getByText('Im Gras leuchten zwei Augen.').waitFor(); assert.deepEqual(await stand(), [0, 0]); await p.tap('Hingucken'); await p.getByRole('heading', { name: 'Zwei Augen im Gras' }).waitFor(); await p.waitForTimeout(900); await p.shot('240-augen'); await p.tap('Langsam blinzeln'); await p.getByText('Die Augen gehen einmal langsam zu und wieder auf. Bei Katzen heißt das etwas Nettes.').first().waitFor(); await p.tap('Zurück'); await p.home(); assert.deepEqual(await stand(), [1, 1]); assert.equal(await p.getByText('Im Gras leuchten zwei Augen.').count(), 0); await p.shot('241-heim1');
    await tag(45); await p.getByText('Da sitzt jemand und guckt extra weg.').waitFor(); await p.tap('Hingucken'); await p.getByRole('heading', { name: 'Ein Rücken' }).waitFor(); await p.waitForTimeout(900); await p.shot('242-ruecken'); await p.tap('Hand hinhalten'); await p.waitForTimeout(900); await p.screenshot({ path: `${out}/katze-243-ohr.png` }); await p.tap('Zurück'); await p.home();
    await tag(50); await p.getByText('Auf deiner Jacke liegt etwas.').waitFor(); await p.tap('Hingucken'); await p.getByRole('heading', { name: 'Das ist jetzt ihre Jacke' }).waitFor(); await p.waitForTimeout(900); await p.shot('244-jacke'); await p.getByLabel('Wie heißt sie?').fill('Mina'); await p.tap('So heißt sie'); await p.home(); assert.deepEqual(await stand(), [3, 3]); assert.equal(await p.evaluate(() => __app.store.one('katze').name), 'Mina'); await p.waitForTimeout(500); await p.shot('245-heim3');
    const o = await p.evaluate(() => { const w = __app.world, n = []; for (let y = 200; y < 700; y += 5) for (let x = 0; x < 390; x += 5) { const k = w.pick(x, y); if (k?.what === 'katze') n.push([x, y]); } return n[Math.floor(n.length / 2)]; }); assert.ok(o, 'Katze lässt sich nicht antippen'); await p.touchscreen.tap(...o); await p.getByText('Mina schnurrt heimlich.').waitFor();
    await p.tap('Noch mehr'); await p.getByRole('button', { name: /^Mina/ }).click(); await p.getByRole('heading', { name: 'Mina' }).waitFor(); assert.equal(await p.getByLabel('Wie heißt sie?').inputValue(), 'Mina'); await p.setViewportSize({ width: 1194, height: 834 }); await p.waitForTimeout(700); await p.shot('246-quer'); await p.tap('Zurück'); await p.home(); await p.shot('247-querheim');
  },
  async meinung() {
    const p = await open('meinung', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, permissions: ['clipboard-read', 'clipboard-write'] }); await onboard(p); const tage = (n) => p.evaluate((n) => { const s = __app.store; __app.setPref('meinung', 0); for (let i = s.all('visit').length; i < n; i++) s.add('visit', { t: Date.now() - (40 - i) * 864e5 }); __app.home(); }, n), frage = p.getByText('Du bist schon eine Woche hier. Wie findest du es?');
    await tage(6); assert.equal(await frage.count(), 0); await tage(7); await frage.waitFor(); await p.shot('240-hinweis'); await p.tap('Sagen'); await p.tap('Nachricht ansehen'); await p.getByText('Tipp erst etwas an.').waitFor();
    await p.getByRole('radio', { name: 'Voll schön' }).click(); await p.tap('Den kleinen Hund'); await p.tap('Das Kraulen'); await p.tap('Es ruckelt'); await p.tap('Es ruckelt'); await p.shot('241-karte'); await p.getByLabel('Noch etwas?').fill('Mehr Hunde'); await p.shot('242-unten'); await p.tap('Nachricht ansehen');
    const text = ['Lean On 🐾', `Wie ist es hier? ${'Voll schön'}`, `Das mag ich: ${['Den kleinen Hund', 'Das Kraulen'].join(', ')}`, `Und noch: ${'Mehr Hunde'}`].join('\n'), feld = p.getByLabel('Deine Nachricht'); assert.equal(await feld.last().inputValue(), text);
    await p.shot('243-nachricht'); await p.tap('Text kopieren'); await p.getByText('Kopiert.', { exact: true }).waitFor(); assert.equal(await p.evaluate(() => navigator.clipboard.readText()), text); assert.equal(await p.getByRole('link', { name: 'Insta öffnen' }).getAttribute('href'), 'https://ig.me/m/lean_on.app');
    await p.tap('Fertig'); await p.home(); assert.equal(await frage.count(), 0); assert.ok(!JSON.stringify(await p.evaluate(() => __app.store.export())).includes('Mehr Hunde'), 'Antwort bleibt nicht liegen');
    await tage(7); await p.tap('Lieber nicht'); await p.home(); assert.equal(await frage.count(), 0);
    await p.getByRole('button', { name: 'Einstellungen' }).click(); await p.tap('Wie findest du es hier?'); await p.getByLabel('Noch etwas?').fill('Ich will sterben'); await p.tap('Nachricht ansehen'); await p.getByText('116 111').waitFor(); assert.equal(await p.getByRole('link', { name: 'Insta öffnen' }).count(), 0);
  },
  async reise1() {
    const p = await open('reise1', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }); await onboard(p);
    await p.evaluate(() => { __app.setPref('laterne', 1); __app.home(); }); await p.getByText('Der Boden wackelt.').waitFor(); await p.tap('Nachsehen'); await p.getByText('Er steht auf.').waitFor(); await p.waitForTimeout(2500); await p.shot('200-steht'); await p.getByText('Wohin?').waitFor(); await p.shot('201-wohin');
    await p.tap('Zum Meer'); await p.waitForTimeout(6000); await p.shot('202-ritt'); await p.tap('Anders schauen'); await p.waitForTimeout(4000); await p.shot('203-seite'); await p.tap('Schneller'); await p.tap('Anhalten'); await p.tap('Weiter'); const dl = p.waitForEvent('download'); await p.tap('Foto'); assert.equal((await dl).suggestedFilename(), 'unterwegs.png');
    await p.evaluate(() => { const R = __app.world.reise.da; for (let i = 0; i < 4000 && R.weg < R.laenge() - 180; i++) R.tick(0.1, 0); for (let i = 0; i < 2000; i++) R.tick(0.1, 0); }); await p.getByText('Das Meer.').waitFor(); await p.waitForTimeout(2500); await p.shot('204-meer'); await p.tap('Was hat er da?'); await p.shot('205-fund'); assert.equal(await p.evaluate(() => __app.store.all('fund').length), 1);
    await p.tap('Alle Fundstücke'); await p.getByRole('heading', { name: 'Fundstücke' }).waitFor(); await p.shot('206-funde'); assert.equal(await p.evaluate(() => __app.world.st.reise), false); await p.getByLabel('Schließen').click(); await p.home(); await p.waitForTimeout(1200); await p.shot('207-daheim'); await p.tap('Noch mehr'); await p.getByRole('button', { name: /^Losreiten/ }).click(); await p.getByText('Wohin?').waitFor(); await p.tap('Absteigen'); await p.home();
  },
  async reise2() {
    const p = await open('reise2', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }); await onboard(p);
    await p.evaluate(() => __app.go('reise', 'stadt')); await p.getByText('Was magst du ausprobieren?').waitFor(); await p.waitForTimeout(2500); await p.shot('210-stadt');
    await p.tap('Bus fahren'); await p.waitForTimeout(2500); await p.shot('211-bus'); await p.tap('Anfangen'); await p.shot('212-bus'); await p.tap('Hingehen'); await p.tap('Weiter'); await p.waitForTimeout(3000); await p.tap('Kopfhörer rein'); await p.shot('213-bus'); await p.tap('Weiter'); await p.waitForTimeout(6000); await p.shot('214-bus'); await p.tap('Langsam ausatmen'); await p.tap('Kurz atmen'); await p.getByText('Er atmet mit.').waitFor(); await p.tap('Reicht'); await p.tap('Weiter'); await p.waitForTimeout(2500); await p.shot('215-bus');
    await p.tap('Fahrkarte zeigen'); await p.tap('Weiter'); await p.tap('Vorn hinsetzen'); await p.tap('Weiter'); await p.tap('Knopf drücken'); await p.tap('Weiter'); await p.getByText('Das war die Probe.').waitFor(); await p.shot('216-ende'); await p.tap('Für draußen'); await p.getByRole('radio', { name: /Zur Haltestelle gehen/ }).click(); await p.getByLabel('Was glaubst du, passiert dabei?').fill('Alle schauen.'); await p.shot('217-draussen'); await p.tap('Merken'); await p.home();
    await p.evaluate(() => { const x = __app.store.all('probe')[0]; __app.store.remove(x.id); __app.store.add('probe', { ...x.d, t: Date.now() - 864e5 }); __app.home(); }); await p.tap('Erzählen'); await p.getByText('Alle schauen.').waitFor(); await p.getByRole('radio', { name: 'leichter als gedacht' }).click(); await p.getByLabel('Was ist wirklich passiert?').fill('Keiner hat geschaut.'); await p.shot('218-war'); await p.tap('Merken'); await p.getByText('Der Kopf hatte unrecht.').waitFor(); await p.tap('Fertig'); await p.home(); assert.equal(await p.getByText('Hast du dich draußen getraut').count(), 0);
    await p.evaluate(() => __app.go('reise', 'stadt')); await p.getByText('Was magst du ausprobieren?').waitFor(); await p.tap('Beim Bäcker'); await p.waitForTimeout(2000); await p.tap('Anfangen'); await p.tap('Zurück zu ihm'); await p.getByText('Er hat dich wieder.').waitFor(); await p.waitForTimeout(1500); await p.shot('219-wieder'); await p.tap('Zurück ins Lager'); await p.home();
  },
  async reise3(name = 'reise3', v = { width: 1194, height: 834 }, g) {
    const p = await open(name, { viewport: v }); await onboard(p); await p.evaluate(() => __app.go('reise', 'stadt')); await p.getByText('Was magst du ausprobieren?').waitFor(); await p.waitForTimeout(1500); await p.shot('220-stadt'); let i = 0;
    for (const n of g || ['Bus fahren', 'Beim Bäcker', 'Einkaufen', 'Anrufen', 'Im Wartezimmer', 'Zu spät in die Klasse', 'Vor anderen reden', 'Leute treffen']) { await p.tap(n); await p.waitForTimeout(1700); await p.tap('Anfangen'); await p.waitForTimeout(300); await p.shot(`22${++i}-${i}`); await p.tap('Zurück zu ihm'); await p.tap('Etwas anderes üben'); await p.getByText('Was magst du ausprobieren?').waitFor(); }
  },
  async reise4() { await flows.reise3('reise4', { width: 390, height: 844 }); },
  async reise5() {
    const p = await open('reise5', { viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' }); await onboard(p); await p.setViewportSize({ width: 844, height: 390 }); await p.evaluate(() => __app.go('reise')); await p.getByText('Wohin?').waitFor(); await p.shot('230-quer'); await p.tap('In die Berge'); await p.waitForTimeout(1500); await p.shot('231-ruhig'); const w = await p.evaluate(() => __app.world.reise.da.weg); await p.waitForTimeout(1500); assert.equal(await p.evaluate(() => __app.world.reise.da.weg), w);
    for (let i = 0; i < 5; i++) { await p.tap('Weiter'); await p.waitForTimeout(1100); } await p.getByText('Oben.').waitFor(); await p.waitForTimeout(1500); await p.shot('232-oben'); await p.tap('Noch kurz bleiben'); await p.tap('Was hat er da?'); await p.tap('Woanders hin'); await p.tap('Einfach los'); await p.waitForTimeout(1000); await p.tap('Weiter'); await p.waitForTimeout(1000); await p.shot('233-los'); await p.setViewportSize({ width: 390, height: 844 }); await p.tap('Absteigen'); await p.home();
  },
  async reise6() {
    const p = await open('reise6', { viewport: { width: 390, height: 844 }, flach: true }); await onboard(p); await p.evaluate(() => __app.go('reise')); await p.getByText('Wohin?').waitFor(); await p.tap('In die Stadt'); await p.tap('Hinreiten'); await p.tap('Anrufen'); await p.tap('Anfangen'); await p.shot('240-flach');
    for (const a of ['Drei Atemzüge', 'Dranbleiben', 'Den Satz ablesen', '„Kann ich das per Mail haben?“', '„Danke, tschüss“']) { await p.tap(a); await p.tap('Weiter'); } await p.getByText('Das war die Probe.').waitFor(); await p.tap('Etwas anderes'); await p.tap('Bus fahren'); await p.tap('Zurück zu ihm'); await p.getByText('Was magst du ausprobieren?').waitFor(); await p.tap('Zurück ins Lager'); await p.home();
  },
  async app() {
    const typ = { html: 'text/html', js: 'text/javascript', png: 'image/png', webmanifest: 'application/manifest+json' };
    const srv = createServer((q, r) => { const f = q.url.replace(/^\/lean_on\//, '').split(/[?#]/)[0] || 'index.html'; try { const d = readFileSync(new URL(`../docs/${f}`, import.meta.url)); r.writeHead(200, { 'content-type': typ[f.split('.').pop()] || 'text/plain' }); r.end(d); } catch { r.writeHead(404); r.end(); } });
    await new Promise((r) => srv.listen(0, r)); const adr = `http://localhost:${srv.address().port}/lean_on/`;
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'de-DE', userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1' }), p = await c.newPage(); p.setDefaultTimeout(40000); p.on('pageerror', (e) => problems.push(`app: ${e.message}`));
    await p.addInitScript(() => { globalThis.requestAnimationFrame = (f) => setTimeout(() => f(performance.now()), 90); }); await p.goto(`${adr}#probe`);
    await p.getByRole('button', { name: 'Erst als App installieren' }).click(); await p.getByText('Zum Home-Bildschirm').waitFor(); await p.screenshot({ path: `${out}/300-app.png` }); await p.getByLabel('Schließen').click(); await p.getByRole('button', { name: 'Näher rangehen' }).waitFor(); await p.screenshot({ path: `${out}/301-anfang.png` });
    // Umzug: Sicherung gleich auf der ersten Seite laden. Namen, Hund und Einträge kommen mit.
    const alt = Date.now() - 9 * 864e5, tag = (i) => new Date(alt + i * 864e5).toISOString().slice(0, 10), d = (id, k, d) => ({ id, u: alt, k, d }), items = [d('meta_ich', 'one', { riese: 'Moosbert', name: 'Kim', seit: alt }), d('meta_hund', 'one', { ab: 0, da: 3, name: '' }), d('meta_mich', 'one', { t: 1, nervt: ['schlaf'] }), d(`${tag(2)}_licht1`, 'moment', { t: alt + 2 * 864e5, text: 'Warme Socken', hue: 2 }), ...[0, 1, 2, 3, 4].map((i) => d(`${tag(i)}_besuch${i}`, 'visit', { t: alt + i * 864e5 }))];
    const u = await (await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'de-DE' })).newPage(); u.setDefaultTimeout(40000); u.on('pageerror', (e) => problems.push(`umzug: ${e.message}`)); await u.addInitScript(() => { globalThis.requestAnimationFrame = (f) => setTimeout(() => f(performance.now()), 90); }); await u.goto(`${adr}#probe`); await u.getByText('Du hast schon Einträge von woanders?').waitFor();
    await u.locator('input[type=file]').setInputFiles({ name: 'kaputt.json', mimeType: 'application/json', buffer: Buffer.from('{}') }); await u.getByText('Diese Datei konnte ich nicht lesen. Es muss eine Sicherung von hier sein.').waitFor();
    await u.locator('input[type=file]').setInputFiles({ name: 'sicherung.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ app: 'anlehnen', version: 1, items })) }); await u.getByRole('heading', { name: 'Was brauchst du, Kim?' }).waitFor(); await u.screenshot({ path: `${out}/302-umzug.png` });
    assert.deepEqual(await u.evaluate(() => { const s = __app.store; return [s.one('ich').riese, s.one('hund').da, s.one('hund').ab, s.all('moment').length, s.all('visit').length, s.one('mich').nervt[0]]; }), ['Moosbert', 3, 0, 1, 6, 'schlaf']); await u.waitForTimeout(1200); await u.reload(); await u.getByRole('heading', { name: 'Was brauchst du, Kim?' }).waitFor(); await u.context().close();
    const cdp = await c.newCDPSession(p), m = await cdp.send('Page.getAppManifest'); assert.deepEqual(m.errors, []); assert.equal(JSON.parse(m.data).short_name, 'Lean On'); assert.deepEqual((await cdp.send('Page.getInstallabilityErrors')).installabilityErrors.filter((e) => e.errorId !== 'in-incognito'), []);
    await p.evaluate(() => navigator.serviceWorker.ready); await p.evaluate(() => { __app.store.setOne('ich', { riese: 'Brumm', name: 'Kim', seit: Date.now() }); __app.store.add('lob', { text: 'Bleibt' }); return __app.store.idle?.(); }); await p.waitForTimeout(1500);
    srv.closeAllConnections?.(); await new Promise((r) => srv.close(r)); await p.reload(); await p.getByRole('heading', { name: /Was brauchst du/ }).waitFor(); assert.equal(await p.evaluate(() => __app.store.all('lob').length), 1);
    await p.evaluate(() => __app.go('mich')); await p.getByText(/Durchsucht .* amtliche/).waitFor(); await p.evaluate(() => __app.go('mehr')); await p.getByRole('button', { name: 'So geht es' }).click(); await p.getByText('Die App fängt leer an.').waitFor();
  },
  async haende() {
    const p = await open('haende', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    await onboard(p); await seed(p); await p.evaluate(() => __app.go('stapeln')); await p.waitForTimeout(4000); await p.shot('110-stapeln');
    // sechs Steine genau übereinander, dann einer daneben
    for (let k = 0; k < 7; k++) {
      await p.waitForFunction(() => { const g = __app.world.stapel; return g.halt?.(); });
      const [a, z] = await p.evaluate((k) => { const w = __app.world, s = w.stapel.halt(), y = 420, f = (x) => { let lo = 0, hi = innerWidth; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (w.planeX(m, y) < x) lo = m; else hi = m; } return lo; }; return [f(s.x), f(k < 6 ? 0 : 1.5)]; }, k);
      await p.mouse.move(a, 420); await p.mouse.down(); await p.mouse.move((a + z) / 2, 420); await p.mouse.move(z, 420); await p.mouse.up(); await p.waitForTimeout(1700);
      if (k === 5) { await p.shot('111-turm'); assert.equal(await p.evaluate(() => __app.pref('turm').length), 6); }
    }
    await p.waitForTimeout(1500); assert.equal(await p.evaluate(() => __app.pref('turm').length), 6); await p.waitForTimeout(8000); await p.tap('Genug'); await p.getByText('Er steht noch.').waitFor(); await p.tap('leichter'); await p.home(); await p.waitForTimeout(2000); await p.shot('112-start-turm');
    await p.evaluate(() => __app.go('zupfen')); await p.waitForTimeout(1500); await p.tap('Aufnehmen'); const q = await p.locator('canvas.harfe').boundingBox();
    for (const i of [2, 4, 5, 7]) { await p.mouse.click(q.x + q.width * (i + 0.5) / 9, q.y + q.height / 2); await p.waitForTimeout(260); } await p.mouse.move(q.x + 8, q.y + 80); await p.mouse.down(); await p.mouse.move(q.x + q.width - 8, q.y + 90, { steps: 12 }); await p.mouse.up();
    await p.tap('Fertig'); await p.waitForTimeout(1200); await p.shot('113-zupfen'); assert.ok(await p.evaluate(() => __app.store.all('lied')[0].d.n.length) > 9); await p.tap('Stopp'); await p.tap('Deine Lieder'); await p.shot('114-lieder'); await p.tap('Anhören'); await p.getByRole('button', { name: 'Stopp' }).waitFor(); await p.tap('Genug');
    await p.evaluate(() => __app.go('kleiner')); await p.getByLabel('Was ist gerade zu groß?').fill('Zimmer aufräumen'); await p.shot('115-kleiner'); await p.tap('Selbst zerlegen'); await p.getByLabel('Schritt 1').fill('Aufstehen'); await p.getByLabel('Schritt 2').fill('Eine Tasse in die Küche'); await p.shot('116-schritte'); await p.tap('So machen wir es'); await p.shot('117-nur'); await p.tap('Erledigt'); await p.tap('Reicht für heute'); await p.home();
    await p.tap('Noch mehr'); await p.getByRole('button', { name: /Kleiner machen/ }).click(); await p.getByRole('button', { name: /Zimmer aufräumen/ }).click(); await p.tap('Erledigt'); await p.getByText('Das war alles.').waitFor(); await p.shot('118-fertig'); await p.tap('gleich'); await p.home();
    await p.evaluate(() => __app.go('warum')); await p.shot('119-warum'); await p.getByRole('button', { name: /Warum klopft/ }).click(); await p.shot('120-karte'); await p.getByLabel('Schließen').click(); await p.getByRole('button', { name: /Warum fange ich/ }).click(); await p.tap('Kleiner machen'); await p.getByLabel('Was ist gerade zu groß?').waitFor();
  },
  async tablet() {
    const p = await open('tablet', { viewport: { width: 1194, height: 834 }, hasTouch: true });
    await onboard(p); await seed(p); await p.shot('50-start'); await p.tap('Lichtblick'); await p.shot('51-licht'); await p.keyboard.press('Escape'); await p.home();
    await p.tap('Anlehnen'); await p.getByRole('radio', { name: 'Takt vorgeben' }).click(); await p.shot('52-vor'); await p.tap('Los'); await p.waitForTimeout(4000); await p.shot('53-vor-lauf'); await p.keyboard.press('Escape'); await p.home();
    await p.getByRole('button', { name: 'Rückblick' }).click(); await p.shot('54-rueckblick'); await p.keyboard.press('Escape'); await p.home();
    await p.tap('Bewegen'); await p.locator('.gang').nth(1).click(); await p.waitForTimeout(4500); await p.shot('55-uebung'); await p.evaluate(() => __app.go('sterne')); await p.waitForTimeout(3500); await p.shot('56-sterne'); await p.evaluate(() => __app.go('stapeln')); await p.waitForTimeout(2500); await p.shot('57-stapeln'); await p.evaluate(() => __app.go('zupfen')); await p.waitForTimeout(1500); await p.shot('58-zupfen'); await p.evaluate(() => __app.go('decke')); await p.waitForTimeout(2500); await p.shot('59-decke'); await p.evaluate(() => { __app.store.setOne('ticke', Object.fromEntries(['hyperfokus', 'sensibel', 'zeit', 'akku', 'reize', 'drachen', 'eule', 'maske'].map((k) => [k, { v: 'ja', h: [0] }]))); __app.applyFlicken(); __app.go('ich'); }); await p.waitForTimeout(3000); await p.shot('60-ich'); await p.evaluate(() => __app.go('ich', 'sensibel')); await p.shot('61-ich');
  },
  async klein() {
    const p = await open('klein', { viewport: { width: 360, height: 640 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
    await onboard(p); await seed(p); await p.shot('60-start');
    for (const r of ['wetter', 'atmen', 'abgeben', 'bewegen', 'schlafen', 'licht', 'arbeiten', 'lager', 'viel', 'rueckblick', 'mehr', 'klang', 'morgen', 'hilfe', 'kraulen', 'sortieren', 'brief', 'raus', 'augen', 'geschichten', 'orte', 'sterne', 'decke', 'zupfen', 'stapeln', 'kleiner', 'tee', 'warum', 'alles', 'ich', 'mich', 'zeigen', 'plan', 'laternen', 'reise', 'draussen', 'funde']) { await p.evaluate((r) => __app.go(r), r); await p.waitForTimeout(150); await p.check(r); }
    await p.setViewportSize({ width: 740, height: 360 }); await p.evaluate(() => __app.home()); await p.shot('61-quer'); await p.evaluate(() => __app.go('viel')); await p.shot('62-quer-viel'); await p.evaluate(() => __app.go('zupfen')); await p.shot('63-quer-zupfen'); await p.evaluate(() => __app.go('sterne')); await p.shot('64-quer-sterne');
  },
  // Klang: jede Schicht hörbar, nichts übersteuert
  async ton() {
    const p = await open('ton', { viewport: { width: 390, height: 844 } }); await onboard(p);
    const r = await p.evaluate(async () => {
      const s = __app.sound, c = s.ctx, a = c.createAnalyser(); a.fftSize = 32768; s.master.connect(a); s.setVolume(1); const buf = new Float32Array(a.fftSize), out = { zustand: c.state };
      const wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const m = async (ms) => { let pk = 0, e = 0, n = 0; for (let t = 0; t < ms; t += 400) { await wait(400); a.getFloatTimeDomainData(buf); for (const v of buf) { pk = Math.max(pk, Math.abs(v)); e += v * v; n++; } } return [+Math.sqrt(e / n).toFixed(4), +pk.toFixed(2)]; };
      __app.autoSound = () => {}; const back = __app.world.st; back.lazy = true;
      for (const id of Object.keys(s.layers)) { s.mix({ [id]: 0.6 }, 0.05); await wait(400); out[id] = await m({ saiten: 11000, atem: 5000, voegel: 9000, wellen: 6000 }[id] || 2400); }
      s.mix({}, 0.05); await wait(500); s.purring(1, 0.6); await wait(900); out.kraulen = await m(1200); s.purring(0, 0); await wait(1500);
      s.stein(0.2); s.stein(0.5); out.stein = await m(400); s.hum(); out.hm = await m(1200); s.chime('ok'); out.glocke = await m(1200); return out;
    });
    console.log('Klang [Lautheit, Spitze]:', JSON.stringify(r));
    for (const [k, v] of Object.entries(r)) if (Array.isArray(v)) { assert.ok(v[0] > 0.002, `${k} ist stumm`); assert.ok(v[1] < 1.6, `${k} zu laut: ${v[1]}`); }
  },
  // Als Seite in claude.ai: nachgebautes Konto mit Speicher, zweites Gerät bekommt alles
  async konto() {
    const mock = (seed) => { const docs = new Map(Object.entries(seed || {})), subs = new Set(); const snap = () => ({ docs: [...docs].map(([id, d]) => ({ id, data: () => d })), metadata: { fromCache: false, hasPendingWrites: false } }); globalThis.__docs = docs; const fire = () => subs.forEach((f) => f(snap()));
      globalThis.claude = { use: async (n) => ({ db: { collection: () => ({ doc: (id) => ({ set: async (d) => { docs.set(id, JSON.parse(JSON.stringify(d))); setTimeout(fire, 5); } }), onSnapshot: (f) => { subs.add(f); setTimeout(() => f(snap()), 300); } }) }, user: { id: async () => 'u1' }, tts: { speak: async (t) => { (globalThis.__gesagt ||= []).push(t); await new Promise((r) => setTimeout(r, 400)); }, stop: async () => {} }, sample: { json: async (t) => { (globalThis.__gefragt ||= []).push(t); await new Promise((r) => setTimeout(r, 300)); return t.includes('schon_versucht') ? { schritte: ['Tür aufmachen', 'Ein Teil aufheben'] } : { schritte: ['1. Aufstehen', 'Fünf Socken einsammeln', 'Aufhören'] }; } }, downloads: { save: async (o) => { globalThis.__saved = o; } } })[n] || null }; };
    const one = async (seed) => { const c = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'de-DE' }); const p = await c.newPage(); p.setDefaultTimeout(30000); p.on('pageerror', (e) => problems.push(`konto: ${e.message}`)); await p.addInitScript(() => { globalThis.requestAnimationFrame = (f) => setTimeout(() => f(performance.now()), 90); }); await p.addInitScript(mock, seed); await p.goto(url.replace('dist/index', 'dist/artifact/index')); await p.waitForFunction(() => globalThis.__app?.world && !document.querySelector('.laden')); p.tap = (t) => p.getByRole('button', { name: t, exact: true }).first().click(); p.home = () => p.getByRole('heading', { name: /Was brauchst du/ }).waitFor(); return p; };
    const p = await one(); await onboard(p); await p.tap('Lichtblick'); await p.getByRole('textbox').fill('Warme Socken'); await p.tap('In sein Fell stecken'); await p.tap('leichter'); await p.home();
    await p.getByRole('button', { name: 'Einstellungen' }).click(); await p.getByText('privat in deinem Claude-Konto').waitFor(); await p.tap('Sicherung speichern'); await p.waitForFunction(() => globalThis.__saved?.data.includes('Warme Socken')); await p.waitForTimeout(1200);
    await p.evaluate(() => __app.go('geschichten')); await p.getByRole('button', { name: /Fluss/ }).click(); await p.waitForFunction(() => globalThis.__gesagt?.length >= 3); await p.tap('Aufhören');
    await p.evaluate(() => __app.go('kleiner')); await p.getByLabel('Was ist gerade zu groß?').fill('Zimmer'); await p.tap('Claude soll zerlegen'); await p.getByLabel('Schritt 2').waitFor(); assert.equal(await p.getByLabel('Schritt 1').inputValue(), 'Aufstehen'); await p.tap('So machen wir es'); await p.tap('Noch zu groß'); await p.getByText('Noch kleiner').waitFor(); await p.tap('So machen wir es'); await p.getByText('Tür aufmachen').waitFor();
    assert.equal(await p.evaluate(() => __app.store.all('schritte')[0].d.steps.length), 4);
    await p.evaluate(() => __app.go('kleiner')); await p.getByLabel('Was ist gerade zu groß?').fill('Ich will nicht mehr leben'); await p.tap('Claude soll zerlegen'); await p.tap('Menschen erreichen'); await p.getByText('116 111').waitFor(); assert.equal(await p.evaluate(() => __gefragt.length), 2, 'Notlagen gehen nicht an Claude');
    const docs = await p.evaluate(() => Object.fromEntries(__docs)); assert.ok(JSON.stringify(docs).includes('Warme Socken'));
    const q = await one(docs); await q.home(); assert.equal(await q.evaluate(() => __app.store.one('ich').riese), 'Brumm'); assert.equal(await q.evaluate(() => __app.store.all('moment').length), 1);
  },
  async sprache() {
    const heim = (p, r) => p.getByRole('heading', { name: r }).waitFor(), da = (p) => p.waitForFunction(() => globalThis.__app?.world && !document.querySelector('.laden'));
    // Handy auf Englisch, aber schon deutsche Einträge: bleibt Deutsch
    const p = await open('sprache', { viewport: { width: 390, height: 844 }, locale: 'en-US', timezoneId: 'America/New_York' });
    await p.getByRole('heading', { name: 'There’s someone lying there.' }).waitFor(); await p.getByRole('radio', { name: 'Deutsch' }).click(); await p.getByRole('button', { name: 'Näher rangehen' }).waitFor(); await da(p); await onboard(p);
    await p.evaluate(() => { localStorage.removeItem('anlehnen-sprache'); }); await p.reload(); await da(p); await p.home();
    // Umschalten in den Einstellungen und zurück, Einträge bleiben
    await p.getByRole('button', { name: 'Einstellungen' }).click(); await p.getByRole('radio', { name: 'English' }).click(); await p.waitForFunction(() => document.documentElement.lang === 'en'); await da(p); await heim(p, /What do you need, Kim/); assert.equal(await p.title(), 'Lean On');
    // Hilfe nach Land, von Hand umstellbar
    await p.evaluate(() => __app.go('hilfe')); await p.getByRole('link', { name: '911' }).waitFor(); await p.shot('400-hilfe-us'); await p.locator('#land').selectOption('TR'); await p.waitForTimeout(600); await da(p); await p.evaluate(() => __app.go('hilfe')); await p.getByRole('link', { name: '112' }).first().waitFor(); await p.shot('401-hilfe-tr');
    await p.getByLabel('Close').click(); await p.getByRole('button', { name: 'Settings' }).click(); await p.shot('402-einstellungen'); await p.getByRole('radio', { name: 'Türkçe' }).click(); await p.waitForFunction(() => document.documentElement.lang === 'tr'); await da(p); await heim(p, /Neye ihtiyacın var, Kim/); await p.shot('403-tuerkisch'); await p.getByRole('button', { name: 'Ayarlar' }).click(); await p.getByRole('radio', { name: 'Deutsch' }).click(); await p.waitForFunction(() => document.documentElement.lang === 'de'); await da(p); await p.home();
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
