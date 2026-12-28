import { h, btn, say } from '../ui.js';
import { sprache } from '../sprache.js';
import { STARS, BILDER, PLANET_TEXT, altaz } from '../sterne.js';
import { sun } from '../almanac.js';

const ENGLISCH = { beteigeuze: 'Betelgeuse', prokyon: 'Procyon', arktur: 'Arcturus', gemma: 'Alphecca', wega: 'Vega', atair: 'Altair', eltanin: 'Eltanin', plejaden: 'Pleiades', merkur: 'Mercury' };
const TUERKISCH = { ...ENGLISCH, plejaden: 'Ülker', merkur: 'Merkür', Venus: 'Venüs', Jupiter: 'Jüpiter', Saturn: 'Satürn' }, ANDERS = { en: ENGLISCH, tr: TUERKISCH }[sprache] || {};
const gross = (k) => k[0].toUpperCase() + k.slice(1);
export const sternName = (k) => (PLANET_TEXT[k] || !/\d/.test(k) ? ANDERS[k] || gross(k) : null);
// Linien liegen als flache Liste im Speicher: "stern stern"
export const linien = (d) => d.l.map((p) => p.split(' '));
// Jetzt, wenn es dunkel ist. Sonst der nächste dunkle Moment.
export function dunkelAb(now) { for (let t = now; t < now + 864e5; t += 9e5) if (sun(t).alt < -13) return t; return now; }
const mitte = (b, t) => { let x = 0, y = 0, z = 0; for (const k of new Set(b.l.flat())) { const { alt, az } = altaz(STARS[k][0], STARS[k][1], t), a = alt * Math.PI / 180, q = az * Math.PI / 180; x += Math.cos(a) * Math.cos(q); y += Math.cos(a) * Math.sin(q); z += Math.sin(a); } return { alt: Math.atan2(z, Math.hypot(x, y)) * 180 / Math.PI, az: (Math.atan2(y, x) * 180 / Math.PI + 360) % 360 }; };

export function sterne(app) {
  const { ui, world, store, sound } = app;
  const now = Date.now(), t = dunkelAb(now), spaeter = t - now > 6e5, H = world.himmel;
  world.act('lie'); world.inner(0.75, -0.3); if (spaeter) world.clock(t); world.sky(true, 200, 38); H.lines(true);
  const big = h('div.ansage.mittel', { 'aria-live': 'polite' }), sub = h('p.dazu', { 'aria-live': 'polite' }), row = h('div.reihe', { style: { 'justify-content': 'center' } });
  const sag = (a, b) => { big.textContent = a; sub.textContent = b; };
  let malen = null, letzter = null, an = true, i = -1;
  const oben = () => [...store.all('bild').map((b) => ({ id: b.id, name: b.d.name, l: linien(b.d), t: 'Dein eigenes Sternbild. Es steht in keinem Buch und stimmt trotzdem.', mein: b })), ...BILDER].map((b) => ({ b, m: mitte(b, t) })).filter((x) => x.m.alt > 14);
  const zeige = (b, hin = true) => { H.lines(b.id); if (hin) { const m = mitte(b, t); world.skyLook(m.az, m.alt - (innerHeight > innerWidth ? 8 : 5)); } sag(b.name, b.t); sound.pluck(3 + Math.floor(Math.random() * 5), 0.25); knoepfe(b); };
  const knoepfe = (b) => row.replaceChildren(btn('Nächstes', () => { const o = oben(); if (!o.length) return; i = (i + 1) % o.length; zeige(o[i].b); }, 'haupt'), btn('Eigenes malen', start), ...(b?.mein ? [app.confirmBtn('Löschen', 'Wirklich löschen', () => { store.remove(b.id); app.applyBilder(); H.lines(true); begruessung(); })] : [btn(an ? 'Linien aus' : 'Linien an', () => { an = !an; H.lines(an); knoepfe(); })]));
  const begruessung = () => { const ev = world.st.ev || {}; sag(ev.strom ? 'Heute fallen Sternschnuppen' : ev.nordlicht ? 'Heute hängt ein Nordlicht da' : spaeter ? 'Der Himmel heute Nacht' : 'Der Himmel, jetzt', ev.strom ? `Es sind die ${ev.strom.name}. Sie kommen auch draußen, wenn es klar ist.` : spaeter ? 'Gerade ist es noch hell. So steht er, sobald es dunkel ist. Wisch dich um und tipp auf einen Stern.' : 'So stehen die Sterne gerade wirklich über Mitteleuropa. Wisch dich um und tipp auf einen Stern.'); knoepfe(); };
  function start() {
    malen = []; letzter = null; H.lines(false); H.chosen([]); sag('Such dir einen Stern', 'Dann den nächsten. Deine Linie verbindet sie.');
    row.replaceChildren(btn('Fertig', taufen, 'haupt'), btn('Zurück um eins', () => { malen.pop(); letzter = malen.at(-1)?.[1] ?? null; H.chosen(malen); }), btn('Doch nicht', () => { malen = null; H.chosen([]); H.lines(an); begruessung(); }));
  }
  function taufen() {
    if (!malen?.length) { say('Verbinde erst zwei Sterne.'); return; }
    const l = malen, n = h('input', { type: 'text', id: 'bildname', maxLength: 40, placeholder: 'z. B. Der große Löffel', 'aria-label': 'Name des Sternbilds' });
    const ok = () => { store.add('bild', { name: n.value.trim() || 'Ohne Namen', l: l.map((p) => p.join(' ')) }); H.chosen([]); app.applyBilder(); sound.chime('traum'); malen = null; const b = oben().find((x) => x.b.mein); H.lines(true); if (b) zeige(b.b); else begruessung(); };
    n.addEventListener('keydown', (e) => e.key === 'Enter' && ok());
    sag('Und wie heißt es?', ''); row.replaceChildren(n, btn('So heißt es', ok, 'haupt')); n.focus({ preventScroll: true });
  }
  const nah = (x, y) => { let best = null, d = 40; H.dirs.forEach((v, k) => { const p = world.starAt(v); if (!p) return; const q = Math.hypot(p.x - x, p.y - y); if (q < d) { d = q; best = H.names[k]; } }); return best; };
  function tipp(x, y) {
    const k = nah(x, y);
    if (!k) { if (!malen) world.himmel.shoot?.(world.st.sky.pit, 292 + world.st.sky.yaw); return; }
    if (malen) { if (PLANET_TEXT[k]) { say(`Das ist ${sternName(k)}. Planeten wandern, die taugen nicht für Sternbilder.`); return; } sound.pluck(malen.length % 9, 0.35); if (letzter && letzter !== k && malen.length < 40) malen.push([letzter, k]); letzter = k; H.chosen([...malen, [k, k]]); sag(sternName(k) || 'Der ist gut', malen.length ? 'Weiter, oder fertig?' : 'Und jetzt der nächste.'); return; }
    if (PLANET_TEXT[k]) { H.lines(an); sag(sternName(k), PLANET_TEXT[k]); sound.pluck(6, 0.3); return; }
    const mein = oben().find((x) => x.b.mein && x.b.l.flat().includes(k)), b = mein?.b || BILDER.find((x) => x.l.flat().includes(k));
    if (b) { zeige(b, false); const n = sternName(k); if (n && n !== b.name) big.textContent = `${n}, ${b.name}`; } else { sag(sternName(k) || 'Ein Stern', 'Einer, der gern für sich steht.'); sound.pluck(5, 0.3); }
  }
  const el = ui.stage([h('div'), btn('Genug', () => app.home())], [big, sub, row]);
  let down = null, moved = 0;
  el.addEventListener('pointerdown', (e) => { if (e.target.closest('button,input')) return; down = [e.clientX, e.clientY]; moved = 0; });
  const move = (e) => { if (!down) return; const dx = e.clientX - down[0], dy = e.clientY - down[1]; moved += Math.abs(dx) + Math.abs(dy); down = [e.clientX, e.clientY]; if (moved > 7) world.skyDrag(dx, dy); };
  const up = (e) => { if (down && moved < 9) tipp(e.clientX, e.clientY); down = null; };
  const key = (e) => { if (e.target.tagName === 'INPUT') return; const d = { ArrowLeft: [40, 0], ArrowRight: [-40, 0], ArrowUp: [0, 40], ArrowDown: [0, -40] }[e.key]; if (d) { e.preventDefault(); world.skyDrag(...d); } };
  addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('keydown', key);
  begruessung();
  app.onLeave(() => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('keydown', key); H.chosen([]); H.lines(false); world.sky(false); if (spaeter) world.clock(null); app.applyWeather(); });
}
