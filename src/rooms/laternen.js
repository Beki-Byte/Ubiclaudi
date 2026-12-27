import { h, btn, buzz } from '../ui.js';
import { KARTE, kenne } from '../ticks.js';
import { sun } from '../almanac.js';
import { klingtNachNot } from '../schritte.js';

const IMMER = ['Du musst nichts leisten, um hier zu sitzen.', 'Was du heute nicht geschafft hast, läuft nicht weg. Es kann gar nicht laufen.', 'Jemand hat schon mal wegen dir gelacht, und nicht über dich.', 'Du darfst dich ändern, ohne dich vorher zu entschuldigen.', 'Auch ein schlechter Tag hat nur einen Abend.', 'Es gibt Leute, die dich noch nicht kennen und sich freuen werden.', 'Dein Tempo ist ein Tempo.', 'Du bist kein Projekt.', 'Ausruhen ist nicht das Gegenteil von etwas.', 'Er hat dich hochgehoben. Du warst nicht zu schwer.'];
// Sätze, die zu dieser Person gehören: Stärken aus dem Heft, Lichtblicke, frühere Laternen
export function saetze(store, n = 9, zufall = Math.random) {
  const misch = (a) => a.map((x) => [zufall(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const text = (k) => misch(store.all(k).map((x) => x.d.text).filter((t) => t && t.length < 170));
  const heft = misch(kenne(store.one('ticke') || {}).map((k) => KARTE[k.id].gut)), z = store.one('zettel')?.text;
  const eig = [...text('laterne').slice(0, 2), ...heft.slice(0, 3), ...text('moment').slice(0, 3), ...(z ? [z] : [])];
  return misch([...new Set([...eig, ...misch(IMMER)])].slice(0, n));
}
// Wenn draußen Tag ist, wird es hier trotzdem Abend: der Moment, in dem die Sonne vier Grad unter dem Rand steht.
export function daemmerung(now = Date.now()) {
  if (sun(now).alt < -3) return null;
  const d = new Date(now); d.setHours(13, 0, 0, 0); for (let i = 0; i < 80; i++) { const t = +d + i * 600e3; if (sun(t).alt < -4) return t; } return null;
}
export function laternen(app) {
  const { world, ui, sound, store } = app, erst = !app.pref('laterne', 0), ruhig = app.mich.br.ruhig || matchMedia('(prefers-reduced-motion: reduce)').matches, er = store.one('ich')?.riese || 'Er';
  const l = saetze(store); let i = -1, weg = false; const uhren = [];
  const spaeter = (f, ms) => uhren.push(setTimeout(() => !weg && f(), ms));
  const big = h('div.ansage.mittel', { 'aria-live': 'polite' }), sub = h('p.dazu', { 'aria-live': 'polite' }), box = h('div'), leiste = h('div.reihe', { style: { 'justify-content': 'center' } });
  const buehne = ui.stage([h('div'), btn('Runterklettern', () => app.home(), 'neben')], [big, sub, box, leiste]);
  app.onLeave(() => { weg = true; uhren.forEach(clearTimeout); world.laternen.stop(); world.eye(0); world.clock(null); world.breathe(null); app.applyTraum(); app.dim(0); app.autoSound(); });
  if (erst) app.setPref('laterne', 1);
  app.dim(1); world.st.lazy = false;
  if (sound.on) sound.mix({ saiten: 0.4, atem: 0.35, grillen: 0.12, wind: 0.12 }, 1.5);
  const knoepfe = () => leiste.replaceChildren(btn('Eine Laterne nehmen', () => lies((i + 1) % l.length), 'haupt'), btn('Eigene Laterne', () => eigene()));
  const lies = (k) => { i = k; box.replaceChildren(); big.textContent = l[k]; sub.textContent = ''; world.laternen.blink(k); sound.pluck(2 + (k % 6), 0.35); buzz(20); };
  spaeter(() => {
    world.view('laternen'); world.act('kopf'); world.inner(0.62, -0.35); world.clock(daemmerung()); world.laternen.start(l.length, ruhig); world.dream(false);
    big.textContent = erst ? 'Er hat dich hochgehoben.' : 'Da oben ist noch dein Platz.';
    sub.textContent = erst ? 'Ganz vorsichtig. Von hier sieht man alles.' : ''; app.dim(0);
  }, app.mich.br.ruhig ? 50 : 1300);
  spaeter(() => { world.eye(1); sound.hum(true); }, 3400);
  spaeter(() => { sub.textContent = world.flach ? 'Heute steigen Laternen auf. Jede trägt einen Satz für dich.' : 'Jede Laterne trägt einen Satz für dich. Tipp eine an.'; knoepfe(); }, 4600);
  buehne.addEventListener('pointerup', (e) => { if (e.target.closest('button,textarea,.unten')) return; const p = world.laternen.pick(e.clientX, e.clientY); if (p !== null && leiste.childElementCount) lies(p); });
  function eigene() {
    big.textContent = 'Was soll fliegen?'; sub.textContent = 'Etwas Gutes, das wiederkommen darf. Oder etwas, das weg soll.';
    const t = h('textarea', { id: 'laterne', rows: 2, maxLength: 160, 'aria-label': 'Satz für die Laterne' }); box.replaceChildren(t); t.focus();
    const flieg = (halten) => {
      const text = t.value.trim(); if (!text) { t.focus(); return; }
      if (klingtNachNot(text)) { box.replaceChildren(); big.textContent = 'Das ist zu schwer für eine Laterne.'; sub.textContent = 'Damit solltest du nicht allein sein. Sag es einem Menschen, auch halb.'; leiste.replaceChildren(btn('Menschen erreichen', () => app.go('hilfe'), 'haupt'), btn('Zurück', () => { big.textContent = ''; sub.textContent = ''; knoepfe(); })); return; }
      if (halten) { store.add('laterne', { text }); l.push(text); }
      box.replaceChildren(); world.laternen.los(); sound.chime('ein'); big.textContent = halten ? 'Sie kommt wieder.' : 'Weg ist sie.'; sub.textContent = halten ? `${er} merkt sich, welche es war.` : 'Das steht jetzt nirgends mehr.'; knoepfe();
    };
    leiste.replaceChildren(btn('Soll wiederkommen', () => flieg(true), 'haupt'), btn('Soll weg', () => flieg(false)), btn('Doch nicht', () => { box.replaceChildren(); big.textContent = ''; sub.textContent = ''; knoepfe(); }));
  }
}
