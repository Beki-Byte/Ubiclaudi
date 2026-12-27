// Vorlesen: in claude.ai mit der Stimme von Claude, sonst mit der deutschen Stimme des Geräts.
let voice = null, tts = null, turn = 0;
const pick = () => { const v = globalThis.speechSynthesis?.getVoices?.() || []; voice = v.find((x) => x.lang?.startsWith('de') && x.localService) || v.find((x) => x.lang?.startsWith('de')) || null; };
try { pick(); globalThis.speechSynthesis?.addEventListener?.('voiceschanged', pick); } catch { /* keine Stimme */ }
try { globalThis.claude?.use?.('tts').then((t) => { tts = t; }).catch(() => {}); } catch { /* egal */ }
export const hasVoice = () => !!(voice || tts);

function device(text, { rate, volume, pitch, onend }) {
  if (!voice) { onend?.(); return; }
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); Object.assign(u, { voice, lang: voice.lang, rate, volume, pitch }); u.onend = u.onerror = () => onend?.(); speechSynthesis.speak(u); } catch { onend?.(); }
}
// lang: true für Geschichten, da lohnt sich die schönere Stimme
export function speak(text, { rate = 0.88, volume = 0.9, pitch = 0.9, long = false, onend } = {}) {
  const my = ++turn, o = { rate, volume, pitch, onend };
  if (!tts || (!long && voice)) { device(text, o); return; }
  tts.speak(text, { rate: Math.max(0.7, rate) }).then(() => { if (my === turn) onend?.(); }, (e) => {
    if (e?.code === 'not_granted') tts = null;
    if (my === turn) device(text, o);
  });
}
export const hush = () => { turn++; try { globalThis.speechSynthesis?.cancel(); } catch { /* egal */ } try { Promise.resolve(tts?.stop?.()).catch(() => {}); } catch { /* egal */ } };
