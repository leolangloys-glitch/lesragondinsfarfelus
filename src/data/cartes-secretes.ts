// Les « Secrets du cabinet » : deux cartes à collectionner qui ne se gagnent
// pas au quiz ni à la boule. La carte du tour (« La prédiction scellée »,
// gagnée en allant au bout du tour de cartes) et la carte légendaire du tiroir
// secret (les six vitrines ouvertes, puis le tiroir). Même modèle que les
// autres (cartes.ts). Aucune promesse de cadeau au festival : à décider par
// l'équipe. Pas de ragondin dessiné (mascotte en refonte).

import type { Carte } from "./cartes";

// Le même pied que les cartes des festivaliers (PIED de cartes.ts), recopié
// ici pour ne pas charger les données du quiz avec ces deux cartes.
const PIED = "28–30 mai 2027";

export const ALT_SECRETES = {
  "sept-de-coeur": "une enveloppe ouverte, son sceau de cire brisé, d'où sort le sept de cœur, sur le tapis vert d'un magicien",
  "passe-miroir": "une clé ancienne dont l'anneau est un petit miroir ovale, au-dessus d'un tiroir entrouvert d'où s'échappent des étoiles",
} as const;

export type IdSecrete = keyof typeof ALT_SECRETES;

const commun = {
  serie: "Secrets du cabinet",
  symboleSerie: "cle",
  famille: "magie",
  nomFamille: "Magie",
  libelleFamille: "Famille",
  pied: PIED,
  verso: "Secrets du cabinet",
} as const;

/** La carte du tour de cartes (vitrine II). */
export const carteTour = (): Carte => ({
  ...commun,
  gravure: "sept-de-coeur",
  alt: ALT_SECRETES["sept-de-coeur"],
  numero: "I",
  total: "I/II",
  article: "Le",
  nom: "Sept de cœur",
  type: ["Carte du tour", "La prédiction scellée"],
  stats: [
    { nom: "Prédiction", note: 5 },
    { nom: "Doigt posé", note: 5 },
    { nom: "Coïncidences", note: 0 },
  ],
  saveur: "Une coïncidence ? Chez les Ragondins Farfelus, il n'y en a jamais.",
  rarete: { nom: "Très rare", niveau: 2 },
});

/** La carte légendaire du tiroir secret (les six vitrines ouvertes). */
export const carteSecrete = (): Carte => ({
  ...commun,
  gravure: "passe-miroir",
  alt: ALT_SECRETES["passe-miroir"],
  numero: "II",
  total: "II/II",
  article: "Le",
  nom: "Passe-Miroir",
  type: ["Carte secrète", "Le tiroir du cabinet"],
  stats: [
    { nom: "Curiosité", note: 5 },
    { nom: "Patience", note: 5 },
    { nom: "Secrets gardés", note: 5 },
  ],
  saveur: "Six vitrines, un tiroir : le cabinet n'a plus de secrets pour vous (enfin, presque).",
  rarete: { nom: "Légendaire", niveau: 3 },
});
