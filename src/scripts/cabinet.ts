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

  const mesurer = () => {
    largeur = canvas.clientWidth;
    hauteur = canvas.clientHeight;
    canvas.width = Math.round(largeur * ratio);
    canvas.height = Math.round(hauteur * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const n = Math.min(140, Math.round(largeur * hauteur * densite));
    grains = Array.from({ length: n }, () => ({
      x: Math.random() * largeur,
      y: Math.random() * hauteur,
      r: 0.4 + Math.random() * 1.5,
      vx: (Math.random() - 0.5) * 0.12,
      vy: -0.05 - Math.random() * 0.18,
      phase: Math.random() * Math.PI * 2,
    }));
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
      ctx.beginPath();
      ctx.fillStyle = `rgba(255, 231, 176, ${0.55 * eclat})`;
      ctx.shadowColor = "rgba(255, 214, 140, 0.9)";
      ctx.shadowBlur = 6 * g.r;
      ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
      ctx.fill();
    }
    boucle = visible && !document.hidden && !moinsDAnimations() ? requestAnimationFrame(image) : 0;
    if (!boucle && moinsDAnimations()) ctx.clearRect(0, 0, largeur, hauteur);
  };
  const relancer = () => {
    if (visible && !document.hidden && !boucle && !moinsDAnimations()) boucle = requestAnimationFrame(image);
  };

  mesurer();
  new ResizeObserver(mesurer).observe(canvas);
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
