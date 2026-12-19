// La boutique, « Les trésors interdits » (vitrine II) : choisir un trésor sur l'étagère (il
// s'envole jusqu'au présentoir), essayer les couleurs du t-shirt, le
// retourner, mettre de côté (liste d'envies gardée dans le navigateur
// seulement), sonner la clochette, essayer de soulever le voile (les trésors
// ne sont pas encore sortis : ils restent flous). Rien n'est vendu, rien
// n'est envoyé.

import { compter, marquerDecouverte, moinsDAnimations, poussiereDOr } from "./cabinet";
import { CLE_ENVIES, repliquesVoile, tresors } from "../data/boutique";

/** Espaces insécables de la typographie française */
const insecables = (t: string) => t.replace(/ ([:;?!»])/g, "\u00a0$1").replace(/« /g, "«\u00a0");

const SLUG = "boutique";
const echoppe = document.querySelector<HTMLElement>("[data-echoppe]");
if (echoppe) initialiser(echoppe);

function initialiser(e: HTMLElement) {
  const $ = <T extends Element>(sel: string) => e.querySelector<T>(sel)!;
  const boutons = [...e.querySelectorAll<HTMLButtonElement>("[data-tresor]")];
  const objets = [...e.querySelectorAll<HTMLElement>("[data-objet]")];
  const cloche = $<HTMLElement>("[data-cloche]");
  const etincelles = $<HTMLElement>("[data-etincelles]");
  const tshirt = $<HTMLElement>("[data-tshirt]");
  const numero = $<HTMLElement>("[data-fiche-numero]");
  const numeroLu = document.querySelector<HTMLElement>("[data-fiche-numero-lu]");
  const nom = $<HTMLElement>("[data-fiche-nom]");
  const texte = $<HTMLElement>("[data-fiche-texte]");
  const essayage = $<HTMLElement>("[data-essayage]");
  const couleurNom = $<HTMLElement>("[data-couleur-nom]");
  const tourner = $<HTMLButtonElement>("[data-tourner]");
  const tournerTexte = $<HTMLElement>("[data-tourner-texte]");
  const envie = $<HTMLButtonElement>("[data-envie]");
  const envieTexte = $<HTMLElement>("[data-envie-texte]");
  const liste = $<HTMLUListElement>("[data-liste-envies]");
  const vide = $<HTMLElement>("[data-registre-vide]");
  const compte = $<HTMLElement>("[data-compte]");
  const sonnette = $<HTMLButtonElement>("[data-sonnette]");
  const bulle = $<HTMLElement>("[data-bulle]");
  const annonce = $<HTMLElement>("[data-annonce]");
  const poussiere = e.querySelector<HTMLCanvasElement>("[data-poussiere]");
  const sceau = $<HTMLButtonElement>("[data-sceau]");
  const vitrine = $<HTMLElement>("[data-vitrine]");
  const bulleVoile = $<HTMLElement>("[data-voile-bulle]");

  const romains = ["I", "II", "III", "IV", "V"];
  let courant = tresors[0].id as string;
  const vus = new Set<string>();
  let dejaDecouvert = false;

  if (poussiere) poussiereDOr(poussiere, 0.0001);

  // ----- Liste d'envies (dans ce navigateur seulement) -----
  const lireEnvies = (): string[] => {
    try {
      const brut = JSON.parse(localStorage.getItem(CLE_ENVIES) || "[]");
      return Array.isArray(brut) ? brut.filter((id) => tresors.some((t) => t.id === id)) : [];
    } catch {
      return [];
    }
  };
  let envies = lireEnvies();
  const ecrireEnvies = () => {
    try {
      localStorage.setItem(CLE_ENVIES, JSON.stringify(envies));
    } catch {
      /* navigation privée : la liste vit le temps de la visite */
    }
  };

  function afficherEnvies(nouveau?: string) {
    liste.replaceChildren(
      ...envies.map((id) => {
        const li = document.createElement("li");
        li.textContent = tresors.find((t) => t.id === id)?.nom ?? id;
        if (id !== nouveau) li.style.animation = "none";
        return li;
      }),
    );
    vide.hidden = envies.length > 0;
    compte.textContent = String(envies.length);
    boutons.forEach((b) => {
      const marque = b.querySelector<HTMLElement>("[data-marque-envie]");
      if (marque) marque.hidden = !envies.includes(b.dataset.tresor!);
    });
    const garde = envies.includes(courant);
    envie.setAttribute("aria-pressed", String(garde));
    envieTexte.textContent = garde ? "Mis de côté" : "Mettre de côté";
  }
  afficherEnvies();

  envie.addEventListener("click", () => {
    const t = tresors.find((x) => x.id === courant)!;
    const garde = envies.includes(courant);
    envies = garde ? envies.filter((id) => id !== courant) : [...envies, courant];
    ecrireEnvies();
    afficherEnvies(garde ? undefined : courant);
    annonce.textContent = garde ? `${t.nom} ne fait plus partie de vos envies.` : `${t.nom} rejoint vos envies.`;
    if (!garde) {
      compter("cabinet-boutique-envie");
      pluieDEtincelles(8);
    }
  });

  // ----- Choisir un trésor -----
  boutons.forEach((b) =>
    b.addEventListener("click", () => {
      voir(b.dataset.tresor!);
      poser(b.dataset.tresor!, b);
    }),
  );

  function voir(id: string) {
    vus.add(id);
    if (vus.size >= 2) decouvrir();
  }

  function poser(id: string, depuis: HTMLButtonElement | null) {
    const ancien = objets.find((o) => o.dataset.objet === courant);
    const objet = objets.find((o) => o.dataset.objet === id)!;
    const t = tresors.find((x) => x.id === id)!;
    const index = tresors.findIndex((x) => x.id === id);
    const changement = id !== courant;
    courant = id;

    boutons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.tresor === id)));
    numero.textContent = `Trésor ${romains[index]} sur V · bientôt dévoilé`;
    if (numeroLu) numeroLu.textContent = `Trésor ${index + 1} sur ${tresors.length}, bientôt dévoilé`;
    nom.textContent = t.nom;
    texte.textContent = t.description;
    essayage.hidden = id !== "tshirt";
    afficherEnvies();
    compter(`cabinet-boutique-${id}`);
    if (changement) annonce.textContent = `Sur le présentoir : ${t.nom}.`;

    if (changement) {
      ancien?.classList.remove("presentoir__objet--actif");
      objet.classList.add("presentoir__objet--actif");
    }
    if (moinsDAnimations()) return;

    // L'objet s'envole de l'étagère jusqu'au présentoir
    const dessin = depuis?.querySelector(".tresor-dessin");
    if (dessin && changement) {
      const a = dessin.getBoundingClientRect();
      const b = objet.getBoundingClientRect();
      if (b.width > 0) {
        const dx = a.left + a.width / 2 - (b.left + b.width / 2);
        const dy = a.top + a.height / 2 - (b.top + b.height / 2);
        const s = a.width / b.width;
        objet.animate(
          [
            { transform: `translate(${dx}px, ${dy}px) scale(${s})`, opacity: 0.4 },
            { transform: `translate(${dx * 0.35}px, ${dy * 0.35 - 40}px) scale(${(s + 1) / 2})`, opacity: 1, offset: 0.55 },
            { transform: "none", opacity: 1 },
          ],
          { duration: 850, easing: "cubic-bezier(.3,.7,.25,1)" },
        );
      }
    }
    cloche.animate(
      [
        { transform: "translateY(0)", opacity: 1 },
        { transform: "translateY(-22%)", opacity: 0.55, offset: 0.35 },
        { transform: "translateY(-22%)", opacity: 0.55, offset: 0.6 },
        { transform: "translateY(0)", opacity: 1 },
      ],
      { duration: 1100, easing: "cubic-bezier(.22,1,.36,1)" },
    );
    window.setTimeout(() => pluieDEtincelles(10), 600);
  }

  // ----- T-shirt : couleurs et dos -----
  e.querySelectorAll<HTMLInputElement>('input[name="couleur-tshirt"]').forEach((radio) =>
    radio.addEventListener("change", () => {
      if (!radio.checked) return;
      e.style.setProperty("--tissu", radio.value);
      couleurNom.textContent = radio.dataset.nom ?? "";
      annonce.textContent = `T-shirt en ${radio.dataset.nom?.toLowerCase()}.`;
      voir("tshirt");
      compter("cabinet-boutique-couleur");
    }),
  );

  tourner.addEventListener("click", () => {
    const dos = tshirt.classList.toggle("tshirt3d--dos");
    tournerTexte.textContent = dos ? "Voir le devant" : "Voir le dos";
    annonce.textContent = dos ? "Le dos du t-shirt, encore sous le voile." : "Le devant du t-shirt, encore sous le voile.";
    voir("tshirt");
  });

  // ----- Soulever le voile… un instant seulement -----
  let essais = 0;
  let minuterieVoile = 0;
  let minuterieReplique = 0;
  const soulever = () => {
    if (e.classList.contains("echoppe--souleve")) return;
    e.classList.add("echoppe--souleve");
    bulleVoile.hidden = true;
    window.clearTimeout(minuterieVoile);
    window.clearTimeout(minuterieReplique);
    minuterieVoile = window.setTimeout(() => {
      e.classList.remove("echoppe--souleve");
      const replique = insecables(repliquesVoile[Math.min(essais, repliquesVoile.length - 1)]);
      essais++;
      bulleVoile.textContent = replique;
      bulleVoile.hidden = false;
      annonce.textContent = `${replique} Le voile est retombé.`;
      if (!moinsDAnimations()) {
        sceau.animate(
          [
            { transform: "rotate(-12deg) scale(1)" },
            { transform: "rotate(-20deg) scale(1.15)", offset: 0.3 },
            { transform: "rotate(-6deg) scale(0.95)", offset: 0.6 },
            { transform: "rotate(-12deg) scale(1)" },
          ],
          { duration: 500, easing: "ease-out" },
        );
      }
      minuterieReplique = window.setTimeout(() => (bulleVoile.hidden = true), 3200);
    }, moinsDAnimations() ? 700 : 1150);
    voir(courant);
    compter("cabinet-boutique-voile");
  };
  sceau.addEventListener("click", soulever);
  vitrine.addEventListener("click", soulever);

  // ----- La clochette du comptoir -----
  let minuterieBulle = 0;
  const phrases = [
    "Ding ! La boutique n'est pas encore ouverte… mais on vous prévient dès que les portes s'entrouvrent.",
    "Ding ding ! Les ragondins ont entendu. Ils cherchent la clé de la boutique (elle était dans les douves).",
    "Ding ! Revenez très vite : les trésors sont en train de recevoir leurs dernières paillettes.",
  ];
  let phrase = 0;
  sonnette.addEventListener("click", () => {
    jouerDing();
    sonnette.classList.remove("sonnette--ding");
    void sonnette.offsetWidth;
    sonnette.classList.add("sonnette--ding");
    bulle.textContent = phrases[phrase++ % phrases.length];
    bulle.hidden = false;
    // la bulle s'affiche, la phrase est aussi lue par les lecteurs d'écran
    annonce.textContent = bulle.textContent;
    window.clearTimeout(minuterieBulle);
    minuterieBulle = window.setTimeout(() => (bulle.hidden = true), 6500);
    compter("cabinet-boutique-clochette");
  });

  let audio: AudioContext | null = null;
  function jouerDing() {
    try {
      const Contexte = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Contexte) return;
      audio ??= new Contexte();
      const t0 = audio.currentTime;
      const volume = audio.createGain();
      volume.gain.setValueAtTime(0.0001, t0);
      volume.gain.exponentialRampToValueAtTime(0.14, t0 + 0.01);
      volume.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.6);
      volume.connect(audio.destination);
      for (const [frequence, niveau] of [
        [1318.5, 1],
        [2637, 0.35],
        [3951, 0.12],
      ]) {
        const osc = audio.createOscillator();
        const g = audio.createGain();
        osc.type = "sine";
        osc.frequency.value = frequence;
        g.gain.value = niveau;
        osc.connect(g).connect(volume);
        osc.start(t0);
        osc.stop(t0 + 1.7);
      }
    } catch {
      /* pas de son : tant pis, la clochette bouge quand même */
    }
  }

  // ----- Étincelles -----
  function pluieDEtincelles(n: number) {
    if (moinsDAnimations()) return;
    for (let i = 0; i < n; i++) {
      const s = document.createElement("span");
      s.className = "etincelle";
      etincelles.append(s);
      const angle = (Math.PI * 2 * i) / n + Math.random() * 0.6;
      const distance = 70 + Math.random() * 70;
      const taille = 0.6 + Math.random() * 0.9;
      s.animate(
        [
          { transform: `translate(0, 0) scale(${taille * 0.3}) rotate(0deg)`, opacity: 1 },
          {
            transform: `translate(${Math.cos(angle) * distance}px, ${Math.sin(angle) * distance * 0.8 - 20}px) scale(${taille}) rotate(120deg)`,
            opacity: 0,
          },
        ],
        { duration: 900 + Math.random() * 500, easing: "cubic-bezier(.2,.8,.3,1)" },
      ).finished.then(
        () => s.remove(),
        () => s.remove(),
      );
    }
  }

  // ----- Curiosité découverte -----
  function decouvrir() {
    if (dejaDecouvert) return;
    dejaDecouvert = true;
    marquerDecouverte(SLUG);
  }
}
