// La platine enchantée : une boîte à rythmes en WebAudio. Tous les sons sont
// fabriqués en direct par le navigateur (aucun enregistrement, aucun droit) :
// cordes pincées (Karplus-Strong) pour les guitares et les basses, piano en
// synthèse additive, batterie acoustique recréée, réverbération de pièce.
// Le vendredi reste électro (synthés). La grille d'accords change à chaque
// mesure (quatre mesures). Le morceau se partage dans l'adresse (#m=…) : rien
// n'est envoyé.

import { compter, marquerDecouverte, moinsDAnimations } from "./cabinet";

/** Les six pistes. Leur nom (et leur son) change avec le style du soir : voir `Kit.pistes`. */
export const PISTES = [
  { id: "kick", couleur: "#ffa0cb" },
  { id: "snare", couleur: "#fbeec4" },
  { id: "hat", couleur: "#7fe0c4" },
  { id: "extra", couleur: "#c4a0ff" },
  { id: "bass", couleur: "#e0b25c" },
  { id: "melo", couleur: "#ff6fb5" },
] as const;

type Accord = {
  /** Note de basse (MIDI) */
  basse: number;
  /** Notes de la mélodie (synthé ou piano) */
  notes: [number, number, number, number];
  /** Les cordes jouées à la guitare (accord de puissance en rock, accord ouvert en pop) */
  guitare: number[];
};

export interface Kit {
  jour: string;
  nom: string;
  style: string;
  tempo: number;
  /** Le nom des six pistes */
  pistes: [string, string, string, string, string, string];
  /** Les instruments, en quelques mots (annoncés au changement de soir) */
  ambiance: string;
  /** La grille d'accords : un accord par mesure, le motif tourne sur quatre mesures */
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
    pistes: ["Grosse caisse", "Caisse claire", "Charleston", "Clap", "Basse", "Synthé"],
    ambiance: "boîte à rythmes, basse et synthé",
    // la m, fa, do, sol
    accords: [
      { basse: 45, notes: [69, 72, 76, 81], guitare: [] },
      { basse: 41, notes: [65, 69, 72, 77], guitare: [] },
      { basse: 48, notes: [67, 72, 76, 79], guitare: [] },
      { basse: 43, notes: [67, 71, 74, 79], guitare: [] },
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
    tempo: 128,
    pistes: ["Grosse caisse", "Caisse claire", "Charleston", "Cymbale", "Basse", "Guitare"],
    ambiance: "guitares saturées, basse et batterie",
    // mi, do, sol, ré (accords de puissance)
    accords: [
      { basse: 40, notes: [64, 67, 71, 76], guitare: [40, 47, 52] },
      { basse: 48, notes: [64, 67, 72, 76], guitare: [48, 55, 60] },
      { basse: 43, notes: [62, 67, 71, 74], guitare: [43, 50, 55] },
      { basse: 50, notes: [62, 66, 69, 74], guitare: [50, 57, 62] },
    ],
    contour: [3, 3, 2, 1, 3, 3, 2, 0, 3, 3, 2, 1, 0, 1, 2, 3],
    motif: [
      "x.......x.x.....",
      "....x.......x...",
      "x.x.x.x.x.x.x.x.",
      "x...............",
      "x.x.x.x.x.x.x.x.",
      "x..x..x.x..x..x.",
    ],
  },
  {
    jour: "Dimanche",
    nom: "Le grand final",
    style: "pop",
    tempo: 104,
    pistes: ["Grosse caisse", "Claps", "Charleston", "Guitare", "Basse", "Piano"],
    ambiance: "piano, guitare claire, basse et batterie",
    // do, sol, la mineur, fa (I–V–vi–IV)
    accords: [
      { basse: 48, notes: [72, 76, 79, 84], guitare: [48, 52, 55, 60, 64] },
      { basse: 43, notes: [71, 74, 79, 83], guitare: [43, 47, 50, 55, 59, 67] },
      { basse: 45, notes: [72, 76, 81, 84], guitare: [45, 52, 57, 60, 64] },
      { basse: 41, notes: [72, 77, 81, 84], guitare: [41, 48, 53, 57, 60, 65] },
    ],
    contour: [0, 1, 2, 1, 0, 1, 2, 3, 2, 1, 0, 1, 2, 3, 2, 1],
    motif: [
      "x.....x.x.......",
      "....x.......x...",
      "x.x.x.x.x.x.x.x.",
      "x.x.x.x.x.x.x.x.",
      "x.....x.x...x...",
      "x..x..x...x..x..",
    ],
  },
];

/** Le soir chargé à l'arrivée (le plus « vrais instruments ») */
export const KIT_DEPART = 2;

const NB_PAS = 16;
const SLUG = "platine";
const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

/** Ordre des cordes pour les arpèges de la guitare pop (pas 0 à 7 d'une demi-mesure) */
const ARPEGE = [0, 2, 3, 4, 1, 3, 4, 2];

// ======================================================================
// Les instruments, calculés une fois puis gardés (cordes et piano)
// ======================================================================

/** Taux d'échantillonnage des notes précalculées : assez pour des cordes, léger en mémoire */
const TAUX = 22050;

type Corde = {
  /** Amortissement des aigus à chaque aller-retour (0 = brillant, 0,5 = sourd) */
  amorti: number;
  /** Temps pour que la note s'éteigne (s) */
  tenue: number;
  /** Douceur de l'attaque (0 = médiator, 1 = pulpe du doigt) */
  douceur: number;
  /** Position du médiator sur la corde (0 à 0,5) */
  position: number;
};

/** Corde pincée (algorithme de Karplus-Strong, accordé finement par un filtre passe-tout). */
export function corde(d: Float32Array, sr: number, f: number, o: Corde) {
  const periode = sr / f;
  const b = o.amorti;
  const n = Math.max(2, Math.floor(periode - b - 0.1));
  const delta = periode - b - n;
  const c = (1 - delta) / (1 + delta);
  const ligne = new Float32Array(n);
  let doux = 0;
  for (let i = 0; i < n; i++) {
    doux += (1 - o.douceur) * (Math.random() * 2 - 1 - doux);
    ligne[i] = doux;
  }
  // Le médiator ne pince pas la corde en son milieu : on retire un écho de l'impulsion
  const m = Math.max(1, Math.round(n * o.position));
  const copie = ligne.slice();
  let moyenne = 0;
  for (let i = 0; i < n; i++) {
    ligne[i] = copie[i] - copie[(i - m + n) % n];
    moyenne += ligne[i];
  }
  moyenne /= n;
  let crete = 0;
  for (let i = 0; i < n; i++) {
    ligne[i] -= moyenne;
    crete = Math.max(crete, Math.abs(ligne[i]));
  }
  const echelle = 1 / (crete || 1);
  for (let i = 0; i < n; i++) ligne[i] *= echelle;

  const rho = Math.pow(0.001, 1 / (f * o.tenue));
  let avant = 0;
  let apEntree = 0;
  let apSortie = 0;
  for (let t = 0, i = 0; t < d.length; t++) {
    const y = ligne[i];
    d[t] = y;
    const filtre = (1 - b) * y + b * avant;
    avant = y;
    const ap = c * filtre + apEntree - c * apSortie;
    apEntree = filtre;
    apSortie = ap;
    ligne[i] = ap * rho;
    if (++i === n) i = 0;
  }
  // Pas de clic au départ
  for (let t = 0; t < 24 && t < d.length; t++) d[t] *= t / 24;
}

/** Piano : harmoniques légèrement inharmoniques, deux cordes par note, marteau et double extinction. */
export function piano(d: Float32Array, sr: number, f: number) {
  const k = Math.max(1, Math.min(12, Math.floor(6500 / f)));
  const inharmonie = 0.00018 * Math.sqrt(f / 261.6);
  const longue = 2.6 * Math.pow(261.6 / f, 0.45);
  for (let h = 1; h <= k; h++) {
    const fh = h * f * Math.sqrt(1 + inharmonie * h * h);
    if (fh > sr * 0.45) break;
    const amplitude = (h === 1 ? 1 : 0.85 / Math.pow(h, 1.15)) * Math.exp(-0.1 * (h - 1)) * 0.5;
    const courte = 0.22 / Math.sqrt(h);
    const tardive = longue / Math.pow(h, 0.7);
    for (const desaccord of [-0.0004, 0.0004]) {
      const w = (2 * Math.PI * fh * (1 + desaccord)) / sr;
      const cw = Math.cos(w);
      const sw = Math.sin(w);
      const phase = Math.random() * Math.PI * 2;
      let x = Math.cos(phase);
      let y = Math.sin(phase);
      let e1 = amplitude * 0.6;
      let e2 = amplitude * 0.4;
      const d1 = Math.exp(-1 / (sr * courte));
      const d2 = Math.exp(-1 / (sr * tardive));
      for (let t = 0; t < d.length; t++) {
        d[t] += (e1 + e2) * y;
        const nx = x * cw - y * sw;
        y = x * sw + y * cw;
        x = nx;
        e1 *= d1;
        e2 *= d2;
      }
    }
  }
  // Le marteau : une attaque franche et un petit choc feutré
  const attaque = Math.round(sr * 0.002);
  let choc = 0;
  for (let t = 0; t < d.length; t++) {
    if (t < attaque) d[t] *= t / attaque;
    if (t < sr * 0.03) {
      choc += 0.25 * (Math.random() * 2 - 1 - choc);
      d[t] += choc * 0.12 * Math.exp(-t / (sr * 0.006));
    }
  }
  let crete = 0;
  for (let t = 0; t < d.length; t++) crete = Math.max(crete, Math.abs(d[t]));
  const echelle = 0.9 / (crete || 1);
  for (let t = 0; t < d.length; t++) d[t] *= echelle;
}

/** Les réglages de chaque corde */
export const CORDES: Record<string, Corde & { duree: number }> = {
  // guitare électrique saturée : brillante et longue
  sature: { amorti: 0.22, tenue: 5, douceur: 0.05, position: 0.13, duree: 2.4 },
  // guitare claire (pop)
  claire: { amorti: 0.3, tenue: 3.2, douceur: 0.15, position: 0.18, duree: 2.4 },
  // basse au médiator (rock)
  mediator: { amorti: 0.42, tenue: 2.2, douceur: 0.2, position: 0.2, duree: 1.6 },
  // basse aux doigts, ronde (pop)
  doigts: { amorti: 0.5, tenue: 1.8, douceur: 0.85, position: 0.3, duree: 1.6 },
};

type TypeCorde = keyof typeof CORDES;

/**
 * Les notes calculées en avance (pendant que la page se repose, avant même le
 * premier « Lecture ») : le moteur les reprend ensuite sans rien recalculer.
 */
const brutes = new Map<string, Float32Array>();
const calculer = (cle: string, duree: number, remplir: (d: Float32Array, sr: number) => void) => {
  let d = brutes.get(cle);
  if (!d) {
    d = new Float32Array(Math.ceil(duree * TAUX));
    remplir(d, TAUX);
    brutes.set(cle, d);
  }
  return d;
};
const cleCorde = (type: TypeCorde, midi: number, variante = 0) => `${type}${variante}:${midi}`;
const donneesCorde = (type: TypeCorde, midi: number, variante = 0) =>
  calculer(cleCorde(type, midi, variante), CORDES[type].duree, (d, sr) => corde(d, sr, hz(midi), CORDES[type]));
const donneesPiano = (midi: number) => calculer(`piano:${midi}`, 2.2, (d, sr) => piano(d, sr, hz(midi)));

/** Toutes les notes dont un soir a besoin */
function notesDuKit(kit: number): [string, () => Float32Array][] {
  const k = KITS[kit];
  const liste = new Map<string, () => Float32Array>();
  for (const a of k.accords) {
    if (kit === 1) {
      a.guitare.forEach((m) => [0, 1].forEach((v) => liste.set(cleCorde("sature", m, v), () => donneesCorde("sature", m, v))));
      liste.set(cleCorde("mediator", a.basse - 12), () => donneesCorde("mediator", a.basse - 12));
    } else if (kit === 2) {
      a.guitare.forEach((m) => liste.set(cleCorde("claire", m), () => donneesCorde("claire", m)));
      [0, 7].forEach((dm) => liste.set(cleCorde("doigts", a.basse - 12 + dm), () => donneesCorde("doigts", a.basse - 12 + dm)));
      [...k.contour.map((c) => a.notes[c]), a.basse + 12, a.notes[1] - 12].forEach((m) =>
        liste.set(`piano:${m}`, () => donneesPiano(m)),
      );
    }
  }
  return [...liste];
}

/** Calcule par petits morceaux (8 ms), sans bloquer la page */
function parMorceaux(travaux: (() => unknown)[]) {
  const suite = () => {
    const fin = performance.now() + 8;
    while (travaux.length && performance.now() < fin) travaux.shift()!();
    if (travaux.length) setTimeout(suite, 0);
  };
  suite();
}

/** Quand la page a fini ce qu'elle avait à faire */
const auRepos = (f: () => void) => {
  const w = window as unknown as { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => number };
  if (w.requestIdleCallback) w.requestIdleCallback(f, { timeout: 2000 });
  else setTimeout(f, 400);
};

/** Prépare les notes d'un soir avant que le moteur existe */
export const prechauffer = (kit: number) => parMorceaux(notesDuKit(kit).map(([, f]) => f));

// ======================================================================
// Le moteur sonore
// ======================================================================

type Moteur = ReturnType<typeof creerMoteur>;

/** Crée le moteur sonore (un contexte peut être fourni, par exemple pour un rendu hors ligne). */
export function creerMoteur(contexte?: BaseAudioContext) {
  let ctx = contexte as AudioContext;
  if (!ctx) {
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
    ctx = new Ctx({ latencyHint: "interactive" });
  }

  const compresseur = ctx.createDynamicsCompressor();
  compresseur.threshold.value = -16;
  compresseur.knee.value = 8;
  compresseur.ratio.value = 6;
  compresseur.attack.value = 0.004;
  compresseur.release.value = 0.2;
  const volume = ctx.createGain();
  volume.gain.value = 0.85;
  const bus = ctx.createGain();
  bus.gain.value = 0.8;
  bus.connect(compresseur).connect(volume).connect(ctx.destination);

  const filtre = (type: BiquadFilterType, freq: number, q = 0.7, gain = 0) => {
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    f.gain.value = gain;
    return f;
  };

  const panoramique = (pan: number) => {
    if (typeof ctx.createStereoPanner !== "function") return ctx.createGain();
    const p = ctx.createStereoPanner();
    p.pan.value = pan;
    return p;
  };

  // Écho (synthé du vendredi)
  const echo = ctx.createDelay(2);
  const retour = ctx.createGain();
  retour.gain.value = 0.32;
  const filtreEcho = filtre("lowpass", 2400);
  const sortieEcho = ctx.createGain();
  sortieEcho.gain.value = 0.35;
  echo.connect(filtreEcho).connect(retour).connect(echo);
  filtreEcho.connect(sortieEcho).connect(bus);

  // Réverbération de pièce (réponse impulsionnelle fabriquée : bruit qui s'éteint et s'assombrit)
  const salle = ctx.createConvolver();
  {
    const sr = ctx.sampleRate;
    const n = Math.floor(sr * 1.5);
    const ir = ctx.createBuffer(2, n, sr);
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c);
      let sombre = 0;
      for (let i = 0; i < n; i++) {
        const t = i / sr;
        const lissage = 0.25 + 0.7 * (t / 1.5);
        sombre += (1 - lissage) * (Math.random() * 2 - 1 - sombre);
        d[i] = sombre * Math.exp(-t * 4.6) * (t < 0.01 ? t / 0.01 : 1);
      }
    }
    salle.buffer = ir;
  }
  const sortieSalle = ctx.createGain();
  sortieSalle.gain.value = 0.55;
  salle.connect(sortieSalle).connect(bus);
  /** Une sortie (avec une part de réverbération) */
  const sortie = (reverb: number, pan = 0) => {
    const entree = ctx.createGain();
    const p = panoramique(pan);
    entree.connect(p).connect(bus);
    if (reverb > 0) {
      const envoi = ctx.createGain();
      envoi.gain.value = reverb;
      p.connect(envoi).connect(salle);
    }
    return entree;
  };

  // Bruit blanc (caisse claire, charleston, clap, cymbale)
  const bruit = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  {
    const d = bruit.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }

  // Métal (charleston et cymbale) : six ondes carrées non harmoniques
  const metal = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 2), ctx.sampleRate);
  {
    const d = metal.getChannelData(0);
    const freqs = [205.3, 304.4, 369.6, 522.7, 540, 800].map((f) => f * 1.7);
    for (let i = 0; i < d.length; i++) {
      let s = 0;
      for (const f of freqs) s += Math.sin((2 * Math.PI * f * i) / ctx.sampleRate) > 0 ? 1 : -1;
      d[i] = s / 6 + (Math.random() * 2 - 1) * 0.25;
    }
  }

  // Distorsion (basse électro et ampli de la guitare rock)
  const courbe = (force: number) => {
    const t = new Float32Array(2048);
    for (let i = 0; i < t.length; i++) {
      const x = (i / (t.length - 1)) * 2 - 1;
      // un peu asymétrique, comme un vrai ampli à lampes
      t[i] = Math.tanh(force * (x + 0.08)) - Math.tanh(force * 0.08);
    }
    return t;
  };
  const courbeDouce = courbe(3);

  // Les sorties de chaque instrument
  const sorties = {
    kick: sortie(0.06),
    snare: sortie(0.28),
    hat: sortie(0.1, 0.3),
    crash: sortie(0.25, -0.25),
    clap: sortie(0.22, 0),
    basse: sortie(0.04),
    claire: sortie(0.28, -0.35),
    piano: sortie(0.26, 0.22),
  };

  // La guitare claire : un peu de douceur dans les aigus
  const tonClair = filtre("lowpass", 5200, 0.6);
  tonClair.connect(filtre("highpass", 90)).connect(sorties.claire);

  // Deux guitares saturées, à gauche et à droite (comme une prise doublée en studio)
  const amplis = [-0.7, 0.7].map((pan) => {
    const entree = ctx.createGain();
    const disto = ctx.createWaveShaper();
    disto.curve = courbe(5);
    disto.oversample = "4x";
    const fin = ctx.createGain();
    fin.gain.value = 0.11;
    entree
      .connect(filtre("highpass", 120))
      .connect(disto)
      .connect(filtre("peaking", 750, 0.9, 3))
      .connect(filtre("peaking", 2800, 1.2, -2))
      .connect(filtre("lowpass", 4300, 0.9))
      .connect(filtre("lowpass", 6500, 0.7))
      .connect(fin)
      .connect(sortie(0.16, pan));
    return entree;
  });

  // Les notes précalculées, rangées dans des tampons du moteur (la copie
  // calculée en avance est alors libérée)
  const memoire = new Map<string, AudioBuffer>();
  const tampon = (cle: string, donnees: () => Float32Array) => {
    let b = memoire.get(cle);
    if (!b) {
      const d = donnees();
      b = ctx.createBuffer(1, d.length, TAUX);
      b.getChannelData(0).set(d);
      memoire.set(cle, b);
      brutes.delete(cle);
    }
    return b;
  };
  const noteCorde = (type: TypeCorde, midi: number, variante = 0) =>
    tampon(cleCorde(type, midi, variante), () => donneesCorde(type, midi, variante));
  const notePiano = (midi: number) => tampon(`piano:${midi}`, () => donneesPiano(midi));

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

  /** Joue une note précalculée : gain, durée tenue, puis extinction (main sur les cordes) */
  const jouerTampon = (b: AudioBuffer, t: number, gain: number, tenue: number, vers: AudioNode, lache = 0.06) => {
    const s = ctx.createBufferSource();
    s.buffer = b;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.setTargetAtTime(0.0001, t + tenue, lache / 3);
    s.connect(g).connect(vers);
    s.start(t);
    s.stop(Math.min(t + b.duration, t + tenue + lache * 2));
    return g;
  };

  // ---------- La batterie électro (vendredi) ----------
  const electro = {
    kick(t: number) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(165, t);
      o.frequency.exponentialRampToValueAtTime(44, t + 0.12);
      env(g, t, 1, 0.5, 0.003);
      o.connect(g).connect(bus);
      o.start(t);
      o.stop(t + 0.6);
      const c = ctx.createGain();
      env(c, t, 0.22, 0.02, 0.001);
      source(t, 0.03).connect(filtre("highpass", 3500)).connect(c).connect(bus);
    },
    snare(t: number) {
      const g = ctx.createGain();
      env(g, t, 0.45, 0.18, 0.002);
      source(t, 0.3).connect(filtre("highpass", 1300)).connect(g).connect(bus);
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
    hat(t: number) {
      const g = ctx.createGain();
      env(g, t, 0.24, 0.045, 0.001);
      source(t, 0.2).connect(filtre("highpass", 7200)).connect(filtre("peaking", 10000, 1)).connect(g).connect(bus);
    },
    bass(t: number, midi: number, duree: number) {
      const g = ctx.createGain();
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
    },
    synthe(t: number, midi: number) {
      const g = ctx.createGain();
      const envoi = ctx.createGain();
      g.connect(bus);
      g.connect(envoi).connect(echo);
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
    },
  };

  // ---------- La batterie acoustique (samedi, plus douce le dimanche) ----------
  const batterie = {
    kick(t: number, fort: boolean) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(fort ? 128 : 110, t);
      o.frequency.exponentialRampToValueAtTime(fort ? 54 : 50, t + 0.07);
      o.frequency.exponentialRampToValueAtTime(46, t + 0.3);
      env(g, t, fort ? 1 : 0.95, fort ? 0.4 : 0.34, 0.002);
      o.connect(g).connect(sorties.kick);
      o.start(t);
      o.stop(t + 0.45);
      // Une harmonique, pour l'entendre aussi sur un téléphone
      const o2 = ctx.createOscillator();
      const g2 = ctx.createGain();
      o2.type = "triangle";
      o2.frequency.setValueAtTime(fort ? 240 : 200, t);
      o2.frequency.exponentialRampToValueAtTime(95, t + 0.05);
      env(g2, t, 0.25, 0.08, 0.002);
      o2.connect(g2).connect(sorties.kick);
      o2.start(t);
      o2.stop(t + 0.1);
      // Le clic de la batte sur la peau
      const c = ctx.createGain();
      env(c, t, fort ? 0.4 : 0.2, 0.018, 0.0008);
      source(t, 0.03).connect(filtre("bandpass", 3200, 0.8)).connect(c).connect(sorties.kick);
    },
    snare(t: number, fort: boolean) {
      // Le fût (deux modes de la peau)
      for (const [f0, f1, vol] of [[200, 175, 0.42], [340, 320, 0.2]] as const) {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = "triangle";
        o.frequency.setValueAtTime(f0, t);
        o.frequency.exponentialRampToValueAtTime(f1, t + 0.05);
        env(g, t, vol * (fort ? 1.25 : 0.7), 0.12, 0.001);
        o.connect(g).connect(sorties.snare);
        o.start(t);
        o.stop(t + 0.16);
      }
      // Le timbre (les ressorts sous la peau)
      const g = ctx.createGain();
      env(g, t, fort ? 0.65 : 0.3, fort ? 0.26 : 0.18, 0.001);
      source(t, 0.32)
        .connect(filtre("highpass", 1400))
        .connect(filtre("peaking", 5200, 0.8, 4))
        .connect(g)
        .connect(sorties.snare);
    },
    hat(t: number, fort: boolean, ouvert: boolean) {
      const g = ctx.createGain();
      env(g, t, fort ? 0.7 : 0.45, ouvert ? 0.3 : fort ? 0.06 : 0.045, 0.001);
      const s = ctx.createBufferSource();
      s.buffer = metal;
      s.connect(filtre("bandpass", 10000, 0.9)).connect(filtre("highpass", 7000)).connect(g).connect(sorties.hat);
      s.start(t, Math.random() * 1.5);
      s.stop(t + 0.35);
    },
    crash(t: number) {
      const g = ctx.createGain();
      env(g, t, 0.26, 1.8, 0.002);
      const s = ctx.createBufferSource();
      s.buffer = metal;
      s.connect(filtre("highpass", 4200)).connect(g).connect(sorties.crash);
      s.start(t, Math.random() * 0.2);
      s.stop(t + 1.9);
      const g2 = ctx.createGain();
      env(g2, t, 0.18, 1.4, 0.002);
      const s2 = ctx.createBufferSource();
      s2.buffer = bruit;
      s2.loop = true;
      s2.connect(filtre("highpass", 5500)).connect(g2).connect(sorties.crash);
      s2.start(t, Math.random() * 0.5);
      s2.stop(t + 1.5);
    },
    clap(t: number) {
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      [0, 0.011, 0.022].forEach((dt) => {
        g.gain.setValueAtTime(0.5, t + dt);
        g.gain.exponentialRampToValueAtTime(0.07, t + dt + 0.009);
      });
      g.gain.setValueAtTime(0.38, t + 0.033);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      source(t, 0.3).connect(filtre("bandpass", 1500, 1.1)).connect(g).connect(sorties.clap);
    },
  };

  // ---------- Les cordes et le piano ----------
  const instruments = {
    /** Accord de puissance saturé ; étouffé de la paume quand la note suivante arrive tout de suite */
    guitareRock(t: number, accord: Accord, tenue: number, etouffe: boolean) {
      amplis.forEach((ampli, cote) => {
        const debut = t + cote * 0.009;
        const vers = etouffe ? filtre("lowpass", 1400, 0.8) : ctx.createGain();
        vers.connect(ampli);
        accord.guitare.forEach((midi, i) => {
          const g = jouerTampon(noteCorde("sature", midi, cote), debut + i * 0.006, 1, tenue, vers, 0.05);
          if (etouffe) g.gain.setTargetAtTime(0.25, debut + i * 0.006 + 0.01, 0.06);
        });
      });
    },
    /** Guitare claire : accord gratté en début de demi-mesure, arpège sinon */
    guitarePop(t: number, accord: Accord, pas: number, tenue: number) {
      const cordes = accord.guitare;
      if (pas % 8 === 0) {
        cordes.forEach((midi, i) => jouerTampon(noteCorde("claire", midi), t + i * 0.014, 0.17, tenue, tonClair, 0.08));
      } else {
        const midi = cordes[ARPEGE[pas % 8] % cordes.length];
        jouerTampon(noteCorde("claire", midi), t, 0.3, tenue, tonClair, 0.1);
      }
    },
    basse(t: number, midi: number, tenue: number, rock: boolean) {
      const vers = filtre("lowpass", rock ? 2200 : 1100, 0.7);
      vers.connect(sorties.basse);
      jouerTampon(noteCorde(rock ? "mediator" : "doigts", midi), t, rock ? 0.6 : 0.7, tenue, vers, 0.04);
    },
    piano(t: number, accord: Accord, midi: number, pas: number, tenue: number) {
      jouerTampon(notePiano(midi), t, 0.28, tenue, sorties.piano, 0.15);
      // La main gauche, au début de chaque demi-mesure
      if (pas % 8 === 0) {
        for (const grave of [accord.basse + 12, accord.notes[1] - 12]) {
          jouerTampon(notePiano(grave), t + 0.004, 0.12, tenue + 0.3, sorties.piano, 0.2);
        }
      }
    },
  };

  /** Prépare à l'avance les notes d'un soir (sans bloquer la page) */
  const preparer = (kit: number) => parMorceaux(notesDuKit(kit).map(([cle, f]) => () => tampon(cle, f)));

  return {
    ctx,
    preparer,
    reglerEcho(dureePas: number) {
      echo.delayTime.setTargetAtTime(Math.min(1.9, dureePas * 3), ctx.currentTime, 0.05);
    },
    /**
     * Joue une case. `mesure` choisit l'accord de la grille, `longueur` est le
     * nombre de pas jusqu'à la prochaine case allumée de la piste (la note tient jusque-là).
     */
    jouer(piste: number, t: number, kit: number, pas: number, dureePas: number, mesure = 0, longueur = 2) {
      const k = KITS[kit];
      const accord = k.accords[mesure % 4];
      const id = PISTES[piste].id;
      if (kit === 0) {
        switch (id) {
          case "kick":
            return electro.kick(t);
          case "snare":
            return electro.snare(t);
          case "hat":
            return electro.hat(t);
          case "extra":
            return batterie.clap(t);
          case "bass":
            return electro.bass(t, accord.basse + (pas % 2 === 1 ? 12 : 0), dureePas);
          case "melo":
            return electro.synthe(t, accord.notes[k.contour[pas]]);
        }
      }
      const rock = kit === 1;
      switch (id) {
        case "kick":
          return batterie.kick(t, rock);
        case "snare":
          if (!rock) batterie.clap(t);
          return batterie.snare(t, rock);
        case "hat":
          return batterie.hat(t, rock, !rock && pas % 8 === 6);
        case "extra":
          return rock ? batterie.crash(t) : instruments.guitarePop(t, accord, pas, Math.min(longueur + 3, 8) * dureePas);
        case "bass": {
          const note = accord.basse - 12 + (!rock && pas % 8 === 6 ? 7 : 0);
          return instruments.basse(t, note, Math.min(longueur, rock ? 2 : 6) * dureePas * 0.92, rock);
        }
        case "melo":
          return rock
            ? instruments.guitareRock(t, accord, Math.min(longueur, 8) * dureePas * 0.95, longueur <= 1)
            : instruments.piano(t, accord, accord.notes[k.contour[pas]], pas, Math.min(longueur + 2, 10) * dureePas);
      }
    },
  };
}

// ======================================================================
// L'interface
// ======================================================================

const versGrille = (motif: string[]) => motif.map((ligne) => [...ligne].map((c) => c === "x"));

/** Nombre de pas jusqu'à la prochaine case allumée de la même piste (la note tient jusque-là) */
const longueur = (ligne: boolean[], i: number) => {
  for (let n = 1; n < NB_PAS; n++) if (ligne[(i + n) % NB_PAS]) return n;
  return NB_PAS;
};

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
          return i === 4 || i === 12 ? kit !== 0 || tirage(0.3) : tirage(i % 2 ? 0.04 : 0.07);
        case "hat":
          return kit === 0 ? (i % 4 === 2 ? tirage(0.95) : tirage(0.3)) : i % 2 === 0 ? tirage(0.9) : tirage(0.2);
        case "extra":
          // clap (vendredi), cymbale (samedi), guitare (dimanche)
          if (kit === 1) return i === 0 ? tirage(0.8) : false;
          if (kit === 2) return i % 2 === 0 ? tirage(0.85) : tirage(0.1);
          return i === 4 || i === 12 ? tirage(0.9) : tirage(0.04);
        case "bass":
          if (kit === 1) return i % 2 === 0 ? tirage(0.85) : tirage(0.1);
          return i % 2 === 0 ? tirage(0.55) : tirage(0.22);
        default:
          if (kit === 1) return i % 2 === 0 ? tirage(0.6) : tirage(0.25);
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
  const groupes = PISTES.map((_, p) => racine.querySelector<HTMLElement>(`[data-piste="${p}"]`)!);
  const noms = [...racine.querySelectorAll<HTMLElement>(".piste__nom")];
  const libelles = [...racine.querySelectorAll<HTMLElement>("[data-libelle]")];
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

  let grille = versGrille(KITS[KIT_DEPART].motif);
  let kit = KIT_DEPART;
  let tempo = KITS[KIT_DEPART].tempo;
  let moteur: Moteur | null = null;
  let joue = false;
  let pas = 0;
  let mesure = 0;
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
    // Le nom des pistes suit le style du soir (guitare, piano, synthé…)
    KITS[kit].pistes.forEach((nom, p) => {
      if (libelles[p]) libelles[p].textContent = nom;
      groupes[p]?.setAttribute("aria-label", nom);
      pads[p].forEach((b, i) => b.setAttribute("aria-label", `${nom}, pas ${i + 1}`));
    });
    if (moteur) moteur.preparer(kit);
    else auRepos(() => prechauffer(kit));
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
        moteur.preparer(kit);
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
    m.jouer(p, m.ctx.currentTime + 0.01, kit, i, dureePas(), 0, 2);
  };

  const planifier = () => {
    if (!moteur) return;
    while (prochain < moteur.ctx.currentTime + 0.12) {
      grille.forEach((ligne, p) => {
        if (ligne[pas]) moteur!.jouer(p, prochain, kit, pas, dureePas(), mesure, longueur(ligne, pas));
      });
      file.push({ pas, t: prochain });
      prochain += dureePas();
      pas = (pas + 1) % NB_PAS;
      if (pas === 0) mesure = (mesure + 1) % 4;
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
    mesure = 0;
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
      dire(`${KITS[k].jour} · ${KITS[k].nom}, en ${KITS[k].style} : ${KITS[k].ambiance}.`);
      if (!joue) demarrer();
    }),
  );

  $("[data-surprise]").addEventListener("click", () => {
    grille = surprise(kit);
    majGrille();
    dire("Surprise ! Un nouveau motif est apparu.");
    if (!joue) demarrer();
  });

  $("[data-effacer]").addEventListener("click", () => {
    grille = PISTES.map(() => Array(NB_PAS).fill(false));
    majGrille();
    dire("La platine est vide : à vous de jouer.");
  });

  $("[data-partager]").addEventListener("click", async () => {
    const url = `${location.origin}${location.pathname}#${encoder(grille, kit, tempo)}`;
    const texte = "Écoute le morceau que j'ai composé sur la platine enchantée des Ragondins Farfelus !";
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
      dire("Lien copié : il contient votre morceau. Envoyez-le à qui vous voulez !");
    } catch {
      history.replaceState(null, "", url);
      dire("Copiez l'adresse de la page : elle contient votre morceau.");
    }
  });


  // ---------- Départ : morceau partagé ou soir par défaut ----------
  const partage = decoder(location.hash);
  if (partage) {
    charger(partage.grille, partage.kit, partage.tempo);
    $("[data-ami]").hidden = false;
  } else {
    charger(grille, KIT_DEPART, KITS[KIT_DEPART].tempo);
  }
  placerFocus(0, 0, false);
  deck.addEventListener("click", () => (joue ? arreter() : demarrer()));
}
