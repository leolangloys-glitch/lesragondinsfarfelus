// Les petits symboles des cartes à collectionner (cadre 24 × 24, tracés au
// trait, comme imprimés au tampon) : la famille de la carte (dans la pastille
// du bandeau du nom) et le symbole de la série (en haut à gauche).

export const SYMBOLES = {
  // Familles du quiz : les trois univers du festival
  musique: { d: "M8.5 2.5v9a3.5 3.5 0 0 0 7 0v-9M12 15v5.5", plein: "M10.4 21.2a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0-3.2 0Z" },
  magie: { d: "M7.6 4h8.8l-.7 11H8.3zM3.5 15.4c3 2.3 14 2.3 17 0", plein: "M8.1 11.4h7.8l-.16 2.5H8.26z" },
  nature: {
    d: "M12 3c2 1 2.5 2.6 1.6 3.7 1.8-.4 3 .9 2.2 2.4 1.8 0 2.6 1.7 1.4 3 1.4.6 1.5 2.3.1 3-1.2.6-2.6.1-3.5-.3-.4 1.3-1.2 2.2-1.8 2.7-.6-.5-1.4-1.4-1.8-2.7-.9.4-2.3.9-3.5.3-1.4-.7-1.3-2.4.1-3-1.2-1.3-.4-3 1.4-3-.8-1.5.4-2.8 2.2-2.4C9.5 5.6 10 4 12 3zM12 8v14",
  },
  // Éléments du zodiaque (symboles des alchimistes)
  feu: { d: "M12 3.5L20.5 19H3.5Z" },
  terre: { d: "M12 20.5L3.5 5h17ZM6.6 10.6h10.8" },
  air: { d: "M12 3.5L20.5 19H3.5ZM6.6 13.4h10.8" },
  eau: { d: "M12 20.5L3.5 5h17Z" },
  // Séries
  miroir: { d: "M12 2.5c3.9 0 6.4 3.5 6.4 7.8s-2.5 7.7-6.4 7.7-6.4-3.4-6.4-7.7S8.1 2.5 12 2.5zM12 18v3M8.5 21.5h7" },
  boule: { d: "M12 3.5a7 7 0 1 1 0 14a7 7 0 1 1 0-14zM7.5 21.5h9l-1.8-3.4H9.3z" },
  // « Secrets du cabinet » : une clé ancienne
  cle: { d: "M6.8 7.6a4.4 4.4 0 1 1 0 8.8a4.4 4.4 0 1 1 0-8.8zM11.2 12h9.6M17.4 12v3.8M20.4 12v2.6" },
} satisfies Record<string, { d: string; plein?: string }>;

export type IdSymbole = keyof typeof SYMBOLES;

/** Le contenu d'un symbole (à poser dans un <svg viewBox="0 0 24 24">). */
export function traceSymbole(id: IdSymbole) {
  const s: { d: string; plein?: string } = SYMBOLES[id];
  return `<path d="${s.d}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>${s.plein ? `<path d="${s.plein}" fill="currentColor"/>` : ""}`;
}

// ----------------------------------------------------------------------
// Le cadre imprimé de la carte (repère 500 × 700, la carte fait 5 × 7) :
// un gros filet noir et un filet fin, aux coins creusés en quart de cercle
// (comme un ticket ou une carte de tarot), et un point dans chaque coin.
// ----------------------------------------------------------------------

const n = (v: number) => Math.round(v * 100) / 100;

/** Rectangle à coins creusés, parallèle au filet principal (centre des coins en c). */
function coinsCreuses(a: number, c: number, r: number, L = 500, H = 700) {
  const d = n(Math.sqrt(r * r - (a - c) * (a - c)) + c);
  const [g, h, dr, b] = [a, a, L - a, H - a];
  return (
    `M${d} ${h}H${L - d}A${r} ${r} 0 0 0 ${dr} ${d}V${H - d}A${r} ${r} 0 0 0 ${L - d} ${b}` +
    `H${d}A${r} ${r} 0 0 0 ${g} ${H - d}V${d}A${r} ${r} 0 0 0 ${d} ${h}Z`
  );
}

export const CADRE = {
  /** gros filet (épaisseur 4,4) */
  gros: coinsCreuses(17, 17, 11),
  /** filet fin (épaisseur 1,3) */
  fin: coinsCreuses(25, 17, 19),
  /** les quatre points des coins */
  points: [
    [17, 17],
    [483, 17],
    [483, 683],
    [17, 683],
  ] as [number, number][],
};

/** « 01/06 » se lirait comme une date : les lecteurs d'écran entendent « carte 1 sur 6 ». */
export function totalLu(total: string) {
  const [n, sur] = total.split("/").map((x) => Number.parseInt(x, 10));
  return Number.isFinite(n) && Number.isFinite(sur) ? `, carte ${n} sur ${sur}` : `, ${total}`;
}
