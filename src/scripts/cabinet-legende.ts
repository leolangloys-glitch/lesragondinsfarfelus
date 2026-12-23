// Le grimoire (curiosité IV) : un vrai livre qui s'ouvre (fermoir, plat de
// cuir qui pivote sur sa charnière) et des pages qui se courbent en tournant.
// La feuille qui tourne est faite de bandes verticales en 3D, chacune pliée
// un peu plus que la précédente : la page forme une vraie courbe, éclairée
// bande par bande, et son ombre glisse sur la page d'en dessous. On la tourne
// en la tirant par le coin (doigt ou souris), d'un clic ou au clavier.
// Le texte reste tel quel dans le HTML : les feuilles qui bougent sont des
// copies décoratives (aria-hidden), retirées dès que la page est posée.

import { compter, marquerDecouverte, moinsDAnimations, partagerImage, poussiereDOr } from "./cabinet";

const SLUG = "legende";

// Donne le focus au titre d'un chapitre (lecteurs d'écran, clavier). Avec
// « réduire les animations », les transitions durent 0,01 ms : le chapitre qui
// apparaît reste caché une image et le focus échouerait ; on réessaie alors.
function viser(chapitre: Element | undefined) {
  const titre = chapitre?.querySelector<HTMLElement>(".chapitre__titre");
  if (!titre) return;
  titre.focus({ preventScroll: true });
  if (document.activeElement !== titre)
    requestAnimationFrame(() => requestAnimationFrame(() => titre.focus({ preventScroll: true })));
}

type Sens = 1 | -1;

// ---------- La courbe d'une feuille ----------
// Pour une avancée q (0 : à plat à droite ; 1 : à plat à gauche), angle de la
// feuille (en radians) à la distance s du dos (0 : reliure ; 1 : bord libre).
// La feuille reste à plat jusqu'à c, puis s'enroule sur un cylindre de rayon r.
const R_FIN = 0.2;
function angleFeuille(s: number, q: number) {
  const r = R_FIN + 0.32 * Math.sin(Math.PI * q);
  const c = 1 - q * (1 + Math.PI * R_FIN);
  return Math.min(Math.PI, Math.max(0, (s - c) / r));
}

// Lumière de la bougie (en haut à gauche, devant) et reflet (Blinn-Phong)
const LUMIERE = normer([-0.75, -0.25, 0.62]);
const REFLET = normer([LUMIERE[0], LUMIERE[1], LUMIERE[2] + 1]);
function normer(v: number[]) {
  const n = Math.hypot(...v);
  return v.map((x) => x / n);
}

/** Voile de lumière ou d'ombre d'un morceau de feuille, selon son angle */
function teinte(th: number, recto: boolean) {
  let nx = -Math.sin(th);
  let nz = Math.cos(th);
  if (!recto) {
    nx = -nx;
    nz = -nz;
  }
  const diffus = Math.max(0, nx * LUMIERE[0] + nz * LUMIERE[2]) / LUMIERE[2];
  const brillant = Math.pow(Math.max(0, nx * REFLET[0] + nz * REFLET[2]), 60);
  const d = (diffus - 1) * (diffus < 1 ? (recto ? 0.62 : 0.4) : 0.16) + brillant * 0.42;
  return d < 0
    ? `rgba(34,20,6,${Math.min(recto ? 0.62 : 0.38, -d).toFixed(3)})`
    : `rgba(255,246,222,${Math.min(0.42, d).toFixed(3)})`;
}

const douce = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const sortie = (k: number) => 1 - Math.pow(1 - k, 3);

interface Tour {
  sens: Sens;
  vers: number;
  n: number;
  largeur: number;
  bandes: HTMLElement[];
  lumRecto: HTMLElement[];
  lumVerso: HTMLElement[];
  q: number;
}

function initialiser(g: HTMLElement) {
  const $ = <T extends Element>(sel: string) => g.querySelector<T>(sel)!;
  const couverture = $<HTMLButtonElement>("[data-couverture]");
  const livre = $<HTMLElement>("[data-livre]");
  const pages = $<HTMLElement>("[data-pages]");
  const chapitres = [...g.querySelectorAll<HTMLElement>("[data-chapitre]")];
  const feuille = $<HTMLElement>("[data-feuille]");
  const fige = $<HTMLElement>("[data-fige]");
  const ombreDroite = $<HTMLElement>("[data-ombre-droite]");
  const ombreGauche = $<HTMLElement>("[data-ombre-gauche]");
  const objet = $<HTMLElement>("[data-objet]");
  const plat = $<HTMLElement>("[data-plat]");
  const fermoir = $<HTMLElement>("[data-fermoir]");
  const premiere = $<HTMLElement>("[data-premiere]");
  const dedans = $<HTMLElement>("[data-dedans]");
  const commandes = $<HTMLElement>("[data-commandes]");
  const precedent = $<HTMLButtonElement>("[data-precedent]");
  const suivant = $<HTMLButtonElement>("[data-suivant]");
  const puces = [...g.querySelectorAll<HTMLButtonElement>("[data-aller]")];
  const ou = $<HTMLElement>("[data-ou]");
  const progression = g.querySelector<HTMLElement>("[data-progression]");
  const annonce = $<HTMLElement>("[data-annonce]");
  const coin = $<HTMLButtonElement>("[data-coin]");
  const toutLire = $<HTMLButtonElement>("[data-tout-lire]");
  const poussiere = g.querySelector<HTMLCanvasElement>("[data-poussiere]");

  const dernier = chapitres.length - 1;
  const grandEcran = () => window.matchMedia("(min-width: 58rem)").matches;
  let courant = 0;
  let tour: Tour | null = null;
  let suite: number | null = null;
  let toutAffiche = false;
  let dejaDecouvert = false;

  g.classList.add("grimoire--anime");
  couverture.hidden = false;
  toutLire.hidden = false;
  if (poussiere) poussiereDOr(poussiere, 0.00011);
  activer(0, false);

  // ----- Ouverture : le fermoir saute, le livre se redresse, le plat pivote -----
  /** Les copies de la première page et de l'intérieur du plat, pour l'ouverture. */
  const copierCouverture = () => {
    const large = grandEcran();
    if (large)
      return {
        large,
        premiere: copie(chapitres[0].querySelector("[data-page-droite]")),
        dedans: copie(chapitres[0].querySelector("[data-page-gauche]")),
      };
    const garde = document.createElement("div");
    garde.className = "garde";
    return { large, premiere: copie(chapitres[0]), dedans: garde };
  };
  const poserCouverture = (c: ReturnType<typeof copierCouverture>) => {
    premiere.replaceChildren(c.premiere);
    dedans.replaceChildren(c.dedans);
  };
  const montrerCouverture = () => {
    premiere.style.removeProperty("opacity");
    dedans.style.removeProperty("opacity");
  };
  // Posées d'avance dans le livre fermé, quand le navigateur n'a rien d'autre
  // à faire, mais invisibles (opacité nulle : rien n'est dessiné) : le clic
  // n'a plus qu'à les montrer (copier une page, illustration comprise, et la
  // mettre en page prend du temps sur un petit téléphone).
  let couverturePrete: boolean | null = null; // grand écran ou non
  const preparerCouverture = () => {
    if (g.dataset.etat !== "ferme" || couverturePrete !== null || moinsDAnimations()) return;
    premiere.style.opacity = "0";
    dedans.style.opacity = "0";
    const c = copierCouverture();
    poserCouverture(c);
    couverturePrete = c.large;
  };

  couverture.addEventListener("click", () => {
    if (g.dataset.etat !== "ferme") return;
    compter("cabinet-legende-ouverture");
    const fin = () => {
      g.dataset.etat = "ouvert";
      commandes.hidden = false;
      coin.hidden = courant === dernier;
      premiere.replaceChildren();
      dedans.replaceChildren();
      montrerCouverture();
      viser(chapitres[courant]);
      // Le livre ouvert en entier à l'écran : sur téléphone, toujours calé en
      // haut (sinon ses dernières lignes restaient sous la barre collée en
      // bas) ; sur ordinateur, les boutons visibles, mais jamais le haut du
      // livre sous l'en-tête du site (portable de 720 px de haut)
      const haut = livre.getBoundingClientRect().top;
      const bas = commandes.getBoundingClientRect().bottom;
      const entete = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      const doux = moinsDAnimations() ? "auto" : "smooth";
      if (!grandEcran() || haut < entete || bas - haut > window.innerHeight - entete - 16)
        livre.scrollIntoView({ behavior: doux, block: "start" });
      else if (bas > window.innerHeight - 16) commandes.scrollIntoView({ behavior: doux, block: "nearest" });
      plusTard(() => void regraver().then(planifierReserve));
    };
    if (moinsDAnimations()) return fin();

    // La première page sous le plat, et ce qu'on voit à l'intérieur du plat
    // (copies préparées d'avance, pendant que le livre attend)
    if (couverturePrete !== grandEcran()) poserCouverture(copierCouverture());
    couverturePrete = null;
    montrerCouverture();
    g.dataset.etat = "ouverture";
    const ep = g.querySelector<HTMLElement>(".couverture__dos")?.offsetWidth ?? 24;
    const carton = 3;
    const pose = getComputedStyle(objet).transform;
    objet.style.transition = "none";
    fermoir.animate(
      [
        { transform: `translateZ(${ep / 2 + 1}px)`, opacity: 1 },
        { transform: `translateZ(${ep / 2 + 1}px) translateX(0.8rem) rotateY(75deg)`, opacity: 0 },
      ],
      { duration: 420, easing: "cubic-bezier(.55,0,.8,.3)", fill: "forwards" },
    );
    objet.animate([{ transform: pose === "none" ? "translateZ(0)" : pose }, { transform: `translateZ(${-(ep / 2 - carton)}px)` }], {
      duration: 950,
      delay: 180,
      easing: "cubic-bezier(.42,.05,.22,1)",
      fill: "forwards",
    });
    g.querySelector(".couverture__ombre")?.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 900,
      delay: 300,
      fill: "forwards",
    });
    plat
      .animate(
        [
          { transform: `translateZ(${ep / 2 - carton}px) rotateY(0deg)` },
          { transform: `translateZ(${ep / 2 - carton}px) rotateY(-180deg)` },
        ],
        { duration: 1100, delay: 620, easing: "cubic-bezier(.48,.02,.24,1)", fill: "forwards" },
      )
      .finished.catch(() => undefined)
      .then(fin);
  });

  // ----- Navigation -----
  let clicIgnore = 0;
  precedent.addEventListener("click", () => aller(courant - 1));
  suivant.addEventListener("click", () => aller(courant + 1));
  coin.addEventListener("click", () => {
    if (performance.now() > clicIgnore) aller(courant + 1);
  });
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

  // ----- Tourner la page en la tirant (doigt ou souris) -----
  interface Geste {
    id: number;
    x0: number;
    y0: number;
    u0: number;
    sens?: Sens;
    u: number;
    vitesse: number;
    t: number;
  }
  let geste: Geste | null = null;

  /** Position horizontale du pointeur, en largeurs de page depuis la reliure */
  function enPages(x: number) {
    const r = pages.getBoundingClientRect();
    const large = grandEcran();
    const largeur = large ? r.width / 2 : r.width;
    return (x - (r.left + (large ? r.width / 2 : 0))) / largeur;
  }

  pages.addEventListener("pointerdown", (e) => {
    if (g.dataset.etat !== "ouvert" || toutAffiche || tour) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const u0 = enPages(e.clientX);
    // Sur grand écran, on attrape la page par son bord extérieur
    if (grandEcran() && Math.abs(u0) < 0.4) return;
    if (e.pointerType === "mouse") e.preventDefault();
    geste = { id: e.pointerId, x0: e.clientX, y0: e.clientY, u0, u: u0, vitesse: 0, t: e.timeStamp };
  });

  pages.addEventListener("pointermove", (e) => {
    if (!geste || e.pointerId !== geste.id) return;
    const dx = e.clientX - geste.x0;
    const dy = e.clientY - geste.y0;
    if (!geste.sens) {
      // On attend un vrai mouvement de côté ; un geste franchement vertical est laissé au défilement
      if (Math.abs(dx) < 8) {
        if (Math.abs(dy) > 40) geste = null;
        return;
      }
      if (Math.abs(dy) > 2 * Math.abs(dx)) {
        geste = null;
        return;
      }
      const sens: Sens = dx < 0 ? 1 : -1;
      const permis = grandEcran() ? (sens > 0 ? geste.u0 > 0 : geste.u0 < 0) : true;
      if (!permis || courant + sens < 0 || courant + sens > dernier) {
        geste = null;
        return;
      }
      geste.sens = sens;
      tour = preparer(sens, courant + sens);
      try {
        pages.setPointerCapture(e.pointerId);
      } catch {
        /* rien */
      }
    }
    if (!tour || !geste.sens) return;
    const u = enPages(e.clientX);
    const dt = Math.max(1, e.timeStamp - geste.t);
    geste.vitesse = 0.7 * geste.vitesse + 0.3 * (((u - geste.u) / dt) * 1000);
    geste.u = u;
    geste.t = e.timeStamp;
    const facteur = Math.min(3, Math.max(1, geste.sens > 0 ? 2 / (1 + geste.u0) : 2 / (1 - geste.u0)));
    const cible = geste.sens > 0 ? 1 + (u - geste.u0) * facteur : -1 + (u - geste.u0) * facteur;
    poser(tour, avanceePour(geste.sens > 0 ? cible : -cible));
  });

  const lacher = (e: PointerEvent, annule: boolean) => {
    if (!geste || e.pointerId !== geste.id) return;
    const g0 = geste;
    geste = null;
    if (!g0.sens || !tour) return;
    clicIgnore = performance.now() + 350;
    const t = tour;
    const elan = -g0.sens * g0.vitesse; // > 0 : le geste pousse la page vers sa fin
    const fait = !annule && (t.q > 0.42 || (elan > 1.2 && t.q > 0.06));
    animer(t, fait ? 1 : 0, 180 + 560 * (fait ? 1 - t.q : t.q), sortie, () => terminer(t, fait));
  };
  pages.addEventListener("pointerup", (e) => lacher(e, false));
  pages.addEventListener("pointercancel", (e) => lacher(e, true));

  // ----- Tout lire d'une traite -----
  let observateur: IntersectionObserver | null = null;
  toutLire.addEventListener("click", () => {
    toutAffiche = !toutAffiche;
    annulerReserve();
    g.classList.toggle("grimoire--anime", !toutAffiche);
    couverture.hidden = toutAffiche;
    commandes.hidden = toutAffiche || g.dataset.etat !== "ouvert";
    coin.hidden = toutAffiche || courant === dernier || g.dataset.etat !== "ouvert";
    toutLire.textContent = toutAffiche ? "Revenir au grimoire" : "Lire le conte d'une traite";
    if (toutAffiche) {
      if (g.dataset.etat !== "ouvert") g.dataset.etat = "ouvert";
      commandes.hidden = true;
      viser(chapitres[0]);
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
      planifierReserve();
    }
  });

  function activer(i: number, annoncer = true) {
    courant = i;
    chapitres.forEach((c, j) => {
      c.classList.toggle("chapitre--active", j === i);
      c.classList.remove("chapitre--dessous", "chapitre--partant");
    });
    puces.forEach((p, j) => p.setAttribute("aria-current", String(j === i)));
    precedent.setAttribute("aria-disabled", String(i === 0));
    suivant.setAttribute("aria-disabled", String(i === dernier));
    coin.hidden = i === dernier || g.dataset.etat !== "ouvert";
    ou.textContent = `Page ${i + 1} sur ${dernier + 1}`;
    progression?.style.setProperty("--avancee", String((i + 1) / (dernier + 1)));
    if (annoncer) annonce.textContent = `Page ${i + 1} sur ${dernier + 1} : ${chapitres[i].dataset.titre}`;
    if (i === dernier) decouvrir();
  }

  // ----- Partager la page ouverte en story -----
  const zonePartage = document.querySelector<HTMLElement>("[data-partage-page]");
  const statutPartage = document.querySelector<HTMLElement>("[data-statut-partage]");
  zonePartage?.removeAttribute("hidden");
  zonePartage?.querySelector<HTMLButtonElement>("[data-partager-page]")?.addEventListener("click", async (e) => {
    const bouton = e.currentTarget as HTMLButtonElement;
    const c = chapitres[toutAffiche ? dernier : courant];
    if (statutPartage) statutPartage.textContent = "";
    bouton.setAttribute("aria-busy", "true");
    compter("cabinet-legende-partage-image");
    try {
      const { imageLegende } = await import("./legende-story");
      const blob = await imageLegende({ numero: c.dataset.numero ?? "", titre: c.dataset.titre ?? "", citation: c.dataset.citation ?? "" });
      await partagerImage({
        blob,
        nom: "le-grimoire-ragondins-farfelus.jpg",
        titre: "Le grimoire des Ragondins Farfelus",
        texte: `« ${c.dataset.citation} » La légende des Ragondins Farfelus, à lire dans le grimoire du cabinet de curiosités.`,
        lien: `${location.origin}${location.pathname}`,
        intitule: "Votre page est prête",
        alt: `Une page du grimoire en format story : chapitre ${c.dataset.numero}, ${c.dataset.titre}`,
      });
    } catch {
      if (statutPartage) statutPartage.textContent = "L'image n'a pas pu se préparer.";
    } finally {
      bouton.removeAttribute("aria-busy");
    }
  });

  function decouvrir() {
    if (dejaDecouvert) return;
    dejaDecouvert = true;
    marquerDecouverte(SLUG);
    compter("cabinet-legende-fin");
  }

  // ----- Tourner une page (clic, clavier, chapitres) -----
  function aller(vers: number) {
    if (toutAffiche || g.dataset.etat !== "ouvert" || vers < 0 || vers > dernier || vers === courant) return;
    if (tour || geste) {
      suite = vers;
      return;
    }
    if (moinsDAnimations()) {
      const focus = chapitres[courant].contains(document.activeElement);
      activer(vers);
      chapitres[vers].animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: "ease-out" });
      if (focus) viser(chapitres[vers]);
      return montrerLeHaut();
    }
    const sens: Sens = vers > courant ? 1 : -1;
    const t = preparer(sens, vers);
    tour = t;
    animer(t, 1, grandEcran() ? 1050 : 850, douce, () => terminer(t, true));
  }

  /** Les deux faces de la feuille qui tourne (copies décoratives). */
  function faces(sens: Sens, vers: number, large: boolean) {
    const de = chapitres[courant];
    const a = chapitres[vers];
    if (large) {
      const gauche = (c: HTMLElement) => c.querySelector("[data-page-gauche]");
      const droite = (c: HTMLElement) => c.querySelector("[data-page-droite]");
      // La feuille : recto = une page de droite, verso = la page de gauche suivante
      return { recto: copie(sens > 0 ? droite(de) : droite(a)), verso: copie(sens > 0 ? gauche(a) : gauche(de)) };
    }
    // Une page à la fois : au dos, le vélin où l'on devine l'encre à l'envers
    const pageQuiTourne = sens > 0 ? de : a;
    const verso = copie(pageQuiTourne);
    verso.classList.add("dos-page");
    verso.querySelectorAll<HTMLElement>(".page__gravure").forEach((n) => (n.style.visibility = "hidden"));
    return { recto: copie(pageQuiTourne), verso };
  }

  /** Prépare la feuille qui tourne, la page figée et la page d'en dessous. */
  function preparer(sens: Sens, vers: number): Tour {
    const large = grandEcran();
    const r = pages.getBoundingClientRect();
    const largeur = large ? r.width / 2 : r.width;
    const de = chapitres[courant];
    const a = chapitres[vers];
    let dessous = a;
    // La feuille préparée d'avance (page suivante), si elle convient
    const pret = reprendreReserve(sens, vers, large, largeur);
    fige.replaceChildren();
    fige.hidden = true;
    if (large) {
      fige.replaceChildren(copie(de.querySelector(sens > 0 ? "[data-page-gauche]" : "[data-page-droite]")));
      pages.style.setProperty("--fige-x", sens > 0 ? "0px" : `${largeur}px`);
      fige.hidden = false;
    } else if (sens < 0) dessous = de;
    pages.style.setProperty("--lp", `${largeur}px`);
    let t: Tour;
    if (pret) t = pret;
    else {
      const n = large ? 18 : 14;
      t = { sens, vers, n, largeur, bandes: [], lumRecto: [], lumVerso: [], q: 0 };
      const { recto, verso } = faces(sens, vers, large);
      feuille.replaceChildren();
      for (let i = 0; i < n; i++) ajouterBande(t, i, recto, verso);
    }
    de.classList.remove("chapitre--active");
    if (de !== dessous) de.classList.add("chapitre--partant");
    dessous.classList.add("chapitre--dessous");
    feuille.hidden = false;
    poser(t, 0);
    return t;
  }

  /** Ajoute la bande i de la feuille (recto et verso), dans la bande précédente. */
  function ajouterBande(t: Tour, i: number, recto: Element, verso: Element) {
    const w = t.largeur / t.n;
    const face = (cote: "recto" | "verso", modele: Element, decalage: number) => {
      const f = document.createElement("div");
      f.className = `bande__face bande__face--${cote}`;
      const contenu = document.createElement("div");
      contenu.className = "bande__contenu";
      contenu.style.left = `${decalage}px`;
      contenu.style.width = `${t.largeur}px`;
      contenu.append(modele.cloneNode(true));
      const lumiere = document.createElement("span");
      lumiere.className = "bande__lumiere";
      f.append(contenu, lumiere);
      (cote === "recto" ? t.lumRecto : t.lumVerso).push(lumiere);
      return f;
    };
    const bande = document.createElement("div");
    bande.className = "bande";
    bande.style.width = `${w}px`;
    bande.append(face("recto", recto, -i * w), face("verso", verso, (i + 1) * w + 1 - t.largeur));
    (i === 0 ? feuille : t.bandes[i - 1]).append(bande);
    t.bandes.push(bande);
  }

  // ----- La feuille suivante, préparée d'avance -----
  // Une feuille qui tourne, ce sont 14 à 18 bandes, chacune avec deux copies
  // de page : les construire et les mettre en page au moment du clic retardait
  // le début du tour (plus d'une demi-seconde sur un petit téléphone). La
  // feuille de la page suivante se prépare donc pendant que l'on lit, une
  // bande à la fois quand le navigateur n'a rien d'autre à faire, invisible
  // (opacité nulle : rien n'est dessiné). Au clic, il ne reste qu'à la montrer.
  interface Reserve {
    sens: Sens;
    vers: number;
    large: boolean;
    t: Tour;
    recto: Element;
    verso: Element;
  }
  let reserve: Reserve | null = null;
  let etapeReserve = 0;
  let gravuresPretes: Promise<void> = Promise.resolve();

  function annulerReserve() {
    annulerPlusTard(etapeReserve);
    etapeReserve = 0;
    if (!reserve) return;
    reserve = null;
    feuille.classList.remove("feuille--reserve");
    if (!tour) {
      feuille.replaceChildren();
      feuille.hidden = true;
    }
  }

  function planifierReserve() {
    annulerReserve();
    if (toutAffiche || g.dataset.etat !== "ouvert" || courant >= dernier || moinsDAnimations()) return;
    void gravuresPretes.then(() => {
      if (!reserve && !etapeReserve) etapeReserve = plusTard(avancerReserve);
    });
  }

  function avancerReserve() {
    etapeReserve = 0;
    if (toutAffiche || g.dataset.etat !== "ouvert" || moinsDAnimations()) return;
    if (tour || geste) {
      // un tour est en cours : on reprendra après
      etapeReserve = plusTard(avancerReserve);
      return;
    }
    if (!reserve) {
      const vers = courant + 1;
      if (vers > dernier) return;
      const large = grandEcran();
      const r = pages.getBoundingClientRect();
      const largeur = large ? r.width / 2 : r.width;
      const n = large ? 18 : 14;
      reserve = {
        sens: 1,
        vers,
        large,
        t: { sens: 1, vers, n, largeur, bandes: [], lumRecto: [], lumVerso: [], q: 0 },
        ...faces(1, vers, large),
      };
      pages.style.setProperty("--lp", `${largeur}px`);
      feuille.replaceChildren();
      feuille.classList.add("feuille--reserve");
      feuille.hidden = false;
    }
    const { t } = reserve;
    ajouterBande(t, t.bandes.length, reserve.recto, reserve.verso);
    // mise en page tout de suite, dans ce temps libre (pas dans l'image suivante)
    void feuille.offsetWidth;
    if (t.bandes.length < t.n) etapeReserve = plusTard(avancerReserve);
  }

  /** La feuille d'avance, terminée, si elle correspond au tour demandé (sinon null). */
  function reprendreReserve(sens: Sens, vers: number, large: boolean, largeur: number): Tour | null {
    const r = reserve;
    if (!r || r.sens !== sens || r.vers !== vers || r.large !== large || Math.abs(r.t.largeur - largeur) > 0.5) {
      annulerReserve();
      return null;
    }
    annulerPlusTard(etapeReserve);
    etapeReserve = 0;
    while (r.t.bandes.length < r.t.n) ajouterBande(r.t, r.t.bandes.length, r.recto, r.verso);
    reserve = null;
    feuille.classList.remove("feuille--reserve");
    return r.t;
  }

  /** Courbe la feuille pour l'avancée q, l'éclaire et pose son ombre. */
  function poser(t: Tour, q: number) {
    t.q = q;
    const th = (s: number) => (t.sens > 0 ? angleFeuille(s, q) : Math.PI - angleFeuille(s, q));
    let prec = 0;
    let x = 0;
    let z = 0;
    let xMax = 0;
    let xMin = 0;
    let zMax = 0;
    let zAuMin = 0;
    for (let i = 0; i < t.n; i++) {
      const a = th(i / t.n);
      const m = th((i + 0.5) / t.n);
      const b = th((i + 1) / t.n);
      t.bandes[i].style.transform = `rotateY(${(prec - m).toFixed(4)}rad)`;
      prec = m;
      t.lumRecto[i].style.background = `linear-gradient(90deg,${teinte(a, true)},${teinte(m, true)},${teinte(b, true)})`;
      t.lumVerso[i].style.background = `linear-gradient(90deg,${teinte(b, false)},${teinte(m, false)},${teinte(a, false)})`;
      x += Math.cos(m) / t.n;
      z += Math.sin(m) / t.n;
      if (x > xMax) xMax = x;
      if (x < xMin) {
        xMin = x;
        zAuMin = z;
      }
      if (z > zMax) zMax = z;
    }
    const L = t.largeur;
    // Ombre portée sur la page de droite, au pied de la courbe
    const lD = (0.05 + 0.55 * zMax) * L;
    ombreDroite.style.transform = `translateX(${(xMax * L).toFixed(1)}px) scaleX(${(lD / 100).toFixed(3)})`;
    ombreDroite.style.opacity = xMax < 0.999 ? Math.min(1, zMax * 5).toFixed(3) : "0";
    // Ombre sur la page de gauche quand la feuille s'y pose
    const lG = (0.04 + 0.6 * zAuMin) * L;
    ombreGauche.style.transform = `translateX(${(xMin * L - lG).toFixed(1)}px) scaleX(${(lG / 100).toFixed(3)})`;
    ombreGauche.style.opacity = xMin < -0.02 ? Math.min(1, zAuMin * 5 + 0.15).toFixed(3) : "0";
  }

  /** Avancée q pour laquelle le bord libre de la feuille est en x (en largeurs de page). */
  const tableBord: number[] = [];
  for (let k = 0; k <= 64; k++) {
    const q = k / 64;
    let x = 0;
    for (let i = 0; i < 24; i++) x += Math.cos(angleFeuille((i + 0.5) / 24, q)) / 24;
    tableBord.push(x);
  }
  function avanceePour(x: number) {
    if (x >= tableBord[0]) return 0;
    if (x <= tableBord[64]) return 1;
    let k = 0;
    while (k < 63 && tableBord[k + 1] > x) k++;
    const f = (tableBord[k] - x) / (tableBord[k] - tableBord[k + 1]);
    return (k + f) / 64;
  }

  function animer(t: Tour, cible: number, duree: number, courbe: (k: number) => number, fin: () => void) {
    const depart = t.q;
    const debut = performance.now();
    const etape = (maintenant: number) => {
      if (tour !== t) return;
      const k = Math.min(1, (maintenant - debut) / duree);
      poser(t, depart + (cible - depart) * courbe(k));
      if (k < 1) requestAnimationFrame(etape);
      else fin();
    };
    requestAnimationFrame(etape);
  }

  function terminer(t: Tour, fait: boolean) {
    if (tour !== t) return;
    const focus = chapitres[courant].contains(document.activeElement);
    feuille.replaceChildren();
    feuille.hidden = true;
    fige.replaceChildren();
    fige.hidden = true;
    ombreDroite.style.opacity = "0";
    ombreGauche.style.opacity = "0";
    tour = null;
    if (fait) {
      activer(t.vers);
      if (focus) viser(chapitres[t.vers]);
      montrerLeHaut();
    } else {
      activer(courant, false);
    }
    if (suite !== null) {
      const s = suite;
      suite = null;
      aller(s);
    } else planifierReserve();
  }

  // ----- Gravures en image, pour les feuilles qui tournent -----
  // Chaque copie d'une page referait le calcul du filtre « gravure » (une
  // trentaine de bandes par feuille) : on le fait une fois par illustration,
  // dans une image que toutes les bandes partagent. Même rendu, au pixel près.
  const gravures = new Map<Element, { w: number; h: number; url: string; image: HTMLImageElement }>();
  let gravuresEnCours = false;
  const plusTard = (f: () => void) =>
    "requestIdleCallback" in window ? requestIdleCallback(f, { timeout: 1500 }) : window.setTimeout(f, 300);
  const annulerPlusTard = (id: number) =>
    "cancelIdleCallback" in window ? cancelIdleCallback(id) : clearTimeout(id);
  let minuteurTaille = 0;
  window.addEventListener("resize", () => {
    clearTimeout(minuteurTaille);
    if (!tour) annulerReserve();
    minuteurTaille = window.setTimeout(() => g.dataset.etat === "ouvert" && plusTard(() => void regraver().then(planifierReserve)), 400);
  });
  /** Prépare les gravures en image ; la feuille d'avance les attend. */
  function regraver() {
    gravuresPretes = preparerGravures();
    return gravuresPretes;
  }

  // Le vélin des pages ne sert qu'une fois le livre ouvert : on le charge après la page,
  // ou dès que la main s'approche de la couverture
  const velin = () => g.classList.add("grimoire--velin");
  const auRepos = () => {
    plusTard(velin);
    plusTard(preparerCouverture);
  };
  if (document.readyState === "complete") auRepos();
  else window.addEventListener("load", auRepos, { once: true });
  for (const evt of ["pointerenter", "pointerdown", "focus"]) couverture.addEventListener(evt, velin, { once: true });

  async function preparerGravures() {
    const filtre = document.getElementById("grimoire-gravure");
    if (gravuresEnCours || !filtre) return;
    gravuresEnCours = true;
    const ns = "http://www.w3.org/2000/svg";
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    try {
      for (const svg of g.querySelectorAll(".livre__pages > .chapitre .page__gravure svg.vignette")) {
        const r = svg.getBoundingClientRect();
        const w = Math.round(r.width);
        const h = Math.round(r.height);
        const deja = gravures.get(svg);
        if (!w || !h || (deja && deja.w === w && deja.h === h)) continue;
        const dessin = svg.cloneNode(true) as SVGSVGElement;
        dessin.setAttribute("width", String(w));
        dessin.setAttribute("height", String(h));
        const f = filtre.cloneNode(true) as SVGFilterElement;
        f.setAttribute("filterUnits", "userSpaceOnUse");
        f.setAttribute("width", String(w));
        f.setAttribute("height", String(h));
        const racine = document.createElementNS(ns, "svg");
        racine.setAttribute("xmlns", ns);
        racine.setAttribute("width", String(w * dpr));
        racine.setAttribute("height", String(h * dpr));
        racine.setAttribute("viewBox", `0 0 ${w} ${h}`);
        const defs = document.createElementNS(ns, "defs");
        defs.append(f);
        const groupe = document.createElementNS(ns, "g");
        groupe.setAttribute("filter", `url(#${f.id})`);
        groupe.append(dessin);
        racine.append(defs, groupe);
        const source = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(racine)], { type: "image/svg+xml" }));
        const image = new Image();
        image.src = source;
        await image.decode();
        const toile = document.createElement("canvas");
        toile.width = w * dpr;
        toile.height = h * dpr;
        toile.getContext("2d")?.drawImage(image, 0, 0);
        URL.revokeObjectURL(source);
        const png = await new Promise<Blob | null>((ok) => toile.toBlob(ok, "image/png"));
        if (!png) continue;
        // L'image reste décodée en mémoire : les copies s'affichent dès la première image du tour
        const pret = new Image();
        pret.src = URL.createObjectURL(png);
        await pret.decode();
        if (deja) URL.revokeObjectURL(deja.url);
        gravures.set(svg, { w, h, url: pret.src, image: pret });
      }
    } catch {
      /* navigateur qui refuse : les copies gardent le dessin vectoriel */
    }
    gravuresEnCours = false;
  }

  /** Dans une copie, remplace chaque illustration par sa gravure en image (si elle est prête). */
  function graver(source: Element, c: HTMLElement) {
    const originaux = source.querySelectorAll(".page__gravure svg.vignette");
    c.querySelectorAll(".page__gravure svg.vignette").forEach((svg, i) => {
      const o = originaux[i];
      const gravure = o && gravures.get(o);
      if (!gravure) return;
      const r = o.getBoundingClientRect();
      if (Math.round(r.width) !== gravure.w || Math.round(r.height) !== gravure.h) return;
      const img = document.createElement("img");
      img.className = "vignette";
      img.alt = "";
      img.width = gravure.w;
      img.height = gravure.h;
      img.decoding = "sync";
      img.src = gravure.url;
      svg.replaceWith(img);
    });
  }

  /**
   * Copie décorative d'un morceau de page. Les identifiants sont renommés
   * (titres, dégradés et découpes des illustrations) : sinon les copies
   * pointeraient vers ceux du chapitre caché, et leurs dessins disparaîtraient.
   */
  let numeroCopie = 0;
  function copie(element: Element | null) {
    const c = (element ? element.cloneNode(true) : document.createElement("div")) as HTMLElement;
    const suffixe = `-copie${++numeroCopie}`;
    const noms = new Map<string, string>();
    if (c.id) c.removeAttribute("id");
    c.removeAttribute("aria-labelledby");
    c.classList.remove("chapitre--active", "chapitre--dessous", "chapitre--partant");
    c.querySelectorAll("[id]").forEach((n) => {
      noms.set(n.id, n.id + suffixe);
      n.id = n.id + suffixe;
    });
    c.querySelectorAll("[tabindex]").forEach((n) => n.removeAttribute("tabindex"));
    if (element) graver(element, c);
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

  /** Sur téléphone, la nouvelle page se lit depuis le haut : on y remonte si besoin. */
  function montrerLeHaut() {
    if (grandEcran()) return;
    const entete = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    if (livre.getBoundingClientRect().top < entete) {
      livre.scrollIntoView({ behavior: moinsDAnimations() ? "auto" : "smooth", block: "start" });
    }
  }
}

// En dernier : les constantes du module sont prêtes.
const grimoire = document.querySelector<HTMLElement>("[data-grimoire]");
if (grimoire) initialiser(grimoire);
