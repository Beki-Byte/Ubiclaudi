// Kleine Werkzeuge für die Oberfläche. Text geht immer als Text ins Dokument, nie als HTML.
import { ort, sprache } from './sprache.js';
export function h(tag, props, ...kids) {
  const [name, ...cls] = tag.split('.');
  const el = document.createElement(name || 'div');
  if (cls.length) el.className = cls.join(' ');
  for (const [k, v] of Object.entries(props || {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'style') for (const [a, b] of Object.entries(v)) el.style.setProperty(a, b);
    else if (k in el && !k.includes('-') && !['list', 'form', 'role'].includes(k)) el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...kids.flat(9).filter((c) => c !== null && c !== undefined && c !== false));
  return el;
}
const P = {
  zu: '<path d="M6 6l12 12M18 6L6 18"/>',
  ton: '<path d="M4 9.5v5h3.5L12 18V6L7.5 9.5z"/><path d="M15.5 9a4.5 4.5 0 010 6M18 6.5a8 8 0 010 11"/>',
  stumm: '<path d="M4 9.5v5h3.5L12 18V6L7.5 9.5z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>',
  buch: '<path d="M5 5.5C7.5 4.3 10 4.5 12 6c2-1.5 4.5-1.7 7-.5V18c-2.5-1.2-5-1-7 .5-2-1.5-4.5-1.7-7-.5zM12 6v12.5"/>',
  mehr: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  sonne: '<circle cx="12" cy="12" r="4.2"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.600L7 7M17 17l1.4 1.400M18.4 5.600L17 7M7 17l-1.4 1.4"/>',
  heiter: '<circle cx="8.5" cy="8.5" r="3"/><path d="M8.5 2.800v1.200M2.8 8.500H4M4.5 4.500l.9.9M12.5 4.500l-.9.9"/><path d="M9 19h8a3.5 3.5 0 00.4-7A5 5 0 008 13.2 3 3 0 009 19z"/>',
  wolke: '<path d="M7 18h10a4 4 0 00.5-8A5.5 5.5 0 007 9.5 4.3 4.3 0 007 18z"/>',
  regen: '<path d="M7 14.500h10a3.6 3.6 0 00.4-7.200A5.2 5.2 0 007.4 6.5 4 4 0 007 14.500zM8.5 17.500l-1 3M12.5 17.500l-1 3M16.5 17.500l-1 3"/>',
  sturm: '<path d="M3 9h11a3 3 0 10-3-3M3 13h15a3 3 0 11-3 3M3 17h7a2.2 2.2 0 11-2.2 2.2"/>',
  nebel: '<path d="M4 8h12M7 12h13M4 16h10M17 16h3M19 8h1"/>',
  mild: '<path d="M4 17h16M7 17a5 5 0 0110 0M12 6v2.500M4.8 10.300l1.7 1.200M19.2 10.300l-1.7 1.200M8 20.500h8"/>',
};
export function icon(name) {
  const t = document.createElement('template');
  t.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name]}</svg>`;
  return t.content.firstChild;
}
export function weatherIcon(x, y) {
  if (Math.hypot(x, y) < 0.28) return 'wolke';
  if (x >= 0) return y > 0.45 ? 'sonne' : y > -0.35 ? 'heiter' : 'mild';
  return y > 0.45 ? 'sturm' : y > -0.35 ? (x < -0.5 ? 'regen' : 'wolke') : 'nebel';
}
export const btn = (label, onclick, cls = 'neben', props = {}) => h(`button.${cls}`, { type: 'button', onclick, ...props }, label);

export function toggle(label, value, onchange) {
  const b = h('button.schalter', { type: 'button', role: 'switch', 'aria-checked': String(!!value), onclick: () => { const v = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', String(v)); onchange(v); } }, h('span', {}, label), h('i'));
  return b;
}
export function range(label, value, oninput) {
  const i = h('input', { type: 'range', min: 0, max: 100, value: Math.round(value * 100), 'aria-label': label, style: { '--v': `${value * 100}%` }, oninput: () => { i.style.setProperty('--v', `${i.value}%`); oninput(i.value / 100); } });
  return h('div.regler', {}, h('span', {}, label), i);
}
// Auswahl: eine Möglichkeit
export function choice(label, options, value, onpick) {
  const g = h('div.reihe', { role: 'radiogroup', 'aria-label': label });
  const set = (v, focus) => { for (const b of g.children) { const on = b.dataset.v === String(v); b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); } };
  for (const [v, text] of options) g.append(h('button.wort', { type: 'button', role: 'radio', 'data-v': v, onclick: () => { set(v); onpick(v); } }, text));
  g.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const a = [...g.children]; const n = a[(a.indexOf(document.activeElement) + d + a.length) % a.length]; n.click(); n.focus(); });
  set(value);
  if (value === null || value === undefined) g.children[0].tabIndex = 0;
  return g;
}
let mt;
export function say(text, ms = 4200) {
  const m = document.getElementById('meldung');
  m.replaceChildren(h('div', {}, text));
  clearTimeout(mt);
  mt = setTimeout(() => m.replaceChildren(), Math.max(ms, text.length * 65));
}
export const buzz = (p) => { try { navigator.vibrate?.(p); } catch { /* nicht überall erlaubt */ } };
export const dateText = (t, o = { weekday: 'long', day: 'numeric', month: 'long' }) => new Date(t).toLocaleDateString(ort, o);
export const timeText = (t) => new Date(t).toLocaleTimeString(ort, { hour: sprache === 'en' ? 'numeric' : '2-digit', minute: '2-digit' });
