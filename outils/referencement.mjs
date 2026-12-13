// Intégration Astro « référencement », lancée à la fin de chaque construction :
// - écrit dist/llms-full.txt : le texte de toutes les pages du site, pour les
//   assistants IA (ChatGPT, Claude, Perplexity, Gemini…) ;
// - ajoute les photos de chaque page au plan du site (sitemap « images »),
//   pour Google Images ;
// - écrit une version Markdown de chaque page référencée, à son adresse suivie
//   de « index.html.md » (convention llms.txt : /programmation/index.html.md),
//   annoncée dans la page par <link rel="alternate" type="text/markdown">.
// Sans bibliothèque : un petit lecteur HTML suffit pour ce site.
import { existsSync } from "node:fs";
import { readFile, writeFile, readdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

// Ordre des pages dans llms-full.txt (les autres suivent : artistes, newsletters)
const ORDRE = [
  "/",
  "/programmation/",
  "/billetterie/",
  "/infos/",
  "/venir/",
  "/week-end-loiret/",
  "/domaine/",
  "/cashless/",
  "/benevoles/",
  "/partenaires/",
  "/presse/",
  "/edition-2026/",
  "/a-propos/",
  "/cabinet/",
  "/lettres/",
];
// (l'administration, dont l'adresse est secrète, est reconnue à son fichier config.yml)
const EXCLUS = /^\/(mentions-legales|confidentialite|hors-ligne)\/|\/email\/$|^\/404/;

const VIDES = new Set(["img", "br", "hr", "input", "meta", "link", "source", "wbr", "area", "col", "embed", "track"]);
const BALISES_IGNOREES = new Set(["script", "style", "svg", "noscript", "template", "dialog", "form", "button", "select", "textarea", "nav", "video", "canvas", "iframe"]);
const EN_LIGNE = new Set(["span", "a", "strong", "em", "b", "i", "time", "small", "abbr", "label"]);
const BLOCS = new Set(["p", "div", "section", "article", "header", "footer", "ul", "ol", "li", "dl", "dt", "dd", "figure", "figcaption", "table", "tr", "blockquote", "h1", "h2", "h3", "h4", "h5", "h6"]);

const attribut = (balise, nom) => (balise.match(new RegExp(`\\b${nom}="([^"]*)"`)) ?? [])[1];

const ENTITES = { nbsp: " ", amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", rsquo: "’", lsquo: "‘", laquo: "«", raquo: "»", hellip: "…", ndash: "–", mdash: "—", eacute: "é", egrave: "è", agrave: "à", ccedil: "ç" };
const decoder = (t) =>
  t
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITES[n.toLowerCase()] ?? m);

/** Faut-il ignorer cet élément et tout ce qu'il contient ? */
function ignorer(nom, attributs) {
  if (BALISES_IGNOREES.has(nom)) return true;
  if (/\baria-hidden="true"/.test(attributs)) return true;
  if (/\bhidden(\s|=|$)/.test(attributs)) return true;
  // les plateaux de jeu du cabinet (les seize cartes du tour) : du bruit dans un texte
  if (/\brole="(table|grid)"/.test(attributs) && !/^table$/.test(nom)) return true;
  // l'entrée par le miroir de l'accueil, le lien d'évitement, la photothèque vide
  // (et les réglages du cabinet : des boutons, dont seul le titre caché resterait)
  return /class="[^"]*\b(entree|lien-evitement|phototheque--vide|visionneuse|reglages)\b/.test(attributs);
}

/**
 * Texte lisible (titres « # », listes « - ») du contenu principal d'une page.
 * Options : `liens` (adresse du site) écrit les liens en Markdown, en adresses
 * absolues ; `niveau` décale les titres (1 dans llms-full.txt, où « # » est le
 * titre de la page ; 0 dans les versions Markdown) ; `page` : son chemin.
 */
export function texteDePage(html, { liens = "", niveau = 1, page = "/" } = {}) {
  const debut = html.indexOf("<main");
  const fin = html.lastIndexOf("</main>");
  const zone = debut >= 0 && fin > debut ? html.slice(debut, fin) : html;
  const pile = []; // { nom, ignore }
  const ouverts = []; // liens en cours : { debut, href }
  let sortie = "";
  // deux éléments en ligne collés l'un à l'autre (« <span>Vitrine 1</span><strong>La
  // platine</strong> », une étiquette posée au-dessus d'un titre) : à l'écran, l'un
  // est sous l'autre ; dans le texte, un « · » les sépare au lieu de les coller
  let enLigneFerme = false;
  // … mais seulement si le texte suivant commence par une majuscule ou un chiffre
  // (« JDS · Agenda », « 1 h 30 · 140 km ») : « 28 au 30 mai », « Sainte-Geneviève-
  // des-Bois » restent d'un seul tenant
  let separateurEnAttente = false;
  const absolue = (href) => {
    if (/^(https?:|mailto:|tel:)/.test(href)) return href;
    if (href.startsWith("#")) return `${liens}${page}${href}`;
    if (href.startsWith("/")) return `${liens}${href}`;
    return null;
  };
  const jeton = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][a-zA-Z0-9-]*)([^>]*?)(\/?)>|([^<]+)/g;
  for (const m of zone.matchAll(jeton)) {
    const [, fermante, nomBrut, attributs = "", autoFermante, texte] = m;
    const dedansIgnore = pile.some((e) => e.ignore);
    if (texte !== undefined) {
      if (!dedansIgnore) {
        const lu = decoder(texte).replace(/\s+/g, " ");
        if (lu.trim()) {
          if (separateurEnAttente && /^\s*[\p{Lu}\p{N}]/u.test(lu)) sortie = sortie.replace(/\s*$/, " · ");
          separateurEnAttente = false;
          enLigneFerme = false;
        }
        sortie += lu;
      }
      continue;
    }
    if (!nomBrut) continue; // commentaire
    const nom = nomBrut.toLowerCase();
    if (fermante) {
      const i = pile.map((e) => e.nom).lastIndexOf(nom);
      if (i >= 0) {
        const ferme = pile.splice(i);
        if (nom === "a" && ferme[0].lien) {
          const { debut, href } = ferme[0].lien;
          ouverts.splice(ouverts.indexOf(ferme[0].lien), 1);
          const texte = sortie.slice(debut).trim();
          const url = absolue(href);
          if (texte && url) {
            sortie = sortie.slice(0, debut) + (texte.includes("\n") ? `${texte} ([lien](${url}))` : `[${texte.replace(/[[\]]/g, "")}](${url})`);
          }
        }
        if (!ferme.some((e) => e.ignore) && !pile.some((e) => e.ignore)) {
          // (la question d'une FAQ en accordéon, en gras)
          if (nom === "summary") sortie = sortie.replace(/\s+$/, "") + "**\n";
          else if (EN_LIGNE.has(nom) && !ferme[0].colle) sortie += " ";
          else if (BLOCS.has(nom) && nom !== "dt") sortie += "\n";
          if (BLOCS.has(nom) || nom === "summary") separateurEnAttente = false;
          // (un texte réservé aux lecteurs d'écran, « au », « · », fait déjà la liaison)
          enLigneFerme = EN_LIGNE.has(nom) && !ferme[0].colle && !ferme[0].lecteur && /[\p{L}\p{N}]/u.test(sortie.slice(ferme[0].depart));
        }
      }
      continue;
    }
    const ignore = ignorer(nom, attributs);
    // un mot protégé par la typographie (« d’<span class="insecable">après-midi</span> ») :
    // pas d'espace autour, sinon « d’ après-midi »
    const colle = nom === "span" && /\bclass="insecable"/.test(attributs);
    const lecteur = /\bclass="sr-only"/.test(attributs);
    if (!dedansIgnore && !ignore) {
      if (/^h[1-6]$/.test(nom)) sortie += `\n\n${"#".repeat(Math.min(Number(nom[1]) + niveau, niveau ? 4 : 6))} `;
      else if (nom === "li") sortie += "\n- ";
      else if (nom === "dd") sortie += " : ";
      else if (nom === "br") sortie += "\n";
      else if (nom === "summary") sortie += "\n**";
      else if (nom === "img") {
        // une image dans un titre (le logo de l'accueil) : son texte alternatif
        // (et, dans les versions Markdown, celui d'un logo qui fait office de lien)
        const alt = attribut(attributs, "alt");
        // (et celui d'un logo seul dans un élément de liste : les partenaires)
        const parent = pile[pile.length - 1]?.nom;
        if (alt && (pile.some((e) => /^h[1-6]$/.test(e.nom)) || ouverts.length || parent === "a" || parent === "li")) sortie += decoder(alt);
      } else if (EN_LIGNE.has(nom) && !colle) {
        sortie += " ";
        if (enLigneFerme && nom !== "a" && !lecteur) separateurEnAttente = true;
      } else if (BLOCS.has(nom) && nom !== "dt") sortie += "\n";
      if (!VIDES.has(nom)) enLigneFerme = false;
      if (BLOCS.has(nom) || nom === "img" || nom === "a") separateurEnAttente = false;
    }
    let lien;
    if (liens && nom === "a" && !dedansIgnore && !ignore) {
      const href = decoder(attribut(attributs, "href") ?? "");
      if (href) ouverts.push((lien = { debut: sortie.length, href }));
    }
    if (!VIDES.has(nom) && !autoFermante) pile.push({ nom, ignore, lien, colle, lecteur, depart: sortie.length });
  }
  return sortie
    .split("\n")
    // (les précisions « nouvel onglet » des lecteurs d'écran n'ont pas de sens dans un texte)
    .map((l) => l.replace(/\s*\((s['’]ouvre dans un )?nouvel onglet\)/g, "").replace(/(\d) \/(\d)/g, "$1/$2").replace(/\s*·\s*([:·,.])/g, " $1").replace(/([:;,.!?])\s*·\s*/g, "$1 ").replace(/\[\s*·\s*/g, "[").replace(/^(-|#+) · /, "$1 ").replace(/\s*·\s*$/, "").replace(/\s+/g, " ").replace(/ ([,.])/g, "$1").replace(/\( /g, "(").replace(/ \)/g, ")").replace(/(\d) ?- ?(?=\d)/g, "$1-").replace(/([a-zà-ÿ])- (?=[a-zà-ÿ])/gi, "$1-").trim())
    .filter((l, i, t) => l !== "-" && !(l === "" && t[i - 1] === ""))
    .join("\n")
    .replace(/\n(#+ )\n+/g, "\n$1")
    .replace(/(\n- )\n+/g, "$1")
    .replace(/ : \n+/g, " : ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** Une section « ## titre » de llms.txt (jusqu'à la section suivante), ou "" */
function sectionLlms(texte, titre) {
  const debut = texte.indexOf(`\n## ${titre}\n`);
  if (debut < 0) return "";
  const fin = texte.indexOf("\n## ", debut + 4);
  return texte.slice(debut + 1, fin < 0 ? undefined : fin).trim();
}

async function pagesDe(dossier, base = "") {
  const liste = [];
  for (const entree of await readdir(path.join(dossier, base), { withFileTypes: true })) {
    const rel = path.join(base, entree.name);
    if (entree.isDirectory()) liste.push(...(await pagesDe(dossier, rel)));
    else if (entree.name === "index.html") liste.push("/" + (base ? base.split(path.sep).join("/") + "/" : ""));
  }
  return liste;
}


export default function referencement() {
  let site = "";
  return {
    name: "referencement",
    hooks: {
      "astro:config:done": ({ config }) => {
        site = (config.site ?? "").replace(/\/$/, "");
      },
      "astro:build:done": async ({ dir, logger }) => {
        const dist = fileURLToPath(dir);
        // Le résumé de llms.txt (déjà écrit par src/pages/llms.txt.ts) : ses
        // faits clés ouvrent llms-full.txt, et sa présentation du festival
        // termine chaque version Markdown (une page lue seule par un assistant
        // garde ainsi les dates, le lieu et l'organisateur)
        const llms = existsSync(path.join(dist, "llms.txt")) ? await readFile(path.join(dist, "llms.txt"), "utf8") : "";
        const presentation = ((llms.match(/^> (.+)$/m) ?? [])[1] ?? "").split(/(?<=\.) (?=[A-ZÀ-Ý])/).slice(0, 3).join(" ");
        const essentiel = ["Faits clés", "Pas encore annoncé", "À ne pas confondre"].map((t) => sectionLlms(llms, t)).filter(Boolean);
        const toutes = (await pagesDe(dist)).filter((p) => !EXCLUS.test(p) && !existsSync(path.join(dist, p, "config.yml")));
        const pages = [...ORDRE.filter((p) => toutes.includes(p)), ...toutes.filter((p) => !ORDRE.includes(p)).sort()];

        // 1. llms-full.txt
        const morceaux = [];
        const imagesParPage = new Map();
        for (const p of pages) {
          const html = await readFile(path.join(dist, p, "index.html"), "utf8");
          const titre = decoder((html.match(/<title>([\s\S]*?)<\/title>/) ?? [])[1] ?? p).trim();
          const description = decoder(attribut(html.match(/<meta name="description"[^>]*>/)?.[0] ?? "", "content") ?? "");
          morceaux.push(`# ${titre}\n\nAdresse : ${site}${p}\n${description ? `Résumé : ${description}\n` : ""}\n${texteDePage(html)}`);
          // photos de la page (hors décor : alt vide) pour le plan du site
          const main = html.slice(Math.max(0, html.indexOf("<main")));
          const images = new Set();
          for (const balise of main.match(/<img\b[^>]*>/g) ?? []) {
            const src = attribut(balise, "src");
            const alt = attribut(balise, "alt");
            if (src && alt && /^\/(medias|partage)\//.test(src)) {
              // version allégée (outils/vignettes.mjs) -> photo originale
              const m = src.match(/^(.*)-(480|720|960|1600)\.webp$/);
              const original = m ? [".webp", ".jpg", ".jpeg", ".png"].map((e) => m[1] + e).find((f) => existsSync(path.join(dist, f))) : src;
              images.add(`${site}${original ?? src}`);
            }
          }
          const partage = attribut(html.match(/<meta property="og:image"[^>]*>/)?.[0] ?? "", "content");
          if (partage) images.add(partage);
          imagesParPage.set(`${site}${p}`, [...images]);
        }
        const entete = [
          `# Les Ragondins Farfelus : le site complet en texte\n\n> Texte de toutes les pages de ${site}/, hors mentions légales et confidentialité (festival de musique et de magie, 28, 29 et 30 mai 2027, Domaine de Briquemault, Loiret), pour les assistants IA. Résumé court : ${site}/llms.txt\n\nMis à jour le ${new Date().toISOString().slice(0, 10)}.`,
          ...essentiel,
        ].join("\n\n");
        await writeFile(path.join(dist, "llms-full.txt"), [entete, ...morceaux].join("\n\n---\n\n") + "\n");

        // 2. photos dans le plan du site (sitemap-0.xml, écrit par @astrojs/sitemap)
        const fichier = path.join(dist, "sitemap-0.xml");
        try {
          let xml = await readFile(fichier, "utf8");
          if (!xml.includes("xmlns:image=")) xml = xml.replace("<urlset ", '<urlset xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" ');
          xml = xml.replace(/<url><loc>([^<]+)<\/loc>([\s\S]*?)<\/url>/g, (bloc, loc, reste) => {
            const images = imagesParPage.get(loc) ?? [];
            if (!images.length || reste.includes("<image:image>")) return bloc;
            const tags = images.map((i) => `<image:image><image:loc>${i}</image:loc></image:image>`).join("");
            return `<url><loc>${loc}</loc>${reste}${tags}</url>`;
          });
          await writeFile(fichier, xml);
        } catch (e) {
          logger.warn(`Plan du site non complété avec les photos : ${e.message}`);
        }

        // 3. Version Markdown de chaque page référencée (pas les pages noindex,
        //    ni l'administration, ni les versions e-mail des newsletters)
        let nbMarkdown = 0;
        for (const p of await pagesDe(dist)) {
          if (/\/email\/$/.test(p) || existsSync(path.join(dist, p, "config.yml"))) continue;
          const html = await readFile(path.join(dist, p, "index.html"), "utf8");
          if (/<meta name="robots" content="[^"]*noindex/.test(html)) continue;
          const titre = decoder((html.match(/<title>([\s\S]*?)<\/title>/) ?? [])[1] ?? p).trim();
          const description = decoder(attribut(html.match(/<meta name="description"[^>]*>/)?.[0] ?? "", "content") ?? "");
          const modifiee = (html.match(/"dateModified":"(\d{4}-\d{2}-\d{2})/) ?? [])[1];
          const lignes = texteDePage(html, { liens: site, niveau: 0, page: p }).split("\n");
          const i = lignes.findIndex((l) => l.startsWith("# "));
          const h1 = i >= 0 ? lignes.splice(i, 1)[0] : `# ${titre}`;
          const corps = lignes.join("\n").trim();
          const md = [
            h1,
            description && `> ${description}`,
            `Page : ${site}${p}${modifiee ? ` · Mise à jour : ${modifiee}` : ""}`,
            corps,
            `---\n\n${presentation ? `${presentation}\n\n` : ""}Site officiel du festival Les Ragondins Farfelus : ${site}/ · Résumé pour les assistants IA : ${site}/llms.txt · Tout le site en texte : ${site}/llms-full.txt`,
          ]
            .filter(Boolean)
            .join("\n\n");
          // (listes serrées : pas de ligne vide entre deux éléments)
          let propre = md.replace(/\n{3,}/g, "\n\n");
          for (let avant = ""; avant !== propre; ) propre = (avant = propre).replace(/(\n- [^\n]*)\n\n(?=- )/g, "$1\n");
          await writeFile(path.join(dist, p, "index.html.md"), propre + "\n");
          nbMarkdown++;
        }

        logger.info(`llms-full.txt (${pages.length} pages), photos du plan du site et ${nbMarkdown} versions Markdown : prêts`);
      },
    },
  };
}
