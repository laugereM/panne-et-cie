'use strict';
/* Panne & Cie — données du jeu : véhicules, outils, pièces et pannes. */

const VEHICLES = [
  { id: 'cleo', eng: '4 cylindres en ligne', type: 'auto', name: 'Renata Cléo 1.2', year: 2004, cyl: 4, power: 75, rpmMax: 6200, vmax: 165, obd: true, inj: true, turbo: false, cool: 'eau', color: '#c9523f' },
  { id: 'golfe', eng: '4 cylindres en ligne', type: 'auto', name: 'Volksbürger Golfe 1.4 Turbo', year: 2013, cyl: 4, power: 122, rpmMax: 6000, vmax: 200, obd: true, inj: true, turbo: true, cool: 'eau', color: '#3f6c8f' },
  { id: 'cinq', eng: '4 cylindres en ligne', type: 'auto', name: 'Renata Cinq GTL', year: 1984, cyl: 4, power: 45, rpmMax: 5500, vmax: 135, obd: false, inj: false, turbo: false, cool: 'eau', color: '#dcae3a' },
  { id: 'pattes', eng: 'bicylindre à plat', type: 'auto', name: 'Citronelle 2 Pattes', year: 1978, cyl: 2, power: 29, rpmMax: 5800, vmax: 112, obd: false, inj: false, turbo: false, cool: 'air', color: '#7fa37a' },
  { id: 'break', eng: '4 cylindres en ligne', type: 'auto', name: 'Pijot 307 Break', year: 2006, cyl: 4, power: 110, rpmMax: 6300, vmax: 190, obd: true, inj: true, turbo: false, cool: 'eau', color: '#8b93a0' },
  { id: 'cb', eng: 'bicylindre en ligne', type: 'moto', name: 'Hondo CB 500', year: 2016, cyl: 2, fire: [0, 0.25], power: 48, rpmMax: 8500, vmax: 180, obd: true, inj: true, turbo: false, cool: 'eau', color: '#c8402f' },
  { id: 'xj', eng: '4 cylindres en ligne', type: 'moto', name: 'Yamaki XJ 600', year: 1995, cyl: 4, power: 61, rpmMax: 9000, vmax: 185, obd: false, inj: false, turbo: false, cool: 'air', color: '#2f6a5a' },
  { id: 'monstre', eng: 'bicylindre en L', type: 'moto', name: 'Ducali Monstre 800', year: 2009, cyl: 2, fire: [0, 0.375], power: 75, rpmMax: 9000, vmax: 200, obd: true, inj: true, turbo: false, cool: 'air', color: '#b3261e' },
  { id: 'becasse', eng: 'monocylindre', type: 'moto', name: 'Motobécasse 125', year: 1999, cyl: 1, power: 11, rpmMax: 9500, vmax: 105, obd: false, inj: false, turbo: false, cool: 'air', color: '#3b6fb5' },
  { id: 'bonnie', eng: 'bicylindre en ligne', type: 'moto', name: 'Triomphe Bonnie 900', year: 2018, cyl: 2, fire: [0, 0.375], power: 65, rpmMax: 7500, vmax: 185, obd: true, inj: true, turbo: false, cool: 'eau', color: '#284b73' },
  /* Les raretés : architectures moteur moins courantes, elles ne passent à l'atelier que de temps en temps.
     arch = sonorité (audio.js) ; drive = roues motrices ; rot = moteur rotatif ; two = deux-temps ; final = transmission finale. */
  { id: 'impresa', eng: '4 cylindres à plat', arch: 'flat4', rare: true, drive: 'awd', type: 'auto', name: 'Subaro Impresa 2.0 Turbo', year: 2001, cyl: 4, power: 218, rpmMax: 7000, vmax: 230, obd: true, inj: true, turbo: true, cool: 'eau', color: '#2456a6' },
  { id: 'mustang', eng: 'V8', arch: 'v8', rare: true, drive: 'rwd', type: 'auto', name: 'Fjord Mustang 289 V8', year: 1967, cyl: 8, power: 200, rpmMax: 5500, vmax: 190, obd: false, inj: false, turbo: false, cool: 'eau', color: '#2f5d46' },
  { id: 'rx', eng: 'rotatif birotor', arch: 'rotary', rot: true, rare: true, drive: 'rwd', type: 'auto', name: 'Mazdo RX-7 Rotatif', year: 1989, cyl: 2, power: 150, rpmMax: 8000, vmax: 215, obd: false, inj: true, turbo: false, cool: 'eau', color: '#8e2f45' },
  { id: 'neunelf', eng: '6 cylindres à plat, à l’arrière', arch: 'flat6', rare: true, drive: 'rwd', type: 'auto', name: 'Porcha 911 Carrera 3.2', year: 1986, cyl: 6, power: 231, rpmMax: 6500, vmax: 245, obd: false, inj: true, turbo: false, cool: 'air', color: '#e07a1f' },
  { id: 'bm', eng: 'bicylindre à plat', arch: 'flat2', rare: true, final: 'shaft', type: 'moto', name: 'Béhème R 80', year: 1984, cyl: 2, power: 50, rpmMax: 7000, vmax: 170, obd: false, inj: false, turbo: false, cool: 'air', color: '#8fa3b3' },
  { id: 'triple', eng: '3 cylindres en ligne', arch: 'i3', rare: true, type: 'moto', name: 'Triomphe Speed 675', year: 2012, cyl: 3, power: 106, rpmMax: 12000, vmax: 225, obd: true, inj: true, turbo: false, cool: 'eau', color: '#b5c430' },
  { id: 'vfr', eng: 'V4', arch: 'v4', rare: true, type: 'moto', name: 'Hondo VFR 750', year: 1994, cyl: 4, power: 100, rpmMax: 11500, vmax: 235, obd: false, inj: false, turbo: false, cool: 'eau', color: '#a3202f' },
  { id: 'mach', eng: '3 cylindres deux-temps', arch: 't3', two: true, rare: true, type: 'moto', name: 'Kawazaki 500 Mach III', year: 1971, cyl: 3, power: 60, rpmMax: 8000, vmax: 190, obd: false, inj: false, turbo: false, cool: 'air', color: '#b0762a' }
];

const CLIENTS = ['Mme Ferrand', 'M. Kowalski', 'Inès', 'Le père Maurice', 'Mme Diallo', 'Bastien', 'M. Nguyen', 'Jeanne', 'Tonton Gilles', 'Mme Lopez', 'Karim', 'Mlle Besson', 'M. Okafor', 'Suzanne', 'Le facteur', 'Éloïse', 'M. Morel', 'Camille', 'Yanis', 'Mme Schmitt'];

const TOOLS = {
  run: { name: 'Démarrer le moteur', desc: 'Mise en route sur place, au point mort : démarreur, ralenti, coups de gaz, voyants.' },
  road: { name: 'Essai routier', desc: 'Conduisez, écoutez et notez ce que vous ressentez : bruits, vibrations, voyants.' },
  dyno: { name: 'Banc de puissance', desc: 'Courbes de puissance, de couple et de richesse face aux données constructeur.' },
  multi: { name: 'Multimètre', desc: 'Tension de batterie, circuit de charge, résistance des bobines.' },
  obd: { name: 'Valise diagnostic', price: 180, desc: 'Lit les codes défaut des véhicules récents. Donne une piste, rarement la pièce.' },
  mano: { name: 'Manomètre d’essence', price: 90, desc: 'Pression d’essence au ralenti et en charge : départage pompe et filtre.' },
  compr: { name: 'Compressiomètre', price: 120, desc: 'Compression de chaque cylindre : l’état interne du moteur.' }
};

const SYSTEMS = [
  ['allumage', 'Allumage'], ['alim', 'Alimentation'], ['moteur', 'Moteur'], ['elec', 'Électricité'],
  ['refroid', 'Refroidissement'], ['echap', 'Échappement'], ['trans', 'Transmission'], ['frein', 'Freinage'], ['chassis', 'Châssis']
];

const RANKS = [['Apprenti', 0], ['Mécano', 6], ['Chef d’atelier', 18], ['Maître mécano', 40]];

/* Situations à provoquer pendant l'essai routier */
const CONDS = [
  ['idle', 'Ralenti à l’arrêt'], ['accel', 'Accélération franche'], ['high', 'Haut régime'], ['cruise', 'Vitesse stabilisée'],
  ['brake', 'Freinage appuyé'], ['bump', 'Passage de bosse'], ['uturn', 'Demi-tour braqué']
];
const OKNOTE = {
  idle: 'Ralenti stable et régulier.',
  accel: 'Accélération franche, moteur rond.',
  high: 'Prend ses tours jusqu’à la zone rouge sans faiblir.',
  cruise: 'Tient son cap, aucun bruit de roulement.',
  brake: 'Freinage franc, droit et silencieux.',
  bump: 'Bosse absorbée en un seul mouvement.',
  uturn: 'Manœuvre silencieuse, rien à signaler.'
};

/* Plaintes volontairement floues (clients des niveaux avancés) */
const VAGUE = {
  power: ['Elle n’avance plus comme avant. Je ne saurais pas vous dire mieux.', 'Elle est molle. Voilà, molle.', 'Elle a perdu quelque chose, mais quoi…', 'Elle se traîne. C’est tout ce que je sais.'],
  start: ['Elle ne veut plus démarrer. Voilà.', 'Ce matin, elle a refusé de partir.', 'Rien à faire, elle ne part pas.', 'Elle est en panne. Elle ne démarre pas, quoi.'],
  heat: ['Elle chauffe, je crois.', 'Il y a une histoire de température, je n’ai pas tout suivi.', 'Elle a chaud. Trop chaud.', 'Une aiguille monte trop haut au tableau de bord.'],
  noise: ['Elle fait un drôle de bruit. Vous verrez bien.', 'Il y a un bruit qui n’y était pas avant.', 'Elle fait du bruit. Un bruit pas normal.', 'J’entends quelque chose, mais je serais incapable de l’imiter.'],
  brake: ['Je n’ai plus confiance quand je freine.', 'Les freins sont bizarres.', 'Ça ne freine plus comme avant.', 'Quelque chose cloche au freinage.'],
  ride: ['Elle se comporte bizarrement sur la route.', 'Elle ne tient plus la route comme avant.', 'Je ne suis plus à l’aise en roulant.', 'Elle est devenue fatigante à conduire.'],
  light: ['Il y a un voyant allumé au tableau de bord.', 'Un voyant s’allume. Lequel, je ne sais plus.', 'Ça clignote au tableau de bord.', 'Il y a une lumière rouge, ou orange, qui s’allume parfois.'],
  idle: ['Le moteur tourne mal, c’est tout ce que je sais.', 'Elle ne tourne pas rond.', 'Le moteur fait des siennes à l’arrêt.', 'Elle tourne bizarrement.']
};

const NOSTART = {
  dim: 'On tourne la clé : un « clac », le tableau de bord s’éteint presque, le démarreur ne tourne pas.',
  bright: 'On tourne la clé : un « clac » sec. Le tableau de bord reste bien éclairé, mais le démarreur n’entraîne pas le moteur.',
  nospark: 'Le démarreur entraîne bien le moteur, mais il ne part pas. Pas la moindre explosion.'
};

const isAuto = v => v.type === 'auto';
const isMoto = v => v.type === 'moto';
const eau = v => v.cool === 'eau';
const unit = v => v.rot ? 'rotor' : 'cylindre';   /* un rotatif n'a pas de cylindres */
const COLD = 'Moteur froid : rien à observer. Faites-le tourner (sur place, sur route ou au banc) puis revenez voir.';

/* Chaque pièce porte sa panne possible.
   lvl 1 = visible ou évidente, lvl 2 = cachée (outil ou déduction).
   Les textes en tableau [auto, moto] s'adaptent au véhicule. */
const PARTS = [
  {
    id: 'bougies', sys: 'allumage', name: 'Bougies', price: 32, lvl: 1, cat: 'power', inspNew: true,
    say: ['Le moteur broute quand j’accélère fort, comme s’il toussait.', 'J’ai des ratés à l’accélération, ça donne des à-coups.', 'Elle hoquette dès que je double, et ça passe quand je relâche.'],
    insp: c => {
      const wear = c.st === 'new' ? 'Bougies neuves.' : c.st === 'bad' ? (c.bad || 'Électrodes rongées, écartement de 1,3 mm pour 0,8 préconisé.') : c.st === 'watch' ? 'Électrodes un peu arrondies, écartement encore dans la tolérance.' : 'Électrodes nettes, écartement conforme.';
      let col = 'Couleur noisette : combustion saine.';
      if (c.has('bobine')) col = c.v.cyl > 1 ? `Celle du ${unit(c.v)} ${c.cyl} est mouillée d’essence : ce ${unit(c.v)} n’allume pas.` : 'Elle est mouillée d’essence : aucune étincelle.';
      else if (c.has('soupape')) col = c.v.cyl > 1 ? `Celle du cylindre ${c.cyl} est noire et grasse : ce cylindre brûle mal.` : 'Elle est noire et grasse : la combustion est mauvaise.';
      else if (c.has('joint_culasse')) col = 'L’une d’elles est étrangement propre, comme lavée à la vapeur.';
      else if (c.has('filtre_air') || c.has('sonde_lambda')) col = 'Culots noirs de suie sèche : le mélange est trop riche.';
      else if (c.has('pompe_essence') || c.has('filtre_essence') || c.has('injection') || c.has('debitmetre')) col = 'Isolants blanc crayeux : le mélange est trop pauvre.';
      else if (c.st === 'new') col = '';
      return (wear + ' ' + col).trim();
    },
    road: { accel: 'Ratés nets à l’accélération franche : le moteur broute et hoquette.' },
    tq: () => 0.93, jit: x => x > 0.55 ? 0.07 : 0.012, obd: ['P0300'],
    dyno: 'On entend des ratés à haut régime pendant le passage.',
    why: 'Des bougies usées donnent une étincelle trop faible sous forte charge : ratés à l’accélération et courbe en dents de scie au banc. Un simple coup d’œil aux électrodes suffisait.'
  },
  {
    id: 'bobine', sys: 'allumage', name: 'Bobine d’allumage', price: 85, lvl: 2, cat: 'idle',
    say: ['Le moteur tremble de partout et elle n’avance plus.', 'Elle vibre fort au ralenti et elle a perdu beaucoup de puissance d’un coup.', 'D’un coup, elle s’est mise à trembler et à ne plus rien tirer.'],
    insp: { ok: 'Boîtier intact, connecteurs propres. Une bobine ne se juge pas à l’œil : sortez le multimètre.' },
    road: { idle: v => `Le moteur tremble au ralenti : un ${unit(v)} ne donne pas.`, accel: 'Accélération molle et saccadée, bruit d’échappement irrégulier.', rev: v => `Au coup de gaz, la montée en régime est boiteuse : il manque un ${unit(v)}.` },
    tq: (x, v) => v.cyl > 1 ? (v.cyl - 1) / v.cyl : 1, jit: () => 0.035,
    dyno: 'Le moteur tourne de façon boiteuse sur toute la plage.',
    why: v => `Une bobine coupée laisse un ${unit(v)} sans étincelle. Indices : bougie mouillée d’essence, résistance infinie au multimètre, puissance amputée de la part d’un ${unit(v)} sur toute la courbe.`
  },
  {
    id: 'faisceau', sys: 'allumage', name: 'Fils de bougie', price: 38, lvl: 1, cat: 'power', only: v => !v.obd,
    say: ['Dès qu’il pleut, elle ratatouille et elle n’avance plus.', 'Par temps humide, le moteur a des ratés ; par temps sec, presque rien.', 'Elle tousse à l’accélération, surtout le matin quand il y a de la rosée.'],
    insp: { ok: 'Fils souples, capuchons bien clipsés, aucune trace d’amorçage.', watch: 'Gaines un peu ternies, mais souples et sans fissure.', bad: 'Gaines craquelées et capuchons durcis : dans la pénombre, on voit des étincelles sauter vers le moteur.' },
    road: { accel: 'Ratés à l’accélération, avec le claquement sec d’une étincelle qui part à la masse.' },
    tq: () => 0.92, jit: x => x > 0.45 ? 0.06 : 0.015,
    dyno: 'On entend claquer des étincelles le long des fils quand la charge monte.',
    why: 'Fils de bougie hors d’usage : la haute tension fuit par les gaines au lieu d’aller à la bougie, surtout par temps humide. Les ratés ressemblent à ceux de bougies usées, mais c’est l’état des fils qui les trahissait.'
  },
  {
    id: 'filtre_air', sys: 'alim', name: 'Filtre à air', price: 18, lvl: 1, cat: 'power',
    say: ['Elle manque de souffle en haut des tours et elle fume noir.', 'Passé la moitié du compte-tours, il n’y a plus personne. Et ça sent l’essence.', 'Elle s’étouffe en haut des tours, et l’échappement est tout noir.'],
    insp: { ok: 'Papier clair, on voit le jour à travers.', watch: 'Un peu poussiéreux mais encore respirant.', bad: 'Complètement colmaté : feuilles mortes et poussière grasse, on ne voit plus le jour à travers.' },
    road: { high: 'S’essouffle à haut régime, panache de fumée noire dans le rétroviseur.' },
    tq: x => x > 0.55 ? 1 - 0.75 * (x - 0.55) : 1, afr: x => x > 0.5 ? -3.6 * (x - 0.5) : 0, obd: ['P0172'],
    why: 'Filtre colmaté : le moteur manque d’air en haut du compte-tours, le mélange s’enrichit (AFR qui plonge), d’où la fumée noire et les bougies charbonnées.'
  },
  {
    id: 'filtre_essence', sys: 'alim', name: 'Filtre à essence', price: 22, lvl: 2, needs: 'mano', cat: 'power',
    say: ['À haut régime elle hoquette puis elle coupe, comme si je tombais en panne sèche.', 'En ville ça va, mais dès que je tire dessus sur la nationale elle s’étouffe.', 'Sur voie rapide, elle se met à hoqueter au bout de quelques kilomètres à fond.'],
    insp: { ok: 'Cartouche scellée, pas de fuite. Impossible de juger l’intérieur à l’œil : il faut mesurer la pression d’essence.' },
    road: { high: 'À haut régime : hoquets puis coupures, comme une panne sèche.' },
    tq: x => x > 0.68 ? 1 - 1.4 * (x - 0.68) : 1, afr: x => x > 0.62 ? 7.5 * (x - 0.62) : 0, jit: x => x > 0.8 ? 0.04 : 0, obd: ['P0171'],
    why: 'Filtre bouché : la pression tient au ralenti mais s’effondre dès que le moteur réclame du débit. Mélange pauvre uniquement à haut régime — c’est ce qui le distingue d’une pompe fatiguée.'
  },
  {
    id: 'pompe_essence', sys: 'alim', name: 'Pompe à essence', price: 140, lvl: 2, needs: 'mano', cat: 'power',
    say: ['Elle démarre mal, et dès que j’accélère franchement le moteur s’effondre.', 'Il faut insister au démarreur, et ensuite aucune reprise.', 'Le démarreur tourne longtemps avant qu’elle parte, et elle n’a plus de reprise.'],
    insp: { ok: 'On l’entend ronronner à la mise du contact, pas de fuite. Son débit réel se vérifie au manomètre.' },
    road: { accel: 'Dès qu’on ouvre en grand, le moteur s’effondre au lieu de pousser.' },
    tq: x => x > 0.35 ? 1 - 0.6 * (x - 0.35) : 1, afr: x => 1.4 + 2 * x, obd: ['P0171'],
    why: 'Pompe fatiguée : pression basse dès le ralenti, mélange pauvre sur toute la plage. Un filtre bouché, lui, garde une pression normale au ralenti.'
  },
  {
    id: 'injection', sys: 'alim', name: v => v.inj ? 'Injecteurs' : 'Carburateur', act: v => v.inj ? 'Remplacer' : 'Nettoyer et régler',
    price: v => v.inj ? 220 : 60, lvl: 2, cat: 'idle',
    say: ['Le ralenti fait le yoyo, elle cale parfois au feu rouge.', 'Elle a des trous à bas régime et le ralenti ne tient pas.', 'À l’arrêt le moteur monte et descend tout seul, et elle hésite en repartant.'],
    insp: { ok: ['Pas de fuite aux joints, connecteurs en place. L’état interne ne se voit pas.', 'Pas de fuite, extérieur propre. Les gicleurs ne se voient pas sans tout démonter.'] },
    road: { idle: 'Ralenti instable : le régime pompe sans arrêt.', accel: 'Un trou à la reprise à bas régime, puis ça repart.', rev: 'Un trou au premier coup de gaz, puis le régime s’envole.' },
    tq: x => x < 0.45 ? 0.8 + 0.3 * (x - 0.2) : 0.93, afr: x => x < 0.6 ? 6.5 * (0.6 - x) : 0, obd: ['P0171'],
    why: 'Injecteurs ou gicleurs encrassés : la pression d’essence est bonne, mais le mélange est pauvre à bas régime et le ralenti instable. En haut, ça rentre dans l’ordre.'
  },
  {
    id: 'durite_turbo', sys: 'alim', name: 'Durite de turbo', price: 45, lvl: 1, cat: 'power', only: v => v.turbo,
    say: ['Plus de patate ! Ça siffle et elle n’avance plus comme avant.', 'Depuis hier j’entends un sifflement et les reprises ont disparu.', 'On dirait un aspirateur sous le capot, et le turbo ne donne plus rien.'],
    insp: { ok: 'Durites souples, colliers serrés.', bad: 'Durite d’intercooler fendue sur trois centimètres, film d’huile autour de la fissure.' },
    road: { accel: 'Sifflement d’air à l’accélération, le turbo ne pousse pas.' },
    tq: x => x > 0.26 ? 0.6 : 1, obd: ['P0299'],
    dyno: 'Sifflement d’air sous le capot dès que la charge monte.',
    why: 'Durite fendue : l’air comprimé par le turbo s’échappe avant le moteur. Sifflement, pression de suralimentation insuffisante, courbe de couple sans son plateau.'
  },
  {
    id: 'prise_air', sys: 'alim', name: 'Durite de dépression', price: 12, lvl: 1, cat: 'idle', only: v => !v.two,
    say: ['Le ralenti est beaucoup trop haut, et j’entends comme un sifflement.', 'Elle s’emballe toute seule à l’arrêt, je dois la retenir au frein.', 'Quand je lâche les gaz, le régime met une éternité à redescendre.'],
    insp: { ok: 'Durites souples, toutes branchées sur leurs piquages.', watch: 'Durites un peu durcies, mais étanches.', bad: 'Une petite durite fendue pendouille près de l’admission : en approchant la main, on sent l’air aspiré.' },
    road: { idle: 'Ralenti accroché bien trop haut, avec un sifflement d’aspiration.', rev: 'Après le coup de gaz, le régime met longtemps à redescendre.' },
    afr: x => x < 0.45 ? 5.5 * (0.45 - x) : 0, obd: ['P0171'],
    dyno: 'Au ralenti avant le passage, un sifflement d’aspiration qui disparaît dès qu’on ouvre les gaz.',
    why: 'Prise d’air : une durite de dépression qui fuit laisse entrer de l’air que personne n’a dosé. Mélange pauvre en bas seulement, ralenti accroché trop haut, sifflement. La durite se voyait à l’inspection.'
  },
  {
    id: 'cable_gaz', sys: 'alim', name: 'Câble de gaz', price: 22, lvl: 1, cat: 'idle', only: isMoto,
    say: ['La poignée de gaz est dure et elle ne revient pas toute seule.', 'Quand je braque le guidon, le moteur accélère tout seul.', 'Le ralenti reste accroché une fois sur deux, il faut retaper dans la poignée.'],
    insp: { ok: 'Poignée souple, retour franc, garde de 3 mm.', watch: 'Câble un peu sec, retour encore franc.', bad: 'Câble effiloché au barillet et gaine pincée sous le réservoir : la poignée ne revient pas.' },
    road: { uturn: 'En braquant à fond, le régime monte tout seul : le câble est tiré par le guidon.', rev: 'Après le coup de gaz, la poignée revient mal et le régime reste en l’air.' },
    why: 'Câble de gaz abîmé : il coince dans sa gaine, se tend quand on braque, et le régime ne suit plus la poignée. La poignée dure se sentait tout de suite à l’inspection.'
  },
  {
    id: 'debitmetre', sys: 'alim', name: ['Débitmètre d’air', 'Capteur de pression d’admission'], price: v => isAuto(v) ? 130 : 70, lvl: 2, needs: 'obd', cat: 'power', only: v => v.obd,
    say: ['Elle hésite à l’accélération, comme si elle réfléchissait avant de partir.', 'Les reprises sont molles et elle donne des à-coups à mi-régime.', 'Elle a perdu son allant, et le voyant moteur s’allume de temps en temps.'],
    insp: { ok: 'Capteur en place, connecteur verrouillé, rien de visible. Son signal se lit à la valise.' },
    road: { accel: 'Reprises molles et hésitantes, avec des à-coups à mi-régime.' },
    tq: x => x > 0.3 ? 0.85 : 0.96, afr: () => 1.5, obd: ['P0101'],
    why: 'Capteur de mesure d’air faussé : le calculateur croit que le moteur aspire moins d’air qu’en réalité et dose trop peu d’essence. Mélange pauvre partout, alors que la pression d’essence est bonne — c’est ce qui écarte la pompe.'
  },
  {
    id: 'huile', sys: 'moteur', name: v => v.two ? 'Huile deux-temps' : 'Huile moteur', act: v => v.two ? 'Refaire le plein d’huile' : 'Vidange et filtre', price: v => v.two ? 18 : 55, lvl: 1, cat: 'light',
    say: ['Le voyant d’huile clignote quand je suis à l’arrêt, moteur chaud.', 'Un voyant rouge en forme de burette s’allume au ralenti.', 'Une petite lumière rouge clignote quand je m’arrête au feu.'],
    insp: c => c.v.two ? (c.st === 'bad' ? 'Réservoir d’huile deux-temps presque vide : la pompe de graissage va désamorcer.' : c.st === 'watch' ? 'Réservoir d’huile aux trois quarts : rien d’urgent.' : 'Réservoir d’huile deux-temps plein, pompe de graissage bien réglée.')
      : (c.st === 'bad' ? (c.bad || 'Jauge presque sèche : niveau bien sous le mini.') : c.st === 'watch' ? 'Niveau correct, huile très noire : vidange à prévoir un de ces jours.' : 'Niveau entre mini et maxi, huile ambrée.')
      + (c.has('joint_culasse') ? ' Mayonnaise beige sous le bouchon de remplissage : de l’eau passe dans l’huile.' : ''),
    road: { idle: 'Le voyant d’huile clignote au ralenti.' },
    why: v => v.two ? 'Réservoir d’huile presque vide. Sur un deux-temps il n’y a pas de vidange : l’huile est injectée dans l’essence et se consomme. Le voyant prévient avant que la pompe ne désamorce ; un coup d’œil au réservoir suffisait.' : 'Niveau d’huile trop bas : au ralenti la pompe désamorce et la pression chute, d’où le voyant. La jauge le montrait tout de suite.'
  },
  {
    id: 'joint_culasse', sys: 'moteur', name: 'Joint de culasse', price: 420, lvl: 2, needs: 'compr', cat: 'heat', only: v => eau(v) && !v.rot,
    say: ['Elle chauffe, elle fume blanc, et je remets du liquide toutes les semaines.', 'Gros nuage blanc au démarrage et l’aiguille de température qui grimpe.', 'Elle fume blanc comme une locomotive et le vase d’expansion se vide tout seul.'],
    insp: { ok: 'Plan de joint sec à l’extérieur, aucun suintement. Un joint de culasse se juge à la compression et à l’état des fluides.' },
    road: { idle: 'Fumée blanche épaisse à l’échappement, odeur sucrée.' },
    tq: () => 0.82, obd: ['P0300', 'P0217'], heat: 'always',
    why: 'Joint de culasse claqué : compression effondrée sur un ou deux cylindres voisins, bulles dans le vase d’expansion, mayonnaise dans l’huile, fumée blanche. Refaire le niveau de liquide ne règle rien.'
  },
  {
    id: 'soupape', sys: 'moteur', name: 'Soupape', act: 'Remplacer et roder', price: 340, lvl: 2, needs: 'compr', cat: 'idle', only: v => !v.rot && !v.two,
    say: ['Le moteur boite et ça fait « pof-pof » dans l’échappement.', 'Elle a perdu de la puissance peu à peu, et maintenant le ralenti est bancal.', 'Elle tourne comme s’il lui manquait un morceau, et ça empire de semaine en semaine.'],
    insp: { ok: 'Cache-culbuteurs étanche, rien de visible de l’extérieur. Une soupape se juge à la compression.' },
    road: { idle: 'Le moteur boite au ralenti, avec un « pof-pof » régulier à l’échappement.', accel: 'Accélération molle, le moteur manque de coffre partout.', rev: 'Au coup de gaz, la montée en régime est boiteuse et ça « pofe » à l’échappement.' },
    tq: (x, v) => v.cyl > 1 ? (v.cyl - 0.85) / v.cyl : 0.6, jit: () => 0.02,
    dyno: 'Un « pof-pof » régulier à l’échappement pendant tout le passage.',
    why: 'Soupape grillée : elle ne ferme plus, son cylindre perd sa compression et ne pousse presque plus. Un seul cylindre très bas au compressiomètre, bobine bonne au multimètre, aucune surchauffe : ce n’est ni l’allumage ni le joint de culasse.'
  },
  {
    id: 'support_moteur', sys: 'moteur', name: 'Support moteur', price: 70, lvl: 1, cat: 'noise', only: isAuto,
    say: ['Ça fait « clong » chaque fois que je démarre ou que je lâche l’accélérateur.', 'Tout l’habitacle vibre au ralenti, le rétroviseur en tremble.', 'Le levier de vitesses saute dans ma main quand j’accélère.'],
    insp: { ok: 'Silentblocs sains, le moteur bouge à peine quand on le bouscule.', watch: 'Caoutchouc un peu craquelé en surface, mais il tient.', bad: 'Caoutchouc du support déchiré de part en part : le moteur bascule de trois centimètres à la main.' },
    road: { idle: 'Vibrations dans tout l’habitacle au ralenti.', accel: 'Un « clong » sourd à chaque remise des gaz, le levier de vitesses tressaute.', rev: 'Au coup de gaz, le moteur bascule visiblement sur ses supports.' },
    why: 'Support moteur déchiré : le moteur n’est plus tenu, il bascule à chaque variation de couple et transmet ses vibrations à la caisse. Le caoutchouc abîmé se voyait à l’inspection.'
  },
  {
    id: 'batterie', sys: 'elec', name: 'Batterie', price: 90, lvl: 1, cat: 'start',
    say: ['Ce matin, plus rien : juste un clac quand je tourne la clé.', 'Elle ne démarre plus. Les phares éclairaient à peine hier soir.', 'J’ai tourné la clé : un petit clac, les voyants se sont éteints, et plus rien.'],
    insp: { ok: 'Bornes propres et serrées, bac intact.', watch: 'Un peu de sulfate sur la borne positive, rien de méchant.', bad: 'Bac gonflé, bornes couvertes de sulfate, étiquette vieille de neuf ans.' },
    why: 'Batterie en fin de vie : tension faible au repos, et qui s’écroule sous 9,6 V dès que le démarreur tire dessus.'
  },
  {
    id: 'charge', sys: 'elec', name: ['Alternateur', 'Régulateur de tension'], price: v => isAuto(v) ? 190 : 110, lvl: 2, cat: 'light',
    say: ['Le voyant batterie reste allumé en roulant, et je dois la recharger tous les deux jours.', 'J’ai déjà changé la batterie le mois dernier, et elle est encore à plat !', 'Un voyant rouge avec une batterie dessinée reste allumé, et elle faiblit au fil des jours.'],
    insp: { ok: ['Poulie libre, connecteur en place, pas de trace de chauffe. Le débit se mesure au multimètre, moteur tournant.', 'Connecteur en place, pas de trace de chauffe visible. Se contrôle au multimètre, moteur tournant.'] },
    road: { idle: 'Voyant batterie allumé moteur tournant.' }, obd: ['P0562'],
    why: 'Circuit de charge en panne : moteur tournant, la tension reste celle de la batterie (environ 12 V) au lieu de monter vers 14 V. Changer la batterie ne fait que repousser la panne de quelques jours.'
  },
  {
    id: 'demarreur', sys: 'elec', name: 'Démarreur', price: 160, lvl: 2, cat: 'start',
    say: ['Elle ne démarre plus, ça fait clac. Pourtant la batterie est récente !', 'Un clac et rien. Les phares, eux, éclairent très bien.', 'Tout s’allume normalement, mais quand je veux démarrer : clac, et rien ne tourne.'],
    insp: { ok: 'Câblage serré, pas de trace de chauffe. Se juge à l’essai de démarrage, multimètre en main.' },
    why: 'Démarreur hors service : la batterie est bonne et sa tension ne bouge presque pas quand on tourne la clé, preuve que le démarreur ne consomme rien.'
  },
  {
    id: 'courroie', sys: 'elec', name: 'Courroie d’accessoires', price: 28, lvl: 1, cat: 'noise', only: isAuto,
    say: ['Ça couine très fort au démarrage, surtout le matin.', 'Un sifflement aigu sous le capot quand j’accélère, tout le quartier se retourne.', 'Elle crie quand je mets les phares et le dégivrage en même temps.'],
    insp: { ok: 'Courroie souple, bien tendue, nervures nettes.', watch: 'Courroie un peu lustrée, tension correcte.', bad: 'Courroie craquelée et lustrée comme du verre, flèche de trois centimètres : elle patine sur la poulie.' },
    road: { idle: 'Sifflement strident au démarrage, qui s’estompe au bout de quelques secondes.', accel: 'Couinement de courroie à l’accélération.', rev: 'Couinement aigu à chaque coup de gaz.' },
    dyno: 'Un couinement aigu sous le capot au démarrage, puis au début de la montée en régime.',
    why: 'Courroie d’accessoires hors d’usage : elle patine sur les poulies, d’où le sifflement au démarrage et dès que l’alternateur est sollicité. Son état se voyait à l’inspection.'
  },
  {
    id: 'sonde_lambda', sys: 'elec', name: 'Sonde lambda', price: 75, lvl: 2, needs: 'obd', cat: 'light', only: v => v.obd,
    say: ['Le voyant moteur est allumé et je consomme beaucoup plus qu’avant.', 'Elle boit comme un trou depuis un mois, et ça sent l’essence.', 'Le voyant orange du moteur ne s’éteint plus, et je passe ma vie à la pompe.'],
    insp: { ok: 'Sonde bien vissée, fil intact. Son signal se lit à la valise.' },
    road: { idle: 'Forte odeur d’essence à l’échappement au ralenti.' },
    tq: () => 0.94, afr: () => -1.7, obd: ['P0130', 'P0172'],
    why: 'Sonde lambda défaillante : le calculateur croit le mélange pauvre et enrichit en permanence. Mélange riche sur toute la plage, bougies noires… alors que le filtre à air est propre.'
  },
  {
    id: 'liquide_refroid', sys: 'refroid', name: 'Liquide de refroidissement', act: 'Compléter et purger', price: 15, lvl: 1, cat: 'heat', only: eau,
    say: ['L’aiguille de température monte dans le rouge au bout de dix minutes.', 'Un voyant de température s’allume, et le chauffage ne chauffe plus.', 'Elle se met à chauffer très vite, même sur un petit trajet.'],
    insp: c => c.st === 'bad' ? (c.bad || 'Niveau bien sous le mini, vase d’expansion presque vide. Jamais complété depuis des années.')
      : c.has('joint_culasse') ? 'Niveau un peu bas, et des bulles remontent dans le vase d’expansion quand le moteur tourne.'
        : 'Niveau au repère maxi, liquide limpide.',
    obd: ['P0217'], heat: 'always',
    why: 'Il manquait simplement du liquide de refroidissement : sans assez de liquide, le circuit ne peut pas évacuer la chaleur. Le vase d’expansion le montrait.'
  },
  {
    id: 'thermostat', sys: 'refroid', name: 'Thermostat', price: 35, lvl: 2, cat: 'heat', only: eau,
    say: ['Elle surchauffe, même sur route dégagée.', 'Plus je roule vite, plus l’aiguille de température grimpe.', 'Sur la nationale, l’aiguille de température monte sans jamais redescendre.'],
    insp: c => !c.warm ? COLD : c.st === 'bad' ? 'Moteur chaud : durite du haut brûlante, durite du bas froide. Le liquide ne passe pas dans le radiateur.' : 'Moteur chaud : les deux durites du radiateur sont chaudes, le liquide circule.',
    obd: ['P0217'], heat: 'load',
    why: 'Thermostat bloqué fermé : le liquide ne va jamais au radiateur. La surchauffe arrive même en roulant, et la durite du bas reste froide.'
  },
  {
    id: 'ventilateur', sys: 'refroid', name: 'Motoventilateur', price: 95, lvl: 2, cat: 'heat', only: eau,
    say: ['Elle chauffe dans les bouchons. Sur route, aucun souci.', 'Dès que je suis arrêté longtemps, l’aiguille de température s’envole.', 'Tant que ça roule, tout va bien ; au premier embouteillage, la température s’affole.'],
    insp: c => !c.warm ? COLD : c.st === 'bad' ? 'Moteur chaud, 105 °C au ralenti : le ventilateur reste immobile.' : 'Moteur chaud : le ventilateur s’enclenche vers 96 °C puis se coupe. Normal.',
    obd: ['P0217'], heat: 'stop',
    why: 'Motoventilateur en panne : en roulant, le vent suffit à refroidir le radiateur. À l’arrêt, plus rien ne le ventile et la température s’envole.'
  },
  {
    id: 'radiateur', sys: 'refroid', name: 'Radiateur', price: 130, lvl: 1, cat: 'heat', only: eau,
    say: ['Elle chauffe dès que je roule vite ou que je monte une côte.', 'Sur autoroute l’aiguille grimpe ; en ville, elle redescend.', 'Elle supporte de moins en moins les longs trajets : la température monte doucement.'],
    insp: { ok: 'Faisceau propre, ailettes droites, pas de trace de fuite.', watch: 'Quelques ailettes couchées et des moucherons, l’air passe encore bien.', bad: 'Faisceau colmaté de boue séchée, ailettes couchées sur la moitié de la surface : l’air ne passe plus.' },
    obd: ['P0217'], heat: 'load',
    why: 'Radiateur colmaté : le liquide circule, mais l’air ne traverse plus le faisceau et la chaleur ne s’évacue pas en charge. Le thermostat, lui, laissait passer le liquide : les deux durites étaient chaudes.'
  },
  {
    id: 'echappement', sys: 'echap', name: 'Ligne d’échappement', act: 'Refaire l’étanchéité', price: 40, lvl: 1, cat: 'noise',
    say: ['Elle fait un bruit de tracteur depuis quelques jours.', 'Ça pétarade sous moi à chaque accélération.', 'Elle fait un boucan d’enfer, les voisins se plaignent.'],
    insp: { ok: 'Ligne étanche, silentblocs en place.', watch: 'Rouille de surface sur le silencieux, rien de percé.', bad: 'Traînée de suie noire au raccord du collecteur : ça fuit ici.' },
    road: { accel: 'Pétarade rauque à l’accélération, bien plus forte que la normale.', rev: 'Pétarade rauque à chaque coup de gaz, bien plus forte que la normale.' },
    tq: () => 0.97, afr: () => 0.4,
    dyno: 'Bruit d’échappement anormalement fort.',
    why: 'Fuite au raccord de la ligne d’échappement : la trace de suie autour du joint la trahissait.'
  },
  {
    id: 'catalyseur', sys: 'echap', name: 'Catalyseur', price: 310, lvl: 2, cat: 'power', only: v => v.obd,
    say: ['Elle est étouffée : plus je monte dans les tours, moins elle avance.', 'On dirait qu’elle roule avec une patate dans le pot.', 'Elle n’a plus rien dans le ventre en haut des tours, comme si elle retenait son souffle.'],
    insp: { ok: 'Enveloppe intacte. En tapotant, rien ne bouge à l’intérieur.', bad: 'Enveloppe bleuie par la chaleur. En tapotant, ça sonne plein et quelque chose grelotte dedans.' },
    road: { high: 'Le moteur refuse de prendre ses tours, comme bouché à la sortie.', rev: 'Même à vide, le régime plafonne à mi-course, comme bouché à la sortie.' },
    tq: x => x > 0.45 ? 1 - 1.05 * (x - 0.45) : 1, obd: ['P0420'],
    why: 'Catalyseur fondu et colmaté : les gaz ne sortent plus, le moteur s’étrangle à haut régime. La richesse reste normale, ce qui écarte l’air et l’essence.'
  },
  {
    id: 'egr', sys: 'echap', name: 'Vanne EGR', price: 160, lvl: 2, needs: 'obd', cat: 'idle', only: v => v.obd && isAuto(v),
    say: ['Elle broute au ralenti et elle cale quand j’arrive au stop.', 'À froid ça va ; une fois chaude, le ralenti devient rugueux et elle manque de caler.', 'Elle a un creux juste en décollant, puis ça repart normalement.'],
    insp: { ok: 'Vanne bien fixée, connecteur en place. Son clapet est à l’intérieur : seule la valise dit s’il ferme.' },
    road: { idle: 'Ralenti rugueux, le moteur manque de caler à chaque arrêt.', accel: 'Un creux en décollant, puis le moteur se dégage.' },
    tq: x => x < 0.45 ? 0.78 + 0.88 * (x - 0.2) : 1, obd: ['P0402'],
    why: 'Vanne EGR bloquée ouverte : des gaz d’échappement reviennent dans l’admission quand il n’en faudrait pas. Creux en bas, ralenti rugueux… mais une richesse normale, ce qui écarte les injecteurs.'
  },
  {
    id: 'embrayage', sys: 'trans', name: 'Embrayage', price: 280, lvl: 2, cat: 'power',
    say: ['Quand j’accélère fort, le moteur s’emballe mais elle n’accélère pas.', 'En côte, le compte-tours grimpe et la vitesse ne suit pas.', 'Quand je double, le moteur hurle mais elle ne prend pas de vitesse.'],
    insp: { ok: ['Garde à la pédale correcte. Le disque est enfermé dans la cloche : seul un essai en charge dira s’il patine.', 'Garde au levier correcte. Les disques sont dans le carter : seul un essai en charge dira s’ils patinent.'] },
    road: { slip: 'Sur les rapports longs, le régime grimpe mais la vitesse ne suit pas : ça patine.' },
    clip: 0.7,
    dyno: 'Par moments le régime moteur s’envole sans que le rouleau accélère.',
    why: 'Embrayage usé : il ne transmet plus tout le couple. Au banc, la courbe de couple est rabotée en plateau ; sur route, le régime monte sans la vitesse.'
  },
  {
    id: 'kit_chaine', sys: 'trans', name: 'Kit chaîne', price: 150, lvl: 1, cat: 'noise', only: v => isMoto(v) && v.final !== 'shaft',
    say: ['J’ai des à-coups et ça claque à l’arrière quand je remets les gaz.', 'Un bruit de ferraille à l’arrière, et la moto donne des coups.', 'Ça claque et ça grince derrière, surtout quand je réaccélère.'],
    insp: { ok: 'Chaîne graissée, flèche de 30 mm, dents de couronne bien symétriques.', watch: 'Chaîne un peu sèche, tension correcte.', bad: 'Flèche de 70 mm, maillons grippés, dents de couronne usées en crochet.' },
    road: { accel: 'À-coups et claquements métalliques à la remise des gaz.' },
    why: 'Kit chaîne en fin de vie : chaîne détendue, maillons grippés et couronne en crochet. Tout se voyait à l’inspection.'
  },
  {
    id: 'cardans', sys: 'trans', name: 'Cardan', price: 120, lvl: 1, cat: 'noise', only: v => isAuto(v) && v.drive !== 'rwd',
    say: ['Clac-clac-clac quand je manœuvre en braquant à fond.', 'Ça claque dans les ronds-points et sur le parking.', 'Un claquement régulier à l’avant chaque fois que je tourne le volant à fond.'],
    insp: { ok: 'Soufflets intacts, aucun jeu.', bad: 'Soufflet déchiré côté roue, graisse projetée dans tout le passage de roue.' },
    road: { uturn: 'Clac-clac-clac bien net en braquant à fond.' },
    why: 'Soufflet de cardan déchiré : la graisse est partie, le joint a pris l’eau et claque dès qu’on braque.'
  },
  {
    id: 'plaquettes', sys: 'frein', name: 'Plaquettes de frein', price: 40, lvl: 1, cat: 'brake',
    say: ['Ça couine très fort quand je freine, et elle freine moins bien.', 'Un bruit de métal qui frotte à chaque freinage.', 'Un crissement aigu dès que je touche aux freins.'],
    insp: { ok: 'Garnitures à 8 mm.', watch: 'Garnitures à 4 mm : encore bonnes pour quelques milliers de kilomètres.', bad: 'Garnitures à 1 mm : le témoin d’usure frotte sur le disque.' },
    road: { brake: 'Couinement métallique strident au freinage, distance d’arrêt allongée.' },
    why: 'Plaquettes au bout : le témoin d’usure métallique frotte sur le disque, d’où le couinement.'
  },
  {
    id: 'disques', sys: 'frein', name: 'Disques de frein', price: 95, lvl: 1, cat: 'brake',
    say: [['Ça vibre dans le volant dès que je freine un peu fort.', 'Ça vibre dans le guidon dès que je freine un peu fort.'], 'Au freinage, tout tremble à l’avant.'],
    insp: { ok: 'Surface lisse, épaisseur conforme, voile nul au comparateur.', watch: 'Légères rayures circulaires, épaisseur conforme.', bad: 'Voile de 0,3 mm au comparateur (maxi 0,05) et taches bleues de surchauffe.' },
    road: { brake: ['Vibrations dans le volant et pulsations dans la pédale au freinage.', 'Vibrations dans le guidon et pulsations dans le levier au freinage.'] },
    why: 'Disques voilés par une surchauffe : la plaquette pousse et relâche à chaque tour de roue, d’où les vibrations au freinage uniquement.'
  },
  {
    id: 'liquide_frein', sys: 'frein', name: 'Liquide de frein', act: 'Purger et renouveler', price: 25, lvl: 1, cat: 'brake',
    say: [['La pédale est molle, je dois pomper pour freiner.', 'Le levier est mou, il vient presque toucher la poignée.'], 'Le freinage est spongieux, ça ne mord plus.'],
    insp: { ok: 'Liquide clair, niveau au maxi.', watch: 'Liquide ambré, encore correct.', bad: 'Liquide brun foncé, niveau bas, et des bulles sortent à la vis de purge.' },
    road: { brake: ['Pédale spongieuse, course très longue avant que ça freine.', 'Levier spongieux, course très longue avant que ça freine.'] },
    why: 'Liquide de frein usé et plein d’air : l’air se comprime, la commande devient spongieuse. Une purge suffisait.'
  },
  {
    id: 'etrier', sys: 'frein', name: 'Étrier de frein', act: 'Dégripper et remonter', price: 50, lvl: 1, cat: 'brake',
    say: [['Elle tire d’un côté dès que je freine.', 'Le frein avant reste collé, je dois pousser fort pour la sortir du garage.'], 'Ça sent le chaud après un trajet, et une roue est brûlante.', 'J’ai l’impression de rouler avec un frein serré : elle n’avance plus en roue libre.'],
    insp: { ok: 'Pistons libres, coulisseaux graissés, la roue tourne sans retenue.', watch: 'Cache-poussière un peu craquelé, pistons encore libres.', bad: 'Un piston grippé dans son logement, cache-poussière déchiré : roue levée, elle tourne dur et la plaquette lèche le disque en permanence.' },
    road: { brake: ['Elle tire franchement d’un côté au freinage.', 'Le frein ne relâche pas franchement : la moto reste retenue après le freinage.'], cruise: 'Odeur de garniture chaude en roulant, comme si un frein restait serré.' },
    why: 'Étrier grippé : un piston ne recule plus, la plaquette frotte en permanence et le freinage n’est plus équilibré. Roue qui tourne dur, odeur de chaud… les plaquettes et les disques, eux, n’y étaient pour rien.'
  },
  {
    id: 'pneus', sys: 'chassis', name: 'Pneus', act: 'Regonfler', price: 0, lvl: 1, cat: 'ride',
    say: [['Elle tire à droite et la direction est lourde.', 'Elle est lourde à mettre sur l’angle et elle élargit en virage.'], 'La direction est devenue floue et pâteuse.'],
    insp: { ok: 'Pressions conformes, ni hernie ni coupure.', watch: 'Gommes à mi-usure, pressions conformes.', bad: ['Avant droit à 1,1 bar pour 2,3 préconisés. Pas de clou : juste jamais regonflé.', 'Pneu avant à 1,2 bar pour 2,5 préconisés. Pas de clou : juste jamais regonflé.'] },
    road: { cruise: ['Elle tire nettement à droite et la direction est lourde.', 'Direction lourde, la moto rechigne à s’inscrire en courbe.'] },
    why: 'Un pneu sous-gonflé, tout simplement. Un coup de manomètre et un peu d’air : c’est gratuit, et le client s’en souviendra.'
  },
  {
    id: 'amortisseurs', sys: 'chassis', name: ['Amortisseurs', 'Joints spi de fourche'], price: v => isAuto(v) ? 180 : 45, lvl: 1, cat: 'ride',
    say: ['Elle rebondit comme un bateau sur la moindre bosse.', 'Sur les dos-d’âne, ça n’arrête plus de pomper.', 'Elle se dandine longtemps après chaque bosse.'],
    insp: { ok: ['Tiges sèches, la caisse se stabilise en un mouvement.', 'Tubes de fourche secs et brillants.'], bad: ['Amortisseur arrière gras d’huile sur toute sa hauteur.', 'Anneau d’huile sur un tube de fourche, coulure jusqu’à l’étrier.'] },
    road: { bump: 'Après la bosse, elle rebondit trois fois avant de se stabiliser.' },
    why: 'L’huile d’amortissement a fui : plus rien ne freine le ressort, qui rebondit librement. La trace d’huile se voyait à l’inspection.'
  },
  {
    id: 'direction', sys: 'chassis', name: ['Rotule de direction', 'Roulements de direction'], price: v => isAuto(v) ? 45 : 65, lvl: 1, cat: 'ride',
    say: [['Il y a du jeu dans le volant, et ça claque à l’avant sur les pavés.', 'Le guidon a un point dur au milieu, elle ne tient plus sa ligne.'], ['La direction est devenue imprécise, je corrige sans arrêt.', 'Ça fait « clonk » dans le guidon sur les raccords de bitume.'], 'Elle ne va plus droit toute seule, il faut la tenir en permanence.'],
    insp: { ok: ['Rotules sans jeu, soufflets intacts.', 'Colonne libre et sans jeu : le guidon tombe tout seul d’un côté à l’autre.'], watch: ['Soufflet de rotule un peu craquelé, pas de jeu.', 'Graisse un peu sèche, pas de point dur.'], bad: ['Roue secouée à la main : jeu net dans la rotule, soufflet éclaté.', 'Roue avant levée : cran marqué au milieu de la course du guidon, et du jeu en tirant sur la fourche.'] },
    road: { bump: ['Claquement sec dans le train avant au passage de la bosse.', 'Un « clonk » dans la colonne de direction au passage de la bosse.'], uturn: ['Du jeu dans le volant en manœuvre, la direction est floue.', 'Point dur au milieu en braquant le guidon.'] },
    why: ['Rotule de direction usée : du jeu entre le volant et la roue, direction floue et claquements sur les bosses. Roue secouée à la main, le jeu se sentait.', 'Roulements de direction marqués : un cran au point milieu empêche la moto de tenir sa ligne, et ça cogne sur les bosses. Roue levée, le point dur se sentait.']
  },
  {
    id: 'equilibrage', sys: 'chassis', name: 'Équilibrage des roues', act: 'Équilibrer', price: 20, lvl: 1, cat: 'ride',
    say: [['Le volant tremble vers 110, et ça passe quand je ralentis.', 'Le guidon frétille vers 110, et ça passe quand je ralentis.'], 'Ça vibre sur voie rapide, mais jamais en ville.', ['Depuis peu, tout le tableau de bord vibre à vitesse stabilisée.', 'Depuis peu, j’ai des fourmis dans les mains sur la nationale.']],
    insp: { ok: 'Masselottes en place sur toutes les jantes.', bad: 'Marque de colle toute propre sur la jante avant : une masselotte d’équilibrage est partie.' },
    road: { cruise: ['Vibrations dans le volant à vitesse stabilisée, qui disparaissent en ralentissant.', 'Guidon qui frétille à vitesse stabilisée, puis se calme en ralentissant.'] },
    why: 'Roue déséquilibrée : elle se met à sautiller à partir d’une certaine vitesse. Ça vibre en roulant et non en freinant, ce qui écarte les disques ; et ça ne gronde pas, ce qui écarte le roulement.'
  },
  {
    id: 'geometrie', sys: 'chassis', name: 'Géométrie du train avant', act: 'Régler le parallélisme', price: 60, lvl: 1, cat: 'ride', only: isAuto,
    say: ['Le volant est de travers quand je roule tout droit.', 'Elle mange ses pneus avant, et elle se promène sur la route.', 'Depuis peu, elle dérive doucement d’un côté si je lâche le volant.'],
    insp: { ok: 'Usure des pneus avant régulière, volant bien centré.', bad: 'Pneus avant usés en biseau sur le bord intérieur, volant décalé d’une dizaine de degrés : le parallélisme est déréglé.' },
    road: { cruise: 'Volant de travers en ligne droite, et la voiture dérive doucement d’un côté.', uturn: 'En braquant à fond, les pneus avant ripent et crissent sur le bitume.' },
    why: 'Parallélisme déréglé : les roues avant ne sont plus alignées. Volant de travers, dérive en ligne droite et pneus usés en biseau. Les pressions, elles, étaient bonnes.'
  },
  {
    id: 'roulement', sys: 'chassis', name: 'Roulement de roue', price: 60, lvl: 1, cat: 'noise',
    say: ['Un bourdonnement qui augmente avec la vitesse.', 'Ça gronde à partir de 70, de plus en plus fort.', 'Un ronflement sourd en roulant, qui ne change pas quand je débraye.'],
    insp: { ok: 'Roues levées : rotation silencieuse, aucun jeu.', bad: 'Roue levée : jeu sensible en la secouant, et ça gronde quand on la fait tourner.' },
    road: { cruise: 'Bourdonnement sourd qui monte avec la vitesse, même en roue libre.' },
    why: 'Roulement de roue usé : le bruit suit la vitesse et non le régime moteur. Roue levée, le jeu se sentait à la main.'
  }
];

const OBD_TEXT = {
  P0300: 'Ratés d’allumage aléatoires',
  P0171: 'Mélange trop pauvre',
  P0172: 'Mélange trop riche',
  P0130: 'Sonde à oxygène : signal incohérent',
  P0101: 'Mesure d’air à l’admission : signal incohérent',
  P0402: 'Recirculation des gaz d’échappement : débit excessif',
  P0299: 'Pression de suralimentation insuffisante',
  P0420: 'Efficacité du catalyseur sous le seuil',
  P0562: 'Tension du système trop basse',
  P0217: 'Surchauffe moteur enregistrée'
};

const MANUAL = `
<h3>Le principe</h3>
<p>Un client décrit sa panne, souvent mal. À vous de trouver la ou les pièces en cause, de les réparer, puis de rendre le véhicule. Rien ne presse : prenez le temps de recouper les indices.</p>
<p>Chaque dossier rapporte jusqu’à trois étoiles : <b>réparé</b>, <b>sans pièce inutile</b> (une pièce saine remplacée reste à votre charge), et <b>flair</b> (bon du premier coup, sans multiplier les contrôles).</p>

<h3>Les outils</h3>
<dl>
<dt>Inspection</dt><dd>Cliquez sur une zone du véhicule (roues, échappement, capot ou moteur…) puis contrôlez pièce par pièce. Certaines pannes sautent aux yeux, d’autres ne se voient pas du tout. Thermostat et ventilateur ne parlent que moteur chaud.</dd>
<dt>Démarrer le moteur</dt><dd>Mise en route sur place, au point mort : écoutez le démarreur, laissez tourner au ralenti, donnez des coups de gaz, surveillez voyants et température. Ne compte que pour un contrôle par dossier. À vide, les pannes qui n’apparaissent qu’en charge restent muettes : il faut alors la route ou le banc.</dd>
<dt>Essai routier</dt><dd>Provoquez chaque situation : ralenti, accélération, haut régime, vitesse stabilisée, freinage, bosse, demi-tour. Surveillez l’aiguille de température et les voyants.</dd>
<dt>Banc de puissance</dt><dd>Compare la courbe mesurée à celle du constructeur, et affiche la richesse (AFR). La <i>forme</i> de l’écart compte plus que le chiffre.</dd>
<dt>Multimètre</dt><dd>Batterie au repos, pendant le démarrage, moteur tournant, et résistance des bobines.</dd>
<dt>Valise, manomètre, compressiomètre</dt><dd>À acheter avec vos gains. Ils ouvrent l’accès à des pannes plus retorses.</dd>
</dl>

<h3>Les clients</h3>
<p>Chaque client raconte sa panne à sa façon, et vous apprendrez à les connaître :</p>
<dl>
<dt>Les précis</dt><dd>Ils décrivent le symptôme et ajoutent souvent une circonstance : un hivernage, un chemin de terre, un plein douteux. Ce détail est toujours vrai, et il met sur la voie.</dd>
<dt>Les flous</dt><dd>« Elle fait un bruit. » Il faudra tout découvrir vous-même : commencez par un essai.</dd>
<dt>Les sûrs d’eux</dt><dd>Ils arrivent avec leur diagnostic. Il est faux le plus souvent… mais pas toujours.</dd>
<dt>Les bricoleurs</dt><dd>Ils ont déjà remplacé une pièce eux-mêmes. Celle-là est neuve : inutile d’y revenir.</dd>
<dt>Les messagers</dt><dd>Le véhicule n’est pas le leur, et le message a perdu des détails en route.</dd>
</dl>
<p>Une même panne n’a pas toujours la même histoire : la cause exacte est donnée au bilan, et le compteur de la salle d’attente tient le compte des cas différents que vous avez résolus.</p>

<h3>Les raretés</h3>
<p>De temps en temps, un client amène une mécanique moins courante. La méthode ne change pas, mais quelques détails oui :</p>
<dl>
<dt>Moteur à plat (boxer)</dt><dd>Cylindres couchés face à face. Sonorité saccadée sur le quatre-cylindres turbo, ronde sur le bicylindre.</dd>
<dt>V8, V4, trois et six cylindres</dt><dd>Plus ou moins de cylindres, donc plus ou moins de bobines et de compressions à mesurer. Un cylindre absent s’entend moins sur un V8 que sur un bicylindre : fiez-vous aux mesures.</dd>
<dt>Rotatif</dt><dd>Pas de cylindres ni de joint de culasse, mais deux rotors : les mesures se lisent rotor par rotor.</dd>
<dt>Deux-temps</dt><dd>Pas de vidange : l’huile, dans un réservoir séparé, se consomme avec l’essence. Surveillez son niveau.</dd>
<dt>Moteur arrière, propulsion</dt><dd>Sur la sportive à moteur arrière, le capot moteur est derrière. Une propulsion n’a pas de cardans aux roues avant.</dd>
<dt>Transmission par arbre</dt><dd>La moto à arbre et cardan n’a pas de chaîne à contrôler.</dd>
</dl>

<h3>Tendez l’oreille</h3>
<p>En essai comme au banc, le son en dit long. Un moteur qui boite en permanence a perdu un cylindre ; des ratés qui n’arrivent qu’en charge viennent plutôt de l’étincelle ou de l’essence. Un bruit qui suit la <i>vitesse</i> et non le régime vient des roues, pas du moteur. Un souffle d’air à l’accélération trahit une fuite de suralimentation, et un démarreur qui doit insister, une essence qui tarde à arriver.</p>
<p>D’autres bruits ont leur signature. Un sifflement gaz fermés, qui disparaît dès qu’on accélère : de l’air entre là où il ne devrait pas. Un couinement aigu au démarrage et à chaque remise des gaz : une courroie patine. Un « pof-pof » régulier à l’échappement : un cylindre souffle au lieu de pousser. Des claquements secs en pleine charge : l’étincelle part ailleurs que dans la bougie. Un « clong » à chaque fois qu’on ouvre ou qu’on lâche les gaz : le moteur n’est plus tenu.</p>
<p>Côté roues : un frottement cadencé qui dure même sans freiner, c’est un frein qui ne relâche pas ; un tremblement qui n’apparaît qu’à vitesse soutenue, une roue ; un claquement sur la bosse ou en braquant, la direction.</p>
<p>Le son peut se couper en haut de l’écran : tout ce qui s’entend est aussi noté dans le carnet.</p>

<h3>Lire le banc de puissance</h3>
<table>
<tr><th>Ce que montre la courbe</th><th>Ce que ça suggère</th></tr>
<tr><td>Perte qui se creuse en haut, AFR riche (bas)</td><td>Le moteur manque d’air</td></tr>
<tr><td>Chute brutale tout en haut, AFR pauvre en haut seulement</td><td>Le débit d’essence ne suit pas en charge</td></tr>
<tr><td>Perte dès les mi-régimes, AFR pauvre partout</td><td>Pression d’essence trop basse en permanence</td></tr>
<tr><td>Creux à bas régime, AFR pauvre en bas seulement</td><td>Dosage du carburant encrassé</td></tr>
<tr><td>AFR pauvre en bas seulement, sans creux, ralenti trop haut</td><td>De l’air entre sans être dosé</td></tr>
<tr><td>Creux à bas régime, AFR normal</td><td>Des gaz d’échappement reviennent à l’admission</td></tr>
<tr><td>Perte dès les mi-régimes, AFR pauvre partout, pression d’essence bonne</td><td>La mesure d’air est faussée</td></tr>
<tr><td>AFR riche sur toute la plage</td><td>Le calculateur enrichit à tort</td></tr>
<tr><td>Étranglement en haut, AFR normal</td><td>Les gaz d’échappement ne sortent plus</td></tr>
<tr><td>Dents de scie</td><td>Ratés d’allumage</td></tr>
<tr><td>Perte régulière sur toute la plage</td><td>Un cylindre absent, ou compression en baisse</td></tr>
<tr><td>Couple raboté en plateau</td><td>La transmission patine</td></tr>
</table>

<h3>Valeurs de référence</h3>
<table>
<tr><th>Mesure</th><th>Normal</th><th>À savoir</th></tr>
<tr><td>Batterie au repos</td><td>12,4 V et plus</td><td>Basse : batterie fatiguée… ou jamais rechargée.</td></tr>
<tr><td>Pendant le démarrage</td><td>9,6 V et plus</td><td>S’écroule : batterie morte. Ne bouge pas : le démarreur ne tire rien.</td></tr>
<tr><td>Moteur tournant</td><td>13,8 à 14,6 V</td><td>Autour de 12 V : la batterie n’est pas rechargée.</td></tr>
<tr><td>Bobine</td><td>10 à 15 kΩ</td><td>Infini : bobine coupée.</td></tr>
<tr><td>Compression</td><td>11 à 13 bar</td><td>Deux cylindres voisins faibles : joint de culasse. Un seul, très bas : soupape.</td></tr>
<tr><td>Pression d’essence</td><td>3,0 bar (injection), 0,30 bar (carburateur)</td><td>Basse au ralenti : pompe. Bonne au ralenti mais s’effondre en charge : filtre.</td></tr>
<tr><td>Richesse plein gaz (AFR)</td><td>12,5 à 13,5</td><td>Plus bas : trop riche. Plus haut : trop pauvre.</td></tr>
</table>

<h3>Les bougies parlent</h3>
<p>Noisette : tout va bien. Noires de suie : mélange trop riche. Blanches : mélange trop pauvre. Une seule mouillée : son cylindre n’allume pas. Une seule lavée à blanc : de l’eau entre dans le cylindre.</p>

<h3>Quand ça chauffe</h3>
<p>Partout et tout le temps : manque de liquide (ou pire). Surtout en roulant : le liquide ne circule pas, ou l’air ne traverse plus le radiateur. Seulement à l’arrêt : le radiateur n’est plus ventilé.</p>

<h3>Attention aux fausses pistes</h3>
<p>Une pièce « à surveiller » n’est pas en panne. Un client sûr de lui n’a pas forcément raison. Et un symptôme peut n’être que la conséquence d’une autre panne : des bougies noires ne sont pas forcément des bougies mortes.</p>
`;
