// La platine enchantée : une boîte à rythmes en WebAudio, avec de vrais
// instruments enregistrés, sous licences libres (détail et auteurs dans
// public/sons/platine/LICENCES.txt) : batterie Virtuosity Drums, basse
// Growlybass, guitare Emilyguitar (passée dans un ampli simulé pour le rock),
// piano Salamander Grand Piano, boîte à rythmes FreePats pour l'électro, et
// pour la pop la voix d'une chanteuse (Freesound, mooncubedesign, CC0).
// Les sons sont rangés dans six « planches » MP3 (1,3 Mo en tout) qui ne se
// chargent qu'au premier « Lecture », jamais à l'ouverture de la page. En
// attendant (ou si le chargement échoue), la platine joue ses sons de synthèse.
// La grille d'accords change à chaque mesure (quatre mesures). Le morceau se
// partage dans l'adresse (#m=…) : rien n'est envoyé.

import { apresAffichage, compter, marquerDecouverte, moinsDAnimations, partagerImage } from "./cabinet";

/** Les pistes. Leur nom (et leur son) change avec le style : voir `Kit.pistes`. La voix n'existe qu'en pop. */
export const PISTES = [
  { id: "kick", couleur: "#ffa0cb" },
  { id: "snare", couleur: "#fbeec4" },
  { id: "hat", couleur: "#7fe0c4" },
  { id: "extra", couleur: "#c4a0ff" },
  { id: "bass", couleur: "#e0b25c" },
  { id: "melo", couleur: "#ff6fb5" },
  { id: "voix", couleur: "#ffb38a" },
] as const;

type Accord = {
  /** Nom de l'accord (celui des guitares enregistrées) */
  nom: string;
  /** Note de basse (MIDI) */
  basse: number;
  /** Notes de la mélodie (synthé ou piano) */
  notes: [number, number, number, number];
  /** Les cordes jouées à la guitare (accord de puissance en rock, accord ouvert en pop) */
  guitare: number[];
  /** Les notes que chante la voix (pop) : de la plus grave à la plus aiguë */
  voix?: [number, number, number, number];
};

export interface Kit {
  /** Le style (aucun jour n'est associé à un style : au festival, les trois se mélangent chaque jour) */
  style: string;
  /** Les instruments, en trois mots (sous le nom du style) */
  court: string;
  tempo: number;
  /** Le nom des pistes */
  pistes: [string, string, string, string, string, string, string];
  /** Les instruments, en quelques mots (annoncés au changement de style) */
  ambiance: string;
  /** La grille d'accords : un accord par mesure, le motif tourne sur quatre mesures */
  accords: [Accord, Accord, Accord, Accord];
  /** Quelle note de l'accord joue la mélodie à chaque pas */
  contour: number[];
  /** Quelle note de `Accord.voix` chante la voix à chaque pas (seulement les styles qui ont une voix) */
  contourVoix?: number[];
  /** Le motif de départ, une ligne par piste */
  motif: string[];
}

export const KITS: Kit[] = [
  {
    style: "Électro",
    court: "Boîte à rythmes et synthé",
    tempo: 124,
    pistes: ["Grosse caisse", "Caisse claire", "Charleston", "Clap", "Basse", "Synthé", "Voix"],
    ambiance: "boîte à rythmes, basse et synthé",
    // la m, fa, do, sol
    accords: [
      { nom: "Am", basse: 45, notes: [69, 72, 76, 81], guitare: [] },
      { nom: "F", basse: 41, notes: [65, 69, 72, 77], guitare: [] },
      { nom: "C", basse: 48, notes: [67, 72, 76, 79], guitare: [] },
      { nom: "G", basse: 43, notes: [67, 71, 74, 79], guitare: [] },
    ],
    contour: [0, 2, 1, 3, 2, 0, 3, 1, 0, 2, 1, 3, 3, 2, 1, 0],
    motif: [
      "x...x...x...x...",
      "..............x.",
      "..x...x...x...x.",
      "....x.......x...",
      "..xx..x...xx..x.",
      "x..x..x...x..x..",
      "................",
    ],
  },
  {
    style: "Rock",
    court: "Guitares saturées",
    tempo: 128,
    pistes: ["Grosse caisse", "Caisse claire", "Charleston", "Cymbale", "Basse", "Guitare", "Voix"],
    ambiance: "guitares saturées, basse et batterie",
    // mi, do, sol, ré (accords de puissance)
    accords: [
      { nom: "E", basse: 40, notes: [64, 67, 71, 76], guitare: [40, 47, 52] },
      { nom: "C", basse: 48, notes: [64, 67, 72, 76], guitare: [48, 55, 60] },
      { nom: "G", basse: 43, notes: [62, 67, 71, 74], guitare: [43, 50, 55] },
      { nom: "D", basse: 50, notes: [62, 66, 69, 74], guitare: [50, 57, 62] },
    ],
    contour: [3, 3, 2, 1, 3, 3, 2, 0, 3, 3, 2, 1, 0, 1, 2, 3],
    motif: [
      "x.......x.x.....",
      "....x.......x...",
      "x.x.x.x.x.x.x.x.",
      "x...............",
      "x.x.x.x.x.x.x.x.",
      "x..x..x.x..x..x.",
      "................",
    ],
  },
  {
    style: "Pop",
    court: "Piano, guitare et voix",
    tempo: 104,
    pistes: ["Grosse caisse", "Claps", "Charleston", "Guitare", "Basse", "Piano", "Voix"],
    ambiance: "piano, guitare claire, basse, batterie et une voix",
    // do, sol, la mineur, fa (I–V–vi–IV)
    accords: [
      { nom: "C", basse: 48, notes: [72, 76, 79, 84], guitare: [48, 52, 55, 60, 64], voix: [55, 60, 64, 67] },
      { nom: "G", basse: 43, notes: [71, 74, 79, 83], guitare: [43, 47, 50, 55, 59, 67], voix: [55, 59, 62, 67] },
      { nom: "Am", basse: 45, notes: [72, 76, 81, 84], guitare: [45, 52, 57, 60, 64], voix: [57, 60, 64, 67] },
      { nom: "F", basse: 41, notes: [72, 77, 81, 84], guitare: [41, 48, 53, 57, 60, 65], voix: [57, 60, 65, 67] },
    ],
    contour: [0, 1, 2, 1, 0, 1, 2, 3, 2, 1, 0, 1, 2, 3, 2, 1],
    // la voix : un sol tenu en haut (il va avec les quatre accords) et une note qui descend dessous (mi, ré, mi, fa)
    contourVoix: [3, 2, 3, 2, 3, 2, 2, 1, 3, 2, 3, 2, 3, 2, 1, 0],
    motif: [
      "x.....x.x.......",
      "....x.......x...",
      "x.x.x.x.x.x.x.x.",
      "x.x.x.x.x.x.x.x.",
      "x.....x.x...x...",
      "x..x..x...x..x..",
      "..x...x...x..x..",
    ],
  },
];

/** Le style chargé à l'arrivée (le plus « vrais instruments », avec la voix) */
export const KIT_DEPART = 2;

const NB_PAS = 16;
const SLUG = "platine";
const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

/** Ordre des cordes pour les arpèges de la guitare pop de secours (pas 0 à 7 d'une demi-mesure) */
const ARPEGE = [0, 2, 3, 4, 1, 3, 4, 2];

/** Léger balancement (shuffle) de la pop : les doubles-croches impaires arrivent un peu après */
const SHUFFLE = 0.11;

/** Niveau de chaque style, pour que les trois styles sonnent aussi fort (mesuré hors ligne) */
const NIVEAUX = [0.9, 0.82, 1];
/** Éclat de la console par style (dB d'aigus au-dessus de 3,2 kHz) : la pop, plus feutrée à l'enregistrement, est ouverte au mastering */
const ECLAT = [0, 1, 3.5];

// ======================================================================
// Les sons enregistrés : six planches MP3 (public/sons/platine/)
// ======================================================================

/** Un son dans une planche : [début, durée] en secondes, après la marque */
type Zone = [number, number];
/** Les couches de vélocité d'un instrument, chacune avec ses prises (jouées tour à tour) */
type Voix = Zone[][];
type NomPlanche = "batterie" | "electro" | "basse" | "guitare-rock" | "guitare-pop" | "piano" | "voix";

// Fabriqué par le script de préparation des sons (voir LICENCES.txt) : ne pas modifier à la main.
// Chaque planche commence par 0,1 s de silence et une marque (sinus de 5 ms) qui sert à
// recaler le temps après le décodage du MP3, quel que soit le navigateur.
const MARQUE = { detection: 0.100068, seuil: 0.3 };
const PLANCHES: Record<NomPlanche, Record<string, Voix>> = {
  batterie: {
    kick: [[[0.155, 0.6], [0.815, 0.6]], [[1.475, 0.6], [2.135, 0.6]]],
    snare: [[[2.795, 0.45]], [[3.305, 0.7], [4.065, 0.7]], [[4.825, 0.75], [5.635, 0.75]]],
    rim: [[[6.445, 0.8], [7.305, 0.8]]],
    hat: [[[8.165, 0.28]], [[8.505, 0.3], [8.865, 0.3]], [[9.225, 0.3], [9.585, 0.3]]],
    open: [[[9.945, 1]], [[11.005, 1]]],
    crash: [[[12.065, 2.2], [14.325, 2.2]]],
    ride: [[[16.585, 1.2]], [[17.845, 1.2], [19.105, 1.2]]],
    tom: [[[20.365, 0.9]], [[21.325, 1]]],
    clap: [[[22.385, 0.7]]],
  },
  electro: {
    kick: [[[0.155, 0.38], [0.595, 0.23]]],
    snare: [[[0.885, 0.33], [1.275, 0.22]]],
    clap: [[[1.555, 0.7]]],
    hat: [[[2.315, 0.18], [2.555, 0.25]]],
    open: [[[2.865, 0.41]]],
  },
  basse: {
    "28": [[[0.155, 1.4], [1.615, 1.4]]],
    "30": [[[3.075, 1.4], [4.535, 1.4]]],
    "33": [[[5.995, 1.4], [7.455, 1.4]]],
    "36": [[[8.915, 1.4], [10.375, 1.4]]],
    "39": [[[11.835, 1.4], [13.295, 1.4]]],
    "42": [[[14.755, 1.4], [16.215, 1.4]]],
  },
  "guitare-rock": {
    E: [[[0.155, 1.8], [2.015, 1.8]], [[3.875, 0.4], [4.335, 0.4]]],
    C: [[[4.795, 1.8], [6.655, 1.8]], [[8.515, 0.4], [8.975, 0.4]]],
    G: [[[9.435, 1.8], [11.295, 1.8]], [[13.155, 0.4], [13.615, 0.4]]],
    D: [[[14.075, 1.8], [15.935, 1.8]], [[17.795, 0.4], [18.255, 0.4]]],
  },
  "guitare-pop": {
    C: [[[0.155, 1.8], [2.015, 1.8]], [[3.875, 1]]],
    G: [[[4.935, 1.8], [6.795, 1.8]], [[8.655, 1]]],
    Am: [[[9.715, 1.8], [11.575, 1.8]], [[13.435, 1]]],
    F: [[[14.495, 1.8], [16.355, 1.8]], [[18.215, 1]]],
  },
  piano: {
    "54": [[[0.155, 2.2]]],
    "57": [[[2.415, 2.2]]],
    "60": [[[4.675, 2.2]]],
    "63": [[[6.935, 2.2]]],
    "66": [[[9.195, 2.2]]],
    "69": [[[11.455, 2.2]]],
    "72": [[[13.715, 2.2]]],
    "75": [[[15.975, 2.2]]],
    "78": [[[18.235, 2.2]]],
    "81": [[[20.495, 2.2]]],
    "84": [[[22.755, 2.2]]],
  },
  // fabriquée à part (voix.py, notes de session), avec la même marque
  voix: {
    "55": [[[0.155, 0.95]]],
    "57": [[[1.165, 0.95], [2.175, 0.95]]],
    "59": [[[3.185, 0.95], [4.195, 0.95]]],
    "60": [[[5.205, 0.95], [6.215, 0.95]]],
    "62": [[[7.225, 0.95], [8.235, 0.95]]],
    "64": [[[9.245, 0.95]]],
    "65": [[[10.255, 0.95]]],
    "67": [[[11.265, 0.95]]],
  },
};

const DOSSIER_SONS = "/sons/platine/";
/** Les planches dont chaque style a besoin */
const BESOINS: NomPlanche[][] = [
  ["electro"],
  ["batterie", "basse", "guitare-rock"],
  ["batterie", "basse", "guitare-pop", "piano", "voix"],
];
const TOUTES = Object.keys(PLANCHES) as NomPlanche[];
/** Les notes enregistrées de chaque instrument mélodique (les autres sont transposées, ±1,5 demi-ton au plus) */
const RACINES = {
  basse: Object.keys(PLANCHES.basse).map(Number),
  piano: Object.keys(PLANCHES.piano).map(Number),
  voix: Object.keys(PLANCHES.voix).map(Number),
};

// ======================================================================
// Les sons de secours (synthèse), le temps que les planches arrivent
// ======================================================================

/** Taux d'échantillonnage des notes de synthèse : assez pour des cordes, léger en mémoire */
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
function corde(d: Float32Array, sr: number, f: number, o: Corde) {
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

/** Piano de synthèse : harmoniques légèrement inharmoniques, deux cordes par note, marteau. */
function pianoSynthese(d: Float32Array, sr: number, f: number) {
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

/** Les réglages de chaque corde de synthèse */
const CORDES: Record<string, Corde & { duree: number }> = {
  sature: { amorti: 0.22, tenue: 5, douceur: 0.05, position: 0.13, duree: 2.4 },
  claire: { amorti: 0.3, tenue: 3.2, douceur: 0.15, position: 0.18, duree: 2.4 },
  mediator: { amorti: 0.42, tenue: 2.2, douceur: 0.2, position: 0.2, duree: 1.6 },
  doigts: { amorti: 0.5, tenue: 1.8, douceur: 0.85, position: 0.3, duree: 1.6 },
};

type TypeCorde = keyof typeof CORDES;

// ======================================================================
// Le moteur sonore
// ======================================================================

type Moteur = ReturnType<typeof creerMoteur>;

/** Une note en train de sonner (pour l'étouffer quand la suivante arrive) */
type Note = { source: AudioBufferSourceNode; etouffe: GainNode; debut: number };

const flou = (ms: number) => ((Math.random() * 2 - 1) * ms) / 1000;
const nuance = (v: number) => Math.max(0.05, Math.min(1, v + (Math.random() * 2 - 1) * 0.05));
/** Force selon la place dans la mesure : temps, contretemps, double-croche */
const accent = (pas: number, temps: number, croche: number, double: number) =>
  pas % 4 === 0 ? temps : pas % 2 === 0 ? croche : double;
const attendre = (ms: number) => new Promise<void>((ok) => setTimeout(ok, ms));

/** Crée le moteur sonore (un contexte peut être fourni, par exemple pour un rendu hors ligne). */
/** Le contexte audio, ouvert pendant le geste (Safari n'autorise le son qu'à ce moment-là) */
export function ouvrirContexte() {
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
  return new Ctx({ latencyHint: "interactive" });
}

export function creerMoteur(contexte?: BaseAudioContext) {
  const ctx = (contexte ?? ouvrirContexte()) as AudioContext;

  const filtre = (type: BiquadFilterType, freq: number, q = 0.7, gain = 0) => {
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    f.gain.value = gain;
    return f;
  };
  const compresseur = (seuil: number, genou: number, ratio: number, attaque: number, relache: number) => {
    const c = ctx.createDynamicsCompressor();
    c.threshold.value = seuil;
    c.knee.value = genou;
    c.ratio.value = ratio;
    c.attack.value = attaque;
    c.release.value = relache;
    return c;
  };
  const panoramique = (pan: number) => {
    if (typeof ctx.createStereoPanner !== "function") return ctx.createGain();
    const p = ctx.createStereoPanner();
    p.pan.value = pan;
    return p;
  };

  // ---------- Le mixage : pistes → bus (batterie compressée) → compresseur de bus → limiteur ----------
  const limiteur = compresseur(-2.5, 0, 20, 0.001, 0.09);
  const generale = ctx.createGain();
  generale.gain.value = 0.84;
  const colle = compresseur(-18, 8, 2.2, 0.015, 0.25);
  const niveau = ctx.createGain();
  const maitre = ctx.createGain();
  const eclat = filtre("highshelf", 3200, 0.7, 0);
  maitre.connect(filtre("highpass", 28)).connect(eclat).connect(niveau).connect(colle).connect(limiteur).connect(generale).connect(ctx.destination);
  const busBatterie = ctx.createGain();
  busBatterie.connect(compresseur(-16, 6, 3, 0.008, 0.14)).connect(maitre);
  let kitNiveau = -1;
  const reglerNiveau = (kit: number) => {
    if (kit === kitNiveau) return;
    if (kitNiveau < 0) {
      niveau.gain.value = NIVEAUX[kit];
      eclat.gain.value = ECLAT[kit];
    } else {
      niveau.gain.setTargetAtTime(NIVEAUX[kit], ctx.currentTime, 0.05);
      eclat.gain.setTargetAtTime(ECLAT[kit], ctx.currentTime, 0.05);
    }
    kitNiveau = kit;
  };

  // Réverbération de salle : premières réflexions puis une queue qui s'assombrit (réponse fabriquée)
  const salle = ctx.createConvolver();
  {
    const sr = ctx.sampleRate;
    const duree = 1.6;
    const n = Math.floor(sr * duree);
    const ir = ctx.createBuffer(2, n, sr);
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c);
      for (let r = 0; r < 16; r++) {
        const tr = 0.007 + Math.random() * 0.075;
        d[Math.floor(tr * sr)] += (Math.random() < 0.5 ? -1 : 1) * 0.55 * Math.exp(-tr * 16);
      }
      let sombre = 0;
      const debut = Math.floor(0.018 * sr);
      // exp(-5t) tenu à jour par multiplication (même courbe, bien plus rapide qu'un Math.exp par échantillon)
      const pente = Math.exp(-5 / sr);
      let decroit = Math.exp((-5 * debut) / sr);
      for (let i = debut; i < n; i++) {
        const t = i / sr;
        const lissage = 0.2 + 0.72 * (t / duree);
        sombre += (1 - lissage) * (Math.random() * 2 - 1 - sombre);
        d[i] += sombre * decroit * Math.min(1, (t - 0.018) / 0.03) * 0.6;
        decroit *= pente;
      }
    }
    salle.buffer = ir;
  }
  const retourSalle = ctx.createGain();
  retourSalle.gain.value = 0.5;
  salle.connect(filtre("highpass", 180)).connect(retourSalle).connect(maitre);

  /** Une tranche de console : gain, égaliseur, panoramique, envoi vers la salle */
  const tranche = (vers: AudioNode, o: { filtres?: AudioNode[]; pan?: number; reverb?: number; gain?: number }) => {
    const entree = ctx.createGain();
    entree.gain.value = o.gain ?? 1;
    let n: AudioNode = entree;
    for (const f of o.filtres ?? []) n = n.connect(f);
    const p = panoramique(o.pan ?? 0);
    n.connect(p).connect(vers);
    if (o.reverb) {
      const envoi = ctx.createGain();
      envoi.gain.value = o.reverb;
      p.connect(envoi).connect(salle);
    }
    return entree;
  };

  // Distorsion douce (basse rock, ampli de secours, basse électro)
  const courbe = (force: number) => {
    const t = new Float32Array(2048);
    for (let i = 0; i < t.length; i++) {
      const x = (i / (t.length - 1)) * 2 - 1;
      // un peu asymétrique, comme un vrai ampli à lampes
      t[i] = Math.tanh(force * (x + 0.08)) - Math.tanh(force * 0.08);
    }
    return t;
  };
  const saturation = (force: number) => {
    const w = ctx.createWaveShaper();
    w.curve = courbe(force);
    w.oversample = "2x";
    return w;
  };

  const tr = {
    kick: tranche(busBatterie, {
      filtres: [
        filtre("highpass", 30),
        filtre("peaking", 56, 1, 3),
        filtre("peaking", 92, 1.4, -2.5),
        filtre("peaking", 380, 1.2, -4),
        filtre("peaking", 4000, 0.9, 4),
      ],
      reverb: 0.03,
      gain: 0.75,
    }),
    snare: tranche(busBatterie, {
      filtres: [filtre("highpass", 90), filtre("peaking", 210, 1, 1.5), filtre("peaking", 900, 1, -2), filtre("highshelf", 6000, 0.7, 2)],
      pan: 0.04,
      reverb: 0.2,
      gain: 1.2,
    }),
    clap: tranche(busBatterie, { filtres: [filtre("highpass", 300)], reverb: 0.28, gain: 0.55 }),
    hat: tranche(busBatterie, { filtres: [filtre("highpass", 280), filtre("highshelf", 9000, 0.7, 1)], pan: 0.32, reverb: 0.06, gain: 0.65 }),
    crash: tranche(busBatterie, { filtres: [filtre("highpass", 300)], pan: -0.32, reverb: 0.12, gain: 0.21 }),
    ride: tranche(busBatterie, { filtres: [filtre("highpass", 300)], pan: 0.38, reverb: 0.1, gain: 0.35 }),
    tomHaut: tranche(busBatterie, { filtres: [filtre("highpass", 60), filtre("peaking", 350, 1, -2)], pan: 0.22, reverb: 0.15, gain: 0.8 }),
    tomBas: tranche(busBatterie, { filtres: [filtre("highpass", 50), filtre("peaking", 300, 1, -2)], pan: -0.22, reverb: 0.15, gain: 0.85 }),
    basseRock: tranche(maitre, {
      filtres: [filtre("highpass", 38), saturation(2.2), filtre("peaking", 90, 1, 2), filtre("peaking", 750, 0.9, 3), filtre("lowpass", 3800, 0.7)],
      gain: 0.62,
    }),
    bassePop: tranche(maitre, {
      filtres: [filtre("highpass", 35), filtre("peaking", 85, 1, 2), filtre("peaking", 400, 1, -1.5), filtre("lowpass", 1900, 0.7)],
      gain: 1.27,
    }),
    guitareG: tranche(maitre, { filtres: [filtre("highpass", 90), filtre("peaking", 260, 1, -1.5)], pan: -0.8, reverb: 0.1, gain: 0.53 }),
    guitareD: tranche(maitre, { filtres: [filtre("highpass", 90), filtre("peaking", 260, 1, -1.5)], pan: 0.8, reverb: 0.1, gain: 0.53 }),
    guitarePop: tranche(maitre, {
      filtres: [filtre("highpass", 120), filtre("peaking", 300, 1, -2), filtre("peaking", 3000, 1, 2), filtre("highshelf", 7000, 0.7, 2)],
      pan: -0.32,
      reverb: 0.2,
      gain: 0.63,
    }),
    piano: tranche(maitre, {
      filtres: [filtre("highpass", 60), filtre("peaking", 280, 1, -2.5), filtre("peaking", 2800, 0.9, 2.5), filtre("highshelf", 5000, 0.7, 3)],
      pan: 0.22,
      reverb: 0.26,
      gain: 0.7,
    }),
    synthe: tranche(maitre, { reverb: 0.12, gain: 2.2 }),
    // la voix de la pop : un peu d'air, de la salle et un écho discret (pointé, comme en studio)
    voix: tranche(maitre, {
      filtres: [filtre("highpass", 140), filtre("peaking", 320, 1, -2.5), filtre("peaking", 3200, 0.9, 2.5), filtre("highshelf", 9000, 0.7, 2.5)],
      pan: 0.1,
      reverb: 0.34,
      gain: 0.72,
    }),
  };

  // Écho (synthé de l'électro)
  const echo = ctx.createDelay(2);
  const retour = ctx.createGain();
  retour.gain.value = 0.32;
  const filtreEcho = filtre("lowpass", 2400);
  const sortieEcho = ctx.createGain();
  sortieEcho.gain.value = 0.6;
  echo.connect(filtreEcho).connect(retour).connect(echo);
  filtreEcho.connect(sortieEcho).connect(maitre);
  // la voix de la pop envoie un peu d'elle-même dans l'écho
  const envoiVoix = ctx.createGain();
  envoiVoix.gain.value = 0.2;
  tr.voix.connect(envoiVoix).connect(echo);

  // ---------- Les planches de sons enregistrés ----------
  const chargees = new Map<NomPlanche, { buffer: AudioBuffer; origine: number }>();
  const enCours = new Map<NomPlanche, Promise<boolean>>();
  const chargerPlanche = (nom: NomPlanche) => {
    let p = enCours.get(nom);
    if (!p) {
      p = fetch(`${DOSSIER_SONS}${nom}.mp3`)
        .then((r) => {
          if (!r.ok) throw new Error(String(r.status));
          return r.arrayBuffer();
        })
        .then((donnees) => new Promise<AudioBuffer>((ok, ko) => ctx.decodeAudioData(donnees, ok, ko)))
        .then((buffer) => {
          // Recalage : la marque est cherchée là où le décodeur l'a posée
          const d = buffer.getChannelData(0);
          const fin = Math.min(d.length, Math.floor(buffer.sampleRate * 0.5));
          let i = 0;
          while (i < fin && Math.abs(d[i]) <= MARQUE.seuil) i++;
          const origine = i < fin ? i / buffer.sampleRate - MARQUE.detection + 0.1 : 0.1;
          chargees.set(nom, { buffer, origine });
          return true;
        })
        .catch(() => {
          // on pourra réessayer plus tard
          enCours.delete(nom);
          return false;
        });
      enCours.set(nom, p);
    }
    return p;
  };
  let toutDemande = false;
  /** Charge les sons d'un style, puis (sans se presser) ceux des deux autres */
  const charger = async (kit: number) => {
    const ok = await Promise.all(BESOINS[kit].map(chargerPlanche));
    if (!toutDemande) {
      toutDemande = true;
      TOUTES.reduce<Promise<unknown>>((suite, nom) => suite.then(() => chargerPlanche(nom)), Promise.resolve());
    }
    return ok.every(Boolean);
  };
  const pret = (kit: number) => BESOINS[kit].every((n) => chargees.has(n));

  // ---------- Jouer un son enregistré ----------
  const tours = new Map<string, number>();
  const jouerSon = (
    planche: NomPlanche,
    nomVoix: string,
    t: number,
    vers: AudioNode,
    o: { force?: number; gain?: number; tenue?: number; lache?: number; vitesse?: number; prise?: number; couche?: number } = {},
  ): Note | null => {
    const p = chargees.get(planche);
    const voix = PLANCHES[planche][nomVoix];
    if (!p || !voix) return null;
    const force = o.force ?? 0.8;
    // la couche de vélocité (ou celle demandée), puis la prise suivante (round robin)
    const n = voix.length;
    const couche = o.couche ?? (n === 1 ? 0 : Math.max(0, Math.min(n - 1, Math.floor(((force - 0.35) / 0.65) * n))));
    const prises = voix[Math.min(couche, n - 1)];
    let i = o.prise;
    if (i === undefined) {
      const cle = `${planche}/${nomVoix}/${couche}`;
      i = ((tours.get(cle) ?? -1) + 1) % prises.length;
      tours.set(cle, i);
    }
    const [debut, duree] = prises[i % prises.length];
    const vitesse = o.vitesse ?? 1;
    const t0 = Math.max(t, ctx.currentTime);
    const s = ctx.createBufferSource();
    s.buffer = p.buffer;
    s.playbackRate.value = vitesse;
    const g = ctx.createGain();
    const e = ctx.createGain();
    const gain = (o.gain ?? 1) * (0.45 + 0.55 * force);
    g.gain.setValueAtTime(gain, t0);
    let fin = t0 + duree / vitesse;
    if (o.tenue !== undefined && o.tenue < duree / vitesse) {
      // la main se pose sur les cordes (ou l'étouffoir du piano) : extinction douce, jamais coupée net
      const lache = o.lache ?? 0.06;
      g.gain.setTargetAtTime(0, t0 + o.tenue, lache / 3);
      fin = Math.min(fin, t0 + o.tenue + lache * 2.5);
    }
    s.connect(g).connect(e).connect(vers);
    s.start(t0, debut + p.origine, duree);
    s.stop(fin + 0.02);
    return { source: s, etouffe: e, debut: t0 };
  };
  /** Étouffe une note qui sonne encore (charleston refermé, nouvel accord, nouvelle note de basse) */
  const etouffer = (n: Note | null | undefined, t: number, tau = 0.02) => {
    if (!n || t <= n.debut) return;
    n.etouffe.gain.setTargetAtTime(0, t, tau);
    try {
      n.source.stop(t + tau * 6);
    } catch {
      /* déjà arrêtée */
    }
  };
  /** Une note d'un instrument mélodique : la note enregistrée la plus proche, transposée */
  const jouerNote = (planche: "basse" | "piano" | "voix", midi: number, t: number, vers: AudioNode, o: { force?: number; tenue?: number; lache?: number }) => {
    const racines = RACINES[planche];
    let r = racines[0];
    for (const x of racines) if (Math.abs(x - midi) < Math.abs(r - midi)) r = x;
    return jouerSon(planche, String(r), t, vers, { ...o, vitesse: 2 ** ((midi - r) / 12) });
  };

  // ---------- Les sons de synthèse (secours) ----------
  // Bruit et métal : fabriqués dans une tâche à part, juste après le reste
  // (ou au premier son qui en a besoin), pour ne jamais bloquer un geste
  let bruit: AudioBuffer | null = null;
  const lireBruit = () => {
    if (!bruit) {
      bruit = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = bruit.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    return bruit;
  };
  let metal: AudioBuffer | null = null;
  const lireMetal = () => {
    if (!metal) {
      metal = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 2), ctx.sampleRate);
      const d = metal.getChannelData(0);
      const freqs = [205.3, 304.4, 369.6, 522.7, 540, 800].map((f) => f * 1.7);
      // six signaux carrés (le signe d'un sinus), calculés par leur phase : même son, sans Math.sin
      const pas = freqs.map((f) => f / ctx.sampleRate);
      for (let i = 0; i < d.length; i++) {
        let s = 0;
        for (const p of pas) {
          const x = p * i;
          s += x - Math.floor(x) < 0.5 ? 1 : -1;
        }
        d[i] = s / 6 + (Math.random() * 2 - 1) * 0.25;
      }
    }
    return metal;
  };
  setTimeout(lireBruit, 0);
  setTimeout(lireMetal, 0);

  // Les notes de synthèse, calculées à la demande puis gardées
  const memoire = new Map<string, AudioBuffer>();
  const tampon = (cle: string, duree: number, remplir: (d: Float32Array, sr: number) => void) => {
    let b = memoire.get(cle);
    if (!b) {
      const d = new Float32Array(Math.ceil(duree * TAUX));
      remplir(d, TAUX);
      b = ctx.createBuffer(1, d.length, TAUX);
      b.getChannelData(0).set(d);
      memoire.set(cle, b);
    }
    return b;
  };
  const noteCorde = (type: TypeCorde, midi: number, variante = 0) =>
    tampon(`${type}${variante}:${midi}`, CORDES[type].duree, (d, sr) => corde(d, sr, hz(midi), CORDES[type]));
  const notePiano = (midi: number) => tampon(`piano:${midi}`, 2.2, (d, sr) => pianoSynthese(d, sr, hz(midi)));

  const env = (g: GainNode, t: number, max: number, fin: number, attaque = 0.004) => {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(max, t + attaque);
    g.gain.exponentialRampToValueAtTime(0.0001, t + fin);
  };
  const source = (t: number, duree: number) => {
    const s = ctx.createBufferSource();
    s.buffer = lireBruit();
    s.start(t, Math.random() * 0.5);
    s.stop(t + duree);
    return s;
  };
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

  // La guitare claire de secours et les deux amplis saturés de secours
  const tonClair = filtre("lowpass", 5200, 0.6);
  tonClair.connect(filtre("highpass", 90)).connect(tr.guitarePop);
  const amplis = [tr.guitareG, tr.guitareD].map((vers) => {
    const entree = ctx.createGain();
    const disto = ctx.createWaveShaper();
    disto.curve = courbe(5);
    disto.oversample = "4x";
    const fin = ctx.createGain();
    fin.gain.value = 0.2;
    entree
      .connect(filtre("highpass", 120))
      .connect(disto)
      .connect(filtre("peaking", 750, 0.9, 3))
      .connect(filtre("lowpass", 4300, 0.9))
      .connect(fin)
      .connect(vers);
    return entree;
  });

  const synthese = {
    kick(t: number, fort: boolean, vers: AudioNode = tr.kick) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(fort ? 128 : 165, t);
      o.frequency.exponentialRampToValueAtTime(fort ? 54 : 44, t + (fort ? 0.07 : 0.12));
      env(g, t, 1, 0.42, 0.002);
      o.connect(g).connect(vers);
      o.start(t);
      o.stop(t + 0.5);
      const c = ctx.createGain();
      env(c, t, 0.3, 0.018, 0.0008);
      source(t, 0.03).connect(filtre("bandpass", 3200, 0.8)).connect(c).connect(vers);
    },
    snare(t: number, fort: boolean) {
      for (const [f0, f1, vol] of [[200, 175, 0.42], [340, 320, 0.2]] as const) {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = "triangle";
        o.frequency.setValueAtTime(f0, t);
        o.frequency.exponentialRampToValueAtTime(f1, t + 0.05);
        env(g, t, vol * (fort ? 1.25 : 0.7), 0.12, 0.001);
        o.connect(g).connect(tr.snare);
        o.start(t);
        o.stop(t + 0.16);
      }
      const g = ctx.createGain();
      env(g, t, fort ? 0.65 : 0.3, fort ? 0.26 : 0.18, 0.001);
      source(t, 0.32).connect(filtre("highpass", 1400)).connect(filtre("peaking", 5200, 0.8, 4)).connect(g).connect(tr.snare);
    },
    hat(t: number, fort: boolean, ouvert: boolean) {
      const g = ctx.createGain();
      env(g, t, fort ? 0.7 : 0.45, ouvert ? 0.3 : fort ? 0.06 : 0.045, 0.001);
      const s = ctx.createBufferSource();
      s.buffer = lireMetal();
      s.connect(filtre("bandpass", 10000, 0.9)).connect(filtre("highpass", 7000)).connect(g).connect(tr.hat);
      s.start(t, Math.random() * 1.5);
      s.stop(t + 0.35);
    },
    crash(t: number) {
      const g = ctx.createGain();
      env(g, t, 0.3, 1.8, 0.002);
      const s = ctx.createBufferSource();
      s.buffer = lireMetal();
      s.connect(filtre("highpass", 4200)).connect(g).connect(tr.crash);
      s.start(t, Math.random() * 0.2);
      s.stop(t + 1.9);
    },
    clap(t: number) {
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      [0, 0.011, 0.022].forEach((dt) => {
        g.gain.setValueAtTime(0.9, t + dt);
        g.gain.exponentialRampToValueAtTime(0.12, t + dt + 0.009);
      });
      g.gain.setValueAtTime(0.7, t + 0.033);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      source(t, 0.3).connect(filtre("bandpass", 1500, 1.1)).connect(g).connect(tr.clap);
    },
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
    guitarePop(t: number, accord: Accord, pas: number, tenue: number) {
      const cordes = accord.guitare;
      if (pas % 8 === 0) {
        cordes.forEach((midi, i) => jouerTampon(noteCorde("claire", midi), t + i * 0.014, 0.3, tenue, tonClair, 0.08));
      } else {
        const midi = cordes[ARPEGE[pas % 8] % cordes.length];
        jouerTampon(noteCorde("claire", midi), t, 0.5, tenue, tonClair, 0.1);
      }
    },
    basse(t: number, midi: number, tenue: number, rock: boolean) {
      jouerTampon(noteCorde(rock ? "mediator" : "doigts", midi), t, 0.8, tenue, tr.bassePop, 0.04);
    },
    piano(t: number, midi: number, gain: number, tenue: number) {
      jouerTampon(notePiano(midi), t, gain, tenue, tr.piano, 0.15);
    },
    /** Un « ah » de secours : une note douce avec vibrato, filtrée comme une voyelle */
    voix(t: number, midi: number, tenue: number) {
      const o = ctx.createOscillator();
      o.type = "triangle";
      o.frequency.value = hz(midi);
      const vibrato = ctx.createOscillator();
      vibrato.frequency.value = 5.2;
      const profondeur = ctx.createGain();
      profondeur.gain.value = hz(midi) * 0.006;
      vibrato.connect(profondeur).connect(o.frequency);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.45, t + 0.04);
      g.gain.setTargetAtTime(0.0001, t + tenue, 0.05);
      o.connect(filtre("bandpass", 760, 2.4)).connect(g);
      o.connect(filtre("bandpass", 1150, 3)).connect(g);
      g.connect(tr.voix);
      o.start(t);
      vibrato.start(t);
      o.stop(t + tenue + 0.35);
      vibrato.stop(t + tenue + 0.35);
    },
  };

  // ---------- L'électro : basse et synthé (toujours en synthèse), batterie FreePats ----------
  const electro = {
    bass(t: number, midi: number, duree: number) {
      const g = ctx.createGain();
      const o = ctx.createOscillator();
      o.type = "sawtooth";
      o.frequency.value = hz(midi);
      const f = filtre("lowpass", 2200, 8);
      f.frequency.setValueAtTime(2400, t);
      f.frequency.exponentialRampToValueAtTime(280, t + 0.16);
      env(g, t, 0.55, Math.min(0.32, duree * 1.6));
      o.connect(f).connect(g).connect(tr.synthe);
      o.start(t);
      o.stop(t + 0.4);
    },
    synthe(t: number, midi: number) {
      const g = ctx.createGain();
      const envoi = ctx.createGain();
      g.connect(tr.synthe);
      g.connect(envoi).connect(echo);
      envoi.gain.value = 0.9;
      const o = ctx.createOscillator();
      o.type = "square";
      o.frequency.value = hz(midi);
      const f = filtre("lowpass", 3200, 2);
      f.frequency.setValueAtTime(4200, t);
      f.frequency.exponentialRampToValueAtTime(900, t + 0.22);
      env(g, t, 0.14, 0.28);
      o.connect(f).connect(g);
      o.start(t);
      o.stop(t + 0.32);
    },
  };

  // ---------- Ce qui sonne encore ----------
  let charleyOuvert: Note | null = null;
  let derniereBasse: Note | null = null;
  const guitaresRock: (Note | null)[] = [null, null];
  let guitarePop: Note | null = null;
  let derniereVoix: Note | null = null;
  const touches = new Map<number, Note>();

  const instruments = {
    caisse(t: number, rock: boolean, pas: number) {
      // la caisse claire sur les temps 2 et 4 ; ailleurs, des notes fantômes
      const temps = pas % 8 === 4;
      if (rock) {
        const n = temps
          ? jouerSon("batterie", "rim", t + flou(2), tr.snare, { force: nuance(1), gain: 1.4 })
          : jouerSon("batterie", "snare", t + flou(3), tr.snare, { force: nuance(pas % 2 ? 0.45 : 0.68) });
        if (!n) synthese.snare(t, temps);
        return;
      }
      // pop : des claps, et la caisse claire en douceur sur les temps
      if (!jouerSon("batterie", "clap", t + flou(3), tr.clap, { force: nuance(temps ? 0.95 : 0.65) })) synthese.clap(t);
      if (temps && !jouerSon("batterie", "snare", t + flou(2), tr.snare, { force: nuance(0.74) })) synthese.snare(t, false);
    },
    toms(t: number, pas: number) {
      const haut = pas < 15;
      if (!jouerSon("batterie", "tom", t + flou(3), haut ? tr.tomHaut : tr.tomBas, { couche: haut ? 0 : 1, force: nuance(0.9) }))
        synthese.snare(t, true);
    },
    charley(t: number, pas: number, rock: boolean, ouvert: boolean, tenue: number) {
      etouffer(charleyOuvert, t, 0.03);
      const force = accent(pas, 0.93, 0.76, 0.52) * (rock ? 1 : 0.88);
      const n = jouerSon("batterie", ouvert ? "open" : "hat", t + flou(4), tr.hat, {
        force: nuance(force),
        tenue: ouvert ? tenue : undefined,
        lache: 0.1,
      });
      if (!n) synthese.hat(t, rock, ouvert);
      charleyOuvert = ouvert ? n : null;
    },
    cymbale(t: number, pas: number) {
      const n =
        pas === 0
          ? jouerSon("batterie", "crash", t + flou(2), tr.crash, { force: nuance(0.95) })
          : jouerSon("batterie", "ride", t + flou(3), tr.ride, { force: nuance(accent(pas, 0.92, 0.75, 0.6)) });
      if (!n) synthese.crash(t);
    },
    basse(t: number, midi: number, tenue: number, force: number, rock: boolean) {
      const debut = t + flou(4);
      etouffer(derniereBasse, debut, 0.018);
      derniereBasse = jouerNote("basse", midi, debut, rock ? tr.basseRock : tr.bassePop, { force: nuance(force), tenue, lache: 0.06 });
      if (!derniereBasse) synthese.basse(t, midi, tenue, rock);
    },
    /** Deux guitares saturées, à gauche et à droite (deux vraies prises, comme en studio) ; étouffées de la paume si la note suivante arrive tout de suite */
    guitareRock(t: number, accord: Accord, tenue: number, etouffe: boolean) {
      let ok = true;
      [0, 1].forEach((cote) => {
        const debut = t + flou(5) + cote * 0.008;
        etouffer(guitaresRock[cote], debut, 0.015);
        const n = jouerSon("guitare-rock", accord.nom, debut, cote ? tr.guitareD : tr.guitareG, {
          couche: etouffe ? 1 : 0,
          prise: cote,
          force: nuance(etouffe ? 0.86 : 0.95),
          tenue: etouffe ? undefined : tenue,
          lache: 0.05,
        });
        guitaresRock[cote] = n;
        if (!n) ok = false;
      });
      if (!ok) synthese.guitareRock(t, accord, tenue, etouffe);
    },
    /** Guitare claire grattée : vers le bas sur les temps, vers le haut entre les temps */
    guitarePop(t: number, accord: Accord, pas: number, tenue: number) {
      const descente = pas % 4 === 0;
      const debut = t + flou(5);
      etouffer(guitarePop, debut, 0.03);
      guitarePop = jouerSon("guitare-pop", accord.nom, debut, tr.guitarePop, {
        couche: descente ? 0 : 1,
        force: nuance(accent(pas, 0.92, 0.72, 0.6)),
        tenue,
        lache: 0.09,
      });
      if (!guitarePop) synthese.guitarePop(t, accord, pas, tenue);
    },
    piano(t: number, midi: number, force: number, tenue: number, lache = 0.25) {
      const debut = t + flou(5);
      etouffer(touches.get(midi), debut, 0.05);
      const n = jouerNote("piano", midi, debut, tr.piano, { force: nuance(force), tenue, lache });
      if (n) touches.set(midi, n);
      else synthese.piano(t, midi, force * 0.4, tenue);
    },
    /** La voix chante une note à la fois : la suivante coupe doucement la précédente */
    voix(t: number, midi: number, tenue: number, force: number) {
      const debut = t + flou(4);
      etouffer(derniereVoix, debut, 0.03);
      derniereVoix = jouerNote("voix", midi, debut, tr.voix, { force: nuance(force), tenue, lache: 0.1 });
      if (!derniereVoix) synthese.voix(t, midi, tenue);
    },
  };

  return {
    ctx,
    charger,
    pret,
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
      reglerNiveau(kit);
      if (id === "voix") {
        // seulement les styles qui ont une voix (la pop)
        if (!k.contourVoix || !accord.voix) return;
        if (pas % 2 === 1) t += dureePas * SHUFFLE;
        return instruments.voix(t, accord.voix[k.contourVoix[pas]], Math.min(longueur, 3) * dureePas * 0.95, accent(pas, 0.9, 0.8, 0.72));
      }
      if (kit === 0) {
        switch (id) {
          case "kick":
            if (!jouerSon("electro", "kick", t, tr.kick, { prise: 0, force: 0.95 })) synthese.kick(t, false);
            return;
          case "snare":
            if (!jouerSon("electro", "snare", t, tr.snare, { prise: 0, force: 0.9 })) synthese.snare(t, true);
            return;
          case "hat": {
            // charleston ouvert sur les contretemps, comme une boîte à rythmes de house
            const ouvert = pas % 4 === 2;
            etouffer(charleyOuvert, t, 0.02);
            const n = ouvert
              ? jouerSon("electro", "open", t, tr.hat, { force: 0.85, gain: 0.5, tenue: Math.min(longueur, 2) * dureePas, lache: 0.06 })
              : jouerSon("electro", "hat", t, tr.hat, { prise: 0, force: accent(pas, 0.9, 0.8, 0.62), gain: 0.55 });
            charleyOuvert = ouvert ? n : null;
            if (!n) synthese.hat(t, false, false);
            return;
          }
          case "extra":
            if (!jouerSon("electro", "clap", t, tr.clap, { force: 0.95, gain: 1.4 })) synthese.clap(t);
            return;
          case "bass":
            return electro.bass(t, accord.basse + (pas % 2 === 1 ? 12 : 0), dureePas);
          case "melo":
            return electro.synthe(t, accord.notes[k.contour[pas]]);
        }
      }
      const rock = kit === 1;
      // un léger shuffle en pop
      if (!rock && pas % 2 === 1) t += dureePas * SHUFFLE;
      switch (id) {
        case "kick":
          if (!jouerSon("batterie", "kick", t + flou(1.5), tr.kick, { force: nuance(accent(pas, 0.96, 0.8, 0.66)), gain: rock ? 1 : 0.88 }))
            synthese.kick(t, true);
          return;
        case "snare":
          // roulement de toms à la fin de la grille (quatrième mesure, dernier temps)
          if (mesure % 4 === 3 && pas >= 13) return instruments.toms(t, pas);
          return instruments.caisse(t, rock, pas);
        case "hat":
          return instruments.charley(t, pas, rock, !rock && pas % 8 === 6, Math.min(longueur, 4) * dureePas);
        case "extra":
          return rock ? instruments.cymbale(t, pas) : instruments.guitarePop(t, accord, pas, Math.min(longueur + 3, 8) * dureePas);
        case "bass": {
          const note = accord.basse - 12 + (!rock && pas % 8 === 6 ? 7 : 0);
          return instruments.basse(t, note, Math.min(longueur, rock ? 2 : 6) * dureePas * 0.92, accent(pas, 0.95, 0.86, 0.76), rock);
        }
        case "melo": {
          if (rock) return instruments.guitareRock(t, accord, Math.min(longueur, 8) * dureePas * 0.95, longueur <= 1);
          const tenue = Math.min(longueur + 2, 10) * dureePas;
          instruments.piano(t, accord.notes[k.contour[pas]], accent(pas, 0.84, 0.72, 0.64), tenue);
          // la main gauche, au début de chaque demi-mesure
          if (pas % 8 === 0) {
            for (const grave of [accord.basse + 12, accord.notes[1] - 12]) instruments.piano(t + 0.006, grave, 0.56, tenue + 0.3, 0.3);
          }
          return;
        }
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
  // 24 chiffres : les liens d'avant la voix (six pistes) restent valables
  const m = /^#?m=([0-2])\.(\d{2,3})\.([0-9a-f]{24}(?:[0-9a-f]{4})?)$/i.exec(hash);
  if (!m) return null;
  const kit = Number(m[1]);
  const tempo = Math.min(160, Math.max(80, Number(m[2])));
  const grille = PISTES.map((_, p) => {
    const n = p * 4 < m[3].length ? parseInt(m[3].slice(p * 4, p * 4 + 4), 16) : 0;
    return Array.from({ length: NB_PAS }, (_, i) => Boolean(n & (1 << (NB_PAS - 1 - i))));
  });
  return { kit, tempo, grille };
}

/** Un motif au hasard, mais qui sonne bien (selon le style). */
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
          // clap (électro), cymbale (rock), guitare (pop)
          if (kit === 1) return i === 0 ? tirage(0.8) : false;
          if (kit === 2) return i % 2 === 0 ? tirage(0.85) : tirage(0.1);
          return i === 4 || i === 12 ? tirage(0.9) : tirage(0.04);
        case "bass":
          if (kit === 1) return i % 2 === 0 ? tirage(0.85) : tirage(0.1);
          return i % 2 === 0 ? tirage(0.55) : tirage(0.22);
        case "voix":
          return Boolean(KITS[kit].contourVoix) && (i % 2 === 0 ? tirage(0.3) : tirage(0.14));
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
  /** Les sons enregistrés ont été demandés (au premier « Lecture ») */
  let sonsDemandes = false;
  /** Jeton de l'accordage en cours (0 = aucun) */
  let accordage = 0;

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
    // Le nom des pistes suit le style (guitare, piano, synthé…)
    KITS[kit].pistes.forEach((nom, p) => {
      if (libelles[p]) libelles[p].textContent = nom;
      groupes[p]?.setAttribute("aria-label", nom);
      pads[p].forEach((b, i) => b.setAttribute("aria-label", `${nom}, pas ${i + 1}`));
    });
    // La ligne de la voix n'apparaît qu'avec les styles qui en ont une (la pop)
    const avecVoix = Boolean(KITS[kit].contourVoix);
    groupes.forEach((g, p) => {
      if (PISTES[p].id === "voix") g.hidden = !avecVoix;
    });
    if (groupes[focus.p]?.hidden) placerFocus(0, focus.i, false);
    // Après le premier « Lecture », les sons du nouveau style (en principe déjà là)
    if (moteur && sonsDemandes) void moteur.charger(kit);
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
          const n = PISTES.length;
          let q = (p + dp + n) % n;
          while (dp && groupes[q].hidden) q = (q + dp + n) % n;
          placerFocus(q, (i + di + NB_PAS) % NB_PAS);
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
  let contexteAudio: AudioContext | null = null;
  let fabrication: Promise<Moteur | null> | null = null;
  const reveiller = async () => {
    if (!moteur) {
      if (!fabrication) {
        try {
          // ouvert tout de suite, pendant le geste ; les instruments sont fabriqués juste après l'affichage
          contexteAudio = ouvrirContexte();
          contexteAudio.resume().catch(() => {});
        } catch {
          dire("Votre navigateur ne peut pas jouer de son ici, désolé.");
          return null;
        }
        fabrication = apresAffichage().then(() => {
          try {
            moteur = creerMoteur(contexteAudio!);
            moteur.reglerEcho(dureePas());
            return moteur;
          } catch {
            dire("Votre navigateur ne peut pas jouer de son ici, désolé.");
            fabrication = null;
            return null;
          }
        });
      }
      if (!(await fabrication)) return null;
    }
    const m = moteur!;
    if (m.ctx.state !== "running") await m.ctx.resume().catch(() => {});
    return m;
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
        if (grille[5][n] || (KITS[kit].contourVoix && grille[6][n])) envolerNote();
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

  const finAccordage = () => {
    accordage = 0;
    lecture.removeAttribute("aria-busy");
    racine.classList.remove("platine--accorde");
    texteLecture.textContent = joue ? "Pause" : "Lecture";
  };

  const demarrer = async () => {
    if (joue || accordage) return;
    // Rien n'est prêt : « Accordage… » s'affiche dès le geste, avant de fabriquer les instruments
    const jeton = !moteur || !moteur.pret(kit) ? (accordage = Date.now()) : 0;
    if (jeton) {
      lecture.setAttribute("aria-busy", "true");
      racine.classList.add("platine--accorde");
      texteLecture.textContent = "Accordage…";
    }
    const m = await reveiller();
    if (jeton && accordage !== jeton) return; // « Lecture » touché de nouveau : on annule
    if (!m || joue || (!jeton && accordage)) {
      if (jeton) finAccordage();
      return;
    }
    // Premier « Lecture » : on va chercher les instruments enregistrés (jamais avant)
    sonsDemandes = true;
    if (!m.pret(kit)) {
      dire("Accordage des instruments…");
      const charges = await Promise.race([m.charger(kit), attendre(7000).then(() => false)]);
      if (accordage !== jeton) return; // « Lecture » touché de nouveau : on annule
      if (!charges && !m.pret(kit)) dire("Les instruments arrivent : la platine joue ses sons de synthèse en attendant.");
    }
    if (jeton) finAccordage();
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

  const basculer = () => {
    if (accordage) {
      finAccordage();
      dire("");
    } else if (joue) arreter();
    else demarrer();
  };

  lecture.addEventListener("click", basculer);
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
      dire(`${KITS[k].style} : ${KITS[k].ambiance}.`);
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

  // Le morceau en image (format story), avec son lien : pour Instagram,
  // WhatsApp… (le module de l'image ne se charge qu'au premier partage)
  $<HTMLButtonElement>("[data-partager-image]").addEventListener("click", async (e) => {
    const bouton = e.currentTarget as HTMLButtonElement;
    const url = `${location.origin}${location.pathname}#${encoder(grille, kit, tempo)}`;
    compter("platine-partage-image");
    bouton.setAttribute("aria-busy", "true");
    try {
      const { imagePlatine } = await import("./platine-story");
      const avecVoix = Boolean(KITS[kit].contourVoix);
      const lignes = PISTES.map((p, i) => ({ nom: KITS[kit].pistes[i], couleur: p.couleur, pas: grille[i] })).filter(
        (_, i) => avecVoix || PISTES[i].id !== "voix",
      );
      const blob = await imagePlatine({ lignes, style: KITS[kit].style, tempo });
      await partagerImage({
        blob,
        nom: "mon-morceau-ragondins-farfelus.jpg",
        titre: "Mon morceau sur la platine enchantée",
        texte: "Écoute le morceau que j'ai composé sur la platine enchantée des Ragondins Farfelus. Tu peux faire mieux ?",
        lien: url,
        intitule: "Votre morceau est prêt",
        alt: "Votre morceau en format story : la grille des pistes allumées, le style et le tempo",
      });
    } catch {
      dire("L'image n'a pas pu se préparer : envoyez plutôt le lien.");
    } finally {
      bouton.removeAttribute("aria-busy");
    }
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


  // ---------- Départ : morceau partagé ou style par défaut ----------
  const partage = decoder(location.hash);
  if (partage) {
    charger(partage.grille, partage.kit, partage.tempo);
    $("[data-ami]").hidden = false;
  } else {
    charger(grille, KIT_DEPART, KITS[KIT_DEPART].tempo);
  }
  placerFocus(0, 0, false);
  deck.addEventListener("click", basculer);
}
