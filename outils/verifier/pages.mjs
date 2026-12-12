// 1. Toutes les pages, à 390, 768 et 1280 px de large, en affichage normal,
// avec « réduire les animations » (le bouton du site) et en contraste renforcé
// (le réglage de l'appareil) : aucune erreur JavaScript ni de la console,
// aucune violation de la politique de sécurité (CSP), aucune requête en
// erreur, aucun service extérieur chargé sans clic, pas de défilement
// horizontal, et axe (WCAG 2.2 AA + bonnes pratiques) sans violation.
import { surveiller, ESPION_CSP, bloquerExterieur, axe, enParallele, attendre } from "./outils.mjs";

export const LARGEURS = [
  { l: 390, h: 844, mobile: true },
  { l: 768, h: 1024, mobile: false, toucher: true },
  { l: 1280, h: 800, mobile: false },
];
const MODES = [
  { nom: "normal" },
  { nom: "animations réduites", stockage: { "ragondins-mouvement": "reduit" } },
  { nom: "contraste renforcé", contexte: { contrast: "more" } },
];

/** Ce qui dépasse à droite de l'écran (les 3 premiers éléments). */
const DEBORDEMENT = () => {
  const L = document.documentElement.clientWidth;
  if (document.documentElement.scrollWidth <= L + 1) return null;
  const coupables = [];
  for (const el of document.body.querySelectorAll("*")) {
    const r = el.getBoundingClientRect();
    if (r.width && r.right > L + 1) {
      // un ancêtre qui coupe le débordement le rend invisible
      let a = el.parentElement, coupe = false;
      while (a && a !== document.body) {
        const s = getComputedStyle(a);
        if (/(hidden|clip|auto|scroll)/.test(s.overflowX)) {
          coupe = true;
          break;
        }
        a = a.parentElement;
      }
      if (!coupe) coupables.push(`${el.tagName.toLowerCase()}${el.id ? "#" + el.id : ""}${el.className && typeof el.className === "string" ? "." + el.className.trim().split(/\s+/).slice(0, 2).join(".") : ""} (${Math.round(r.right)} px)`);
      if (coupables.length >= 3) break;
    }
  }
  return `largeur ${document.documentElement.scrollWidth} px pour ${L} px : ${coupables.join(", ") || "?"}`;
};

export async function ouvrirPage(navigateur, base, chemin, { largeur, mode = MODES[0], avant } = {}) {
  const ctx = await navigateur.newContext({
    viewport: { width: largeur.l, height: largeur.h },
    isMobile: !!largeur.mobile,
    hasTouch: !!(largeur.mobile || largeur.toucher),
    ...(mode.contexte || {}),
  });
  await ctx.addInitScript(ESPION_CSP);
  if (mode.stockage)
    await ctx.addInitScript((s) => {
      for (const [k, v] of Object.entries(s)) try { localStorage.setItem(k, v); } catch {}
    }, mode.stockage);
  if (avant) await avant(ctx);
  const exterieur = await bloquerExterieur(ctx, base);
  const page = await ctx.newPage();
  const pb = surveiller(page, { base });
  const reponse = await page.goto(base + chemin, { waitUntil: "load" });
  return { ctx, page, pb, exterieur, reponse };
}

/** Descend jusqu'en bas de la page (images paresseuses, sections masquées), puis remonte. */
export async function parcourir(page) {
  const hauteur = await page.evaluate(() => document.documentElement.scrollHeight);
  const ecran = await page.evaluate(() => innerHeight);
  for (let y = 0; y < hauteur; y += ecran * 0.9) {
    await page.evaluate((y) => window.scrollTo(0, y), y);
    await attendre(120);
  }
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await attendre(400);
  await page.evaluate(() => window.scrollTo(0, 0));
  await attendre(200);
}

export async function verifierPages(contexte) {
  const { navigateur, base, rapport, pages } = contexte;
  const r = rapport.categorie("1. Pages (erreurs, CSP, défilement, accessibilité)");
  const fichierAxe = contexte.axe;
  // l'accueil : le site (#site) et l'écran du miroir
  const chemins = pages.flatMap((p) => (p === "/" ? ["/#site", "/#miroir"] : [p]));
  const travaux = [];
  for (const chemin of chemins)
    for (const largeur of LARGEURS)
      for (const mode of MODES) {
        if (chemin === "/#miroir" && mode.nom !== "normal") continue;
        travaux.push({ chemin, largeur, mode });
      }
  let axeTotal = 0;
  await enParallele(travaux, 3, async ({ chemin, largeur, mode }) => {
    const nom = `${chemin} à ${largeur.l} px (${mode.nom})`;
    let o;
    try {
      o = await ouvrirPage(navigateur, base, chemin, { largeur, mode });
      const { page, pb, exterieur, reponse } = o;
      const attendu = chemin.startsWith("/page-qui-n-existe-pas") ? 404 : 200;
      if (reponse.status() !== attendu) pb.push(`code ${reponse.status()} au lieu de ${attendu}`);
      await attendre(500);
      if (chemin !== "/#miroir") await parcourir(page);
      const deborde = await page.evaluate(DEBORDEMENT);
      if (deborde) pb.push("défilement horizontal : " + deborde);
      const sansClic = exterieur.filter((x) => x.type !== "document" || true);
      if (sansClic.length) pb.push("service extérieur chargé sans clic : " + [...new Set(sansClic.map((x) => new URL(x.url).host))].join(", "));
      const violations = await axe(page, fichierAxe);
      axeTotal += violations.length;
      for (const v of violations) pb.push(`axe ${v.id} (${v.n}) : ${v.exemple.slice(0, 160)}`);
      await attendre(150);
      if (pb.length) r.echec(nom, [...new Set(pb)].join(" | "));
      else r.ok(nom);
    } catch (e) {
      r.echec(nom, "la page n'a pas pu être testée : " + String(e.message).split("\n")[0]);
    } finally {
      await o?.ctx.close();
    }
  });
  r.info(`${travaux.length} affichages testés (${chemins.length} pages × 3 largeurs × 3 modes ; l'écran du miroir en mode normal) ; ${axeTotal} violation(s) axe.`);
  r.terminer();
}
