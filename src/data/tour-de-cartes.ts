// Le tour de cartes de la vitrine II du cabinet de curiosités, d'après « La
// carte sous votre doigt », une expérience du bureau d'Antoine Langloys,
// mentaliste. Seize cartes en 4 × 4, une prédiction scellée ; la page ne lit
// jamais la position du doigt. Ce fichier ne touche pas au navigateur : il
// sert à la page (première donne, dessin des cartes) et au script du tour.

export type Enseigne = "coeur" | "carreau" | "trefle" | "pique";

export interface Carte {
  valeur: number;
  enseigne: Enseigne;
}

export const COTE = 4;
export const NB_CARTES = COTE * COTE;

const NOMS_ENSEIGNES: Record<Enseigne, string> = { coeur: "cœur", carreau: "carreau", trefle: "trèfle", pique: "pique" };
export const SYMBOLES: Record<Enseigne, string> = { coeur: "♥", carreau: "♦", trefle: "♣", pique: "♠" };
export const estRouge = (e: Enseigne) => e === "coeur" || e === "carreau";

/** « as », « 3 »… */
export const rang = (c: Carte) => (c.valeur === 1 ? "as" : String(c.valeur));
/** « l'as de pique », « le 7 de cœur » */
export const nomCarte = (c: Carte) => `${c.valeur === 1 ? "l'as" : `le ${c.valeur}`} de ${NOMS_ENSEIGNES[c.enseigne]}`;
/** « As de pique », « 7 de cœur » (étiquettes) */
export const libelleCarte = (c: Carte) => `${c.valeur === 1 ? "As" : c.valeur} de ${NOMS_ENSEIGNES[c.enseigne]}`;

/**
 * Les déroulés du tour, vérifiés pour tous les départs et tous les chemins
 * permis : à chaque vague, les places retirées (0 = en haut à gauche, puis
 * de gauche à droite et de haut en bas), puis le nombre de cartes à avancer.
 * Les cartes impaires vont sur les places `impaires`.
 */
interface Deroule {
  vagues: number[][];
  pas: number[];
  derniere: number;
}
export const DEROULES: Deroule[] = [
  { vagues: [[0, 2, 13], [1, 3, 4, 12], [5, 7, 8, 15], [6, 9, 11, 14]], pas: [3, 1, 3], derniere: 10 },
  { vagues: [[0, 13, 15], [1, 3, 9, 11, 12, 14], [2, 7, 8, 10], [4, 6]], pas: [3, 1, 1], derniere: 5 },
  { vagues: [[0, 2, 13, 15], [1, 3, 4, 12, 14], [5, 7, 8], [6, 9, 11]], pas: [1, 1, 3], derniere: 10 },
  { vagues: [[0, 8, 15], [1, 3, 4, 9, 11, 12], [2, 5, 7, 13], [6, 14]], pas: [3, 3, 3], derniere: 10 },
];
const IMPAIRES = Array.from({ length: NB_CARTES }, (_, i) => i).filter((i) => (Math.floor(i / COTE) + (i % COTE)) % 2 === 0);

/** Les huit façons de tourner ou retourner la grille */
export const SYMETRIES: ((i: number) => number)[] = [
  (i) => i,
  (i) => idx(col(i), COTE - 1 - lig(i)),
  (i) => idx(COTE - 1 - lig(i), COTE - 1 - col(i)),
  (i) => idx(COTE - 1 - col(i), lig(i)),
  (i) => idx(lig(i), COTE - 1 - col(i)),
  (i) => idx(COTE - 1 - lig(i), col(i)),
  (i) => idx(col(i), lig(i)),
  (i) => idx(COTE - 1 - col(i), COTE - 1 - lig(i)),
];
function lig(i: number) {
  return Math.floor(i / COTE);
}
function col(i: number) {
  return i % COTE;
}
function idx(l: number, c: number) {
  return l * COTE + c;
}

/** Les places voisines (haut, bas, gauche, droite) */
export const voisines = (i: number) =>
  [
    [lig(i) - 1, col(i)],
    [lig(i) + 1, col(i)],
    [lig(i), col(i) - 1],
    [lig(i), col(i) + 1],
  ]
    .filter(([l, c]) => l >= 0 && l < COTE && c >= 0 && c < COTE)
    .map(([l, c]) => idx(l, c));

export interface Partie {
  /** La carte de chaque place */
  cartes: Carte[];
  /** Les places retirées, vague par vague */
  vagues: number[][];
  /** Le nombre de cartes à avancer après chaque vague (sauf la dernière) */
  pas: number[];
  /** La place de la dernière carte */
  derniere: number;
  prediction: Carte;
}

const C = (valeur: number, enseigne: Enseigne): Carte => ({ valeur, enseigne });

/** La première donne : la prédiction est le 7 de cœur (7 DE COEUR, l'association qui organise le festival). */
export const PREMIERE: Partie = {
  cartes: [
    C(3, "trefle"), C(4, "coeur"), C(1, "pique"), C(2, "carreau"),
    C(2, "pique"), C(5, "carreau"), C(4, "trefle"), C(3, "coeur"),
    C(5, "pique"), C(2, "coeur"), C(7, "coeur"), C(4, "pique"),
    C(4, "carreau"), C(1, "carreau"), C(2, "trefle"), C(5, "coeur"),
  ],
  vagues: DEROULES[0].vagues,
  pas: DEROULES[0].pas,
  derniere: DEROULES[0].derniere,
  prediction: C(7, "coeur"),
};

const ENSEIGNES: Enseigne[] = ["coeur", "carreau", "trefle", "pique"];

function melange<T>(t: readonly T[], alea: () => number): T[] {
  const r = [...t];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(alea() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

/** Une nouvelle donne (déroulé, orientation, cartes et prédiction tirés au hasard). */
export function nouvellePartie(alea: () => number = Math.random, deroule?: number, symetrie?: number): Partie {
  const d = DEROULES[deroule ?? Math.floor(alea() * DEROULES.length)];
  const t = SYMETRIES[symetrie ?? Math.floor(alea() * SYMETRIES.length)];
  const impaires = new Set(IMPAIRES.map(t));
  const derniere = t(d.derniere);
  const paires = melange(ENSEIGNES.flatMap((e) => [C(2, e), C(4, e)]), alea);
  const autres = melange(ENSEIGNES.flatMap((e) => [C(1, e), C(3, e), C(5, e)]), alea);
  // La prédiction : une carte au hasard, avec un 7 de temps en temps
  const sept = alea() < 0.25;
  const prediction = sept ? C(7, ENSEIGNES[1 + Math.floor(alea() * 3)]) : autres.pop()!;
  const cartes: Carte[] = [];
  for (let i = 0; i < NB_CARTES; i++) {
    if (i === derniere) cartes.push(prediction);
    else cartes.push(impaires.has(i) ? autres.pop()! : paires.pop()!);
  }
  // l'ordre des retraits dans une vague varie aussi
  return { cartes, vagues: d.vagues.map((v) => melange(v.map(t), alea)), pas: d.pas, derniere, prediction };
}

// ======================================================================
// Le dessin des cartes (SVG, 100 × 140) : un jeu imprimé en deux encres,
// avec un léger décalage du rose, comme une sérigraphie
// ======================================================================

export const ENCRE_ROUGE = "#b8285f";
export const ENCRE_VERTE = "#083d3d";
const ROSE = "#ffa0cb";
const OR = "#c9a15f";

/** Position des enseignes (centres), selon la valeur */
const POSITIONS: Record<number, [number, number][]> = {
  2: [[50, 32], [50, 108]],
  3: [[50, 32], [50, 70], [50, 108]],
  4: [[34, 32], [66, 32], [34, 108], [66, 108]],
  5: [[34, 32], [66, 32], [50, 70], [34, 108], [66, 108]],
  6: [[34, 32], [66, 32], [34, 70], [66, 70], [34, 108], [66, 108]],
  7: [[34, 32], [66, 32], [50, 51], [34, 70], [66, 70], [34, 108], [66, 108]],
};

const r1 = (n: number) => Math.round(n * 100) / 100;

/** Une enseigne centrée en (x, y), de largeur l (le symbole « tc-<enseigne> » fait 20 × 22). */
function enseigne(e: Enseigne, x: number, y: number, l: number, couleur: string, tete = false, decalage = 0) {
  const h = l * 1.1;
  const tr = tete ? ` transform="rotate(180 ${r1(x + decalage)} ${r1(y + decalage * 0.8)})"` : "";
  return `<use href="#tc-${e}" x="${r1(x - l / 2 + decalage)}" y="${r1(y - h / 2 + decalage * 0.8)}" width="${r1(l)}" height="${r1(h)}" fill="${couleur}"${tr}/>`;
}

function index(c: Carte, encre: string) {
  const v = c.valeur === 1 ? "A" : String(c.valeur);
  const coin = (dx: number) =>
    `<text x="${15 + dx}" y="${27.5 + dx * 0.8}" text-anchor="middle" class="tc-index" fill="${dx ? ROSE : encre}">${v}</text>` +
    enseigne(c.enseigne, 15 + dx, 37 + dx * 0.8, 9.5, dx ? ROSE : encre);
  // le rose est imprimé un peu de travers, sous l'encre principale
  return `<g>${coin(1.1)}${coin(0)}</g><g transform="rotate(180 50 70)">${coin(1.1)}${coin(0)}</g>`;
}

/** Le dessin (SVG) de la face d'une carte. */
export function faceCarte(c: Carte) {
  const encre = estRouge(c.enseigne) ? ENCRE_ROUGE : ENCRE_VERTE;
  let centre = "";
  if (c.valeur === 1) {
    // l'as : un médaillon tramé, et la marque du festival sur l'as de pique
    centre =
      `<circle cx="50" cy="70" r="27" fill="url(#tc-trame)"/>` +
      `<circle cx="50" cy="70" r="27" fill="none" stroke="${OR}" stroke-width="1.1"/>` +
      `<circle cx="50" cy="70" r="30.5" fill="none" stroke="${encre}" stroke-width=".6" stroke-dasharray="1.2 2.4"/>` +
      enseigne(c.enseigne, 50, 70, 30, ROSE, false, 1.4) +
      enseigne(c.enseigne, 50, 70, 30, encre) +
      (c.enseigne === "pique"
        ? `<text x="50" y="109.5" text-anchor="middle" class="tc-marque" fill="${encre}">LES RAGONDINS</text><text x="50" y="115.5" text-anchor="middle" class="tc-marque" fill="${encre}">FARFELUS</text><text x="50" y="122.5" text-anchor="middle" class="tc-marque" fill="${OR}">MMXXVII</text>`
        : "");
  } else {
    const p = POSITIONS[c.valeur] ?? [];
    centre =
      p.map(([x, y]) => enseigne(c.enseigne, x, y, 17, ROSE, y > 70, 1.2)).join("") +
      p.map(([x, y]) => enseigne(c.enseigne, x, y, 17, encre, y > 70)).join("");
  }
  return (
    `<svg class="tc-face" viewBox="0 0 100 140" aria-hidden="true" focusable="false">` +
    `<rect x="5.5" y="5.5" width="89" height="129" rx="5" fill="none" stroke="${encre}" stroke-width="2.4"/>` +
    `<rect x="8.6" y="8.6" width="82.8" height="122.8" rx="3" fill="none" stroke="${OR}" stroke-width=".8"/>` +
    index(c, encre) +
    centre +
    `</svg>`
  );
}

/** Le dos des cartes (même dessin pour toutes). */
export const DOS_CARTE =
  `<svg class="tc-dos" viewBox="0 0 100 140" aria-hidden="true" focusable="false"><use href="#tc-dos-dessin" width="100" height="140"/></svg>`;
