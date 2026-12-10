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
    slug: "tour-de-cartes",
    nom: "Le jeu de la Dame de cœur",
    etiquette: "Un tour de cartes",
    accroche: "Pensez à une carte. Une seule. Elle va disparaître du jeu.",
    surtitre: "Tour de magie en ligne",
    titreSeo: "Tour de cartes en ligne : la carte qui disparaît",
    description:
      "Un vrai tour de magie à faire sur votre téléphone : pensez à une carte, elle disparaît. Le cabinet de curiosités du festival Les Ragondins Farfelus.",
    numero: "I",
  },
  {
    slug: "boule-de-cristal",
    nom: "La boule de cristal",
    etiquette: "Elle lit dans les pensées",
    accroche: "Choisissez un nombre en secret : la boule le devine.",
    surtitre: "Expérience de mentalisme",
    titreSeo: "Boule de cristal : elle lit dans vos pensées",
    description:
      "Pensez à un nombre, suivez les consignes, et la boule de cristal devine votre symbole. Une expérience de magie du festival Les Ragondins Farfelus.",
    numero: "II",
  },
  {
    slug: "platine",
    nom: "La platine enchantée",
    etiquette: "Composez votre son",
    accroche: "Touchez les cases, la platine joue votre morceau du festival.",
    surtitre: "Boîte à rythmes en ligne",
    titreSeo: "Platine enchantée : composez votre son électro",
    description:
      "Une boîte à rythmes magique : composez votre boucle électro, rock ou pop et partagez-la. Le cabinet de curiosités des Ragondins Farfelus.",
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
    accroche: "T-shirts, briquets, affiches : les trésors du festival arrivent.",
    surtitre: "La boutique du festival",
    titreSeo: "Boutique : t-shirts et objets du festival",
    description:
      "La boutique enchantée des Ragondins Farfelus : t-shirt, briquet, affiche et autres trésors du festival. Essayez les couleurs, soyez prévenu de l'ouverture.",
    numero: "V",
  },
  {
    slug: "quel-ragondin-es-tu",
    nom: "Le miroir de poche",
    etiquette: "Quel Ragondin es-tu ?",
    accroche: "Sept questions, un miroir qui ne ment jamais, et votre portrait à partager.",
    surtitre: "Le quiz du festival",
    titreSeo: "Quiz : quel Ragondin Farfelu es-tu ?",
    description:
      "Le quiz du festival Les Ragondins Farfelus : sept questions pour découvrir quel festivalier vous êtes, et une image à partager en story.",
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
