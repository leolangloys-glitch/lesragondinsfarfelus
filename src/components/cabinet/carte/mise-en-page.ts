// La mise en page des « Cartes mystères » de la graphiste (Cécilie Larroya,
// décembre 2026), commune à la page (Carte.astro, scripts/carte.ts) et à
// l'image à partager (preparerCarte). Toutes les mesures sont en pixels de
// son modèle : la carte fait 764 × 1090 (relevé sur ses fichiers 1080 × 1350).
//
// Sa carte (fond rose à grain, bordure crème, « ? » aux quatre coins, logo,
// fenêtre en arche, deux points) est une image, posée telle quelle : on ne la
// redessine pas. On écrit seulement par-dessus, à la place de son texte
// d'exemple : le nom entre ses deux points (« TITRE DE L'ANNONCE »), la phrase
// en dessous (« Ici décrivez… »), et en petit, entre les deux « ? » du bas,
// la rareté et le numéro. La gravure du cabinet apparaît dans sa fenêtre.

import { CHASSE_PHRASE, CHASSE_TITRE } from "./chasses";

/** Le modèle de la graphiste */
export const MODELE = { largeur: 764, hauteur: 1090, rayon: 64 } as const;

/** La fenêtre en arche (boîte englobante ; la forme exacte est dans fenetre.png) */
export const FENETRE = { x: 95, y: 218, l: 576, h: 442 } as const;

/** Le nom : entre les deux points (centres x 193 et 570, y 745) */
export const NOM = {
  x: 203,
  l: 357,
  /** largeur visée (un peu de marge pour l'approche des lettres) */
  vise: 316,
  centre: 745,
  max: 48.6,
  min: 28,
  interligne: 0.97,
  espacement: 0.02,
  /** de la tête des capitales de la 1re ligne au pied de la dernière */
  hauteurMax: 118,
} as const;

/** La phrase : sous le nom, au-dessus des deux « ? » du bas */
export const PHRASE = {
  x: 147,
  l: 470,
  vise: 448,
  /** haut des lettres montantes de la 1re ligne */
  haut: 824,
  max: 33.4,
  min: 24,
  interligne: 1.05,
  espacement: -0.01,
  lignesMax: 3,
  /** pied de la dernière ligne, au plus bas */
  piedMax: 904,
} as const;

/**
 * La rareté et le numéro, entre les deux « ? » du bas (de y 919 à 990) :
 * le bloc part d'en haut (sur un petit écran, le texte grossit vers le bas).
 */
export const PIED = { haut: 926, ligne1: 947, ligne2: 978, taille1: 22, taille2: 24 } as const;

/** L'étiquette du verso, à la place de « — ANNONCE — » */
/** La signature de la graphiste, dans la marge du bas (sous le cadre) : centre
 *  de la ligne et taille, en pixels du modèle. Son nom est aussi dans
 *  festival.graphiste (site.ts), que ce petit fichier n'importe pas. */
export const CREDIT = { centre: 1054, taille: 17, texte: "Design par Cécilie Larroya" } as const;

export const VERSO = { centre: 684.5, max: 47, min: 26, vise: 470, filet: 60, ecart: 17, espacement: 0.02 } as const;

/** Mesure la largeur d'un texte (pixels du modèle) à une taille donnée */
export type Mesure = (texte: string, taille: number) => number;

const lettre = (chasse: { largeurs: Record<string, number> }, c: string) => chasse.largeurs[c] ?? 600;

/** Mesure d'après la table de la police (sans attendre son chargement) */
export const mesureTitre: Mesure = (t, taille) => {
  let l = 0;
  for (const c of t.toUpperCase()) l += lettre(CHASSE_TITRE, c) + NOM.espacement * 1000;
  return (l / 1000) * taille;
};

export const mesurePhrase: Mesure = (t, taille) => {
  let l = 0;
  for (const c of t) l += lettre(CHASSE_PHRASE, c) + PHRASE.espacement * 1000;
  return (l / 1000) * taille;
};

export const mesureVerso: Mesure = (t, taille) => {
  let l = 0;
  for (const c of t.toUpperCase()) l += lettre(CHASSE_TITRE, c) + VERSO.espacement * 1000;
  return (l / 1000) * taille;
};

/** Un morceau de texte : un mot, ou une partie de mot terminée par un trait d'union */
type Morceau = { t: string; colle: boolean };

function morceaux(texte: string, couperTraits: boolean): Morceau[] {
  const res: Morceau[] = [];
  for (const mot of texte.trim().split(/ +/)) {
    const parts = couperTraits ? mot.replace(/-/g, "-\u0000").split("\u0000").filter(Boolean) : [mot];
    parts.forEach((p, i) => res.push({ t: p, colle: i > 0 }));
  }
  return res;
}

/** Coupe en lignes d'au plus `max` (pixels du modèle) ; null si un morceau dépasse seul */
function couper(ms: Morceau[], max: number, taille: number, mesure: Mesure): string[] | null {
  const lignes: string[] = [];
  let ligne = "";
  for (const m of ms) {
    if (mesure(m.t, taille) > max) return null;
    const essai = ligne ? ligne + (m.colle ? "" : " ") + m.t : m.t;
    if (!ligne || mesure(essai, taille) <= max) ligne = essai;
    else {
      lignes.push(ligne);
      ligne = m.t;
    }
  }
  if (ligne) lignes.push(ligne);
  return lignes;
}

/** Les mêmes lignes, mais de longueurs aussi égales que possible */
function equilibrer(ms: Morceau[], max: number, taille: number, mesure: Mesure): string[] | null {
  const base = couper(ms, max, taille, mesure);
  if (!base || base.length < 2) return base;
  let bas = Math.max(...ms.map((m) => mesure(m.t, taille)));
  let haut = max;
  let meilleur = base;
  for (let i = 0; i < 14 && haut - bas > 0.5; i++) {
    const milieu = (bas + haut) / 2;
    const essai = couper(ms, milieu, taille, mesure);
    if (essai && essai.length === base.length) {
      meilleur = essai;
      haut = milieu;
    } else bas = milieu;
  }
  return meilleur;
}

export interface Bloc {
  /** taille de la police, en pixels du modèle */
  taille: number;
  lignes: string[];
}

/** Petits mots qu'on ne laisse pas en fin de ligne (« LA COLOMBE DU / FOULARD ») */
const PETITS = new Set(["LE", "LA", "LES", "L'", "L’", "DE", "DU", "DES", "D'", "D’", "À", "AU", "AUX", "EN", "ET", "UN", "UNE", "QUI", "SANS"]);

/**
 * Le nom de la carte, entre les deux points. Toutes les façons de le couper
 * sont essayées (un nom a au plus six mots) ; chacune reçoit la plus grande
 * taille qui tient (largeur, hauteur, au plus la taille du modèle), moins des
 * pénalités : une ligne de plus, un petit mot seul sur sa ligne ou laissé en
 * fin de ligne, un mot composé coupé à son trait d'union (« MARTIN- /
 * PÊCHEUR »), des lignes très inégales. La meilleure l'emporte.
 */
export function ajusterNom(texte: string, mesure: Mesure = mesureTitre): Bloc {
  const ms = morceaux(texte, true);
  const ref = NOM.max;
  let meilleur: (Bloc & { note: number }) | null = null;
  // chaque bit : coupure (1) ou non (0) entre deux morceaux
  for (let masque = 0; masque < 1 << (ms.length - 1); masque++) {
    const lignes: string[] = [ms[0].t];
    let traits = 0;
    for (let i = 1; i < ms.length; i++) {
      if (masque & (1 << (i - 1))) {
        if (ms[i].colle) traits++;
        lignes.push(ms[i].t);
      } else {
        lignes[lignes.length - 1] += (ms[i].colle ? "" : " ") + ms[i].t;
      }
    }
    const n = lignes.length;
    const largeurs = lignes.map((l) => mesure(l, ref));
    const taille = Math.min(
      NOM.max,
      NOM.hauteurMax / (0.7 + (n - 1) * NOM.interligne),
      ...largeurs.map((l) => (NOM.vise * ref) / l),
    );
    if (taille < NOM.min) continue;
    const majuscules = lignes.map((l) => l.toUpperCase());
    let note = taille - 5 * (n - 1) - 8 * traits;
    majuscules.forEach((l, i) => {
      const mots = l.split(" ");
      const dernier = mots[mots.length - 1];
      // un article seul en première ligne (« LE / CHAMPIGNON… ») gêne moins
      if (i < n - 1 && PETITS.has(dernier)) note -= i === 0 && mots.length === 1 ? 4 : 10;
      if (i > 0 && mots.length === 1 && l.replace(/[^A-ZÀ-ÖØ-Ý]/g, "").length <= 3) note -= 4;
    });
    if (n > 1) note -= 3 * (1 - Math.min(...largeurs) / Math.max(...largeurs));
    if (!meilleur || note > meilleur.note + 1e-9) meilleur = { taille: Math.floor(taille * 2) / 2, lignes, note };
  }
  return meilleur ? { taille: meilleur.taille, lignes: meilleur.lignes } : { taille: NOM.min, lignes: [texte] };
}

/** La phrase : à la taille du modèle sur deux ou trois lignes, plus petite s'il le faut */
export function ajusterPhrase(texte: string, mesure: Mesure = mesurePhrase): Bloc {
  const ms = morceaux(texte, false);
  for (let s = PHRASE.max; s >= PHRASE.min; s -= 0.5) {
    const lignes = equilibrer(ms, PHRASE.vise, s, mesure);
    const pied = PHRASE.haut + 0.72 * s + ((lignes?.length ?? 99) - 1) * PHRASE.interligne * s;
    if (lignes && lignes.length <= PHRASE.lignesMax && pied <= PHRASE.piedMax) return { taille: s, lignes };
  }
  return { taille: PHRASE.min, lignes: couper(ms, PHRASE.vise, PHRASE.min, mesure) ?? [texte] };
}

/** L'étiquette du verso (« Collection 2027 »), sur une ligne */
export function ajusterVerso(texte: string, mesure: Mesure = mesureVerso): number {
  const l = mesure(texte, VERSO.max);
  return l <= VERSO.vise ? VERSO.max : Math.max(VERSO.min, (VERSO.max * VERSO.vise) / l);
}

/** Pixels du modèle → unités de la carte (cqw : 1 % de sa largeur) */
export const cqw = (px: number) => `${+((px / MODELE.largeur) * 100).toFixed(3)}cqw`;
/** Pixels du modèle → pourcentage de la hauteur de la carte */
export const pctH = (px: number) => `${+((px / MODELE.hauteur) * 100).toFixed(3)}%`;
/** Pixels du modèle → pourcentage de la largeur de la carte */
export const pctL = (px: number) => `${+((px / MODELE.largeur) * 100).toFixed(3)}%`;
