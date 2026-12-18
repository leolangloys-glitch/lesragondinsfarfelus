// « Ma collection » : l'album des cartes à collectionner du cabinet de
// curiosités. 86 cartes en trois séries : les 72 festivaliers du miroir de
// poche (quiz : six familles de douze cartes, tirées au sort dans la famille
// des réponses), les douze arcanes du zodiaque (boule de cristal : la carte du
// jour, qui change chaque jour) et les deux secrets du cabinet (tour de
// cartes, tiroir secret). Les cartes gagnées
// restent dans le navigateur du visiteur (rien n'est envoyé) : voir
// scripts/collection.ts. Ici, seulement des identifiants et des textes courts,
// sans les données lourdes (quiz, horoscope), pour que les pages restent légères.

import type { IdProfil } from "./quiz";
import type { IdSigne } from "./horoscope";
import { ALT_SECRETES, type IdSecrete } from "./cartes-secretes";

/** Clé du navigateur où l'album est gardé (confort du visiteur, jamais envoyé) */
export const CLE_COLLECTION = "ragondins-collection";

export const PROFILS_ALBUM: IdProfil[] = ["noctambule", "illusionniste", "rockeur", "costume", "explorateur", "gardien"];
/** Cartes par famille de festivaliers */
export const CARTES_PAR_FAMILLE = 12;
/** Les familles, au pluriel (« Famille : Noctambules ») */
export const NOMS_FAMILLES: Record<IdProfil, string> = {
  noctambule: "Noctambules",
  illusionniste: "Illusionnistes",
  rockeur: "Rockeurs",
  costume: "Costumés",
  explorateur: "Explorateurs",
  gardien: "Gardiens",
};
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

const deux = (v: number) => String(v).padStart(2, "0");
/** « profil-noctambule-07 » : la 7e carte de la famille des Noctambules */
export const idCarteFestivalier = (famille: IdProfil, numero: number) => `profil-${famille}-${deux(numero)}`;
/** L'ancien emplacement d'un profil (album à 20 cartes, avant le 12/12/2026) */
export const ancienIdProfil = (famille: IdProfil) => `profil-${famille}`;
export const idCarteSigne = (id: IdSigne) => `signe-${id}`;
export const idCarteSecrete = (id: IdSecrete) => `secret-${id}`;

/** Tous les emplacements de l'album, dans l'ordre */
export const IDS_CARTES = [
  ...PROFILS_ALBUM.flatMap((f) => Array.from({ length: CARTES_PAR_FAMILLE }, (_, i) => idCarteFestivalier(f, i + 1))),
  ...SIGNES_ALBUM.map(idCarteSigne),
  ...SECRETES_ALBUM.map(idCarteSecrete),
];

export const TOTAL_CARTES = IDS_CARTES.length;

export const INDICES_SECRETES: Record<IdSecrete, string> = {
  "sept-de-coeur": "Allez jusqu'au bout du tour de cartes, vitrine VI.",
  "passe-miroir": "Ouvrez les six vitrines, puis le tiroir secret du cabinet.",
};
