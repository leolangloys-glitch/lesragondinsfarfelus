// Le jeu des gobelets : trois manches de plus en plus rapides. Les deux
// premières sont honnêtes (la balle reste sous son gobelet, on suit vraiment
// les échanges) ; à la troisième, la balle s'en va danser et une boule à
// facettes sort du gobelet choisi.

import { compter, marquerDecouverte, moinsDAnimations, poussiereDOr } from "./cabinet";

const SLUG = "gobelets";
const NOMS = ["de gauche", "du milieu", "de droite"];
/** Nombre d'échanges et durée d'un échange (ms), manche par manche */
const MANCHES = [
  { echanges: 5, duree: 640 },
  { echanges: 8, duree: 440 },
  { echanges: 12, duree: 300 },
];

const ANNONCES = [
  ["« Manche 1 : l'échauffement »", "Je vais doucement, promis. Je suis un bonimenteur très gentil."],
  ["« Manche 2 : on accélère »", "Vous avez de bons yeux. Voyons s'ils sont rapides."],
  ["« Manche 3 : la grande finale »", "Plus vite que la musique. Clignez des yeux, et c'est fini."],
];

const PENDANT = [
  "« Et hop, et hop… »",
  "« Les mains toujours visibles, je le jure sur mon chapeau. »",
  "« Ça tourne, ça tourne… »",
  "« Je ne triche jamais. Presque jamais. »",
  "« Suivez la rose, pas le bonimenteur. »",
];

const BRAVO: [string, string][] = [
  ["« Bien vu ! »", "Le bonimenteur fait semblant d'être ravi pour vous."],
  ["« Ah. Vous avez de très bons yeux. »", "Le bonimenteur se demande s'il n'a pas oublié de tricher."],
  ["« Un vrai œil de lynx ! »", "Le bonimenteur note votre visage. Pour la prochaine fois."],
];

const RATE: [string, string][] = [
  ["« Raté ! »", "La balle était sous le gobelet {ou}. Elle vous fait coucou."],
  ["« Oh, quel dommage (pas du tout). »", "Elle se cachait sous le gobelet {ou}, la coquine."],
  ["« Presque ! »", "Sous le gobelet {ou}. Le bonimenteur se frotte les mains."],
];

const MENTIONS = [
  { mention: "Victime idéale du bonimenteur", texte: "Un point, offert par la boule à facettes. Le bonimenteur vous adore : revenez quand vous voulez." },
  { mention: "Presque magicien", texte: "À une balle près, c'est vous qui teniez les gobelets. La revanche vous attend." },
  { mention: "Œil de lynx", texte: "Trois sur trois. Le bonimenteur range ses gobelets et songe sérieusement à changer de métier." },
];

/** Espaces insécables de la typographie française (« », ! ? :) */
const typo = (t: string) => t.replace(/« /g, "«\u00a0").replace(/ ([»!?:])/g, "\u00a0$1");
const au = <T>(t: readonly T[]) => t[Math.floor(Math.random() * t.length)];
const pause = (ms: number) => new Promise<void>((ok) => setTimeout(ok, ms));

interface Gobelet {
  el: HTMLElement;
  slot: number;
}

export function jeuDesGobelets(racine: HTMLElement) {
  const q = <T extends Element = HTMLElement>(s: string) => racine.querySelector<T>(s)!;
  const tapis = q("[data-tapis]");
  const table = q("[data-table]");
  const texte = q("[data-texte]");
  const titre = q("[data-titre]");
  const recit = q("[data-recit]");
  const choix = q("[data-choix]");
  const action = q<HTMLButtonElement>("[data-action]");
  const bilan = q("[data-bilan]");
  const score = q("[data-score]");
  const mention = q("[data-mention]");
  const commentaire = q("[data-commentaire]");
  const statut = q("[data-statut]");
  const lumieres = q("[data-lumieres]");
  const echange = q("[data-echange]");
  const balle = q("[data-balle]");
  const boutons = [...racine.querySelectorAll<HTMLButtonElement>("[data-choisir]")];
  const gobelets: Gobelet[] = [...racine.querySelectorAll<HTMLElement>("[data-gobelet]")].map((el, i) => ({ el, slot: i }));
  const puces = [...racine.querySelectorAll<HTMLElement>("[data-manche]")];

  let points = 0;
  let avecBalle: Gobelet = gobelets[1];
  let attendChoix: ((slot: number) => void) | null = null;

  const poussiere = racine.querySelector<HTMLCanvasElement>(".gob__poussiere");
  if (poussiere) poussiereDOr(poussiere);
  racine.classList.add("gob--pret");

  // ----- Le récit -----
  const dire = async (t: string, r: string, fete = false) => {
    if (!moinsDAnimations()) {
      texte.classList.add("gob__texte--change");
      await pause(200);
    }
    titre.textContent = typo(t);
    titre.classList.toggle("gob__titre--fete", fete);
    recit.textContent = typo(r);
    texte.classList.remove("gob__texte--change");
  };

  const gobeletEn = (slot: number) => gobelets.find((g) => g.slot === slot)!;

  const placer = (g: Gobelet, slot: number) => {
    g.slot = slot;
    g.el.style.setProperty("--slot", String(slot));
  };

  const lever = (g: Gobelet, oui: boolean) => g.el.classList.toggle("gob__gobelet--leve", oui);

  // ----- Un échange de deux gobelets -----
  const echanger = async (a: Gobelet, b: Gobelet, duree: number) => {
    const largeur = table.clientWidth / 3;
    const dx = (b.slot - a.slot) * largeur;
    const ia = a.slot;
    const ib = b.slot;

    if (moinsDAnimations()) {
      // En fondu, avec un repère entre les deux places
      echange.getAnimations().forEach((x) => x.cancel());
      echange.style.left = `${((ia + ib + 1) * 100) / 6}%`;
      const options = { duration: 260, easing: "ease", fill: "forwards" as FillMode };
      echange.animate([{ opacity: 0 }, { opacity: 1 }], options);
      await Promise.all([a, b].map((g) => g.el.animate([{ opacity: 1 }, { opacity: 0.15 }], options).finished));
      placer(a, ib);
      placer(b, ia);
      await Promise.all([a, b].map((g) => g.el.animate([{ opacity: 0.15 }, { opacity: 1 }], options).finished));
      echange.animate([{ opacity: 1 }, { opacity: 0 }], options);
      a.el.getAnimations().forEach((x) => x.cancel());
      b.el.getAnimations().forEach((x) => x.cancel());
      await pause(160);
      return;
    }

    // L'un passe derrière (plus petit), l'autre devant (plus grand)
    b.el.classList.add("gob__gobelet--devant");
    const haut = Math.min(26, table.clientHeight * 0.1);
    const options = { duration: duree, easing: "cubic-bezier(.45,0,.55,1)" };
    const animA = a.el.animate(
      [
        { transform: "translate(0, 0) scale(1)" },
        { transform: `translate(${dx / 2}px, ${-haut}px) scale(0.9)`, offset: 0.5 },
        { transform: `translate(${dx}px, 0) scale(1)` },
      ],
      options,
    );
    const animB = b.el.animate(
      [
        { transform: "translate(0, 0) scale(1)" },
        { transform: `translate(${-dx / 2}px, ${haut * 0.45}px) scale(1.07)`, offset: 0.5 },
        { transform: `translate(${-dx}px, 0) scale(1)` },
      ],
      options,
    );
    await Promise.all([animA.finished, animB.finished]);
    placer(a, ib);
    placer(b, ia);
    animA.cancel();
    animB.cancel();
    b.el.classList.remove("gob__gobelet--devant");
    await pause(40);
  };

  const melanger = async (n: number, duree: number) => {
    let precedent = "";
    for (let i = 0; i < n; i++) {
      // La moitié du temps au moins, le gobelet de la balle bouge
      let a: number;
      let b: number;
      do {
        a = Math.random() < 0.6 ? avecBalle.slot : Math.floor(Math.random() * 3);
        b = Math.floor(Math.random() * 3);
      } while (a === b || [a, b].sort().join() === precedent);
      precedent = [a, b].sort().join();
      if (i === Math.floor(n / 2)) void dire(au(PENDANT), "Ne quittez pas la balle des yeux.");
      await echanger(gobeletEn(a), gobeletEn(b), duree);
    }
  };

  // ----- Le choix du visiteur -----
  const ouvrirChoix = () =>
    new Promise<number>((ok) => {
      racine.classList.add("gob--choix");
      choix.hidden = false;
      attendChoix = (slot) => {
        attendChoix = null;
        choix.hidden = true;
        racine.classList.remove("gob--choix");
        gobelets.forEach((g) => g.el.classList.remove("gob__gobelet--survol"));
        ok(slot);
      };
      boutons[0].focus({ preventScroll: true });
    });

  boutons.forEach((bouton) => {
    const slot = Number(bouton.dataset.choisir);
    const survol = (oui: boolean) => gobeletEn(slot).el.classList.toggle("gob__gobelet--survol", oui);
    bouton.addEventListener("click", () => attendChoix?.(slot));
    bouton.addEventListener("pointerenter", () => survol(true));
    bouton.addEventListener("pointerleave", () => survol(false));
    bouton.addEventListener("focus", () => survol(bouton.matches(":focus-visible")));
    bouton.addEventListener("blur", () => survol(false));
  });

  // ----- Petits éclats dorés -----
  const eclats = (autour: HTMLElement) => {
    if (moinsDAnimations()) return;
    const r = autour.getBoundingClientRect();
    const base = tapis.getBoundingClientRect();
    const cx = r.left + r.width / 2 - base.left;
    const cy = r.top + r.height * 0.75 - base.top;
    for (let i = 0; i < 14; i++) {
      const e = document.createElement("span");
      e.className = "gob__eclat";
      e.style.left = `${cx}px`;
      e.style.top = `${cy}px`;
      tapis.append(e);
      const angle = (i / 14) * Math.PI * 2 + Math.random() * 0.4;
      const d = 50 + Math.random() * 70;
      e.animate(
        [
          { transform: "translate(-50%, -50%) scale(0.3)", opacity: 1 },
          { transform: `translate(calc(-50% + ${Math.cos(angle) * d}px), calc(-50% + ${Math.sin(angle) * d}px)) scale(1) rotate(90deg)`, opacity: 0 },
        ],
        { duration: 900 + Math.random() * 400, easing: "cubic-bezier(.2,.8,.3,1)" },
      ).finished.then(() => e.remove());
    }
  };

  // ----- La boule à facettes -----
  const COULEURS = ["rgba(255, 160, 203, 0.95)", "rgba(251, 238, 196, 0.95)", "rgba(255, 214, 232, 0.9)", "rgba(216, 179, 106, 0.95)", "rgba(255, 255, 255, 0.85)"];
  const poserTaches = () => {
    if (lumieres.childElementCount) return;
    for (let i = 0; i < 60; i++) {
      const tache = document.createElement("span");
      tache.className = "gob__tache";
      const angle = Math.random() * Math.PI * 2;
      const rayon = 36 + Math.sqrt(Math.random()) * 440;
      tache.style.left = `${Math.cos(angle) * rayon}px`;
      tache.style.top = `${Math.sin(angle) * rayon}px`;
      tache.style.setProperty("--t", `${10 + Math.random() * 16}px`);
      tache.style.setProperty("--c", au(COULEURS));
      lumieres.append(tache);
    }
  };

  const disco = (g: Gobelet) => {
    poserTaches();
    const boule = document.createElement("span");
    boule.className = "gob__disco";
    boule.innerHTML = '<span class="gob__disco-boule"></span>';
    g.el.prepend(boule);
    // Centre de la boule une fois montée (voir .gob__disco dans la page)
    const r = g.el.getBoundingClientRect();
    const base = racine.getBoundingClientRect();
    const diametre = r.width * 0.62;
    lumieres.style.setProperty("--x", `${r.left + r.width / 2 - base.left}px`);
    lumieres.style.setProperty("--y", `${r.bottom - r.height * 0.04 - diametre * 0.65 - base.top}px`);
    racine.classList.add("gob--disco");
    eclats(g.el);
  };

  const nettoyerDisco = () => {
    racine.classList.remove("gob--disco");
    racine.querySelectorAll(".gob__disco").forEach((d) => d.remove());
  };

  const marquerManche = (n: number, etat?: "gagnee" | "perdue") => {
    puces.forEach((p, i) => {
      p.classList.toggle("gob__manche--active", i === n && !etat);
      if (i === n && etat) p.classList.add(`gob__manche--${etat}`);
    });
  };

  // ----- Une manche -----
  const jouerManche = async (n: number) => {
    marquerManche(n);
    const { echanges, duree } = MANCHES[n];
    const derniere = n === MANCHES.length - 1;

    // On montre la balle sous un gobelet au hasard
    gobelets.forEach((g) => lever(g, false));
    await pause(450);
    avecBalle = gobelets[Math.floor(Math.random() * 3)];
    avecBalle.el.prepend(balle);
    balle.hidden = false;
    await dire(ANNONCES[n][0], ANNONCES[n][1]);
    lever(avecBalle, true);
    await pause(1500);
    await dire("« La balle est ici. »", "Regardez-la bien : elle est timide, et le bonimenteur est rapide.");
    await pause(900);
    lever(avecBalle, false);
    await pause(650);
    racine.focus({ preventScroll: true });
    await melanger(echanges, duree);

    await dire("« Alors, où se cache la balle ? »", "Choisissez un gobelet.");
    const slot = await ouvrirChoix();
    const choisi = gobeletEn(slot);

    if (derniere) {
      // Coup de théâtre : la balle a disparu, une boule à facettes la remplace
      balle.hidden = true;
      gobelets.forEach((g) => lever(g, true));
      await pause(450);
      disco(choisi);
      points++;
      marquerManche(n, "gagnee");
      await dire("La balle est partie danser !", "Sous votre gobelet : une boule à facettes. La balle ? Sur la piste. Point accordé !", true);
      await pause(moinsDAnimations() ? 1200 : 2600);
      return;
    }

    lever(choisi, true);
    await pause(550);
    if (choisi === avecBalle) {
      points++;
      marquerManche(n, "gagnee");
      eclats(choisi.el);
      const [t, r] = au(BRAVO);
      await dire(t, r);
    } else {
      marquerManche(n, "perdue");
      await pause(250);
      lever(avecBalle, true);
      const [t, r] = au(RATE);
      await dire(t, r.replace("{ou}", NOMS[avecBalle.slot]));
    }
    await pause(500);
  };

  // ----- Le bilan -----
  const finir = () => {
    const m = MENTIONS[Math.max(0, Math.min(points - 1, 2))];
    score.textContent = `Score : ${points} sur 3`;
    mention.textContent = m.mention;
    commentaire.textContent = typo(m.texte);
    bilan.hidden = false;
    mention.focus({ preventScroll: true });
    mention.scrollIntoView({ block: "nearest", behavior: moinsDAnimations() ? "auto" : "smooth" });
    marquerDecouverte(SLUG);
    compter(`cabinet-${SLUG}-fini`);
  };

  // ----- Le déroulé -----
  let enCours = false;
  const partie = async () => {
    if (enCours) return;
    enCours = true;
    action.hidden = true;
    bilan.hidden = true;
    statut.textContent = "";
    points = 0;
    nettoyerDisco();
    puces.forEach((p) => p.classList.remove("gob__manche--gagnee", "gob__manche--perdue", "gob__manche--active"));
    racine.focus({ preventScroll: true });
    compter(`cabinet-${SLUG}-partie`);

    for (let n = 0; n < MANCHES.length; n++) {
      await jouerManche(n);
      if (n < MANCHES.length - 1) {
        action.textContent = n === 0 ? "Manche 2 : plus vite" : "Manche 3 : la finale";
        action.hidden = false;
        action.focus({ preventScroll: true });
        await new Promise<void>((ok) => action.addEventListener("click", () => ok(), { once: true }));
        action.hidden = true;
      }
    }
    puces.forEach((p) => p.classList.remove("gob__manche--active"));
    finir();
    enCours = false;
  };

  action.addEventListener("click", () => {
    if (!enCours) void partie();
  });
  q("[data-rejouer]").addEventListener("click", () => {
    nettoyerDisco();
    balle.hidden = false;
    void partie();
  });

  // ----- Défier un ami -----
  q("[data-partager]").addEventListener("click", async () => {
    const url = location.origin + location.pathname;
    const message = `J'ai trouvé la balle ${points} fois sur 3 au jeu des gobelets des Ragondins Farfelus. Le bonimenteur triche… Tu feras mieux ?`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "Le jeu des gobelets", text: message, url });
        compter(`cabinet-${SLUG}-partage`);
        return;
      }
    } catch (e) {
      if ((e as DOMException).name === "AbortError") return;
    }
    try {
      await navigator.clipboard.writeText(`${message} ${url}`);
      statut.textContent = "Défi copié : collez-le à qui vous voulez.";
    } catch {
      statut.textContent = `Votre défi : ${message} ${url}`;
    }
    compter(`cabinet-${SLUG}-partage`);
  });

}
