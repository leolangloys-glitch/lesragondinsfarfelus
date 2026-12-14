/**
 * Le rideau de scène du cabinet de curiosités.
 *
 * Un rideau de spectacle d'aujourd'hui (Léo, 14/12/2026 : « ça fait vieux
 * rideau… un vrai rideau de spectacle de scène, qui s'ouvre quand on ouvre la
 * page ») : deux grands pans de velours, sans lambrequin, sans glands ni
 * franges, éclairés par une poursuite. À l'arrivée, la lumière monte, puis il
 * s'ouvre tout seul « à la grecque » : chaque pan file vers sa coulisse, le
 * bas suit avec retard et se balance, puis les deux pans sortent de l'écran.
 *
 * - Au repos : une simple image (rendue d'avance par ce même code avec
 *   `rendreRepos`, dans `public/cabinet/rideaux/`), légère et immédiate.
 * - Juste après le premier affichage, WebGL (sans bibliothèque) se prépare ;
 *   il anime l'ouverture. Il dessine dans un travailleur (OffscreenCanvas,
 *   `cabinet-rideaux-travail.ts`) : la page reste libre pendant l'ouverture
 *   (mesuré : 1 200 ms de travail du fil principal → 10 ms). Sans
 *   travailleur, il dessine ici. Sans WebGL, ou s'il tarde : les pans glissent
 *   en CSS.
 *
 * Le velours est calculé, pas photographié : aucune texture, aucun droit.
 * Tout est exprimé dans un « écran de référence » (390 × 844 sur téléphone,
 * 1440 × 900 sur grand écran) puis étiré à la taille réelle, comme l'image de
 * repos : la première image animée est identique à l'image fixe.
 */

export type Format = {
  nom: "portrait" | "paysage";
  /** plis par pan */
  plis: number;
  /** écran de référence (px CSS) */
  ref: readonly [number, number];
  /** largeur du pan replié contre sa coulisse, en part de sa largeur fermé */
  replie: number;
};

export const FORMATS: Record<Format["nom"], Format> = {
  portrait: { nom: "portrait", plis: 7, ref: [390, 844], replie: 0.2 },
  paysage: { nom: "paysage", plis: 13, ref: [1440, 900], replie: 0.12 },
};

/** Même seuil que la feuille de style (`min-aspect-ratio: 1/1`). */
export const formatActuel = (): Format =>
  matchMedia("(min-aspect-ratio: 1/1)").matches ? FORMATS.paysage : FORMATS.portrait;

const NR = 64; // rangées simulées, du haut (0) au bas de l'écran (63)
const XO = -0.004; // bord extérieur du pan, juste hors de l'écran
const W0 = 0.5 - XO; // largeur d'un pan fermé
/**
 * Le tirage (s) ; la sortie vers les coulisses, qui commence avant la fin du
 * tirage (s), et sa durée (s) ; la fin de l'animation (s).
 */
export const DUREES = { tirage: 1.2, sortie: 0.8, glisse: 0.65, fin: 1.7 };
/** Distance de la sortie au-delà du pan replié (part de l'écran) : le bas qui traîne et l'ombre sortent aussi. */
const SORTIE = 0.3;

/** Le geste de la main qui tire : départ doux, élan, arrivée freinée. */
const tirage = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 3) * (1 + 3 * t));

/**
 * Un pan de rideau : chaque rangée suit le geste avec un retard qui grandit
 * vers le bas (le velours est lourd), sur un ressort de moins en moins amorti
 * (le bas dépasse et se balance) ; les rangées voisines se tiennent entre
 * elles.
 */
export class Pan {
  readonly etat = new Float32Array(NR * 4); // bord intérieur, pente, vitesse, 0
  private x = new Float32Array(NR).fill(0.5);
  private vx = new Float32Array(NR);
  private t = 0;
  private readonly fin: number;

  constructor(
    f: Format,
    private retard = 0,
    private ressort = 1,
  ) {
    this.fin = XO + W0 * f.replie;
    this.ecrire();
  }

  /** Avance la simulation jusqu'au temps `t` (s). */
  avancer(t: number) {
    const D = DUREES.tirage;
    let reste = Math.min(t - this.t, 0.1);
    this.t = t;
    while (reste > 1e-6) {
      const dt = Math.min(reste, 1 / 240);
      reste -= dt;
      const tc = t - reste;
      // la tringle : suit exactement la main
      const x0 = 0.5 + (this.fin - 0.5) * tirage((tc - this.retard) / D);
      this.vx[0] = (x0 - this.x[0]) / dt;
      this.x[0] = x0;
      for (let i = 1; i < NR; i++) {
        const v = i / (NR - 1);
        const p = tirage((tc - this.retard - 0.04 - 0.24 * Math.pow(v, 1.4)) / D);
        const cible = 0.5 + (this.fin - 0.5) * p;
        const w = 2 * Math.PI * (2.3 - 1.15 * v) * this.ressort;
        const amort = 0.92 - 0.6 * v;
        const voisin = i < NR - 1 ? this.x[i + 1] : this.x[i];
        const a = w * w * (cible - this.x[i]) - 2 * amort * w * this.vx[i] + 420 * (this.x[i - 1] + voisin - 2 * this.x[i]);
        this.vx[i] += a * dt;
      }
      // le bas qui se balance ne passe jamais derrière le bord extérieur
      for (let i = 1; i < NR; i++) this.x[i] = Math.max(this.x[i] + this.vx[i] * dt, XO + 0.004);
    }
    this.ecrire();
  }

  /** Décalage vers la coulisse au temps `t` (part de l'écran) : le pan replié prend de l'élan et sort. */
  sortie(t: number) {
    const p = Math.min(Math.max((t - this.retard - DUREES.sortie) / DUREES.glisse, 0), 1);
    return p * p * (this.fin - XO + SORTIE);
  }

  private ecrire() {
    const e = this.etat;
    for (let i = 0; i < NR; i++) {
      const a = this.x[Math.max(i - 1, 0)];
      const b = this.x[Math.min(i + 1, NR - 1)];
      e[i * 4] = this.x[i];
      e[i * 4 + 1] = ((b - a) / (Math.min(i + 1, NR - 1) - Math.max(i - 1, 0))) * (NR - 1);
      e[i * 4 + 2] = this.vx[i];
      e[i * 4 + 3] = 0;
    }
  }
}

/* ------------------------------------------------------------------------ */
/*  Les shaders                                                             */
/* ------------------------------------------------------------------------ */

/* Ce qui varie lentement (le tracé des plis, la lumière, la teinte) est
   calculé aux sommets d'une grille fine ; le relief est calculé à chaque pixel. */
const COMMUN = /* glsl */ `
const float XO = ${XO.toFixed(4)};
const float W0 = ${W0.toFixed(4)};
const float TAU = 6.28318531;
const float PI = 3.14159265;
float h21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}`;

const SOMMETS = /* glsl */ `
attribute vec2 aG;
uniform vec4 uR[${NR}];
uniform float uSens;
uniform vec2 uRef;
uniform float uPlis;
uniform float uGraine;
uniform float uSortie;
varying vec4 vA; // position (part de l'écran depuis le bord extérieur), hauteur, largeur du pan, pente du bord
varying vec4 vB; // vitesse, phase du pli, ds/du, ds/dv
varying vec4 vC; // ampleur du pli, dérivées, poursuite
varying vec4 vD; // direction de la lumière, teinte
${COMMUN}
float bruit(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y);
}
void main() {
  vec4 r = uR[int(aG.y + 0.5)];
  float w = max(r.x - XO, 0.002);
  float u = aG.x < 1.5 ? aG.x : 1.0 + 36.0 / (uRef.x * w);
  float x = XO + u * w;
  float v = aG.y / ${(NR - 1).toFixed(1)};
  float g = uGraine;

  /* Plis irréguliers : larges ou serrés, qui dérivent un peu le long de la hauteur */
  float a1 = TAU * 0.37 * uPlis * u + g;
  float a2 = TAU * 0.83 * uPlis * u + 2.1 * g + 1.0;
  float a3 = TAU * 0.23 * uPlis * u + 3.0 * g;
  float dv = 0.1 * v * v + 0.05 * sin(TAU * 0.9 * v + g);
  float s = uPlis * u + 0.12 * sin(a1) + 0.04 * sin(a2) + 1.5 * dv * sin(a3);
  float dsdu = uPlis * (1.0 + 0.279 * cos(a1) + 0.209 * cos(a2) + 2.1677 * dv * cos(a3));
  float dsdv = 1.5 * sin(a3) * (0.2 * v + 0.2827 * cos(TAU * 0.9 * v + g));
  /* des plis plus ou moins profonds */
  float b1 = TAU * 0.31 * s + g;
  float b2 = TAU * 0.57 * s + 2.0 * g + 1.7 * v;
  float m = 0.78 + 0.22 * sin(b1) + 0.14 * sin(b2);
  float mp = 0.4285 * cos(b1) + 0.5014 * cos(b2);
  float mv = 0.238 * cos(b2);

  /* La lumière de scène, qui ne bouge pas quand le rideau glisse : une
     poursuite ronde au milieu, une douche qui tombe des cintres, la rampe
     au ras du plateau */
  float xe = x - uSortie;
  float sx = uSens > 0.0 ? xe : 1.0 - xe;
  vec2 d = vec2((sx - 0.5) * uRef.x, (v - 0.47) * uRef.y) / (0.39 * min(uRef.x, 0.95 * uRef.y));
  float poursuite = 1.0 - smoothstep(0.74, 1.04, length(d));
  float douche = exp(-pow((sx - 0.5) / 0.7, 2.0)) * (1.0 - 0.6 * v);
  float rampe = smoothstep(0.8, 1.0, v);
  float spot = 0.1 + 0.36 * douche + 1.15 * poursuite + 0.3 * rampe;
  /* venue de la salle, un peu de côté : chaque pli a son côté clair et son côté sombre */
  vec3 L = normalize(vec3(0.5 + 0.5 * (0.5 - sx), 0.6 * (0.3 - v), 1.0));
  float teinte = bruit(vec2(u * W0 * uRef.x / 85.0, v * uRef.y / 260.0) + g);

  vA = vec4(x, v, w, r.y);
  vB = vec4(r.z, s, dsdu, dsdv);
  vC = vec4(m, mp, mv, spot);
  vD = vec4(L, teinte);
  gl_Position = vec4(sx * 2.0 - 1.0, 1.0 - v * 2.0, 0.0, 1.0);
}`;

/** Le velours. */
const PIXELS = /* glsl */ `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec4 vA;
varying vec4 vB;
varying vec4 vC;
varying vec4 vD;
uniform vec2 uRef;
uniform float uSens;
uniform float uPlis;
uniform float uGraine;
uniform vec2 uRide;
uniform float uPx;
${COMMUN}

void main() {
  float vX = vA.x;
  float vV = vA.y;
  float vW = vA.z;
  float vVit = vB.x;
  float s = vB.y;
  float dsdu = vB.z;
  float m = vC.x;
  float spot = vC.w;
  vec3 L = normalize(vD.xyz);
  float u = (vX - XO) / vW;
  float wpx = vW * uRef.x;
  float c = clamp(vW / W0, 0.04, 1.2);
  float Y = vV * uRef.y;
  float um = u * W0 * uRef.x;        // position dans le tissu, au repos (px)
  float dE = (1.0 - u) * wpx;         // distance au bord intérieur (px)

  /* Profondeur : la longueur du tissu se conserve, donc plus le pan se
     resserre, plus les plis se creusent ; serrés, les petits plis se fondent
     dans les grands. Le bas s'évase sur le plancher. */
  float A = sqrt(max(1.64 - c * c, 0.0)) * 0.23 * W0 * uRef.x / uPlis;
  A *= 0.84 + 0.16 * vV + 0.3 * smoothstep(0.93, 1.0, vV);
  float freq = dsdu / wpx * uPx;           // plis par pixel de l'écran (anticrénelage)
  float nM = smoothstep(0.45, 0.2, freq);
  float nB = smoothstep(0.45, 0.2, 0.5 * freq);
  float wm = mix(0.22, 1.0, c) * nM;
  float wb = mix(1.45, 0.6, c) * nB;
  float ws = 0.12 * smoothstep(0.45, 0.2, 2.0 * freq);
  /* crêtes larges et rondes, creux étroits et profonds (un seul sinus,
     le reste par les formules de l'angle double) */
  float sp = sin(TAU * s);
  float cp = cos(TAU * s);
  float s2 = 2.0 * sp * cp;
  float c2 = 1.0 - 2.0 * sp * sp;
  float fo = sp + 0.28 * c2 + 0.1 * (0.2675 * s2 + 0.9636 * c2);
  float fp = TAU * (cp - 0.56 * s2 + 0.2 * (0.2675 * c2 - 0.9636 * s2));
  float sb = sin(PI * s + 0.7 * uGraine);
  float cb = cos(PI * s + 0.7 * uGraine);
  float sb2 = 2.0 * sb * cb;
  float cb2 = 1.0 - 2.0 * sb * sb;
  float fb = sb + 0.25 * (0.8632 * cb2 - 0.5048 * sb2);
  float fbp = PI * (cb + 0.5 * (-0.5048 * cb2 - 0.8632 * sb2));
  float sr = s2 * uRide.x + c2 * uRide.y;
  float cr = c2 * uRide.x - s2 * uRide.y;
  float z = A * (wm * m * fo + wb * fb + ws * sr);
  float dzds = A * (wm * (vC.y * fo + m * fp) + wb * fbp + ws * 2.0 * TAU * cr);
  float zn = z / (A * (mix(0.22, 1.0, c) * 1.3 + mix(1.45, 0.6, c) + 0.12));

  /* L'air gonfle le velours quand il bouge */
  float dzbdu = -0.12 * vVit * wpx * PI * cos(PI * clamp(u, 0.0, 1.0));

  float dzdu = dzds * dsdu + dzbdu;
  float dzdX = dzdu / wpx;
  float dzdY = -dzdu * u * (vA.w * uRef.x / uRef.y) / wpx + (dzds * vB.w + A * wm * vC.z * fo) / uRef.y;
  vec3 N = normalize(vec3(-dzdX * uSens, -dzdY, 1.0));

  /* Fond du pli : plus le tissu est serré, plus il est noir */
  float hc = clamp(zn * 0.55 + 0.5, 0.0, 1.0);
  float ao = mix(mix(0.03, 0.14, c), 1.0, smoothstep(0.0, 0.9, hc));
  ao = mix(0.4, ao, nB);

  /* Nuances : teinte qui varie, poil couché en longues traînées, grain */
  float gr = h21(floor(vec2(um, Y) * 0.75)) - 0.5;
  float trainee = h21(floor(vec2(um * 0.5, Y * 0.03))) - 0.5;
  vec3 base = mix(vec3(0.2, 0.004, 0.012), vec3(0.25, 0.006, 0.03), vD.w);
  base *= 0.9 + 0.12 * vD.w + 0.06 * trainee + 0.05 * gr;

  float diff = clamp((dot(N, L) + 0.3) / 1.3, 0.0, 1.0);
  float sheen = pow(1.0 - clamp(N.z, 0.0, 1.0), 2.2);
  vec3 col = base * vec3(1.0, 0.86, 0.72) * (0.045 + 1.2 * diff * spot) * ao;
  // lustre doux sur le haut des plis
  float lustre = pow(max(dot(N, normalize(L + vec3(0.0, 0.0, 1.0))), 0.0), 30.0);
  col += vec3(1.0, 0.22, 0.22) * 0.16 * lustre * spot * ao;
  col += vec3(0.95, 0.2, 0.26) * mix(0.22, 0.6, c) * sheen * (0.15 + 0.95 * spot) * (0.3 + 0.7 * diff) * ao;

  /* L'ourlet lesté pose sur le plancher : un peu d'ombre au ras du sol */
  col *= 0.45 + 0.55 * smoothstep(0.0, 18.0, uRef.y - Y);

  /* Bord intérieur net, et l'ombre du rideau sur la pièce une fois ouvert */
  float couvre = clamp(dE / uPx + 0.5, 0.0, 1.0);
  float ombre = 0.55 * exp(max(-dE, 0.0) / -11.0) * smoothstep(0.497, 0.46, vX) * step(dE, 0.0);
  col = pow(max(col, 0.0), vec3(0.4545)) + gr / 255.0;
  gl_FragColor = vec4(col * couvre, couvre + (1.0 - couvre) * ombre);
}`;

/* ------------------------------------------------------------------------ */
/*  Le moteur WebGL                                                         */
/* ------------------------------------------------------------------------ */

type Uniformes = Record<string, WebGLUniformLocation | null>;

/** L'image suivante, dans la page comme dans un travailleur (setTimeout sinon). */
const prochaineImage = (f: (maintenant: number) => void) =>
  typeof requestAnimationFrame === "function" ? requestAnimationFrame(f) : setTimeout(() => f(performance.now()), 16);
const attendreImage = () => new Promise<void>((r) => prochaineImage(() => r()));

export class Velours {
  private constructor(
    readonly gl: WebGLRenderingContext,
    private prog: WebGLProgram,
    private u: Uniformes,
    private nIndices: number,
    public format: Format,
  ) {}

  /** Crée le moteur (compilation en tâche de fond si possible) ; null sans WebGL. */
  static async creer(toile: HTMLCanvasElement | OffscreenCanvas, format: Format, conserver = false): Promise<Velours | null> {
    const gl = (toile as HTMLCanvasElement).getContext("webgl", {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: conserver,
      powerPreference: "high-performance",
    });
    if (!gl) return null;
    const parallele = gl.getExtension("KHR_parallel_shader_compile");
    const shader = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const vs = shader(gl.VERTEX_SHADER, SOMMETS);
    const fs = shader(gl.FRAGMENT_SHADER, PIXELS);
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (parallele) {
      while (!gl.getProgramParameter(prog, parallele.COMPLETION_STATUS_KHR)) {
        await attendreImage();
        if (gl.isContextLost()) return null;
      }
    }
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.warn("Rideaux :", gl.getShaderInfoLog(vs) || gl.getShaderInfoLog(fs) || gl.getProgramInfoLog(prog));
      return null;
    }
    gl.useProgram(prog);

    // Grille : 48 colonnes de tissu (0 → 1) puis l'ombre au-delà du bord (2), 64 rangées
    const cols = [...Array.from({ length: 49 }, (_, i) => i / 48), 2];
    const sommets = new Float32Array(cols.length * NR * 2);
    let k = 0;
    for (let r = 0; r < NR; r++)
      for (const cx of cols) {
        sommets[k++] = cx;
        sommets[k++] = r;
      }
    const indices: number[] = [];
    for (let r = 0; r < NR - 1; r++)
      for (let c = 0; c < cols.length - 1; c++) {
        const a = r * cols.length + c;
        const b = a + cols.length;
        indices.push(a, a + 1, b, a + 1, b + 1, b);
      }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, sommets, gl.STATIC_DRAW);
    const aG = gl.getAttribLocation(prog, "aG");
    gl.enableVertexAttribArray(aG);
    gl.vertexAttribPointer(aG, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);

    const u: Uniformes = {};
    for (const nom of ["uR", "uSens", "uRef", "uPlis", "uGraine", "uRide", "uPx", "uSortie"])
      u[nom] = gl.getUniformLocation(prog, nom);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    return new Velours(gl, prog, u, indices.length, format);
  }

  /** Dessine les deux pans (avec leur décalage vers la coulisse). */
  dessiner(gauche: Float32Array, droite: Float32Array, sortieGauche = 0, sortieDroite = 0) {
    const { gl, u, format: f } = this;
    const l = gl.drawingBufferWidth;
    const h = gl.drawingBufferHeight;
    gl.viewport(0, 0, l, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(u.uRef, f.ref[0], f.ref[1]);
    gl.uniform1f(u.uPlis, f.plis);
    gl.uniform1f(u.uPx, f.ref[0] / l);
    const pan = (etat: Float32Array, sens: number, graine: number, sortie: number) => {
      gl.uniform4fv(u.uR, etat);
      gl.uniform1f(u.uSens, sens);
      gl.uniform1f(u.uGraine, graine);
      gl.uniform1f(u.uSortie, sortie);
      gl.uniform2f(u.uRide, Math.cos(1.9 * graine), Math.sin(1.9 * graine));
      gl.drawElements(gl.TRIANGLES, this.nIndices, gl.UNSIGNED_SHORT, 0);
    };
    pan(gauche, 1, 1.7, sortieGauche);
    pan(droite, -1, 4.3, sortieDroite);
  }

  detruire() {
    this.gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
}

/** Rend l'image de repos (sert à fabriquer `public/cabinet/rideaux/*.webp`). */
export async function rendreRepos(format: Format, largeur: number, hauteur: number) {
  const toile = document.createElement("canvas");
  toile.width = largeur;
  toile.height = hauteur;
  const v = await Velours.creer(toile, format, true);
  if (!v) throw new Error("WebGL indisponible");
  v.dessiner(new Pan(format).etat, new Pan(format).etat);
  return toile.toDataURL("image/png");
}

/* ------------------------------------------------------------------------ */
/*  Le spectacle                                                            */
/* ------------------------------------------------------------------------ */

/**
 * L'ouverture : les deux pans suivent la main, puis filent en coulisse.
 * `regler(echelle)` redimensionne la toile si l'appareil peine ;
 * `premiere()` est appelée à la première image (la toile remplace alors
 * l'image fixe, identique).
 */
export function animer(v: Velours, format: Format, regler: (echelle: number) => void, premiere: () => void) {
  const gauche = new Pan(format);
  const droite = new Pan(format, 0.07, 0.94);
  let echelle = 1;
  return new Promise<void>((fini) => {
    let t0 = -1;
    let avant = 0;
    const durees: number[] = [];
    const image = (maintenant: number) => {
      if (v.gl.isContextLost()) return fini();
      if (t0 < 0) t0 = avant = maintenant;
      const t = (maintenant - t0) / 1000;
      // Résolution adaptée : si l'appareil peine, on allège la toile
      durees.push(maintenant - avant);
      avant = maintenant;
      if (durees.length === 5) {
        const mediane = durees.slice(1).sort((a, b) => a - b)[2];
        if (mediane > 20 && echelle > 0.5) {
          echelle = Math.max(0.5, echelle * 0.65);
          regler(echelle);
        }
        durees.length = 0;
      }
      gauche.avancer(t);
      droite.avancer(t);
      v.dessiner(gauche.etat, droite.etat, gauche.sortie(t), droite.sortie(t));
      if (t0 === maintenant) premiere();
      if (t < DUREES.fin) prochaineImage(image);
      else {
        v.detruire();
        fini();
      }
    };
    prochaineImage(image);
  });
}

const pause = (ms: number) => new Promise<null>((r) => setTimeout(() => r(null), ms));

type Message = { type: "pret"; ok: boolean } | { type: "premiere" } | { type: "fini" };

/**
 * Branche le rideau : `preparer()` juste après le premier affichage,
 * `ouvrir()` quand le spectacle commence (se résout quand les deux pans
 * sont sortis de l'écran).
 */
export function creerRideaux(conteneur: HTMLElement) {
  let toile = conteneur.querySelector<HTMLCanvasElement>("canvas");
  let format = formatActuel();
  // Un pixel de toile par pixel CSS : le velours ne bouge que 1,7 s, le flou
  // ne se voit pas, et la toile coûte 4 fois moins qu'en « retina »
  let moteur: Velours | null = null; // WebGL dans la page…
  let travail: Worker | null = null; // … ou dans un travailleur
  let preparation: Promise<boolean> | null = null;

  const dimensionner = (echelle = 1) => {
    if (!toile || travail) return;
    toile.width = Math.max(1, Math.round(innerWidth * echelle));
    toile.height = Math.max(1, Math.round(innerHeight * echelle));
  };

  const repos = () => {
    if (!moteur) return;
    moteur.format = format;
    moteur.dessiner(new Pan(format).etat, new Pan(format, 0.07).etat);
  };

  // Le travailleur refuse (fichier introuvable, pas de WebGL hors de la
  // page…) : la toile confiée est perdue, on en pose une neuve
  const toileNeuve = () => {
    if (!toile) return;
    // (une copie garde tous ses attributs, dont ceux des styles d'Astro)
    const neuve = toile.cloneNode(false) as HTMLCanvasElement;
    toile.replaceWith(neuve);
    toile = neuve;
  };

  const preparerTravail = () =>
    new Promise<boolean>((ok) => {
      if (!toile || !("transferControlToOffscreen" in toile) || typeof Worker !== "function") return ok(false);
      let w: Worker;
      try {
        w = new Worker(new URL("./cabinet-rideaux-travail.ts", import.meta.url), { type: "module" });
      } catch {
        return ok(false);
      }
      let fini = false;
      const echec = () => {
        if (fini) return;
        fini = true;
        w.terminate();
        toileNeuve();
        ok(false);
      };
      w.onerror = echec;
      w.onmessage = ({ data }: MessageEvent<Message>) => {
        if (data.type !== "pret" || fini) return;
        if (!data.ok) return echec();
        fini = true;
        travail = w;
        ok(true);
      };
      setTimeout(echec, 3000);
      try {
        const hors = toile.transferControlToOffscreen();
        w.postMessage({ type: "preparer", toile: hors, format: format.nom, largeur: innerWidth, hauteur: innerHeight }, [hors]);
      } catch {
        echec();
      }
    });

  const preparerIci = async () => {
    if (!toile) return false;
    try {
      dimensionner();
      moteur = await Velours.creer(toile, format);
      repos();
    } catch {
      moteur = null;
    }
    return !!moteur;
  };

  const preparer = () => (preparation ??= preparerTravail().then((ok) => ok || preparerIci()));

  addEventListener("resize", () => {
    format = formatActuel();
    if (conteneur.classList.contains("rideaux--toile")) return;
    if (travail) travail.postMessage({ type: "taille", format: format.nom, largeur: innerWidth, hauteur: innerHeight });
    else if (moteur) {
      dimensionner();
      repos();
    }
  });

  const ouvrirCss = async () => {
    conteneur.classList.add("rideaux--css");
    await pause(1300);
  };

  const ouvrir = async (): Promise<void> => {
    // on n'attend pas plus de 0,7 s un téléphone qui peine : le CSS prend le relais
    const pret = await Promise.race([preparer(), pause(700)]);
    if (pret && travail) {
      const w = travail;
      return new Promise<void>((fini) => {
        let commence = false;
        let termine = false;
        const finir = (css: boolean) => {
          if (termine) return;
          termine = true;
          w.terminate();
          if (css) void ouvrirCss().then(fini);
          else fini();
        };
        w.onmessage = ({ data }: MessageEvent<Message>) => {
          if (data.type === "premiere") {
            commence = true;
            conteneur.classList.add("rideaux--toile");
          } else if (data.type === "fini") finir(!commence);
        };
        w.postMessage({ type: "ouvrir" });
        // un travailleur muet : le CSS prend le relais ; un travailleur qui
        // ne finit pas : le rideau s'en va quand même
        setTimeout(() => !commence && finir(true), 700);
        setTimeout(() => finir(false), (DUREES.fin + 2) * 1000);
      });
    }
    if (!pret || !moteur || moteur.gl.isContextLost()) return ouvrirCss();
    return animer(moteur, format, dimensionner, () => conteneur.classList.add("rideaux--toile"));
  };

  return { preparer, ouvrir };
}
