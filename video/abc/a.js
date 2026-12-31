// The MentalABC, A wie Anxiety. Die Zeiten ergeben sich aus den gesprochenen Sätzen: Block für Block hintereinander.
import { STIMMEN } from './a-stimmen.js';
const cam = (p, tt, tall) => ({ p, t: tt, tt, wide: tall * 1.9, tall }), HX = -12.35, HZ = 15.5, KX = -14.35, KZ = 15.6;
const HS = { b: 'sitz', x: HX, z: HZ, r: -0.05, neck: 24, tail: 60, braue: 0.35 }, KS = { b: 'sitz', x: KX, z: KZ, r: 0.05, neck: 12, head: -1, lid: 0.42, wag: 1 };
const HUND = cam([-11.6, 2.0, 21.5], [-12.35, 1.2, 15.5], 3.3), KATZE = cam([-14.9, 1.9, 21.5], [-14.35, 0.98, 15.6], 2.85), WEIT = { p: [-13.6, 2.7, 34], t: [-9, 4, 8], tt: [-11.4, 2.3, 11], wide: 18, tall: 9.4 }, ALLE = cam([-14, 2.7, 30], [-10.4, 1.9, 11], 8.0);
const text = [], shots = [], extra = [], ton = [], musik = []; let t = 0; const r2 = (x) => Math.round(x * 25) / 25;
// spricht einen Satz ab Zeitpunkt a; ohne = Text steht schon anders im Bild
const sag = (n, de, a, x = {}) => { const v = STIMMEN[n], en = v.t.map((q) => q[2]).join(' '); text.push({ w: 'U', wer: v.wer, a: r2(a), e: r2(a + v.d + (x.nach ?? 0.22)), en, de, stimme: `abc-a-${n}`, takt: v.t, ...x }); return a + v.d; };
const D = (n) => STIMMEN[n].d, raum = (zimmer, opt = {}) => ({ zimmer, opt }), wiese = (kamera, x) => ({ kamera, ...x });
const block = (dauer, bild, tu) => { const von = r2(t), bis = r2(t + dauer); shots.push({ von, bis, ...(typeof bild === 'function' ? bild(von) : bild) }); tu?.(von, bis); t = bis; };
const titel = (a, e, en, de, x = {}) => text.push({ w: 'T', a, e, en, de, y: 330, gr: 104, ...x });

// Intro: fröhlich, die Buchstaben ploppen beim Sprechen auf
{ const a = 0.16, [v0] = STIMMEN.intro.t, L = v0[1], rufe = [0.42, 0.58, 0.71].map((k) => a + L * k), solo = a + L + 0.55, fuer = solo + 0.12, ende = fuer + D('fuer') + 0.5, offen = (n, von) => { const q = STIMMEN[n]; return (z) => (z > von + 0.04 && z < von + q.d - 0.08 ? 1 : 0); }, hu = offen('intro', a), ka = offen('fuer', fuer);
  block(ende, raum('buehne', { rufe, solo, spricht: (z) => [hu(z), ka(z)] }), () => {
    sag('intro', '', a, { w: 'X' }); sag('fuer', '', fuer, { w: 'X' }); titel(0, solo - 0.02, 'The Mental ABC', 'Das Mental-ABC', { y: 270, gr: 128 }); titel(solo + 0.05, ende, 'A is for Anxiety', 'A wie Anxiety (Angst)', { y: 250, gr: 124 }); ton.push([0.02, 'fanfare'], ...rufe.map((z) => [z, 'plopp']), [rufe[2] + 0.05, 'jubel'], [solo, 'plumps']); musik.push([0, 'heiter']); }); }

// Hook: der Alarm klingelt, aber da ist nichts
block(D('hook1') + 0.45, wiese(HUND, { h: [[0, { ...HS, ohr: 0.5, braue: 1.1, yaw: -26, sx: -0.5 }], [t + 1.0, { yaw: 28, sx: 0.6 }, 0.3], [t + 2.0, { yaw: -22, sx: -0.5 }, 0.3], [t + 2.9, { yaw: 12, sx: 0, roll: 8 }, 0.35]], zoom: 0.02 }), (a, b) => { sag('hook1', 'Stell dir vor, der Alarm in deinem Körper klingelt … die ganze Zeit.', a + 0.25); extra.push({ art: 'alarm', a: a + 0.05, e: b, wer: 'H', dran: true }); ton.push([a + 0.05, 'alarm', b - a]); musik.push([a, 'still']); });
block(D('hook2') + 0.75, wiese(WEIT, { h: [[0, { ...HS, r: 0.3, ohr: 0.4, yaw: 20 }]] }), (a, b) => { sag('hook2', 'Aber da ist gar keine Gefahr.', a + 0.35); extra.push({ art: 'alarm', a, voll: true, e: b, wer: 'H', dran: true, gross: 0.42, schein: 0, hoch: 6 }); ton.push([a, 'alarmleise', b - a]); });
block(D('hook3') + 0.5, wiese(HUND, { h: [[0, { ...HS, ohr: 0.6, braue: 1.2, roll: 9, head: 4 }]], zoom: 0.03 }), (a, b) => { sag('hook3', 'So kann sich Anxiety anfühlen.', a + 0.15); extra.push({ art: 'alarm', a, voll: true, e: b, wer: 'H' }); ton.push([a, 'alarm', b - a]); });

// 1. Was ist das?
block(D('n1') + 0.55, (a) => wiese(HUND, { h: [[0, { ...HS, ohr: -0.1, wag: 0.3 }], [a + 0.55, { ohr: -0.7, braue: 1, yaw: 30, sx: 0.7, wag: 0 }, 0.12], [a + 2.0, { ohr: -0.1, braue: 0.2, yaw: 0, sx: 0, wag: 0.7, roll: 6 }, 0.4]] }), (a, b) => { sag('n1', 'Angst an sich ist normal. Sie beschützt uns.', a + 0.2); extra.push({ art: 'alarm', a: a + 0.5, e: b, wer: 'H', gross: 0.8, schein: 0.5, an: (z) => (z < a + 1.9 ? 1 : 0) }); ton.push([a + 0.45, 'rascheln'], [a + 0.55, 'alarm', 1.35], [a + 2.3, 'glanz']); musik.push([a, 'ruhe']); });
{ const a0 = t; block(D('n2') + 0.35, wiese(KATZE, { k: [[0, KS], [a0 + 1.4, { yaw: 20, sx: 0.7 }], [a0 + 3.0, { yaw: 0, sx: 0, lid: 0.55 }]] }), (a) => { sag('n2', 'Aber eine Angststörung ist zu stark. Sie bleibt …', a + 0.2); extra.push({ art: 'ungleich', a: a + 0.15, e: a + D('n2') + 0.35, l: ['Nervous', 'Nervös'], r: ['Anxiety disorder', 'Angststörung'], y: 320 }); ton.push([a + 0.15, 'plopp'], [a + 0.45, 'holz'], [a + 0.7, 'plumps']); }); }
block(D('n3') + 0.45, raum('mensch', { was: 'alarm' }), (a, b) => { sag('n3', '… und steht dir im Alltag im Weg.', a + 0.1); extra.push({ art: 'alarm', a, voll: true, e: b, wer: 'M', hoch: 0, gross: (z) => 0.9 + 0.95 * Math.min(1, Math.max(0, (z - a) / 1.9)) }); ton.push([a, 'alarm', b - a]); });
block(D('n4') + 0.5, raum('mensch', { was: 'frage' }), (a, b) => { sag('n4', 'Manchmal weißt du nicht mal, wovor du Angst hast.', a + 0.2); extra.push({ art: 'gedanken', a, e: b, worte: [[a + 0.35, '…of what?', '… wovor?', 270, 420], [a + 1.4, '???', '???', 790, 340]] }); ton.push([a + 0.35, 'plopp'], [a + 1.4, 'plopp']); });

// 2. Wie zeigt es sich?
const zeig = (n, en, de, bild, tu, mehr = 0.6) => block(Math.max(1.7, D(n) + mehr), bild, (a, b) => { sag(n, '', a + 0.22, { w: 'X' }); titel(a + 0.04, b, en, de, { y: 1375, gr: 96 }); ton.push([a + 0.02, 'strich']); tu?.(a, b); });
block(D('l0') + 0.45, wiese(KATZE, { k: [[0, { ...KS, lid: 0.45 }]] }), (a) => { sag('l0', 'So kann das aussehen:', a + 0.12); musik.push([a, 'trocken']); });
zeig('l1', 'Worrying nonstop', 'Ständig grübeln', raum('mensch', { was: 'gruebel' }), (a, b) => extra.push({ art: 'knaeuel', a, e: b }));
zeig('l2', 'Being scared of doing|something wrong', 'Angst, etwas falsch zu machen', raum('mensch', { was: 'fehler' }), (a, b) => { extra.push({ art: 'gedanken', a, e: b, worte: [[a + 0.25, 'What if I mess up?', 'Was, wenn ich’s vermassle?', 340, 330], [a + 1.05, 'What if they laugh?', 'Was, wenn alle lachen?', 720, 520]] }); ton.push([a + 0.25, 'plopp'], [a + 1.05, 'plopp']); });
zeig('l3', 'A racing heart', 'Herzrasen', raum('mensch', { was: 'herz' }), (a, b) => ton.push([a + 0.05, 'herzschnell', b - a - 0.1]), 0.95);
zeig('l4', 'Trouble focusing', 'Kaum konzentrieren können', raum('mensch', { was: 'buch' }), (a) => ton.push([a + 0.3, 'papier']), 1.0);
zeig('l5', 'Trouble sleeping', 'Schlecht schlafen', raum('decke', { kam: [[0.3, 3.5, -1.07], [0.42, 0.4, -1.1], 31], katze: () => ({ zu: 1 }) }), (a, b) => { extra.push({ art: 'uhr', a, voll: true, e: b, y: 270, stand: [[0, '3:12'], [a + 0.95, '3:13']] }); ton.push([a, 'uhr', b - a]); }, 0.95);
zeig('l6', 'Avoiding things', 'Dingen aus dem Weg gehen', raum('tuer'), null, 1.25);
{ const a0 = t; block(D('c1') + 0.55, wiese(KATZE, { k: [[0, { ...KS, lid: 0.4 }], [a0 + 1.6, { head: 4, yaw: -14, sx: -0.4 }]], zoom: 0.02 }), (a) => { sag('c1', 'Ein paar davon heißen noch nicht, dass du eine Störung hast.', a + 0.3); musik.push([a, 'still']); }); }
{ const a0 = t; block(D('c2') + 0.6, wiese(KATZE, { k: [[0, { ...KS, yaw: 0, lid: 0.35 }], [a0 + 1.5, { head: 6, lid: 0.3 }]], zoom: 0.045 }), (a) => { sag('c2', 'Aber wenn sie bleiben … rede mit jemandem.', a + 0.1); musik.push([a, 'ruhe']); }); }

// 3. Was viele nicht wissen
{ const a0 = t; block(D('v1') + 0.6, wiese(KATZE, { k: [[0, { ...KS, yaw: 16, sx: 0.6 }], [a0 + 1.0, { yaw: 0, sx: 0 }]] }), (a, b) => { sag('v1', 'Man sieht es nicht immer.', a + 0.3); extra.push({ art: 'ungleich', a: a + 0.1, e: b, l: ['Looking calm', 'Ruhig aussehen'], r: ['Being calm', 'Ruhig sein'], y: 320 }); ton.push([a + 0.1, 'plopp'], [a + 0.4, 'holz'], [a + 0.65, 'plumps']); }); }
{ const still = D('v2') + 0.35, a0 = t; block(D('v2') + D('v3') + 1.3, raum('mensch', { was: 'freunde', nah: true, still }), (a, b) => { sag('v2', 'Jemand kann lachen, zur Schule gehen, mit Leuten reden …', a + 0.15); sag('v3', '… und innerlich trotzdem kämpfen.', a + still + 0.35); extra.push({ art: 'sturm', a: a + still + 0.15, e: b }); ton.push([a + 0.05, 'lachen'], [a + 1.5, 'lachen'], [a + still, 'sturm', b - a - still]); musik.push([a, 'warm'], [a + still - 0.1, 'still']); }); }

// 4. Was hilft?
block(D('g1') + 0.7, (a) => wiese(HUND, { h: [[0, { ...HS, ohr: 0.4, braue: 0.9 }], [a + 1.0, { ohr: -0.4, braue: 0.1, head: -6, wag: 0.8 }, 0.4]] }), (a, b) => { sag('g1', 'Die gute Nachricht: Man kann das behandeln.', a + 0.25); extra.push({ art: 'alarm', a, voll: true, e: b, wer: 'H', an: (z) => Math.min(1, Math.max(0, (a + 1.5 - z) / 0.8)), gross: (z) => 1 - 0.35 * Math.min(1, Math.max(0, (z - a - 0.8) / 1)) }); ton.push([a, 'alarmaus', 1.6]); musik.push([a + 1.2, 'warm']); });
block(D('g2') + D('g2b') + 0.85, raum('gespraech'), (a, b) => { const z = sag('g2', 'Therapie, vor allem kognitive Verhaltenstherapie,', a + 0.2, { nach: 0.05 }) + 0.15; sag('g2b', 'kann dir helfen, deine Angst zu verstehen und mit ihr umzugehen.', z); extra.push({ art: 'entwirren', a, e: b, ab: z }); ton.push([z + 2.1, 'glanz']); });
block(D('g3') + 0.6, raum('mensch', { was: 'hilfe' }), (a) => sag('g3', 'Dir Hilfe zu holen … ist keine Schwäche.', a + 0.2));

// Ende: alle bei ihm, dann winkt schon das B
block(D('e1') + 2.45, wiese(ALLE, { wetter: [0.75, -0.3], mensch: 'lean', pfote: 0.55, menschAn: () => ({ x: -10.1, z: 11.7, r: -0.07, setz: 1, nod: 10 }), k: [[0, { ...KS, x: -11.2, z: 12.9, r: 0.5, b: 'lieg', neck: 58, head: 20, zu: 1 }]], h: [[0, { ...HS, x: -8.9, z: 13.0, r: -0.4, b: 'lieg', neck: 74, head: 18, zu: 1 }]], zoom: 0.012 }), (a) => { sag('e1', 'Du bist nicht deine Angst.', a + 0.4); text.push({ w: 'E', a: r2(a + D('e1') + 0.75), e: r2(a + D('e1') + 2.35), en: 'Hmm.', sinn: null, de: '', at: [560, 430], gr: 170 }); });
{ const a0 = t + 0.15, [q0, q1, q2] = STIMMEN.e2.t, weg = q0[1] + a0 + 0.02, lugt = a0 + q1[0] + 0.1, neu = a0 + q2[0]; block(D('e2') + 1.35, raum('buehne', { rufe: [0, 0, 0], solo: 0, ende: { weg, lugt, neu }, spricht: (z) => [0, STIMMEN.e2.t.some(([p, q]) => z > a0 + p && z < a0 + q - 0.05) ? 1 : 0] }), (a, b) => { sag('e2', 'Das war A. Nächster Buchstabe … B!', a0, { y: 1530 }); titel(neu + 0.15, b, 'Next: B', 'Als Nächstes: B', { y: 250, gr: 130 }); ton.push([weg, 'strich'], [lugt, 'plopp'], [neu, 'plumps'], [neu + 0.05, 'jubel']); musik.push([a, 'heiter']); }); }
export const A = { lang: t, uhr: '2026-10-10T15:20', stimmung: 'ruhe', wetter: [0.55, -0.25], text, shots, extra, ton, musik };
