// Outils communs de la batterie de vérifications (outils/verifier/tout.mjs).
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const require = createRequire(import.meta.url);
export const DEPOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
export const SITE = "https://lesragondinsfarfelus.com";
export const attendre = (ms) => new Promise((ok) => setTimeout(ok, ms));

/** Playwright (déjà installé dans l'environnement, sinon : npm i -D playwright && npx playwright install chromium). */
export function chargerPlaywright() {
  for (const nom of ["playwright", "@playwright/test", "playwright-core"]) {
    try {
      return require(nom);
    } catch {
      /* suivant */
    }
  }
  throw new Error("Playwright est introuvable : installez-le (npm i -D playwright, puis npx playwright install chromium).");
}

/** Lance Chromium (le navigateur fourni avec Playwright, ou celui de PLAYWRIGHT_CHROMIUM). */
export async function lancerNavigateur(playwright) {
  const options = {};
  if (process.env.PLAYWRIGHT_CHROMIUM) options.executablePath = process.env.PLAYWRIGHT_CHROMIUM;
  return playwright.chromium.launch(options);
}

/**
 * axe-core (le moteur d'accessibilité) : celui de node_modules s'il existe,
 * sinon une copie téléchargée une fois (npm pack) dans node_modules/.cache.
 * Aucune dépendance ajoutée au projet.
 */
export function cheminAxe() {
  if (process.env.AXE_CORE && fs.existsSync(process.env.AXE_CORE)) return process.env.AXE_CORE;
  try {
    return require.resolve("axe-core/axe.min.js");
  } catch {
    /* pas installé */
  }
  const version = "4.10.2";
  const cache = path.join(DEPOT, "node_modules", ".cache", "verifier", `axe-core-${version}`);
  const fichier = path.join(cache, "package", "axe.min.js");
  if (fs.existsSync(fichier)) return fichier;
  fs.mkdirSync(cache, { recursive: true });
  const archive = execFileSync("npm", ["pack", `axe-core@${version}`, "--silent", "--pack-destination", cache], {
    encoding: "utf8",
  }).trim().split("\n").pop();
  execFileSync("tar", ["-xzf", path.join(cache, archive), "-C", cache]);
  return fichier;
}

export const AXE_REGLES = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"];

/** Lance axe dans la page ; renvoie les violations (id, nombre, exemple). */
export async function axe(page, fichierAxe, contexte = "document") {
  if (!(await page.evaluate(() => typeof window.axe !== "undefined"))) await page.addScriptTag({ path: fichierAxe });
  return page.evaluate(
    async ({ regles, contexte }) => {
      const cible = contexte === "document" ? document : document.querySelector(contexte);
      const r = await window.axe.run(cible, { runOnly: { type: "tag", values: regles }, resultTypes: ["violations"] });
      return r.violations.map((v) => ({
        id: v.id,
        n: v.nodes.length,
        exemple: (v.nodes[0]?.target || []).join(" ") + " " + (v.nodes[0]?.failureSummary || "").split("\n").slice(1, 2).join(""),
      }));
    },
    { regles: AXE_REGLES, contexte },
  );
}

/** Le dossier de l'administration (reconnu à son config.yml, jamais nommé ici). */
export function dossierAdministration(dist) {
  for (const e of fs.readdirSync(dist, { withFileTypes: true })) {
    if (e.isDirectory() && fs.existsSync(path.join(dist, e.name, "config.yml"))) return "/" + e.name + "/";
  }
  return null;
}

/** Les pages du site : celles du plan du site, la 404, et toutes les pages du cabinet. */
export function pagesDuSite(dist) {
  const chemins = new Set();
  for (const f of fs.readdirSync(dist).filter((f) => /^sitemap-\d+\.xml$/.test(f))) {
    const xml = fs.readFileSync(path.join(dist, f), "utf8");
    for (const m of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) chemins.add(new URL(m[1]).pathname);
  }
  const cabinet = path.join(dist, "cabinet");
  if (fs.existsSync(cabinet)) {
    chemins.add("/cabinet/");
    for (const e of fs.readdirSync(cabinet, { withFileTypes: true })) {
      if (e.isDirectory() && fs.existsSync(path.join(cabinet, e.name, "index.html"))) chemins.add(`/cabinet/${e.name}/`);
    }
  }
  const liste = [...chemins].sort((a, b) => (a === "/" ? -1 : b === "/" ? 1 : a.localeCompare(b)));
  if (fs.existsSync(path.join(dist, "hors-ligne", "index.html"))) liste.push("/hors-ligne/"); // hors du plan du site
  liste.push("/page-qui-n-existe-pas/"); // la page 404
  return liste;
}

/** Toutes les pages HTML construites (hors administration et versions e-mail). */
export function fichiersHtml(dist) {
  const admin = dossierAdministration(dist);
  const out = [];
  const parcourir = (rel) => {
    for (const e of fs.readdirSync(path.join(dist, rel), { withFileTypes: true })) {
      const r = path.posix.join(rel, e.name);
      if (e.isDirectory()) {
        if (admin && "/" + r + "/" === admin) continue;
        parcourir(r);
      } else if (e.name.endsWith(".html")) out.push(r);
    }
  };
  parcourir("");
  return out.filter((f) => !/\/email\/index\.html$/.test(f));
}

/** Adresse d'une page à partir de son fichier (« a-propos/index.html » → « /a-propos/ »). */
export const urlDeFichier = (f) => (f === "404.html" ? "/404.html" : "/" + f.replace(/index\.html$/, ""));

/**
 * Surveille une page : exceptions, erreurs de la console, violations de la
 * politique de sécurité (CSP), requêtes ratées ou en erreur (4xx, 5xx).
 * Les requêtes vers l'extérieur que la batterie bloque volontairement ne
 * comptent pas.
 */
export function surveiller(page, { base, ignorer = [] } = {}) {
  const pb = [];
  const ignore = (t) => ignorer.some((r) => r.test(t));
  page.on("pageerror", (e) => pb.push("exception JS : " + String(e.message || e).split("\n")[0]));
  page.on("console", (m) => {
    const t = m.text();
    if (ignore(t)) return;
    if (m.type() === "error") {
      // les ressources extérieures bloquées par la batterie elle-même
      if (/ERR_BLOCKED_BY_CLIENT|ERR_FAILED/.test(t) && !/127\.0\.0\.1/.test(t)) return;
      // la 404 de la page 404 elle-même
      if (/status of 404/.test(t) && page.url().includes("page-qui-n-existe-pas")) return;
      pb.push((t.startsWith("CSP ") ? "" : "console : ") + t.slice(0, 240));
    }
  });
  page.on("requestfailed", (r) => {
    const u = r.url();
    if (base && !u.startsWith(base)) return; // extérieur : bloqué exprès
    const err = r.failure()?.errorText || "";
    if (/ERR_ABORTED/.test(err) && /\.(mp4|webm|mp3)$/.test(u)) return; // vidéo interrompue en changeant de page
    if (ignore(u)) return;
    pb.push(`requête ratée : ${u.replace(base, "")} (${err})`);
  });
  page.on("response", (r) => {
    const u = r.url();
    if (base && !u.startsWith(base)) return;
    if (r.status() >= 400 && !(r.status() === 404 && r.request().resourceType() === "document" && u.includes("page-qui-n-existe-pas"))) {
      if (!ignore(u)) pb.push(`réponse ${r.status()} : ${u.replace(base, "")}`);
    }
  });
  return pb;
}

/** Script injecté dans chaque page : les violations de CSP deviennent des erreurs lisibles. */
export const ESPION_CSP = () => {
  document.addEventListener("securitypolicyviolation", (e) =>
    console.error(`CSP : ${e.violatedDirective} bloque ${e.blockedURI || "(en ligne)"} ${e.sourceFile ? "(" + e.sourceFile.split("/").pop() + ":" + e.lineNumber + ")" : ""}`),
  );
};

/**
 * Coupe l'accès à l'extérieur : aucune donnée ne part, aucun service tiers
 * n'est chargé. Les cadres (YouTube, Spotify…) reçoivent une page vide, pour
 * vérifier qu'ils s'ouvrent sans les charger. Renvoie la liste des adresses
 * demandées.
 */
export async function bloquerExterieur(contexte, base) {
  const demandes = [];
  await contexte.route(
    (url) => !url.href.startsWith(base) && /^https?:/.test(url.protocol),
    (route) => {
      const r = route.request();
      demandes.push({ url: r.url(), type: r.resourceType(), methode: r.method() });
      if (r.resourceType() === "document")
        return route.fulfill({ status: 200, contentType: "text/html", body: "<!doctype html><title>Service extérieur (simulé)</title>" });
      return route.abort("blockedbyclient");
    },
  );
  return demandes;
}

/** Un petit rapport : OK, ÉCHEC, À VÉRIFIER À LA MAIN, par catégorie. */
export class Rapport {
  constructor({ bavard = true } = {}) {
    this.categories = new Map();
    this.bavard = bavard;
    this.debut = Date.now();
    this.notes = [];
  }
  categorie(nom) {
    if (!this.categories.has(nom)) this.categories.set(nom, { ok: 0, echecs: [], aVerifier: [], infos: [], debut: Date.now(), duree: 0 });
    const c = this.categories.get(nom);
    const ecrire = (t) => this.bavard && console.log(t);
    return {
      ok: (test, detail = "") => {
        c.ok++;
        ecrire(`  OK       ${test}${detail ? " — " + detail : ""}`);
      },
      echec: (test, pourquoi = "") => {
        c.echecs.push({ test, pourquoi });
        ecrire(`  ÉCHEC    ${test} — ${pourquoi}`);
      },
      aVerifier: (test, pourquoi = "") => {
        c.aVerifier.push({ test, pourquoi });
        ecrire(`  À VOIR   ${test} — ${pourquoi}`);
      },
      /** OK si la condition est vraie, sinon ÉCHEC avec le détail. */
      verifier: (test, condition, detail = "") => {
        if (condition) {
          c.ok++;
          ecrire(`  OK       ${test}`);
        } else {
          c.echecs.push({ test, pourquoi: detail || "condition fausse" });
          ecrire(`  ÉCHEC    ${test} — ${detail || "condition fausse"}`);
        }
        return condition;
      },
      info: (texte) => {
        c.infos.push(texte);
        ecrire(`  ·        ${texte}`);
      },
      terminer: () => {
        c.duree = Date.now() - c.debut;
      },
    };
  }
  get echecs() {
    return [...this.categories.values()].reduce((n, c) => n + c.echecs.length, 0);
  }
  markdown(entete = {}) {
    const l = [];
    const date = new Date().toLocaleString("fr-FR", { timeZone: "Europe/Paris" });
    l.push(`# Vérification du site : ${this.echecs ? `${this.echecs} échec(s)` : "aucun échec"}`, "");
    l.push(`- Date : ${date} (heure de Paris)`);
    for (const [k, v] of Object.entries(entete)) l.push(`- ${k} : ${v}`);
    l.push(`- Durée totale : ${Math.round((Date.now() - this.debut) / 1000)} s`, "");
    l.push("| Catégorie | OK | Échecs | À vérifier à la main | Durée |", "| --- | ---: | ---: | ---: | ---: |");
    for (const [nom, c] of this.categories) l.push(`| ${nom} | ${c.ok} | ${c.echecs.length} | ${c.aVerifier.length} | ${Math.round(c.duree / 1000)} s |`);
    l.push("");
    for (const [nom, c] of this.categories) {
      l.push(`## ${nom}`, "");
      if (!c.echecs.length) l.push(`Tout est bon (${c.ok} vérification${c.ok > 1 ? "s" : ""}).`, "");
      else {
        l.push("**Échecs :**", "");
        for (const e of c.echecs) l.push(`- ÉCHEC ${e.test} — ${e.pourquoi}`);
        l.push("");
      }
      if (c.aVerifier.length) {
        l.push("**À vérifier à la main :**", "");
        for (const e of c.aVerifier) l.push(`- ${e.test} — ${e.pourquoi}`);
        l.push("");
      }
      if (c.infos.length) {
        l.push("**Notes :**", "");
        for (const t of c.infos) l.push(`- ${t}`);
        l.push("");
      }
    }
    for (const n of this.notes) l.push(n, "");
    return l.join("\n");
  }
}

/** Exécute des tâches avec un nombre limité en parallèle. */
export async function enParallele(elements, n, fn) {
  const resultats = new Array(elements.length);
  let i = 0;
  const ouvrier = async () => {
    while (i < elements.length) {
      const k = i++;
      resultats[k] = await fn(elements[k], k);
    }
  };
  await Promise.all(Array.from({ length: Math.min(n, elements.length) }, ouvrier));
  return resultats;
}
