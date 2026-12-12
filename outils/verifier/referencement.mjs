// 7. Référencement : titres, descriptions et h1 uniques, images (alt,
// largeur, hauteur), canoniques et hreflang, balises sociales, liens, plan du
// site (chaque adresse en 200), robots.txt, llms.txt, llms-full.txt, versions
// Markdown, flux RSS et plans du site en XML bien formé, données structurées
// (JSON valide, @id cohérents), questions de FAQ jamais en double, espaces
// collés par Astro autour des liens.
import fs from "node:fs";
import path from "node:path";
import { fichiersHtml, dossierAdministration, require, DEPOT } from "./outils.mjs";

const SITE = "https://lesragondinsfarfelus.com";
// Ce qui dépend de l'équipe (pas encore connu) : signalé « à vérifier », pas en échec
const EN_ATTENTE = [/: offre sans$/, /Event « .* » : manque$/];

function aplatir(x, out = []) {
  if (Array.isArray(x)) x.forEach((y) => aplatir(y, out));
  else if (x && typeof x === "object") {
    if (x["@graph"]) aplatir(x["@graph"], out);
    if (x["@type"]) out.push(x);
    for (const [k, v] of Object.entries(x)) if (k !== "@graph" && v && typeof v === "object") aplatir(v, out);
  }
  return out;
}
const types = (n) => [].concat(n["@type"] || []);
const aType = (n, ...t) => types(n).some((x) => t.includes(x));
const estRef = (n) => n && typeof n === "object" && n["@id"] && Object.keys(n).length === 1;

export async function verifierReferencement({ navigateur, base, dist, rapport }) {
  const r = rapport.categorie("7. Référencement");
  const DIST = dist;
  const ADMIN = dossierAdministration(dist);
  let sharp;
  try {
    sharp = require(path.join(DEPOT, "node_modules", "sharp"));
  } catch {}
  const fichiers = fichiersHtml(DIST).filter((f) => f.endsWith("index.html") || f === "404.html");
  const p = await navigateur.newPage();
  await p.route("**/*", (r) => r.abort());
  const donnees = [];
  for (const f of fichiers) {
    const html = fs.readFileSync(path.join(DIST, f), "utf8");
    const url = f === "404.html" ? "/404.html" : "/" + path.dirname(f).split(path.sep).join("/").replace(/^\.$/, "") + (path.dirname(f) === "." ? "" : "/");
    const d = await p.evaluate((html) => {
      const doc = new DOMParser().parseFromString(html, "text/html");
      const meta = (sel) => doc.querySelector(sel)?.getAttribute("content") ?? null;
      const metas = {};
      for (const m of doc.querySelectorAll("meta[property], meta[name]")) metas[m.getAttribute("property") || m.getAttribute("name")] = m.getAttribute("content");
      const titres = [...doc.querySelectorAll("h1,h2,h3,h4,h5,h6")].map((h) => ({
        n: Number(h.tagName[1]),
        t: h.textContent.replace(/\s+/g, " ").trim().slice(0, 70),
        cache: !!h.closest("[hidden], dialog, template, [aria-hidden=true]"),
      }));
      const imgs = [...doc.querySelectorAll("img")].map((i) => ({
        src: i.getAttribute("src") || i.getAttribute("data-src"),
        alt: i.hasAttribute("alt") ? i.getAttribute("alt") : null,
        w: i.getAttribute("width"),
        h: i.getAttribute("height"),
        srcset: i.getAttribute("srcset") || i.getAttribute("data-srcset"),
        dansTemplate: !!i.closest("template"),
      }));
      const liens = [...doc.querySelectorAll("a[href]")].map((a) => ({ href: a.getAttribute("href"), texte: (a.textContent || a.getAttribute("aria-label") || "").trim().slice(0, 40), rel: a.getAttribute("rel") }));
      const sources = [];
      for (const el of doc.querySelectorAll("[src], [srcset], [data-src], [data-srcset], link[href], [poster], [imagesrcset]")) {
        for (const a of ["src", "data-src", "poster"]) if (el.getAttribute(a)) sources.push(el.getAttribute(a));
        for (const a of ["srcset", "data-srcset", "imagesrcset"]) if (el.getAttribute(a)) el.getAttribute(a).split(",").forEach((s) => sources.push(s.trim().split(/\s+/)[0]));
        if (el.tagName === "LINK") sources.push(el.getAttribute("href"));
      }
      const ids = [...doc.querySelectorAll("[id]")].map((e) => e.id);
      return {
        titre: doc.title,
        lang: doc.documentElement.getAttribute("lang"),
        description: meta('meta[name="description"]'),
        robots: meta('meta[name="robots"]'),
        canonique: doc.querySelector('link[rel="canonical"]')?.getAttribute("href") ?? null,
        hreflang: [...doc.querySelectorAll('link[rel="alternate"][hreflang]')].map((l) => [l.getAttribute("hreflang"), l.getAttribute("href")]),
        markdown: doc.querySelector('link[rel="alternate"][type="text/markdown"]')?.getAttribute("href") ?? null,
        metas,
        viewport: meta('meta[name="viewport"]'),
        titres,
        imgs,
        liens,
        sources,
        ids,
        jsonld: [...doc.querySelectorAll('script[type="application/ld+json"]')].map((s) => s.textContent),
      };
    }, html);
    donnees.push({ fichier: f, url, ...d });
  }
  await p.close();

  const pb = []; // { page, regle, detail }
  const err = (page, regle, detail = "") => pb.push({ page, regle, detail });
  const indexables = donnees.filter((d) => !/noindex/.test(d.robots || ""));
  const existe = (u) => {
    const propre = decodeURIComponent(u.split("#")[0].split("?")[0]);
    if (!propre) return true;
    let f = path.join(DIST, propre);
    if (propre.endsWith("/")) f = path.join(f, "index.html");
    return fs.existsSync(f);
  };
  const idsParPage = new Map(donnees.map((d) => [d.url, new Set(d.ids)]));

  // Titres / descriptions uniques
  const compte = (cle) => donnees.reduce((m, d) => (indexables.includes(d) && m.set(d[cle], (m.get(d[cle]) || 0) + 1), m), new Map());
  const titresC = compte("titre"), descC = compte("description");
  const ogVus = new Map();
  for (const d of donnees) {
    const ix = indexables.includes(d);
    if (d.lang !== "fr") err(d.url, "lang", d.lang);
    if (!d.viewport) err(d.url, "viewport manquant");
    if (!d.titre) err(d.url, "titre manquant");
    else if (ix) {
      if (d.titre.length > 65) err(d.url, "titre > 65", `${d.titre.length} : ${d.titre}`);
      if (titresC.get(d.titre) > 1) err(d.url, "titre en double", d.titre);
    }
    if (!d.description) err(d.url, "description manquante");
    else if (ix) {
      if (d.description.length < 70 || d.description.length > 160) err(d.url, "description hors 70-160", `${d.description.length}`);
      if (descC.get(d.description) > 1) err(d.url, "description en double", d.description.slice(0, 60));
    }
    // h1 et niveaux
    const visibles = d.titres.filter((t) => !t.cache);
    const h1 = visibles.filter((t) => t.n === 1);
    if (h1.length !== 1) err(d.url, "h1 ≠ 1", `${h1.length} : ${h1.map((t) => t.t).join(" | ")}`);
    let prec = 0;
    for (const t of visibles) {
      if (prec && t.n > prec + 1) err(d.url, "saut de niveau de titre", `h${prec} → h${t.n} « ${t.t} »`);
      prec = t.n;
    }
    if (ix) {
      const attendu = SITE + d.url;
      if (d.canonique !== attendu) err(d.url, "canonique", `${d.canonique} ≠ ${attendu}`);
      const hl = Object.fromEntries(d.hreflang);
      if (hl["fr-FR"] !== attendu || hl["x-default"] !== attendu) err(d.url, "hreflang", JSON.stringify(d.hreflang));
      for (const k of ["og:title", "og:description", "og:type", "og:url", "og:image", "og:image:width", "og:image:height", "og:image:alt", "og:locale", "og:site_name", "twitter:card", "twitter:title", "twitter:description", "twitter:image", "twitter:image:alt"]) {
        if (!d.metas[k]) err(d.url, "balise sociale manquante", k);
      }
      if (d.metas["og:url"] && d.metas["og:url"] !== attendu) err(d.url, "og:url", d.metas["og:url"]);
      const esp = (t) => String(t).replace(/[\u00a0\u202f]/g, " ");
      if (d.metas["og:title"] && esp(d.metas["og:title"]) !== esp(d.titre)) err(d.url, "og:title ≠ title");
    } else {
      if (d.canonique) err(d.url, "canonique sur page noindex");
    }
    // image de partage
    const og = d.metas["og:image"];
    if (og) {
      if (!og.startsWith(SITE + "/")) err(d.url, "og:image pas absolue sur le site", og);
      else {
        const f = path.join(DIST, og.slice(SITE.length));
        if (!fs.existsSync(f)) err(d.url, "og:image introuvable", og);
        else ogVus.set(f, d.url);
      }
    }
    // images
    for (const i of d.imgs) {
      if (!i.src) continue; // image remplie par le script (visionneuse)
      if (i.alt === null) err(d.url, "img sans alt", i.src);
      if (!i.w || !i.h) err(d.url, "img sans width/height", i.src);
    }
    // liens internes
    for (const l of d.liens) {
      const h = l.href;
      if (/^(mailto:|tel:|javascript:|data:)/.test(h)) continue;
      if (ADMIN && h.startsWith(ADMIN)) err(d.url, "lien vers l'administration", h);
      if (/^https?:\/\//.test(h)) {
        if (h.startsWith(SITE)) err(d.url, "lien interne en absolu", h);
        continue;
      }
      if (h.startsWith("#")) {
        if (h.length > 1 && !idsParPage.get(d.url).has(decodeURIComponent(h.slice(1)))) err(d.url, "ancre introuvable", h);
        continue;
      }
      if (!h.startsWith("/")) { err(d.url, "lien relatif", h); continue; }
      const sans = h.split("#")[0].split("?")[0];
      if (!/\.[a-z0-9]+$/i.test(sans) && !sans.endsWith("/")) err(d.url, "lien sans barre finale", h);
      if (!existe(h)) err(d.url, "lien cassé", h);
      else if (h.includes("#")) {
        const cible = sans;
        const ancre = decodeURIComponent(h.split("#")[1]);
        const ids = idsParPage.get(cible);
        if (ids && ancre && !ids.has(ancre)) err(d.url, "ancre introuvable", h);
      }
    }
    for (const s of d.sources) {
      if (!s || /^(data:|https?:|blob:)/.test(s) || s.startsWith("#")) continue;
      if (!s.startsWith("/")) continue;
      if (!existe(s)) err(d.url, "ressource introuvable", s);
    }
  }
  // tailles des images de partage
  if (sharp) {
    for (const [f, page] of ogVus) {
      const m = await sharp(f).metadata();
      if (m.width !== 1200 || m.height !== 630) err(page, "og:image pas en 1200×630", `${path.relative(DIST, f)} ${m.width}×${m.height}`);
    }
  }

  // Plan du site
  const sm = fs.existsSync(path.join(DIST, "sitemap-0.xml")) ? fs.readFileSync(path.join(DIST, "sitemap-0.xml"), "utf8") : "";
  const blocs = [...sm.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => m[1]);
  const locs = blocs.map((x) => (x.match(/<loc>([^<]+)<\/loc>/) || [])[1]);
  const attendus = new Set(indexables.map((d) => SITE + d.url));
  for (const l of locs) if (!attendus.has(l)) err("sitemap", "adresse en trop dans le plan du site", l);
  for (const a of attendus) if (!locs.includes(a)) err("sitemap", "page indexable absente du plan du site", a);
  blocs.forEach((x, i) => { if (!/<lastmod>/.test(x)) err("sitemap", "lastmod manquant", locs[i]); });
  const robots = fs.readFileSync(path.join(DIST, "robots.txt"), "utf8");
  if (!/Sitemap: https:\/\/lesragondinsfarfelus\.com\/sitemap-index\.xml/.test(robots)) err("robots.txt", "Sitemap absent");
  if (ADMIN && robots.includes(ADMIN.replace(/\/$/, ""))) err("robots.txt", "adresse de l'administration dévoilée");
  if (/^Disallow: \/\s*$/m.test(robots)) err("robots.txt", "Disallow: / global ?");

  // JSON-LD
  const defs = new Map(); // @id -> [{page, types}]
  const refs = []; // {page, id}
  const faq = new Map(); // question -> pages
  for (const d of indexables) {
    let noeuds = [];
    for (const t of d.jsonld) {
      try { noeuds = noeuds.concat(aplatir(JSON.parse(t))); } catch (e) { err(d.url, "JSON-LD illisible", e.message); }
    }
    // références
    const parcourir = (x) => {
      if (Array.isArray(x)) return x.forEach(parcourir);
      if (x && typeof x === "object") {
        if (estRef(x)) refs.push({ page: d.url, id: x["@id"] });
        Object.values(x).forEach(parcourir);
      }
    };
    d.jsonld.forEach((t) => { try { parcourir(JSON.parse(t)); } catch {} });
    for (const n of noeuds) {
      if (n["@id"] && !estRef(n)) {
        if (!defs.has(n["@id"])) defs.set(n["@id"], []);
        defs.get(n["@id"]).push({ page: d.url, types: types(n).join(",") });
      }
      const manque = (props) => props.filter((k) => n[k] === undefined || n[k] === null || n[k] === "" || (Array.isArray(n[k]) && !n[k].length));
      if (aType(n, "Festival", "Event", "MusicEvent")) {
        if (estRef(n)) continue;
        // une édition passée n'a plus de billets à vendre
        const passe = n.endDate && new Date(n.endDate) < new Date();
        const m = manque(["name", "startDate", "endDate", "eventStatus", "eventAttendanceMode", "location", "image", "description", "organizer", ...(passe ? [] : ["offers"]), "performer"]);
        if (m.length) err(d.url, `Event « ${n.name} » : manque`, m.join(", "));
        const lieux = [].concat(n.location || []);
        for (const l of lieux) if (!estRef(l) && !l.address) err(d.url, `Event « ${n.name} » : lieu sans adresse`);
        for (const o of [].concat(n.offers || [])) {
          const mo = ["url", "availability", "validFrom", "price", "priceCurrency"].filter((k) => o[k] === undefined);
          if (mo.length) err(d.url, `Event « ${n.name} » : offre sans`, mo.join(", "));
        }
      }
      if (aType(n, "FAQPage")) {
        const q = [].concat(n.mainEntity || []);
        if (!q.length) err(d.url, "FAQPage vide");
        for (const x of q) {
          if (!x.name || !x.acceptedAnswer?.text) err(d.url, "Question incomplète", x.name);
          const cle = String(x.name).toLowerCase().replace(/[^a-zà-ÿ0-9]+/g, " ").trim();
          if (!faq.has(cle)) faq.set(cle, []);
          faq.get(cle).push(d.url);
        }
      }
      if (aType(n, "BreadcrumbList")) {
        const items = [].concat(n.itemListElement || []);
        items.forEach((it, i) => {
          if (it.position !== i + 1) err(d.url, "fil d'Ariane : position", `${it.position}`);
          if (!it.name) err(d.url, "fil d'Ariane : nom");
          if (!it.item && i < items.length - 1) err(d.url, "fil d'Ariane : item");
        });
      }
      if (aType(n, "Organization", "NGO") && !estRef(n) && n["@id"]) {
        const m = manque(["name", "url", "logo"]);
        if (m.length) err(d.url, `Organization « ${n.name} » : manque`, m.join(", "));
      }
      if (aType(n, "WebPage", "CollectionPage", "AboutPage", "FAQPage", "ItemPage", "ContactPage") && !estRef(n) && String(n["@id"] || "").startsWith(SITE + d.url + "#")) {
        const m = manque(["url", "name", "isPartOf"]);
        if (m.length) err(d.url, `${types(n)} : manque`, m.join(", "));
        if (n.url && n.url !== SITE + d.url) err(d.url, `${types(n)} : url ≠ page`, n.url);
      }
      if (aType(n, "CreativeWork", "ShortStory", "Game", "VideoGame") && !estRef(n) && n["@id"]) {
        const m = manque(["name", "description"]);
        if (m.length) err(d.url, `${types(n)} : manque`, m.join(", "));
      }
      if (aType(n, "VideoObject") && !estRef(n)) {
        const m = manque(["name", "description", "thumbnailUrl", "uploadDate"]);
        if (m.length) err(d.url, `VideoObject : manque`, m.join(", "));
      }
      if (aType(n, "ImageObject") && n.url && n.url.startsWith(SITE) && !existe(n.url.slice(SITE.length))) err(d.url, "ImageObject introuvable", n.url);
      for (const k of ["image", "logo", "thumbnailUrl"]) {
        for (const v of [].concat(n[k] || [])) {
          const u = typeof v === "string" ? v : v?.url;
          if (u && u.startsWith(SITE) && !existe(u.slice(SITE.length))) err(d.url, `${k} introuvable`, u);
        }
      }
    }
  }
  for (const r of refs) if (!defs.has(r.id)) err(r.page, "référence @id jamais définie", r.id);
  for (const [id, l] of defs) {
    const t = new Set(l.map((x) => x.types));
    if (t.size > 1) err("json-ld", "même @id, types différents", `${id} : ${[...t].join(" / ")}`);
  }
  for (const [q, l] of faq) if (l.length > 1) err("faq", "question en double", `« ${q} » : ${l.join(", ")}`);


  // ---------- Compléments ----------
  // h1 uniques d'une page à l'autre
  const h1s = new Map();
  for (const d of indexables) {
    const h1 = d.titres.filter((t) => !t.cache && t.n === 1).map((t) => t.t)[0];
    if (h1) h1s.set(h1, [...(h1s.get(h1) || []), d.url]);
  }
  for (const [t, l] of h1s) if (l.length > 1) err(l.join(", "), "h1 en double", t);
  // chaque adresse du plan du site répond 200
  for (const l of locs) {
    const rep = await fetch(base + new URL(l).pathname, { redirect: "manual" });
    if (rep.status !== 200) err("sitemap", "adresse du plan du site en erreur", `${l} : ${rep.status}`);
  }
  // XML bien formé (plans du site, flux RSS)
  const xmlOk = async (fichier) => {
    const texte = fs.readFileSync(path.join(DIST, fichier), "utf8");
    const pageXml = await navigateur.newPage();
    const erreur = await pageXml.evaluate((t) => {
      const doc = new DOMParser().parseFromString(t, "application/xml");
      const pe = doc.querySelector("parsererror");
      return pe ? pe.textContent.slice(0, 160) : null;
    }, texte);
    await pageXml.close();
    return erreur;
  };
  for (const f of ["sitemap-index.xml", "sitemap-0.xml", "rss.xml"]) {
    if (!fs.existsSync(path.join(DIST, f))) err(f, "fichier absent");
    else {
      const e = await xmlOk(f);
      if (e) err(f, "XML mal formé", e);
    }
  }
  const rss = fs.existsSync(path.join(DIST, "rss.xml")) ? fs.readFileSync(path.join(DIST, "rss.xml"), "utf8") : "";
  if (rss && !/<rss[^>]*version="2.0"/.test(rss)) err("rss.xml", "pas un flux RSS 2.0");
  for (const m of rss.matchAll(/<link>([^<]+)<\/link>/g)) {
    const u = m[1];
    if (u.startsWith(SITE)) {
      const rep = await fetch(base + new URL(u).pathname, { redirect: "manual" });
      if (rep.status !== 200) err("rss.xml", "lien en erreur", `${u} : ${rep.status}`);
    }
  }
  // robots.txt : versions Markdown cachées aux moteurs classiques
  if (!/Disallow: \/\*\.html\.md\$/.test(robots)) err("robots.txt", "les versions Markdown ne sont pas réservées aux assistants");
  // llms.txt et llms-full.txt
  for (const f of ["llms.txt", "llms-full.txt"]) {
    const chemin = path.join(DIST, f);
    if (!fs.existsSync(chemin)) {
      err(f, "fichier absent");
      continue;
    }
    const t = fs.readFileSync(chemin, "utf8");
    if (!t.startsWith("# ")) err(f, "ne commence pas par un titre « # »");
    if (t.length < 1000) err(f, "trop court", `${t.length} caractères`);
    if (ADMIN && t.includes(ADMIN)) err(f, "adresse de l'administration dévoilée");
    for (const m of t.matchAll(/\((https:\/\/lesragondinsfarfelus\.com[^)\s]*)\)/g)) {
      const u = new URL(m[1]);
      const rep = await fetch(base + u.pathname, { redirect: "manual" });
      if (rep.status !== 200) err(f, "lien en erreur", `${m[1]} : ${rep.status}`);
    }
  }
  // versions Markdown : chaque page indexable en a une, annoncée et lisible
  for (const d of indexables) {
    if (!d.markdown) {
      err(d.url, "pas de version Markdown annoncée");
      continue;
    }
    const u = new URL(d.markdown, SITE);
    const rep = await fetch(base + u.pathname);
    const t = rep.status === 200 ? await rep.text() : "";
    if (rep.status !== 200) err(d.url, "version Markdown introuvable", `${d.markdown} : ${rep.status}`);
    else if (!/^# /m.test(t.slice(0, 400)) || t.length < 200) err(d.url, "version Markdown vide ou sans titre", d.markdown);
  }
  // Espaces collés par Astro autour des liens (« et<a », « </a>et »)
  for (const f of fichiersHtml(DIST)) {
    const h = fs.readFileSync(path.join(DIST, f), "utf8");
    const re = /[\p{L}\p{N}.,:!?»)]<a\s|<\/a>[\p{L}\p{N}(«]/gu;
    let m;
    while ((m = re.exec(h))) err("/" + f, "espace manquant autour d'un lien", h.slice(Math.max(0, m.index - 40), m.index + 20).replace(/\s+/g, " "));
  }

  // ---------- Rapport ----------
  const REGLES = [
    "lang", "viewport manquant", "titre manquant", "titre > 65", "titre en double", "description manquante", "description hors 70-160",
    "description en double", "h1 ≠ 1", "h1 en double", "saut de niveau de titre", "canonique", "hreflang", "balise sociale manquante",
    "og:url", "og:title ≠ title", "canonique sur page noindex", "og:image introuvable", "og:image pas en 1200×630", "img sans alt",
    "img sans width/height", "lien interne en absolu", "ancre introuvable", "lien relatif", "lien sans barre finale", "lien cassé",
    "ressource introuvable", "lien vers l'administration", "page indexable absente du plan du site", "adresse en trop dans le plan du site",
    "lastmod manquant", "adresse du plan du site en erreur", "XML mal formé", "JSON-LD illisible", "référence @id jamais définie",
    "même @id, types différents", "question en double", "pas de version Markdown annoncée", "version Markdown introuvable",
    "espace manquant autour d'un lien", "fil d'Ariane : position",
  ];
  const parRegle = new Map();
  for (const x of pb) {
    const attente = EN_ATTENTE.some((re) => re.test(x.regle));
    const cle = (attente ? "~" : "") + x.regle;
    parRegle.set(cle, [...(parRegle.get(cle) || []), x]);
  }
  for (const regle of REGLES) if (!parRegle.has(regle)) r.ok(`aucun problème : ${regle}`);
  for (const [regle, l] of parRegle) {
    const detail = l.slice(0, 8).map((x) => `[${x.page}] ${x.detail}`).join(" ; ") + (l.length > 8 ? ` … (${l.length} en tout)` : "");
    if (regle.startsWith("~")) r.aVerifier(`${regle.slice(1)} (dépend de l'équipe)`, detail);
    else r.echec(`${regle} (${l.length})`, detail);
  }
  r.info(`${donnees.length} pages analysées, dont ${indexables.length} indexables ; ${locs.length} adresses dans le plan du site.`);
  r.terminer();
}
