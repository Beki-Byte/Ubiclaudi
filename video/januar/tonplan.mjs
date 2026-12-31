// Schreibt den Tonplan für ton.py: node video/januar/tonplan.mjs ziel.json
import { writeFileSync } from 'node:fs'; import { POSTS } from './posts.js';
writeFileSync(process.argv[2], JSON.stringify(Object.fromEntries(Object.entries(POSTS).map(([id, p]) => [id, { lang: p.lang, stimmung: p.stimmung, atem: p.atem, regen: p.regen, winter: !!p.schnee, morgen: /T0[67]:/.test(p.uhr || ''), text: p.text || [], ton: p.ton || [], musik: p.musik, orte: p.shots.map((e) => [e.von, e.bis, !!(e.zimmer || e.innen)]) }]))));
