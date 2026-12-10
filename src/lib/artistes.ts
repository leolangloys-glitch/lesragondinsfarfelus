// Les artistes publiés (fiche « Publié » cochée dans l'administration), sous la
// forme attendue par les données structurées du festival (evenementSchema).
import { getCollection } from "astro:content";
import type { ArtistePublie } from "../data/site";

export async function artistesPublies(): Promise<ArtistePublie[]> {
  const fiches = await getCollection("artistes", (a) => a.data.publie);
  return fiches
    .sort((a, b) => a.data.ordre - b.data.ordre || a.data.nom.localeCompare(b.data.nom, "fr"))
    .map((a) => ({ nom: a.data.nom, jour: a.data.jour, plateau: a.data.plateau, slug: a.id }));
}
