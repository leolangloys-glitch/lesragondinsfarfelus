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
    slug: "gobelets",
    nom: "Le jeu des gobelets",
    etiquette: "Suivez la balle",
    accroche: "Trois gobelets, une balle, un bonimenteur qui triche. Suivez bien.",
    surtitre: "Jeu de magie en ligne",
    titreSeo: "Jeu des gobelets en ligne : suivez la balle",
    description:
      "Le jeu des gobelets du festival Les Ragondins Farfelus : suivez la balle sous les gobelets… si vous pouvez. Un jeu de magie gratuit, sur téléphone.",
    numero: "I",
  },
  {
    slug: "boule-de-cristal",
    nom: "La boule de cristal",
    etiquette: "Quel Ragondin es-tu ?",
    accroche: "Trois questions, et la boule voit quel Ragondin sommeille en vous.",
    surtitre: "Le test de la voyante",
    titreSeo: "Boule de cristal : quel Ragondin Farfelu es-tu ?",
    description:
      "Trois questions à la boule de cristal, et elle vous dit quel Ragondin Farfelu vous êtes, avec la prophécie de votre week-end au festival.",
    numero: "II",
  },
  {
    slug: "platine",
    nom: "La platine enchantée",
    etiquette: "Composez votre morceau",
    accroche: "Guitares, piano, batterie : touchez les cases, la platine joue votre morceau rock, pop ou électro.",
    surtitre: "Boîte à rythmes en ligne",
    titreSeo: "Platine enchantée : composez votre morceau rock, pop ou électro",
    description:
      "Guitares, basse, piano, batterie : composez votre boucle rock, pop ou électro et partagez-la. Le cabinet de curiosités des Ragondins Farfelus.",
    numero: "III",
  },
  {
    slug: "legende",
    nom: "Le grimoire",
    etiquette: "La légende des Ragondins",
    accroche: "Pourquoi un monde s'éveille-t-il une fois par an au bord du Loing ?",
    surtitre: "La légende du festival",
    titreSeo: "La légende des Ragondins Farfelus",
    description:
      "Le monde qui s'éveille une fois par an au Domaine de Briquemault : la légende du festival de musique et de magie, à lire dans le grimoire.",
    numero: "IV",
  },
  {
    slug: "boutique",
    nom: "La boutique enchantée",
    etiquette: "Les trésors à emporter",
    accroche: "Les trésors du festival dorment sous un voile. Pas touche… enfin, juste un peu.",
    surtitre: "La boutique du festival",
    titreSeo: "Boutique : t-shirts et objets du festival",
    description:
      "La boutique enchantée des Ragondins Farfelus : t-shirts et trésors du festival encore sous le voile. Soyez prévenu de leur dévoilement et de l'ouverture.",
    numero: "V",
  },
  {
    slug: "quel-festivalier-es-tu",
    nom: "Le miroir de poche",
    etiquette: "Quel festivalier es-tu ?",
    accroche: "Sept questions, un miroir qui ne ment jamais (enfin, presque), et votre portrait à partager.",
    surtitre: "Le quiz du festival",
    titreSeo: "Quiz : quel festivalier farfelu es-tu ?",
    description:
      "Le quiz du festival Les Ragondins Farfelus : sept questions pour savoir quel festivalier vous êtes, seul ou entre amis, et une image à partager.",
    numero: "VI",
  },
];

export const trouverCuriosite = (slug: string) => {
  const c = curiosites.find((x) => x.slug === slug);
  if (!c) throw new Error(`Curiosité inconnue : ${slug}`);
  return c;
};

/** Clé du navigateur où l'on retient les curiosités découvertes (confort du visiteur) */
export const CLE_DECOUVERTES = "ragondins-cabinet-decouvertes";
