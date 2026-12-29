import { h, btn, say } from '../ui.js';

// Als App auf den Startbildschirm. In claude.ai und in der fertigen App gibt es das nicht.
let frage = null; const wartet = new Set();
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); frage = e; wartet.forEach((f) => f()); });
addEventListener('appinstalled', () => { frage = null; say('Er wohnt jetzt auf deinem Startbildschirm.', 5000); });
export const alsApp = () => !!navigator.standalone || matchMedia('(display-mode: standalone)').matches;
export const gehtInstallieren = () => !globalThis.claude && /^http/.test(location.protocol) && !alsApp();
export function geraet(ua = navigator.userAgent, punkte = navigator.maxTouchPoints) {
  if (/Instagram|FBAN|FBAV|TikTok|musical_ly|Snapchat|Line\/|; wv\)/i.test(ua)) return 'drin';
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && punkte > 1)) return 'ios';
  if (/Android/.test(ua)) return 'android';
  return 'rechner';
}
const WEGE = {
  drin: ['Du bist gerade im Browser einer anderen App. Darin geht das Installieren nicht.', ['Tipp oben oder unten auf die drei Punkte.', 'Wähl „Im Browser öffnen“, also Safari oder Chrome.', 'Komm dort wieder hierher.']],
  ios: ['Auf iPhone und iPad geht es so:', ['Tipp auf „Teilen“, das Viereck mit dem Pfeil nach oben. Manchmal steckt es hinter den drei Punkten.', 'Wähl „Zum Home-Bildschirm“.', 'Tipp auf „Hinzufügen“.']],
  android: ['Auf Android geht es so:', ['Öffne in Chrome das Menü mit den drei Punkten.', 'Wähl „Zum Startbildschirm hinzufügen“ oder „App installieren“.', 'Bestätige es.']],
  rechner: ['Am Computer geht es so:', ['Chrome und Edge: Klick rechts in der Adresszeile auf das Zeichen zum Installieren.', 'Safari auf dem Mac: „Ablage“, dann „Zum Dock hinzufügen“.', 'Firefox kann das meist nicht. Ein Lesezeichen tut es auch.']],
};
export function installieren(app, zurueck) {
  const { ui, store } = app, s = ui.sheet('Als App', { onClose: typeof zurueck === 'function' ? zurueck : undefined }), g = geraet(), [kopf, schritte] = WEGE[g], platz = h('div');
  const knopf = () => platz.replaceChildren(...(frage ? [btn('Jetzt installieren', async () => { const f = frage; frage = null; await f.prompt(); await f.userChoice; knopf(); }, 'haupt')] : []));
  wartet.add(knopf); app.onLeave(() => wartet.delete(knopf)); knopf();
  s.add(h('p', {}, 'Dann liegt er auf deinem Startbildschirm, füllt das ganze Bild und ist auch ohne Internet da.'), platz, h('p', {}, kopf), h('ol.liste', {}, schritte.map((t) => h('li', {}, t))),
    g === 'ios' || g === 'drin' ? h('p.leise', {}, store.one('ich')?.seit ? 'Die App fängt leer an. Speichere vorher unter Einstellungen eine Sicherung. In der App tippst du gleich am Anfang auf „Sicherung laden“.' : 'Am besten installierst du zuerst und richtest danach alles ein. Die App fängt nämlich leer an.') : null);
}
