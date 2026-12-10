// La platine enchantée : une boîte à rythmes en WebAudio. Tous les sons sont
// fabriqués en direct par le navigateur (aucun enregistrement, aucun droit).
// Le morceau se partage dans l'adresse (#m=…) : rien n'est envoyé.

import { compter, decouvertes, marquerDecouverte, moinsDAnimations } from "./cabinet";

export const PISTES = [
  { id: "kick", nom: "Grosse caisse", couleur: "#ffa0cb" },
  { id: "snare", nom: "Caisse claire", couleur: "#fbeec4" },
  { id: "hat", nom: "Charleston", couleur: "#7fe0c4" },
  { id: "clap", nom: "Clap", couleur: "#c4a0ff" },
  { id: "bass", nom: "Basse", couleur: "#e0b25c" },
  { id: "melo", nom: "Mélodie", couleur: "#ff6fb5" },
] as const;

type Accord = { basse: number; notes: [number, number, number, number] };

export interface Kit {
  jour: string;
  nom: string;
  style: string;
  tempo: number;
  /** Quatre accords (un par temps de la mesure) */
  accords: [Accord, Accord, Accord, Accord];
  /** Quelle note de l'accord joue la mélodie à chaque pas */
  contour: number[];
  /** Le motif de départ, une ligne par piste */
  motif: string[];
}

export const KITS: Kit[] = [
  {
    jour: "Vendredi",
    nom: "L'éveil",
    style: "électro",
    tempo: 124,
    accords: [
      { basse: 45, notes: [69, 72, 76, 81] },
      { basse: 41, notes: [65, 69, 72, 77] },
      { basse: 48, notes: [67, 72, 76, 79] },
      { basse: 43, notes: [67, 71, 74, 79] },
    ],
    contour: [0, 2, 1, 3, 2, 0, 3, 1, 0, 2, 1, 3, 3, 2, 1, 0],
    motif: [
      "x...x...x...x...",
      "..............x.",
      "..x...x...x...x.",
      "....x.......x...",
      "..xx..x...xx..x.",
      "x..x..x...x..x..",
    ],
  },
  {
    jour: "Samedi",
    nom: "La grande nuit",
    style: "rock",
    tempo: 132,
    accords: [
      { basse: 40, notes: [64, 67, 71, 76] },
      { basse: 48, notes: [64, 67, 72, 76] },
      { basse: 43, notes: [62, 67, 71, 74] },
      { basse: 50, notes: [62, 66, 69, 74] },
    ],
    contour: [3, 3, 2, 1, 3, 3, 2, 0, 3, 3, 2, 1, 0, 1, 2, 3],
    motif: [
      "x.......x.x.....",
      "....x.......x...",
      "x.x.x.x.x.x.x.x.",
      "................",
      "x.x.x.x.x.x.x.x.",
      "x..x..x.x..x..x.",
    ],
  },
  {
    jour: "Dimanche",
    nom: "Le grand final",
    style: "pop",
    tempo: 110,
    accords: [
      { basse: 48, notes: [72, 76, 79, 84] },
      { basse: 43, notes: [71, 74, 79, 83] },
      { basse: 45, notes: [72, 76, 81, 84] },
      { basse: 41, notes: [72, 77, 81, 84] },
    ],
    contour: [0, 1, 2, 1, 0, 1, 2, 3, 2, 1, 0, 1, 2, 3, 2, 1],
    motif: [
      "x.....x.x.......",
      "....x.......x...",
      "x.x.x.x.x.x.x.xx",
      "....x.......x...",
      "x..x..x.x..x..x.",
      "x.x...x.x.x...xx",
    ],
  },
];

const NB_PAS = 16;
const SLUG = "platine";
const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

// ======================================================================
// Le moteur sonore
// ======================================================================

type Moteur = ReturnType<typeof creerMoteur>;

function creerMoteur() {
  // Safari : jouer même si le téléphone est en mode silencieux
  const session = (navigator as unknown as { audioSession?: { type: string } }).audioSession;
  if (session) {
    try {
      session.type = "playback";
    } catch {
      /* tant pis */
    }
  }
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new Ctx({ latencyHint: "interactive" });

  const compresseur = ctx.createDynamicsCompressor();
  compresseur.threshold.value = -14;
  compresseur.knee.value = 8;
  compresseur.ratio.value = 6;
  compresseur.attack.value = 0.004;
  compresseur.release.value = 0.2;
  const volume = ctx.createGain();
  volume.gain.value = 0.85;
  const bus = ctx.createGain();
  bus.gain.value = 0.8;
  bus.connect(compresseur).connect(volume).connect(ctx.destination);

  // Écho (pour la mélodie)
  const echo = ctx.createDelay(2);
  const retour = ctx.createGain();
  retour.gain.value = 0.32;
  const filtreEcho = ctx.createBiquadFilter();
  filtreEcho.type = "lowpass";
  filtreEcho.frequency.value = 2400;
  const sortieEcho = ctx.createGain();
  sortieEcho.gain.value = 0.35;
  echo.connect(filtreEcho).connect(retour).connect(echo);
  filtreEcho.connect(sortieEcho).connect(bus);

  // Bruit blanc (caisse claire, charleston, clap)
  const bruit = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const d = bruit.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;

  // Distorsion douce (basse rock)
  const courbe = new Float32Array(1024);
  for (let i = 0; i < courbe.length; i++) {
    const x = (i / (courbe.length - 1)) * 2 - 1;
    courbe[i] = Math.tanh(3 * x);
  }

  const env = (g: GainNode, t: number, max: number, fin: number, attaque = 0.004) => {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(max, t + attaque);
    g.gain.exponentialRampToValueAtTime(0.0001, t + fin);
  };

  const source = (t: number, duree: number) => {
    const s = ctx.createBufferSource();
    s.buffer = bruit;
    s.start(t, Math.random() * 0.5);
    s.stop(t + duree);
    return s;
  };

  const filtre = (type: BiquadFilterType, freq: number, q = 0.7) => {
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    return f;
  };

  const sons = {
    kick(t: number, kit: number) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(kit === 1 ? 135 : 165, t);
      o.frequency.exponentialRampToValueAtTime(kit === 1 ? 52 : 44, t + 0.12);
      env(g, t, 1, kit === 0 ? 0.5 : 0.36, 0.003);
      o.connect(g).connect(bus);
      o.start(t);
      o.stop(t + 0.6);
      // Petit clic d'attaque, pour l'entendre aussi sur un téléphone
      const c = ctx.createGain();
      env(c, t, 0.22, 0.02, 0.001);
      source(t, 0.03).connect(filtre("highpass", 3500)).connect(c).connect(bus);
    },
    snare(t: number, kit: number) {
      const g = ctx.createGain();
      env(g, t, kit === 1 ? 0.6 : 0.45, kit === 1 ? 0.26 : 0.18, 0.002);
      source(t, 0.3).connect(filtre("highpass", kit === 1 ? 900 : 1300)).connect(g).connect(bus);
      const o = ctx.createOscillator();
      const go = ctx.createGain();
      o.type = "triangle";
      o.frequency.setValueAtTime(190, t);
      o.frequency.exponentialRampToValueAtTime(150, t + 0.08);
      env(go, t, 0.4, 0.1, 0.002);
      o.connect(go).connect(bus);
      o.start(t);
      o.stop(t + 0.15);
    },
    hat(t: number, kit: number, pas: number) {
      const g = ctx.createGain();
      const ouvert = kit === 2 && pas % 4 === 2;
      env(g, t, ouvert ? 0.2 : 0.24, ouvert ? 0.16 : kit === 1 ? 0.06 : 0.045, 0.001);
      source(t, 0.2).connect(filtre("highpass", 7200)).connect(filtre("peaking", 10000, 1)).connect(g).connect(bus);
    },
    clap(t: number) {
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      [0, 0.011, 0.022].forEach((dt) => {
        g.gain.setValueAtTime(0.6, t + dt);
        g.gain.exponentialRampToValueAtTime(0.08, t + dt + 0.009);
      });
      g.gain.setValueAtTime(0.45, t + 0.033);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      source(t, 0.3).connect(filtre("bandpass", 1500, 1.1)).connect(g).connect(bus);
    },
    bass(t: number, kit: number, midi: number, duree: number) {
      const g = ctx.createGain();
      if (kit === 0) {
        const o = ctx.createOscillator();
        o.type = "sawtooth";
        o.frequency.value = hz(midi);
        const f = filtre("lowpass", 2200, 8);
        f.frequency.setValueAtTime(2400, t);
        f.frequency.exponentialRampToValueAtTime(280, t + 0.16);
        env(g, t, 0.3, Math.min(0.32, duree * 1.6));
        o.connect(f).connect(g).connect(bus);
        o.start(t);
        o.stop(t + 0.4);
      } else if (kit === 1) {
        const f = filtre("lowpass", 1600, 1);
        const disto = ctx.createWaveShaper();
        disto.curve = courbe;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.14, t + 0.006);
        g.gain.setValueAtTime(0.14, t + duree * 0.85);
        g.gain.exponentialRampToValueAtTime(0.0001, t + duree * 1.1);
        disto.connect(f).connect(g).connect(bus);
        for (const [type, cents] of [["sawtooth", -8], ["square", 8]] as const) {
          const o = ctx.createOscillator();
          o.type = type;
          o.frequency.value = hz(midi);
          o.detune.value = cents;
          o.connect(disto);
          o.start(t);
          o.stop(t + duree * 1.2);
        }
      } else {
        for (const [type, mult, vol] of [["triangle", 1, 0.5], ["sine", 2, 0.16]] as const) {
          const o = ctx.createOscillator();
          const go = ctx.createGain();
          o.type = type;
          o.frequency.value = hz(midi) * mult;
          env(go, t, vol, 0.34);
          o.connect(go).connect(bus);
          o.start(t);
          o.stop(t + 0.4);
        }
      }
    },
    melo(t: number, kit: number, midi: number) {
      const g = ctx.createGain();
      const envoi = ctx.createGain();
      g.connect(bus);
      g.connect(envoi).connect(echo);
      if (kit === 0) {
        envoi.gain.value = 0.9;
        const o = ctx.createOscillator();
        o.type = "square";
        o.frequency.value = hz(midi);
        const f = filtre("lowpass", 3200, 2);
        f.frequency.setValueAtTime(4200, t);
        f.frequency.exponentialRampToValueAtTime(900, t + 0.22);
        env(g, t, 0.1, 0.28);
        o.connect(f).connect(g);
        o.start(t);
        o.stop(t + 0.32);
      } else if (kit === 1) {
        envoi.gain.value = 0.45;
        const f = filtre("lowpass", 2600, 2);
        env(g, t, 0.08, 0.42, 0.01);
        f.connect(g);
        for (const cents of [-10, 10]) {
          const o = ctx.createOscillator();
          o.type = "sawtooth";
          o.frequency.value = hz(midi);
          o.detune.value = cents;
          o.connect(f);
          o.start(t);
          o.stop(t + 0.45);
        }
      } else {
        envoi.gain.value = 0.7;
        env(g, t, 0.16, 0.75, 0.003);
        for (const [mult, vol, fin] of [[1, 1, 0.75], [2.01, 0.45, 0.25], [3, 0.18, 0.12]] as const) {
          const o = ctx.createOscillator();
          const go = ctx.createGain();
          o.type = "sine";
          o.frequency.value = hz(midi) * mult;
          go.gain.setValueAtTime(vol, t);
          go.gain.exponentialRampToValueAtTime(0.001, t + fin);
          o.connect(go).connect(g);
          o.start(t);
          o.stop(t + 0.8);
        }
      }
    },
  };

  return {
    ctx,
    reglerEcho(dureePas: number) {
      echo.delayTime.setTargetAtTime(Math.min(1.9, dureePas * 3), ctx.currentTime, 0.05);
    },
    jouer(piste: number, t: number, kit: number, pas: number, dureePas: number) {
      const k = KITS[kit];
      const accord = k.accords[Math.floor(pas / 4)];
      switch (PISTES[piste].id) {
        case "kick":
          return sons.kick(t, kit);
        case "snare":
          return sons.snare(t, kit);
        case "hat":
          return sons.hat(t, kit, pas);
        case "clap":
          return sons.clap(t);
        case "bass": {
          let note = accord.basse;
          if (kit === 0 && pas % 2 === 1) note += 12;
          if (kit === 2 && pas % 8 === 6) note += 7;
          return sons.bass(t, kit, note, dureePas);
        }
        case "melo":
          return sons.melo(t, kit, accord.notes[k.contour[pas]]);
      }
    },
  };
}

// ======================================================================
// L'interface
// ======================================================================

const versGrille = (motif: string[]) => motif.map((ligne) => [...ligne].map((c) => c === "x"));

function encoder(grille: boolean[][], kit: number, tempo: number) {
  const hex = grille
    .map((ligne) => ligne.reduce((n, on, i) => (on ? n | (1 << (NB_PAS - 1 - i)) : n), 0).toString(16).padStart(4, "0"))
    .join("");
  return `m=${kit}.${tempo}.${hex}`;
}

function decoder(hash: string) {
  const m = /^#?m=([0-2])\.(\d{2,3})\.([0-9a-f]{24})$/i.exec(hash);
  if (!m) return null;
  const kit = Number(m[1]);
  const tempo = Math.min(160, Math.max(80, Number(m[2])));
  const grille = PISTES.map((_, p) => {
    const n = parseInt(m[3].slice(p * 4, p * 4 + 4), 16);
    return Array.from({ length: NB_PAS }, (_, i) => Boolean(n & (1 << (NB_PAS - 1 - i))));
  });
  return { kit, tempo, grille };
}

/** Un motif au hasard, mais qui sonne bien (selon le style du soir). */
function surprise(kit: number): boolean[][] {
  const tirage = (p: number) => Math.random() < p;
  const g = PISTES.map((piste) =>
    Array.from({ length: NB_PAS }, (_, i) => {
      switch (piste.id) {
        case "kick":
          if (kit === 0) return i % 4 === 0 || (i % 2 === 0 && tirage(0.1));
          return i === 0 || i === 8 || (i % 2 === 0 && tirage(0.3));
        case "snare":
          return i === 4 || i === 12 ? kit !== 0 || tirage(0.3) : tirage(i % 2 ? 0.05 : 0.08);
        case "hat":
          return kit === 0 ? (i % 4 === 2 ? tirage(0.95) : tirage(0.3)) : i % 2 === 0 ? tirage(0.9) : tirage(0.25);
        case "clap":
          return i === 4 || i === 12 ? tirage(kit === 1 ? 0.2 : 0.9) : tirage(0.04);
        case "bass":
          return i % 2 === 0 ? tirage(0.55) : tirage(0.22);
        default:
          return i % 2 === 0 ? tirage(0.5) : tirage(0.18);
      }
    }),
  );
  g[0][0] = true;
  if (!g[4].some(Boolean)) g[4][0] = true;
  if (!g[5].some(Boolean)) g[5][2] = true;
  return g;
}

export function demarrerPlatine() {
  const racine = document.querySelector<HTMLElement>("[data-platine]");
  if (!racine) return;
  const $ = <T extends Element = HTMLElement>(sel: string) => racine.querySelector<T>(sel)!;

  const pads = PISTES.map((_, p) => [...racine.querySelectorAll<HTMLButtonElement>(`[data-piste="${p}"] .pas`)]);
  const noms = [...racine.querySelectorAll<HTMLElement>(".piste__nom")];
  const boutonsKit = [...racine.querySelectorAll<HTMLButtonElement>("[data-kit]")];
  const lecture = $<HTMLButtonElement>("[data-lecture]");
  const texteLecture = $("[data-lecture-texte]");
  const curseur = $<HTMLInputElement>("[data-tempo]");
  const sortieTempo = $<HTMLOutputElement>("[data-tempo-valeur]");
  const message = $("[data-message]");
  const deck = $("[data-deck]");
  const nuee = $("[data-notes]");
  const halo = racine.querySelector<SVGElement>(".gramophone__halo");
  const pavillon = racine.querySelector<SVGElement>(".gramophone__pavillon");

  let grille = versGrille(KITS[0].motif);
  let kit = 0;
  let tempo = KITS[0].tempo;
  let moteur: Moteur | null = null;
  let joue = false;
  let pas = 0;
  let prochain = 0;
  let minuterie = 0;
  let image = 0;
  let pasJoues = 0;
  let decouvert = false;
  let colonne = -1;
  const file: { pas: number; t: number }[] = [];
  let focus = { p: 0, i: 0 };

  const dureePas = () => 60 / tempo / 4;

  const dire = (texte: string) => {
    message.textContent = "";
    requestAnimationFrame(() => (message.textContent = texte));
  };

  // ---------- Affichage de la grille ----------
  const majPad = (p: number, i: number) => {
    const b = pads[p][i];
    b.setAttribute("aria-pressed", String(grille[p][i]));
  };
  const majGrille = () => PISTES.forEach((_, p) => grille[p].forEach((_, i) => majPad(p, i)));

  const majKit = () => {
    boutonsKit.forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.kit) === kit)));
    racine.dataset.kit = String(kit);
  };

  const majTempo = () => {
    curseur.value = String(tempo);
    sortieTempo.textContent = `${tempo} BPM`;
    moteur?.reglerEcho(dureePas());
  };

  const charger = (g: boolean[][], k: number, t: number) => {
    grille = g;
    kit = k;
    tempo = t;
    majGrille();
    majKit();
    majTempo();
  };

  // ---------- Navigation au clavier dans la grille (une seule tabulation) ----------
  const placerFocus = (p: number, i: number, deplacer = true) => {
    pads[focus.p][focus.i].tabIndex = -1;
    focus = { p, i };
    pads[p][i].tabIndex = 0;
    if (deplacer) pads[p][i].focus();
  };

  pads.forEach((ligne, p) =>
    ligne.forEach((b, i) => {
      b.addEventListener("click", () => {
        grille[p][i] = !grille[p][i];
        majPad(p, i);
        placerFocus(p, i, false);
        if (grille[p][i]) apercu(p, i);
      });
      b.addEventListener("keydown", (e) => {
        const dep: Record<string, [number, number]> = {
          ArrowRight: [0, 1],
          ArrowLeft: [0, -1],
          ArrowDown: [1, 0],
          ArrowUp: [-1, 0],
        };
        if (e.key in dep) {
          e.preventDefault();
          const [dp, di] = dep[e.key];
          placerFocus((p + dp + PISTES.length) % PISTES.length, (i + di + NB_PAS) % NB_PAS);
        } else if (e.key === "Home") {
          e.preventDefault();
          placerFocus(p, 0);
        } else if (e.key === "End") {
          e.preventDefault();
          placerFocus(p, NB_PAS - 1);
        }
      });
    }),
  );

  // ---------- Son ----------
  const reveiller = async () => {
    if (!moteur) {
      try {
        moteur = creerMoteur();
        moteur.reglerEcho(dureePas());
      } catch {
        dire("Votre navigateur ne peut pas jouer de son ici, désolé.");
        return null;
      }
    }
    if (moteur.ctx.state !== "running") await moteur.ctx.resume().catch(() => {});
    return moteur;
  };

  /** Entendre une case qu'on vient d'allumer */
  const apercu = async (p: number, i: number) => {
    if (joue) return;
    const m = await reveiller();
    if (!m) return;
    m.jouer(p, m.ctx.currentTime + 0.01, kit, i, dureePas());
  };

  const planifier = () => {
    if (!moteur) return;
    while (prochain < moteur.ctx.currentTime + 0.12) {
      grille.forEach((ligne, p) => {
        if (ligne[pas]) moteur!.jouer(p, prochain, kit, pas, dureePas());
      });
      file.push({ pas, t: prochain });
      prochain += dureePas();
      pas = (pas + 1) % NB_PAS;
    }
  };

  const allumerColonne = (n: number) => {
    if (colonne >= 0) pads.forEach((ligne) => ligne[colonne].classList.remove("actif"));
    colonne = n;
    if (n >= 0) pads.forEach((ligne) => ligne[n].classList.add("actif"));
  };

  const animer = () => {
    if (!moteur || !joue) return;
    const maintenant = moteur.ctx.currentTime;
    while (file.length && file[0].t <= maintenant) {
      const { pas: n } = file.shift()!;
      allumerColonne(n);
      grille.forEach((ligne, p) => {
        if (!ligne[n]) return;
        if (!moinsDAnimations()) {
          pads[p][n].animate([{ transform: "scale(1.18)", filter: "brightness(1.7)" }, { transform: "scale(1)", filter: "none" }], {
            duration: 220,
            easing: "ease-out",
          });
          noms[p]?.animate([{ color: "#fff", textShadow: `0 0 12px ${PISTES[p].couleur}` }, { color: "", textShadow: "none" }], {
            duration: 320,
            easing: "ease-out",
          });
        }
      });
      if (!moinsDAnimations()) {
        if (grille[0][n]) {
          halo?.animate([{ opacity: 1, transform: "scale(1.05)" }, { opacity: 0.75, transform: "scale(1)" }], { duration: 260, easing: "ease-out" });
          pavillon?.animate([{ transform: "scale(1.04)" }, { transform: "scale(1)" }], { duration: 200, easing: "ease-out" });
        }
        if (grille[5][n]) envolerNote();
      }
      pasJoues++;
      if (!decouvert && pasJoues >= NB_PAS * 2) {
        decouvert = true;
        marquerDecouverte(SLUG);
        annoncerDecouverte();
      }
    }
    image = requestAnimationFrame(animer);
  };

  const envolerNote = () => {
    if (nuee.childElementCount > 10) return;
    const note = document.createElement("span");
    note.className = "note-volante";
    note.style.setProperty("--dx", `${Math.round((Math.random() - 0.3) * 90)}px`);
    note.style.setProperty("--r", `${Math.round((Math.random() - 0.5) * 50)}deg`);
    note.style.setProperty("--c", Math.random() < 0.5 ? "#ffa0cb" : "#fbeec4");
    note.innerHTML =
      Math.random() < 0.5
        ? '<svg viewBox="0 0 24 24"><path d="M9 3v12.3A3.5 3.5 0 1 0 11 18V7l8-2v8.3A3.5 3.5 0 1 0 21 16V1z"/></svg>'
        : '<svg viewBox="0 0 24 24"><path d="M10 2v13.3A3.6 3.6 0 1 0 12 18V6.5c3 .3 5 2 6 4.5 0-5-4-7.5-8-9z"/></svg>';
    nuee.append(note);
    note.addEventListener("animationend", () => note.remove());
  };

  const demarrer = async () => {
    const m = await reveiller();
    if (!m) return;
    joue = true;
    pas = 0;
    file.length = 0;
    prochain = m.ctx.currentTime + 0.06;
    planifier();
    minuterie = window.setInterval(planifier, 25);
    image = requestAnimationFrame(animer);
    racine.classList.add("platine--joue");
    lecture.setAttribute("aria-pressed", "true");
    texteLecture.textContent = "Pause";
    compter("platine-lecture");
  };

  const arreter = () => {
    joue = false;
    clearInterval(minuterie);
    cancelAnimationFrame(image);
    file.length = 0;
    allumerColonne(-1);
    racine.classList.remove("platine--joue");
    lecture.setAttribute("aria-pressed", "false");
    texteLecture.textContent = "Lecture";
  };

  lecture.addEventListener("click", () => (joue ? arreter() : demarrer()));
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && joue) arreter();
  });
  window.addEventListener("pagehide", () => joue && arreter());

  curseur.addEventListener("input", () => {
    tempo = Number(curseur.value);
    majTempo();
  });

  boutonsKit.forEach((b) =>
    b.addEventListener("click", () => {
      const k = Number(b.dataset.kit);
      charger(versGrille(KITS[k].motif), k, KITS[k].tempo);
      dire(`${KITS[k].jour} · ${KITS[k].nom} : le motif ${KITS[k].style} est chargé.`);
      if (!joue) demarrer();
    }),
  );

  $("[data-surprise]").addEventListener("click", () => {
    grille = surprise(kit);
    majGrille();
    dire("Surprise ! Un nouveau motif est apparu.");
    if (!joue) demarrer();
  });

  $("[data-effacer]").addEventListener("click", () => {
    grille = PISTES.map(() => Array(NB_PAS).fill(false));
    majGrille();
    dire("La platine est vide : à vous de jouer.");
  });

  $("[data-partager]").addEventListener("click", async () => {
    const url = `${location.origin}${location.pathname}#${encoder(grille, kit, tempo)}`;
    const texte = "Écoute le morceau que j'ai composé sur la platine enchantée des Ragondins Farfelus !";
    compter("platine-partage");
    if (navigator.share) {
      try {
        await navigator.share({ title: "La platine enchantée", text: texte, url });
        return;
      } catch (e) {
        if ((e as DOMException).name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      dire("Lien copié : il contient votre morceau. Envoyez-le à qui vous voulez !");
    } catch {
      history.replaceState(null, "", url);
      dire("Copiez l'adresse de la page : elle contient votre morceau.");
    }
  });

  const annoncerDecouverte = () => {
    const zone = $("[data-decouverte]");
    const lien = document.createElement("a");
    lien.href = "/cabinet/";
    lien.textContent = "Retour au cabinet";
    zone.replaceChildren(`✦ Curiosité découverte : ${decouvertes().length} sur 6 · `, lien);
  };

  // ---------- Départ : morceau partagé ou vendredi ----------
  const partage = decoder(location.hash);
  if (partage) {
    charger(partage.grille, partage.kit, partage.tempo);
    $("[data-ami]").hidden = false;
  } else {
    charger(grille, 0, KITS[0].tempo);
  }
  placerFocus(0, 0, false);
  deck.addEventListener("click", () => (joue ? arreter() : demarrer()));
}
