// Le jeu de la Dame de cœur : le visiteur pense à une figure parmi six, la
// Dame de cœur passe dans le jeu… et sa carte a disparu. (Le secret reste
// dans ce fichier : un magicien ne le révèle jamais sur la page.)

import { attendre, compter, marquerDecouverte, melanger, moinsDAnimations, poussiereDOr } from "./cabinet";

interface Carte {
  id: string;
  nom: string;
}

const RANGS = [
  ["R", "Roi"],
  ["D", "Dame"],
  ["V", "Valet"],
] as const;
const ENSEIGNES = [
  ["coeur", "cœur"],
  ["carreau", "carreau"],
  ["pique", "pique"],
  ["trefle", "trèfle"],
] as const;

/** Les onze figures du jeu (la Dame de cœur, elle, est la magicienne) */
const JEU: Carte[] = RANGS.flatMap(([r, nr]) =>
  ENSEIGNES.map(([e, ne]) => ({ id: `${r}-${e}`, nom: `${nr} de ${ne}` })),
).filter((c) => c.id !== "D-coeur");

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const hasard = (min: number, max: number) => min + Math.random() * (max - min);

function creerCarte(c: Carte, i: number): HTMLLIElement {
  const li = document.createElement("li");
  li.className = "carte carte--dos";
  li.style.setProperty("--i", String(i));
  li.dataset.id = c.id;
  li.innerHTML = `<div class="carte__flotte"><div class="carte__corps"><div class="carte__face"><svg viewBox="0 0 120 174"><use href="#cdc-${c.id}"/></svg></div><div class="carte__face carte__face--dos"><svg viewBox="0 0 120 174"><use href="#cdc-dos"/></svg></div></div></div>`;
  return li;
}

/** Décalage entre le centre d'un élément et le centre d'un autre */
function versCentre(el: Element, ref: Element) {
  const a = el.getBoundingClientRect();
  const b = ref.getBoundingClientRect();
  return { x: b.left + b.width / 2 - (a.left + a.width / 2), y: b.top + b.height / 2 - (a.top + a.height / 2) };
}

async function partager(statut: HTMLElement) {
  const url = location.origin + location.pathname;
  const donnees = {
    title: "Le jeu de la Dame de cœur",
    text: "Pensez à une carte : la Dame de cœur va la faire disparaître. Un tour de magie du festival Les Ragondins Farfelus.",
    url,
  };
  try {
    if (navigator.share) {
      await navigator.share(donnees);
      compter("cabinet-tour-de-cartes-partage");
      return;
    }
  } catch (e) {
    if ((e as DOMException).name === "AbortError") return;
  }
  try {
    await navigator.clipboard.writeText(url);
    statut.textContent = "Lien copié : envoyez-le à qui vous voulez, la Dame de cœur l'attend.";
  } catch {
    statut.textContent = `Voici le lien à partager : ${url}`;
  }
  compter("cabinet-tour-de-cartes-partage");
}

export function tourDeCartes(racine: HTMLElement) {
  const q = <T extends Element = HTMLElement>(s: string) => racine.querySelector<T>(s)!;
  const tapis = q("[data-tapis]");
  const liste = q("[data-cartes]");
  const dame = q("[data-dame]");
  const lueur = q("[data-lueur]");
  const texte = q("[data-texte]");
  const titre = q("[data-titre]");
  const recit = q("[data-recit]");
  const action = q<HTMLButtonElement>("[data-action]");
  const fin = q("[data-fin]");
  const recommencer = q<HTMLButtonElement>("[data-recommencer]");
  const boutonPartager = q<HTMLButtonElement>("[data-partager]");
  const statut = q("[data-statut]");
  const etapes = racine.querySelectorAll<HTMLElement>("[data-etape]");
  const canvas = racine.querySelector<HTMLCanvasElement>("canvas");
  if (canvas) poussiereDOr(canvas, 0.00006);

  type Etat = "intro" | "choix" | "claquer" | "fin";
  let etat: Etat = "intro";
  let occupe = false;
  let premieres: Carte[] = [];
  let suivantes: Carte[] = [];

  racine.classList.add("tour--pret");

  const doux = () => moinsDAnimations();
  const animer = (el: Element, k: Keyframe[], o: KeyframeAnimationOptions) =>
    el.animate(k, { easing: EASE, fill: "forwards", ...o, duration: doux() ? 1 : o.duration, delay: doux() ? 0 : o.delay })
      .finished;

  const noms = (cartes: Carte[]) => `<span class="sr-only"> Les cartes : ${cartes.map((c) => c.nom).join(", ")}.</span>`;

  function marquerEtape(n: number) {
    etapes.forEach((li) => {
      const k = Number(li.dataset.etape);
      li.classList.toggle("tour__etape--faite", k < n);
      li.classList.toggle("tour__etape--active", k === n);
      if (k === n) li.setAttribute("aria-current", "step");
      else li.removeAttribute("aria-current");
    });
  }

  async function dire(t: string, r: string, revelation = false) {
    texte.classList.add("tour__texte--change");
    await attendre(220);
    titre.textContent = t;
    titre.classList.toggle("tour__titre--revelation", revelation);
    recit.innerHTML = r;
    texte.classList.remove("tour__texte--change");
  }

  function occuper(oui: boolean) {
    occupe = oui;
    action.setAttribute("aria-disabled", String(oui));
  }

  function eclats(x: number, y: number, n = 14) {
    if (doux()) return;
    for (let i = 0; i < n; i++) {
      const e = document.createElement("span");
      e.className = "tour__eclat";
      e.style.left = `${x}px`;
      e.style.top = `${y}px`;
      tapis.append(e);
      const angle = hasard(0, Math.PI * 2);
      const d = hasard(40, 120);
      e.animate(
        [
          { transform: "translate(-50%, -50%) scale(0.2) rotate(0deg)", opacity: 1 },
          {
            transform: `translate(calc(-50% + ${Math.cos(angle) * d}px), calc(-50% + ${Math.sin(angle) * d}px)) scale(${hasard(0.6, 1.3)}) rotate(${hasard(-180, 180)}deg)`,
            opacity: 0,
          },
        ],
        { duration: hasard(700, 1200), easing: EASE },
      ).finished.then(() => e.remove());
    }
  }

  const centreTapis = () => {
    const b = tapis.getBoundingClientRect();
    return { x: b.width / 2, y: b.height / 2 };
  };

  function retirerAnimations(el: Element) {
    el.getAnimations().forEach((a) => a.cancel());
  }

  // ----- 1. La Dame de cœur distribue six figures -----
  async function distribuer() {
    occuper(true);
    statut.textContent = "";
    fin.hidden = true;
    action.hidden = false;
    marquerEtape(1);

    // la Dame s'efface pour laisser place au jeu
    retirerAnimations(dame);
    dame.classList.remove("tour__dame--coucou");
    await animer(
      dame,
      [
        { opacity: 1, transform: "translate(-50%, -50%)" },
        { opacity: 0, transform: "translate(-50%, -85%) scale(0.6) rotate(-8deg)" },
      ],
      { duration: 650 },
    );
    dame.hidden = true;
    retirerAnimations(dame);
    racine.classList.remove("tour--intro");

    // les anciennes cartes s'en vont
    const anciennes = [...liste.children];
    await Promise.all(
      anciennes.map((c, i) =>
        animer(c, [{ opacity: 1 }, { opacity: 0, transform: "translateY(16px) scale(0.94)" }], {
          duration: 300,
          delay: i * 30,
        }),
      ),
    );
    liste.replaceChildren();

    const jeu = melanger(JEU);
    premieres = jeu.slice(0, 6);
    suivantes = jeu.slice(6, 11);
    const cartes = premieres.map(creerCarte);
    liste.append(...cartes);

    await dire("La Dame de cœur distribue…", "Six figures, posées une à une sur le tapis.");
    // distribution depuis le centre du tapis
    await Promise.all(
      cartes.map((c, i) => {
        const d = versCentre(c, tapis);
        return animer(
          c,
          [
            { transform: `translate(${d.x}px, ${d.y - 40}px) rotate(${hasard(-14, 14)}deg) scale(0.85)`, opacity: 0 },
            { transform: "none", opacity: 1 },
          ],
          { duration: 700, delay: i * 120, fill: "backwards" },
        );
      }),
    );
    for (const c of cartes) {
      c.classList.remove("carte--dos");
      await attendre(110);
    }
    await attendre(650);
    racine.classList.add("tour--choix");
    await dire(
      "Choisissez une carte… en pensée",
      `Une seule, sans cliquer et sans rien dire. Regardez-la bien, gravez-la dans votre mémoire.${noms(premieres)}`,
    );
    action.textContent = "Je l'ai";
    etat = "choix";
    occuper(false);
  }

  // ----- 2. Les cartes se retournent et se mélangent -----
  async function melangerJeu() {
    occuper(true);
    marquerEtape(2);
    racine.classList.remove("tour--choix");
    await dire("Ne la quittez pas… de l'esprit", "Je retourne les cartes. Je ne regarde pas. Enfin… presque pas.");
    const cartes = [...liste.children] as HTMLElement[];
    for (const c of cartes) {
      c.classList.add("carte--dos");
      await attendre(80);
    }
    await attendre(700);

    if (!doux()) {
      // tout le jeu se rassemble au centre du tapis
      const bases = cartes.map((c, i) => {
        const d = versCentre(c, tapis);
        return `translate(${d.x + (i - 2.5) * 0.8}px, ${d.y - i * 1.1}px)`;
      });
      await Promise.all(
        cartes.map((c, i) =>
          animer(c, [{ transform: "none" }, { transform: `${bases[i]} rotate(${hasard(-7, 7)}deg)` }], {
            duration: 650,
            delay: i * 70,
          }),
        ),
      );
      cartes.forEach((c, i) => (c.style.zIndex = String(i + 2)));
      // deux mélanges « à l'américaine »
      const largeur = cartes[0].getBoundingClientRect().width;
      for (let tour = 0; tour < 2; tour++) {
        const ordre = melanger(cartes.map((_, i) => i));
        await Promise.all(
          cartes.map((c, i) => {
            const sens = i % 2 ? 1 : -1;
            setTimeout(() => (c.style.zIndex = String(ordre[i] + 2)), 260);
            return animer(
              c,
              [
                { transform: `${bases[i]} rotate(0deg)` },
                { transform: `${bases[i]} translateX(${sens * largeur * 0.62}px) rotate(${sens * 9}deg)` },
                { transform: `${bases[i]} rotate(${hasard(-2, 2)}deg)` },
              ],
              { duration: 560, delay: (i % 3) * 40 },
            );
          }),
        );
      }
      // le paquet se range
      await Promise.all(
        cartes.map((c, i) =>
          animer(c, [{ transform: `${bases[i]} rotate(${(i - 2.5) * 1.3}deg)` }], { duration: 300 }),
        ),
      );
      cartes.forEach((c, i) => (c.dataset.base = `${bases[i]} rotate(${(i - 2.5) * 1.3}deg)`));
    } else {
      cartes.forEach((c) => (c.style.opacity = "0.85"));
    }

    await dire("Le jeu est mélangé", "Pensez très fort à votre carte… puis claquez des doigts.");
    action.textContent = "Claquer des doigts";
    etat = "claquer";
    occuper(false);
  }

  // ----- 3. La Dame de cœur passe… et une carte disparaît -----
  async function disparition() {
    occuper(true);
    marquerEtape(3);
    compter("cabinet-tour-de-cartes-claquement");
    await dire("Clac !", "La Dame de cœur passe dans le jeu… et repart avec une carte. Une seule.");
    const anciennes = [...liste.children] as HTMLElement[];
    const c = centreTapis();

    if (!doux()) {
      // la Dame surgit derrière le paquet
      dame.hidden = false;
      dame.style.zIndex = "1";
      animer(lueur, [{ opacity: 0, transform: "scale(0.3)" }, { opacity: 0.95, transform: "scale(1.1)", offset: 0.45 }, { opacity: 0, transform: "scale(1.5)" }], { duration: 1100, fill: "none" });
      await animer(
        dame,
        [
          { opacity: 0, transform: "translate(-50%, -40%) scale(0.8)" },
          { opacity: 1, transform: "translate(-50%, -92%) scale(0.95) rotate(-6deg)" },
        ],
        { duration: 700 },
      );
      eclats(c.x, c.y - 60, 12);
      // elle attrape la carte du dessus
      const prise = anciennes[anciennes.length - 1];
      const base = prise.dataset.base ?? "";
      prise.style.zIndex = "20";
      await Promise.all([
        animer(
          prise,
          [
            { transform: base, opacity: 1 },
            { transform: `${base} translateY(-70px) rotate(14deg) scale(0.9)`, opacity: 1, offset: 0.6 },
            { transform: `${base} translateY(-120px) rotate(30deg) scale(0.4)`, opacity: 0 },
          ],
          { duration: 800 },
        ),
        animer(
          dame,
          [
            { transform: "translate(-50%, -92%) scale(0.95) rotate(-6deg)" },
            { transform: "translate(-50%, -96%) scale(1) rotateY(180deg)", offset: 0.5 },
            { transform: "translate(-50%, -100%) scale(0.95) rotateY(360deg)" },
          ],
          { duration: 900 },
        ),
      ]);
      // … et s'envole
      eclats(c.x, c.y - 110, 18);
      await animer(
        dame,
        [
          { opacity: 1, transform: "translate(-50%, -100%) scale(0.95)" },
          { opacity: 0, transform: "translate(-50%, -190%) scale(0.5) rotate(12deg)" },
        ],
        { duration: 600 },
      );
      dame.hidden = true;
      retirerAnimations(dame);
      dame.style.zIndex = "";
    }

    // les cinq cartes restantes s'étalent… mais ce ne sont plus les mêmes
    const cartes = suivantes.map(creerCarte);
    liste.replaceChildren(...cartes);
    anciennes.forEach(retirerAnimations);
    await Promise.all(
      cartes.map((carte, i) => {
        const d = versCentre(carte, tapis);
        return animer(
          carte,
          [
            { transform: `translate(${d.x + (i - 2) * 0.8}px, ${d.y - i * 1.1}px) rotate(${(i - 2) * 1.3}deg)` },
            { transform: "none" },
          ],
          { duration: 750, delay: i * 110, fill: "backwards" },
        );
      }),
    );
    await dire("Cherchez bien votre carte…", `Il en reste cinq. Prenez votre temps.${noms(suivantes)}`);
    for (const carte of cartes) {
      carte.classList.remove("carte--dos");
      await attendre(230);
    }
    await attendre(1700);

    // la révélation
    await dire(
      "Votre carte a disparu !",
      "Elle est partie avec la Dame de cœur. Inutile de fouiller vos poches&nbsp;: elle vous attend au festival.",
      true,
    );
    if (!doux()) eclats(c.x, c.y, 22);
    dame.hidden = false;
    dame.classList.add("tour__dame--coucou");
    marquerDecouverte("tour-de-cartes");
    compter("cabinet-tour-de-cartes-fini");
    etat = "fin";
    action.hidden = true;
    fin.hidden = false;
    recommencer.focus({ preventScroll: true });
    occuper(false);
  }

  action.addEventListener("click", () => {
    if (occupe) return;
    if (etat === "intro") distribuer();
    else if (etat === "choix") melangerJeu();
    else if (etat === "claquer") disparition();
  });

  recommencer.addEventListener("click", async () => {
    if (occupe) return;
    occuper(true);
    dame.classList.remove("tour__dame--coucou");
    dame.hidden = false;
    racine.classList.add("tour--intro");
    action.hidden = false;
    action.textContent = "…";
    action.focus({ preventScroll: true });
    await distribuer();
  });

  boutonPartager.addEventListener("click", () => partager(statut));
}
