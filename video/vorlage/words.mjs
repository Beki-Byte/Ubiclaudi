// Liest words.txt und verteilt die Zeilen auf die Zeit.
export function lesen(t) {
  const w = { start: '', zeilen: [], name: '', ende: '', endeDazu: '' }; let teil = '';
  for (const roh of t.replace(/^\ufeff/, '').split(/\r?\n/)) {
    const z = roh.trim(); if (!z || z.startsWith('#')) continue;
    const k = z.match(/^(START|TEXT|NAME|ENDE)\s*:?\s*(.*)$/); if (k) { teil = k[1]; if (!k[2]) continue; }
    const s = k ? k[2] : z; if (!teil) throw new Error('words.txt fängt mit START an.');
    if (teil === 'TEXT') { const m = s.match(/^(\d+(?:[.,]\d+)?)\s*s?\s*[|]\s*(.*)$/), [text, dazu = ''] = (m ? m[2] : s).split(' / ').map((x) => x.trim()); if (text) w.zeilen.push({ text, dazu, ab: m ? +m[1].replace(',', '.') : null }); }
    else if (teil === 'START') w.start = w.start ? `${w.start} ${s}` : s; else if (teil === 'NAME') w.name = s; else { const [a, b = ''] = s.split(' / ').map((x) => x.trim()); if (w.ende) w.endeDazu = a; else { w.ende = a; w.endeDazu = b; } }
  }
  return w;
}
// Ohne Sekunde davor bekommt jede Zeile so viel Zeit, wie man zum Lesen braucht. Mit Sekunde beginnt sie genau dort.
export function zeiten(w, lang, { start = 2.2, ende = 2.4 } = {}) {
  const von = w.start ? Math.min(start, lang * 0.4) : 0, l = w.zeilen.map((x) => ({ ...x, g: 1.2 + x.text.length / 15 })), z = []; if (w.start) z.push({ art: 'start', text: w.start, von: 0, bis: von });
  let i = 0, t = von; while (i < l.length) {
    if (l[i].ab !== null) t = Math.max(0, Math.min(lang - 0.3, l[i].ab)); let j = i + 1; while (j < l.length && l[j].ab === null) j++;
    const stop = j < l.length ? Math.max(t + 0.3, Math.min(lang, l[j].ab)) : lang, sum = l.slice(i, j).reduce((s, x) => s + x.g, 0), f = Math.min(1.35, (stop - t) / sum); for (; i < j; i++) { const d = l[i].g * f; z.push({ art: 'zeile', text: l[i].text, dazu: l[i].dazu, von: t, bis: t + d }); t += d; }
  }
  if (w.start && z[1]?.von < von) z[0].bis = Math.max(0.6, z[1].von);
  if (w.name) z.push({ art: 'name', text: w.name, von, bis: Math.min(lang, von + 3) });
  if (w.ende) z.push({ art: 'ende', text: w.ende, dazu: w.endeDazu, von: lang, bis: lang + ende });
  return z;
}
