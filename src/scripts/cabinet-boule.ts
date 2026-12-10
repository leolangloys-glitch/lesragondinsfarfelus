// La boule de cristal : le visiteur pense à un nombre, fait deux petits
// calculs, retient un symbole du grimoire… et la boule le fait apparaître.
// Les symboles changent de place à chaque partie.

import { SYMBOLES, type Symbole } from "../components/cabinet/boule-de-cristal/symboles";
import { attendre, compter, marquerDecouverte, melanger, moinsDAnimations, poussiereDOr } from "./cabinet";

const ETAPES = [
  {
    titre: "Pensez à un nombre entre 10 et 99.",
    aide: "Gardez-le bien pour vous&nbsp;: la boule n'aime pas les tricheurs.",
    bouton: "C'est fait",
  },
  {
    titre: "Additionnez ses deux chiffres.",
    aide: "Par exemple, pour 52&nbsp;: 5&nbsp;+&nbsp;2&nbsp;=&nbsp;7.",
    bouton: "C'est calculé",
  },
  {
    titre: "Retirez ce total à votre nombre de départ.",
    aide: "Pour 52, cela donne 52&nbsp;−&nbsp;7&nbsp;=&nbsp;… à vous de finir&nbsp;! Gardez votre résultat en tête.",
    bouton: "J'ai mon résultat",
  },
  {
    titre: "Cherchez votre résultat dans le grimoire et retenez son symbole.",
    aide: "Ne le dites à personne. Surtout pas à la boule.",
    bouton: "Je tiens mon symbole",
  },
  {
    titre: "Pensez très fort à votre symbole… puis touchez la boule.",
    aide: "Elle est un peu timide&nbsp;: touchez-la franchement.",
    bouton: "",
  },
];

const ENCRES = ["encre-vert", "encre-rose", "encre-or", "encre-prune"];

function tirerGrimoire() {
  const cible = SYMBOLES[Math.floor(Math.random() * SYMBOLES.length)];
  const autres = melanger(SYMBOLES.filter((s) => s !== cible));
  const sac: Symbole[] = [];
  for (let i = 0; i < 91; i++) sac.push(autres[i % autres.length]);
  const melange = melanger(sac);
  let k = 0;
  const grille: Symbole[] = [];
  for (let n = 0; n < 100; n++) grille.push(n >= 9 && n <= 81 && n % 9 === 0 ? cible : melange[k++]);
  return { cible, grille };
}

async function partager(statut: HTMLElement) {
  const url = location.origin + location.pathname;
  const donnees = {
    title: "La boule de cristal des Ragondins Farfelus",
    text: "La boule de cristal a deviné mon symbole. À vous de la mettre à l'épreuve !",
    url,
  };
  try {
    if (navigator.share) {
      await navigator.share(donnees);
      compter("cabinet-boule-partage");
      return;
    }
  } catch (e) {
    if ((e as DOMException).name === "AbortError") return;
  }
  try {
    await navigator.clipboard.writeText(url);
    statut.textContent = "Lien copié : la boule attend vos amis.";
  } catch {
    statut.textContent = `Voici le lien à partager : ${url}`;
  }
  compter("cabinet-boule-partage");
}

export function bouleDeCristal(racine: HTMLElement) {
  const q = <T extends Element = HTMLElement>(s: string) => racine.querySelector<T>(s)!;
  const boule = q<HTMLButtonElement>("[data-boule]");
  const vision = q<SVGUseElement>("[data-vision]");
  const eclair = q("circle.boule__eclair");
  const texte = q("[data-texte]");
  const titre = q("[data-titre]");
  const aide = q("[data-aide]");
  const zoneGrimoire = q("[data-grimoire-zone]");
  const grimoire = q("[data-grimoire]");
  const suivant = q<HTMLButtonElement>("[data-suivant]");
  const precedent = q<HTMLButtonElement>("[data-precedent]");
  const fin = q("[data-fin]");
  const rejouer = q<HTMLButtonElement>("[data-rejouer]");
  const boutonPartager = q<HTMLButtonElement>("[data-partager]");
  const statut = q("[data-statut]");
  const pastilles = racine.querySelectorAll<HTMLElement>("[data-etape]");
  const canvas = racine.querySelector<HTMLCanvasElement>("canvas");
  if (canvas) poussiereDOr(canvas, 0.00006);

  let etape = 0;
  let occupe = false;
  let tirage = tirerGrimoire();

  racine.classList.add("voyance--pret");

  function remplirGrimoire() {
    const morceaux = tirage.grille.map((s, n) => {
      const encre = ENCRES[Math.floor(Math.random() * ENCRES.length)];
      return `<li class="grimoire__case ${encre}"><span class="grimoire__nombre">${n}</span><svg class="grimoire__symbole" viewBox="0 0 24 24" aria-hidden="true"><use href="#sym-${s.id}"/></svg><span class="sr-only"> : ${s.nom}</span></li>`;
    });
    grimoire.innerHTML = morceaux.join("");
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

  async function allerA(n: number, depuisBouton = true) {
    etape = n;
    const e = ETAPES[n];
    marquer(n + 1);
    await dire(e.titre, e.aide);
    zoneGrimoire.hidden = n !== 3;
    precedent.hidden = n === 0;
    if (e.bouton) {
      suivant.hidden = false;
      suivant.textContent = e.bouton;
      boule.disabled = true;
      racine.classList.remove("voyance--a-toucher");
      if (depuisBouton && !suivant.matches(":focus") && document.activeElement !== precedent) suivant.focus({ preventScroll: true });
    } else {
      // dernière étape : la boule attend qu'on la touche
      suivant.hidden = true;
      boule.disabled = false;
      racine.classList.add("voyance--a-toucher");
      boule.focus({ preventScroll: true });
      boule.scrollIntoView({ behavior: moinsDAnimations() ? "auto" : "smooth", block: "center" });
    }
    if (n === 3 && window.matchMedia("(max-width: 55.99rem)").matches) {
      zoneGrimoire.scrollIntoView({ behavior: moinsDAnimations() ? "auto" : "smooth", block: "start" });
    }
  }

  async function reveler() {
    if (occupe || boule.disabled) return;
    occupe = true;
    boule.disabled = true;
    racine.classList.remove("voyance--a-toucher");
    compter("cabinet-boule-touchee");
    marquer(6);
    vision.setAttribute("href", `#sym-${tirage.cible.id}`);
    racine.classList.add("voyance--transe");
    await dire("La boule se trouble…", "Ne pensez qu'à votre symbole.");
    await attendre(1100);
    await dire("Elle cherche…", "Encore un instant, elle y est presque.");
    await attendre(1100);
    eclair.animate(
      [{ opacity: 0 }, { opacity: 0.95, offset: 0.35 }, { opacity: 0 }],
      { duration: moinsDAnimations() ? 1 : 1100, easing: "ease-out" },
    );
    await attendre(320);
    racine.classList.add("voyance--vision");
    racine.classList.remove("voyance--transe");
    await dire(
      `Votre symbole est <span class="voyance__revele">${tirage.cible.nom}</span>`,
      "La boule ne se trompe jamais… sauf quand un calcul a glissé. Dans ce cas, rejouez&nbsp;: elle est bonne joueuse.",
      true,
    );
    marquerDecouverte("boule-de-cristal");
    compter("cabinet-boule-fini");
    precedent.hidden = true;
    fin.hidden = false;
    rejouer.focus({ preventScroll: true });
    occupe = false;
  }

  suivant.addEventListener("click", () => {
    if (occupe) return;
    if (etape < ETAPES.length - 1) allerA(etape + 1);
  });

  precedent.addEventListener("click", () => {
    if (occupe || etape === 0) return;
    allerA(etape - 1);
  });

  boule.addEventListener("click", reveler);

  rejouer.addEventListener("click", async () => {
    if (occupe) return;
    occupe = true;
    racine.classList.remove("voyance--vision");
    fin.hidden = true;
    statut.textContent = "";
    tirage = tirerGrimoire();
    remplirGrimoire();
    await attendre(500);
    occupe = false;
    await allerA(0);
    aide.innerHTML = "Les symboles ont changé de place&nbsp;: la boule ne se laisse pas piéger deux fois.";
  });

  boutonPartager.addEventListener("click", () => partager(statut));

  remplirGrimoire();
}
