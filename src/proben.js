// Proben: kleine Alltagsszenen zum Üben, in eigenem Tempo. Keine Punkte, kein Falsch.
// Station: da (was passiert), o (was du tun kannst: [Knopf, was dann passiert]), wo ([x, z, Blick, sitzt, drin]), l (Leute), bus
const L = -1.57, R = 1.57, Z = 0, W = 3.14;
const front = (z, g = 1) => ({ p: [-46, 4.6, z], t: [-19, 4.4 * g, z], tt: [-19, 2.6, z], wide: 25 * g, tall: 14.5 * g });
export const PROBEN = [
  { id: 'bus', name: 'Bus fahren', kopf: 24, senk: 2.6, blick: { p: [-39, 5.4, -10], t: [-22.6, 4.4, 9.8], tt: [-22.8, 2.6, 9], wide: 23, tall: 13.5 }, st: [
    { da: 'Da vorn ist die Haltestelle. Zwei Leute stehen schon da. Du bist noch ein Stück weg.', wo: [-21.8, 3, Z], l: [[-22.6, 15.4, L], [-20.2, 13.6, L, 1]], o: [['Erst mal gucken', 'Eine Person schaut aufs Handy, eine schaut ins Nichts. Dich sucht keiner.'], ['Hingehen', 'Zwölf Schritte. Keiner dreht sich um.']] },
    { da: 'Du stehst an der Haltestelle. Noch zwei Minuten.', wo: [-22.4, 7.2, Z], o: [['Kopfhörer rein', 'Das machen hier alle so. Es heißt nichts Böses.'], ['Auf den Fahrplan schauen', 'Das sieht immer nach Plan aus, auch wenn man nur einen Punkt zum Anschauen braucht.'], ['Etwas weiter weg stehen', 'Drei Meter daneben zählt auch als Haltestelle.']] },
    { da: 'Der Bus kommt. Vielleicht wird dein Herz jetzt schneller. Das ist Anlauf, kein Alarm.', bus: 'kommt', wo: [-22.9, 7.6, L], o: [['Langsam ausatmen', 'Länger aus als ein. Der Bus bremst inzwischen ganz ohne dich.'], ['Ihn fahren lassen', 'Erlaubt. In zehn Minuten kommt der nächste, und du hast schon gestanden, wo du stehen wolltest.']] },
    { da: 'Die Tür geht auf. Vorn sitzt jemand am Steuer.', bus: 'da', wo: [-24.6, 8.5, L], o: [['Fahrkarte zeigen', 'Ein Nicken. Das war das ganze Gespräch.'], ['„Einmal bis zum Bahnhof, bitte.“', 'Du bekommst eine Karte und Kleingeld. Wer zu leise ist, wird höchstens gefragt: „Wohin?“'], ['Nur „Hallo“', 'Ein „Hallo“ kommt zurück. Oder auch nicht, dann war der Verkehr schuld.']] },
    { da: 'Du bist drin. Vorn ist ein Platz am Fenster frei, hinten wird gelacht.', wo: [-26.2, 8.5, W, 0, 1], o: [['Vorn hinsetzen', 'Fenster, Lehne, Ruhe. Das Lachen hinten ging um ein Video.'], ['Stehen bleiben, nah an der Tür', 'Guter Platz. Du siehst, wo es rausgeht.']] },
    { da: 'Du möchtest raus, eine Haltestelle früher als gedacht.', o: [['Knopf drücken', 'Es macht „ding“. Der Bus hält für dich, dafür ist der Knopf da.'], ['„Können Sie mich bitte rauslassen?“', 'Auch das geht. Du musst nicht sagen, warum.']] }],
    raus: ['Aus dem Fenster schauen, wenn ein Bus vorbeifährt', 'Zur Haltestelle gehen und wieder zurück', 'Zehn Minuten an der Haltestelle stehen', 'Mit jemandem zusammen eine Station fahren', 'Allein eine Station fahren'] },
  { id: 'baecker', name: 'Beim Bäcker', kopf: 0, blick: front(0), st: [
    { da: 'Durch die Scheibe siehst du Brötchen und zwei Leute.', wo: [-22.4, 5, L + 3.14], l: [[-19.7, -1.6, R], [-20.9, 1.6, R]], o: [['Draußen aussuchen', 'Kluger Trick. Dann musst du drinnen nur noch einen Satz sagen.'], ['Gleich rein', 'Die Tür klingelt. Das tut sie bei jedem.']] },
    { da: 'Du stehst in der Schlange. Hinter dir kommt noch jemand dazu.', wo: [-21.4, 0.5, R], l: [[-19.7, -1.6, R], [-20.2, 0.4, R], [-23.2, 0.9, R]], o: [['Den Satz im Kopf üben', '„Zwei Brötchen, bitte.“ Drei Wörter. Mehr braucht es nicht.'], ['Die Person hinter dir vorlassen', '„Gehen Sie ruhig vor.“ Klingt höflich und bringt dir eine Minute.']] },
    { da: '„Der Nächste, bitte?“ Das bist du.', wo: [-20, 0.2, R], l: [[-23.2, 0.9, R]], o: [['„Zwei Brötchen, bitte.“', '„Sonst noch was?“ Die Frage kommt immer. „Nein danke“ reicht immer.'], ['Hinzeigen und „Das da, bitte“', 'Funktioniert auf der ganzen Welt.'], ['Nichts. Kopf ist leer.', 'Kommt vor. „Moment, ich überlege kurz“ und dann einfach auf etwas zeigen. Morgen erinnert sich hier keiner mehr daran.']] },
    { da: 'Dir fällt eine Münze runter. Es klimpert laut.', o: [['Aufheben, weitermachen', 'Alle haben kurz geguckt, weil es geklimpert hat. Nicht, weil du es warst.'], ['„Ups“', 'Das beste Wort dafür. Jemand hebt sie sogar für dich auf.']] },
    { da: 'Du bist wieder draußen. Die Tüte ist warm.', wo: [-23, 3.4, L], l: [[-19.8, 0.4, R]], o: [['Losessen', 'So muss das.'], ['Kurz stehen bleiben', 'Merk dir, wie sich das jetzt anfühlt. Das vergisst der Kopf sonst als Erstes.']] }],
    raus: ['Am Laden vorbeigehen und reinschauen', 'Mit jemandem rein, die andere Person bestellt', 'Mit jemandem rein, du bestellst', 'Allein rein, zu einer ruhigen Zeit', 'Allein rein und etwas nachfragen'] },
  { id: 'kasse', name: 'Einkaufen', kopf: -18.6, blick: front(-18.6), st: [
    { da: 'Vor dem Laden. Drinnen ist es hell, es piept und riecht nach allem.', wo: [-22.8, -14.4, W], l: [[-20.2, -21.8, Z]], o: [['Kurze Liste machen', 'Drei Sachen, mehr nicht. Danach ist Schluss, egal was im Angebot ist.'], ['Kopfhörer auf', 'Der Laden wird leiser, die Milch bleibt dieselbe.']] },
    { da: 'Der Gang mit den Nudeln. Jemand steht genau davor.', wo: [-20.6, -18.2, R], l: [[-19.5, -18.8, R]], o: [['Warten', 'Fünf Sekunden später ist der Platz frei.'], ['„Darf ich mal kurz?“', '„Klar, sorry.“ Die Person hat sich gerade über sich selbst geärgert, nicht über dich.'], ['Andere Nudeln nehmen', 'Eine Lösung ist eine Lösung.']] },
    { da: 'Die Schlange an der Kasse. Sie steht.', wo: [-20.8, -20.6, R], l: [[-19.6, -20.8, R], [-22.2, -20.3, R]], o: [['Etwas in der Hand festhalten', 'Kalt und schwer ist gut. Das holt dich aus dem Kopf in die Hand.'], ['Alles hinlegen und gehen', 'Darf man. Es passiert nichts, außer dass jemand die Nudeln zurückstellt.']] },
    { da: '„Vier fünfzig, bitte.“ Hinter dir packt jemand schon aufs Band.', o: [['Karte hinhalten', 'Piep. Fertig.'], ['Langsam zählen', 'Das dauert neun Sekunden. Es fühlt sich an wie neunzig, sind aber neun.'], ['„Einen Moment, bitte“', 'Ein ganzer Satz, der alles anhält.']] },
    { da: 'Draußen. Die Tür geht hinter dir von selbst zu.', wo: [-23.4, -16, L], l: [], o: [['Durchatmen', 'Es ist leiser hier, oder?'], ['Zu ihm hochschauen', 'Er hat die ganze Zeit über das Dach geguckt.']] }],
    raus: ['Draußen vor dem Laden stehen, zwei Minuten', 'Eine Runde durch den Laden, ohne etwas zu kaufen', 'Eine Sache kaufen, mit jemandem dabei', 'Eine Sache kaufen, allein, zu einer leeren Zeit', 'Drei Sachen kaufen, allein'] },
  { id: 'telefon', name: 'Anrufen', kopf: 4, blick: { p: [-50, 3.4, -11], t: [-32.5, 3, -0.5], tt: [-34, 1.2, -2.4], wide: 21, tall: 11 }, st: [
    { da: 'Du sitzt auf der Bank und musst irgendwo anrufen. Das Telefon ist noch still.', wo: [-36.35, -4, R, 1], l: [], o: [['Satz aufschreiben', '„Hallo, hier ist … Ich rufe an, weil …“ Ablesen merkt keiner.'], ['Drei Atemzüge', 'Nummer eins, zwei, drei. Dann wählen.']] },
    { da: 'Es tutet.', o: [['Dranbleiben', 'Viermal Tuten ist normal. Die suchen auch gerade ihr Telefon.'], ['Auflegen', 'Auch gut. Du kannst es gleich noch mal versuchen, die Nummer ist noch da.']] },
    { da: '„Ja, hallo?“ Die Stimme klingt genervt.', o: [['Den Satz ablesen', '„Ach so, klar, Moment.“ Genervt war sie vom Drucker.'], ['„Hallo, ich bin etwas aufgeregt.“', '„Kein Problem, lassen Sie sich Zeit.“ Das sagen erstaunlich viele.']] },
    { da: 'Du hast etwas nicht verstanden.', o: [['„Können Sie das bitte noch mal sagen?“', 'Sie sagt es noch mal, langsamer.'], ['„Kann ich das per Mail haben?“', '„Natürlich.“ Dann steht es sogar da.']] },
    { da: '„Gut, dann bis dann. Tschüss!“', o: [['„Danke, tschüss“', 'Vorbei. Hat zwei Minuten gedauert.'], ['„Ihnen auch“, obwohl es nicht passt', 'Passiert jedem. Wirklich jedem.']] }],
    raus: ['Den ersten Satz aufschreiben', 'Eine Ansage anrufen, bei der niemand drangeht', 'Jemanden anrufen, den du magst', 'Irgendwo anrufen und nur nach den Öffnungszeiten fragen', 'Den Anruf machen, um den es geht'] },
  { id: 'praxis', name: 'Im Wartezimmer', kopf: -8.4, blick: front(-8.4), st: [
    { da: 'Die Tür zur Praxis. Dahinter ist die Anmeldung.', wo: [-22, -5.6, W], l: [], o: [['Reingehen', '„Guten Morgen, haben Sie einen Termin?“'], ['Erst noch eine Minute draußen', 'Eine Minute ist drin. Termine sind dehnbarer, als sie aussehen.']] },
    { da: '„Haben Sie einen Termin?“', wo: [-19.8, -8.4, R], l: [], o: [['„Ja, um zehn.“', '„Dann nehmen Sie noch kurz Platz.“'], ['Zettel hinschieben', 'Name und Uhrzeit stehen drauf. Die Person nickt und tippt.'], ['„Ich bin gerade sehr nervös.“', '„Danke, dass Sie das sagen. Möchten Sie lieber hier warten statt drinnen?“']] },
    { da: 'Das Wartezimmer. Vier Stühle, zwei Leute, eine sehr alte Zeitschrift.', wo: [-20.4, -9.6, L], l: [[-20.4, -7.2, L], [-20.4, -11.4, L]], o: [['Nur „Hallo“ und hinsetzen', 'Gemurmel zurück. Damit ist alles gesagt, was in Wartezimmern gesagt wird.'], ['Nichts sagen', 'Auch das hat hier Tradition.'], ['Vor der Tür warten', '„Rufen Sie mich bitte, ich warte draußen.“ Das machen Praxen ständig.']] },
    { da: 'Dein Name wird aufgerufen. Gleich sollst du erzählen, was los ist.', wo: [-20, -8.4, R], o: [['Vom Zettel ablesen', 'Ärzte lieben Zettel. Dann fehlt nichts.'], ['„Ich weiß nicht, wie ich anfangen soll.“', '„Fangen Sie mit dem an, was Sie heute am meisten stört.“']] },
    { da: 'Fertig. Du bist wieder draußen, und er ist auch noch da.', wo: [-23, -6, L], l: [], o: [['Aufschreiben, was gesagt wurde', 'Drei Stichpunkte, bevor der Kopf sie wegräumt.'], ['Erst mal weg hier', 'Verständlich.']] }],
    raus: ['Aufschreiben, was du sagen willst', 'Den Weg zur Praxis einmal gehen, ohne Termin', 'Einen Termin online oder per Mail machen', 'Mit jemandem zusammen hingehen', 'Allein hingehen, mit Zettel'] },
  { id: 'spaet', name: 'Zu spät in die Klasse', kopf: 22, senk: 0.6, blick: front(22, 1.18), st: [
    { da: 'Der Gang ist leer. Alle sind schon drin. Du stehst vor der Tür.', wo: [-21.4, 25, W], l: [], o: [['Einmal ausatmen', 'Drinnen wartet keiner auf deinen Auftritt. Die meisten hoffen, dass die Stunde schneller vorbeigeht.'], ['Satz bereitlegen', '„Entschuldigung, dass ich zu spät bin.“ Mehr ist nicht nötig, auch kein Grund.']] },
    { da: 'Du klopfst und machst auf. Köpfe drehen sich.', wo: [-19.8, 22, R], l: [[-21, 19.4, Z], [-22.2, 20.4, 0.4], [-22.4, 24.4, 2.4]], o: [['Den Satz sagen', '„Setz dich.“ Und weiter geht es mit Brüchen.'], ['Nur nicken und hinsetzen', 'Nach vier Sekunden sind die Köpfe wieder vorn. Zähl ruhig mit.']] },
    { da: '„Warum kommst du so spät?“, fragt es von vorn.', o: [['„Können wir das nachher besprechen?“', '„Gut, nach der Stunde.“ Nach der Stunde hat es keiner mehr eilig damit.'], ['„Ich hatte einen schweren Morgen.“', 'Das ist wahr und reicht. Einzelheiten schuldest du der Klasse nicht.']] },
    { da: 'Jemand kichert.', o: [['Nicht hinschauen', 'Kichern sucht Zuschauer. Ohne wird es schnell langweilig.'], ['Merken, wer nicht kichert', 'Das sind die meisten.']] },
    { da: 'Du sitzt. Das Heft liegt da, der Stift auch.', o: [['Datum hinschreiben', 'Damit hat die Stunde für dich angefangen.'], ['Kurz nichts tun', 'Dasitzen war der schwere Teil.']] }],
    raus: ['Den Entschuldigungssatz einmal laut sagen', 'Mit jemandem aus der Klasse ausmachen, dass ihr zusammen reingeht', 'Einer Lehrkraft vorher schreiben, dass Morgen schwer sind', 'Zur zweiten Stunde gehen statt gar nicht', 'Zu spät kommen und trotzdem reingehen'] },
  { id: 'reden', name: 'Vor anderen reden', kopf: 22, senk: 0.6, blick: front(22, 1.18), st: [
    { da: 'Gleich bist du dran. Die Hände sind feucht.', wo: [-21.6, 23.6, W], l: [[-22.6, 19.6, 0.6], [-23.6, 21, 1], [-23.8, 22.8, 1.4]], o: [['Füße in den Boden drücken', 'Beide. Der Boden drückt zurück, darauf ist Verlass.'], ['Ersten Satz auswendig', 'Nur den ersten. Der zieht die anderen hinterher.']] },
    { da: 'Du stehst vorn. Es ist still.', wo: [-19.8, 22, L], o: [['Einen Punkt an der Wand suchen', 'Knapp über den Köpfen. Von unten sieht das aus wie Blickkontakt.'], ['Eine freundliche Person anschauen', 'Eine reicht. Der Rest darf Tapete sein.']] },
    { da: 'Mitten im Satz ist alles weg.', o: [['„Moment, ich schau kurz nach.“', 'Du schaust nach. Für die anderen waren es zwei Sekunden Pause.'], ['Trinken', 'Ein Schluck Wasser ist die eleganteste Pause der Welt.'], ['Von vorn lesen', 'Zuhörer merken Wiederholungen kaum, und wenn, hilft es ihnen.']] },
    { da: 'Deine Stimme zittert.', o: [['Weiterreden', 'Von außen hört man davon ungefähr die Hälfte.'], ['„Ich bin aufgeregt“ sagen', 'Danach muss es keiner mehr heimlich bemerken. Vor allem du nicht.']] },
    { da: 'Fertig. Es wird geklatscht, so wie bei allen.', wo: [-21.8, 24.4, L], o: [['Hinsetzen', 'Dein Herz braucht noch ein paar Minuten. Das ist nur der Bremsweg.'], ['Einen guten Moment merken', 'Einen. Der Kopf sucht jetzt nach Fehlern, also gib ihm auch das andere.']] }],
    raus: ['Den Text allein laut lesen', 'Ihn einem Stofftier oder ihm hier erzählen', 'Ihn einem Menschen vorlesen, den du magst', 'Fragen, ob du nur vor der Lehrkraft vortragen darfst', 'Einen Teil vor allen vortragen'] },
  { id: 'treffen', name: 'Leute treffen', kopf: 5, blick: { p: [-57, 4.4, -9], t: [-34, 3.4, 4], tt: [-35.4, 1.4, 4], wide: 23, tall: 12.5 }, st: [
    { da: 'Am Baum stehen drei Leute, zwei davon kennst du ein bisschen. Sie reden gerade.', wo: [-33, -2.5, Z], l: [[-37.4, 4.6, 0.9], [-35.6, 6.4, 3], [-34.6, 4.4, -1.2]], o: [['Erst mal schauen', 'Es ist eine Lücke im Kreis. Die ist nicht gegen dich, die ist einfach da.'], ['Langsam hingehen', 'Eine Person hebt die Hand, bevor du da bist.']] },
    { da: 'Du stehst daneben. Keiner sagt sofort etwas.', wo: [-35.8, 3, Z], o: [['„Hey“', '„Hey!“ Und schon rückt der Kreis ein Stück.'], ['Einfach dastehen und zuhören', 'Zuhören ist Mitmachen. Reden wollen hier schon genug.']] },
    { da: 'Es geht um eine Serie, die du nicht kennst.', o: [['„Worum geht es da?“', 'Jetzt erklären dir zwei gleichzeitig alles. Du bist für fünf Minuten versorgt.'], ['Lächeln, nicken', 'Vollkommen in Ordnung. Themen wechseln schneller als Ampeln.']] },
    { da: 'Es wird dir zu viel.', o: [['„Ich muss los, war schön.“', '„Bis dann!“ Kurz kommen zählt als gekommen.'], ['Kurz weg, dann wieder hin', 'Toilette, Trinken, frische Luft. Keiner führt Buch.']] },
    { da: 'Auf dem Heimweg geht der Kopf alles noch mal durch.', wo: [-33, -3, W], o: [['„Das weiß in einer Stunde keiner mehr“', 'Alle anderen gehen gerade ihre eigenen Sätze durch.'], ['Eine Sache, die okay war', 'Eine reicht. Schreib sie auf, bevor der Kopf sie verhandelt.']] }],
    raus: ['Jemandem schreiben, ohne etwas zu wollen', 'Dich mit einer Person treffen, zwanzig Minuten', 'Etwas zusammen machen, bei dem man wenig redet', 'Zu einer Gruppe dazukommen, mit jemandem, den du kennst', 'Allein dazukommen und gehen, wann du willst'] },
];
export const PROBE = Object.fromEntries(PROBEN.map((p) => [p.id, p]));

// Was er unterwegs sagt, wenn er etwas sagen würde
export const UNTERWEGS = {
  steppe: ['Gras bis zum Rand.', 'Die Schafe schauen kurz hoch. Dann war es das für sie.'],
  wald: ['Von hier oben sieht der Wald aus wie Moos.', 'Er geht um die Bäume herum. Nicht jeder in seiner Größe würde das tun.'],
  felder: ['Eine Decke aus Feldern. Jemand hat sie nicht ganz gerade genäht.', 'Eine Windmühle winkt. Sie winkt allen.'],
  dorf: ['Leise jetzt, er geht auf Zehenspitzen.', 'Im zweiten Stock schaut ein Kind raus. Morgen glaubt ihm das keiner.'],
  see: ['Er watet. Das Wasser reicht ihm bis zum Knie.', 'Kalte Füße, sagt sein Blick.'],
  heide: ['Alles lila. Er niest gleich.', 'Es riecht nach Seife und Honig.'],
  berge: ['Endlich etwas, zu dem er hochschauen muss.', 'Hier oben ist es so still, dass man seine Schritte zählt.'],
  meer: ['Salz in der Luft.', 'Links Land, rechts keins.'],
  platz: ['Da vorn ist die kleine Stadt.'],
};
export const WEGE = {
  meer: { name: 'Zum Meer', route: [['steppe', 110], ['wald', 230], ['heide', 200], ['felder', 210], ['meer', 420]], da: 'Das Meer.', dazu: 'Weiter geht er nicht. Er mag keine nassen Ohren.' },
  berge: { name: 'In die Berge', route: [['steppe', 90], ['felder', 200], ['dorf', 210], ['see', 260], ['wald', 180], ['berge', 520]], da: 'Oben.', dazu: 'Hier ist alles groß. Das macht den Rest ein bisschen kleiner.' },
};
export const los = (n = 6, z = Math.random) => { const a = ['wald', 'felder', 'dorf', 'see', 'heide', 'berge', 'meer', 'steppe'], r = [['steppe', 100]]; while (r.length < n) { const k = a[Math.floor(z() * a.length)]; if (k !== r.at(-1)[0]) r.push([k, 200 + Math.floor(z() * 120)]); } return r; };
// Was er findet: eins pro Reise, solange es Neues gibt
export const FUNDE = {
  meer: [['Ein Stein mit Loch', 'Man kann hindurchschauen. Dahinter ist es genauso, nur runder.'], ['Eine Muschel', 'Sie rauscht. Das ist dein eigenes Blut, aber sag es ihr nicht.'], ['Glas, das keins mehr sein will', 'Früher Flasche, heute weich. Hat ungefähr dreißig Jahre gedauert.'], ['Ein Stück Seil', 'Der Knoten hält noch. Keiner weiß, was.']],
  berge: [['Ein Kristall', 'Klein, trüb und trotzdem sechseckig.'], ['Eine Feder', 'Von jemandem, der noch höher wollte.'], ['Ein Tannenzapfen', 'Bei Regen macht er zu. Vernünftig.'], ['Etwas Schnee', 'War etwas Schnee.']],
  los: [['Ein einzelner Handschuh', 'Links. Der rechte ist auch irgendwo und denkt an ihn.'], ['Ein vierblättriges Kleeblatt', 'Er hat nicht danach gesucht. Er lag nur drauf.'], ['Ein Knopf', 'Vier Löcher, moosgrün. Passt vielleicht mal.'], ['Ein Fahrplan von 1994', 'Der Bus um 7:12 fährt vermutlich nicht mehr.'], ['Eine Eichel', 'Ein ganzer Baum, nur noch nicht jetzt.'], ['Ein Schneckenhaus', 'Leer, aber aufgeräumt.']],
};
