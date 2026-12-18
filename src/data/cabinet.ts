// Le cabinet de curiosités des Ragondins Farfelus : une pièce cachée derrière
// le miroir, où chaque objet ouvre une expérience (magie, musique, légende,
// boutique, quiz). Textes provisoires : à relire par l'équipe.

export interface Curiosite {
  /** Adresse : /cabinet/<slug>/ */
  slug: string;
  /** Nom de l'objet (plaque de laiton) */
  nom: string;
  /** Ce qu'on y fait, en quelques mots (sous la plaque) */
  etiquette: string;
  /** Une phrase qui donne envie (cartes, liens) */
  accroche: string;
  /** Surtitre de la page (mots-clés) */
  surtitre: string;
  /** Titre de l'onglet et de Google (sans le nom du festival) */
  titreSeo: string;
  /** Description pour Google et les partages (≤ 155 caractères) */
  description: string;
  /** Numéro de la vitrine (chiffres romains) */
  numero: string;
}

export const curiosites: Curiosite[] = [
  {
    slug: "platine",
    nom: "La platine enchantée",
    etiquette: "Composez votre morceau",
    accroche: "Guitares, piano, batterie : touchez les cases, la platine joue votre morceau rock, pop ou électro.",
    surtitre: "Boîte à rythmes en ligne",
    titreSeo: "Platine en ligne : rock, pop ou électro",
    description:
      "Guitares, basse, piano, batterie : composez votre boucle rock, pop ou électro et partagez-la. Le cabinet de curiosités des Ragondins Farfelus.",
    numero: "I",
  },
  {
    slug: "boutique",
    // Vitrine II depuis le 18/12/2026 (Léo : la boutique plus en avant, un nom
    // qui donne envie de cliquer ; l'adresse /cabinet/boutique/ ne change pas)
    nom: "Les trésors interdits",
    etiquette: "La boutique du festival",
    accroche: "T-shirts, tote bag, affiche : les trésors du festival dorment sous un voile. Interdit d'y toucher… enfin, juste un peu.",
    surtitre: "La boutique du festival",
    titreSeo: "Boutique : t-shirts du festival",
    description:
      "Les trésors interdits des Ragondins Farfelus : la boutique du festival en avant-première. T-shirts, tote bag, affiche… encore sous le voile.",
    numero: "II",
  },
  {
    slug: "quel-festivalier-es-tu",
    nom: "Le miroir de poche",
    etiquette: "Quel festivalier es-tu ?",
    accroche: "Sept questions, un miroir qui ne ment jamais (enfin, presque), et votre portrait à partager.",
    surtitre: "Le quiz du festival",
    titreSeo: "Quiz : quel festivalier farfelu es-tu ?",
    description:
      "Le quiz du festival Les Ragondins Farfelus : sept questions pour savoir quel festivalier vous êtes, seul ou entre amis, et une image à partager.",
    numero: "III",
  },
  {
    slug: "boule-de-cristal",
    nom: "La boule de cristal",
    etiquette: "Votre horoscope du jour",
    accroche: "Donnez votre signe : la boule lit votre avenir. Il change chaque jour, jusqu'au festival.",
    surtitre: "L'horoscope de la voyante",
    titreSeo: "Horoscope du jour : la boule de cristal",
    description:
      "Choisissez votre signe : la boule de cristal des Ragondins Farfelus lit votre horoscope du jour (rencontres, musique, magie) et votre avenir au festival.",
    numero: "IV",
  },
  {
    slug: "legende",
    nom: "Le grimoire",
    etiquette: "La légende des Ragondins",
    accroche: "Pourquoi un monde s'éveille-t-il une fois par an au bord du Loing ?",
    surtitre: "La légende du festival",
    titreSeo: "La légende du festival : le grimoire",
    description:
      "Le monde qui s'éveille une fois par an au Domaine de Briquemault : la légende du festival de musique et de magie, à lire dans le grimoire.",
    numero: "V",
  },
  {
    slug: "tour-de-cartes",
    nom: "La prédiction scellée",
    etiquette: "Un tour de cartes",
    accroche: "Posez le doigt sur une carte, promenez-vous où vous voulez : la prédiction vous attend au bout.",
    surtitre: "Tour de cartes en ligne",
    titreSeo: "Tour de cartes en ligne : la prédiction",
    description:
      "Un tour de magie en ligne : posez le doigt sur une carte, promenez-vous, les cartes disparaissent vague après vague jusqu'à la prédiction scellée. Gratuit.",
    numero: "VI",
  },
];

export const trouverCuriosite = (slug: string) => {
  const c = curiosites.find((x) => x.slug === slug);
  if (!c) throw new Error(`Curiosité inconnue : ${slug}`);
  return c;
};

/** Clé du navigateur où l'on retient les curiosités découvertes (confort du visiteur) */
export const CLE_DECOUVERTES = "ragondins-cabinet-decouvertes";
