import { h, btn, toggle, range, choice, say } from '../ui.js';
import { SOUNDS, MIXES, MIXNAMEN } from '../content.js';
import { SPRACHEN, SPRACHNAMEN, sprache, setSprache } from '../sprache.js';
import { COATS } from '../world/camp.js';
import { gehtInstallieren } from './installieren.js';

export function klangraum(app) {
  const { sound, ui, world } = app;
  world.view('lager'); app.needSound();
  const s = ui.sheet('Klang');
  const own = app.pref('mischung', null);
  const box = h('div');
  const regler = (m) => box.replaceChildren(...SOUNDS.map((q) => range(q.name, m[q.id] || 0, (v) => { m[q.id] = v; sound.mix(m, 0.2); app.setPref('mischung', { ...m }); pick(null); })));
  const pick = (v) => { for (const b of wahl.children) b.setAttribute('aria-checked', String(b.dataset.v === v)); };
  const wahl = choice('Mischung', [['auto', 'Passend zum Wetter'], ...Object.keys(MIXES).map((k) => [k, MIXNAMEN[k]])], own ? null : 'auto', (v) => { if (v === 'auto') { app.setPref('mischung', null); app.autoSound(); regler({ ...sound.levels }); } else { const m = { ...MIXES[v] }; app.setPref('mischung', m); sound.mix(m, 0.8); regler(m); } });
  regler({ ...(own || sound.levels) });
  s.add(wahl, range('Lautstärke', app.pref('laut', 0.8), (v) => { sound.setVolume(app.laut(v)); app.setPref('laut', v); }), box, btn('Ton ausschalten', () => { app.setSound(false); app.home(); }));
}

export function mehr(app) {
  const { store, ui, world } = app;
  world.view('heim'); world.act('sit');
  const me = store.one('ich') || {};
  const s = ui.sheet('Einstellungen', { big: true });
  const n1 = h('input', { type: 'text', id: 'sein-name', maxLength: 24, value: me.riese || '' }), n2 = h('input', { type: 'text', id: 'dein-name', maxLength: 24, value: me.name || '' });
  const save = () => { store.setOne('ich', { riese: n1.value.trim() || 'Großer', name: n2.value.trim() }); };
  n1.addEventListener('change', save); n2.addEventListener('change', save);
  s.add(h('label.feld', {}, 'Sein Name', n1), h('label.feld', {}, 'Dein Name', n2), h('div', {}, h('b', {}, 'Dein Mantel'), maentel(app)), btn('Das gehört zu mir', () => app.go('mich'), 'haupt'), btn('Klang mischen', () => klangraum(app)), btn('Hilfe und dein Zettel', () => app.go('hilfe')), sprachwahl());

  s.add(h('h3', {}, 'Schloss'));
  if (store.lock) s.add(h('p', {}, 'Deine Einträge sind verschlüsselt. Nach jedem Neuladen fragt die Seite nach deinem Wort.'), h('div.reihe', {}, btn('Jetzt zusperren', () => store.relock()), app.confirmBtn('Schloss entfernen', 'Wirklich entfernen', async () => { await store.disableLock(); say('Das Schloss ist weg.'); mehr(app); })));
  else {
    const a = h('input', { type: 'password', autocomplete: 'new-password', 'aria-label': 'Schlosswort', placeholder: 'Dein Schlosswort' }), b = h('input', { type: 'password', autocomplete: 'new-password', 'aria-label': 'Schlosswort wiederholen', placeholder: 'Noch einmal' });
    s.add(h('p', {}, 'Niemand sonst soll mitlesen? Mit einem Schlosswort werden alle Einträge verschlüsselt.'), h('p.leise', {}, 'Wichtig: Vergisst du das Wort, kann niemand die Einträge zurückholen.'), a, b, btn('Abschließen', async () => { if (a.value.length < 6) { say('Nimm mindestens sechs Zeichen.'); a.focus(); return; } if (a.value !== b.value) { say('Die beiden Wörter sind verschieden.'); b.focus(); return; } await store.enableLock(a.value); say('Abgeschlossen.'); mehr(app); }));
  }

  if (gehtInstallieren()) s.add(h('h3', {}, 'Als App'), h('p', {}, 'Er kann auch auf deinem Startbildschirm wohnen.'), btn('So geht es', () => app.go('installieren')));
  s.add(h('h3', {}, 'Deine Daten'), h('p', {}, app.whereText()));
  const file = h('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: async () => { try { const n = await store.import(JSON.parse(await file.files[0].text())); app.applyAll(); say(n ? `${n} Einträge übernommen.` : 'Alles davon war schon da.'); } catch { say('Diese Datei konnte ich nicht lesen. Es muss eine Sicherung von hier sein.'); } file.value = ''; } });
  s.add(h('div.reihe', {}, btn('Sicherung speichern', () => app.saveFile(`lean-on-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(store.export()))), btn('Sicherung laden', () => file.click()), file), store.lock ? h('p.leise.klein', {}, 'Die Sicherungsdatei selbst ist nicht verschlüsselt.') : null,
    app.confirmBtn('Alles löschen', 'Wirklich alles löschen', async () => { await store.wipe(); location.reload(); }, 'neben.rot'));

  s.add(h('h3', {}, 'Was das hier ist'), h('p', {}, 'Ein ruhiger Ort mit ein paar Dingen, die vielen Menschen guttun. Kein Arzt, keine Therapie und kein Ersatz dafür. Wenn es dir länger nicht gut geht, sprich mit jemandem, dem du vertraust.'),
    h('details', {}, h('summary', {}, 'Worauf sich das stützt'), h('ul.liste', {}, QUELLEN.map(([t, q, u]) => h('li', {}, t, ' ', h('a', { href: u, target: '_blank', rel: 'noopener' }, q))), h('li', {}, 'Die Atemzahlen auf dieser Seite sind grobe Schätzungen, keine Messwerte.'))));
}
const QUELLEN = [
  ['Langsames Atmen erhöht im Schnitt die Herzratenvariabilität, ein Zeichen für Erholung.', 'Laborde u. a. 2022, Übersicht über 223 Studien', 'https://fis.dshs-koeln.de/de/publications/effects-of-voluntary-slow-breathing-on-heart-rate-and-heart-rate-/'],
  ['Fünf Minuten am Tag mit langem Ausatmen hoben in einer Studie die Stimmung. Eine kleinere Untersuchung fand den Effekt auf die Stimmung nicht wieder.', 'Balban u. a. 2023', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9873947'],
  ['Wer abends aufschrieb, was ansteht, schlief in einer kleinen Laborstudie schneller ein.', 'Scullin u. a. 2018', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5758411'],
  ['Gefühle zu benennen, macht sie im Schnitt etwas leiser.', 'Torre und Lieberman 2018', 'https://journals.sagepub.com/doi/10.1177/1754073917742706'],
  ['Aufschieben ist oft ein Umgang mit Gefühlen, nicht mit Zeit.', 'Sirois und Pychyl 2013', 'https://doi.org/10.1111/spc3.12011'],
  ['Wer etwa zwei Stunden pro Woche im Grünen ist, berichtet öfter von Wohlbefinden. Das ist ein Zusammenhang, kein Beweis.', 'White u. a. 2019', 'https://doi.org/10.1038/s41598-019-44097-3'],
  ['Namen der Diagnosen: ICD-10-GM 2024, unverändert übernommen.', 'Bundesinstitut für Arzneimittel und Medizinprodukte (BfArM)', 'https://www.bfarm.de/DE/Kodiersysteme/Klassifikationen/ICD/ICD-10-GM/_node.html'],
  ['Ein vorher geschriebener Plan für Krisen: Warnzeichen, was allein hilft, wen man anruft.', 'Safety-Plan für Jugendliche, Fachartikel', 'https://pubmed.ncbi.nlm.nih.gov/41017200/'],
  ['Nachts aufstehen, wenn man sich im Bett ärgert, und erst müde zurückgehen.', 'Ratgeber der DGSM', 'https://www.dgsm.de/fileadmin/dgsm/Patientenratgeber/03_DGSM-Ein-und-Durchschlafstoerungen_barrierefrei.pdf'],
];
export const sprachwahl = () => (SPRACHEN.length < 2 ? null : choice('Sprache / Language', SPRACHEN.map((s) => [s, SPRACHNAMEN[s]]), sprache, (v) => { if (v === sprache) return; if (setSprache(v)) location.reload(); else say('Hier lässt sich leider nichts speichern.'); }));
export function maentel(app) {
  const me = app.store.one('ich') || {}, cur = me.mantel || 'rost', de = { rost: 'rostrot', senf: 'senfgelb', moos: 'moosgrün', tinte: 'tintenblau', beere: 'beere' };
  const g = h('div.maentel', { role: 'radiogroup', 'aria-label': 'Mantelfarbe', style: { 'margin-top': '8px' } }, Object.entries(COATS).map(([k, c]) => h('button', { type: 'button', role: 'radio', 'aria-label': de[k], 'aria-checked': String(k === cur), style: { background: c }, onclick: (e) => { for (const b of g.children) b.setAttribute('aria-checked', String(b === e.currentTarget)); app.setCoat(k); } })));
  return g;
}
