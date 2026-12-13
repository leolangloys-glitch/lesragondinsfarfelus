// 4. L'entrée par le miroir (accueil) : les 9 cas où le miroir s'affiche ou
// non, l'entrée au doigt, à la souris et au clavier, l'eau, « réduire les
// animations », et le site sans JavaScript.
import { surveiller, ESPION_CSP, bloquerExterieur, attendre } from "./outils.mjs";

const etat = (page) =>
  page.evaluate(() => ({
    miroir: document.documentElement.classList.contains("avec-miroir"),
    entreeVisible: getComputedStyle(document.querySelector(".entree")).display !== "none",
    sectionsCachees: getComputedStyle(document.querySelector("#experience")).contentVisibility,
    titres: getComputedStyle(document.documentElement).getPropertyValue("--font-titre").trim(),
  }));

export async function verifierMiroir({ navigateur, base, rapport }) {
  const r = rapport.categorie("4. Miroir de l'accueil");
  const erreurs = [];
  const tel = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };
  const ordi = { viewport: { width: 1440, height: 900 } };
  const nouvelle = async (opts) => {
    const ctx = await navigateur.newContext(opts);
    await ctx.addInitScript(ESPION_CSP);
    await bloquerExterieur(ctx, base);
    const page = await ctx.newPage();
    erreurs.push(surveiller(page, { base }));
    return { ctx, page };
  };
  const s = (e) => JSON.stringify(e);

  // 1. Arrivée directe (adresse tapée, favori, lien d'un réseau social)
  let { ctx, page } = await nouvelle(tel);
  await page.goto(base + "/", { waitUntil: "load" });
  let e = await etat(page);
  r.verifier("cas 1 — arrivée directe : le miroir s'affiche, la suite n'est pas dessinée", e.miroir && e.entreeVisible && e.sectionsCachees === "hidden", s(e));
  const libres = await page.evaluate(() =>
    [...document.querySelectorAll("a[href], button, input, select, textarea, summary, [tabindex]")]
      .filter((x) => !x.closest(".entree") && !x.closest("[inert]"))
      .map((x) => x.outerHTML.slice(0, 60)),
  );
  r.verifier("cas 1 — derrière le miroir, le reste de la page est inaccessible (inert)", !libres.length, libres.slice(0, 3).join(" | "));
  // 2. Rechargement
  await page.reload({ waitUntil: "load" });
  e = await etat(page);
  r.verifier("cas 2 — rechargement : le miroir revient", e.miroir && e.entreeVisible, s(e));
  // Entrée au doigt
  await attendre(300);
  const debut = Date.now();
  await page.locator(".affiche__miroir").tap();
  await page.waitForFunction(() => !document.documentElement.classList.contains("avec-miroir"), null, { timeout: 6000 });
  const duree = Date.now() - debut;
  await attendre(700);
  e = await etat(page);
  // La police réellement utilisée par les titres de l'accueil (Outfit depuis le
  // style v2 du 13/12/2026, Fraunces avant) doit être prête après l'entrée
  const policeTitres = await page.evaluate(() => {
    const h = document.querySelector("#experience h2") || document.querySelector("main h2");
    const st = getComputedStyle(h);
    const famille = st.fontFamily.split(",")[0].trim();
    return { famille, prete: document.fonts.check(`${st.fontWeight} 1em ${famille}`) };
  });
  const focus = await page.evaluate(() => document.activeElement?.id);
  r.verifier(`entrée au doigt (${duree} ms) : le site apparaît`, !e.miroir && !e.entreeVisible && e.sectionsCachees === "auto", s(e));
  r.verifier(`après l'entrée : police des titres prête (${policeTitres.famille})`, policeTitres.prete);
  r.verifier("après l'entrée : le focus est sur le titre du festival", focus === "titre-festival", String(focus));
  // 3. Retour à l'accueil depuis une page du site (lien)
  await page.goto(base + "/venir/", { waitUntil: "load" });
  await page.evaluate(() => (location.href = "/"));
  await page.waitForLoadState("load");
  await attendre(250);
  e = await etat(page);
  r.verifier("cas 3 — retour depuis une page du site : pas de miroir", !e.miroir && !e.entreeVisible && e.sectionsCachees === "auto", s(e));
  // 4. Bouton retour
  await page.goto(base + "/venir/", { waitUntil: "load" });
  await page.goBack({ waitUntil: "load" });
  await attendre(250);
  e = await etat(page);
  r.verifier("cas 4 — bouton « retour » : pas de miroir", !e.miroir, s(e));
  await ctx.close();

  // 5. Moteur de recherche, 6. assistant IA
  for (const [n, ref] of [["cas 5 — depuis un moteur de recherche", "https://www.google.com/"], ["cas 6 — depuis un assistant IA", "https://chatgpt.com/"]]) {
    ({ ctx, page } = await nouvelle(tel));
    await page.goto(base + "/", { waitUntil: "load", referer: ref });
    e = await etat(page);
    r.verifier(`${n} : pas de miroir`, !e.miroir && !e.entreeVisible && e.sectionsCachees === "auto", s(e));
    const lourdes = await page.evaluate(() => [...document.querySelectorAll(".affiche img[data-src], .affiche img[data-srcset]")].filter((i) => i.currentSrc).length);
    r.verifier(`${n} : les images de l'affiche (cadre, sol, escalier) ne sont pas téléchargées`, lourdes === 0, `${lourdes} image(s)`);
    await page.evaluate(() => document.querySelector("#experience").scrollIntoView());
    await attendre(900);
    const photos = await page.evaluate(() => {
      const l = [...document.querySelectorAll("#experience img")];
      return { total: l.length, affichees: l.filter((i) => i.complete && i.naturalWidth).length };
    });
    r.verifier(`${n} : les photos de la première section s'affichent`, photos.total > 0 && photos.affichees === photos.total, s(photos));
    await ctx.close();
  }

  // 9. Robots des moteurs et des assistants : l'accueil sans le miroir, comme un
  // visiteur venu de Google (un téléphone dont le nom contient « bot » garde le miroir)
  const ROBOTS = [
    ["Googlebot (téléphone)", "Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)", false],
    ["Bingbot", "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm) Chrome/131.0.0.0 Safari/537.36", false],
    ["robot d'assistant (OAI-SearchBot)", "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; OAI-SearchBot/1.0; +https://openai.com/searchbot", false],
    ["téléphone CUBOT (visiteur)", "Mozilla/5.0 (Linux; Android 13; CUBOT KingKong 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36", true],
  ];
  for (const [n, ua, attendu] of ROBOTS) {
    ({ ctx, page } = await nouvelle({ ...tel, userAgent: ua }));
    await page.goto(base + "/", { waitUntil: "load" });
    e = await etat(page);
    const libre = await page.evaluate(() => !document.querySelector("main[inert], #experience[inert], [inert] h1"));
    r.verifier(
      `cas 9 — ${n} : ${attendu ? "le miroir s'affiche" : "pas de miroir, toute la page est lisible"}`,
      attendu ? e.miroir && e.entreeVisible : !e.miroir && !e.entreeVisible && e.sectionsCachees === "auto" && libre,
      s(e)
    );
    await ctx.close();
  }

  // 7. /#site, 8. /#miroir (même en venant du site)
  ({ ctx, page } = await nouvelle(tel));
  await page.goto(base + "/#site", { waitUntil: "load" });
  e = await etat(page);
  r.verifier("cas 7 — adresse /#site : pas de miroir", !e.miroir, s(e));
  await page.goto(base + "/venir/", { waitUntil: "load" });
  await page.evaluate(() => (location.href = "/#miroir"));
  await page.waitForLoadState("load");
  await attendre(300);
  e = await etat(page);
  r.verifier("cas 8 — adresse /#miroir : le miroir est forcé", e.miroir && e.entreeVisible, s(e));
  await ctx.close();

  // Sans JavaScript : le site s'affiche directement
  ({ ctx, page } = await nouvelle({ ...tel, javaScriptEnabled: false }));
  await page.goto(base + "/", { waitUntil: "load" });
  const sansJs = await page.evaluate(() => ({
    miroir: document.documentElement.classList.contains("avec-miroir"),
    entree: getComputedStyle(document.querySelector(".entree")).display,
    cv: getComputedStyle(document.querySelector("#experience")).contentVisibility,
  }));
  r.verifier("sans JavaScript : le site s'affiche directement", !sansJs.miroir && sansJs.entree === "none" && sansJs.cv === "auto", s(sansJs));
  await ctx.close();

  // Ordinateur : l'eau part au premier mouvement de souris ; entrée au clavier
  ({ ctx, page } = await nouvelle(ordi));
  await page.goto(base + "/", { waitUntil: "load" });
  await attendre(300);
  const { avant, depuis } = await page.evaluate(() => ({ avant: document.querySelector(".affiche").classList.contains("eau-active"), depuis: performance.now() }));
  await page.mouse.move(700, 450);
  await page.mouse.move(720, 460);
  await page.waitForSelector(".affiche.eau-active", { timeout: 4000 }).catch(() => {});
  const apres = await page.evaluate(() => document.querySelector(".affiche").classList.contains("eau-active"));
  // (sur une machine chargée, la page peut mettre plus de 3,5 s à se charger : l'eau est alors déjà lancée par le minuteur)
  r.verifier("ordinateur : l'eau au repos, puis lancée au premier mouvement", (!avant || depuis > 3400) && apres, `avant ${avant} (${Math.round(depuis)} ms après le début), après ${apres}`);
  await page.keyboard.press("Tab");
  const focusMiroir = await page.evaluate(() => document.activeElement?.className);
  await page.keyboard.press("Enter");
  const entre = await page.waitForFunction(() => !document.documentElement.classList.contains("avec-miroir"), null, { timeout: 6000 }).then(() => true, () => false);
  r.verifier("ordinateur : le miroir est le premier arrêt du clavier, Entrée fait entrer", /affiche__miroir/.test(focusMiroir || "") && entre, String(focusMiroir));
  await ctx.close();

  // Ordinateur sans geste : l'eau part toute seule au calme
  ({ ctx, page } = await nouvelle(ordi));
  await page.goto(base + "/", { waitUntil: "load" });
  const seule = await page.waitForSelector(".affiche.eau-active", { timeout: 9000 }).then(() => true, () => false);
  r.verifier("ordinateur sans geste : l'eau se lance toute seule après quelques secondes", seule);
  // Souris : clic sur le miroir
  await page.locator(".affiche__miroir").click();
  const parClic = await page.waitForFunction(() => !document.documentElement.classList.contains("avec-miroir"), null, { timeout: 6000 }).then(() => true, () => false);
  r.verifier("ordinateur : entrée au clic de souris", parClic);
  await ctx.close();

  // Réduire les animations : pas d'eau, entrée en fondu
  for (const [nom, opts, avantCtx] of [
    ["réglage de l'appareil", { ...tel, reducedMotion: "reduce" }],
    ["bouton du site", tel, (c) => c.addInitScript(() => localStorage.setItem("ragondins-mouvement", "reduit"))],
  ]) {
    ctx = await navigateur.newContext(opts);
    if (avantCtx) await avantCtx(ctx);
    await bloquerExterieur(ctx, base);
    page = await ctx.newPage();
    erreurs.push(surveiller(page, { base }));
    await page.goto(base + "/", { waitUntil: "load" });
    await attendre(4500);
    const eau = await page.evaluate(() => document.querySelector(".affiche").classList.contains("eau-active"));
    await page.locator(".affiche__miroir").tap();
    const ok = await page.waitForFunction(() => !document.documentElement.classList.contains("avec-miroir"), null, { timeout: 4000 }).then(() => true, () => false);
    r.verifier(`réduire les animations (${nom}) : pas d'eau, l'entrée fonctionne`, !eau && ok, `eau ${eau}, entrée ${ok}`);
    await ctx.close();
  }

  const toutes = [...new Set(erreurs.flat())];
  r.verifier("aucune erreur dans les pages (console, CSP, requêtes)", !toutes.length, toutes.join(" | "));
  r.terminer();
}
