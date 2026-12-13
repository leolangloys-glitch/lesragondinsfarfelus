// L'horoscope du jour de la boule de cristal (vitrine IV du cabinet de
// curiosités). Pour s'amuser : chaque jour, à minuit (heure de Paris), la
// boule compose un nouvel horoscope pour chacun des douze signes, à partir
// des réserves de phrases ci-dessous.
//
// Règles du jeu (à garder en modifiant les textes) :
// - même signe + même jour = même horoscope (on peut comparer entre amis),
//   et il change le lendemain : pas de hasard, un calcul sur la date ;
// - une phrase ne revient pas pour un même signe avant 39 jours (chaque
//   réserve compte de 40 à 44 phrases, parcourues dans un ordre mélangé ;
//   des réserves de tailles différentes évitent que tout l'horoscope revienne
//   à l'identique) ;
// - vouvoiement, sans adjectif accordé au masculin ou au féminin du lecteur,
//   jamais méchant ni vulgaire, aucun alcool, aucun conseil de santé ni
//   d'argent, pas d'artiste ni de détail du festival non confirmé ;
// - tout est lié au festival et positif (11/12/2026, demande de Léo) :
//   rubriques Rencontres, Musique, Magie notées de 3 à 5 étoiles (5 pendant
//   le festival, au moins 14 phrases à 5 étoiles par rubrique pour que deux
//   signes n'aient pas la même ces jours-là), et jamais un style de musique
//   lié à un jour (ils se mélangent les trois jours).

export type IdSigne =
  | "belier"
  | "taureau"
  | "gemeaux"
  | "cancer"
  | "lion"
  | "vierge"
  | "balance"
  | "scorpion"
  | "sagittaire"
  | "capricorne"
  | "verseau"
  | "poissons";

export interface Signe {
  id: IdSigne;
  nom: string;
  /** « du Lion », « de la Vierge », « des Gémeaux » */
  de: string;
  /** Premier et dernier jour du signe : [mois, jour] */
  du: [number, number];
  au: [number, number];
  /** Période en clair, pour les boutons */
  periode: string;
  /** Tracé du symbole (SVG, cadre 48 × 48, trait arrondi) */
  trace: string;
  /** Un trait de caractère, en ouverture de « Votre avenir au festival » */
  traits: string[];
}

export const signes: Signe[] = [
  {
    id: "belier",
    nom: "Bélier",
    de: "du Bélier",
    du: [3, 21],
    au: [4, 19],
    periode: "21 mars – 19 avril",
    trace: "M24 41V21C24 11 19 7 14 7S6 11 6 16s4 8 8 7M24 21c0-10 5-14 10-14s8 4 8 9-4 8-8 7",
    traits: [
      "Vous foncez toujours en tête : le portail du festival vous verra passer dès l'ouverture.",
      "Votre impatience est légendaire, et le compte à rebours vous fait sourire chaque matin.",
      "Premier rang, première danse, premier fou rire : au festival, c'est souvent vous.",
    ],
  },
  {
    id: "taureau",
    nom: "Taureau",
    de: "du Taureau",
    du: [4, 20],
    au: [5, 20],
    periode: "20 avril – 20 mai",
    trace: "M24 42a9.5 9.5 0 1 1 0-19 9.5 9.5 0 1 1 0 19zM8 7c1 9 7 16 16 16s15-7 16-16",
    traits: [
      "Une fois que vous avez décidé de vous amuser, plus rien ne vous arrête.",
      "Vous aimez le confort : votre tente sera un palace, avec guirlandes et coussins.",
      "Vous savez savourer chaque instant, du premier refrain au dernier tour de magie.",
    ],
  },
  {
    id: "gemeaux",
    nom: "Gémeaux",
    de: "des Gémeaux",
    du: [5, 21],
    au: [6, 20],
    periode: "21 mai – 20 juin",
    trace: "M9 8c10 4 20 4 30 0M9 40c10-4 20-4 30 0M18 10.6v26.8M30 10.6v26.8",
    traits: [
      "Le festival tombe en pleine saison des Gémeaux : vous jouez à domicile.",
      "Vous voulez tout voir, tout entendre, tout essayer : musique et magie, il y aura de quoi faire.",
      "Vos deux personnalités vont adorer : l'une danse, l'autre regarde les magiciens.",
    ],
  },
  {
    id: "cancer",
    nom: "Cancer",
    de: "du Cancer",
    du: [6, 21],
    au: [7, 22],
    periode: "21 juin – 22 juillet",
    trace:
      "M14 22.5a5.5 5.5 0 1 1 0-11 5.5 5.5 0 1 1 0 11zM14 11.5c8-5 19-4.5 26 3M34 36.5a5.5 5.5 0 1 1 0-11 5.5 5.5 0 1 1 0 11zM34 36.5c-8 5-19 4.5-26-3",
    traits: [
      "Vous aimez retrouver les vôtres, et vous comptez bien emmener toute la bande au festival.",
      "Sous votre carapace bat un cœur qui adore les surprises : le festival en réserve chaque jour.",
      "Votre tente sera la plus accueillante du camping : on y viendra pour vos sourires.",
    ],
  },
  {
    id: "lion",
    nom: "Lion",
    de: "du Lion",
    du: [7, 23],
    au: [8, 22],
    periode: "23 juillet – 22 août",
    trace: "M14 39a6 6 0 1 1 0-12 6 6 0 1 1 0 12zM19.5 30C15 21 18 8 27.5 8 36 8 38 17 33 25c-4 6.5-3 14.5 3.5 14.5 3 0 4.5-2 4.5-4",
    traits: [
      "Les projecteurs vous adorent, et la scène sur pilotis aussi.",
      "Votre crinière, même imaginaire, fera sensation au concours du meilleur costume.",
      "Vous rugissez de joie dès que la musique commence, et toute la bande rugit avec vous.",
    ],
  },
  {
    id: "vierge",
    nom: "Vierge",
    de: "de la Vierge",
    du: [8, 23],
    au: [9, 22],
    periode: "23 août – 22 septembre",
    trace: "M7 12c2.5 0 4 1.5 4 4v22M11 17c0-6 9-6 9 0v21M20 17c0-6 9-6 9 0v12c0 6 3 10 7 12M29 29c0-6 3-10 7-10 4.5 0 5 5 3 9-2.5 5-8 9-13 12",
    traits: [
      "Votre sac est déjà prêt, rangé, étiqueté. La boule est admirative.",
      "Vous avez tout prévu, même une place pour les surprises.",
      "Votre sens du détail vous fera remarquer ce que les autres ratent. Sauf le secret des magiciens.",
    ],
  },
  {
    id: "balance",
    nom: "Balance",
    de: "de la Balance",
    du: [9, 23],
    au: [10, 22],
    periode: "23 septembre – 22 octobre",
    trace: "M8 39h32M8 31h9c-3.5-2.5-5-6-5-9.5C12 15 17.5 11 24 11s12 4 12 10.5c0 3.5-1.5 7-5 9.5h9",
    traits: [
      "Musique ou magie ? Vous n'arriverez pas à choisir, et c'est tant mieux : il y a les deux.",
      "Votre sens de l'harmonie fait de vous la personne qu'on veut dans sa bande.",
      "Rock, pop ou électro ? Vous pèserez le pour et le contre, puis vous danserez sur les trois.",
    ],
  },
  {
    id: "scorpion",
    nom: "Scorpion",
    de: "du Scorpion",
    du: [10, 23],
    au: [11, 21],
    periode: "23 octobre – 21 novembre",
    trace: "M7 12c2.5 0 4 1.5 4 4v22M11 17c0-6 9-6 9 0v21M20 17c0-6 9-6 9 0v17c0 3 2 5 5 5h6M36 35l4.5 4-4.5 4",
    traits: [
      "Vous adorez les mystères, et le festival en est rempli.",
      "Votre regard perçant cherchera le secret des magiciens. Ne le trouvez pas : c'est plus beau ainsi.",
      "Votre intensité est magnétique : sur la piste, impossible de passer à côté de vous.",
    ],
  },
  {
    id: "sagittaire",
    nom: "Sagittaire",
    de: "du Sagittaire",
    du: [11, 22],
    au: [12, 21],
    periode: "22 novembre – 21 décembre",
    trace: "M9 39L39 9M25 9h14v14M14 24l10 10",
    traits: [
      "L'aventure vous appelle, et elle a une adresse dans le Loiret.",
      "Votre flèche vise toujours plus loin. Cette fois, elle file droit vers la scène.",
      "Un départ sur un coup de tête vers un château illuminé ? C'est tout vous.",
    ],
  },
  {
    id: "capricorne",
    nom: "Capricorne",
    de: "du Capricorne",
    du: [12, 22],
    au: [1, 19],
    periode: "22 décembre – 19 janvier",
    trace: "M6 11c3 0 5 2.5 5 6v17M11 17c0-5 3.5-8 7-8s7 3 7 8v15c0 5-3 9-8 10M25 31c0-5 4-8 8-8s7 3 7 7c0 4.5-3.5 7.5-8 7.5-3.5 0-7-2-7-6.5",
    traits: [
      "Vous grimpez toujours plus haut : cette fois, ce sera jusqu'au premier rang.",
      "Sous vos airs sérieux se cache un vrai talent pour la fête.",
      "Vous aviez déjà noté les dates. Bien sûr que vous les aviez notées.",
    ],
  },
  {
    id: "verseau",
    nom: "Verseau",
    de: "du Verseau",
    du: [1, 20],
    au: [2, 18],
    periode: "20 janvier – 18 février",
    trace: "M7 21l5.5-5.5 5.5 5.5 6-5.5 5.5 5.5 5.5-5.5 5.5 5.5M7 33l5.5-5.5 5.5 5.5 6-5.5 5.5 5.5 5.5-5.5 5.5 5.5",
    traits: [
      "Vous avez des idées que personne n'a eues : votre costume fera parler tout le domaine.",
      "Vous aimez ce qui sort de l'ordinaire. Ça tombe bien : ici, l'ordinaire reste à l'entrée.",
      "Toujours en avance sur votre temps, vous avez déjà commencé le compte à rebours.",
    ],
  },
  {
    id: "poissons",
    nom: "Poissons",
    de: "des Poissons",
    du: [2, 19],
    au: [3, 20],
    periode: "19 février – 20 mars",
    trace: "M12 7c8 7 8 27 0 34M36 7c-8 7-8 27 0 34M12 24h24",
    traits: [
      "Vous vivez à moitié dans les rêves : de l'autre côté du miroir, vous serez chez vous.",
      "Votre intuition vous mènera droit vers les plus beaux moments du festival.",
      "La magie et vous, c'est une vieille histoire d'amour, et elle continue au Domaine de Briquemault.",
    ],
  },
];

export const trouverSigne = (id: string | null | undefined) => signes.find((s) => s.id === id);

// ======================================================================
// Le signe à partir du jour et du mois de naissance (jamais l'année)
// ======================================================================

const JOURS_PAR_MOIS = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

export const MOIS = [
  "janvier",
  "février",
  "mars",
  "avril",
  "mai",
  "juin",
  "juillet",
  "août",
  "septembre",
  "octobre",
  "novembre",
  "décembre",
];

/** Le jour existe-t-il ? (le 29 février compte : il existe certaines années) */
export const dateExiste = (jour: number, mois: number) =>
  Number.isInteger(jour) && Number.isInteger(mois) && mois >= 1 && mois <= 12 && jour >= 1 && jour <= JOURS_PAR_MOIS[mois - 1];

export function signeDeNaissance(jour: number, mois: number): Signe | undefined {
  if (!dateExiste(jour, mois)) return undefined;
  const n = mois * 100 + jour;
  return signes.find((s) => {
    const debut = s.du[0] * 100 + s.du[1];
    const fin = s.au[0] * 100 + s.au[1];
    // (le Capricorne passe d'une année à l'autre)
    return debut <= fin ? n >= debut && n <= fin : n >= debut || n <= fin;
  });
}

// ======================================================================
// Les réserves de phrases
// ======================================================================

/**
 * Une phrase et sa note (3 à 5 étoiles : la boule ne voit que du beau) : le
 * texte va avec la jauge. Trois rubriques du festival (11/12/2026, demande de
 * Léo : « plus en rapport avec le festival », « plus positif ») :
 * Rencontres (amis, amour, bande, voisins de camping), Musique (concerts, DJ
 * sets, danse, refrains : les styles se mélangent les trois jours, jamais un
 * style par jour), Magie (close-up, scène, surprises, chance).
 */
type Phrase = [note: 3 | 4 | 5, texte: string];

const RENCONTRES: Phrase[] = [
  [3, "Journée douce côté cœur : un message d'un vieil ami vous rappellera une très belle soirée d'été."],
  [3, "Les astres vous conseillent de créer le groupe de discussion « Festival 2027 ». Le nom de la bande viendra tout seul."],
  [3, "Vénus vous trouve d'humeur partageuse : parlez du festival à quelqu'un, il vous remerciera en mai."],
  [3, "Quelqu'un vous demandera ce que vous faites fin mai. Vous avez déjà la réponse, et elle brille."],
  [3, "Une conversation sur les costumes pourrait durer des heures. Laissez-la durer : c'est de la préparation."],
  [3, "Quelqu'un rit à vos blagues un peu trop fort. Prenez note, et gardez-lui une place près de votre tente."],
  [3, "Les étoiles vous voient organiser le covoiturage. Chaque place libre est une future amitié."],
  [3, "Votre charme est en mode veille, prêt à se rallumer au premier refrain."],
  [3, "Un message, un souvenir partagé, et toute la bande répond : journée idéale pour rassembler les troupes."],
  [3, "Mercure vous souffle d'appeler ce cousin qui adore la magie. Il n'attendait qu'une invitation."],
  [3, "Le ciel vous voit partager une chanson avec quelqu'un. C'est le début d'une très bonne playlist à deux."],
  [3, "Une rencontre au rayon des lampes frontales ? La boule ne promet rien, mais elle sourit."],
  [3, "Vous retrouverez la photo d'un bel été. Elle vous fera sourire toute la journée, et vous donnera des idées."],
  [4, "Vénus vous fait les yeux doux. Rendez-lui la pareille : c'est la moindre des politesses entre étoiles."],
  [4, "Quelqu'un pense à vous en écoutant une chanson. Vous la danserez peut-être ensemble au festival."],
  [4, "Votre aura brille tellement qu'on pourrait vous confondre avec les cours illuminées du domaine."],
  [4, "Un fou rire partagé vaut tous les poèmes, et la boule en voit un dans votre journée."],
  [4, "Votre bande s'agrandit : un ami d'ami veut venir. Plus on est de farfelus, plus on rit."],
  [4, "Mars vous donne l'audace de proposer le festival à tout le monde. Tout le monde dira oui. Presque."],
  [4, "Au camping, votre tente deviendra le point de rendez-vous de la bande. Prévoyez des guirlandes."],
  [4, "Votre cœur bat au rythme d'une grosse caisse : c'est bon signe, et c'est très dansant."],
  [4, "Quelqu'un garde précieusement un souvenir de vous : un fou rire, un été, une chanson."],
  [4, "Les étoiles s'alignent pour une belle déclaration d'amitié. Commencez par « On y va ensemble ? »"],
  [4, "Votre sourire est contagieux aujourd'hui. Les astres recommandent de le distribuer largement."],
  [4, "Un voisin de camping vous prêtera son maillet. Les plus solides amitiés commencent par un piquet."],
  [4, "Votre famille de cœur se rassemble : le grand final du dimanche s'annonce mémorable."],
  [4, "Vous allez convaincre la personne la plus difficile de votre entourage. La magie opère déjà."],
  [5, "Vénus, Cupidon et un magicien conspirent en votre faveur. Difficile de rêver mieux."],
  [5, "Votre magnétisme est au sommet : même les boussoles du camping se tournent vers vous."],
  [5, "Coup de foudre amical annoncé. Les astres déclinent toute responsabilité pour les fous rires."],
  [5, "Vous êtes irrésistible aujourd'hui. La boule elle-même a rougi en lisant ceci."],
  [5, "Le ciel vous réserve une rencontre qui commencera par « Excusez-moi, c'est votre chapeau ? »"],
  [5, "Votre cœur est une boule à facettes : il fait briller tout ce qui s'en approche."],
  [5, "Les planètes forment un cœur au-dessus du château fort. Si, si, en plissant les yeux."],
  [5, "Une déclaration vous attend au détour d'une chanson. Montez le son."],
  [5, "Votre bande de festival sera la plus joyeuse du domaine. La boule a déjà réservé son rire."],
  [5, "Une danse improvisée devant la scène sur pilotis, et vous voilà avec une nouvelle bande d'amis."],
  [5, "Les astres annoncent des retrouvailles : des amis perdus de vue reviendront, pile pour le festival."],
  [5, "Vous rayonnez tellement qu'on vous suivra jusqu'au bout de l'allée illuminée."],
  [5, "Chaque personne croisée aujourd'hui aura une belle histoire à vous raconter. Écoutez-les toutes."],
  [5, "Vos amis diront oui avant même la fin de votre phrase. Le festival commence dans les cœurs."],
];

const MUSIQUE: Phrase[] = [
  [3, "Un refrain vous trottera dans la tête toute la journée. Laissez-le faire : il répète pour mai."],
  [3, "Journée parfaite pour composer la playlist de la route du Loiret. Commencez par un refrain que tout le monde connaît."],
  [3, "Une chanson entendue par hasard vous redonnera de l'élan. Montez le volume, raisonnablement."],
  [3, "Les astres vous voient taper du pied sous la table. Sous la table, c'est déjà un concert."],
  [3, "Saturne vous prête son rythme régulier. Pas ses anneaux : il y tient."],
  [3, "Passez par la platine enchantée du cabinet : un rythme rock, une pincée d'électro, et la journée prend des couleurs."],
  [3, "Vous fredonnerez sans vous en rendre compte. Les gens autour aussi, à la fin."],
  [3, "Une vieille chanson pop vous rappellera de très bons souvenirs. Ajoutez-la à la playlist du festival."],
  [3, "Votre énergie démarre en douceur, puis le premier morceau fait tout décoller."],
  [3, "Le ciel vous recommande d'écouter un album en entier, du début à la fin. C'est une forme de magie."],
  [3, "Un air de guitare vous accompagnera jusqu'au soir. Les astres jouent juste, et ils en sont très contents."],
  [3, "Bonne journée pour apprendre un pas de danse. Un seul : les autres, vous les inventerez au festival."],
  [3, "Votre batterie intérieure affiche 62 %. Assez pour danser : la musique fera le reste."],
  [3, "Mercure vous conseille d'écouter un groupe que vous ne connaissez pas. Il vous surprendra."],
  [4, "Mars vous donne des ailes. Pas de vraies : vous passerez toujours les portes, et la piste vous attend."],
  [4, "Vous aurez l'oreille pour les bons refrains, ceux qui restent toute une vie."],
  [4, "Votre corps a envie de danser : écoutez-le, dans la cuisine, dans le salon ou devant le miroir."],
  [4, "Rock, pop ou électro ? Aujourd'hui, votre cœur dit les trois. Ça tombe bien : au festival aussi."],
  [4, "Un DJ set imaginaire résonne dans votre tête. Le vrai vous attend en mai, sous les étoiles du domaine."],
  [4, "Le vent tourne en votre faveur : il porte une mélodie que vous allez adorer."],
  [4, "Vous trouverez le refrain parfait pour votre bande. Vous le chanterez à tue-tête au festival."],
  [4, "Une montée électro vous attend quelque part dans la journée. Levez les bras quand elle arrive."],
  [4, "Votre guitare imaginaire est parfaitement accordée aujourd'hui. Le public imaginaire est conquis."],
  [4, "Les étoiles vous voient danser au premier rang. Pour l'instant dans votre salon, bientôt devant la scène."],
  [4, "Votre bonne humeur a un tempo : 128 battements par minute. Les astres adorent."],
  [4, "Un concert surprise dans votre tête ce matin, et des applaudissements tout l'après-midi."],
  [4, "Jupiter vous souffle de partager vos morceaux préférés. Votre playlist fera danser toute la bande."],
  [4, "Votre rire a le rythme d'un tube pop : léger, entraînant, impossible à oublier."],
  [4, "Vous allez découvrir une chanson qui deviendra la bande-son de votre printemps."],
  [5, "Énergie au maximum : vous pourriez danser de L'éveil jusqu'au grand final sans vous arrêter. Presque."],
  [5, "Les astres vous voient au premier rang, bras levés, au moment où le château fort s'illumine."],
  [5, "Vous avez le rythme dans la peau et des paillettes dans le cœur. La piste n'a qu'à bien se tenir."],
  [5, "Un refrain chanté par toute la foule, et vous au milieu : la boule en a des frissons."],
  [5, "Journée électrique : chaque chanson tombe pile au bon moment."],
  [5, "Votre playlist est parfaite aujourd'hui. La boule elle-même demande le titre du troisième morceau."],
  [5, "Vous allez danser comme si personne ne regardait. Et tout le monde vous imitera."],
  [5, "Les planètes jouent votre chanson préférée. Toutes en même temps, et c'est magnifique."],
  [5, "Les DJ sets jusque tard dans la nuit n'ont qu'à bien se tenir : votre énergie est déjà là."],
  [5, "Guitare saturée, piano, synthé : aujourd'hui, tout vous va. Comme au festival, où tout se mélange."],
  [5, "Votre énergie pourrait éclairer la scène sur pilotis à elle seule."],
  [5, "Un morceau vous donnera des frissons. Les bons, ceux des grands concerts."],
  [5, "Vous chanterez faux, fort et avec bonheur. C'est la définition exacte d'un concert réussi."],
  [5, "La musique et vous, c'est une histoire qui commence par un refrain et finit en chœur."],
];

const MAGIE: Phrase[] = [
  [3, "Un petit hasard vous fera sourire aujourd'hui. La boule ne dira pas lequel : ce serait tricher."],
  [3, "Vous retrouverez quelque chose que vous croyiez perdu. Les magiciens appellent ça un bon tour."],
  [3, "La chance vous sourit du coin des lèvres. Souriez-lui franchement en retour."],
  [3, "Un as de cœur pourrait croiser votre route. Gardez l'œil ouvert, et la main sur votre carte."],
  [3, "Les astres vous conseillent le tour de cartes du cabinet : la prédiction vous attend déjà."],
  [3, "Vous choisirez la bonne file au supermarché. C'est un tour de magie très sous-estimé."],
  [3, "Une coïncidence amusante vous fera dire « c'est fou ». Ce ne sera que le début."],
  [3, "Votre intuition est bien réglée aujourd'hui. Écoutez-la, surtout pour choisir votre costume."],
  [3, "Le hasard vous fera un clin d'œil dans l'après-midi. Ne clignez pas des yeux à ce moment-là."],
  [3, "Un tiroir oublié cache un trésor : une paillette, un ticket, un souvenir. C'est déjà beaucoup."],
  [3, "Les étoiles vous voient apprendre un petit tour avec un élastique. Gardez le secret : c'est la règle."],
  [3, "Une porte s'ouvre quelque part. Vous ne la voyez pas encore, mais elle mène tout droit au Loiret."],
  [3, "Petite magie du quotidien : le bus arrive à l'heure, le soleil aussi, et la journée sourit."],
  [4, "La chance tourne en votre faveur, comme une carte qui se retourne au bon moment."],
  [4, "Un magicien en close-up vous fera choisir une carte, de tout près. La boule voit déjà votre tête."],
  [4, "Les étoiles vous préparent une jolie surprise. Pas d'indice : la boule tient à son effet."],
  [4, "Votre trèfle à quatre feuilles est en route. Il prend le chemin des écoliers, mais il arrive."],
  [4, "Vous aurez la main heureuse : la bonne carte, le bon moment, la bonne idée de costume."],
  [4, "Votre étoile brille un peu plus fort ce soir. Regardez bien du côté du Loiret."],
  [4, "Uranus vous souffle une idée farfelue. Suivez-la : c'est comme ça que naissent les meilleurs souvenirs."],
  [4, "Le destin a préparé un petit tour rien que pour vous. Applaudissez à la fin, c'est l'usage."],
  [4, "La boule vous voit gagner une partie de quelque chose. Elle ne sait pas de quoi, mais elle applaudit."],
  [4, "Votre sixième sens est en pleine forme : vous devinerez la chanson avant la première note."],
  [4, "Une bonne nouvelle arrivera sans prévenir, comme une colombe qui sort d'un chapeau."],
  [4, "Les cartes vous sont favorables : le valet vous fait signe, la dame vous sourit, le roi vous laisse passer."],
  [4, "Le miroir aime ce qu'il voit aujourd'hui : il vous renvoie votre plus beau sourire."],
  [5, "Chance maximale : même votre ombre a l'air d'avoir de la chance."],
  [5, "Un magicien vous fera vivre l'impossible. Vous chercherez le truc toute la nuit, avec bonheur."],
  [5, "Les astres sont de votre côté, et les magiciens aussi. Combinaison rare : profitez-en."],
  [5, "Vous tirerez la bonne carte du premier coup. Le magicien fera semblant d'être surpris."],
  [5, "Votre étoile brille si fort qu'on la voit depuis le château fort."],
  [5, "Le hasard a tout préparé : la bonne rencontre, la bonne chanson, le bon tour de magie."],
  [5, "Un tour de close-up vous laissera bouche bée. C'est le plus beau compliment qu'on puisse faire à la magie."],
  [5, "Journée enchantée : tout ce que vous touchez se transforme en souvenir."],
  [5, "La boule n'a jamais vu un ciel aussi dégagé pour vous. Elle a vérifié deux fois."],
  [5, "Les planètes sortent un lapin du chapeau rien que pour vous. Il vous salue."],
  [5, "Votre costume fera de l'effet, et la magie fera le reste."],
  [5, "Vous verrez l'impossible de tout près, et vous en redemanderez."],
  [5, "Les étoiles ont rendez-vous avec vous au Domaine de Briquemault. Elles seront à l'heure."],
  [5, "Aujourd'hui, tout se passe comme par magie. D'ailleurs, c'est le cas."],
];

const CONSEILS = [
  "Commencez dès aujourd'hui à imaginer votre costume. Paillettes, LED, couleurs : tout est permis.",
  "Écrivez à un ami perdu de vue et proposez-lui de venir au festival. La boule voit déjà vos deux silhouettes.",
  "Apprenez trois accords de guitare. La boule ne promet pas la gloire, mais une très belle soirée au camping.",
  "Ne faites jamais confiance à un chapeau haut-de-forme qui remue. Il y a toujours un lapin dedans.",
  "Regardez le ciel ce soir. Si une étoile clignote, c'est la boule qui vous fait coucou.",
  "Gardez toujours une lampe frontale dans votre sac. Les plus belles aventures commencent à la nuit tombée.",
  "Si un magicien vous emprunte votre montre, regardez bien ses mains. Vous ne verrez rien, mais c'est la tradition.",
  "Préparez une playlist pour la route du Loiret. Le trajet fait déjà partie du festival.",
  "Notez les dates partout : 28, 29 et 30 mai 2027. Même sur le frigo, la boule insiste.",
  "Faites la liste de tout ce que vous voulez voir au festival, puis gardez de la place pour les surprises.",
  "Souriez à la première personne que vous croisez. Si c'est votre reflet, ça compte aussi.",
  "Entraînez-vous à applaudir : musique et magie, vous en aurez besoin tout le week-end.",
  "Choisissez votre camp : paillettes dorées ou paillettes roses. Ou les deux : c'est le festival.",
  "Passez au cabinet de curiosités : le miroir de poche sait quel festivalier vous êtes.",
  "Essayez la platine enchantée et composez l'hymne de votre bande.",
  "Montez une tente dans votre salon pour vous entraîner. La boule décline toute responsabilité.",
  "Apprenez un petit tour de magie pour épater la bande au camping. Et ne dévoilez jamais le secret.",
  "Rassemblez la bande dès maintenant : le festival se vit encore mieux à plusieurs.",
  "Gardez de la place dans votre sac pour un pull : les nuits de mai sont belles, et un peu fraîches.",
  "Écoutez une chanson que vous ne connaissez pas. Votre prochain coup de cœur commence peut-être là.",
  "Quand une porte se ferme, cherchez le miroir. Au festival, c'est par là qu'on entre.",
  "Répétez votre plus beau pas de danse devant la glace. Le miroir gardera le secret.",
  "Prévoyez une tenue pour chaque jour : L'éveil, La grande nuit, Le grand final. Trois jours, trois ambiances.",
  "Offrez un compliment sincère aujourd'hui. Il vous reviendra, comme une carte bien lancée.",
  "Pensez à ce que vous ferez au premier refrain. La boule parie sur les bras en l'air.",
  "Faites confiance à votre bonne étoile, et à votre lampe frontale.",
  "Racontez le festival à quelqu'un qui ne le connaît pas. Regardez ses yeux briller au mot « magie ».",
  "Sortez vos plus belles couleurs. Le gris peut attendre juin.",
  "Rangez vos paillettes dans une boîte bien fermée. Ou pas : elles vous suivront de toute façon.",
  "Cherchez le Domaine de Briquemault sur une carte. Dans quelques mois, vous y danserez.",
  "Inventez un nom pour votre bande de festival. Plus il est farfelu, mieux c'est.",
  "Laissez une petite place au hasard dans votre journée. C'est là que la magie se glisse.",
  "Chantez sous la douche, puis ailleurs. La boule vous encourage à élargir votre public.",
  "Préparez un petit carnet pour noter vos plus beaux souvenirs du festival. Il se remplira vite.",
  "Prenez le temps de regarder les étoiles. En mai, au-dessus du château fort, elles seront encore plus belles.",
  "Dites oui à la prochaine idée farfelue qu'on vous propose. Dans la limite du raisonnable.",
  "Testez une coiffure à paillettes ce week-end. Le concours du meilleur costume, ça se prépare.",
  "Gardez un œil sur le compte à rebours : chaque jour rapproche le miroir de son ouverture.",
  "Appelez la personne qui vous fait le plus rire et réservez-lui une place dans votre bande.",
  "Ouvrez grand les yeux devant un magicien. Puis plus grand encore. Vous ne verrez toujours rien.",
  "Écoutez votre chanson préférée deux fois de suite. La boule insiste.",
  "Glissez un peu de magie dans une journée ordinaire : un détour, un sourire, une chanson.",
];

const PORTE_BONHEUR = [
  "un bracelet de festival",
  "une paillette dorée",
  "un médiator",
  "un as de cœur",
  "une lampe frontale",
  "un ticket de vestiaire",
  "une plume de paon",
  "un petit miroir de poche",
  "un piquet de tente",
  "une guirlande lumineuse",
  "un chapeau haut-de-forme",
  "une baguette magique",
  "un foulard de magicien",
  "un dé à jouer",
  "une boule à facettes",
  "un vinyle",
  "une étoile en papier",
  "une couronne de fleurs",
  "une cape de velours",
  "un nœud papillon à paillettes",
  "des lunettes en forme d'étoiles",
  "un trèfle à quatre feuilles",
  "une clé dorée",
  "une enveloppe scellée",
  "un ruban rose",
  "un ruban vert",
  "un bouton doré",
  "une boussole",
  "un carnet de souvenirs",
  "une baguette de batteur",
  "une corde de guitare",
  "un casque audio",
  "une lanterne",
  "un jeu de cartes",
  "le sept de cœur",
  "un plaid à carreaux",
  "une carte postale du Loiret",
  "un badge du festival",
  "un brin de lavande",
  "un lacet fluo",
  "une bague à strass",
];

const AVENIR = [
  "Au festival, un magicien en close-up vous fera choisir une carte, de tout près. Vous ne verrez rien venir.",
  "Vendredi, pour L'éveil, vous arriverez juste à temps pour les premiers concerts. La boule vous voit déjà danser.",
  "Samedi, pendant La grande nuit, vous lèverez les yeux vers le château illuminé et vous oublierez l'heure.",
  "Dimanche, pour Le grand final, vous rirez aux éclats devant un spectacle de magie, entre amis ou en famille.",
  "Vous monterez votre tente en un temps record. Votre voisin de camping vous applaudira.",
  "La scène sur pilotis vous réserve un moment que vous raconterez longtemps.",
  "Un magicien fera apparaître un objet qui vous appartient. Vous chercherez encore comment, avec le sourire.",
  "Vous chanterez un refrain à tue-tête avec des inconnus. À la fin de la chanson, ce ne seront plus des inconnus.",
  "Votre costume fera sensation. Paillettes, LED ou plumes : la boule hésite encore, mais elle est conquise.",
  "Au camping, une lampe frontale croisera la vôtre. Une amitié est née.",
  "Vous découvrirez un groupe que vous ne connaissiez pas, et il deviendra votre nouveau coup de cœur.",
  "Au crépuscule, les tours du château s'illumineront juste pour vous. Enfin, pour vous et quelques amis.",
  "Dimanche, vous ferez découvrir la magie à un enfant. À moins que ce ne soit l'inverse : la boule hésite.",
  "Vous aurez le fou rire du siècle devant un tour de magie. Le magicien aussi, mais il ne le montrera pas.",
  "Une chanson du week-end deviendra la bande-son de tout votre été.",
  "Entre musique, magie et nature, vous trouverez votre coin préféré du domaine. La boule le connaît, mais elle se tait.",
  "Vous danserez sur du rock, de la pop et de l'électro dans la même soirée. La boule adore ce mélange.",
  "Un DJ set vous emmènera tard dans la nuit. Les étoiles au-dessus du domaine danseront avec vous.",
  "Vous traverserez le miroir et vous ne voudrez plus repartir. C'est normal : c'est l'effet Ragondins Farfelus.",
  "Le concours du meilleur costume vous fera de l'œil. La boule voit déjà des paillettes tout autour de vous.",
  "Vous verrez un tour de magie si fort que vous le raconterez à toute votre famille, avec les gestes.",
  "Un soir, sous le château illuminé, vous vous direz : « J'ai bien fait de venir. » La boule le savait.",
  "Vous garderez des paillettes dans les cheveux jusqu'en juin, et des souvenirs jusqu'à l'année suivante.",
  "Au camping, vous prêterez votre maillet et on vous prêtera un sourire. Échange réussi.",
  "Votre bande inventera une chorégraphie. La moitié du public l'aura apprise avant la fin du concert.",
  "Au premier refrain, vous aurez des frissons. Au dernier, vous en redemanderez.",
  "Vous trouverez le meilleur point de vue sur le château fort illuminé, et vous le partagerez avec toute la bande.",
  "Un magicien vous choisira pour l'aider. Vous serez formidable, et le public vous applaudira.",
  "Votre sourire se verra depuis l'autre bout du domaine. Les astres l'ont mesuré.",
  "Vous rentrerez du festival avec une nouvelle chanson préférée et trois nouveaux amis. Au moins.",
  "Une carte retournée, un éclat de rire, un refrain repris par tous : trois souvenirs, pour commencer.",
  "Le grand final vous laissera des étoiles plein les yeux, et le retour à la maison sera plein de chansons.",
  "Samedi soir, les têtes d'affiche feront vibrer le domaine, et vous serez au cœur de la vibration.",
  "Vous croiserez des costumes incroyables. Le vôtre fera partie de toutes les conversations.",
  "La magie de tout près vous laissera sans voix. La musique, elle, vous la rendra.",
  "Le festival vous réserve des surprises chaque jour. La boule a juré de ne rien dire.",
  "Vous danserez plus que prévu. La boule, elle, l'avait prévu.",
  "Vous ferez une photo de groupe devant le château fort. Elle deviendra votre fond d'écran préféré.",
  "Votre tente sera celle où l'on rit le plus fort. Les voisins viendront voir pourquoi, et resteront.",
  "Vous applaudirez si fort après un tour de magie que le magicien vous saluera personnellement.",
  "Le domaine vous réserve un coin de nature où le temps s'arrête. Respirez, écoutez, profitez.",
  "Un refrain du festival vous suivra jusqu'au bureau le mardi suivant. Vos collègues comprendront tout.",
  "Vous verrez la scène sur pilotis s'illuminer, et vous aurez l'impression d'entrer dans un rêve.",
  "En famille ou entre amis, le dimanche vous offrira un dernier tour de piste que personne n'oubliera.",
];

/** Les trois jours du festival (noms donnés par l'équipe). */
export const JOURS_FESTIVAL = [
  {
    jour: "Vendredi",
    nom: "L'éveil",
    avenir:
      "Aujourd'hui, c'est L'éveil : le camping ouvre, les premiers concerts et les premiers tours de magie commencent en fin d'après-midi, puis les DJ sets vous emmènent tard dans la nuit. Les astres vous attendent au Domaine de Briquemault.",
    conseil: "Arrivez tôt pour installer votre tente avant la musique. Pour le reste, laissez faire la magie.",
  },
  {
    jour: "Samedi",
    nom: "La grande nuit",
    avenir:
      "Aujourd'hui, c'est La grande nuit : des magiciens sur scène et en close-up, des concerts toute la journée, puis la soirée des têtes d'affiche sous le château illuminé.",
    conseil: "Gardez de la voix pour ce soir : vous allez chanter. Beaucoup.",
  },
  {
    jour: "Dimanche",
    nom: "Le grand final",
    avenir:
      "Aujourd'hui, c'est Le grand final, entre amis ou en famille : de la musique, et des spectacles de magie sur scène pour les enfants. Un dernier tour, et le miroir se refermera jusqu'à l'année prochaine.",
    conseil: "Profitez de chaque minute : le miroir ne s'ouvre qu'une fois par an.",
  },
];

const VEILLE = {
  avenir:
    "Demain, le miroir s'ouvre : L'éveil commence au Domaine de Briquemault. Préparez votre sac, votre costume et votre plus beau sourire, la boule vous attend.",
  conseil: "Vérifiez votre sac une dernière fois : lampe frontale, pull, paillettes. La boule a fait la liste pour vous.",
};

// ======================================================================
// Le calcul du jour
// ======================================================================

/** Espaces insécables de la typographie française (le texte est posé par le script). */
export const fine = (t: string) =>
  t
    .replace(/ ([:;?!»])/g, " $1")
    .replace(/« /g, "« ")
    .replace(/(\d) h\b/g, "$1 h")
    .replace(/(\d) %/g, "$1 %");

/** Numéro du jour (jours depuis le 1er janvier 1970) d'une date « AAAA-MM-JJ ». */
export const numeroDuJour = (iso: string) => {
  const [a, m, j] = iso.split("-").map(Number);
  return Math.round(Date.UTC(a, m - 1, j) / 864e5);
};

/** Le jour qu'il est à Paris (l'horoscope change à minuit, heure de Paris). */
export function jourDeParis(maintenant = new Date()) {
  const morceaux = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Paris",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(maintenant);
  const v = (type: string) => morceaux.find((p) => p.type === type)?.value ?? "01";
  return numeroDuJour(`${v("year")}-${v("month")}-${v("day")}`);
}

/** « Jeudi 10 décembre 2026 », « Samedi 1er mai 2027 » */
export function dateEnLettres(numero: number) {
  const t = new Intl.DateTimeFormat("fr-FR", {
    timeZone: "UTC",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(numero * 864e5));
  return (t.charAt(0).toUpperCase() + t.slice(1)).replace(/ 1 /, " 1er ");
}

/** Générateur pseudo-aléatoire à graine (mulberry32) : toujours la même suite. */
function graine(n: number) {
  let a = n >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Un ordre mélangé, fixe, des indices 0 … n-1. */
function ordreMelange(n: number, cle: number) {
  const r = graine(cle);
  const t = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [t[i], t[j]] = [t[j], t[i]];
  }
  return t;
}

const pgcd = (a: number, b: number): number => (b ? pgcd(b, a % b) : a);

/**
 * Choix du jour dans une réserve : chaque signe avance d'un cran par jour dans
 * un ordre mélangé (aucune répétition avant la fin de la réserve), et les
 * signes sont décalés d'un pas propre à chaque rubrique (deux signes n'ont
 * jamais la même phrase le même jour, ni le même horoscope à quelques jours
 * d'écart).
 */
function choisir<T>(liste: readonly T[], cle: number, pas: number, numero: number, rang: number): T {
  const n = liste.length;
  let p = pas;
  while (pgcd(p, n) !== 1) p++;
  const ordre = ordreMelange(n, cle);
  const position = (((numero + rang * p) % n) + n) % n;
  return liste[ordre[position]];
}

export interface Rubrique {
  id: "rencontres" | "musique" | "magie";
  nom: string;
  note: number;
  texte: string;
}

export interface Horoscope {
  signe: Signe;
  /** Le jour (voir `jourDeParis`) : la carte du jour en dépend */
  numero: number;
  date: string;
  rubriques: Rubrique[];
  conseil: string;
  porteBonheur: string;
  nombre: number;
  avenir: { titre: string; texte: string };
  /** « J-169 avant le festival », « C'est demain ! », « Rendez-vous en 2028 » */
  compte: string;
  /** Le moment de l'année, pour les textes autour */
  moment: "avant" | "veille" | "festival" | "apres";
}

/**
 * L'horoscope du jour d'un signe.
 * @param numero jour (voir `jourDeParis`)
 * @param debut  premier jour du festival, « AAAA-MM-JJ »
 * @param fin    dernier jour du festival, « AAAA-MM-JJ »
 */
export function horoscopeDuJour(signe: Signe, numero: number, debut: string, fin: string): Horoscope {
  const rang = signes.indexOf(signe);
  const jourDebut = numeroDuJour(debut);
  const jourFin = numeroDuJour(fin);
  const ecart = jourDebut - numero;
  const enFestival = numero >= jourDebut && numero <= jourFin;
  const moment: Horoscope["moment"] = enFestival ? "festival" : ecart === 1 ? "veille" : numero > jourFin ? "apres" : "avant";

  // Pendant le festival, les astres font un effort : cinq étoiles partout.
  const reserve = (liste: Phrase[]) => (enFestival ? liste.filter(([note]) => note === 5) : liste);
  const rubrique = (id: Rubrique["id"], nom: string, liste: Phrase[], cle: number, pas: number): Rubrique => {
    const [note, texte] = choisir(reserve(liste), cle, pas, numero, rang);
    return { id, nom, note, texte: fine(texte) };
  };
  const rubriques = [
    rubrique("rencontres", "Rencontres", RENCONTRES, 11, 7),
    rubrique("musique", "Musique", MUSIQUE, 23, 11),
    rubrique("magie", "Magie", MAGIE, 37, 13),
  ];

  const trait = signe.traits[(((numero + rang) % signe.traits.length) + signe.traits.length) % signe.traits.length];
  let conseil = choisir(CONSEILS, 41, 17, numero, rang);
  let avenir = { titre: "Votre avenir au festival", texte: `${trait} ${choisir(AVENIR, 53, 23, numero, rang)}` };
  const annee = Number(debut.slice(0, 4));
  let compte = `J-${ecart} avant le festival`;

  if (moment === "veille") {
    conseil = VEILLE.conseil;
    avenir = { titre: "Demain au festival", texte: VEILLE.avenir };
    compte = "C'est demain !";
  } else if (moment === "festival") {
    const j = JOURS_FESTIVAL[Math.min(numero - jourDebut, JOURS_FESTIVAL.length - 1)];
    conseil = j.conseil;
    avenir = { titre: "Aujourd'hui au festival", texte: j.avenir };
    compte = `C'est aujourd'hui : ${j.nom}`;
  } else if (moment === "apres") {
    avenir = {
      titre: `Votre avenir en ${annee + 1}`,
      texte: `${trait} Le miroir s'est refermé, mais la boule voit déjà la suite : rendez-vous en ${annee + 1} au Domaine de Briquemault. Gardez vos paillettes.`,
    };
    compte = `Rendez-vous en ${annee + 1}`;
  }

  const nombre = 1 + Math.floor(graine(numero * 131 + rang * 7919 + 17)() * 99);

  return {
    signe,
    numero,
    date: dateEnLettres(numero),
    rubriques,
    conseil: fine(conseil),
    porteBonheur: fine(choisir(PORTE_BONHEUR, 67, 19, numero, rang)),
    nombre,
    avenir: { titre: fine(avenir.titre), texte: fine(avenir.texte) },
    compte: fine(compte),
    moment,
  };
}

/** Pour les tests : tailles des réserves. */
export const reserves = { RENCONTRES, MUSIQUE, MAGIE, CONSEILS, PORTE_BONHEUR, AVENIR };
