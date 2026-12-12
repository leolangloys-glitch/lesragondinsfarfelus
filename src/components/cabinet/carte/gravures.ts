// Les gravures des cartes à collectionner (« Collection 2027 » du miroir de
// poche, « Arcanes du zodiaque » de la boule de cristal) : six profils et
// douze signes, dessinés à la main en SVG dans le style d'une linogravure
// imprimée en tons directs. Pas de ragondin (mascotte en refonte), aucun
// visage, aucune image extérieure.
//
// Le vocabulaire, le même partout :
// - le noir d'imprimerie (ENCRE) pour les contours, d'épaisseur variable ;
// - deux ou trois aplats de tons directs (vert, rose, or), imprimés avec un
//   léger décalage de repérage par rapport au noir ;
// - des « tailles » (traits effilés, comme coupés à la gouge) pour les
//   hachures et les reflets ;
// - une zone en trame de points.
//
// Chaque gravure est cadrée sur 240 × 150, mais le fond déborde : dans une
// fenêtre plus large ou plus haute, on voit plus de décor (overflow visible).
// Fonctions pures, utilisées seulement à la construction du site : chaque
// gravure devient un fichier /cabinet/gravures/<id>.svg (pages/cabinet/gravures),
// chargé avec le résultat, sur la page comme dans l'image à partager.

import { defFestivalier } from "../../../data/festivaliers";
import { altSigne } from "../../../data/cartes-zodiaque";
import type { IdProfil } from "../../../data/quiz";
import { ALT_SECRETES, type IdSecrete } from "../../../data/cartes-secretes";

export const ENCRE = "#1b1714";
export const VERT = "#083d3d";
export const ROSE = "#ffa0cb";
export const OR = "#c9a15f";
export const PAPIER = "#fff6d8";

/** Largeur et hauteur du cadrage des gravures */
export const GRAVURE_L = 240;
export const GRAVURE_H = 150;

export type Pt = [number, number];

export const n = (v: number) => Math.round(v * 10) / 10;

/** Suite pseudo-aléatoire fixe (le même dessin à chaque construction). */
export function alea(graine: number) {
  let a = graine >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Une taille : un trait effilé aux deux bouts, de a à b, épais de w au milieu. */
export function taille(x1: number, y1: number, x2: number, y2: number, w: number) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const l = Math.hypot(dx, dy) || 1;
  const nx = (-dy / l) * w;
  const ny = (dx / l) * w;
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  return `M${n(x1)} ${n(y1)}Q${n(mx + nx)} ${n(my + ny)} ${n(x2)} ${n(y2)}Q${n(mx - nx)} ${n(my - ny)} ${n(x1)} ${n(y1)}Z`;
}

/**
 * Hachures taillées dans un polygone convexe : traits parallèles (angle en
 * degrés, écart entre deux traits), aux bouts irréguliers comme à la main.
 */
export function hachures(poly: Pt[], angle: number, ecart: number, w: number, graine: number, irreg = 0.3) {
  const r = alea(graine);
  const a = (angle * Math.PI) / 180;
  const u: Pt = [Math.cos(a), Math.sin(a)];
  const v: Pt = [-Math.sin(a), Math.cos(a)];
  const proj = poly.map((p) => p[0] * v[0] + p[1] * v[1]);
  const min = Math.min(...proj);
  const max = Math.max(...proj);
  let d = "";
  for (let t = min + ecart * 0.6; t < max; t += ecart) {
    const s: number[] = [];
    poly.forEach((p, i) => {
      const q = poly[(i + 1) % poly.length];
      const fp = p[0] * v[0] + p[1] * v[1] - t;
      const fq = q[0] * v[0] + q[1] * v[1] - t;
      if (fp * fq <= 0 && fp !== fq) {
        const k = fp / (fp - fq);
        s.push((p[0] + (q[0] - p[0]) * k) * u[0] + (p[1] + (q[1] - p[1]) * k) * u[1]);
      }
    });
    if (s.length < 2) continue;
    let s0 = Math.min(...s);
    let s1 = Math.max(...s);
    const l = s1 - s0;
    s0 += r() * irreg * l * 0.5;
    s1 -= r() * irreg * l * 0.5;
    if (s1 - s0 < 1.5) continue;
    const p0: Pt = [v[0] * t + u[0] * s0, v[1] * t + u[1] * s0];
    const p1: Pt = [v[0] * t + u[0] * s1, v[1] * t + u[1] * s1];
    d += taille(p0[0], p0[1], p1[0], p1[1], w * (0.75 + r() * 0.5));
  }
  return d;
}

/** Un cercle en polygone (pour les hachures dans un disque). */
export const disque = (cx: number, cy: number, rr: number, k = 20): Pt[] =>
  Array.from({ length: k }, (_, i) => [cx + rr * Math.cos((i / k) * 2 * Math.PI), cy + rr * Math.sin((i / k) * 2 * Math.PI)]);

/** Des petits points (étoiles lointaines, pas d'éclats) dans une zone, hors d'un disque. */
export function poussiere(nb: number, x0: number, y0: number, x1: number, y1: number, graine: number, eviter?: [number, number, number]) {
  const r = alea(graine);
  let d = "";
  let k = 0;
  while (k < nb) {
    const x = x0 + r() * (x1 - x0);
    const y = y0 + r() * (y1 - y0);
    const rr = 0.45 + r() * 0.75;
    if (eviter && Math.hypot(x - eviter[0], y - eviter[1]) < eviter[2]) continue;
    d += `M${n(x - rr)} ${n(y)}a${n(rr)} ${n(rr)} 0 1 0 ${n(2 * rr)} 0a${n(rr)} ${n(rr)} 0 1 0 ${n(-2 * rr)} 0Z`;
    k++;
  }
  return d;
}

/**
 * Pierres d'une tour, taillées en clair du côté de la lumière (à gauche) et
 * de plus en plus fines vers l'ombre.
 */
export function maconnerie(x0: number, x1: number, y0: number, y1: number, pasY: number, w: number, graine: number) {
  const g = alea(graine);
  let d = "";
  for (let y = y0; y < y1; y += pasY) {
    let x = x0 + g() * 3;
    const fin = x0 + (x1 - x0) * (0.55 + g() * 0.15);
    while (x < fin) {
      const l = pasY * (0.7 + g() * 0.8);
      const k = 1 - (x - x0) / (fin - x0 + 1);
      d += taille(x, y + (g() - 0.5) * 0.6, x + l, y + (g() - 0.5) * 0.6 + 0.4, w * (0.35 + k * 0.75));
      x += l + pasY * (0.35 + g() * 0.4);
    }
  }
  return d;
}

/** Des vagues taillées dans l'eau noire des douves. */
export function vagues(y0: number, y1: number, pas: number, graine: number) {
  const g = alea(graine);
  let d = "";
  for (let y = y0; y < y1; y += pas) {
    let x = -70 + g() * 12;
    while (x < 310) {
      const l = 6 + g() * 9;
      d += `M${n(x)} ${n(y)}q${n(l / 4)} -1.4 ${n(l / 2)} 0t${n(l / 2)} 0`;
      x += l + 4 + g() * 10;
    }
  }
  return d;
}

/**
 * L'encre sur le papier : des bords légèrement irréguliers, comme une vraie
 * impression à la presse (le tracé vectoriel parfait fait « machine »).
 */
export const encre = (id: string, graine: number) =>
  `<filter id="${id}" x="-80" y="-40" width="400" height="230" filterUnits="userSpaceOnUse"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="${graine}"/><feDisplacementMap in="SourceGraphic" scale="1.1" xChannelSelector="R" yChannelSelector="G"/></filter>`;

/** Trame de points (motif) : couleur, rayon des points, pas, angle. */
export const trame = (id: string, couleur: string, rr: number, pas = 3.2, angle = 45) =>
  `<pattern id="${id}" width="${pas}" height="${pas}" patternUnits="userSpaceOnUse" patternTransform="rotate(${angle})"><circle cx="${pas / 2}" cy="${pas / 2}" r="${rr}" fill="${couleur}"/></pattern>`;

export const chemin = (d: string, attrs: string) => `<path d="${d}" ${attrs}/>`;
export const trait = (d: string, couleur: string, w: number) =>
  `<path d="${d}" fill="none" stroke="${couleur}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
/** Un aplat de couleur, décalé du noir comme un repérage imparfait */
export const aplat = (d: string, couleur: string, dx = 1.1, dy = 0.7) =>
  `<path d="${d}" fill="${couleur}" transform="translate(${dx} ${dy})"/>`;
/** Le fond d'une gravure, qui déborde largement du cadrage */
export const fond = (couleur: string) => `<rect x="-220" y="-140" width="680" height="430" fill="${couleur}"/>`;

export const poly = (pts: Pt[]) => `M${pts.map((p) => `${n(p[0])} ${n(p[1])}`).join("L")}Z`;

// ======================================================================
// Les six profils du quiz
// ======================================================================

function noctambule(p: string) {
  const rayons = [0.3, 0.52, 0.74, 0.96, 1.18];
  const defs = rayons.map((r, i) => trame(`${p}-${i}`, ROSE, r)).join("");
  // Le disque-lune : sillons taillés en arcs, dans deux secteurs (le reflet)
  const r = alea(7);
  let sillons = "";
  for (let rr = 13.5; rr < 32; rr += 2.6) {
    for (const [a0, a1] of [
      [196, 252],
      [16, 70],
    ]) {
      const d0 = ((a0 + r() * 14) * Math.PI) / 180;
      const d1 = ((a1 - r() * 14) * Math.PI) / 180;
      sillons += `M${n(150 + rr * Math.cos(d0))} ${n(48 + rr * Math.sin(d0))}A${n(rr)} ${n(rr)} 0 0 1 ${n(150 + rr * Math.cos(d1))} ${n(48 + rr * Math.sin(d1))}`;
    }
  }
  const herbe = (() => {
    const g = alea(19);
    let d = "";
    for (let i = 0; i < 40; i++) {
      const x = -50 + g() * 340;
      const y = 128 + g() ** 1.6 * 26;
      const h = 3 + g() * 4;
      const a = ((-90 + (g() - 0.5) * 40) * Math.PI) / 180;
      d += taille(x, y, x + Math.cos(a) * h, y + Math.sin(a) * h, 0.9);
    }
    return d;
  })();
  const tente: Pt[] = [
    [80, 78],
    [34, 128],
    [126, 128],
  ];
  const contenu = [
    fond(VERT),
    chemin(poussiere(26, -60, -10, 300, 70, 3, [150, 48, 42]), `fill="${PAPIER}"`),
    // L'aube qui monte : trame rose de plus en plus dense
    rayons.map((_, i) => `<rect x="-220" y="${70 + i * 9}" width="680" height="${i === 4 ? 30 : 9}" fill="url(#${p}-${i})"/>`).join(""),
    // Le disque
    `<circle cx="150" cy="48" r="34" fill="${ENCRE}"/>`,
    trait(sillons, PAPIER, 0.55),
    `<circle cx="151.1" cy="48.7" r="11" fill="${ROSE}"/>`,
    `<circle cx="150" cy="48" r="11" fill="none" stroke="${ENCRE}" stroke-width="1.3"/>`,
    `<circle cx="150" cy="48" r="7.4" fill="none" stroke="${ENCRE}" stroke-width=".5" stroke-dasharray="2.4 1.6"/>`,
    `<circle cx="150" cy="48" r="1.8" fill="${VERT}"/>`,
    // Le sol
    chemin(`M-220 126C0 119 40 122 92 126S200 120 460 123V300H-220Z`, `fill="${ENCRE}"`),
    chemin(herbe, `fill="${PAPIER}"`),
    // La petite tente dorée, au loin
    aplat(poly([[200, 100], [178, 126], [222, 126]]), OR),
    chemin(poly([[200, 100], [178, 126], [222, 126]]), `fill="none" stroke="${ENCRE}" stroke-width="1.8" stroke-linejoin="round"`),
    chemin(poly([[200, 108], [194, 126], [206, 126]]), `fill="${ENCRE}"`),
    // La tente rose
    trait(`M80 80L16 132M80 80L144 132`, ENCRE, 0.7),
    aplat(poly(tente), ROSE),
    chemin(hachures([[80, 82], [124, 127], [96, 127], [82, 96]], 62, 2.5, 1, 11), `fill="${ENCRE}"`),
    chemin(poly(tente), `fill="none" stroke="${ENCRE}" stroke-width="2.4" stroke-linejoin="round"`),
    trait(`M34 128L126 128`, ENCRE, 3.2),
    chemin(`M80 96L67 128H93Z`, `fill="${ENCRE}"`),
    chemin(taille(78, 104, 73, 124, 1.2) + taille(83, 106, 86, 122, 0.9), `fill="${PAPIER}"`),
    trait(`M80 79V68`, ENCRE, 1.6),
    chemin(poly([[80.6, 68], [92, 71.5], [80.6, 75]]), `fill="${OR}" stroke="${ENCRE}" stroke-width=".8" stroke-linejoin="round"`),
  ].join("");
  return { defs, contenu };
}

function illusionniste(p: string) {
  // Les cartes s'ouvrent en éventail autour d'un point du tapis
  const pivot = "translate(66 128)";
  const defs =
    trame(`${p}-v`, VERT, 0.42, 2.6, 30) +
    `<clipPath id="${p}-l"><circle cx="78" cy="90" r="22"/></clipPath>` +
    `<clipPath id="${p}-d"><rect x="-19" y="-62" width="38" height="56" rx="2"/></clipPath>`;
  const carte = (rot: number, face: string) =>
    `<g transform="${pivot} rotate(${rot})">` +
    aplat(`M-23 -66h46v64h-46z`, face === "dos" ? VERT : PAPIER, 0.9, 0.6) +
    (face === "dos"
      ? `<g clip-path="url(#${p}-d)">${trait(
          Array.from({ length: 14 }, (_, i) => `M${-40 + i * 6} -66l40 64M${-40 + i * 6} -2l40 -64`).join(""),
          PAPIER,
          0.55,
        )}</g>${chemin("M-19 -62h38v56h-38z", `fill="none" stroke="${PAPIER}" stroke-width=".8"`)}`
      : face) +
    chemin(`M-19 -66h38a4 4 0 0 1 4 4v56a4 4 0 0 1-4 4h-38a4 4 0 0 1-4-4v-56a4 4 0 0 1 4-4z`, `fill="none" stroke="${ENCRE}" stroke-width="1.8"`) +
    `</g>`;
  const coeur = (x: number, y: number, k: number) =>
    `M${x} ${y + 9 * k}C${x - 14 * k} ${y}${x - 12 * k} ${y - 11 * k} ${x} ${y - 5 * k}C${x + 12 * k} ${y - 11 * k} ${x + 14 * k} ${y} ${x} ${y + 9 * k}Z`;
  const pique = `M0 -42C-9 -33 -12 -28 -8 -24C-5 -21 -2 -23 -1 -25L-3 -18H3L1 -25C2 -23 5 -21 8 -24C12 -28 9 -33 0 -42Z`;
  const as =
    aplat(coeur(0, -34, 1), ROSE, 0.9, 0.6) +
    chemin(coeur(0, -34, 1), `fill="none" stroke="${ENCRE}" stroke-width="1.4"`) +
    chemin(taille(-7, -40, -4, -33, 1.2), `fill="${PAPIER}"`) +
    trait(`M-18 -50L-15 -60L-12 -50M-17 -53.5H-13`, ENCRE, 1.1) +
    aplat(coeur(-15, -45.5, 0.24), ROSE, 0.4, 0.3) +
    chemin(coeur(-15, -45.5, 0.24), `fill="none" stroke="${ENCRE}" stroke-width=".6"`);
  const roi = chemin(pique, `fill="${ENCRE}"`) + trait(`M-17 -60V-52M-17 -56L-13 -60M-17 -56L-13 -52`, ENCRE, 1);
  const cartes = carte(-26, "dos") + carte(-8, roi) + carte(12, as);
  // Les gobelets du bonimenteur : un levé, la balle dessous
  const gobelet = (x: number, y: number, rot: number) => {
    // Gobelet de bonimenteur, renversé : la bouche en bas, deux anneaux
    const corps = `M-13-3L-9-26C-9-28 9-28 9-26L13-3Z`;
    return (
      `<g transform="translate(${x} ${y}) rotate(${rot}) scale(1.2)">` +
      aplat(corps, OR) +
      chemin(hachures([[3, -26], [9, -26], [13, -3], [5, -3]], 78, 1.9, 0.8, x), `fill="${ENCRE}"`) +
      chemin(taille(-6.6, -22, -9.6, -6, 1.5), `fill="${PAPIER}"`) +
      chemin(corps, `fill="none" stroke="${ENCRE}" stroke-width="1.7" stroke-linejoin="round"`) +
      chemin(`M-15-3.6H15L14 0H-14Z`, `fill="${OR}" stroke="${ENCRE}" stroke-width="1.4" stroke-linejoin="round"`) +
      chemin(`M-7-28.4C-7-31 7-31 7-28.4`, `fill="${OR}" stroke="${ENCRE}" stroke-width="1.4"`) +
      trait(`M-11.6-10.4H11.6M-10.4-17.4H10.4`, ENCRE, 1.2) +
      `</g>`
    );
  };
  // Les ombres sur le tapis
  const ombre = chemin(
    hachures([[38, 127], [112, 121], [124, 129], [52, 135]], -20, 2.2, 0.8, 5) +
      hachures([[160, 127], [190, 125], [194, 131], [162, 133]], -12, 2, 0.8, 9) +
      hachures([[198, 127], [226, 125], [230, 131], [200, 133]], -12, 2, 0.8, 4),
    `fill="${ENCRE}"`,
  );
  const tapis = (() => {
    let d = "";
    const g = alea(31);
    for (let i = 0; i < 22; i++) {
      const x = -40 + g() * 320;
      const y = 120 + g() * 28;
      d += taille(x, y, x + 4 + g() * 6, y + (g() - 0.5), 0.8);
    }
    return d;
  })();
  const contenu = [
    fond(ROSE),
    // Le lambrequin du petit théâtre de close-up
    chemin(`M-70-20H310V4` + Array.from({ length: 13 }, (_, i) => `Q${300 - i * 30 - 15} 22 ${300 - (i + 1) * 30} 4`).join("") + `Z`, `fill="${VERT}" stroke="${ENCRE}" stroke-width="1.6"`),
    chemin(Array.from({ length: 13 }, (_, i) => taille(300 - i * 30 - 15, 13, 300 - i * 30 - 15, 19, 1.6)).join(""), `fill="${OR}"`),
    trait(`M-70 4H310`, OR, 1.4),
    chemin(`M-220 116H460V300H-220Z`, `fill="${VERT}"`),
    chemin(tapis, `fill="${ENCRE}"`),
    trait(`M-220 116H460`, ENCRE, 2.2),
    ombre,
    cartes,
    gobelet(170, 129, 0),
    aplat(`M200 124.4a4.6 4.6 0 1 0 9.2 0a4.6 4.6 0 1 0-9.2 0Z`, ROSE, 0.6, 0.4),
    chemin(`M200 124.4a4.6 4.6 0 1 0 9.2 0a4.6 4.6 0 1 0-9.2 0Z`, `fill="none" stroke="${ENCRE}" stroke-width="1.2"`),
    chemin(taille(202, 122.6, 204.4, 121, 0.9), `fill="${PAPIER}"`),
    gobelet(216, 112, 16),
    // La loupe : dans le verre, l'as de cœur grossi
    `<g clip-path="url(#${p}-l)"><rect x="50" y="62" width="56" height="56" fill="${PAPIER}"/><g transform="translate(78 90) scale(1.6) translate(-78 -90)">${carte(12, as)}</g>`,
    `<rect x="50" y="62" width="56" height="56" fill="url(#${p}-v)"/>`,
    chemin(taille(64, 76, 74, 70, 2) + taille(62, 83, 65, 79, 1.3), `fill="${PAPIER}"`),
    `</g>`,
    // Le manche
    chemin(poly([[92, 105], [98, 99], [124, 125], [118, 131]]), `fill="${ENCRE}"`),
    chemin(taille(99, 106, 117, 124, 1.2) + taille(102, 104, 116, 118, 0.7), `fill="${PAPIER}"`),
    chemin(poly([[90, 102], [96, 96], [100, 100], [94, 106]]), `fill="${OR}" stroke="${ENCRE}" stroke-width="1.1" stroke-linejoin="round"`),
    `<circle cx="78" cy="90" r="24.6" fill="none" stroke="${ENCRE}" stroke-width="6.2"/>`,
    `<circle cx="78.8" cy="90.5" r="24.6" fill="none" stroke="${OR}" stroke-width="3.4"/>`,
  ].join("");
  return { defs, contenu };
}

function rockeur(p: string) {
  const defs = trame(`${p}-a`, ENCRE, 1.1, 3.4, 30) + trame(`${p}-b`, ENCRE, 0.7, 3.4, 30) + trame(`${p}-c`, ENCRE, 0.38, 3.4, 30);
  const tour = `M132 132V46L137 41L141 43L145 35L151 37L156 30L163 33L169 28L176 32L182 39L188 36L197 45V132Z`;
  const pierres = maconnerie(135, 190, 50, 128, 7.4, 1.15, 23);
  const eau = vagues(137, 158, 5.2, 41);

  // La guitare, dessinée debout puis penchée
  const corps = `M-22 10C-26-4-18-14-12-16C-8-17-6-22-9-28C-10-31-6-33-3-29L3-29C6-33 11-32 10-27C8-22 10-17 15-16C22-14 27-4 22 10C18 22-18 22-22 10Z`;
  const plaque = `M-5-13C1-15 13-11 17-2C19 8 12 14 4 12C-2 10-5 2-5-13Z`;
  const guitare =
    `<g transform="translate(70 108) rotate(31)">` +
    aplat(corps, ROSE) +
    chemin(hachures([[8, -14], [24, -4], [22, 12], [10, 18]], 70, 2.3, 0.9, 13), `fill="${ENCRE}"`) +
    chemin(plaque, `fill="${ENCRE}"`) +
    chemin(taille(4, 8, 14, 0, 1.1) + taille(10, -8, 15, -2, 0.7), `fill="${PAPIER}"`) +
    chemin(corps, `fill="none" stroke="${ENCRE}" stroke-width="2.3" stroke-linejoin="round"`) +
    aplat(`M-3.4-94h6.8v66h-6.8z`, OR, 0.7, 0.4) +
    trait(Array.from({ length: 9 }, (_, i) => `M-3.4 ${-88 + i * 6.4}h6.8`).join(""), ENCRE, 0.7) +
    chemin(`M-3.4-94h6.8v66h-6.8z`, `fill="none" stroke="${ENCRE}" stroke-width="1.3"`) +
    chemin(`M-4-93L-6.5-110C-6.5-115 6.5-116 7-110L4-93Z`, `fill="${ENCRE}"`) +
    [-97, -102, -107].map((y) => `<circle cx="-8.5" cy="${y}" r="1.6" fill="${OR}" stroke="${ENCRE}" stroke-width=".7"/><circle cx="9" cy="${y + 1}" r="1.6" fill="${OR}" stroke="${ENCRE}" stroke-width=".7"/>`).join("") +
    `<rect x="-6" y="-16" width="12" height="4.4" fill="${PAPIER}" stroke="${ENCRE}" stroke-width=".9"/>` +
    `<rect x="-6" y="-6" width="12" height="4.4" fill="${PAPIER}" stroke="${ENCRE}" stroke-width=".9"/>` +
    `<rect x="-7" y="5" width="14" height="3.4" fill="${OR}" stroke="${ENCRE}" stroke-width=".9"/>` +
    trait(`M-1.8 6V-94M0 6V-94M1.8 6V-94`, PAPIER, 0.4) +
    `<circle cx="13" cy="9" r="2.1" fill="${OR}" stroke="${ENCRE}" stroke-width=".8"/><circle cx="17" cy="3" r="2.1" fill="${OR}" stroke="${ENCRE}" stroke-width=".8"/>` +
    `</g>`;
  // Le son (fort, et un peu faux)
  const son = [0, 1, 2]
    .map((i) => {
      const a = ((198 + i * 19) * Math.PI) / 180;
      return taille(70 + 33 * Math.cos(a), 108 + 33 * Math.sin(a), 70 + 44 * Math.cos(a), 108 + 44 * Math.sin(a), 1.8);
    })
    .join("");
  const contenu = [
    fond(VERT),
    `<rect x="-220" y="-140" width="680" height="152" fill="url(#${p}-a)"/>`,
    `<rect x="-220" y="12" width="680" height="22" fill="url(#${p}-b)"/>`,
    `<rect x="-220" y="34" width="680" height="22" fill="url(#${p}-c)"/>`,
    // La tour du château fort
    chemin(tour, `fill="${ENCRE}"`),
    chemin(pierres, `fill="${PAPIER}"`),
    `<rect x="158" y="60" width="5" height="16" rx="2.5" fill="${ROSE}"/>`,
    `<rect x="145" y="92" width="4.4" height="11" rx="2.2" fill="${ROSE}"/>`,
    // Les douves
    chemin(`M-220 132H460V300H-220Z`, `fill="${ENCRE}"`),
    chemin(taille(96, 132.4, 240, 132.4, 1.4), `fill="${OR}"`),
    trait(eau, PAPIER, 0.9),
    chemin(taille(156, 140, 166, 140, 1.4) + taille(158, 146, 163, 146, 1.1) + taille(143, 151, 151, 151, 1), `fill="${ROSE}"`),
    guitare,
    chemin(son, `fill="${PAPIER}"`),
  ].join("");
  return { defs, contenu };
}

function costume(p: string) {
  const defs =
    trame(`${p}-a`, ENCRE, 0.55, 3, 30) +
    trame(`${p}-b`, ENCRE, 1.05, 3, 30) +
    `<clipPath id="${p}-v"><path d="${VESTE}"/></clipPath>`;
  const ampoules = [
    [-20, 14],
    [12, 23],
    [44, 27],
    [76, 25],
    [108, 19],
    [140, 12],
    [172, 8],
    [204, 9],
    [236, 15],
  ]
    .map(
      ([x, y], i) =>
        `<rect x="${x - 1.6}" y="${y}" width="3.2" height="3" fill="${ENCRE}"/>` +
        aplat(`M${x} ${y + 2.5}c-3.4 0-4.4 3.2-3.4 5.6.8 2 2 2.8 3.4 2.8s2.6-.8 3.4-2.8c1-2.4 0-5.6-3.4-5.6z`, [PAPIER, ROSE, OR][i % 3], 0.6, 0.4) +
        chemin(`M${x} ${y + 2.5}c-3.4 0-4.4 3.2-3.4 5.6.8 2 2 2.8 3.4 2.8s2.6-.8 3.4-2.8c1-2.4 0-5.6-3.4-5.6z`, `fill="none" stroke="${ENCRE}" stroke-width=".9"`),
    )
    .join("");
  const revers = (s: number) =>
    `<g transform="translate(104 0) scale(${s} 1) translate(-104 0)">` +
    chemin(`M100 41L88 47L81 61L89.5 63.5L96.4 99H99L95.4 50Z`, `fill="${ENCRE}"`) +
    chemin(taille(88.5, 50, 84, 59, 1.1) + taille(91.6, 68, 95.6, 93, 0.8), `fill="${PAPIER}"`) +
    `</g>`;
  const contenu = [
    fond(VERT),
    // La guirlande
    trait(`M-220 2C-120 8-60 30 12 26C60 22 120 16 160 8C200 2 240 10 460 20`, ENCRE, 1),
    ampoules,
    // Le clou, le crochet et le cintre
    `<circle cx="104" cy="31" r="2" fill="${OR}" stroke="${ENCRE}" stroke-width=".9"/>`,
    trait(`M100 38C98 32 102 28 106 31M104 33V38`, ENCRE, 3.4),
    trait(`M100 38C98 32 102 28 106 31M104 33V38`, OR, 1.7),
    // La veste à paillettes
    aplat(VESTE, ROSE),
    `<g clip-path="url(#${p}-v)"><rect x="40" y="30" width="130" height="120" fill="url(#${p}-a)"/>`,
    chemin(poly([[120, 40], [170, 40], [170, 150], [118, 150]]), `fill="url(#${p}-b)"`),
    `</g>`,
    chemin(VESTE, `fill="none" stroke="${ENCRE}" stroke-width="2.3" stroke-linejoin="round"`),
    trait(`M68 90L70 134M140 90L138 134M64 118L52 116M144 118L156 116`, ENCRE, 1),
    chemin(`M104 42L95.4 50L97 99L104 106L111 99L112.6 50Z`, `fill="${PAPIER}" stroke="${ENCRE}" stroke-width="1"`),
    chemin(hachures([[107, 52], [112.4, 52], [110.8, 98], [106, 102]], 75, 1.8, 0.6, 37, 0.2), `fill="${ENCRE}"`),
    revers(1),
    revers(-1),
    chemin(`M104 54L96.5 50V58ZM104 54L111.5 50V58Z`, `fill="${ENCRE}"`),
    `<rect x="102.2" y="52" width="3.6" height="4" fill="${ENCRE}"/>`,
    `<circle cx="104" cy="70" r="1.2" fill="${ENCRE}"/><circle cx="104" cy="82" r="1.2" fill="${ENCRE}"/>`,
    trait(`M65 52L104 38L143 52`, ENCRE, 4.6),
    trait(`M65 52L104 38L143 52`, OR, 2.4),
    [
      [92, 104],
      [116, 104],
      [93, 114],
      [115, 114],
    ]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.9" fill="${OR}" stroke="${ENCRE}" stroke-width=".8"/>`)
      .join(""),
    // L'étagère et le haut-de-forme à plume
    chemin(`M164 132H460V137H164Z`, `fill="${ENCRE}"`),
    chemin(hachures([[164, 137], [310, 137], [310, 150], [164, 150]], 0, 2.4, 0.9, 29, 0.6), `fill="${ENCRE}"`),
    `<ellipse cx="200" cy="130" rx="26" ry="5" fill="${ENCRE}"/>`,
    chemin(`M181 128L184 84C184 79 216 79 216 84L219 128Z`, `fill="${ENCRE}"`),
    aplat(`M182.3 113L217.7 113L218.4 124L181.6 124Z`, ROSE, 0.9, 0.6),
    trait(`M182.3 113H217.7M181.6 124H218.4`, ENCRE, 1),
    chemin(taille(188, 88, 187, 109, 1.6) + taille(192, 90, 191.5, 106, 0.9) + taille(186, 127, 196, 127.6, 0.8), `fill="${PAPIER}"`),
    aplat(`M211 118C212 104 216 92 228 82C227 96 222 110 211 118Z`, OR, 0.8, 0.5),
    chemin(`M211 118C212 104 216 92 228 82C227 96 222 110 211 118Z`, `fill="none" stroke="${ENCRE}" stroke-width="1.1"`),
    trait(`M211 118C215 106 220 95 227 84M214 108l-3-3M216 102l-3-2.5M218.5 96l-2.6-2.4M221 91l-2.2-2`, ENCRE, 0.6),
  ].join("");
  return { defs, contenu };
}

const VESTE =
  "M104 40C96 40 84 46 70 52C62 56 58 66 56 80L52 118L64 120L68 90L70 134L98 138L104 128L110 138L138 134L140 90L144 120L156 118L152 80C150 66 146 56 138 52C124 46 112 40 104 40Z";

function explorateur(p: string) {
  const defs = trame(`${p}-a`, ENCRE, 0.5, 2.8, 30);
  const haut: Pt[] = [
    [22, 26],
    [68, 21],
    [114, 26],
    [160, 21],
    [206, 26],
  ];
  const bas: Pt[] = [
    [22, 134],
    [68, 129],
    [114, 134],
    [160, 129],
    [206, 134],
  ];
  const panneaux = [0, 1, 2, 3]
    .map((i) => {
      const q: Pt[] = [haut[i], haut[i + 1], bas[i + 1], bas[i]];
      return aplat(poly(q), PAPIER, 0.9, 0.6) + (i % 2 ? `<path d="${poly(q)}" fill="url(#${p}-a)"/>` : "");
    })
    .join("");
  const arbres = [
    [36, 108],
    [44, 118],
    [30, 120],
    [52, 104],
    [180, 112],
    [192, 104],
    [188, 120],
  ]
    .map(([x, y]) => `M${x - 3} ${y}a3 3 0 1 0 6 0a3 3 0 1 0-6 0M${x} ${y + 3}v2.4`)
    .join("");
  // Le château, en pictogramme de carte
  const tours =
    chemin(
      `M146 60V45h2.6v-3h2.6v3h2.6v-3h2.6v3h2.6V50h9V45h2.6v-3h2.6v3h2.6v-3h2.6v3h2.6V60Z`,
      `fill="${PAPIER}" stroke="${ENCRE}" stroke-width="1.2" stroke-linejoin="round"`,
    ) + chemin(`M162.4 60v-4.4a2.4 2.4 0 0 1 4.8 0V60ZM150.6 49h3v4.4h-3zM176 49h3v4.4h-3z`, `fill="${ENCRE}"`);
  const contenu = [
    fond(VERT),
    chemin(hachures([[-70, 138], [310, 138], [310, 165], [-70, 165]], -30, 3, 1, 3, 0.1), `fill="${ENCRE}"`),
    `<g transform="rotate(-5 114 78)">`,
    panneaux,
    // Le domaine, dessiné à l'encre : douves, tours, arbres
    trait(`M26 70C50 64 70 80 96 74S140 60 174 66 200 76 204 74`, ENCRE, 0.8),
    trait(`M26 75C50 69 70 85 96 79S140 65 174 71 200 81 204 79`, ENCRE, 0.8),
    tours,
    trait(arbres, ENCRE, 0.8),
    // Le chemin, qui tourne en rond
    `<g transform="translate(.9 .6)">${trait(`M34 124C46 114 62 108 74 100C88 92 100 96 100 86C100 76 86 74 84 84C82 96 104 98 116 90C126 84 128 76 128 70`, ROSE, 2.4).replace("/>", ` stroke-dasharray="3.4 3.2"/>`)}</g>`,
    trait(`M126 66l7-7M126 59l7 7`, ENCRE, 2.4),
    `<path d="${poly([...haut, ...bas.slice().reverse()])}" fill="none" stroke="${ENCRE}" stroke-width="2" stroke-linejoin="round"/>`,
    trait(`M68 21V129M114 26V134M160 21V129`, ENCRE, 0.9),
    `</g>`,
    // La boussole, à l'aiguille très personnelle
    chemin(hachures(disque(191, 110, 24), 30, 2.2, 0.9, 17, 0.15), `fill="${ENCRE}"`),
    `<circle cx="186" cy="78" r="4.4" fill="none" stroke="${ENCRE}" stroke-width="3"/>`,
    `<circle cx="186" cy="78" r="4.4" fill="none" stroke="${OR}" stroke-width="1.4"/>`,
    aplat(`M162 104a24 24 0 1 0 48 0a24 24 0 1 0-48 0Z`, OR),
    `<circle cx="186" cy="104" r="24" fill="none" stroke="${ENCRE}" stroke-width="2"/>`,
    `<circle cx="186" cy="104" r="18.5" fill="${PAPIER}" stroke="${ENCRE}" stroke-width="1.3"/>`,
    trait(
      Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2;
        const r0 = i % 4 ? 16 : 13.6;
        return `M${n(186 + r0 * Math.cos(a))} ${n(104 + r0 * Math.sin(a))}L${n(186 + 18 * Math.cos(a))} ${n(104 + 18 * Math.sin(a))}`;
      }).join(""),
      ENCRE,
      0.8,
    ),
    `<g transform="translate(186 104) rotate(128)">`,
    aplat(`M0-15L4 0H-4Z`, ROSE, 0.6, 0.4),
    chemin(`M0-15L4 0H-4Z`, `fill="none" stroke="${ENCRE}" stroke-width=".9" stroke-linejoin="round"`),
    chemin(`M0 15L4 0H-4Z`, `fill="${ENCRE}"`),
    `</g>`,
    trait(`M183.6 95.5V90.5L188.4 95.5V90.5`, ENCRE, 0.9),
    `<circle cx="186" cy="104" r="1.8" fill="${OR}" stroke="${ENCRE}" stroke-width=".7"/>`,
    chemin(taille(170, 92, 176, 86, 1), `fill="${PAPIER}"`),
  ].join("");
  return { defs, contenu };
}

function gardien(p: string) {
  const plaid = "M90 82L134 80L138 95L130 124L120 117L109 126L100 104L93 96Z";
  const defs = `<clipPath id="${p}-p"><path d="${plaid}"/></clipPath>`;
  const osier = (() => {
    let d = "";
    for (let j = 0; j < 6; j++) {
      const y = 99 + j * 5.6;
      for (let i = 0; i < 11; i++) {
        const x = 102 + i * 6.6 + (j % 2) * 3.3 - j * 0.4;
        if (x > 170 - j * 0.9) continue;
        d += (i + j) % 2 ? taille(x - 2.4, y, x + 2.4, y, 1.3) : taille(x, y - 2, x, y + 2, 1.3);
      }
    }
    return d;
  })();
  const herbe = (() => {
    const g = alea(53);
    let d = "";
    for (let i = 0; i < 40; i++) {
      const x = -50 + g() * 340;
      const y = 112 + g() ** 1.5 * 36;
      const h = 3 + g() * 4;
      const a = ((-90 + (g() - 0.5) * 44) * Math.PI) / 180;
      d += taille(x, y, x + Math.cos(a) * h, y + Math.sin(a) * h, 0.9);
    }
    return d;
  })();
  // Un tartan vert : bandes crème doublées d'un filet noir, et une bande rose
  const carreaux =
    `<rect x="84" y="76" width="60" height="56" fill="${VERT}"/>` +
    [97, 113, 129].map((x) => `<rect x="${x}" y="70" width="3" height="64" fill="${PAPIER}"/><rect x="${x + 4}" y="70" width=".8" height="64" fill="${ENCRE}"/>`).join("") +
    [88, 104, 120].map((y) => `<rect x="84" y="${y}" width="62" height="3" fill="${PAPIER}"/><rect x="84" y="${y + 4}" width="62" height=".8" fill="${ENCRE}"/>`).join("") +
    `<rect x="105" y="70" width="2.2" height="64" fill="${ROSE}"/><rect x="84" y="112" width="62" height="2.2" fill="${ROSE}"/>`;
  const contenu = [
    fond(ROSE),
    // Le soleil du dimanche après-midi
    chemin(
      Array.from({ length: 14 }, (_, i) => {
        const a = (i / 14) * Math.PI * 2 + 0.2;
        return taille(200 + 20 * Math.cos(a), 34 + 20 * Math.sin(a), 200 + (i % 2 ? 26 : 29) * Math.cos(a), 34 + (i % 2 ? 26 : 29) * Math.sin(a), 1.6);
      }).join(""),
      `fill="${ENCRE}"`,
    ),
    aplat(`M184 34a16 16 0 1 0 32 0a16 16 0 1 0-32 0Z`, OR),
    chemin(hachures(disque(203, 37, 13), 40, 2, 0.8, 71, 0.2), `fill="${ENCRE}"`),
    `<circle cx="200" cy="34" r="16" fill="none" stroke="${ENCRE}" stroke-width="1.8"/>`,
    chemin(`M-220 110C0 104 120 112 460 107V300H-220Z`, `fill="${VERT}"`),
    chemin(herbe, `fill="${PAPIER}"`),
    // L'ombre du panier
    chemin(hachures([[90, 128], [182, 126], [196, 136], [100, 140]], -10, 2.2, 0.9, 61, 0.2), `fill="${ENCRE}"`),
    // Le fanion du point de rendez-vous : quatre bâtons, il en manque un
    trait(`M54 142V18`, ENCRE, 3),
    `<circle cx="54" cy="15" r="3.2" fill="${OR}" stroke="${ENCRE}" stroke-width="1.1"/>`,
    aplat(`M55.5 21C78 23 98 30 124 34C98 38 78 43 55.5 47Z`, VERT),
    chemin(`M55.5 21C78 23 98 30 124 34C98 38 78 43 55.5 47Z`, `fill="none" stroke="${ENCRE}" stroke-width="1.6" stroke-linejoin="round"`),
    chemin([66, 72, 78, 84].map((x, i) => taille(x, 27 + i * 0.5, x + 0.6, 41 - i * 0.6, 1.7)).join(""), `fill="${PAPIER}"`),
    // Le panier d'osier
    trait(`M106 90C106 60 166 60 166 90`, ENCRE, 5.4),
    trait(`M106 90C106 60 166 60 166 90`, OR, 2.6),
    aplat(`M98 94L176 94L170 132C170 136 104 136 104 132Z`, OR),
    chemin(osier, `fill="${ENCRE}"`),
    chemin(`M98 94L176 94L170 132C170 136 104 136 104 132Z`, `fill="none" stroke="${ENCRE}" stroke-width="2.2" stroke-linejoin="round"`),
    aplat(`M94 87H180L177 95H97Z`, OR, 0.8, 0.5),
    chemin(hachures([[94, 87], [180, 87], [177, 95], [97, 95]], 90, 2.6, 0.8, 7, 0.2), `fill="${ENCRE}"`),
    chemin(`M94 87H180L177 95H97Z`, `fill="none" stroke="${ENCRE}" stroke-width="1.8" stroke-linejoin="round"`),
    // Le plaid (un des trois)
    `<g clip-path="url(#${p}-p)" transform="translate(.8 .5)">${carreaux}</g>`,
    chemin(plaid, `fill="none" stroke="${ENCRE}" stroke-width="1.6" stroke-linejoin="round"`),
    trait(`M100 104l-2 5M104 110l-1.6 5M109 126l-1 4.6M113 122l-.8 4.6M120 117l.4 4.6M125 120l1 4.4M130 124l1.6 4.2`, ENCRE, 0.8),
    trait(`M134 80L138 95`, ENCRE, 2.4),
  ].join("");
  return { defs, contenu };
}

// ======================================================================
// Les douze signes : la constellation au-dessus des tours du château fort
// et de leurs douves, et le symbole du signe sur une lune rose.
// ======================================================================

type Constellation = { etoiles: [number, number, number][]; traits: [number, number][]; amas?: [number, number] };

/** Positions dans une boîte 0–1 (dessin stylisé, nord en haut). */
const CONSTELLATIONS: Record<string, Constellation> = {
  belier: {
    etoiles: [
      [0.06, 0.34, 1.5],
      [0.5, 0.48, 2.3],
      [0.72, 0.66, 1.8],
      [0.8, 0.84, 1.3],
    ],
    traits: [
      [0, 1],
      [1, 2],
      [2, 3],
    ],
  },
  taureau: {
    etoiles: [
      [0.42, 0.56, 2.4],
      [0.56, 0.64, 1.4],
      [0.5, 0.5, 1.1],
      [0.46, 0.4, 1.3],
      [0.14, 0.06, 2],
      [0.06, 0.4, 1.6],
      [0.72, 0.8, 1.2],
      [0.88, 0.94, 1.1],
    ],
    traits: [
      [1, 0],
      [0, 5],
      [1, 2],
      [2, 3],
      [3, 4],
      [1, 6],
      [6, 7],
    ],
    amas: [0.84, 0.24],
  },
  gemeaux: {
    etoiles: [
      [0.16, 0.08, 2.1],
      [0.28, 0.36, 1.3],
      [0.42, 0.62, 1.3],
      [0.54, 0.84, 1.4],
      [0.6, 0.94, 1.1],
      [0.36, 0.14, 2.3],
      [0.48, 0.38, 1.2],
      [0.6, 0.56, 1.4],
      [0.72, 0.72, 1.2],
      [0.86, 0.9, 1.7],
    ],
    traits: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [5, 6],
      [6, 7],
      [7, 8],
      [8, 9],
      [0, 5],
      [2, 7],
    ],
  },
  cancer: {
    etoiles: [
      [0.46, 0.06, 1.4],
      [0.48, 0.42, 1.1],
      [0.52, 0.56, 1.4],
      [0.16, 0.9, 1.7],
      [0.84, 0.86, 1.4],
    ],
    traits: [
      [0, 1],
      [1, 2],
      [2, 3],
      [2, 4],
    ],
    amas: [0.6, 0.44],
  },
  lion: {
    etoiles: [
      [0.74, 0.8, 2.4],
      [0.72, 0.62, 1.3],
      [0.66, 0.46, 1.9],
      [0.7, 0.28, 1.3],
      [0.82, 0.16, 1.2],
      [0.92, 0.28, 1.5],
      [0.3, 0.42, 1.6],
      [0.32, 0.66, 1.4],
      [0.06, 0.58, 1.9],
    ],
    traits: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [2, 6],
      [6, 8],
      [8, 7],
      [7, 0],
      [6, 7],
    ],
  },
  vierge: {
    etoiles: [
      [0.6, 0.9, 2.4],
      [0.54, 0.68, 1.1],
      [0.42, 0.46, 1.6],
      [0.58, 0.34, 1.3],
      [0.72, 0.12, 1.6],
      [0.26, 0.5, 1.2],
      [0.06, 0.42, 1.4],
      [0.82, 0.62, 1.3],
      [0.94, 0.8, 1.1],
    ],
    traits: [
      [0, 1],
      [1, 2],
      [2, 5],
      [5, 6],
      [2, 3],
      [3, 4],
      [3, 7],
      [7, 0],
      [7, 8],
    ],
  },
  balance: {
    etoiles: [
      [0.2, 0.6, 1.8],
      [0.5, 0.12, 2],
      [0.8, 0.44, 1.4],
      [0.14, 0.92, 1.3],
      [0.74, 0.88, 1.1],
    ],
    traits: [
      [0, 1],
      [1, 2],
      [2, 0],
      [0, 3],
      [2, 4],
    ],
  },
  scorpion: {
    etoiles: [
      [0.1, 0.08, 1.6],
      [0.05, 0.25, 1.6],
      [0.07, 0.42, 1.3],
      [0.21, 0.29, 1.2],
      [0.3, 0.36, 2.4],
      [0.36, 0.47, 1.2],
      [0.43, 0.61, 1.5],
      [0.45, 0.77, 1.3],
      [0.51, 0.9, 1.3],
      [0.65, 0.95, 1.3],
      [0.79, 0.91, 1.5],
      [0.9, 0.79, 1.3],
      [0.87, 0.65, 1.4],
      [0.76, 0.6, 1.8],
    ],
    traits: [
      [0, 1],
      [1, 2],
      [1, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 7],
      [7, 8],
      [8, 9],
      [9, 10],
      [10, 11],
      [11, 12],
      [12, 13],
    ],
  },
  sagittaire: {
    etoiles: [
      [0.06, 0.7, 1.4],
      [0.3, 0.58, 1.6],
      [0.24, 0.88, 1.9],
      [0.58, 0.84, 1.6],
      [0.5, 0.54, 1.3],
      [0.38, 0.3, 1.5],
      [0.7, 0.46, 1.8],
      [0.8, 0.7, 1.3],
      [0.88, 0.22, 1.2],
    ],
    traits: [
      [0, 1],
      [0, 2],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 1],
      [1, 5],
      [5, 4],
      [4, 6],
      [6, 7],
      [7, 3],
      [6, 8],
    ],
  },
  capricorne: {
    etoiles: [
      [0.92, 0.1, 1.6],
      [0.86, 0.28, 1.6],
      [0.72, 0.72, 1.2],
      [0.62, 0.9, 1.2],
      [0.44, 0.78, 1.3],
      [0.06, 0.34, 1.8],
      [0.16, 0.38, 1.4],
      [0.36, 0.42, 1.1],
      [0.56, 0.38, 1.2],
    ],
    traits: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 7],
      [7, 8],
      [8, 1],
    ],
  },
  verseau: {
    etoiles: [
      [0.94, 0.72, 1.3],
      [0.72, 0.5, 1.7],
      [0.5, 0.38, 1.7],
      [0.4, 0.42, 1.2],
      [0.33, 0.34, 1.3],
      [0.28, 0.24, 1.1],
      [0.42, 0.2, 1.1],
      [0.36, 0.64, 1.3],
      [0.42, 0.92, 1.5],
      [0.2, 0.72, 1.1],
      [0.1, 0.88, 1.1],
    ],
    traits: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [4, 6],
      [2, 7],
      [7, 8],
      [7, 9],
      [9, 10],
    ],
  },
  poissons: {
    etoiles: [
      [0.6, 0.94, 1.6],
      [0.65, 0.68, 1.1],
      [0.7, 0.44, 1.2],
      [0.75, 0.22, 1.4],
      [0.82, 0.06, 1.1],
      [0.44, 0.86, 1.1],
      [0.3, 0.78, 1.2],
      [0.2, 0.7, 1.2],
      [0.12, 0.6, 1.1],
      [0.04, 0.52, 1.1],
      [0.08, 0.38, 1.2],
      [0.19, 0.37, 1.1],
      [0.23, 0.5, 1.2],
    ],
    traits: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [0, 5],
      [5, 6],
      [6, 7],
      [7, 8],
      [8, 9],
      [9, 10],
      [10, 11],
      [11, 12],
      [12, 7],
    ],
  },
};

/** Le décor commun : les tours du château fort, les peupliers, les douves. */
export function horizon(graine: number) {
  const peuplier = (x: number, h: number) =>
    `M${x} 128C${x - 5} ${128 - h * 0.45} ${x - 3.4} ${128 - h * 0.8} ${x} ${128 - h}C${x + 3.4} ${128 - h * 0.8} ${x + 5} ${128 - h * 0.45} ${x} 128Z`;
  const nervure = (x: number, h: number) => taille(x - 0.6, 128 - h * 0.12, x - 0.4, 128 - h * 0.78, 1);
  const peupliers: [number, number][] = [
    [16, 50],
    [28, 38],
    [214, 42],
    [228, 54],
  ];
  return [
    chemin(peupliers.map(([x, h]) => peuplier(x, h)).join(""), `fill="${ENCRE}"`),
    chemin(peupliers.map(([x, h]) => nervure(x, h)).join(""), `fill="${VERT}"`),
    // Les deux tours rondes sans toit, et le mur à arcades entre elles
    chemin(`M54 128V88L57 85L60 87L63 80L67 83L71 78L75 82L79 80L83 86L86 85V128Z`, `fill="${ENCRE}"`),
    chemin(`M124 128V98L127 95L130 97L133 92L137 95L141 93L145 97L148 96V128Z`, `fill="${ENCRE}"`),
    chemin(`M86 128V107L92 105L98 107L104 104L110 106L116 104L124 106V128Z`, `fill="${ENCRE}"`),
    chemin(`M90 128V119A4 4 0 0 1 98 119V128ZM101 128V119A4 4 0 0 1 109 119V128ZM112 128V119A4 4 0 0 1 120 119V128Z`, `fill="${VERT}"`),
    chemin(maconnerie(57, 86, 91, 126, 5.4, 1, graine) + maconnerie(127, 148, 101, 126, 5.4, 0.9, graine + 1), `fill="${PAPIER}"`),
    `<rect x="69" y="94" width="3.4" height="9" rx="1.7" fill="${ROSE}"/>`,
    `<rect x="136" y="105" width="3" height="7" rx="1.5" fill="${ROSE}"/>`,
    // Les douves
    chemin(`M-220 127H460V300H-220Z`, `fill="${ENCRE}"`),
    chemin(taille(44, 127.6, 158, 127.6, 1.3), `fill="${OR}"`),
    trait(vagues(134, 158, 5, graine), PAPIER, 0.85),
  ].join("");
}

function signe(id: string, trace: string, p: string) {
  const c = CONSTELLATIONS[id];
  const bx = 14;
  const by = 12;
  const bl = 132;
  const bh = 74;
  const pt = (e: [number, number, number] | [number, number]) => [bx + e[0] * bl, by + e[1] * bh];
  const lignes = c.traits
    .map(([a, b]) => {
      const [x1, y1] = pt(c.etoiles[a]);
      const [x2, y2] = pt(c.etoiles[b]);
      return `M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}`;
    })
    .join("");
  const etoiles = c.etoiles
    .map((e) => {
      const [x, y] = pt(e);
      const r = e[2];
      return `M${n(x - r)} ${n(y)}a${r} ${r} 0 1 0 ${n(2 * r)} 0a${r} ${r} 0 1 0 ${n(-2 * r)} 0Z`;
    })
    .join("");
  const anneaux = c.etoiles
    .filter((e) => e[2] >= 2)
    .map((e) => {
      const [x, y] = pt(e);
      return `<circle cx="${n(x)}" cy="${n(y)}" r="${n(e[2] + 2)}" fill="none" stroke="${PAPIER}" stroke-width=".5"/>`;
    })
    .join("");
  const amas = c.amas
    ? (() => {
        const [x, y] = pt(c.amas);
        return chemin(
          [
            [0, 0],
            [3, -2],
            [5, 1],
            [2, 3],
            [-2, 3],
            [-3, -1],
          ]
            .map(([dx, dy]) => `M${n(x + dx - 0.7)} ${n(y + dy)}a.7 .7 0 1 0 1.4 0a.7 .7 0 1 0-1.4 0Z`)
            .join(""),
          `fill="${PAPIER}"`,
        );
      })()
    : "";
  const s = 0.84;
  const defs =
    trame(`${p}-t`, ENCRE, 0.62, 2.7, 30) +
    trame(`${p}-a`, ENCRE, 1, 3.4, 30) +
    trame(`${p}-b`, ENCRE, 0.62, 3.4, 30) +
    trame(`${p}-c`, ENCRE, 0.34, 3.4, 30) +
    `<clipPath id="${p}-l"><circle cx="186" cy="46" r="27"/></clipPath>`;
  const contenu = [
    fond(VERT),
    // La nuit, plus profonde en haut : trame noire
    `<rect x="-220" y="-140" width="680" height="146" fill="url(#${p}-a)"/>`,
    `<rect x="-220" y="6" width="680" height="16" fill="url(#${p}-b)"/>`,
    `<rect x="-220" y="22" width="680" height="16" fill="url(#${p}-c)"/>`,
    chemin(poussiere(22, -60, -10, 300, 100, id.length * 7 + 3, [186, 46, 34]), `fill="${PAPIER}"`),
    // Repères pour la couche du jour (scripts/carte.ts) : le ciel, la lune
    // (remplacée par la vraie phase), le devant du décor, le porte-bonheur
    "<!--ciel-->",
    // La lune rose, et le symbole du signe
    "<!--lune-->",
    `<circle cx="187.1" cy="46.7" r="27" fill="${ROSE}"/>`,
    `<g clip-path="url(#${p}-l)"><path d="M194 6L230 6L230 90L176 90Z" fill="url(#${p}-t)"/></g>`,
    `<circle cx="186" cy="46" r="27" fill="none" stroke="${ENCRE}" stroke-width="2.2"/>`,
    `<circle cx="186" cy="46" r="23.4" fill="none" stroke="${ENCRE}" stroke-width=".6"/>`,
    "<!--/lune-->",
    `<g transform="translate(${n(186 - 24 * s)} ${n(46 - 24 * s)}) scale(${s})">`,
    trait(trace, ENCRE, 5.6),
    trait(trace, PAPIER, 1.4),
    `</g>`,
    // La constellation
    trait(lignes, PAPIER, 0.7),
    chemin(etoiles, `fill="${PAPIER}"`),
    anneaux,
    amas,
    horizon(id.length * 13 + 5),
    "<!--devant-->",
    // La lune dans les douves
    chemin(taille(176, 138, 196, 138, 1.6) + taille(180, 144, 192, 144, 1.3) + taille(183, 150, 189, 150, 1), `fill="${ROSE}"`),
    "<!--pb-->",
  ].join("");
  return { defs, contenu };
}

// ======================================================================
// Les secrets du cabinet : la carte du tour et la carte du tiroir
// ======================================================================

/** Un cœur (pointe en bas), centré en (x, y), de taille k. */
export const coeur = (x: number, y: number, k: number) =>
  `M${n(x)} ${n(y + 9 * k)}C${n(x - 14 * k)} ${n(y)} ${n(x - 12 * k)} ${n(y - 11 * k)} ${n(x)} ${n(y - 5 * k)}C${n(x + 12 * k)} ${n(y - 11 * k)} ${n(x + 14 * k)} ${n(y)} ${n(x)} ${n(y + 9 * k)}Z`;

/** Une petite étoile à quatre branches, taillée (éclat de magie). */
export const eclat = (x: number, y: number, r: number) => taille(x - r, y, x + r, y, r * 0.18) + taille(x, y - r, x, y + r, r * 0.18);

function septDeCoeur(p: string) {
  const defs = trame(`${p}-h`, OR, 0.62, 3, 20) + trame(`${p}-o`, ENCRE, 0.55, 2.8, 30);
  // Le tapis vert du magicien, ses fibres
  const fibres = (() => {
    const g = alea(77);
    let d = "";
    for (let i = 0; i < 46; i++) {
      const x = -60 + g() * 360;
      const y = 4 + g() * 150;
      d += taille(x, y, x + 3 + g() * 6, y + (g() - 0.5) * 1.2, 0.55);
    }
    return d;
  })();
  // La carte : 46 × 64, inclinée, qui sort de l'enveloppe
  const pips: [number, number][] = [
    [-8.5, -18],
    [8.5, -18],
    [0, -8],
    [-8.5, 2],
    [8.5, 2],
    [-8.5, 21],
    [8.5, 21],
  ];
  const carte =
    `<g transform="translate(121 58) rotate(-8)">` +
    aplat(`M-23 -32h46v64h-46z`, PAPIER, 0.9, 0.6) +
    chemin(hachures([[17, -30], [23, -30], [23, 30], [19, 30]], 80, 2.1, 0.6, 3), `fill="${ENCRE}"`) +
    pips.map(([x, y]) => aplat(coeur(x, y, y > 10 ? -0.34 : 0.34), ROSE, 0.6, 0.4)).join("") +
    chemin(pips.map(([x, y]) => coeur(x, y, y > 10 ? -0.34 : 0.34)).join(""), `fill="none" stroke="${ENCRE}" stroke-width=".9"`) +
    // l'indice « 7 » et son petit cœur, dans le coin
    trait(`M-19.5 -28.5h5l-3.4 8`, ENCRE, 1.3) +
    aplat(coeur(-17.4, -17, 0.18), ROSE, 0.3, 0.2) +
    chemin(coeur(-17.4, -17, 0.18), `fill="none" stroke="${ENCRE}" stroke-width=".55"`) +
    chemin(`M-19 -32h38a4 4 0 0 1 4 4v56a4 4 0 0 1-4 4h-38a4 4 0 0 1-4-4v-56a4 4 0 0 1 4-4z`, `fill="none" stroke="${ENCRE}" stroke-width="1.8"`) +
    chemin(taille(-16, -6, -15, 18, 1.1), `fill="${PAPIER}"`) +
    `</g>`;
  // L'enveloppe : le dos, le rabat ouvert, la poche de devant
  const dos = `M62 78H178V138H62Z`;
  const rabat = `M62 78L120 44L178 78Z`;
  const poche = `M62 84L120 114L178 84V138H62Z`;
  const contenu = [
    fond(VERT),
    chemin(fibres, `fill="${PAPIER}" fill-opacity=".35"`),
    // Le halo du projecteur, en trame dorée
    `<ellipse cx="120" cy="70" rx="92" ry="64" fill="url(#${p}-h)"/>`,
    // L'ombre de l'enveloppe sur le tapis
    `<path d="M70 140L186 140L192 146L74 147Z" fill="url(#${p}-o)"/>`,
    aplat(rabat, ROSE),
    chemin(hachures([[120, 48], [174, 77], [140, 77]], 58, 2.2, 0.7, 13), `fill="${ENCRE}"`),
    chemin(rabat, `fill="none" stroke="${ENCRE}" stroke-width="1.7" stroke-linejoin="round"`),
    aplat(dos, PAPIER),
    chemin(dos, `fill="none" stroke="${ENCRE}" stroke-width="1.7"`),
    carte,
    aplat(poche, PAPIER),
    chemin(hachures([[62, 112], [104, 138], [62, 138]], 32, 2.3, 0.7, 21) + hachures([[178, 112], [178, 138], [140, 138]], -34, 2.3, 0.7, 23), `fill="${ENCRE}"`),
    chemin(poche, `fill="none" stroke="${ENCRE}" stroke-width="1.9" stroke-linejoin="round"`),
    trait(`M62 138L106 106M178 138L134 106`, ENCRE, 1.1),
    // Le sceau de cire, brisé en deux, tombé sur le tapis
    `<g transform="translate(194 126) rotate(-14)">` +
      aplat(`M-1 -7.5a7.5 7.5 0 0 0 0 15l2.4-3.8-2-3.4 2.2-3.2z`, ROSE, 0.7, 0.5) +
      chemin(`M-1 -7.5a7.5 7.5 0 0 0 0 15l2.4-3.8-2-3.4 2.2-3.2z`, `fill="none" stroke="${ENCRE}" stroke-width="1.2" stroke-linejoin="round"`) +
      chemin(taille(-5.4, -3.6, -6, 2, 0.8), `fill="${PAPIER}"`) +
      `</g>`,
    `<g transform="translate(206 133) rotate(22)">` +
      aplat(`M1 -7.5a7.5 7.5 0 0 1 0 15l-2.4-3.8 2-3.4-2.2-3.2z`, ROSE, 0.7, 0.5) +
      chemin(`M1 -7.5a7.5 7.5 0 0 1 0 15l-2.4-3.8 2-3.4-2.2-3.2z`, `fill="none" stroke="${ENCRE}" stroke-width="1.2" stroke-linejoin="round"`) +
      `</g>`,
    // Éclats de magie
    chemin(eclat(84, 30, 5) + eclat(164, 40, 6) + eclat(176, 18, 3.4) + eclat(70, 54, 3) + eclat(150, 14, 2.6), `fill="${PAPIER}"`),
    chemin(eclat(198, 60, 4.2) + eclat(44, 36, 4), `fill="${OR}"`),
  ].join("");
  return { defs, contenu };
}

function passeMiroir(p: string) {
  const defs =
    trame(`${p}-l`, OR, 0.75, 3, 30) +
    trame(`${p}-r`, ROSE, 0.55, 2.6, 45) +
    `<clipPath id="${p}-g"><ellipse cx="0" cy="0" rx="13.5" ry="17.5"/></clipPath>`;
  // Le meuble : bois sombre, veiné
  const veines = (() => {
    const g = alea(41);
    let d = "";
    for (let y = 124; y < 160; y += 3.2) {
      let x = -60 + g() * 10;
      while (x < 300) {
        const l = 8 + g() * 16;
        d += taille(x, y + (g() - 0.5), x + l, y + (g() - 0.5) + 0.3, 0.45);
        x += l + 3 + g() * 10;
      }
    }
    return d;
  })();
  // La lumière du tiroir, qui monte en éventail
  const lumiere = `M70 106L170 106L236 -20L4 -20Z`;
  // Les étoiles qui s'échappent du tiroir
  const montee = (() => {
    const g = alea(5);
    let d = "";
    for (let i = 0; i < 16; i++) {
      const t = g();
      const x = 80 + g() * 80 + (g() - 0.5) * t * 90;
      const y = 102 - t * 96;
      d += eclat(x, y, 1.2 + (1 - t) * 2.6);
    }
    return d;
  })();
  // La clé : un anneau en miroir ovale, une tige, un panneton
  const cle =
    `<g transform="translate(112 54) rotate(-22)">` +
    // l'ombre portée de la tige
    `<path d="M-6 9H68V15H-6Z" fill="${ENCRE}" fill-opacity=".45"/>` +
    // la tige et le panneton
    aplat(`M-4 -3H62V3H-4Z`, OR) +
    aplat(`M48 3H62V16H58V11H54V16H48Z`, OR) +
    chemin(hachures([[-4, 0], [62, 0], [62, 3], [-4, 3]], 0, 1.4, 0.5, 17), `fill="${ENCRE}"`) +
    chemin(`M-4 -3H62V3H-4ZM48 3H62V16H58V11H54V16H48Z`, `fill="none" stroke="${ENCRE}" stroke-width="1.5" stroke-linejoin="round"`) +
    trait(`M6 -4.6V4.6M10 -4V4`, ENCRE, 1.4) +
    // l'anneau : un petit miroir ovale cerclé d'or
    `<g transform="translate(-24 0)">` +
    `<ellipse cx=".8" cy=".6" rx="19" ry="23" fill="${OR}"/>` +
    `<ellipse cx="0" cy="0" rx="19" ry="23" fill="none" stroke="${ENCRE}" stroke-width="2.2"/>` +
    `<g clip-path="url(#${p}-g)"><rect x="-16" y="-20" width="32" height="40" fill="${PAPIER}"/><rect x="-16" y="-20" width="32" height="40" fill="url(#${p}-r)"/>` +
    chemin(taille(-8, -12, 2, -16, 2.4) + taille(-10, -4, -6, -8, 1.4) + taille(4, 12, 9, 6, 1.6), `fill="${PAPIER}"`) +
    `</g>` +
    `<ellipse cx="0" cy="0" rx="13.5" ry="17.5" fill="none" stroke="${ENCRE}" stroke-width="1.6"/>` +
    chemin(Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2;
      return taille(Math.cos(a) * 15.8, Math.sin(a) * 19.8, Math.cos(a) * 17.6, Math.sin(a) * 21.8, 0.7);
    }).join(""), `fill="${ENCRE}"`) +
    `</g>` +
    `</g>`;
  const contenu = [
    fond(VERT),
    chemin(poussiere(30, -60, -20, 300, 100, 9, [120, 60, 46]), `fill="${PAPIER}"`),
    `<path d="${lumiere}" fill="url(#${p}-l)"/>`,
    // Le meuble et le tiroir entrouvert
    chemin(`M-220 120H460V300H-220Z`, `fill="${ENCRE}"`),
    chemin(veines, `fill="${OR}" fill-opacity=".45"`),
    trait(`M-220 120H460`, OR, 1.6),
    // l'intérieur du tiroir (ouvert vers nous), d'où sort la lumière
    chemin(`M70 106H170L178 114H62Z`, `fill="${ENCRE}"`),
    aplat(`M58 114H182V146H58Z`, ROSE),
    chemin(hachures([[150, 114], [182, 114], [182, 146], [160, 146]], 78, 2, 0.7, 29), `fill="${ENCRE}"`),
    chemin(`M58 114H182V146H58ZM70 106H170L178 114H62Z`, `fill="none" stroke="${ENCRE}" stroke-width="1.9" stroke-linejoin="round"`),
    // la poignée et la serrure
    chemin(`M108 126h24a3 3 0 0 1 0 6h-24a3 3 0 0 1 0-6z`, `fill="${OR}" stroke="${ENCRE}" stroke-width="1.3"`),
    chemin(`M120 135.5a2 2 0 1 1 0 .1l1 4.5h-2z`, `fill="${ENCRE}"`),
    // les étoiles qui s'envolent
    chemin(montee, `fill="${PAPIER}"`),
    cle,
    chemin(eclat(196, 26, 5) + eclat(40, 30, 4.4) + eclat(206, 82, 3), `fill="${OR}"`),
  ].join("");
  return { defs, contenu };
}

const SECRETES: Record<IdSecrete, (p: string) => { defs: string; contenu: string }> = {
  "sept-de-coeur": septDeCoeur,
  "passe-miroir": passeMiroir,
};

// ======================================================================
// Les gravures complètes
// ======================================================================

const PROFILS: Record<IdProfil, (p: string) => { defs: string; contenu: string }> = {
  noctambule,
  illusionniste,
  rockeur,
  costume,
  explorateur,
  gardien,
};

export const enveloppe = (id: string, p: string, alt: string, defs: string, contenu: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" class="gravure" data-gravure="${id}" viewBox="0 0 ${GRAVURE_L} ${GRAVURE_H}" preserveAspectRatio="xMidYMid meet" overflow="visible" role="img" aria-label="Gravure : ${alt}"><defs>${defs}${encre(`${p}-r`, id.length)}</defs><g filter="url(#${p}-r)">${contenu}</g></svg>`;

/** La gravure d'un profil du quiz (SVG complet, autonome). */
export function gravureProfil(id: IdProfil) {
  const { defs, contenu } = PROFILS[id](`gv-${id}`);
  return enveloppe(id, `gv-${id}`, defFestivalier(id, 1).alt, defs, contenu);
}

/**
 * La gravure d'un signe : constellation, tours du château, symbole.
 * @param de « du Lion », « de la Vierge » (données de l'horoscope)
 */
export function gravureSigne(id: string, de: string, trace: string) {
  const { defs, contenu } = signe(id, trace, `gv-${id}`);
  return enveloppe(id, `gv-${id}`, altSigne(de), defs, contenu);
}

/** La gravure d'une carte des « Secrets du cabinet » (tour de cartes, tiroir). */
export function gravureSecrete(id: IdSecrete) {
  const { defs, contenu } = SECRETES[id](`gv-${id}`);
  return enveloppe(id, `gv-${id}`, ALT_SECRETES[id], defs, contenu);
}
