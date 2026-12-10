// Le miroir de poche : « Quel festivalier es-tu ? ». Seul ou entre amis (on se
// passe le téléphone), puis un portrait et une image à partager en story.
// Les réponses et les prénoms restent dans la page : rien n'est envoyé.

import { attendre, compter, decouvertes, marquerDecouverte, moinsDAnimations } from "./cabinet";
import {
  nomComplet,
  nomTitre,
  ordreProfils,
  profilGagnant,
  profils,
  questionsQuiz,
  type IdProfil,
  type Profil,
} from "../data/quiz";
import {
  copierSvg,
  enJpeg,
  espacement,
  fond,
  imageSvg,
  L,
  lignesEquilibrees,
  logo,
  pied,
  pilule,
  TEXTE,
  texteOr,
  TITRE,
  toileStory,
} from "./cabinet-story";

const SLUG = "quel-festivalier-es-tu";
const MAX_JOUEURS = 6;

type Joueur = { nom: string; reponses: number[] };

export function demarrerQuiz() {
  const racine = document.querySelector<HTMLElement>("[data-quiz]");
  if (!racine) return;
  const $ = <T extends Element = HTMLElement>(sel: string) => racine.querySelector<T>(sel)!;
  const $$ = <T extends Element = HTMLElement>(sel: string) => [...racine.querySelectorAll<T>(sel)];

  const ecrans = $$<HTMLElement>("[data-ecran]");
  const gabaritEmblemes = document.querySelector<HTMLTemplateElement>("#quiz-emblemes");
  const partage = $("[data-partage]");
  const message = $("[data-message]");
  const apercu = $<HTMLImageElement>("[data-apercu]");

  let mode: "solo" | "groupe" = "solo";
  let joueurs: Joueur[] = [];
  let joueur = 0;
  let question = 0;
  let verrou = false;
  let image: { blob: Blob; nom: string; texte: string } | null = null;
  let urlApercu = "";
  let lienPartage = `${location.origin}${location.pathname}`;

  // ---------- Outils ----------
  /** Copie d'un emblème, avec des identifiants uniques (dégradés, masques). */
  const embleme = (id: IdProfil) => copierSvg(gabaritEmblemes?.content.querySelector(`[data-embleme="${id}"]`));

  const afficher = (nom: string) => {
    ecrans.forEach((e) => (e.hidden = e.dataset.ecran !== nom));
    partage.hidden = !(nom === "resultat" || nom === "resultat-groupe");
    const ecran = ecrans.find((e) => e.dataset.ecran === nom);
    const cible = ecran?.querySelector<HTMLElement>("[data-focus]");
    cible?.focus({ preventScroll: true });
    // Garder la scène à l'écran sur téléphone
    const scene = racine.closest("section") ?? racine;
    const haut = scene.getBoundingClientRect().top;
    if (haut < 0 || haut > window.innerHeight * 0.6) {
      scene.scrollIntoView({ behavior: moinsDAnimations() ? "auto" : "smooth", block: "start" });
    }
  };

  // ---------- Lien d'un ami (?profil=…) ----------
  const profilAmi = new URLSearchParams(location.search).get("profil") as IdProfil | null;
  if (profilAmi && profilAmi in profils) {
    const p = profils[profilAmi];
    $("[data-ami-nom]").textContent = nomComplet(p);
    $("[data-ami-embleme]").append(embleme(profilAmi));
    $("[data-ami]").hidden = false;
    $("[data-libelle-solo]").textContent = "Faire le quiz";
  }

  // ---------- Accueil ----------
  $$<HTMLButtonElement>("[data-mode]").forEach((b) =>
    b.addEventListener("click", () => {
      mode = b.dataset.mode === "groupe" ? "groupe" : "solo";
      if (mode === "solo") {
        joueurs = [{ nom: "", reponses: [] }];
        commencerJoueur(0);
      } else {
        preparerBande();
        afficher("bande");
      }
    }),
  );

  // ---------- La bande ----------
  const listePrenoms = $("[data-prenoms]");
  const boutonAjouter = $<HTMLButtonElement>("[data-ajouter]");
  const erreurBande = $("[data-erreur-bande]");

  const ajouterPrenom = (valeur = "", focus = false) => {
    const n = listePrenoms.children.length + 1;
    const li = document.createElement("li");
    const id = `prenom-${Date.now()}-${n}`;
    const label = document.createElement("label");
    label.className = "sr-only";
    label.htmlFor = id;
    label.textContent = `Prénom ${n}`;
    const champ = document.createElement("input");
    champ.id = id;
    champ.type = "text";
    champ.maxLength = 18;
    champ.autocomplete = "off";
    champ.spellcheck = false;
    champ.placeholder = "Prénom";
    champ.value = valeur;
    const retirer = document.createElement("button");
    retirer.type = "button";
    retirer.className = "bande__retirer";
    retirer.setAttribute("aria-label", `Retirer la personne ${n}`);
    retirer.textContent = "×";
    retirer.addEventListener("click", () => {
      li.remove();
      majBande();
      listePrenoms.querySelector<HTMLInputElement>("li:last-child input")?.focus();
    });
    li.append(label, champ, retirer);
    listePrenoms.append(li);
    majBande();
    if (focus) champ.focus();
  };

  const majBande = () => {
    const lignes = [...listePrenoms.children] as HTMLElement[];
    lignes.forEach((li, i) => {
      li.querySelector("label")!.textContent = `Prénom ${i + 1}`;
      const retirer = li.querySelector<HTMLButtonElement>(".bande__retirer")!;
      retirer.setAttribute("aria-label", `Retirer la personne ${i + 1}`);
      retirer.hidden = lignes.length <= 2;
    });
    boutonAjouter.hidden = lignes.length >= MAX_JOUEURS;
  };

  const preparerBande = () => {
    if (listePrenoms.children.length === 0) {
      ajouterPrenom();
      ajouterPrenom();
    }
    erreurBande.textContent = "";
  };

  boutonAjouter.addEventListener("click", () => ajouterPrenom("", true));
  $("[data-accueil]").addEventListener("click", () => afficher("accueil"));

  $<HTMLFormElement>("[data-ecran='bande']").addEventListener("submit", (e) => {
    e.preventDefault();
    const noms = [...listePrenoms.querySelectorAll<HTMLInputElement>("input")].map((c, i) => c.value.trim() || `Mystère ${i + 1}`);
    if (noms.length < 2) {
      erreurBande.textContent = "Il faut au moins deux personnes devant le miroir (lui ne compte pas).";
      return;
    }
    joueurs = noms.map((nom) => ({ nom, reponses: [] }));
    commencerJoueur(0);
  });

  // ---------- Les questions ----------
  const blocsQuestions = $$<HTMLElement>("[data-question]");
  // Les énoncés apparaissent dans le miroir, les réponses dessous
  const enonces = $$<HTMLElement>("[data-enonce]");
  const gemmes = $$<HTMLElement>(".progres__gemmes li");
  const precedente = $<HTMLButtonElement>("[data-precedente]");

  const commencerJoueur = (i: number) => {
    joueur = i;
    question = 0;
    joueurs[i].reponses = [];
    if (mode === "groupe") {
      $("[data-passage-nom]").textContent = joueurs[i].nom;
      afficher("passage");
    } else {
      afficher("question");
      montrerQuestion(0);
    }
  };

  $("[data-passage-ok]").addEventListener("click", () => {
    afficher("question");
    montrerQuestion(0);
  });

  const montrerQuestion = (q: number) => {
    question = q;
    blocsQuestions.forEach((b, i) => {
      b.hidden = i !== q;
      b.querySelectorAll(".reponse").forEach((r) => r.classList.remove("choisie"));
    });
    enonces.forEach((e, i) => (e.hidden = i !== q));
    $("[data-num]").textContent = String(q + 1);
    $("[data-qui]").textContent = mode === "groupe" ? joueurs[joueur].nom : "";
    gemmes.forEach((g, i) => {
      g.classList.toggle("faite", i < q);
      g.classList.toggle("en-cours", i === q);
    });
    precedente.hidden = q === 0;
    const titre = enonces[q]?.querySelector<HTMLElement>(".question__titre");
    // Sur téléphone, après un choix en bas de l'écran : remonter jusqu'au miroir
    if (titre && titre.getBoundingClientRect().top < 72) {
      (racine.closest("section") ?? racine).scrollIntoView({ behavior: moinsDAnimations() ? "auto" : "smooth", block: "start" });
    }
    titre?.focus({ preventScroll: true });
  };

  blocsQuestions.forEach((bloc, q) =>
    bloc.querySelectorAll<HTMLButtonElement>("[data-reponse]").forEach((bouton) =>
      bouton.addEventListener("click", async () => {
        if (verrou) return;
        verrou = true;
        bouton.classList.add("choisie");
        joueurs[joueur].reponses[q] = Number(bouton.dataset.reponse);
        await attendre(420);
        verrou = false;
        if (q < questionsQuiz.length - 1) {
          montrerQuestion(q + 1);
        } else if (mode === "groupe" && joueur < joueurs.length - 1) {
          commencerJoueur(joueur + 1);
        } else {
          reveler();
        }
      }),
    ),
  );

  precedente.addEventListener("click", () => {
    if (question > 0) montrerQuestion(question - 1);
  });

  // ---------- Révélation ----------
  const reveler = async () => {
    afficher("revelation");
    const texte = $(".revelation__texte");
    texte.textContent = mode === "groupe" ? "Le miroir se trouble… il vous regarde tous. Ça risque d'être long." : "Le miroir se trouble… il réfléchit (c'est son métier).";
    const resultats = joueurs.map((j) => profilGagnant(j.reponses));
    // L'image se prépare pendant que le miroir se trouble
    const preparation = mode === "groupe" ? preparerImageGroupe(resultats) : preparerImageSolo(resultats[0]);
    await attendre(1900);
    $("[data-libelle-image]").textContent = mode === "groupe" ? "Partager notre portrait" : "Partager mon portrait";
    if (mode === "groupe") montrerBande(resultats);
    else montrerPortrait(resultats[0]);
    marquerDecouverte(SLUG);
    compter(`quiz-${mode === "groupe" ? "bande" : resultats[0]}`);
    try {
      await preparation;
    } catch {
      /* image indisponible : le partage du lien reste possible */
    }
  };

  const montrerPortrait = (id: IdProfil) => {
    const p = profils[id];
    $("[data-resultat-nom]").textContent = nomTitre(p);
    $("[data-resultat-devise]").textContent = `« ${p.devise} »`;
    $("[data-resultat-texte]").textContent = p.texte;
    $("[data-resultat-pourquoi]").textContent = p.pourquoi;
    $("[data-resultat-jour]").textContent = p.jour;
    $("[data-resultat-allie]").textContent = nomComplet(profils[p.allie]);
    const traits = $("[data-resultat-traits]");
    traits.replaceChildren(
      ...p.traits.map((t) => {
        const li = document.createElement("li");
        li.textContent = t;
        return li;
      }),
    );
    $("[data-resultat-embleme]").replaceChildren(embleme(id));
    lienPartage = `${location.origin}${location.pathname}?profil=${id}`;
    afficher("resultat");
  };

  const analyseBande = (resultats: IdProfil[]) => {
    const compte = new Map<IdProfil, number>();
    resultats.forEach((id) => compte.set(id, (compte.get(id) ?? 0) + 1));
    const max = Math.max(...compte.values());
    const dominants = [...compte.entries()].filter(([, n]) => n === max).map(([id]) => id);
    const dominant = max >= 2 && dominants.length === 1 ? dominants[0] : null;
    return {
      dominant,
      nom: dominant ? profils[dominant].bande : "un joyeux mélange de farfelus",
      texte: dominant
        ? `${max} portraits sur ${resultats.length} se ressemblent : le miroir soupçonne une entente préalable.`
        : "Chacun son style : le miroir a dû s'asseoir. C'est exactement ce qui fait les meilleures bandes de festival.",
      jour: dominant ? profils[dominant].jour : "Le pass 3 jours, évidemment",
    };
  };

  const montrerBande = (resultats: IdProfil[]) => {
    const a = analyseBande(resultats);
    $("[data-bande-nom]").textContent = a.nom.charAt(0).toUpperCase() + a.nom.slice(1);
    $("[data-bande-texte]").textContent = a.texte;
    $("[data-bande-jour]").textContent = a.jour;
    $("[data-bande-liste]").replaceChildren(
      ...joueurs.map((j, i) => {
        const p = profils[resultats[i]];
        const li = document.createElement("li");
        li.style.setProperty("--i", String(i));
        const pastille = document.createElement("span");
        pastille.className = "bande-resultat__embleme";
        pastille.append(embleme(p.id));
        const texte = document.createElement("span");
        const prenom = document.createElement("span");
        prenom.className = "bande-resultat__prenom";
        prenom.textContent = j.nom;
        const profil = document.createElement("span");
        profil.className = "bande-resultat__profil";
        profil.textContent = nomTitre(p);
        const jour = document.createElement("span");
        jour.className = "bande-resultat__jour";
        jour.textContent = p.jour;
        texte.append(prenom, profil, jour);
        li.append(pastille, texte);
        return li;
      }),
    );
    lienPartage = `${location.origin}${location.pathname}`;
    afficher("resultat-groupe");
  };


  // ---------- Image à partager ----------
  const majApercu = (blob: Blob) => {
    if (urlApercu) URL.revokeObjectURL(urlApercu);
    urlApercu = URL.createObjectURL(blob);
    apercu.src = urlApercu;
  };

  const preparerImageSolo = async (id: IdProfil) => {
    image = null;
    apercu.removeAttribute("src");
    const p = profils[id];
    apercu.alt = `Aperçu de l'image à partager : ${nomTitre(p)}`;
    const blob = await dessinerSolo(p, embleme(id));
    image = {
      blob,
      nom: `ragondins-farfelus-${id}.jpg`,
      texte: `Le miroir a parlé : je suis ${nomComplet(p)}. Et toi, quel festivalier es-tu ?`,
    };
    majApercu(blob);
  };

  const preparerImageGroupe = async (resultats: IdProfil[]) => {
    image = null;
    apercu.removeAttribute("src");
    const a = analyseBande(resultats);
    apercu.alt = `Aperçu de l'image à partager : ${a.nom}`;
    const blob = await dessinerBande(
      joueurs.map((j, i) => ({ nom: j.nom, profil: profils[resultats[i]], embleme: embleme(resultats[i]) })),
      a.nom,
      a.jour,
    );
    image = {
      blob,
      nom: "ragondins-farfelus-notre-bande.jpg",
      texte: `Le miroir a parlé : nous sommes ${a.nom}. Et vous, quels festivaliers êtes-vous ?`,
    };
    majApercu(blob);
  };

  const dire = (texte: string) => {
    message.textContent = "";
    requestAnimationFrame(() => (message.textContent = texte));
  };

  $("[data-partager-image]").addEventListener("click", async () => {
    if (!image) {
      dire("L'image se maquille encore : réessayez dans une seconde.");
      return;
    }
    const fichier = new File([image.blob], image.nom, { type: image.blob.type });
    compter("quiz-partage-image");
    if (navigator.canShare?.({ files: [fichier] })) {
      try {
        await navigator.share({ files: [fichier], title: "Quel festivalier es-tu ?", text: `${image.texte} ${lienPartage}` });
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
    dire("Image téléchargée : publiez-la en story !");
  });

  $("[data-partager-lien]").addEventListener("click", async () => {
    const texte = image?.texte ?? "Quel festivalier es-tu ? Le miroir de poche du festival Les Ragondins Farfelus.";
    compter("quiz-partage-lien");
    if (navigator.share) {
      try {
        await navigator.share({ title: "Quel festivalier es-tu ?", text: texte, url: lienPartage });
        return;
      } catch (e) {
        if ((e as DOMException).name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(`${texte} ${lienPartage}`);
      dire("Lien copié : à vous de piéger vos amis !");
    } catch {
      dire(lienPartage);
    }
  });

  $("[data-recommencer]").addEventListener("click", () => {
    joueurs = [];
    message.textContent = "";
    afficher("accueil");
  });

  majBande();
}

// ======================================================================
// Dessin des images (1080 × 1920, format story)
// ======================================================================

async function dessinerSolo(p: Profil, svg: SVGSVGElement): Promise<Blob> {
  const { toile, ctx } = toileStory();
  await fond(ctx);
  await logo(ctx, 96, 520);

  // Surtitre
  ctx.textAlign = "center";
  espacement(ctx, 8);
  ctx.font = `700 30px ${TEXTE}`;
  ctx.fillStyle = "#ffa0cb";
  ctx.fillText("LE MIROIR DE POCHE A PARLÉ", L / 2, 498);
  espacement(ctx, 0);

  // L'arche de velours bordée d'or
  const ax = L / 2;
  const r = 250;
  const haut = 560;
  const bas = 1190;
  const arche = () => {
    ctx.beginPath();
    ctx.moveTo(ax - r, bas);
    ctx.lineTo(ax - r, haut + r);
    ctx.arc(ax, haut + r, r, Math.PI, 0);
    ctx.lineTo(ax + r, bas);
    ctx.closePath();
  };
  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.55)";
  ctx.shadowBlur = 50;
  ctx.shadowOffsetY = 24;
  arche();
  const velours = ctx.createLinearGradient(0, haut, 0, bas);
  velours.addColorStop(0, "#8a2f61");
  velours.addColorStop(0.6, "#4a1233");
  velours.addColorStop(1, "#2b0a1c");
  ctx.fillStyle = velours;
  ctx.fill();
  ctx.restore();
  ctx.save();
  arche();
  ctx.clip();
  for (let x = ax - r; x < ax + r; x += 34) {
    ctx.fillStyle = "rgba(0, 0, 0, 0.16)";
    ctx.fillRect(x, haut, 4, bas - haut);
  }
  const projecteur = ctx.createRadialGradient(ax, haut + 60, 10, ax, haut + 160, 380);
  projecteur.addColorStop(0, "rgba(255, 230, 180, 0.45)");
  projecteur.addColorStop(1, "rgba(255, 230, 180, 0)");
  ctx.fillStyle = projecteur;
  ctx.fillRect(ax - r, haut, 2 * r, bas - haut);
  ctx.restore();
  const or = ctx.createLinearGradient(ax - r, haut, ax + r, bas);
  or.addColorStop(0, "#fbeec4");
  or.addColorStop(0.45, "#d8b36a");
  or.addColorStop(1, "#8a6431");
  arche();
  ctx.lineWidth = 14;
  ctx.strokeStyle = or;
  ctx.stroke();
  ctx.save();
  ctx.translate(ax, haut + r);
  ctx.scale(0.93, 0.93);
  ctx.translate(-ax, -(haut + r));
  arche();
  ctx.lineWidth = 3;
  ctx.strokeStyle = "rgba(251, 238, 196, 0.65)";
  ctx.stroke();
  ctx.restore();

  // L'emblème
  try {
    const img = await imageSvg(svg);
    ctx.drawImage(img, ax - 220, 650, 440, 440);
  } catch {
    /* sans emblème */
  }

  // Plaque du jour, sur le bas de l'arche
  ctx.font = `600 34px ${TITRE}`;
  const jour = p.jour;
  const wPlaque = Math.max(380, ctx.measureText(jour).width + 110);
  const yPlaque = bas - 10;
  ctx.beginPath();
  ctx.roundRect(ax - wPlaque / 2, yPlaque - 50, wPlaque, 100, 14);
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
  ctx.fillText("MON JOUR", ax, yPlaque - 12);
  ctx.globalAlpha = 1;
  espacement(ctx, 0);
  ctx.font = `600 34px ${TITRE}`;
  ctx.fillText(jour, ax, yPlaque + 30);

  // Le nom
  let y = 1316;
  ctx.font = `400 40px ${TEXTE}`;
  ctx.fillStyle = "#e6dfc6";
  ctx.fillText("Je suis", ax, y);
  y += 96;
  let taille = 92;
  ctx.font = `600 ${taille}px ${TITRE}`;
  let l = lignesEquilibrees(ctx, nomTitre(p), 940);
  if (l.length > 2) {
    taille = 76;
    ctx.font = `600 ${taille}px ${TITRE}`;
    l = lignesEquilibrees(ctx, nomTitre(p), 940);
  }
  for (const ligne of l) {
    texteOr(ctx, ligne, ax, y, taille);
    y += taille * 1.05;
  }

  // La devise
  y += 20;
  ctx.font = `italic 400 42px ${TITRE}`;
  ctx.fillStyle = "#ffd6e8";
  for (const ligne of lignesEquilibrees(ctx, `« ${p.devise} »`, 900)) {
    ctx.fillText(ligne, ax, y);
    y += 54;
  }

  pied(ctx);
  return enJpeg(toile);
}

async function dessinerBande(
  membres: { nom: string; profil: Profil; embleme: SVGSVGElement }[],
  nomBande: string,
  jour: string,
): Promise<Blob> {
  const { toile, ctx } = toileStory();
  await fond(ctx);
  await logo(ctx, 90, 420);

  // Mise en page : titre, jour puis cartes, le tout centré entre le logo et le pied
  const titre = nomBande.charAt(0).toUpperCase() + nomBande.slice(1);
  let taille = 84;
  ctx.font = `600 ${taille}px ${TITRE}`;
  let l = lignesEquilibrees(ctx, titre, 940);
  if (l.length > 2) {
    taille = 68;
    ctx.font = `600 ${taille}px ${TITRE}`;
    l = lignesEquilibrees(ctx, titre, 940);
  }
  const n = membres.length;
  const hEntete = 70 + taille * 0.85 + (l.length - 1) * taille * 1.08 + 174;
  const zoneHaut = 380;
  const zoneBas = 1730;
  const pas = Math.min(210, (zoneBas - zoneHaut - hEntete) / n);
  const total = hEntete + pas * n;
  let y = zoneHaut + Math.max(0, (zoneBas - zoneHaut - total) / 2);

  ctx.textAlign = "center";
  espacement(ctx, 8);
  ctx.font = `700 30px ${TEXTE}`;
  ctx.fillStyle = "#ffa0cb";
  ctx.fillText("LE MIROIR A PARLÉ : NOUS SOMMES", L / 2, y + 30);
  espacement(ctx, 0);
  y += 70 + taille * 0.85;
  ctx.font = `600 ${taille}px ${TITRE}`;
  for (const ligne of l) {
    texteOr(ctx, ligne, L / 2, y, taille);
    y += taille * 1.08;
  }
  const yPilule = y - taille * 1.08 + 80;
  pilule(ctx, `Notre jour : ${jour}`, yPilule);
  y = yPilule + 94;

  // Les portraits, en cartes
  const hCarte = pas - 22;
  const emb = Math.min(150, hCarte - 16);
  let yc = y;
  const images = await Promise.all(membres.map((m) => imageSvg(m.embleme).catch(() => null)));
  membres.forEach((m, i) => {
    const x = 110;
    const w = L - 220;
    ctx.beginPath();
    ctx.roundRect(x, yc, w, hCarte, 28);
    const g = ctx.createLinearGradient(0, yc, 0, yc + hCarte);
    g.addColorStop(0, "rgba(13, 63, 58, 0.95)");
    g.addColorStop(1, "rgba(4, 30, 28, 0.95)");
    ctx.fillStyle = g;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "rgba(216, 179, 106, 0.6)";
    ctx.stroke();
    const cx = x + 30 + emb / 2;
    const cy = yc + hCarte / 2;
    ctx.beginPath();
    ctx.arc(cx, cy, emb / 2, 0, Math.PI * 2);
    const v = ctx.createRadialGradient(cx, cy - emb / 4, 4, cx, cy, emb / 2);
    v.addColorStop(0, "#7d2557");
    v.addColorStop(1, "#2b0a1c");
    ctx.fillStyle = v;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#d8b36a";
    ctx.stroke();
    const img = images[i];
    if (img) ctx.drawImage(img, cx - emb / 2, cy - emb / 2, emb, emb);
    ctx.textAlign = "left";
    const tx = x + 60 + emb;
    const tailleNom = Math.min(54, hCarte * 0.36);
    ctx.font = `600 ${tailleNom}px ${TITRE}`;
    ctx.fillStyle = "#fff6d8";
    let prenom = m.nom;
    while (ctx.measureText(prenom).width > w - (tx - x) - 30 && prenom.length > 3) prenom = `${prenom.slice(0, -2)}…`;
    ctx.fillText(prenom, tx, cy - 4);
    ctx.font = `600 ${Math.min(34, hCarte * 0.24)}px ${TEXTE}`;
    ctx.fillStyle = "#fbeec4";
    ctx.fillText(nomTitre(m.profil), tx, cy + tailleNom * 0.82);
    yc += pas;
  });

  pied(ctx);
  return enJpeg(toile);
}
