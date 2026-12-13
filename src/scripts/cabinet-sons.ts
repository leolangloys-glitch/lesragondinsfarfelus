// Le moteur des bruitages du cabinet de curiosités. Il n'est chargé que si le
// visiteur a allumé « Sons du cabinet » (src/scripts/sons.ts) : sinon, pas un
// octet de plus.
//
// Tout est synthétisé ici avec WebAudio : aucun fichier son, aucune banque de
// sons, donc aucun droit ni crédit. Des sons courts, bas et feutrés (filtre
// doux, petite salle de velours et de boiseries), jamais par-dessus la
// platine quand elle joue.
//
// Les sons suivent ce qui se passe dans la page sans toucher aux scripts des
// curiosités : classes et attributs observés (MutationObserver) et événements
// déjà envoyés par le cabinet (« cabinet:carte », « cabinet:decouverte »),
// plus « cabinet:son » pour demander un son précis (l'horloge du Conservateur).

import { contexte, oublierContexte, sonsActifs } from "./sons";

export type NomSon =
  | "active"
  | "rideaux"
  | "vitrine"
  | "carte"
  | "donne"
  | "envol"
  | "elue"
  | "enveloppe"
  | "trouble"
  | "boule"
  | "grimoire"
  | "page"
  | "voile"
  | "sceau"
  | "objet"
  | "reponse"
  | "carillon"
  | "legendaire"
  | "decouverte"
  | "tiroir"
  | "verrou"
  | "horloge"
  | "horloge-carillon";

// ======================================================================
// La chaîne de sortie : sons → petite salle → filtre doux → limiteur
// ======================================================================

interface Chaine {
  ctx: BaseAudioContext;
  sec: GainNode;
  bruit: AudioBuffer;
}

const chaines = new WeakMap<BaseAudioContext, Chaine>();

/** Réponse d'une petite salle feutrée (velours, boiseries), calculée une fois. */
function reponseSalle(ctx: BaseAudioContext) {
  const n = Math.round(ctx.sampleRate * 1.4);
  const b = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let canal = 0; canal < 2; canal++) {
    const d = b.getChannelData(canal);
    let lisse = 0;
    for (let i = 0; i < n; i++) {
      const t = i / ctx.sampleRate;
      lisse += 0.42 * (Math.random() * 2 - 1 - lisse);
      d[i] = t < 0.012 ? 0 : lisse * Math.exp(-t * 4.4);
    }
  }
  return b;
}

function bruitBlanc(ctx: BaseAudioContext) {
  const n = ctx.sampleRate * 2;
  const b = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  return b;
}

function preparer(ctx: BaseAudioContext): Chaine {
  const deja = chaines.get(ctx);
  if (deja) return deja;
  const maitre = ctx.createGain();
  maitre.gain.value = 0.55;
  const doux = ctx.createBiquadFilter();
  doux.type = "lowpass";
  doux.frequency.value = 6500;
  doux.Q.value = 0.5;
  const limiteur = ctx.createDynamicsCompressor();
  limiteur.threshold.value = -16;
  limiteur.knee.value = 12;
  limiteur.ratio.value = 6;
  limiteur.attack.value = 0.003;
  limiteur.release.value = 0.25;
  maitre.connect(doux);
  doux.connect(limiteur);
  limiteur.connect(ctx.destination);
  const salle = ctx.createConvolver();
  salle.buffer = reponseSalle(ctx);
  const retour = ctx.createGain();
  retour.gain.value = 0.3;
  salle.connect(retour);
  retour.connect(maitre);
  const sec = ctx.createGain();
  sec.connect(maitre);
  sec.connect(salle);
  const chaine = { ctx, sec, bruit: bruitBlanc(ctx) };
  chaines.set(ctx, chaine);
  return chaine;
}

// ======================================================================
// Les briques : un ton, un souffle filtré, une cloche, une boîte à musique
// ======================================================================

function enveloppe(g: AudioParam, t: number, pic: number, attaque: number, duree: number) {
  g.setValueAtTime(0.0001, t);
  g.exponentialRampToValueAtTime(Math.max(pic, 0.0002), t + attaque);
  g.exponentialRampToValueAtTime(0.0001, t + Math.max(duree, attaque + 0.01));
}

function vers(c: Chaine, pan = 0, panA?: number, t = 0, duree = 0): AudioNode {
  if ((!pan && panA === undefined) || typeof c.ctx.createStereoPanner !== "function") return c.sec;
  const p = c.ctx.createStereoPanner();
  p.pan.setValueAtTime(pan, t);
  if (panA !== undefined) p.pan.linearRampToValueAtTime(panA, t + duree);
  p.connect(c.sec);
  return p;
}

interface OptionsTon {
  type?: OscillatorType;
  pic?: number;
  attaque?: number;
  duree?: number;
  glisse?: number;
  pan?: number;
  vibrato?: { f: number; cents: number };
}

function ton(c: Chaine, f: number, t: number, o: OptionsTon = {}) {
  const { type = "sine", pic = 0.05, attaque = 0.005, duree = 0.5, glisse, pan = 0, vibrato } = o;
  const osc = c.ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(f, t);
  if (glisse) osc.frequency.exponentialRampToValueAtTime(glisse, t + duree);
  const g = c.ctx.createGain();
  enveloppe(g.gain, t, pic, attaque, duree);
  osc.connect(g);
  g.connect(vers(c, pan));
  if (vibrato) {
    const lfo = c.ctx.createOscillator();
    lfo.frequency.value = vibrato.f;
    const profondeur = c.ctx.createGain();
    profondeur.gain.value = vibrato.cents;
    lfo.connect(profondeur);
    profondeur.connect(osc.detune);
    lfo.start(t);
    lfo.stop(t + duree + 0.05);
  }
  osc.start(t);
  osc.stop(t + duree + 0.05);
}

interface OptionsSouffle {
  duree: number;
  pic: number;
  attaque?: number;
  filtre?: BiquadFilterType;
  de: number;
  a?: number;
  q?: number;
  pan?: number;
  panA?: number;
}

function souffle(c: Chaine, t: number, o: OptionsSouffle, modulation?: AudioNode) {
  const { duree, pic, attaque = 0.01, filtre = "bandpass", de, a, q = 1, pan = 0, panA } = o;
  const s = c.ctx.createBufferSource();
  s.buffer = c.bruit;
  s.loop = true;
  const f = c.ctx.createBiquadFilter();
  f.type = filtre;
  f.frequency.setValueAtTime(de, t);
  if (a) f.frequency.exponentialRampToValueAtTime(a, t + duree);
  f.Q.value = q;
  const g = c.ctx.createGain();
  enveloppe(g.gain, t, pic, attaque, duree);
  s.connect(f);
  if (modulation) {
    f.connect(modulation);
    modulation.connect(g);
  } else f.connect(g);
  g.connect(vers(c, pan, panA, t, duree));
  s.start(t, Math.random() * 1.5);
  s.stop(t + duree + 0.05);
}

/** Un frottement qui craque (cuir, bois) : un souffle haché par un battement. */
function craquement(c: Chaine, t: number, duree: number, pic: number, frequence = 520) {
  const hache = c.ctx.createGain();
  hache.gain.value = 0.5;
  const lfo = c.ctx.createOscillator();
  lfo.type = "square";
  lfo.frequency.setValueAtTime(22, t);
  lfo.frequency.linearRampToValueAtTime(34, t + duree);
  const profondeur = c.ctx.createGain();
  profondeur.gain.value = 0.5;
  lfo.connect(profondeur);
  profondeur.connect(hache.gain);
  lfo.start(t);
  lfo.stop(t + duree + 0.05);
  souffle(c, t, { duree, pic, attaque: 0.04, filtre: "bandpass", de: frequence, a: frequence * 0.8, q: 3 }, hache);
}

/** Un petit choc sourd (bois, carton) : un ton qui descend très vite. */
function choc(c: Chaine, t: number, o: { de?: number; a?: number; pic?: number; duree?: number; pan?: number } = {}) {
  const { de = 180, a = 95, pic = 0.15, duree = 0.1, pan = 0 } = o;
  ton(c, de, t, { pic, attaque: 0.003, duree, glisse: a, pan });
}

/** Une petite cloche (partiels légèrement inharmoniques). */
function cloche(c: Chaine, f: number, t: number, pic: number, duree: number, pan = 0) {
  const partiels: [number, number][] = [
    [1, 1],
    [2, 0.3],
    [2.76, 0.18],
    [4.07, 0.05],
  ];
  partiels.forEach(([r, a], i) => ton(c, f * r, t, { pic: pic * a, attaque: 0.003, duree: duree / (1 + i * 0.7), pan }));
}

/** Une note de boîte à musique. */
function boite(c: Chaine, f: number, t: number, pic: number, pan = 0) {
  ton(c, f, t, { pic, attaque: 0.002, duree: 1.1, pan });
  ton(c, f * 2, t, { pic: pic * 0.16, attaque: 0.002, duree: 0.45, pan });
  ton(c, f * 3, t, { pic: pic * 0.04, attaque: 0.001, duree: 0.12, pan });
}

const hasard = (min: number, max: number) => min + Math.random() * (max - min);

// ======================================================================
// Les bruitages
// ======================================================================

type Son = (c: Chaine, t: number) => void;

const SONS: Record<NomSon, Son> = {
  // « Ting-ting » : les sons viennent d'être allumés
  active: (c, t) => {
    boite(c, 659.25, t, 0.16, -0.15);
    boite(c, 987.77, t + 0.1, 0.13, 0.15);
  },

  // Les rideaux : les anneaux de laiton sur la tringle, puis le velours qui glisse des deux côtés
  rideaux: (c, t) => {
    for (let i = 0; i < 6; i++) {
      const tt = t + i * 0.055 + hasard(0, 0.02);
      const cote = i % 2 ? 0.55 : -0.55;
      ton(c, hasard(1800, 2100), tt, { pic: 0.018, attaque: 0.001, duree: 0.07, pan: cote });
      ton(c, hasard(2700, 3000), tt, { pic: 0.01, attaque: 0.001, duree: 0.05, pan: cote });
    }
    souffle(c, t + 0.05, { duree: 1.7, pic: 0.22, attaque: 0.35, de: 1100, a: 420, q: 0.7, pan: -0.65 });
    souffle(c, t + 0.12, { duree: 1.6, pic: 0.2, attaque: 0.35, de: 1000, a: 380, q: 0.7, pan: 0.65 });
    souffle(c, t, { duree: 1.2, pic: 0.18, attaque: 0.25, filtre: "lowpass", de: 320, a: 160, q: 0.5 });
  },

  // Une vitrine s'ouvre : le loquet, puis le verre qui tinte
  vitrine: (c, t) => {
    souffle(c, t, { duree: 0.03, pic: 0.12, attaque: 0.001, de: 2400, q: 3 });
    choc(c, t + 0.005, { de: 240, a: 130, pic: 0.14, duree: 0.08 });
    cloche(c, 1318.51, t + 0.06, 0.05, 1.1, 0.1);
  },

  // Une carte se retourne : le carton qui claque doucement
  carte: (c, t) => {
    const pan = hasard(-0.2, 0.2);
    souffle(c, t, { duree: 0.06, pic: 0.11, attaque: 0.004, de: 2600, a: 1500, q: 1.2, pan });
    choc(c, t + 0.035, { de: 170, a: 110, pic: 0.07, duree: 0.06, pan });
  },

  // La donne du tour de cartes : seize cartes posées en éventail
  donne: (c, t) => {
    for (let i = 0; i < 16; i++) {
      souffle(c, t + i * 0.042 + hasard(0, 0.012), {
        duree: 0.035,
        pic: hasard(0.05, 0.08),
        attaque: 0.002,
        de: hasard(2200, 3000),
        q: 1.4,
        pan: -0.5 + i / 15,
      });
    }
  },

  // Une vague de cartes s'envole
  envol: (c, t) => souffle(c, t, { duree: 0.42, pic: 0.08, attaque: 0.09, de: 600, a: 2200, q: 1.1, pan: -0.2, panA: 0.3 }),

  // La dernière carte brille
  elue: (c, t) => {
    cloche(c, 1318.51, t, 0.05, 1.6);
    ton(c, 329.63, t, { pic: 0.04, attaque: 0.25, duree: 1.4 });
  },

  // L'enveloppe scellée : le sceau de cire qui craque, puis le papier
  enveloppe: (c, t) => {
    for (let i = 0; i < 4; i++) {
      souffle(c, t + i * 0.018 + hasard(0, 0.01), { duree: 0.025, pic: 0.09, attaque: 0.001, de: hasard(900, 1600), q: 2 });
    }
    choc(c, t + 0.01, { de: 320, a: 160, pic: 0.06, duree: 0.05 });
    souffle(c, t + 0.12, { duree: 0.5, pic: 0.08, attaque: 0.06, de: 1800, a: 2600, q: 0.8, pan: 0.2, panA: -0.2 });
  },

  // La boule se trouble : un souffle et un accord qui frémit
  trouble: (c, t) => {
    [220, 277.18, 329.63].forEach((f, i) =>
      ton(c, f, t + i * 0.08, { pic: 0.035, attaque: 0.9, duree: 2.8, vibrato: { f: 4.5 + i * 0.7, cents: 9 }, pan: (i - 1) * 0.4 }),
    );
    souffle(c, t, { duree: 2.6, pic: 0.05, attaque: 1, filtre: "lowpass", de: 380, a: 900, q: 0.6 });
  },

  // La boule s'éclaircit : du cristal qui chante
  boule: (c, t) => {
    [880, 1108.73, 1318.51].forEach((f, i) =>
      ton(c, f, t + i * 0.09, { pic: 0.04, attaque: 0.04, duree: 2.2, vibrato: { f: 5.5, cents: 5 }, pan: (i - 1) * 0.35 }),
    );
    ton(c, 220, t, { pic: 0.05, attaque: 0.05, duree: 1.6 });
  },

  // Le grimoire : le fermoir saute, le cuir craque, le plat se pose
  grimoire: (c, t) => {
    ton(c, 1760, t, { pic: 0.03, attaque: 0.001, duree: 0.09 });
    ton(c, 2637, t + 0.002, { pic: 0.014, attaque: 0.001, duree: 0.06 });
    souffle(c, t + 0.05, { duree: 0.06, pic: 0.08, attaque: 0.002, de: 2000, q: 2.5 });
    craquement(c, t + 0.15, 0.7, 0.1);
    choc(c, t + 0.95, { de: 120, a: 70, pic: 0.16, duree: 0.2 });
    souffle(c, t + 0.95, { duree: 0.18, pic: 0.05, attaque: 0.005, filtre: "lowpass", de: 600, q: 0.6 });
  },

  // Une page du grimoire tourne
  page: (c, t) => {
    souffle(c, t, { duree: 0.38, pic: 0.09, attaque: 0.05, de: 1300, a: 3200, q: 0.9, pan: 0.3, panA: -0.3 });
    souffle(c, t + 0.02, { duree: 0.3, pic: 0.05, attaque: 0.04, filtre: "lowpass", de: 900, q: 0.5 });
  },

  // La vitre givrée de la boutique s'éclaircit… presque
  voile: (c, t) => {
    souffle(c, t, { duree: 0.9, pic: 0.035, attaque: 0.25, de: 2400, a: 3400, q: 2 });
    ton(c, 660, t, { pic: 0.025, attaque: 0.25, duree: 1, glisse: 880 });
    ton(c, 990, t + 0.05, { pic: 0.02, attaque: 0.25, duree: 1, glisse: 1320 });
  },

  // « Pas si vite ! » : le voile retombe, le sceau se plante
  sceau: (c, t) => {
    choc(c, t, { de: 150, a: 85, pic: 0.15, duree: 0.14 });
    souffle(c, t, { duree: 0.09, pic: 0.07, attaque: 0.002, filtre: "lowpass", de: 500, q: 0.7 });
  },

  // Un objet de la boutique choisi
  objet: (c, t) => {
    ton(c, 880, t, { pic: 0.03, attaque: 0.001, duree: 0.05 });
    souffle(c, t, { duree: 0.02, pic: 0.03, attaque: 0.001, de: 1500, q: 2 });
  },

  // Une réponse donnée au miroir de poche : une goutte de verre
  reponse: (c, t) => {
    ton(c, 740, t, { pic: 0.035, attaque: 0.005, duree: 0.5, glisse: 700 });
    ton(c, 1480, t + 0.03, { pic: 0.012, attaque: 0.005, duree: 0.35 });
  },

  // Nouvelle carte dans la collection : un carillon de boîte à musique
  carillon: (c, t) =>
    [783.99, 987.77, 1174.66, 1567.98].forEach((f, i) => boite(c, f, t + i * 0.11, 0.11 - i * 0.012, -0.3 + i * 0.2)),

  // La carte légendaire : un arpège doré qui monte, puis un accord qui scintille
  legendaire: (c, t) => {
    [523.25, 659.25, 783.99, 987.77, 1174.66, 1318.51].forEach((f, i) => boite(c, f, t + i * 0.09, 0.09, -0.4 + i * 0.16));
    [261.63, 392, 659.25, 987.77].forEach((f, i) => {
      ton(c, f, t + 0.55, { pic: 0.03, attaque: 0.35, duree: 2.6, pan: (i - 1.5) * 0.3 });
      ton(c, f * 1.003, t + 0.55, { pic: 0.02, attaque: 0.4, duree: 2.6, pan: -(i - 1.5) * 0.3 });
    });
    for (let i = 0; i < 5; i++) {
      ton(c, [1567.98, 1760, 2093][i % 3], t + 0.7 + i * 0.23 + hasard(0, 0.08), {
        pic: 0.012,
        attaque: 0.002,
        duree: 0.5,
        pan: hasard(-0.5, 0.5),
      });
    }
  },

  // Une curiosité découverte (quand elle ne donne pas de carte)
  decouverte: (c, t) => {
    cloche(c, 880, t, 0.045, 1.2, -0.15);
    cloche(c, 1174.66, t + 0.12, 0.04, 1.3, 0.15);
  },

  // Le tiroir secret : le bois qui glisse, le tiroir qui bute, une clochette
  tiroir: (c, t) => {
    craquement(c, t, 0.5, 0.12, 380);
    souffle(c, t, { duree: 0.5, pic: 0.1, attaque: 0.05, filtre: "lowpass", de: 450, a: 300, q: 0.6 });
    choc(c, t + 0.5, { de: 180, a: 100, pic: 0.18, duree: 0.12 });
    cloche(c, 1046.5, t + 0.62, 0.05, 1.6, 0.2);
  },

  // Le tiroir est encore fermé à clé : il bute trois fois
  verrou: (c, t) => {
    for (let i = 0; i < 3; i++) {
      choc(c, t + i * 0.075, { de: 210, a: 140, pic: 0.1, duree: 0.05 });
      souffle(c, t + i * 0.075, { duree: 0.025, pic: 0.05, attaque: 0.001, de: 1300, q: 2.5 });
    }
  },

  // L'horloge du Conservateur : la clé qui remonte le ressort, puis tic… tac
  horloge: (c, t) => {
    for (let i = 0; i < 5; i++) {
      souffle(c, t + i * 0.055, { duree: 0.014, pic: 0.07, attaque: 0.001, de: 2300, q: 4 });
      ton(c, 1400, t + i * 0.055, { pic: 0.015, attaque: 0.001, duree: 0.02 });
    }
    souffle(c, t + 0.5, { duree: 0.018, pic: 0.05, attaque: 0.001, de: 2600, q: 5, pan: 0.1 });
    souffle(c, t + 1, { duree: 0.018, pic: 0.045, attaque: 0.001, de: 1900, q: 5, pan: -0.1 });
  },

  // L'horloge sonne : un petit air de boîte à musique composé pour le cabinet
  "horloge-carillon": (c, t) => {
    const air: [number, number][] = [
      [783.99, 0],
      [987.77, 0.18],
      [1174.66, 0.36],
      [987.77, 0.54],
      [1046.5, 0.72],
      [880, 0.9],
      [739.99, 1.08],
      [880, 1.26],
      [783.99, 1.5],
    ];
    air.forEach(([f, d], i) => boite(c, f, t + d, i === air.length - 1 ? 0.12 : 0.09, Math.sin(i) * 0.3));
    [196, 293.66, 196, 261.63, 196].forEach((f, i) => ton(c, f, t + i * 0.36, { pic: 0.04, attaque: 0.003, duree: 0.6 }));
    [392, 493.88, 587.33].forEach((f) => ton(c, f, t + 1.5, { pic: 0.03, attaque: 0.01, duree: 1.8 }));
  },
};

export const NOMS_SONS = Object.keys(SONS) as NomSon[];

/**
 * Volume de chaque bruitage, pour qu'ils s'entendent tous sur le haut-parleur
 * d'un téléphone sans qu'aucun ne domine : les petits bruits (carton, papier,
 * cliquet) autour de -22 dB, les mélodies autour de -15 dB.
 */
const VOLUMES: Partial<Record<NomSon, number>> = {
  carte: 2,
  donne: 2.1,
  envol: 2.6,
  enveloppe: 2.2,
  page: 2,
  objet: 2.7,
  reponse: 2.4,
  horloge: 2.5,
  voile: 1.4,
  decouverte: 1.6,
};

/** Programme un bruitage dans un contexte audio (aussi un contexte hors ligne, pour les tests). */
export function programmer(nom: NomSon, ctx: BaseAudioContext, t = ctx.currentTime + 0.01) {
  const c = preparer(ctx);
  const volume = VOLUMES[nom];
  if (!volume) return SONS[nom](c, t);
  const bus = ctx.createGain();
  bus.gain.value = volume;
  bus.connect(c.sec);
  SONS[nom]({ ...c, sec: bus }, t);
}

// ======================================================================
// Jouer : quand, et pas trop souvent
// ======================================================================

/** Écart minimal entre deux fois le même son (secondes) */
const ECARTS: Partial<Record<NomSon, number>> = { carte: 0.06, envol: 0.22, page: 0.2, reponse: 0.08, objet: 0.08 };
const derniers = new Map<NomSon, number>();
let dernierSonDeCarte = 0;

export function jouer(nom: NomSon) {
  const ctx = contexte();
  if (!ctx || ctx.state === "closed" || !sonsActifs() || document.hidden || !(nom in SONS)) return;
  // La platine garde sa propre musique : pas de bruitage par-dessus
  if (document.querySelector(".platine--joue")) return;
  const t = ctx.currentTime + 0.01;
  if (t - (derniers.get(nom) ?? -9) < (ECARTS[nom] ?? 0.12)) return;
  derniers.set(nom, t);
  if (nom === "carillon" || nom === "legendaire") dernierSonDeCarte = performance.now();
  try {
    programmer(nom, ctx, t);
    // (pour les tests : quel son vient de partir)
    window.dispatchEvent(new CustomEvent("cabinet:son-joue", { detail: nom }));
  } catch {
    /* un navigateur ancien : tant pis pour ce son */
  }
}

// ======================================================================
// Écouter la page
// ======================================================================

/** Classe ajoutée à un élément → son */
const CLASSES_AJOUTEES: [string, NomSon][] = [
  ["tc--donne", "donne"],
  ["tc-place--retrait", "envol"],
  ["tc-place--elue", "elue"],
  ["tc-env--ouverte", "enveloppe"],
  ["tc-env--retournee", "carte"],
  ["voyance--transe", "trouble"],
  ["voyance--horoscope", "boule"],
  ["chapitre--dessous", "page"],
  ["echoppe--souleve", "voile"],
  ["presentoir__objet--actif", "objet"],
  ["choisie", "reponse"],
  ["tiroir--ouvert", "tiroir"],
  ["tiroir--secoue", "verrou"],
];
/** Classe retirée → son */
const CLASSES_RETIREES: [string, NomSon][] = [["echoppe--souleve", "sceau"]];

const aLaClasse = (valeur: string | null, nom: string) => (valeur ?? "").split(/\s+/).includes(nom);

let enMarche = false;
let pauseAuto = false;
const nettoyages: (() => void)[] = [];
let carteAttendue: { son: NomSon; minuterie: number } | null = null;

function ecouter(cible: EventTarget, type: string, f: EventListener, options?: AddEventListenerOptions) {
  cible.addEventListener(type, f, options);
  nettoyages.push(() => cible.removeEventListener(type, f, options));
}

/** Une carte vient de se retourner : son, puis le carillon si elle est nouvelle. */
function carteRetournee() {
  jouer("carte");
  if (!carteAttendue) return;
  const { son, minuterie } = carteAttendue;
  carteAttendue = null;
  clearTimeout(minuterie);
  setTimeout(() => jouer(son), son === "legendaire" ? 520 : 380);
}

function surMutations(liste: MutationRecord[]) {
  for (const m of liste) {
    const el = m.target as Element;
    if (m.attributeName === "data-face") {
      if (m.oldValue === "verso" && el.getAttribute("data-face") === "recto") carteRetournee();
      continue;
    }
    if (m.attributeName === "data-etat") {
      if (el.hasAttribute("data-grimoire") && m.oldValue === "ferme" && el.getAttribute("data-etat") !== "ferme") jouer("grimoire");
      continue;
    }
    const avant = m.oldValue;
    const apres = el.getAttribute("class");
    if (el === document.documentElement) {
      if (aLaClasse(apres, "rideaux-ouverts") && !aLaClasse(avant, "rideaux-ouverts")) jouer("rideaux");
      continue;
    }
    for (const [classe, son] of CLASSES_AJOUTEES) if (aLaClasse(apres, classe) && !aLaClasse(avant, classe)) jouer(son);
    for (const [classe, son] of CLASSES_RETIREES) if (!aLaClasse(apres, classe) && aLaClasse(avant, classe)) jouer(son);
  }
}

/** Allume l'écoute de la page (une seule fois par page). */
export function demarrer() {
  if (enMarche) return;
  enMarche = true;

  const observateur = new MutationObserver(surMutations);
  observateur.observe(document.documentElement, {
    attributes: true,
    attributeOldValue: true,
    subtree: true,
    attributeFilter: ["class", "data-face", "data-etat"],
  });
  nettoyages.push(() => observateur.disconnect());

  // Une vitrine du meuble (ou une « autre vitrine ») qu'on ouvre
  const vitrine = (e: Event) => {
    const lien = (e.target as Element | null)?.closest?.(".vitrine, .autres__carte");
    if (!lien) return;
    // clavier : le « clic » arrive sans pointeur (detail 0)
    if (e.type === "click" && (e as MouseEvent).detail !== 0) return;
    jouer("vitrine");
  };
  ecouter(document, "pointerdown", vitrine);
  ecouter(document, "click", vitrine);

  // Une carte gagnée : le carillon attend que la carte se retourne (1,3 s au plus).
  // Une carte en finition dorée (même déjà dans l'album) : l'arpège doré.
  ecouter(window, "cabinet:carte", (e) => {
    const d = (e as CustomEvent<{ id: string; nouvelle: boolean; finition?: string | null }>).detail;
    const doree = d?.finition === "doree";
    if (!d?.nouvelle && !doree) return;
    const son: NomSon = d.id === "secret-passe-miroir" || doree ? "legendaire" : "carillon";
    if (carteAttendue) clearTimeout(carteAttendue.minuterie);
    carteAttendue = {
      son,
      minuterie: window.setTimeout(() => {
        carteAttendue = null;
        jouer(son);
      }, 1300),
    };
  });

  // Une curiosité découverte : une cloche, sauf si une carte sonne déjà
  ecouter(window, "cabinet:decouverte", () => {
    setTimeout(() => {
      if (!carteAttendue && performance.now() - dernierSonDeCarte > 1500) jouer("decouverte");
    }, 150);
  });

  // Un son demandé directement (l'horloge du Conservateur)
  ecouter(window, "cabinet:son", (e) => jouer((e as CustomEvent<NomSon>).detail));

  // La chaîne de sortie (écho de la salle, souffle) se calcule au repos dès
  // que le contexte audio existe (il naît au premier geste) : jamais pendant
  // la réponse à un geste, où elle retardait l'image suivante.
  let prechauffe = 0;
  const prechauffer = () => {
    const ctx = contexte();
    if (prechauffe || !ctx || ctx.state === "closed" || chaines.has(ctx)) return;
    const faire = () => {
      prechauffe = 0;
      const c = contexte();
      if (enMarche && c && c.state !== "closed") preparer(c);
    };
    prechauffe =
      "requestIdleCallback" in window ? requestIdleCallback(faire, { timeout: 1500 }) : window.setTimeout(faire, 300);
  };
  for (const g of ["pointerup", "keyup"]) ecouter(window, g, prechauffer, { passive: true });
  prechauffer();
  nettoyages.push(() => {
    if (!prechauffe) return;
    if ("cancelIdleCallback" in window) cancelIdleCallback(prechauffe);
    else clearTimeout(prechauffe);
    prechauffe = 0;
  });

  // Onglet caché : le son se met en pause, et reprend au retour
  ecouter(document, "visibilitychange", () => {
    const ctx = contexte();
    if (!ctx) return;
    if (document.hidden) {
      if (ctx.state === "running") {
        pauseAuto = true;
        void ctx.suspend().catch(() => {});
      }
    } else if (pauseAuto) {
      pauseAuto = false;
      void ctx.resume().catch(() => {});
    }
  });

  // Départ de la page : mise en pause si la page est gardée en mémoire
  // (bouton retour), sinon le contexte est fermé proprement
  ecouter(window, "pagehide", (e) => {
    const ctx = contexte();
    if (!ctx) return;
    if ((e as PageTransitionEvent).persisted) {
      if (ctx.state === "running") {
        pauseAuto = true;
        void ctx.suspend().catch(() => {});
      }
    } else {
      void ctx.close().catch(() => {});
      oublierContexte();
    }
  });
  ecouter(window, "pageshow", (e) => {
    const ctx = contexte();
    if (!(e as PageTransitionEvent).persisted || !ctx || !pauseAuto) return;
    pauseAuto = false;
    void ctx.resume().catch(() => {});
  });
}

/** Les sons sont coupés : plus d'écoute, le contexte audio est fermé. */
export function arreter() {
  enMarche = false;
  nettoyages.splice(0).forEach((f) => f());
  if (carteAttendue) clearTimeout(carteAttendue.minuterie);
  carteAttendue = null;
  const ctx = contexte();
  if (ctx) {
    oublierContexte();
    void ctx.close().catch(() => {});
  }
}
