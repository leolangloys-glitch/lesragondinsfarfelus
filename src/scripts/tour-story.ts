// L'image à partager du tour de cartes (1080 × 1920, format story) : la carte
// prédite, floutée sous un sceau « ? », et le défi « Saurez-vous le piéger ? ».
// La carte n'est jamais lisible ni nommée (Léo, 23/12/2026) : la première
// partie donne toujours le 7 de cœur, et des stories toutes identiques
// trahiraient le tour. Rien sur la méthode. Chargée au premier partage.
import { faceCarte, type Carte } from "../data/tour-de-cartes";
import { charger, enJpeg, fondCarte, L, lignesEquilibrees, logo, piedCarte, surtitre, TEXTE, TITRE, texteOr, toileStory } from "./cabinet-story";

/** La carte en image : le dessin du tour (ses symboles, sa trame), sur carton crème. */
async function imageCarte(carte: Carte, largeur: number) {
  const defs = document.querySelector(".tc__sprite defs")?.outerHTML ?? "";
  const face = faceCarte(carte).replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 140" width="${largeur}" height="${Math.round(largeur * 1.4)}">` +
    `<style>.tc-index{font:700 17px Georgia,"Times New Roman",serif}.tc-marque{font:600 4.6px Arial,sans-serif;letter-spacing:.6px}</style>` +
    defs +
    `<rect x="0.5" y="0.5" width="99" height="139" rx="7" fill="#fbf2da"/>` +
    face +
    `</svg>`;
  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
  try {
    return await charger(url);
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

export async function imageTour(carte: Carte): Promise<Blob> {
  await Promise.all([document.fonts.load(`700 60px ${TITRE}`), document.fonts.load(`500 30px ${TEXTE}`)]).catch(() => undefined);
  const { toile, ctx } = toileStory();
  const [, img] = await Promise.all([fondCarte(ctx), imageCarte(carte, 800)]);
  await logo(ctx, 84, 440);
  surtitre(ctx, "La prédiction scellée", 470);

  ctx.textAlign = "center";
  ctx.font = `700 74px ${TITRE}`;
  texteOr(ctx, "Le cabinet m'a eu.", L / 2, 578, 74);
  ctx.font = `500 31px ${TEXTE}`;
  ctx.fillStyle = "#fff6d8";
  const sous = lignesEquilibrees(ctx, "J'ai posé le doigt où je voulais. Ma carte m'attendait dans l'enveloppe, scellée depuis le début.", 800);
  sous.forEach((l, i) => ctx.fillText(l, L / 2, 640 + i * 42));

  // La carte, un peu de biais, avec son ombre
  const w = 400;
  const h = w * 1.4;
  const cy = 730 + sous.length * 20 + h / 2;
  ctx.save();
  ctx.translate(L / 2, cy);
  ctx.rotate((-4 * Math.PI) / 180);
  ctx.shadowColor = "rgba(0, 0, 0, 0.55)";
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 18;
  // Floutée : réduite puis agrandie (marche partout, même sans ctx.filter)
  const petit = document.createElement("canvas");
  petit.width = Math.round(w / 100);
  petit.height = Math.round(h / 100);
  const p = petit.getContext("2d")!;
  p.drawImage(img, 0, 0, petit.width, petit.height);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(petit, -w / 2, -h / 2, w, h);
  ctx.shadowColor = "transparent";
  // Le sceau « ? » par-dessus
  ctx.beginPath();
  ctx.arc(0, 0, 92, 0, Math.PI * 2);
  const g = ctx.createRadialGradient(-30, -30, 10, 0, 0, 92);
  g.addColorStop(0, "#fff3c8");
  g.addColorStop(0.55, "#d8b36a");
  g.addColorStop(1, "#8a6431");
  ctx.fillStyle = g;
  ctx.shadowColor = "rgba(0, 0, 0, 0.5)";
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 8;
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.lineWidth = 3;
  ctx.strokeStyle = "rgba(60, 40, 10, 0.5)";
  ctx.beginPath();
  ctx.arc(0, 0, 76, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "#3d2a0c";
  ctx.textAlign = "center";
  ctx.font = `700 120px ${TITRE}`;
  ctx.fillText("?", 0, 42);
  ctx.restore();

  const y = cy + h / 2 + 96;
  ctx.textAlign = "center";
  ctx.font = `700 58px ${TITRE}`;
  texteOr(ctx, "Saurez-vous le piéger ?", L / 2, y, 58);
  ctx.font = `500 32px ${TEXTE}`;
  ctx.fillStyle = "#fff6d8";
  ctx.fillText("Ma carte ? Secret de cabinet. Tentez le tour", L / 2, y + 62);
  ctx.fillText("et taguez @lesragondinsfarfelus", L / 2, y + 104);

  piedCarte(ctx);
  return enJpeg(toile);
}
