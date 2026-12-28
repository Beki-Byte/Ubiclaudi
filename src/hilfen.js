// Wen man wo erreicht. Nur Nummern, die eine Behörde oder der Dienst selbst nennt (geprüft Dezember 2026).
import { land, notrufFuer } from './sprache.js';
const JUNG = 'Für Kinder und Jugendliche. Rund um die Uhr, kostenlos.', ALLE = 'Für alle. Rund um die Uhr, kostenlos.', TEXT = 'Schreiben statt reden. Rund um die Uhr, kostenlos.';
const SAM = { name: 'Samaritans', number: '116 123', tel: '116123', when: ALLE };
export const LANDNAMEN = { DE: 'Deutschland', AT: 'Österreich', CH: 'Schweiz', GB: 'Großbritannien', IE: 'Irland', US: 'USA', CA: 'Kanada', AU: 'Australien', NZ: 'Neuseeland', TR: 'Türkei', EU: 'Anderswo in Europa', XX: 'Anderswo' };
const HILFEN = {
  DE: [{ name: 'Nummer gegen Kummer', number: '116 111', tel: '116111', when: 'Für Kinder und Jugendliche. Montag bis Samstag, 14 bis 20 Uhr. Kostenlos und anonym.' },
    { name: 'TelefonSeelsorge', number: '116 123', tel: '116123', when: ALLE },
    { name: 'krisenchat', number: 'krisenchat.de', url: 'https://krisenchat.de', when: 'Schreiben statt reden. Unter 25, rund um die Uhr.', schreib: true }],
  AT: [{ name: 'Rat auf Draht', number: '147', tel: '147', when: JUNG }, { name: 'Telefonseelsorge', number: '142', tel: '142', when: ALLE }, { name: 'Rat auf Draht', number: 'rataufdraht.at', url: 'https://www.rataufdraht.at', when: 'Hier gibt es auch einen Chat.', schreib: true }],
  CH: [{ name: 'Pro Juventute', number: '147', tel: '147', when: JUNG }, { name: 'Die Dargebotene Hand', number: '143', tel: '143', when: 'Für alle. Rund um die Uhr, ein Anruf kostet wenig.' }, { name: 'Pro Juventute', number: '147.ch', url: 'https://www.147.ch', when: 'Hier kann man auch schreiben.', schreib: true }],
  GB: [{ name: 'Childline', number: '0800 1111', tel: '08001111', when: JUNG }, SAM, { name: 'Shout', number: 'SHOUT an 85258', url: 'sms:85258', when: TEXT, schreib: true }],
  IE: [{ name: 'Childline', number: '1800 66 66 66', tel: '1800666666', when: JUNG }, SAM, { name: 'Text About It', number: 'HELLO an 50808', url: 'sms:50808', when: TEXT, schreib: true }],
  US: [{ name: '988 Suicide & Crisis Lifeline', number: '988', tel: '988', when: 'Für alle. Anrufen oder schreiben, rund um die Uhr, kostenlos.' }, { name: 'Crisis Text Line', number: 'HOME an 741741', url: 'sms:741741', when: TEXT, schreib: true }],
  CA: [{ name: 'Kids Help Phone', number: '1-800-668-6868', tel: '18006686868', when: JUNG }, { name: '9-8-8 Suicide Crisis Helpline', number: '988', tel: '988', when: 'Für alle. Anrufen oder schreiben, rund um die Uhr, kostenlos.' }, { name: 'Kids Help Phone', number: 'CONNECT an 686868', url: 'sms:686868', when: TEXT, schreib: true }],
  AU: [{ name: 'Kids Helpline', number: '1800 55 1800', tel: '1800551800', when: 'Für alle von 5 bis 25. Rund um die Uhr, kostenlos.' }, { name: 'Lifeline', number: '13 11 14', tel: '131114', when: 'Für alle. Rund um die Uhr.' }, { name: 'Kids Helpline', number: 'kidshelpline.com.au', url: 'https://kidshelpline.com.au', when: 'Hier gibt es auch einen Chat.', schreib: true }],
  NZ: [{ name: 'Youthline', number: '0800 376 633', tel: '0800376633', when: JUNG }, { name: '1737', number: '1737', tel: '1737', when: 'Für alle. Anrufen oder schreiben, rund um die Uhr, kostenlos.' }, { name: '1737', number: 'SMS an 1737', url: 'sms:1737', when: TEXT, schreib: true }],
  TR: [{ name: 'Alo 183', number: '183', tel: '183', when: 'Für Kinder, Familien und bei Gewalt. Rund um die Uhr, kostenlos.' }],
};
const SUCHE = { name: 'Find A Helpline', number: 'findahelpline.com', url: 'https://findahelpline.com', when: 'Hier findest du Hilfe in fast jedem Land.' };
export function hilfen(l = land) {
  const nr = notrufFuer(l), wann = 'Wenn du oder jemand anderes in Gefahr ist. Immer.';
  return [nr ? { name: 'Notruf', number: nr, tel: nr, when: wann } : { name: 'Notruf', number: '', when: `Wenn du oder jemand anderes in Gefahr ist: Ruf die Notrufnummer deines Landes an. In vielen Ländern klappt ${'112'}.` }, ...(HILFEN[l] || []), SUCHE];
}
export const schreiben = (l = land) => hilfen(l).find((x) => x.schreib) || SUCHE;
