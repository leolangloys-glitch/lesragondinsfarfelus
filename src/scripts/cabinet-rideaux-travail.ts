/// <reference lib="webworker" />
// Le rideau de scène du cabinet, dessiné hors de la page (OffscreenCanvas) :
// pendant l'ouverture, la page reste libre (voir cabinet-rideaux.ts).
import { FORMATS, Pan, Velours, animer, type Format } from "./cabinet-rideaux";

let toile: OffscreenCanvas | null = null;
let moteur: Velours | null = null;
let format: Format = FORMATS.portrait;
let taille: [number, number] = [1, 1];

const dimensionner = (echelle = 1) => {
  if (!toile) return;
  toile.width = Math.max(1, Math.round(taille[0] * echelle));
  toile.height = Math.max(1, Math.round(taille[1] * echelle));
};

const repos = () => {
  if (!moteur) return;
  moteur.format = format;
  moteur.dessiner(new Pan(format).etat, new Pan(format, 0.07).etat);
};

self.onmessage = async ({ data: m }: MessageEvent) => {
  if (m.type === "preparer") {
    toile = m.toile as OffscreenCanvas;
    format = FORMATS[m.format as Format["nom"]];
    taille = [m.largeur, m.hauteur];
    dimensionner();
    try {
      moteur = await Velours.creer(toile, format);
    } catch {
      moteur = null;
    }
    repos();
    postMessage({ type: "pret", ok: !!moteur });
  } else if (m.type === "taille") {
    format = FORMATS[m.format as Format["nom"]];
    taille = [m.largeur, m.hauteur];
    dimensionner();
    repos();
  } else if (m.type === "ouvrir") {
    if (moteur && !moteur.gl.isContextLost()) await animer(moteur, format, dimensionner, () => postMessage({ type: "premiere" }));
    postMessage({ type: "fini" });
  }
};
