// ==========================================================================
// Informations communes à tout le site.
// Pour changer une date, un lien ou le menu, c'est ici et nulle part ailleurs.
// ==========================================================================

// Adresse du site (domaine acheté chez OVH).
// À changer aussi dans astro.config.mjs, public/robots.txt et public/CNAME.
export const SITE = "https://lesragondinsfarfelus.com";

export const festival = {
  nom: "Les Ragondins Farfelus",
  accroche: "Festival de musique et de magie",
  edition: "2e édition",
  dates: {
    debut: "2027-05-28",
    fin: "2027-05-30",
    affichage: "28, 29 et 30 mai 2027",
    court: "28·29·30 mai 2027",
  },
  lieu: {
    nom: "Domaine de Briquemault",
    // adresse publiée par le domaine (domainedebriquemault.com, décembre 2026)
    rue: "971 route de Briquemault",
    commune: "Sainte-Geneviève-des-Bois",
    codePostal: "45230",
    departement: "Loiret",
    region: "Centre-Val de Loire",
    pays: "FR",
    site: "https://domainedebriquemault.com",
    // Point du n° 971 dans la Base Adresse Nationale (géocodeur de l'IGN,
    // 13/12/2026), au hameau de Briquemault, à un peu plus de 2 km du bourg (l'ancien point,
    // 47.8181 / 2.8183, était celui du bourg). À affiner avec l'entrée du festival.
    latitude: 47.8038,
    longitude: 2.8398,
    // Une autre commune porte le même nom, dans l'Essonne (91), au sud de Paris :
    // on la nomme pour que GPS, Google et assistants IA ne s'y trompent pas.
    homonyme: "Sainte-Geneviève-des-Bois, dans l'Essonne (91), au sud de Paris",
  },
  // Association qui édite le site et organise le festival
  editeur: "7 DE COEUR",
  // Graphiste : identité visuelle, logo, affiche (crédit sur le site)
  graphiste: "Cécilie Larroya",
};

// Temps de trajet indicatifs en voiture (estimations, à vérifier par l'équipe).
// Ils alimentent la page « Venir au festival », l'accueil et llms.txt.
export type Trajet = { ville: string; temps: string; km: number };
export const trajets: { region: string; titre: string; villes: Trajet[] }[] = [
  {
    region: "Paris et l'Île-de-France",
    titre: "Depuis Paris et l'Île-de-France",
    villes: [
      { ville: "Paris", temps: "1 h 30", km: 140 },
      { ville: "Évry-Courcouronnes", temps: "1 h 15", km: 115 },
      { ville: "Melun", temps: "1 h 05", km: 95 },
      { ville: "Fontainebleau", temps: "1 h", km: 80 },
      { ville: "Nemours", temps: "45 min", km: 60 },
    ],
  },
  {
    region: "Le Loiret",
    titre: "Dans le Loiret",
    villes: [
      { ville: "Orléans", temps: "1 h 15", km: 85 },
      { ville: "Montargis", temps: "25 min", km: 25 },
      { ville: "Gien", temps: "25 min", km: 25 },
      { ville: "Briare", temps: "30 min", km: 30 },
      { ville: "Pithiviers", temps: "1 h", km: 70 },
    ],
  },
  {
    region: "L'Yonne et le Cher",
    titre: "Depuis l'Yonne et le Cher",
    villes: [
      { ville: "Auxerre", temps: "1 h", km: 75 },
      { ville: "Sens", temps: "1 h", km: 75 },
      { ville: "Bourges", temps: "1 h 30", km: 110 },
    ],
  },
];

// Liens vers les outils externes (billetterie, newsletter, formulaires, réseaux).
// Ils se modifient dans l'interface d'administration (« Réglages »),
// qui écrit dans src/data/reglages.json : les boutons s'activent tout seuls.
import reglages from "./reglages.json";

export const liensExternes = {
  billetterie: reglages.billetterie, // module ou page du prestataire de billetterie
  rechargeCashless: reglages.rechargeCashless, // page de recharge du prestataire cashless
  formulaireBenevoles: reglages.formulaireBenevoles, // formulaire (Tally, Google Forms…)
  formulairePartenaires: reglages.formulairePartenaires,
  formulairePresse: reglages.formulairePresse,
  newsletter: reglages.newsletter, // adresse du formulaire d'inscription (Brevo…)
  instagram: reglages.instagram,
  facebook: reglages.facebook,
  tiktok: reglages.tiktok,
};

// Ce qui est vraiment en vente sur la billetterie Wilout (19/12/2026 : la
// prévente « Les Ragondins Prévoyants » ne propose que le pass 3 jours et le
// pass 2 jours samedi + dimanche, avec ou sans camping, + le pass gratuit des
// moins de 12 ans). Passer à true quand l'équipe ouvre les autres : les
// cartes de la Billetterie et llms.txt suivent tout seuls.
export const passEnVente = {
  troisJours: true,
  deuxJoursSamediDimanche: true,
  deuxJoursVendrediSamedi: false,
  unJour: false,
};

/** Adresse e-mail de contact (formulaires, presse, partenaires). */
export const contact = reglages.contact;
// Adresse qui reçoit les inscriptions bénévoles (vide = adresse de contact)
export const emailBenevoles = reglages.emailBenevoles || reglages.contact;
// Codes de vérification de Google Search Console et Bing Webmaster Tools
// (balise « meta », collée dans l'administration, « Liens et contact »)
// Mesure d'audience GoatCounter (sans cookie) : code du compte, collé dans
// l'administration (« Liens et contact »). On accepte « lesragondinsfarfelus »
// comme « https://lesragondinsfarfelus.goatcounter.com ». Vide = pas de mesure.
const codeGoatcounter = (reglages.goatcounter ?? "")
  .trim()
  .replace(/^https?:\/\//, "")
  .replace(/\.goatcounter\.com.*$/, "")
  .replace(/[^a-z0-9-]/gi, "")
  .toLowerCase();
export const mesureAudience = codeGoatcounter ? `https://${codeGoatcounter}.goatcounter.com/count` : "";

// Magiciens de l'édition 2026 (noms donnés par l'équipe) et leur page
// officielle : site, sinon Instagram. Vide = nom affiché sans lien.
export const magiciens2026 = {
  antonio: { nom: "Antonio", lien: "" },
  mao: { nom: "Mao la magicienne", lien: "https://www.instagram.com/maolamagicienne/" },
};

// Politique de sécurité du contenu (CSP), écrite dans chaque page : le
// navigateur refuse tout script, cadre ou envoi de données vers un site qui
// n'est pas listé ici (protection contre l'injection de code). Les services
// réglés dans l'administration (newsletter, mesure d'audience) sont ajoutés
// tout seuls. Pour intégrer un nouveau service (cadre d'un prestataire…),
// ajouter son adresse ci-dessous.
const origine = (lien: string) => {
  try {
    return lien ? new URL(lien).origin : "";
  } catch {
    return "";
  }
};
const origines = (...liens: string[]) => [...new Set(liens.map(origine).filter(Boolean))].join(" ");
export const politiqueSecurite = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${origines(mesureAudience)}`,
  "font-src 'self' data:",
  "media-src 'self' blob:",
  `connect-src 'self' blob: ${origines(reglages.newsletter, mesureAudience)}`,
  `frame-src https://www.youtube-nocookie.com https://open.spotify.com ${origines(reglages.billetterie, reglages.rechargeCashless)}`,
  `form-action 'self' ${origines(reglages.newsletter)}`,
  "object-src 'none'",
  "base-uri 'self'",
]
  .map((r) => r.trim())
  .join("; ");

// Pseudo Instagram (« @lesragondinsfarfelus »), tiré du lien
export const pseudoInstagram = reglages.instagram
  ? "@" + reglages.instagram.replace(/\/+$/, "").split("/").pop()
  : "";

// Comment être prévenu des annonces : la newsletter si elle est branchée,
// sinon Instagram.
export const restezInformes = reglages.newsletter
  ? "inscrivez-vous à la newsletter"
  : reglages.instagram
    ? "suivez-nous sur Instagram"
    : "revenez très vite";

export const verification = {
  google: (reglages.verificationGoogle ?? "").trim(),
  bing: (reglages.verificationBing ?? "").trim(),
};

export type Lien = { libelle: string; href: string };

// Menu principal (en haut de chaque page). La billetterie est un bouton à part.
export const menuPrincipal: Lien[] = [
  { libelle: "Programmation", href: "/programmation/" },
  { libelle: "Le Domaine", href: "/domaine/" },
  { libelle: "Édition 2026", href: "/edition-2026/" },
  // Le cabinet de curiosités et sa boutique (Léo, 19/12/2026 : « Curiosités »
  // ne donnait pas envie de cliquer, « Jeux magiques » faisait enfantin)
  { libelle: "Passage secret", href: "/cabinet/" },
  { libelle: "Boutique", href: "/cabinet/boutique/" },
  { libelle: "Infos", href: "/infos/" },
  { libelle: "Cashless", href: "/cashless/" },
  { libelle: "Bénévoles", href: "/benevoles/" },
  { libelle: "Partenaires", href: "/partenaires/" },
];

export const menuPied: { titre: string; liens: Lien[] }[] = [
  {
    titre: "Le festival",
    liens: [
      { libelle: "Programmation", href: "/programmation/" },
      { libelle: "Billetterie", href: "/billetterie/" },
      { libelle: "Le cabinet de curiosités", href: "/cabinet/" },
      { libelle: "Cashless", href: "/cashless/" },
      { libelle: "Infos pratiques", href: "/infos/" },
      { libelle: "Édition 2026", href: "/edition-2026/" },
      { libelle: "Les newsletters", href: "/lettres/" },
    ],
  },
  {
    titre: "Nous rejoindre",
    liens: [
      { libelle: "Devenir bénévole", href: "/benevoles/" },
      { libelle: "Devenir partenaire", href: "/partenaires/" },
      { libelle: "Espace presse", href: "/presse/" },
    ],
  },
  {
    titre: "Nous trouver",
    liens: [
      { libelle: "À propos", href: "/a-propos/" },
      { libelle: "Contact", href: "/infos/#contact" },
      { libelle: "Le Domaine de Briquemault", href: "/domaine/" },
      { libelle: "Comment venir", href: "/venir/" },
      { libelle: "Le week-end dans le Loiret", href: "/week-end-loiret/" },
    ],
  },
];

// Liens légaux : sur une ligne, dans la barre du bas du pied de page
export const liensLegaux: Lien[] = [
  { libelle: "Mentions légales", href: "/mentions-legales/" },
  { libelle: "Confidentialité", href: "/confidentialite/" },
  { libelle: "Accessibilité", href: "/accessibilite/" },
];

// ---------------------------------------------------------------------------
// Données structurées (schema.org) lues par Google et les assistants IA
// ---------------------------------------------------------------------------

const adressePostale = {
  "@type": "PostalAddress",
  streetAddress: festival.lieu.rue,
  addressLocality: festival.lieu.commune,
  postalCode: festival.lieu.codePostal,
  addressRegion: `${festival.lieu.departement}, ${festival.lieu.region}`,
  addressCountry: festival.lieu.pays,
};

// La commune, le département et la région, reliés à Wikidata et Wikipédia
// (identifiants vérifiés le 13/12/2026 : Q1423876 a bien le code postal 45230).
// Ils lèvent l'ambiguïté avec Sainte-Geneviève-des-Bois dans l'Essonne.
const commune = {
  "@type": "City",
  name: `${festival.lieu.commune} (${festival.lieu.departement})`,
  sameAs: [
    "https://www.wikidata.org/wiki/Q1423876",
    "https://fr.wikipedia.org/wiki/Sainte-Genevi%C3%A8ve-des-Bois_(Loiret)",
  ],
  containedInPlace: {
    "@type": "AdministrativeArea",
    name: festival.lieu.departement,
    sameAs: ["https://www.wikidata.org/wiki/Q12574", "https://fr.wikipedia.org/wiki/Loiret_(d%C3%A9partement)"],
    containedInPlace: {
      "@type": "AdministrativeArea",
      name: festival.lieu.region,
      sameAs: ["https://www.wikidata.org/wiki/Q13947", "https://fr.wikipedia.org/wiki/Centre-Val_de_Loire"],
    },
  },
};

export function lieuSchema() {
  return {
    // (le même nœud partout : un lieu, et un site à visiter, voir la page Domaine)
    "@type": ["Place", "TouristAttraction"],
    "@id": `${SITE}/domaine/#lieu`,
    name: festival.lieu.nom,
    description:
      "Domaine historique de dix hectares au bord du Loing, à Sainte-Geneviève-des-Bois (Loiret), entre Montargis et Gien, à environ 1 h 30 de Paris.",
    address: adressePostale,
    geo: { "@type": "GeoCoordinates", latitude: festival.lieu.latitude, longitude: festival.lieu.longitude },
    containedInPlace: commune,
    hasMap: "https://www.google.com/maps/search/?api=1&query=Domaine+de+Briquemault+45230+Sainte-Genevi%C3%A8ve-des-Bois",
    url: `${SITE}/domaine/`,
    sameAs: [festival.lieu.site],
  };
}

// Les autres noms sous lesquels on cherche le festival (et pas l'autre
// événement « Ragondin », qui n'a rien à voir)
export const autresNoms = [
  "Festival des Ragondins Farfelus",
  "Festival Les Ragondins Farfelus",
  "Les Ragondins Farfelus 2027",
  "Ragondins Farfelus",
];

/** L'organisateur, en court mais complet (nom, adresse, logo), pour les événements et les pages. */
export function organisationRef() {
  return {
    "@type": "Organization",
    "@id": `${SITE}/#organisation`,
    name: festival.nom,
    alternateName: autresNoms.filter((n) => !/2027/.test(n)),
    url: `${SITE}/`,
    logo: { "@type": "ImageObject", url: `${SITE}/brouillon/logo.webp`, width: 1200, height: 717 },
  };
}

export function organisationSchema() {
  const reseaux = [liensExternes.instagram, liensExternes.facebook, liensExternes.tiktok].filter(Boolean);
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    ...organisationRef(),
    image: `${SITE}/brouillon/partage.jpg`,
    description: "Festival de musique et de magie dans le Loiret, à 1 h 30 de Paris, organisé par l'association 7 DE COEUR.",
    // (la mission du festival, CLAUDE.md : « la musique rencontre l'illusion »)
    slogan: "Là où la musique rencontre l'illusion",
    foundingDate: "2026",
    email: contact,
    contactPoint: { "@type": "ContactPoint", contactType: "renseignements", email: contact, availableLanguage: "fr", areaServed: "FR" },
    address: adressePostale,
    areaServed: ["Loiret", "Centre-Val de Loire", "Île-de-France", "Paris"],
    knowsAbout: ["festival de musique", "magie", "close-up", "DJ set", "rock", "électro", "pop"],
    parentOrganization: {
      "@type": "NGO",
      name: festival.editeur,
      legalName: festival.editeur,
      description: "Association déclarée (loi 1901), éditrice du site et organisatrice du festival.",
      email: contact,
      // siège : la mairie de la commune (voir les mentions légales)
      address: {
        "@type": "PostalAddress",
        addressLocality: festival.lieu.commune,
        postalCode: festival.lieu.codePostal,
        addressRegion: festival.lieu.departement,
        addressCountry: festival.lieu.pays,
      },
      identifier: { "@type": "PropertyValue", propertyID: "SIRET", value: "10422772300012" },
      // (0009 = le SIRET dans la norme ISO 6523, lue par Google)
      iso6523Code: "0009:10422772300012",
    },
    ...(reseaux.length ? { sameAs: reseaux } : {}),
  };
}

export function siteWebSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE}/#site`,
    name: festival.nom,
    // (Google lit ces noms pour le « nom du site » affiché dans les résultats)
    alternateName: autresNoms.filter((n) => !/2027/.test(n)),
    url: `${SITE}/`,
    description: `Site officiel du festival de musique et de magie ${festival.nom} (${festival.lieu.nom}, ${festival.lieu.commune}, ${festival.lieu.departement}).`,
    inLanguage: "fr-FR",
    about: { "@id": `${SITE}/#serie` },
    publisher: { "@id": `${SITE}/#organisation` },
  };
}

/**
 * Ce dont parle chaque page (propriété « about » de son nœud WebPage) : le
 * festival 2027 par défaut, sinon le lieu, l'édition 2026, l'organisateur…
 * Seulement des nœuds décrits ailleurs sur le site (@id).
 */
export function sujetsDePage(chemin: string) {
  const ref = (id: string) => ({ "@id": `${SITE}${id}` });
  if (/^\/artistes\/[^/]+\/$/.test(chemin)) return [ref(`${chemin}#artiste`), ref("/#festival")];
  const sujets: Record<string, string[]> = {
    "/domaine/": ["/domaine/#lieu", "/#festival"],
    "/venir/": ["/#festival", "/domaine/#lieu"],
    "/week-end-loiret/": ["/#festival", "/domaine/#lieu"],
    "/edition-2026/": ["/edition-2026/#festival-2026"],
    "/a-propos/": ["/#organisation", "/#serie"],
    "/accessibilite/": ["/#site"],
    "/mentions-legales/": ["/#site", "/#organisation"],
    "/confidentialite/": ["/#site"],
  };
  const liste = (sujets[chemin] ?? ["/#festival"]).map(ref);
  return liste.length === 1 ? liste[0] : liste;
}

/** Fil d'Ariane (Accueil › page) pour les pages intérieures. */
// Rubriques qui contiennent des sous-pages (fil d'Ariane à trois niveaux)
const rubriques: Record<string, { nom: string; href: string }> = {
  cabinet: { nom: "Le cabinet de curiosités", href: "/cabinet/" },
  lettres: { nom: "Les newsletters", href: "/lettres/" },
  artistes: { nom: "Programmation", href: "/programmation/" },
};

export function filArianeSchema(titre: string, chemin: string) {
  const morceaux = chemin.split("/").filter(Boolean);
  const parent = morceaux.length > 1 ? rubriques[morceaux[0]] : undefined;
  const etapes = [
    { name: "Accueil", item: `${SITE}/` },
    ...(parent ? [{ name: parent.nom, item: `${SITE}${parent.href}` }] : []),
    { name: titre, item: `${SITE}${chemin}` },
  ];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "@id": `${SITE}${chemin}#fil`,
    itemListElement: etapes.map((e, i) => ({ "@type": "ListItem", position: i + 1, ...e })),
  };
}

/** Une question / réponse, pour les FAQ (le HTML de la réponse est retiré). */
export function faqSchema(questions: { q: string; r: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: questions.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.r.replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&#32;/g, " "),
      },
    })),
  };
}

/** Un artiste publié (fiche « Publié » cochée dans l'administration = confirmé) */
export interface ArtistePublie {
  nom: string;
  jour: "vendredi" | "samedi" | "dimanche";
  plateau: "musique" | "magie";
  slug: string;
}

// Données structurées « Festival » (dates, lieu, programme, billetterie).
// Les artistes (performer) ne sont ajoutés que pour les fiches publiées :
// jamais de nom non confirmé. Pas de prix tant que les tarifs ne sont pas fixés.
export function evenementSchema(siteUrl = SITE, artistes: ArtistePublie[] = []) {
  const organisateur = organisationRef();
  // Les pass confirmés par l'équipe (novembre 2026), sans prix tant que les
  // tarifs ne sont pas fixés ; camping gratuit avec les pass 2 et 3 jours,
  // pas avec les pass 1 jour (Léo, 13/12/2026).
  const pass = (name: string, description: string) => ({
    "@type": "Offer",
    name,
    description,
    url: `${siteUrl}/billetterie/`,
    priceCurrency: "EUR",
    // en vente dès que le lien de la billetterie est réglé dans l'administration
    availability: liensExternes.billetterie ? "https://schema.org/InStock" : "https://schema.org/PreOrder",
  });
  const pass1Jour = (jour?: string) =>
    pass(jour ? `Pass 1 jour · ${jour}` : "Pass 1 jour", `Accès au festival ${jour ? `le ${jour}` : "le vendredi, le samedi ou le dimanche"}, sans camping.`);
  const pass2Jours = pass("Pass 2 jours", "Accès à deux jours du festival, le vendredi et le samedi ou le samedi et le dimanche, avec ou sans camping (camping gratuit).");
  const pass3Jours = pass("Pass 3 jours", "Accès aux trois jours du festival, du vendredi 28 au dimanche 30 mai 2027, avec ou sans camping (camping gratuit).");
  const artiste = (a: ArtistePublie) => ({
    "@type": a.plateau === "musique" ? "MusicGroup" : "Person",
    // (le même @id que la page de l'artiste)
    "@id": `${siteUrl}/artistes/${a.slug}/#artiste`,
    name: a.nom,
    url: `${siteUrl}/artistes/${a.slug}/`,
    ...(a.plateau === "magie" ? { jobTitle: "Magicien" } : {}),
  });
  const artistesDu = (j: ArtistePublie["jour"]) => artistes.filter((a) => a.jour === j).map(artiste);
  // Public de chaque jour (CLAUDE.md) : vendredi et samedi plutôt adulte,
  // dimanche ouvert aux familles et aux plus jeunes
  const publicAdulte = { "@type": "PeopleAudience", audienceType: "Public plutôt adulte" };
  const publicFamilles = { "@type": "PeopleAudience", audienceType: "Familles, plus jeunes, entre amis" };
  // Chaque jour est décrit en entier (lieu avec adresse, image, organisateur,
  // billets) : Google lit chaque sous-événement comme un événement à part.
  const jour = (date: string, nom: string, description: string, j: ArtistePublie["jour"], audience: object) => ({
    "@type": "Event",
    "@id": `${siteUrl}/#festival-${j}`,
    name: `${festival.nom} 2027 · ${nom}`,
    description,
    url: `${siteUrl}/programmation/#${j}`,
    startDate: date,
    endDate: date,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    inLanguage: "fr-FR",
    location: lieuSchema(),
    image: [`${siteUrl}/partage/festival-16x9.jpg`, `${siteUrl}/partage/festival-4x3.jpg`, `${siteUrl}/partage/festival-1x1.jpg`],
    organizer: organisateur,
    audience,
    offers: [pass1Jour(j), pass3Jours],
    ...(artistesDu(j).length ? { performer: artistesDu(j) } : {}),
  });
  return {
    "@context": "https://schema.org",
    "@type": "Festival",
    "@id": `${siteUrl}/#festival`,
    name: `${festival.nom} 2027`,
    superEvent: { "@id": `${siteUrl}/#serie` },
    alternateName: autresNoms,
    description:
      "Festival de musique et de magie dans le Loiret, à 1 h 30 de Paris : DJ sets, pop, rock et électro, magie fun, impressionnante et pleine de surprises, sur scène et en close-up, journée des familles le dimanche avec des spectacles de magie pour les enfants.",
    startDate: festival.dates.debut,
    endDate: festival.dates.fin,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    inLanguage: "fr-FR",
    url: `${siteUrl}/`,
    image: [
      `${siteUrl}/partage/festival-16x9.jpg`,
      `${siteUrl}/partage/festival-4x3.jpg`,
      `${siteUrl}/partage/festival-1x1.jpg`,
    ],
    keywords:
      "festival Loiret, festival musique et magie, festival de magie, festival près de Paris, festival Île-de-France, festival Orléans, festival Montargis, festival Gien, festival Centre-Val de Loire, festival mai 2027, festival rock électro, festival DJ set, festival avec camping, festival familial, concours de costume",
    audience: { "@type": "Audience", audienceType: "Adultes le vendredi et le samedi ; familles et enfants le dimanche" },
    isAccessibleForFree: false,
    location: lieuSchema(),
    offers: [pass1Jour(), pass2Jours, pass3Jours],
    organizer: organisateur,
    // L'univers visuel (logo, affiche, miroir) : la graphiste du festival
    contributor: graphisteSchema(siteUrl),
    ...(artistes.length ? { performer: artistes.map(artiste) } : {}),
    subEvent: [
      jour("2027-05-28", "Vendredi : l'éveil, la soirée d'ouverture", "Ouverture du camping, 6 groupes, artistes et DJ (concerts puis DJ sets tard dans la nuit) et 6 à 8 magiciens sur scène et en close-up.", "vendredi", publicAdulte),
      jour("2027-05-29", "Samedi : la grande nuit", "13 groupes, artistes et DJ, une dizaine de magiciens sur scène et en close-up, soirée têtes d'affiche.", "samedi", publicAdulte),
      jour("2027-05-30", "Dimanche : le grand final, entre amis ou en famille", "5 groupes, artistes et DJ et 5 magiciens, avec des spectacles de magie sur scène pour les enfants.", "dimanche", publicFamilles),
    ],
  };
}

/** La graphiste du festival (univers visuel 2027), présentée sur À propos. */
export function graphisteSchema(siteUrl = SITE) {
  return {
    "@type": "Person",
    "@id": `${siteUrl}/a-propos/#graphiste`,
    name: festival.graphiste,
    jobTitle: "Graphiste",
    description: `Graphiste du festival ${festival.nom} : logo, affiche, miroir doré, sol en damier, escalier et ciel étoilé.`,
    url: `${siteUrl}/a-propos/#univers`,
  };
}

/**
 * Le festival comme rendez-vous annuel : chaque édition (2026, 2027…) en fait
 * partie (`superEvent`). Aide Google et les assistants à relier les éditions
 * au même festival, et à ne pas le confondre avec un autre événement « Ragondin ».
 */
export function serieSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "EventSeries",
    "@id": `${SITE}/#serie`,
    name: festival.nom,
    alternateName: autresNoms.filter((n) => !/2027/.test(n)),
    description:
      "Festival annuel de musique et de magie au Domaine de Briquemault, à Sainte-Geneviève-des-Bois (Loiret), créé en 2026 par l'association 7 DE COEUR : 1re édition les 30 et 31 mai 2026, 2e édition les 28, 29 et 30 mai 2027.",
    url: `${SITE}/`,
    startDate: "2026-05-30",
    // une fois par an (« un monde qui s'éveille une fois par an »)
    eventSchedule: { "@type": "Schedule", repeatFrequency: "P1Y" },
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    inLanguage: "fr-FR",
    image: [`${SITE}/partage/festival-16x9.jpg`, `${SITE}/partage/festival-4x3.jpg`, `${SITE}/partage/festival-1x1.jpg`],
    location: lieuSchema(),
    organizer: organisationRef(),
    subEvent: [{ "@id": `${SITE}/edition-2026/#festival-2026` }, { "@id": `${SITE}/#festival` }],
  };
}

/** Données structurées de la 1re édition (30 et 31 mai 2026), passée. */
export function edition2026Schema(
  images: string[],
  sponsors: { nom: string; lien?: string }[],
  musique?: { parrain?: string; parrainPrecision?: string; coupDeCoeur?: { nom?: string }; artistes?: string[] },
) {
  return {
    "@context": "https://schema.org",
    "@type": "Festival",
    "@id": `${SITE}/edition-2026/#festival-2026`,
    name: `${festival.nom} 2026`,
    superEvent: { "@id": `${SITE}/#serie` },
    description:
      `Première édition du festival de musique et de magie Les Ragondins Farfelus, les 30 et 31 mai 2026 au Domaine de Briquemault (Loiret) : deux jours de concerts${musique?.parrain ? ` avec ${musique.parrain} en parrain` : ""}, magie en close-up pendant les deux jours, spectacle de magie sur scène par Antonio et Mao la magicienne, projections lumineuses sur le manoir.`,
    startDate: "2026-05-30",
    endDate: "2026-05-31",
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    inLanguage: "fr-FR",
    url: `${SITE}/edition-2026/`,
    image: images.map((i) => new URL(i, SITE).href),
    location: lieuSchema(),
    organizer: organisationRef(),
    // Les magiciens du spectacle sur scène 2026 (donnés par l'équipe, décembre 2026)
    // Les artistes de 2026 (donnés par l'équipe, décembre 2026 ; musique modifiable
    // dans l'administration, « Souvenirs 2026 > La musique en 2026 »)
    performer: [
      ...(musique?.parrain
        ? [{ "@type": "Person", name: musique.parrain, description: musique.parrainPrecision || "Parrain du festival" }]
        : []),
      ...[musique?.coupDeCoeur?.nom, ...(musique?.artistes ?? [])].filter(Boolean).map((nom) => ({ "@type": "MusicGroup", name: nom })),
      ...[
        { ...magiciens2026.antonio, metier: "Magicien" },
        { ...magiciens2026.mao, metier: "Magicienne" },
      ].map((m) => ({ "@type": "Person", name: m.nom, jobTitle: m.metier, ...(m.lien ? { sameAs: [m.lien] } : {}) })),
    ],
    sponsor: sponsors.map((s) => ({ "@type": "Organization", name: s.nom, ...(s.lien ? { url: s.lien } : {}) })),
  };
}
