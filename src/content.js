// Alle Inhalte: Wörter, Träume, Übungen, Gäste.

// --- Inneres Wetter -------------------------------------------------------
// x: unangenehm (-1) … angenehm (1),  y: wenig Kraft (-1) … viel Kraft (1)
export function weatherName(x, y) {
  if (Math.hypot(x, y) < 0.28) return 'Wechselhaft';
  if (x >= 0) return y > 0.45 ? 'Sonne mit Wind' : y > -0.35 ? 'Heiter' : 'Windstill und mild';
  return y > 0.45 ? (x < -0.55 ? 'Sturm' : 'Böig') : y > -0.35 ? (x < -0.5 ? 'Regen' : 'Bedeckt') : x < -0.5 ? 'Dichter Nebel' : 'Nieselregen';
}
export const FEELINGS = {
  pp: ['aufgeregt (gut)', 'stolz', 'neugierig', 'voller Ideen', 'verliebt', 'mutig', 'albern', 'dankbar'],
  pm: ['ruhig', 'zufrieden', 'geborgen', 'erleichtert', 'satt und müde', 'sanft', 'verträumt', 'dankbar'],
  mp: ['angespannt', 'wütend', 'ängstlich', 'überreizt', 'gehetzt', 'genervt', 'eifersüchtig', 'zappelig'],
  mm: ['traurig', 'leer', 'einsam', 'erschöpft', 'enttäuscht', 'taub', 'mutlos', 'beschämt'],
};
export const quadrant = (x, y) => (x >= 0 ? 'p' : 'm') + (y >= 0 ? 'p' : 'm');

// --- Lager: sechs Grundbedürfnisse ---------------------------------------
export const NEEDS = [
  { id: 'wasser', name: 'Getrunken', nudge: 'Ein Glas Wasser. Der Kessel steht schon da.' },
  { id: 'essen', name: 'Gegessen', nudge: 'Irgendetwas, das satt macht und schmeckt.' },
  { id: 'licht', name: 'Draußen gewesen', nudge: 'Fünf Minuten Himmel reichen schon.' },
  { id: 'koerper', name: 'Bewegt', nudge: 'Einmal strecken zählt auch.' },
  { id: 'menschen', name: 'Mit jemandem geredet', nudge: 'Eine kurze Nachricht ist auch reden.' },
  { id: 'pause', name: 'Pause gemacht', nudge: 'Eine echte: ohne Bildschirm, ohne Nutzen.' },
];

// --- Gäste: kommen nach Tagen, an denen man da war. Niemand geht je weg. ---
export const GUESTS = [
  { day: 2, id: 'spatzen', name: 'Drei Spatzen', line: 'Sie haben beschlossen, dass sein Rücken ein Ast ist.' },
  { day: 3, id: 'hase', name: 'Ein Hase', line: 'Er tut so, als wäre er zufällig hier.' },
  { day: 5, id: 'schafe', name: 'Vier Schafe', line: 'Das vierte zählt die anderen.' },
  { day: 7, id: 'igel', name: 'Ein Igel', line: 'Er kommt nur, wenn niemand Beifall klatscht.' },
  { day: 10, id: 'wimpel', name: 'Eine Wimpelkette', line: 'Keiner weiß, wer sie aufgehängt hat. Das Schaf guckt verdächtig.' },
  { day: 14, id: 'eule', name: 'Eine Eule', line: 'Sie übernimmt die Nachtwache. Du kannst also schlafen.' },
  { day: 18, id: 'pferd', name: 'Ein Pferd', line: 'Es hat Zeit mitgebracht.' },
  { day: 24, id: 'nachbar', name: 'Licht in der Ferne', line: 'Da drüben zeltet noch jemand. Ihr winkt euch manchmal zu.' },
  { day: 30, id: 'ballon', name: 'Ein Ballon', line: 'Er fährt vorbei, ohne irgendwo hinzumüssen.' },
  { day: 36, id: 'schnecke', name: 'Eine Schnecke', line: 'Sie war schon am ersten Tag unterwegs hierher.' },
  { day: 45, id: 'kraniche', name: 'Kraniche', line: 'Sie ziehen drüber weg und tun so, als wüssten sie genau, wohin.' },
  { day: 55, id: 'schildkroete', name: 'Eine Schildkröte', line: 'Sie hat ihr Zelt immer dabei und findet deins trotzdem schön.' },
  { day: 70, id: 'fuchs', name: 'Ein Fuchs', line: 'Er hat sich zusammengerollt wie der Große. Die beiden reden nicht darüber.' },
  { day: 85, id: 'laternen', name: 'Schwimmende Laternen', line: 'Sie steigen, wenn es dunkel wird. Jemand da drüben hat auch einen guten Tag gehabt.' },
  { day: 100, id: 'nocheiner', name: 'Noch einer', line: 'Ganz hinten am Horizont. Er schläft auch. Offenbar geht das überall.' },
];

// --- Träume: einer pro Besuchstag ----------------------------------------
export const DREAMS = [
  'Er träumt, er wäre winzig und du wärst der Berg. Er schläft auf deinem Knie ein.',
  'Im Traum sucht er seine Schuhe. Er hat nie Schuhe besessen. Er sucht trotzdem gründlich.',
  'Ein Fluss fragt ihn nach dem Weg. Er zeigt nach unten. Der Fluss bedankt sich.',
  'Er träumt von einem Brot, so groß wie ein Fußballplatz. Die Butter kommt mit dem Hubschrauber.',
  'Im Traum kann er fliegen, aber nur zehn Zentimeter hoch. Er findet, das reicht völlig.',
  'Der Mond ist ihm in den Pelz gefallen. Er rührt sich die ganze Nacht nicht, damit der Mond ausschlafen kann.',
  'Er träumt, er müsse eine Prüfung im Liegen ablegen. Er besteht mit Auszeichnung.',
  'Hundert Ameisen tragen ihn nach Hause. Er macht sich so leicht, wie er kann.',
  'Im Traum gehört ihm ein kleiner Laden für gebrauchte Wolken. Das Geschäft läuft schleppend, die Kundschaft ist nett.',
  'Er hat vergessen, wie man „Donnerstag“ sagt. Die anderen Tage helfen ihm.',
  'Ein Schneemann bittet ihn um einen Schal. Er gibt ihm seinen Schwanz bis März.',
  'Er träumt vom Meer. Es kommt bis an seine Pfoten, schnuppert und geht wieder.',
  'Im Traum ist sein Schnarchen ein Lied, und jemand hat eine zweite Stimme dazu geschrieben.',
  'Er steht in einer sehr langen Schlange. Vorn gibt es nichts. Alle freuen sich trotzdem, dass sie drankommen.',
  'Ein Baum erzählt ihm einen Witz. Der Witz dauert achtzig Jahre. Er lacht an der richtigen Stelle.',
  'Er träumt, dass Steine schnurren, wenn man sie lange genug in der Sonne lässt.',
  'Im Traum passt er in einen Schuhkarton. Es ist überraschend gemütlich.',
  'Ein Brief kommt an: „Alles gut soweit. Dein Rücken.“ Er steckt ihn hinters Ohr.',
  'Er spielt Verstecken mit einem Gebirge. Das Gebirge ist furchtbar schlecht darin.',
  'Im Traum regnet es warme Suppe. Er hält das Maul auf und beschwert sich nicht.',
  'Er hat eine Uhr verschluckt, die nur „gleich“ anzeigt.',
  'Drei Schnecken veranstalten ein Rennen. Er sagt ihnen nicht, dass sie im Kreis laufen. Sie sind so glücklich.',
  'Er träumt, seine linke Pfote könne lesen. Sie liest ihm vor, bis die rechte einschläft.',
  'Ein Leuchtkäfer bewirbt sich als Sonne. Er stellt ihn sofort ein.',
  'Im Traum ist Montag ein Tier, das man streicheln kann. Es ist gar nicht so.',
  'Er findet am Strand eine Tür ohne Haus. Er klopft höflich. Drinnen ist noch mehr Strand.',
  'Jemand hat den Wind gebügelt. Er liegt ganz glatt über der Wiese.',
  'Er träumt, er habe Geburtstag, und alle haben es vergessen, sogar er. Zum Glück wusste es der Kuchen.',
  'Im Traum zählt er Menschen, um einzuschlafen. Bei dir hört er auf zu zählen.',
  'Ein Berg kommt zu Besuch und weiß nicht, wohin mit den Händen.',
  'Er wird gefragt, was er beruflich macht. „Liegen“, sagt er. Alle nicken beeindruckt.',
  'Im Traum hat jede Pfütze einen anderen Himmel. Er trinkt vorsichtig aus dem mit den Sternen.',
  'Ein sehr kleiner Bär bringt ihm bei, wie man brüllt. Es kommt nur ein „Hm“ heraus. Der Bär ist stolz auf ihn.',
  'Er träumt, dass der Winter anruft und sagt, es werde heute später.',
  'Seine Ohren machen Urlaub ohne ihn. Sie schicken eine Karte: Hier ist es still und schön.',
  'Im Traum muss er nichts. Er schaut dreimal nach. Wirklich nichts.',
  'Eine Treppe fragt, ob sie sich kurz hinlegen darf. Seitdem heißt sie Weg.',
  'Er schwimmt durch Heu. Es riecht nach einem Sommer, an den er sich nicht erinnert, und der sich an ihn.',
  'Er träumt, er hätte ein Geheimnis. Beim Aufwachen weiß er nur noch, dass es ein gutes war.',
  'Im Traum trägt er eine ganze Stadt, und keiner merkt es. Nur ein Kind am Fenster winkt nach unten.',
  'Ein Gewitter hat Angst vor ihm. Er macht sich klein, bis es sich näher traut.',
  'Er hat drei Wünsche frei. Er wünscht sich ein Kissen. Die anderen zwei verschenkt er.',
  'Im Traum riecht die Zeit nach Regen auf warmem Stein und vergeht nur, wenn man sie lässt.',
  'Eine Socke sucht seit Jahren die zweite. Er hatte sie die ganze Zeit unterm Bauch. Es gibt ein Fest.',
  'Er träumt, dass er wach ist und auf dich aufpasst. Das ist kein Traum. Er merkt es nur nicht.',
  'Er träumt, er sei eine Decke. Darunter schläft jemand, der viel getragen hat.',
  'Im Traum hat jemand die Berge abgestaubt. Darunter waren sie blau.',
  'Ein Zug hält auf seinem Rücken. Niemand steigt aus, alle schauen nur kurz und lächeln.',
  'Er lernt im Traum eine Sprache, die nur aus Pausen besteht. Er spricht sie sofort fließend.',
  'Eine Kartoffel erzählt ihm von oben. Sie war noch nie da, aber sie hat viel gehört.',
  'Er träumt, dass jeder Seufzer irgendwo als warmer Wind ankommt.',
  'Im Traum verkauft ein Igel Luftballons. Es ist ein kurzes Geschäft, aber ein lautes.',
  'Er soll eine Rede halten. Er atmet einmal ein und einmal aus. Tosender Applaus.',
  'Die Nacht hat ihre Schlüssel verloren und muss bei ihm warten, bis es hell wird.',
  'Er findet ein altes Foto von sich. Man sieht nur Wiese. Er erkennt sich trotzdem.',
  'Im Traum fragt ihn ein Kieselstein, wie man groß wird. „Liegen bleiben“, sagt er, „und Besuch bekommen.“',
  'Er träumt, dass du heute etwas geschafft hast, das keiner gesehen hat. Er klatscht mit einer Zehe.',
];

// --- Zu viel gerade: fünf Sinne ------------------------------------------
export const SENSES = [
  { n: 5, text: 'Dinge, die du siehst', tip: 'Auch langweilige. Türklinke zählt.' },
  { n: 4, text: 'Dinge, die du spürst', tip: 'Boden unter den Füßen. Stoff am Arm.' },
  { n: 3, text: 'Geräusche', tip: 'Ein nahes, ein fernes, eins von dir.' },
  { n: 2, text: 'Gerüche', tip: 'Dein Ärmel riecht bestimmt nach etwas.' },
  { n: 1, text: 'Geschmack', tip: 'Oder ein Schluck Wasser.' },
];
export const HELP = [
  { name: 'Notruf', number: '112', tel: '112', when: 'Wenn du oder jemand anderes in Gefahr ist. Immer.' },
  { name: 'Nummer gegen Kummer', number: '116 111', tel: '116111', when: 'Für Kinder und Jugendliche. Montag bis Samstag, 14 bis 20 Uhr. Kostenlos und anonym.' },
  { name: 'TelefonSeelsorge', number: '116 123', tel: '116123', when: 'Für alle. Rund um die Uhr, kostenlos.' },
  { name: 'krisenchat', number: 'krisenchat.de', url: 'https://krisenchat.de', when: 'Schreiben statt reden. Unter 25, rund um die Uhr.' },
];

// --- Einschlafen: Kopfkino mischen ---------------------------------------
export const SHUFFLE = `Teekanne Leiter Moos Handschuh Boot Pfannkuchen Laterne Eichhörnchen Kieselstein Vorhang Fahrrad Birne Schneeflocke Knopf Brücke Kompass Kürbis Feder Regenschirm Fenster Wolle Zitrone Schubkarre Muschel Bahnhof Kerze Drachen Holzlöffel Gans Seife Rucksack Trommel Nebel Briefmarke Apfelkuchen Hängematte Otter Gießkanne Mütze Windmühle Aquarium Stempel Kastanie Schaukel Teppich Pinguin Gurke Koffer Heuballen Lampe Waffel Schlittschuh Anker Pinsel Schildkröte Zelt Flöte Marmelade Treppe Murmel Besen Karotte Kutsche Kissen Biber Globus Schal Pilz Uhr Hummel Seil Tasse Dachboden Schnecke Krone Ruderboot Butterbrot Wecker Farn Giraffe Kreide Tannenzapfen Badewanne Zugfenster Streichholz Quitte Reißverschluss Glocke Puzzle Sandburg Igel Kelle Notenblatt Pantoffel Gartentor Walnuss Papierflieger Esel Thermoskanne Leuchtturm`.split(' ');

export const BODY = [
  ['Hände', 'Mach Fäuste. Halte sie fünf Sekunden.', 'Loslassen. Merk, wie schwer die Finger werden.'],
  ['Arme', 'Zieh die Unterarme an, als trügst du etwas Schweres.', 'Ablegen. Die Matratze trägt sie jetzt.'],
  ['Schultern', 'Zieh sie zu den Ohren.', 'Fallen lassen. Noch ein Stück tiefer, als du dachtest.'],
  ['Gesicht', 'Kneif alles zusammen: Augen, Nase, Mund.', 'Glatt werden lassen. Der Kiefer darf offen stehen.'],
  ['Bauch', 'Mach ihn hart wie ein Brett.', 'Weich lassen. Er darf rund sein und sich heben.'],
  ['Beine', 'Drück die Knie durch, spann die Oberschenkel an.', 'Loslassen. Sie rollen von allein ein wenig nach außen.'],
  ['Füße', 'Krall die Zehen ein.', 'Aufgehen lassen. Von hier aus gibt es nichts mehr zu tun.'],
];

// --- Bewegen --------------------------------------------------------------
// Haltung: Winkel in Grad. Weggelassenes ist 0. Seiten: l/r.
// arm: [vor, seit, beugen, eindrehen]   bein: [vor, seit, knie]
const P = (o) => o;
export const MOVES = {
  stehen: { name: 'Ankommen', say: 'Steh hüftbreit. Knie locker. Mehr nicht.', secs: 20, view: 20, beat: 6, poses: [P({ l: [2, 8, 8], r: [2, 8, 8] }), P({ l: [4, 11, 10], r: [4, 11, 10], chest: -4 })] },
  schultern: { name: 'Schultern kreisen', say: 'Hoch, nach hinten, fallen lassen. Groß und langsam.', secs: 40, view: 35, beat: 1.1, poses: [P({ shrug: 0, l: [6, 8, 12], r: [6, 8, 12], roll: 0.5 }), P({ shrug: 1, l: [4, 12, 14], r: [4, 12, 14], roll: 0.4 }), P({ shrug: 0.7, l: [-12, 14, 14], r: [-12, 14, 14], roll: -0.8, chest: -6 }), P({ shrug: -0.3, l: [-6, 9, 8], r: [-6, 9, 8], roll: -0.4 })] },
  nackenSeite: { name: 'Ohr zur Schulter', say: 'Lass den Kopf zur Seite sinken. Die andere Schulter bleibt unten.', secs: 40, view: 0, beat: 4, poses: [P({ tilt: 28, l: [0, 9, 6], r: [0, 9, 6] }), P({ l: [0, 9, 6], r: [0, 9, 6] }), P({ tilt: -28, l: [0, 9, 6], r: [0, 9, 6] }), P({ l: [0, 9, 6], r: [0, 9, 6] })] },
  nackenDrehen: { name: 'Über die Schulter schauen', say: 'Dreh den Kopf langsam, bis es ein bisschen zieht. Nicht weiter.', secs: 40, view: 0, beat: 3.5, poses: [P({ look: 58, l: [0, 8, 6], r: [0, 8, 6] }), P({ l: [0, 8, 6], r: [0, 8, 6] }), P({ look: -58, l: [0, 8, 6], r: [0, 8, 6] }), P({ l: [0, 8, 6], r: [0, 8, 6] })] },
  wachsen: { name: 'Zur Decke wachsen', say: 'Arme hoch, Finger lang, auf die Zehen. Dann alles sinken lassen.', secs: 40, view: 25, beat: 3, poses: [P({ l: [176, 6, 4], r: [176, 6, 4], heel: 1, nod: -14, chest: -5 }), P({ l: [172, 12, 8], r: [172, 12, 8], heel: 0.8, nod: -16, chest: -6 }), P({ l: [4, 14, 14], r: [4, 14, 14], nod: 8 })] },
  seite: { name: 'Seite lang machen', say: 'Ein Arm über den Kopf, beug dich zur Seite. Atme in die Rippen.', secs: 50, view: 0, beat: 4, poses: [P({ side: 24, tilt: 10, l: [0, 168, 18], r: [0, 6, 8] }), P({ l: [0, 14, 6], r: [0, 14, 6] }), P({ side: -24, tilt: -10, r: [0, 168, 18], l: [0, 6, 8] }), P({ l: [0, 14, 6], r: [0, 14, 6] })] },
  abrollen: { name: 'Abrollen', say: 'Kinn zur Brust, Wirbel für Wirbel nach unten. Knie weich. Unten baumeln.', secs: 60, view: 78, beat: 4.5, poses: [P({ l: [2, 6, 6], r: [2, 6, 6] }), P({ nod: 35, bend: 42, l: [42, 4, 6], r: [42, 4, 6], lb: [8, 4, 16], rb: [8, 4, 16] }), P({ nod: 40, bend: 112, l: [104, 4, 6], r: [104, 4, 6], lb: [18, 4, 32], rb: [18, 4, 32] }), P({ nod: 40, bend: 106, l: [92, 4, 8], r: [92, 4, 8], lb: [16, 4, 28], rb: [16, 4, 28] })] },
  katze: { name: 'Buckel und Mulde', say: 'Hände auf die Oberschenkel. Rücken rund machen, dann lang und offen.', secs: 45, view: 80, beat: 3.5, poses: [P({ bend: 48, chest: 26, nod: 34, l: [66, 6, 30], r: [66, 6, 30], lb: [30, 9, 52], rb: [30, 9, 52] }), P({ bend: 50, chest: -22, nod: -26, l: [58, 6, 14], r: [58, 6, 14], lb: [30, 9, 52], rb: [30, 9, 52] })] },
  drehen: { name: 'Schlenkern', say: 'Dreh dich hin und her. Die Arme fliegen einfach mit.', secs: 45, view: 10, beat: 1.2, poses: [P({ twist: 46, look: 20, l: [34, 14, 46], r: [-24, 22, 40] }), P({ twist: -46, look: -20, r: [34, 14, 46], l: [-24, 22, 40] })] },
  knie: { name: 'Auf der Stelle gehen', say: 'Knie hoch, Arme mit. So flott, wie es dir gefällt.', secs: 45, view: 40, beat: 0.55, poses: [P({ lb: [72, 0, 84], r: [44, 6, 74], l: [-28, 6, 60] }), P({ rb: [72, 0, 84], l: [44, 6, 74], r: [-28, 6, 60] })] },
  kniebeuge: { name: 'Kleine Kniebeugen', say: 'Als würdest du dich fast auf einen Hocker setzen. Und wieder hoch.', secs: 40, view: 70, beat: 2, poses: [P({ l: [8, 6, 10], r: [8, 6, 10] }), P({ bend: 30, l: [96, 6, 6], r: [96, 6, 6], lb: [66, 8, 74], rb: [66, 8, 74], nod: -18 })] },
  schuetteln: { name: 'Ausschütteln', say: 'Hände, Arme, Beine: alles schütteln. Albern aussehen ist erlaubt.', secs: 40, view: 15, beat: 0.14, poses: [P({ l: [38, 26, 60], r: [58, 20, 34], lb: [8, 4, 14], twist: 4, tilt: 3 }), P({ l: [60, 20, 32], r: [36, 28, 62], rb: [8, 4, 14], twist: -4, tilt: -3 })] },
  umarmen: { name: 'Auf und zu', say: 'Arme weit auf, Brust offen. Dann umarm dich selbst, fest.', secs: 45, view: 25, beat: 2.6, poses: [P({ l: [0, 92, 6], r: [0, 92, 6], chest: -14, nod: -10 }), P({ l: [58, -14, 118, 88], r: [46, -14, 118, 88], chest: 14, nod: 16 })] },
  sitzhoch: { name: 'Lang werden', say: 'Auch im Sitzen: Scheitel nach oben, Schultern fallen lassen. Weiteratmen.', secs: 40, view: 25, beat: 3, poses: [P({ shrug: 0, l: [6, 8, 12], r: [6, 8, 12] }), P({ shrug: 0.7, l: [10, 14, 10], r: [10, 14, 10], chest: -5 })] },
  sitzauf: { name: 'Auf und zu', say: 'Arme locker öffnen, dann vor dir zusammenbringen. Nur so weit, wie es angenehm ist.', secs: 40, view: 25, beat: 2.8, poses: [P({ l: [20, 52, 20], r: [20, 52, 20], chest: -5 }), P({ l: [58, 4, 60], r: [58, 4, 60], chest: 6 })] },
  sitzhaende: { name: 'Hände ausschütteln', say: 'Nur die Hände. Wie nach dem Waschen, wenn kein Handtuch da ist.', secs: 30, view: 15, beat: 0.2, poses: [P({ l: [38, 18, 70], r: [48, 16, 50] }), P({ l: [48, 16, 50], r: [38, 18, 70] })] },
  zehen: { name: 'Hoch auf die Zehen', say: 'Langsam hoch, kurz bleiben, noch langsamer runter.', secs: 35, view: 60, beat: 1.8, poses: [P({ l: [2, 9, 8], r: [2, 9, 8] }), P({ heel: 1, l: [2, 13, 8], r: [2, 13, 8], chest: -4 }), P({ heel: 1, l: [2, 13, 8], r: [2, 13, 8], chest: -4 })] },
  pendeln: { name: 'Bein pendeln', say: 'Halt dich irgendwo fest und lass ein Bein schwingen. Nach der Hälfte wechseln.', secs: 50, view: 74, beat: 0.9, swap: true, poses: [P({ lb: [34, 2, 6], l: [-14, 8, 14], r: [18, 34, 20] }), P({ lb: [-24, 2, 18], l: [20, 8, 14], r: [18, 34, 20] })] },
};
export const ROUTINES = [
  { id: 'kurz', name: 'Eine Minute', why: 'Wenn schon eine Minute viel ist.', moves: ['wachsen', 'schuetteln'], secs: 30 },
  { id: 'wach', name: 'Wach werden', why: 'Vom Kissen in den Tag.', moves: ['stehen', 'wachsen', 'seite', 'knie', 'kniebeuge', 'umarmen'] },
  { id: 'tisch', name: 'Weg vom Tisch', why: 'Für Nacken und Rücken nach langem Sitzen.', moves: ['schultern', 'nackenSeite', 'nackenDrehen', 'umarmen', 'katze', 'drehen'] },
  { id: 'raus', name: 'Dampf ablassen', why: 'Wenn zu viel Strom auf der Leitung ist.', moves: ['schuetteln', 'knie', 'drehen', 'kniebeuge', 'schuetteln', 'abrollen'] },
  { id: 'aus', name: 'Runterkommen', why: 'Langsam, zum Tagesende.', moves: ['stehen', 'nackenSeite', 'seite', 'katze', 'abrollen', 'stehen'] },
  { id: 'sitz', name: 'Im Sitzen', why: 'Ohne Hüpfen, Bücken und Dehnen bis zum Anschlag.', moves: ['sitzhoch', 'sitzauf', 'sitzhaende'], secs: 40, sitz: true },
];

// --- Klang ----------------------------------------------------------------
export const SOUNDS = [
  { id: 'atem', name: 'Sein Atem' }, { id: 'herz', name: 'Herzschlag' }, { id: 'wind', name: 'Wind im Gras' },
  { id: 'regen', name: 'Regen aufs Zelt' }, { id: 'feuer', name: 'Lagerfeuer' }, { id: 'grillen', name: 'Grillen' },
  { id: 'saiten', name: 'Saiten' }, { id: 'brumm', name: 'Tiefes Rauschen' }, { id: 'wellen', name: 'Wellen' }, { id: 'voegel', name: 'Vögel' },
];
export const MIXES = {
  Lager: { atem: 0.5, wind: 0.4, feuer: 0.5, saiten: 0.35 },
  Regenzelt: { atem: 0.35, regen: 0.75, feuer: 0.25 },
  Einschlafen: { atem: 0.6, herz: 0.45, brumm: 0.4 },
  Konzentration: { brumm: 0.65, regen: 0.35 },
  'Am Meer': { wellen: 0.7, wind: 0.2, atem: 0.25 },
  Waldmorgen: { voegel: 0.55, wind: 0.3, atem: 0.3 },
  Sommernacht: { atem: 0.35, grillen: 0.5, wind: 0.3, saiten: 0.3 },
};

export const MOMENT_PROMPTS = [
  'Was war heute schön, auch wenn es klein war?', 'Wer war heute nett zu dir? Oder du zu wem?', 'Was hast du gesehen, das du behalten willst?',
  'Worüber hast du gelacht?', 'Was hat gut geschmeckt?', 'Was hast du heute besser gemacht als gedacht?', 'Welches Lied hat heute gepasst?',
  'Was war leichter als gestern?', 'Was hat sich gut angefühlt: warm, weich, kühl?', 'Worauf freust du dich?',
];
