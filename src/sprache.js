// Sprache und Land. Der Quelltext ist deutsch; andere Sprachen setzt build.mjs aus sprachen/*.json ein.
/* global __SPRACHEN__ */
export const SPRACHEN = typeof __SPRACHEN__ === 'undefined' ? ['de'] : __SPRACHEN__;
export const SPRACHNAMEN = { de: 'Deutsch', en: 'English', tr: 'Türkçe' };
const lies = (k) => { try { return globalThis.localStorage?.getItem(k); } catch { return null; } };
const setz = (k, v) => { try { localStorage.setItem(k, v); return localStorage.getItem(k) === v; } catch { return false; } };
const schonDa = () => { try { return Object.keys(localStorage).some((k) => k.startsWith('anl:')); } catch { return false; } };

// Gewählt geht vor. Wer schon Einträge aus der Zeit vor den Sprachen hat, bleibt bei Deutsch.
export function rateSprache({ gewaehlt, geraet = [], alt = false, gibt = SPRACHEN }) {
  if (gibt.includes(gewaehlt)) return gewaehlt;
  if (alt) return 'de';
  for (const g of geraet) { const s = String(g).slice(0, 2).toLowerCase(); if (gibt.includes(s)) return s; }
  return gibt.includes('en') ? 'en' : 'de';
}
// Das Land zählt für Hilfenummern und Uhrzeiten. Zuerst die Zeitzone, denn sie sagt, wo jemand gerade ist.
const ZONEN = [[/^Europe\/(Berlin|Busingen)$/, 'DE'], [/^Europe\/Vienna$/, 'AT'], [/^Europe\/Zurich$/, 'CH'], [/^Europe\/(London|Belfast|Jersey|Guernsey|Isle_of_Man)$/, 'GB'], [/^Europe\/Dublin$/, 'IE'], [/^(Europe|Asia)\/Istanbul$/, 'TR'], [/^Australia\//, 'AU'], [/^Pacific\/(Auckland|Chatham)$/, 'NZ'],
  [/^America\/(Toronto|Vancouver|Edmonton|Winnipeg|Halifax|St_Johns|Regina|Montreal|Moncton|Glace_Bay|Goose_Bay|Whitehorse|Yellowknife|Iqaluit|Dawson|Dawson_Creek|Fort_Nelson|Swift_Current|Thunder_Bay|Cambridge_Bay|Inuvik|Rankin_Inlet|Resolute)$/, 'CA'],
  [/^(America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Anchorage|Detroit|Boise|Juneau|Sitka|Nome|Adak|Menominee|Indianapolis|Louisville|(Indiana|Kentucky|North_Dakota)\/.+)|Pacific\/Honolulu|US\/.+)$/, 'US'], [/^(Europe|Atlantic\/(Reykjavik|Canary|Madeira|Azores|Faroe))/, 'EU']];
export const LAENDER = ['DE', 'AT', 'CH', 'GB', 'IE', 'US', 'CA', 'AU', 'NZ', 'TR', 'EU', 'XX'];
export function rateLand({ gewaehlt, zone = '', geraet = '' }) {
  if (LAENDER.includes(gewaehlt)) return gewaehlt;
  for (const [re, l] of ZONEN) if (re.test(zone)) return l;
  const r = /[-_]([A-Z]{2})\b/.exec(geraet)?.[1];
  if (/^(UTC|Etc\/|GMT|$)/.test(zone)) { if (LAENDER.includes(r)) return r; if (/^de\b/i.test(geraet)) return 'DE'; }
  return 'XX';
}
const zone = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { return ''; } };
const nav = globalThis.navigator || {};
export const sprache = rateSprache({ gewaehlt: lies('anlehnen-sprache'), geraet: nav.languages?.length ? nav.languages : [nav.language || ''], alt: schonDa() });
export const land = rateLand({ gewaehlt: lies('anlehnen-land'), zone: zone(), geraet: nav.language || '' });
export const setSprache = (s) => setz('anlehnen-sprache', s);
export const setLand = (l) => setz('anlehnen-land', l);
// Einmal geraten, dann dabei bleiben: Beim nächsten Besuch gibt es schon Einträge.
if (SPRACHEN.length > 1 && lies('anlehnen-sprache') !== sprache) setz('anlehnen-sprache', sprache);
if (globalThis.document?.documentElement) document.documentElement.lang = sprache;
if (sprache === 'tr') globalThis.document?.fonts?.load('20px Titel', 'aşğİ').catch(() => {}); // auch für Schilder und Bilder auf Leinwand

// Notruf je Land. Ohne bekanntes Land gibt es keine Nummer, die sicher stimmt.
export const NOTRUF = { GB: '999', US: '911', CA: '911', AU: '000', NZ: '111', XX: null };
export const notrufFuer = (l) => (l in NOTRUF ? NOTRUF[l] : '112');
export const notruf = notrufFuer(land);

export const ort = sprache === 'de' ? 'de-DE' : sprache === 'tr' ? 'tr-TR' : ({ GB: 'en-GB', IE: 'en-IE', CA: 'en-CA', AU: 'en-AU', NZ: 'en-NZ', US: 'en-US', XX: 'en-US' })[land] || 'en-GB';
// „22:30“ so zeigen, wie man es dort liest
export const zeit = (hhmm) => { if (sprache !== 'en') return hhmm; const [h, m] = String(hhmm).split(':').map(Number); return new Date(2000, 0, 1, h, m || 0).toLocaleTimeString(ort, { hour: 'numeric', minute: '2-digit' }).replace(/[\u202f\u00a0]/g, ' '); };

// Setzt einen übersetzten Text zusammen. Die 112 steht im Quelltext für „der Notruf hier“.
const OHNE = { de: 'den Notruf', en: 'the emergency number', tr: 'acil numara' };
export const fuellen = (text, a, nr = notruf, s = sprache) => (nr === '112' ? text : text.replace(/\b112\b/g, nr || OHNE[s])).replace(/\{(\d)\}/g, (m, i) => (i < a.length ? String(a[i]) : m));
