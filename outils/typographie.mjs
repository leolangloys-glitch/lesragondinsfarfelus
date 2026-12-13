// Intégration Astro « typographie », lancée à la fin de chaque construction :
// met les espaces insécables de la typographie française dans le texte des
// pages (avant : ; ? ! », après «), pour qu'un signe ne se retrouve jamais
// seul en début de ligne. Les textes écrits dans l'administration (artistes,
// newsletters, légendes…) en profitent aussi : inutile d'y penser en écrivant.
// Ne touche ni aux scripts, ni aux styles, ni aux adresses, ni au code.
import { readFile, writeFile, readdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const INSECABLE = " ";
// Zones laissées telles quelles, et balises (dont on ne corrige que quelques attributs lus à voix haute)
const MORCEAUX =
  /(<!--[\s\S]*?-->|<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>|<pre\b[\s\S]*?<\/pre>|<code\b[\s\S]*?<\/code>|<textarea\b[\s\S]*?<\/textarea>|<[^>]+>)/i;
const ATTRIBUTS = /\b(alt|aria-label|title|placeholder|data-legende)="([^"]*)"/g;

// Un nombre ne quitte pas son unité (« 1 h 30 », « 45 min », « 20 % », « 30 mai 2027 »)
const MOIS = "janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre";
const UNITE = new RegExp(`(\\d) (h|min|km|m|€|%|Mo|Ko|ans|jours?|nuits?|personnes|artistes|${MOIS})(?=[\\s.,;:!?)…<]|$)`, "g");
const HEURE = /(\d)\u00a0h (\d{2})(?!\d)/g;
const MOIS_ANNEE = new RegExp(`\\b(${MOIS}) (\\d{4})\\b`, "g");

/** Corrige un texte : espace ordinaire → insécable avant : ; ? ! » et après « */
export function typographier(texte) {
  return texte
    .replace(/(\S) ([:;?!»])(?=\s|$|<|[.,)…]|&)/g, `$1${INSECABLE}$2`)
    .replace(/(\S) (&raquo;)/g, `$1${INSECABLE}$2`)
    .replace(/(«|&laquo;) (?=\S)/g, `$1${INSECABLE}`)
    .replace(UNITE, `$1${INSECABLE}$2`)
    .replace(HEURE, `$1${INSECABLE}h${INSECABLE}$2`)
    .replace(MOIS_ANNEE, `$1${INSECABLE}$2`);
}

// Un mot court à trait d'union (« close-up », « e-mail », « au-delà »,
// « Seine-et-Marne ») ne se coupe pas en fin de ligne : il est entouré d'un
// <span class="insecable"> (global.css). Seulement dans le texte des pages
// du festival : jamais dans <title>, une liste, un SVG ; dans un grand titre,
// seulement les mots courts (voir TITRES).
const MOT_COMPOSE = /(^|[\s(«\u00a0\u202f;'’])((?:[A-Za-zÀ-ÖØ-öø-ÿŒœ]{1,9}-){1,2}[A-Za-zÀ-ÖØ-öø-ÿŒœ]{1,9})(?=[\s.,;:!?)»…\u00a0\u202f&]|$)/g;
// (ni dans un lien ni une question de FAQ : souvent en flex, où les espaces
// autour d'un <span> disparaissent : « Leweek-enddans le Loiret »)
const SANS_COMPOSES = /^<\/?(title|option|select|svg|math|button|label|a|summary|textarea|template|noscript|head)\b/i;
// Dans un grand titre, seulement les mots courts (« au-delà », « week-end »,
// « Rendez-vous ») : un mot plus long pourrait déborder d'un petit écran
const TITRES = /^<\/?(h1|h2)\b/i;

// L'apostrophe typographique (’) au lieu de l'apostrophe droite (') entre
// deux lettres : « l’éveil », « aujourd’hui ». Seulement dans le corps des
// pages du festival : le <title> et les balises de partage gardent la même
// écriture (Google et les réseaux les comparent), et dans le cabinet, les
// scripts réécrivent du texte avec l'apostrophe droite.
const APOSTROPHE = /(?<=[A-Za-zÀ-ÖØ-öø-ÿŒœ])(?:'|&#39;|&#x27;|&apos;)(?=[A-Za-zÀ-ÖØ-öø-ÿŒœ0-9])/g;
export const apostrophes = (texte) => texte.replace(APOSTROPHE, "’");

// Les noms de lieux trop longs pour MOT_COMPOSE ne se coupent pas non plus
// dans le texte (« Sainte- / Geneviève-des-Bois », « Châtillon- / Coligny ») ;
// jamais dans un titre (trop larges pour une carte étroite ou un téléphone)
const COMMUNE = /(^|[\s(«\u00a0\u202f;,'’])(Sainte-Geneviève-des-Bois|Châtillon-Coligny|Nogent-sur-Vernisson|Rogny-les-Sept-Écluses|Évry-Courcouronnes)(?=[\s.,;:!?)»…\u00a0\u202f&]|$)/g;

// Les ordinaux en exposant, comme en typographie française : « 2<sup>e</sup>
// édition », « XIII<sup>e</sup> siècle », « 1<sup>re</sup> édition »
const ORDINAL = /(^|[\s(«\u00a0\u202f;,'’>-])(\d{1,3}|[IVX]{1,6})(re|er|e)(?=[\s.,;:!?)»…\u00a0\u202f&<-]|$)/g;
export const ordinaux = (texte) => texte.replace(ORDINAL, "$1$2<sup>$3</sup>");

function proteger(texte, longueurMax = 14, lieux = true) {
  const mots = texte.replace(MOT_COMPOSE, (tout, avant, mot) =>
    mot.length > longueurMax ? tout : `${avant}<span class="insecable">${mot}</span>`,
  );
  return lieux ? mots.replace(COMMUNE, '$1<span class="insecable">$2</span>') : mots;
}

/** Corrige une page HTML entière (texte et attributs lus à voix haute) */
export function typographierPage(html) {
  const morceaux = html.split(MORCEAUX);
  // Mots composés protégés seulement sur les pages du festival (pas dans le
  // cabinet, dont les scripts réécrivent parfois le texte lettre à lettre)
  const composes = /<body\b[^>]*\bsite-festival\b/.test(html);
  let horsTexte = 0; // profondeur dans les balises où l'on ne met pas de <span>
  let dansTitre = 0;
  let dansSousTitre = 0; // h3 à h6 : pas de nom de lieu protégé
  let dansCorps = false;
  return morceaux
    .map((morceau, i) => {
      if (i % 2 === 0) {
        // « … la <a>page bénévoles</a> : quelques minutes » : le signe suit un lien
        const apresEnLigne = i > 0 && /^<\/(a|strong|em|b|i|span|abbr|time|small|cite|q|mark)>$/i.test(morceaux[i - 1]);
        const texte = apresEnLigne ? morceau.replace(/^ ([:;?!»])(?=\s|$|[.,)…]|&)/, `${INSECABLE}$1`) : morceau;
        const corrige = composes && dansCorps ? apostrophes(typographier(texte)) : typographier(texte);
        return composes && dansCorps && horsTexte === 0 ? ordinaux(proteger(corrige, dansTitre > 0 ? 12 : 14, dansTitre + dansSousTitre === 0)) : corrige;
      }
      if (/^<body\b/i.test(morceau)) dansCorps = true;
      const special = SANS_COMPOSES.exec(morceau);
      // (un <textarea>…</textarea> arrive en un seul morceau : il s'ouvre et se ferme)
      const ferme = /^<(\w+)\b[\s\S]*<\/\1>$/.test(morceau);
      if (special && !ferme && !morceau.endsWith("/>")) horsTexte = Math.max(0, horsTexte + (morceau[1] === "/" ? -1 : 1));
      if (TITRES.test(morceau)) dansTitre = Math.max(0, dansTitre + (morceau[1] === "/" ? -1 : 1));
      if (/^<\/?h[3-6]\b/i.test(morceau)) dansSousTitre = Math.max(0, dansSousTitre + (morceau[1] === "/" ? -1 : 1));
      if (/^<(!--|script|style|pre|code|textarea)/i.test(morceau)) return morceau;
      const courbe = composes && dansCorps;
      return morceau.replace(ATTRIBUTS, (_, nom, valeur) => `${nom}="${courbe ? apostrophes(typographier(valeur)) : typographier(valeur)}"`);
    })
    .join("");
}

async function fichiersHtml(dossier) {
  const liste = [];
  const entrees = await readdir(dossier, { withFileTypes: true });
  // (l'administration, dont l'adresse est secrète, est reconnue à son fichier config.yml : on n'y touche pas)
  if (entrees.some((e) => e.name === "config.yml")) return liste;
  for (const entree of entrees) {
    const chemin = path.join(dossier, entree.name);
    if (entree.isDirectory()) liste.push(...(await fichiersHtml(chemin)));
    else if (entree.name.endsWith(".html")) liste.push(chemin);
  }
  return liste;
}

export default function typographie() {
  return {
    name: "typographie",
    hooks: {
      "astro:build:done": async ({ dir, logger }) => {
        const dist = fileURLToPath(dir);
        let n = 0;
        for (const fichier of await fichiersHtml(dist)) {
          const avant = await readFile(fichier, "utf8");
          const apres = typographierPage(avant);
          if (apres !== avant) {
            await writeFile(fichier, apres);
            n++;
          }
        }
        logger.info(`espaces insécables posés dans ${n} page(s)`);
      },
    },
  };
}
