// Les cartes à collectionner du cabinet de curiosités : le modèle commun.
// « Collection 2027 » (les 72 festivaliers du miroir de poche, dans
// festivaliers.ts), « Arcanes du zodiaque » (les douze signes de la boule de
// cristal, dans cartes-zodiaque.ts) et « Secrets du cabinet »
// (cartes-secretes.ts) : fichiers séparés pour que chaque page ne charge que
// ses propres textes. Une même carte sert sur la page (Carte.astro, remplie
// par scripts/carte.ts) et dans l'image à partager. Statistiques et raretés
// inventées, pour rire : à relire par l'équipe. Jamais d'alcool, jamais de
// moquerie.

import type { IdSymbole } from "../components/cabinet/carte/symboles";

export interface Stat {
  nom: string;
  /** de 0 à 5 */
  note: number;
}

/** Le vernis de la carte (festivaliers tirés au sort, carte du jour de la boule) */
export type IdFinition = "normale" | "brillante" | "holographique" | "doree";
export const NOMS_FINITIONS: Record<IdFinition, string> = {
  normale: "normale",
  brillante: "brillante",
  holographique: "holographique",
  doree: "dorée",
};
/** De la plus simple à la plus rare (meilleure finition gardée dans l'album) */
export const ORDRE_FINITIONS: IdFinition[] = ["normale", "brillante", "holographique", "doree"];

/**
 * La couche du jour d'une carte de la boule de cristal : la vraie phase de la
 * lune (âge de 0 à 1 : 0 nouvelle lune, 0,5 pleine lune), le décor du ciel et
 * le porte-bonheur dessiné (identifiants des fichiers de gravure).
 */
export interface CoucheDuJour {
  lune: number;
  ciel: string;
  pb: string;
}

export interface Carte {
  /** Nom du fichier de la gravure : /cabinet/gravures/<gravure>.svg */
  gravure: string;
  /** Description de la gravure (texte alternatif) */
  alt: string;
  /** En haut à gauche : « Collection 2027 », « La carte de Léa » */
  serie: string;
  symboleSerie: IdSymbole;
  /** En haut à droite et en bas : « 03 » et « 03/72 » */
  numero: string;
  total: string;
  /** « Le », « L' », « La », « Les » */
  article: string;
  nom: string;
  famille: IdSymbole;
  nomFamille: string;
  /** « Famille » (quiz) ou « Élément » (zodiaque) */
  libelleFamille: string;
  /** Ligne de type : « Festivalier » — « Samedi · La grande nuit » */
  type: [string, string];
  stats: Stat[];
  /** La phrase en italique, sous les statistiques */
  saveur: string;
  /** niveau : 0 commune … 4 introuvable (losanges dorés) */
  rarete: { nom: string; niveau: 0 | 1 | 2 | 3 | 4 };
  /** En bas à gauche, au-dessus de l'adresse du site : les dates (et le tirage) */
  pied: string;
  /** Au dos de la carte, sous le logo */
  verso: string;
  /** Le vernis, nommé sur la carte (absent : « Gravure du cabinet ») */
  finition?: IdFinition;
  /** Numéro de tirage (« 0427 ») */
  tirage?: string;
  /** La couche du jour (boule de cristal) */
  jour?: CoucheDuJour;
}

/** Dates du festival (festival.dates dans site.ts) */
export const PIED = "28–30 mai 2027";
