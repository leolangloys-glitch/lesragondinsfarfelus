// Les cartes à collectionner du cabinet de curiosités : « Collection 2027 »
// (les six festivaliers du miroir de poche, ici) et « Arcanes du zodiaque »
// (les douze signes de la boule de cristal, dans cartes-zodiaque.ts : fichier
// séparé pour que chaque page ne charge que ses propres textes). Une même
// carte sert sur la page (Carte.astro, remplie par scripts/carte.ts) et dans
// l'image à partager. Statistiques et raretés inventées, pour rire : à relire
// par l'équipe. Jamais d'alcool, jamais de moquerie.

import { ordreProfils, profils, type IdProfil } from "./quiz";
import type { IdSymbole } from "../components/cabinet/carte/symboles";

export interface Stat {
  nom: string;
  /** de 0 à 5 */
  note: number;
}

export interface Carte {
  /** Nom du fichier de la gravure : /cabinet/gravures/<gravure>.svg */
  gravure: string;
  /** Description de la gravure (texte alternatif) */
  alt: string;
  /** En haut à gauche : « Collection 2027 », « La carte de Léa » */
  serie: string;
  symboleSerie: IdSymbole;
  /** En haut à droite et en bas : « 03 » et « 03/06 » */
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
  rarete: { nom: string; niveau: 1 | 2 | 3 };
  /** En bas à gauche, au-dessus de l'adresse du site : les dates */
  pied: string;
  /** Au dos de la carte, sous le logo */
  verso: string;
}

/** Les gravures des profils (texte alternatif, aussi dans le fichier SVG). */
export const ALT_PROFILS: Record<IdProfil, string> = {
  noctambule: "un disque vinyle en guise de lune, au-dessus d'une tente, à l'aube",
  illusionniste: "une loupe au-dessus de trois cartes à jouer et deux gobelets, sur un tapis de close-up",
  rockeur: "une guitare électrique devant une tour du château fort et ses douves",
  costume: "une veste de scène à paillettes sur un cintre, un haut-de-forme à plume et une guirlande d'ampoules",
  explorateur: "une carte du domaine dépliée, un chemin qui tourne en rond et une boussole",
  gardien: "un panier de pique-nique, un plaid et un fanion où quatre bâtons comptent la bande",
};

const RARETES = { 1: "Rare", 2: "Très rare", 3: "Introuvable" } as const;

const PROFILS: Record<IdProfil, { famille: "musique" | "magie" | "nature"; stats: [string, number][]; rarete: 1 | 2 | 3 }> = {
  noctambule: {
    famille: "musique",
    stats: [
      ["Endurance", 5],
      ["Heures de sommeil", 0],
      ["Retrouver sa tente", 1],
    ],
    rarete: 1,
  },
  illusionniste: {
    famille: "magie",
    stats: [
      ["Œil de lynx", 5],
      ["Trucs trouvés", 0],
      ["Émerveillement", 5],
    ],
    rarete: 2,
  },
  rockeur: {
    famille: "musique",
    stats: [
      ["Guitare imaginaire", 5],
      ["Justesse", 2],
      ["Voix le dimanche", 1],
    ],
    rarete: 1,
  },
  costume: {
    famille: "magie",
    stats: [
      ["Paillettes", 5],
      ["Discrétion", 0],
      ["Poids de la valise", 5],
    ],
    rarete: 2,
  },
  explorateur: {
    famille: "nature",
    stats: [
      ["Curiosité", 5],
      ["Lève-tôt", 2],
      ["Sens de l'orientation", 1],
    ],
    rarete: 3,
  },
  gardien: {
    famille: "nature",
    stats: [
      ["Prévoyance", 5],
      ["Cœur", 5],
      ["Têtes comptées", 4],
    ],
    rarete: 1,
  },
};

const FAMILLES = { musique: "Musique", magie: "Magie", nature: "Nature" };

const capitale = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
const deux = (n: number) => String(n).padStart(2, "0");

/** Dates du festival (festival.dates dans site.ts) */
export const PIED = "28–30 mai 2027";

/** La carte d'un festivalier (avec le prénom, en mode « Entre amis »). */
export function carteProfil(id: IdProfil, prenom?: string): Carte {
  const p = profils[id];
  const c = PROFILS[id];
  return {
    gravure: id,
    alt: ALT_PROFILS[id],
    serie: prenom ? `La carte de ${prenom}` : "Collection 2027",
    symboleSerie: "miroir",
    numero: deux(ordreProfils.indexOf(id) + 1),
    total: `${deux(ordreProfils.indexOf(id) + 1)}/${deux(ordreProfils.length)}`,
    article: capitale(p.article.trim()),
    nom: p.nom,
    famille: c.famille,
    nomFamille: FAMILLES[c.famille],
    libelleFamille: "Famille",
    type: ["Festivalier", p.jour],
    stats: c.stats.map(([nom, note]) => ({ nom, note })),
    saveur: p.devise,
    rarete: { nom: RARETES[c.rarete], niveau: c.rarete },
    pied: PIED,
    verso: "Collection 2027",
  };
}
