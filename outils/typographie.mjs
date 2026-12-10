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

/** Corrige un texte : espace ordinaire → insécable avant : ; ? ! » et après « */
export function typographier(texte) {
  return texte
    .replace(/(\S) ([:;?!»])(?=\s|$|<|[.,)…]|&)/g, `$1${INSECABLE}$2`)
    .replace(/(\S) (&raquo;)/g, `$1${INSECABLE}$2`)
    .replace(/(«|&laquo;) (?=\S)/g, `$1${INSECABLE}`);
}

/** Corrige une page HTML entière (texte et attributs lus à voix haute) */
export function typographierPage(html) {
  const morceaux = html.split(MORCEAUX);
  return morceaux
    .map((morceau, i) => {
      if (i % 2 === 0) {
        // « … la <a>page bénévoles</a> : quelques minutes » : le signe suit un lien
        const apresEnLigne = i > 0 && /^<\/(a|strong|em|b|i|span|abbr|time|small|cite|q|mark)>$/i.test(morceaux[i - 1]);
        const texte = apresEnLigne ? morceau.replace(/^ ([:;?!»])(?=\s|$|[.,)…]|&)/, `${INSECABLE}$1`) : morceau;
        return typographier(texte);
      }
      if (/^<(!--|script|style|pre|code|textarea)/i.test(morceau)) return morceau;
      return morceau.replace(ATTRIBUTS, (_, nom, valeur) => `${nom}="${typographier(valeur)}"`);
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
