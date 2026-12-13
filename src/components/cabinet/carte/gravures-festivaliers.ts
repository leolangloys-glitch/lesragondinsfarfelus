// Les gravures des 66 nouvelles cartes de festivaliers (« Collection 2027 »),
// et les couches du jour de la boule de cristal (décors du ciel, médaillon du
// porte-bonheur). Chaque carte : un décor du domaine et un objet du festival
// qui n'appartient qu'à elle (motifs.ts). Fichiers fabriqués à la
// construction : /cabinet/gravures/<id>.svg.

import { ordreProfils, type IdProfil } from "../../../data/quiz";
import { defFestivalier, gravureFestivalier, TAILLE_FAMILLE } from "../../../data/festivaliers";
import { CIELS_DU_JOUR, PORTE_BONHEUR_DESSINS } from "../../../data/carte-du-jour";
import { enveloppe, fond, horizon, GRAVURE_L, GRAVURE_H } from "./gravures";
import {
  C,
  E,
  ENCRE,
  ETOILE,
  MOTIFS,
  OR,
  PAPIER,
  R,
  ROSE,
  VERT,
  chemin,
  contour,
  dans,
  decorDamier,
  decorEau,
  decorMur,
  decorNuit,
  decorOrangerie,
  decorPilotis,
  decorPrairie,
  decorRayons,
  decorRideau,
  decorSousBois,
  decorTapis,
  decorTentes,
  decorTrame,
  eclats,
  faisceaux,
  forme,
  guirlandeHaut,
  lune,
  noir,
  note,
  nouveauK,
  place,
  plein,
  poly,
  reflet,
  taille,
  tramee,
  trait,
  type K,
} from "./motifs";

const M = (id: string, k: K) => MOTIFS[id](k);

/** Des lucioles : un cœur doré dans un halo */
const lucioles = (k: K, pts: [number, number][]) =>
  pts.map(([x, y]) => plein(C(x, y, 3.4), ROSE) + tramee(k, C(x, y, 3.4), OR, 0.5, 1.6) + plein(C(x, y, 1.1), PAPIER)).join("");

/** Des nuages taillés */
const nuage = (x: number, y: number, s = 1, couleur = VERT) => {
  const d = `M${x - 26 * s} ${y}C${x - 28 * s} ${y - 8 * s} ${x - 16 * s} ${y - 12 * s} ${x - 10 * s} ${y - 8 * s}C${x - 6 * s} ${y - 18 * s} ${x + 10 * s} ${y - 18 * s} ${x + 12 * s} ${y - 8 * s}C${x + 20 * s} ${y - 12 * s} ${x + 30 * s} ${y - 6 * s} ${x + 26 * s} ${y}Z`;
  return forme(d, couleur, 1.2) + chemin(taille(x - 18 * s, y - 3 * s, x + 14 * s, y - 3 * s, 0.9 * s), `fill="${PAPIER}"`);
};

/** Un fond de plaid à carreaux */
const carreaux = (c1: string, c2: string, c3: string) => {
  let l = "";
  for (let x = -220; x < 460; x += 22) l += `M${x} -140V290`;
  for (let y = -140; y < 290; y += 22) l += `M-220 ${y}H460`;
  return fond(c1) + trait(l, c2, 8) + trait(l, c3, 1.2);
};

// ======================================================================
// Les compositions (cadrage 240 × 150)
// ======================================================================

const COMPOSITIONS: Record<string, (k: K) => string> = {
  // --- Noctambules ---
  "noctambule-02": (k) => decorNuit(k, VERT, 26, [150, 46, 44]) + lune(150, 46, 36) + horizon(17) + place(M("effraie", k), 118, 60, 1.15),
  "noctambule-03": (k) =>
    decorNuit(k, VERT, 18) +
    guirlandeHaut(2) +
    decorDamier(118, ENCRE, VERT) +
    place(M("platine", k), 120, 84, 1.12, -6) +
    note(28, 58, 1.3) +
    note(212, 50, 1.1, ROSE) +
    note(204, 96, 0.9),
  "noctambule-04": (k) =>
    decorNuit(k, VERT, 30) +
    decorTentes(120) +
    tramee(k, "M76 50L76 60L300 150L300 64Z", PAPIER, 0.85, 2.4) +
    chemin(taille(84, 56, 230, 104, 1.4) + taille(84, 55, 220, 80, 1), `fill="${PAPIER}"`) +
    place(M("frontale", k), 52, 54, 1.1, 8),
  "noctambule-05": (k) =>
    decorRayons(VERT, ENCRE, 120, 70) +
    eclats(
      [
        [30, 28, 5],
        [206, 34, 6],
        [40, 118, 4],
        [214, 116, 4],
      ],
      OR,
    ) +
    place(M("baskets", k), 120, 72, 1.35),
  "noctambule-06": (k) =>
    decorTrame(k, ENCRE, VERT, 0.9, 3) +
    chemin(
      [20, 55, 110, 160, 200, 245, 290, 335].map((a) => taille(120, 64, 120 + 150 * Math.cos((a * Math.PI) / 180), 64 + 150 * Math.sin((a * Math.PI) / 180), 2.6)).join(""),
      `fill="${PAPIER}"`,
    ) +
    plein([[30, 20], [200, 24], [24, 110], [212, 120], [70, 136], [170, 140]].map(([x, y]) => C(x, y, 3)).join(""), ROSE) +
    place(M("facettes", k), 120, 66, 1.12),
  "noctambule-07": (k) =>
    decorRayons(ROSE, OR, 120, 84) + note(36, 46, 1.4, PAPIER) + note(200, 40, 1.2, VERT) + note(214, 104, 1, PAPIER) + place(M("casque", k), 120, 80, 1.3),
  "noctambule-08": (k) =>
    decorNuit(k, VERT, 22) +
    decorOrangerie(132) +
    plein("M-220 132H460V300H-220Z", ENCRE) +
    trait("M-20 18Q60 34 120 20T260 18", ENCRE, 0.8) +
    [12, 44, 76, 168, 200, 232].map((x, i) => place(M("lampion", nouveauK(`${k.p}l${i}`, i)), x, 22 + (i % 2) * 6, 0.22)).join("") +
    place(M("lampion", k), 120, 70, 1.15),
  "noctambule-09": (k) => decorNuit(k, VERT, 30) + decorEau(126) + decorPilotis(110) + place(M("etoileFilante", k), 178, 32, 1.05, -6),
  "noctambule-10": (k) =>
    fond(ENCRE) + faisceaux(k, [[40, -10, 70], [200, -10, 110]]) + decorDamier(114, VERT, PAPIER) + place(M("enceinte", k), 120, 74, 1.1),
  "noctambule-11": (k) =>
    decorNuit(k, VERT, 34) +
    forme(ETOILE(186, 26, 10, 4.2), OR, 1.2) +
    eclats([[200, 16, 4]]) +
    decorPrairie(k, 122) +
    place(M("tente", k), 196, 112, 0.5) +
    place(M("lunette", k), 84, 84, 1.12),
  "noctambule-12": (k) =>
    decorNuit(k, VERT, 40) +
    nuage(38, 120, 1.2) +
    nuage(210, 34, 0.9) +
    eclats([
      [34, 30, 4],
      [196, 108, 5],
      [60, 70, 3],
    ]) +
    place(M("hamac", k), 120, 72, 1.4),

  // --- Illusionnistes ---
  "illusionniste-02": (k) => decorRideau(k, ROSE) + place(M("chapeau", k), 120, 94, 1.1),
  "illusionniste-03": (k) => decorRayons(ROSE, OR, 150, 50) + place(M("baguette", k), 108, 84, 1.25),
  "illusionniste-04": (k) =>
    decorTrame(k, VERT, ENCRE, 0.7, 3) +
    decorTapis(112) +
    noir("M0 112L18 102H222L240 112Z") +
    place(M("balles", k), 120, 70, 1.25),
  "illusionniste-05": (k) => decorRayons(PAPIER, ROSE, 120, 75) + place(M("anneaux", k), 120, 76, 1.45),
  "illusionniste-06": (k) =>
    fond(ENCRE) + faisceaux(k, [[120, -30, 90]], ROSE) + decorTapis(116) + place(M("cartes", k), 120, 76, 1.15),
  "illusionniste-07": (k) =>
    fond(ROSE) +
    decorTrame(k, ROSE, OR, 0.6, 3.2) +
    decorOrangerie(130, PAPIER) +
    plein("M-220 130H460V300H-220Z", VERT) +
    place(M("colombe", k), 122, 60, 1.25),
  "illusionniste-08": (k) => fond(VERT) + decorDamier(104, ROSE, PAPIER) + place(M("foulard", k), 120, 58, 1.3),
  "illusionniste-09": (k) => decorRideau(k, OR) + place(M("malle", k), 120, 88, 1.2),
  "illusionniste-10": (k) => {
    const nervures = [-60, -20, 20, 60, 100, 140, 180, 220, 260, 300].map((x) => `M${x} 160Q${(x + 120) / 2} 20 120 -6`).join("");
    const lustre =
      trait("M120 -10V40", OR, 1.6) +
      trait("M120 44C104 44 92 42 86 34M120 44C136 44 148 42 154 34M120 48C110 50 102 54 100 60M120 48C130 50 138 54 140 60", ENCRE, 3) +
      trait("M120 44C104 44 92 42 86 34M120 44C136 44 148 42 154 34M120 48C110 50 102 54 100 60M120 48C130 50 138 54 140 60", OR, 1.4) +
      [
        [86, 30],
        [154, 30],
        [100, 56],
        [140, 56],
        [120, 40],
      ]
        .map(([x, y]) => plein(C(x, y, 6), ROSE) + forme(R(x - 1.6, y - 1, 3.2, 6), PAPIER, 0.7) + forme(`M${x} ${y - 7}C${x + 2.4} ${y - 4} ${x + 2.4} ${y - 2} ${x} ${y - 1}C${x - 2.4} ${y - 2} ${x - 2.4} ${y - 4} ${x} ${y - 7}Z`, OR, 0.6))
        .join("") +
      [92, 104, 136, 148].map((x) => trait(`M${x} 46V54`, PAPIER, 0.8) + forme(E(x, 56, 1.6, 2.6), PAPIER, 0.5)).join("");
    return (
      fond(VERT) +
      decorTrame(k, VERT, ENCRE, 0.55, 3) +
      trait(nervures, ENCRE, 5) +
      trait(nervures, OR, 1.6) +
      lustre +
      place(
        forme(R(-9, -13, 18, 26, 2), PAPIER, 1.3) + forme(`M0 6C-5 1 -6 -4 0 -2C6 -4 5 1 0 6Z`, ROSE, 0.8) + trait("M-6 -9L-5 -6M-5 -6L-4 -9", ENCRE, 0.6),
        164,
        24,
        1,
        24,
      ) +
      eclats([
        [176, 20, 4],
        [150, 2, 3],
      ])
    );
  },
  "illusionniste-11": (k) => decorNuit(k, VERT, 34) + lune(40, 34, 16, OR) + place(M("sablier", k), 120, 76, 1.3) + eclats([[178, 40, 4], [196, 110, 3]]),
  "illusionniste-12": (k) =>
    decorRideau(k, ROSE, 124) +
    plein(E(120, 132, 26, 4), ENCRE) +
    eclats([
      [84, 112, 3],
      [158, 110, 3],
    ]) +
    place(M("gueridon", k), 120, 68, 1.15),

  // --- Rockeurs ---
  "rockeur-02": (k) =>
    fond(ENCRE) +
    faisceaux(k, [[30, -20, 60], [210, -20, 120], [120, -20, 90]], ROSE) +
    plein("M-220 118H460V300H-220Z", OR) +
    trait("M-220 124H460M-220 132H460M-220 144H460", ENCRE, 0.8) +
    trait("M-220 118H460", ENCRE, 2) +
    place(M("batterie", k), 120, 80, 1.15),
  "rockeur-03": (k) => decorNuit(k, VERT, 22) + horizon(23) + place(M("micro", k), 186, 80, 1.15) + note(208, 30, 1.1) + note(160, 22, 0.9, ROSE),
  "rockeur-04": (k) =>
    decorRayons(ENCRE, VERT, 120, 76) + eclats([[30, 30, 5], [210, 120, 4]], OR) + note(206, 30, 1.2, ROSE) + note(32, 110, 1.1) + place(M("ampli", k), 120, 76, 1.2),
  "rockeur-05": (k) =>
    decorNuit(k, VERT, 26) +
    decorEau(118, 9) +
    trait("M86 40C76 60 76 90 86 110M74 30C60 56 60 94 74 120M154 40C164 60 164 90 154 110M166 30C180 56 180 94 166 120", PAPIER, 1.2) +
    place(M("basse", k), 120, 94, 1, 10),
  "rockeur-06": (k) =>
    decorTrame(k, ROSE, VERT, 0.8, 3) +
    trait("M-220 52H460M-220 62H460M-220 72H460M-220 82H460M-220 92H460M-220 102H460", ENCRE, 1.6) +
    trait("M-220 52H460M-220 62H460M-220 72H460M-220 82H460M-220 92H460M-220 102H460", PAPIER, 0.6) +
    place(M("mediator", k), 120, 76, 1.25, -12),
  "rockeur-07": (k) =>
    fond(ROSE) +
    decorTrame(k, ROSE, OR, 0.6, 3.2) +
    horizon(29) +
    plein("M-220 100L460 140V300H-220Z", VERT) +
    trait("M-220 100L460 140", ENCRE, 2) +
    place(M("pierre", k), 150, 98, 0.95, 18),
  "rockeur-08": (k) => fond(VERT) + guirlandeHaut(2) + decorDamier(112, ENCRE, PAPIER) + place(M("blouson", k), 120, 72, 1.15),
  "rockeur-09": (k) => decorRayons(ENCRE, VERT, 120, 70) + place(M("corde", k), 112, 70, 1.15, -24),
  "rockeur-10": (k) => decorNuit(k, VERT, 20) + nuage(60, 30, 1.3, ENCRE) + nuage(190, 24, 1, ENCRE) + horizon(31) + place(M("eclair", k), 120, 58, 0.95),
  "rockeur-11": (k) =>
    decorNuit(k, VERT, 28) +
    decorEau(128) +
    decorPilotis(112) +
    trait("M70 20C60 40 64 70 82 82M170 20C180 40 176 70 158 82", PAPIER, 1.2) +
    eclats([[60, 14, 4], [184, 14, 4]], OR) +
    place(M("guitareEtoile", k), 120, 56, 0.72, 32),
  "rockeur-12": (k) =>
    decorRayons(VERT, OR, 120, 70) +
    eclats(
      [
        [34, 34, 6],
        [206, 30, 5],
        [42, 116, 4],
      ],
      PAPIER,
    ) +
    place(M("deuxManches", k), 120, 100, 0.92),

  // --- Costumés ---
  "costume-02": (k) => decorRideau(k, OR) + place(M("masque", k), 118, 74, 1.3),
  "costume-03": (k) => decorNuit(k, VERT, 34) + lune(194, 30, 18) + place(M("cape", k), 116, 80, 1.15),
  "costume-04": (k) => decorRayons(ROSE, PAPIER, 120, 72) + eclats([[34, 34, 6], [206, 112, 5]], OR) + place(M("lunettes", k), 120, 74, 1.6),
  "costume-05": (k) => fond(ROSE) + decorTrame(k, ROSE, PAPIER, 0.6, 3) + decorDamier(110, VERT, PAPIER) + place(M("paillettes", k), 120, 70, 1.15),
  "costume-06": (k) => fond(PAPIER) + decorTrame(k, PAPIER, ROSE, 0.7, 3) + decorPrairie(k, 116) + place(M("couronne", k), 120, 60, 1.3),
  "costume-07": (k) => decorRayons(VERT, OR, 120, 74) + place(M("noeud", k), 120, 76, 1.65),
  "costume-08": (k) => decorTrame(k, VERT, ENCRE, 0.8, 3) + guirlandeHaut(2) + place(M("boa", k), 120, 82, 1.2),
  "costume-09": (k) => fond(ROSE) + decorTrame(k, ROSE, PAPIER, 0.5, 3) + decorPrairie(k, 120) + place(M("ailes", k), 120, 64, 1.3),
  "costume-10": (k) =>
    fond(ROSE) +
    horizon(37) +
    plein("M100 128C110 140 70 150 40 160H200C170 150 140 140 140 128Z", PAPIER) +
    place(M("bottes", k), 120, 80, 1.2),
  "costume-11": (k) => decorTrame(k, VERT, ENCRE, 0.6, 3) + decorDamier(116, ROSE, PAPIER) + place(M("bobine", k), 110, 70, 1.3),
  "costume-12": (k) => decorRideau(k, ROSE) + place(M("chapeauLustre", k), 120, 104, 1.15),

  // --- Explorateurs ---
  "explorateur-02": (k) =>
    decorNuit(k, VERT, 20) +
    decorSousBois(k, 122) +
    plein("M100 122C90 132 120 140 80 160H180C150 140 150 130 140 122Z", OR) +
    lucioles(k, [
      [40, 92],
      [70, 60],
      [176, 80],
      [210, 104],
      [150, 40],
    ]) +
    place(M("lanterne", k), 120, 84, 1.1),
  "explorateur-03": (k) => {
    const creneaux = "M-60 160V112H-30V100H-6V112H24V100H48V112H78V100H102V112H132V100H156V112H186V100H210V112H240V100H264V112H300V160Z";
    return (
      fond(ROSE) +
      decorTrame(k, ROSE, OR, 0.55, 3) +
      decorPrairie(k, 86) +
      noir(creneaux) +
      chemin(taille(-30, 101, 220, 101, 0.8), `fill="${PAPIER}"`) +
      place(M("longueVue", k), 112, 90, 1.3)
    );
  },
  "explorateur-04": (k) =>
    fond(VERT) +
    decorTrame(k, VERT, ENCRE, 0.5, 3) +
    decorEau(112, 15) +
    trait("M20 150C24 110 30 80 28 40M36 150C38 120 46 96 52 70M206 150C204 120 196 90 200 60M220 150C222 120 226 100 230 80", VERT, 2.4) +
    trait("M20 150C24 110 30 80 28 40M36 150C38 120 46 96 52 70M206 150C204 120 196 90 200 60M220 150C222 120 226 100 230 80", ENCRE, 0.6) +
    place(M("libellule", k), 126, 70, 1.25, 8),
  "explorateur-05": (k) =>
    fond(ROSE) + decorTrame(k, ROSE, OR, 0.5, 3) + decorPrairie(k, 110) + plein("M110 108C96 120 140 132 100 160H170C160 130 130 120 134 108Z", OR) + place(M("sacADos", k), 120, 80, 1.15),
  "explorateur-06": (k) => {
    const rochers = "M-60 160V50C-40 40 -20 46 0 36C20 30 40 40 70 30L86 30L86 160ZM154 160V28C180 34 200 22 220 30C240 36 260 44 300 40V160Z";
    let eau = "";
    for (let x = 90; x < 152; x += 6) eau += taille(x, 28, x + 1, 112, 1.4);
    return (
      fond(ROSE) +
      decorTrame(k, ROSE, PAPIER, 0.6, 3) +
      plein("M84 20H156V116H84Z", VERT) +
      chemin(eau, `fill="${PAPIER}"`) +
      noir(rochers) +
      chemin(taille(-20, 60, 60, 46, 1.6) + taille(170, 46, 240, 56, 1.6) + taille(10, 86, 70, 80, 1.2) + taille(176, 84, 230, 90, 1.2), `fill="${OR}"`) +
      decorEau(112, 21) +
      trait("M88 114C96 108 104 116 112 110C120 116 128 108 136 114C144 108 150 116 156 112", PAPIER, 1.6) +
      chemin(taille(-40, 40, -20, 10, 2) + taille(-30, 44, -4, 22, 1.6) + taille(250, 36, 230, 8, 2) + taille(260, 40, 236, 20, 1.6), `fill="${VERT}"`) +
      eclats([
        [100, 108, 3],
        [140, 104, 3.4],
      ])
    );
  },
  "explorateur-07": (k) => decorNuit(k, VERT, 12) + decorSousBois(k, 128) + place(M("pic", k), 130, 72, 1.1),
  "explorateur-08": (k) => fond(PAPIER) + decorTrame(k, PAPIER, OR, 0.6, 3) + decorPrairie(k, 112) + place(M("citron", k), 120, 70, 1.25),
  "explorateur-09": (k) =>
    fond(VERT) +
    decorTrame(k, VERT, ROSE, 0.5, 3.2) +
    decorEau(108, 27) +
    trait("M20 150C24 110 30 80 28 50M210 150C206 120 200 100 204 70", VERT, 2.4) +
    place(M("martinPecheur", k), 120, 80, 1.4),
  "explorateur-10": (k) => decorNuit(k, VERT, 26, [160, 40, 40]) + lune(160, 40, 30) + decorPrairie(k, 116, ENCRE) + place(M("renard", k), 108, 92, 1.2),
  "explorateur-11": (k) => decorMur(OR, 13) + plein("M-220 130H460V300H-220Z", ENCRE) + trait("M-220 130H460", VERT, 1.6) + place(M("porte", k), 120, 82, 1.4),
  "explorateur-12": (k) =>
    decorNuit(k, VERT, 30) +
    decorSousBois(k, 128) +
    lucioles(k, [
      [30, 70],
      [204, 60],
      [60, 110],
      [184, 104],
    ]) +
    place(M("champignons", k), 120, 96, 1.3),

  // --- Gardiens ---
  "gardien-02": (k) => decorTrame(k, OR, ROSE, 0.8, 3) + decorRayons(OR, PAPIER, 120, 76).replace(/<rect[^>]*\/>/, "") + place(M("gourde", k), 120, 80, 1.3),
  "gardien-03": (k) => {
    let pluie = "";
    const couleurs = [ROSE, OR, PAPIER];
    for (let i = 0; i < 30; i++) {
      const x = ((i * 53) % 260) - 10;
      const y = ((i * 37) % 150) + 2;
      if (Math.abs(x - 120) < 50 && y < 110) continue;
      pluie += forme(ETOILE(x, y, 3, 1.2, 4, i * 17), couleurs[i % 3], 0.5);
    }
    return fond(VERT) + decorTrame(k, VERT, ENCRE, 0.6, 3) + pluie + place(M("parapluie", k), 120, 70, 1.3);
  },
  "gardien-04": (k) => fond(ROSE) + decorTrame(k, ROSE, PAPIER, 0.5, 3) + decorTentes(124, [VERT, ENCRE]) + place(M("fanion", k), 128, 70, 1.2),
  "gardien-05": (k) =>
    decorNuit(k, VERT, 30) +
    forme(ETOILE(40, 30, 8, 3.4), OR, 1) +
    forme(ETOILE(204, 22, 6, 2.6), OR, 1) +
    plein("M-220 120H460V300H-220Z", ENCRE) +
    trait("M-220 120H460", VERT, 1.6) +
    place(M("tente", k), 120, 88, 1.1),
  "gardien-06": (k) => decorNuit(k, VERT, 26) + decorTentes(122) + place(M("talkie", k), 116, 72, 1.25),
  "gardien-07": (k) => fond(ROSE) + decorTrame(k, ROSE, PAPIER, 0.5, 3) + nuage(48, 36, 1.2, PAPIER) + horizon(41) + place(M("cerfVolant", k), 156, 44, 0.9, 8),
  "gardien-08": (k) => carreaux(ROSE, VERT, OR) + place(M("bracelets", k), 120, 76, 1.35),
  "gardien-09": (k) =>
    fond(ENCRE) +
    faisceaux(k, [[60, 74, -110], [180, 74, -70]], PAPIER) +
    place(decorPilotis(98), 84, 4, 0.3) +
    place(M("casqueEnfant", k), 120, 90, 1.25),
  "gardien-10": (k) => carreaux(PAPIER, VERT, ROSE) + place(M("gouter", k), 120, 80, 1.35),
  "gardien-11": (k) => decorNuit(k, VERT, 34) + horizon(43) + place(M("plaidVolant", k), 126, 48, 1.1, -6),
  "gardien-12": (k) =>
    decorTrame(k, ENCRE, VERT, 0.9, 3) +
    eclats([
      [30, 30, 6],
      [204, 26, 5],
      [44, 118, 4],
      [200, 118, 5],
    ]) +
    place(M("bocal", k), 120, 80, 1.35),
};

/** Les identifiants des 66 nouvelles gravures */
export const IDS_GRAVURES_FESTIVALIERS = ordreProfils.flatMap((f) =>
  Array.from({ length: TAILLE_FAMILLE - 1 }, (_, i) => gravureFestivalier(f, i + 2)),
);

export function gravureNouvelleCarte(id: string) {
  const [famille, nn] = id.split("-");
  const alt = defFestivalier(famille as IdProfil, Number(nn)).alt;
  const p = `gv-${id}`;
  const k = nouveauK(p, id.length * 31 + Number(nn));
  const contenu = COMPOSITIONS[id](k);
  return enveloppe(id, p, alt, k.defs.join(""), contenu);
}

// ======================================================================
// La couche du jour de la boule de cristal (cadrage de la gravure d'un signe :
// constellation à gauche, lune en (186, 46), tours du château, douves en bas)
// ======================================================================

type Couche = { fond?: (k: K) => string; devant?: (k: K) => string };


const COUCHES_CIEL: Record<string, Couche> = {
  "etoile-filante": { fond: (k) => place(M("etoileFilante", k), 150, 12, 0.5, 12) },
  comete: {
    fond: () =>
      chemin(taille(128, 22, 52, -6, 4) + taille(128, 22, 70, 8, 2.4) + taille(126, 24, 60, -14, 1.6), `fill="${PAPIER}"`) +
      chemin(taille(128, 22, 84, 4, 1.4), `fill="${ROSE}"`) +
      forme(C(130, 23, 4.2), OR, 1) +
      eclats([[130, 23, 7]]),
  },
  feux: {
    fond: () => {
      const gerbe = (x: number, y: number, r: number, c: string) =>
        chemin(
          Array.from({ length: 12 }, (_, i) => {
            const a = (i / 12) * Math.PI * 2;
            return taille(x + r * 0.3 * Math.cos(a), y + r * 0.3 * Math.sin(a), x + r * Math.cos(a), y + r * Math.sin(a), 0.9);
          }).join(""),
          `fill="${c}"`,
        ) + plein(C(x, y, 1.6), PAPIER);
      return gerbe(30, 22, 15, ROSE) + gerbe(118, 14, 11, OR) + gerbe(150, 88, 9, PAPIER) + eclats([[60, 10, 3], [96, 34, 2.4]], OR);
    },
  },
  aurore: {
    fond: (k) =>
      tramee(k, "M-60 6C0 -10 60 24 120 4C170 -10 220 14 300 2V18C220 30 170 8 120 22C60 40 0 8 -60 22Z", ROSE, 0.9, 2.4) +
      tramee(k, "M-60 26C10 14 70 44 130 26C180 12 230 34 300 24V34C230 44 180 24 130 38C70 54 10 26 -60 38Z", PAPIER, 0.6, 2.4),
  },
  "pluie-etoiles": {
    fond: () =>
      chemin(
        [
          [40, 4],
          [80, -2],
          [120, 10],
          [24, 40],
          [150, 4],
          [96, 46],
        ]
          .map(([x, y]) => taille(x, y, x - 22, y + 13, 0.9))
          .join(""),
        `fill="${PAPIER}"`,
      ) + plein([[40, 4], [80, -2], [120, 10], [24, 40], [150, 4], [96, 46]].map(([x, y]) => C(x, y, 1.4)).join(""), OR),
  },
  lucioles: {
    devant: (k) =>
      lucioles(k, [
        [12, 112],
        [40, 100],
        [100, 92],
        [160, 116],
        [206, 92],
        [226, 118],
        [92, 120],
      ]),
  },
  nuages: { fond: () => nuage(64, 30, 1.1, ENCRE) + nuage(126, 88, 0.8, ENCRE) + nuage(226, 86, 0.9, ENCRE) },
  projecteurs: {
    fond: (k) => faisceaux(k, [[78, 128, -100], [104, 128, -78], [136, 128, -62]], PAPIER),
  },
  notes: { fond: () => note(36, 26, 1.1) + note(98, 16, 0.9, ROSE) + note(150, 84, 0.8) + note(64, 74, 0.8, ROSE) },
  effraie: { devant: (k) => place(M("effraie", k), 214, 40, 0.36, -12) },
  halo: {
    fond: (k) => tramee(k, `${C(186, 46, 40)}${C(186, 46, 30)}`.replace(/Z$/, "Z"), PAPIER, 0.55, 2.2) + contour(C(186, 46, 44), 0.6, PAPIER) + contour(C(186, 46, 36), 0.4, OR),
  },
  guirlande: { fond: () => guirlandeHaut(-2) },
  "arc-lune": {
    fond: () => trait("M-30 120C10 20 110 -20 170 10", ROSE, 2.4) + trait("M-24 124C14 28 110 -12 166 16", OR, 1.6) + trait("M-18 128C18 36 110 -4 162 22", PAPIER, 1),
  },
  eclats: {
    fond: () =>
      eclats(
        [
          [24, 10, 4],
          [66, 40, 3],
          [104, 8, 5],
          [142, 30, 3.4],
          [150, 86, 4],
          [12, 70, 3],
        ],
        OR,
      ),
  },
};

/**
 * Un fichier de couche : ses définitions, puis ce qui se glisse derrière les
 * tours (le fond) et ce qui passe devant, séparés par des repères que le
 * script de la carte retrouve (scripts/carte.ts, `composerDuJour`).
 */
const couche = (id: string, k: K, avant: string, devant: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${GRAVURE_L} ${GRAVURE_H}" overflow="visible" data-couche="${id}">` +
  `<defs><!--defs-->${k.defs.join("")}<!--/defs--></defs><!--fond-->${avant}<!--devant-->${devant}<!--fin--></svg>`;

export function gravureCiel(id: string) {
  const k = nouveauK(`cj-${id}`, id.length * 13);
  const c = COUCHES_CIEL[id];
  const avant = c.fond?.(k) ?? "";
  const devant = c.devant?.(k) ?? "";
  return couche(`ciel-${id}`, k, avant, devant);
}

/** Le médaillon du porte-bonheur, en bas à droite, au-dessus des douves */
export function gravurePorteBonheur(id: string) {
  const { motif, s } = PORTE_BONHEUR_DESSINS[id];
  const k = nouveauK(`pb-${id}`, id.length * 17, true);
  const [x, y, r] = [192, 106, 14.5];
  const dedans = place(MOTIFS[motif](k), x, y, s);
  const contenu =
    plein(C(x + 0.8, y + 0.6, r + 2.6), ENCRE) +
    contour(C(x, y, r + 1.4), 1.8, OR) +
    plein(C(x, y, r), PAPIER) +
    dans(k, C(x, y, r), dedans) +
    contour(C(x, y, r), 1.1);
  return couche(`pb-${id}`, k, "", contenu);
}

export const IDS_CIELS = Object.keys(CIELS_DU_JOUR);
export const IDS_PORTE_BONHEUR = Object.keys(PORTE_BONHEUR_DESSINS);

// Vérification à la construction : chaque décor annoncé est dessiné
for (const id of IDS_CIELS) if (!COUCHES_CIEL[id]) throw new Error(`Décor du ciel sans dessin : ${id}`);
for (const id of IDS_PORTE_BONHEUR) if (!MOTIFS[PORTE_BONHEUR_DESSINS[id].motif]) throw new Error(`Porte-bonheur sans dessin : ${id}`);

