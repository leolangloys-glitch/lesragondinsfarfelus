// Date de la dernière vraie modification de chaque page, tirée de l'historique
// git (et non la date de construction du site, que Google ignore car elle
// change à chaque mise en ligne). Sert au plan du site (lastmod), aux données
// structurées (dateModified) et à la mention « Page mise à jour le … ».
//
// Une page dépend de son fichier dans src/pages/ et, pour certaines, des
// contenus modifiés dans l'administration (artistes, souvenirs, partenaires…).
// La mise en page commune (en-tête, pied de page, styles) n'est pas comptée :
// elle ne change pas le contenu de la page.
//
// En ligne, le workflow récupère tout l'historique (fetch-depth: 0) ; sans
// historique, on se rabat sur la date du jour.
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Racine du projet : le dossier où l'on lance la construction (dans les pages,
// ce module est recopié ailleurs par Astro, son propre chemin ne dit rien)
const racine = existsSync(path.join(process.cwd(), "src/pages"))
  ? process.cwd()
  : path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// Contenus de l'administration lus par chaque page
const contenus = {
  "/": ["src/data/souvenirs.json", "src/content/artistes", "src/data/revelation.json"],
  "/programmation/": ["src/content/artistes", "src/data/revelation.json"],
  "/edition-2026/": ["src/data/souvenirs.json", "src/data/partenaires.json"],
  "/partenaires/": ["src/data/partenaires.json"],
  "/benevoles/": ["src/data/souvenirs.json"],
  "/presse/": ["src/content/presse"],
  "/lettres/": ["src/content/lettres"],
};

const memoire = new Map();

function git(args) {
  try {
    return execFileSync("git", args, { cwd: racine, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return "";
  }
}

/** Fichiers sources dont dépend une page (chemin du site, avec la barre finale) */
export function fichiersDePage(chemin) {
  const c = chemin.endsWith("/") ? chemin : `${chemin}/`;
  const fiche = c.match(/^\/(artistes|lettres)\/([^/]+)\/$/);
  if (fiche) {
    const [, collection, slug] = fiche;
    return [
      `src/content/${collection}/${slug}.md`,
      collection === "artistes" ? "src/pages/artistes/[slug].astro" : "src/pages/lettres/[slug]/index.astro",
    ];
  }
  const page = c === "/" ? ["src/pages/index.astro"] : [`src/pages${c.slice(0, -1)}.astro`, `src/pages${c}index.astro`];
  const cabinet = c.startsWith("/cabinet/") ? ["src/data/cabinet.ts", "src/layouts/Curiosite.astro"] : [];
  return [...page, ...cabinet, ...(contenus[c] ?? [])];
}

/** Date de dernière modification d'une page (objet Date) */
export function dateDePage(chemin) {
  const fichiers = fichiersDePage(chemin).filter((f) => existsSync(path.join(racine, f)));
  const cle = fichiers.join("|");
  if (memoire.has(cle)) return memoire.get(cle);
  let date = new Date();
  if (fichiers.length) {
    // modifiée mais pas encore enregistrée (en travaillant) : aujourd'hui
    const enCours = git(["status", "--porcelain", "--", ...fichiers]);
    const iso = enCours ? "" : git(["log", "-1", "--format=%cI", "--", ...fichiers]);
    if (iso) date = new Date(iso);
  }
  memoire.set(cle, date);
  return date;
}
