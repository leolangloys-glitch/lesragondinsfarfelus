// La boule de cristal : l'horoscope du jour de la voyante. On choisit son
// signe (ou on donne son jour de naissance), la boule se trouble, puis le
// signe apparaît dans le verre et l'horoscope du jour s'affiche. Il change
// chaque jour à minuit, heure de Paris (src/data/horoscope.ts). Seul le signe
// est retenu par le navigateur, pour accueillir le visiteur la fois suivante ;
// le jour de naissance n'est ni envoyé ni gardé.

import { attendre, compter, marquerDecouverte, moinsDAnimations, poussiereDOr } from "./cabinet";
import { enJpeg, espacement, fond, L, lignesEquilibrees, logo, pied, TEXTE, texteOr, TITRE, toileStory } from "./cabinet-story";
import {
  fine,
  horoscopeDuJour,
  jourDeParis,
  MOIS,
  signeDeNaissance,
  trouverSigne,
  type Horoscope,
  type Signe,
} from "../data/horoscope";

const SLUG = "boule-de-cristal";
const CLE_SIGNE = "ragondins-signe";
const NS = "http://www.w3.org/2000/svg";

const ACCUEIL = {
  titre: "Quel est votre signe&nbsp;?",
  aide: "Touchez-le&nbsp;: la boule lit votre horoscope du jour. Il change chaque jour, jusqu'au festival.",
};

const lireSigne = () => {
  try {
    return trouverSigne(localStorage.getItem(CLE_SIGNE));
  } catch {
    return undefined;
  }
};

const retenirSigne = (s: Signe) => {
  try {
    localStorage.setItem(CLE_SIGNE, s.id);
  } catch {
    /* navigation privée : la boule ne s'en souviendra pas */
  }
};

/** Le symbole doré d'un signe (même dessin que les boutons). */
function symbole(s: Signe) {
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", "0 0 48 48");
  svg.setAttribute("class", "symbole-signe");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  const p = document.createElementNS(NS, "path");
  p.setAttribute("d", s.trace);
  svg.append(p);
  return svg;
}

export function bouleDeCristal(racine: HTMLElement) {
  const q = <T extends Element = HTMLElement>(s: string) => racine.querySelector<T>(s)!;
  const qq = <T extends Element = HTMLElement>(s: string) => [...racine.querySelectorAll<T>(s)];
  const debut = racine.dataset.debut ?? "2027-05-28";
  const fin = racine.dataset.fin ?? "2027-05-30";
  const boule = q<HTMLButtonElement>("[data-boule]");
  const vision = q("[data-vision]");
  const eclair = q("circle.boule__eclair");
  const texte = q("[data-texte]");
  const titre = q("[data-titre]");
  const aide = q("[data-aide]");
  const choix = q("[data-choix]");
  const carte = q("[data-horoscope]");
  const titreCarte = q("#horoscope-titre");
  const statut = q("[data-statut]");
  const changer = q<HTMLButtonElement>("[data-changer]");
  const ami = q("[data-ami]");
  const formulaire = q<HTMLFormElement>("[data-anniversaire]");
  const erreur = q("[data-erreur]");
  const boutons = qq<HTMLButtonElement>("[data-signe]");
  // Poussière d'or autour de la boule, sur grand écran seulement (sur téléphone,
  // quelques grains à peine visibles ne valent pas une animation de plus)
  const canvas = racine.querySelector<HTMLCanvasElement>("canvas.voyance__poussiere");
  if (canvas && window.matchMedia("(min-width: 56rem)").matches) poussiereDOr(canvas, 0.00006);

  let occupe = false;
  let actuel: Horoscope | null = null;
  let image: { blob: Blob; nom: string } | null = null;
  let preparation: Promise<void> | null = null;
  let retenu = lireSigne();

  racine.classList.add("voyance--pret");
  const telephone = () => window.matchMedia("(max-width: 55.99rem)").matches;
  const defiler = (el: Element, block: ScrollLogicalPosition = "start") =>
    el.scrollIntoView({ behavior: moinsDAnimations() ? "auto" : "smooth", block });

  async function dire(t: string, a: string) {
    texte.classList.add("voyance__texte--change");
    await attendre(200);
    titre.innerHTML = fine(t);
    aide.innerHTML = fine(a);
    texte.classList.remove("voyance__texte--change");
  }

  /** La boule attend qu'on la touche (seulement si l'on connaît déjà le signe). */
  function attendreLaBoule(s?: Signe) {
    boule.disabled = !s;
    boule.setAttribute("aria-label", s ? fine(`Lire l'horoscope du jour ${s.de}`) : "Lire mon horoscope du jour");
    racine.classList.toggle("voyance--a-toucher", !!s);
  }

  function marquerLeMien() {
    boutons.forEach((b) => {
      const oui = b.dataset.signe === retenu?.id;
      b.classList.toggle("signe--le-mien", oui);
      const sr = b.querySelector("[data-le-mien]");
      if (sr) sr.textContent = oui ? " (votre signe)" : "";
    });
  }

  /** Remplit la carte du résultat (bloc « horoscope » de la page, remplaçable d'un tenant). */
  function remplir(h: Horoscope) {
    q("[data-h-symbole]").replaceChildren(symbole(h.signe));
    q("[data-h-nom]").textContent = h.signe.nom;
    q("[data-h-date]").textContent = h.date;
    q("[data-h-periode]").textContent = h.signe.periode;
    for (const r of h.rubriques) {
      const li = q(`[data-rubrique="${r.id}"]`);
      li.querySelectorAll(".etoiles svg").forEach((e, i) => e.classList.toggle("etoile--pleine", i < r.note));
      li.querySelector("[data-note]")!.textContent = fine(` : ${r.note} sur 5`);
      li.querySelector("[data-texte-rubrique]")!.textContent = r.texte;
    }
    q("[data-h-conseil]").textContent = h.conseil;
    q("[data-h-porte]").textContent = h.porteBonheur.charAt(0).toUpperCase() + h.porteBonheur.slice(1);
    q("[data-h-nombre]").textContent = String(h.nombre);
    q("[data-h-avenir-titre]").textContent = h.avenir.titre;
    q("[data-h-avenir]").textContent = h.avenir.texte;
    q("[data-h-compte]").textContent = h.compte;
  }

  function montrerVision(s?: Signe) {
    vision.replaceChildren(...(s ? [symbole(s)] : []));
    racine.classList.toggle("voyance--vision", !!s);
  }

  /**
   * Lit l'horoscope du jour d'un signe.
   * rituel : la boule se trouble d'abord (sinon, affichage direct : lien d'un ami)
   * sien : c'est le signe du visiteur (retenu pour sa prochaine visite)
   */
  async function consulter(s: Signe, { rituel = true, sien = true } = {}) {
    if (occupe) return;
    occupe = true;
    if (sien) {
      retenu = s;
      retenirSigne(s);
      marquerLeMien();
      ami.hidden = true;
      changer.textContent = "Changer de signe";
    }
    const h = horoscopeDuJour(s, jourDeParis(), debut, fin);
    actuel = h;
    image = null;
    // L'image à partager se prépare pendant la transe
    preparation = preparerImage(h);
    statut.textContent = "";
    attendreLaBoule();
    carte.hidden = true;
    choix.hidden = true;
    montrerVision();
    racine.classList.remove("voyance--horoscope");

    if (rituel) {
      compter("cabinet-boule-debut");
      racine.classList.add("voyance--transe");
      if (telephone()) defiler(boule);
      await dire("La boule se trouble…", `Ne bougez plus. Pensez très fort à votre signe : ${s.nom}.`);
      titre.focus({ preventScroll: true });
      await attendre(1300);
      await dire("Je vois… je vois…", "…des étoiles, de la musique, et une journée qui vous ressemble.");
      await attendre(1200);
      eclair.animate([{ opacity: 0 }, { opacity: 0.95, offset: 0.35 }, { opacity: 0 }], {
        duration: moinsDAnimations() ? 1 : 1100,
        easing: "ease-out",
      });
      await attendre(320);
      racine.classList.remove("voyance--transe");
    }

    montrerVision(s);
    remplir(h);
    if (rituel) await dire("Les astres ont parlé.", `Voici l'horoscope du jour ${s.de}.`);
    else {
      titre.innerHTML = fine(`L'horoscope du jour ${s.de}`);
      aide.innerHTML = fine("Lu par la boule de cristal, rien que pour aujourd'hui.");
    }
    carte.hidden = false;
    racine.classList.add("voyance--horoscope");
    marquerDecouverte(SLUG);
    compter(`cabinet-boule-${s.id}`);
    if (rituel) {
      titreCarte.focus({ preventScroll: true });
      if (telephone()) defiler(boule);
    }
    occupe = false;
  }

  function retourAuChoix() {
    if (occupe) return;
    carte.hidden = true;
    choix.hidden = false;
    ami.hidden = true;
    changer.textContent = "Changer de signe";
    statut.textContent = "";
    montrerVision();
    racine.classList.remove("voyance--horoscope");
    accueillir();
    titre.focus({ preventScroll: true });
    if (telephone()) defiler(texte, "center");
  }

  /** L'accueil : nouveau visiteur, ou visiteur dont la boule se souvient. */
  function accueillir() {
    marquerLeMien();
    if (retenu) {
      titre.innerHTML = fine(`Bon retour, ${retenu.nom}.`);
      aide.innerHTML = fine("Touchez la boule : votre horoscope du jour est prêt. Ou choisissez un autre signe.");
    } else {
      titre.innerHTML = ACCUEIL.titre;
      aide.innerHTML = ACCUEIL.aide;
    }
    attendreLaBoule(retenu);
  }

  // ---------- Les boutons ----------
  boutons.forEach((b) =>
    b.addEventListener("click", () => {
      const s = trouverSigne(b.dataset.signe);
      if (s) consulter(s);
    }),
  );

  boule.addEventListener("click", () => {
    if (!boule.disabled && retenu) consulter(retenu);
  });

  changer.addEventListener("click", retourAuChoix);

  formulaire.addEventListener("submit", (e) => {
    e.preventDefault();
    const donnees = new FormData(formulaire);
    const jour = Number(donnees.get("jour"));
    const mois = Number(donnees.get("mois"));
    if (!jour || !mois) {
      erreur.textContent = "Choisissez un jour et un mois.";
      return;
    }
    const s = signeDeNaissance(jour, mois);
    if (!s) {
      erreur.textContent = fine(`Le ${jour} ${MOIS[mois - 1]} n'existe pas, même dans la boule. Vérifiez la date ?`);
      return;
    }
    erreur.textContent = "";
    formulaire.reset();
    formulaire.closest("details")?.removeAttribute("open");
    consulter(s);
  });

  // ---------- Partager ----------
  async function preparerImage(h: Horoscope) {
    try {
      const blob = await dessinerHoroscope(h);
      image = { blob, nom: `horoscope-ragondins-farfelus-${h.signe.id}.jpg` };
    } catch {
      image = null;
    }
  }

  const lien = () => `${location.origin}${location.pathname}${actuel ? `?signe=${actuel.signe.id}` : ""}`;
  const phrase = () =>
    actuel
      ? `L'horoscope du jour ${actuel.signe.de}, lu par la boule de cristal des Ragondins Farfelus. Et vous, quel est votre signe ?`
      : "L'horoscope du jour de la boule de cristal des Ragondins Farfelus.";

  const informer = (t: string) => {
    statut.textContent = "";
    requestAnimationFrame(() => (statut.textContent = fine(t)));
  };

  q("[data-partager-image]").addEventListener("click", async () => {
    if (!image && preparation) await preparation;
    if (!image) {
      informer("L'image n'a pas pu se préparer : envoyez plutôt le lien.");
      return;
    }
    compter("cabinet-boule-partage-image");
    const fichier = new File([image.blob], image.nom, { type: image.blob.type });
    if (navigator.canShare?.({ files: [fichier] })) {
      try {
        await navigator.share({ files: [fichier], title: "Mon horoscope du jour", text: `${phrase()} ${lien()}` });
        return;
      } catch (e) {
        if ((e as DOMException).name === "AbortError") return;
      }
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(image.blob);
    a.download = image.nom;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    informer("Image téléchargée : à publier en story !");
  });

  q("[data-partager-lien]").addEventListener("click", async () => {
    compter("cabinet-boule-partage-lien");
    if (navigator.share) {
      try {
        await navigator.share({ title: "Mon horoscope du jour", text: phrase(), url: lien() });
        return;
      } catch (e) {
        if ((e as DOMException).name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(`${phrase()} ${lien()}`);
      informer(`Lien copié : il ouvre l'horoscope du jour ${actuel?.signe.de ?? ""}.`);
    } catch {
      informer(lien());
    }
  });

  // ---------- Arrivée sur la page ----------
  // Lien d'un ami (?signe=lion) : son horoscope du jour s'affiche tout de suite.
  // (un ancien lien ?ragondin=… montre simplement l'accueil)
  const signeAmi = trouverSigne(new URLSearchParams(location.search).get("signe"));
  accueillir();
  if (signeAmi) {
    q("[data-ami-symbole]").replaceChildren(symbole(signeAmi));
    q("[data-ami-nom]").textContent = signeAmi.de;
    ami.hidden = false;
    changer.textContent = "Et mon signe à moi ?";
    consulter(signeAmi, { rituel: false, sien: false });
  }
}

// ======================================================================
// L'image à partager (1080 × 1920, format story) : dessin simple et
// fonctionnel, tout entier dans dessinerHoroscope() et ses deux aides
// (etoile, medaille), pour être remplacé d'un bloc par la future « carte à
// collectionner » commune aux curiosités.
// ======================================================================

function etoile(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, pleine: boolean) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.45 : r;
    ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath();
  if (pleine) {
    const g = ctx.createLinearGradient(0, y - r, 0, y + r);
    g.addColorStop(0, "#fff6d8");
    g.addColorStop(0.5, "#ecc77c");
    g.addColorStop(1, "#b3843d");
    ctx.save();
    ctx.shadowColor = "rgba(255, 214, 150, 0.7)";
    ctx.shadowBlur = 14;
    ctx.fillStyle = g;
    ctx.fill();
    ctx.restore();
  } else {
    ctx.fillStyle = "rgba(216, 179, 106, 0.12)";
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = "rgba(216, 179, 106, 0.55)";
    ctx.stroke();
  }
}

function medaille(ctx: CanvasRenderingContext2D, s: Signe, cx: number, cy: number, r: number) {
  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.55)";
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 16;
  const anneau = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  anneau.addColorStop(0, "#fbeec4");
  anneau.addColorStop(0.45, "#d8b36a");
  anneau.addColorStop(1, "#6e4c22");
  ctx.fillStyle = anneau;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  const dedans = ctx.createRadialGradient(cx, cy - r * 0.35, 10, cx, cy, r);
  dedans.addColorStop(0, "#14615a");
  dedans.addColorStop(0.75, "#032320");
  ctx.fillStyle = dedans;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "rgba(216, 179, 106, 0.55)";
  ctx.beginPath();
  ctx.arc(cx, cy, r - 22, 0, Math.PI * 2);
  ctx.stroke();
  // Le symbole, tracé doré
  const taille = r * 1.15;
  const k = taille / 48;
  ctx.save();
  ctx.translate(cx - taille / 2, cy - taille / 2);
  ctx.scale(k, k);
  const or = ctx.createLinearGradient(0, 4, 0, 44);
  or.addColorStop(0, "#fff6d8");
  or.addColorStop(0.45, "#ecc77c");
  or.addColorStop(1, "#b3843d");
  ctx.strokeStyle = or;
  ctx.lineWidth = 3.2;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.shadowColor = "rgba(255, 214, 150, 0.8)";
  ctx.shadowBlur = 18;
  ctx.stroke(new Path2D(s.trace));
  ctx.restore();
}

async function dessinerHoroscope(h: Horoscope): Promise<Blob> {
  const { toile, ctx } = toileStory();
  await fond(ctx);
  await Promise.all([document.fonts.load(`700 30px ${TEXTE}`), document.fonts.load(`italic 400 40px ${TITRE}`)]).catch(() => {});
  const cx = L / 2;
  let y = await logo(ctx, 92, 380);

  ctx.textAlign = "center";
  espacement(ctx, 8);
  ctx.font = `700 28px ${TEXTE}`;
  ctx.fillStyle = "#ffa0cb";
  ctx.fillText("MON HOROSCOPE DU JOUR", cx, y + 66);
  espacement(ctx, 0);

  // Le signe
  const r = 112;
  const cy = y + 100 + r;
  medaille(ctx, h.signe, cx, cy, r);
  y = cy + r + 104;
  ctx.font = `600 96px ${TITRE}`;
  texteOr(ctx, h.signe.nom, cx, y, 96);
  y += 58;
  ctx.font = `italic 400 36px ${TITRE}`;
  ctx.fillStyle = "#e6dfc6";
  ctx.fillText(h.date, cx, y);

  // Les trois jauges
  y += 46;
  const x0 = 170;
  const largeur = L - 2 * x0;
  const hauteurLigne = 78;
  ctx.beginPath();
  ctx.roundRect(x0, y, largeur, hauteurLigne * 3 + 24, 26);
  ctx.fillStyle = "rgba(2, 22, 20, 0.6)";
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "rgba(216, 179, 106, 0.55)";
  ctx.stroke();
  let ly = y + 12 + hauteurLigne / 2;
  for (const rub of h.rubriques) {
    ctx.textAlign = "left";
    espacement(ctx, 5);
    ctx.font = `700 30px ${TEXTE}`;
    ctx.fillStyle = "#fbeec4";
    ctx.fillText(rub.nom.toUpperCase(), x0 + 44, ly + 11);
    espacement(ctx, 0);
    for (let i = 0; i < 5; i++) etoile(ctx, x0 + largeur - 64 - (4 - i) * 58, ly, 23, i < rub.note);
    ly += hauteurLigne;
  }
  y += hauteurLigne * 3 + 24;

  // Le conseil de la voyante
  y += 80;
  ctx.textAlign = "center";
  espacement(ctx, 6);
  ctx.font = `700 24px ${TEXTE}`;
  ctx.fillStyle = "#ffa0cb";
  ctx.fillText("LE CONSEIL DE LA VOYANTE", cx, y);
  espacement(ctx, 0);
  y += 62;
  let taille = 42;
  ctx.font = `italic 400 ${taille}px ${TITRE}`;
  let l = lignesEquilibrees(ctx, `« ${h.conseil} »`, 880);
  if (l.length > 4) {
    taille = 36;
    ctx.font = `italic 400 ${taille}px ${TITRE}`;
    l = lignesEquilibrees(ctx, `« ${h.conseil} »`, 900);
  }
  ctx.fillStyle = "#ffd6e8";
  for (const ligne of l) {
    ctx.fillText(ligne, cx, y);
    y += taille * 1.3;
  }

  // Le porte-bonheur, le nombre fétiche et le compte à rebours
  y += 34;
  ctx.font = `500 32px ${TEXTE}`;
  ctx.fillStyle = "#e6dfc6";
  for (const ligne of lignesEquilibrees(ctx, fine(`Porte-bonheur du jour : ${h.porteBonheur}`), 900)) {
    ctx.fillText(ligne, cx, y);
    y += 44;
  }
  ctx.fillText(fine(`Nombre fétiche : ${h.nombre}`), cx, y);

  const yCompte = Math.round((y + 1740) / 2);
  ctx.font = `700 32px ${TEXTE}`;
  const w = ctx.measureText(h.compte).width + 84;
  ctx.beginPath();
  ctx.roundRect(cx - w / 2, yCompte - 34, w, 68, 34);
  const rose = ctx.createLinearGradient(0, yCompte - 34, 0, yCompte + 34);
  rose.addColorStop(0, "#ffe1ee");
  rose.addColorStop(0.55, "#ffa0cb");
  rose.addColorStop(1, "#e283ae");
  ctx.fillStyle = rose;
  ctx.fill();
  ctx.fillStyle = "#3a0b22";
  ctx.fillText(h.compte, cx, yCompte + 11);

  pied(ctx);
  return enJpeg(toile);
}
