// L'image à partager du grimoire (1080 × 1920, format story) : une page de
// vélin avec le chapitre ouvert et une phrase du conte, et l'invitation à
// lire la suite. Chargée seulement au premier partage (import dynamique).
import { charger, enJpeg, espacement, fondCarte, L, lignesEquilibrees, logo, piedCarte, surtitre, TEXTE, TITRE, texteOr, toileStory } from "./cabinet-story";

export interface PageStory {
  numero: string;
  titre: string;
  citation: string;
}

const ENCRE = "#2b2118";
const ROUGE = "#8c1f3f";

export async function imageLegende(p: PageStory): Promise<Blob> {
  await Promise.all([
    document.fonts.load(`700 60px ${TITRE}`),
    document.fonts.load(`italic 500 50px ${TITRE}`),
    document.fonts.load(`600 26px ${TEXTE}`),
  ]).catch(() => undefined);
  const { toile, ctx } = toileStory();
  const [, velin] = await Promise.all([fondCarte(ctx), charger("/grimoire/parchemin.webp").catch(() => null)]);
  await logo(ctx, 84, 440);
  surtitre(ctx, "Une page du grimoire", 470);

  // Mise en page de la citation d'abord, pour régler la hauteur du vélin
  ctx.font = `italic 500 52px ${TITRE}`;
  const lignes = lignesEquilibrees(ctx, `« ${p.citation} »`, 720);
  const x = 110;
  const l = L - 2 * x;
  const h = 330 + lignes.length * 70;
  // le vélin et l'invitation, centrés entre le titre et le damier
  const y = Math.round(Math.max(540, 520 + (940 - (h + 214)) / 2));

  // Le vélin, bords arrondis, filet doré
  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.5)";
  ctx.shadowBlur = 36;
  ctx.shadowOffsetY = 16;
  ctx.beginPath();
  ctx.roundRect(x, y, l, h, 14);
  ctx.fillStyle = "#efe2c2";
  ctx.fill();
  ctx.restore();
  if (velin) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, l, h, 14);
    ctx.clip();
    const echelle = Math.max(l / velin.width, h / velin.height);
    ctx.drawImage(velin, x + (l - velin.width * echelle) / 2, y + (h - velin.height * echelle) / 2, velin.width * echelle, velin.height * echelle);
    ctx.restore();
  }
  ctx.beginPath();
  ctx.roundRect(x + 22, y + 22, l - 44, h - 44, 8);
  ctx.lineWidth = 2;
  ctx.strokeStyle = "rgba(138, 100, 49, 0.7)";
  ctx.stroke();

  ctx.textAlign = "center";
  espacement(ctx, 6);
  ctx.font = `700 26px ${TEXTE}`;
  ctx.fillStyle = ROUGE;
  ctx.fillText(`CHAPITRE ${p.numero}`, L / 2, y + 100);
  espacement(ctx, 0);
  ctx.font = `700 54px ${TITRE}`;
  ctx.fillStyle = ENCRE;
  ctx.fillText(p.titre, L / 2, y + 170);
  // un petit ornement
  ctx.strokeStyle = "#8a6431";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(L / 2 - 120, y + 212);
  ctx.lineTo(L / 2 - 18, y + 212);
  ctx.moveTo(L / 2 + 18, y + 212);
  ctx.lineTo(L / 2 + 120, y + 212);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(L / 2, y + 212, 6, 0, Math.PI * 2);
  ctx.fillStyle = "#8a6431";
  ctx.fill();
  ctx.font = `italic 500 52px ${TITRE}`;
  ctx.fillStyle = ENCRE;
  lignes.forEach((t, i) => ctx.fillText(t, L / 2, y + 296 + i * 70));

  const yb = y + h + 110;
  ctx.font = `700 58px ${TITRE}`;
  texteOr(ctx, "La suite est dans le grimoire.", L / 2, yb, 58);
  ctx.font = `500 32px ${TEXTE}`;
  ctx.fillStyle = "#fff6d8";
  ctx.fillText("Au cabinet de curiosités du festival,", L / 2, yb + 62);
  ctx.fillText("taguez @lesragondinsfarfelus", L / 2, yb + 104);

  piedCarte(ctx);
  return enJpeg(toile);
}
