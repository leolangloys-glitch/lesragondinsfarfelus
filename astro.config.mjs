// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import referencement from "./outils/referencement.mjs";
import typographie from "./outils/typographie.mjs";
import { dateDePage } from "./outils/dates-pages.mjs";
import vignettes from "./outils/vignettes.mjs";
import preferencesCss from "./outils/preferences-css.mjs";

// https://docs.astro.build/
export default defineConfig({
  // Adresse du site (domaine acheté chez OVH).
  // Elle sert au plan du site et aux adresses « canoniques » lues par Google.
  site: "https://lesragondinsfarfelus.com",
  // Le CSS est écrit directement dans chaque page (il est petit) : le texte
  // s'affiche sans attendre un fichier de plus, surtout sur téléphone.
  build: { inlineStylesheets: "always" },
  // Boutons « Réduire les animations » et « Contraste renforcé » : chaque
  // @media (prefers-reduced-motion / prefers-contrast) est recopié pour eux
  vite: { css: { postcss: { plugins: [preferencesCss()] } } },
  integrations: [
    sitemap({
      // Toutes les pages indexables, sauf les versions e-mail des newsletters
      // (faites pour l'outil d'envoi, en noindex)
      // et la page « hors ligne » (montrée seulement sans réseau)
      filter: (page) => !/\/lettres\/[^/]+\/email\/|\/hors-ligne\//.test(page),
      // Date de la dernière vraie modification de chaque page (historique git)
      serialize(item) {
        item.lastmod = dateDePage(new URL(item.url).pathname).toISOString();
        return item;
      },
      i18n: { defaultLocale: "fr", locales: { fr: "fr-FR" } },
    }),
    // Espaces insécables de la typographie française dans toutes les pages
    typographie(),
    // Après le plan du site : llms-full.txt (assistants IA) et photos du plan du site
    referencement(),
    // Versions allégées des photos de public/medias/ (480, 960, 1600 px)
    vignettes(),
  ],
});
