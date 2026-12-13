// Les sons du cabinet de curiosités : coupés par défaut, le visiteur les
// allume avec le bouton « Sons du cabinet » (choix gardé dans son navigateur,
// rien n'est envoyé). Ce petit fichier est le seul chargé par les pages : il
// retient le choix, prépare le son au premier geste du visiteur (les
// navigateurs l'exigent : jamais de son avant un clic, un toucher ou une
// touche) et ne charge le moteur des bruitages (cabinet-sons.ts, synthèse
// WebAudio, aucun fichier son) que lorsque les sons sont allumés.

export const CLE_SONS = "ragondins-sons";
/** Envoyé sur document quand le visiteur allume ou coupe les sons */
export const EVENEMENT_SONS = "ragondins:sons";

// Si le navigateur refuse de garder le choix (navigation privée stricte),
// il vaut pour la page.
let choixDeLaPage: boolean | null = null;

export function sonsActifs(): boolean {
  if (choixDeLaPage !== null) return choixDeLaPage;
  try {
    return localStorage.getItem(CLE_SONS) === "oui";
  } catch {
    return false;
  }
}

type Activation = { isActive: boolean; hasBeenActive: boolean };
type FenetreAudio = Window & { webkitAudioContext?: typeof AudioContext };

let ctx: AudioContext | null = null;
/** Le contexte audio, s'il existe (il n'est créé que pendant un geste du visiteur). */
export const contexte = () => ctx;
export const oublierContexte = () => {
  ctx = null;
};

/**
 * À appeler pendant un geste du visiteur : crée le contexte audio (ou le
 * réveille). En dehors d'un geste, ne fait rien.
 */
export function deverrouiller(): AudioContext | null {
  if (!sonsActifs() || document.hidden) return null;
  const activation = (navigator as Navigator & { userActivation?: Activation }).userActivation;
  if (activation && !activation.isActive) return ctx;
  try {
    if (!ctx || ctx.state === "closed") {
      const Contexte = window.AudioContext ?? (window as FenetreAudio).webkitAudioContext;
      if (!Contexte) return null;
      ctx = new Contexte({ latencyHint: "interactive" });
    }
    if (ctx.state !== "running") {
      void ctx.resume().catch(() => {});
      // iPhone : un son vide joué pendant le geste ouvre la sortie audio
      const source = ctx.createBufferSource();
      source.buffer = ctx.createBuffer(1, 1, 22050);
      source.connect(ctx.destination);
      source.start();
    }
  } catch {
    return null;
  }
  return ctx;
}

type Moteur = typeof import("./cabinet-sons");
let moteur: Promise<Moteur> | null = null;
const charger = () => (moteur ??= import("./cabinet-sons"));

const GESTES = ["pointerdown", "pointerup", "touchend", "keydown", "click"];
const OPTIONS = { capture: true, passive: true };
const surGeste = () => void deverrouiller();
let gestesEcoutes = false;
function ecouterGestes(oui: boolean) {
  if (oui === gestesEcoutes) return;
  gestesEcoutes = oui;
  for (const g of GESTES) {
    if (oui) addEventListener(g, surGeste, OPTIONS);
    else removeEventListener(g, surGeste, OPTIONS);
  }
}

/** Allume ou coupe les sons (bouton « Sons du cabinet », pendant le clic). */
export function choisirSons(oui: boolean) {
  choixDeLaPage = null;
  try {
    if (oui) localStorage.setItem(CLE_SONS, "oui");
    else localStorage.removeItem(CLE_SONS);
  } catch {
    choixDeLaPage = oui;
  }
  if (oui) {
    deverrouiller();
    ecouterGestes(true);
    // Le petit son de confirmation part juste après l'image qui suit le clic
    // (le bouton change d'abord d'aspect, puis l'audio se prépare)
    void charger()
      .then((m) => {
        m.demarrer();
        requestAnimationFrame(() => setTimeout(() => m.jouer("active"), 0));
      })
      .catch(() => {});
  } else {
    ecouterGestes(false);
    void moteur?.then((m) => m.arreter()).catch(() => {});
  }
  document.dispatchEvent(new CustomEvent(EVENEMENT_SONS, { detail: oui }));
}

/** Au chargement d'une page du cabinet : si les sons sont allumés, tout se prépare. */
export function preparerSons() {
  if (!sonsActifs()) return;
  ecouterGestes(true);
  void charger()
    .then((m) => m.demarrer())
    .catch(() => {});
}

// Pour un bruitage ponctuel depuis un autre script, ne pas importer ce fichier
// (il quitterait le script du bouton et coûterait un fichier de plus) :
// window.dispatchEvent(new CustomEvent("cabinet:son", { detail: "nom" })).
// Le moteur l'ignore si les sons sont coupés.
