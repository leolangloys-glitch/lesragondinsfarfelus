// 2. Cliquer sur tout : chaque lien interne (page en 200, ancre présente),
// chaque lien externe (il répond ; les sites qui refusent les robots sont « à
// vérifier à la main »), chaque bouton visible de chaque page (sans erreur),
// puis le menu, les FAQ, la visionneuse, les vidéos, les réglages
// d'affichage, le lien d'évitement et le compte à rebours, un par un.
import fs from "node:fs";
import path from "node:path";
import { fichiersHtml, urlDeFichier, dossierAdministration, SITE, attendre, enParallele, surveiller, ESPION_CSP, bloquerExterieur } from "./outils.mjs";
import { ouvrirPage } from "./pages.mjs";

const decoder = (s) => s.replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"');
// sites qui refusent les visites automatiques : à vérifier à la main
const ROBOTS_REFUSES = /(^|\.)(instagram|facebook|linkedin|tiktok|x|twitter|threads)\.com$/;

function liensDesPages(dist) {
  const pages = new Map(); // url -> { ids:Set, liens:[] }
  for (const f of fichiersHtml(dist)) {
    const html = fs.readFileSync(path.join(dist, f), "utf8");
    const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => decoder(m[1])));
    const liens = [...html.matchAll(/<a\b[^>]*?\shref="([^"]*)"/g)].map((m) => decoder(m[1]));
    pages.set(urlDeFichier(f), { ids, liens, fichier: f });
  }
  return pages;
}

async function verifierLiens({ base, dist, rapport, playwright }) {
  const r = rapport.categorie("2. Liens et boutons");
  const pages = liensDesPages(dist);
  const admin = dossierAdministration(dist);
  const internes = new Map(); // cible -> pages
  const externes = new Map();
  let nbLiens = 0;
  for (const [url, p] of pages) {
    for (const h of p.liens) {
      nbLiens++;
      if (/^(mailto:|tel:)/.test(h)) {
        if (h.startsWith("mailto:") && !/^mailto:[^@\s]+@[^@\s]+\.[a-z]{2,}(\?.*)?$/i.test(h)) r.echec(`${url} : lien e-mail`, `adresse mal formée : ${h}`);
        continue;
      }
      if (/^https?:\/\//.test(h)) {
        if (h.startsWith(SITE)) r.echec(`${url} : lien interne écrit en absolu`, h);
        else (externes.get(h) || externes.set(h, []).get(h)).push(url);
        continue;
      }
      if (/^(javascript:|data:)/.test(h)) {
        r.echec(`${url} : lien javascript: ou data:`, h);
        continue;
      }
      const cible = h.startsWith("#") ? url + h : new URL(h, SITE + url).pathname + (h.includes("#") ? "#" + h.split("#")[1] : "");
      (internes.get(cible) || internes.set(cible, []).get(cible)).push(url);
    }
  }
  // chaque adresse interne répond 200 (pas de redirection), chaque ancre existe
  const statuts = new Map();
  let ok = 0;
  for (const [cible, depuis] of internes) {
    const [chemin, ancre] = cible.split("#");
    if (admin && chemin.startsWith(admin)) {
      r.echec(`lien vers l'administration`, `depuis ${depuis[0]}`);
      continue;
    }
    if (!statuts.has(chemin)) {
      const rep = await fetch(base + chemin, { redirect: "manual" });
      statuts.set(chemin, rep.status);
    }
    const st = statuts.get(chemin);
    if (st !== 200) {
      r.echec(`lien ${cible}`, `code ${st}${st === 301 ? " (redirection : barre finale manquante ?)" : ""}, depuis ${[...new Set(depuis)].slice(0, 3).join(", ")}`);
      continue;
    }
    if (ancre) {
      const page = pages.get(chemin);
      // /#site et /#miroir : des adresses lues par le script de l'accueil (pas des ancres)
      const speciale = chemin === "/" && ["site", "miroir"].includes(ancre);
      if (page && !page.ids.has(decodeURIComponent(ancre)) && !speciale) {
        r.echec(`ancre ${cible}`, `introuvable dans la page, lien depuis ${[...new Set(depuis)].slice(0, 3).join(", ")}`);
        continue;
      }
    }
    ok++;
  }
  r.ok(`${internes.size} adresses internes différentes (${nbLiens} liens dans ${pages.size} pages) : ${ok} en 200 avec leur ancre`);

  // liens externes : une simple requête, délai court, sans rien envoyer
  const proxy = process.env.HTTPS_PROXY || process.env.https_proxy;
  const req = await playwright.request.newContext({
    ignoreHTTPSErrors: true,
    timeout: 12000,
    userAgent: "Mozilla/5.0 (verification des liens)",
    ...(proxy ? { proxy: { server: proxy } } : {}),
  });
  const resultats = await enParallele([...externes], 6, async ([url, depuis]) => {
    const hote = new URL(url).host;
    let st = 0, erreur = "";
    for (const methode of ["HEAD", "GET"]) {
      try {
        const rep = await req.fetch(url, { method: methode, maxRedirects: 8, failOnStatusCode: false });
        st = rep.status();
        await rep.dispose();
        if (st < 400 && st !== 0) break;
      } catch (e) {
        erreur = String(e.message).split("\n")[0].slice(0, 90);
      }
    }
    return { url, depuis, hote, st, erreur };
  });
  await req.dispose();
  for (const x of resultats) {
    const ou = `(depuis ${[...new Set(x.depuis)].slice(0, 2).join(", ")})`;
    if (x.st >= 200 && x.st < 400) r.ok(`lien externe ${x.url}`, `${x.st}`);
    else if (ROBOTS_REFUSES.test(x.hote.replace(/^www\./, ""))) r.aVerifier(`lien externe ${x.url}`, `ce site refuse les visites automatiques (${x.st || x.erreur}) ${ou}`);
    else if (x.st === 404 || x.st === 410) r.echec(`lien externe ${x.url}`, `page introuvable (${x.st}) ${ou}`);
    else r.aVerifier(`lien externe ${x.url}`, `${x.st ? "code " + x.st : "pas de réponse : " + x.erreur} ${ou}`);
  }
  r.info(`${externes.size} liens externes différents testés.`);
  return r;
}

/** Clique sur chaque bouton visible d'une page ; aucune erreur ne doit apparaître. */
async function cliquerTout(navigateur, base, chemin, largeur, r) {
  const o = await ouvrirPage(navigateur, base, chemin, { largeur, avant: (ctx) => ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: base }) });
  const { ctx, page, pb, exterieur } = o;
  const avantClic = exterieur.length;
  await attendre(500);
  // repérer les boutons (au plus 4 pas de la grille de la platine)
  const n = await page.evaluate(() => {
    let i = 0, pasGrille = 0;
    for (const el of document.querySelectorAll('button, summary, [role="button"], [role="switch"], [role="tab"]')) {
      if (el.closest("form") && el.type === "submit") continue;
      if (el.matches(".pas, [data-pas]") && ++pasGrille > 4) continue;
      el.setAttribute("data-verif-clic", String(i++));
    }
    return i;
  });
  let cliques = 0;
  const problemes = [];
  for (let i = 0; i < n; i++) {
    const el = page.locator(`[data-verif-clic="${i}"]`);
    if (!(await el.count()) || !(await el.isVisible().catch(() => false))) continue;
    // désactivé, ou derrière un voile inerte (rideaux fermés, miroir) : personne ne peut l'atteindre
    const etat = (x) => x.evaluate((e) => e.disabled || e.getAttribute("aria-disabled") === "true" || !!e.closest("[inert]")).catch(() => true);
    if (await etat(el)) continue;
    const description = await el.evaluate((e) => (e.getAttribute("aria-label") || e.textContent || e.className).replace(/\s+/g, " ").trim().slice(0, 50));
    const urlAvant = page.url();
    // lien d'évitement (« Réduire les animations » de Base.astro) : hors de
    // l'écran jusqu'à ce qu'il reçoive le focus, comme au clavier
    if (await el.evaluate((e) => e.matches(".lien-evitement")).catch(() => false)) await el.focus().catch(() => {});
    try {
      await el.click({ timeout: 2500 });
    } catch {
      // un voile ou une fenêtre au-dessus : Échap, puis on réessaie
      await page.keyboard.press("Escape");
      await attendre(200);
      try {
        await el.click({ timeout: 2500 });
      } catch (e) {
        // le clic précédent a changé la page (question suivante, voile) : ce bouton n'est plus là
        const encore = (await el.count()) && (await el.isVisible().catch(() => false)) && !(await etat(el));
        if (encore) {
          const qui = (String(e.message).match(/<[^>]{0,80}> (?:from <[^>]{0,60}> subtree )?intercepts pointer events/) || [])[0];
          problemes.push(`« ${description} » : visible mais impossible à cliquer${qui ? " (" + qui + ")" : ""}`);
        }
        continue;
      }
    }
    cliques++;
    await attendre(350);
    // un bouton qui déplie quelque chose (menu) : on le replie
    if ((await el.getAttribute("aria-expanded").catch(() => null)) === "true") {
      await el.click({ timeout: 2500 }).catch(() => {});
      await attendre(200);
      if ((await el.getAttribute("aria-expanded").catch(() => null)) === "true") problemes.push(`« ${description} » : ne se replie pas au second clic`);
    }
    if (page.url().split("#")[0] !== urlAvant.split("#")[0]) {
      await page.goBack({ waitUntil: "load" }).catch(() => {});
      await attendre(300);
      continue;
    }
    // une fenêtre s'est ouverte : le focus y est, Échap la ferme
    const fenetre = await page.evaluate(() => {
      const d = [...document.querySelectorAll("dialog[open]")][0];
      return d ? { focusDedans: d.contains(document.activeElement), classe: d.className } : null;
    });
    if (fenetre) {
      if (!fenetre.focusDedans) problemes.push(`« ${description} » : la fenêtre ${fenetre.classe} s'ouvre sans y mettre le focus`);
      await page.keyboard.press("Escape");
      await attendre(300);
      const ferme = await page.evaluate(() => !document.querySelector("dialog[open]"));
      if (!ferme) problemes.push(`« ${description} » : Échap ne ferme pas la fenêtre ${fenetre.classe}`);
    }
  }
  const sansClicAvant = exterieur.slice(0, avantClic);
  if (sansClicAvant.length) problemes.push("service extérieur chargé avant tout clic : " + sansClicAvant.map((x) => new URL(x.url).host).join(", "));
  const tout = [...problemes, ...new Set(pb)];
  r.verifier(`${chemin} à ${largeur.l} px : ${cliques} bouton(s) cliqué(s) sans erreur`, !tout.length, tout.slice(0, 6).join(" | "));
  await ctx.close();
}

/** Vérifications précises : menu, FAQ, visionneuse, vidéos, réglages, lien d'évitement, compte à rebours. */
async function verifierElements({ navigateur, base }, r) {
  const tel = { l: 390, h: 844, mobile: true };
  const ordi = { l: 1280, h: 800 };

  // Le menu (téléphone)
  {
    const { ctx, page, pb } = await ouvrirPage(navigateur, base, "/infos/", { largeur: tel });
    const burger = page.locator(".entete__burger");
    await burger.click();
    await attendre(300);
    const ouvert = await page.evaluate(() => ({ e: document.querySelector(".entete__burger").getAttribute("aria-expanded"), liens: [...document.querySelectorAll("#menu-principal a")].filter((a) => a.offsetParent && a.getBoundingClientRect().height > 0).length }));
    r.verifier("menu (téléphone) : le burger l'ouvre, tous les liens sont visibles", ouvert.e === "true" && ouvert.liens >= 8, JSON.stringify(ouvert));
    await page.keyboard.press("Tab");
    await page.keyboard.press("Escape");
    await attendre(200);
    const apresEchap = await page.evaluate(() => ({ e: document.querySelector(".entete__burger").getAttribute("aria-expanded"), focus: document.activeElement?.classList.contains("entete__burger") }));
    r.verifier("menu : Échap le ferme et rend le focus au burger", apresEchap.e === "false" && apresEchap.focus, JSON.stringify(apresEchap));
    await burger.click();
    await attendre(300);
    // toucher la page sous le menu ouvert
    const bas = await page.evaluate(() => Math.max(document.querySelector(".entete").getBoundingClientRect().bottom, document.querySelector("#menu-principal").getBoundingClientRect().bottom));
    if (bas < 824) {
      await page.mouse.click(200, Math.round((bas + 844) / 2));
      await attendre(200);
      r.verifier("menu : un toucher à côté le ferme", (await burger.getAttribute("aria-expanded")) === "false");
    } else {
      r.info("menu : il couvre tout l'écran du téléphone (pas de « toucher à côté » possible)");
      await burger.click();
    }
    await burger.click();
    await attendre(200);
    await page.locator("#menu-principal a", { hasText: "Programmation" }).click();
    await page.waitForLoadState("load");
    r.verifier("menu : un lien du menu mène à sa page", page.url().endsWith("/programmation/"), page.url());
    r.verifier("menu : aucune erreur", !pb.length, pb.join(" | "));
    await ctx.close();
    const o = await ouvrirPage(navigateur, base, "/infos/", { largeur: ordi });
    const etatOrdi = await o.page.evaluate(() => ({ burger: getComputedStyle(document.querySelector(".entete__burger")).display, liens: [...document.querySelectorAll("#menu-principal a")].filter((a) => a.getBoundingClientRect().height > 0).length }));
    r.verifier("menu (ordinateur) : pas de burger, les liens sont affichés", etatOrdi.burger === "none" && etatOrdi.liens >= 8, JSON.stringify(etatOrdi));
    await o.ctx.close();
  }

  // Le lien d'évitement
  {
    const { ctx, page } = await ouvrirPage(navigateur, base, "/venir/", { largeur: ordi });
    await page.keyboard.press("Tab");
    const visible = await page.evaluate(() => {
      const a = document.activeElement;
      const b = a.getBoundingClientRect();
      return a.classList.contains("lien-evitement") && b.top >= 0 && b.height > 0;
    });
    await page.keyboard.press("Enter");
    await attendre(200);
    const cible = await page.evaluate(() => location.hash === "#contenu" && (document.activeElement.id === "contenu" || document.activeElement === document.body || document.getElementById("contenu").contains(document.activeElement)));
    r.verifier("lien d'évitement : premier arrêt du clavier, visible, mène au contenu", visible && cible);
    await ctx.close();
  }

  // Les FAQ (Infos)
  {
    const { ctx, page, pb } = await ouvrirPage(navigateur, base, "/infos/", { largeur: tel });
    const n = await page.locator("details > summary").count();
    let bons = 0;
    for (let i = 0; i < n; i++) {
      const s = page.locator("details > summary").nth(i);
      await s.click();
      const ouvert = await s.evaluate((x) => x.parentElement.open);
      await s.press("Enter");
      const ferme = await s.evaluate((x) => !x.parentElement.open);
      if (ouvert && ferme) bons++;
    }
    r.verifier(`FAQ (Infos) : ${n} questions s'ouvrent au clic et se ferment au clavier`, n > 0 && bons === n, `${bons}/${n}`);
    r.verifier("FAQ : aucune erreur", !pb.length, pb.join(" | "));
    await ctx.close();
  }

  // La visionneuse de photos et les vidéos (Édition 2026)
  {
    const { ctx, page, pb, exterieur } = await ouvrirPage(navigateur, base, "/edition-2026/", { largeur: tel });
    const photo = page.locator(".phototheque__photo").first();
    await photo.scrollIntoViewIfNeeded();
    await photo.click();
    await attendre(800);
    const v = await page.evaluate(() => {
      const d = document.querySelector("dialog.visionneuse");
      const img = d.querySelector("img");
      return { ouvert: d.open, image: img.complete && img.naturalWidth > 0, alt: img.alt, legende: d.querySelector(".visionneuse__legende").textContent.trim(), focus: d.contains(document.activeElement) };
    });
    r.verifier("visionneuse : la photo s'ouvre en grand, avec texte alternatif et légende, focus dedans", v.ouvert && v.image && v.alt && v.legende && v.focus, JSON.stringify(v));
    await page.keyboard.press("Escape");
    await attendre(250);
    const retour = await page.evaluate(() => ({ ferme: !document.querySelector("dialog.visionneuse").open, focus: document.activeElement?.classList.contains("phototheque__photo") }));
    r.verifier("visionneuse : Échap la ferme, le focus revient sur la photo", retour.ferme && retour.focus, JSON.stringify(retour));
    await photo.click();
    await attendre(400);
    await page.locator(".visionneuse__fermer").click();
    await attendre(250);
    r.verifier("visionneuse : le bouton × la ferme", await page.evaluate(() => !document.querySelector("dialog.visionneuse").open));
    r.verifier("visionneuse : aucune erreur", !pb.length, pb.join(" | "));
    await ctx.close();
  }

  // Les vidéos YouTube : rien de YouTube avant le clic. Sans aftermovie réglé,
  // on glisse dans la page un bloc vidéo tel que le composant l'écrit.
  {
    const ctx = await navigateur.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    await ctx.addInitScript(ESPION_CSP);
    const exterieur = await bloquerExterieur(ctx, base);
    let simulee = false;
    await ctx.route(base + "/edition-2026/", async (route) => {
      const rep = await route.fetch();
      let html = await rep.text();
      if (!/class="video" data-video=/.test(html)) {
        simulee = true;
        html = html.replace(
          "</main>",
          '<div class="video" data-video="aqz-KE-bpKQ" id="video-test"><button class="video__lancer" type="button" aria-label="Lancer la vidéo : Essai"><span class="video__icone" aria-hidden="true"></span></button></div></main>',
        );
      }
      route.fulfill({ response: rep, body: html, headers: { ...rep.headers(), "content-encoding": "identity" } });
    });
    const page = await ctx.newPage();
    const pb = surveiller(page, { base });
    await page.goto(base + "/edition-2026/", { waitUntil: "load" });
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await attendre(600);
    const avant = exterieur.length;
    const bouton = page.locator(".video__lancer").first();
    await bouton.scrollIntoViewIfNeeded();
    await bouton.click();
    await attendre(800);
    const cadre = await page.evaluate(() => {
      const f = document.querySelector(".video iframe");
      return f ? { src: f.src, titre: f.title } : null;
    });
    r.verifier(`vidéo${simulee ? " (bloc simulé : aucun aftermovie réglé)" : ""} : rien de YouTube avant le clic, pas même la miniature`, avant === 0, exterieur.slice(0, avant).map((x) => x.url).join(" "));
    r.verifier("vidéo : au clic, le lecteur YouTube sans cookies s'ouvre (simulé ici), avec un titre", cadre && cadre.src.startsWith("https://www.youtube-nocookie.com/embed/") && cadre.titre, JSON.stringify(cadre));
    r.verifier("vidéo : aucune erreur (CSP comprise)", !pb.length, pb.join(" | "));
    await ctx.close();
  }

  // Les réglages d'affichage (page Accessibilité)
  {
    const { ctx, page, pb } = await ouvrirPage(navigateur, base, "/accessibilite/", { largeur: ordi });
    for (const [reglage, attr, valeur] of [["mouvement", "mouvement", "reduit"], ["contraste", "contraste", "renforce"]]) {
      const b = page.locator(`[data-reglages] [data-reglage="${reglage}"]`).first();
      await b.click();
      await attendre(150);
      const on = await page.evaluate(([a, r]) => ({ attr: document.documentElement.dataset[a], presses: [...document.querySelectorAll(`[data-reglage="${r}"]`)].map((x) => x.getAttribute("aria-pressed")), stocke: localStorage.getItem(`ragondins-${r}`) }), [attr, reglage]);
      r.verifier(`réglage « ${reglage} » : activé partout sur la page et retenu`, on.attr === valeur && on.presses.every((p) => p === "true") && on.stocke === valeur, JSON.stringify(on));
      await page.goto(base + "/infos/", { waitUntil: "load" });
      const garde = await page.evaluate((a) => document.documentElement.dataset[a], attr);
      r.verifier(`réglage « ${reglage} » : gardé sur une autre page`, garde === valeur, String(garde));
      await page.goto(base + "/accessibilite/", { waitUntil: "load" });
      await page.locator(`[data-reglages] [data-reglage="${reglage}"]`).first().click();
      await attendre(150);
      const off = await page.evaluate((a) => document.documentElement.dataset[a], attr);
      r.verifier(`réglage « ${reglage} » : désactivé au second clic`, !off, String(off));
    }
    r.verifier("réglages d'affichage : aucune erreur", !pb.length, pb.join(" | "));
    await ctx.close();
  }

  // Le compte à rebours de la Programmation (date simulée dans la page)
  for (const [nom, decalage, attendu] of [
    ["date à venir", 3 * 86400e3 + 4000e3, "compte"],
    ["date juste passée", -3600e3, "maintenant"],
    ["date passée depuis plus d'un jour", -3 * 86400e3, "bientot"],
    ["pas de date réglée", null, "bientot"],
  ]) {
    const ctx = await navigateur.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    await ctx.addInitScript(ESPION_CSP);
    await bloquerExterieur(ctx, base);
    if (decalage !== null) {
      await ctx.route(base + "/programmation/", async (route) => {
        const rep = await route.fetch();
        let html = await rep.text();
        const date = new Date(Date.now() + decalage).toISOString();
        html = html.replace(/<section class="(revelation(?: [^"]*)?)"([^>]*?)( data-date="[^"]*")?([^>]*)>/, `<section class="$1"$2 data-date="${date}"$4>`);
        route.fulfill({ response: rep, body: html, headers: { ...rep.headers(), "content-encoding": "identity" } });
      });
    }
    const page = await ctx.newPage();
    const pb = surveiller(page, { base });
    await page.goto(base + "/programmation/", { waitUntil: "load" });
    await attendre(300);
    const lire = () =>
      page.evaluate(() => {
        const b = document.querySelector(".revelation");
        const vis = (s) => {
          const e = b.querySelector(s);
          return !!e && !e.hidden && !e.closest("[hidden]");
        };
        return { compte: vis(".revelation__compte"), maintenant: vis(".revelation__maintenant"), bientot: vis(".revelation__bientot"), s: b.querySelector('[data-unite="s"]')?.textContent, j: b.querySelector('[data-unite="j"]')?.textContent };
      });
    const a = await lire();
    await attendre(1300);
    const b = await lire();
    const seul = ["compte", "maintenant", "bientot"].filter((k) => a[k]);
    let ok = seul.length === 1 && seul[0] === attendu;
    if (attendu === "compte") ok = ok && a.s !== b.s && a.j === "3";
    r.verifier(`compte à rebours (${nom}) : ${attendu === "compte" ? "les secondes défilent" : attendu === "maintenant" ? "« C'est le moment »" : "« Très bientôt… »"}`, ok, JSON.stringify([a, b]));
    r.verifier(`compte à rebours (${nom}) : aucune erreur`, !pb.length, pb.join(" | "));
    await ctx.close();
  }
}

export async function verifierClics(c) {
  const r = await verifierLiens(c);
  await verifierElements(c, r);
  const travaux = [];
  for (const chemin of c.pages.map((p) => (p === "/" ? "/#site" : p)))
    for (const largeur of [{ l: 390, h: 844, mobile: true }, { l: 1280, h: 800 }]) travaux.push({ chemin, largeur });
  await enParallele(travaux, 3, ({ chemin, largeur }) =>
    cliquerTout(c.navigateur, c.base, chemin, largeur, r).catch((e) => r.echec(`${chemin} à ${largeur.l} px : boutons`, String(e.message).split("\n")[0])),
  );
  r.terminer();
}
