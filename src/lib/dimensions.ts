// Largeur et hauteur d'une image de public/ (lues par sharp, à la construction
// seulement) : le navigateur et Google connaissent sa forme avant de la charger.
import sharp from "sharp";

/** Dimensions de l'image affichée à `largeur` px de large (sans agrandir l'original). */
export async function dimensions(src: string | undefined, largeur?: number): Promise<{ width?: number; height?: number }> {
  if (!src?.startsWith("/")) return {};
  try {
    const m = await sharp(`public${decodeURI(src)}`).metadata();
    if (!m.width || !m.height) return {};
    const w = largeur ? Math.min(largeur, m.width) : m.width;
    return { width: w, height: Math.round((w * m.height) / m.width) };
  } catch {
    return {};
  }
}
