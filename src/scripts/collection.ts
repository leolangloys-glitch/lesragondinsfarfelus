// « Ma collection » : les cartes à collectionner gagnées dans le cabinet de
// curiosités (quiz, boule de cristal, tour de cartes, tiroir secret). L'album
// reste dans le navigateur du visiteur : rien n'est envoyé ni enregistré
// ailleurs. Chaque carte est gardée telle qu'elle a été obtenue (l'horoscope
// du jour, avec sa date et ses étoiles).

import type { Carte } from "../data/cartes";
import { CLE_COLLECTION, IDS_CARTES, TOTAL_CARTES } from "../data/collection";
import { moinsDAnimations } from "./cabinet";

export interface Obtenue {
  carte: Carte;
  /** Date d'obtention (ISO) */
  le: string;
  /** Déjà vue dans l'album (sinon : « Nouvelle ! ») */
  vue: boolean;
}

export type Album = Record<string, Obtenue>;

const valide = (o: unknown): o is Obtenue => {
  const c = (o as Obtenue | null)?.carte;
  return Boolean(c && typeof c.nom === "string" && typeof c.gravure === "string" && Array.isArray(c.stats) && Array.isArray(c.type));
};

/** L'album du visiteur (vide en navigation privée ou si le navigateur refuse). */
export function lireAlbum(): Album {
  try {
    const brut = JSON.parse(localStorage.getItem(CLE_COLLECTION) || "{}");
    const album: Album = {};
    for (const id of IDS_CARTES) if (valide(brut?.[id])) album[id] = { ...brut[id], vue: brut[id].vue !== false };
    return album;
  } catch {
    return {};
  }
}

function ecrire(album: Album) {
  try {
    localStorage.setItem(CLE_COLLECTION, JSON.stringify(album));
  } catch {
    /* navigation privée : l'album n'est pas retenu */
  }
}

export const nombreCartes = (album: Album = lireAlbum()) => Object.keys(album).length;

/** Les cartes gagnées marquées « vues » (après leur passage dans l'album). */
export function marquerVues(ids: string[]) {
  const album = lireAlbum();
  ids.forEach((id) => album[id] && (album[id].vue = true));
  ecrire(album);
}

/** Une très courte vibration (Android), jamais avec « réduire les animations ». */
export function vibrer(motif: number | number[] = 24) {
  if (moinsDAnimations() || typeof navigator.vibrate !== "function") return;
  // Pas avant un premier geste du visiteur (le navigateur refuse et l'écrit
  // en erreur dans la console : arrivée par un lien d'horoscope, par exemple)
  const activation = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation;
  if (activation && !activation.hasBeenActive) return;
  try {
    navigator.vibrate(motif);
  } catch {
    /* refusée : tant pis */
  }
}

/**
 * Range une carte dans l'album (la remplace si elle y est déjà : l'horoscope
 * le plus récent). Prévient la page (« cabinet:carte ») et renvoie true si
 * c'est une nouvelle carte. sansVibration : le jeu a déjà vibré à ce moment-là.
 */
export function obtenirCarte(id: string, carte: Carte, sansVibration = false): boolean {
  if (!IDS_CARTES.includes(id)) return false;
  const album = lireAlbum();
  const nouvelle = !album[id];
  album[id] = { carte, le: new Date().toISOString(), vue: nouvelle ? false : album[id].vue };
  ecrire(album);
  const total = nombreCartes(album);
  window.dispatchEvent(
    new CustomEvent("cabinet:carte", {
      detail: { id, nom: `${carte.article.endsWith("'") ? carte.article : `${carte.article} `}${carte.nom}`, nouvelle, total, sur: TOTAL_CARTES },
    }),
  );
  if (nouvelle && !sansVibration) vibrer([22, 60, 34]);
  return nouvelle;
}
