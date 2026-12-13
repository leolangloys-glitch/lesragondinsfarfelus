// Petits outils partagés par la pièce du cabinet et les six curiosités.
// La progression (« curiosités découvertes ») reste dans le navigateur du
// visiteur : rien n'est envoyé ni enregistré ailleurs.

import { CLE_DECOUVERTES, curiosites } from "../data/cabinet";
import { mouvementReduit, surChangement } from "./preferences";
// L'album « Ma collection » voyage avec ces outils (un seul fichier à
// télécharger pour toutes les pages du cabinet, pas un de plus)
export { lireAlbum, nombreCartes, obtenirCarte, vibrer } from "./collection";
export { partagerImage } from "./partage-image";

/** Moins d'animations : réglage de l'appareil ou bouton « Réduire les animations » du site */
export const moinsDAnimations = mouvementReduit;

export function decouvertes(): string[] {
  try {
    const brut = JSON.parse(localStorage.getItem(CLE_DECOUVERTES) || "[]");
    return Array.isArray(brut) ? brut.filter((s) => curiosites.some((c) => c.slug === s)) : [];
  } catch {
    return [];
  }
}

/** À appeler quand le visiteur a vécu une curiosité jusqu'au bout. */
export function marquerDecouverte(slug: string) {
  const liste = decouvertes();
  if (!liste.includes(slug)) {
    liste.push(slug);
    try {
      localStorage.setItem(CLE_DECOUVERTES, JSON.stringify(liste));
    } catch {
      /* navigation privée : tant pis, la progression n'est pas retenue */
    }
  }
  window.dispatchEvent(new CustomEvent("cabinet:decouverte", { detail: { slug, total: liste.length } }));
  const compteur = document.querySelector<HTMLElement>("[data-compteur-decouvertes]");
  if (compteur) compteur.textContent = String(liste.length);
}

// Police des titres chargée après le premier affichage (aussi sur les pages
// intérieures du site) : voir scripts/titres.ts
export { titresApresAffichage } from "./titres";
import { titresApresAffichage } from "./titres";

/** Compte un événement (seulement si la mesure d'audience est activée). */
export function compter(evenement: string) {
  const g = (window as unknown as { goatcounter?: { count?: (o: object) => void } }).goatcounter;
  g?.count?.({ path: evenement, event: true });
}

/** Mélange de Fisher-Yates (copie). */
export function melanger<T>(t: readonly T[]): T[] {
  const r = [...t];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

export const attendre = (ms: number) => new Promise<void>((ok) => setTimeout(ok, moinsDAnimations() ? Math.min(ms, 60) : ms));

/**
 * Attendre que le navigateur ait affiché la réponse au geste (bouton enfoncé,
 * « Accordage… ») avant un gros calcul : le geste paraît instantané, même sur
 * un petit téléphone. Au plus 250 ms d'attente si l'image ne vient pas.
 */
export const apresAffichage = () =>
  new Promise<void>((ok) => {
    requestAnimationFrame(() => setTimeout(ok, 0));
    setTimeout(ok, 250);
  });

/**
 * Poussière d'or qui flotte dans la lumière (canvas léger, s'arrête hors de
 * l'écran, absent avec « réduire les animations »).
 */
export function poussiereDOr(canvas: HTMLCanvasElement, densite = 0.00009) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  type Grain = { x: number; y: number; r: number; vx: number; vy: number; phase: number };
  let grains: Grain[] = [];
  let largeur = 0;
  let hauteur = 0;
  let visible = true;
  let boucle = 0;
  const ratio = Math.min(window.devicePixelRatio || 1, 2);

  // Un grain modèle, dessiné une seule fois avec son halo, puis recopié à la
  // taille de chaque grain : le même dessin qu'un disque avec `shadowBlur`
  // (le halo, qui ignore la transformation, vaut 6 × r pixels de l'écran
  // pour un disque de r × ratio pixels : il grandit avec le grain), sans
  // recalculer un flou par grain et par image (60 ms par image sur un
  // téléphone modeste, avant).
  const R_MODELE = 24;
  const flouModele = (6 * R_MODELE) / ratio;
  const demiModele = Math.ceil(R_MODELE + 1.6 * flouModele);
  const modele = document.createElement("canvas");
  modele.width = modele.height = demiModele * 2;
  const m = modele.getContext("2d");
  if (m) {
    m.fillStyle = "rgba(255, 231, 176, 0.55)";
    m.shadowColor = "rgba(255, 214, 140, 0.9)";
    m.shadowBlur = flouModele;
    m.arc(demiModele, demiModele, R_MODELE, 0, Math.PI * 2);
    m.fill();
  }

  const nouveauGrain = (): Grain => ({
    x: Math.random() * largeur,
    y: Math.random() * hauteur,
    r: 0.4 + Math.random() * 1.5,
    vx: (Math.random() - 0.5) * 0.12,
    vy: -0.05 - Math.random() * 0.18,
    phase: Math.random() * Math.PI * 2,
  });
  const mesurer = () => {
    const l = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (l === largeur && h === hauteur && grains.length) return;
    largeur = l;
    hauteur = h;
    canvas.width = Math.round(largeur * ratio);
    canvas.height = Math.round(hauteur * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.imageSmoothingQuality = "high"; // grain modèle réduit sans crénelage
    const n = Math.min(140, Math.round(largeur * hauteur * densite));
    // Les grains déjà en vol restent où ils sont (la poussière ne saute pas
    // quand la pièce change de hauteur) ; on en ajoute ou en retire seulement.
    grains = grains.filter((g) => g.x <= largeur + 4 && g.y <= hauteur + 4).slice(0, n);
    while (grains.length < n) grains.push(nouveauGrain());
  };
  // Quand la pièce change de taille (tiroir, réplique de l'horloge…), la toile
  // suit un peu après : jamais pendant l'image qui répond au geste du visiteur
  // (une toile de la hauteur de la pièce coûte cher à refaire). En attendant,
  // le navigateur étire l'ancienne image : invisible sur de la poussière.
  let minuteurTaille = 0;
  const mesurerPlusTard = () => {
    clearTimeout(minuteurTaille);
    minuteurTaille = window.setTimeout(mesurer, 180);
  };

  const image = (t: number) => {
    ctx.clearRect(0, 0, largeur, hauteur);
    for (const g of grains) {
      g.x += g.vx + Math.sin(t / 2400 + g.phase) * 0.08;
      g.y += g.vy;
      if (g.y < -4) {
        g.y = hauteur + 4;
        g.x = Math.random() * largeur;
      }
      const eclat = 0.35 + 0.65 * Math.abs(Math.sin(t / 900 + g.phase));
      const demi = (demiModele * g.r) / R_MODELE;
      ctx.globalAlpha = eclat;
      ctx.drawImage(modele, g.x - demi, g.y - demi, demi * 2, demi * 2);
    }
    ctx.globalAlpha = 1;
    boucle = visible && !document.hidden && !moinsDAnimations() ? requestAnimationFrame(image) : 0;
    if (!boucle && moinsDAnimations()) ctx.clearRect(0, 0, largeur, hauteur);
  };
  const relancer = () => {
    if (visible && !document.hidden && !boucle && !moinsDAnimations()) boucle = requestAnimationFrame(image);
  };

  mesurer();
  new ResizeObserver(mesurerPlusTard).observe(canvas);
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    relancer();
  }).observe(canvas);
  document.addEventListener("visibilitychange", relancer);
  // « Réduire les animations » allumé ou éteint pendant la visite
  surChangement(() => {
    if (moinsDAnimations()) {
      cancelAnimationFrame(boucle);
      boucle = 0;
      ctx.clearRect(0, 0, largeur, hauteur);
    } else relancer();
  });
}

// Sur chaque page du cabinet (toutes passent par ce fichier)
if (typeof document !== "undefined") titresApresAffichage();
