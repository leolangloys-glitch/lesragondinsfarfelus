// Les cartes à collectionner (components/cabinet/carte/Carte.astro) : les
// remplir, les retourner (elles arrivent face cachée), faire glisser le reflet
// holographique avec la souris, et les dessiner dans l'image à partager.

import { NOMS_FINITIONS, type Carte } from "../data/cartes";
import { traceLune } from "../data/carte-du-jour";
import { CADRE, SYMBOLES, totalLu, traceSymbole, type IdSymbole } from "../components/cabinet/carte/symboles";
import { attendre, moinsDAnimations } from "./cabinet";
import { charger, espacement, lignes, TEXTE, TITRE } from "./cabinet-story";

const ENCRE = "#1b1714";
const VERT = "#083d3d";
const ROSE = "#ffa0cb";
const OR = "#c9a15f";
const PAPIER = "#fff6d8";
const ITALIQUE = '"Fraunces Italique", "Fraunces Variable", Georgia, serif';

export const urlGravure = (id: string) => `/cabinet/gravures/${id}.svg`;

/** « Finition holographique », ou « Gravure du cabinet » pour les cartes sans finition */
export const legendeCarte = (c: Carte) => (c.finition ? `Finition ${NOMS_FINITIONS[c.finition]}` : "Gravure du cabinet");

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
  const [ciel, pb] = await Promise.all([
    texteGravure(`ciel-${c.jour.ciel}`).catch(() => ""),
    texteGravure(`pb-${c.jour.pb}`).catch(() => ""),
  ]);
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

/** Remplit une carte (Carte.astro) avec ses données. */
export function remplirCarte(carte: HTMLElement, c: Carte) {
  const champ = <T extends Element = HTMLElement>(nom: string) => carte.querySelector<T>(`[data-c="${nom}"]`);
  const texte = (nom: string, t: string) => {
    const el = champ(nom);
    if (el) el.textContent = t;
  };
  texte("serie", c.serie);
  texte("numero", c.numero);
  texte("article", article(c));
  texte("nom", c.nom);
  texte("type1", c.type[0]);
  texte("type2", c.type[1]);
  texte("famille", c.nomFamille);
  texte("libelle-famille", c.libelleFamille);
  texte("saveur", fine(c.saveur));
  texte("pied", c.pied);
  texte("verso", c.verso);
  texte("rarete", c.rarete.nom);
  texte("legende", legendeCarte(c));
  texte("total", c.total);
  texte("total-lu", totalLu(c.total));
  champ("symbole-serie")!.innerHTML = traceSymbole(c.symboleSerie);
  champ("symbole-famille")!.innerHTML = traceSymbole(c.famille);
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
  champ("stats")!.replaceChildren(
    ...c.stats.map((s) => {
      const ligne = document.createElement("div");
      ligne.className = "lame__stat";
      const dt = document.createElement("dt");
      dt.textContent = s.nom;
      const dd = document.createElement("dd");
      const points = document.createElement("span");
      points.className = "lame__points";
      points.setAttribute("aria-hidden", "true");
      for (let i = 0; i < 5; i++) {
        const p = document.createElement("i");
        if (i < s.note) p.className = "plein";
        points.append(p);
      }
      const note = document.createElement("span");
      note.className = "sr-only";
      note.textContent = `${s.note} sur 5`;
      dd.append(points, note);
      ligne.append(dt, dd);
      return ligne;
    }),
  );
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

export const chargerPolicesCarte = () =>
  Promise.all([
    document.fonts.load(`600 60px ${TITRE}`),
    document.fonts.load(`italic 400 30px ${ITALIQUE}`),
    document.fonts.load(`500 30px ${TEXTE}`),
    document.fonts.load(`700 30px ${TEXTE}`),
  ]).catch(() => {});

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

/** Un mot posé avec sa police et sa couleur. */
type Mot = { t: string; police: string; couleur: string; colle?: boolean };

/** Coupe une suite de mots (polices mêlées) en lignes de largeur max. */
function couper(ctx: CanvasRenderingContext2D, mots: Mot[], max: number) {
  const res: Mot[][] = [[]];
  let w = 0;
  for (const m of mots) {
    ctx.font = m.police;
    const espace = res.at(-1)!.length && !m.colle ? ctx.measureText(" ").width : 0;
    const lm = ctx.measureText(m.t).width;
    if (w + espace + lm > max && res.at(-1)!.length) {
      res.push([m]);
      w = lm;
    } else {
      res.at(-1)!.push(m);
      w += espace + lm;
    }
  }
  return res;
}

function poserLigne(ctx: CanvasRenderingContext2D, ligne: Mot[], x: number, y: number) {
  for (const [i, m] of ligne.entries()) {
    ctx.font = m.police;
    if (i && !m.colle) x += ctx.measureText(" ").width;
    ctx.fillStyle = m.couleur;
    ctx.fillText(m.t, x, y);
    x += ctx.measureText(m.t).width;
  }
}

function symbole(ctx: CanvasRenderingContext2D, id: IdSymbole, x: number, y: number, taille: number, couleur: string) {
  const s: { d: string; plein?: string } = SYMBOLES[id];
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(taille / 24, taille / 24);
  ctx.strokeStyle = couleur;
  ctx.fillStyle = couleur;
  ctx.lineWidth = 1.9;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke(new Path2D(s.d));
  if (s.plein) ctx.fill(new Path2D(s.plein));
  ctx.restore();
}

/** Le grain du papier (un carré de bruit, répété). */
let grain: CanvasPattern | null = null;
function motifGrain(ctx: CanvasRenderingContext2D) {
  if (grain) return grain;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const img = g.createImageData(128, 128);
  for (let i = 0; i < img.data.length; i += 4) {
    img.data[i] = 82;
    img.data[i + 1] = 64;
    img.data[i + 2] = 36;
    img.data[i + 3] = Math.random() * 46;
  }
  g.putImageData(img, 0, 0);
  grain = ctx.createPattern(c, "repeat");
  return grain;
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
    ctx.globalCompositeOperation = "source-over";
    ctx.lineWidth = 1.3 * u;
    ctx.strokeStyle = ENCRE;
    ctx.strokeRect(x, y, l, h);
    ctx.lineWidth = 1 * u;
    ctx.strokeStyle = OR;
    ctx.strokeRect(x + 0.5 * u, y + 0.5 * u, l - u, h - u);
  }
  ctx.restore();
}

/** Ligne de base d'un texte de taille f (hauteur de ligne lh) posé à partir de y. */
const base = (y: number, f: number, lh: number) => y + f * (lh / 2 + 0.365);

/**
 * Prépare une carte pour la toile : mise en page (mêmes mesures que Carte.astro,
 * en % de la largeur), gravure chargée. Renvoie la fonction qui la dessine,
 * centrée en (cx, cy), inclinée de `angle` (radians).
 */
export async function preparerCarte(ctx: CanvasRenderingContext2D, c: Carte, largeur: number) {
  const u = largeur / 100;
  const hauteur = 140 * u;
  const x0 = 7.6 * u;
  const lc = largeur - 15.2 * u;

  // Le nom, coupé et équilibré dans le bandeau (l'article plus petit, en rose)
  const fNom = 8.4 * u;
  const policeNom = `600 ${fNom}px ${TITRE}`;
  const motsNom: Mot[] = [
    { t: c.article, police: `600 ${fNom * 0.6}px ${TITRE}`, couleur: ROSE },
    ...c.nom.split(" ").map((t, i) => ({ t, police: policeNom, couleur: PAPIER, colle: i === 0 && c.article.endsWith("'") })),
  ];
  const maxNom = lc - 16.8 * u;
  let lignesNom = couper(ctx, motsNom, maxNom);
  for (let w = maxNom - 2 * u; lignesNom.length > 1 && w > maxNom * 0.5; w -= 2 * u) {
    const essai = couper(ctx, motsNom, w);
    if (essai.length > lignesNom.length) break;
    lignesNom = essai;
  }
  const hBandeau = Math.max(13.6 * u, 4.5 * u + lignesNom.length * fNom);

  // La phrase en italique
  const fSaveur = 4.25 * u;
  ctx.font = `italic 400 ${fSaveur}px ${ITALIQUE}`;
  const lignesSaveur = lignes(ctx, fine(c.saveur), lc);

  const yHaut = 7 * u;
  const yBandeau = yHaut + 3.6 * u + 1.8 * u;
  const yType = yBandeau + hBandeau + 2.1 * u;
  const yFenetre = yType + 3.81 * u + 1.8 * u;
  const hStat = 5.33 * u;
  const hBas =
    1.6 * u + 3.18 * u + 2 * u + 3 * hStat + 2 * 0.6 * u + 2.2 * u + 0.3 * u + 1.9 * u + lignesSaveur.length * fSaveur * 1.26 + 2 * u + 2 * 3.12 * u + 6.4 * u;
  const hFenetre = hauteur - yFenetre - hBas;
  const image = await gravure(c, lc * 2, hFenetre * 2);

  return (cx: number, cy: number, angle = 0) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.translate(-largeur / 2, -hauteur / 2);
    const forme = new Path2D();
    forme.roundRect(0, 0, largeur, hauteur, 4.6 * u);

    // L'ombre d'une vraie carte posée
    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.5)";
    ctx.shadowBlur = 7 * u;
    ctx.shadowOffsetY = 3.2 * u;
    ctx.fillStyle = PAPIER;
    ctx.fill(forme);
    ctx.shadowColor = "rgba(0, 0, 0, 0.35)";
    ctx.shadowBlur = 0.6 * u;
    ctx.shadowOffsetY = 0.3 * u;
    ctx.fill(forme);
    ctx.restore();

    ctx.save();
    ctx.clip(forme);
    const doree = c.finition === "doree";
    if (doree) {
      // Le papier doré (mêmes teintes que la feuille de style)
      const or = ctx.createLinearGradient(0, 0, largeur, hauteur * 0.7);
      (
        [
          [0, "#f6e3a8"],
          [0.28, "#e5c47f"],
          [0.46, "#fbefc4"],
          [0.64, "#dcb56e"],
          [1, "#f3dc9c"],
        ] as [number, string][]
      ).forEach(([o, col]) => or.addColorStop(o, col));
      ctx.fillStyle = or;
      ctx.fillRect(0, 0, largeur, hauteur);
    }
    ctx.fillStyle = motifGrain(ctx) ?? "transparent";
    ctx.fillRect(0, 0, largeur, hauteur);

    // Le cadre imprimé
    ctx.save();
    ctx.scale(largeur / 500, largeur / 500);
    ctx.strokeStyle = doree ? "#5c4115" : ENCRE;
    ctx.fillStyle = doree ? "#5c4115" : ENCRE;
    ctx.lineWidth = 4.4;
    ctx.stroke(new Path2D(CADRE.gros));
    ctx.lineWidth = 1.3;
    ctx.stroke(new Path2D(CADRE.fin));
    for (const [x, y] of CADRE.points) {
      ctx.beginPath();
      ctx.arc(x, y, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "left";

    // Le haut : la série et le numéro
    const fHaut = 3 * u;
    const bh = base(yHaut, fHaut, 1.2);
    symbole(ctx, c.symboleSerie, x0, yHaut + 1.8 * u - 2.1 * u, 4.2 * u, VERT);
    ctx.font = `600 ${fHaut}px ${TEXTE}`;
    ctx.fillStyle = ENCRE;
    espacement(ctx, fHaut * 0.14);
    ctx.fillText(c.serie.toUpperCase(), x0 + 5.4 * u, bh);
    ctx.textAlign = "right";
    ctx.fillText(`N° ${c.numero}`, x0 + lc + fHaut * 0.14, bh);
    ctx.textAlign = "left";

    // Le bandeau du nom : aplat vert, reflet, filet noir mal repéré
    ctx.fillStyle = VERT;
    ctx.fillRect(x0, yBandeau, lc, hBandeau);
    espacement(ctx, -0.012 * fNom);
    const hautNom = yBandeau + (hBandeau - lignesNom.length * fNom) / 2;
    lignesNom.forEach((ligne, i) => poserLigne(ctx, ligne, x0 + 3.4 * u, base(hautNom + i * fNom, fNom, 1)));
    espacement(ctx, 0);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x0, yBandeau, lc, hBandeau);
    ctx.clip();
    ctx.globalCompositeOperation = "soft-light";
    ctx.globalAlpha = 0.45;
    const irise = ctx.createLinearGradient(x0, yBandeau + hBandeau, x0 + lc * 0.9, yBandeau - hBandeau);
    (
      [
        [0.12, "rgba(255,160,203,0)"],
        [0.24, "rgba(255,160,203,0.75)"],
        [0.32, "rgba(170,255,226,0.7)"],
        [0.4, "rgba(201,182,255,0.7)"],
        [0.47, "rgba(255,246,216,0.8)"],
        [0.58, "rgba(255,160,203,0)"],
      ] as [number, string][]
    ).forEach(([o, col]) => irise.addColorStop(o, col));
    ctx.fillStyle = irise;
    ctx.fillRect(x0, yBandeau, lc, hBandeau);
    ctx.strokeStyle = "rgba(255,255,255,0.38)";
    ctx.lineWidth = 0.2 * u;
    for (let x = x0 - hBandeau; x < x0 + lc; x += 1.5 * u) {
      ctx.beginPath();
      ctx.moveTo(x, yBandeau + hBandeau);
      ctx.lineTo(x + hBandeau * 0.49, yBandeau);
      ctx.stroke();
    }
    ctx.restore();
    ctx.strokeStyle = ENCRE;
    ctx.lineWidth = 0.5 * u;
    ctx.strokeRect(x0 + 0.57 * u, yBandeau + 0.47 * u, lc - 0.5 * u, hBandeau - 0.5 * u);
    // La pastille de la famille
    const px = x0 + lc - 2.4 * u - 4.7 * u;
    const py = yBandeau + hBandeau / 2;
    ctx.save();
    ctx.beginPath();
    ctx.arc(px, py, 4.7 * u, 0, Math.PI * 2);
    ctx.fillStyle = PAPIER;
    ctx.fill();
    ctx.clip();
    ctx.beginPath();
    ctx.arc(px + 0.45 * u, py + 0.35 * u, 4.7 * u, 0, Math.PI * 2);
    ctx.fillStyle = ROSE;
    ctx.fill();
    ctx.restore();
    ctx.beginPath();
    ctx.arc(px, py, 4.7 * u + 0.275 * u, 0, Math.PI * 2);
    ctx.lineWidth = 0.55 * u;
    ctx.strokeStyle = ENCRE;
    ctx.stroke();
    symbole(ctx, c.famille, px - 3.1 * u, py - 3.1 * u, 6.2 * u, ENCRE);

    // La ligne de type
    const fType = 3.05 * u;
    const bt = base(yType, fType, 1.25);
    espacement(ctx, fType * 0.1);
    ctx.font = `700 ${fType}px ${TEXTE}`;
    ctx.fillStyle = VERT;
    const t1 = c.type[0].toUpperCase();
    ctx.fillText(t1, x0, bt);
    let x = x0 + ctx.measureText(t1).width;
    ctx.font = `500 ${fType}px ${TEXTE}`;
    ctx.fillStyle = ENCRE;
    ctx.fillText(` — ${c.type[1].toUpperCase()}`, x, bt);

    // La gravure
    ctx.fillStyle = VERT;
    ctx.fillRect(x0, yFenetre, lc, hFenetre);
    if (image) ctx.drawImage(image, x0, yFenetre, lc, hFenetre);
    vernis(ctx, c, x0, yFenetre, lc, hFenetre, u);
    ctx.lineWidth = 0.7 * u;
    ctx.strokeStyle = ENCRE;
    ctx.strokeRect(x0 - 0.35 * u, yFenetre - 0.35 * u, lc + 0.7 * u, hFenetre + 0.7 * u);

    // La légende
    let y = yFenetre + hFenetre + 1.6 * u;
    const fLeg = 2.65 * u;
    espacement(ctx, fLeg * 0.04);
    ctx.font = `italic 500 ${fLeg}px ${TEXTE}`;
    ctx.fillText(legendeCarte(c), x0, base(y, fLeg, 1.2));
    ctx.font = `500 ${fLeg}px ${TEXTE}`;
    ctx.textAlign = "right";
    ctx.fillText(`${c.libelleFamille} : ${c.nomFamille}`, x0 + lc, base(y, fLeg, 1.2));
    ctx.textAlign = "left";
    espacement(ctx, 0);
    y += 3.18 * u + 2 * u;

    // Les statistiques
    const fStat = 4.1 * u;
    const rPoint = 1.55 * u;
    const debutPoints = x0 + lc - 5 * 3.1 * u - 4 * u;
    for (const s of c.stats) {
      const bs = base(y, fStat, 1.3);
      ctx.font = `500 ${fStat}px ${TEXTE}`;
      ctx.fillStyle = ENCRE;
      ctx.fillText(s.nom, x0, bs);
      const fin = x0 + ctx.measureText(s.nom).width + 1.4 * u;
      ctx.globalAlpha = 0.6;
      for (let px2 = fin + 0.65 * u; px2 < debutPoints - 1.6 * u - 0.3 * u; px2 += 1.3 * u) {
        ctx.beginPath();
        ctx.arc(px2, bs - 0.3 * u, 0.28 * u, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      for (let i = 0; i < 5; i++) {
        const cx2 = debutPoints + i * 4.1 * u + rPoint;
        const cy2 = bs - rPoint;
        ctx.beginPath();
        ctx.arc(cx2, cy2, rPoint - 0.225 * u, 0, Math.PI * 2);
        if (i < s.note) {
          ctx.fillStyle = VERT;
          ctx.fill();
        }
        ctx.lineWidth = 0.45 * u;
        ctx.strokeStyle = ENCRE;
        ctx.stroke();
      }
      y += hStat + 0.6 * u;
    }

    // La phrase en italique, sous un filet
    y += 2.2 * u - 0.6 * u;
    ctx.fillStyle = ENCRE;
    ctx.fillRect(x0, y, lc, 0.3 * u);
    y += 0.3 * u + 1.9 * u;
    ctx.font = `italic 400 ${fSaveur}px ${ITALIQUE}`;
    ctx.fillStyle = VERT;
    for (const l of lignesSaveur) {
      ctx.fillText(l, x0, base(y, fSaveur, 1.26));
      y += fSaveur * 1.26;
    }

    // Le pied : dates et site, rareté, numéro
    const fPied = 2.6 * u;
    const bp = base(hauteur - 6.4 * u - 3.12 * u, fPied, 1.2);
    ctx.font = `500 ${fPied}px ${TEXTE}`;
    ctx.fillStyle = ENCRE;
    espacement(ctx, fPied * 0.03);
    ctx.fillText(c.pied, x0, bp - 3.12 * u);
    ctx.fillText("lesragondinsfarfelus.com", x0, bp);
    ctx.textAlign = "right";
    ctx.font = `600 ${fPied}px ${TEXTE}`;
    espacement(ctx, fPied * 0.04);
    ctx.fillText(c.total, x0 + lc, bp);
    x = x0 + lc - ctx.measureText(c.total).width - 1.1 * u;
    ctx.font = `700 ${fPied}px ${TEXTE}`;
    espacement(ctx, fPied * 0.1);
    const rarete = c.rarete.nom.toUpperCase();
    ctx.fillText(rarete, x, bp);
    x -= ctx.measureText(rarete).width + 1.1 * u + 0.4 * u;
    espacement(ctx, 0);
    ctx.textAlign = "left";
    const nbLosanges = c.rarete.niveau === 4 ? 4 : 3;
    for (let i = nbLosanges - 1; i >= 0; i--) {
      const lx = x - 1.25 * u - (nbLosanges - 1 - i) * 4.4 * u;
      const ly = bp - 0.95 * u;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(Math.PI / 4);
      if (i < c.rarete.niveau) {
        ctx.fillStyle = doree ? "#7a5418" : OR;
        ctx.fillRect(-1.25 * u, -1.25 * u, 2.5 * u, 2.5 * u);
      }
      ctx.lineWidth = 0.4 * u;
      ctx.strokeStyle = ENCRE;
      ctx.strokeRect(-1.05 * u, -1.05 * u, 2.1 * u, 2.1 * u);
      ctx.restore();
    }

    ctx.restore();
    ctx.restore();
  };
}
