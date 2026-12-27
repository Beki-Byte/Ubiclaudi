// Vorschläge und Muster. Rechnet nur auf dem Gerät, behauptet nur, was die Zahlen hergeben.
import { quadrant } from './content.js';
import { dayKey } from './store.js';

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

export const TOOLS = {
  atmen: 'Anlehnen', abgeben: 'Etwas abgeben', bewegen: 'Bewegen', licht: 'Lichtblick sammeln',
  schlafen: 'Schlafen', arbeiten: 'In Ruhe arbeiten', lager: 'Ins Lager schauen',
  kraulen: 'Kraulen', raus: 'Kurz raus', sortieren: 'Gedanken sortieren',
  kleiner: 'Kleiner machen', stapeln: 'Steine stapeln', zupfen: 'Saiten zupfen', tee: 'Tee',
};

// Startwissen, bis eigene Erfahrung da ist (0..1)
const PRIOR = {
  mp: { atmen: 0.8, bewegen: 0.75, abgeben: 0.65, kraulen: 0.62, sortieren: 0.55, raus: 0.5, stapeln: 0.52, kleiner: 0.45, lager: 0.35, licht: 0.2 },
  mm: { lager: 0.75, bewegen: 0.6, licht: 0.6, abgeben: 0.5, kraulen: 0.62, raus: 0.58, sortieren: 0.42, atmen: 0.45, tee: 0.56, kleiner: 0.46, zupfen: 0.4 },
  pp: { arbeiten: 0.65, licht: 0.7, bewegen: 0.55, raus: 0.6, kraulen: 0.3, atmen: 0.2, lager: 0.2, zupfen: 0.5, kleiner: 0.52 },
  pm: { licht: 0.75, atmen: 0.4, arbeiten: 0.45, kraulen: 0.5, raus: 0.4, lager: 0.35, bewegen: 0.3, zupfen: 0.52, tee: 0.48, stapeln: 0.42 },
};
const WHY = {
  mp: {
    atmen: 'Viel Strom, wenig Halt: Langes Ausatmen bremst den Körper zuerst, der Kopf kommt nach.',
    bewegen: 'Dein Körper ist startklar. Gib ihm kurz etwas zu tun.',
    abgeben: 'Wenn es ein bestimmter Gedanke ist, leg ihn ab, bis du Zeit für ihn hast.',
    lager: 'Manchmal ist es Durst, Hunger oder zu wenig Pause.',
    licht: 'Einmal kurz woanders hinschauen.',
    kraulen: 'Gib den Händen etwas Langsames.', sortieren: 'Vier Fragen, damit der Gedanke nicht alles behauptet.', raus: 'Ein paar Schritte nehmen dem Körper den Druck.', stapeln: 'Für Steine braucht man genau so viel Ruhe, dass sie sich auf dich überträgt.', kleiner: 'Vielleicht ist es ein Brocken. Brocken kann man zerlegen.',
  },
  mm: {
    lager: 'Bei Nebel zuerst das Einfache: trinken, essen, Licht.',
    bewegen: 'Eine Minute reicht. Die Lust kommt oft erst danach.',
    licht: 'Etwas Kleines, das trotzdem gut war.',
    abgeben: 'Du musst das nicht den ganzen Tag tragen.',
    atmen: 'Nichts leisten, nur anlehnen.',
    kraulen: 'Weiches Fell, sonst nichts.', raus: 'Tageslicht und ein kleiner Grund, vor die Tür zu gehen.', sortieren: 'Vielleicht stimmt noch ein zweiter Satz.', tee: 'Etwas Warmes in die Hände. Mehr nicht.', kleiner: 'Ein Schritt, der so klein ist, dass er fast nicht zählt. Er zählt.', zupfen: 'Ein paar Töne, ohne dass jemand etwas erwartet.',
  },
  pp: { licht: 'Halt das fest, solange es warm ist.', arbeiten: 'Guter Wind für etwas, das du vorhast.', bewegen: 'Die Energie will irgendwohin.', raus: 'Nimm die gute Laune mit vor die Tür.', kraulen: 'Teil es mit ihm.', atmen: 'Falls es zu viel des Guten wird.', lager: 'Bei gutem Wind vergisst man das Trinken.', zupfen: 'Klingt heute bestimmt gut.', kleiner: 'Guter Moment, um etwas Großes anzuschneiden.' },
  pm: { licht: 'So ein Moment lohnt sich aufzuheben.', arbeiten: 'Ruhig genug für eine Sache am Stück.', atmen: 'Einfach noch ein bisschen bleiben.', lager: 'Kurz schauen, ob alles da ist.', bewegen: 'Sanft, damit es so bleibt.', kraulen: 'Passt genau hierher.', raus: 'Eine kleine Runde, ganz ohne Ziel.', zupfen: 'Leise Töne zu leisem Wetter.', tee: 'Damit es noch ein bisschen so bleibt.', stapeln: 'Du hast gerade ruhige Hände.' },
};

export function learned(uses, q) {
  const by = {};
  for (const u of uses) {
    const d = u.d;
    if (typeof d.before !== 'number' || typeof d.after !== 'number') continue;
    if (q && d.q && d.q !== q) continue;
    (by[d.tool] ??= []).push(d.after - d.before);
  }
  const out = {};
  for (const [tool, a] of Object.entries(by)) {
    out[tool] = { n: a.length, mean: a.reduce((s, x) => s + x, 0) / a.length, better: a.filter((x) => x > 0).length };
  }
  return out;
}

// Ein Vorschlag, nicht fünf.
export function suggest({ x, y, uses = [], now = Date.now(), skip = [], gern = [] }) {
  const q = quadrant(x, y);
  const h = new Date(now).getHours();
  const late = h >= 22 || h < 5;
  const know = learned(uses, q);
  const recent = uses.filter((u) => now - u.d.t < 2 * HOUR).map((u) => u.d.tool);
  const score = {};
  for (const [tool, p] of Object.entries(PRIOR[q])) {
    const k = know[tool];
    // Skala: eine Stufe besser (von 5) zählt voll. Fünf gedachte Beobachtungen Vorwissen.
    const own = k ? Math.max(-1, Math.min(1, k.mean)) * 0.5 + 0.5 : p;
    const n = k ? k.n : 0;
    score[tool] = (own * n + p * 5) / (n + 5) - (recent.includes(tool) ? 0.3 : 0) + (gern.includes(tool) ? 0.14 : 0);
  }
  if (late) { score.schlafen = q[1] === 'm' ? 0.95 : 0.6; delete score.arbeiten; delete score.raus; score.bewegen -= 0.35; }
  for (const s of skip) delete score[s];
  const tool = Object.keys(score).sort((a, b) => score[b] - score[a])[0];
  if (!tool) return null;
  const k = know[tool];
  let why = tool === 'schlafen' ? 'Es ist spät. Um diese Zeit sieht vieles größer aus, als es ist.' : WHY[q][tool];
  if (k && k.n >= 3 && k.better / k.n >= 0.6) why = `Das hat dir bei solchem Wetter ${k.better} von ${k.n} Mal gutgetan.`;
  return { tool, why, q };
}

// Mittelwerte pro Tag
export function days(store) {
  const m = new Map();
  const at = (t) => {
    const k = dayKey(t);
    if (!m.has(k)) m.set(k, { day: k, moods: [], needs: new Set(), tools: new Set(), moments: 0, sleep: null });
    return m.get(k);
  };
  for (const i of store.all('mood')) at(i.d.t).moods.push(i.d);
  for (const i of store.all('need')) at(i.d.t).needs.add(i.d.need);
  for (const i of store.all('use')) at(i.d.t).tools.add(i.d.tool);
  for (const i of store.all('moment')) at(i.d.t).moments++;
  for (const i of store.all('sleep')) at(i.d.t).sleep = i.d;
  for (const d of m.values()) if (d.moods.length) {
    d.x = d.moods.reduce((s, v) => s + v.x, 0) / d.moods.length;
    d.y = d.moods.reduce((s, v) => s + v.y, 0) / d.moods.length;
  }
  return m;
}

const stat = (a) => {
  const m = a.reduce((s, x) => s + x, 0) / a.length;
  return { m, v: a.reduce((s, x) => s + (x - m) ** 2, 0) / Math.max(1, a.length - 1), n: a.length };
};

// Vergleicht Tage mit und ohne etwas. Schweigt, solange es Rauschen sein kann.
export function patterns(dayMap) {
  const ds = [...dayMap.values()].filter((d) => d.x !== undefined);
  const tests = [
    ['an Tagen, an denen du draußen warst', (d) => (d.needs.size ? d.needs.has('licht') : null)],
    ['an Tagen, an denen du dich bewegt hast', (d) => (d.needs.size || d.tools.size ? d.needs.has('koerper') || d.tools.has('bewegen') : null)],
    ['an Tagen, an denen du mit jemandem geredet hast', (d) => (d.needs.size ? d.needs.has('menschen') : null)],
    ['an Tagen mit echter Pause', (d) => (d.needs.size ? d.needs.has('pause') : null)],
    ['nach Nächten, die du erholsam fandest', (d) => (d.sleep ? d.sleep.feel >= 4 : null)],
  ];
  const out = [];
  for (const [label, has] of tests) {
    const a = [], b = [];
    for (const d of ds) { const h = has(d); if (h !== null) (h ? a : b).push(d.x); }
    if (a.length < 5 || b.length < 5) continue;
    const A = stat(a), B = stat(b);
    const se = Math.sqrt(A.v / A.n + B.v / B.n) || 1e-6;
    const z = (A.m - B.m) / se;
    if (Math.abs(z) < 2 || Math.abs(A.m - B.m) < 0.15) continue;
    out.push({ label, better: A.m > B.m, diff: A.m - B.m, withN: A.n, withoutN: B.n });
  }
  return out.sort((p, q) => Math.abs(q.diff) - Math.abs(p.diff));
}

// Uhrzeit-Mittel über Mitternacht hinweg (Minuten)
export function clockMean(mins) {
  if (!mins.length) return null;
  let s = 0, c = 0;
  for (const m of mins) { const a = (m / 1440) * 2 * Math.PI; s += Math.sin(a); c += Math.cos(a); }
  let a = Math.atan2(s, c);
  if (a < 0) a += 2 * Math.PI;
  const mean = Math.round((a / (2 * Math.PI)) * 1440) % 1440;
  const spread = Math.sqrt(mins.reduce((q, m) => { let d = Math.abs(m - mean); d = Math.min(d, 1440 - d); return q + d * d; }, 0) / mins.length);
  return { mean, spread: Math.round(spread) };
}
export const toMin = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };
export const fromMin = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
export const sleptFor = (bed, wake) => (toMin(wake) - toMin(bed) + 1440) % 1440;

export function visitDays(store) {
  return new Set(store.all('visit').map((v) => dayKey(v.d.t))).size;
}
export { DAY, HOUR };
