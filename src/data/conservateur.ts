// Le Conservateur du cabinet de curiosités : une voix écrite (pas de
// personnage dessiné), sur un cartel de laiton posé sous le meuble de la
// pièce (src/components/cabinet/Conservateur.astro). Sa phrase change selon la
// visite : moment de la journée (heure de Paris), retour du visiteur,
// curiosités découvertes, cartes de l'album, compte à rebours du festival.
// Même état + même jour = même phrase : elle ne change pas à chaque
// rechargement.
//
// Règles d'écriture : vouvoiement sans adjectif accordé au visiteur (on ne
// sait pas qui lit), drôle, positif et onirique ; jamais d'alcool ; jamais
// un style de musique lié à un jour ; aucun fait non confirmé (ni artiste, ni
// horaire, ni tarif) ; ne jamais révéler le secret d'un tour.
// Longueur : salutation de 60 caractères au plus, message de 115 au plus
// (le cartel garde sa hauteur, rien ne saute à l'affichage).

import { maintenantAParis, numeroDuJour } from "../scripts/heure-paris";

/** Mémoire des visites, gardée dans le navigateur seulement. */
export const CLE_CONSERVATEUR = "ragondins-conservateur";

export type Moment = "matin" | "apres-midi" | "soir" | "nuit";

export interface EtatVisite {
  /** Numéro du jour à Paris (jours depuis le 1er janvier 1970) */
  jour: number;
  /** Heure à Paris (0 à 23) */
  heure: number;
  /** Curiosités découvertes (0 à total) */
  decouvertes: number;
  total: number;
  /** Cartes dans l'album (0 à sur) */
  cartes: number;
  sur: number;
  /** La carte légendaire du tiroir secret est dans l'album */
  legendaire: boolean;
  /**
   * Jours entre cette visite et la précédente (un autre jour) : null = toute
   * première visite, n = revenu après n jours. Il ne change pas de la journée.
   */
  absence: number | null;
  /** Premier et dernier jour du festival (numéros de jour) */
  debut: number;
  fin: number;
}

export type Famille =
  | "veille"
  | "jour-1"
  | "jour-2"
  | "jour-3"
  | "apres"
  | "complete"
  | "tiroir"
  | "album"
  | "debut"
  | "progression"
  | "compte";

type Texte = string | ((v: Valeurs) => string);

interface Valeurs {
  n: number;
  reste: number;
  cartes: number;
  sur: number;
  manque: number;
  j: number;
  absence: number;
}

const pl = (n: number, mot: string, pluriel = `${mot}s`) => (n > 1 ? pluriel : mot);

// ======================================================================
// Les salutations
// ======================================================================

const SALUTS: Record<Moment, string[]> = {
  matin: [
    "Bonjour ! Vous voilà de bon matin.",
    "Déjà debout ? Les vitrines bâillent encore.",
    "Bonjour ! J'ai fait briller les vitrines pour vous.",
  ],
  "apres-midi": [
    "Bon après-midi !",
    "Ah, une visite d'après-midi : les objets adorent ça.",
    "Entrez donc, la lumière est parfaite à cette heure-ci.",
  ],
  soir: [
    "Bonsoir. Les bougies viennent d'être allumées.",
    "Bonsoir ! C'est l'heure où le cabinet se réveille.",
    "Bonsoir. À cette heure-ci, les objets chuchotent.",
  ],
  nuit: [
    "Vous aussi, vous ne dormez pas ?",
    "Chut… le cabinet dort à moitié.",
    "La nuit, les curiosités sont plus bavardes.",
  ],
};

const BIENVENUES: Record<Moment, string> = {
  matin: "Bienvenue dans mon cabinet, et bonjour !",
  "apres-midi": "Bienvenue dans mon cabinet ! Entrez donc.",
  soir: "Bienvenue, et bonsoir : les bougies sont allumées.",
  nuit: "Bienvenue ! Les visites de nuit sont mes préférées.",
};

const RETOURS: { court: Texte[]; moyen: Texte[]; long: Texte[] } = {
  // revenu le lendemain
  court: ["Vous revoilà, comme hier !", "Vous revoilà ! Je comptais sur vous."],
  // revenu après 2 à 13 jours
  moyen: [
    (v) => `Vous revoilà ! ${v.absence} jours sans vous, c'était long.`,
    "Tiens, vous revoilà ! Les objets ont parlé de vous.",
  ],
  // revenu après 14 jours ou plus
  long: ["Vous revoilà enfin ! J'ai gardé la poussière exprès.", "Quel bonheur de vous revoir, depuis le temps !"],
};

// ======================================================================
// Les messages
// ======================================================================

export const MESSAGES: Record<Famille, Texte[]> = {
  // la veille du festival
  veille: [
    "C'est demain ! Le cabinet a déjà ciré toutes ses vitrines.",
    "Demain, la magie se vit en vrai au Domaine de Briquemault. Dormez bien… si vous y arrivez.",
  ],
  // vendredi : L'éveil
  "jour-1": [
    "C'est L'éveil : le festival commence aujourd'hui au Domaine de Briquemault !",
    "Le grand jour est arrivé : aujourd'hui, la vraie magie se passe au Domaine de Briquemault.",
  ],
  // samedi : La grande nuit
  "jour-2": [
    "C'est La grande nuit ! Même les objets du cabinet ont mis leurs paillettes.",
    "Aujourd'hui, c'est La grande nuit. Le cabinet vous attendra demain, promis.",
  ],
  // dimanche : Le grand final
  "jour-3": [
    "C'est Le grand final ! Entre amis ou en famille, profitez de chaque surprise.",
    "Dernier jour du festival : le cabinet garde vos souvenirs bien au chaud.",
  ],
  // après le festival
  apres: [
    "Le festival est passé, la magie reste : le cabinet garde tous vos souvenirs.",
    "Les vitrines rêvent encore du dernier week-end de mai.",
    "Le cabinet reprend son souffle et rêve déjà de la suite.",
  ],
  // les 86 cartes de l'album
  complete: [
    "Quatre-vingt-six cartes sur quatre-vingt-six. Je n'avais jamais vu ça. Si, une fois, en rêve.",
    "Collection complète ! Vous pourriez presque me remplacer. Presque.",
    "Tout le cabinet est à vous. Le reste de la magie vous attend au festival, en vrai.",
  ],
  // six curiosités découvertes, tiroir pas encore ouvert
  tiroir: [
    "Les six vitrines sont ouvertes : le tiroir secret vous attend, juste en dessous.",
    "La serrure du tiroir a cédé. Je vous laisse l'ouvrir, je suis trop ému.",
    "Six sur six ! Il ne reste plus qu'à tirer la poignée du tiroir.",
    "Le tiroir secret s'est déverrouillé tout seul. Il ne fait ça que pour les grandes occasions.",
  ],
  // tiroir ouvert, album pas encore complet
  album: [
    (v) => `Le Passe-Miroir est à vous. Il manque ${v.manque} ${pl(v.manque, "carte")} à votre album.`,
    (v) => `${v.cartes} cartes sur ${v.sur} dans votre album : les autres jouent à cache-cache dans les vitrines.`,
    "Vous avez ouvert le tiroir secret. Les autres cabinets en parlent encore.",
    "Le Passe-Miroir vous va très bien. Les vitrines ont encore quelques cartes en réserve.",
    (v) => `Votre album compte ${v.cartes} cartes. Je les ai toutes recomptées, par plaisir.`,
  ],
  // aucune curiosité découverte
  debut: [
    "Six vitrines, six curiosités : touchez celle qui vous fait de l'œil.",
    "Choisissez une vitrine au hasard. Les objets, eux, ne laissent rien au hasard.",
    "Ici, tout se touche et rien ne se casse. Enfin, presque rien.",
    "Commencez où vous voulez : le cabinet ne juge personne, il observe.",
    "Les six objets du meuble n'attendaient que vous. Ils n'ont rien d'autre à faire.",
  ],
  // une à cinq curiosités découvertes
  progression: [
    (v) => `Encore ${v.reste} ${pl(v.reste, "vitrine")} et le tiroir secret perd patience. Moi aussi, un peu.`,
    (v) => `${v.n} sur 6 : le tiroir du bas commence à grincer d'impatience.`,
    (v) =>
      `Plus que ${v.reste} ${pl(v.reste, "curiosité")} avant que la serrure du tiroir cède. Je n'ai rien dit.`,
    (v) =>
      `Déjà ${v.n} ${pl(v.n, "vitrine")} ${pl(v.n, "ouverte")}. Les autres font semblant de ne pas être jalouses.`,
    (v) => `Vos gemmes brillent : ${v.n} sur 6. Les vitrines fermées se refont une beauté.`,
    "À ce rythme, le tiroir secret n'a plus qu'à bien se tenir.",
  ],
  // compte à rebours jusqu'au festival (deux jours ou plus avant)
  compte: [
    (v) => `Encore ${v.j} jours avant que la magie se vive en vrai, au Domaine de Briquemault.`,
    (v) => `J-${v.j} : je compte les jours sur mes doigts. Il m'en faudrait beaucoup plus.`,
    (v) => `Dans ${v.j} jours, musique et magie vous attendent en vrai, trois jours durant.`,
    (v) => `Plus que ${v.j} nuits avant le festival. Je les compte en rêvant.`,
    "Le 28 mai 2027 est entouré en rose sur mon calendrier.",
    (v) => `${v.j} jours : juste le temps de préparer le plus beau costume du concours.`,
    (v) => `J-${v.j}. Les objets du cabinet répètent déjà leurs plus beaux tours.`,
  ],
};

/** La phrase du cartel quand le script n'a pas (encore) parlé : dans le HTML, lue par Google. */
export const PHRASE_PAR_DEFAUT =
  "Bienvenue dans mon cabinet ! Six vitrines, six curiosités : touchez celle qui vous fait de l'œil.";

// ======================================================================
// L'horloge du Conservateur (le petit secret de la pièce)
// ======================================================================

/** Tours de clé avant que l'horloge sonne */
export const TOURS_AVANT_CARILLON = 7;

/** Une réplique par tour de clé (la dernière annonce le carillon). */
export const REPLIQUES_HORLOGE = [
  "Vous remontez mon horloge ? Doucement, elle est très ancienne.",
  "Encore un tour de clé ? Elle avance déjà toute seule vers le 28 mai.",
  "Elle tique, elle taque… Elle aime bien qu'on s'occupe d'elle.",
  "Plus vite ? Elle a déjà essayé d'avancer le festival. Ça n'a pas marché.",
  "Encore un peu, et elle va peut-être se mettre à chanter.",
  "Attention, encore un tour et…",
];

/** Le septième tour : elle sonne, et toutes les vitrines brillent. */
export const REPLIQUE_CARILLON = "Elle sonne ! Toutes les vitrines brillent pour vous. Gardez le secret.";

/** Après le carillon */
export const REPLIQUES_APRES = [
  "Chut, elle reprend son souffle. Vous pouvez la remonter encore.",
  "Elle a adoré. Recommencez, si le cœur vous en dit.",
];

// ======================================================================
// Le calcul
// ======================================================================

// Le jour et l'heure à Paris : dans un petit module à part (l'horloge s'en sert
// dès l'affichage de la pièce).
export { maintenantAParis, numeroDuJour };

export function momentDe(heure: number): Moment {
  if (heure >= 6 && heure < 12) return "matin";
  if (heure >= 12 && heure < 18) return "apres-midi";
  if (heure >= 18 && heure < 23) return "soir";
  return "nuit";
}

/** Petit mélange déterministe : même jour + même famille = même choix. */
function graine(texte: string) {
  let h = 2166136261;
  for (let i = 0; i < texte.length; i++) {
    h ^= texte.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const choisir = <T>(liste: readonly T[], cle: string): T => liste[graine(cle) % liste.length];

const ecrire = (t: Texte, v: Valeurs) => (typeof t === "function" ? t(v) : t);

/** La famille du message selon l'état de la visite (la plus importante d'abord). */
export function familleDe(e: EtatVisite): Famille {
  if (e.jour === e.debut - 1) return "veille";
  if (e.jour >= e.debut && e.jour <= e.fin) return `jour-${e.jour - e.debut + 1}` as Famille;
  if (e.jour > e.fin) return "apres";
  if (e.legendaire && e.cartes >= e.sur) return "complete";
  if (e.decouvertes >= e.total && !e.legendaire) return "tiroir";
  // Un jour sur trois, le compte à rebours ; sinon, la progression
  if (graine(`compte-${e.jour}`) % 3 === 0) return "compte";
  if (e.legendaire) return "album";
  return e.decouvertes === 0 ? "debut" : "progression";
}

export function salutationDe(e: EtatVisite): string {
  const v = valeurs(e);
  if (e.absence === null) return BIENVENUES[momentDe(e.heure)];
  if (e.absence >= 14) return ecrire(choisir(RETOURS.long, `long-${e.jour}`), v);
  if (e.absence >= 2) return ecrire(choisir(RETOURS.moyen, `moyen-${e.jour}`), v);
  // Revenu le lendemain : un jour sur trois « Vous revoilà », sinon le salut du moment
  if (e.absence === 1 && graine(`retour-${e.jour}`) % 3 === 0) return ecrire(choisir(RETOURS.court, `court-${e.jour}`), v);
  const moment = momentDe(e.heure);
  return choisir(SALUTS[moment], `${moment}-${e.jour}`);
}

function valeurs(e: EtatVisite): Valeurs {
  return {
    n: e.decouvertes,
    reste: Math.max(0, e.total - e.decouvertes),
    cartes: e.cartes,
    sur: e.sur,
    manque: Math.max(0, e.sur - e.cartes),
    j: Math.max(0, e.debut - e.jour),
    absence: e.absence ?? 0,
  };
}

/** La phrase du Conservateur : une salutation, puis un message. */
export function phraseDuConservateur(e: EtatVisite): { famille: Famille; salut: string; message: string; phrase: string } {
  const famille = familleDe(e);
  const salut = salutationDe(e);
  const message = ecrire(choisir(MESSAGES[famille], `${famille}-${e.jour}-${e.decouvertes}-${e.cartes}`), valeurs(e));
  return { famille, salut, message, phrase: `${salut} ${message}` };
}

/** Espaces insécables de la typographie française (le texte est posé par le script). */
export const insecables = (t: string) =>
  t
    .replace(/ ([:;?!»])/g, "\u00a0$1")
    .replace(/« /g, "«\u00a0")
    .replace(/(\d) (?=\p{L})/gu, "$1\u00a0");

/**
 * Mémoire des visites : le jour de la dernière visite et celui d'avant, pour
 * que « Vous revoilà » tienne toute la journée (et pas seulement au premier
 * chargement). Renvoie l'absence à afficher et la mémoire à garder.
 */
export function noterVisite(
  memoire: { dernier?: number; avant?: number | null } | null,
  aujourdhui: number,
): { absence: number | null; memoire: { dernier: number; avant: number | null } } {
  const dernier = typeof memoire?.dernier === "number" ? memoire.dernier : null;
  const avant = typeof memoire?.avant === "number" ? memoire.avant : null;
  if (dernier === null || dernier > aujourdhui) return { absence: null, memoire: { dernier: aujourdhui, avant: null } };
  if (dernier === aujourdhui) return { absence: avant === null ? null : aujourdhui - avant, memoire: { dernier, avant } };
  return { absence: aujourdhui - dernier, memoire: { dernier: aujourdhui, avant: dernier } };
}
