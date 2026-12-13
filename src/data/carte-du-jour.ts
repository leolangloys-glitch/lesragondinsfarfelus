// La carte du jour de la boule de cristal : sur la gravure du signe, une couche
// qui change chaque jour (à minuit, heure de Paris) : la vraie phase de la
// lune, un décor du ciel, le porte-bonheur du jour gravé dans un médaillon et
// une finition (normale, brillante, holographique, rarement dorée ; dorée les
// trois jours du festival). Même signe + même jour = même carte.
// Les dessins : components/cabinet/carte/gravures-festivaliers.ts.

import type { CoucheDuJour, IdFinition } from "./cartes";

/** Les décors du ciel (fichiers /cabinet/gravures/ciel-<id>.svg) */
export const CIELS_DU_JOUR = {
  "etoile-filante": "une étoile filante",
  comete: "une comète",
  feux: "des feux d'artifice",
  aurore: "une aurore rose",
  "pluie-etoiles": "une pluie d'étoiles",
  lucioles: "des lucioles au bord des douves",
  nuages: "des nuages qui passent",
  projecteurs: "les projecteurs de la scène",
  notes: "des notes de musique",
  effraie: "une chouette effraie",
  halo: "un halo autour de la lune",
  guirlande: "une guirlande lumineuse",
  "arc-lune": "un arc-en-ciel de lune",
  eclats: "des éclats d'or",
} as const;
export type IdCiel = keyof typeof CIELS_DU_JOUR;

/**
 * Les porte-bonheur dessinés (fichiers /cabinet/gravures/pb-<id>.svg) :
 * motif de motifs.ts et échelle dans le médaillon.
 */
export const PORTE_BONHEUR_DESSINS: Record<string, { motif: string; s: number }> = {
  bracelets: { motif: "bracelets", s: 0.27 },
  etoile: { motif: "etoile", s: 0.3 },
  mediator: { motif: "mediator", s: 0.3 },
  cartes: { motif: "cartes", s: 0.26 },
  frontale: { motif: "frontale", s: 0.32 },
  ticket: { motif: "ticket", s: 0.28 },
  plume: { motif: "plume", s: 0.27 },
  miroir: { motif: "miroirPoche", s: 0.28 },
  tente: { motif: "tente", s: 0.27 },
  lampion: { motif: "lampion", s: 0.22 },
  chapeau: { motif: "chapeau", s: 0.24 },
  baguette: { motif: "baguette", s: 0.27 },
  foulard: { motif: "foulard", s: 0.27 },
  de: { motif: "de", s: 0.3 },
  facettes: { motif: "facettes", s: 0.24 },
  vinyle: { motif: "platine", s: 0.25 },
  couronne: { motif: "couronne", s: 0.3 },
  cape: { motif: "cape", s: 0.26 },
  noeud: { motif: "noeud", s: 0.32 },
  lunettes: { motif: "lunettes", s: 0.3 },
  trefle: { motif: "trefle", s: 0.3 },
  cle: { motif: "cle", s: 0.3 },
  enveloppe: { motif: "enveloppe", s: 0.28 },
  ruban: { motif: "ruban", s: 0.28 },
  bouton: { motif: "bouton", s: 0.3 },
  boussole: { motif: "boussole", s: 0.3 },
  carnet: { motif: "carnet", s: 0.28 },
  batterie: { motif: "batterie", s: 0.24 },
  corde: { motif: "corde", s: 0.2 },
  casque: { motif: "casque", s: 0.25 },
  lanterne: { motif: "lanterne", s: 0.26 },
  plaid: { motif: "plaidVolant", s: 0.26 },
  badge: { motif: "badge", s: 0.3 },
  lavande: { motif: "lavande", s: 0.28 },
  baskets: { motif: "baskets", s: 0.25 },
  bague: { motif: "bague", s: 0.3 },
};

/** Le porte-bonheur de l'horoscope (texte) → son dessin */
const PB_DES_TEXTES: [RegExp, string][] = [
  [/bracelet/, "bracelets"],
  [/paillette/, "etoile"],
  [/médiator/, "mediator"],
  [/as de cœur|jeu de cartes|sept de cœur/, "cartes"],
  [/lampe frontale/, "frontale"],
  [/ticket/, "ticket"],
  [/plume/, "plume"],
  [/miroir/, "miroir"],
  [/piquet de tente/, "tente"],
  [/guirlande/, "lampion"],
  [/haut-de-forme/, "chapeau"],
  [/baguette magique/, "baguette"],
  [/foulard/, "foulard"],
  [/dé à jouer/, "de"],
  [/boule à facettes/, "facettes"],
  [/vinyle/, "vinyle"],
  [/étoile en papier/, "etoile"],
  [/couronne/, "couronne"],
  [/cape/, "cape"],
  [/nœud/, "noeud"],
  [/lunettes/, "lunettes"],
  [/trèfle/, "trefle"],
  [/clé/, "cle"],
  [/enveloppe|carte postale/, "enveloppe"],
  [/ruban/, "ruban"],
  [/bouton/, "bouton"],
  [/boussole/, "boussole"],
  [/carnet/, "carnet"],
  [/baguette de batteur/, "batterie"],
  [/corde/, "corde"],
  [/casque/, "casque"],
  [/lanterne/, "lanterne"],
  [/plaid/, "plaid"],
  [/badge/, "badge"],
  [/lavande/, "lavande"],
  [/lacet/, "baskets"],
  [/bague/, "bague"],
];

/** Le dessin d'un porte-bonheur (texte de l'horoscope), ou `null` s'il n'en a pas */
export function dessinPorteBonheur(texte: string) {
  const t = texte.replace(/ | /g, " ").toLowerCase();
  // « baguette de batteur » avant « baguette magique » : le plus précis d'abord
  if (/baguette de batteur/.test(t)) return "batterie";
  for (const [motif, id] of PB_DES_TEXTES) if (motif.test(t)) return id;
  return null;
}

// ----------------------------------------------------------------------
// La lune
// ----------------------------------------------------------------------

const MOIS_LUNAIRE = 29.530588853;
/** Une nouvelle lune de référence : 6 janvier 2000, 18 h 14 UTC (en jours depuis 1970) */
const NOUVELLE_LUNE = Date.UTC(2000, 0, 6, 18, 14) / 864e5;

/** L'âge de la lune (0 = nouvelle lune, 0,5 = pleine lune) vers midi, heure de Paris */
export function ageLune(numero: number) {
  const f = ((numero + 0.46 - NOUVELLE_LUNE) / MOIS_LUNAIRE) % 1;
  return f < 0 ? f + 1 : f;
}

const PHASES = [
  "nouvelle lune",
  "premier croissant",
  "premier quartier",
  "lune gibbeuse croissante",
  "pleine lune",
  "lune gibbeuse décroissante",
  "dernier quartier",
  "dernier croissant",
] as const;

/** « pleine lune », « premier croissant »… */
export const nomPhase = (f: number) => PHASES[Math.round(f * 8) % 8];

/**
 * Le tracé de la partie éclairée de la lune (centre cx, cy, rayon r) :
 * le demi-disque du côté éclairé, fermé par le terminateur (une demi-ellipse).
 * Croissante : éclairée à droite (hémisphère nord).
 */
export function traceLune(f: number, cx: number, cy: number, r: number) {
  const k = Math.cos(2 * Math.PI * f); // 1 = nouvelle, -1 = pleine
  const rx = Math.abs(k) * r;
  const croissante = f < 0.5;
  const haut = `${cx} ${cy - r}`;
  const bas = `${cx} ${cy + r}`;
  const arrondi = (v: number) => Math.round(v * 100) / 100;
  // Bord éclairé : demi-cercle à droite (croissante) ou à gauche (décroissante)
  const bord = `M${haut}A${r} ${r} 0 0 ${croissante ? 1 : 0} ${bas}`;
  // Terminateur, du bas vers le haut : bombé vers le côté éclairé (croissant)
  // ou vers l'ombre (gibbeuse)
  const gibbeuse = k < 0;
  const balayage = croissante ? (gibbeuse ? 1 : 0) : gibbeuse ? 0 : 1;
  return `${bord}A${arrondi(rx)} ${r} 0 0 ${balayage} ${haut}Z`;
}

// ----------------------------------------------------------------------
// Le tirage du jour (fixe pour un signe et un jour)
// ----------------------------------------------------------------------

function graine(n: number) {
  let a = n >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const IDS_CIELS = Object.keys(CIELS_DU_JOUR) as IdCiel[];
/** Un ordre mélangé des décors, fixe */
const ORDRE_CIELS = (() => {
  const r = graine(2027);
  const t = [...IDS_CIELS];
  for (let i = t.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [t[i], t[j]] = [t[j], t[i]];
  }
  return t;
})();

/**
 * Le décor du jour : chaque signe avance de 5 crans par jour dans l'ordre
 * mélangé (5 et 14 sont premiers entre eux : deux jours qui se suivent n'ont
 * jamais le même décor, et le cycle complet dure 14 jours).
 */
export function cielDuJour(numero: number, rang: number): IdCiel {
  const n = ORDRE_CIELS.length;
  return ORDRE_CIELS[(((numero * 5 + rang * 3) % n) + n) % n];
}

/** La finition du jour : 62 % normale, 24 % brillante, 11 % holographique, 3 % dorée */
export function finitionDuJour(numero: number, rang: number, festival: boolean): IdFinition {
  if (festival) return "doree";
  const x = graine(numero * 7919 + rang * 104729 + 2027)();
  return x < 0.03 ? "doree" : x < 0.14 ? "holographique" : x < 0.38 ? "brillante" : "normale";
}

/** La couche du jour d'une carte de signe */
export function coucheDuJour(numero: number, rang: number, porteBonheur: string): CoucheDuJour {
  return {
    lune: Math.round(ageLune(numero) * 1000) / 1000,
    ciel: cielDuJour(numero, rang),
    pb: dessinPorteBonheur(porteBonheur) ?? "etoile",
  };
}

/** La description de la couche du jour, pour le texte de remplacement */
export const altDuJour = (c: CoucheDuJour, porteBonheur: string) =>
  `${nomPhase(c.lune)}, ${CIELS_DU_JOUR[c.ciel as IdCiel]} et, dans un médaillon, le porte-bonheur du jour : ${porteBonheur}`;
