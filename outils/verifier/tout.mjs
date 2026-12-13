#!/usr/bin/env node
// La batterie de vérifications du site, à relancer après chaque gros changement.
//
//   npm run build
//   node outils/verifier/tout.mjs [dist] [--seulement=pages,clics,…] [--sans=lighthouse]
//                                 [--rapport=verifier-rapport.md] [--port=0] [--parties=510]
//                                 [--passages=3] [--silencieux]
//
// Parties : pages, clics, formulaires, miroir, cabinet, tour, referencement, lighthouse.
// Elle lance son propre petit serveur (qui compresse, comme GitHub Pages),
// n'envoie aucune donnée nulle part (tout ce qui sort vers l'extérieur est
// intercepté), et écrit un rapport lisible (par défaut verifier-rapport.md à la
// racine du dépôt, ignoré par git : jamais publié avec le site).
// Code de sortie : 0 si aucun échec, 1 sinon.
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { demarrerServeur } from "./serveur.mjs";
import { Rapport, DEPOT, chargerPlaywright, lancerNavigateur, cheminAxe, pagesDuSite } from "./outils.mjs";

const PARTIES = ["pages", "clics", "formulaires", "miroir", "cabinet", "tour", "referencement", "lighthouse"];
const args = process.argv.slice(2);
const option = (nom, defaut) => {
  const a = args.find((x) => x.startsWith(`--${nom}=`));
  return a ? a.slice(nom.length + 3) : args.includes(`--${nom}`) ? true : defaut;
};
const dist = path.resolve(args.find((a) => !a.startsWith("--")) || path.join(DEPOT, "dist"));
if (!fs.existsSync(path.join(dist, "index.html"))) {
  console.error(`Pas de site construit dans ${dist} : lancez d'abord « npm run build ».`);
  process.exit(2);
}
const seulement = option("seulement", "") ? String(option("seulement")).split(",").map((s) => s.trim()) : PARTIES;
const sans = option("sans", "") ? String(option("sans")).split(",") : [];
const aLancer = PARTIES.filter((p) => seulement.includes(p) && !sans.includes(p));
const inconnues = [...seulement, ...sans].filter((p) => !PARTIES.includes(p));
if (inconnues.length) {
  console.error(`Partie(s) inconnue(s) : ${inconnues.join(", ")}. Parties possibles : ${PARTIES.join(", ")}.`);
  process.exit(2);
}
const fichierRapport = path.resolve(option("rapport", path.join(DEPOT, "verifier-rapport.md")));
if (fichierRapport.startsWith(dist + path.sep)) console.warn("Attention : le rapport est écrit dans le site construit ; ne publiez pas ce dossier tel quel.");

const rapport = new Rapport({ bavard: !option("silencieux", false) });
const serveur = await demarrerServeur(dist, Number(option("port", 0)));
const base = serveur.base;
const playwright = chargerPlaywright();
const navigateur = await lancerNavigateur(playwright);
const contexte = {
  playwright,
  navigateur,
  base,
  dist,
  rapport,
  options: { parties: option("parties", 510), passages: option("passages", 3), port: serveur.port },
  // --pages=/infos/,/programmation/ : seulement ces pages (pour remesurer vite)
  pages: option("pages", "")
    ? pagesDuSite(dist).filter((p) => String(option("pages")).split(",").map((x) => x.trim()).includes(p))
    : pagesDuSite(dist),
  get axe() {
    return (this._axe ??= cheminAxe());
  },
};
console.log(`Site : ${dist}\nServeur : ${base}\nParties : ${aLancer.join(", ")}\nPages : ${contexte.pages.length}\n`);

const MODULES = {
  pages: ["1. Pages (erreurs, CSP, défilement, accessibilité)", "./pages.mjs", "verifierPages"],
  clics: ["2. Liens et boutons", "./clics.mjs", "verifierClics"],
  formulaires: ["3. Formulaires et newsletter", "./formulaires.mjs", "verifierFormulaires"],
  miroir: ["4. Miroir de l'accueil", "./miroir.mjs", "verifierMiroir"],
  cabinet: ["5. Cabinet de curiosités", "./cabinet.mjs", "verifierCabinet"],
  tour: ["6. Tour de cartes en boucle", "./tour.mjs", "verifierTour"],
  referencement: ["7. Référencement", "./referencement.mjs", "verifierReferencement"],
  lighthouse: ["8. Lighthouse", "./lighthouse.mjs", "verifierLighthouse"],
};
for (const nom of aLancer) {
  const [titre, fichier, fonction] = MODULES[nom];
  console.log(`\n=== ${titre} ===`);
  try {
    const m = await import(fichier);
    await m[fonction](contexte);
  } catch (e) {
    rapport.categorie(titre).echec("la vérification s'est arrêtée", String(e.stack || e).split("\n").slice(0, 4).join(" / "));
  }
}

await navigateur.close();
await serveur.fermer();
const charge = os.loadavg().map((x) => x.toFixed(1)).join(" / ");
fs.writeFileSync(
  fichierRapport,
  rapport.markdown({ Site: path.relative(DEPOT, dist) || dist, Parties: aLancer.join(", "), "Charge de la machine (1, 5, 15 min)": `${charge} pour ${os.cpus().length} processeurs` }),
);
console.log(`\n${rapport.echecs ? `${rapport.echecs} ÉCHEC(S)` : "Aucun échec."} Rapport : ${path.relative(process.cwd(), fichierRapport)}`);
process.exit(rapport.echecs ? 1 : 0);
