// L'ouverture du miroir de la graphiste : le plus grand « trou » de son cadre
// doré, relevé dans cadre-or.json (fractions de la largeur et de la hauteur de
// l'image). Calculé à la construction : rien n'est chargé dans le navigateur.
import cadre from "../../../../public/brouillon/cadre-or.json";

type Point = [number, number];

const aire = (pts: Point[]) =>
  Math.abs(
    pts.reduce((s, [x, y], i) => {
      const [x2, y2] = pts[(i + 1) % pts.length];
      return s + x * y2 - x2 * y;
    }, 0),
  ) / 2;

/** Proportions de l'image du cadre (cadre-or.webp) */
export const CADRE = { largeur: cadre.largeur, hauteur: cadre.hauteur };

export const ouverture: Point[] = (cadre.formes[0].trous as Point[][]).reduce((a, b) => (aire(b) > aire(a) ? b : a));

/** Tracé SVG de l'ouverture, dans un repère de 1000 × 1000 (étiré à la boîte du cadre). */
export const traceOuverture =
  "M" + ouverture.map(([x, y]) => `${+(x * 1000).toFixed(1)} ${+(y * 1000).toFixed(1)}`).join("L") + "Z";

/** Masque CSS de l'ouverture (image SVG étirée à la boîte du cadre). */
export const masqueOuverture = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" preserveAspectRatio="none"><path d="${traceOuverture}"/></svg>`,
)}")`;
