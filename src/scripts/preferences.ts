// Réglages d'affichage du visiteur : « Réduire les animations » et
// « Contraste renforcé ». Ils s'ajoutent aux réglages de l'appareil
// (prefers-reduced-motion, prefers-contrast) et font exactement la même chose :
// - en CSS, chaque @media est recopié pour html[data-mouvement="reduit"] et
//   html[data-contraste="renforce"] (outils/preferences-css.mjs) ;
// - en JavaScript, tous les scripts demandent mouvementReduit().
// Le choix est gardé dans le navigateur (rien n'est envoyé). Un petit script
// dans le <head> (Base.astro) pose les attributs avant le premier affichage.

export type Reglage = "mouvement" | "contraste";

const REGLAGES: Record<Reglage, { cle: string; valeur: string; media: string }> = {
  mouvement: { cle: "ragondins-mouvement", valeur: "reduit", media: "(prefers-reduced-motion: reduce)" },
  contraste: { cle: "ragondins-contraste", valeur: "renforce", media: "(prefers-contrast: more)" },
};

/** Événement envoyé quand un réglage change (bouton du site ou réglage de l'appareil) */
export const EVENEMENT = "ragondins:preferences";

const requetes = new Map<Reglage, MediaQueryList>();
function requete(r: Reglage): MediaQueryList | null {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return null;
  if (!requetes.has(r)) {
    const q = window.matchMedia(REGLAGES[r].media);
    q.addEventListener?.("change", () => document.dispatchEvent(new CustomEvent(EVENEMENT, { detail: r })));
    requetes.set(r, q);
  }
  return requetes.get(r)!;
}

/** Le réglage de l'appareil est-il actif ? (on ne peut pas l'éteindre depuis le site) */
export const parAppareil = (r: Reglage) => Boolean(requete(r)?.matches);

/** Le bouton du site est-il allumé ? */
export const parSite = (r: Reglage) =>
  typeof document !== "undefined" && document.documentElement.dataset[r] === REGLAGES[r].valeur;

/** Le réglage s'applique-t-il (appareil ou site) ? */
export const actif = (r: Reglage) => parSite(r) || parAppareil(r);

/** Moins d'animations : réglage de l'appareil ou bouton du site. */
export const mouvementReduit = () => actif("mouvement");

/** Allume ou éteint le bouton du site, le retient et prévient les scripts. */
export function choisir(r: Reglage, allume: boolean) {
  const { cle, valeur } = REGLAGES[r];
  if (allume) document.documentElement.dataset[r] = valeur;
  else delete document.documentElement.dataset[r];
  try {
    if (allume) localStorage.setItem(cle, valeur);
    else localStorage.removeItem(cle);
  } catch {
    /* navigation privée : le choix vaut pour la page */
  }
  document.dispatchEvent(new CustomEvent(EVENEMENT, { detail: r }));
}

/** Appelle f à chaque changement (bouton du site ou réglage de l'appareil). */
export function surChangement(f: (r: Reglage) => void) {
  requete("mouvement");
  requete("contraste");
  const ecoute = (e: Event) => f((e as CustomEvent<Reglage>).detail);
  document.addEventListener(EVENEMENT, ecoute);
  return () => document.removeEventListener(EVENEMENT, ecoute);
}
