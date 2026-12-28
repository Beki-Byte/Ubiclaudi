import { h, btn, choice, say, toggle } from '../ui.js';
import { KARTEN, KARTE, GRUPPEN, MERKE, SEINE, deuten, kenne, anleitung, alsText } from '../ticks.js';
import { flicken, anleitungBild } from '../flicken.js';
import { profil } from './mich.js';
import { ohneEssen } from '../mich.js';
import { zeit } from '../sprache.js';
import { clockMean, toMin, fromMin } from '../insight.js';

const daten = (app) => app.store.one('ticke') || {};
const merke = (app, id, neu) => app.store.setOne('ticke', { [id]: { ...(daten(app)[id] || {}), ...neu } });
const WORT = { ja: 'kenn ich', mal: 'manchmal', nein: 'nicht meins' };

export function ich(app, id) {
  if (KARTE[id]) { karte(app, id); return; }
  const { ui, world } = app, d = daten(app), hat = kenne(d).length + kenne(d, 'mal').length;
  if (!app.pref('heft', 0)) app.setPref('heft', 1);
  world.view('zelt'); world.act('sit');
  const s = ui.sheet('Wie ticke ich?', { big: true });
  const e = app.mich, neu = e.ticks.filter((t) => !d[t]?.v).slice(0, 4), gk = (k) => { const v = d[k.id]?.v; return h('button.gang.karte', { type: 'button', onclick: () => karte(app, k.id) }, flicken(k.id, 56, v !== 'ja' && v !== 'mal'), h('span.t', {}, h('b', {}, k.name), h('span', {}, k.kurz), v ? h('span.marke', {}, WORT[v]) : null)); };
  s.add(h('p', {}, 'Ein Heft über Sachen, die viele kennen und kaum jemand erklärt. Such dir raus, was nach dir klingt.'),
    h('div.reihe', {}, btn('Was ist gerade los?', () => los(app), 'haupt'), hat ? btn('Meine Anleitung', () => meine(app)) : null),
    ...(e.prof.length ? [h('h3', {}, 'Zu deinen Einträgen'), ...e.prof.map((p) => h('button.gang', { type: 'button', onclick: () => profil(app, p.id, () => ich(app)) }, h('b', {}, p.name), h('span', {}, 'Kurz erklärt, und wie du es anderen sagst.')))] : []),
    ...(neu.length ? [h('h3', {}, 'Passt vielleicht zu dir'), ...neu.map((t) => gk(KARTE[t]))] : []),
    ...GRUPPEN.flatMap(([g, name]) => [h('h3', {}, name), ...KARTEN.filter((k) => k.g === g).map(gk)]),
    h('h3', {}, 'Und noch zwei Seiten'), h('button.gang', { type: 'button', onclick: () => viele(app) }, h('b', {}, 'Und wenn das fast alles auf mich passt?'), h('span', {}, 'Was das heißt, und was nicht.')), h('button.gang', { type: 'button', onclick: () => seine(app) }, h('b', {}, `${app.store.one('ich')?.riese || 'Er'}: die Anleitung`), h('span', {}, 'Lag zwischen den letzten Seiten.')));
}

// Was die eigenen Einträge dazu sagen, wenn es genug davon gibt
export function eigenes(id, store) {
  if (id === 'eule') { const n = store.all('sleep').slice(-14); if (n.length >= 5) return `Du bist in den letzten ${n.length} eingetragenen Nächten meist gegen ${zeit(fromMin(clockMean(n.map((x) => toMin(x.d.bed))).mean))} Uhr ins Bett und gegen ${zeit(fromMin(clockMean(n.map((x) => toMin(x.d.wake))).mean))} Uhr raus.`; }
  if (id === 'kreisen' || id === 'nachhall') { const w = store.all('worry'), a = w.filter((x) => { const s = new Date(x.d.t).getHours(); return s >= 20 || s < 5; }).length; if (w.length >= 5) return `${a} von ${w.length} Sachen hast du nach 20 Uhr abgegeben.`; }
  if (id === 'anfangen') { const f = store.all('schritte').flatMap((x) => x.d.steps || []).filter((x) => x.done).length; if (f >= 3) return `Du hast hier schon ${f} kleine Schritte geschafft.`; }
  if (id === 'gefuehle' || id === 'sensibel') { const m = store.all('mood').slice(-30); if (m.length >= 7) { const weit = m.filter((x) => Math.hypot(x.d.x, x.d.y) > 0.75).length; return `Bei ${weit} von ${m.length} Einträgen war dein Wetter ganz am Rand, also ziemlich stark.`; } }
  return null;
}

function karte(app, id) {
  const { ui, world, sound, store } = app, k = KARTE[id], d = daten(app)[id] || {};
  world.view('zelt'); world.act('sit');
  const s = ui.sheet(k.name, { big: true, onClose: () => ich(app) }), h0 = new Set(d.h || []);
  const naht = h('p.leise', { 'aria-live': 'polite' });
  const bild = h('div.flickbild', {}, flicken(id, 108, !['ja', 'mal'].includes(d.v)));
  const wahl = choice('Kennst du das?', Object.entries(WORT), d.v ?? null, (v) => {
    const vorher = daten(app)[id]?.v; if (v === vorher) return;
    merke(app, id, { v }); app.applyFlicken(v !== 'nein' && (!vorher || vorher === 'nein') ? id : null);
    const an = v !== 'nein'; bild.replaceChildren(flicken(id, 108, !an)); zusatz.hidden = !an;
    if (an) { if (!vorher || vorher === 'nein') { sound.chime('ein'); naht.textContent = 'Der Aufnäher ist jetzt an deinem Zelt.'; } } else naht.textContent = 'Gut zu wissen. Dann ist es nicht deins.';
  });
  const eig = eigenes(id, store);
  const n = h('textarea', { id: 'eigen', rows: 3, maxLength: 400, 'aria-label': 'Bei mir ist das so', placeholder: 'In deinen Worten. Sonst steht der Satz von oben in deiner Anleitung.', onchange: () => merke(app, id, { n: n.value.trim() }) }); n.value = d.n || '';
  const zusatz = h('div', { style: { display: 'grid', gap: '12px' } }, h('h3', {}, 'Bei mir ist das so'), n, btn('Meine Anleitung ansehen', () => { merke(app, id, { n: n.value.trim() }); meine(app); })); zusatz.hidden = !['ja', 'mal'].includes(d.v);
  const i = KARTEN.indexOf(k), nx = KARTEN[(i + 1) % KARTEN.length];
  s.add(h('div.kopfkarte', {}, bild, h('p.gross', {}, k.kurz)), ...k.was.map((t) => h('p', {}, t)),
    h('h3', {}, 'So klingt es von innen'), ...k.innen.map((t) => h('p.zitat', {}, t)),
    h('h3', {}, 'Wofür das gut ist'), h('p', {}, k.gut),
    h('h3', {}, 'Was helfen kann'), h('p.leise.klein', {}, 'Tipp an, was dir hilft. Es kommt in deine Anleitung.'),
    h('div.tipps', {}, k.hilft.map((t, j) => app.mich.br.essen && !ohneEssen(t) ? null : h('button.tipp', { type: 'button', 'aria-pressed': String(h0.has(j)), onclick: (e) => { h0.has(j) ? h0.delete(j) : h0.add(j); e.currentTarget.setAttribute('aria-pressed', String(h0.has(j))); sound.pluck(3 + j, 0.2); merke(app, id, { h: [...h0].sort() }); } }, h('i'), h('span', {}, t)))),
    h('h3', {}, 'So kannst du es sagen'), h('p.zitat', {}, k.sagen),
    eig ? h('div', {}, h('h3', {}, 'Aus deinen Einträgen'), h('p', {}, eig)) : null,
    h('h3', {}, 'Kennst du das?'), wahl, naht, zusatz,
    h('div.reihe', {}, btn(k.zu[1], () => app.go(k.zu[0]), 'haupt'), btn(`Weiter: ${nx.name}`, () => karte(app, nx.id))),
    h('details', {}, h('summary', {}, 'Wie sicher ist das?'), h('p', {}, k.sicher), k.q ? h('p.leise.klein', {}, 'Nachlesen: ', h('a', { href: k.q[1], target: '_blank', rel: 'noopener' }, k.q[0])) : null));
}

function los(app) {
  const { ui, world } = app, an = new Set();
  world.view('lager'); world.act('sit');
  const s = ui.sheet('Was ist gerade los?', { big: true, onClose: () => ich(app) });
  const ok = btn('Zeig mir, was das sein kann', () => ergebnis(app, [...an]), 'haupt', { disabled: true });
  s.add(h('p', {}, 'Tipp an, was stimmt. Zwei oder drei Sachen reichen.'),
    h('div.reihe', {}, MERKE.map(([t], i) => h('button.wort', { type: 'button', 'aria-pressed': 'false', onclick: (e) => { an.has(i) ? an.delete(i) : an.add(i); e.currentTarget.setAttribute('aria-pressed', String(an.has(i))); ok.disabled = !an.size; } }, t))), ok,
    h('div.reihe', {}, btn('Mir geht es richtig schlecht', () => app.go('hilfe'))), h('p.leise.klein', {}, 'Das wird nicht gespeichert.'));
}
function ergebnis(app, idx) {
  const k = deuten(idx), s = app.ui.sheet('Das könnte es sein', { big: true, onClose: () => los(app) });
  s.add(h('p', {}, 'Eine Vermutung, mehr nicht. Du kennst dich besser als dieses Heft.'), ...k.map((x) => h('button.gang.karte', { type: 'button', onclick: () => karte(app, x.id) }, flicken(x.id, 56), h('span.t', {}, h('b', {}, x.name), h('span', {}, x.kurz)))),
    h('h3', {}, 'Für jetzt gleich'), h('p', {}, `Zum Beispiel: ${k[0].hilft[0]}.`), h('div.reihe', {}, btn(k[0].zu[1], () => app.go(k[0].zu[0]), 'haupt'), btn('Noch mal', () => los(app))));
}

function meine(app) {
  const { ui, world, store } = app, d = daten(app), me = store.one('ich') || {}, alle = [...kenne(d), ...kenne(d, 'mal')];
  world.view('zelt'); world.act('sit');
  const s = ui.sheet('Meine Anleitung', { big: true, onClose: () => ich(app) });
  if (!alle.length) { s.add(h('p', {}, 'Noch leer. Sobald du bei einer Karte „kenn ich“ antippst, steht sie hier.'), btn('Zum Heft', () => ich(app), 'haupt')); return; }
  const vor = h('div.vorschau');
  const zeig = () => { const a = mitDabei(app, anleitung(daten(app), me)); vor.replaceChildren(h('h3', {}, a.titel), ...(a.dabei ? [h('p', { style: { 'overflow-wrap': 'anywhere' } }, a.dabei)] : []), ...a.karten.map((k) => h('div.kopfkarte', {}, flicken(k.id, 60), h('div', {}, h('b', {}, k.name + (k.mal ? ' (manchmal)' : '')), h('p', { style: { 'overflow-wrap': 'anywhere' } }, k.text)))), a.hilft.length ? h('div', {}, h('b', {}, 'Das hilft mir'), h('ul.punkte', {}, a.hilft.map((t) => h('li', {}, t)))) : '', a.zeichen ? h('div', {}, h('b', {}, 'Daran merkst du, dass es zu viel wird'), h('p', { style: { 'white-space': 'pre-wrap', 'overflow-wrap': 'anywhere' } }, a.zeichen)) : '', a.nicht ? h('div', {}, h('b', {}, 'Das hilft mir nicht'), h('p', { style: { 'white-space': 'pre-wrap', 'overflow-wrap': 'anywhere' } }, a.nicht)) : ''); if (!a.karten.length) vor.append(h('p.leise', {}, 'Gerade ist keine Karte ausgewählt.')); };
  const feld = (key, label, ph) => { const t = h('textarea', { id: key, rows: 2, maxLength: 400, placeholder: ph, oninput: () => { clearTimeout(t.z); t.z = setTimeout(sichern, 500); }, onchange: () => sichern() }); const sichern = () => { clearTimeout(t.z); if (store.locked || (daten(app)[key] || '') === t.value) return; store.setOne('ticke', { [key]: t.value }); zeig(); }; t.value = d[key] || ''; app.onLeave(sichern); return h('label.feld', {}, label, t); };
  const flach = () => mitDabei(app, anleitung(daten(app), me));
  s.add(h('p', {}, 'Für dich, oder für jemanden, der dich besser verstehen soll. Du entscheidest, was draufsteht.'), vor,
    h('div.reihe', {}, btn('Als Bild speichern', async () => { await document.fonts?.ready; anleitungBild(flach()).toBlob((b) => b && app.saveFile('meine-anleitung.png', b), 'image/png'); }, 'haupt'), btn('Text kopieren', async () => { try { await navigator.clipboard.writeText(alsText(flach())); say('Kopiert.'); } catch { say('Kopieren geht hier nicht. Speicher sie als Bild.'); } })),
    feld('zeichen', 'Daran merkst du, dass es mir zu viel wird', 'z. B. Ich werde sehr still und zupfe am Ärmel.'), feld('nicht', 'Das hilft mir nicht', 'z. B. „Jetzt beruhig dich mal.“'),
    app.mich.prof.length ? toggle('Meine Diagnosen mit draufschreiben', d.dabei, (v) => { store.setOne('ticke', { dabei: v }); zeig(); }) : null,
    h('details', {}, h('summary', {}, 'Welche Karten draufstehen'), h('div.tipps', {}, alle.map((k) => h('button.tipp', { type: 'button', 'aria-pressed': String(d[k.id].z !== false), onclick: (e) => { const z = daten(app)[k.id].z === false; e.currentTarget.setAttribute('aria-pressed', String(z)); merke(app, k.id, { z }); zeig(); } }, h('i'), h('span', {}, k.name))))));
  zeig();
}

// Diagnosen stehen nur drauf, wenn man es ausdrücklich will. Dunkle Gedanken nie.
function mitDabei(app, a) { const m = app.store.one('mich'); if (daten(app).dabei && m?.d?.length) a.dabei = `Das gehört zu mir: ${m.d.filter((x) => x.p !== 'krise' && x.v !== 'alt').map((x) => x.n + (x.v === 'mal' ? ' (vermutet)' : '')).join(', ')}.`; return a; }

function viele(app) {
  const s = app.ui.sheet('Und wenn das fast alles auf mich passt?', { big: true, onClose: () => ich(app) });
  s.add(h('p', {}, 'Dann bist du erst mal in guter Gesellschaft. Jede dieser Karten kennen sehr viele Menschen, und wer müde oder gestresst ist, kennt gleich zehn davon.'),
    h('p', {}, 'Dieses Heft kann nicht sagen, ob du ADHS hast, autistisch bist oder etwas ganz anderes dahintersteckt. Kurze Videos können das auch nicht. Vieles sieht von außen gleich aus und hat verschiedene Gründe.'),
    h('h3', {}, 'Wann sich Nachfragen lohnt'), h('ul.punkte', {}, ['Es ist schon lange so und nicht nur diesen Monat.', 'Es passiert an mehreren Orten, zum Beispiel in der Schule oder Arbeit und zu Hause.', 'Es macht dir das Leben wirklich schwer, oder du brauchst dafür deine ganze Kraft.'].map((t) => h('li', {}, t))),
    h('h3', {}, 'Wer dir helfen kann'), h('p', {}, 'Fang mit jemandem an, dem du vertraust. Danach geht es in die Haus- oder Kinderarztpraxis, die weiß, wohin es weitergeht: für Jugendliche meist zur Kinder- und Jugendpsychiatrie oder -psychotherapie, für Erwachsene in eine Praxis für Psychiatrie oder Psychotherapie. In der Schule hilft oft die Schulpsychologie.'),
    h('p', {}, 'Nimm deine Anleitung mit. Dann musst du nicht alles auf einmal erklären.'), h('p.leise.klein', {}, 'Auch ohne Diagnose darfst du die Tipps benutzen. Kopfhörer sind für alle da.'),
    h('div.reihe', {}, btn('Meine Anleitung', () => meine(app), 'haupt'), btn('Menschen erreichen', () => app.go('hilfe'))), h('p.leise.klein', {}, 'Nachlesen: ', h('a', { href: 'https://gesund.bund.de/adhs', target: '_blank', rel: 'noopener' }, 'ADHS bei gesund.bund.de')));
}

function seine(app) {
  app.world.view('kopf'); app.sound.hum();
  const s = app.ui.sheet(`${app.store.one('ich')?.riese || 'Er'}: die Anleitung`, { onClose: () => ich(app) });
  s.add(h('p.leise', {}, 'Er hat sie im Schlaf diktiert. An manchen Stellen ist sie etwas kurz.'), h('dl.seine', {}, SEINE.map(([a, b]) => h('div', {}, h('dt', {}, a), h('dd', {}, b)))), btn('Kraulen', () => app.go('kraulen'), 'haupt'));
}
