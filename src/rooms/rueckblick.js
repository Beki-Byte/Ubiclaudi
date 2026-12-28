import { h, btn, icon, weatherIcon, dateText, timeText } from '../ui.js';
import { weatherName, DREAMS, NEEDS } from '../content.js';
import { sprache, zeit, ort } from '../sprache.js';
import { days, patterns, learned, TOOLS, clockMean, toMin, fromMin, sleptFor } from '../insight.js';
import { dayKey } from '../store.js';

const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const LOW = [109, 157, 192], MID = [138, 128, 120], HIGH = [227, 173, 79];
export const tone = (x) => `rgb(${(x < 0 ? mix(MID, LOW, Math.min(1, -x * 1.2)) : mix(MID, HIGH, Math.min(1, x * 1.2))).join(' ')})`;

export function rueckblick(app, tag) {
  const { world, store, ui } = app;
  world.view('heim'); world.act('sit');
  const map = days(store);
  const heute = dayKey(), offen = /^\d{4}-\d\d-\d\d$/.test(tag || '') && tag <= heute ? tag : null;
  let cur = offen ? new Date(`${offen}T12:00`) : new Date(); cur.setDate(1);
  const s = ui.sheet('Rückblick', { big: true });
  const cal = h('div'), detail = h('div.tagtext', { 'aria-live': 'polite' });
  const draw = () => {
    const y = cur.getFullYear(), m = cur.getMonth(), n = new Date(y, m + 1, 0).getDate(), lead = (new Date(y, m, 1).getDay() + 6) % 7, now = new Date();
    const cells = Array.from({ length: lead }, () => h('div.tag.leer'));
    for (let d = 1; d <= n; d++) {
      const k = dayKey(new Date(y, m, d, 12).getTime()), e = map.get(k) || {};
      if (k > heute) { cells.push(h('div.tag.kommt', {}, String(d))); continue; }
      const has = e.x !== undefined;
      cells.push(h(`button.tag${has ? '.hat' : ''}`, { type: 'button', 'data-tag': k, 'aria-pressed': 'false', style: has ? { background: tone(e.x) } : {}, 'aria-label': `${dateText(new Date(y, m, d))}${has ? `, ${weatherName(e.x, e.y)}` : ''}${e.moments ? ', mit Lichtblick' : ''}`, title: `${d}. ${has ? weatherName(e.x, e.y) : ''}`, onclick: (ev) => { for (const b of cal.querySelectorAll('.tag[aria-pressed=true]')) b.setAttribute('aria-pressed', 'false'); ev.currentTarget.setAttribute('aria-pressed', 'true'); tagZeigen(app, detail, k); } }, has ? icon(weatherIcon(e.x, e.y)) : String(d), e.moments ? h('em') : null));
    }
    const go = (d) => { cur = new Date(y, m + d, 1); detail.replaceChildren(); draw(); };
    cal.replaceChildren(h('div.reihe', { style: { 'justify-content': 'space-between', 'margin-bottom': '10px' } }, btn('Früher', () => go(-1), 'mini'), h('b', {}, dateText(cur, { month: 'long', year: 'numeric' })), btn('Später', () => go(1), 'mini', { disabled: y === now.getFullYear() && m === now.getMonth(), style: y === now.getFullYear() && m === now.getMonth() ? { visibility: 'hidden' } : {} })),
      h('div.monat', {}, ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map((t) => h('small', {}, t)), cells));
  };
  draw();
  s.add(cal, h('div.skala', {}, 'schwer', h('i'), 'leicht'), h('p.leise.klein', {}, 'Punkt: Lichtblick. Tipp auf einen Tag.'), detail);
  if (offen) cal.querySelector(`[data-tag="${offen}"]`)?.click();
  if (![...map.values()].some((d) => d.x !== undefined)) s.add(h('p', {}, 'Noch leer. Wenn du oben auf das Wetter tippst, füllt sich hier nach und nach ein Monat.'));

  const nights = store.all('sleep').slice(-14);
  if (nights.length >= 2) s.add(h('h3', {}, 'Deine Nächte'), schlafbild(nights));

  const know = Object.entries(learned(store.all('use'))).filter(([t, k]) => k.n >= 3 && TOOLS[t]).sort((a, b) => b[1].better / b[1].n - a[1].better / a[1].n);
  if (know.length) s.add(h('h3', {}, 'Danach war es leichter'), h('table', {}, h('tbody', {}, know.map(([t, k]) => h('tr', {}, h('td', {}, TOOLS[t]), h('td', {}, `${k.better} von ${k.n} Mal`))))));

  const ps = patterns(map);
  if (ps.length) s.add(h('h3', {}, 'Was zusammen auftritt'), ...ps.map((p) => h('p', {}, `Es war im Schnitt ${p.better ? 'leichter' : 'schwerer'} ${p.label} (${p.withN} Tage gegen ${p.withoutN} andere).`)), h('p.leise.klein', {}, 'Das heißt nicht, dass das eine das andere auslöst. Manchmal ist es auch umgekehrt.'));

  const dreams = [...new Set(store.all('dream').map((d) => d.d.n))];
  if (dreams.length) s.add(h('details', {}, h('summary', {}, `Seine Träume (${dreams.length} von ${DREAMS.length})`), h('ul.liste', {}, dreams.reverse().map((n) => h('li', {}, DREAMS[n])))));
  const ged = store.all('gedanke').slice(-8).reverse();
  if (ged.length) s.add(h('details', {}, h('summary', {}, 'Sätze, die auch stimmen'), h('ul.liste', {}, ged.map((g) => h('li', {}, g.d.satz)))));
  s.add(btn('Seine Decke ansehen', () => app.go('decke')), suche(app));
}

function tagZeigen(app, box, k) {
  const { store } = app, on = (kind) => store.all(kind).filter((i) => dayKey(i.d.t) === k);
  const li = [];
  for (const m of on('mood')) li.push([m, h('li', {}, h('b', {}, `${m.d.nach ? 'Nachgetragen:' : timeText(m.d.t)} ${weatherName(m.d.x, m.d.y)}`), m.d.words?.length ? h('p', {}, m.d.words.join(', ')) : null, m.d.note ? h('p.leise', { style: { 'white-space': 'pre-wrap', 'overflow-wrap': 'anywhere' } }, m.d.note) : null, app.confirmBtn('Löschen', 'Wirklich löschen', () => { store.remove(m.id); rueckblick(app, k); }, 'mini'))]);
  for (const m of on('moment')) li.push([m, h('li', {}, h('b', {}, 'Lichtblick'), h('p', { style: { 'overflow-wrap': 'anywhere' } }, m.d.text))]);
  for (const m of on('gedanke')) li.push([m, h('li', {}, h('b', {}, 'Sortiert'), h('p.leise', { style: { 'overflow-wrap': 'anywhere' } }, m.d.text), h('p', { style: { 'overflow-wrap': 'anywhere' } }, m.d.satz))]);
  for (const m of on('schritte')) li.push([m, h('li', {}, h('b', {}, 'Kleiner gemacht'), h('p', { style: { 'overflow-wrap': 'anywhere' } }, m.d.text), h('p.leise', {}, `${m.d.steps.filter((x) => x.done).length} von ${m.d.steps.length} Schritten`))]);
  for (const m of on('bild')) li.push([m, h('li', {}, `Sternbild: ${m.d.name}`)]);
  li.sort((a, b) => a[0].d.t - b[0].d.t);
  const sl = on('sleep')[0], needs = [...new Set(on('need').map((n) => NEEDS.find((x) => x.id === n.d.need)?.name).filter(Boolean))], tools = [...new Set(on('use').map((u) => TOOLS[u.d.tool]).filter(Boolean))];
  const zeilen = [...li.map((x) => x[1]), sl ? h('li', {}, `Nacht: ${zeit(sl.d.bed)} bis ${zeit(sl.d.wake)}`) : null, needs.length ? h('li', {}, needs.join(', ')) : null, tools.length ? h('li', {}, `Gemacht: ${tools.join(', ')}`) : null].filter(Boolean);
  box.replaceChildren(h('h3', {}, dateText(new Date(`${k}T12:00`))), zeilen.length ? h('ul.liste', {}, zeilen) : h('p', {}, 'Hier steht nichts. Das ist auch in Ordnung.'));
  if (!on('mood').length) box.append(k === dayKey() ? btn('Eintragen, wie es dir geht', () => app.go('wetter')) : btn('Nachtragen, wie es dir ging', () => app.go('wetter', k)));
  box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

function schlafbild(nights) {
  // Achse 18 Uhr bis 12 Uhr mittags
  const W = 380, rowH = 22, L = 46, R = 8, top = 22, H = top + nights.length * rowH + 4, span = 18 * 60;
  const pos = (m) => L + (Math.min(span, Math.max(0, (m - 18 * 60 + 1440) % 1440)) / span) * (W - L - R);
  const NS = 'http://www.w3.org/2000/svg', el = (t, a, txt) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (txt) e.textContent = txt; return e; };
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'schlafbild', role: 'img', 'aria-label': 'Schlafzeiten der letzten Nächte, Zahlen in der Tabelle darunter' });
  for (const hh of [20, 0, 4, 8]) { const x = pos(hh * 60); svg.append(el('line', { x1: x, x2: x, y1: top - 4, y2: H }), el('text', { x, y: 12, 'text-anchor': 'middle' }, sprache === 'en' ? zeit(`${hh}:00`).replace(':00 ', ' ') : `${hh} Uhr`)); }
  nights.forEach((n, i) => { const a = pos(toMin(n.d.bed)), b = pos(toMin(n.d.wake)); const y = top + i * rowH; const r = el('rect', { class: 'b', x: a, y: y + 5, width: Math.max(4, b - a), height: 12, rx: 4 }); r.append(el('title', {}, `${dateText(n.d.t, { day: 'numeric', month: 'short' })}: ${zeit(n.d.bed)} bis ${zeit(n.d.wake)}`)); svg.append(el('text', { x: 0, y: y + 16 }, dateText(n.d.t, { weekday: 'short', day: 'numeric' })), r); });
  const bed = clockMean(nights.map((n) => toMin(n.d.bed))), up = clockMean(nights.map((n) => toMin(n.d.wake)));
  return h('div', {}, h('p.leise', { style: { 'margin-bottom': '10px' } }, `Meist von ${zeit(fromMin(bed.mean))} bis ${zeit(fromMin(up.mean))} Uhr.`), svg,
    h('details', {}, h('summary', {}, 'Als Tabelle'), h('table', {}, h('tbody', {}, nights.map((n) => { const m = sleptFor(n.d.bed, n.d.wake); return h('tr', {}, h('td', {}, dateText(n.d.t, { day: 'numeric', month: 'short' })), h('td', {}, `${zeit(n.d.bed)}–${zeit(n.d.wake)}`), h('td', {}, `${Math.floor(m / 60)} h ${m % 60} min`)); })))));
}

function suche(app) {
  const out = h('ul.liste');
  const i = h('input', { type: 'search', id: 'suche', placeholder: 'In deinen Texten suchen', 'aria-label': 'In deinen Texten suchen', oninput: () => {
    const q = i.value.trim().toLocaleLowerCase(ort);
    if (q.length < 2) { out.replaceChildren(); return; }
    const all = ['mood', 'moment', 'worry', 'gedanke', 'stein', 'schritte', 'bild'].flatMap((k) => app.store.all(k)).map((e) => ({ t: e.d.t, s: [e.d.text, e.d.satz, e.k === 'bild' ? `Sternbild: ${e.d.name}` : ''].filter(Boolean).join(' / ') || [e.d.words?.join(', '), e.d.note].filter(Boolean).join(': ') })).filter((e) => e.s.toLocaleLowerCase(ort).includes(q)).sort((a, b) => b.t - a.t).slice(0, 30);
    out.replaceChildren(...(all.length ? all.map((e) => h('li', {}, h('span.leise', {}, dateText(e.t, { day: 'numeric', month: 'long', year: 'numeric' })), h('p', { style: { 'overflow-wrap': 'anywhere' } }, e.s))) : [h('li.leise', {}, 'Nichts gefunden.')]));
  } });
  return h('div', {}, i, out);
}
