// Mode hors ligne (« service worker »), fabriqué à chaque construction.
// Au festival, en pleine campagne, le réseau peut manquer : les pages déjà
// ouvertes (et les Infos pratiques, Venir et la Programmation, gardées dès la
// première visite) restent consultables sans réseau.
// - Pages du site : le réseau d'abord (toujours la version à jour) ; sans
//   réseau, ou s'il traîne plus de 4 s, la version gardée ; à défaut, /hors-ligne/.
// - Fichiers (images, polices, scripts) : gardés et resservis, mis à jour en fond.
// Seules les pages fabriquées par Astro (src/pages) sont concernées : tout le
// reste passe directement par le réseau, comme sans mode hors ligne.
// Activé par Base.astro, seulement sur le vrai site (pas dans l'aperçu ni
// pendant les tests automatiques).
import type { APIRoute } from "astro";
import fs from "node:fs";
import path from "node:path";

const DOSSIER = path.join(process.cwd(), "src", "pages");

/** Les adresses des pages HTML du site, en expressions régulières */
function routes(): string[] {
  const fichiers = (fs.readdirSync(DOSSIER, { recursive: true }) as string[])
    .map((f) => f.split(path.sep).join("/"))
    .filter((f) => f.endsWith(".astro") && f !== "404.astro" && !f.includes("email"));
  return fichiers.map((f) => {
    const sans = f.replace(/\.astro$/, "").replace(/(^|\/)index$/, "$1");
    const chemin = sans ? `/${sans}/`.replace(/\/\/$/, "/") : "/";
    const motif = chemin.replace(/[.+?^${}()|\\]/g, "\\$&").replace(/\[[^\]/]+\]/g, "[^/]+");
    return `^${motif}$`;
  });
}

function script(): string {
  const version = new Date().toISOString();
  return `// Mode hors ligne des Ragondins Farfelus (fabriqué par src/pages/sw.js.ts)
const VERSION = ${JSON.stringify(version)};
const PAGES = [${routes().map((r) => `/${r.replace(/\//g, "\\/")}/`).join(", ")}];
const A_GARDER = ["/hors-ligne/", "/infos/", "/venir/", "/programmation/"];
const CACHE_PAGES = "ragondins-pages-" + VERSION;
const CACHE_FICHIERS = "ragondins-fichiers";
const FICHIER = /\\.(?:js|css|woff2|avif|webp|jpe?g|png|svg|ico)$/i;
const MAX_FICHIERS = 160;
const DELAI = 4000;

const estPage = (chemin) => PAGES.some((motif) => motif.test(chemin));
const cle = (url) => { const u = new URL(url); u.search = ""; u.hash = ""; return u.href; };
const attendre = (ms) => new Promise((ok) => setTimeout(ok, ms));

// Ce qu'il faut à une page gardée pour s'afficher sans réseau (polices, scripts,
// logo), mais pas ses photos (trop lourdes pour être téléchargées d'avance)
const SOUS_FICHIER = /\\/(?:_astro|polices|brouillon\\/logo-)[^"'\\s,)]*\\.(?:woff2|js|css|webp|svg)/g;

async function garder(chemin, pages, fichiers) {
  const reponse = await fetch(chemin);
  if (!reponse.ok) return;
  await pages.put(new URL(chemin, location.origin).href, reponse.clone());
  // (pas les jeux de caractères étrangers déclarés par les polices : jamais utilisés)
  const besoins = new Set(((await reponse.text()).match(SOUS_FICHIER) || []).filter((f) => !/vietnamese|cyrillic|greek|latin-ext/.test(f)));
  await Promise.allSettled([...besoins].map(async (f) => {
    if (!(await fichiers.match(f))) await fichiers.add(f);
  }));
}

self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    const pages = await caches.open(CACHE_PAGES);
    const fichiers = await caches.open(CACHE_FICHIERS);
    await Promise.allSettled(A_GARDER.map((p) => garder(p, pages, fichiers)));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    for (const nom of await caches.keys()) {
      if (nom.startsWith("ragondins-pages-") && nom !== CACHE_PAGES) await caches.delete(nom);
    }
    if (self.registration.navigationPreload) await self.registration.navigationPreload.enable();
    await self.clients.claim();
  })());
});

async function reseauPage(e) {
  const reponse = (await e.preloadResponse) || (await fetch(e.request));
  if (reponse.ok && reponse.type === "basic" && !reponse.redirected) {
    const cache = await caches.open(CACHE_PAGES);
    await cache.put(cle(e.request.url), reponse.clone());
  }
  return reponse;
}

async function page(e, reseau) {
  const cache = await caches.open(CACHE_PAGES);
  const gardee = () => cache.match(cle(e.request.url));
  // le réseau d'abord ; au bout de 4 s, la version gardée si elle existe
  const lent = attendre(DELAI).then(gardee);
  try {
    const premier = await Promise.race([reseau.then((r) => ({ r })), lent.then((g) => ({ g }))]);
    return premier.r || premier.g || (await reseau);
  } catch {
    return (await gardee()) || (await cache.match(new URL("/hors-ligne/", location.origin).href)) || Response.error();
  }
}

async function ranger(cache) {
  const cles = await cache.keys();
  for (const k of cles.slice(0, Math.max(0, cles.length - MAX_FICHIERS))) await cache.delete(k);
}

async function fichier(e, url) {
  const cache = await caches.open(CACHE_FICHIERS);
  const garde = await cache.match(e.request);
  const reseau = fetch(e.request).then((reponse) => {
    if (reponse.ok && reponse.type === "basic") e.waitUntil(cache.put(e.request, reponse.clone()).then(() => ranger(cache)));
    return reponse;
  });
  if (!garde) return reseau;
  // les fichiers de /_astro/ ne changent jamais (leur nom change avec eux)
  if (!url.pathname.startsWith("/_astro/")) e.waitUntil(reseau.catch(() => {}));
  return garde;
}

self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.method !== "GET") return;
  const url = new URL(r.url);
  if (url.origin !== location.origin) return;
  if (r.mode === "navigate") {
    if (!estPage(url.pathname)) return;
    const reseau = reseauPage(e);
    e.waitUntil(reseau.catch(() => {}));
    e.respondWith(page(e, reseau));
    return;
  }
  if (FICHIER.test(url.pathname) && !r.headers.has("range")) e.respondWith(fichier(e, url));
});
`;
}

export const GET: APIRoute = () => {
  const code = script();
  // Une faute de syntaxe empêcherait le mode hors ligne de s'installer, sans
  // aucun message : la construction s'arrête plutôt (le code n'est pas exécuté ici)
  new Function(code);
  return new Response(code, {
    headers: { "Content-Type": "text/javascript; charset=utf-8" },
  });
};
