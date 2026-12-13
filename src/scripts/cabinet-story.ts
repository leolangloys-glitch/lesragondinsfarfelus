// Outils de dessin des images à partager en story (1080 × 1920), communs au
// miroir de poche et à la boule de cristal : fond étoilé de la graphiste,
// logo, textes dorés, pastilles et pied de page avec les dates.

export const L = 1080;
export const H = 1920;
export const TITRE = '"Fraunces Variable", Georgia, serif';
export const TEXTE = '"Outfit Variable", system-ui, sans-serif';

export const charger = (src: string) =>
  new Promise<HTMLImageElement>((ok, ko) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => ok(img);
    img.onerror = ko;
    img.src = src;
  });

export const imageSvg = async (svg: SVGSVGElement) => {
  svg.setAttribute("width", "480");
  svg.setAttribute("height", "480");
  const xml = new XMLSerializer().serializeToString(svg);
  const url = URL.createObjectURL(new Blob([xml], { type: "image/svg+xml" }));
  try {
    return await charger(url);
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
};

export async function fond(ctx: CanvasRenderingContext2D) {
  await Promise.all([
    document.fonts.load(`600 90px ${TITRE}`),
    document.fonts.load(`italic 400 40px ${TITRE}`),
    document.fonts.load(`600 36px ${TEXTE}`),
  ]).catch(() => {});
  const degrade = ctx.createLinearGradient(0, 0, 0, H);
  degrade.addColorStop(0, "#0c4a45");
  degrade.addColorStop(0.45, "#063431");
  degrade.addColorStop(1, "#021816");
  ctx.fillStyle = degrade;
  ctx.fillRect(0, 0, L, H);
  try {
    const ciel = await charger("/brouillon/ciel-etoiles.webp");
    for (let y = 0; y < H; y += ciel.height) ctx.drawImage(ciel, (L - ciel.width) / 2, y);
    ctx.globalAlpha = 0.6;
    for (let y = -ciel.height / 2; y < H; y += ciel.height) ctx.drawImage(ciel, (L - ciel.width) / 2 + 300, y);
    ctx.globalAlpha = 1;
  } catch {
    /* sans étoiles */
  }
  const halo = ctx.createRadialGradient(L / 2, 900, 40, L / 2, 900, 760);
  halo.addColorStop(0, "rgba(255, 220, 160, 0.22)");
  halo.addColorStop(1, "rgba(255, 220, 160, 0)");
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, L, H);
  const vignette = ctx.createRadialGradient(L / 2, H / 2, 600, L / 2, H / 2, 1200);
  vignette.addColorStop(0, "rgba(0, 0, 0, 0)");
  vignette.addColorStop(1, "rgba(0, 0, 0, 0.55)");
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, L, H);
  // Filet doré tout autour
  ctx.strokeStyle = "rgba(216, 179, 106, 0.6)";
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 36, L - 72, H - 72);
  ctx.strokeStyle = "rgba(216, 179, 106, 0.3)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(50, 50, L - 100, H - 100);
}

export async function logo(ctx: CanvasRenderingContext2D, y: number, largeur: number) {
  try {
    const img = await charger("/brouillon/logo-moyen.webp");
    const h = (img.height / img.width) * largeur;
    ctx.drawImage(img, (L - largeur) / 2, y, largeur, h);
    return y + h;
  } catch {
    ctx.fillStyle = "#fff6d8";
    ctx.font = `600 80px ${TITRE}`;
    ctx.textAlign = "center";
    ctx.fillText("Les Ragondins Farfelus", L / 2, y + 80);
    return y + 110;
  }
}

/** Lignes équilibrées : même nombre de lignes, mais de longueurs voisines. */
export function lignesEquilibrees(ctx: CanvasRenderingContext2D, texte: string, largeur: number) {
  const base = lignes(ctx, texte, largeur);
  if (base.length < 2) return base;
  let meilleur = base;
  for (let w = largeur - 20; w > largeur * 0.45; w -= 20) {
    const essai = lignes(ctx, texte, w);
    if (essai.length > base.length) break;
    meilleur = essai;
  }
  return meilleur;
}

export function lignes(ctx: CanvasRenderingContext2D, texte: string, largeur: number) {
  const mots = texte.split(" ");
  const res: string[] = [];
  let ligne = "";
  for (const mot of mots) {
    const essai = ligne ? `${ligne} ${mot}` : mot;
    if (ctx.measureText(essai).width > largeur && ligne) {
      res.push(ligne);
      ligne = mot;
    } else ligne = essai;
  }
  if (ligne) res.push(ligne);
  return res;
}

export function espacement(ctx: CanvasRenderingContext2D, px: number) {
  if ("letterSpacing" in ctx) (ctx as unknown as { letterSpacing: string }).letterSpacing = `${px}px`;
}

export function texteOr(ctx: CanvasRenderingContext2D, texte: string, x: number, y: number, taille: number) {
  const g = ctx.createLinearGradient(0, y - taille * 0.85, 0, y + taille * 0.15);
  g.addColorStop(0, "#fff8df");
  g.addColorStop(0.4, "#fbeec4");
  g.addColorStop(0.75, "#d8b36a");
  g.addColorStop(1, "#b98c4a");
  ctx.shadowColor = "rgba(0, 0, 0, 0.5)";
  ctx.shadowOffsetY = 4;
  ctx.shadowBlur = 8;
  ctx.fillStyle = g;
  ctx.fillText(texte, x, y);
  ctx.shadowColor = "transparent";
  ctx.shadowOffsetY = 0;
  ctx.shadowBlur = 0;
}

export function pied(ctx: CanvasRenderingContext2D) {
  ctx.textAlign = "center";
  espacement(ctx, 5);
  ctx.font = `600 30px ${TEXTE}`;
  ctx.fillStyle = "#fbeec4";
  ctx.fillText("28 · 29 · 30 MAI 2027 · DOMAINE DE BRIQUEMAULT", L / 2, 1788);
  espacement(ctx, 1);
  ctx.font = `600 34px ${TEXTE}`;
  ctx.fillStyle = "#ffa0cb";
  ctx.fillText("lesragondinsfarfelus.com", L / 2, 1846);
  espacement(ctx, 0);
}

export function pilule(ctx: CanvasRenderingContext2D, texte: string, y: number) {
  ctx.font = `600 38px ${TEXTE}`;
  ctx.textAlign = "center";
  const w = ctx.measureText(texte).width + 90;
  const x = (L - w) / 2;
  const h = 76;
  ctx.beginPath();
  ctx.roundRect(x, y - h / 2, w, h, h / 2);
  const g = ctx.createLinearGradient(0, y - h / 2, 0, y + h / 2);
  g.addColorStop(0, "#ffe1ee");
  g.addColorStop(0.5, "#ffa0cb");
  g.addColorStop(1, "#d76d9d");
  ctx.fillStyle = g;
  ctx.fill();
  ctx.fillStyle = "#3a0b22";
  ctx.fillText(texte, L / 2, y + 13);
}

/** Copie d'un SVG modèle (emblème), avec des identifiants uniques (dégradés, masques). */
let copies = 0;
export function copierSvg(modele: Element | null | undefined): SVGSVGElement {
  const svg = (modele?.cloneNode(true) as SVGSVGElement | undefined) ?? document.createElementNS("http://www.w3.org/2000/svg", "svg");
  const suffixe = `-c${++copies}`;
  svg.querySelectorAll("[id]").forEach((el) => (el.id += suffixe));
  svg.querySelectorAll("*").forEach((el) => {
    for (const attr of ["fill", "stroke", "mask", "clip-path", "filter"]) {
      const v = el.getAttribute(attr);
      if (v?.startsWith("url(#")) el.setAttribute(attr, v.replace(/\)$/, `${suffixe})`));
    }
  });
  return svg;
}

/** Nouvelle toile au format story. */
export function toileStory() {
  const toile = document.createElement("canvas");
  toile.width = L;
  toile.height = H;
  return { toile, ctx: toile.getContext("2d")! };
}

/** La toile en JPEG. */
export const enJpeg = (toile: HTMLCanvasElement) =>
  new Promise<Blob>((ok, ko) => toile.toBlob((b) => (b ? ok(b) : ko(new Error("image"))), "image/jpeg", 0.9));

// ----------------------------------------------------------------------
// Images des cartes à collectionner (quiz, horoscope) : un fond imprimé à
// plat, sans dégradé ni halo. Le vert de la marque, les étoiles et le sol en
// damier de la graphiste (ses fichiers, tels quels), le logo en haut, les
// dates et l'adresse du site en bas.
// ----------------------------------------------------------------------

/** Fond des images « carte » : vert à plat, étoiles et damier de la graphiste. */
export async function fondCarte(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "#083d3d";
  ctx.fillRect(0, 0, L, H);
  const [ciel, sol] = await Promise.all([
    charger("/brouillon/ciel-etoiles.webp").catch(() => null),
    charger("/brouillon/sol-damier.webp").catch(() => null),
  ]);
  if (ciel) {
    for (let y = -120; y < H - 300; y += ciel.height) ctx.drawImage(ciel, (L - ciel.width) / 2, y);
  }
  if (sol) {
    const w = 1620;
    const h = (sol.height / sol.width) * w;
    ctx.drawImage(sol, (L - w) / 2, H - h, w, h);
  }
}

/** Petit titre en capitales espacées. */
export function surtitre(ctx: CanvasRenderingContext2D, texte: string, y: number, couleur = "#ffa0cb") {
  ctx.textAlign = "center";
  espacement(ctx, 7);
  ctx.font = `700 29px ${TEXTE}`;
  ctx.fillStyle = couleur;
  ctx.fillText(texte.toUpperCase(), L / 2, y);
  espacement(ctx, 0);
}

/** Bas des images « carte » : dates, lieu et adresse du site, posés sur le damier. */
export function piedCarte(ctx: CanvasRenderingContext2D) {
  ctx.textAlign = "center";
  const y = H - 112;
  ctx.fillStyle = "#083d3d";
  ctx.fillRect(70, y - 54, L - 140, 128);
  ctx.strokeStyle = "#1b1714";
  ctx.lineWidth = 5;
  ctx.strokeRect(70, y - 54, L - 140, 128);
  espacement(ctx, 4);
  ctx.font = `600 26px ${TEXTE}`;
  ctx.fillStyle = "#fff6d8";
  ctx.fillText("28 · 29 · 30 MAI 2027 · DOMAINE DE BRIQUEMAULT", L / 2, y);
  espacement(ctx, 1);
  ctx.font = `600 33px ${TEXTE}`;
  ctx.fillStyle = "#ffa0cb";
  ctx.fillText("lesragondinsfarfelus.com", L / 2, y + 50);
  espacement(ctx, 0);
}
