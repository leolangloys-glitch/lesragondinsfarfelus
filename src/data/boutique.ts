// La boutique enchantée du cabinet : des PROTOTYPES (rien n'est en vente,
// pas de prix). Textes provisoires : à relire par l'équipe, qui décidera des
// objets, des couleurs et de la date d'ouverture.

export interface Tresor {
  id: "tshirt" | "tote" | "briquet" | "affiche" | "badge";
  /** Nom sur la plaque du présentoir */
  nom: string;
  /** Mot court sur l'étiquette de l'étagère */
  etiquette: string;
  /** Description (une ou deux phrases, ton magique) */
  description: string;
}

export const tresors: Tresor[] = [
  {
    id: "tshirt",
    nom: "Le t-shirt du portail",
    etiquette: "T-shirt",
    description:
      "L'arche du miroir sur le cœur, le logo du festival dans le dos. Quatre couleurs à essayer : laquelle vous ressemble ?",
  },
  {
    id: "tote",
    nom: "Le tote bag des curieux",
    etiquette: "Tote bag",
    description:
      "Pour rapporter du festival tout ce qui ne rentre pas dans les poches : souvenirs, paillettes, programme corné… et peut-être un ragondin (fortement déconseillé).",
  },
  {
    id: "briquet",
    nom: "Le briquet aux étoiles",
    etiquette: "Briquet",
    description:
      "Un petit objet de collection, gravé d'étoiles et de l'arche du miroir. Il tient dans la poche et rallume les bougies du cabinet… et les souvenirs.",
  },
  {
    id: "affiche",
    nom: "L'affiche du festival",
    etiquette: "Affiche",
    description:
      "Le logo dessiné par Cécilie Larroya, la graphiste du festival, sur un beau papier : de quoi garder le portail ouvert toute l'année, au-dessus du canapé.",
  },
  {
    id: "badge",
    nom: "Le badge émaillé",
    etiquette: "Badge",
    description:
      "Une petite arche dorée, un ciel émaillé de vert et une étoile rose : à épingler sur une veste, un sac ou un chapeau de magicien.",
  },
];

/** Couleurs d'essai du t-shirt (pistes, pas des couleurs définitives) */
export const couleursTshirt = [
  { id: "rose", nom: "Rose", valeur: "#ffa0cb" },
  { id: "vert", nom: "Vert forêt", valeur: "#0e4d47" },
  { id: "creme", nom: "Crème", valeur: "#fbefd2" },
  { id: "noir", nom: "Noir nuit", valeur: "#1a1a1c" },
];

/** Clé du navigateur où l'on retient la liste d'envies (rien n'est envoyé) */
export const CLE_ENVIES = "ragondins-boutique-envies";
