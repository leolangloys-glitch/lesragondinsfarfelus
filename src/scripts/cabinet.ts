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

const TITRES = '650 1em "Fraunces Variable"';

/**
 * La police entière des titres, chargée après le premier affichage, prend le
 * relais de sa doublure : le petit morceau du premier écran
 * (PolicePremierEcran.astro) ou, derrière les rideaux de la pièce, les polices
 * de secours. Classe `titres-prets` sur <html> quand elle est là (rien ne
 * change si elle ne peut pas arriver) ; retenue sur l'appareil pour les pages
 * suivantes. Renvoie la fonction qui la demande tout de suite.
 */
let demanderTitres: (() => void) | undefined;
export function titresApresAffichage(): () => void {
  return (demanderTitres ??= installerTitres());
}
function installerTitres(): () => void {
  const racine = document.documentElement;
  const retenir = () => {
    try {
      if (document.fonts?.check(TITRES)) localStorage.setItem("ragondins-titres", "1");
    } catch {
      /* navigation privée : les pages suivantes reprendront le petit morceau */
    }
  };
  let demande = false;
  const charger = () => {
    if (demande) return;
    demande = true;
    if (!document.fonts?.load) return racine.classList.add("titres-prets");
    document.fonts.load(TITRES).then(
      () => {
        if (!document.fonts.check(TITRES)) return;
        racine.classList.add("titres-prets");
        retenir();
      },
      () => {},
    );
  };
  if (racine.classList.contains("titres-prets") || !racine.matches(".titres-differes, .rideaux-fermes")) {
    // la police entière est déjà employée : la retenir dès qu'elle est là
    document.fonts?.ready.then(retenir);
    return charger;
  }
  if (racine.classList.contains("rideaux-fermes")) {
    // Derrière les rideaux : dès que la page est affichée, pour être là à
    // leur ouverture
    try {
      new PerformanceObserver((liste, observateur) => {
        if (!liste.getEntries().length) return;
        observateur.disconnect();
        requestAnimationFrame(() => setTimeout(charger, 0));
      }).observe({ type: "paint", buffered: true });
    } catch {
      /* navigateur sans mesure des affichages */
    }
    setTimeout(charger, 2500);
  }
  // Ailleurs, au premier geste (toucher, clic, clavier, molette, défilement) :
  // le premier écran est déjà complet avec le petit morceau, et un relais
  // plus tôt redessinerait la page pendant ses apparitions en fondu
  for (const geste of ["pointerdown", "touchstart", "keydown", "wheel", "scroll"]) {
    addEventListener(geste, charger, { once: true, passive: true });
  }
  return charger;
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

  const mesurer = () => {
    largeur = canvas.clientWidth;
    hauteur = canvas.clientHeight;
    canvas.width = Math.round(largeur * ratio);
    canvas.height = Math.round(hauteur * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.imageSmoothingQuality = "high"; // grain modèle réduit sans crénelage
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

// Sur chaque page du cabinet (toutes passent par ce fichier)
if (typeof document !== "undefined") titresApresAffichage();
