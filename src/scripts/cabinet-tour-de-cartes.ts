// Le tour de cartes (vitrine VI du cabinet). La page ne lit jamais la
// position du doigt : aucun écouteur sur les cartes. On avance avec le bouton
// (l'autre main), ou avec Entrée quand on garde le curseur sur sa carte.

import { attendre, compter, marquerDecouverte, moinsDAnimations, partagerImage } from "./cabinet";
import { carteTour } from "../data/cartes-secretes";
import { idCarteSecrete } from "../data/collection";
import { obtenirCarte, vibrer } from "./collection";
import {
  PREMIERE,
  faceCarte,
  libelleCarte,
  nomCarte,
  nouvellePartie,
  type Partie,
} from "../data/tour-de-cartes";

const SLUG = "tour-de-cartes";
const CLE_PARTIES = "ragondins-tour-de-cartes";
const NB_ETAPES = 6;

const NOMBRES = ["", "une", "deux", "trois", "quatre", "cinq", "six"];
const NOMBRES_TITRE = ["", "Une", "Deux", "Trois", "Quatre", "Cinq", "Six"];

/** Les petites phrases pendant les retraits (une par vague) */
const RETRAITS = [
  "Pas celles-là. Votre doigt n'est sur aucune d'elles&nbsp;: vérifiez.",
  "Elles ne vous manqueront pas. La vôtre est toujours là, n'est-ce pas&nbsp;?",
  "Toujours pas la vôtre. Je ne regarde pas, promis.",
  "Les dernières s'en vont. Gardez bien le doigt posé.",
];

const lirePartiesJouees = () => {
  try {
    return Number(localStorage.getItem(CLE_PARTIES)) || 0;
  } catch {
    return 0;
  }
};
const noterPartie = () => {
  try {
    localStorage.setItem(CLE_PARTIES, String(lirePartiesJouees() + 1));
  } catch {
    /* navigation privée : tant pis */
  }
};

/** « Avancez de 3 cartes », « Avancez d'une carte » */
const avancez = (n: number) => (n === 1 ? "Avancez d'une seule carte" : `Avancez de <span class="tc__nombre">${n}</span> cartes`);
const liste = (noms: string[]) => (noms.length < 2 ? noms.join("") : `${noms.slice(0, -1).join(", ")} et ${noms[noms.length - 1]}`);

export function tourDeCartes(racine: HTMLElement) {
  const q = <T extends Element = HTMLElement>(s: string) => racine.querySelector<T>(s)!;
  const plateau = q("[data-plateau]");
  const places = [...racine.querySelectorAll<HTMLElement>("[data-place]")];
  const etape = q("[data-etape]");
  const titre = q("[data-titre]");
  const texte = q("[data-texte]");
  const annonce = q("[data-annonce]");
  const astuce = q("[data-astuce]");
  const bouton = q<HTMLButtonElement>("[data-bouton]");
  const recommencer = q<HTMLButtonElement>("[data-recommencer]");
  const bilan = q("[data-bilan]");
  const statut = q("[data-statut]");
  const enveloppe = q("[data-enveloppe]");
  const facePrediction = q("[data-prediction]");

  if (new URLSearchParams(location.search).has("defi")) q("[data-ami]").hidden = false;

  // Une nouvelle donne dès la deuxième partie (la première : le 7 de cœur)
  let partie: Partie = lirePartiesJouees() > 0 ? nouvellePartie() : PREMIERE;
  let premiere = partie === PREMIERE;

  let minuteurDonne = 0;
  const distribuer = (p: Partie, anime: boolean) => {
    places.forEach((place, i) => {
      place.classList.remove("tc-place--retrait", "tc-place--vide", "tc-place--elue");
      place.querySelector("[data-face]")!.innerHTML = faceCarte(p.cartes[i]);
      place.querySelector("[data-nom]")!.textContent = libelleCarte(p.cartes[i]);
    });
    if (anime && !moinsDAnimations()) {
      racine.classList.remove("tc--donne");
      void racine.offsetWidth;
      racine.classList.add("tc--donne");
      // (le minuteur d'une donne précédente ne coupe pas celle-ci)
      clearTimeout(minuteurDonne);
      minuteurDonne = window.setTimeout(() => racine.classList.remove("tc--donne"), 1600);
    }
  };
  if (partie !== PREMIERE) distribuer(partie, false);

  const fermerEnveloppe = () => {
    enveloppe.classList.remove("tc-env--ouverte", "tc-env--sortie", "tc-env--retournee");
    enveloppe.querySelectorAll(".tc-eclat").forEach((e) => e.remove());
    facePrediction.innerHTML = "";
  };

  /** Le texte d'un morceau de HTML (pour les lecteurs d'écran) */
  const brut = (html: string) => {
    const d = document.createElement("div");
    d.innerHTML = html;
    return (d.textContent ?? "").replace(/\s+/g, " ").trim();
  };
  const afficher = (o: { etape?: string; titre: string; texte: string; annonce?: string; bouton?: string | null }) => {
    etape.textContent = o.etape ?? "";
    titre.innerHTML = o.titre;
    texte.innerHTML = o.texte;
    // Lecteurs d'écran : chaque nouvelle consigne est lue (le focus reste sur
    // le bouton), précédée de ce qui vient de se passer
    annonce.textContent = [o.annonce, o.etape, brut(o.titre), brut(o.texte)]
      .filter(Boolean)
      .map((t) => (/[.!?:…]$/.test(t!) ? t : `${t}.`))
      .join(" ");
    // aria-disabled plutôt que disabled : le bouton garde le focus du clavier
    if (o.bouton === null) {
      bouton.setAttribute("aria-disabled", "true");
    } else if (o.bouton) {
      bouton.textContent = o.bouton;
      bouton.removeAttribute("aria-disabled");
    }
  };

  // ----- Le bouton : un toucher de l'autre main suffit -----
  // (sur téléphone, le second doigt ne produit pas toujours de « click » :
  // on écoute aussi la fin de l'appui sur le bouton lui-même)
  let suite: (() => void) | null = null;
  let enJeu = false;
  let derniereAction = -1e4;
  let dernierAppui = -1e4;
  let appuiCommence = false;
  const enAttente = () => bouton.getAttribute("aria-disabled") === "true";
  const avancer = () => {
    if (enAttente() || !suite) return;
    // un double appui trop rapide ne saute pas d'étape
    if (performance.now() - derniereAction < 550) return;
    derniereAction = performance.now();
    const s = suite;
    suite = null;
    s();
  };
  /** Le bouton principal : « Commencer le tour », puis chaque étape */
  const agir = () => {
    if (bouton.hidden || enAttente()) return;
    if (suite) return avancer();
    if (enJeu) return;
    derniereAction = performance.now();
    compter(`cabinet-${SLUG}-partie`);
    void jouer();
  };
  bouton.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse") appuiCommence = true;
  });
  bouton.addEventListener("pointerup", (e) => {
    if (e.pointerType === "mouse" || !appuiCommence) return;
    appuiCommence = false;
    dernierAppui = performance.now();
    agir();
  });
  bouton.addEventListener("pointercancel", () => (appuiCommence = false));
  // Au doigt, la page a déjà agi au lever du doigt (pointerup ci-dessus). Le
  // navigateur enverrait ensuite un « click » au même endroit, mais la page a
  // pu bouger entre-temps (consigne plus courte, bouton qui s'efface) : ce
  // clic tomberait sur ce qui est maintenant sous le doigt (« Vitrine
  // suivante », « Retour au cabinet »…). On l'annule. (Un toucher qui fait
  // défiler la page n'est pas annulable : rien ne change pour lui.)
  bouton.addEventListener("touchend", (e) => {
    if (e.cancelable) e.preventDefault();
  });
  bouton.addEventListener("click", () => {
    if (performance.now() - dernierAppui < 900) return;
    agir();
  });
  const attendreBouton = () =>
    new Promise<void>((ok) => {
      suite = ok;
    });

  // Au clavier (curseur posé sur la carte) : Entrée, Espace ou flèche droite
  document.addEventListener("keydown", (e) => {
    if (!racine.classList.contains("tc--en-cours")) return;
    const cible = e.target as HTMLElement;
    if (cible.closest("button, a, input, textarea, select")) return;
    if (e.key === "Enter" || e.key === " " || e.key === "ArrowRight") {
      e.preventDefault();
      avancer();
    }
  });

  // ----- Les retraits -----
  // (s'arrête si la partie a été recommencée entre-temps : sinon, une seconde
  // après « Recommencer », des cartes de la nouvelle partie s'envolaient)
  const retirer = async (vague: number[], encore: () => boolean) => {
    for (const i of vague) {
      if (!encore()) return;
      places[i].classList.add("tc-place--retrait");
      await attendre(380);
    }
    await attendre(520);
    if (!encore()) return;
    for (const i of vague) {
      places[i].classList.remove("tc-place--retrait");
      places[i].classList.add("tc-place--vide");
      places[i].querySelector("[data-nom]")!.textContent = "place vide";
    }
  };

  // ----- La révélation -----
  const eclats = () => {
    if (moinsDAnimations()) return;
    for (let k = 0; k < 12; k++) {
      const e = document.createElement("span");
      e.className = "tc-eclat";
      const a = (k / 12) * Math.PI * 2 + Math.random() * 0.4;
      const d = 55 + Math.random() * 45;
      e.style.setProperty("--dx", `${Math.cos(a) * d}px`);
      e.style.setProperty("--dy", `${Math.sin(a) * d}px`);
      enveloppe.querySelector(".tc-env__corps")!.append(e);
    }
  };

  const reveler = async (encore: () => boolean) => {
    const p = partie;
    racine.classList.remove("tc--en-cours");
    racine.classList.add("tc--revele");
    recommencer.hidden = true;
    astuce.hidden = true;
    // Le bouton garde sa place, invisible et inactif, jusqu'au bilan : rien ne
    // remonte sous le doigt si l'on appuie deux fois (sinon « Retour au
    // cabinet » pouvait venir se placer là où était le bouton)
    bouton.setAttribute("aria-disabled", "true");
    bouton.classList.add("tc__bouton--reserve");
    afficher({ etape: "La prédiction", titre: "Ouverture de l'enveloppe…", texte: "" });
    enveloppe.scrollIntoView({ block: "center", behavior: moinsDAnimations() ? "auto" : "smooth" });
    facePrediction.innerHTML = faceCarte(p.prediction);
    await attendre(450);
    if (!encore()) return;
    enveloppe.classList.add("tc-env--ouverte");
    await attendre(950);
    if (!encore()) return;
    enveloppe.classList.add("tc-env--sortie");
    await attendre(700);
    if (!encore()) return;
    enveloppe.classList.add("tc-env--retournee");
    await attendre(320);
    if (!encore()) return;
    eclats();
    vibrer([30, 50, 30]);
    await attendre(380);
    if (!encore()) return;

    const nom = nomCarte(p.prediction);
    const Nom = nom.charAt(0).toUpperCase() + nom.slice(1);
    titre.classList.add("tc__titre--revele");
    afficher({
      etape: "La prédiction",
      titre: `${Nom}.`,
      texte: premiere
        ? "Celui-là même qui est sous votre doigt. Petit clin d'œil&nbsp;: 7 DE COEUR, c'est aussi le nom de l'association qui organise le festival. Une coïncidence&nbsp;? Chez les Ragondins Farfelus, il n'y en a jamais."
        : `Exactement la carte qui est sous votre doigt. Encore un doute&nbsp;? Rejouez&nbsp;: nouvelle donne, nouvelle prédiction.`,
      annonce: `L'enveloppe est ouverte\u00a0: la prédiction est ${nom}, la carte qui restait sous votre doigt.`,
    });
    bouton.hidden = true;
    bouton.classList.remove("tc__bouton--reserve");
    bouton.removeAttribute("aria-disabled");
    bilan.hidden = false;
    titre.focus({ preventScroll: true });
    noterPartie();
    obtenirCarte(idCarteSecrete("sept-de-coeur"), carteTour(), true);
    marquerDecouverte(SLUG);
    compter(`cabinet-${SLUG}-fini`);
  };

  // ----- Le déroulé -----
  let jeton = 0;
  const jouer = async () => {
    const moi = ++jeton;
    const encore = () => moi === jeton;
    const p = partie;
    enJeu = true;
    racine.classList.add("tc--en-cours");
    recommencer.hidden = false;
    astuce.hidden = false;
    plateau.scrollIntoView({ block: "start", behavior: moinsDAnimations() ? "auto" : "smooth" });

    afficher({
      etape: `Étape 1 sur ${NB_ETAPES}`,
      titre: "Posez le doigt",
      texte:
        "Sur la carte de votre choix, n'importe laquelle. Ne la quittez plus&nbsp;: à partir de maintenant, ce doigt, c'est vous.",
      bouton: "J'y suis",
    });
    bouton.focus({ preventScroll: true });
    await attendreBouton();
    if (!encore()) return;

    afficher({
      etape: `Étape 2 sur ${NB_ETAPES}`,
      titre: "Promenez-vous",
      texte:
        "D'autant de cartes que la valeur de la vôtre (l'as vaut 1), une à la fois, sans diagonale. Les demi-tours sont permis.",
      bouton: "C'est fait",
    });
    await attendreBouton();
    if (!encore()) return;

    for (let v = 0; v < p.vagues.length; v++) {
      const vague = p.vagues[v];
      const derniere = v === p.vagues.length - 1;
      afficher({
        etape: `Étape ${3 + v} sur ${NB_ETAPES}`,
        titre: derniere ? `Je retire les ${NOMBRES[vague.length]} dernières` : `Je retire ${NOMBRES[vague.length]} cartes`,
        texte: RETRAITS[v],
        annonce: `Je retire ${liste(vague.map((i) => nomCarte(p.cartes[i])))}.`,
        bouton: null,
      });
      await retirer(vague, encore);
      if (!encore()) return;
      if (derniere) {
        places[p.derniere].classList.add("tc-place--elue");
        afficher({
          etape: `Étape ${NB_ETAPES} sur ${NB_ETAPES}`,
          titre: "Il n'en reste qu'une",
          texte: "Celle qui est sous votre doigt. Vous pouvez le lever&nbsp;: c'est l'heure de vérité.",
          annonce: `Il ne reste qu'une carte\u00a0: ${nomCarte(p.cartes[p.derniere])}.`,
          bouton: "Ouvrir la prédiction",
        });
      } else {
        afficher({
          etape: `Étape ${3 + v} sur ${NB_ETAPES}`,
          titre: avancez(p.pas[v]),
          texte:
            v === 0
              ? "Même règle, sur les cartes qui restent&nbsp;: les places vides ne comptent plus, on ne saute pas par-dessus."
              : p.pas[v] === 1
                ? "Vers une carte voisine, dans la direction de votre choix. Jamais en diagonale."
                : "Une carte à la fois, sur les cartes qui restent, sans diagonale. Demi-tours permis.",
          bouton: "C'est fait",
        });
      }
      await attendreBouton();
      if (!encore()) return;
    }
    await reveler(encore);
  };

  const accueil = () => {
    jeton++;
    suite = null;
    enJeu = false;
    racine.classList.remove("tc--en-cours", "tc--revele");
    titre.classList.remove("tc__titre--revele");
    recommencer.hidden = true;
    astuce.hidden = true;
    bouton.hidden = false;
    bouton.classList.remove("tc__bouton--reserve");
    bouton.removeAttribute("aria-disabled");
    bilan.hidden = true;
    statut.textContent = "";
    fermerEnveloppe();
  };

  recommencer.addEventListener("click", () => {
    accueil();
    distribuer(partie, true);
    void jouer();
  });

  q("[data-rejouer]").addEventListener("click", () => {
    accueil();
    partie = nouvellePartie();
    premiere = false;
    distribuer(partie, true);
    compter(`cabinet-${SLUG}-partie`);
    void jouer();
  });

  // ----- Défier un ami : la prédiction en story (la carte et l'effet, jamais
  // la méthode), avec le lien du défi. Un seul bouton, à côté de « Rejouer » :
  // un bouton de plus renvoyait « Rejouer » à la ligne, sous le doigt qui
  // venait d'ouvrir l'enveloppe (un double appui relançait une partie).
  q<HTMLButtonElement>("[data-partager]").addEventListener("click", async (e) => {
    const bouton = e.currentTarget as HTMLButtonElement;
    const url = `${location.origin}${location.pathname}?defi=1`;
    // La carte n'est jamais nommée ni lisible dans ce qu'on partage : la
    // première partie donne toujours le 7 de cœur
    const message = "La prédiction scellée des Ragondins Farfelus avait deviné ma carte. Saurez-vous la piéger\u00a0?";
    statut.textContent = "";
    bouton.setAttribute("aria-busy", "true");
    compter(`cabinet-${SLUG}-partage`);
    try {
      const { imageTour } = await import("./tour-story");
      const blob = await imageTour(partie.prediction);
      await partagerImage({
        blob,
        nom: "ma-prediction-ragondins-farfelus.jpg",
        titre: "La prédiction scellée",
        texte: message,
        lien: url,
        intitule: "Votre défi est prêt",
        alt: "Votre prédiction en format story : la carte, floutée sous un sceau, et le défi « Saurez-vous le piéger ? »",
      });
    } catch {
      // Sans image : le défi en texte, comme avant
      try {
        await navigator.clipboard.writeText(`${message} ${url}`);
        statut.textContent = "Défi copié\u00a0: collez-le à qui vous voulez.";
      } catch {
        statut.textContent = `Votre défi\u00a0: ${message} ${url}`;
      }
    } finally {
      bouton.removeAttribute("aria-busy");
    }
  });
}
