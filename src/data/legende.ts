// La légende des Ragondins Farfelus, à lire dans le grimoire du cabinet.
// C'est un conte (texte original, PROVISOIRE : à relire par l'équipe).
// Le décor est réel (Domaine de Briquemault, au bord du Loing, attesté dès
// 1240, deux tours rondes sans toit, mur à arcades, douves, manoir, Orangerie
// de Cristal, théâtre de verdure, cascade, parc ; nouveauté 2027 : château
// fort illuminé et scène sur pilotis) ; tout le reste est de la magie.

export interface Chapitre {
  numero: string;
  titre: string;
  /** Paragraphes ; la première lettre du premier devient une lettrine. */
  texte: string[];
}

export const chapitres: Chapitre[] = [
  {
    numero: "I",
    titre: "Le domaine qui dormait",
    texte: [
      "On raconte qu'au bord du Loing, là où les peupliers chuchotent plus fort que le vent, dort un domaine très ancien. Les parchemins en parlent dès 1240 ; les grenouilles, depuis bien plus longtemps.",
      "Il en reste deux tours rondes qui ont perdu leur toit, un mur de briques percé d'arcades et des douves où l'eau garde tous les secrets. Trois cent soixante-quatre jours par an, tout cela dort profondément. Le trois cent soixante-cinquième… c'est une autre histoire.",
    ],
  },
  {
    numero: "II",
    titre: "Les gardiens des douves",
    texte: [
      "Dans les douves vivent les ragondins. Officiellement, ils ne font rien. Officieusement, ils gardent le domaine : ils comptent les étoiles tombées dans l'eau, rangent les reflets de la lune et vérifient chaque soir que le silence est bien à sa place.",
      "On ne les voit presque jamais. Tout au plus une moustache, deux yeux qui brillent entre les nénuphars, une queue qui file derrière une pierre. Ils sont farfelus, c'est vrai. Mais ce sont eux qui ont la clé.",
    ],
  },
  {
    numero: "III",
    titre: "Le miroir",
    texte: [
      "La clé, justement, n'est pas une clé. C'est un miroir au cadre doré, caché quelque part entre deux mondes. Une fois par an, à la fin du mois de mai, les ragondins le lustrent du bout des moustaches (c'est très efficace, et très chatouilleux).",
      "Le miroir se met alors à onduler comme l'eau des douves, et quiconque le touche passe de l'autre côté. Vous l'avez peut-être déjà fait en entrant sur ce site. Regardez bien vos doigts : il y reste sans doute un peu de poussière d'or.",
    ],
  },
  {
    numero: "IV",
    titre: "La nuit où la musique rencontra l'illusion",
    texte: [
      "De l'autre côté, le domaine s'éveille. L'Orangerie de Cristal s'allume comme une lanterne, le théâtre de verdure s'étire, la cascade se met à fredonner. Puis arrivent les musiciens et les magiciens.",
      "Les premiers font danser les arbres ; les seconds font disparaître les montres, si bien que plus personne ne sait l'heure. Cette nuit-là, une note de guitare se changea en colombe, un chapeau se mit à léviter au rythme des basses et une carte à jouer chanta juste. Depuis, la musique et l'illusion ne se quittent plus.",
    ],
  },
  {
    numero: "V",
    titre: "Le château qui se rallume",
    texte: [
      "Pendant longtemps, les deux tours sont restées dans l'ombre. Elles boudaient un peu, il faut bien le dire.",
      "Alors, pour la prochaine nuit d'éveil, les ragondins ont préparé une surprise : le château fort s'illuminera tout entier, et une scène sur pilotis surgira au-dessus des douves, juste assez haut pour que les musiciens gardent les pieds au sec. Les ragondins, eux, ont réservé les meilleures places : au premier rang, dans l'eau, les moustaches bien peignées.",
    ],
  },
  {
    numero: "VI",
    titre: "Le prochain éveil",
    texte: [
      "Le monde des Ragondins Farfelus se réveillera les 28, 29 et 30 mai 2027. Le vendredi, ce sera l'éveil ; le samedi, la grande nuit ; le dimanche, le grand final, entre amis ou en famille, avant de se rendormir pour un an.",
      "Le miroir attend déjà. Les ragondins aussi, même s'ils font semblant de dormir. Il ne manque plus qu'une chose à cette légende : vous. Car, c'est bien connu, un conte ne devient vrai que lorsqu'on y entre.",
    ],
  },
];
