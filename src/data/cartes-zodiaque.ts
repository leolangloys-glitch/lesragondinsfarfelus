// Les cartes « Arcanes du zodiaque » : l'horoscope du jour de la boule de
// cristal en carte à collectionner (modèle commun et carte du quiz : cartes.ts).

import type { Carte } from "./cartes";
import { signes, type Horoscope, type IdSigne } from "./horoscope";

export const altSigne = (de: string) =>
  `la constellation ${de} au-dessus des tours du château fort, et le symbole du signe sur une lune rose`;

const ELEMENTS_NOMS = { feu: "Feu", terre: "Terre", air: "Air", eau: "Eau" };

const ELEMENTS: Record<IdSigne, "feu" | "terre" | "air" | "eau"> = {
  belier: "feu",
  lion: "feu",
  sagittaire: "feu",
  taureau: "terre",
  vierge: "terre",
  capricorne: "terre",
  gemeaux: "air",
  balance: "air",
  verseau: "air",
  cancer: "eau",
  scorpion: "eau",
  poissons: "eau",
};

const ROMAINS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];

/** L'article d'un signe, tiré de « du Lion », « de la Vierge », « des Gémeaux ». */
const articleSigne = (de: string) => (de.startsWith("des ") ? "Les" : de.startsWith("de la ") ? "La" : de.startsWith("de l'") ? "L'" : "Le");

/** La carte d'un horoscope du jour (« Arcanes du zodiaque »). */
export function carteSigne(h: Horoscope): Carte {
  const s = h.signe;
  const rang = signes.indexOf(s);
  const element = ELEMENTS[s.id];
  return {
    gravure: s.id,
    alt: altSigne(s.de),
    serie: "Arcanes du zodiaque",
    symboleSerie: "boule",
    numero: ROMAINS[rang],
    total: `${ROMAINS[rang]}/XII`,
    article: articleSigne(s.de),
    nom: s.nom,
    famille: element,
    nomFamille: ELEMENTS_NOMS[element],
    libelleFamille: "Élément",
    type: [`Signe ${element === "air" || element === "eau" ? "d'" : "de "}${ELEMENTS_NOMS[element].toLowerCase()}`, h.date.replace(/ \d{4}$/, "")],
    stats: h.rubriques.map((r) => ({ nom: r.nom, note: r.note })),
    saveur: h.conseil,
    rarete: { nom: "Arcane", niveau: 1 },
    pied: s.periode,
    verso: "Arcanes du zodiaque",
  };
}
