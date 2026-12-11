// Le Conservateur de la pièce du cabinet (src/components/cabinet/Conservateur.astro) :
// la phrase du jour, la mémoire des visites et l'horloge secrète.
// Chargé quand le navigateur a un moment, ou dès qu'on approche du cartel
// (il est sous le meuble) : rien de plus à exécuter avant l'affichage.

import { decouvertes, lireAlbum, moinsDAnimations } from "./cabinet";
import { curiosites } from "../data/cabinet";
import { TOTAL_CARTES, idCarteSecrete } from "../data/collection";
import {
  CLE_CONSERVATEUR,
  REPLIQUES_APRES,
  REPLIQUES_HORLOGE,
  REPLIQUE_CARILLON,
  TOURS_AVANT_CARILLON,
  insecables,
  maintenantAParis,
  noterVisite,
  numeroDuJour,
  phraseDuConservateur,
} from "../data/conservateur";

// Un bruitage pour le moteur des sons (cabinet-sons.ts), qui l'ignore si les
// sons sont coupés. On n'importe pas sons.ts : il reste ainsi dans le script
// du bouton « Sons du cabinet », sans fichier de plus à charger sur les pages.
const bruitage = (nom: string) => window.dispatchEvent(new CustomEvent("cabinet:son", { detail: nom }));

export function animer(racine: HTMLElement, clicsEnAttente = 0) {
  const phrase = racine.querySelector<HTMLElement>("[data-phrase]");
  const annonce = racine.querySelector<HTMLElement>("[data-annonce-horloge]");
  const horloge = racine.querySelector<HTMLButtonElement>("[data-horloge]");
  const eclats = racine.querySelector<HTMLElement>("[data-eclats]");
  const heures = horloge?.querySelector<SVGGElement>("[data-heures]");
  const minutes = horloge?.querySelector<SVGGElement>("[data-minutes]");
  if (!phrase || !annonce || !horloge || !eclats || !heures || !minutes) return;

  const ecrire = (texte: string) => (phrase.textContent = insecables(`« ${texte} »`));

  // ----- La phrase du jour (posée une fois, au chargement) -----
  const maintenant = maintenantAParis();
  let memoire: { dernier?: number; avant?: number | null } | null = null;
  try {
    memoire = JSON.parse(localStorage.getItem(CLE_CONSERVATEUR) || "null");
  } catch {
    /* navigation privée : chaque visite est une première visite */
  }
  const visite = noterVisite(memoire, maintenant.jour);
  try {
    localStorage.setItem(CLE_CONSERVATEUR, JSON.stringify(visite.memoire));
  } catch {
    /* tant pis : rien n'est retenu */
  }
  const album = lireAlbum();
  ecrire(
    phraseDuConservateur({
      jour: maintenant.jour,
      heure: maintenant.heure,
      decouvertes: decouvertes().length,
      total: curiosites.length,
      cartes: Object.keys(album).length,
      sur: TOTAL_CARTES,
      legendaire: Boolean(album[idCarteSecrete("passe-miroir")]),
      absence: visite.absence,
      debut: numeroDuJour(racine.dataset.debut ?? "2027-05-28"),
      fin: numeroDuJour(racine.dataset.fin ?? "2027-05-30"),
    }).phrase,
  );

  // ----- L'horloge : elle donne l'heure de Paris -----
  // « affiche » : minutes montrées par les aiguilles, toujours croissantes
  // (les aiguilles ne tournent jamais à l'envers).
  let affiche = -1;
  let decalage = 0;
  const poser = (v: number, anime: boolean) => {
    const duree = anime && affiche >= 0 && !moinsDAnimations() ? Math.min(1.6, 0.55 + ((v - affiche) / 720) * 0.5) : 0;
    for (const a of [heures, minutes]) a.style.transitionDuration = `${duree}s`;
    affiche = v;
    minutes.style.transform = `rotate(${v * 6}deg)`;
    heures.style.transform = `rotate(${v * 0.5}deg)`;
  };
  const reelles = () => {
    const m = maintenantAParis();
    return m.heure * 60 + m.minute;
  };
  const viser = (cible: number, anime: boolean) => {
    const modulo = ((cible % 720) + 720) % 720;
    let v = Math.floor(Math.max(affiche, 0) / 720) * 720 + modulo;
    if (v < affiche) v += 720;
    poser(v, anime);
  };
  viser(reelles(), false);

  let visible = false;
  let enCarillon = false;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(horloge);
  setInterval(() => {
    if (visible && !document.hidden && !enCarillon) viser(reelles() + decalage, true);
  }, 15000);

  // ----- Le secret : on la remonte, au septième tour elle sonne -----
  const dire = (texte: string) => {
    ecrire(texte);
    annonce.textContent = "";
    requestAnimationFrame(() => (annonce.textContent = texte));
  };

  const secouer = () => {
    horloge.classList.remove("horloge--remonte");
    void horloge.offsetWidth;
    horloge.classList.add("horloge--remonte");
  };

  const etincelles = () => {
    for (let i = 0; i < 14; i++) {
      const e = document.createElement("span");
      e.className = "conservateur__etincelle";
      const angle = (i / 14) * Math.PI * 2 + Math.random() * 0.4;
      const d = 38 + Math.random() * 30;
      e.style.setProperty("--dx", `${(Math.cos(angle) * d).toFixed(1)}px`);
      e.style.setProperty("--dy", `${(Math.sin(angle) * d).toFixed(1)}px`);
      e.style.animationDelay = `${(Math.random() * 0.3).toFixed(2)}s`;
      eclats.append(e);
      setTimeout(() => e.remove(), 1900);
    }
  };

  // Une vague de lumière court sur le verre des six vitrines
  const vagueDeLumiere = () => {
    document.querySelectorAll<HTMLElement>(".vitrine").forEach((v, i) => {
      const delai = 200 + i * 130;
      v.querySelector(".vitrine__verre")?.animate(
        [{ backgroundPosition: "-120% 0, 0 0" }, { backgroundPosition: "120% 0, 0 0" }],
        { duration: 1100, delay: delai, easing: "cubic-bezier(.22,1,.36,1)" },
      );
      v.querySelector(".vitrine__faisceau")?.animate([{ opacity: 0.7 }, { opacity: 1, offset: 0.35 }, { opacity: 0.7 }], {
        duration: 1500,
        delay: delai,
      });
    });
  };

  const carillon = () => {
    enCarillon = true;
    decalage = 0;
    poser(Math.ceil((affiche + 1) / 720) * 720, true);
    bruitage("horloge-carillon");
    dire(REPLIQUE_CARILLON);
    racine.classList.add("conservateur--carillon");
    if (!moinsDAnimations()) {
      etincelles();
      vagueDeLumiere();
    }
    setTimeout(() => {
      racine.classList.remove("conservateur--carillon");
      enCarillon = false;
      viser(reelles(), true);
    }, 3200);
  };

  let tours = 0;
  const remonter = () => {
    if (enCarillon) return;
    tours++;
    const rang = (tours - 1) % TOURS_AVANT_CARILLON;
    if (rang === TOURS_AVANT_CARILLON - 1) return carillon();
    decalage += 60;
    poser(affiche + 60, true);
    if (!moinsDAnimations()) secouer();
    bruitage("horloge");
    dire(tours > TOURS_AVANT_CARILLON && rang < REPLIQUES_APRES.length ? REPLIQUES_APRES[rang] : REPLIQUES_HORLOGE[rang]);
  };
  horloge.addEventListener("click", remonter);
  // touchée pendant que ce script arrivait : elle avance quand même (un tour)
  if (clicsEnAttente > 0) remonter();
}
