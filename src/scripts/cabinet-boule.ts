// La boule de cristal : « Quel Ragondin es-tu ? ». Trois questions, la boule
// se trouble, puis révèle le Ragondin dans son verre, avec sa prophécie pour
// le week-end. Une image story se prépare pendant la transe. Rien n'est
// envoyé : les réponses restent dans la page.

import { attendre, compter, marquerDecouverte, moinsDAnimations, poussiereDOr } from "./cabinet";
import { copierSvg, enJpeg, espacement, fond, imageSvg, L, lignesEquilibrees, logo, pied, TEXTE, texteOr, TITRE, toileStory } from "./cabinet-story";
import { nomRagondin, questionsBoule, ragondinGagnant, ragondins, type IdRagondin, type Ragondin } from "../data/ragondins";

const SLUG = "boule-de-cristal";

const ACCUEIL = {
  titre: "La boule sait quel Ragondin tu&nbsp;es.",
  aide: "Trois questions, aucune mauvaise réponse (enfin, presque). Touche la boule, elle t'attend depuis 1427.",
};

export function bouleDeCristal(racine: HTMLElement) {
  const q = <T extends Element = HTMLElement>(s: string) => racine.querySelector<T>(s)!;
  const qq = <T extends Element = HTMLElement>(s: string) => [...racine.querySelectorAll<T>(s)];
  const boule = q<HTMLButtonElement>("[data-boule]");
  const vision = q("[data-vision]");
  const eclair = q("circle.boule__eclair");
  const texte = q("[data-texte]");
  const titre = q("[data-titre]");
  const aide = q("[data-aide]");
  const commencer = q<HTMLButtonElement>("[data-commencer]");
  const zoneQuestions = q("[data-questions]");
  const blocs = qq<HTMLElement>("[data-question]");
  const pastilles = qq<HTMLElement>("[data-etape]");
  const etapes = q("[data-etapes]");
  const verdict = q("[data-verdict]");
  const statut = q("[data-statut]");
  const gabarit = document.querySelector<HTMLTemplateElement>("#ragondins-emblemes");
  const canvas = racine.querySelector<HTMLCanvasElement>("canvas");
  if (canvas) poussiereDOr(canvas, 0.00006);

  const embleme = (id: IdRagondin) => copierSvg(gabarit?.content.querySelector(`[data-embleme="${id}"]`));

  let reponses: number[] = [];
  let occupe = false;
  let resultat: IdRagondin | null = null;
  let image: { blob: Blob; nom: string } | null = null;
  let preparation: Promise<void> | null = null;

  racine.classList.add("voyance--pret");

  // ---------- Lien d'un ami (?ragondin=…) ----------
  const ami = new URLSearchParams(location.search).get("ragondin") as IdRagondin | null;
  if (ami && ami in ragondins) {
    q("[data-ami-nom]").textContent = nomRagondin(ragondins[ami]);
    q("[data-ami-embleme]").append(embleme(ami));
    q("[data-ami]").hidden = false;
    commencer.textContent = "À mon tour !";
  }

  async function dire(t: string, a: string, revelation = false) {
    texte.classList.add("voyance__texte--change");
    await attendre(200);
    titre.innerHTML = t;
    titre.classList.toggle("voyance__titre--revelation", revelation);
    aide.innerHTML = a;
    texte.classList.remove("voyance__texte--change");
  }

  function marquer(n: number) {
    pastilles.forEach((p) => {
      const k = Number(p.dataset.etape);
      p.classList.toggle("voyance__pastille--faite", k < n);
      p.classList.toggle("voyance__pastille--active", k === n);
      if (k === n) p.setAttribute("aria-current", "step");
      else p.removeAttribute("aria-current");
    });
  }

  function attendreLaBoule(oui: boolean) {
    boule.disabled = !oui;
    racine.classList.toggle("voyance--a-toucher", oui);
  }

  function montrerQuestion(n: number) {
    blocs.forEach((b, i) => {
      b.hidden = i !== n;
      b.querySelectorAll(".lueur").forEach((l) => l.classList.remove("lueur--choisie"));
    });
    marquer(n + 1);
    const t = blocs[n].querySelector<HTMLElement>(".question-boule__titre");
    t?.focus({ preventScroll: true });
  }

  async function demarrer() {
    if (occupe) return;
    occupe = true;
    compter("cabinet-boule-debut");
    reponses = [];
    resultat = null;
    image = null;
    attendreLaBoule(false);
    commencer.hidden = true;
    racine.classList.remove("voyance--vision");
    racine.classList.add("voyance--questions");
    verdict.hidden = true;
    statut.textContent = "";
    texte.hidden = true;
    etapes.hidden = false;
    zoneQuestions.hidden = false;
    montrerQuestion(0);
    if (window.matchMedia("(max-width: 55.99rem)").matches) {
      zoneQuestions.scrollIntoView({ behavior: moinsDAnimations() ? "auto" : "smooth", block: "center" });
    }
    occupe = false;
  }

  blocs.forEach((bloc, n) =>
    bloc.querySelectorAll<HTMLButtonElement>("[data-reponse]").forEach((bouton) =>
      bouton.addEventListener("click", async () => {
        if (occupe) return;
        occupe = true;
        bouton.classList.add("lueur--choisie");
        reponses[n] = Number(bouton.dataset.reponse);
        // La boule frémit à chaque réponse
        eclair.animate([{ opacity: 0 }, { opacity: 0.35, offset: 0.3 }, { opacity: 0 }], {
          duration: moinsDAnimations() ? 1 : 700,
          easing: "ease-out",
        });
        await attendre(450);
        occupe = false;
        if (n < questionsBoule.length - 1) montrerQuestion(n + 1);
        else reveler();
      }),
    ),
  );

  async function reveler() {
    occupe = true;
    resultat = ragondinGagnant(reponses);
    const r = ragondins[resultat];
    marquer(questionsBoule.length + 1);
    zoneQuestions.hidden = true;
    texte.hidden = false;
    racine.classList.remove("voyance--questions");
    vision.replaceChildren(embleme(resultat));
    // L'image à partager se prépare pendant la transe
    preparation = preparerImage(r);
    racine.classList.add("voyance--transe");
    boule.scrollIntoView({ behavior: moinsDAnimations() ? "auto" : "smooth", block: "center" });
    await dire("La boule se trouble…", "Ne bouge plus. Ne pense à rien. Surtout pas à une crêpe.");
    titre.focus({ preventScroll: true });
    await attendre(1300);
    await dire("Je vois… je vois…", "…des lumières, de la musique, et quelqu'un qui te ressemble énormément.");
    await attendre(1300);
    eclair.animate([{ opacity: 0 }, { opacity: 0.95, offset: 0.35 }, { opacity: 0 }], {
      duration: moinsDAnimations() ? 1 : 1100,
      easing: "ease-out",
    });
    await attendre(320);
    racine.classList.add("voyance--vision");
    racine.classList.remove("voyance--transe");
    await dire(`La boule a parlé&nbsp;: tu es <span class="voyance__revele">${nomRagondin(r)}</span>`, `«&nbsp;${r.devise}&nbsp;»`, true);
    remplirVerdict(r);
    verdict.hidden = false;
    marquerDecouverte(SLUG);
    compter(`cabinet-boule-${r.id}`);
    q<HTMLElement>("[data-partager-image]").focus({ preventScroll: true });
    occupe = false;
  }

  function remplirVerdict(r: Ragondin) {
    q("[data-prophetie]").textContent = r.prophetie;
    q("[data-jour]").textContent = r.jour;
    q("[data-pourquoi]").textContent = r.pourquoi;
    q("[data-embleme-texte]").textContent = `Dans la boule apparaît ${r.embleme}.`;
  }

  async function preparerImage(r: Ragondin) {
    try {
      const blob = await dessinerBoule(r, embleme(r.id));
      image = { blob, nom: `ragondins-farfelus-${r.id}.jpg` };
    } catch {
      image = null;
    }
  }

  const lien = () => `${location.origin}${location.pathname}${resultat ? `?ragondin=${resultat}` : ""}`;
  const phrase = () =>
    resultat
      ? `La boule de cristal a parlé : je suis ${nomRagondin(ragondins[resultat])}. Et toi, quel Ragondin es-tu ?`
      : "Quel Ragondin es-tu ? La boule de cristal des Ragondins Farfelus le sait.";

  const informer = (t: string) => {
    statut.textContent = "";
    requestAnimationFrame(() => (statut.textContent = t));
  };

  q("[data-partager-image]").addEventListener("click", async () => {
    if (!image && preparation) await preparation;
    if (!image) {
      informer("L'image n'a pas pu se préparer : partagez plutôt le lien.");
      return;
    }
    compter("cabinet-boule-partage-image");
    const fichier = new File([image.blob], image.nom, { type: image.blob.type });
    if (navigator.canShare?.({ files: [fichier] })) {
      try {
        await navigator.share({ files: [fichier], title: "Quel Ragondin es-tu ?", text: `${phrase()} ${lien()}` });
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
    informer("Image téléchargée : à publier en story !");
  });

  q("[data-partager-lien]").addEventListener("click", async () => {
    compter("cabinet-boule-partage-lien");
    if (navigator.share) {
      try {
        await navigator.share({ title: "Quel Ragondin es-tu ?", text: phrase(), url: lien() });
        return;
      } catch (e) {
        if ((e as DOMException).name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(`${phrase()} ${lien()}`);
      informer("Lien copié : la boule attend tes amis de pied ferme.");
    } catch {
      informer(lien());
    }
  });

  q("[data-rejouer]").addEventListener("click", async () => {
    if (occupe) return;
    racine.classList.remove("voyance--vision");
    await attendre(300);
    demarrer();
  });

  commencer.addEventListener("click", demarrer);
  boule.addEventListener("click", () => {
    if (!boule.disabled) demarrer();
  });

  titre.innerHTML = ACCUEIL.titre;
  aide.innerHTML = ACCUEIL.aide;
  attendreLaBoule(true);
}

// ======================================================================
// L'image à partager (1080 × 1920, format story)
// ======================================================================

async function dessinerBoule(r: Ragondin, svg: SVGSVGElement): Promise<Blob> {
  const { toile, ctx } = toileStory();
  await fond(ctx);
  await logo(ctx, 96, 520);

  ctx.textAlign = "center";
  espacement(ctx, 8);
  ctx.font = `700 30px ${TEXTE}`;
  ctx.fillStyle = "#ffa0cb";
  ctx.fillText("LA BOULE DE CRISTAL A PARLÉ", L / 2, 498);
  espacement(ctx, 0);

  // Le pied doré
  const cx = L / 2;
  const cy = 830;
  const rb = 255;
  const or = ctx.createLinearGradient(cx - 230, 0, cx + 230, 0);
  or.addColorStop(0, "#5a3f1c");
  or.addColorStop(0.3, "#fbeec4");
  or.addColorStop(0.55, "#d8b36a");
  or.addColorStop(1, "#4a3416");
  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.55)";
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 20;
  ctx.fillStyle = or;
  ctx.beginPath();
  ctx.moveTo(cx - 150, cy + rb - 30);
  ctx.quadraticCurveTo(cx, cy + rb + 40, cx + 150, cy + rb - 30);
  ctx.lineTo(cx + 210, cy + rb + 95);
  ctx.quadraticCurveTo(cx, cy + rb + 150, cx - 210, cy + rb + 95);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Le verre
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, rb, 0, Math.PI * 2);
  ctx.fillStyle = "#031d1a";
  ctx.fill();
  ctx.clip();
  const brumes: [number, number, number, string][] = [
    [cx - 70, cy + 40, 190, "rgba(255, 160, 203, 0.55)"],
    [cx + 90, cy - 50, 170, "rgba(127, 224, 204, 0.4)"],
    [cx + 20, cy + 130, 130, "rgba(255, 246, 216, 0.35)"],
    [cx - 40, cy - 120, 140, "rgba(197, 140, 255, 0.35)"],
  ];
  for (const [x, y, rayon, couleur] of brumes) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, rayon);
    g.addColorStop(0, couleur);
    g.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(cx - rb, cy - rb, rb * 2, rb * 2);
  }
  try {
    const img = await imageSvg(svg);
    ctx.drawImage(img, cx - 175, cy - 175, 350, 350);
  } catch {
    /* sans emblème */
  }
  const verre = ctx.createRadialGradient(cx - 70, cy - 90, 10, cx, cy, rb);
  verre.addColorStop(0, "rgba(233, 255, 248, 0.32)");
  verre.addColorStop(0.45, "rgba(95, 179, 164, 0.1)");
  verre.addColorStop(0.85, "rgba(11, 74, 67, 0.45)");
  verre.addColorStop(1, "rgba(2, 28, 25, 0.85)");
  ctx.fillStyle = verre;
  ctx.fillRect(cx - rb, cy - rb, rb * 2, rb * 2);
  ctx.restore();
  ctx.lineWidth = 4;
  ctx.strokeStyle = "rgba(217, 255, 245, 0.45)";
  ctx.beginPath();
  ctx.arc(cx, cy, rb, 0, Math.PI * 2);
  ctx.stroke();
  ctx.save();
  ctx.translate(cx - 110, cy - 140);
  ctx.rotate(-0.63);
  ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
  ctx.beginPath();
  ctx.ellipse(0, 0, 80, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Le jour, en pastille dorée sur le pied
  const yPlaque = cy + rb + 92;
  ctx.font = `600 34px ${TITRE}`;
  const wPlaque = Math.max(380, ctx.measureText(r.jour).width + 110);
  ctx.beginPath();
  ctx.roundRect(cx - wPlaque / 2, yPlaque - 50, wPlaque, 100, 14);
  const laiton = ctx.createLinearGradient(0, yPlaque - 50, 0, yPlaque + 50);
  laiton.addColorStop(0, "#fbeec4");
  laiton.addColorStop(0.45, "#d8b36a");
  laiton.addColorStop(1, "#8a6431");
  ctx.fillStyle = laiton;
  ctx.shadowColor = "rgba(0, 0, 0, 0.5)";
  ctx.shadowBlur = 20;
  ctx.shadowOffsetY = 8;
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.fillStyle = "#2a1b08";
  ctx.textAlign = "center";
  espacement(ctx, 5);
  ctx.font = `700 20px ${TEXTE}`;
  ctx.globalAlpha = 0.75;
  ctx.fillText("MON JOUR", cx, yPlaque - 12);
  ctx.globalAlpha = 1;
  espacement(ctx, 0);
  ctx.font = `600 34px ${TITRE}`;
  ctx.fillText(r.jour, cx, yPlaque + 30);

  // Le nom et la devise
  let y = 1340;
  ctx.font = `400 40px ${TEXTE}`;
  ctx.fillStyle = "#e6dfc6";
  ctx.fillText("Je suis", cx, y);
  y += 96;
  const nom = `Le ${r.nom}`;
  let taille = 92;
  ctx.font = `600 ${taille}px ${TITRE}`;
  let l = lignesEquilibrees(ctx, nom, 940);
  if (l.length > 2) {
    taille = 76;
    ctx.font = `600 ${taille}px ${TITRE}`;
    l = lignesEquilibrees(ctx, nom, 940);
  }
  for (const ligne of l) {
    texteOr(ctx, ligne, cx, y, taille);
    y += taille * 1.05;
  }
  y += 20;
  ctx.font = `italic 400 42px ${TITRE}`;
  ctx.fillStyle = "#ffd6e8";
  for (const ligne of lignesEquilibrees(ctx, `« ${r.devise} »`, 900)) {
    ctx.fillText(ligne, cx, y);
    y += 54;
  }

  pied(ctx);
  return enJpeg(toile);
}
