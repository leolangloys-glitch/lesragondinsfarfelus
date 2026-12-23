// La légende des Ragondins Farfelus, à lire dans le grimoire du cabinet.
// C'est un conte (texte original, PROVISOIRE : à relire par l'équipe).
// Le décor est réel (Domaine de Briquemault, au bord du Loing, attesté dès
// 1240, deux tours rondes sans toit, mur à arcades, douves, manoir, Orangerie
// de Cristal, théâtre de verdure, cascade, parc ; nouveauté 2027 : château
// fort illuminé et scène sur pilotis) ; tout le reste est de la magie.

export interface Chapitre {
  numero: string;
  titre: string;
  /** Paragraphes ; la première lettre du premier devient une lettrine. Moins de 50 mots par page. */
  texte: string[];
  /** Une phrase du chapitre, telle quelle, pour l'image à partager */
  citation: string;
  /** Quelle enluminure (1 à 6, voir `Vignette.astro`) */
  vignette: number;
}

export const chapitres: Chapitre[] = [
  {
    numero: "I",
    titre: "Le domaine qui ronfle",
    vignette: 1,
    citation: "Il dort presque toute l'année. Et il ronfle.",
    texte: [
      "Au bord du Loing dort un très vieux domaine : deux tours rondes sans toit, un mur à arcades, des douves. Il dort presque toute l'année. Et il ronfle. Fin mai, il se passe quelque chose. Les grenouilles sont au courant, mais elles ne disent rien.",
    ],
  },
  {
    numero: "II",
    titre: "Les gardiens moustachus",
    vignette: 2,
    citation: "Officiellement, ils ne font rien. Officieusement, ils gardent le domaine.",
    texte: [
      "Dans les douves vivent les ragondins. Officiellement, ils ne font rien. Officieusement, ils gardent le domaine, rangent les reflets de la lune et comptent les étoiles tombées dans l'eau. On ne les voit jamais en entier : une moustache par-ci, deux yeux par-là. Timides ? Non. Farfelus.",
    ],
  },
  {
    numero: "III",
    titre: "Le miroir chatouilleux",
    vignette: 3,
    citation: "Le miroir ondule comme l'eau, et qui le touche passe de l'autre côté.",
    texte: [
      "Leur trésor ? Un miroir doré, caché entre deux mondes. Fin mai, les ragondins le lustrent avec leurs moustaches (efficace, mais ça chatouille). Alors le miroir ondule comme l'eau, et qui le touche passe de l'autre côté. Vous l'avez fait en entrant sur ce site. Regardez vos doigts : un peu d'or ?",
    ],
  },
  {
    numero: "IV",
    titre: "Le grand réveil",
    vignette: 5,
    citation: "Les ragondins ont déjà réservé : premier rang, dans l'eau.",
    texte: [
      "De l'autre côté, la musique rencontre l'illusion : les guitares font danser les arbres, les magiciens font disparaître les montres. En 2027, le château fort s'illumine et une scène sur pilotis surgit des douves. Rendez-vous les 28, 29 et 30 mai. Les ragondins ont déjà réservé : premier rang, dans l'eau.",
    ],
  },
];
