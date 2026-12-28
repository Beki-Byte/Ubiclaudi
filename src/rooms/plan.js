import { notruf } from '../sprache.js';
import { schreiben as schreibHilfe } from '../hilfen.js';
import { h, btn, say } from '../ui.js';

// Vorher aufgeschrieben, weil man mittendrin schlecht denken kann.
const TEILE = [
  ['merk', 'Daran merke ich, dass es kippt', 'z. B. Ich antworte niemandem mehr. Alles fühlt sich taub an.'],
  ['allein', 'Das hilft mir allein', 'z. B. Musik, kalte Luft, duschen, was ich in der Therapie gelernt habe'],
  ['ort', 'Dahin kann ich gehen, damit ich nicht allein bin', 'z. B. in die Küche, zu jemandem ins Zimmer'],
  ['wer', 'Diesen Menschen sage ich, was los ist', 'Namen und Nummern'],
  ['fach', 'Diese Fachleute kenne ich', 'z. B. Therapie, Praxis, Klinik, mit Nummer'],
  ['sicher', 'So mache ich es mir sicher', 'z. B. was ich jemandem gebe, damit es nicht bei mir liegt'],
  ['wofuer', 'Dafür lohnt es sich, diese Nacht zu schaffen', 'Klein ist erlaubt. Auch eine Serie zählt.'],
];
const mitNummern = (t) => String(t).split(/(\+?\d[\d /-]{4,}\d)/).map((x, i) => (i % 2 ? h('a.nummer', { href: `tel:${x.replace(/[^\d+]/g, '')}` }, x) : x));

export function plan(app) {
  const p = app.store.one('plan');
  if (p && TEILE.some(([k]) => p[k])) lesen(app, p); else schreiben(app);
}
function lesen(app, p) {
  app.world.view('kopf'); app.world.eye(1); const s = app.ui.sheet('Mein Plan', { big: true }); app.onLeave(() => app.world.eye(0));
  s.add(h('p', {}, 'Von oben nach unten. Du musst nur bis dahin, wo es leichter wird.'),
    h('ol.plan', {}, TEILE.filter(([k]) => p[k]).map(([k, t]) => h('li', {}, h('b', {}, t), h('p', {}, mitNummern(p[k]))))),
    h('div.zitat', {}, h('p', {}, 'Wenn nichts davon reicht oder du Angst vor dir selbst hast: ', notruf ? h('a.nummer', { href: `tel:${notruf}` }, notruf) : 'Ruf den Notruf an', '. Schreiben geht auch: ', h('a', { href: schreibHilfe().url, target: '_blank', rel: 'noopener' }, schreibHilfe().number), '.')),
    h('div.reihe', {}, btn('Menschen erreichen', () => app.go('hilfe'), 'haupt'), btn('Zu viel gerade', () => app.go('viel')), btn('Ändern', () => schreiben(app))));
}
function schreiben(app) {
  app.world.view('kopf'); app.world.act('sit');
  const alt = app.store.one('plan'), s = app.ui.sheet('Mein Plan für schlimme Stunden', { big: true, onClose: () => (alt ? plan(app) : app.home()) }), f = {};
  s.add(h('p', {}, 'Schreib ihn, wenn es dir gut geht, am besten mit jemandem zusammen, zum Beispiel in der Therapie. Lücken sind okay.'));
  for (const [k, t, ph] of TEILE) { f[k] = h('textarea', { id: `plan_${k}`, rows: 2, maxLength: 500, placeholder: ph }); f[k].value = alt?.[k] || ''; s.add(h('label.feld', {}, t, f[k])); }
  s.add(btn('Plan merken', () => { app.store.setOne('plan', Object.fromEntries(TEILE.map(([k]) => [k, f[k].value.trim()]))); say('Gemerkt. Du findest ihn auch unter „Menschen erreichen“.'); plan(app); }, 'haupt'), h('p.leise.klein', {}, 'Geht es dir gerade nicht gut? Dann musst du hier nichts ausfüllen.'), btn('Menschen erreichen', () => app.go('hilfe')));
}
