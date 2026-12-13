// « Ma collection » : les cartes à collectionner gagnées dans le cabinet de
// curiosités (quiz, boule de cristal, tour de cartes, tiroir secret). L'album
// reste dans le navigateur du visiteur : rien n'est envoyé ni enregistré
// ailleurs. Chaque carte est gardée telle qu'elle a été obtenue : pour un
// festivalier, le plus bel exemplaire (la meilleure finition) ; pour un signe,
// la dernière carte du jour.
//
// Les albums d'avant le 12/12/2026 (six emplacements « profil-<famille> »)
// sont repris tout seuls : la carte d'un profil devient la n° 1 de sa famille.

import { ORDRE_FINITIONS, type Carte } from "../data/cartes";
import type { IdProfil } from "../data/quiz";
import {
  CARTES_PAR_FAMILLE,
  CLE_COLLECTION,
  IDS_CARTES,
  NOMS_FAMILLES,
  PROFILS_ALBUM,
  TOTAL_CARTES,
  ancienIdProfil,
  idCarteFestivalier,
} from "../data/collection";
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

/** Reprend une carte de profil de l'ancien album : la n° 1 de sa famille. */
function migrer(brut: Record<string, Obtenue>) {
  let change = false;
  PROFILS_ALBUM.forEach((famille, i) => {
    const ancien = brut[ancienIdProfil(famille)];
    if (!ancien) return;
    const id = idCarteFestivalier(famille, 1);
    if (valide(ancien) && !valide(brut[id])) {
      const rang = String(i * CARTES_PAR_FAMILLE + 1).padStart(2, "0");
      brut[id] = {
        ...ancien,
        carte: {
          ...ancien.carte,
          numero: rang,
          total: `${rang}/${PROFILS_ALBUM.length * CARTES_PAR_FAMILLE}`,
          nomFamille: NOMS_FAMILLES[famille],
          rarete: { nom: "Commune", niveau: 0 },
          finition: "normale",
        },
      };
    }
    delete brut[ancienIdProfil(famille)];
    change = true;
  });
  return change;
}

/** L'album du visiteur (vide en navigation privée ou si le navigateur refuse). */
export function lireAlbum(): Album {
  try {
    const brut = JSON.parse(localStorage.getItem(CLE_COLLECTION) || "{}");
    if (!brut || typeof brut !== "object") return {};
    const migre = migrer(brut);
    const album: Album = {};
    for (const id of IDS_CARTES) if (valide(brut[id])) album[id] = { ...brut[id], vue: brut[id].vue !== false };
    if (migre) ecrire(album);
    return album;
  } catch {
    return {};
  }
}

/** Les numéros (1 à 12) des cartes d'une famille déjà dans l'album */
export function numerosPossedes(famille: IdProfil, album: Album = lireAlbum()) {
  return Array.from({ length: CARTES_PAR_FAMILLE }, (_, i) => i + 1).filter((n) => album[idCarteFestivalier(famille, n)]);
}

const rangFinition = (c: Carte) => ORDRE_FINITIONS.indexOf(c.finition ?? "normale");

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
 * Range une carte dans l'album. Un festivalier déjà dans l'album n'est
 * remplacé que par un plus bel exemplaire (meilleure finition) ; une carte de
 * signe, toujours (la carte du jour la plus récente). Prévient la page
 * (« cabinet:carte ») et renvoie true si c'est une nouvelle carte.
 * sansVibration : le jeu a déjà vibré à ce moment-là.
 */
export function obtenirCarte(id: string, carte: Carte, sansVibration = false): boolean {
  if (!IDS_CARTES.includes(id)) return false;
  const album = lireAlbum();
  const ancienne = album[id];
  const nouvelle = !ancienne;
  const garder = ancienne && id.startsWith("profil-") && rangFinition(ancienne.carte) > rangFinition(carte);
  if (!garder) album[id] = { carte, le: new Date().toISOString(), vue: nouvelle ? false : ancienne.vue };
  ecrire(album);
  const total = nombreCartes(album);
  window.dispatchEvent(
    new CustomEvent("cabinet:carte", {
      detail: {
        id,
        nom: `${carte.article.endsWith("'") ? carte.article : `${carte.article} `}${carte.nom}`,
        nouvelle,
        finition: carte.finition ?? null,
        total,
        sur: TOTAL_CARTES,
      },
    }),
  );
  if (nouvelle && !sansVibration) vibrer([22, 60, 34]);
  return nouvelle;
}
