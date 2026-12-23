// L'image à partager de la platine (1080 × 1920, format story) : le morceau
// du visiteur dessiné comme une vraie grille de boîte à rythmes (les cases
// allumées aux couleurs des pistes), le style et le tempo, et l'invitation à
// faire mieux. Chargée seulement au premier partage (import dynamique) : la
// page de la platine ne la télécharge pas d'avance.
import { enJpeg, espacement, fondCarte, L, logo, piedCarte, surtitre, TEXTE, TITRE, texteOr, toileStory } from "./cabinet-story";

export interface MorceauStory {
  /** Une ligne par piste visible, 16 cases */
  lignes: { nom: string; couleur: string; pas: boolean[] }[];
  style: string;
  tempo: number;
}

/** Rectangle arrondi */
function arrondi(ctx: CanvasRenderingContext2D, x: number, y: number, l: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, l, h, r);
}

export async function imagePlatine(m: MorceauStory): Promise<Blob> {
  await Promise.all([document.fonts.load(`700 60px ${TITRE}`), document.fonts.load(`600 30px ${TEXTE}`)]).catch(() => undefined);
  const { toile, ctx } = toileStory();
  await fondCarte(ctx);
  await logo(ctx, 84, 440);
  surtitre(ctx, "Mon morceau sur la platine enchantée", 470);

  // Le style et le tempo, en grand
  ctx.textAlign = "center";
  ctx.font = `700 96px ${TITRE}`;
  texteOr(ctx, m.style, L / 2, 600, 96);
  espacement(ctx, 6);
  ctx.font = `600 30px ${TEXTE}`;
  ctx.fillStyle = "#fff6d8";
  ctx.fillText(`${m.tempo} BPM · ${m.lignes.length} PISTES · 16 PAS`, L / 2, 662);
  espacement(ctx, 0);

  // La grille : un panneau laqué vert, filet doré, une ligne par piste
  const n = m.lignes.length;
  const etiquette = 190;
  const pas = 42;
  const ecart = 6;
  const ligneH = 62;
  const largeurGrille = etiquette + 16 * pas + 15 * ecart + 8;
  const x0 = (L - largeurGrille) / 2;
  const y0 = 730;
  const hauteur = n * ligneH + 60;
  arrondi(ctx, x0 - 34, y0 - 30, largeurGrille + 68, hauteur, 26);
  ctx.fillStyle = "#062b2b";
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = "#d8b36a";
  ctx.stroke();
  arrondi(ctx, x0 - 20, y0 - 16, largeurGrille + 40, hauteur - 28, 18);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = "rgba(216, 179, 106, 0.45)";
  ctx.stroke();

  m.lignes.forEach((l, p) => {
    const y = y0 + p * ligneH + 8;
    ctx.textAlign = "right";
    ctx.font = `600 26px ${TEXTE}`;
    ctx.fillStyle = "#fff6d8";
    ctx.fillText(l.nom, x0 + etiquette - 22, y + pas * 0.68);
    l.pas.forEach((allume, i) => {
      // un léger écart tous les 4 pas, comme sur une vraie boîte à rythmes
      const x = x0 + etiquette + i * (pas + ecart) + Math.floor(i / 4) * 2;
      arrondi(ctx, x, y, pas, pas, 9);
      if (allume) {
        ctx.save();
        ctx.shadowColor = l.couleur;
        ctx.shadowBlur = 22;
        ctx.fillStyle = l.couleur;
        ctx.fill();
        ctx.restore();
        arrondi(ctx, x + 6, y + 5, pas - 12, 9, 4);
        ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
        ctx.fill();
      } else {
        ctx.fillStyle = i % 4 === 0 ? "rgba(255, 246, 216, 0.13)" : "rgba(255, 246, 216, 0.07)";
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = "rgba(255, 246, 216, 0.18)";
        ctx.stroke();
      }
    });
  });

  // L'invitation
  const y = y0 + hauteur + 70;
  ctx.textAlign = "center";
  ctx.font = `700 58px ${TITRE}`;
  texteOr(ctx, "Vous pensez faire mieux ?", L / 2, y, 58);
  ctx.font = `500 32px ${TEXTE}`;
  ctx.fillStyle = "#fff6d8";
  ctx.fillText("Composez le vôtre au cabinet de curiosités,", L / 2, y + 62);
  ctx.fillText("et taguez @lesragondinsfarfelus", L / 2, y + 104);

  piedCarte(ctx);
  return enJpeg(toile);
}
