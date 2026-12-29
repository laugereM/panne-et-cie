'use strict';
/* Panne & Cie — les dossiers : personnages, causes des pannes et fabrication des plaintes.
   Un « cas » = un véhicule × une pièce en panne × une cause. Le personnage décide ensuite
   de ce que le joueur en apprend : beaucoup, peu, ou de travers. */

/* d = niveau de détail : 3 précis (symptôme + circonstance), 2 normal, 1 flou.
   q = travers : 'bavard' (digressions), 'faux' (diagnostic maison, souvent faux),
       'brico' (a déjà remplacé une pièce saine), 'tiers' (le véhicule n'est pas le sien).
   veh = ne vient qu'avec ce type de véhicule. Textes [auto, moto] acceptés.
   use = 'daily' (roule tous les jours) ou 'rare' (sort peu) : voir les causes. */
const PERSONAS = [
  { n: 'Mme Ferrand', who: 'Ingénieure, note tout dans un carnet', d: 3, open: ['J’ai tout noté.', 'Je vous ai fait un relevé.'], close: ['Je peux vous donner les dates si besoin.', 'Tout est dans le carnet.'] },
  { n: 'M. Kowalski', use: 'daily', who: 'Taxi à la retraite, quarante ans de volant', d: 3, veh: 'auto', open: ['Quarante ans de taxi : je sais quand une voiture ne va pas.', 'Écoutez-moi bien.'], close: ['Je ne me trompe pas souvent.'] },
  { n: 'Inès', who: 'Étudiante, n’y connaît rien et l’assume', d: 1, open: ['Je n’y connais rien, pardon d’avance.', 'Alors, comment dire…'], close: ['Désolée, c’est tout ce que j’ai.', 'Voilà voilà.'] },
  { n: 'Le père Maurice', who: 'Agriculteur, pas causant', d: 1, open: ['Bon.', 'Bonjour.'], close: ['Vous verrez bien.', 'Je repasse ce soir.'] },
  { n: 'Mme Diallo', who: 'Infirmière, sort de garde de nuit', d: 2, open: ['Je sors de garde, je fais court.', 'Vite fait, je tombe de sommeil.'], close: ['Je vous laisse les clés.'] },
  { n: 'Bastien', use: 'daily', who: 'Livreur, vit sur sa moto', d: 2, veh: 'moto', open: ['J’en ai besoin pour bosser.', 'Salut chef.'], close: ['Si ça peut être prêt vite…', 'Je repasse entre deux livraisons.'] },
  { n: 'M. Nguyen', who: 'Comptable, précis au centime', d: 3, open: ['Je vais être précis.', 'Dans l’ordre.'], close: ['Vous avez tout.', 'Je crois n’avoir rien oublié.'] },
  { n: 'Jeanne', who: 'Institutrice à la retraite, très bavarde', d: 2, q: 'bavard', open: ['Ah, vous voilà !', 'Bonjour, bonjour !'], bla: ['Ma voisine a exactement la même, en bleu, et elle n’a jamais eu de souci.', 'Remarquez, mon mari disait toujours qu’il fallait écouter sa mécanique.', 'Je vous ai apporté des madeleines, au fait.', 'J’ai eu toute une classe de futurs garagistes, vous savez.'], close: ['Enfin, je parle, je parle…', 'Mais je vous retiens.'] },
  { n: 'Tonton Gilles', who: 'A un avis sur tout, rarement le bon', d: 2, q: 'faux', open: ['Écoutez, je vais vous faire gagner du temps.', 'J’en ai vu d’autres.'], faux: ['Pas la peine de chercher : c’est {x}.', 'Je vous le dis, moi : c’est {x}.'], close: ['J’ai l’œil, vous verrez.'] },
  { n: 'Mme Lopez', who: 'Amène le véhicule de son mari', d: 1, q: 'tiers', rel: ['C’est la voiture de mon mari. Il m’a laissé un mot :', 'C’est la moto de mon mari. Il m’a laissé un mot :'], close: ['Je n’en sais pas plus.', 'Appelez-le si besoin, moi je n’y touche pas.'] },
  { n: 'Karim', who: 'Bricoleur du dimanche, a déjà mis les mains dedans', d: 2, q: 'brico', open: ['J’ai essayé de me débrouiller seul.', 'Bon, j’avoue, j’ai bricolé.'], brico: ['J’ai déjà remplacé {x} moi-même, sans résultat.', 'Inutile de regarder {x} : c’est tout neuf, posé par mes soins.'], close: ['Là, je sèche.'] },
  { n: 'Mlle Besson', use: 'daily', who: 'Motarde depuis vingt ans', d: 3, veh: 'moto', open: ['Je la connais par cœur, cette moto.', 'Je roule tous les jours, alors je le sens tout de suite.'], close: ['Je vous fais confiance pour le reste.'] },
  { n: 'M. Okafor', use: 'daily', who: 'Représentant, 60 000 km par an', d: 2, veh: 'auto', open: ['Je vis dans cette voiture.', 'Entre deux rendez-vous, je vous explique.'], close: ['Je repars en tournée dès que possible.'] },
  { n: 'Suzanne', use: 'rare', who: '89 ans, ne sort que le jeudi', d: 1, veh: 'auto', open: ['Je ne sais pas vous expliquer.', 'Je ne m’en sers que pour le marché.'], close: ['Vous êtes bien aimable.', 'Mon mari, lui, aurait su.'] },
  { n: 'Le facteur', use: 'daily', who: 'Tournée à finir, toujours pressé', d: 2, open: ['Je n’ai que deux minutes.', 'Vite, j’ai du courrier qui attend.'], close: ['Je file.', 'Je repasse après la tournée.'] },
  { n: 'Éloïse', who: 'Journaliste, rédige des essais', d: 3, open: ['Je vous le décris comme dans un article.', 'Pour une fois que c’est moi qui suis en panne…'], close: ['Je citerai votre garage dans mon papier.'] },
  { n: 'M. Morel', use: 'rare', who: 'Collectionneur d’anciennes', d: 3, veh: v => v.year < 1996, open: ['Une mécanique pareille, ça se respecte.', 'Je la bichonne, et pourtant.'], close: ['Prenez-en soin.', 'Pas une rayure, s’il vous plaît.'] },
  { n: 'Camille', who: 'Vient de l’acheter d’occasion', d: 1, open: ['Je l’ai depuis une semaine.', 'Je viens de l’acheter, je ne sais pas ce qui est normal.'], close: ['Le vendeur m’a juré qu’elle était impeccable.', 'J’espère que je ne me suis pas fait avoir.'] },
  { n: 'Yanis', who: 'A lu trois forums, sûr de son diagnostic', d: 2, q: 'faux', open: ['J’ai fait mes recherches.', 'J’ai lu trois forums là-dessus.'], faux: ['D’après le forum, c’est forcément {x}.', 'Tout le monde dit que c’est {x}.'], close: ['Vous pouvez vérifier, mais je suis sûr de moi.'] },
  { n: 'Mme Schmitt', who: 'Avocate, entre deux audiences', d: 2, open: ['Je plaide dans une heure.', 'Allons à l’essentiel.'], close: ['Appelez mon cabinet quand c’est prêt.'] },
  { n: 'Dédé', who: 'Ancien mécano de marine', d: 3, q: 'brico', open: ['Les moteurs, ça me connaît — les gros, surtout.', 'Je vous donne les faits.'], brico: ['J’ai déjà remplacé {x}, et ça n’a rien changé.', 'Ne perdez pas de temps sur {x} : c’est neuf, posé de mes mains.'], close: ['Sur un bateau, j’aurais trouvé.'] },
  { n: 'Capucine', use: 'daily', who: 'Monitrice d’auto-école', d: 3, veh: 'auto', open: ['Mes élèves n’y sont pour rien, cette fois.', 'Je passe huit heures par jour à côté du volant.'], close: ['J’ai une leçon à 14 heures.'] },
  { n: 'Le docteur Vasseur', who: 'Médecin de campagne, parle en symptômes', d: 2, open: ['Je vous décris le tableau clinique.', 'La patiente n’est pas en forme.'], close: ['Votre diagnostic, confrère ?', 'Je vous laisse l’ausculter.'] },
  { n: 'Nono', use: 'daily', who: 'Coursier, ne quitte jamais son casque', d: 1, veh: 'moto', open: ['Chef, y a un souci.', 'Faut que je reparte vite.'], close: ['Vous regardez ça ?', 'J’ai des colis à livrer.'] },
  { n: 'Mme Tanaka', who: 'Pianiste, a l’oreille absolue', d: 3, open: ['Quelque chose sonne faux.', 'Je l’ai entendu dès la première seconde.'], close: ['Une oreille, ça ne se trompe pas.'] },
  { n: 'Le grand Jacques', use: 'rare', who: 'Routier, de passage', d: 2, open: ['Avec mon camion, je saurais. Là, moins.', 'Je ne la prends que le week-end.'], close: ['Je reprends la route mardi.'] },
  { n: 'Mamie Odette', who: 'Tricote en attendant, raconte sa vie', d: 1, q: 'bavard', veh: 'auto', open: ['Asseyez-vous, je vous explique.', 'C’est toute une histoire.'], bla: ['Je revenais de chez ma sœur, celle qui a le chat roux.', 'Il faisait un temps à ne pas mettre un chien dehors, je m’en souviens.', 'Mon petit-fils dit que je devrais la vendre, vous vous rendez compte ?', 'J’avais justement une tarte au four, c’est vous dire.'], close: ['Je vous ai tout dit, je crois.', 'Vous prendrez bien un bonbon ?'] },
  { n: 'Hugo', who: 'Envoyé par son père, n’a écouté qu’à moitié', d: 1, q: 'tiers', rel: ['C’est la voiture de mon père. Il m’a dit, attendez… ah oui :', 'C’est la moto de mon père. Il m’a dit, attendez… ah oui :'], close: ['Enfin, je crois.', 'Il a dit autre chose, mais j’ai oublié.'] },
  { n: 'Mme Petit', use: 'daily', who: 'Maraîchère, fait les marchés à l’aube', d: 2, veh: 'auto', open: ['Il me la faut pour le marché de samedi.', 'Je pars à cinq heures tous les matins.'], close: ['Je vous apporterai des tomates.'] },
  { n: 'Le père Anselme', who: 'Curé de la paroisse', d: 2, open: ['Elle n’a pas encore rendu l’âme, mais presque.', 'Je crains qu’il faille un petit miracle.'], close: ['Je prierai pour elle.', 'Que voulez-vous, elle a beaucoup servi.'] },
  { n: 'Solène', who: 'Pilote de ligne, procède par check-list', d: 3, open: ['Compte rendu d’anomalie.', 'Je vous fais le rapport.'], close: ['Fin du rapport.'] },
  { n: 'M. Lefort', who: 'Sait mieux que vous, d’après lui', d: 2, q: 'faux', open: ['Je vous préviens, je m’y connais.', 'Ne perdons pas de temps.'], faux: ['C’est {x}, évidemment.', 'Regardez {x} et on n’en parle plus.'], close: ['Vous me remercierez.'] },
  { n: 'Gaspard', who: 'Musicien en tournée, la tête ailleurs', d: 1, open: ['Alors, euh…', 'On joue ce soir à deux cents kilomètres.'], close: ['Je n’ai pas trop fait attention, pardon.', 'C’est grave, vous croyez ?'] },
  { n: 'Rosalie', use: 'daily', who: 'Fleuriste, livre ses bouquets avec', d: 2, open: ['Entre deux livraisons, j’ai remarqué quelque chose.', 'Mes fleurs n’aiment pas les pannes.'], close: ['Je vous garde un bouquet.'] },
  { n: 'Le capitaine Brossard', who: 'Pompier, rapport clair et net', d: 3, open: ['Situation.', 'Je vous fais un point rapide.'], close: ['À vous de jouer.'] },
  { n: 'Bernard', who: 'Compte chaque euro', d: 2, q: 'brico', open: ['Je vous préviens, je regarde les prix.', 'J’ai voulu éviter le garage, sans succès.'], brico: ['J’ai déjà remplacé {x} moi-même pour économiser : rien n’y fait.', 'Pas la peine de toucher à {x}, je viens de payer du neuf.'], close: ['Et pas de pièces inutiles, hein.'] },
  { n: 'Mlle Aubry', use: 'daily', who: 'Monitrice de moto-école', d: 3, veh: 'moto', open: ['Mes stagiaires l’ont malmenée, mais là c’est autre chose.', 'Je m’en sers pour les cours de plateau.'], close: ['J’ai un groupe demain matin.'] },
  { n: 'Lucien', use: 'rare', who: 'Vieux motard, machine toujours rutilante', d: 2, veh: 'moto', open: ['Trente ans que je roule, et voilà.', 'Je la sors tous les dimanches.'], close: ['Soignez-la, c’est ma préférée.'] },
  { n: 'Mme Garnier', who: 'Amène le véhicule de sa fille', d: 1, q: 'tiers', rel: ['C’est la voiture de ma fille. Elle m’a envoyé un message :', 'C’est la moto de ma fille. Elle m’a envoyé un message :'], close: ['Les jeunes, ça n’explique rien.'] },
  { n: 'Théo', who: 'Jeune permis, un peu inquiet', d: 2, open: ['Je viens d’avoir le permis, alors je ne suis pas sûr.', 'C’est peut-être moi qui conduis mal, mais…'], close: ['C’est grave ?', 'Mes parents vont me tuer.'] }
];

/* Comment le client nomme une pièce (« c'est … », « j'ai remplacé … ») */
const ART = {
  bougies: 'les bougies', bobine: 'la bobine', faisceau: 'les fils de bougie', filtre_air: 'le filtre à air', filtre_essence: 'le filtre à essence',
  pompe_essence: 'la pompe à essence', injection: v => v.inj ? 'les injecteurs' : 'le carburateur', durite_turbo: 'la durite du turbo',
  prise_air: 'une durite de dépression', cable_gaz: 'le câble de gaz', debitmetre: ['le débitmètre', 'le capteur d’admission'],
  huile: 'l’huile', joint_culasse: 'le joint de culasse', soupape: 'une soupape', support_moteur: 'un support moteur',
  batterie: 'la batterie', charge: ['l’alternateur', 'le régulateur'], demarreur: 'le démarreur', courroie: 'la courroie', sonde_lambda: 'la sonde lambda',
  liquide_refroid: 'le liquide de refroidissement', thermostat: 'le thermostat', ventilateur: 'le ventilateur', radiateur: 'le radiateur',
  echappement: 'l’échappement', catalyseur: 'le catalyseur', egr: 'la vanne EGR', embrayage: 'l’embrayage', kit_chaine: 'le kit chaîne', cardans: 'le cardan',
  plaquettes: 'les plaquettes', disques: 'les disques', liquide_frein: 'le liquide de frein', etrier: 'un étrier',
  pneus: 'les pneus', amortisseurs: ['les amortisseurs', 'la fourche'], direction: ['une rotule de direction', 'les roulements de direction'],
  equilibrage: 'l’équilibrage', geometrie: 'le parallélisme', roulement: 'un roulement de roue'
};

/* Les causes : pour chaque pièce, plusieurs histoires possibles.
   ctx   = la circonstance que le client peut mentionner (toujours vraie)
   cause = l'explication donnée au bilan
   bad   = ce qu'on voit à l'inspection (sinon le texte général de la pièce)
   why   = remplace l'explication générale quand elle ne colle pas
   when  = la cause ne vaut que pour certains véhicules
   use   = 'rest' (véhicule immobilisé) ou 'daily' (usage quotidien) : écarte les clients dont l'usage dit le contraire */
const CAUSES = {
  bougies: [
    { ctx: 'Je ne les ai jamais fait changer, je crois bien.', cause: 'Elles avaient largement dépassé leur échéance.' },
    { use: 'daily', ctx: 'Je ne fais que des trajets de cinq minutes.', cause: 'Des années de petits trajets : elles n’avaient jamais été remplacées, et l’étincelle faiblissait.', bad: 'Électrodes arrondies comme des billes, écartement de 1,2 mm pour 0,7 préconisé.' },
    { ctx: 'Le dernier entretien remonte à l’ancien propriétaire.', cause: 'L’entretien n’avait pas suivi depuis le changement de propriétaire.', bad: 'Électrode de masse amincie de moitié, écartement de 1,4 mm pour 0,8 préconisé.' }
  ],
  bobine: [
    { ctx: 'C’est arrivé d’un coup, en pleine route.', cause: 'Son enroulement s’est coupé net, sans prévenir.' },
    { ctx: 'Je l’avais passée au nettoyeur haute pression la veille.', cause: 'L’eau sous pression s’est infiltrée dans la bobine et l’a mise hors d’usage.' },
    { ctx: 'Au début ça ne le faisait qu’à chaud, maintenant c’est tout le temps.', cause: 'La bobine a d’abord faibli à chaud, puis elle a lâché pour de bon.' }
  ],
  faisceau: [
    { ctx: 'Elle dort dehors, sous les arbres.', cause: 'L’humidité et les années ont rendu les gaines poreuses.' },
    { ctx: 'Je crois que ce sont encore les fils d’origine.', cause: 'D’origine, les fils avaient séché et craquelé.', bad: 'Gaines dures comme du bois, fendillées sur toute la longueur : dans la pénombre, on voit des étincelles sauter vers le moteur.' },
    { ctx: ['Une fouine a logé sous le capot cet hiver.', 'Une souris a passé l’hiver sous la selle.'], cause: 'Un rongeur a entamé les gaines, et la haute tension s’échappe par les morsures.', bad: 'Gaines grignotées par endroits, fil nu visible : dans la pénombre, on voit des étincelles sauter vers le moteur.' }
  ],
  filtre_air: [
    { ctx: 'Elle dort sous un tilleul.', cause: 'Les feuilles et le pollen aspirés jour après jour ont fini par le boucher.' },
    { ctx: 'J’habite au bout d’un chemin de terre.', cause: 'La poussière du chemin l’a colmaté bien avant l’échéance.', bad: 'Complètement colmaté : une couche de poussière ocre tassée dans les plis, on ne voit plus le jour à travers.' },
    { ctx: 'L’entretien, j’avoue, je l’ai sauté deux fois.', cause: 'Deux entretiens sautés : il n’avait jamais été remplacé.', bad: 'Papier gris-noir, gras et tassé : on ne voit plus le jour à travers.' }
  ],
  filtre_essence: [
    { ctx: 'J’avais fait le plein dans une vieille station de campagne juste avant.', cause: 'Un plein douteux a rempli le filtre de dépôts.' },
    { ctx: 'Je roule toujours sur la réserve.', cause: 'À force de rouler sur la réserve, les dépôts du fond du réservoir sont partis dans le filtre.' },
    { use: 'rest', ctx: 'Elle est restée deux ans sans rouler.', cause: 'Deux ans d’immobilisation : la rouille du réservoir a fini dans le filtre.' }
  ],
  pompe_essence: [
    { ctx: 'C’est venu petit à petit, sur plusieurs mois.', cause: 'Usée par les kilomètres, elle a perdu son débit petit à petit.' },
    { ctx: 'C’est pire quand le réservoir est presque vide.', cause: 'Elle a chauffé à force de tourner dans un réservoir presque vide, et ne tient plus sa pression.' },
    { ctx: 'C’est pire par forte chaleur.', cause: 'À chaud, ses charbons usés font mal contact : le débit s’écroule.' }
  ],
  injection: [
    { use: 'rest', ctx: 'Elle est restée immobile tout l’hiver.', cause: v => v.inj ? 'L’essence a verni les injecteurs pendant l’hivernage.' : 'L’essence a séché dans la cuve pendant l’hivernage et bouché les gicleurs.' },
    { ctx: 'Je ne fais que de la ville, jamais plus de dix minutes.', cause: 'À ne faire que de petits trajets, les dépôts se sont accumulés.' },
    { ctx: 'Je prends toujours l’essence la moins chère.', cause: 'Une essence de mauvaise qualité a laissé ses dépôts dans le circuit.' }
  ],
  durite_turbo: [
    { ctx: 'C’est arrivé d’un coup, juste après un dépassement.', cause: 'Elle a cédé sous la pression pendant une forte accélération.' },
    { ctx: 'Un garage a travaillé sous le capot le mois dernier.', cause: 'Mal remise en place après une intervention, elle frottait et a fini par se fendre.', bad: 'Durite d’intercooler usée par frottement contre un support : une fente de trois centimètres, film d’huile autour.' },
    { ctx: 'Ça s’est dégradé petit à petit depuis l’été.', cause: 'Le caoutchouc, cuit par la chaleur du moteur, s’est fissuré peu à peu.', bad: 'Durite d’intercooler durcie et craquelée, fendue près du collier ; film d’huile autour de la fissure.' }
  ],
  prise_air: [
    { ctx: 'Ça date de son dernier passage dans un autre garage.', cause: 'La durite avait été malmenée lors d’un remontage, et elle s’est fendue.' },
    { ctx: 'Le sifflement est apparu avec les grosses chaleurs.', cause: 'Le caoutchouc, cuit par la chaleur, s’est fendu.', bad: 'Une petite durite durcie, fendue dans le coude près de l’admission : en approchant la main, on sent l’air aspiré.' },
    { ctx: 'J’ai changé mon filtre à air moi-même il y a peu.', cause: 'La durite a été accrochée et arrachée pendant le remplacement du filtre à air.', bad: 'Une petite durite arrachée de son piquage, près du boîtier de filtre à air : en approchant la main, on sent l’air aspiré.' }
  ],
  cable_gaz: [
    { ctx: 'Je n’ai jamais graissé quoi que ce soit.', cause: 'Jamais lubrifié, le câble a rouillé dans sa gaine.', bad: 'Câble rouillé et effiloché au barillet, il racle dans sa gaine : la poignée ne revient pas.' },
    { ctx: 'J’ai monté un guidon plus haut moi-même.', cause: 'Avec le nouveau guidon, le câble s’est retrouvé trop court et mal cheminé.', bad: 'Câble tendu comme une corde depuis le changement de guidon, gaine pincée contre la colonne : la poignée ne revient pas.' },
    { ctx: 'Elle a glissé de sa béquille le mois dernier.', cause: 'La chute à l’arrêt a plié la gaine et abîmé le câble.', bad: 'Gaine pliée à angle droit près de la poignée, câble effiloché au barillet : la poignée ne revient pas.' }
  ],
  debitmetre: [
    { ctx: 'J’ai monté un filtre à air « sport » huilé.', cause: 'L’huile du filtre « sport » s’est déposée sur le capteur et a faussé sa mesure.' },
    { ctx: 'C’est venu progressivement, sur des mois.', cause: 'Encrassé par les kilomètres, le capteur lisait de plus en plus bas.' },
    { ctx: 'Ça a commencé après un nettoyage du moteur.', cause: 'Le nettoyage du moteur a envoyé de l’eau dans le capteur.' }
  ],
  huile: [
    { when: v => !v.two, ctx: 'Je n’ai jamais regardé le niveau, je ne sais même pas où est la jauge.', cause: 'Personne ne contrôlait le niveau : le moteur a consommé son huile au fil des mois.' },
    { when: v => !v.two, ctx: 'Je reviens d’un long trajet d’autoroute, à pleine charge.', cause: 'Un long trajet à pleine charge a brûlé le peu d’huile qui restait.', bad: 'Jauge à peine mouillée au bout : niveau très en dessous du mini.' },
    { when: v => !v.two, ctx: 'La dernière vidange date de trois ans.', cause: 'Vidange oubliée depuis trois ans : l’huile restante était usée et bien trop basse.', bad: 'Niveau sous le mini, et le peu d’huile qui reste est noir comme du goudron.' },
    { when: v => v.two, ctx: 'Je mets de l’essence, c’est tout. Il faut autre chose ?', cause: 'Le réservoir d’huile séparé n’avait jamais été complété.' },
    { when: v => v.two, ctx: 'J’ai beaucoup roulé ces derniers temps.', cause: 'L’huile s’est consommée avec les kilomètres, comme prévu, mais personne n’a refait le plein.' }
  ],
  joint_culasse: [
    { ctx: 'Elle a chauffé fort une fois cet été, et j’ai continué à rouler.', cause: 'Une surchauffe ignorée cet été a déformé la culasse et claqué le joint.' },
    { ctx: 'Ça a commencé par un peu de fumée le matin, et ça empire.', cause: 'Le joint, fatigué par l’âge, a fini par céder entre deux chambres.' },
    { ctx: 'Je complète avec de l’eau du robinet depuis des mois.', cause: 'Des mois d’eau du robinet à la place du liquide : la corrosion a rongé le joint.' }
  ],
  soupape: [
    { ctx: 'Elle a beaucoup roulé à fond sur autoroute cet été.', cause: 'Des heures à pleine charge ont grillé une soupape d’échappement.' },
    { ctx: 'Le jeu aux soupapes n’a jamais été contrôlé.', cause: 'Faute de réglage, la soupape ne se fermait plus tout à fait et a brûlé.' },
    { ctx: 'C’est un moteur qui a un sacré kilométrage.', cause: 'Usée, la portée de la soupape n’était plus étanche, et elle a fini par brûler.' }
  ],
  support_moteur: [
    { ctx: 'J’ai tapé un trottoir en me garant.', cause: 'Le choc a déchiré le silentbloc.' },
    { ctx: 'Il y a eu une fuite d’huile de ce côté-là pendant longtemps.', cause: 'L’huile a ramolli le caoutchouc jusqu’à ce qu’il se déchire.', bad: 'Caoutchouc du support gorgé d’huile et déchiré : le moteur bascule de trois centimètres à la main.' },
    { ctx: 'Ça s’est aggravé petit à petit.', cause: 'Le caoutchouc, vieilli, s’est fendu puis déchiré.', bad: 'Caoutchouc du support durci, fendu sur tout le tour : le moteur bascule de trois centimètres à la main.' }
  ],
  batterie: [
    { ctx: 'Cette batterie, je ne l’ai jamais changée.', cause: 'Neuf ans de service : elle était simplement arrivée au bout.' },
    { use: 'rest', ctx: 'Elle a dormi tout l’hiver sans rouler.', cause: 'Un hiver entier sans rouler ni recharger : elle s’est sulfatée.', bad: 'Bornes blanchies de sulfate, indicateur de charge noir : elle a passé l’hiver à plat.' },
    { ctx: 'Il a gelé très fort cette semaine.', cause: 'Déjà faible, elle n’a pas supporté le coup de gel.', bad: 'Bac légèrement bombé, bornes ternes : un élément a rendu l’âme avec le gel.' }
  ],
  charge: [
    { ctx: 'Les phares faiblissent quand je roule de nuit.', cause: 'Le circuit de charge ne débitait plus : la batterie se vidait en roulant.' },
    { ctx: 'Ça a commencé après un gros orage.', cause: ['L’alternateur a pris l’eau et ses diodes ont grillé.', 'Le régulateur a pris l’eau et a grillé.'] },
    { ctx: 'J’ai dépanné un voisin avec des câbles la semaine dernière.', cause: ['Le dépannage aux câbles a grillé les diodes de l’alternateur.', 'Le dépannage aux câbles a grillé le régulateur.'] }
  ],
  demarreur: [
    { ctx: 'Avant, en tapant dessus, ça repartait. Plus maintenant.', cause: 'Les charbons du démarreur étaient usés jusqu’au bout.' },
    { ctx: 'Ça le faisait de temps en temps à chaud, et maintenant tout le temps.', cause: 'Son solénoïde collait à chaud depuis des semaines avant de lâcher.' },
    { ctx: 'J’ai beaucoup insisté au démarreur pendant la vague de froid.', cause: 'À force d’insister pendant le froid, son bobinage a surchauffé.' }
  ],
  courroie: [
    { ctx: 'Elle n’a jamais été changée.', cause: 'Jamais remplacée, elle était craquelée et détendue.' },
    { ctx: 'C’est pire quand il pleut.', cause: 'Lustrée par l’âge, elle patinait dès qu’elle était humide.', bad: 'Courroie brillante comme un miroir sur toute sa largeur, à peine tendue : elle patine sur la poulie.' },
    { ctx: 'Il y a eu une petite fuite de liquide dessus.', cause: 'Un liquide a coulé sur la courroie, qui glissait sur ses poulies.', bad: 'Courroie grasse et brillante, souillée par une ancienne fuite : elle patine sur la poulie.' }
  ],
  sonde_lambda: [
    { ctx: 'Elle a beaucoup de kilomètres, et c’est venu petit à petit.', cause: 'Usée par les kilomètres, la sonde répondait de plus en plus lentement, puis plus du tout.' },
    { ctx: 'Elle consommait un peu d’huile ces derniers temps.', cause: 'Les dépôts d’huile brûlée ont encrassé l’élément sensible de la sonde.' },
    { ctx: 'J’ai mis un additif « miracle » dans le réservoir il y a un mois.', cause: 'L’additif a laissé un dépôt sur la sonde et faussé sa mesure.' }
  ],
  liquide_refroid: [
    { ctx: ['Je n’ai jamais ouvert le capot depuis que je l’ai.', 'Je n’ai jamais regardé les niveaux depuis que je l’ai.'], cause: 'Personne ne contrôlait le niveau : il a baissé tout seul, année après année.' },
    { ctx: 'Il y a parfois une petite flaque dessous, le matin.', cause: 'Un collier de durite desserré laissait perler le liquide, goutte après goutte.', bad: 'Vase d’expansion presque vide, et des traces séchées autour d’un collier de durite desserré.' },
    { ctx: 'Un garage a refait le circuit il y a peu.', cause: 'Le circuit avait été mal purgé : une fois la poche d’air chassée, le niveau s’est effondré.', bad: 'Niveau bien sous le mini : le circuit, refait récemment, n’a jamais été complété après la purge.' }
  ],
  thermostat: [
    { ctx: 'C’est arrivé du jour au lendemain.', cause: 'Sa capsule de cire a lâché : il est resté fermé.' },
    { ctx: 'Le liquide n’a jamais été remplacé.', cause: 'Un liquide jamais renouvelé l’a entartré jusqu’à le bloquer.' },
    { ctx: 'Elle a beaucoup de kilomètres au compteur.', cause: 'Usé par l’âge, il ne s’ouvrait plus.' }
  ],
  ventilateur: [
    { ctx: 'Avant, j’entendais un souffle après l’arrêt du moteur. Plus maintenant.', cause: 'Le moteur électrique du ventilateur a grillé.' },
    { ctx: 'J’ai roulé dans un chemin boueux il y a quinze jours.', cause: 'La boue a bloqué les pales, et le moteur du ventilateur a grillé en forçant.' },
    { ctx: 'Ça ne le fait que depuis les grosses chaleurs.', cause: 'Sollicité sans arrêt pendant la canicule, son moteur a rendu l’âme.' }
  ],
  radiateur: [
    { ctx: 'Je roule beaucoup dans les chemins.', cause: 'La boue des chemins a bouché le faisceau.' },
    { ctx: 'L’été dernier, j’ai traversé un nuage d’insectes sur l’autoroute.', cause: 'Une couche d’insectes et de pollen a colmaté le faisceau.', bad: 'Faisceau tapissé d’insectes et de pollen feutré : l’air ne passe plus.' },
    { ctx: 'Je l’ai nettoyée au jet haute pression, de très près.', cause: 'Le jet haute pression a couché les ailettes : l’air ne traverse plus.', bad: 'Ailettes couchées à plat sur presque toute la surface : l’air ne passe plus.' }
  ],
  echappement: [
    { ctx: 'J’ai accroché un dos-d’âne un peu vite.', cause: 'Le choc a déboîté le raccord.' },
    { ctx: 'Elle dort dehors, au bord de la mer.', cause: 'L’air salin a rongé la bride jusqu’à la faire fuir.', bad: 'Bride rouillée à cœur au raccord, auréole de suie noire tout autour : ça fuit ici.' },
    { ctx: 'Le bruit a grossi petit à petit depuis un mois.', cause: 'Le joint du raccord, cuit par les années, s’est effrité.', bad: 'Joint du raccord effrité, suie noire soufflée sur dix centimètres : ça fuit ici.' }
  ],
  catalyseur: [
    { ctx: 'Elle a eu des ratés pendant des semaines avant ça.', cause: 'Des semaines de ratés ont envoyé de l’essence imbrûlée dans le catalyseur, qui a fondu.' },
    { ctx: 'Elle consomme pas mal d’huile.', cause: 'L’huile brûlée a peu à peu colmaté le nid d’abeille.' },
    { ctx: 'Je ne fais que des petits trajets en ville.', cause: 'Jamais assez chaud en ville, il s’est encrassé jusqu’à se boucher.' }
  ],
  egr: [
    { ctx: 'Je ne fais que de la ville, à petite vitesse.', cause: 'En ville, jamais assez chaude pour se nettoyer, elle s’est calaminée.' },
    { ctx: 'Elle consomme un peu d’huile.', cause: 'Les vapeurs d’huile ont collé le clapet en position ouverte.' },
    { ctx: 'Je roule toujours tout doucement, jamais au-dessus de 2 500 tours.', cause: 'À force de rouler en sous-régime, la suie a bloqué le clapet.' }
  ],
  embrayage: [
    { ctx: ['Je tracte une remorque tous les week-ends.', 'Je roule presque toujours en duo, avec les valises.'], cause: 'Sollicité bien au-delà de l’ordinaire, il s’est usé avant l’heure.' },
    { ctx: ['Je garde souvent le pied posé sur la pédale, par habitude.', 'Je garde toujours deux doigts sur le levier, par habitude.'], cause: 'Une commande jamais relâchée complètement : il patinait un peu en permanence et s’est usé.' },
    { ctx: 'Il est d’origine, avec tous ces kilomètres.', cause: 'D’origine, il était simplement arrivé au bout de sa garniture.' }
  ],
  kit_chaine: [
    { use: 'daily', ctx: 'Je roule tous les jours, même sous la pluie.', cause: 'L’usage quotidien sous la pluie a lessivé la graisse et usé le kit.' },
    { ctx: 'Je ne l’ai jamais graissée. Il faut ?', cause: 'Jamais graissée, la chaîne a rouillé puis grippé.', bad: 'Chaîne rouge de rouille, maillons grippés, flèche de 70 mm et couronne en crochet.' },
    { ctx: 'Je l’ai retendue trois fois ce mois-ci.', cause: 'Une chaîne qu’il faut retendre sans cesse est une chaîne allongée : le kit était mort.', bad: 'Tendeurs en butée, flèche de 65 mm malgré tout, dents de couronne usées en crochet.' }
  ],
  cardans: [
    { ctx: 'J’ai vu de la graisse noire sur l’intérieur de la jante.', cause: 'Le soufflet s’est déchiré, et la graisse est partie avec la force centrifuge.' },
    { ctx: 'Ça a commencé après un hiver sur les routes salées.', cause: 'Le soufflet, craquelé par le froid et le sel, a laissé entrer l’eau.', bad: 'Soufflet craquelé et ouvert côté roue, graisse délavée et sable dans le joint.' },
    { ctx: 'J’ai roulé sur une branche le mois dernier.', cause: 'Une branche a percé le soufflet ; le joint tourne à sec depuis.', bad: 'Soufflet percé net côté roue, graisse projetée en éventail dans le passage de roue.' }
  ],
  plaquettes: [
    { ctx: 'Je ne les ai jamais fait changer.', cause: 'Elles n’avaient jamais été remplacées.' },
    { use: 'daily', ctx: 'Je descends un col tous les jours pour aller travailler.', cause: 'La descente quotidienne les a usées deux fois plus vite que prévu.' },
    { ctx: 'Je fais surtout de la ville, feu rouge après feu rouge.', cause: 'La circulation en ville les a consommées jusqu’au témoin.', bad: 'Garnitures à moins de 1 mm : le témoin d’usure touche le disque à chaque tour.' }
  ],
  disques: [
    { ctx: 'J’ai traversé une grosse flaque juste après une longue descente.', cause: 'Le choc thermique — disques brûlants, eau froide — les a voilés.' },
    { ctx: 'Je freine tard et fort, c’est mon style.', cause: 'Les freinages appuyés à répétition les ont surchauffés jusqu’à les déformer.' },
    { ctx: 'Ça a commencé après un changement de roues.', cause: 'Un serrage inégal de la roue a déformé le disque.', bad: 'Voile de 0,25 mm au comparateur (maxi 0,05), portée des plaquettes irrégulière.', why: 'Disque voilé : la plaquette pousse et relâche à chaque tour de roue, d’où les vibrations au freinage uniquement.' }
  ],
  liquide_frein: [
    { ctx: 'Il n’a jamais été changé, à ma connaissance.', cause: 'Jamais renouvelé, il s’était chargé d’humidité au fil des ans.' },
    { ctx: 'C’est surtout après une longue descente que ça devient mou.', cause: 'Gorgé d’eau, il bouillait dès que les freins chauffaient.' },
    { ctx: 'J’ai changé les plaquettes moi-même le mois dernier.', cause: 'De l’air est entré dans le circuit pendant un bricolage, et la purge n’a jamais été faite.', bad: 'Liquide sombre, niveau bas, et un chapelet de bulles sort à la vis de purge.' }
  ],
  etrier: [
    { use: 'rest', ctx: 'Elle a dormi dehors tout l’hiver.', cause: 'La corrosion a grippé le piston pendant l’hivernage.' },
    { ctx: 'Les routes ont été salées tout l’hiver.', cause: 'Le sel a rongé le piston jusqu’à le bloquer.', bad: 'Piston piqué de rouille et bloqué dans son logement : roue levée, elle tourne dur et la plaquette lèche le disque en permanence.' },
    { use: 'rest', ctx: 'Elle roule très peu, deux fois par mois.', cause: 'À rouler si peu, le piston s’est collé dans son logement.' }
  ],
  pneus: [
    { ctx: 'Je ne regarde jamais les pressions.', cause: 'Jamais contrôlée, la pression est descendue toute seule, mois après mois.' },
    { use: 'rest', ctx: 'Elle est restée garée trois mois.', cause: 'Trois mois d’immobilisation : le pneu s’est dégonflé lentement.' },
    { ctx: 'Il a fait très froid d’un coup.', cause: 'La chute de température a fait baisser une pression déjà limite.', bad: ['Avant droit à 1,3 bar pour 2,3 préconisés. Ni clou ni coupure : il manque juste de l’air.', 'Pneu avant à 1,4 bar pour 2,5 préconisés. Ni clou ni coupure : il manque juste de l’air.'] }
  ],
  amortisseurs: [
    { use: 'daily', ctx: 'Je prends un chemin défoncé tous les jours.', cause: 'Le chemin quotidien a eu raison des joints, et l’huile est partie.' },
    { ctx: ['Elle est souvent chargée jusqu’au toit.', 'Je roule souvent avec des sacoches pleines à craquer.'], cause: 'Toujours en surcharge, l’amortissement a fini par fuir.' },
    { ctx: 'C’est venu après un gros nid-de-poule.', cause: 'Le choc dans le nid-de-poule a abîmé un joint, et l’huile a fui.' }
  ],
  direction: [
    { ctx: 'J’ai pris un nid-de-poule énorme le mois dernier.', cause: 'Le choc a marqué la pièce, et le jeu est apparu.' },
    { ctx: ['Je me gare toujours en montant sur le trottoir.', 'Je la fais un peu cabrer, de temps en temps.'], cause: ['Les montées de trottoir répétées ont donné du jeu à la rotule.', 'Chaque atterrissage de la roue avant a marqué les pistes des roulements.'] },
    { ctx: 'C’est venu doucement, avec les années.', cause: 'L’âge et une graisse desséchée, tout simplement.' }
  ],
  equilibrage: [
    { ctx: 'J’ai tapé une bordure il y a quelques jours.', cause: 'Le choc a fait sauter une masselotte.' },
    { ctx: 'J’ai fait monter des pneus neufs la semaine dernière.', cause: 'L’équilibrage avait été bâclé au montage des pneus.', bad: 'Aucune masselotte sur la roue avant, alors que le pneu vient d’être monté.' },
    { ctx: 'Je passe souvent au lavage haute pression.', cause: 'Le jet haute pression a décollé une masselotte.' }
  ],
  geometrie: [
    { ctx: 'J’ai heurté une bordure dans un rond-point.', cause: 'Le choc contre la bordure a faussé le réglage.' },
    { ctx: 'On m’a changé des pièces de direction il y a peu.', cause: 'Le parallélisme n’avait pas été refait après une intervention sur le train avant.' },
    { ctx: 'J’ai pris un nid-de-poule à pleine vitesse.', cause: 'Le nid-de-poule a déréglé le train avant.' }
  ],
  roulement: [
    { ctx: 'J’ai tapé un trottoir assez fort il y a quelque temps.', cause: 'Le choc contre le trottoir a marqué les pistes du roulement.' },
    { ctx: 'Je la lave souvent au jet haute pression.', cause: 'Le jet haute pression a chassé la graisse du roulement.' },
    { ctx: 'Le bruit est venu très progressivement.', cause: 'Usé par les kilomètres, tout simplement.' }
  ]
};

const MERCI = {
  3: ['Impeccable. Je vous envoie mon beau-frère, il a une épave à vous montrer.', 'Du travail d’orfèvre. Je reviendrai, mais le plus tard possible !', 'Parfait, et sans rien changer d’inutile. Je vous recommande partout.', 'Elle n’a jamais aussi bien marché. Merci !'],
  2: ['Ça roule de nouveau, merci beaucoup !', 'Bon travail. Elle est repartie comme avant.', 'Merci, c’est réglé. Bonne journée !'],
  1: ['Bon, ça remarche… mais la note pique un peu.', 'Ça remarche, c’est l’essentiel. On a un peu tâtonné, non ?', 'Réparée, tant mieux. J’aurais juste aimé que ce soit plus simple.']
};

const CASES = (() => {
  const val = (x, v) => typeof x === 'function' ? x(v) : Array.isArray(x) ? x[v.type === 'auto' ? 0 : 1] : x;
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const partsFor = v => PARTS.filter(p => !p.only || p.only(v));
  const causesFor = (id, v) => (CAUSES[id] || []).map((c, i) => [c, i]).filter(([c]) => !c.when || c.when(v));
  const key = (v, id, i) => `${v.id}:${id}:${i}`;
  const suits = (p, v) => !p.veh || (typeof p.veh === 'function' ? p.veh(v) : p.veh === v.type);
  const AND = [' Et ce n’est pas tout : ', ' Et il y a autre chose : ', ' Ah, et aussi : ', ' Deuxième souci : '];

  /* Nombre de cas distincts : véhicule × pièce × cause */
  const total = VEHICLES.reduce((n, v) => n + partsFor(v).reduce((m, p) => m + causesFor(p.id, v).length, 0), 0);

  /* La cause retenue pour une pièce d'un dossier (ou null pour un ancien dossier) */
  const cause = (j, id) => j.cause && j.cause[id] != null && CAUSES[id] ? CAUSES[id][j.cause[id]] || null : null;

  /* Fabrique l'histoire d'un dossier : qui vient, ce qu'il raconte, et pourquoi c'est en panne.
     faults = pièces en panne ; avoid = clients vus récemment ; book = cas déjà résolus ; easy = premiers dossiers */
  function build({ v, faults, avoid = [], book = {}, easy = false }) {
    let pool = PERSONAS.filter(p => suits(p, v) && (!easy || (p.d > 1 && !p.q)));
    const rested = pool.filter(p => !avoid.includes(p.n));
    if (rested.length) pool = rested;
    const who = pick(pool);

    const chosen = {};
    faults.forEach(p => {
      const all = causesFor(p.id, v);
      if (!all.length) return;
      /* la cause doit rester crédible dans la bouche de ce client */
      const fit = all.filter(([c]) => !(who.use === 'daily' && c.use === 'rest') && !(who.use === 'rare' && c.use === 'daily'));
      const ok = fit.length ? fit : all, unseen = ok.filter(([, i]) => !book[key(v, p.id, i)]);
      chosen[p.id] = pick(unseen.length ? unseen : ok)[1];
    });

    /* pièces saines mais plausibles : même famille de symptôme, sinon même système */
    const others = partsFor(v).filter(p => !faults.includes(p));
    const near = f => {
      const c = others.filter(f);
      const a = c.filter(p => faults.some(q => q.cat === p.cat)), b = c.filter(p => faults.some(q => q.sys === p.sys));
      return a.length ? a : b.length ? b : c;
    };

    const core = faults.map((p, i) => {
      const c = CAUSES[p.id] && CAUSES[p.id][chosen[p.id]];
      const vague = who.d === 1 && !(i === 1 && faults[0].cat === p.cat);
      let t = vague ? pick(VAGUE[p.cat]) : val(pick(p.say), v);
      if (!vague && c && c.ctx && (who.d === 3 || Math.random() < 0.3)) t += ' ' + val(c.ctx, v);
      return t;
    }).join(pick(AND));

    const bits = [], pre = [];
    if (who.q === 'tiers') bits.push(`${val(who.rel, v)} “${core}”`);
    else {
      if (who.open && Math.random() < 0.75) bits.push(val(pick(who.open), v));
      const before = Math.random() < 0.5;   /* la digression arrive avant ou après l'essentiel */
      if (who.q === 'bavard' && before) bits.push(pick(who.bla));
      bits.push(core);
      if (who.q === 'bavard' && !before) bits.push(pick(who.bla));
    }
    if (who.q === 'faux') {
      const x = Math.random() < 0.25 ? faults[0] : pick(near(() => true));
      bits.push(pick(who.faux).replace('{x}', val(ART[x.id], v)));
    }
    if (who.q === 'brico') {
      const c = near(p => !p.act && val(p.price, v) > 0);
      if (c.length) { const x = pick(c); pre.push(x.id); bits.push(pick(who.brico).replace('{x}', val(ART[x.id], v))); }
    }
    if (who.close && Math.random() < 0.5) bits.push(val(pick(who.close), v));
    return { client: who.n, who: who.who, complaint: bits.join(' '), cause: chosen, pre };
  }

  return { build, cause, key, total, causesFor, partsFor };
})();
