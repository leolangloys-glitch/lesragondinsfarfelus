// La boule de cristal : l'horoscope du jour de la voyante. On choisit son
// signe (ou on donne son jour de naissance), la boule se trouble, puis le
// signe apparaît dans le verre et l'horoscope du jour s'affiche. Il change
// chaque jour à minuit, heure de Paris (src/data/horoscope.ts). Seul le signe
// est retenu par le navigateur, pour accueillir le visiteur la fois suivante ;
// le jour de naissance n'est ni envoyé ni gardé.

import { apresAffichage, attendre, compter, marquerDecouverte, moinsDAnimations, partagerImage, poussiereDOr } from "./cabinet";
import { enJpeg, fondCarte, L, logo, piedCarte, surtitre, toileStory } from "./cabinet-story";
import { chargerPolicesCarte, preparerCarte, remplirCarte, retourner } from "./carte";
import { carteSigne } from "../data/cartes-zodiaque";
import { idCarteSigne } from "../data/collection";
import { obtenirCarte } from "./collection";
import {
  dateEnLettres,
  fine,
  horoscopeDuJour,
  jourDeParis,
  MOIS,
  signeDeNaissance,
  trouverSigne,
  type Horoscope,
  type Signe,
} from "../data/horoscope";

const SLUG = "boule-de-cristal";
const CLE_SIGNE = "ragondins-signe";
const NS = "http://www.w3.org/2000/svg";

const ACCUEIL = {
  titre: "Quel est votre signe&nbsp;?",
  aide: "Touchez-le&nbsp;: la boule lit votre horoscope du jour. Il change chaque jour, jusqu'au festival.",
};

const lireSigne = () => {
  try {
    return trouverSigne(localStorage.getItem(CLE_SIGNE));
  } catch {
    return undefined;
  }
};

const retenirSigne = (s: Signe) => {
  try {
    localStorage.setItem(CLE_SIGNE, s.id);
  } catch {
    /* navigation privée : la boule ne s'en souviendra pas */
  }
};

/** Le symbole doré d'un signe (même dessin que les boutons). */
function symbole(s: Signe) {
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", "0 0 48 48");
  svg.setAttribute("class", "symbole-signe");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  const p = document.createElementNS(NS, "path");
  p.setAttribute("d", s.trace);
  svg.append(p);
  return svg;
}

export function bouleDeCristal(racine: HTMLElement) {
  const q = <T extends Element = HTMLElement>(s: string) => racine.querySelector<T>(s)!;
  const qq = <T extends Element = HTMLElement>(s: string) => [...racine.querySelectorAll<T>(s)];
  const debut = racine.dataset.debut ?? "2027-05-28";
  const fin = racine.dataset.fin ?? "2027-05-30";
  const boule = q<HTMLButtonElement>("[data-boule]");
  const vision = q("[data-vision]");
  const eclair = q("circle.boule__eclair");
  const texte = q("[data-texte]");
  const titre = q("[data-titre]");
  const aide = q("[data-aide]");
  const choix = q("[data-choix]");
  const carte = q("[data-horoscope]");
  const titreCarte = q("#horoscope-titre");
  const carteSigneEl = q("[data-horoscope] [data-carte]");
  const statut = q("[data-statut]");
  const changer = q<HTMLButtonElement>("[data-changer]");
  const ami = q("[data-ami]");
  const formulaire = q<HTMLFormElement>("[data-anniversaire]");
  const erreur = q("[data-erreur]");
  const boutons = qq<HTMLButtonElement>("[data-signe]");
  // Poussière d'or autour de la boule, sur grand écran seulement (sur téléphone,
  // quelques grains à peine visibles ne valent pas une animation de plus)
  const canvas = racine.querySelector<HTMLCanvasElement>("canvas.voyance__poussiere");
  if (canvas && window.matchMedia("(min-width: 56rem)").matches) poussiereDOr(canvas, 0.00006);

  let occupe = false;
  let actuel: Horoscope | null = null;
  let image: { blob: Blob; nom: string } | null = null;
  let preparation: Promise<void> | null = null;
  let retenu = lireSigne();

  racine.classList.add("voyance--pret");
  // Les calendriers du navigateur (heure de Paris, date en toutes lettres) se
  // préparent au repos : leur première utilisation coûte cher, et elle
  // tombait dans la réponse au choix du signe.
  const auRepos = (f: () => void) => ("requestIdleCallback" in window ? requestIdleCallback(f, { timeout: 2000 }) : setTimeout(f, 300));
  auRepos(() => void dateEnLettres(jourDeParis()));
  const telephone = () => window.matchMedia("(max-width: 55.99rem)").matches;
  const defiler = (el: Element, block: ScrollLogicalPosition = "start") =>
    el.scrollIntoView({ behavior: moinsDAnimations() ? "auto" : "smooth", block });

  async function dire(t: string, a: string) {
    texte.classList.add("voyance__texte--change");
    await attendre(200);
    titre.innerHTML = fine(t);
    aide.innerHTML = fine(a);
    texte.classList.remove("voyance__texte--change");
  }

  /** La boule attend qu'on la touche (seulement si l'on connaît déjà le signe). */
  function attendreLaBoule(s?: Signe) {
    boule.disabled = !s;
    boule.setAttribute("aria-label", s ? fine(`Lire l'horoscope du jour ${s.de}`) : "Lire mon horoscope du jour");
    racine.classList.toggle("voyance--a-toucher", !!s);
  }

  function marquerLeMien() {
    boutons.forEach((b) => {
      const oui = b.dataset.signe === retenu?.id;
      b.classList.toggle("signe--le-mien", oui);
      const sr = b.querySelector("[data-le-mien]");
      if (sr) sr.textContent = oui ? " (votre signe)" : "";
    });
  }

  /** Remplit le résultat : la carte du signe et la lecture complète à côté. */
  function remplir(h: Horoscope) {
    remplirCarte(carteSigneEl, carteSigne(h));
    q("[data-h-date]").textContent = h.date;
    for (const r of h.rubriques) q(`[data-texte-rubrique="${r.id}"]`).textContent = r.texte;
    q("[data-h-porte]").textContent = h.porteBonheur.charAt(0).toUpperCase() + h.porteBonheur.slice(1);
    q("[data-h-nombre]").textContent = String(h.nombre);
    q("[data-h-avenir-titre]").textContent = h.avenir.titre;
    q("[data-h-avenir]").textContent = h.avenir.texte;
    q("[data-h-compte]").textContent = h.compte;
  }

  function montrerVision(s?: Signe) {
    vision.replaceChildren(...(s ? [symbole(s)] : []));
    racine.classList.toggle("voyance--vision", !!s);
  }

  /**
   * Lit l'horoscope du jour d'un signe.
   * rituel : la boule se trouble d'abord (sinon, affichage direct : lien d'un ami)
   * sien : c'est le signe du visiteur (retenu pour sa prochaine visite)
   */
  async function consulter(s: Signe, { rituel = true, sien = true } = {}) {
    if (occupe) return;
    occupe = true;
    if (sien) {
      retenu = s;
      retenirSigne(s);
      marquerLeMien();
      ami.hidden = true;
      changer.textContent = "Changer de signe";
    }
    const h = horoscopeDuJour(s, jourDeParis(), debut, fin);
    actuel = h;
    image = null;
    // L'image à partager se prépare pendant la transe (après l'affichage qui
    // suit le geste : la boule réagit d'abord)
    preparation = apresAffichage().then(() => preparerImage(h));
    statut.textContent = "";
    attendreLaBoule();
    carte.hidden = true;
    choix.hidden = true;
    montrerVision();
    racine.classList.remove("voyance--horoscope");

    if (rituel) {
      compter("cabinet-boule-debut");
      racine.classList.add("voyance--transe");
      if (telephone()) defiler(boule);
      await dire("La boule se trouble…", `Ne bougez plus. Pensez très fort à votre signe : ${s.nom}.`);
      titre.focus({ preventScroll: true });
      await attendre(1300);
      await dire("Je vois… je vois…", "…des étoiles, de la musique, et une journée qui vous ressemble.");
      await attendre(1200);
      eclair.animate([{ opacity: 0 }, { opacity: 0.95, offset: 0.35 }, { opacity: 0 }], {
        duration: moinsDAnimations() ? 1 : 1100,
        easing: "ease-out",
      });
      await attendre(320);
      racine.classList.remove("voyance--transe");
    }

    montrerVision(s);
    remplir(h);
    carteSigneEl.dataset.face = "verso";
    if (rituel) await dire("Les astres ont parlé.", `Voici l'horoscope du jour ${s.de}.`);
    else {
      titre.innerHTML = fine(`L'horoscope du jour ${s.de}`);
      aide.innerHTML = fine("Lu par la boule de cristal, rien que pour aujourd'hui.");
    }
    carte.hidden = false;
    racine.classList.add("voyance--horoscope");
    void retourner(carteSigneEl, 380);
    obtenirCarte(idCarteSigne(s.id), carteSigne(h));
    marquerDecouverte(SLUG);
    compter(`cabinet-boule-${s.id}`);
    if (rituel) {
      titreCarte.focus({ preventScroll: true });
      if (telephone()) defiler(boule);
    }
    occupe = false;
  }

  function retourAuChoix() {
    if (occupe) return;
    carte.hidden = true;
    choix.hidden = false;
    ami.hidden = true;
    changer.textContent = "Changer de signe";
    statut.textContent = "";
    montrerVision();
    racine.classList.remove("voyance--horoscope");
    accueillir();
    titre.focus({ preventScroll: true });
    if (telephone()) defiler(texte, "center");
  }

  /** L'accueil : nouveau visiteur, ou visiteur dont la boule se souvient. */
  function accueillir() {
    marquerLeMien();
    if (retenu) {
      titre.innerHTML = fine(`Bon retour, ${retenu.nom}.`);
      aide.innerHTML = fine("Touchez la boule : votre horoscope du jour est prêt. Ou choisissez un autre signe.");
    } else {
      titre.innerHTML = ACCUEIL.titre;
      aide.innerHTML = ACCUEIL.aide;
    }
    attendreLaBoule(retenu);
  }

  // ---------- Les boutons ----------
  boutons.forEach((b) =>
    b.addEventListener("click", () => {
      const s = trouverSigne(b.dataset.signe);
      if (s) consulter(s);
    }),
  );

  boule.addEventListener("click", () => {
    if (!boule.disabled && retenu) consulter(retenu);
  });

  changer.addEventListener("click", retourAuChoix);

  formulaire.addEventListener("submit", (e) => {
    e.preventDefault();
    const donnees = new FormData(formulaire);
    const jour = Number(donnees.get("jour"));
    const mois = Number(donnees.get("mois"));
    if (!jour || !mois) {
      erreur.textContent = "Choisissez un jour et un mois.";
      return;
    }
    const s = signeDeNaissance(jour, mois);
    if (!s) {
      erreur.textContent = fine(`Le ${jour} ${MOIS[mois - 1]} n'existe pas, même dans la boule. Vérifiez la date ?`);
      return;
    }
    erreur.textContent = "";
    formulaire.reset();
    formulaire.closest("details")?.removeAttribute("open");
    consulter(s);
  });

  // ---------- Partager ----------
  async function preparerImage(h: Horoscope) {
    try {
      const blob = await dessinerHoroscope(h);
      image = { blob, nom: `horoscope-ragondins-farfelus-${h.signe.id}.jpg` };
    } catch {
      image = null;
    }
  }

  const lien = () => `${location.origin}${location.pathname}${actuel ? `?signe=${actuel.signe.id}` : ""}`;
  const phrase = () =>
    actuel
      ? `L'horoscope du jour ${actuel.signe.de}, lu par la boule de cristal des Ragondins Farfelus. Et vous, quel est votre signe ?`
      : "L'horoscope du jour de la boule de cristal des Ragondins Farfelus.";

  const informer = (t: string) => {
    statut.textContent = "";
    requestAnimationFrame(() => (statut.textContent = fine(t)));
  };

  q("[data-partager-image]").addEventListener("click", async () => {
    if (!image && preparation) await preparation;
    if (!image) {
      informer("L'image n'a pas pu se préparer : envoyez plutôt le lien.");
      return;
    }
    compter("cabinet-boule-partage-image");
    await partagerImage({
      blob: image.blob,
      nom: image.nom,
      titre: "Mon horoscope du jour",
      texte: phrase(),
      lien: lien(),
      intitule: "Votre carte du jour est prête",
      alt: "Votre carte du zodiaque et votre horoscope du jour en format story",
    });
  });

  q("[data-partager-lien]").addEventListener("click", async () => {
    compter("cabinet-boule-partage-lien");
    if (navigator.share) {
      try {
        await navigator.share({ title: "Mon horoscope du jour", text: phrase(), url: lien() });
        return;
      } catch (e) {
        if ((e as DOMException).name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(`${phrase()} ${lien()}`);
      informer(`Lien copié : il ouvre l'horoscope du jour ${actuel?.signe.de ?? ""}.`);
    } catch {
      informer(lien());
    }
  });

  // ---------- Arrivée sur la page ----------
  // Lien d'un ami (?signe=lion) : son horoscope du jour s'affiche tout de suite.
  // (un ancien lien ?ragondin=… montre simplement l'accueil)
  const signeAmi = trouverSigne(new URLSearchParams(location.search).get("signe"));
  accueillir();
  if (signeAmi) {
    q("[data-ami-symbole]").replaceChildren(symbole(signeAmi));
    q("[data-ami-nom]").textContent = signeAmi.de;
    ami.hidden = false;
    changer.textContent = "Et mon signe à moi ?";
    consulter(signeAmi, { rituel: false, sien: false });
  }
}

// ======================================================================
// L'image à partager (1080 × 1920, format story) : la carte du signe,
// posée de biais sur le fond étoilé et le damier de la graphiste.
// ======================================================================

async function dessinerHoroscope(h: Horoscope): Promise<Blob> {
  const { toile, ctx } = toileStory();
  await chargerPolicesCarte();
  const [, dessiner] = await Promise.all([fondCarte(ctx), preparerCarte(ctx, carteSigne(h), 720)]);
  await logo(ctx, 84, 480);
  surtitre(ctx, "Mon horoscope du jour", 478);
  dessiner(L / 2, 1060, 0.038);
  piedCarte(ctx);
  return enJpeg(toile);
}
