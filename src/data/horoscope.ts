// L'horoscope du jour de la boule de cristal (vitrine IV du cabinet de
// curiosités). Pour s'amuser : chaque jour, à minuit (heure de Paris), la
// boule compose un nouvel horoscope pour chacun des douze signes, à partir
// des réserves de phrases ci-dessous.
//
// Règles du jeu (à garder en modifiant les textes) :
// - même signe + même jour = même horoscope (on peut comparer entre amis),
//   et il change le lendemain : pas de hasard, un calcul sur la date ;
// - une phrase ne revient pas pour un même signe avant 39 jours (chaque
//   réserve compte de 39 à 43 phrases, parcourues dans un ordre mélangé ;
//   des réserves de tailles différentes évitent que tout l'horoscope revienne
//   à l'identique) ;
// - vouvoiement, sans adjectif accordé au masculin ou au féminin du lecteur,
//   jamais méchant ni vulgaire, aucun alcool, aucun conseil de santé ni
//   d'argent, pas d'artiste ni de détail du festival non confirmé.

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
      "Vous foncez toujours avant tout le monde : c'est écrit dans vos cornes.",
      "Votre impatience est légendaire, et le compte à rebours vous chatouille.",
      "Premier rang, première danse, premier fou rire : c'est souvent vous.",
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
      "Vous aimez le confort, et la boule l'a bien noté : votre tente sera un palace.",
      "Vous savez savourer les bonnes choses, sans jamais vous presser.",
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
      "Vous voulez tout voir, tout entendre, tout essayer, et si possible en même temps.",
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
      "Vous aimez retrouver les vôtres, et vous comptez bien les emmener tous.",
      "Sous votre carapace bat un cœur qui adore les surprises.",
      "Votre tente sera la plus accueillante du camping : c'est votre côté maison.",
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
      "Les projecteurs vous adorent, et c'est réciproque.",
      "Votre crinière, même imaginaire, attire tous les regards.",
      "Vous rugissez de plaisir dès que la musique commence.",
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
      "Vous avez tout prévu, même l'imprévu.",
      "Votre sens du détail vous fera remarquer ce que les autres ratent. Presque tout.",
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
      "Votre sens de l'harmonie fait de vous la personne qu'on veut à ses côtés.",
      "Vous pèserez le pour et le contre, puis vous direz oui à tout.",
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
      "Votre regard perçant cherchera le secret des magiciens. Bonne chance.",
      "Vous avez une intensité magnétique : impossible de passer à côté de vous.",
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
      "Votre flèche vise toujours plus loin. Cette fois, elle vise la scène.",
      "Un départ sur un coup de tête ? C'est tout vous.",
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
      "Vous grimpez toujours plus haut. Ce week-end, la boule vous ordonne de lâcher prise.",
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
      "Vous avez des idées que personne n'a eues : votre costume sera le plus étonnant du domaine.",
      "Vous aimez ce qui sort de l'ordinaire. Ça tombe bien.",
      "Vous êtes toujours un peu en avance sur votre temps, et sur le compte à rebours.",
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
      "Vous vivez à moitié dans les rêves : ici, vous serez chez vous.",
      "Votre intuition vous mènera droit vers les plus beaux moments.",
      "La magie et vous, c'est une vieille histoire d'amour.",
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

/** Une phrase et sa note (1 à 5 étoiles) : le texte va avec la jauge. */
type Phrase = [note: number, texte: string];

const AMOUR: Phrase[] = [
  [1, "Vénus est en congés jusqu'à demain. Elle a laissé un mot : « Patience. »"],
  [1, "Cupidon a égaré ses flèches dans une haie. Il les cherche, ne bougez pas."],
  [1, "Les astres déconseillent d'envoyer ce message à 2 h du matin. Ni à 2 h 05."],
  [1, "Journée calme côté cœur : même votre plante verte vous trouve un peu ailleurs."],
  [2, "Un sourire croisé dans une file d'attente vous trottera dans la tête. Rien de plus, mais c'est déjà joli."],
  [2, "Mercure brouille les messages : relisez-vous avant d'envoyer un cœur au mauvais contact."],
  [2, "La Lune vous trouve d'humeur boudeuse. Un compliment sincère suffira à la faire changer d'avis."],
  [2, "Votre cœur hésite entre deux options. La boule aussi. Elle vous rappelle demain."],
  [2, "Saturne vous demande de la patience. Saturne n'a jamais attendu une réponse à un message de sa vie."],
  [2, "Un ancien prénom refait surface dans vos pensées. Laissez-le passer comme un nuage."],
  [2, "Ciel nuageux sur votre vie sentimentale, mais vous avez un parapluie : votre humour."],
  [3, "Un inconnu vous prêtera une lampe frontale : c'est peut-être l'amour, c'est sûrement pratique."],
  [3, "Vénus traverse votre tente. Rangez-la."],
  [3, "Quelqu'un rit à vos blagues un peu trop fort. Prenez note."],
  [3, "Une discussion passionnée sur la meilleure façon de plier une carte routière pourrait finir en coup de foudre."],
  [3, "Les astres vous voient danser dans votre cuisine. Un jour, quelqu'un dansera avec vous."],
  [3, "Jupiter vous souffle d'écrire une vraie lettre, avec un timbre. L'effet est garanti, la date d'arrivée non."],
  [3, "Un regard échangé au-dessus d'un jeu de société vaudra mieux qu'un long discours."],
  [3, "Votre charme opère, mais en mode avion. Pensez à le réactiver."],
  [3, "Quelqu'un aimerait vous parler de la pluie, du beau temps, et surtout de vous."],
  [3, "Vénus vous conseille d'apprendre un tour de cartes. Elle ne dit pas pourquoi, mais elle insiste."],
  [4, "Vénus vous fait les yeux doux. Rendez-lui la pareille, c'est la moindre des politesses."],
  [4, "Quelqu'un pense à vous en écoutant une chanson. Vous ne saurez jamais laquelle, mais c'est une bonne."],
  [4, "Une rencontre sous un ciel étoilé est inscrite dans vos astres. Prévoyez un pull : les astres oublient toujours le pull."],
  [4, "Votre aura brille tellement qu'on pourrait vous confondre avec une guirlande."],
  [4, "Un fou rire à deux vaut tous les poèmes, et la boule en voit un dans votre journée."],
  [4, "Mars vous donne l'audace de dire ce que vous pensez. Commencez par « bonjour », ça marche très bien."],
  [4, "Une main tendue au bon moment, un sourire en retour : la journée a du potentiel."],
  [4, "Votre cœur bat au rythme d'une grosse caisse. C'est bon signe, et c'est très dansant."],
  [4, "Quelqu'un garde précieusement un souvenir de vous : un fou rire, un été, une chanson."],
  [4, "Les étoiles s'alignent pour une déclaration. Pas forcément la vôtre : ouvrez l'œil."],
  [5, "Vénus, Cupidon et un magicien conspirent en votre faveur. Difficile de rêver mieux."],
  [5, "Votre magnétisme est au sommet : même les boussoles se retournent sur votre passage."],
  [5, "Coup de foudre annoncé. Les astres déclinent toute responsabilité pour les papillons dans le ventre."],
  [5, "Vous êtes irrésistible aujourd'hui. La boule elle-même a rougi en lisant ceci."],
  [5, "Le ciel vous réserve une rencontre qui commencera par « Excusez-moi, c'est votre chapeau ? »"],
  [5, "Votre cœur est une boule à facettes : il fait briller tout ce qui s'en approche."],
  [5, "Les planètes forment un cœur au-dessus de chez vous. Si, si, en plissant les yeux."],
  [5, "Une déclaration vous attend au détour d'une chanson. Montez le son."],
  [5, "Amour au beau fixe : vous pourriez séduire un épouvantail. Visez tout de même un peu plus haut."],
];

const ENERGIE: Phrase[] = [
  [1, "Énergie en mode pantoufles. La boule vous autorise à tout faire lentement, mais avec style."],
  [1, "Mars a oublié de recharger ses batteries, et les vôtres avec. Demain, ça repart."],
  [1, "Aujourd'hui, même votre ombre traîne un peu des pieds. Avancez à son rythme."],
  [1, "Les astres vous voient sous un plaid, un bon livre à la main. Ils approuvent."],
  [2, "Petite baisse de régime vers 15 h. Une chanson bien choisie devrait suffire à la contourner."],
  [2, "Votre énergie tient sur un fil de funambule. Ne lâchez pas votre balancier."],
  [2, "Mercure vous conseille de commencer par la tâche la plus facile. Puis la suivante. Et ainsi de suite."],
  [2, "Humeur rêveuse : idéal pour imaginer votre costume du festival, moins pour remplir des tableaux."],
  [2, "Journée en dents de scie. Mais les scies aussi ont leurs bons côtés."],
  [2, "Le ciel vous recommande d'avancer à petits pas. Les petits pas arrivent aussi, simplement un peu plus tard."],
  [2, "Votre moteur tousse un peu le matin, puis ronronne l'après-midi. Gardez les grandes décisions pour le goûter."],
  [3, "Énergie stable comme une table de camping bien calée. Ce qui, admettons-le, est rare."],
  [3, "Saturne vous prête sa régularité. Pas ses anneaux, il y tient."],
  [3, "Une chanson entendue par hasard vous redonnera de l'élan. Montez le volume (raisonnablement)."],
  [3, "Vous aurez l'énergie d'un écureuil un dimanche matin : vive, curieuse et un peu désordonnée."],
  [3, "Bonne journée pour ranger un tiroir. Un seul : la boule n'est pas déraisonnable."],
  [3, "Le vent tourne en votre faveur. Laissez-vous porter, mais gardez le cap."],
  [3, "Votre batterie intérieure affiche 62 %. Assez pour briller, pas pour courir après un train."],
  [3, "Uranus vous donne envie de bousculer vos habitudes. Commencez par rentrer chez vous par un autre chemin."],
  [3, "Une idée lumineuse vous viendra sous la douche. Gardez de quoi noter à portée de main."],
  [3, "Journée équilibrée : un peu d'élan, un peu de rêverie et une pincée de paillettes."],
  [3, "Votre enthousiasme démarre au quart de tour. Gardez-en un peu pour ce soir, il sera utile."],
  [4, "Mars vous donne des ailes. Pas de vraies, rassurez-vous : vous passerez toujours les portes."],
  [4, "Vous débordez d'idées. Notez-les toutes, même celle avec le chapeau haut-de-forme et la trompette."],
  [4, "Votre énergie est contagieuse : votre entourage va se mettre à fredonner sans savoir pourquoi."],
  [4, "Les astres vous voient monter les escaliers deux par deux. Avec élégance, évidemment."],
  [4, "Une vague d'enthousiasme arrive par l'ouest. Sortez votre planche de surf imaginaire."],
  [4, "Vous avez l'élan d'un premier accord de guitare. Le reste du morceau suivra."],
  [4, "Le Soleil vous prête un peu de sa lumière. Rendez-la ce soir, il en a besoin demain."],
  [4, "Énergie en hausse : idéal pour tenter ce pas de danse que vous répétez en secret devant le miroir."],
  [4, "Vous aurez la vivacité d'un magicien qui fait disparaître une pièce. Personne ne verra rien venir."],
  [4, "Votre bonne humeur pourrait illuminer un château fort. Justement, la boule en connaît un."],
  [5, "Énergie maximale ! Vous pourriez monter une tente les yeux fermés. Ne le faites pas."],
  [5, "Les planètes vous branchent sur une enceinte géante : vous vibrez du matin au soir."],
  [5, "Vous rayonnez comme une scène qui s'allume : on vous voit de loin."],
  [5, "Jupiter vous prête son énergie de géante. Attention en passant les portes."],
  [5, "Votre élan ferait danser une statue. Les statues du quartier sont prévenues."],
  [5, "Journée feu d'artifice : tout ce que vous touchez pétille."],
  [5, "Vous avez l'énergie d'un DJ à 2 h du matin, le sourire en plus."],
  [5, "Mars et le Soleil vous font la courte échelle : vous atteindrez l'étagère du haut, et peut-être les étoiles."],
  [5, "Rien ne peut vous arrêter, sauf un chaton qui réclame une caresse. Il a la priorité."],
];

const CHANCE: Phrase[] = [
  [1, "La chance fait la sieste. Ne la réveillez pas, elle est grognon au réveil."],
  [1, "Votre tartine pourrait tomber du mauvais côté. Tenez-la fermement, la boule compte sur vous."],
  [1, "Les astres déconseillent de défier qui que ce soit à la bataille aujourd'hui. Même un enfant de six ans."],
  [1, "Un parapluie oublié pourrait vous manquer. La boule n'en dira pas plus : elle n'est pas météorologue."],
  [2, "Le hasard est un peu distrait aujourd'hui. Aidez-le : rangez vos clés toujours au même endroit."],
  [2, "Vous retrouverez une chaussette orpheline. Sa jumelle, ce sera pour une autre fois."],
  [2, "La chance est de votre côté, mais elle marche lentement. Attendez-la au coin de la rue."],
  [2, "Un trèfle à trois feuilles croisera votre route. C'est presque ça, et c'est déjà mignon."],
  [2, "Les astres vous réservent une petite victoire : le dernier biscuit du paquet."],
  [2, "Le destin hésite. Lancez une pièce : si elle tombe sur la tranche, revenez voir la boule immédiatement."],
  [3, "Vous choisirez la bonne file au supermarché. Une fois sur deux, mais quand même."],
  [3, "Un vieux ticket de cinéma retrouvé dans une poche vous rappellera une très belle soirée."],
  [3, "La chance vous sourit du coin des lèvres. Souriez-lui franchement en retour."],
  [3, "Le hasard vous fera un clin d'œil vers 17 h. Ne clignez pas des yeux à ce moment-là."],
  [3, "Une coïncidence amusante vous fera dire « c'est fou, ça ! ». Et ce sera fou, en effet."],
  [3, "Vous tomberez pile sur votre chanson préférée en allumant la radio. Les astres ont un bon DJ."],
  [3, "Une porte que vous croyiez fermée était juste coincée. Poussez un peu plus fort."],
  [3, "Vous gagnerez une partie de cartes sans tricher. Le magicien d'en face, en revanche…"],
  [3, "Les étoiles vous offrent une place libre juste devant la porte. Savourez, c'est rare."],
  [3, "Un objet perdu depuis des semaines refera surface pile quand vous n'en aurez plus besoin. Un classique."],
  [4, "La chance vous colle aux semelles comme le sable après une journée à la plage. Profitez-en."],
  [4, "Vous tirerez la bonne carte, au bon moment, devant les bonnes personnes."],
  [4, "Jupiter vous donne un coup de pouce. Ne lui demandez pas lequel, il ne compte pas ses pouces."],
  [4, "Une bonne nouvelle arrive en trois temps : un message, un sourire, puis une surprise."],
  [4, "Les feux seront verts sur votre route, et les gens d'humeur aimable."],
  [4, "Un trèfle à quatre feuilles vous attend quelque part. Regardez où vous mettez les pieds."],
  [4, "Votre étoile clignote très fort : c'est le moment de tenter ce que vous repoussez depuis des semaines."],
  [4, "La chance vous a ajouté à ses favoris. Pas tout en haut, mais pas loin."],
  [4, "Une rencontre de hasard débouchera sur une idée brillante. Ou sur une recette de crêpes. Les deux se valent."],
  [4, "Vous trouverez le bout du rouleau de ruban adhésif du premier coup. Les astres sont formels."],
  [5, "Chance insolente ! Vous pourriez deviner la carte pensée par un magicien. Ne le faites pas, il serait vexé."],
  [5, "Les astres ont écrit votre nom en haut de la liste. En lettres dorées, avec des paillettes."],
  [5, "Tout ce que vous touchez se transforme en bonne surprise. Sauf peut-être les orties."],
  [5, "Le hasard a décidé de travailler pour vous aujourd'hui. Il demande seulement un sourire en échange."],
  [5, "Une pluie d'étoiles filantes rien que pour vous. Préparez vos vœux, la liste peut être longue."],
  [5, "Votre trèfle a cinq feuilles. La boule n'en avait jamais vu. Elle est impressionnée."],
  [5, "Toutes les planètes se sont alignées sur votre signe. Elles l'ont fait exprès, et elles en sont fières."],
  [5, "Une coccinelle se posera sur votre manche et vous accompagnera toute la journée."],
  [5, "Journée bénie : même la tartine retombe du bon côté."],
];

const CONSEILS = [
  "Rangez vos chaussettes par couleur. Ça ne change rien au destin, mais c'est très joli.",
  "Parlez à vos plantes. Elles ne répondent pas, mais elles écoutent mieux que beaucoup de gens.",
  "Commencez dès aujourd'hui à imaginer votre costume pour le festival. Paillettes, LED, couleurs : tout est permis.",
  "Ne faites jamais confiance à un chapeau haut-de-forme qui fait du bruit. Il y a toujours un lapin dedans.",
  "Apprenez trois accords de guitare. La boule ne vous promet pas la gloire, mais une très belle soirée entre amis.",
  "Regardez le ciel ce soir. Si une étoile clignote, c'est la boule qui vous fait coucou.",
  "Écrivez à un ami perdu de vue et proposez-lui de venir au festival. La boule voit déjà vos deux silhouettes.",
  "Quand une porte se ferme, cherchez la fenêtre. Quand la fenêtre est fermée, cherchez la clé.",
  "Écoutez un album en entier, du début à la fin, sans rien faire d'autre. C'est une forme de magie.",
  "Souriez à la première personne que vous croisez. Si c'est votre reflet, ça compte aussi.",
  "Gardez toujours une lampe de poche dans votre sac. Les grandes aventures commencent souvent dans le noir.",
  "Si un magicien vous emprunte votre montre, regardez bien ses mains. Vous ne verrez rien, mais c'est la tradition.",
  "Dansez comme si personne ne vous regardait. Puis vérifiez quand même, par prudence.",
  "Notez trois choses qui vous ont fait sourire aujourd'hui. La boule vous en offre une : vous lisez votre horoscope.",
  "Prenez le temps d'écouter le vent dans les arbres. À Briquemault, les peupliers racontent de très belles histoires.",
  "Méfiez-vous des pigeons qui vous fixent avec insistance. Ils savent quelque chose.",
  "Essayez de deviner la prochaine chanson de votre playlist. Si vous trouvez, la boule veut bien vous prendre en apprentissage.",
  "Écrivez vos vœux sur un papier et glissez-le dans un livre. Vous le retrouverez au bon moment.",
  "Ne remettez pas à demain ce que la boule peut vous prédire aujourd'hui.",
  "Offrez-vous un moment de silence. Puis mettez votre chanson préférée, très fort.",
  "Si vous croisez un chat noir, saluez-le poliment. Les chats noirs ont beaucoup de relations.",
  "Préparez déjà votre liste pour le festival : une lampe frontale, un pull, et votre plus grand sourire.",
  "Si un inconnu en cape vous demande de choisir une carte, choisissez-la. Et surtout, ne la montrez pas.",
  "Lisez votre horoscope à voix haute, avec une voix grave et mystérieuse. Tout de suite, c'est plus crédible.",
  "Collectionnez les petits bonheurs comme d'autres collectionnent les timbres.",
  "Pendant un concert, rangez votre téléphone le temps d'une chanson. Vos yeux s'en souviendront mieux que lui.",
  "Apprenez un tour de magie à un enfant. Il vous le refera quarante fois : préparez-vous à applaudir.",
  "Fiez-vous à votre intuition. Sauf si elle vous conseille de couper votre frange vous-même.",
  "Regardez vos chaussures : sont-elles prêtes à danser trois jours dans l'herbe ? Il est temps d'y penser.",
  "Riez fort, au moins une fois. Les étoiles se nourrissent de rires : c'est pour ça qu'elles brillent.",
  "Écrivez une carte postale à quelqu'un qui ne s'y attend pas. Le facteur sera votre complice.",
  "Évitez de défier un Taureau à la course. Vous perdriez, et il en ferait toute une histoire.",
  "Glissez une touche de paillettes quelque part dans votre journée. Discrètement, ou pas du tout.",
  "Ne cherchez pas le trèfle à quatre feuilles : laissez-le vous trouver.",
  "Arrêtez-vous devant une vitrine que vous n'avez jamais regardée. Les curiosités se cachent partout.",
  "Si vous perdez quelque chose, demandez à un magicien. Il le retrouvera sûrement derrière votre oreille.",
  "Rêvez grand. Puis un peu plus grand. Arrêtez-vous avant de toucher le plafond.",
  "Gardez une petite bougie de patience allumée. Elle éclaire plus longtemps qu'un grand coup de colère.",
  "Fredonnez en marchant. Vous irez plus loin, et plus en rythme.",
  "Gardez un œil sur la Lune ce soir. Elle a quelque chose à vous dire, mais elle parle très bas.",
  "Préparez la liste des chansons du trajet jusqu'au festival. Commencez par celle qui vous fait chanter faux.",
  "Faites un compliment à quelqu'un qui ne s'y attend pas. Effet garanti sur deux visages : le sien et le vôtre.",
  "Laissez une petite place à l'imprévu dans votre journée. C'est là que la magie s'installe.",
];

const PORTE_BONHEUR = [
  "une cuillère en bois",
  "une chaussette à pois",
  "un bouton doré",
  "une plume de paon",
  "un ticket de manège",
  "une boussole qui indique le sud",
  "un dé à coudre",
  "une clé dont vous ne connaissez pas la serrure",
  "un petit miroir de poche",
  "un as de cœur",
  "un trombone tordu en forme de cœur",
  "une paillette restée au fond d'une poche",
  "un caillou parfaitement rond",
  "une lampe frontale",
  "un coquillage qui fait le bruit de la mer",
  "un vieux médiator de guitare",
  "un ruban rose",
  "une étoile en papier plié",
  "un sablier",
  "une gomme qui sent la fraise",
  "un chapeau haut-de-forme (sans lapin)",
  "une baguette de chef d'orchestre",
  "une pomme de pin",
  "un parapluie retourné par le vent",
  "une boule à neige",
  "une bougie d'anniversaire",
  "un crayon mâchouillé",
  "un vieux ticket de train",
  "une feuille de peuplier",
  "un sifflet en bois",
  "une épingle à nourrice",
  "un yo-yo",
  "une carte postale jamais envoyée",
  "un bracelet tressé",
  "une toupie",
  "un brin de lavande",
  "une loupe",
  "un ballon doré",
  "des lunettes en forme d'étoiles",
  "un kazoo",
];

/** Ce que le festival vous réserve (après le trait de caractère du signe). */
const AVENIR = [
  "Au festival, un magicien en close-up vous fera choisir une carte, de tout près. Vous ne verrez rien venir.",
  "Vendredi, pour L'éveil, vous arriverez juste à temps pour le premier concert. La boule vous voit déjà danser.",
  "Samedi, pendant La grande nuit, vous lèverez les yeux vers le château illuminé et vous oublierez l'heure.",
  "Dimanche, pour Le grand final, vous rirez aux éclats devant un spectacle de magie, au milieu d'enfants émerveillés.",
  "Vous monterez votre tente en un temps record. Votre voisin de camping, beaucoup moins.",
  "La scène sur pilotis vous réserve un moment que vous raconterez longtemps.",
  "Un magicien fera apparaître un objet qui vous appartient. Vous chercherez encore comment.",
  "Vous chanterez un refrain à tue-tête avec des inconnus. À la fin de la chanson, ce ne seront plus des inconnus.",
  "Votre costume fera sensation. Paillettes, LED ou plumes : la boule hésite encore, mais elle est conquise.",
  "Au camping, une lampe frontale croisera la vôtre. Une amitié est née.",
  "Vous découvrirez un groupe que vous ne connaissiez pas, et il deviendra votre nouvelle obsession.",
  "Au crépuscule, les tours du château s'illumineront juste pour vous. Enfin, pour vous et quelques amis.",
  "Un DJ jouera exactement le morceau que vous espériez. Ne lui dites pas que la boule l'avait prévu.",
  "Vous verrez un tour de magie de si près que vous pourriez toucher la carte. Vous ne comprendrez rien, et c'est parfait.",
  "Samedi soir, vous danserez jusqu'à ce que les étoiles elles-mêmes demandent une pause.",
  "Entre la musique et la magie, vous perdrez la notion du temps. Le temps, lui, ne vous en voudra pas.",
  "Au réveil, sous la tente, vous entendrez les oiseaux du domaine, puis quelqu'un qui fredonne la chanson de la veille.",
  "Un magicien vous demandera de penser à un nombre. Vous penserez à votre nombre fétiche. Il le trouvera.",
  "Vous prendrez la plus belle photo du château illuminé. Tout le monde vous la réclamera.",
  "Vous traverserez le domaine en dansant, de la scène au camping, sans presque toucher terre.",
  "Dimanche, Le grand final vous trouvera entre amis ou en famille, les yeux pleins d'étoiles.",
  "Vous rencontrerez quelqu'un qui connaît toutes les paroles de votre chanson préférée. Duo improvisé garanti.",
  "Une carte disparaîtra sous vos yeux, puis réapparaîtra là où vous ne l'attendiez pas. La boule n'en sait pas plus.",
  "Vous serez au premier rang quand la scène sur pilotis s'allumera.",
  "Vous ferez le tour des douves du château avec un sourire qui ne vous quittera plus.",
  "Vous ferez un vœu en regardant le château illuminé. La boule ne dit rien, mais elle a déjà vu la suite.",
  "Vous lancerez la première chorégraphie collective du week-end. On en parlera jusqu'en 2028.",
  "Au milieu du public, un magicien vous choisira pour l'aider dans un tour. Vous serez remarquable.",
  "Vendredi soir, les DJ sets vous emmèneront tard dans la nuit. Votre tente vous attendra sagement.",
  "Vous applaudirez si fort que vos mains s'en souviendront jusqu'au lundi.",
  "À la nuit tombée, quand tout le domaine s'illumine, vous aurez l'impression d'entrer dans un conte.",
  "Vous trouverez le meilleur endroit du domaine pour admirer le château illuminé. Gardez le secret.",
  "Pendant La grande nuit, les têtes d'affiche vous feront chanter si fort que la boule vous entendra d'ici.",
  "Vous rentrerez du festival avec des paillettes partout. On en retrouvera encore dans vos poches en juillet.",
  "Un magicien fera léviter votre bonne humeur. Elle ne redescendra pas de tout le week-end.",
  "Votre bande d'amis trouvera enfin son cri de ralliement. Il sera ridicule, et parfait.",
  "Dimanche, vous ferez découvrir la magie à un enfant. À moins que ce ne soit l'inverse : la boule hésite.",
  "Vous aurez le fou rire du siècle devant un tour de magie. Le magicien aussi, mais il ne le montrera pas.",
  "Une chanson du week-end deviendra la bande-son de tout votre été.",
  "Entre musique, magie et nature, vous trouverez votre coin préféré du domaine. La boule le connaît déjà, mais elle se tait.",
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
  id: "amour" | "energie" | "chance";
  nom: string;
  note: number;
  texte: string;
}

export interface Horoscope {
  signe: Signe;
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
    rubrique("amour", "Amour", AMOUR, 11, 7),
    rubrique("energie", "Énergie", ENERGIE, 23, 11),
    rubrique("chance", "Chance", CHANCE, 37, 13),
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
export const reserves = { AMOUR, ENERGIE, CHANCE, CONSEILS, PORTE_BONHEUR, AVENIR };
