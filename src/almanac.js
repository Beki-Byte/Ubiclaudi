// Sonne, Mond und Jahreszeit für Mitteleuropa. Genau genug fürs Auge.
const RAD = Math.PI / 180;
const DAY = 86_400_000;
const J2000 = Date.UTC(2000, 0, 1, 12);
export const PLACE = { lat: 51, lon: 10 };

export function sun(t = Date.now(), { lat, lon } = PLACE) {
  const d = (t - J2000) / DAY;
  const g = (357.529 + 0.98560028 * d) * RAD;
  const L = (280.459 + 0.98564736 * d + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD;
  const e = 23.439 * RAD;
  const dec = Math.asin(Math.sin(e) * Math.sin(L));
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L));
  const gmst = (18.697374558 + 24.06570982441908 * d) * 15 * RAD;
  const H = gmst + lon * RAD - ra;
  const p = lat * RAD;
  const alt = Math.asin(Math.sin(p) * Math.sin(dec) + Math.cos(p) * Math.cos(dec) * Math.cos(H));
  const az = Math.atan2(-Math.sin(H), Math.tan(dec) * Math.cos(p) - Math.sin(p) * Math.cos(H));
  return { alt: alt / RAD, az: ((az / RAD) + 360) % 360 };
}

// 0 Neumond, 0.5 Vollmond
export function moonPhase(t = Date.now()) {
  const syn = 29.530588853;
  const p = ((t - Date.UTC(2000, 0, 6, 18, 14)) / DAY / syn) % 1;
  return p < 0 ? p + 1 : p;
}

export function season(t = Date.now()) {
  const d = new Date(t);
  const doy = (Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(d.getFullYear(), 0, 1)) / DAY;
  // weiche Gewichte rund ums Jahr
  const w = (mid, half) => {
    let x = Math.abs(doy - mid);
    x = Math.min(x, 365 - x);
    return Math.min(1, Math.max(0, (half - x) / 22 + 0.5));
  };
  const v = { winter: w(16, 46), spring: w(107, 46), summer: w(199, 46), autumn: w(290, 46) };
  const sum = v.winter + v.spring + v.summer + v.autumn || 1;
  for (const k in v) v[k] /= sum;
  v.name = ['winter', 'spring', 'summer', 'autumn'].reduce((a, b) => (v[b] > v[a] ? b : a));
  return v;
}

export function partOfDay(date = new Date()) {
  const h = date.getHours();
  if (h < 5) return 'Nacht';
  if (h < 10) return 'Morgen';
  if (h < 12) return 'Vormittag';
  if (h < 14) return 'Mittag';
  if (h < 18) return 'Nachmittag';
  if (h < 22) return 'Abend';
  return 'Nacht';
}
