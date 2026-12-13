// Les boutons « Réduire les animations » et « Contraste renforcé » du site
// font exactement comme les réglages de l'appareil.
//
// À la construction, chaque bloc
//   @media (prefers-reduced-motion: reduce) { … }
// est recopié juste après lui pour html[data-mouvement="reduit"], et chaque
//   @media (prefers-contrast: more) { … }
// pour html[data-contraste="renforce"]. Le sélecteur ajouté est dans :where()
// (spécificité nulle) : les règles copiées gagnent ou perdent exactement comme
// les originales. Un bloc « no-preference » est, lui, désactivé quand le
// bouton est allumé. Plugin PostCSS sans dépendance (branché dans
// astro.config.mjs).

const REGLAGES = [
  {
    attribut: '[data-mouvement="reduit"]',
    actif: /\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)/i,
    inactif: /\(\s*prefers-reduced-motion\s*:\s*no-preference\s*\)/i,
  },
  {
    attribut: '[data-contraste="renforce"]',
    actif: /\(\s*prefers-contrast\s*:\s*more\s*\)/i,
    inactif: /\(\s*prefers-contrast\s*:\s*no-preference\s*\)/i,
  },
];

const MORTES = /^\[data-astro-cid-[\w-]+\]:where\(html\[data-(?:mouvement|contraste)=/;

/** « (a) and (b) » sans la condition retirée ; "" s'il ne reste rien. */
function sansCondition(params, condition) {
  return params
    .replace(condition, "")
    .replace(/^\s*and\s+/i, "")
    .replace(/\s+and\s*$/i, "")
    .replace(/\s+and\s+and\s+/i, " and ")
    .trim();
}

/** Ajoute l'état de html devant un sélecteur, sans changer sa spécificité. */
function prefixer(selecteur, etat) {
  const s = selecteur.trim();
  const racine = /^(html|:root)(?![\w-])/i.exec(s);
  if (racine) return `${racine[1]}:where(${etat})${s.slice(racine[0].length)}`;
  return `:where(html${etat}) ${s}`;
}

/** Préfixe toutes les règles (sauf celles des @keyframes et les règles imbriquées). */
function prefixerRegles(noeud, etat) {
  noeud.walkRules((regle) => {
    let parent = regle.parent;
    while (parent && parent !== noeud) {
      if (parent.type === "rule") return; // règle imbriquée (&) : son parent est déjà préfixé
      if (parent.type === "atrule" && /keyframes$/i.test(parent.name)) return;
      parent = parent.parent;
    }
    regle.selectors = regle.selectors.flatMap((s) => {
      const t = s.trim();
      // « * » touche aussi l'élément html lui-même, que « :where(html…) * »
      // ne vise pas : on ajoute html (toujours sans spécificité).
      if (/^\*(?=$|[\s>+~:])/.test(t)) return [prefixer(t, etat), `:where(html${etat})${t.slice(1)}`];
      return [prefixer(t, etat)];
    });
  });
}

export default function preferencesCss() {
  return {
    postcssPlugin: "ragondins-preferences",
    Once(racine, { AtRule }) {
      // Les styles des composants Astro passent deux fois ici (avant et après
      // le « scoping » d'Astro). Les copies du premier passage reçoivent alors
      // un [data-astro-cid-…] devant :where(html…) et ne visent plus rien : on
      // les retire, le second passage refait des copies correctes.
      racine.walkRules((regle) => {
        const gardes = regle.selectors.filter((s) => !MORTES.test(s.trim()));
        if (gardes.length === regle.selectors.length) return;
        if (gardes.length) regle.selectors = gardes;
        else {
          const parent = regle.parent;
          regle.remove();
          if (parent && parent.type === "atrule" && !parent.nodes.length) parent.remove();
        }
      });
      racine.walkAtRules("media", (media) => {
        if (media.__ragondins) return;
        for (const { attribut, actif, inactif } of REGLAGES) {
          if (media.params.includes(",")) continue; // listes de requêtes : non utilisées ici
          if (actif.test(media.params)) {
            const reste = sansCondition(media.params, actif);
            const copie = media.clone();
            // Un @view-transition ne peut pas dépendre d'un sélecteur : copié
            // tel quel, il couperait le fondu enchaîné pour tout le monde. Le
            // bouton du site le saute dans Base.astro (pagereveal).
            copie.walkAtRules("view-transition", (a) => a.remove());
            if (!copie.nodes.length) continue;
            prefixerRegles(copie, attribut);
            if (reste) {
              copie.params = reste;
              copie.__ragondins = true;
              media.after(copie);
            } else {
              // Plus de condition : les règles copiées vont directement après le bloc
              const groupe = new AtRule({ name: "media", params: "all" });
              groupe.__ragondins = true;
              groupe.append(copie.nodes);
              media.after(groupe);
            }
          } else if (inactif.test(media.params)) {
            prefixerRegles(media, `:not(${attribut})`);
          }
        }
      });
    },
  };
}
preferencesCss.postcss = true;
