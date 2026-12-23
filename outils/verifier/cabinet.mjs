// 5. Le cabinet de curiosités, de bout en bout, comme un visiteur sur
// téléphone : les rideaux, la platine, le tour de cartes, le quiz (seul et
// entre amis), la boule de cristal (signe et date), le grimoire, la
// boutique, le tiroir secret à 6 sur 6, l'horloge, la collection, le
// partage (fenêtre de secours et feuille de partage), les sons et les 7 cas
// des rideaux. Aucune erreur ne doit apparaître.
import { surveiller, ESPION_CSP, bloquerExterieur, attendre } from "./outils.mjs";
import { verifierSons } from "./sons.mjs";

const TOUTES = ["platine", "boutique", "quel-festivalier-es-tu", "boule-de-cristal", "legende", "tour-de-cartes"];

async function etape(r, nom, fn) {
  try {
    await fn();
  } catch (e) {
    r.echec(nom, "arrêt : " + String(e.message).split("\n")[0].slice(0, 200));
  }
}
const visible = (page, sel) => page.locator(sel).filter({ visible: true }).first();

export async function verifierCabinet({ navigateur, base, rapport }) {
  const r = rapport.categorie("5. Cabinet de curiosités");
  const ctx = await navigateur.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, acceptDownloads: true });
  await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: base });
  await ctx.addInitScript(ESPION_CSP);
  await bloquerExterieur(ctx, base);
  const page = await ctx.newPage();
  const pb = surveiller(page, { base });
  const aller = (chemin) => page.goto(base + chemin, { waitUntil: "load" });
  const pressePapiers = () => page.evaluate(() => navigator.clipboard.readText()).catch(() => "");
  const decouvertes = () => page.evaluate(() => JSON.parse(localStorage.getItem("ragondins-cabinet-decouvertes") || "[]"));
  const album = () => page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem("ragondins-collection") || "{}")));

  /** La fenêtre de partage de secours (pas de feuille de partage sur ce navigateur). */
  const fenetrePartage = async (nom, bouton) => {
    await visible(page, bouton).click();
    const ouverte = await page.waitForSelector("dialog.fenetre-image[open]", { timeout: 15000 }).then(() => true, () => false);
    if (!r.verifier(`${nom} : la fenêtre de partage s'ouvre`, ouverte)) return;
    await page.waitForFunction(() => document.querySelector("dialog.fenetre-image img")?.naturalWidth > 0, null, { timeout: 15000 }).catch(() => {});
    const f = await page.evaluate(() => {
      const d = document.querySelector("dialog.fenetre-image");
      const img = d.querySelector("img");
      return { taille: `${img.naturalWidth}×${img.naturalHeight}`, alt: img.alt, focus: d.contains(document.activeElement), enregistrer: !!d.querySelector("[data-enregistrer]") };
    });
    r.verifier(`${nom} : image 1080×1920 avec texte alternatif, focus dans la fenêtre, bouton « Enregistrer »`, f.taille === "1080×1920" && f.alt && f.focus && f.enregistrer, JSON.stringify(f));
    await page.keyboard.press("Escape");
    await attendre(300);
    const ferme = await page.evaluate((b) => ({ ferme: !document.querySelector("dialog.fenetre-image").open, focus: document.activeElement?.matches(b) }), bouton);
    r.verifier(`${nom} : Échap ferme la fenêtre, le focus revient sur le bouton`, ferme.ferme && ferme.focus, JSON.stringify(ferme));
  };

  // ---------- La pièce : rideaux, compteur ----------
  await etape(r, "pièce", async () => {
    const debut = Date.now();
    await aller("/cabinet/");
    const ferme = await page.evaluate(() => document.documentElement.classList.contains("rideaux-fermes"));
    r.verifier("pièce : rideau de scène fermé à l'arrivée", ferme);
    // il s'ouvre tout seul, sans geste
    await page.waitForFunction(() => !document.documentElement.classList.contains("rideaux-fermes"), null, { timeout: 15000 });
    const duree = Date.now() - debut;
    await attendre(600);
    const e = await page.evaluate(() => ({ inert: document.querySelectorAll("[inert]").length, rideau: !!document.querySelector("[data-rideaux]"), focus: document.activeElement?.id, compteur: document.querySelector("[data-compteur-decouvertes]")?.textContent.trim() }));
    r.verifier("pièce : le rideau s'ouvre tout seul en moins de 8 s, puis disparaît, plus rien d'inerte", e.inert === 0 && !e.rideau && duree < 8000, JSON.stringify({ ...e, duree }));
    r.verifier("pièce : le titre reçoit le focus après l'ouverture (lecteurs d'écran)", e.focus === "titre-cabinet", e.focus);
    r.verifier("pièce : compteur à 0 sur 6", e.compteur === "0", e.compteur);
    const vitrines = await page.locator("a.vitrine, .vitrine a, a[data-slug]").count();
    r.verifier("pièce : six vitrines", vitrines >= 6, `${vitrines}`);
  });

  // ---------- Platine ----------
  await etape(r, "platine", async () => {
    await aller("/cabinet/platine/");
    const sons = [];
    page.on("response", (x) => /\/sons\/platine\//.test(x.url()) && sons.push(x.status()));
    await page.locator("[data-lecture]").tap();
    await page.waitForFunction(() => document.querySelector("[data-lecture]").getAttribute("aria-pressed") === "true", null, { timeout: 15000 });
    await attendre(2500);
    r.verifier("platine : la musique démarre", true);
    r.verifier("platine : les instruments enregistrés se chargent (200)", sons.length > 0 && sons.every((s) => s === 200 || s === 206), JSON.stringify(sons));
    for (const kit of ["1", "2", "0"]) {
      await page.locator(`button[data-kit="${kit}"]`).tap();
      await attendre(700);
      const k = await page.evaluate((kit) => document.querySelector(`button[data-kit="${kit}"]`).getAttribute("aria-pressed"), kit);
      r.verifier(`platine : style ${kit} choisi (bouton enfoncé)`, k === "true", k);
    }
    const voix = await page.evaluate(() => [...document.querySelectorAll("[data-piste]")].filter((p) => !p.hidden && p.getBoundingClientRect().height > 0).length);
    r.info(`platine : ${voix} pistes visibles dans le style de départ`);
    await page.locator(".pas").nth(5).tap();
    await page.locator(".pas").nth(18).tap();
    const motif = await page.evaluate(() => [...document.querySelectorAll(".pas")].map((b) => b.getAttribute("aria-pressed")).join(""));
    await page.locator("[data-partager]").tap();
    await attendre(500);
    const lien = await pressePapiers();
    r.verifier("platine : « Envoyer le lien » copie un lien avec le motif (#m=)", /\/cabinet\/platine\/#m=/.test(lien), lien.slice(0, 90));
    await fenetrePartage("platine (morceau en story)", "[data-partager-image]");
    await page.locator("[data-lecture]").tap();
    await attendre(400);
    r.verifier("platine : la musique s'arrête", (await page.getAttribute("[data-lecture]", "aria-pressed")) === "false");
    if (lien.includes("#m=")) {
      const p2 = await ctx.newPage();
      const pb2 = surveiller(p2, { base });
      await p2.goto(lien.replace(/^https?:\/\/[^/]+/, base), { waitUntil: "load" });
      await attendre(800);
      const motif2 = await p2.evaluate(() => [...document.querySelectorAll(".pas")].map((b) => b.getAttribute("aria-pressed")).join(""));
      r.verifier("platine : le lien partagé redonne exactement le même morceau", motif2 === motif, `${motif.length} pas`);
      r.verifier("platine : aucune erreur à l'ouverture du lien partagé", !pb2.length, pb2.join(" | "));
      await p2.close();
    }
  });

  // ---------- Tour de cartes : une partie + « Défier un ami » ----------
  await etape(r, "tour de cartes", async () => {
    await aller("/cabinet/tour-de-cartes/");
    for (let i = 0; i < 12; i++) {
      if (!(await page.locator("[data-bilan]").isHidden())) break;
      const b = page.locator("[data-bouton]");
      if (await b.isHidden()) {
        await page.waitForSelector("[data-bilan]:not([hidden])", { timeout: 20000 });
        break;
      }
      await b.tap();
      await page.waitForFunction(() => { const b = document.querySelector("[data-bouton]"); return b.hidden || b.getAttribute("aria-disabled") !== "true"; }, null, { timeout: 20000 });
      await attendre(650);
    }
    await page.waitForSelector("[data-bilan]:not([hidden])", { timeout: 20000 });
    const titre = (await page.textContent("[data-titre]")).trim();
    r.verifier("tour de cartes : première partie complète, le 7 de cœur", /7 de cœur/i.test(titre), titre);
    await fenetrePartage("tour de cartes (« Défier un ami » : la prédiction en story)", "[data-partager]");
    await visible(page, "[data-partager]").click();
    await page.waitForSelector("dialog.fenetre-image[open] [data-copier]:not([hidden])", { timeout: 15000 }).catch(() => {});
    await page.locator("dialog.fenetre-image[open] [data-copier]").click().catch(() => {});
    await attendre(400);
    const defi = await pressePapiers();
    r.verifier("tour de cartes : la fenêtre du défi copie le lien (?defi=1)", /\/cabinet\/tour-de-cartes\/\?defi=1/.test(defi), defi.slice(0, 80));
    await page.keyboard.press("Escape");
  });

  // ---------- Quiz : seul ----------
  await etape(r, "quiz seul", async () => {
    await aller("/cabinet/quel-festivalier-es-tu/");
    await page.locator('[data-mode="solo"]').tap();
    for (let i = 0; i < 7; i++) {
      await page.waitForSelector('[data-ecran="question"]:not([hidden]) [data-question]:not([hidden]) [data-reponse]', { state: "visible", timeout: 15000 });
      await attendre(350);
      const rep = page.locator('[data-ecran="question"]:not([hidden]) [data-question]:not([hidden]) [data-reponse]').filter({ visible: true });
      await rep.nth(Math.floor(Math.random() * (await rep.count()))).tap();
      await attendre(800);
    }
    const fini = await page.waitForSelector('[data-ecran="resultat"]:not([hidden])', { timeout: 30000 }).then(() => true, () => false);
    r.verifier("quiz seul : 7 questions, puis le portrait", fini);
    const carte = await page.evaluate(() => ({ lame: !!document.querySelector('[data-ecran="resultat"] .lame'), nom: document.querySelector('[data-ecran="resultat"] [data-focus]')?.textContent.trim() }));
    r.verifier("quiz seul : la carte à collectionner s'affiche", carte.lame && !!carte.nom, JSON.stringify(carte));
    await fenetrePartage("quiz (partage de la carte)", '[data-partage] [data-partager-image]');
    await visible(page, '[data-partage] [data-partager-lien]').tap();
    await attendre(400);
    const lien = await pressePapiers();
    // depuis les 72 cartes (12/12/2026) : ?carte=<famille>-<n°>-<finition et tirage>
    // (la carte exacte) ; les anciens liens ?profil= restent lus par la page
    r.verifier("quiz : « Envoyer à un ami » copie un lien ?carte=", /\?carte=[a-z]+-\d\d-[a-z]\d+/.test(lien), lien.slice(0, 120));
    if (/\?carte=/.test(lien)) {
      // le texte copié contient une phrase et le lien : on ne garde que le lien
      const adresse = lien.match(/https?:\/\/\S+\?carte=[^\s»"]+/)[0];
      await page.goto(adresse.replace(/^https?:\/\/[^/]+/, base), { waitUntil: "load" });
      await attendre(600);
      const ami = await page.evaluate(() => !document.querySelector("[data-ami]")?.hidden && document.querySelector("[data-ami-nom]")?.textContent.trim());
      r.verifier("quiz : le lien d'un ami affiche sa carte", !!ami, String(ami));
    }
    // un ancien lien ?profil= (avant les 72 cartes) mène toujours à une carte
    await page.goto(`${base}/cabinet/quel-festivalier-es-tu/?profil=noctambule`, { waitUntil: "load" });
    await attendre(600);
    const ancien = await page.evaluate(() => !document.querySelector("[data-ami]")?.hidden && document.querySelector("[data-ami-nom]")?.textContent.trim());
    r.verifier("quiz : un ancien lien ?profil= affiche encore une carte", !!ancien, String(ancien));
  });

  // ---------- Quiz : entre amis ----------
  await etape(r, "quiz entre amis", async () => {
    await aller("/cabinet/quel-festivalier-es-tu/");
    await page.locator('[data-mode="groupe"]').tap();
    await page.waitForSelector('[data-ecran="bande"]:not([hidden])');
    await page.locator("[data-ajouter]").tap();
    const champs = page.locator("[data-prenoms] input");
    const prenoms = ["Alix", "Bao", "Cyd"];
    for (let i = 0; i < Math.min(3, await champs.count()); i++) await champs.nth(i).fill(prenoms[i]);
    await page.locator('[data-ecran="bande"] button[type="submit"]').tap();
    for (let joueur = 0; joueur < 3; joueur++) {
      await page.waitForSelector('[data-ecran="passage"]:not([hidden])', { timeout: 15000 });
      const nom = (await page.textContent("[data-passage-nom]")).trim();
      if (nom !== prenoms[joueur]) throw new Error(`passage : « ${nom} » au lieu de ${prenoms[joueur]}`);
      await page.locator("[data-passage-ok]").tap();
      for (let i = 0; i < 7; i++) {
        await page.waitForSelector('[data-ecran="question"]:not([hidden]) [data-question]:not([hidden]) [data-reponse]', { state: "visible", timeout: 15000 });
        await attendre(300);
        await visible(page, '[data-ecran="question"]:not([hidden]) [data-question]:not([hidden]) [data-reponse]').tap();
        await attendre(750);
      }
    }
    const fini = await page.waitForSelector('[data-ecran="resultat-groupe"]:not([hidden])', { timeout: 30000 }).then(() => true, () => false);
    const liste = await page.evaluate(() => [...document.querySelectorAll("[data-bande-liste] [data-prenom]")].map((p) => p.textContent.trim()));
    r.verifier("quiz entre amis : 3 joueurs, une carte chacun", fini && prenoms.every((p) => liste.includes(p)), JSON.stringify(liste));
    await fenetrePartage("quiz entre amis (partage)", '[data-partage] [data-partager-image]');
  });

  // ---------- Boule de cristal : par signe, par date ----------
  await etape(r, "boule de cristal", async () => {
    await aller("/cabinet/boule-de-cristal/");
    await page.locator('[data-signe="lion"]').tap();
    await page.waitForSelector("[data-horoscope]:not([hidden])", { timeout: 30000 });
    const t = await page.evaluate(() => document.querySelector("[data-horoscope]").textContent);
    r.verifier("boule : par signe (Lion), l'horoscope du jour s'affiche", /Lion/.test(t));
    await fenetrePartage("boule (partage de la carte du jour)", "[data-partager-image]");
    await visible(page, "[data-partager-lien]").tap();
    await attendre(400);
    r.verifier("boule : « Envoyer à un ami » copie un lien ?signe=lion", /\?signe=lion/.test(await pressePapiers()));
    await visible(page, "[data-changer]").tap();
    await attendre(600);
    await visible(page, "details.anniversaire summary").tap();
    await page.selectOption('[data-anniversaire] select[name="jour"]', "31");
    await page.selectOption('[data-anniversaire] select[name="mois"]', "2");
    await page.locator('[data-anniversaire] button[type="submit"]').tap();
    await attendre(300);
    const err = (await page.textContent("[data-anniversaire] [data-erreur]")).trim();
    r.verifier("boule : le 31 février est refusé avec un message", err.length > 5, err);
    await page.selectOption('[data-anniversaire] select[name="jour"]', "15");
    await page.selectOption('[data-anniversaire] select[name="mois"]', "8");
    await page.locator('[data-anniversaire] button[type="submit"]').tap();
    await page.waitForSelector("[data-horoscope]:not([hidden])", { timeout: 30000 });
    const t2 = await page.evaluate(() => document.querySelector("[data-horoscope]").textContent);
    r.verifier("boule : par date (15 août), elle trouve le Lion", /Lion/.test(t2));
    await aller("/cabinet/boule-de-cristal/?signe=poissons");
    await attendre(800);
    const ami = await page.evaluate(() => ({ ami: !document.querySelector("[data-ami]")?.hidden, signe: localStorage.getItem("ragondins-signe") }));
    r.verifier("boule : le lien d'un ami (Poissons) s'affiche sans remplacer votre signe", ami.ami && /lion/.test(ami.signe || ""), JSON.stringify(ami));
  });

  // ---------- Grimoire ----------
  await etape(r, "grimoire", async () => {
    await aller("/cabinet/legende/");
    await page.locator("[data-couverture]").tap();
    await attendre(1800);
    for (let i = 0; i < 3; i++) {
      await visible(page, "[data-suivant]").tap();
      await attendre(1500);
    }
    const derniere = await page.evaluate(() => /Page 4 sur 4/.test(document.body.innerText));
    r.verifier("grimoire : le livre s'ouvre, les 4 pages se tournent", derniere);
    await page.keyboard.press("ArrowLeft");
    await attendre(1500);
    r.verifier("grimoire : la flèche gauche revient en arrière", await page.evaluate(() => /Page 3 sur 4/.test(document.body.innerText)));
    await fenetrePartage("grimoire (page en story)", "[data-partager-page]");
  });

  // ---------- Boutique ----------
  await etape(r, "boutique", async () => {
    await aller("/cabinet/boutique/");
    await page.locator("[data-sceau]").tap().catch(() => {});
    await attendre(1500);
    await page.locator("[data-tresor]").nth(1).tap();
    await attendre(700);
    const bulle = await page.evaluate(() => [...document.querySelectorAll("[data-bulle], [data-voile-bulle]")].map((b) => b.textContent.trim()).filter(Boolean).join(" "));
    r.verifier("boutique : toucher un objet voilé → « Pas si vite » ou une autre réplique", bulle.length > 3, bulle.slice(0, 80));
    await visible(page, "[data-envie]").tap();
    await attendre(400);
    const n = (await page.textContent("[data-compte]")).trim();
    r.verifier("boutique : l'objet rejoint « Mes envies » (1)", n === "1", n);
    await page.reload({ waitUntil: "load" });
    await attendre(500);
    r.verifier("boutique : les envies sont gardées sur l'appareil", (await page.textContent("[data-compte]")).trim() === "1");
    const prix = await page.evaluate(() => /\d+[,.]?\d*\s?€/.test(document.querySelector("main").innerText));
    r.verifier("boutique : aucun prix affiché", !prix);
  });

  // ---------- Le tiroir secret à 6 sur 6, l'horloge ----------
  await etape(r, "tiroir et horloge", async () => {
    const vues = await decouvertes();
    const manquent = TOUTES.filter((s) => !vues.includes(s));
    r.verifier("les 6 curiosités sont comptées comme découvertes après la visite", !manquent.length, `manquent : ${manquent.join(", ")}`);
    if (manquent.length) await page.evaluate((t) => localStorage.setItem("ragondins-cabinet-decouvertes", JSON.stringify(t)), TOUTES);
    await aller("/cabinet/");
    await attendre(500);
    await page.waitForFunction(() => !document.documentElement.classList.contains("rideaux-fermes"), null, { timeout: 15000 });
    const compteur = (await page.textContent("[data-compteur-decouvertes]")).trim();
    r.verifier("pièce : compteur à 6 sur 6", compteur === "6", compteur);
    await page.locator("[data-ouvrir-tiroir]").tap();
    await page.waitForSelector(".tiroir--ouvert", { timeout: 10000 });
    await attendre(2500);
    const legendaire = (await album()).some((k) => /passe-miroir/.test(k));
    r.verifier("tiroir : il s'ouvre et donne la carte légendaire", legendaire);
    // le fond d'écran : feuille de partage du téléphone, sinon la fenêtre « Enregistrer l'image »
    await fenetrePartage("tiroir (fond d'écran)", "[data-telecharger-fond]");
    const horloge = page.locator("[data-horloge]");
    await horloge.scrollIntoViewIfNeeded();
    for (let i = 0; i < 7; i++) {
      await horloge.tap();
      await attendre(220);
    }
    await attendre(400);
    const phrase = (await page.textContent("[data-phrase]")).trim();
    r.verifier("horloge : au 7e tour, elle sonne (réplique du carillon)", /sonne/i.test(phrase), phrase.slice(0, 80));
  });

  // ---------- La collection ----------
  await etape(r, "collection", async () => {
    const cartes = await album();
    await aller("/cabinet/collection/");
    await attendre(1200);
    const total = (await page.textContent("[data-total]")).trim();
    r.verifier(`collection : ${cartes.length} cartes gagnées pendant la visite, toutes dans l'album`, Number(total) === cartes.length && cartes.length >= 4, `album ${total}, gagnées ${cartes.length}`);
    await visible(page, ".emplacement__zoom").tap();
    const loupe = await page.waitForSelector("dialog.loupe[open]", { timeout: 10000 }).then(() => true, () => false);
    r.verifier("collection : la loupe s'ouvre sur une carte", loupe);
    await attendre(800);
    await visible(page, ".loupe .lame").tap();
    await attendre(800);
    await visible(page, "[data-fermer]").tap();
    await attendre(400);
    r.verifier("collection : la loupe se ferme", await page.evaluate(() => !document.querySelector("dialog.loupe").open));
    await fenetrePartage("collection (partage de l'album)", "[data-partager-album]");
  });

  r.verifier("visite complète du cabinet : aucune erreur (console, CSP, requêtes)", !pb.length, [...new Set(pb)].slice(0, 6).join(" | "));
  await ctx.close();

  // ---------- Feuille de partage du téléphone (navigator.share simulé) ----------
  await etape(r, "feuille de partage", async () => {
    const c = await navigateur.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    await c.addInitScript(() => {
      window.__partages = [];
      navigator.canShare = () => true;
      navigator.share = async (d) => {
        window.__partages.push({ titre: d.title, texte: d.text, url: d.url, fichiers: (d.files || []).map((f) => `${f.name} ${f.type} ${f.size}`) });
      };
    });
    await bloquerExterieur(c, base);
    const p = await c.newPage();
    const e = surveiller(p, { base });
    await p.goto(base + "/cabinet/boule-de-cristal/?signe=lion", { waitUntil: "load" });
    await p.locator('[data-signe="lion"]').tap().catch(() => {});
    await p.waitForSelector("[data-horoscope]:not([hidden])", { timeout: 30000 });
    await visible(p, "[data-partager-image]").tap();
    await attendre(3000);
    const parts = await p.evaluate(() => window.__partages);
    r.verifier("partage (téléphone) : la feuille de partage reçoit l'image 1080×1920 en PNG ou JPEG", parts.length === 1 && /\.(png|jpe?g) image\/(png|jpeg) \d{5,}/.test(parts[0].fichiers[0] || ""), JSON.stringify(parts).slice(0, 200));
    r.verifier("partage (téléphone) : aucune fenêtre de secours ouverte en plus", await p.evaluate(() => !document.querySelector("dialog.fenetre-image[open]")));
    r.verifier("partage (téléphone) : aucune erreur", !e.length, e.join(" | "));
    await c.close();
  });

  // ---------- Les 7 cas des rideaux ----------
  await etape(r, "rideaux", async () => {
    const ferme = (p) => p.evaluate(() => document.documentElement.classList.contains("rideaux-fermes"));
    const c = await navigateur.newContext({ viewport: { width: 390, height: 844 } });
    await bloquerExterieur(c, base);
    const p = await c.newPage();
    const e = surveiller(p, { base });
    const cas = [];
    const ouvert = (p) => p.waitForFunction(() => !document.documentElement.classList.contains("rideaux-fermes"), null, { timeout: 15000 });
    await p.goto(base + "/cabinet/");
    cas.push(["1 arrivée directe", await ferme(p), true]);
    await ouvert(p);
    cas.push(["2 ouvert tout seul", await ferme(p), false]);
    await p.locator('a[href="/cabinet/platine/"]').filter({ visible: true }).first().click();
    await p.waitForLoadState("load");
    await attendre(500);
    await p.locator('a[href="/cabinet/"]').filter({ visible: true }).first().click();
    await p.waitForLoadState("load");
    await attendre(800);
    cas.push(["3 retour depuis une curiosité (lien)", await ferme(p), false]);
    await p.goto(base + "/cabinet/platine/");
    await attendre(500);
    await p.goBack();
    await attendre(800);
    cas.push(["4 bouton retour", await ferme(p), false]);
    await p.goto(base + "/infos/");
    await attendre(400);
    await p.evaluate(() => (location.href = "/cabinet/"));
    await p.waitForURL(/\/cabinet\/$/, { waitUntil: "domcontentloaded" });
    cas.push(["5 depuis une autre page du site", await ferme(p), true]);
    await ouvert(p);
    await p.reload({ waitUntil: "domcontentloaded" });
    cas.push(["6 rechargement", await ferme(p), true]);
    // un toucher pendant l'attente l'ouvre tout de suite
    const avant = Date.now();
    await p.mouse.click(30, 300);
    await p.waitForFunction(() => document.documentElement.classList.contains("rideaux-ouverts") || !document.documentElement.classList.contains("rideaux-fermes"), null, { timeout: 5000 });
    r.verifier("rideaux : un toucher l'ouvre tout de suite", Date.now() - avant < 1000, `${Date.now() - avant} ms`);
    await ouvert(p);
    const c2 = await navigateur.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
    await bloquerExterieur(c2, base);
    const p2 = await c2.newPage();
    await p2.goto(base + "/cabinet/");
    await attendre(800);
    cas.push(["7 réduire les animations", await ferme(p2), false]);
    for (const [nom, obtenu, attendu] of cas) r.verifier(`rideaux, cas ${nom} : ${attendu ? "fermés" : "pas de rideaux"}`, obtenu === attendu, `obtenu : ${obtenu ? "fermés" : "ouverts"}`);
    r.verifier("rideaux : aucune erreur", !e.length, e.join(" | "));
    await c.close();
    await c2.close();
  });

  // ---------- Les sons ----------
  await etape(r, "sons", () => verifierSons({ navigateur, base, r }));
  r.terminer();
}
