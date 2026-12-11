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
import { carteProfil } from "../data/cartes";
import { idCarteProfil } from "../data/collection";
import { obtenirCarte } from "./collection";
import { enJpeg, espacement, fondCarte, H, L, lignesEquilibrees, logo, piedCarte, surtitre, TEXTE, TITRE, toileStory } from "./cabinet-story";
import { chargerPolicesCarte, preparerCarte, remplirCarte, retourner, urlGravure } from "./carte";

const SLUG = "quel-festivalier-es-tu";
const MAX_JOUEURS = 6;

type Joueur = { nom: string; reponses: number[] };

export function demarrerQuiz() {
  const racine = document.querySelector<HTMLElement>("[data-quiz]");
  if (!racine) return;
  const $ = <T extends Element = HTMLElement>(sel: string) => racine.querySelector<T>(sel)!;
  const $$ = <T extends Element = HTMLElement>(sel: string) => [...racine.querySelectorAll<T>(sel)];

  const ecrans = $$<HTMLElement>("[data-ecran]");
  const gabaritCarte = document.querySelector<HTMLTemplateElement>("#quiz-carte");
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
    $<HTMLImageElement>("[data-ami-gravure]").src = urlGravure(profilAmi);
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
    $("[data-libelle-image]").textContent = mode === "groupe" ? "Partager nos cartes" : "Partager ma carte";
    if (mode === "groupe") montrerBande(resultats);
    else montrerPortrait(resultats[0]);
    // Les cartes rejoignent l'album (entre amis : toutes celles distribuées sur ce téléphone)
    [...new Set(resultats)].forEach((id) => obtenirCarte(idCarteProfil(id), carteProfil(id)));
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
    $("[data-resultat-texte]").textContent = p.texte;
    $("[data-resultat-pourquoi]").textContent = p.pourquoi;
    $("[data-resultat-jour]").textContent = p.jour;
    $("[data-resultat-allie]").textContent = nomComplet(profils[p.allie]);
    const carte = $("[data-resultat-carte] [data-carte]");
    remplirCarte(carte, carteProfil(id));
    lienPartage = `${location.origin}${location.pathname}?profil=${id}`;
    carte.dataset.face = "verso";
    afficher("resultat");
    void retourner(carte, 260);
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
    const cartes: HTMLElement[] = [];
    const liste = $("[data-bande-liste]");
    liste.dataset.n = String(joueurs.length);
    liste.replaceChildren(
      ...joueurs.map((j, i) => {
        const li = gabaritCarte!.content.firstElementChild!.cloneNode(true) as HTMLElement;
        li.querySelector("[data-prenom]")!.textContent = j.nom;
        const carte = li.querySelector<HTMLElement>("[data-carte]")!;
        remplirCarte(carte, carteProfil(resultats[i], j.nom));
        carte.dataset.face = "verso";
        cartes.push(carte);
        return li;
      }),
    );
    lienPartage = `${location.origin}${location.pathname}`;
    afficher("resultat-groupe");
    cartes.forEach((carte, i) => void retourner(carte, 300 + i * 220));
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
    const blob = await dessinerSolo(id);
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
      joueurs.map((j, i) => ({ nom: j.nom, profil: resultats[i] })),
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
// Dessin des images (1080 × 1920, format story) : la carte, inclinée comme
// posée à la main, sur le fond étoilé et le damier de la graphiste.
// ======================================================================

async function dessinerSolo(id: IdProfil): Promise<Blob> {
  const { toile, ctx } = toileStory();
  await chargerPolicesCarte();
  const [, , dessiner] = await Promise.all([fondCarte(ctx), Promise.resolve(), preparerCarte(ctx, carteProfil(id), 720)]);
  await logo(ctx, 84, 480);
  surtitre(ctx, "Le miroir de poche m'a donné ma carte", 478);
  dessiner(L / 2, 1060, -0.042);
  piedCarte(ctx);
  return enJpeg(toile);
}

async function dessinerBande(membres: { nom: string; profil: IdProfil }[], nomBande: string, jour: string): Promise<Blob> {
  const { toile, ctx } = toileStory();
  await chargerPolicesCarte();
  const n = membres.length;
  // Une rangée en éventail jusqu'à 3 cartes, deux rangées au-delà
  const rangs = n <= 3 ? [n] : [Math.ceil(n / 2), Math.floor(n / 2)];
  const largeur = n <= 2 ? 450 : n === 3 ? 380 : 330;
  const [, dessins] = await Promise.all([
    fondCarte(ctx),
    Promise.all(membres.map((m) => preparerCarte(ctx, carteProfil(m.profil, m.nom), largeur))),
  ]);
  await logo(ctx, 70, 360);

  // Le nom de la bande
  const titre = nomBande.charAt(0).toUpperCase() + nomBande.slice(1);
  let taille = 70;
  ctx.font = `600 ${taille}px ${TITRE}`;
  let l = lignesEquilibrees(ctx, titre, 900);
  if (l.length > 2) {
    taille = 58;
    ctx.font = `600 ${taille}px ${TITRE}`;
    l = lignesEquilibrees(ctx, titre, 900);
  }
  surtitre(ctx, "Le miroir a parlé : nous sommes", 360);
  let y = 360 + 30 + taille;
  ctx.font = `600 ${taille}px ${TITRE}`;
  ctx.textAlign = "center";
  ctx.fillStyle = "#fff6d8";
  for (const ligne of l) {
    ctx.fillText(ligne, L / 2, y);
    y += taille * 1.06;
  }
  ctx.font = `600 30px ${TEXTE}`;
  espacement(ctx, 1);
  ctx.fillStyle = "#ffa0cb";
  ctx.fillText(`Notre jour : ${jour}`, L / 2, y + 6);
  espacement(ctx, 0);

  // Les cartes en éventail, chacune avec le prénom sur un onglet
  const hCarte = largeur * 1.4;
  const haut = y + 60;
  const bas = H - 220;
  const pasRang = rangs.length === 1 ? 0 : Math.min(hCarte * 0.78, (bas - haut - hCarte) / (rangs.length - 1));
  const yRang0 = rangs.length === 1 ? (haut + bas) / 2 : haut + hCarte / 2 + 20;
  let k = 0;
  rangs.forEach((nb, r) => {
    const pas = Math.min(largeur * 0.86, (L - 60 - largeur) / Math.max(1, nb - 1));
    const x0 = L / 2 - (pas * (nb - 1)) / 2;
    for (let i = 0; i < nb; i++, k++) {
      const t = nb === 1 ? 0 : i / (nb - 1) - 0.5;
      const angle = t * 0.2 + (r % 2 ? 0.02 : -0.02);
      const cx = x0 + i * pas;
      const cy = yRang0 + r * pasRang + Math.abs(t) * 34;
      dessins[k](cx, cy, angle);
      onglet(ctx, membres[k].nom, cx, cy, angle, largeur);
    }
  });

  piedCarte(ctx);
  return enJpeg(toile);
}

/** L'onglet rose au prénom, collé en haut de la carte. */
function onglet(ctx: CanvasRenderingContext2D, nom: string, cx: number, cy: number, angle: number, largeur: number) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  const taille = Math.round(largeur * 0.085);
  ctx.font = `600 ${taille}px ${TITRE}`;
  let prenom = nom;
  while (ctx.measureText(prenom).width > largeur * 0.8 && prenom.length > 3) prenom = `${prenom.slice(0, -2)}…`;
  const w = ctx.measureText(prenom).width + taille * 1.1;
  const h = taille * 1.45;
  const x = -largeur / 2 + largeur * 0.08;
  const y = -largeur * 0.7 - h + 4;
  ctx.fillStyle = "#ffa0cb";
  ctx.beginPath();
  ctx.roundRect(x, y, w, h + 10, [10, 10, 0, 0]);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#1b1714";
  ctx.stroke();
  ctx.fillStyle = "#1b1714";
  ctx.textAlign = "left";
  ctx.fillText(prenom, x + taille * 0.55, y + h * 0.72);
  ctx.restore();
}
