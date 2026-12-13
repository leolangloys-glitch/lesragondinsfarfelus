// Le tour de cartes du cabinet (« La prédiction scellée »), joué en boucle
// dans la vraie page, comme un vrai participant : il pose le doigt sur une
// carte au hasard, suit les consignes affichées, se promène par un chemin
// permis tiré au hasard, et regarde quelles cartes s'envolent.
//
// À chaque partie : le doigt ne doit jamais être sur une carte qui s'envole,
// la dernière carte doit être sous le doigt, et c'est la prédiction de
// l'enveloppe. Pour chaque donne jouée, on vérifie aussi TOUS les chemins
// permis (calcul exact, sans les énumérer un par un).
//
// Le rapport ne dit rien de la méthode : il compte les parties et les chemins.
import { pathToFileURL } from "node:url";
import path from "node:path";
import { DEPOT, surveiller, ESPION_CSP, bloquerExterieur, attendre } from "./outils.mjs";

const URL_TOUR = "/cabinet/tour-de-cartes/";
const COTE = 4;
const NOMBRES = { une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8 };

const voisinesDe = (i) => {
  const l = Math.floor(i / COTE), c = i % COTE, v = [];
  if (l > 0) v.push(i - COTE);
  if (l < COTE - 1) v.push(i + COTE);
  if (c > 0) v.push(i - 1);
  if (c < COTE - 1) v.push(i + 1);
  return v;
};
/** « As de pique » → 1, « 7 de cœur » → 7 */
const valeur = (nom) => (/^as\b/i.test(nom) ? 1 : parseInt(nom, 10));
/** « Le 7 de cœur. », « L'as de pique. », « 7 de cœur » → « 7 de cœur », « as de pique » */
const normaliser = (t) =>
  t
    .replace(/[  ]/g, " ")
    .trim()
    .replace(/\.$/, "")
    .replace(/^(le |l'|l’)/i, "")
    .toLowerCase();
const auHasard = (t) => t[Math.floor(Math.random() * t.length)];

/**
 * Tous les chemins permis d'une donne, calculés exactement (nombre de chemins
 * arrivant sur chaque place, vague après vague). Renvoie le nombre de chemins
 * et, s'il y en a, le premier problème rencontré.
 */
export function tousLesChemins(valeurs, vagues, pas, derniere) {
  const presentes = new Array(16).fill(true);
  const marcher = (compte, n) => {
    let c = compte;
    for (let k = 0; k < n; k++) {
      const suivant = new Array(16).fill(0);
      for (let i = 0; i < 16; i++) {
        if (!c[i]) continue;
        const v = voisinesDe(i).filter((j) => presentes[j]);
        if (!v.length) return { bloque: i };
        for (const j of v) suivant[j] += c[i];
      }
      c = suivant;
    }
    return { compte: c };
  };
  // la promenade de départ : autant de pas que la valeur de la carte choisie
  let compte = new Array(16).fill(0);
  for (let depart = 0; depart < 16; depart++) {
    const init = new Array(16).fill(0);
    init[depart] = 1;
    const r = marcher(init, valeurs[depart]);
    if (r.bloque !== undefined) return { chemins: 0, probleme: `doigt bloqué en ${r.bloque}` };
    r.compte.forEach((n, i) => (compte[i] += n));
  }
  for (let v = 0; v < vagues.length; v++) {
    const touches = vagues[v].filter((i) => compte[i] > 0);
    if (touches.length) return { chemins: 0, probleme: `un chemin permis finit sur une carte retirée à la vague ${v + 1}` };
    vagues[v].forEach((i) => (presentes[i] = false));
    if (v < vagues.length - 1) {
      const r = marcher(compte, pas[v]);
      if (r.bloque !== undefined) return { chemins: 0, probleme: `un doigt peut rester bloqué (vague ${v + 1})` };
      compte = r.compte;
    }
  }
  const total = compte.reduce((a, b) => a + b, 0);
  const ailleurs = compte.some((n, i) => n > 0 && i !== derniere);
  return ailleurs ? { chemins: total, probleme: "un chemin permis ne finit pas sur la dernière carte" } : { chemins: total };
}

/** Dans la page : le journal de tout ce qui s'affiche (titre, annonce, bouton), pour vérifier qu'un appui ne fait qu'un pas. */
const JOURNAL = () => {
  window.__journal = [];
  // diagnostic : où le dernier toucher a commencé (un clic qui suit un toucher
  // commencé sur le bouton, mais qui arrive sur un lien, est un clic « fantôme »)
  let toucher = null;
  document.addEventListener(
    "touchstart",
    (e) => {
      toucher = { surBouton: !!e.target?.closest?.("[data-bouton]"), t: performance.now() };
    },
    true,
  );
  // diagnostic : un lien touché pendant le tour est noté (il survit au changement de page)
  document.addEventListener(
    "click",
    (e) => {
      const a = e.target?.closest?.("a[href], button");
      if (!a || a.matches("[data-bouton]")) return;
      const b = document.querySelector("[data-bouton]");
      const x = {
        lien: a.getAttribute("href") || [...a.attributes].map((t) => t.name).filter((n) => n.startsWith("data-")).join(" ") || a.tagName,
        texte: a.textContent.replace(/\s+/g, " ").trim().slice(0, 40),
        titre: document.querySelector("[data-titre]")?.textContent.replace(/\s+/g, " ").trim(),
        bouton: b ? `${b.hidden ? "caché" : "visible"}${b.getAttribute("aria-disabled") === "true" ? ", inactif" : ""}` : "?",
        confiance: e.isTrusted,
        point: `${Math.round(e.clientX)},${Math.round(e.clientY)}`,
        toucher: toucher ? `commencé ${toucher.surBouton ? "sur le bouton" : "ailleurs"}, il y a ${Math.round(performance.now() - toucher.t)} ms` : "aucun",
      };
      try {
        sessionStorage.setItem("__liens", JSON.stringify([...JSON.parse(sessionStorage.getItem("__liens") || "[]"), x].slice(-3)));
      } catch {}
    },
    true,
  );
  const noter = () => {
    const t = document.querySelector("[data-titre]");
    if (!t) return;
    const b = document.querySelector("[data-bouton]");
    const j = {
      titre: t.textContent.replace(/\s+/g, " ").trim(),
      annonce: document.querySelector("[data-annonce]").textContent.replace(/\s+/g, " ").trim(),
      attente: b.getAttribute("aria-disabled") === "true",
    };
    const d = window.__journal[window.__journal.length - 1];
    if (!d || d.titre !== j.titre || d.annonce !== j.annonce || d.attente !== j.attente) window.__journal.push(j);
  };
  document.addEventListener("DOMContentLoaded", () => {
    const racine = document.querySelector("[data-tour]");
    if (racine) new MutationObserver(noter).observe(racine, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["aria-disabled", "hidden"] });
  });
};

/** L'état de la page, lu comme le verrait le participant. */
const lire = (page) =>
  page.evaluate(() => {
    const q = (s) => document.querySelector(s);
    const b = q("[data-bouton]");
    return {
      etape: q("[data-etape]").textContent.trim(),
      titre: q("[data-titre]").textContent.replace(/\s+/g, " ").trim(),
      texte: q("[data-texte]").textContent.replace(/\s+/g, " ").trim(),
      annonce: q("[data-annonce]").textContent.replace(/\s+/g, " ").trim(),
      bouton: b.textContent.trim(),
      attente: b.getAttribute("aria-disabled") === "true",
      cache: b.hidden,
      bilan: !q("[data-bilan]").hidden,
      places: [...document.querySelectorAll("[data-place]")].map((p) => ({
        nom: p.querySelector("[data-nom]").textContent.trim(),
        vide: p.classList.contains("tc-place--vide"),
        retrait: p.classList.contains("tc-place--retrait"),
        elue: p.classList.contains("tc-place--elue"),
      })),
    };
  });

export async function verifierTour({ navigateur, base, rapport, options = {} }) {
  const r = rapport.categorie("6. Tour de cartes en boucle");
  const objectif = Number(options.parties || 510);
  const stats = { parties: 0, simules: 0, chemins: 0, variantes: new Set(), modes: {}, doubles: 0, rapides: 0, pendantVague: 0, clavier: 0 };
  const echecs = [];
  let variantesConnues = null;
  try {
    const d = await import(pathToFileURL(path.join(DEPOT, "src/data/tour-de-cartes.ts")).href);
    variantesConnues = new Set();
    for (const der of d.DEROULES) for (const t of d.SYMETRIES) variantesConnues.add(JSON.stringify(der.vagues.map((v) => v.map(t).sort((a, b) => a - b))));
  } catch {
    /* Node sans prise en charge du TypeScript : on ne compte pas les variantes */
  }

  const TAILLES = [
    { nom: "téléphone 390×844", ctx: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }, appuis: ["toucher", "toucher", "clic"] },
    { nom: "tablette 768×1024", ctx: { viewport: { width: 768, height: 1024 }, hasTouch: true }, appuis: ["toucher", "clic"] },
    { nom: "ordinateur 1280×800", ctx: { viewport: { width: 1280, height: 800 } }, appuis: ["clic", "clavier", "clavier"] },
  ];

  /** Une partie complète. */
  async function partie(page, { horloge, appui, premiere, depuis, taille, mouvement }) {
    const ecoule = async (ms) => (horloge ? page.clock.runFor(ms) : attendre(ms));
    const bouton = page.locator("[data-bouton]");
    let doigt = 0;
    /** Ce qui s'est affiché depuis la dernière lecture (titres, annonces, bouton). */
    const journal = () => page.evaluate(() => (window.__journal || []).splice(0));
    /** Attendre que la page attende de nouveau le participant (bouton actif, ou prédiction ouverte). */
    const pret = async () => {
      for (let k = 0; k < 120; k++) {
        const ok = await page.evaluate(() => {
          const b = document.querySelector("[data-bouton]");
          if (b.hidden) return !document.querySelector("[data-bilan]").hidden;
          return b.getAttribute("aria-disabled") !== "true";
        });
        if (ok) return;
        await ecoule(horloge ? 300 : 100);
      }
      throw new Error("la page ne rend pas la main (bouton inactif)");
    };
    /**
     * Comme un humain, on attend que la page ne défile plus (la page fait
     * défiler le plateau en douceur au départ et à la fin) avant de toucher :
     * personne ne vise un bouton qui glisse encore sous le doigt.
     */
    const calme = async () => {
      let avant = -1;
      for (let k = 0; k < 40; k++) {
        const y = await page.evaluate(() => scrollY);
        if (y === avant) return;
        avant = y;
        await attendre(60);
      }
    };
    /**
     * Rappuyer tout de suite sur le bouton, là où il est affiché (même
     * inactif) : un doigt pressé tape où il voit le bouton. S'il n'est plus là
     * (caché, ou autre chose dessus), on ne tape pas à l'aveugle.
     */
    const rappuyer = async () => {
      // En temps accéléré, l'horloge est figée : on la laisse avancer de 100 ms
      // (l'écart d'un double appui humain) pour que la page ait traité l'appui
      // précédent, comme en vrai. Sinon l'outil retape un bouton que la page
      // allait déjà cacher (vérifié en temps réel : 0, 40, 90, 150 ms… sans
      // aucun lien touché par erreur).
      if (horloge) await page.clock.runFor(100);
      const point = await page.evaluate(() => {
        const b = document.querySelector("[data-bouton]");
        if (!b || b.hidden) return null;
        const r = b.getBoundingClientRect();
        const x = r.left + r.width / 2, y = r.top + r.height / 2;
        if (y < 0 || y > innerHeight || !b.contains(document.elementFromPoint(x, y))) return null;
        return { x, y };
      });
      if (!point) return false;
      if (appui === "toucher") await page.touchscreen.tap(point.x, point.y);
      else await page.mouse.click(point.x, point.y);
      return true;
    };
    const survolerDoigt = async () => {
      await calme();
      const boite = await page.locator(`[data-place="${doigt}"]`).boundingBox();
      if (boite) await page.mouse.move(boite.x + boite.width / 2, boite.y + boite.height / 2);
      return boite;
    };
    /**
     * Appuyer une fois (bouton, ou Entrée / Espace / → le curseur sur la
     * carte), avec parfois un double appui, une rafale, ou un appui
     * impatient pendant les retraits. Renvoie les titres affichés jusqu'à ce
     * que la page rende la main : un seul pas doit avoir été fait.
     */
    const appuyer = async ({ surBouton = false, perturber = true } = {}) => {
      await ecoule(620); // un humain ne rappuie pas en moins d'une demi-seconde
      await journal(); // on oublie ce qui précède
      const x = perturber ? Math.random() : 1;
      const double = x < 0.18;
      const rafale = !double && x < 0.28;
      await calme();
      if (appui === "clavier" && !surBouton && Math.random() < 0.75) {
        // le curseur reste sur la carte : un clic dessus (rien ne se passe), puis une touche
        await survolerDoigt();
        await page.mouse.down();
        await page.mouse.up();
        stats.clavier++;
        const touche = auHasard(["Enter", "Space", "ArrowRight"]);
        await page.keyboard.press(touche);
        if (double || rafale) await page.keyboard.press(touche);
      } else if (appui === "clavier") {
        await bouton.focus();
        await page.keyboard.press(auHasard(["Enter", "Space"]));
        if (double || rafale) await page.keyboard.press("Enter");
      } else if (appui === "toucher") {
        await bouton.tap();
        if (double) await rappuyer();
        if (rafale) for (let k = 0; k < 3; k++) await rappuyer();
      } else {
        if (double) await bouton.dblclick();
        else await bouton.click();
        if (rafale) for (let k = 0; k < 3; k++) await rappuyer();
      }
      if (double) stats.doubles++;
      if (rafale) stats.rapides++;
      // un participant impatient appuie pendant que les cartes s'envolent : rien ne doit se passer
      if (perturber && !mouvement && Math.random() < 0.3) {
        const enAttente = await bouton.getAttribute("aria-disabled");
        if (enAttente === "true" && (await rappuyer())) stats.pendantVague++;
      }
      // la page doit d'abord réagir, puis rendre la main
      let vu = [];
      for (let k = 0; k < 40 && !vu.length; k++) {
        vu = await journal();
        if (!vu.length) await ecoule(horloge ? 100 : 50);
      }
      await pret();
      vu = vu.concat(await journal());
      // les titres successifs (sans répétition)
      const titres = vu.map((j) => j.titre).filter((t, i, a) => i === 0 || t !== a[i - 1]);
      return { titres, vu };
    };
    const verifierUnPas = (titres, attendu, contexte) => {
      // un seul pas : le titre attendu, éventuellement précédé des retraits d'une seule vague
      const retraits = titres.filter((t) => /^Je retire/.test(t));
      if (retraits.length > 1) throw new Error(`${contexte} : un appui a fait sauter une étape (${titres.join(" → ")})`);
      const fin = titres[titres.length - 1];
      if (!attendu.test(fin || "")) throw new Error(`${contexte} : consigne « ${fin} » au lieu de ${attendu} (${titres.join(" → ")})`);
    };

    // 1. Commencer (ou rejouer)
    let e = await lire(page);
    if (depuis === "deja") {
      // après « Recommencer », la partie reprend toute seule à l'étape 1
      if (e.titre !== "Posez le doigt") throw new Error(`après « Recommencer » : « ${e.titre} »`);
    } else if (depuis === "rejouer") {
      if (!e.bilan) throw new Error("pas de bouton Rejouer");
      await ecoule(620);
      await calme();
      if (appui === "toucher") await page.locator("[data-rejouer]").tap();
      else await page.locator("[data-rejouer]").click();
      await pret();
    } else {
      if (e.bouton !== "Commencer le tour") throw new Error(`bouton de départ : « ${e.bouton} »`);
      const { titres } = await appuyer({ surBouton: true });
      verifierUnPas(titres, /^Posez le doigt$/, "départ");
    }
    e = await lire(page);
    if (e.titre !== "Posez le doigt" || e.bouton !== "J'y suis" || e.etape !== "Étape 1 sur 6") throw new Error(`étape 1 : « ${e.etape} / ${e.titre} / ${e.bouton} »`);
    const cartes = e.places.map((p) => p.nom);
    if (new Set(cartes).size !== 16 || cartes.some((n) => !(valeur(n) >= 1))) throw new Error("donne illisible : " + cartes.join(", "));
    if (e.places.some((p) => p.vide || p.elue)) throw new Error("une place reste vide au début de la partie");

    // 2. Le doigt se pose sur une carte au hasard, puis se promène
    doigt = Math.floor(Math.random() * 16);
    const chemin = [doigt];
    let r1 = await appuyer();
    verifierUnPas(r1.titres, /^Promenez-vous$/, "étape 2");
    e = await lire(page);
    if (!/valeur de la vôtre/.test(e.texte)) throw new Error("consigne de promenade absente");
    const promenade = valeur(cartes[doigt]);
    for (let k = 0; k < promenade; k++) {
      doigt = auHasard(voisinesDe(doigt));
      chemin.push(doigt);
    }

    // 3. Les vagues
    const vagues = [];
    const pas = [];
    let dejaVides = new Set();
    for (let v = 0; v < 6; v++) {
      const { titres, vu } = await appuyer();
      verifierUnPas(titres, /^(Avancez|Il n'en reste qu'une$)/, `vague ${v + 1}`);
      const retrait = vu.find((j) => /^Je retire/.test(j.titre));
      if (!retrait) throw new Error(`vague ${v + 1} : aucune consigne « Je retire… »`);
      if (!retrait.attente) throw new Error(`vague ${v + 1} : le bouton reste actif pendant les retraits`);
      e = await lire(page);
      const vides = new Set(e.places.map((p, i) => (p.vide ? i : -1)).filter((i) => i >= 0));
      const vague = [...vides].filter((i) => !dejaVides.has(i));
      if ([...dejaVides].some((i) => !vides.has(i))) throw new Error(`vague ${v + 1} : une carte retirée est revenue`);
      dejaVides = vides;
      if (!vague.length) throw new Error(`vague ${v + 1} : aucune carte retirée`);
      const mot = (retrait.titre.match(/(une|deux|trois|quatre|cinq|six|sept|huit)/) || [])[1];
      if (mot && NOMBRES[mot] !== vague.length) throw new Error(`vague ${v + 1} : « ${mot} » annoncé, ${vague.length} retirées`);
      // ce que le lecteur d'écran a annoncé correspond aux cartes retirées
      for (const i of vague) if (!normaliser(retrait.annonce).includes(normaliser(cartes[i]))) throw new Error(`vague ${v + 1} : ${cartes[i]} retirée sans être annoncée`);
      vagues.push(vague);
      if (vague.includes(doigt)) throw new Error(`vague ${v + 1} : la carte sous le doigt (${cartes[doigt]}) s'est envolée — chemin ${chemin.join("→")}`);
      if (vides.size === 15) {
        if (e.titre !== "Il n'en reste qu'une") throw new Error(`fin : consigne « ${e.titre} »`);
        const elue = e.places.findIndex((p) => p.elue);
        if (elue !== doigt) throw new Error(`la dernière carte (${cartes[elue]}) n'est pas sous le doigt (${cartes[doigt]})`);
        if (e.bouton !== "Ouvrir la prédiction") throw new Error(`bouton « ${e.bouton} » à la fin`);
        break;
      }
      const m = e.titre.match(/^Avancez (?:de (\d+) cartes|d'une seule carte)$/);
      if (!m) throw new Error(`après la vague ${v + 1} : consigne « ${e.titre} »`);
      const n = m[1] ? Number(m[1]) : 1;
      pas.push(n);
      for (let k = 0; k < n; k++) {
        const possibles = voisinesDe(doigt).filter((j) => !vides.has(j));
        if (!possibles.length) throw new Error(`le doigt est bloqué en ${doigt} après la vague ${v + 1}`);
        doigt = auHasard(possibles);
        chemin.push(doigt);
      }
    }
    if (dejaVides.size !== 15) throw new Error(`${16 - dejaVides.size} cartes restent après six vagues`);

    // 4. L'enveloppe
    await appuyer({ perturber: false });
    e = await lire(page);
    if (!e.bilan) throw new Error("la prédiction ne s'ouvre pas");
    const prediction = normaliser(e.titre);
    if (prediction !== normaliser(cartes[doigt])) throw new Error(`prédiction « ${e.titre} » ≠ carte sous le doigt « ${cartes[doigt]} »`);
    const memeDessin = await page.evaluate((d) => {
      const a = document.querySelector("[data-prediction]").innerHTML;
      return a.length > 50 && a === document.querySelector(`[data-place="${d}"] [data-face]`).innerHTML;
    }, doigt);
    if (!memeDessin) throw new Error("le dessin de la prédiction n'est pas celui de la dernière carte");
    if (premiere && (prediction !== "7 de cœur" || !/7 DE COEUR/.test(e.texte))) throw new Error(`première partie : « ${e.titre} » au lieu du 7 de cœur`);
    if (!premiere && /7 DE COEUR/.test(e.texte)) throw new Error("le texte de la première partie revient");
    const focus = await page.evaluate(() => document.activeElement?.hasAttribute("data-titre"));
    if (!focus) throw new Error("après la révélation, le focus n'est pas sur la prédiction");

    // 5. Tous les chemins permis de cette donne
    const tous = tousLesChemins(cartes.map(valeur), vagues, pas, doigt);
    if (tous.probleme) throw new Error("donne fragile : " + tous.probleme);
    stats.chemins += tous.chemins;
    stats.simules++;
    const cle = JSON.stringify(vagues.map((v) => [...v].sort((a, b) => a - b)));
    stats.variantes.add(cle);
    if (variantesConnues && !variantesConnues.has(cle)) r.info(`déroulé inattendu (${taille}) : vérifié quand même, sans problème`);
    stats.parties++;
    stats.modes[appui] = (stats.modes[appui] || 0) + 1;
    return { prediction };
  }

  /** Une série de parties dans une même page. */
  async function serie(taille, { horloge, nombre, mouvement, nom }) {
    const ctx = await navigateur.newContext({ ...taille.ctx, reducedMotion: mouvement ? "reduce" : "no-preference" });
    await ctx.addInitScript(ESPION_CSP);
    await ctx.addInitScript(JOURNAL);
    // En temps accéléré, l'horloge de la page est figée entre deux avancées :
    // un défilement en douceur resterait à mi-course et l'outil viserait le
    // bouton à une place qu'il n'a plus. Les défilements y sont donc instantanés
    // (en temps réel, ils restent en douceur, et l'outil attend qu'ils finissent).
    if (horloge)
      await ctx.addInitScript(() => {
        const instantane = (o) => (o && typeof o === "object" ? { ...o, behavior: "instant" } : o);
        const si = Element.prototype.scrollIntoView;
        Element.prototype.scrollIntoView = function (o) {
          return si.call(this, instantane(o));
        };
        for (const nom of ["scrollTo", "scrollBy"]) {
          const f = window[nom];
          window[nom] = function (a, b) {
            return typeof a === "object" ? f.call(this, instantane(a)) : f.call(this, a, b);
          };
        }
        document.addEventListener("DOMContentLoaded", () => document.documentElement.style.setProperty("scroll-behavior", "auto", "important"));
      });
    await bloquerExterieur(ctx, base);
    const pb = [];
    let page, plante, navigations;
    /** Ouvre (ou rouvre, si l'onglet a planté ou quitté le tour) la page du tour. */
    const ouvrir = async () => {
      if (page && !page.isClosed() && !plante) {
        await page.goto(base + URL_TOUR, { waitUntil: "load" });
      } else {
        if (page && !page.isClosed()) await page.close().catch(() => {});
        page = await ctx.newPage();
        plante = false;
        navigations = [];
        page.on("crash", () => (plante = true));
        page.on("framenavigated", (f) => f === page.mainFrame() && navigations.push(f.url().replace(base, "")));
        const p = surveiller(page, { base });
        // les problèmes de chaque onglet sont regroupés
        const pousser = p.push.bind(p);
        p.push = (...x) => (pb.push(...x), pousser(...x));
        if (horloge) await page.clock.install();
        await page.goto(base + URL_TOUR, { waitUntil: "load" });
      }
      if (horloge) await page.clock.runFor(1500);
    };
    /** Où en était l'onglet au moment d'un échec (pour comprendre). */
    let liens = "";
    const etat = () => `adresse ${page.isClosed() ? "(onglet fermé)" : page.url().replace(base, "")}${plante ? ", onglet planté" : ""}, dernières navigations : ${navigations.slice(-3).join(" → ")}${liens ? `, liens touchés : ${liens}` : ""}`;
    const lireLiens = async () => {
      liens = await page.evaluate(() => sessionStorage.getItem("__liens") || "").catch(() => "");
      await page.evaluate(() => sessionStorage.removeItem("__liens")).catch(() => {});
    };
    // Un bouton « instable » (il bouge d'une image à l'autre) : on relève, sur
    // 20 images, sa position, le défilement et la hauteur de la page, pour
    // savoir ce qui bouge (défilement, mise en page, animation).
    const releverMouvement = async (err) => {
      if (!/not stable/.test(err.message)) return "";
      const releve = await page
        .evaluate(
          () =>
            new Promise((fin) => {
              const b = document.querySelector("[data-rejouer]");
              const vus = [];
              const image = () => {
                const r = b?.getBoundingClientRect();
                vus.push(`${Math.round(r?.top ?? -1)}/${Math.round(scrollY)}/${document.documentElement.scrollHeight}`);
                if (vus.length < 20) requestAnimationFrame(image);
                else fin(vus.join(" "));
              };
              image();
            }),
        )
        .catch((e) => `relevé impossible (${e.message})`);
      return ` [mouvement haut/défilement/hauteur : ${releve}]`;
    };
    await ouvrir();
    // la première partie terminée sur cet appareil est toujours celle du 7 de cœur ;
    // « Recommencer » garde la même donne, « Rejouer » en tire une nouvelle
    const dejaJoue = () => page.evaluate(() => Number(localStorage.getItem("ragondins-tour-de-cartes")) > 0);
    let premiere = !(await dejaJoue());
    let depuis = "debut";
    let jouees = 0;
    for (let k = 0; k < nombre; k++) {
      const appui = auHasard(taille.appuis);
      // de temps en temps : la page est rechargée (nouvelle donne au chargement)
      if (k > 0 && k % 23 === 0) {
        await ouvrir();
        depuis = "debut";
        premiere = !(await dejaJoue());
      }
      // de temps en temps : « Recommencer » au milieu d'une partie
      if (k > 0 && k % 17 === 0) {
        try {
          if (depuis === "rejouer") {
            await page.locator("[data-rejouer]").click();
            premiere = false;
          } else {
            await page.locator("[data-bouton]").click();
          }
          await (horloge ? page.clock.runFor(700) : attendre(700));
          await page.locator("[data-bouton]").click();
          await (horloge ? page.clock.runFor(700) : attendre(700));
          await page.locator("[data-recommencer]").click();
          const t = (await lire(page)).titre;
          if (t !== "Posez le doigt") throw new Error(`après « Recommencer » : « ${t} »`);
          // les retraits de la partie abandonnée ne touchent pas la nouvelle
          // (avant le 13/12/2026, des cartes s'envolaient une seconde après)
          await (horloge ? page.clock.runFor(2500) : attendre(2500));
          const vides = (await lire(page)).places.filter((p) => p.vide || p.elue).length;
          if (vides) throw new Error(`après « Recommencer », ${vides} place(s) vidée(s) par la partie abandonnée`);
          // la partie recommence : le participant repose son doigt (sans recliquer sur « Commencer »)
          depuis = "deja";
        } catch (err) {
          echecs.push(`${taille.nom}, ${nom}, « Recommencer » : ${err.message}`);
          r.echec(`${taille.nom} — ${nom} — « Recommencer »`, `${err.message} (${etat()})`);
          await ouvrir();
          depuis = "debut";
          premiere = !(await dejaJoue());
          continue;
        }
      }
      try {
        await partie(page, { horloge, appui, premiere: premiere && depuis !== "rejouer", depuis, taille: taille.nom, mouvement });
        jouees++;
      } catch (err) {
        const bouge = await releverMouvement(err);
        await lireLiens();
        echecs.push(`${taille.nom}, ${nom}, partie ${k + 1} (${appui}) : ${err.message}${bouge}`);
        r.echec(`${taille.nom} — ${nom} — partie ${k + 1} (${appui})`, `${err.message}${bouge} (${etat()})`);
        await ouvrir();
        depuis = "debut";
        premiere = !(await dejaJoue());
        continue;
      }
      premiere = false;
      depuis = "rejouer";
    }
    // la page « défi » d'un ami
    await page.goto(base + URL_TOUR + "?defi=1", { waitUntil: "load" });
    const ami = await page.evaluate(() => !document.querySelector("[data-ami]").hidden);
    await ctx.close();
    return { jouees, pb, ami };
  }

  const plan = [];
  const parTaille = Math.ceil(objectif / TAILLES.length);
  for (const t of TAILLES) {
    const reel = objectif >= 300 ? 4 : 1;
    const reduit = objectif >= 300 ? 16 : 2;
    plan.push({ t, nom: "temps réel", horloge: false, nombre: reel, mouvement: false });
    plan.push({ t, nom: "animations réduites", horloge: false, nombre: reduit, mouvement: true });
    plan.push({ t, nom: "temps accéléré", horloge: true, nombre: Math.max(1, parTaille - reel - reduit), mouvement: false });
  }
  const debut = Date.now();
  for (const s of plan) {
    const res = await serie(s.t, s);
    r.verifier(`${s.t.nom} — ${s.nom} : ${res.jouees} parties sur ${s.nombre} sans échec`, res.jouees === s.nombre, `${s.nombre - res.jouees} partie(s) en échec`);
    r.verifier(`${s.t.nom} — ${s.nom} : aucune erreur dans la page`, !res.pb.length, [...new Set(res.pb)].slice(0, 5).join(" | "));
    r.verifier(`${s.t.nom} — ${s.nom} : lien « défi » d'un ami reconnu`, res.ami);
  }
  r.info(
    `${stats.parties} parties complètes (${Object.entries(stats.modes).map(([k, v]) => `${v} ${k === "clic" ? "à la souris" : k === "toucher" ? "au doigt" : "au clavier"}`).join(", ")}) en ${Math.round((Date.now() - debut) / 1000)} s ; ` +
      `${stats.doubles} doubles appuis, ${stats.rapides} rafales d'appuis, ${stats.pendantVague} appuis pendant les retraits, ${stats.clavier} touches pressées le curseur sur la carte.`,
  );
  r.info(`${stats.simules} chemins joués au hasard par le doigt simulé ; ${stats.chemins.toLocaleString("fr-FR")} chemins permis vérifiés en tout sur les donnes jouées (calcul exact).`);
  if (variantesConnues) {
    const couvertes = [...stats.variantes].filter((k) => variantesConnues.has(k)).length;
    r.verifier(`toutes les variantes du tour ont été jouées (${couvertes} sur ${variantesConnues.size})`, couvertes === variantesConnues.size, `${variantesConnues.size - couvertes} jamais tirée(s) : relancer avec plus de parties (--parties=…)`);
  }
  r.verifier(`au moins ${objectif} parties complètes`, stats.parties >= objectif, `${stats.parties} seulement`);
  r.terminer();
  return { stats, echecs };
}
