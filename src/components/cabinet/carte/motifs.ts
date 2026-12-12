// La boîte à motifs des gravures : les objets du festival (platine, haut-de-
// forme, lanterne, guitare…) et les décors du domaine (château fort, scène sur
// pilotis, orangerie, camping, rideau de théâtre…), dessinés à la main en SVG
// dans le même style de linogravure que gravures.ts (noir d'imprimerie, aplats
// décalés, tailles, hachures, trames). Un motif est dessiné autour de (0, 0),
// dans une boîte d'environ 90 × 90 : on le pose où l'on veut (place), en grand
// sur une carte de festivalier ou en petit dans le médaillon du porte-bonheur
// de la carte du jour (boule de cristal).
//
// Utilisé seulement à la construction du site. Pas de ragondin, aucun visage,
// jamais d'alcool.

import {
  ENCRE,
  VERT,
  ROSE,
  OR,
  PAPIER,
  alea,
  aplat,
  chemin,
  coeur,
  eclat,
  fond,
  hachures,
  maconnerie,
  n,
  poly,
  poussiere,
  taille,
  trait,
  trame,
  vagues,
  type Pt,
} from "./gravures";

export { ENCRE, VERT, ROSE, OR, PAPIER };

/** Le contexte d'un dessin : préfixe des identifiants, définitions, hasard fixe. */
export interface K {
  p: string;
  defs: string[];
  i: number;
  g: () => number;
  /** Dessin en petit (médaillon) : sans hachures ni détails fins */
  petit: boolean;
}

export const nouveauK = (p: string, graine: number, petit = false): K => ({ p, defs: [], i: 0, g: alea(graine), petit });
export const uid = (k: K) => `${k.p}-${k.i++}`;

// ----------------------------------------------------------------------
// Formes
// ----------------------------------------------------------------------

export const C = (cx: number, cy: number, r: number) =>
  `M${n(cx - r)} ${n(cy)}a${n(r)} ${n(r)} 0 1 0 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-2 * r)} 0Z`;
export const E = (cx: number, cy: number, rx: number, ry: number) =>
  `M${n(cx - rx)} ${n(cy)}a${n(rx)} ${n(ry)} 0 1 0 ${n(2 * rx)} 0a${n(rx)} ${n(ry)} 0 1 0 ${n(-2 * rx)} 0Z`;
export const R = (x: number, y: number, w: number, h: number, r = 0) =>
  r
    ? `M${n(x + r)} ${n(y)}h${n(w - 2 * r)}a${r} ${r} 0 0 1 ${r} ${r}v${n(h - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${r}h${n(-(w - 2 * r))}a${r} ${r} 0 0 1 ${-r} ${-r}v${n(-(h - 2 * r))}a${r} ${r} 0 0 1 ${r} ${-r}Z`
    : `M${n(x)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}Z`;
/** Une étoile à `b` branches */
export const ETOILE = (cx: number, cy: number, r1: number, r2: number, b = 5, rot = -90) =>
  poly(
    Array.from({ length: b * 2 }, (_, i) => {
      const a = ((rot + (i * 180) / b) * Math.PI) / 180;
      const r = i % 2 ? r2 : r1;
      return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as Pt;
    }),
  );
/** Polygone d'un rectangle (pour les hachures) */
export const zone = (x: number, y: number, w: number, h: number): Pt[] => [
  [x, y],
  [x + w, y],
  [x + w, y + h],
  [x, y + h],
];

/** Un objet : aplat de couleur décalé, contour noir. */
export const forme = (d: string, couleur: string, w = 1.8) =>
  aplat(d, couleur) + chemin(d, `fill="none" stroke="${ENCRE}" stroke-width="${w}" stroke-linejoin="round"`);
/** Un aplat noir (pas de décalage : c'est le noir lui-même) */
export const noir = (d: string) => chemin(d, `fill="${ENCRE}"`);
export const plein = (d: string, couleur: string) => chemin(d, `fill="${couleur}"`);
export const contour = (d: string, w = 1.8, couleur = ENCRE) =>
  chemin(d, `fill="none" stroke="${couleur}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`);
/** Un reflet taillé (trait effilé, papier) */
export const reflet = (x1: number, y1: number, x2: number, y2: number, w = 1.2, couleur = PAPIER) =>
  chemin(taille(x1, y1, x2, y2, w), `fill="${couleur}"`);
export { trait, chemin, poly, taille, eclat, coeur };

/** Des hachures d'ombre dans un objet (découpées à sa forme). */
export function ombre(k: K, d: string, z: Pt[], angle = 50, ecart = 2.3, w = 0.85) {
  if (k.petit) return "";
  const id = uid(k);
  k.defs.push(`<clipPath id="${id}"><path d="${d}"/></clipPath>`);
  return `<g clip-path="url(#${id})">${chemin(hachures(z, angle, ecart, w, k.i * 7 + 3), `fill="${ENCRE}"`)}</g>`;
}

/** Une trame de points dans une forme. */
export function tramee(k: K, d: string, couleur: string, rr = 0.6, pas = 2.8, angle = 30) {
  const id = uid(k);
  k.defs.push(trame(id, couleur, rr, pas, angle));
  return chemin(d, `fill="url(#${id})"`);
}

/** Découpe un dessin à une forme. */
export function dans(k: K, d: string, contenu: string) {
  const id = uid(k);
  k.defs.push(`<clipPath id="${id}"><path d="${d}"/></clipPath>`);
  return `<g clip-path="url(#${id})">${contenu}</g>`;
}

/** Pose un motif en (x, y), à l'échelle s, tourné de r degrés. */
export const place = (contenu: string, x: number, y: number, s = 1, r = 0) =>
  `<g transform="translate(${n(x)} ${n(y)})${r ? ` rotate(${r})` : ""}${s !== 1 ? ` scale(${s})` : ""}">${contenu}</g>`;
/** Le même motif, retourné (miroir) */
export const miroir = (contenu: string) => `<g transform="scale(-1 1)">${contenu}</g>`;

/** De petits éclats (étoiles à quatre branches) */
export const eclats = (pts: [number, number, number][], couleur = PAPIER) =>
  chemin(pts.map(([x, y, r]) => eclat(x, y, r)).join(""), `fill="${couleur}"`);

/** Une note de musique (croche), tête en (x, y) */
export const note = (x: number, y: number, s = 1, couleur = PAPIER) =>
  `<g transform="translate(${n(x)} ${n(y)}) scale(${s})">` +
  chemin(`${E(0, 0, 4.2, 3.1)}`, `fill="${couleur}" stroke="${ENCRE}" stroke-width="1" transform="rotate(-20)"`) +
  trait("M3.6 -1V-16C6 -12 10 -11 10 -6", ENCRE, 2.6) +
  trait("M3.6 -1V-16C6 -12 10 -11 10 -6", couleur, 1.1) +
  `</g>`;

// ----------------------------------------------------------------------
// Les objets
// ----------------------------------------------------------------------

type Motif = (k: K) => string;

/** Une chouette effraie en vol, vue de dos (ailes ouvertes) */
const effraie: Motif = (k) => {
  const aile = "M-5 -6C-14 -16 -30 -22 -47 -18C-41 -13 -43 -9 -37 -7C-41 -2 -37 2 -31 2C-33 7 -27 10 -21 8C-19 12 -11 12 -6 8Z";
  const plumes = [0, 1, 2, 3].map((i) => taille(-8 - i * 2, -4 + i * 3, -38 + i * 5, -13 + i * 5.5, 0.9)).join("");
  const unAile =
    forme(aile, OR, 1.6) +
    ombre(k, aile, [[-48, -2], [-4, -2], [-4, 14], [-48, 14]], 30, 2) +
    chemin(plumes, `fill="${ENCRE}"`) +
    reflet(-10, -10, -32, -17, 0.9);
  const corps = "M0 -12C7 -12 9 -4 8 4C7 12 4 18 0 23C-4 18 -7 12 -8 4C-9 -4 -7 -12 0 -12Z";
  return (
    unAile +
    miroir(unAile) +
    forme("M-5 20L0 29L5 20Z", PAPIER, 1.2) +
    forme(corps, PAPIER) +
    ombre(k, corps, zone(1, -12, 10, 36), 70, 2) +
    forme(C(0, -16, 7.6), PAPIER) +
    ombre(k, C(0, -16, 7.6), zone(2, -24, 8, 16), 70, 2) +
    reflet(-3, -20, -4, -13, 0.8, ROSE)
  );
};

/** Une platine vinyle, vue de dessus */
const platine: Motif = (k) => {
  let sillons = "";
  for (let r = 12; r < 26; r += 2.4)
    for (const [a0, a1] of [
      [200, 250],
      [20, 72],
    ]) {
      const d0 = (a0 * Math.PI) / 180;
      const d1 = (a1 * Math.PI) / 180;
      sillons += `M${n(-10 + r * Math.cos(d0))} ${n(r * Math.sin(d0))}A${r} ${r} 0 0 1 ${n(-10 + r * Math.cos(d1))} ${n(r * Math.sin(d1))}`;
    }
  const bras = "M31 -21L24 6L12 13";
  return (
    forme(R(-47, -33, 94, 66, 5), VERT, 2) +
    ombre(k, R(-47, -33, 94, 66, 5), zone(20, -33, 30, 66), 60, 2.4) +
    forme(C(-10, 0, 27.5), OR, 1.4) +
    noir(C(-10, 0, 25.5)) +
    trait(sillons, PAPIER, 0.55) +
    forme(C(-10, 0, 8.5), ROSE, 1.2) +
    plein(C(-10, 0, 1.4), PAPIER) +
    forme(C(31, -21, 5.2), OR, 1.4) +
    plein(C(31, -21, 1.8), ENCRE) +
    trait(bras, ENCRE, 3.4) +
    trait(bras, PAPIER, 1.1) +
    forme(poly([[7, 11], [15, 9], [16, 15.5], [8, 17.5]]), OR, 1.1) +
    forme(C(30, 22, 3.4), ROSE, 1.1) +
    forme(C(39, 22, 3.4), PAPIER, 1.1) +
    forme(R(36, -6, 5, 18, 2), ENCRE, 1) +
    reflet(-40, -28, -20, -29, 1, PAPIER)
  );
};

/** Une lampe frontale (sans le faisceau, ajouté par la carte) */
const frontale: Motif = (k) => {
  const bande = `${E(-8, 4, 25, 10)}${E(-8, 4, 19, 6)}`;
  return (
    chemin(bande, `fill="${ROSE}" fill-rule="evenodd" transform="translate(1.1 .7)"`) +
    chemin(bande, `fill="none" stroke="${ENCRE}" stroke-width="1.6"`) +
    trait("M-24 -2L-22 10M-14 -5L-12 14M0 -5L-1 14", ENCRE, 0.9) +
    forme(R(9, -9, 19, 20, 4), OR) +
    ombre(k, R(9, -9, 19, 20, 4), zone(20, -9, 9, 20), 70, 1.9) +
    forme(C(24, 1, 6.6), PAPIER, 1.6) +
    plein(C(24, 1, 3), ROSE) +
    reflet(21, -2, 24, -4, 0.8) +
    forme(R(13, -13, 8, 4, 1.5), ENCRE, 1)
  );
};

/** Une basket, de profil */
const basket = (k: K, couleur: string) => {
  const dessus = "M-26 6C-27 -3 -22 -11 -14 -13L-5 -15C1 -11 8 -8 17 -6C25 -4 29 0 29 6Z";
  const semelle = "M-29 6H31C31 11 27 14 21 14H-22C-27 14 -29 10 -29 6Z";
  return (
    forme(dessus, couleur) +
    ombre(k, dessus, zone(0, -10, 30, 18), 60, 2) +
    forme(semelle, PAPIER, 1.6) +
    trait("M-26 10H29", ENCRE, 0.8) +
    trait("M-12 -12L-6 -4M-8 -13L-2 -6M-4 -13L2 -7", PAPIER, 1.4) +
    trait("M-12 -12L-6 -4M-8 -13L-2 -6M-4 -13L2 -7", ENCRE, 0.5) +
    forme(ETOILE(9, -1, 6, 2.6), OR, 0.9) +
    trait("M-14 -13C-18 -24 -10 -28 -6 -22", ROSE, 1.6)
  );
};
const baskets: Motif = (k) => place(basket(k, ROSE), -10, -10, 1, -12) + place(basket(k, VERT), 14, 18, 0.95, 8);

/** Une boule à facettes */
const facettes: Motif = (k) => {
  const boule = C(0, 0, 30);
  let grille = "";
  for (let y = -24; y <= 24; y += 6) {
    const l = Math.sqrt(900 - y * y);
    grille += `M${n(-l)} ${y}Q0 ${n(y + y * 0.15)} ${n(l)} ${y}`;
  }
  for (const rx of [7, 15, 23]) grille += `M0 -30A${rx} 30 0 0 0 0 30M0 -30A${rx} 30 0 0 1 0 30`;
  grille += "M0 -30V30";
  const g = alea(5);
  let pastilles = "";
  let roses = "";
  for (let i = 0; i < 26; i++) {
    const x = -27 + g() * 54;
    const y = -27 + g() * 54;
    if (x * x + y * y > 700) continue;
    const s = R(n(x), n(y), 4.2, 4.2);
    if (g() < 0.45) roses += s;
    else pastilles += s;
  }
  return (
    trait("M0 -31V-60", ENCRE, 1.6) +
    trait("M-2 -40H2M-2 -48H2M-2 -56H2", ENCRE, 1) +
    forme(boule, PAPIER, 2) +
    dans(k, boule, plein(pastilles, OR) + plein(roses, ROSE) + trait(grille, ENCRE, 0.8)) +
    ombre(k, boule, [[2, 10], [30, -6], [30, 30], [-10, 30]], 40, 2.1, 0.8) +
    eclats([
      [-11, -13, 6],
      [16, -18, 3],
    ])
  );
};

/** Un casque audio */
const casque: Motif = (k) => {
  const arceau = "M-31 6C-33 -32 33 -32 31 6";
  const coque = R(-41, -4, 15, 30, 6);
  return (
    trait(arceau, ENCRE, 9) +
    trait(arceau, OR, 4.6) +
    reflet(-22, -18, -8, -25, 1, PAPIER) +
    forme(coque, ROSE) +
    ombre(k, coque, zone(-33, -4, 8, 30), 70, 1.8) +
    forme(R(-28, 0, 5, 22, 2.5), ENCRE, 1) +
    miroir(forme(coque, ROSE) + forme(R(-28, 0, 5, 22, 2.5), ENCRE, 1)) +
    trait("M-34 26C-34 34 -26 34 -26 40C-26 46 -36 44 -34 50", ENCRE, 1.6) +
    forme(ETOILE(-33.5, 11, 4.5, 2), OR, 0.8)
  );
};

/** Un lampion de papier */
const lampion: Motif = (k) => {
  const corps = E(0, 0, 21, 24);
  let cotes = "";
  for (const rx of [7, 14]) cotes += `M0 -24A${rx} 24 0 0 0 0 24M0 -24A${rx} 24 0 0 1 0 24`;
  for (const y of [-14, -4, 6, 16]) {
    const l = 21 * Math.sqrt(1 - (y * y) / 576);
    cotes += `M${n(-l)} ${y}Q0 ${n(y + 3)} ${n(l)} ${y}`;
  }
  return (
    trait("M0 -27V-60", ENCRE, 1.2) +
    forme(corps, ROSE, 1.8) +
    tramee(k, corps, OR, 0.5, 2.6) +
    trait(cotes, ENCRE, 0.7) +
    ombre(k, corps, zone(6, -24, 16, 48), 70, 2.2, 0.7) +
    forme(R(-9, -28, 18, 5, 1.5), ENCRE, 1) +
    forme(R(-9, 23, 18, 5, 1.5), ENCRE, 1) +
    trait("M-4 28V40M0 28V42M4 28V40", OR, 1.2) +
    reflet(-12, -10, -10, 4, 1.2)
  );
};

/** Une étoile filante (étoile et traînée vers le bas à gauche) */
const etoileFilante: Motif = () =>
  chemin(
    taille(-6, 4, -70, 38, 3.4) + taille(-4, 8, -56, 46, 2) + taille(-8, -1, -60, 22, 1.6),
    `fill="${PAPIER}"`,
  ) +
  chemin(taille(-10, 6, -44, 26, 1.6), `fill="${ROSE}"`) +
  forme(ETOILE(0, 0, 15, 6.4, 5, -80), OR, 1.6) +
  reflet(-3, -6, 1, -9, 0.9) +
  eclats([
    [14, -14, 4],
    [-24, -8, 3],
  ]);

/** Une enceinte de concert */
const enceinte: Motif = (k) => {
  const caisse = R(-25, -42, 50, 84, 3);
  const hp = (y: number, r: number) =>
    noir(C(0, y, r)) + trait(C(0, y, r * 0.74), OR, 1.4) + forme(C(0, y, r * 0.34), PAPIER, 1) + reflet(-r * 0.6, y - r * 0.4, -r * 0.2, y - r * 0.75, 0.8);
  return (
    forme(caisse, VERT, 2) +
    ombre(k, caisse, zone(10, -42, 16, 84), 70, 2.2) +
    hp(18, 16) +
    hp(-22, 9) +
    [[-20, -37], [20, -37], [-20, 37], [20, 37]].map(([x, y]) => plein(C(x, y, 1.4), OR)).join("") +
    trait("M32 -10C38 -4 38 6 32 12M38 -16C46 -6 46 10 38 20M-32 -10C-38 -4 -38 6 -32 12M-38 -16C-46 -6 -46 10 -38 20", PAPIER, 1.4)
  );
};

/** Une lunette astronomique sur son trépied */
const lunette: Motif = (k) => {
  const tube =
    `<g transform="rotate(-30)">` +
    forme(R(-38, -7, 64, 14, 2), VERT) +
    ombre(k, R(-38, -7, 64, 14, 2), zone(-38, 1, 64, 6), 0, 1.8) +
    forme(R(24, -9.5, 13, 19, 1.5), OR) +
    forme(R(-46, -3.5, 9, 7, 1), ENCRE, 1) +
    plein(R(-14, -7, 4, 14), OR) +
    plein(R(6, -7, 4, 14), OR) +
    reflet(-30, -4, 16, -4, 0.9) +
    `</g>`;
  return (
    trait("M0 6L-20 44M0 6L18 44M0 6L1 46", ENCRE, 2.6) +
    trait("M-10 26L10 26", ENCRE, 1) +
    tube +
    forme(C(0, 4, 4.6), OR, 1.3)
  );
};

/** Un croissant de lune et son hamac (une petite étoile y dort) */
const hamac: Motif = (k) => {
  // Deux cercles : le croissant est le grand moins le petit
  const [ax, ay, ar] = [0, 0, 38];
  const [bx, by, br] = [15, -11, 33];
  const d = Math.hypot(bx - ax, by - ay);
  const a = (ar * ar - br * br + d * d) / (2 * d);
  const h = Math.sqrt(ar * ar - a * a);
  const mx = ax + (a * (bx - ax)) / d;
  const my = ay + (a * (by - ay)) / d;
  const p1: Pt = [mx + (h * (by - ay)) / d, my - (h * (bx - ax)) / d];
  const p2: Pt = [mx - (h * (by - ay)) / d, my + (h * (bx - ax)) / d];
  const croissant = `M${n(p1[0])} ${n(p1[1])}A${ar} ${ar} 0 1 0 ${n(p2[0])} ${n(p2[1])}A${br} ${br} 0 1 1 ${n(p1[0])} ${n(p1[1])}Z`;
  const [h1, h2] = p1[1] < p2[1] ? [p1, p2] : [p2, p1];
  const toile = `M${n(h1[0])} ${n(h1[1])}C${n(h1[0] + 6)} ${n(h1[1] + 30)} ${n(h2[0] - 10)} ${n(h2[1] - 2)} ${n(h2[0])} ${n(h2[1])}C${n(h2[0] - 18)} ${n(h2[1] - 10)} ${n(h1[0] - 2)} ${n(h1[1] + 18)} ${n(h1[0])} ${n(h1[1])}Z`;
  return (
    forme(croissant, ROSE, 2) +
    ombre(k, croissant, [[-40, -10], [0, -10], [0, 40], [-40, 40]], 40, 2.2) +
    reflet(-30, -10, -24, 12, 1.4) +
    forme(toile, PAPIER, 1.4) +
    trait(
      Array.from({ length: 5 }, (_, i) => {
        const t = (i + 1) / 6;
        return `M${n(h1[0] + (h2[0] - h1[0]) * t)} ${n(h1[1] + (h2[1] - h1[1]) * t)}l${n(-4 + t * 2)} ${n(10 - t * 6)}`;
      }).join(""),
      ENCRE,
      0.6,
    ) +
    forme(ETOILE((h1[0] + h2[0]) / 2 - 4, (h1[1] + h2[1]) / 2 + 6, 7, 3), OR, 1.1)
  );
};

/** Un haut-de-forme renversé d'où tout s'échappe */
const chapeau: Motif = (k) => {
  const calotte = "M-19 -8L-15 34C-15 37 15 37 15 34L19 -8Z";
  return (
    trait("M-2 -14C-14 -24 -2 -34 -14 -44C-22 -50 -30 -46 -34 -52", ENCRE, 6) +
    trait("M-2 -14C-14 -24 -2 -34 -14 -44C-22 -50 -30 -46 -34 -52", ROSE, 3.4) +
    forme(ETOILE(10, -36, 9, 3.8), OR, 1.2) +
    forme(ETOILE(26, -22, 6, 2.6), PAPIER, 1) +
    forme(ETOILE(-28, -26, 5, 2.2), OR, 1) +
    noir(calotte) +
    reflet(-11, 0, -9, 28, 1.6) +
    reflet(-5, 4, -4, 24, 0.8) +
    forme(R(-18.4, 0, 36.8, 7), ROSE, 1.2) +
    noir(E(0, -9, 32, 8)) +
    plein(E(0, -10, 21, 4.6), VERT) +
    trait(E(0, -9, 32, 8), PAPIER, 0.6) +
    ombre(k, calotte, zone(6, -8, 14, 44), 75, 2, 0.5)
  );
};

/** Une baguette magique et sa gerbe d'étincelles */
const baguette: Motif = () =>
  `<g transform="rotate(-35)">` +
  noir(R(-42, -3.2, 76, 6.4, 1.6)) +
  forme(R(26, -3.4, 12, 6.8, 1.4), PAPIER, 1.2) +
  forme(R(-44, -3.4, 9, 6.8, 1.4), PAPIER, 1.2) +
  reflet(-30, -1.4, 20, -1.4, 0.7) +
  `</g>` +
  forme(ETOILE(36, -26, 12, 5), OR, 1.4) +
  eclats(
    [
      [22, -42, 5],
      [48, -10, 4],
      [44, -44, 3.4],
      [12, -30, 2.6],
      [54, -30, 2.4],
    ],
    PAPIER,
  ) +
  chemin(eclat(28, -50, 3) + eclat(52, -18, 2.4), `fill="${ROSE}"`);

/** Trois balles en mousse qui se multiplient */
const balles: Motif = (k) =>
  [
    [-28, 10, 10],
    [0, -10, 10.5],
    [28, 10, 10],
  ]
    .map(
      ([x, y, r]) =>
        forme(C(x, y, r), ROSE, 1.6) +
        ombre(k, C(x, y, r), zone(x - 2, y - r, r + 2, 2 * r), 50, 1.9) +
        reflet(x - r * 0.55, y - r * 0.25, x - r * 0.2, y - r * 0.6, 1),
    )
    .join("") +
  trait("M-16 2C-12 -6 -8 -10 -12 -12M12 -12C8 -10 12 -4 16 2", PAPIER, 1);

/** Trois anneaux enlacés */
const anneaux: Motif = () => {
  const anneau = (cx: number, r: number) => trait(C(cx, 0, r), ENCRE, 7.6) + trait(C(cx, 0, r), OR, 3.8);
  const arc = (cx: number, r: number, a0: number, a1: number) => {
    const p = (a: number): Pt => [cx + r * Math.cos((a * Math.PI) / 180), r * Math.sin((a * Math.PI) / 180)];
    const [x0, y0] = p(a0);
    const [x1, y1] = p(a1);
    const d = `M${n(x0)} ${n(y0)}A${r} ${r} 0 0 1 ${n(x1)} ${n(y1)}`;
    return `<path d="${d}" fill="none" stroke="${ENCRE}" stroke-width="7.6"/><path d="${d}" fill="none" stroke="${OR}" stroke-width="3.8"/>`;
  };
  return (
    anneau(-22, 19) +
    anneau(0, 19) +
    anneau(22, 19) +
    arc(-22, 19, -70, -38) +
    arc(0, 19, -70, -38) +
    trait("M-34 -8C-32 -14 -28 -16 -24 -17M-12 -8C-10 -14 -6 -16 -2 -17M10 -8C12 -14 16 -16 20 -17", PAPIER, 0.9)
  );
};

/** Un éventail de cartes, l'as de cœur dessus */
const cartes: Motif = (k) => {
  const carte = (rot: number, face: boolean) => {
    const c = R(-14, -46, 28, 40, 3);
    return (
      `<g transform="translate(0 34) rotate(${rot})">` +
      forme(c, face ? PAPIER : VERT, 1.5) +
      (face
        ? forme(coeur(0, -27, 0.75), ROSE, 1) + trait("M-10 -36L-8 -42L-6 -36M-9.4 -38H-6.6", ENCRE, 0.9)
        : dans(k, c, trait(Array.from({ length: 10 }, (_, i) => `M${-26 + i * 6} -46l24 40M${-26 + i * 6} -6l24 -40`).join(""), PAPIER, 0.5)) +
          contour(R(-11, -43, 22, 34, 2), 0.7, PAPIER)) +
      `</g>`
    );
  };
  return carte(-40, false) + carte(-20, false) + carte(0, false) + carte(20, false) + carte(38, true);
};

/** Une colombe s'envole d'un foulard */
const colombe: Motif = (k) => {
  const corps = "M-22 6C-14 -1 2 -4 14 -2C20 -1 25 2 28 5C24 7 20 7 16 7C8 11 -6 13 -14 11L-27 15L-23 6Z";
  const aile1 = "M-4 -1C-7 -16 -3 -31 8 -40C8 -29 12 -18 10 -3Z";
  const aile2 = "M3 -2C7 -14 17 -22 30 -25C24 -16 22 -8 13 -1Z";
  const foulard = "M-32 30C-21 20 -7 27 0 21C6 27 20 20 31 30L25 44C15 38 4 42 -2 36C-8 42 -21 38 -27 44Z";
  return (
    forme(foulard, ROSE) +
    ombre(k, foulard, zone(-32, 34, 64, 12), 20, 2) +
    trait("M-24 34C-14 30 -6 34 0 30M6 32C14 28 20 32 26 34", ENCRE, 0.8) +
    forme(aile2, PAPIER, 1.4) +
    forme(corps, PAPIER, 1.6) +
    ombre(k, corps, zone(-24, 6, 52, 10), 20, 1.8, 0.6) +
    forme(aile1, PAPIER, 1.4) +
    chemin(taille(-2, -6, 4, -30, 0.7) + taille(3, -5, 8, -26, 0.6) + taille(8, -4, 20, -18, 0.6), `fill="${ENCRE}"`) +
    forme("M27 4L33 5.5L27 7Z", OR, 0.8) +
    plein(C(22, 2, 1.1), ENCRE)
  );
};

/** Des foulards noués, qui ne finissent pas */
const foulard: Motif = () => {
  const couleurs = [ROSE, OR, VERT, PAPIER, ROSE, OR, VERT];
  let s = "";
  for (let i = 0; i < 7; i++) {
    const x = -48 + i * 16;
    const y = 16 * Math.sin(x / 15);
    const a = (Math.atan(16 / 15 * Math.cos(x / 15)) * 180) / Math.PI;
    s += place(forme("M-9 0L0 -8L9 0L0 8Z", couleurs[i], 1.4) + trait("M-5 -3L5 3", ENCRE, 0.5), x, y, 1, a);
    if (i < 6) s += place(forme(C(0, 0, 2.6), ENCRE, 0.6), x + 8, 16 * Math.sin((x + 8) / 15));
  }
  return s;
};

/** Une malle aux secrets : chaînes, cadenas, et des étoiles qui s'échappent */
const malle: Motif = (k) => {
  const caisse = R(-36, -6, 72, 36, 3);
  const couvercle = "M-37 -6V-14C-37 -27 37 -27 37 -14V-6Z";
  let chaine = "";
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    chaine += E(-34 + 68 * t, -2 + 30 * t, 3, 1.8) + E(34 - 68 * t, -2 + 30 * t, 3, 1.8);
  }
  return (
    eclats([
      [-14, -36, 5],
      [8, -42, 4],
      [24, -32, 3],
    ]) +
    forme(ETOILE(-2, -32, 5, 2.2), OR, 1) +
    forme(caisse, VERT, 2) +
    ombre(k, caisse, zone(14, -6, 24, 36), 70, 2.2) +
    forme(couvercle, OR, 2) +
    ombre(k, couvercle, zone(14, -28, 24, 22), 70, 2) +
    trait("M-30 -7H30", PAPIER, 1.2) +
    plein(R(-24, -24, 6, 54), ENCRE) +
    plein(R(18, -24, 6, 54), ENCRE) +
    trait(chaine, ENCRE, 2.6) +
    trait(chaine, PAPIER, 0.9) +
    trait("M-5 8V3C-5 -2 5 -2 5 3V8", ENCRE, 2.4) +
    forme(R(-7, 7, 14, 12, 2), OR, 1.4) +
    plein(R(-1, 10, 2, 5, 1), ENCRE)
  );
};

/** Un sablier dont le sable remonte */
const sablier: Motif = (k) => {
  const verre = "M-17 -34C-17 -12 -3 -6 -3 0C-3 6 -17 12 -17 34H17C17 12 3 6 3 0C3 -6 17 -12 17 -34Z";
  const g = alea(11);
  let grains = "";
  for (let i = 0; i < 16; i++) grains += C(n((g() - 0.5) * 3), n(-26 + g() * 52), 0.7);
  return (
    forme(verre, PAPIER, 1.6) +
    tramee(k, verre, VERT, 0.45, 2.4) +
    forme("M-16 -34H16C15 -25 -15 -25 -16 -34Z", ROSE, 1) +
    forme("M-13 34C-9 28 9 28 13 34Z", ROSE, 1) +
    plein(grains, ROSE) +
    reflet(-12, -28, -8, -12, 1) +
    reflet(-12, 28, -8, 14, 1) +
    forme(R(-26, -41, 52, 7, 1.6), OR) +
    forme(R(-26, 34, 52, 7, 1.6), OR) +
    noir(R(-25, -34, 3.4, 68)) +
    noir(R(21.6, -34, 3.4, 68))
  );
};

/** Un guéridon qui flotte, sa nappe et sa bougie */
const gueridon: Motif = (k) => {
  const nappe = "M-30 -6L-34 16C-28 20 -22 14 -17 19C-12 14 -6 20 0 16C6 20 12 14 17 19C22 14 28 20 34 16L30 -6Z";
  return (
    noir(R(-3, 16, 6, 18)) +
    forme(E(0, 35, 12, 3.4), ENCRE, 1) +
    forme(nappe, ROSE) +
    ombre(k, nappe, zone(-34, 4, 68, 16), 15, 2) +
    forme(E(0, -7, 30, 6), ROSE, 1.6) +
    trait("M-24 -4L-27 14M-10 -2L-11 15M8 -2L9 15M22 -4L26 14", ENCRE, 0.6) +
    forme(R(-3.4, -26, 6.8, 18, 1), PAPIER, 1.3) +
    forme("M0 -40C4 -34 4 -30 0 -28C-4 -30 -4 -34 0 -40Z", OR, 1) +
    trait("M0 -28V-26", ENCRE, 0.8) +
    eclats([
      [-14, -26, 3],
      [16, -30, 2.4],
    ])
  );
};

/** Une batterie (grosse caisse étoilée, caisse claire, cymbale) */
const batterie: Motif = (k) =>
  trait("M36 -30L40 36M30 36H50M-40 4L-44 36M-40 4L-34 36", ENCRE, 1.6) +
  forme(E(38, -30, 19, 3.6), OR, 1.4) +
  reflet(28, -31, 44, -31, 0.6) +
  forme(R(-52, -12, 26, 14, 2), OR, 1.6) +
  forme(E(-39, -12, 13, 3), PAPIER, 1.2) +
  forme(R(10, -30, 22, 14, 2), VERT, 1.4) +
  forme(E(21, -30, 11, 2.8), PAPIER, 1) +
  noir(C(0, 12, 27)) +
  forme(C(0, 12, 22), PAPIER, 1.4) +
  ombre(k, C(0, 12, 22), zone(6, -10, 18, 44), 70, 2) +
  forme(ETOILE(0, 13, 14, 6), ROSE, 1.4) +
  [0, 60, 120, 180, 240, 300].map((a) => plein(C(n(24.6 * Math.cos((a * Math.PI) / 180)), n(12 + 24.6 * Math.sin((a * Math.PI) / 180)), 1.4), OR)).join("") +
  chemin(taille(-30, -44, -8, -24, 1.8) + taille(-20, -46, -14, -22, 1.8), `fill="${ENCRE}"`) +
  chemin(taille(-30, -44, -8, -24, 0.7) + taille(-20, -46, -14, -22, 0.7), `fill="${OR}"`);

/** Un micro d'autrefois sur son pied */
const micro: Motif = (k) => {
  const capsule = "M-11 -38C-11 -53 11 -53 11 -38V-27C11 -18 -11 -18 -11 -27Z";
  return (
    noir(R(-1.8, -18, 3.6, 54)) +
    forme(E(0, 38, 19, 4.4), ENCRE, 1) +
    trait("M-15 -36C-15 -16 15 -16 15 -36", ENCRE, 2.2) +
    forme(capsule, OR) +
    dans(k, capsule, trait(Array.from({ length: 9 }, (_, i) => `M-12 ${-52 + i * 4}l24 8M-12 ${-44 + i * 4}l24 -8`).join(""), ENCRE, 0.5)) +
    noir(R(-12, -33, 24, 4)) +
    reflet(-6, -46, -6, -36, 1.2)
  );
};

/** Un ampli, tous les boutons à fond */
const ampli: Motif = (k) =>
  noir(R(-42, -32, 84, 66, 4)) +
  reflet(-36, -30, 30, -30, 0.8) +
  forme(R(-36, -10, 72, 38, 2), VERT, 1.2) +
  tramee(k, R(-36, -10, 72, 38, 2), ENCRE, 0.7, 2.4, 45) +
  forme(R(-36, -27, 72, 11, 1.5), OR, 1.2) +
  [-26, -16, -6, 4, 14, 24].map((x) => forme(C(x, -21.5, 3), PAPIER, 1) + trait(`M${x} -21.5l2 -2`, ENCRE, 0.8)).join("") +
  forme(ETOILE(0, 9, 8, 3.4), ROSE, 1.2);

/** Un médiator géant, une étoile gravée */
const mediator: Motif = (k) => {
  const m = "M0 36C-17 22 -31 3 -31 -14C-31 -29 -17 -35 0 -35C17 -35 31 -29 31 -14C31 3 17 22 0 36Z";
  return (
    forme(m, ROSE, 2.2) +
    ombre(k, m, [[4, -36], [32, -36], [32, 10], [4, 36]], 60, 2.2) +
    forme(ETOILE(0, -6, 14, 6), OR, 1.4) +
    reflet(-22, -24, -12, -30, 1.4) +
    trait(C(0, -6, 19), ENCRE, 0.7)
  );
};

/** Une guitare basse, debout */
const basse: Motif = (k) => {
  const corps = "M-20 26C-25 12 -19 2 -11 1C-7 1 -7 -6 -11 -10C-9 -16 -1 -14 1 -8C3 -4 7 -4 11 -6C21 -8 26 4 22 16C18 32 -16 38 -20 26Z";
  return (
    forme(R(-3.4, -74, 6.8, 70, 1), OR, 1.4) +
    trait(Array.from({ length: 10 }, (_, i) => `M-3.4 ${-68 + i * 6.6}h6.8`).join(""), ENCRE, 0.6) +
    noir("M-4 -73L-7 -90C-6 -94 6 -94 7 -90L4 -73Z") +
    [-78, -84].map((y) => plein(C(-8.6, y, 1.8), OR) + plein(C(8.6, y, 1.8), OR)).join("") +
    forme(corps, VERT, 2) +
    ombre(k, corps, zone(6, -10, 20, 46), 70, 2.2) +
    forme("M-8 2C-2 0 6 4 8 12C10 20 2 24 -4 20C-8 16 -10 8 -8 2Z", ENCRE, 1) +
    forme(R(-5, 4, 10, 4), PAPIER, 0.8) +
    forme(R(-6, 22, 12, 3.4), OR, 0.8) +
    trait("M-1.4 24V-74M1.4 24V-74", PAPIER, 0.45) +
    reflet(-15, 22, -17, 10, 1)
  );
};

/** Une pierre du château qui roule */
const pierre: Motif = (k) => {
  const p = "M-28 10C-32 -6 -22 -24 -4 -26C14 -28 30 -16 30 2C30 18 16 28 -2 28C-16 28 -26 22 -28 10Z";
  return (
    chemin(taille(-34, -14, -70, -14, 1.6) + taille(-36, 0, -80, 0, 2) + taille(-34, 14, -64, 14, 1.4), `fill="${PAPIER}"`) +
    forme(p, OR, 2.2) +
    dans(k, p, chemin(maconnerie(-30, 30, -24, 28, 6.4, 1, 9), `fill="${PAPIER}"`)) +
    ombre(k, p, [[0, 0], [32, -20], [32, 30], [0, 30]], 60, 2.2) +
    trait("M-12 -8C-6 -14 6 -12 8 -4", ENCRE, 1) +
    forme(C(-26, 30, 5), PAPIER, 1) +
    forme(C(-36, 26, 3.6), PAPIER, 1)
  );
};

/** Un blouson clouté, sur son cintre */
const blouson: Motif = (k) => {
  const b =
    "M0 -32C-8 -32 -22 -28 -32 -22C-38 -18 -40 -8 -42 4L-46 34L-34 36L-30 6L-28 40H28L30 6L34 36L46 34L42 4C40 -8 38 -18 32 -22C22 -28 8 -32 0 -32Z";
  const clous = [
    [-30, -18],
    [-24, -22],
    [-18, -25],
    [18, -25],
    [24, -22],
    [30, -18],
    [-22, 30],
    [-14, 30],
    [14, 30],
    [22, 30],
  ];
  return (
    trait("M-4 -34C-6 -42 4 -46 6 -40M0 -36V-32", OR, 1.8) +
    noir(b) +
    reflet(-36, -8, -40, 26, 1.4) +
    reflet(-24, -18, -20, 20, 1) +
    reflet(30, -10, 34, 20, 0.8) +
    trait("M-12 -30L-4 -10L-8 38M12 -30L4 -10", PAPIER, 1) +
    trait("M2 -28L10 38", OR, 1.6) +
    clous.map(([x, y]) => forme(C(x, y, 1.8), OR, 0.6)).join("") +
    forme(ETOILE(-18, 10, 8, 3.4), ROSE, 1) +
    ombre(k, b, zone(20, -30, 28, 70), 70, 2.4, 0.5)
  );
};

/** La tête d'une guitare, une corde qui a lâché */
const corde: Motif = (k) => {
  const tete = "M-14 40V-18C-14 -32 -8 -42 0 -46C8 -42 14 -32 14 -18V40Z";
  const ys = [-28, -14, 0];
  return (
    forme(tete, OR, 2) +
    ombre(k, tete, zone(4, -46, 12, 86), 75, 2) +
    noir(R(-15, 38, 30, 4)) +
    ys.map((y) => forme(C(-21, y, 4.4), PAPIER, 1.2) + forme(C(21, y, 4.4), PAPIER, 1.2) + plein(C(-8, y, 1.8), ENCRE) + plein(C(8, y, 1.8), ENCRE)).join("") +
    trait("M-8 -28L-5 60M-8 -14L-3 60M-8 0L-1 60M8 0L1 60M8 -14L3 60", PAPIER, 0.7) +
    trait("M8 -28L10 20C14 30 28 26 24 18C20 10 10 18 16 26C22 34 34 30 36 22", ENCRE, 1.6) +
    trait("M8 -28L10 20C14 30 28 26 24 18C20 10 10 18 16 26C22 34 34 30 36 22", PAPIER, 0.6) +
    eclats([[37, 20, 4]], ROSE)
  );
};

/** Un éclair */
const eclair: Motif = (k) => {
  const e = "M7 -48L-17 3H0L-11 48L22 -9H5L16 -48Z";
  return (
    chemin(taille(-26, -20, -40, -30, 1.4) + taille(28, 12, 42, 20, 1.4) + taille(-26, 22, -42, 26, 1.2) + taille(26, -30, 40, -38, 1.2), `fill="${PAPIER}"`) +
    forme(e, OR, 2.2) +
    ombre(k, e, [[0, -48], [24, -48], [24, 48], [0, 48]], 60, 2) +
    reflet(4, -40, -10, 0, 1.2)
  );
};

/** Une guitare en forme d'étoile, qui tournoie */
const guitareEtoile: Motif = (k) => {
  const corps = ETOILE(0, 18, 28, 13);
  return (
    forme(R(-3.4, -58, 6.8, 58, 1), OR, 1.4) +
    trait(Array.from({ length: 8 }, (_, i) => `M-3.4 ${-52 + i * 6.6}h6.8`).join(""), ENCRE, 0.6) +
    noir("M-4 -57L-8 -72C-6 -76 6 -76 8 -72L4 -57Z") +
    forme(corps, ROSE, 2) +
    ombre(k, corps, zone(4, -12, 30, 60), 70, 2.2) +
    forme(R(-7, 8, 14, 5), ENCRE, 1) +
    forme(R(-7, 22, 14, 4), OR, 1) +
    trait("M-1.8 26V-58M0 26V-58M1.8 26V-58", PAPIER, 0.4) +
    reflet(-16, 12, -8, 4, 1)
  );
};

/** Une guitare à deux manches */
const deuxManches: Motif = (k) => {
  const corps = "M-31 22C-35 2 -27 -16 -15 -16C-9 -16 -5 -22 0 -22C5 -22 9 -16 15 -16C27 -16 35 2 31 22C27 36 -27 36 -31 22Z";
  const manche = (x: number) =>
    forme(R(x - 3.2, -78, 6.4, 62, 1), OR, 1.3) +
    trait(Array.from({ length: 9 }, (_, i) => `M${x - 3.2} ${-72 + i * 6.4}h6.4`).join(""), ENCRE, 0.5) +
    noir(`M${x - 3.6} -77L${x - 6} -90C${x - 5} -93 ${x + 5} -93 ${x + 6} -90L${x + 3.6} -77Z`);
  return (
    manche(-11) +
    manche(11) +
    forme(corps, ROSE, 2) +
    ombre(k, corps, zone(10, -22, 26, 58), 70, 2.2) +
    [-11, 11].map((x) => forme(R(x - 6, -8, 12, 4.4), ENCRE, 0.8) + forme(R(x - 6, 2, 12, 4.4), PAPIER, 0.8) + forme(R(x - 6, 16, 12, 3.4), OR, 0.8)).join("") +
    trait("M-12.6 18V-78M-9.4 18V-78M9.4 18V-78M12.6 18V-78", PAPIER, 0.4) +
    reflet(-24, 22, -26, 6, 1.2)
  );
};

/** Un masque de velours, ses plumes et sa baguette */
const masque: Motif = (k) => {
  const m = "M-34 -4C-34 -16 -20 -18 0 -10C20 -18 34 -16 34 -4C34 8 20 14 8 8C4 6 2 10 0 10C-2 10 -4 6 -8 8C-20 14 -34 8 -34 -4Z";
  const oeil = (x: number) => `M${x - 10} -3C${x - 6} -9 ${x + 6} -9 ${x + 10} -3C${x + 6} 2 ${x - 6} 2 ${x - 10} -3Z`;
  return (
    [
      [-20, -14, -30],
      [-14, -16, -12],
      [-26, -10, -48],
    ]
      .map(([x, y, r]) =>
        place(forme("M0 0C-6 -10 -6 -30 0 -40C6 -30 6 -10 0 0Z", r === -12 ? ROSE : OR, 1.2) + trait("M0 -2V-38", ENCRE, 0.6) + trait("M0 -10l-3 -4M0 -18l-3 -4M0 -26l-3 -4M0 -10l3 -4M0 -18l3 -4M0 -26l3 -4", ENCRE, 0.5), x, y, 1, r),
      )
      .join("") +
    trait("M30 4L44 40", ENCRE, 3) +
    trait("M30 4L44 40", OR, 1.2) +
    forme(m, ROSE, 2) +
    ombre(k, m, zone(8, -18, 28, 32), 70, 2) +
    plein(oeil(-15), VERT) +
    plein(oeil(15), VERT) +
    contour(oeil(-15) + oeil(15), 1.4) +
    trait("M-30 -8C-26 -12 -22 -12 -20 -10M30 -8C26 -12 22 -12 20 -10M-4 2C-2 4 2 4 4 2", OR, 1.4) +
    forme(C(0, -8, 2.6), OR, 0.8) +
    reflet(-28, 2, -20, 6, 0.9)
  );
};

/** Une cape brodée d'étoiles */
const cape: Motif = (k) => {
  const c = "M-11 -34H11L38 34C20 41 -20 41 -38 34Z";
  return (
    trait("M0 -46V-38", ENCRE, 1.6) +
    trait("M-6 -44C-6 -50 6 -50 6 -44", OR, 1.8) +
    forme(c, VERT, 2) +
    dans(
      k,
      c,
      chemin(taille(-6, -30, -22, 36, 1.8) + taille(4, -30, 10, 38, 1.4) + taille(8, -32, 30, 34, 1.6), `fill="${ENCRE}"`) +
        [[-18, 4, 4], [6, 12, 3.4], [22, 22, 4.4], [-8, 26, 3], [14, -8, 3], [-24, 26, 2.6]]
          .map(([x, y, r]) => forme(ETOILE(x, y, r, r * 0.42), OR, 0.7))
          .join(""),
    ) +
    forme("M-17 -36C-8 -28 8 -28 17 -36L12 -42H-12Z", ROSE, 1.4) +
    forme(C(0, -32, 3), OR, 1) +
    reflet(-14, -20, -26, 24, 1.2)
  );
};

/** Des lunettes en forme de cœur */
const lunettes: Motif = (k) => {
  const g = coeur(-19, 0, 1.5);
  const d = coeur(19, 0, 1.5);
  return (
    trait("M-40 -6L-48 -14M40 -6L48 -14", ENCRE, 2.4) +
    forme(g, ROSE, 3) +
    forme(d, ROSE, 3) +
    ombre(k, g, zone(-19, -12, 22, 28), 60, 2) +
    ombre(k, d, zone(19, -12, 22, 28), 60, 2) +
    trait("M-6 -6C-3 -10 3 -10 6 -6", ENCRE, 2.6) +
    reflet(-27, -6, -22, -10, 1.1) +
    reflet(11, -6, 16, -10, 1.1)
  );
};

/** Un pot de paillettes renversé */
const paillettes: Motif = (k) => {
  const g = alea(23);
  let s = "";
  for (let i = 0; i < 34; i++) {
    const t = g();
    const x = -8 + t * 56 + (g() - 0.5) * 18;
    const y = -12 - Math.sin(t * Math.PI) * 26 + (g() - 0.5) * 20;
    const c = [OR, ROSE, PAPIER][i % 3];
    s += i % 2 ? forme(C(n(x), n(y), 1.2 + g() * 1.6), c, 0.6) : forme(ETOILE(n(x), n(y), 2.6 + g() * 1.6, 1.1, 4, g() * 40), c, 0.6);
  }
  return (
    `<g transform="translate(-26 14) rotate(-55)">` +
    forme(R(-14, -18, 28, 36, 5), OR, 1.8) +
    tramee(k, R(-14, -18, 28, 36, 5), ROSE, 0.5, 2.2) +
    forme(R(-15, -25, 30, 8, 2), ROSE, 1.4) +
    reflet(-8, -12, -8, 10, 1.2) +
    `</g>` +
    s
  );
};

/** Une couronne de fleurs et de lavande */
const couronne: Motif = () => {
  let s = trait("M-10 16C-14 30 -20 34 -24 42M10 16C14 30 20 34 22 44", ROSE, 2.4);
  s += trait(E(0, 4, 36, 13), VERT, 4.6);
  const fleurs: [number, number, string][] = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    fleurs.push([36 * Math.cos(a), 4 + 13 * Math.sin(a), i % 3 === 0 ? "lavande" : i % 3 === 1 ? ROSE : PAPIER]);
  }
  fleurs.sort((a, b) => a[1] - b[1]);
  for (const [x, y, c] of fleurs) {
    if (c === "lavande") {
      s += trait(`M${n(x)} ${n(y)}l-2 -16`, VERT, 1.2);
      for (let j = 0; j < 5; j++) s += forme(E(n(x - 0.4 * j - 1), n(y - 4 - j * 3), 1.8, 1.3), ROSE, 0.5);
    } else {
      for (let j = 0; j < 5; j++) {
        const b = (j / 5) * Math.PI * 2;
        s += forme(C(n(x + 3.6 * Math.cos(b)), n(y + 3.6 * Math.sin(b)), 2.8), c, 0.7);
      }
      s += forme(C(n(x), n(y), 2), OR, 0.6);
    }
  }
  return s;
};

/** Un nœud papillon géant, à pois */
const noeud: Motif = (k) => {
  const aile = "M-5 -7C-15 -19 -37 -23 -41 -11C-43 -1 -39 11 -41 17C-31 21 -15 15 -5 7Z";
  const pois = [
    [-30, -8],
    [-20, 2],
    [-32, 8],
    [-14, -10],
  ];
  const une = forme(aile, ROSE, 2) + dans(k, aile, pois.map(([x, y]) => plein(C(x, y, 3), PAPIER)).join("")) + ombre(k, aile, zone(-42, 4, 38, 20), 20, 2) + trait("M-8 -2C-16 -4 -24 -2 -30 2", ENCRE, 0.8);
  return une + miroir(une) + forme(R(-7.5, -10, 15, 20, 4), OR, 1.8) + trait("M-4 -6V6M4 -6V6", ENCRE, 0.6);
};

/** Un boa de plumes */
const boa: Motif = () => {
  const g = alea(31);
  let s = "";
  for (let i = 0; i < 26; i++) {
    const t = i / 25;
    const x = -46 + t * 92;
    const y = 18 * Math.sin(t * Math.PI * 2.2) - 4;
    for (let j = 0; j < 7; j++) {
      const a = g() * Math.PI * 2;
      const l = 7 + g() * 6;
      const x2 = x + Math.cos(a) * l;
      const y2 = y + Math.sin(a) * l;
      s += chemin(taille(x, y, x2, y2, 2.2), `fill="${ENCRE}"`) + chemin(taille(x, y, x2, y2, 1.3), `fill="${i % 4 === 3 ? PAPIER : ROSE}"`);
    }
  }
  return s;
};

/** Des ailes de papillon (costume) */
const ailes: Motif = (k) => {
  const haut = "M-1 -2C-10 -32 -40 -42 -45 -22C-47 -8 -27 2 -1 -2Z";
  const bas = "M-1 2C-17 6 -35 20 -29 32C-21 40 -7 24 -1 4Z";
  const une =
    forme(haut, ROSE, 1.8) +
    ombre(k, haut, zone(-46, -14, 46, 14), 30, 2) +
    forme(bas, OR, 1.8) +
    plein(C(-30, -20, 6), VERT) +
    contour(C(-30, -20, 6), 1) +
    plein(C(-30, -20, 2.4), PAPIER) +
    forme(C(-20, 20, 3.4), PAPIER, 0.8) +
    trait("M-2 -2L-36 -26M-2 -1L-40 -12M-2 3L-26 28", ENCRE, 0.6);
  return une + miroir(une) + noir(R(-2.4, -22, 4.8, 46, 2.4)) + trait("M-1 -22C-4 -30 -10 -32 -12 -36M1 -22C4 -30 10 -32 12 -36", ENCRE, 1);
};

/** Une paire de bottes à paillettes */
const bottes: Motif = (k) => {
  const botte = "M-10 -34H10V8C10 13 14 15 24 17C31 19 33 25 31 30H-10Z";
  const une = (couleur: string) =>
    forme(botte, couleur, 1.8) +
    tramee(k, botte, PAPIER, 0.55, 2.6) +
    ombre(k, botte, zone(2, -34, 10, 64), 75, 2) +
    noir(R(-11, 28, 43, 4.4, 1.4)) +
    noir(R(-11, 26, 9, 10, 1)) +
    forme(R(-11, -37, 22, 6, 1.5), OR, 1.2) +
    forme(ETOILE(0, -10, 6, 2.6), OR, 0.9);
  return place(une(ROSE), -14, -2) + place(une(VERT), 16, 4, 1, 4) + eclats([[36, -30, 5], [-34, -20, 4], [40, -6, 3]], OR);
};

/** Une bobine de fil d'or et son aiguille */
const bobine: Motif = (k) => {
  let fil = "";
  for (let y = -15; y <= 15; y += 2.6) fil += `M-13 ${n(y)}L13 ${n(y + 1.4)}`;
  return (
    forme(R(-13, -18, 26, 36), OR, 1.6) +
    trait(fil, ENCRE, 0.5) +
    ombre(k, R(-13, -18, 26, 36), zone(4, -18, 10, 36), 75, 2) +
    forme(E(0, -20, 20, 5), PAPIER, 1.6) +
    forme(E(0, 20, 20, 5), PAPIER, 1.6) +
    plein(E(0, -20, 4, 1.4), ENCRE) +
    trait("M13 2C26 2 34 -10 30 -22C26 -32 38 -40 44 -34", OR, 1.6) +
    noir(poly([[40, -40], [22, 26], [23.6, 26.4], [42, -39.4]])) +
    contour(E(41, -36, 1.2, 2.6), 0.8, PAPIER)
  );
};

/** Un haut-de-forme surmonté d'un lustre lumineux */
const chapeauLustre: Motif = (k) => {
  const calotte = "M-18 8L-15 -30C-15 -34 15 -34 15 -30L18 8Z";
  const bras = "M0 -40C-8 -40 -18 -42 -22 -50M0 -40C8 -40 18 -42 22 -50M0 -44C-4 -46 -10 -50 -10 -56M0 -44C4 -46 10 -50 10 -56";
  const lampes: [number, number][] = [
    [-22, -52],
    [22, -52],
    [-10, -58],
    [10, -58],
    [0, -62],
  ];
  return (
    trait("M0 -34V-62", OR, 1.8) +
    trait(bras, ENCRE, 3) +
    trait(bras, OR, 1.4) +
    lampes.map(([x, y]) => plein(C(x, y, 5.6), ROSE) + forme(C(x, y, 2.8), PAPIER, 0.9)).join("") +
    trait("M-22 -48V-44M22 -48V-44M0 -38V-34", PAPIER, 1) +
    noir(calotte) +
    forme(R(-17, -6, 34, 7), ROSE, 1.2) +
    noir(E(0, 9, 30, 6)) +
    reflet(-11, -26, -10, -8, 1.4) +
    trait(E(0, 9, 30, 6), PAPIER, 0.5) +
    ombre(k, calotte, zone(5, -32, 14, 40), 75, 2, 0.5) +
    eclats([
      [-34, -62, 4],
      [32, -66, 3.4],
    ])
  );
};

/** Une lanterne de camping */
const lanterne: Motif = (k) =>
  trait("M-12 -26C-12 -42 12 -42 12 -26", ENCRE, 2.6) +
  trait("M-12 -26C-12 -42 12 -42 12 -26", OR, 1.2) +
  plein(C(0, 2, 30), ROSE) +
  tramee(k, C(0, 2, 30), PAPIER, 0.7, 3) +
  forme(R(-12, -14, 24, 32, 3), PAPIER, 1.6) +
  forme("M0 -6C5 1 5 7 0 10C-5 7 -5 1 0 -6Z", OR, 1) +
  trait("M-6 -14V18M6 -14V18", ENCRE, 1.4) +
  forme("M-16 -14L-10 -25H10L16 -14Z", ENCRE, 1) +
  forme(R(-15, 18, 30, 8, 2), ENCRE, 1) +
  reflet(-9, -10, -9, 14, 0.9);

/** Une longue-vue tirée */
const longueVue: Motif = (k) =>
  `<g transform="rotate(-18)">` +
  forme(R(-46, -4, 24, 8, 1), OR, 1.4) +
  forme(R(-23, -5.5, 24, 11, 1), ENCRE, 1.4) +
  forme(R(0, -7, 32, 14, 1.5), OR, 1.6) +
  ombre(k, R(0, -7, 32, 14, 1.5), zone(0, 1, 32, 6), 0, 1.6) +
  forme(R(30, -8.5, 5, 17, 1), ENCRE, 1) +
  plein(R(10, -7, 3, 14), ENCRE) +
  reflet(-40, -2, -26, -2, 0.6) +
  reflet(4, -4, 26, -4, 0.8) +
  `</g>`;

/** Une demoiselle (caloptéryx) posée sur un roseau */
const libellule: Motif = () => {
  const aile = (r: number, l: number) => place(forme(E(-l / 2, 0, l / 2, 4.6), ENCRE, 0.8) + trait(`M-2 0H${-l + 2}`, PAPIER, 0.5) + reflet(-l * 0.7, -1.6, -l * 0.3, -1.6, 0.6), 0, -12, 1, r);
  return (
    trait("M-30 48C-24 20 -14 -4 -2 -40", VERT, 2.6) +
    trait("M-30 48C-24 20 -14 -4 -2 -40", ENCRE, 0.6) +
    aile(-160, 34) +
    aile(-140, 30) +
    miroir(aile(-160, 34) + aile(-140, 30)) +
    forme(R(-2.2, -8, 4.4, 50, 2.2), VERT, 1.2) +
    trait(Array.from({ length: 8 }, (_, i) => `M-2 ${-2 + i * 5.6}h4`).join(""), OR, 0.8) +
    forme(E(0, -12, 4.4, 6), VERT, 1.2) +
    forme(C(0, -20, 3.6), VERT, 1.1) +
    plein(C(-1.6, -21, 1), PAPIER) +
    plein(C(1.6, -21, 1), PAPIER)
  );
};

/** Un sac à dos plein à craquer */
const sacADos: Motif = (k) => {
  const sac = "M-24 -18C-24 -30 24 -30 24 -18V30C24 35 -24 35 -24 30Z";
  return (
    trait("M-14 -26C-14 -34 14 -34 14 -26", ENCRE, 3) +
    forme(R(-6, -46, 22, 18, 1), PAPIER, 1.2) +
    trait("M0 -46V-28M8 -46V-28", ROSE, 0.8) +
    forme(sac, VERT, 2) +
    ombre(k, sac, zone(10, -26, 16, 62), 70, 2.2) +
    forme(R(-28, -32, 56, 12, 6), ROSE, 1.6) +
    dans(k, R(-28, -32, 56, 12, 6), trait("M-20 -32V-20M-10 -32V-20M0 -32V-20M10 -32V-20M20 -32V-20M-28 -26H28", VERT, 1.2)) +
    forme(R(-16, 6, 32, 20, 4), OR, 1.6) +
    forme("M-16 6H16V12C8 15 -8 15 -16 12Z", OR, 1.2) +
    forme(C(0, 12, 2), ENCRE, 0.6) +
    forme(ETOILE(-12, -8, 5, 2.2), PAPIER, 0.8) +
    reflet(-20, -12, -20, 24, 1)
  );
};

/** Un pic noir accroché à son tronc */
const pic: Motif = (k) => {
  const corps = "M4 -10C-8 -12 -16 -2 -16 10C-16 20 -10 30 -2 36L2 28C0 20 2 6 6 -2Z";
  return (
    forme(R(6, -60, 26, 130), OR, 1.6) +
    chemin(maconnerie(8, 32, -56, 66, 5.6, 0.9, 4), `fill="${ENCRE}"`) +
    ombre(k, R(6, -60, 26, 130), zone(22, -60, 12, 130), 80, 2) +
    noir(corps) +
    noir("M-2 34L4 50L8 34Z") +
    noir(C(0, -16, 8)) +
    forme("M-6 -22C-4 -28 4 -28 6 -22C2 -24 -2 -24 -6 -22Z", ROSE, 0.8) +
    plein("M-6 -22C-4 -27 4 -28 7 -21C3 -25 -2 -25 -6 -22Z", ROSE) +
    forme("M6 -18L16 -16L6 -13Z", PAPIER, 0.8) +
    plein(C(1, -17, 1.3), PAPIER) +
    reflet(-12, 4, -10, 22, 1) +
    reflet(-6, -2, -2, 10, 0.6)
  );
};

/** Un papillon citron sur des fleurs */
const citron: Motif = (k) => {
  const aile = "M0 0C-6 -22 8 -40 28 -38C32 -24 22 -6 0 0Z";
  const aile2 = "M0 2C-12 8 -18 26 -6 34C4 30 8 16 0 2Z";
  return (
    trait("M-30 48C-28 30 -24 24 -20 14M-4 48C-2 36 0 30 6 22M24 48C22 34 18 28 14 20", VERT, 1.8) +
    [[-20, 12], [6, 20], [14, 18]].map(([x, y]) => Array.from({ length: 5 }, (_, j) => forme(C(n(x + 3.4 * Math.cos(j * 1.256)), n(y + 3.4 * Math.sin(j * 1.256)), 2.6), PAPIER, 0.6)).join("") + plein(C(x, y, 1.8), OR)).join("") +
    `<g transform="translate(-2 -10) rotate(-20)">` +
    forme(aile2, OR, 1.4) +
    forme(aile, OR, 1.6) +
    ombre(k, aile, zone(0, -24, 30, 24), 40, 2) +
    forme(C(14, -18, 2.4), ROSE, 0.7) +
    trait("M0 0L24 -32M0 1L-4 30", ENCRE, 0.6) +
    noir(R(-1.6, -8, 3.2, 14, 1.6)) +
    trait("M0 -8C-2 -14 -6 -16 -8 -18M0 -8C2 -14 2 -16 6 -20", ENCRE, 0.7) +
    `</g>`
  );
};

/** Un martin-pêcheur sur sa branche */
const martinPecheur: Motif = (k) => {
  const corps = "M-20 2C-16 -8 -2 -12 8 -9C15 -7 18 -3 18 2C14 9 4 11 -6 9L-26 16L-18 5Z";
  return (
    trait("M-46 14C-20 12 10 16 40 10", ENCRE, 4) +
    trait("M24 13L32 22", ENCRE, 2) +
    forme(corps, VERT, 1.8) +
    forme("M-4 9C4 11 14 8 18 2C18 8 10 14 0 13Z", ROSE, 1.2) +
    dans(k, corps, chemin(poussiere(18, -24, -12, 16, 4, 3), `fill="${PAPIER}"`)) +
    forme(C(12, -8, 8.4), VERT, 1.6) +
    forme("M6 -4C10 -2 16 -2 18 -5L14 0C10 1 7 0 6 -4Z", ROSE, 0.8) +
    noir("M19 -11L42 -6L19 -5Z") +
    plein(C(14, -10, 1.6), PAPIER) +
    plein(C(14, -10, 0.7), ENCRE) +
    reflet(-12, -4, 2, -8, 0.8) +
    trait("M-2 12L-2 16M4 12L4 16", ENCRE, 1)
  );
};

/** Un renard assis, de dos, qui regarde la lune */
const renard: Motif = (k) => {
  const corps = "M-15 34C-21 14 -15 -5 0 -7C15 -5 21 14 15 34Z";
  const queue = "M12 32C32 33 40 16 32 3C30 15 23 23 8 25Z";
  return (
    forme(queue, OR, 1.6) +
    forme("M28 8C33 10 34 15 32 18C29 15 27 12 28 8Z", PAPIER, 1) +
    forme(corps, OR, 1.8) +
    ombre(k, corps, zone(2, -8, 20, 44), 70, 2.2) +
    forme("M-8 -20L-11 -36L-2 -25Z", OR, 1.4) +
    forme("M8 -20L11 -36L2 -25Z", OR, 1.4) +
    noir("M-10.4 -33L-11 -36L-8 -32Z") +
    noir("M10.4 -33L11 -36L8 -32Z") +
    forme(C(0, -15, 10.6), OR, 1.8) +
    ombre(k, C(0, -15, 10.6), zone(2, -26, 10, 22), 70, 2) +
    trait("M-10 32L-8 36M10 32L8 36", ENCRE, 1.4) +
    reflet(-10, 4, -12, 22, 1.1)
  );
};

/** Une porte dérobée, entrouverte */
const porte: Motif = (k) => {
  const baie = "M-18 40V-6C-18 -22 18 -22 18 -6V40Z";
  return (
    plein(baie, OR) +
    tramee(k, baie, PAPIER, 0.8, 3) +
    forme("M-18 40V-6C-18 -18 -6 -21 -2 -21L-10 -16V46Z", VERT, 1.6) +
    trait("M-14 -10V42M-10 -14V44", ENCRE, 0.6) +
    forme(C(-13, 14, 1.6), OR, 0.6) +
    contour(baie, 3.4) +
    trait("M-22 -8C-22 -28 22 -28 22 -8", ENCRE, 2) +
    plein("M-2 40L18 40L40 50L4 50Z", OR) +
    tramee(k, "M-2 40L18 40L40 50L4 50Z", PAPIER, 0.7, 2.6)
  );
};

/** Des champignons lumineux */
const champignons: Motif = (k) => {
  const champi = (x: number, y: number, s: number, c: string) => {
    const chapeau = `M${x - 20 * s} ${y}C${x - 20 * s} ${y - 17 * s} ${x + 20 * s} ${y - 17 * s} ${x + 20 * s} ${y}Z`;
    return (
      plein(C(x, y - 6 * s, 24 * s), c === ROSE ? ROSE : OR) +
      tramee(k, C(x, y - 6 * s, 24 * s), PAPIER, 0.9, 2.6) +
      forme(R(x - 5 * s, y, 10 * s, 20 * s, 3 * s), PAPIER, 1.4) +
      forme(chapeau, c, 1.6) +
      [[-10, -5], [0, -9], [9, -4], [-4, -3]].map(([dx, dy]) => plein(C(x + dx * s, y + dy * s, 1.8 * s), PAPIER)).join("") +
      ombre(k, chapeau, zone(x + 4 * s, y - 16 * s, 18 * s, 16 * s), 70, 2)
    );
  };
  return champi(-20, 16, 0.8, OR) + champi(16, 4, 1.15, ROSE) + champi(-2, 30, 0.6, ROSE);
};

/** Une gourde et des gouttes */
const gourde: Motif = (k) => {
  const corps = R(-15, -24, 30, 56, 11);
  const goutte = (x: number, y: number, s: number) => forme(`M${x} ${y - 6 * s}C${x + 4 * s} ${y} ${x + 4 * s} ${y + 4 * s} ${x} ${y + 4 * s}C${x - 4 * s} ${y + 4 * s} ${x - 4 * s} ${y} ${x} ${y - 6 * s}Z`, PAPIER, 0.8);
  return (
    trait("M-12 -26C-30 -40 -34 -10 -22 10", ENCRE, 2) +
    forme(corps, VERT, 2) +
    ombre(k, corps, zone(4, -24, 12, 56), 75, 2.2) +
    forme(R(-15, -2, 30, 14), ROSE, 1.2) +
    forme(ETOILE(0, 5, 5, 2.2), OR, 0.8) +
    forme(R(-7, -34, 14, 10, 2), ENCRE, 1) +
    forme(R(-4.4, -38, 8.8, 5, 1), OR, 0.9) +
    reflet(-9, -16, -9, 26, 1.2) +
    goutte(18, -36, 1.2) +
    goutte(26, -24, 0.9) +
    goutte(-24, -42, 1)
  );
};

/** Un parapluie ouvert */
const parapluie: Motif = (k) => {
  const toile = "M-40 4C-40 -26 40 -26 40 4C34 0 28 0 24 4C18 0 12 0 6 4C0 0 -6 0 -12 4C-18 0 -24 0 -28 4C-32 0 -36 0 -40 4Z";
  return (
    trait("M0 -20V34C0 40 -8 40 -8 34", ENCRE, 2.6) +
    forme(toile, ROSE, 2) +
    dans(k, toile, plein("M0 -24L-20 6H-4ZM0 -24L20 6H36Z", VERT)) +
    trait("M0 -24L-12 4M0 -24L-28 4M0 -24L12 4M0 -24L28 4", ENCRE, 0.8) +
    ombre(k, toile, zone(8, -24, 34, 30), 60, 2.2) +
    forme(C(0, -25, 2.2), OR, 0.8) +
    reflet(-30, -6, -18, -18, 1.2)
  );
};

/** Un mât de ralliement et ses fanions */
const fanion: Motif = () => {
  const couleurs = [ROSE, OR, VERT, PAPIER];
  let s = trait("M-30 44V-44", ENCRE, 2.6) + trait("M-30 44V-44", OR, 1);
  s += forme("M-29 -44L4 -36L-29 -28Z", ROSE, 1.4) + forme(ETOILE(-20, -36, 4, 1.8), PAPIER, 0.7);
  s += trait("M-29 -24Q10 -4 48 -18", ENCRE, 1);
  for (let i = 0; i < 6; i++) {
    const t = (i + 0.5) / 6;
    const x = -29 + 77 * t;
    const y = (1 - t) * (1 - t) * -24 + 2 * (1 - t) * t * -4 + t * t * -18;
    s += forme(`M${n(x - 5)} ${n(y)}L${n(x + 5)} ${n(y)}L${n(x)} ${n(y + 11)}Z`, couleurs[i % 4], 1);
  }
  s += forme(C(-34, -48, 6), OR, 1.2) + trait("M-34 -42C-32 -36 -32 -32 -30 -30", ENCRE, 0.7);
  return s;
};

/** Une tente quatre étoiles */
const tente: Motif = (k) => {
  const t = "M-44 30L0 -30L44 30Z";
  return (
    forme(t, VERT, 2) +
    forme("M0 -30L44 30H14Z", ROSE, 1.6) +
    ombre(k, "M0 -30L44 30H14Z", zone(0, -30, 44, 60), 70, 2.4) +
    plein("M0 -12L-12 30H12Z", ENCRE) +
    forme("M-10 30L0 6L-2 30Z", ROSE, 0.8) +
    forme(R(-8, 22, 16, 8, 2), OR, 0.8) +
    trait("M-44 30L-54 38M44 30L54 38M0 -30V-38", ENCRE, 1) +
    trait("M-26 -2Q0 10 26 -2", ENCRE, 0.8) +
    [-18, -6, 6, 18].map((x, i) => plein(C(x, x * x * 0.012 + 3, 2.2), [OR, PAPIER, ROSE, OR][i])).join("") +
    forme(ETOILE(-20, 14, 4, 1.8), OR, 0.7)
  );
};

/** Un talkie-walkie et ses ondes */
const talkie: Motif = (k) =>
  forme(R(6, -46, 5, 26, 2), ENCRE, 1) +
  forme(R(-14, -22, 28, 54, 5), ENCRE, 1.8) +
  reflet(-11, -18, -11, 26, 1) +
  ombre(k, R(-14, -22, 28, 54, 5), zone(6, -22, 10, 54), 75, 2, 0.5) +
  forme(R(-9, -16, 18, 11, 1.5), VERT, 1) +
  trait("M-8 4H8M-8 8H8M-8 12H8M-8 16H8", PAPIER, 1.2) +
  forme(C(0, 24, 3.4), ROSE, 1) +
  trait("M20 -30C26 -26 26 -18 20 -14M26 -36C36 -28 36 -16 26 -8M32 -42C46 -30 46 -14 32 -2", OR, 1.8);

/** Un cerf-volant et sa queue de nœuds */
const cerfVolant: Motif = (k) => {
  const v = "M0 -38L24 -4L0 36L-24 -4Z";
  return (
    trait("M0 36C-6 44 6 50 -4 58M0 36C10 44 -2 48 4 54", ENCRE, 0.8) +
    [[-2, 44], [2, 52]].map(([x, y]) => forme(`M${x} ${y}l-6 -4v8Z`, ROSE, 0.7) + forme(`M${x} ${y}l6 -4v8Z`, OR, 0.7)).join("") +
    forme("M0 -38L24 -4H0Z", ROSE, 1.4) +
    forme("M0 -38L-24 -4H0Z", OR, 1.4) +
    forme("M-24 -4L0 36V-4Z", VERT, 1.4) +
    forme("M24 -4L0 36V-4Z", PAPIER, 1.4) +
    ombre(k, "M24 -4L0 36V-4Z", zone(0, -4, 24, 40), 60, 2) +
    contour(v, 2) +
    trait("M0 -38V36M-24 -4H24", ENCRE, 1.2) +
    trait("M-2 30C-20 40 -34 46 -50 52", ENCRE, 0.6)
  );
};

/** Des bracelets de l'amitié tressés */
const bracelets: Motif = () => {
  const bracelet = (cx: number, cy: number, r: number, c1: string, c2: string, rot: number) => {
    const d = E(cx, cy, r, r * 0.42);
    return (
      `<g transform="rotate(${rot} ${cx} ${cy})">` +
      trait(d, ENCRE, 7.4) +
      trait(d, c1, 5) +
      `<path d="${d}" fill="none" stroke="${c2}" stroke-width="5" stroke-dasharray="2.6 2.6"/>` +
      trait(d, ENCRE, 0.5) +
      forme(C(cx, cy + r * 0.42, 2.6), OR, 0.8) +
      `</g>`
    );
  };
  return bracelet(-14, 0, 24, ROSE, PAPIER, -16) + bracelet(14, 4, 22, VERT, OR, 14) + bracelet(0, -16, 18, OR, ROSE, 4);
};

/** Un casque anti-bruit pour les petites oreilles */
const casqueEnfant: Motif = (k) => {
  const arceau = "M-28 2C-28 -38 28 -38 28 2";
  const coque = C(-28, 10, 15);
  return (
    trait(arceau, ENCRE, 11) +
    trait(arceau, ROSE, 6.4) +
    forme(coque, VERT, 2) +
    ombre(k, coque, zone(-28, -6, 16, 32), 60, 2) +
    forme(ETOILE(-28, 10, 7, 3), OR, 1) +
    miroir(forme(coque, VERT, 2) + forme(C(-28, 10, 6), OR, 1) + plein(C(-28, 10, 2.4), ROSE)) +
    reflet(-16, -26, -4, -31, 1.2)
  );
};

/** Une boîte à goûter, ouverte */
const gouter: Motif = (k) => {
  const madeleine = (x: number, y: number) => forme(`M${x - 9} ${y}C${x - 9} ${y - 9} ${x + 9} ${y - 9} ${x + 9} ${y}Z`, OR, 1.2) + trait(`M${x - 5} ${y}L${x - 2} ${y - 6}M${x} ${y}V${y - 7}M${x + 5} ${y}L${x + 2} ${y - 6}`, ENCRE, 0.6);
  return (
    forme("M-36 0L-30 -30H30L36 0Z", ROSE, 1.6) +
    ombre(k, "M-36 0L-30 -30H30L36 0Z", zone(10, -30, 26, 30), 70, 2) +
    forme(C(-20, -6, 9), ROSE, 1.4) +
    trait("M-20 -15C-20 -18 -18 -20 -16 -20", ENCRE, 1) +
    forme("M-18 -17C-12 -22 -8 -18 -12 -15Z", VERT, 0.8) +
    reflet(-25, -9, -23, -3, 0.8) +
    madeleine(2, -2) +
    forme(C(22, -6, 8.4), OR, 1.2) +
    [[19, -9], [24, -4], [20, -2], [25, -9]].map(([x, y]) => plein(C(x, y, 1), ENCRE)).join("") +
    forme(R(-38, 0, 76, 28, 4), VERT, 2) +
    ombre(k, R(-38, 0, 76, 28, 4), zone(20, 0, 20, 28), 70, 2.2) +
    forme(R(-10, 8, 20, 9, 2), PAPIER, 1) +
    forme(ETOILE(0, 12.5, 3.4, 1.4), ROSE, 0.6)
  );
};

/** Un plaid qui vole */
const plaidVolant: Motif = (k) => {
  const p = "M-44 -6C-30 -16 -14 4 0 -6C14 -16 30 4 44 -6L40 16C26 26 10 6 -4 16C-18 26 -32 6 -46 16Z";
  let carreaux = "";
  for (let x = -44; x <= 44; x += 8) carreaux += `M${x} -20V30`;
  for (let y = -12; y <= 24; y += 7) carreaux += `M-50 ${y}C-30 ${y - 8} -14 ${y + 8} 0 ${y}C14 ${y - 8} 30 ${y + 8} 50 ${y}`;
  return (
    forme(p, ROSE, 2) +
    dans(k, p, trait(carreaux, VERT, 2.2) + trait(carreaux, OR, 0.6)) +
    ombre(k, p, zone(-46, 6, 92, 22), 20, 2.2) +
    [[-44, -6], [44, -6], [40, 16], [-46, 16]].map(([x, y]) => trait(`M${x} ${y}l${x > 0 ? 4 : -4} 6M${x} ${y}l${x > 0 ? 6 : -6} 2`, OR, 1.6)).join("") +
    eclats([
      [-52, -20, 3],
      [-62, -10, 2.4],
      [-56, 4, 2],
    ])
  );
};

/** Un bocal plein d'étoiles du week-end */
const bocal: Motif = (k) => {
  const verre = "M-22 -18C-27 -14 -27 -8 -27 -2V30C-27 37 27 37 27 30V-2C27 -8 27 -14 22 -18Z";
  return (
    plein(verre, VERT) +
    tramee(k, verre, ENCRE, 0.6, 2.4) +
    [[-12, 6, 7], [8, 18, 6], [12, -4, 5], [-8, 24, 4.6], [0, 8, 3.4], [18, 26, 3]]
      .map(([x, y, r], i) => plein(C(x, y, r * 1.8), i % 2 ? ROSE : OR) + forme(ETOILE(x, y, r, r * 0.42), PAPIER, 0.7))
      .join("") +
    contour(verre, 2) +
    reflet(-21, -6, -21, 26, 1.4) +
    forme(R(-21, -30, 42, 12, 2.5), OR, 1.8) +
    trait("M-21 -24H21", ENCRE, 0.8) +
    forme("M-6 -24C-14 -34 -20 -24 -12 -22Z", ROSE, 1) +
    forme("M6 -24C14 -34 20 -24 12 -22Z", ROSE, 1) +
    forme(C(0, -24, 2.6), ROSE, 1)
  );
};

// --- Les petits objets des porte-bonheur ---

const etoile: Motif = () => forme(ETOILE(0, 0, 26, 11), OR, 2.4) + reflet(-8, -8, -2, -14, 1.4);
const cle: Motif = () =>
  forme(C(-22, 0, 13), OR, 2) +
  forme(C(-22, 0, 6), VERT, 1.4) +
  forme(R(-10, -3.4, 44, 6.8, 1.4), OR, 2) +
  forme("M22 3V16H28V3ZM32 3V12H36V3Z", OR, 1.6);
const trefle: Motif = () =>
  trait("M0 4C4 20 10 30 18 38", VERT, 3.4) +
  [0, 90, 180, 270].map((a) => place(forme(coeur(0, -14, 1.1), VERT, 1.6) + trait("M0 -2V-12", PAPIER, 0.8), 0, 0, 1, a + 45)).join("");
const enveloppe: Motif = () =>
  forme(R(-34, -22, 68, 44, 2), PAPIER, 2) + trait("M-34 -22L0 4L34 -22M-34 22L-8 0M34 22L8 0", ENCRE, 1.2) + forme(C(0, 4, 8), ROSE, 1.6) + forme(ETOILE(0, 4, 4, 1.8), OR, 0.6);
const de: Motif = () =>
  forme("M0 -30L28 -16L0 -2L-28 -16Z", PAPIER, 1.8) +
  forme("M-28 -16L0 -2V30L-28 16Z", OR, 1.8) +
  forme("M28 -16L0 -2V30L28 16Z", ROSE, 1.8) +
  [[0, -16], [-14, -2], [-14, 16], [14, 4], [8, 16], [20, -6]].map(([x, y]) => plein(C(x, y, 2.6), ENCRE)).join("");

const ticket: Motif = () =>
  forme("M-34 -16H34V-6A4 4 0 0 0 34 6V16H-34V6A4 4 0 0 0 -34 -6Z", ROSE, 2) +
  trait("M16 -14V14", ENCRE, 1.2) +
  `<path d="M16 -14V14" stroke="${PAPIER}" stroke-width="1.2" stroke-dasharray="2 2.4"/>` +
  forme(ETOILE(-8, 0, 9, 3.8), OR, 1.2) +
  trait("M24 -6V6", ENCRE, 2);
const plume: Motif = () =>
  trait("M-30 40C-10 10 6 -10 20 -34", ENCRE, 1.6) +
  forme("M20 -34C34 -26 30 -4 14 6C2 14 -12 12 -18 22C-16 6 -6 -8 4 -20C10 -28 14 -32 20 -34Z", VERT, 1.6) +
  forme(E(12, -14, 9, 7), OR, 1.2) +
  forme(E(12, -14, 5, 4), ROSE, 1) +
  plein(E(12, -14, 2, 1.6), ENCRE) +
  trait("M-6 0L-14 -4M-2 -6L-10 -12M2 -12L-4 -20M-10 8L-18 6", ENCRE, 0.6);
const miroirPoche: Motif = () =>
  forme(R(-5, 14, 10, 30, 3), OR, 1.6) +
  forme(E(0, -8, 24, 28), OR, 2) +
  forme(E(0, -8, 18, 22), VERT, 1.4) +
  reflet(-10, -20, -6, -26, 1.6) +
  reflet(-12, -10, -10, -4, 1) +
  forme(ETOILE(6, -4, 5, 2.2), PAPIER, 0.7);
const ruban: Motif = () =>
  forme("M0 0C-10 -22 -34 -20 -30 -6C-28 4 -12 4 0 0Z", ROSE, 1.6) +
  forme("M0 0C10 -22 34 -20 30 -6C28 4 12 4 0 0Z", ROSE, 1.6) +
  forme("M-2 2L-16 34L-8 30L-4 38L4 4Z", ROSE, 1.4) +
  forme("M2 2L16 32L8 30L4 38L-2 4Z", ROSE, 1.4) +
  forme(C(0, 0, 5), OR, 1.4);
const bouton: Motif = () =>
  forme(C(0, 0, 28), OR, 2.4) + contour(C(0, 0, 21), 1) + [[-7, -7], [7, -7], [-7, 7], [7, 7]].map(([x, y]) => forme(C(x, y, 3.6), VERT, 1)).join("") + reflet(-16, -12, -10, -18, 1.2);
const boussole: Motif = () =>
  forme(C(0, 0, 30), OR, 2.4) +
  forme(C(0, 0, 24), PAPIER, 1.4) +
  trait("M0 -20V-16M0 16V20M-20 0H-16M16 0H20", ENCRE, 1.4) +
  forme("M0 -18L5 0L0 4L-5 0Z", ROSE, 1) +
  forme("M0 18L5 0L0 -4L-5 0Z", VERT, 1) +
  forme(R(-5, -38, 10, 8, 3), OR, 1.4);
const carnet: Motif = () =>
  forme(R(-24, -32, 48, 64, 4), VERT, 2) +
  forme(R(-24, -32, 9, 64, 3), ENCRE, 1) +
  trait("M12 -32V32", ROSE, 3) +
  forme(ETOILE(4, -6, 9, 3.8), OR, 1.2) +
  trait("M-6 14H14M-6 20H10", PAPIER, 1);
const badge: Motif = () =>
  forme(C(0, 0, 30), ROSE, 2.4) + contour(C(0, 0, 24), 1) + forme(ETOILE(0, 0, 16, 7), OR, 1.6) + reflet(-20, -10, -12, -20, 1.4);
const lavande: Motif = () =>
  trait("M-4 40C-2 20 0 0 2 -36M4 40C8 20 14 4 22 -26M-10 40C-14 22 -18 8 -24 -20", VERT, 2) +
  [[2, -36, 0], [22, -26, 18], [-24, -20, -14]]
    .map(([x, y, r]) => place(Array.from({ length: 6 }, (_, j) => forme(E(j % 2 ? 2.4 : -2.4, j * 4.4, 3, 2.2), ROSE, 0.7)).join(""), x, y, 1, r))
    .join("") +
  forme("M-8 30C-2 24 6 24 12 30L6 34C2 30 -2 30 -6 34Z", OR, 1.2);
const bague: Motif = () =>
  trait(E(0, 10, 24, 18), ENCRE, 9) + trait(E(0, 10, 24, 18), OR, 5) + forme("M-12 -12L-6 -24H6L12 -12L0 -2Z", PAPIER, 1.6) + trait("M-12 -12H12M-6 -24L0 -12L6 -24M0 -12V-2", ENCRE, 0.6) + eclats([[16, -26, 5], [-18, -24, 3.4]]);

export const MOTIFS: Record<string, Motif> = {
  effraie,
  platine,
  frontale,
  baskets,
  facettes,
  casque,
  lampion,
  etoileFilante,
  enceinte,
  lunette,
  hamac,
  chapeau,
  baguette,
  balles,
  anneaux,
  cartes,
  colombe,
  foulard,
  malle,
  sablier,
  gueridon,
  batterie,
  micro,
  ampli,
  mediator,
  basse,
  pierre,
  blouson,
  corde,
  eclair,
  guitareEtoile,
  deuxManches,
  masque,
  cape,
  lunettes,
  paillettes,
  couronne,
  noeud,
  boa,
  ailes,
  bottes,
  bobine,
  chapeauLustre,
  lanterne,
  longueVue,
  libellule,
  sacADos,
  pic,
  citron,
  martinPecheur,
  renard,
  porte,
  champignons,
  gourde,
  parapluie,
  fanion,
  tente,
  talkie,
  cerfVolant,
  bracelets,
  casqueEnfant,
  gouter,
  plaidVolant,
  bocal,
  etoile,
  cle,
  trefle,
  enveloppe,
  de,
  ticket,
  plume,
  miroirPoche,
  ruban,
  bouton,
  boussole,
  carnet,
  badge,
  lavande,
  bague,
};

// ----------------------------------------------------------------------
// Les décors (cadrage 240 × 150, le fond déborde)
// ----------------------------------------------------------------------

/** Un ciel de nuit : vert, plus sombre en haut (trames), étoiles lointaines */
export function decorNuit(k: K, couleur = VERT, etoiles = 22, eviter?: [number, number, number]) {
  const [a, b, c] = [uid(k), uid(k), uid(k)];
  k.defs.push(trame(a, ENCRE, 1, 3.4, 30), trame(b, ENCRE, 0.62, 3.4, 30), trame(c, ENCRE, 0.34, 3.4, 30));
  return (
    fond(couleur) +
    `<rect x="-220" y="-140" width="680" height="150" fill="url(#${a})"/>` +
    `<rect x="-220" y="10" width="680" height="22" fill="url(#${b})"/>` +
    `<rect x="-220" y="32" width="680" height="22" fill="url(#${c})"/>` +
    chemin(poussiere(etoiles, -60, -20, 300, 96, k.p.length * 7 + etoiles, eviter), `fill="${PAPIER}"`)
  );
}

/** Un grand disque de lune */
export const lune = (x: number, y: number, r: number, couleur = ROSE) =>
  plein(C(x + 1.1, y + 0.7, r), couleur) + contour(C(x, y, r), 2) + contour(C(x, y, r - 3.4), 0.6);

/** Des rayons, comme une vieille affiche */
export function decorRayons(couleurFond: string, couleurRayon: string, cx = 120, cy = 75, nb = 26) {
  let d = "";
  for (let i = 0; i < nb; i++) {
    const a0 = (i / nb) * Math.PI * 2;
    const a1 = ((i + 0.5) / nb) * Math.PI * 2;
    d += `M${cx} ${cy}L${n(cx + 500 * Math.cos(a0))} ${n(cy + 500 * Math.sin(a0))}L${n(cx + 500 * Math.cos(a1))} ${n(cy + 500 * Math.sin(a1))}Z`;
  }
  return fond(couleurFond) + plein(d, couleurRayon);
}

/** Un fond plein avec une trame de points */
export function decorTrame(k: K, couleurFond: string, couleurPoints: string, rr = 0.8, pas = 3.2) {
  const id = uid(k);
  k.defs.push(trame(id, couleurPoints, rr, pas, 30));
  return fond(couleurFond) + `<rect x="-220" y="-140" width="680" height="430" fill="url(#${id})"/>`;
}

/** Un sol en damier, en perspective, à partir de y0 */
export function decorDamier(y0 = 104, c1 = VERT, c2 = PAPIER) {
  const fx = 120;
  const fy = y0 - 70;
  const xs = Array.from({ length: 31 }, (_, i) => -480 + i * 32);
  const ys = [y0, y0 + 8, y0 + 19, y0 + 34, y0 + 55, y0 + 84, y0 + 124, y0 + 180];
  const surY = (x: number, y: number) => fx + ((x - fx) * (y - fy)) / (y0 + 90 - fy);
  let d = "";
  for (let j = 0; j < ys.length - 1; j++)
    for (let i = 0; i < xs.length - 1; i++) {
      if ((i + j) % 2) continue;
      const [ya, yb] = [ys[j], ys[j + 1]];
      d += poly([
        [surY(xs[i], ya), ya],
        [surY(xs[i + 1], ya), ya],
        [surY(xs[i + 1], yb), yb],
        [surY(xs[i], yb), yb],
      ]);
    }
  return `<rect x="-220" y="${y0}" width="680" height="300" fill="${c2}"/>` + plein(d, c1) + trait(`M-220 ${y0}H460`, ENCRE, 1.8);
}

/** Un rideau de théâtre (velours plissé), lambrequin et plancher */
export function decorRideau(k: K, couleur = ROSE, y0 = 118) {
  const pli = (x0: number, sens: number) => {
    let s = "";
    for (let i = 0; i < 5; i++) {
      const x = x0 + sens * i * 13;
      s += forme(`M${x} -40C${x + sens * 4} 20 ${x - sens * 3} 80 ${x + sens * 6} ${y0}H${x + sens * 16}C${x + sens * 10} 80 ${x + sens * 16} 20 ${x + sens * 13} -40Z`, couleur, 1.2);
      s += chemin(taille(x + sens * 9, -10, x + sens * 10, y0 - 10, 1.4), `fill="${ENCRE}"`);
      s += chemin(taille(x + sens * 4, 0, x + sens * 5, y0 - 20, 0.8), `fill="${PAPIER}"`);
    }
    return s;
  };
  const id = uid(k);
  k.defs.push(trame(id, ENCRE, 0.9, 3, 30));
  return (
    fond(VERT) +
    `<rect x="-220" y="-140" width="680" height="430" fill="url(#${id})"/>` +
    pli(-120, 1) +
    pli(306, -1) +
    plein(`M-220 ${y0}H460V300H-220Z`, OR) +
    trait(Array.from({ length: 6 }, (_, i) => `M-220 ${y0 + 6 + i * i * 2.4}H460`).join(""), ENCRE, 0.9) +
    trait(`M-220 ${y0}H460`, ENCRE, 2.2) +
    chemin(`M-70 -20H310V6` + Array.from({ length: 13 }, (_, i) => `Q${300 - i * 30 - 15} 24 ${300 - (i + 1) * 30} 6`).join("") + `Z`, `fill="${VERT}" stroke="${ENCRE}" stroke-width="1.6"`) +
    chemin(Array.from({ length: 13 }, (_, i) => taille(300 - i * 30 - 15, 14, 300 - i * 30 - 15, 21, 1.6)).join(""), `fill="${OR}"`) +
    trait("M-70 6H310", OR, 1.4)
  );
}

/** Le tapis vert du close-up, et son petit lambrequin */
export function decorTapis(y0 = 112) {
  const g = alea(41);
  let fibres = "";
  for (let i = 0; i < 26; i++) {
    const x = -40 + g() * 320;
    const y = y0 + 4 + g() * 34;
    fibres += taille(x, y, x + 4 + g() * 6, y + (g() - 0.5), 0.8);
  }
  return plein(`M-220 ${y0}H460V300H-220Z`, VERT) + chemin(fibres, `fill="${ENCRE}"`) + trait(`M-220 ${y0}H460`, ENCRE, 2.2);
}

/** Une rangée de tentes de camping sur l'horizon */
export function decorTentes(y0 = 118, couleurs: [string, string] = [ENCRE, VERT]) {
  const tente = (x: number, w: number, h: number, c: string) =>
    plein(`M${x - w} ${y0}L${x} ${y0 - h}L${x + w} ${y0}Z`, c) + plein(`M${x} ${y0 - h * 0.5}L${x - w * 0.18} ${y0}H${x + w * 0.18}Z`, c === ENCRE ? VERT : ENCRE);
  return (
    tente(-10, 30, 26, couleurs[0]) +
    tente(44, 24, 20, couleurs[1]) +
    tente(190, 28, 24, couleurs[0]) +
    tente(242, 26, 22, couleurs[1]) +
    plein(`M-220 ${y0}H460V300H-220Z`, ENCRE) +
    trait(`M-220 ${y0}H460`, OR, 1.1)
  );
}

/** Une prairie : colline, herbes, fleurs, peupliers au loin */
export function decorPrairie(k: K, y0 = 112, couleurSol = VERT) {
  const g = alea(k.p.length * 3 + 5);
  let herbes = "";
  for (let i = 0; i < 40; i++) {
    const x = -60 + g() * 360;
    const y = y0 + 6 + g() * 40;
    herbes += taille(x, y, x + (g() - 0.5) * 4, y - 5 - g() * 6, 0.7);
  }
  let fleurs = "";
  for (let i = 0; i < 14; i++) fleurs += C(n(-40 + g() * 320), n(y0 + 8 + g() * 36), 1.3);
  const peuplier = (x: number, h: number) => `M${x} ${y0}C${x - 5} ${y0 - h * 0.45} ${x - 3.4} ${y0 - h * 0.8} ${x} ${y0 - h}C${x + 3.4} ${y0 - h * 0.8} ${x + 5} ${y0 - h * 0.45} ${x} ${y0}Z`;
  return (
    noir([[-6, 42], [8, 32], [226, 46], [240, 36]].map(([x, h]) => peuplier(x, h)).join("")) +
    plein(`M-220 ${y0 + 4}C-60 ${y0 - 10} 60 ${y0 + 2} 140 ${y0 - 6}C220 ${y0 - 12} 300 ${y0} 460 ${y0 - 4}V300H-220Z`, couleurSol) +
    trait(`M-220 ${y0 + 4}C-60 ${y0 - 10} 60 ${y0 + 2} 140 ${y0 - 6}C220 ${y0 - 12} 300 ${y0} 460 ${y0 - 4}`, ENCRE, 1.8) +
    chemin(herbes, `fill="${ENCRE}"`) +
    plein(fleurs, ROSE)
  );
}

/** L'eau noire des douves, à partir de y0 */
export const decorEau = (y0 = 122, graine = 3) =>
  plein(`M-220 ${y0}H460V300H-220Z`, ENCRE) + trait(vagues(y0 + 6, y0 + 40, 5, graine), PAPIER, 0.85) + chemin(taille(30, y0 + 0.6, 210, y0 + 0.6, 1.3), `fill="${OR}"`);

/** La scène sur pilotis, au-dessus de l'eau */
export function decorPilotis(y0 = 98) {
  const pieux = Array.from({ length: 9 }, (_, i) => R(26 + i * 23, y0 + 8, 3.6, 30)).join("");
  return (
    noir(pieux) +
    forme(R(18, y0, 204, 9), OR, 1.6) +
    trait(Array.from({ length: 12 }, (_, i) => `M${30 + i * 16} ${y0}V${y0 + 9}`).join(""), ENCRE, 0.6) +
    noir(`M30 ${y0}V${y0 - 50}H210V${y0}H204V${y0 - 44}H36V${y0}Z`) +
    plein(`M24 ${y0 - 50}L120 ${y0 - 70}L216 ${y0 - 50}Z`, ENCRE) +
    chemin(`M30 ${y0 - 50}H210V${y0 - 42}` + Array.from({ length: 6 }, (_, i) => `Q${210 - i * 30 - 15} ${y0 - 32} ${210 - (i + 1) * 30} ${y0 - 42}`).join("") + "Z", `fill="${ROSE}" stroke="${ENCRE}" stroke-width="1.2"`) +
    [50, 90, 150, 190].map((x) => plein(C(x, y0 - 47, 1.8), OR)).join("")
  );
}

/** L'orangerie : un long bâtiment aux grandes fenêtres en arc, éclairées */
export function decorOrangerie(y0 = 116, couleurFenetre = OR) {
  const fen = Array.from({ length: 7 }, (_, i) => {
    const x = -14 + i * 40;
    return `M${x} ${y0 - 4}V${y0 - 34}C${x} ${y0 - 46} ${x + 22} ${y0 - 46} ${x + 22} ${y0 - 34}V${y0 - 4}Z`;
  }).join("");
  return (
    noir(`M-40 ${y0}V${y0 - 48}H280V${y0}Z`) +
    noir(`M-46 ${y0 - 48}H286L270 ${y0 - 58}H-30Z`) +
    plein(fen, couleurFenetre) +
    trait(
      Array.from({ length: 7 }, (_, i) => `M${-3 + i * 40} ${y0 - 4}V${y0 - 42}M${-14 + i * 40} ${y0 - 22}H${8 + i * 40}`).join(""),
      ENCRE,
      1.2,
    )
  );
}

/** Une guirlande d'ampoules en haut de l'image */
export function guirlandeHaut(y = 8) {
  const pts = [-20, 12, 44, 76, 108, 140, 172, 204, 236].map((x, i) => [x, y + 10 * Math.sin((i / 8) * Math.PI) + 4]);
  return (
    trait(`M-220 ${y - 6}C-120 ${y}-60 ${y + 18} 12 ${y + 14}C60 ${y + 10} 120 ${y + 16} 160 ${y + 10}C200 ${y + 4} 240 ${y + 2} 460 ${y + 12}`, ENCRE, 1) +
    pts
      .map(
        ([x, yy], i) =>
          `<rect x="${x - 1.6}" y="${yy}" width="3.2" height="3" fill="${ENCRE}"/>` +
          aplat(`M${x} ${yy + 2.5}c-3.4 0-4.4 3.2-3.4 5.6.8 2 2 2.8 3.4 2.8s2.6-.8 3.4-2.8c1-2.4 0-5.6-3.4-5.6z`, [PAPIER, ROSE, OR][i % 3], 0.6, 0.4) +
          chemin(`M${x} ${yy + 2.5}c-3.4 0-4.4 3.2-3.4 5.6.8 2 2 2.8 3.4 2.8s2.6-.8 3.4-2.8c1-2.4 0-5.6-3.4-5.6z`, `fill="none" stroke="${ENCRE}" stroke-width=".9"`),
      )
      .join("")
  );
}

/** Un mur de pierres du château */
export const decorMur = (couleur = OR, graine = 13) =>
  fond(couleur) + chemin(maconnerie(-60, 300, -20, 170, 8, 1.3, graine), `fill="${ENCRE}"`);

/** Des troncs de sous-bois */
export function decorSousBois(k: K, y0 = 124) {
  const troncs = [-30, 18, 70, 190, 236].map((x, i) => R(x, -60, 12 + (i % 2) * 6, y0 + 60)).join("");
  return noir(troncs) + chemin(maconnerie(-30, 260, -50, y0, 7, 0.6, k.p.length), `fill="${VERT}"`) + plein(`M-220 ${y0}H460V300H-220Z`, ENCRE) + trait(`M-220 ${y0}H460`, VERT, 1.4);
}

/** Des projecteurs de scène (faisceaux en trame) */
export function faisceaux(k: K, sources: [number, number, number][], couleur = PAPIER) {
  const id = uid(k);
  k.defs.push(trame(id, couleur, 0.75, 2.6, 30));
  return sources.map(([x, y, a]) => chemin(`M${x - 3} ${y}L${n(x + 260 * Math.cos(((a - 8) * Math.PI) / 180))} ${n(y + 260 * Math.sin(((a - 8) * Math.PI) / 180))}L${n(x + 260 * Math.cos(((a + 8) * Math.PI) / 180))} ${n(y + 260 * Math.sin(((a + 8) * Math.PI) / 180))}L${x + 3} ${y}Z`, `fill="url(#${id})"`)).join("");
}
