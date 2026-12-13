// Petits morceaux de la police des titres pour le premier écran du cabinet
// et des pages intérieures du site (depuis le 12/12/2026).
//
// Sur chaque page du cabinet, le premier écran (titre, scène) s'écrit d'abord
// avec un morceau de Fraunces qui ne contient que ses lettres (≈ 30 Ko au lieu
// de 120) : la page s'affiche plus vite sur un téléphone. La police entière
// arrive juste après et prend le relais sans que rien ne bouge (mêmes dessins,
// mêmes approches, mêmes axes opsz, wght, SOFT et WONK, toutes les fonctions
// OpenType). Voir src/components/cabinet/PolicePremierEcran.astro.
//
// Les lettres sont relevées dans le site construit, tel que le navigateur
// l'affiche : tout ce qui s'écrit en Fraunces dans le premier écran, sur
// téléphone, téléphone couché, tablette et grands écrans.
//
// Usage : npm run build, puis
//   node outils/polices-cabinet.mjs
// (Playwright et fontTools : `pip install fonttools brotli`). À relancer après
// avoir changé un titre, un nom ou une étiquette du haut d'une page, puis
// reconstruire : une lettre absente du morceau s'écrit avec la police entière,
// qui se charge pour elle (le dessin est juste, la page un peu plus lente).

import { execFileSync } from "node:child_process";
import { createReadStream, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const RACINE = resolve(fileURLToPath(import.meta.url), "../..");
const DIST = join(RACINE, "dist");
const FRAUNCES = join(RACINE, "node_modules/@fontsource-variable/fraunces/files/fraunces-latin-full-normal.woff2");
const SORTIE = join(RACINE, "public/cabinet/polices");

// Pages du cabinet (hors pièce, cachée derrière ses rideaux), lettres écrites
// par leurs scripts dans le premier écran (selon la donne) et textes cachés à
// ajouter (sélecteur CSS : ce qui apparaît dès le premier geste)
const PAGES = {
  platine: {},
  "tour-de-cartes": { lettres: "A2345678910VDR" }, // coins des cartes de la donne
  "quel-festivalier-es-tu": {},
  "boule-de-cristal": {},
  legende: { selecteur: "#chapitre-1" }, // la première page du grimoire, sous la couverture
  boutique: {},
  collection: {},
};
// Toujours : chiffres, espaces et ponctuation courante
const COMMUNES = "0123456789   :?'’-";
// Pages intérieures du site (l'en-tête de page et ce qui suit sur grand
// écran) : public/polices/premier-ecran/<page>.woff2, repris tout seul par
// Base.astro.
// Les lettres de chaque morceau sont écrites dans src/data/polices-premier-ecran.json :
// PolicePremierEcran.astro en fait l'`unicode-range` du morceau. Une lettre
// absente (texte changé dans l'administration, par exemple « Prochaine
// révélation ») s'écrit alors avec la police entière, qui se charge pour
// elle : jamais une autre police. Relancer cet outil remet la page à sa
// vitesse maximale.
// `ALPHABET` : la page des newsletters montre en haut les titres des lettres,
// écrits dans l'administration : toutes les lettres y sont (sinon ils
// s'écriraient en police de secours jusqu'au premier geste). Sur
// Programmation, le texte de l'administration (« Prochaine révélation ») a la
// classe `texte-administration` (global.css) : pas besoin de l'alphabet.
const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyzàâäçéèêëîïôöùûüÿœæÀÂÄÇÉÈÊËÎÏÔÖÙÛÜŸŒÆ.,;!«»()&";
const LETTRES_JSON = join(RACINE, "src/data/polices-premier-ecran.json");
const PAGES_SITE = {
  "a-propos": {},
  accessibilite: {},
  benevoles: {},
  billetterie: {},
  cashless: {},
  confidentialite: {},
  domaine: {},
  "edition-2026": {},
  infos: {},
  lettres: { lettres: ALPHABET }, // titres des newsletters (administration)
  "mentions-legales": {},
  partenaires: {},
  presse: {},
  programmation: {},
  venir: {},
  "week-end-loiret": {},
};
const SORTIE_SITE = join(RACINE, "public/polices/premier-ecran");
const ECRANS = [
  [320, 568], [360, 740], [375, 667], [390, 844], [412, 915], [844, 390],
  [768, 1024], [1024, 768], [1280, 800], [1440, 900], [1920, 1080], [2560, 1440],
];

const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".webp": "image/webp", ".avif": "image/avif", ".woff2": "font/woff2", ".png": "image/png", ".jpg": "image/jpeg", ".json": "application/json", ".mp3": "audio/mpeg" };

if (!existsSync(join(DIST, "cabinet"))) {
  console.error("Construire d'abord le site : npm run build");
  process.exit(1);
}
const { chromium } = createRequire(import.meta.url)("playwright");

const serveur = createServer((req, res) => {
  let chemin = join(DIST, decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (existsSync(chemin) && statSync(chemin).isDirectory()) chemin = join(chemin, "index.html");
  if (!chemin.startsWith(DIST) || !existsSync(chemin)) return res.writeHead(404).end();
  res.writeHead(200, { "content-type": TYPES[extname(chemin)] || "application/octet-stream" });
  createReadStream(chemin).pipe(res);
});
await new Promise((ok) => serveur.listen(0, "127.0.0.1", ok));
const base = `http://127.0.0.1:${serveur.address().port}`;

/** [32, 33, 34, 65] -> "U+20-22,U+41" */
const unicodeRange = (codes) => {
  const morceaux = [];
  for (let i = 0; i < codes.length; i++) {
    let j = i;
    while (j + 1 < codes.length && codes[j + 1] === codes[j] + 1) j++;
    const hex = (c) => c.toString(16).toUpperCase();
    morceaux.push(j > i ? `U+${hex(codes[i])}-${hex(codes[j])}` : `U+${hex(codes[i])}`);
    i = j;
  }
  return morceaux.join(",");
};
const plages = existsSync(LETTRES_JSON) ? JSON.parse(readFileSync(LETTRES_JSON, "utf8")) : {};

const navigateur = await chromium.launch();
mkdirSync(SORTIE, { recursive: true });
mkdirSync(SORTIE_SITE, { recursive: true });
const TOUTES = [
  ...Object.entries(PAGES).map(([page, o]) => [page, o, `/cabinet/${page}/`, SORTIE]),
  ...Object.entries(PAGES_SITE).map(([page, o]) => [page, o, `/${page}/`, SORTIE_SITE]),
];
for (const [page, { lettres: plus = "", selecteur }, adresse, dossier] of TOUTES) {
  const lettres = new Set([...COMMUNES, ...plus]);
  for (const [largeur, hauteur] of ECRANS) {
    const contexte = await navigateur.newContext({ viewport: { width: largeur, height: hauteur }, isMobile: largeur < 900, hasTouch: largeur < 900 });
    const onglet = await contexte.newPage();
    await onglet.goto(`${base}${adresse}`, { waitUntil: "load" });
    await onglet.waitForTimeout(400);
    const textes = await onglet.evaluate((selecteur) => {
      const fraunces = (s) => /^"?Fraunces (premier écran|Variable)/.test(s.fontFamily);
      const dansEcran = (r) => r.width > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
      const vus = [];
      const parcours = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n; (n = parcours.nextNode()); ) {
        const e = n.parentElement;
        if (!n.textContent.trim() || !e.checkVisibility({ contentVisibilityAuto: true, visibilityProperty: true })) continue;
        const style = getComputedStyle(e);
        if (!fraunces(style)) continue;
        const plage = document.createRange();
        plage.selectNodeContents(n);
        if (!dansEcran(plage.getBoundingClientRect())) continue;
        // lettres telles qu'affichées (capitales, petites capitales…) : les deux casses
        vus.push(n.textContent, ...(style.textTransform !== "none" || style.fontVariantCaps !== "normal" ? [n.textContent.toUpperCase(), n.textContent.toLowerCase()] : []));
      }
      for (const e of document.querySelectorAll("body *")) {
        for (const pseudo of ["::before", "::after"]) {
          const s = getComputedStyle(e, pseudo);
          // (« "x" / "" » : texte décoratif avec un texte de remplacement vide)
          const contenu = /^("(?:[^"\\]|\\.)+")/.exec(s.content);
          if (contenu && fraunces(s) && e.checkVisibility({ contentVisibilityAuto: true }) && dansEcran(e.getBoundingClientRect())) {
            const t = JSON.parse(contenu[1]);
            vus.push(t, t.toUpperCase(), t.toLowerCase());
          }
        }
      }
      if (selecteur) for (const e of document.querySelectorAll(selecteur)) vus.push(e.textContent);
      return vus;
    }, selecteur);
    for (const t of textes) for (const c of t) lettres.add(c);
    await contexte.close();
  }
  const texte = [...lettres].filter((c) => c.trim() || /[ \u00a0\u202f]/.test(c)).sort().join("");
  const cible = join(dossier, `${page}.woff2`);
  execFileSync("python3", ["-I", "-m", "fontTools.subset", FRAUNCES, `--text=${texte}`, "--layout-features=*", "--name-IDs=*", "--flavor=woff2", `--output-file=${cible}`]);
  // les lettres vraiment présentes dans le morceau (sa table cmap)
  const codes = JSON.parse(
    execFileSync("python3", ["-I", "-c", "import json,sys\nfrom fontTools.ttLib import TTFont\nprint(json.dumps(sorted(TTFont(sys.argv[1]).getBestCmap())))", cible], { encoding: "utf8" }),
  );
  plages[`${dossier === SORTIE ? "/cabinet/polices" : "/polices/premier-ecran"}/${page}`] = unicodeRange(codes);
  console.log(`${page.padEnd(24)} ${String(lettres.size).padStart(3)} lettres ${String(Math.round(statSync(cible).size / 1024)).padStart(3)} Ko  ${texte.trim()}`);
}
await navigateur.close();
serveur.close();
writeFileSync(
  LETTRES_JSON,
  JSON.stringify(Object.fromEntries(Object.entries(plages).sort(([a], [b]) => a.localeCompare(b))), null, 2) + "\n",
);
console.log(`Lettres de chaque morceau : ${LETTRES_JSON.slice(RACINE.length + 1)}`);
