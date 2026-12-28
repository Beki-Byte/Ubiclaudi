import { ort } from '../sprache.js';
import { h, btn, choice, toggle, say } from '../ui.js';
import { PROFIL, BRAUCHT, NERVT, HILFT, NICHT, NAMEN, ABGLEICH, suchen, nameVon, profilVon, einrichten, erkennen, terminText } from '../mich.js';
import { icd, kapitel } from '../icd.js';
import { klingtNachNot } from '../schritte.js';

const lies = (app) => app.store.one('mich') || {};
const merk = (app, neu) => { app.store.setOne('mich', neu); app.applyMich(); };
const gleich = (a, b) => (a.c || a.n) === (b.c || b.n);
const WIE = [['ja', 'sicher'], ['mal', 'vermute ich'], ['alt', 'war früher']];

export function mich(app) {
  if (!app.pref('michda', 0)) app.setPref('michda', 1);
  if (lies(app).t) uebersicht(app); else suche(app);
}
const blatt = (app, titel, zu) => { app.world.view('kopf'); app.world.act('sit'); return app.ui.sheet(titel, { big: true, onClose: zu }); };
const hilfeZeile = (app) => h('div.zitat', {}, h('p', {}, 'Wenn es gerade ganz schlimm ist, bleib bitte nicht allein damit.'), h('div.reihe', { style: { 'margin-top': '10px' } }, btn('Menschen erreichen', () => app.go('hilfe'), 'haupt')));
const unter = (d) => { const p = profilVon(d); return [d.c ? `${d.c} aus der amtlichen Liste` : null, nameVon(d) !== d.n && d.c ? d.n : null, p ? (p.name === nameVon(d) ? 'mit eigener Karte' : `Karte: ${p.name}`) : 'ohne eigene Karte'].filter(Boolean).join(', '); };

// 1. Was gehört zu dir?
function suche(app) {
  const s = blatt(app, 'Das gehört zu mir', () => (lies(app).t ? uebersicht(app) : app.home()));
  let liste = [], q = '', z;
  const feld = h('input', { type: 'search', id: 'diagnose', placeholder: 'Diagnose, Code oder Wort', 'aria-label': 'Diagnose suchen', autocomplete: 'off', oninput: () => { q = feld.value; clearTimeout(z); z = setTimeout(zeig, 160); } });
  const treffer = h('div.liste.treffer', { 'aria-live': 'polite' }), meine = h('div');
  const dazu = (d) => { const l = lies(app).d || []; if (l.some((x) => gleich(x, d))) say('Steht schon da.'); else { merk(app, { d: [...l, { v: 'ja', ...d }] }); app.sound.pluck(3, 0.3); } feld.value = q = ''; zeig(); gewaehlt(); };
  const zeile = (r) => { const p = r.c ? profilVon(r) : PROFIL[r.p]; return h('button.gang', { type: 'button', onclick: () => dazu(r) }, h('b', {}, r.n), h('span', {}, r.c ? `${r.c}, ${kapitel(r.c)}${p ? '' : ', ohne eigene Karte'}` : 'mit eigener Karte')); };
  const SCHNELL = ['adhs', 'autismus', 'sensibel', 'angst', 'sozial', 'panik', 'depression', 'belastung', 'borderline', 'ptbs', 'zwang', 'schlaf', 'migraene', 'skoliose', 'lrs'];
  const zeig = () => {
    if (q.trim().length < 2) { treffer.replaceChildren(h('div.reihe', {}, SCHNELL.map((id) => btn(PROFIL[id].name, () => dazu({ n: PROFIL[id].name, p: id }), 'wort')))); return; }
    const r = suchen(q, liste);
    treffer.replaceChildren(...(klingtNachNot(q) ? [hilfeZeile(app)] : []), ...r.map(zeile), ...(r.length ? [] : [h('p', {}, 'Das finde ich nicht. Du kannst es trotzdem eintragen.')]), h('button.gang.fort', { type: 'button', onclick: () => dazu({ n: q.trim().slice(0, 90) }) }, h('b', {}, `„${q.trim().slice(0, 90)}“`), h('span', {}, 'Genau so eintragen')));
  };
  const gewaehlt = () => {
    const l = lies(app).d || [];
    meine.replaceChildren(...(l.length ? [h('h3', {}, 'Steht bei dir'), h('ul.liste', {}, l.map((d) => h('li', {}, h('b', { style: { 'overflow-wrap': 'anywhere' } }, nameVon(d)), h('p.leise.klein', {}, unter(d)), h('div.reihe', {}, choice(`Wie sicher: ${nameVon(d)}`, WIE, d.v, (v) => merk(app, { d: (lies(app).d || []).map((x) => (gleich(x, d) ? { ...x, v } : x)) })), btn('Weg', () => { merk(app, { d: (lies(app).d || []).filter((x) => !gleich(x, d)) }); gewaehlt(); }, 'mini', { 'aria-label': `${d.n} entfernen` })))))] : []));
  };
  s.add(h('p', {}, 'Trag ein, was du hast oder vermutest. Danach richtet sich hier alles danach. Du kannst auch nichts eintragen und nur die Fragen beantworten.'),
    feld, treffer, btn('Aus einem Text heraussuchen', () => ausText(app)), meine,
    h('div.reihe', {}, btn('Weiter', () => fragen(app), 'haupt')),
    h('p.leise.klein', {}, `Deine Auswahl liegt nur bei deinen anderen Einträgen. ${app.store.lock ? 'Sie ist verschlüsselt.' : 'In den Einstellungen kannst du alles abschließen.'}`));
  zeig(); gewaehlt();
  icd().then((l) => { liste = l; if (l.length) s.add(h('p.leise.klein', {}, `Durchsucht ${l.length.toLocaleString(ort)} amtliche Einträge der ICD-10-GM 2024 (BfArM). Die Namen dort klingen oft härter, als sie gemeint sind.`)); if (q) zeig(); });
}

// Brief oder Notiz einfügen: bleibt auf dem Gerät, der Text selbst wird nicht gespeichert.
function ausText(app) {
  const s = blatt(app, 'Aus einem Text', () => suche(app)), erg = h('div', { 'aria-live': 'polite' });
  const ta = h('textarea', { rows: 6, 'aria-label': 'Text mit Diagnosen', placeholder: 'Zum Beispiel aus einem Arztbrief oder aus deinen Notizen' });
  const los = btn('Heraussuchen', async () => {
    if (!ta.value.trim()) { ta.focus(); return; }
    const r = erkennen(ta.value, await icd()), an = new Set(r.d);
    if (!r.d.length) { erg.replaceChildren(h('p', {}, 'Darin erkenne ich keine Diagnose. Über die Suche geht es vielleicht.')); return; }
    erg.replaceChildren(h('h3', {}, 'Das habe ich gefunden'), h('p.leise', {}, 'Tipp weg, was nicht stimmt.'),
      h('div.tipps', {}, r.d.map((d) => h('button.tipp', { type: 'button', 'aria-pressed': 'true', onclick: (e) => { an.has(d) ? an.delete(d) : an.add(d); e.currentTarget.setAttribute('aria-pressed', String(an.has(d))); } }, h('i'), h('span', {}, d.c ? `${d.c} ${nameVon(d)}` : nameVon(d), d.v === 'mal' ? ' (vermutet)' : d.v === 'alt' ? ' (früher)' : '')))),
      r.ohne.length ? h('p.leise', { style: { margin: '12px 0' } }, `Weggelassen, weil da „kein“ oder „nicht“ steht: ${r.ohne.join(', ')}.`) : '',
      h('div', { style: { 'margin-top': '14px' } }, btn('Übernehmen', () => { const m = lies(app), l = m.d || []; merk(app, { d: [...l, ...[...an].filter((d) => !l.some((x) => gleich(x, d)))], nervt: [...new Set([...(m.nervt || []), ...r.nervt])] }); ta.value = ''; suche(app); }, 'haupt')));
    erg.scrollIntoView({ block: 'nearest' });
  }, 'haupt');
  s.add(h('p', {}, 'Füg etwas ein, ich suche die Diagnosen heraus. Das passiert auf deinem Gerät. Der Text wird nicht gespeichert und nirgendwohin geschickt.'), ta, los, erg);
}

// 2. Drei Fragen
function fragen(app) {
  const s = blatt(app, 'Drei Fragen', () => suche(app));
  const gruppe = (key, l) => h('div.reihe', { role: 'group' }, l.map(([id, name]) => h('button.wort', { type: 'button', 'aria-pressed': String((lies(app)[key] || []).includes(id)), onclick: (e) => { const a = new Set(lies(app)[key] || []); a.has(id) ? a.delete(id) : a.add(id); e.currentTarget.setAttribute('aria-pressed', String(a.has(id))); merk(app, { [key]: [...a] }); } }, name)));
  s.add(h('h3', {}, 'Was nervt dich am meisten?'), gruppe('nervt', NERVT), h('h3', {}, 'Was tut dir gut?'), gruppe('gutda', HILFT), h('h3', {}, 'Was willst du hier nicht sehen?'), gruppe('nicht', NICHT),
    h('div.reihe', {}, btn('Einrichten', () => { merk(app, { t: Date.now() }); app.sound.chime('ein'); uebersicht(app, true); }, 'haupt'), btn('Zurück', () => suche(app))), h('p.leise.klein', {}, 'Alles darf leer bleiben.'));
}

// 3. Was sich geändert hat, und warum
function uebersicht(app, neu) {
  const s = blatt(app, neu ? 'So habe ich es eingerichtet' : 'Das gehört zu mir', () => app.home()), m = lies(app), e = einrichten({ ...m, aus: {} });
  const zeile = (a) => toggle(h('span', {}, h('b', {}, a.name), h('span.warum', {}, `${a.text} Wegen: ${a.wer.join(', ')}.`)), !(m.aus || {})[a.k], (v) => { const aus = { ...(lies(app).aus || {}) }; if (v) delete aus[a.k]; else aus[a.k] = true; merk(app, { aus }); });
  const teil = (t, art) => { const l = e.alle.filter((x) => x.art === art); return l.length ? [h('h3', {}, t), h('div', {}, l.map(zeile))] : []; };
  if (e.prof.some((p) => p.id === 'krise') && (m.d || []).some((d) => profilVon(d)?.id === 'krise' && d.v !== 'alt')) s.add(hilfeZeile(app));
  if (m.d?.length) s.add(h('div.tipps', {}, m.d.map((d) => { const p = profilVon(d); return h('button.gang', { type: 'button', onclick: () => (p ? profil(app, p.id, () => uebersicht(app)) : say('Dazu habe ich keine eigene Karte und erfinde auch nichts. Gemerkt ist es trotzdem.')) }, h('b', { style: { 'overflow-wrap': 'anywhere' } }, nameVon(d)), h('span', {}, [d.c && nameVon(d) !== d.n ? `${d.c} ${d.n}` : d.c, WIE.find((w) => w[0] === d.v)?.[1], p ? 'Karte ansehen' : 'ohne eigene Karte'].filter(Boolean).join(', '))); })));
  s.add(h('div.reihe', {}, btn('Ändern', () => suche(app)), btn('Fragen', () => fragen(app)), (m.d || []).length > 1 ? btn('Welche passt wirklich?', () => vergleich(app)) : null));
  if (e.alle.length) s.add(h('p', {}, 'Das sind Vorschläge. Was nicht passt, schaltest du aus.'));
  s.add(...teil('Steht jetzt vorn', 'gut'), ...teil('Fühlt sich anders an', 'br'), ...teil('Weggeräumt', 'weg'));
  const rest = Object.keys(BRAUCHT).filter((b) => !e.br[b] || m.plus?.[b]);
  s.add(h('details', {}, h('summary', {}, e.alle.length ? 'Das ginge auch noch' : 'Was sich ändern lässt'), rest.map((b) => toggle(h('span', {}, h('b', {}, BRAUCHT[b][0]), h('span.warum', {}, BRAUCHT[b][1])), m.plus?.[b], (v) => merk(app, { plus: { ...(lies(app).plus || {}), [b]: v } })))),
    h('p.leise.klein', {}, 'Das hier ist keine Behandlung und sagt nichts zu Medikamenten. Fragen dazu gehören in deine Praxis oder Therapie.'),
    btn('Fertig', () => app.home(), 'haupt'),
    app.confirmBtn('Alles hier vergessen', 'Wirklich vergessen', () => { app.store.remove('meta_mich'); app.applyMich(); say('Vergessen. Es ist wieder wie vorher.'); app.home(); }, 'neben.rot'));
}

// Eine kurze Karte zu einem Eintrag
export function profil(app, id, zurueck) {
  const p = PROFIL[id], s = blatt(app, p.name, zurueck), e = app.mich;
  s.add(h('p.gross', {}, p.kurz), p.not ? hilfeZeile(app) : null, p.tel ? h('p', {}, `${p.tel[0]}: `, h('a.nummer', { href: `tel:${p.tel[1].replace(/\D/g, '')}` }, p.tel[1])) : null,
    h('h3', {}, 'Was im Alltag helfen kann'), h('ul.punkte', {}, p.hilft.map((t) => h('li', {}, t))),
    h('h3', {}, 'So kannst du es sagen'), h('p.zitat', {}, p.sagen), p.zeig ? btn('Als Karte zum Hinhalten', () => app.go('zeigen', p.zeig)) : null,
    h('h3', {}, 'Hier in der App'), h('div.reihe', {}, Object.keys(p.gut).filter((t) => !(t in e.weg) && !(app.world.flach && ['stapeln', 'sterne'].includes(t))).slice(0, 4).map((t) => btn(NAMEN[t], () => app.go(t)))),
    h('p.leise.klein', {}, 'Kurz und allgemein. Bei dir kann es anders sein, und deine Praxis weiß mehr als diese Karte.'), p.q ? h('p.leise.klein', {}, 'Nachlesen: ', h('a', { href: p.q[1], target: '_blank', rel: 'noopener' }, p.q[0])) : null);
}

// Mehrere Diagnosen, und jede sagt etwas anderes
function vergleich(app) {
  const s = blatt(app, 'Welche passt wirklich?', () => uebersicht(app)), m = lies(app), ids = [...new Set(m.d.map((d) => profilVon(d)?.id))].filter((i) => ABGLEICH[i]);
  s.add(h('p', {}, 'Das kann hier niemand entscheiden, auch nicht mit Punkten. Aber du kannst sammeln, was bei dir stimmt, und es zum nächsten Termin mitnehmen.'),
    h('p', {}, 'Dass verschiedene Leute Verschiedenes sagen, kommt oft vor. Vieles überschneidet sich, und unter 18 sind manche Diagnosen absichtlich vorsichtig formuliert.'));
  if (!ids.length) s.add(h('p.leise', {}, 'Zu deinen Einträgen habe ich keine Sätze zum Ankreuzen. Den Zettel mit den Fragen gibt es trotzdem.'));
  const setz = (k, v) => merk(app, { passt: { ...(lies(app).passt || {}), [k]: v } });
  for (const id of ids) s.add(h('h3', {}, PROFIL[id].name), h('ul.liste', {}, ABGLEICH[id].map((t, i) => h('li', {}, h('p', { style: { 'margin-bottom': '8px' } }, t), choice(t, [['ja', 'stimmt'], ['teils', 'manchmal'], ['nein', 'stimmt nicht']], m.passt?.[`${id}_${i}`] ?? null, (v) => setz(`${id}_${i}`, v))))));
  const n = h('textarea', { rows: 3, maxLength: 1200, placeholder: 'Zum Beispiel, wer was gesagt hat und was dich daran stört', onchange: () => setz('notiz', n.value) }); n.value = m.passt?.notiz || '';
  const vor = h('pre.zitat', { hidden: true });
  s.add(h('label.feld', {}, 'Was ich noch sagen will', n), h('div.reihe', {}, btn('Zettel für den Termin', () => { setz('notiz', n.value); vor.textContent = terminText(lies(app)); vor.hidden = false; vor.scrollIntoView({ block: 'nearest' }); }, 'haupt'), btn('Text kopieren', async () => { setz('notiz', n.value); try { await navigator.clipboard.writeText(terminText(lies(app))); say('Kopiert.'); } catch { say('Kopieren geht hier nicht. Lass dir den Zettel anzeigen und mach ein Foto.'); } })), vor);
}
