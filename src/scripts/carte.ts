// Les cartes à collectionner (components/cabinet/carte/Carte.astro) : les
// remplir, les retourner (elles arrivent face cachée), faire glisser le reflet
// holographique avec la souris, et les dessiner dans l'image à partager.

import { NOMS_FINITIONS, type Carte } from "../data/cartes";
import { traceLune } from "../data/carte-du-jour";
import { totalLu } from "../components/cabinet/carte/symboles";
import { ajusterNom, ajusterPhrase, ajusterVerso, cqw, CREDIT, FENETRE, MODELE, NOM, PHRASE, PIED, type Mesure } from "../components/cabinet/carte/mise-en-page";
import { attendre, moinsDAnimations } from "./cabinet";
import { charger, espacement, TEXTE, TITRE } from "./cabinet-story";

const ENCRE = "#1b1714";
const VERT = "#083d3d";
const ROSE = "#ffa0cb";
const PAPIER = "#fff6d8";
/** La carte de la graphiste (recto) et la forme de sa fenêtre */
const RECTO = "/cabinet/cartes-mysteres/recto-764.webp";
const MASQUE = "/cabinet/cartes-mysteres/fenetre.png";

export const urlGravure = (id: string) => `/cabinet/gravures/${id}.svg`;

// ======================================================================
// La carte du jour de la boule : la gravure du signe, plus la couche du jour
// (vraie phase de la lune, décor du ciel, médaillon du porte-bonheur),
// assemblée ici à partir des fichiers fabriqués à la construction.
// ======================================================================

const textes = new Map<string, Promise<string>>();
function texteGravure(id: string) {
  let t = textes.get(id);
  if (!t) {
    t = fetch(urlGravure(id)).then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.text();
    });
    t.catch(() => textes.delete(id));
    textes.set(id, t);
  }
  return t;
}

/** Le morceau d'un fichier de couche entre deux repères */
const morceau = (svg: string, debut: string, fin: string) => {
  const i = svg.indexOf(debut);
  const j = svg.indexOf(fin, i + debut.length);
  return i < 0 || j < 0 ? "" : svg.slice(i + debut.length, j);
};

const echapper = (t: string) => t.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/** Le SVG complet de la gravure d'une carte (avec la couche du jour s'il y en a une) */
export async function svgGravure(c: Carte) {
  const base = await texteGravure(c.gravure);
  if (!c.jour) return base;
  const [ciel, pb] = await Promise.all([texteGravure(`ciel-${c.jour.ciel}`).catch(() => ""), texteGravure(`pb-${c.jour.pb}`).catch(() => "")]);
  const p = `gv-${c.gravure}`;
  // La lune du jour : la face sombre (trame dense), la partie éclairée en rose
  // (imprimée un peu à côté, comme le reste), les deux anneaux
  const lune =
    `<circle cx="186" cy="46" r="27" fill="${VERT}"/><circle cx="186" cy="46" r="27" fill="url(#${p}-a)"/>` +
    `<path d="${traceLune(c.jour.lune, 187.1, 46.7, 27)}" fill="${ROSE}"/>` +
    `<circle cx="186" cy="46" r="27" fill="none" stroke="${ENCRE}" stroke-width="2.2"/>` +
    `<circle cx="186" cy="46" r="23.4" fill="none" stroke="${ENCRE}" stroke-width=".6"/>`;
  const defs = morceau(ciel, "<!--defs-->", "<!--/defs-->") + morceau(pb, "<!--defs-->", "<!--/defs-->");
  return base
    .replace(/<!--lune-->[\s\S]*?<!--\/lune-->/, () => lune)
    .replace("</defs>", () => `${defs}</defs>`)
    .replace("<!--ciel-->", () => morceau(ciel, "<!--fond-->", "<!--devant-->"))
    .replace("<!--devant-->", () => morceau(ciel, "<!--devant-->", "<!--fin-->"))
    .replace("<!--pb-->", () => morceau(pb, "<!--devant-->", "<!--fin-->"))
    .replace(/aria-label="[^"]*"/, () => `aria-label="Gravure : ${echapper(c.alt)}"`);
}

/** Une image vide de la taille d'une gravure (le temps d'assembler la carte du jour) */
const VIDE = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 240 150'/%3E";
const assemblages = new WeakMap<HTMLElement, Promise<void>>();

/** Espaces insécables avant : ; ? ! (le texte est posé par le script). */
const fine = (t: string) => t.replace(/ ([:;?!»])/g, "\u00a0$1").replace(/« /g, "«\u00a0");
const article = (c: Carte) => (c.article.endsWith("'") ? c.article : `${c.article} `);

// ======================================================================
// Sur la page
// ======================================================================

/** Le nom complet (« Le Casque des petites oreilles », « L'Illusionniste ») */
const nomComplet = (c: Carte) => `${article(c)}${c.nom}`;
/** La finition nommée sous le numéro (rien pour une carte normale) */
const finitionVisible = (c: Carte) => (c.finition && c.finition !== "normale" ? NOMS_FINITIONS[c.finition] : "");

/** Remplit une carte (Carte.astro) avec ses données. */
export function remplirCarte(carte: HTMLElement, c: Carte) {
  const champ = <T extends Element = HTMLElement>(nom: string) => carte.querySelector<T>(`[data-c="${nom}"]`);
  const texte = (nom: string, t: string) => {
    const el = champ(nom);
    if (el) el.textContent = t;
  };
  // Le nom et la phrase : taille et retours à la ligne calculés d'avance
  // (mise-en-page.ts), pour tenir à la place du texte d'exemple de la graphiste
  const nom = ajusterNom(nomComplet(c));
  const phrase = ajusterPhrase(fine(c.saveur));
  texte("nom", nom.lignes.join("\n"));
  texte("saveur", phrase.lignes.join("\n"));
  carte.style.setProperty("--taille-nom", cqw(nom.taille));
  carte.style.setProperty("--taille-phrase", cqw(phrase.taille));
  texte("verso", c.verso);
  carte.style.setProperty("--taille-verso", cqw(ajusterVerso(c.verso)));
  texte("rarete", c.rarete.nom);
  texte("total", c.total);
  texte("total-lu", totalLu(c.total));
  const finition = finitionVisible(c);
  texte("finition", finition);
  const bloc = champ("finition-bloc");
  if (bloc) bloc.hidden = !finition;
  const img = champ<HTMLImageElement>("gravure")!;
  img.alt = `Gravure : ${c.alt}`;
  if (c.jour) {
    img.src = VIDE;
    assemblages.set(
      carte,
      svgGravure(c)
        .then((svg) => {
          img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
        })
        .catch(() => {
          img.src = urlGravure(c.gravure);
        }),
    );
  } else {
    assemblages.delete(carte);
    img.src = urlGravure(c.gravure);
  }
  carte.dataset.rarete = String(c.rarete.niveau);
  if (c.finition) carte.dataset.finition = c.finition;
  else delete carte.dataset.finition;
}

/**
 * La carte arrive face cachée, puis se retourne (après la gravure chargée,
 * une seconde au plus). Avec « réduire les animations » : face visible tout de suite.
 */
export async function retourner(carte: HTMLElement, delai = 120) {
  const img = carte.querySelector<HTMLImageElement>("[data-c='gravure']");
  if (moinsDAnimations()) {
    carte.dataset.face = "recto";
    return;
  }
  carte.dataset.face = "verso";
  void carte.offsetWidth;
  const pret = (async () => {
    await assemblages.get(carte);
    await img?.decode();
  })().catch(() => {});
  await Promise.all([attendre(delai), Promise.race([pret, attendre(1000)])]);
  carte.dataset.face = "recto";
  reflets(carte);
}

/** Le reflet holographique suit la souris (une mise à jour par image). */
function reflets(carte: HTMLElement) {
  if (carte.dataset.reflets) return;
  carte.dataset.reflets = "1";
  let x = 0.5;
  let attente = 0;
  const poser = () => {
    attente = 0;
    carte.style.setProperty("--rx", x.toFixed(3));
  };
  const viser = (v: number) => {
    x = Math.min(1, Math.max(0, v));
    if (!attente) attente = requestAnimationFrame(poser);
  };
  carte.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") return;
    const r = carte.getBoundingClientRect();
    viser((e.clientX - r.left) / r.width + (e.clientY - r.top) / r.height - 0.5);
  });
  carte.addEventListener("pointerleave", () => viser(0.5));
}

// ======================================================================
// Dans l'image à partager (toile 2D) : la même carte, mesure pour mesure
// (u = 1 % de la largeur de la carte, comme les cqw de la feuille de style).
// ======================================================================

export const chargerPolicesCarte = () => Promise.all([document.fonts.load(`800 60px ${TITRE}`), document.fonts.load(`600 30px ${TEXTE}`)]).catch(() => {});

/** La gravure en image, cadrée pour une fenêtre l × h (le décor déborde, comme sur la page). */
async function gravure(c: Carte, l: number, h: number) {
  try {
    const svg = await svgGravure(c);
    const r = l / h;
    const vb = r >= 1.6 ? `${(240 - 150 * r) / 2} 0 ${150 * r} 150` : `0 ${(150 - 240 / r) / 2} 240 ${240 / r}`;
    const pret = svg.replace(/viewBox="[^"]*"/, `viewBox="${vb}" width="${Math.round(l)}" height="${Math.round(h)}"`);
    const url = URL.createObjectURL(new Blob([pret], { type: "image/svg+xml" }));
    try {
      return await charger(url);
    } finally {
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  } catch {
    return null;
  }
}

/** Le vernis de la finition sur la gravure (comme .lame__vernis, reflet au repos) */
function vernis(ctx: CanvasRenderingContext2D, c: Carte, x: number, y: number, l: number, h: number, u: number) {
  if (!c.finition || c.finition === "normale") return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, l, h);
  ctx.clip();
  // Les bandes suivent l'angle de la feuille de style (112°), sur une bande
  // 2,6 fois plus large que la fenêtre, décalée comme au repos (--rx = 0,5)
  const large = l * 2.6;
  const dx = x - large * 0.3075;
  const a = (22 * Math.PI) / 180;
  const degrade = (stops: [number, string][]) => {
    const g = ctx.createLinearGradient(dx, y + h, dx + large * Math.cos(a), y + h - large * Math.sin(a));
    stops.forEach(([o, col]) => g.addColorStop(o, col));
    return g;
  };
  if (c.finition === "brillante") {
    ctx.globalCompositeOperation = "screen";
    ctx.fillStyle = degrade([
      [0.24, "rgba(255,255,255,0)"],
      [0.31, "rgba(255,255,255,0.55)"],
      [0.35, "rgba(255,255,255,0.16)"],
      [0.39, "rgba(255,255,255,0)"],
      [0.43, "rgba(255,255,255,0)"],
      [0.45, "rgba(255,255,255,0.4)"],
      [0.48, "rgba(255,255,255,0)"],
    ]);
    ctx.fillRect(x, y, l, h);
  } else if (c.finition === "holographique") {
    ctx.globalCompositeOperation = "overlay";
    ctx.globalAlpha = 0.85;
    const pas = 30 * u;
    // Les couleurs se répètent : on pose la bande de 30 % de carte autant de fois qu'il faut
    ctx.save();
    ctx.translate(x, y + h);
    ctx.rotate(-a);
    const motif = document.createElement("canvas");
    motif.width = Math.max(1, Math.round(pas));
    motif.height = 1;
    const m = motif.getContext("2d")!;
    const gm = m.createLinearGradient(0, 0, motif.width, 0);
    ["#ff7fc0", "#ffe08a", "#8affd8", "#9ab8ff", "#d79cff", "#ff7fc0"].forEach((col, i) => gm.addColorStop(i / 5, col));
    m.fillStyle = gm;
    m.fillRect(0, 0, motif.width, 1);
    ctx.fillStyle = ctx.createPattern(motif, "repeat") ?? "transparent";
    ctx.fillRect(-h, -l - h, l + 3 * h, l + 3 * h);
    // Les fines rayures blanches
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = "#fff";
    for (let t = -h; t < l + 2 * h; t += 2.2 * u) ctx.fillRect(t + 0.7 * u, -l - h, 0.4 * u, l + 3 * h);
    ctx.restore();
  } else {
    ctx.globalCompositeOperation = "soft-light";
    ctx.fillStyle = degrade([
      [0.22, "rgba(255,214,120,0)"],
      [0.32, "rgba(255,214,120,0.9)"],
      [0.37, "rgba(255,246,216,0.95)"],
      [0.42, "rgba(255,214,120,0.9)"],
      [0.52, "rgba(255,214,120,0)"],
    ]);
    ctx.fillRect(x, y, l, h);
  }
  ctx.restore();
}

/** Mesure d'un texte sur la toile, rendue en pixels du modèle (k : échelle de la carte) */
function mesureToile(ctx: CanvasRenderingContext2D, police: (taille: number) => string, espacementEm: number, k: number, majuscules: boolean): Mesure {
  return (t, s) => {
    ctx.font = police(s * k);
    espacement(ctx, espacementEm * s * k);
    return ctx.measureText(majuscules ? t.toUpperCase() : t).width / k;
  };
}

/** La pellicule de la finition sur toute la carte (comme .lame__holo, au repos) */
function pellicule(ctx: CanvasRenderingContext2D, c: Carte, l: number, h: number) {
  if (c.finition !== "holographique" && c.finition !== "doree") return;
  const holo = c.finition === "holographique";
  const large = l * 2.6;
  const dx = -large * 0.3075;
  const a = ((holo ? 16 : 22) * Math.PI) / 180;
  const g = ctx.createLinearGradient(dx, h, dx + large * Math.cos(a), h - large * Math.sin(a));
  const stops: [number, string][] = holo
    ? [
        [0.18, "rgba(170,255,226,0)"],
        [0.27, "rgba(170,255,226,0.75)"],
        [0.33, "rgba(255,224,138,0.7)"],
        [0.39, "rgba(201,182,255,0.7)"],
        [0.44, "rgba(255,246,216,0.8)"],
        [0.52, "rgba(255,246,216,0)"],
      ]
    : [
        [0.22, "rgba(255,214,120,0)"],
        [0.32, "rgba(255,214,120,0.9)"],
        [0.37, "rgba(255,246,216,0.95)"],
        [0.42, "rgba(255,214,120,0.9)"],
        [0.52, "rgba(255,214,120,0)"],
      ];
  stops.forEach(([o, col]) => g.addColorStop(o, col));
  ctx.save();
  ctx.globalCompositeOperation = "soft-light";
  ctx.globalAlpha = holo ? 0.55 : 1;
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, l, h);
  ctx.restore();
}

/**
 * Prépare une carte pour la toile : la carte de la graphiste, la gravure dans
 * sa fenêtre, le nom, la phrase, la rareté et le numéro, aux mêmes places que
 * sur la page (mise-en-page.ts). Renvoie la fonction qui la dessine, centrée
 * en (cx, cy), inclinée de `angle` (radians).
 */
export async function preparerCarte(ctx: CanvasRenderingContext2D, c: Carte, largeur: number) {
  const k = largeur / MODELE.largeur;
  const hauteur = MODELE.hauteur * k;
  const u = largeur / 100;
  const policeNom = (s: number) => `800 ${s}px ${TITRE}`;
  const policePhrase = (s: number) => `600 ${s}px ${TEXTE}`;
  const nom = ajusterNom(nomComplet(c), mesureToile(ctx, policeNom, NOM.espacement, k, true));
  const phrase = ajusterPhrase(fine(c.saveur), mesureToile(ctx, policePhrase, PHRASE.espacement, k, false));

  const [fond, masque, image] = await Promise.all([
    charger(RECTO).catch(() => null),
    charger(MASQUE).catch(() => null),
    gravure(c, FENETRE.l * k * 2, FENETRE.h * k * 2),
  ]);

  // La fenêtre : la gravure et son vernis, découpés à la forme de l'arche
  const fenetre = document.createElement("canvas");
  fenetre.width = Math.round(largeur);
  fenetre.height = Math.round(hauteur);
  const f = fenetre.getContext("2d")!;
  const [fx, fy, fl, fh] = [FENETRE.x * k, FENETRE.y * k, FENETRE.l * k, FENETRE.h * k];
  f.fillStyle = VERT;
  f.fillRect(fx, fy, fl, fh);
  if (image) f.drawImage(image, fx, fy, fl, fh);
  vernis(f, c, fx, fy, fl, fh, u);
  if (masque) {
    f.globalCompositeOperation = "destination-in";
    f.drawImage(masque, 0, 0, fenetre.width, fenetre.height);
  }

  const finition = finitionVisible(c);
  const ligne2 = `N° ${c.total}${finition ? ` · ${finition}` : ""}`;

  return (cx: number, cy: number, angle = 0) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.translate(-largeur / 2, -hauteur / 2);
    const forme = new Path2D();
    forme.roundRect(0, 0, largeur, hauteur, MODELE.rayon * k);

    // L'ombre d'une vraie carte posée (et le liseré d'or de la finition dorée)
    ctx.save();
    if (c.finition === "doree") {
      ctx.shadowColor = "rgba(255, 214, 150, 0.6)";
      ctx.shadowBlur = 6 * u;
      const lisere = new Path2D();
      lisere.roundRect(-1 * u, -1 * u, largeur + 2 * u, hauteur + 2 * u, MODELE.rayon * k + 1 * u);
      ctx.fillStyle = "rgba(92, 65, 21, 0.9)";
      ctx.fill(lisere);
      ctx.shadowColor = "transparent";
      const or = new Path2D();
      or.roundRect(-0.7 * u, -0.7 * u, largeur + 1.4 * u, hauteur + 1.4 * u, MODELE.rayon * k + 0.7 * u);
      ctx.fillStyle = "#d8b36a";
      ctx.fill(or);
    }
    ctx.shadowColor = "rgba(0, 0, 0, 0.5)";
    ctx.shadowBlur = 7 * u;
    ctx.shadowOffsetY = 3.2 * u;
    ctx.fillStyle = "#e2479f";
    ctx.fill(forme);
    ctx.restore();

    ctx.save();
    ctx.clip(forme);
    if (fond) ctx.drawImage(fond, 0, 0, largeur, hauteur);
    ctx.drawImage(fenetre, 0, 0, largeur, hauteur);
    pellicule(ctx, c, largeur, hauteur);

    // Les textes, crème, avec les deux mêmes ombres que sur la page (un halo,
    // puis une ombre courte) : un canvas n'en pose qu'une à la fois, on écrit deux fois
    for (const [couleur, flouOmbre, dy] of [
      ["rgba(96, 0, 56, 0.6)", 0.9 * u, 0],
      ["rgba(80, 0, 45, 0.7)", 0.3 * u, 0.15 * u],
    ] as const) {
      ctx.fillStyle = PAPIER;
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      ctx.shadowColor = couleur;
      ctx.shadowBlur = flouOmbre;
      ctx.shadowOffsetY = dy;

      // Le nom, centré sur les deux points
      const sN = nom.taille * k;
      const pasN = NOM.interligne * sN;
      let y = NOM.centre * k - (0.7 * sN + (nom.lignes.length - 1) * pasN) / 2 + 0.7 * sN;
      ctx.font = policeNom(sN);
      espacement(ctx, NOM.espacement * sN);
      for (const l of nom.lignes) {
        ctx.fillText(l.toUpperCase(), (NOM.x + NOM.l / 2) * k + (NOM.espacement * sN) / 2, y);
        y += pasN;
      }

      // La phrase
      const sP = phrase.taille * k;
      y = PHRASE.haut * k + 0.72 * sP;
      ctx.font = policePhrase(sP);
      espacement(ctx, PHRASE.espacement * sP);
      for (const l of phrase.lignes) {
        ctx.fillText(l, (PHRASE.x + PHRASE.l / 2) * k, y);
        y += PHRASE.interligne * sP;
      }

      // Entre les deux « ? » du bas : losanges et rareté, puis numéro et finition
      const s1 = PIED.taille1 * k;
      const s2 = PIED.taille2 * k;
      ctx.font = `600 ${s1}px ${TEXTE}`;
      espacement(ctx, 0.12 * s1);
      const rarete = c.rarete.nom.toUpperCase();
      const lt = ctx.measureText(rarete).width;
      const nb = c.rarete.niveau === 4 ? 4 : 3;
      const cote = 2.5 * u;
      const pas = cote * Math.SQRT2 + 0.9 * u - (cote * Math.SQRT2 - cote);
      const ll = (nb - 1) * pas + cote * Math.SQRT2;
      const total = ll + 1.3 * u + lt;
      let x = largeur / 2 - total / 2;
      const yl = PIED.ligne1 * k - 0.36 * s1;
      for (let i = 0; i < nb; i++) {
        ctx.save();
        ctx.translate(x + (cote * Math.SQRT2) / 2 + i * pas, yl);
        ctx.rotate(Math.PI / 4);
        if (i < c.rarete.niveau) ctx.fillRect(-cote / 2, -cote / 2, cote, cote);
        ctx.lineWidth = 0.35 * u;
        ctx.strokeStyle = PAPIER;
        ctx.strokeRect(-cote / 2 + 0.175 * u, -cote / 2 + 0.175 * u, cote - 0.35 * u, cote - 0.35 * u);
        ctx.restore();
      }
      ctx.textAlign = "left";
      ctx.fillText(rarete, x + ll + 1.3 * u, PIED.ligne1 * k);
      ctx.textAlign = "center";
      ctx.font = `600 ${s2}px ${TEXTE}`;
      espacement(ctx, 0.02 * s2);
      ctx.fillText(ligne2, largeur / 2, PIED.ligne2 * k);

      // La signature de la graphiste, dans la marge du bas
      const sC = CREDIT.taille * k;
      ctx.font = `600 ${sC}px ${TEXTE}`;
      espacement(ctx, 0.1 * sC);
      ctx.fillText(CREDIT.texte.toUpperCase(), largeur / 2 + 0.05 * sC, CREDIT.centre * k + 0.35 * sC);
      espacement(ctx, 0);
    }

    ctx.restore();
    ctx.restore();
  };
}
