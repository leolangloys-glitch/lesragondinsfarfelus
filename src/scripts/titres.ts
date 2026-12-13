// La police entière des titres (Fraunces, 118 Ko) après le premier affichage.
//
// Le premier écran d'une page s'écrit avec un petit morceau de cette police
// (seulement ses lettres, PolicePremierEcran.astro) : la page s'affiche plus
// vite sur un téléphone. Partagé par le cabinet (scripts/cabinet.ts) et les
// pages intérieures du site (EnTetePage.astro) ; un seul petit fichier.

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
        // Le relais (les titres se recomposent) attend que l'image en cours
        // soit affichée : jamais dans la réponse au geste qui l'a demandé.
        requestAnimationFrame(() =>
          setTimeout(() => {
            racine.classList.add("titres-prets");
            retenir();
          }, 0),
        );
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
