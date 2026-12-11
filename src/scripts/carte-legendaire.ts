// La carte légendaire du tiroir secret (pièce du cabinet). Ce module n'est
// chargé qu'à l'ouverture du tiroir ou au partage : la pièce reste aussi
// légère qu'avant au premier affichage (un seul import() pour tout).

import { carteSecrete } from "../data/cartes-secretes";
import { idCarteSecrete } from "../data/collection";
import { enJpeg, fondCarte, L, logo, piedCarte, surtitre, toileStory } from "./cabinet-story";
import { chargerPolicesCarte, preparerCarte, remplirCarte, retourner } from "./carte";
import { nombreCartes, obtenirCarte } from "./collection";

/** Retourne la carte dans le tiroir et la range dans l'album. Renvoie le nombre de cartes de l'album. */
export function revelerLegendaire(lame: HTMLElement | null): number {
  const carte = carteSecrete();
  if (lame) {
    remplirCarte(lame, carte);
    void retourner(lame, 420);
  }
  obtenirCarte(idCarteSecrete("passe-miroir"), carte);
  return nombreCartes();
}

/** L'image story (1080 × 1920) de la carte légendaire, à partager. */
export async function imageLegendaire(): Promise<Blob> {
  const { toile, ctx } = toileStory();
  await chargerPolicesCarte();
  const [, dessiner] = await Promise.all([fondCarte(ctx), preparerCarte(ctx, carteSecrete(), 720)]);
  await logo(ctx, 84, 480);
  surtitre(ctx, "J'ai trouvé la carte légendaire du cabinet", 478);
  dessiner(L / 2, 1060, -0.042);
  piedCarte(ctx);
  return enJpeg(toile);
}
