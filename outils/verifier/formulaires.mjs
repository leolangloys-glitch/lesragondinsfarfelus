// 3. Les formulaires (bénévoles, partenaires, presse) et la newsletter.
// Aucune donnée ne part : l'ouverture de la messagerie est interceptée (le
// navigateur de test n'en a pas), l'envoi à Brevo est intercepté et simulé.
import fs from "node:fs";
import path from "node:path";
import { DEPOT, surveiller, ESPION_CSP, bloquerExterieur, attendre } from "./outils.mjs";

const reglages = () => JSON.parse(fs.readFileSync(path.join(DEPOT, "src/data/reglages.json"), "utf8"));
const FORMULAIRES = [
  { page: "/benevoles/", lien: "formulaireBenevoles", destinataire: (r) => r.emailBenevoles || r.contact },
  { page: "/partenaires/", lien: "formulairePartenaires", destinataire: (r) => r.contact },
  { page: "/presse/", lien: "formulairePresse", destinataire: (r) => r.contact },
];
// Chromium sans messagerie installée l'écrit dans la console : ce n'est pas une erreur du site
const SANS_MESSAGERIE = /Failed to launch 'mailto:|scheme does not have a registered handler/;

async function nouvellePage(navigateur, base, largeur = 390) {
  const ctx = await navigateur.newContext({ viewport: { width: largeur, height: 844 }, isMobile: largeur < 500, hasTouch: largeur < 500 });
  await ctx.addInitScript(ESPION_CSP);
  const exterieur = await bloquerExterieur(ctx, base);
  const page = await ctx.newPage();
  const pb = surveiller(page, { base, ignorer: [SANS_MESSAGERIE] });
  return { ctx, page, pb, exterieur };
}

/** Intercepte l'ouverture de la messagerie (mailto:) sans rien envoyer. */
async function espionMessagerie(ctx, page) {
  const ouvertures = [];
  const cdp = await ctx.newCDPSession(page);
  await cdp.send("Page.enable");
  cdp.on("Page.frameRequestedNavigation", (e) => {
    if (e.url.startsWith("mailto:")) ouvertures.push(e.url);
  });
  return ouvertures;
}

/** Remplit tous les champs d'un formulaire ; renvoie les réponses attendues dans l'e-mail. */
async function remplir(page, id) {
  return page.evaluate((id) => {
    const form = document.getElementById(id);
    const attendu = [];
    const groupesFaits = new Set();
    for (const c of form.querySelectorAll("input, select, textarea")) {
      if (c.type === "hidden" || c.type === "submit" || c.type === "button") continue;
      const nom = c.name;
      let v = null;
      if (c.type === "checkbox" || c.type === "radio") {
        if (groupesFaits.has(nom)) continue;
        groupesFaits.add(nom);
        const autres = [...form.querySelectorAll(`input[name="${CSS.escape(nom)}"]`)];
        const choix = c.type === "checkbox" ? autres.slice(0, 2) : autres.slice(0, 1);
        choix.forEach((x) => (x.checked = true));
        v = choix.map((x) => x.value).join(", ");
      } else if (c.tagName === "SELECT") {
        const o = [...c.options].find((o) => o.value);
        c.value = o.value;
        v = o.value;
      } else if (c.type === "email") v = c.value = "verification@example.org";
      else if (c.type === "tel") v = c.value = "06 00 00 00 00";
      else if (c.type === "url") v = c.value = "https://example.org/";
      else if (c.type === "number") v = c.value = "3";
      else if (c.tagName === "TEXTAREA") v = c.value = `Réponse de vérification pour « ${nom} », sur deux lignes.\nDeuxième ligne.`;
      else v = c.value = `Vérif ${nom.slice(0, 20)}`;
      c.dispatchEvent(new Event("input", { bubbles: true }));
      c.dispatchEvent(new Event("change", { bubbles: true }));
      if (v) attendu.push({ nom, v });
    }
    return attendu;
  }, id);
}

export async function verifierFormulaires({ navigateur, base, rapport }) {
  const r = rapport.categorie("3. Formulaires et newsletter");
  const R = reglages();

  for (const f of FORMULAIRES) {
    const { ctx, page, pb } = await nouvellePage(navigateur, base);
    await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: base });
    const ouvertures = await espionMessagerie(ctx, page);
    await page.goto(base + f.page, { waitUntil: "load" });
    const nom = f.page.replace(/\//g, "");
    if (R[f.lien]) {
      const lien = await page.locator(`a[href="${R[f.lien]}"]`).count();
      r.verifier(`${nom} : un formulaire externe est réglé, le bouton y mène`, lien > 0, R[f.lien]);
      await ctx.close();
      continue;
    }
    const id = await page.getAttribute("form.formulaire", "id");
    const form = page.locator(`#${id}`);
    const infos = await form.evaluate((f) => ({ destinataire: f.dataset.destinataire, sujet: f.dataset.sujet, actif: !f.querySelector(".formulaire__envoyer").disabled }));
    r.verifier(`${nom} : bouton d'envoi actif avec JavaScript`, infos.actif);
    r.verifier(`${nom} : destinataire = ${f.destinataire(R)}`, infos.destinataire === f.destinataire(R), infos.destinataire);

    // a) envoi vide : erreurs sous chaque question, résumé annoncé, focus sur le premier champ
    await form.locator(".formulaire__envoyer").click();
    await attendre(200);
    const vide = await form.evaluate((f) => {
      const requis = [...f.querySelectorAll("[required], fieldset[data-requis] input")];
      const blocs = new Set(requis.map((c) => c.closest("fieldset") || c.closest(".formulaire__champ")));
      const erreurs = [...f.querySelectorAll(".formulaire__erreur")];
      const premier = requis[0];
      const alerte = f.querySelector(".formulaire__alerte");
      const relies = requis.every((c) => {
        const ids = (c.getAttribute("aria-describedby") || "").split(" ");
        return c.getAttribute("aria-invalid") === "true" && ids.some((i) => document.getElementById(i)?.classList.contains("formulaire__erreur"));
      });
      return {
        blocs: blocs.size,
        erreurs: erreurs.length,
        textes: erreurs.map((e) => e.textContent.trim()).filter(Boolean).length,
        focus: document.activeElement === premier,
        focusNom: document.activeElement?.name,
        alerte: alerte && !alerte.hidden ? alerte.textContent.trim() : null,
        role: alerte?.getAttribute("role") || alerte?.getAttribute("aria-live"),
        relies,
      };
    });
    r.verifier(`${nom} : envoi vide → une erreur sous chaque question obligatoire (${vide.blocs})`, vide.erreurs === vide.blocs && vide.textes === vide.erreurs, JSON.stringify(vide));
    r.verifier(`${nom} : envoi vide → focus sur le premier champ à corriger`, vide.focus, `focus sur « ${vide.focusNom} »`);
    r.verifier(`${nom} : envoi vide → résumé annoncé (role="${vide.role}")`, !!vide.alerte && /alert|assertive|polite/.test(vide.role || ""), String(vide.alerte));
    r.verifier(`${nom} : champs signalés (aria-invalid) et reliés à leur message (aria-describedby)`, vide.relies);
    r.verifier(`${nom} : envoi vide → la messagerie ne s'ouvre pas`, ouvertures.length === 0);

    // b) adresse e-mail incomplète
    await form.locator('input[type="email"]').first().fill("pas-une-adresse");
    await form.locator(".formulaire__envoyer").click();
    await attendre(150);
    const msgMail = await form.locator('input[type="email"]').first().evaluate((c) => document.getElementById((c.getAttribute("aria-describedby") || "").split(" ").pop())?.textContent || "");
    r.verifier(`${nom} : adresse e-mail incomplète → message clair`, /nom@exemple\.fr/.test(msgMail), msgMail);

    // c) formulaire rempli : l'e-mail préparé (destinataire, objet, chaque réponse)
    const attendu = await remplir(page, id);
    await attendre(150);
    const restent = await form.evaluate((f) => f.querySelectorAll(".formulaire__erreur").length);
    r.verifier(`${nom} : les messages d'erreur disparaissent une fois corrigés`, restent === 0, `${restent} restant(s)`);
    await form.locator(".formulaire__envoyer").click();
    for (let k = 0; k < 20 && !ouvertures.length; k++) await attendre(100);
    const mailto = ouvertures[0];
    if (!r.verifier(`${nom} : l'envoi ouvre la messagerie (mailto)`, !!mailto)) {
      await ctx.close();
      continue;
    }
    const u = new URL(mailto);
    const corps = u.searchParams.get("body") || "";
    const sujet = u.searchParams.get("subject") || "";
    r.verifier(`${nom} : e-mail adressé à ${f.destinataire(R)}`, decodeURIComponent(u.pathname) === f.destinataire(R), u.pathname);
    r.verifier(`${nom} : objet « ${infos.sujet} »`, sujet === infos.sujet && sujet.length > 5, sujet);
    const manquent = attendu.filter((a) => !corps.includes(a.nom) || !corps.includes(a.v.split("\n")[0]));
    r.verifier(`${nom} : le corps contient les ${attendu.length} réponses (question et réponse)`, !manquent.length, manquent.map((m) => m.nom).join(", "));
    r.verifier(`${nom} : l'adresse mailto reste raisonnable (${mailto.length} caractères)`, mailto.length < 8000, `${mailto.length} caractères : certaines messageries coupent au-delà`);
    const merci = await form.evaluate((f) => {
      const m = f.querySelector(".formulaire__merci");
      return m && !m.hidden ? m.textContent.trim().slice(0, 80) : null;
    });
    r.verifier(`${nom} : message de suite affiché (« Copier mes réponses » en secours)`, !!merci, String(merci));
    const annonce = await form.evaluate((f) => f.querySelector('.formulaire__annonce[role="status"]')?.textContent.trim() ?? "");
    r.verifier(`${nom} : envoi annoncé aux lecteurs d'écran (zone role=status remplie)`, annonce.length > 20, annonce);

    // d) « Copier mes réponses » : tout le texte dans le presse-papiers
    const copier = form.locator(".formulaire__copier");
    if (await copier.count()) {
      await copier.click();
      await attendre(300);
      const presse = await page.evaluate(() => navigator.clipboard.readText()).catch(() => "");
      const bouton = (await copier.textContent()).trim();
      const absentes = attendu.filter((a) => !presse.includes(a.v.split("\n")[0]));
      r.verifier(`${nom} : « Copier mes réponses » copie l'objet et toutes les réponses`, presse.startsWith(infos.sujet) && !absentes.length, absentes.map((a) => a.nom).join(", ") || presse.slice(0, 80));
      r.verifier(`${nom} : le bouton confirme la copie`, /copiées/.test(bouton), bouton);
    } else r.echec(`${nom} : bouton « Copier mes réponses »`, "absent");
    r.verifier(`${nom} : aucune erreur dans la page`, !pb.length, [...new Set(pb)].join(" | "));
    await ctx.close();
  }

  // ---------- Newsletter (Brevo), sans jamais rien envoyer à Brevo ----------
  const adresse = R.newsletter;
  if (!adresse) {
    r.info("Newsletter : pas d'adresse Brevo réglée ; le bloc propose Instagram.");
  } else {
    for (const cas of ["succes", "erreur", "invalide"]) {
      const { ctx, page, pb } = await nouvellePage(navigateur, base, 1280);
      const envois = [];
      await ctx.route(
        (u) => /sibforms\.com|brevo|sendinblue/.test(u.host),
        async (route) => {
          const q = route.request();
          envois.push({ url: q.url(), methode: q.method(), corps: q.postDataBuffer()?.toString("utf8") || "", type: q.resourceType() });
          if (cas === "erreur" && q.resourceType() !== "document") return route.abort("internetdisconnected");
          return route.fulfill({ status: 200, contentType: "text/html", body: "<!doctype html><title>Brevo (simulé)</title><p>Simulé : rien n'a été envoyé.</p>" });
        },
      );
      await page.goto(base + "/infos/", { waitUntil: "load" });
      const form = page.locator(".newsletter__form");
      await form.scrollIntoViewIfNeeded();
      const champ = form.locator('input[type="email"]');
      await champ.fill(cas === "invalide" ? "pas-une-adresse" : "verification@example.org");
      await form.locator('button[type="submit"]').click();
      await attendre(900);
      if (cas === "invalide") {
        const invalide = await champ.evaluate((c) => !c.checkValidity());
        r.verifier("newsletter : adresse invalide → rien n'est envoyé, le navigateur la signale", envois.length === 0 && invalide);
      } else {
        const e = envois[0];
        r.verifier(`newsletter (${cas}) : la demande part vers l'adresse Brevo réglée`, e && e.url === adresse && e.methode === "POST", e ? `${e.methode} ${e.url.slice(0, 60)}` : "aucune demande");
        const champs = e ? Object.fromEntries([...e.corps.matchAll(/name="([^"]+)"\r\n\r\n([^\r]*)/g)].map((m) => [m[1], m[2]])) : {};
        const urlenc = e && !Object.keys(champs).length ? Object.fromEntries(new URLSearchParams(e.corps)) : {};
        const c = { ...urlenc, ...champs };
        r.verifier(`newsletter (${cas}) : champs EMAIL, email_address_check (vide) et locale=fr`, c.EMAIL === "verification@example.org" && c.email_address_check === "" && c.locale === "fr", JSON.stringify(c));
        if (cas === "succes") {
          const etat = await page.evaluate(() => ({ merci: (() => { const m = document.querySelector(".newsletter__merci"); return !m.hidden && m.textContent.trim().length > 20 && m.getBoundingClientRect().height > 0; })(), vide: document.querySelector(".newsletter__form input[type=email]").value === "", role: document.querySelector(".newsletter__merci").getAttribute("role") }));
          r.verifier("newsletter : message de confirmation affiché et annoncé (role=status), champ vidé", etat.merci && etat.vide && etat.role === "status", JSON.stringify(etat));
          r.verifier("newsletter : une seule demande (pas de double inscription)", envois.length === 1, `${envois.length} demandes`);
        } else {
          // la demande en arrière-plan échoue : envoi classique du formulaire (page de Brevo, simulée ici)
          const secours = envois.find((x) => x.type === "document");
          r.verifier("newsletter (erreur réseau) : envoi classique de secours vers Brevo", !!secours && secours.methode === "POST" && page.url() === adresse, `${envois.length} demande(s), page ${page.url().slice(0, 50)}`);
        }
      }
      const autres = pb.filter((x) => !/internetdisconnected|ERR_INTERNET_DISCONNECTED/i.test(x));
      r.verifier(`newsletter (${cas}) : aucune erreur dans la page`, !autres.length, autres.join(" | "));
      await ctx.close();
    }
    r.info("Brevo n'a jamais été contacté : chaque envoi a été intercepté. Avec no-cors, la page ne peut pas lire la réponse de Brevo : si Brevo refuse une adresse, le message de remerciement s'affiche quand même (seule l'adresse mal écrite est arrêtée avant l'envoi).");
  }
  r.info("Réception réelle des e-mails : impossible à tester ici (aucun envoi réel). À faire à la main : un essai par formulaire depuis un téléphone et un ordinateur, et une inscription à la newsletter avec une vraie adresse.");
  r.terminer();
}
