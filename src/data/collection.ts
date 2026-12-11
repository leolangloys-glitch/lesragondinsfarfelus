// « Ma collection » : l'album des cartes à collectionner du cabinet de
// curiosités. 20 cartes en trois séries : les six festivaliers du miroir de
// poche (quiz), les douze arcanes du zodiaque (boule de cristal) et les deux
// secrets du cabinet (tour de cartes, tiroir secret). Les cartes gagnées
// restent dans le navigateur du visiteur (rien n'est envoyé) : voir
// scripts/collection.ts. Ici, seulement des identifiants et des textes courts,
// sans les données lourdes (quiz, horoscope), pour que les pages restent légères.

import type { IdProfil } from "./quiz";
import type { IdSigne } from "./horoscope";
import { ALT_SECRETES, type IdSecrete } from "./cartes-secretes";

/** Clé du navigateur où l'album est gardé (confort du visiteur, jamais envoyé) */
export const CLE_COLLECTION = "ragondins-collection";

export const PROFILS_ALBUM: IdProfil[] = ["noctambule", "illusionniste", "rockeur", "costume", "explorateur", "gardien"];
export const SIGNES_ALBUM: IdSigne[] = [
  "belier",
  "taureau",
  "gemeaux",
  "cancer",
  "lion",
  "vierge",
  "balance",
  "scorpion",
  "sagittaire",
  "capricorne",
  "verseau",
  "poissons",
];
export const SECRETES_ALBUM = Object.keys(ALT_SECRETES) as IdSecrete[];

export const idCarteProfil = (id: IdProfil) => `profil-${id}`;
export const idCarteSigne = (id: IdSigne) => `signe-${id}`;
export const idCarteSecrete = (id: IdSecrete) => `secret-${id}`;

/** Tous les emplacements de l'album, dans l'ordre */
export const IDS_CARTES = [
  ...PROFILS_ALBUM.map(idCarteProfil),
  ...SIGNES_ALBUM.map(idCarteSigne),
  ...SECRETES_ALBUM.map(idCarteSecrete),
];

export const TOTAL_CARTES = IDS_CARTES.length;

/** Indices des festivaliers (le nom reste caché tant que la carte n'est pas gagnée) */
export const INDICES_PROFILS: Record<IdProfil, string> = {
  noctambule: "Pour qui dort en juin.",
  illusionniste: "Pour qui cherche le truc (et ne le trouve jamais).",
  rockeur: "Pour qui chante faux, mais fort.",
  costume: "Pour qui voyage avec trois tenues de rechange.",
  explorateur: "Pour qui connaît un passage secret. Enfin, presque.",
  gardien: "Pour qui compte les têtes de la bande.",
};

export const INDICES_SECRETES: Record<IdSecrete, string> = {
  "sept-de-coeur": "Allez jusqu'au bout du tour de cartes, vitrine II.",
  "passe-miroir": "Ouvrez les six vitrines, puis le tiroir secret du cabinet.",
};
