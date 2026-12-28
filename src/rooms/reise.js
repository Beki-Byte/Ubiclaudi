import { h, btn, buzz, say, choice, dateText } from '../ui.js';
import { sun } from '../almanac.js';
import { PROBEN, PROBE, UNTERWEGS, WEGE, FUNDE, los } from '../proben.js';
import { klingtNachNot } from '../schritte.js';

const KLANG = { steppe: { wind: 0.4, grillen: 0.15 }, wald: { wind: 0.25, voegel: 0.4 }, felder: { wind: 0.3, voegel: 0.25, grillen: 0.15 }, dorf: { wind: 0.2, voegel: 0.12 }, see: { wellen: 0.4, wind: 0.2 }, heide: { wind: 0.35, grillen: 0.25 }, berge: { wind: 0.6 }, meer: { wellen: 0.6, wind: 0.3 }, platz: { wind: 0.12, voegel: 0.2 } };
// Nachts geht es kurz vor Sonnenaufgang los, sonst jetzt
export function startzeit(now = Date.now()) {
  if (sun(now).alt > -4) return now;
  const d = new Date(now); d.setHours(2, 0, 0, 0); for (let i = 0; i < 100; i++) { const t = +d + i * 6e5; if (sun(t).alt > -5) return t; } return now;
}
const leer = () => { const p = new Proxy(() => p, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : p), set: () => true, apply: () => p }); return p; };
const zug = (app) => app.mich.br.ruhig || matchMedia('(prefers-reduced-motion: reduce)').matches;
const fund = (store, topf) => { const hat = new Set(store.all('fund').map((f) => f.d.name)), da = FUNDE[topf].filter((f) => !hat.has(f[0])); if (!da.length) return null; const f = da[Math.floor(Math.random() * da.length)]; store.add('fund', { name: f[0] }); return f; };

export function reise(app, wohin) {
  const { world, ui, sound, store } = app, still = zug(app), flach = !!world.flach, erst = !app.pref('reise', 0), er = store.one('ich')?.riese || 'Er';
  let R = null, weg = false, ziel = null, land = '', textT = 0, schnell = false; const uhren = [];
  const spaeter = (f, ms) => { const u = setTimeout(() => !weg && f(), ms); uhren.push(u); return u; };
  const big = h('div.ansage.mittel', { 'aria-live': 'polite' }), sub = h('p.dazu', { 'aria-live': 'polite' }), box = h('div'), leiste = h('div.reihe', { style: { 'justify-content': 'center' } }), raus = btn('Absteigen', () => app.home(), 'neben');
  const buehne = ui.stage([h('div'), raus], [big, sub, box, leiste]); buehne.classList.add('fahrt');
  let ab = null;
  app.onLeave(() => { weg = true; uhren.forEach(clearTimeout); ab?.(); world.reise.ende(); world.clock(null); app.dim(0); app.applyTraum(); app.applyOrt?.(); app.autoSound(); });
  const sag = (a, b = '') => { big.textContent = a; sub.textContent = b; clearTimeout(textT); };
  const kurz = (a) => { sag('', a); textT = spaeter(() => { sub.textContent = ''; }, 9000); };
  const knoepfe = (...b) => leiste.replaceChildren(...b);
  const klang = (k) => { if (sound.on) sound.mix(KLANG[k] || KLANG.steppe, 3); };
  world.st.lazy = false; app.dim(1); sag('');
  const aufbruch = (route, o = {}) => { R = world.reise.los({ route: route.map(([art, len]) => ({ art, len })), saat: 1 + Math.floor(Math.random() * 900), still, raffer: still ? 0 : 40, ...o }) || leer(); land = ''; R.tritt?.((x, z, nass) => { if (!R.platz.belebt) sound.tritt(nass, 0.42); }); };
  const abblenden = (f) => { app.dim(1); spaeter(() => { f(); app.dim(0); }, 700); };

  // --- Unterwegs ---
  function steuer() {
    const BL = ['reiten', 'seite', 'vorn', 'weit'];
    if (still) { knoepfe(btn('Weiter', naechstes, 'haupt'), btn('Anders schauen', schau), btn('Foto', foto)); return; }
    const tempo = btn(schnell ? 'Langsamer' : 'Schneller', () => { schnell = !schnell; R.geh(schnell ? 8.5 : 5); tempo.textContent = schnell ? 'Langsamer' : 'Schneller'; }), halt = btn('Anhalten', () => { const an = halt.textContent === 'Anhalten'; R.geh(an ? 0 : schnell ? 8.5 : 5); halt.textContent = an ? 'Weiter' : 'Anhalten'; });
    knoepfe(btn('Anders schauen', schau, 'haupt'), tempo, halt, btn('Foto', foto));
    function schau() { R.setBlick(BL[(BL.indexOf(R.blick) + 1) % BL.length]); world.st.drag.x = world.st.drag.y = 0; }
  }
  function schau() { const BL = ['seite', 'reiten', 'vorn', 'weit']; R.setBlick(BL[(BL.indexOf(R.blick) + 1) % BL.length]); }
  const foto = () => { world.reise.foto((b) => b && app.saveFile('unterwegs.png', b)); buzz(15); };
  // Ruhige Fassung: keine Fahrt, sondern ein stehendes Bild nach dem anderen
  let station = 0, weite = [];
  function naechstes() { station++; if (ziel !== 'los' && station >= weite.length - 1) { ankunft(); return; } if (station >= weite.length - 1) weite.push(...los(4).slice(1)); abblenden(() => { const b = R.blick; aufbruch(weite, { ab: weite.slice(0, station).reduce((a, x) => a + x[1], 0) + weite[station][1] / 2 }); R.setBlick(b === 'eigen' ? 'seite' : b); zeig(weite[station][0]); }); }
  function zeig(k) { land = k; klang(k); const t = UNTERWEGS[k]; kurz(t[Math.floor(Math.random() * t.length)]); }
  function fahr(k) {
    ziel = k; app.setPref('reise', 1); sag('');
    weite = k === 'los' ? los(7) : WEGE[k].route;
    abblenden(() => {
      station = 0; aufbruch(weite, { ab: still ? weite[0][1] / 2 : 30 }); steuer();
      if (still) { R.setBlick('seite'); zeig(weite[0][0]); return; }
      R.geh(5); kurz(erst ? 'Halt dich gut fest. Ziehen zum Umschauen.' : 'Und los.');
      if (k !== 'los') R.halteBei(R.laenge() - weite.at(-1)[1] * 0.42, () => ankunft());
      ab?.(); ab = world.onFrame(() => { const g = R.gelaende; if (g !== land && !R.platz.belebt) { if (land) zeig(g); else { land = g; klang(g); } } if (ziel === 'los' && R.laenge() - R.weg < 800) { const l = los(3).at(-1); R.mehr({ art: l[0], len: l[1] }); } });
    });
  }
  function ankunft() {
    ab?.(); ab = null; const w = WEGE[ziel]; if (still) abblenden(() => { aufbruch(weite, { ab: weite.reduce((a, x) => a + x[1], 0) - weite.at(-1)[1] * 0.42 }); zielblick(); });
    else zielblick(); klang(ziel); sound.hum(true); sag(w.da, w.dazu);
    knoepfe(btn('Noch kurz bleiben', () => { sag(''); knoepfe(btn('Was hat er da?', () => gefunden(ziel), 'haupt'), btn('Foto', foto)); }, 'neben'), btn('Was hat er da?', () => gefunden(ziel), 'haupt'));
  }
  function zielblick() { R.setBlick(ziel === 'meer' ? 'kueste' : 'gipfel'); world.st.drag.x = world.st.drag.y = 0; R.er.zu.dreh = ziel === 'meer' ? -0.95 : 0; R.er.zu.nick = ziel === 'meer' ? 0 : 0.16; }
  function gefunden(topf) {
    const f = fund(store, topf); sound.chime('ein'); buzz(20); if (f) sag(f[0], `${f[1]} Er hat es dir mitgebracht.`); else sag('Nichts.', 'Er hat gesucht. Vielleicht hast du schon alles.');
    knoepfe(btn('Nach Hause', () => app.home(), 'haupt'), btn('Woanders hin', wahl), btn('Alle Fundstücke', () => app.go('funde')));
  }
  function wahl() {
    sag('Wohin?', erst ? `${er} trägt dich. Du musst nichts können.` : ''); box.replaceChildren(); raus.textContent = 'Absteigen';
    knoepfe(...(flach ? [] : [btn('Zum Meer', () => fahr('meer'), 'haupt'), btn('In die Berge', () => fahr('berge'), 'haupt'), btn('Einfach los', () => fahr('los'), 'haupt')]), btn('In die Stadt', stadtfrage, flach ? 'haupt' : 'neben'), store.all('fund').length ? btn('Fundstücke', () => app.go('funde')) : '');
  }

  // --- In der Stadt: üben, was draußen schwer ist ---
  function stadtfrage() { sag('In der Stadt kannst du Sachen üben.', 'Bus fahren, bestellen, anrufen. Nichts davon passiert in echt, und er schaut die ganze Zeit übers Dach.'); knoepfe(btn('Hinreiten', () => stadt(), 'haupt'), btn('Doch woanders hin', wahl)); }
  const ST = [['steppe', 60], ['wald', 90], ['felder', 130], ['platz', 230], ['dorf', 400]], MITTE = 395;
  const stehBei = (p) => MITTE - p.kopf - 13.2;
  function stadt(gleich) {
    ziel = 'stadt'; app.setPref('reise', 1); sag(''); knoepfe();
    if (flach) { R = leer(); liste(); return; }
    abblenden(() => {
      aufbruch(ST, { ab: still || gleich ? stehBei(PROBEN[1]) : 150 }); ab?.(); ab = null;
      if (still || gleich) { da(); return; }
      R.geh(6); R.setBlick('reiten'); klang('felder'); kurz('Da hinten sind Dächer.'); knoepfe(btn('Gleich da sein', () => abblenden(() => { aufbruch(ST, { ab: stehBei(PROBEN[1]) }); da(); })));
      R.halteBei(stehBei(PROBEN[1]), da);
    });
  }
  function da() { klang('platz'); hinter(PROBEN[1]); R.platz.leute([[-22, 10.6, L], [-20.4, -10, 0.4], [-23, -20, 2.8]]); R.eigenerBlick({ p: [-52, 9, 6], t: [-19, 7.6, -2], tt: [-19, 4, -1], wide: 34, tall: 19 }); liste(); }
  const L = -1.57;
  const hinter = (p) => { R.er.zu.dreh = 1.3; R.er.zu.nick = -0.3; R.er.zu.senk = p?.senk ?? 4.6; };
  function liste() {
    raus.textContent = 'Zurück ins Lager'; const letzte = store.all('probe').map((x) => x.d.id);
    sag('Was magst du ausprobieren?'); box.replaceChildren(h('div.probenwahl', {}, ...PROBEN.map((p) => btn(p.name, () => probe(p), letzte.at(-1) === p.id ? 'haupt' : 'neben')))); knoepfe();
  }
  function probe(p) {
    box.replaceChildren(); raus.textContent = 'Zurück zu ihm'; let i = -1;
    const ort = () => { const m = stehBei(p); if (Math.abs(R.weg - m) > 0.5 && !flach) { abblenden(() => { aufbruch(ST, { ab: m }); hinter(p); stell(p, 0, true); R.eigenerBlick(p.blick); world.reise.neu(); klang('platz'); }); return; } hinter(p); stell(p, 0, true); R.eigenerBlick(p.blick); };
    ort(); sag(p.name, 'Es gibt keine falsche Antwort. Du kannst jederzeit zu ihm zurück.'); knoepfe(btn('Anfangen', () => weiter(), 'haupt'), btn('Etwas anderes', liste));
    const weiter = () => {
      i++; if (i >= p.st.length) { ende(p); return; }
      const s = p.st[i]; if (i) stell(p, i); sag('', s.da); sub.classList.add('gross1');
      knoepfe(...s.o.map(([k, a]) => btn(k, () => { sag('', a); buzz(10); sound.pluck(2 + (i % 5), 0.25); knoepfe(btn('Weiter', weiter, 'haupt'), btn('Kurz atmen', () => atem(() => { sag('', a); knoepfe(btn('Weiter', weiter, 'haupt')); }))); leiste.firstChild.focus({ preventScroll: true }); })));
    };
  }
  function stell(p, i, sofort) {
    const s = p.st[i]; if (s.l) R.platz.leute(s.l); if (s.bus) R.platz.bus(s.bus); else if (!i) R.platz.bus(null);
    if (s.wo) { const [x, z, ry, sitzt, drin] = s.wo; if (sofort) R.platz.stelle(x, z, ry, sitzt); else R.platz.geh(x, z, ry, sitzt, drin); }
  }
  function atem(dann) {
    let n = 0; knoepfe(btn('Reicht', () => { n = 99; world.breathe(null); dann(); }));
    const zug1 = () => { if (weg || n >= 3) { if (n < 99) { world.breathe(null); dann(); } return; } n++; sag('Ein', 'Er atmet mit.'); world.breathe(1); spaeter(() => { if (n > 90) return; sag('Aus', 'Länger als ein.'); world.breathe(0); spaeter(zug1, 6000); }, 4000); }; zug1();
  }
  function ende(p) {
    if (p.id === 'bus') R.platz.bus('fährt'); sound.chime('ok'); sag('Das war die Probe.', 'Beim zweiten Mal ist es meistens schon langweiliger. Das ist der ganze Trick.');
    knoepfe(btn('Für draußen', () => app.go('draussen', p.id), 'haupt'), btn('Noch mal', () => probe(p)), btn('Etwas anderes', liste));
  }
  // „Zurück zu ihm“ gilt überall: erst auf seinen Kopf, dann nach Hause
  raus.addEventListener('click', (e) => { if (raus.textContent !== 'Zurück zu ihm') return; e.stopImmediatePropagation(); sub.classList.remove('gross1'); if (flach) { liste(); return; } abblenden(() => { aufbruch(ST, { ab: MITTE + 40 }); R.setBlick('reiten'); R.er.zu.auge = 1; sound.hum(true); raus.textContent = 'Zurück ins Lager'; sag('Er hat dich wieder.', 'Aufhören zählt auch. Du weißt jetzt, wie sich der Anfang anfühlt.'); knoepfe(btn('Ein Stück reiten', () => fahr('los'), 'haupt'), btn('Etwas anderes üben', () => stadt(true))); }); }, true);

  // Umschauen mit dem Finger
  let p0 = null;
  buehne.addEventListener('pointerdown', (e) => { if (e.target.closest('button,input,textarea')) return; p0 = [e.clientX, e.clientY]; });
  buehne.addEventListener('pointermove', (e) => { if (!p0) return; world.drag(e.clientX - p0[0], e.clientY - p0[1]); p0 = [e.clientX, e.clientY]; });
  for (const k of ['pointerup', 'pointercancel', 'pointerleave']) buehne.addEventListener(k, () => { p0 = null; });

  spaeter(() => {
    if (flach) { app.dim(0); if (wohin === 'stadt') stadt(); else wahl(); return; }
    world.inner(0.6, -0.1); world.clock(startzeit());
    if (wohin === 'stadt') { stadt(true); return; }
    aufbruch([['steppe', 300], ['wald', 300]], { ab: 90, raffer: 0 }); R.setBlick('vorn'); klang('steppe'); app.dim(0);
    if (!erst) { wahl(); return; }
    R.er.zu.senk = 6.4; R.er.tick(6, 0, () => 0, true); sag('Er steht auf.'); sound.tritt(false, 0.7); buzz([40, 80, 40]);
    spaeter(() => { R.er.zu.senk = 0; sound.tritt(false, 0.6); sub.textContent = 'Zum ersten Mal, seit du hier wohnst.'; }, 1600); spaeter(() => { sound.hum(true); wahl(); }, 6200);
  }, 700);
}

// Aus der Probe wird ein kleiner Schritt draußen, mit einer Vermutung zum Vergleichen
export function draussen(app, arg) {
  const { ui, store, world } = app; world.view('heim'); world.act('sit');
  const alt = typeof arg === 'object' && arg ? arg : null, p = PROBE[alt ? alt.d.id : arg] || PROBEN[0];
  if (alt) {
    const s = ui.sheet('Wie war es?'), t = h('textarea', { id: 'war', rows: 2, maxLength: 300, placeholder: 'z. B. Keiner hat geschaut.' }); let war = null;
    s.add(h('p', {}, `„${p.raus[alt.d.stufe]}“`), alt.d.denk ? h('p.leise', {}, `Du hast vorher gedacht: „${alt.d.denk}“`) : null,
      choice('Wie war es?', [['leichter', 'leichter als gedacht'], ['gleich', 'wie gedacht'], ['schwerer', 'schwerer als gedacht'], ['nicht', 'hab ich gelassen']], null, (v) => { war = v; }),
      h('label', { htmlFor: 'war' }, 'Was ist wirklich passiert?'), t,
      btn('Merken', () => { if (!war) { say('Tipp erst an, wie es war.'); return; } const text = t.value.trim(); store.patch(alt.id, { war, was: text }); if (klingtNachNot(text)) { app.go('hilfe'); return; } const st = alt.d.stufe;
        fertig({ leichter: ['Der Kopf hatte unrecht.', 'Schreib dir das hinter die Ohren. Er tut es auch, da ist mehr Platz.'], gleich: ['Du wusstest es vorher und hast es trotzdem gemacht.', 'Das ist mehr, als es klingt.'], schwerer: ['Das war viel.', st ? `Beim nächsten Mal darf es kleiner sein, zum Beispiel: „${p.raus[st - 1]}“.` : 'Mach heute etwas Weiches.'], nicht: ['Auch gut.', st ? `Vielleicht war der Schritt zu groß. Kleiner wäre: „${p.raus[st - 1]}“.` : 'Er läuft nicht weg. Der Schritt auch nicht.'] }[war]); }, 'haupt'));
    const fertig = ([a, b]) => { const f = ui.sheet(a); f.add(h('p', {}, b), h('div.reihe', {}, btn('Fertig', () => app.home(), 'haupt'), btn('Noch mal üben', () => app.go('reise', 'stadt')))); };
    return;
  }
  const s = ui.sheet('Für draußen', { big: true }); let stufe = null; const denk = h('textarea', { id: 'denk', rows: 2, maxLength: 200, placeholder: 'z. B. Alle schauen mich an.' });
  const wahl = h('div.stufen', { role: 'radiogroup', 'aria-label': 'Schritt' }, ...p.raus.map((t, i) => h('button.gang.wahlgang', { type: 'button', role: 'radio', 'aria-checked': 'false', onclick: (e) => { stufe = i; for (const b of wahl.children) b.setAttribute('aria-checked', String(b === e.currentTarget)); } }, h('span', {}, t))));
  s.add(h('p', {}, `${p.name}, in echt. Such dir den Schritt, der ein bisschen kribbelt, aber geht. Von oben nach unten wird es schwerer.`), wahl,
    h('label', { htmlFor: 'denk' }, 'Was glaubst du, passiert dabei?'), h('p.leise', {}, 'Danach vergleichst du. Meistens lag der Kopf daneben.'), denk,
    h('div.reihe', {}, btn('Merken', () => { if (stufe === null) { say('Such dir erst einen Schritt aus.'); return; } const text = denk.value.trim(); if (klingtNachNot(text)) { app.go('hilfe'); return; } for (const x of store.all('probe')) if (!x.d.war) store.patch(x.id, { war: 'offen' }); store.add('probe', { id: p.id, stufe, denk: text }); say('Gemerkt. Er drängelt nicht, er fragt nur einmal nach.'); app.home(); }, 'haupt'), btn('Lieber nicht', () => app.home())),
    h('p.leise', {}, 'Wenn dir so etwas große Angst macht, mach es nicht allein. Nimm jemanden mit, dem du vertraust, oder plan es in der Therapie. Dort heißt das Exposition und klappt am besten zu zweit.'));
  const fr = store.all('probe').filter((x) => x.d.war && x.d.war !== 'offen').slice(-6).reverse();
  if (fr.length) s.add(h('h3', {}, 'Bisher'), ...fr.map((x) => h('div.fund', {}, h('b', {}, PROBE[x.d.id]?.raus[x.d.stufe] || ''), x.d.denk ? h('span', {}, `Gedacht: ${x.d.denk}`) : null, h('span', {}, `Gewesen: ${x.d.was || { leichter: 'leichter als gedacht', gleich: 'wie gedacht', schwerer: 'schwerer als gedacht', nicht: 'gelassen' }[x.d.war]}`))));
}
export const offeneProbe = (store, jetzt = Date.now()) => store.all('probe').filter((x) => !x.d.war && !x.d.gefragt && jetzt - x.d.t > 18 * 3600e3).at(-1) || null;

export function funde(app) {
  const { ui, store, world } = app; world.view('lager'); world.act('sit');
  const s = ui.sheet('Fundstücke', { big: true }), alle = Object.values(FUNDE).flat(), l = store.all('fund').slice().reverse();
  s.add(h('p', {}, l.length ? 'Alles, was er dir von unterwegs mitgebracht hat.' : 'Noch nichts. Er bringt von jeder Reise etwas mit.'), ...l.map((x) => { const f = alle.find((a) => a[0] === x.d.name); return h('div.fund', {}, h('b', {}, x.d.name), h('span', {}, f?.[1] || ''), h('span.leise', {}, dateText(x.d.t, { day: 'numeric', month: 'long' }))); }), btn('Losreiten', () => app.go('reise'), 'haupt'));
}
