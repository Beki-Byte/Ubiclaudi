// Die amtliche Liste liegt gepackt in der Seite (nur in der privaten Fassung) und wird erst beim Suchen ausgepackt.
import { klar } from './mich.js';
let liste = null;
export function icd() {
  return (liste ??= (async () => {
    const roh = document.getElementById('icd')?.textContent.trim(); if (!roh || !globalThis.DecompressionStream) return [];
    const b = Uint8Array.from(atob(roh), (c) => c.charCodeAt(0));
    const t = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate'))).text();
    return t.split('\n').map((z) => { const i = z.indexOf('|'), n = z.slice(i + 1); return [z.slice(0, i), n, klar(n)]; });
  })().catch((e) => { console.warn('ICD:', e.message); return []; }));
}
export const KAPITEL = [['A00', 'Infektionen'], ['C00', 'Tumoren'], ['D50', 'Blut und Immunsystem'], ['E00', 'Stoffwechsel und Hormone'], ['F00', 'Psyche und Verhalten'], ['G00', 'Nervensystem'], ['H00', 'Augen'], ['H60', 'Ohren'], ['I00', 'Kreislauf'], ['J00', 'Atemwege'], ['K00', 'Verdauung'], ['L00', 'Haut'], ['M00', 'Muskeln, Skelett, Bindegewebe'], ['N00', 'Nieren, Blase, Geschlechtsorgane'], ['O00', 'Schwangerschaft und Geburt'], ['P00', 'Rund um die Geburt'], ['Q00', 'Angeborenes'], ['R00', 'Symptome'], ['S00', 'Verletzungen und Vergiftungen'], ['U00', 'Besondere Schlüssel'], ['V00', 'Äußere Ursachen'], ['Z00', 'Umstände, die das Gesundheitswesen betreffen']];
export const kapitel = (c) => { let k = ''; for (const [a, n] of KAPITEL) if (c.slice(0, 3) >= a) k = n; return k; };
