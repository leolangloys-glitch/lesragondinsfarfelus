// 8. Lighthouse 12.8.2 : téléphone ET ordinateur, sur toutes les pages, avec
// le serveur de la batterie (qui compresse, comme GitHub Pages). Chaque page
// est mesurée plusieurs fois (--passages, 3 par défaut) : on garde la médiane
// de chaque note. Pour chaque note sous 100, le rapport donne la cause exacte
// (les audits qui coûtent des points, avec leur valeur).
//
// Accessibilité, bonnes pratiques et SEO sont stables : sous 100 = échec.
// La performance dépend de la machine (processeur partagé, pas de carte
// graphique, ralentissement simulé du téléphone) : sous 90 = échec, de 90 à
// 99 = « à vérifier », avec la charge de la machine pendant la mesure.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFile } from "node:child_process";
import { DEPOT } from "./outils.mjs";

const VERSION = "12.8.2";
const CATEGORIES = ["performance", "accessibility", "best-practices", "seo"];
const NOMS = { performance: "performance", accessibility: "accessibilité", "best-practices": "bonnes pratiques", seo: "SEO" };
const APPAREILS = [
  { nom: "téléphone", drapeaux: [] },
  { nom: "ordinateur", drapeaux: ["--preset=desktop"] },
];

function lancer(url, appareil, sortie, chrome) {
  return new Promise((resoudre) => {
    execFile(
      "npx",
      [
        "--yes",
        `lighthouse@${VERSION}`,
        url,
        "--quiet",
        "--chrome-flags=--headless=new --no-sandbox",
        `--only-categories=${CATEGORIES.join(",")}`,
        "--output=json",
        `--output-path=${sortie}`,
        ...appareil.drapeaux,
      ],
      { cwd: DEPOT, env: { ...process.env, CHROME_PATH: chrome }, timeout: 300_000, maxBuffer: 64 * 1024 * 1024 },
      (erreur, _sortie, sortieErreur) => {
        if (erreur || !fs.existsSync(sortie)) return resoudre({ erreur: String(sortieErreur || erreur).split("\n").slice(-3).join(" ") });
        try {
          resoudre({ lhr: JSON.parse(fs.readFileSync(sortie, "utf8")) });
        } catch (e) {
          resoudre({ erreur: e.message });
        }
      },
    );
  });
}

const mediane = (l) => {
  const t = [...l].sort((a, b) => a - b);
  return t[Math.floor((t.length - 1) / 2)];
};

/** Les audits qui coûtent des points dans une catégorie, avec leur valeur. */
function causes(lhr, categorie) {
  const cat = lhr.categories[categorie];
  const l = [];
  for (const ref of cat.auditRefs) {
    const a = lhr.audits[ref.id];
    if (!a || a.score === null || a.score >= 1) continue;
    if (ref.weight > 0) l.push(`${a.id} (${a.title}${a.displayValue ? ` : ${a.displayValue}` : ""}, poids ${ref.weight})`);
  }
  if (categorie === "performance") {
    // pistes d'amélioration sans poids direct, mais qui expliquent les métriques
    for (const a of Object.values(lhr.audits)) {
      if (a.details?.type === "opportunity" && a.score !== null && a.score < 1 && (a.details.overallSavingsMs || 0) >= 50)
        l.push(`piste : ${a.id} (${a.title}, gain estimé ${Math.round(a.details.overallSavingsMs)} ms)`);
    }
    const lcp = lhr.audits["largest-contentful-paint-element"]?.details?.items?.[0]?.items?.[0]?.node?.selector;
    if (lcp) l.push(`élément LCP : ${lcp}`);
  }
  return l;
}

// pages volontairement hors des moteurs (balise « noindex ») ; la 404 n'est pas mesurée
const PAGES_NOINDEX = ["/hors-ligne/"];

export async function verifierLighthouse({ playwright, base, rapport, options, pages }) {
  const r = rapport.categorie("8. Lighthouse");
  const passages = Math.max(1, Number(options.passages) || 3);
  const chrome = playwright.chromium.executablePath();
  const dossier = path.join(os.tmpdir(), "verifier-lighthouse");
  fs.mkdirSync(dossier, { recursive: true });
  // la 404 est volontairement « noindex » : son SEO ne peut pas faire 100
  const liste = pages.filter((p) => p !== "/page-qui-n-existe-pas/");
  const charges = [];
  const tableau = [];
  for (const chemin of liste) {
    const ligne = { chemin };
    for (const appareil of APPAREILS) {
      const essais = [];
      for (let i = 0; i < passages; i++) {
        charges.push(os.loadavg()[0]);
        const sortie = path.join(dossier, `${chemin.replace(/\//g, "_") || "_"}-${appareil.nom}-${i + 1}.json`);
        const res = await lancer(base + chemin, appareil, sortie, chrome);
        if (res.lhr && !res.lhr.runtimeError) essais.push(res.lhr);
        else r.aVerifier(`${chemin} (${appareil.nom}) : mesure ${i + 1} impossible`, res.erreur || res.lhr?.runtimeError?.message || "");
      }
      if (!essais.length) {
        r.echec(`${chemin} (${appareil.nom})`, "aucune mesure Lighthouse n'a abouti");
        continue;
      }
      const notes = {};
      for (const c of CATEGORIES) notes[c] = mediane(essais.map((x) => Math.round((x.categories[c]?.score ?? 0) * 100)));
      ligne[appareil.nom] = notes;
      // le passage médian en performance sert à expliquer les notes
      const repere = essais.find((x) => Math.round(x.categories.performance.score * 100) === notes.performance) ?? essais[0];
      for (const c of CATEGORIES) {
        const n = notes[c];
        const test = `${chemin} (${appareil.nom}) : ${NOMS[c]} ${n}`;
        if (n >= 100) {
          r.ok(test);
          continue;
        }
        const pourquoi = causes(repere, c).join(" ; ") || "aucun audit précis (arrondi de la note)";
        const toutes = essais.map((x) => Math.round(x.categories[c].score * 100)).join(", ");
        // une page volontairement « noindex » (la page hors ligne) : seul
        // l'audit « indexable » peut lui manquer, c'est voulu
        const ratesSeo = (repere.categories.seo?.auditRefs ?? [])
          .filter((x) => x.weight > 0 && (repere.audits[x.id]?.score ?? 1) < 1)
          .map((x) => x.id);
        const seulementNoindex = c === "seo" && PAGES_NOINDEX.includes(chemin) && ratesSeo.join() === "is-crawlable";
        if (seulementNoindex) r.info(`${test} : page volontairement hors des moteurs (noindex), seul l'audit « indexable » manque`);
        else if (c === "performance" && n >= 90)
          r.aVerifier(test, `mesures ${toutes} ; ${pourquoi} ; charge de la machine ${os.loadavg()[0].toFixed(1)} pour ${os.cpus().length} processeurs`);
        else r.echec(test, `mesures ${toutes} ; ${pourquoi}`);
      }
    }
    tableau.push(ligne);
  }
  const fmt = (n) => (n ? CATEGORIES.map((c) => n[c]).join(" / ") : "—");
  r.info(`Notes médianes sur ${passages} mesure(s), Lighthouse ${VERSION}, dans l'ordre performance / accessibilité / bonnes pratiques / SEO.`);
  for (const l of tableau) r.info(`${l.chemin} : téléphone ${fmt(l["téléphone"])} ; ordinateur ${fmt(l.ordinateur)}`);
  if (charges.length)
    r.info(`Charge de la machine pendant les mesures : moyenne ${(charges.reduce((a, b) => a + b, 0) / charges.length).toFixed(1)}, maximum ${Math.max(...charges).toFixed(1)}, pour ${os.cpus().length} processeurs (au-delà, la performance mesurée baisse).`);
  r.info(`Rapports complets (JSON) : ${dossier}`);
  r.terminer();
}
