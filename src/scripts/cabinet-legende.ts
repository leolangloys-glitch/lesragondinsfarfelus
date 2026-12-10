// Le grimoire (curiosité IV) : couverture qui s'ouvre, pages qui tournent
// (une vraie feuille en 3D sur grand écran, une page qui pivote sur
// téléphone), navigation au clavier, au doigt et par chapitres.
// Le texte reste tel quel dans le HTML : le script ne fait que le montrer.

import { compter, decouvertes, marquerDecouverte, moinsDAnimations, poussiereDOr } from "./cabinet";

const SLUG = "legende";
const grimoire = document.querySelector<HTMLElement>("[data-grimoire]");
if (grimoire) initialiser(grimoire);

function initialiser(g: HTMLElement) {
  const $ = <T extends Element>(sel: string) => g.querySelector<T>(sel)!;
  const couverture = $<HTMLButtonElement>("[data-couverture]");
  const livre = $<HTMLElement>("[data-livre]");
  const pages = $<HTMLElement>("[data-pages]");
  const chapitres = [...g.querySelectorAll<HTMLElement>("[data-chapitre]")];
  const feuille = $<HTMLElement>("[data-feuille]");
  const recto = $<HTMLElement>("[data-recto]");
  const verso = $<HTMLElement>("[data-verso]");
  const ombreRecto = $<HTMLElement>("[data-ombre-recto]");
  const ombreVerso = $<HTMLElement>("[data-ombre-verso]");
  const fige = $<HTMLElement>("[data-fige]");
  const commandes = $<HTMLElement>("[data-commandes]");
  const precedent = $<HTMLButtonElement>("[data-precedent]");
  const suivant = $<HTMLButtonElement>("[data-suivant]");
  const puces = [...g.querySelectorAll<HTMLButtonElement>("[data-aller]")];
  const ou = $<HTMLElement>("[data-ou]");
  const annonce = $<HTMLElement>("[data-annonce]");
  const coin = $<HTMLButtonElement>("[data-coin]");
  const toutLire = $<HTMLButtonElement>("[data-tout-lire]");
  const decouverte = $<HTMLElement>("[data-decouverte]");
  const total = $<HTMLElement>("[data-total]");
  const poussiere = g.querySelector<HTMLCanvasElement>("[data-poussiere]");

  const dernier = chapitres.length - 1;
  const romain = (i: number) => chapitres[i].dataset.numero ?? String(i + 1);
  const grandEcran = () => window.matchMedia("(min-width: 58rem)").matches;
  let courant = 0;
  let occupe = false;
  let toutAffiche = false;
  let dejaDecouvert = false;

  g.classList.add("grimoire--anime");
  couverture.hidden = false;
  toutLire.hidden = false;
  if (poussiere) poussiereDOr(poussiere, 0.00011);
  activer(0, false);

  // ----- Ouverture du grimoire -----
  couverture.addEventListener("click", () => {
    if (g.dataset.etat !== "ferme") return;
    compter("cabinet-legende-ouverture");
    const fin = () => {
      g.dataset.etat = "ouvert";
      commandes.hidden = false;
      coin.hidden = courant === dernier;
      const titre = chapitres[courant].querySelector<HTMLElement>(".chapitre__titre");
      titre?.focus({ preventScroll: true });
      const haut = g.getBoundingClientRect().top;
      const doux = moinsDAnimations() ? "auto" : "smooth";
      if (haut < 0 || haut > window.innerHeight * 0.5) g.scrollIntoView({ behavior: doux, block: "start" });
      else if (grandEcran()) commandes.scrollIntoView({ behavior: doux, block: "nearest" });
    };
    if (moinsDAnimations()) return fin();
    g.dataset.etat = "ouverture";
    window.setTimeout(fin, 950);
  });

  // ----- Navigation -----
  precedent.addEventListener("click", () => aller(courant - 1));
  suivant.addEventListener("click", () => aller(courant + 1));
  coin.addEventListener("click", () => aller(courant + 1));
  puces.forEach((p) => p.addEventListener("click", () => aller(Number(p.dataset.aller))));

  g.addEventListener("keydown", (e) => {
    if (g.dataset.etat !== "ouvert" || toutAffiche || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      aller(courant + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      aller(courant - 1);
    }
  });

  // Glisser du doigt (ou de la souris) sur les pages
  let depart: { x: number; y: number } | null = null;
  pages.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    depart = { x: e.clientX, y: e.clientY };
  });
  pages.addEventListener("pointerup", (e) => {
    if (!depart || toutAffiche) return;
    const dx = e.clientX - depart.x;
    const dy = e.clientY - depart.y;
    depart = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) aller(courant + (dx < 0 ? 1 : -1));
  });
  pages.addEventListener("pointercancel", () => (depart = null));

  // ----- Tout lire d'une traite -----
  let observateur: IntersectionObserver | null = null;
  toutLire.addEventListener("click", () => {
    toutAffiche = !toutAffiche;
    g.classList.toggle("grimoire--anime", !toutAffiche);
    couverture.hidden = toutAffiche;
    commandes.hidden = toutAffiche || g.dataset.etat !== "ouvert";
    coin.hidden = toutAffiche || courant === dernier || g.dataset.etat !== "ouvert";
    toutLire.textContent = toutAffiche ? "Revenir au grimoire" : "Lire le conte d'une traite";
    if (toutAffiche) {
      if (g.dataset.etat !== "ouvert") g.dataset.etat = "ouvert";
      commandes.hidden = true;
      chapitres[0].querySelector<HTMLElement>(".chapitre__titre")?.focus({ preventScroll: true });
      g.scrollIntoView({ behavior: moinsDAnimations() ? "auto" : "smooth", block: "start" });
      observateur = new IntersectionObserver(
        ([entree]) => {
          if (entree.isIntersecting) {
            decouvrir();
            observateur?.disconnect();
          }
        },
        { threshold: 0.5 },
      );
      observateur.observe(chapitres[dernier].querySelector(".chapitre__folio") ?? chapitres[dernier]);
      compter("cabinet-legende-tout-lire");
    } else {
      observateur?.disconnect();
      commandes.hidden = false;
      coin.hidden = courant === dernier;
      activer(courant, false);
    }
  });

  function activer(i: number, annoncer = true) {
    courant = i;
    chapitres.forEach((c, j) => c.classList.toggle("chapitre--active", j === i));
    puces.forEach((p, j) => p.setAttribute("aria-current", String(j === i)));
    precedent.setAttribute("aria-disabled", String(i === 0));
    suivant.setAttribute("aria-disabled", String(i === dernier));
    coin.hidden = i === dernier || g.dataset.etat !== "ouvert";
    ou.textContent = `Chapitre ${romain(i)} sur ${romain(dernier)}`;
    if (annoncer) annonce.textContent = `Chapitre ${romain(i)} sur ${romain(dernier)} : ${chapitres[i].dataset.titre}`;
    if (i === dernier) decouvrir();
  }

  function decouvrir() {
    if (dejaDecouvert) return;
    dejaDecouvert = true;
    marquerDecouverte(SLUG);
    compter("cabinet-legende-fin");
    total.textContent = String(decouvertes().length || 1);
    decouverte.hidden = false;
  }

  /**
   * Copie décorative d'un morceau de page. Les identifiants sont renommés
   * (titres, dégradés et découpes des illustrations) : sinon les copies
   * pointeraient vers ceux du chapitre caché, et leurs dessins disparaîtraient.
   */
  let numeroCopie = 0;
  function copie(element: Element | null) {
    if (!element) return document.createTextNode("");
    const c = element.cloneNode(true) as HTMLElement;
    const suffixe = `-copie${++numeroCopie}`;
    const noms = new Map<string, string>();
    c.querySelectorAll("[id]").forEach((n) => {
      noms.set(n.id, n.id + suffixe);
      n.id = n.id + suffixe;
    });
    c.querySelectorAll("[tabindex]").forEach((n) => n.removeAttribute("tabindex"));
    if (noms.size) {
      c.querySelectorAll("*").forEach((n) => {
        for (const attr of [...n.attributes]) {
          if (!attr.value.includes("#")) continue;
          const valeur = attr.value.replace(/#([\w-]+)/g, (tout, nom: string) =>
            noms.has(nom) ? `#${noms.get(nom)}` : tout,
          );
          if (valeur !== attr.value) n.setAttribute(attr.name, valeur);
        }
      });
    }
    return c;
  }

  function aller(vers: number) {
    if (occupe || toutAffiche || vers < 0 || vers > dernier || vers === courant) return;
    const sens = vers > courant ? 1 : -1;
    const ancien = chapitres[courant];
    const nouveau = chapitres[vers];

    if (moinsDAnimations()) {
      activer(vers);
      return montrerLeHaut();
    }
    occupe = true;
    const finir = () => {
      occupe = false;
    };

    if (grandEcran()) {
      // Une feuille tourne autour de la reliure : recto = la page de droite,
      // verso = la page de gauche du chapitre suivant (ou l'inverse en arrière).
      if (sens > 0) {
        recto.replaceChildren(copie(ancien.querySelector(".chapitre__texte")));
        verso.replaceChildren(copie(nouveau.querySelector(".chapitre__vignette")));
        fige.replaceChildren(copie(ancien.querySelector(".chapitre__vignette")));
        fige.classList.add("fige--gauche");
        fige.classList.remove("fige--droite");
      } else {
        recto.replaceChildren(copie(nouveau.querySelector(".chapitre__texte")));
        verso.replaceChildren(copie(ancien.querySelector(".chapitre__vignette")));
        fige.replaceChildren(copie(ancien.querySelector(".chapitre__texte")));
        fige.classList.add("fige--droite");
        fige.classList.remove("fige--gauche");
      }
      feuille.hidden = false;
      fige.hidden = false;
      activer(vers);
      const debut = sens > 0 ? 0 : -180;
      const finAngle = sens > 0 ? -180 : 0;
      const options: KeyframeAnimationOptions = { duration: 1150, easing: "cubic-bezier(.62,.04,.28,1)", fill: "both" };
      const animation = feuille.animate(
        [
          { transform: `rotateY(${debut}deg)` },
          { transform: `rotateY(${(debut + finAngle) / 2}deg) translateZ(18px)`, offset: 0.5 },
          { transform: `rotateY(${finAngle}deg)` },
        ],
        options,
      );
      const ombre = [{ opacity: 0 }, { opacity: 0.55, offset: 0.5 }, { opacity: 0 }];
      ombreRecto.animate(ombre, options);
      ombreVerso.animate(ombre, options);
      animation.finished
        .catch(() => undefined)
        .then(() => {
          feuille.hidden = true;
          fige.hidden = true;
          recto.replaceChildren();
          verso.replaceChildren();
          fige.replaceChildren();
          animation.cancel();
          finir();
        });
      return;
    }

    // Téléphone : la page de dessus pivote autour de la reliure
    const tourne = sens > 0 ? ancien : nouveau;
    tourne.classList.add("chapitre--tourne");
    activer(vers);
    montrerLeHaut();
    const kf =
      sens > 0
        ? [
            { transform: "rotateY(0deg)", opacity: 1 },
            { transform: "rotateY(-100deg)", opacity: 0 },
          ]
        : [
            { transform: "rotateY(-100deg)", opacity: 0 },
            { transform: "rotateY(0deg)", opacity: 1 },
          ];
    const animation = tourne.animate(kf, { duration: 700, easing: "cubic-bezier(.55,.05,.3,1)" });
    animation.finished
      .catch(() => undefined)
      .then(() => {
        tourne.classList.remove("chapitre--tourne");
        finir();
      });
  }

  /** Sur téléphone, la nouvelle page se lit depuis le haut : on y remonte si besoin. */
  function montrerLeHaut() {
    if (grandEcran()) return;
    const entete = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    if (livre.getBoundingClientRect().top < entete) {
      livre.scrollIntoView({ behavior: moinsDAnimations() ? "auto" : "smooth", block: "start" });
    }
  }
}
