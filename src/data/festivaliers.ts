// « Collection 2027 » : les 72 cartes de festivaliers du miroir de poche.
// Les six profils du quiz sont six familles (les réponses décident de la
// famille) ; chaque famille compte douze cartes, de la plus commune à
// l'introuvable, et la carte est tirée au sort dans la famille, avec une
// finition (normale, brillante, holographique, dorée) et un numéro de tirage.
// La carte n° 1 de chaque famille est l'ancienne carte du profil.
//
// Textes inventés pour rire, à relire par l'équipe : jamais d'alcool, jamais
// de moquerie, aucun style de musique lié à un jour, aucun fait non confirmé.
// Les gravures : components/cabinet/carte/gravures-festivaliers.ts.

import { ordreProfils, profils, type IdProfil } from "./quiz";
import { PIED, type Carte, type IdFinition } from "./cartes";
import { CARTES_PAR_FAMILLE, NOMS_FAMILLES, idCarteFestivalier } from "./collection";

export const TAILLE_FAMILLE = CARTES_PAR_FAMILLE;
export const TOTAL_FESTIVALIERS = ordreProfils.length * TAILLE_FAMILLE;
export { NOMS_FAMILLES, idCarteFestivalier };

/** Le symbole de la pastille (musique, magie, nature) */
export const SYMBOLES_FAMILLES: Record<IdProfil, "musique" | "magie" | "nature"> = {
  noctambule: "musique",
  illusionniste: "magie",
  rockeur: "musique",
  costume: "magie",
  explorateur: "nature",
  gardien: "nature",
};

/**
 * Les raretés, et leur poids au tirage. Dans chaque famille : cartes 1 à 5
 * communes, 6 à 8 peu communes, 9 et 10 rares, 11 très rare, 12 introuvable.
 */
export const RARETES_FESTIVALIERS = [
  { nom: "Commune", poids: 8 },
  { nom: "Peu commune", poids: 6 },
  { nom: "Rare", poids: 3.5 },
  { nom: "Très rare", poids: 1.5 },
  { nom: "Introuvable", poids: 0.6 },
] as const;
export const NIVEAUX: (0 | 1 | 2 | 3 | 4)[] = [0, 0, 0, 0, 0, 1, 1, 1, 2, 2, 3, 4];

/**
 * Les finitions, et leur poids au tirage. Réglés pour que deux inconnus
 * tombent sur la même carte avec la même finition moins d'une fois sur 150
 * (1 sur 169 au calcul exact), et deux personnes qui répondent pareil moins
 * d'une fois sur 25 (1 sur 30). Simulation : outil de session (simulation.mts).
 */
export const FINITIONS: { id: IdFinition; lettre: string; poids: number }[] = [
  { id: "normale", lettre: "n", poids: 40 },
  { id: "brillante", lettre: "b", poids: 35 },
  { id: "holographique", lettre: "h", poids: 22 },
  { id: "doree", lettre: "d", poids: 3 },
];

interface Def {
  article: string;
  nom: string;
  /** Description de la gravure (texte alternatif) */
  alt: string;
  stats: [string, number][];
  devise: string;
  /** L'indice de l'album, tant que la carte n'est pas gagnée */
  indice: string;
}

/** Les cartes n° 1 : l'ancienne carte de chaque profil */
const PREMIERES: Record<IdProfil, Omit<Def, "article" | "nom" | "devise">> = {
  noctambule: {
    alt: "un disque vinyle en guise de lune, au-dessus d'une tente, à l'aube",
    stats: [
      ["Endurance", 5],
      ["Heures de sommeil", 0],
      ["Retrouver sa tente", 1],
    ],
    indice: "Pour qui dort en juin.",
  },
  illusionniste: {
    alt: "une loupe au-dessus de trois cartes à jouer et deux gobelets, sur un tapis de close-up",
    stats: [
      ["Œil de lynx", 5],
      ["Trucs trouvés", 0],
      ["Émerveillement", 5],
    ],
    indice: "Pour qui cherche le truc (et ne le trouve jamais).",
  },
  rockeur: {
    alt: "une guitare électrique devant une tour du château fort et ses douves",
    stats: [
      ["Guitare imaginaire", 5],
      ["Justesse", 2],
      ["Voix le dimanche", 1],
    ],
    indice: "Pour qui chante faux, mais fort.",
  },
  costume: {
    alt: "une veste de scène à paillettes sur un cintre, un haut-de-forme à plume et une guirlande d'ampoules",
    stats: [
      ["Paillettes", 5],
      ["Discrétion", 0],
      ["Poids de la valise", 5],
    ],
    indice: "Pour qui voyage avec trois tenues de rechange.",
  },
  explorateur: {
    alt: "une carte du domaine dépliée, un chemin qui tourne en rond et une boussole",
    stats: [
      ["Curiosité", 5],
      ["Lève-tôt", 2],
      ["Sens de l'orientation", 1],
    ],
    indice: "Pour qui connaît un passage secret. Enfin, presque.",
  },
  gardien: {
    alt: "un panier de pique-nique, un plaid et un fanion où quatre bâtons comptent la bande",
    stats: [
      ["Prévoyance", 5],
      ["Cœur", 5],
      ["Têtes comptées", 4],
    ],
    indice: "Pour qui compte les têtes de la bande.",
  },
};

/** Les cartes n° 2 à 12 de chaque famille */
const SUITES: Record<IdProfil, Def[]> = {
  noctambule: [
    {
      article: "L'",
      nom: "Oiseau de nuit",
      alt: "une chouette effraie en vol devant une grande lune rose, au-dessus des peupliers",
      stats: [
        ["Vision nocturne", 5],
        ["Siestes", 1],
        ["Ailes déployées", 4],
      ],
      devise: "Le jour, je recharge. La nuit, je décolle.",
      indice: "Pour qui ne rentre qu'avec les chouettes.",
    },
    {
      article: "L'",
      nom: "Insomniaque des platines",
      alt: "une platine vinyle vue de dessus, son bras posé sur le disque, sous une guirlande d'ampoules",
      stats: [
        ["Oreille", 4],
        ["Heures de sommeil", 0],
        ["Bras en l'air", 5],
      ],
      devise: "Mes cernes partent en tournée tout le week-end.",
      indice: "Pour qui réclame toujours « un dernier morceau ».",
    },
    {
      article: "Le",
      nom: "Phare du camping",
      alt: "une lampe frontale dont le faisceau éclaire les tentes du camping, la nuit",
      stats: [
        ["Lumière", 5],
        ["Sens du retour", 4],
        ["Piles de rechange", 3],
      ],
      devise: "Je retrouve toutes les tentes. Sauf la mienne.",
      indice: "Pour qui ramène toute la bande à bon port.",
    },
    {
      article: "L'",
      nom: "Infatigable",
      alt: "une paire de baskets qui dansent en l'air, sur des rayons roses",
      stats: [
        ["Pas de danse", 5],
        ["Semelles", 2],
        ["Pauses", 0],
      ],
      devise: "Mes jambes ont posé un préavis. Refusé.",
      indice: "Pour qui use ses semelles en une soirée.",
    },
    {
      article: "La",
      nom: "Boule à facettes humaine",
      alt: "une boule à facettes suspendue, qui renvoie des éclats de lumière dans la nuit",
      stats: [
        ["Éclat", 5],
        ["Discrétion", 0],
        ["Tours sur soi", 5],
      ],
      devise: "Je ne cherche pas l'attention. Elle me trouve, sous tous les angles.",
      indice: "Pour qui brille même sans projecteur.",
    },
    {
      article: "Le",
      nom: "Casque d'or",
      alt: "un casque audio doré, au milieu de notes de musique",
      stats: [
        ["Basses ressenties", 5],
        ["Fils emmêlés", 2],
        ["Style", 5],
      ],
      devise: "Je n'écoute personne. Sauf les basses.",
      indice: "Pour qui écoute avec les oreilles et le cœur.",
    },
    {
      article: "Le",
      nom: "Lampion du bout de la nuit",
      alt: "un grand lampion de papier rose devant l'orangerie illuminée, et une guirlande de petits lampions",
      stats: [
        ["Lueur", 4],
        ["Patience", 5],
        ["Tenue au vent", 3],
      ],
      devise: "On m'a dit d'aller me coucher. J'ai pris ça pour une suggestion.",
      indice: "Pour qui reste jusqu'au bout de la nuit.",
    },
    {
      article: "L'",
      nom: "Étoile filante",
      alt: "une étoile filante dorée qui traverse le ciel au-dessus de la scène sur pilotis",
      stats: [
        ["Vitesse", 5],
        ["Présence partout", 5],
        ["Pauses", 1],
      ],
      devise: "Vous m'avez vu passer ? Faites un vœu, je ne repasse pas.",
      indice: "Pour qui est partout à la fois.",
    },
    {
      article: "La",
      nom: "Sentinelle de la piste",
      alt: "une grande enceinte de concert et ses ondes, sur un sol en damier",
      stats: [
        ["Puissance", 5],
        ["Fidélité", 5],
        ["Déplacements", 0],
      ],
      devise: "Je garde la piste. Personne ne sort sans avoir dansé.",
      indice: "Pour qui ne quitte jamais le devant de la scène.",
    },
    {
      article: "L'",
      nom: "Astronome du camping",
      alt: "une lunette astronomique sur son trépied, pointée vers les étoiles, à côté d'une tente",
      stats: [
        ["Constellations", 5],
        ["Orientation", 4],
        ["Torticolis", 3],
      ],
      devise: "J'ai découvert une nouvelle constellation : la Grande Tente.",
      indice: "Pour qui lève les yeux entre deux concerts.",
    },
    {
      article: "La",
      nom: "Lune en hamac",
      alt: "un croissant de lune rose où pend un hamac, une petite étoile endormie dedans",
      stats: [
        ["Rêverie", 5],
        ["Altitude", 5],
        ["Envie de redescendre", 1],
      ],
      devise: "Je ne suis pas dans la lune. Je suis la lune. Nuance.",
      indice: "Pour qui fait la sieste… sur la lune.",
    },
  ],
  illusionniste: [
    {
      article: "Le",
      nom: "Chapeau sans fond",
      alt: "un haut-de-forme renversé d'où s'échappent des étoiles et un ruban, devant un rideau de théâtre",
      stats: [
        ["Profondeur", 5],
        ["Fond trouvé", 0],
        ["Élégance", 4],
      ],
      devise: "Ce qui entre dans le chapeau reste dans le chapeau. Sauf le lapin.",
      indice: "Pour qui sort toujours une surprise de son chapeau.",
    },
    {
      article: "La",
      nom: "Baguette étoilée",
      alt: "une baguette magique et sa gerbe d'étincelles, sur des rayons dorés",
      stats: [
        ["Étincelles", 5],
        ["Mode d'emploi", 0],
        ["Effet garanti", 4],
      ],
      devise: "Un coup de poignet, et votre soirée devient une anecdote.",
      indice: "Pour qui sème des étincelles partout.",
    },
    {
      article: "La",
      nom: "Balle baladeuse",
      alt: "trois balles en mousse roses qui sautent au-dessus d'un tapis de close-up",
      stats: [
        ["Multiplication", 5],
        ["Balles comptées", 2],
        ["Rebonds", 3],
      ],
      devise: "Je disparais au bon moment. Comme vos amis au démontage de la tente.",
      indice: "Pour qui ne sait plus combien il y en avait.",
    },
    {
      article: "Les",
      nom: "Anneaux enchantés",
      alt: "trois anneaux dorés enlacés, sur des rayons roses",
      stats: [
        ["Enlacements", 5],
        ["Bruit métallique", 4],
        ["Explications", 0],
      ],
      devise: "Notre relation ? C'est compliqué. Mais sur scène, ça fait un tabac.",
      indice: "Pour qui relie tout le monde sans effort.",
    },
    {
      article: "L'",
      nom: "As du close-up",
      alt: "un éventail de cartes à jouer, l'as de cœur dessus, sous la lumière d'un projecteur",
      stats: [
        ["Proximité", 5],
        ["Cartes perdues", 0],
        ["Clins d'œil", 4],
      ],
      devise: "Je travaille à dix centimètres de vous. Et vous n'avez toujours rien vu.",
      indice: "Pour qui veut voir la magie de tout près.",
    },
    {
      article: "La",
      nom: "Colombe du foulard",
      alt: "une colombe qui s'envole d'un foulard rose, devant les fenêtres éclairées de l'orangerie",
      stats: [
        ["Envol", 5],
        ["Plumes perdues", 2],
        ["Grâce", 5],
      ],
      devise: "Symbole de paix en coulisses. Diva dès que le rideau se lève.",
      indice: "Pour qui s'envole au premier applaudissement.",
    },
    {
      article: "Le",
      nom: "Foulard sans fin",
      alt: "une longue chaîne de foulards noués, roses, dorés et verts, au-dessus d'un sol en damier",
      stats: [
        ["Longueur", 5],
        ["Nœuds", 4],
        ["Fin aperçue", 0],
      ],
      devise: "On tire, on tire… Ça fait trois concerts que ça dure.",
      indice: "Pour qui a toujours une histoire de plus.",
    },
    {
      article: "La",
      nom: "Malle aux secrets",
      alt: "une malle fermée par des chaînes et un cadenas, d'où s'échappent des étoiles, devant un rideau de théâtre",
      stats: [
        ["Cadenas", 5],
        ["Évasions", 5],
        ["Clés gardées", 1],
      ],
      devise: "Fermée à double tour. Le troisième tour, c'est de la magie.",
      indice: "Pour qui garde bien les secrets.",
    },
    {
      article: "La",
      nom: "Carte au plafond",
      alt: "une carte à jouer plantée tout en haut d'une voûte, au-dessus d'un lustre",
      stats: [
        ["Hauteur", 5],
        ["Précision", 5],
        ["Escabeau", 0],
      ],
      devise: "Votre carte ? Levez les yeux. Non, plus haut. Voilà.",
      indice: "Pour qui vise toujours plus haut.",
    },
    {
      article: "Le",
      nom: "Sablier enchanté",
      alt: "un sablier doré dont le sable remonte, dans un ciel étoilé",
      stats: [
        ["Temps suspendu", 5],
        ["Patience", 4],
        ["Ponctualité", 2],
      ],
      devise: "Je ne perds jamais mon temps : je le retourne.",
      indice: "Pour qui voudrait que le temps s'arrête.",
    },
    {
      article: "Le",
      nom: "Guéridon volant",
      alt: "un petit guéridon à nappe rose et sa bougie, qui flotte au-dessus d'une scène",
      stats: [
        ["Lévitation", 5],
        ["Gravité", 0],
        ["Nappe repassée", 4],
      ],
      devise: "On m'a dit de garder les pieds sur terre. J'ai refusé.",
      indice: "Pour qui flotte de bonheur.",
    },
  ],
  rockeur: [
    {
      article: "Le",
      nom: "Roulement de tambour",
      alt: "une batterie à la grosse caisse étoilée, sous les projecteurs de la scène",
      stats: [
        ["Tempo", 5],
        ["Baguettes cassées", 4],
        ["Discrétion", 0],
      ],
      devise: "Même à la boulangerie, j'arrive avec un roulement de tambour.",
      indice: "Pour qui bat la mesure sur toutes les tables.",
    },
    {
      article: "La",
      nom: "Voix des remparts",
      alt: "un micro d'autrefois sur son pied, devant les tours du château fort et les douves",
      stats: [
        ["Coffre", 5],
        ["Paroles retenues", 2],
        ["Écho", 5],
      ],
      devise: "Les remparts ont résisté à tout. Sauf à mon refrain.",
      indice: "Pour qui connaît le refrain avant le couplet.",
    },
    {
      article: "L'",
      nom: "Ampli poussé à fond",
      alt: "un ampli de guitare, tous ses boutons tournés à fond, sur des rayons dorés",
      stats: [
        ["Volume", 5],
        ["Boutons à fond", 5],
        ["Voisins prévenus", 3],
      ],
      devise: "Le bon volume ? Celui où les voisins du camping connaissent les paroles.",
      indice: "Pour qui monte le son d'un cran. Puis d'un autre.",
    },
    {
      article: "La",
      nom: "Basse qui gronde",
      alt: "une guitare basse debout au-dessus de l'eau des douves, entourée d'ondes",
      stats: [
        ["Graves", 5],
        ["Ventre qui vibre", 5],
        ["Solos", 1],
      ],
      devise: "On ne me remarque jamais. Pourtant, c'est moi qui vous fais danser.",
      indice: "Pour qui sent la musique jusque dans le ventre.",
    },
    {
      article: "Le",
      nom: "Médiator porte-bonheur",
      alt: "un médiator rose géant, une étoile gravée au milieu, devant des cordes de guitare",
      stats: [
        ["Riffs", 4],
        ["Chance", 5],
        ["Médiators perdus", 5],
      ],
      devise: "Je ne me perds jamais. Je me cache, juste avant le solo.",
      indice: "Pour qui garde un médiator dans chaque poche.",
    },
    {
      article: "La",
      nom: "Pierre qui roule",
      alt: "une pierre du château fort qui dévale la pente, devant les tours",
      stats: [
        ["Élan", 5],
        ["Mousse amassée", 0],
        ["Tournées", 4],
      ],
      devise: "Pierre qui roule n'amasse pas mousse. Elle amasse des bracelets de festival.",
      indice: "Pour qui ne tient pas en place.",
    },
    {
      article: "Le",
      nom: "Blouson clouté",
      alt: "un blouson noir clouté sur son cintre, une étoile rose sur la poitrine, sur un sol en damier",
      stats: [
        ["Clous", 5],
        ["Poids", 4],
        ["Classe", 5],
      ],
      devise: "Il a vu plus de concerts que moi. Et il ne dira rien.",
      indice: "Pour qui ne se sépare jamais de son blouson.",
    },
    {
      article: "La",
      nom: "Corde qui a lâché",
      alt: "la tête d'une guitare, ses mécaniques, et une corde cassée qui frise",
      stats: [
        ["Énergie", 5],
        ["Cordes de rechange", 1],
        ["Le spectacle continue", 5],
      ],
      devise: "Une corde en moins, un solo en plus. On appelle ça improviser.",
      indice: "Pour qui joue si fort qu'une corde cède.",
    },
    {
      article: "L'",
      nom: "Éclair des remparts",
      alt: "un éclair doré au-dessus des tours du château fort, la nuit",
      stats: [
        ["Électricité", 5],
        ["Coups de tonnerre", 4],
        ["Calme", 0],
      ],
      devise: "On dit que la foudre ne tombe jamais deux fois au même endroit. Moi, si.",
      indice: "Pour qui électrise la foule.",
    },
    {
      article: "Le",
      nom: "Grand Saut",
      alt: "une guitare en forme d'étoile qui tournoie en l'air au-dessus de la scène sur pilotis",
      stats: [
        ["Hauteur", 5],
        ["Atterrissage", 3],
        ["Applaudissements", 5],
      ],
      devise: "Je saute à chaque refrain. Mes genoux ont porté plainte.",
      indice: "Pour qui fait tourner sa guitare (imaginaire).",
    },
    {
      article: "La",
      nom: "Guitare à deux manches",
      alt: "une guitare rose à deux manches, sur des rayons dorés et des étoiles",
      stats: [
        ["Virtuosité", 5],
        ["Poids", 5],
        ["Manches", 2],
      ],
      devise: "Deux manches, parce qu'un seul solo, c'était trop modeste.",
      indice: "Pour qui en fait toujours deux fois plus.",
    },
  ],
  costume: [
    {
      article: "Le",
      nom: "Masque de velours",
      alt: "un masque rose orné d'or, ses plumes et sa baguette, devant un rideau de théâtre",
      stats: [
        ["Mystère", 5],
        ["Plumes", 4],
        ["Reconnaissable", 0],
      ],
      devise: "Incognito total. Sauf dans les quarante stories où on m'a identifié.",
      indice: "Pour qui cultive le mystère.",
    },
    {
      article: "La",
      nom: "Cape étoilée",
      alt: "une cape verte brodée d'étoiles dorées, suspendue dans la nuit",
      stats: [
        ["Ampleur", 5],
        ["Étoiles cousues", 5],
        ["Portes accrochées", 3],
      ],
      devise: "Je ne porte pas une cape pour avoir chaud. Je la porte pour le ralenti.",
      indice: "Pour qui fait son entrée en tournoyant.",
    },
    {
      article: "Les",
      nom: "Lunettes en cœur",
      alt: "des lunettes roses en forme de cœur, sur des rayons roses",
      stats: [
        ["Amour du festival", 5],
        ["Vision", 3],
        ["Coups de cœur", 5],
      ],
      devise: "Tout est plus beau à travers. Même votre pas de danse.",
      indice: "Pour qui voit tout en rose.",
    },
    {
      article: "Le",
      nom: "Pot de paillettes",
      alt: "un pot de paillettes renversé, d'où s'envole un nuage de paillettes, sur un sol en damier",
      stats: [
        ["Paillettes", 5],
        ["Retrouvées en juillet", 5],
        ["Modération", 0],
      ],
      devise: "Vous en retrouverez dans votre tente en 2030. C'est un engagement.",
      indice: "Pour qui laisse une traînée scintillante.",
    },
    {
      article: "La",
      nom: "Couronne de lavande",
      alt: "une couronne de fleurs et de brins de lavande, au-dessus d'une prairie",
      stats: [
        ["Parfum", 5],
        ["Fleurs", 4],
        ["Abeilles amies", 3],
      ],
      devise: "Reine du camping, et la seule à sentir bon jusqu'au dimanche.",
      indice: "Pour qui porte le printemps sur la tête.",
    },
    {
      article: "Le",
      nom: "Nœud papillon XXL",
      alt: "un nœud papillon rose géant, à pois, sur des rayons dorés",
      stats: [
        ["Envergure", 5],
        ["Élégance", 5],
        ["Discrétion", 0],
      ],
      devise: "Dress code : chic. J'ai juste un peu trop bien compris.",
      indice: "Pour qui ne fait jamais les choses à moitié.",
    },
    {
      article: "Le",
      nom: "Boa de plumes",
      alt: "un boa de plumes roses qui ondule sous une guirlande d'ampoules",
      stats: [
        ["Plumes", 5],
        ["Volume", 5],
        ["Plumes semées", 5],
      ],
      devise: "Je perds une plume à chaque pas. Suivez-les : c'est là que ça se passe.",
      indice: "Pour qui sème des plumes sur son passage.",
    },
    {
      article: "Les",
      nom: "Ailes de papillon",
      alt: "des ailes de papillon roses et dorées, au-dessus d'une prairie fleurie",
      stats: [
        ["Envergure", 5],
        ["Couleurs", 5],
        ["Passage des portes", 1],
      ],
      devise: "Un battement d'ailes au premier rang, une tempête au fond.",
      indice: "Pour qui se transforme le temps d'un week-end.",
    },
    {
      article: "Les",
      nom: "Bottes de sept lieues",
      alt: "une paire de bottes à paillettes sur le chemin du château, entourée d'éclats dorés",
      stats: [
        ["Foulées", 5],
        ["Paillettes", 4],
        ["Kilomètres", 5],
      ],
      devise: "Du camping à la scène en trois pas. Le retour, c'est autre chose.",
      indice: "Pour qui traverse le domaine en un éclair.",
    },
    {
      article: "La",
      nom: "Bobine de fil d'or",
      alt: "une bobine de fil d'or et son aiguille, sur un sol en damier",
      stats: [
        ["Ingéniosité", 5],
        ["Points de couture", 5],
        ["Veilles de festival", 4],
      ],
      devise: "Mon costume ? Cousu main, la veille, à la lampe frontale.",
      indice: "Pour qui coud son costume la veille.",
    },
    {
      article: "Le",
      nom: "Chapeau-lustre",
      alt: "un haut-de-forme surmonté d'un petit lustre allumé, devant un rideau de théâtre",
      stats: [
        ["Lumières", 5],
        ["Équilibre", 4],
        ["Hauteur sous plafond", 1],
      ],
      devise: "Le concours du meilleur costume n'était pas prêt.",
      indice: "Pour qui vise le concours du meilleur costume.",
    },
  ],
  explorateur: [
    {
      article: "La",
      nom: "Lanterne du sentier",
      alt: "une lanterne allumée sur un sentier du sous-bois, entourée de lucioles",
      stats: [
        ["Lumière", 4],
        ["Sentiers connus", 5],
        ["Détours", 5],
      ],
      devise: "Je connais un raccourci. Il est plus long, mais beaucoup plus beau.",
      indice: "Pour qui prend toujours le chemin des écoliers.",
    },
    {
      article: "La",
      nom: "Longue-vue des remparts",
      alt: "une longue-vue posée sur les créneaux d'une tour du château fort, face au paysage",
      stats: [
        ["Vue perçante", 5],
        ["Patience", 4],
        ["Secrets repérés", 3],
      ],
      devise: "D'ici, je vois tout le festival. Et qui vous a piqué votre place.",
      indice: "Pour qui repère tout de loin.",
    },
    {
      article: "La",
      nom: "Demoiselle des douves",
      alt: "une demoiselle aux ailes sombres posée sur un roseau, au-dessus de l'eau des douves",
      stats: [
        ["Légèreté", 5],
        ["Ailes", 4],
        ["Vol sur place", 5],
      ],
      devise: "Demoiselle, oui. En détresse, jamais.",
      indice: "Pour qui a le pas léger.",
    },
    {
      article: "Le",
      nom: "Sac à dos sans fond",
      alt: "un sac à dos plein à craquer, un plaid roulé dessus, sur le chemin du domaine",
      stats: [
        ["Contenance", 5],
        ["Rangement", 2],
        ["Utile à la bande", 5],
      ],
      devise: "Trois pulls, deux lampes, un parapluie. Le chargeur ? Évidemment, non.",
      indice: "Pour qui a toujours ce qu'il faut dans son sac.",
    },
    {
      article: "Le",
      nom: "Secret de la cascade",
      alt: "la cascade du domaine qui tombe entre les rochers, dans un bassin",
      stats: [
        ["Fraîcheur", 5],
        ["Pieds mouillés", 3],
        ["Émerveillement", 5],
      ],
      devise: "Un secret bien gardé. Même les GPS ne m'ont pas trouvé.",
      indice: "Pour qui connaît le chemin de la cascade.",
    },
    {
      article: "Le",
      nom: "Pic noir qui toque",
      alt: "un pic noir à la calotte rose accroché à un tronc d'arbre",
      stats: [
        ["Persévérance", 5],
        ["Rythme", 5],
        ["Silence", 0],
      ],
      devise: "Toc toc toc. Non, ce n'est pas la batterie. Enfin, pas que.",
      indice: "Pour qui bat la mesure sur les troncs.",
    },
    {
      article: "Le",
      nom: "Citron du parc",
      alt: "un papillon citron posé sur des fleurs, dans une prairie",
      stats: [
        ["Butinage", 4],
        ["Soleil", 5],
        ["Itinéraire", 1],
      ],
      devise: "Citron, oui. Pressé, jamais.",
      indice: "Pour qui papillonne de scène en scène.",
    },
    {
      article: "Le",
      nom: "Martin-pêcheur des douves",
      alt: "un martin-pêcheur sur une branche, au-dessus de l'eau des douves",
      stats: [
        ["Plongeon", 5],
        ["Couleurs", 5],
        ["Patience", 4],
      ],
      devise: "Un éclair bleu, et c'est fini. Vous avez raté la photo, comme tout le monde.",
      indice: "Pour qui a l'œil sur les douves.",
    },
    {
      article: "Le",
      nom: "Renard du parc",
      alt: "un renard assis de dos dans les hautes herbes, qui regarde la lune",
      stats: [
        ["Ruse", 5],
        ["Discrétion", 5],
        ["Curiosité", 5],
      ],
      devise: "Je connais tous les raccourcis. Je ne les donne qu'à ceux qui dansent bien.",
      indice: "Pour qui connaît tous les raccourcis.",
    },
    {
      article: "La",
      nom: "Porte dérobée",
      alt: "une petite porte entrouverte dans le mur de pierre du château, d'où sort une lumière dorée",
      stats: [
        ["Mystère", 5],
        ["Clés", 3],
        ["Passages trouvés", 4],
      ],
      devise: "Je ne suis sur aucun plan. Si vous me trouvez, faites comme si de rien n'était.",
      indice: "Pour qui trouve les passages que personne ne voit.",
    },
    {
      article: "Le",
      nom: "Champignon lumineux",
      alt: "des champignons lumineux roses et dorés dans le sous-bois, la nuit",
      stats: [
        ["Lueur", 5],
        ["Rareté", 5],
        ["Discrétion", 4],
      ],
      devise: "Je ne pousse que là où personne ne regarde. Raté, vous m'avez vu.",
      indice: "Pour qui trouve la magie dans les sous-bois.",
    },
  ],
  gardien: [
    {
      article: "La",
      nom: "Gourde toujours pleine",
      alt: "une gourde verte et des gouttes d'eau, sur des rayons dorés",
      stats: [
        ["Eau fraîche", 5],
        ["Partage", 5],
        ["Bouchon perdu", 1],
      ],
      devise: "L'ami responsable de la bande. Un rôle ingrat, mais bien hydraté.",
      indice: "Pour qui pense à l'eau de toute la bande.",
    },
    {
      article: "Le",
      nom: "Parapluie prévoyant",
      alt: "un parapluie rose et vert ouvert sous une pluie de confettis",
      stats: [
        ["Prévoyance", 5],
        ["Places dessous", 4],
        ["Nuages chassés", 3],
      ],
      devise: "Il ne pleuvra pas. Mais au cas où, je serai la star du festival.",
      indice: "Pour qui a toujours un plan B.",
    },
    {
      article: "Le",
      nom: "Fanion de ralliement",
      alt: "un mât et ses fanions de toutes les couleurs, au-dessus des tentes",
      stats: [
        ["Visibilité", 5],
        ["Têtes retrouvées", 5],
        ["Bras fatigué", 3],
      ],
      devise: "Point de ralliement officiel. Taux de réussite : environ 40 %.",
      indice: "Pour qui sert de point de rendez-vous.",
    },
    {
      article: "La",
      nom: "Tente quatre étoiles",
      alt: "une tente ornée d'une guirlande, un coussin à l'entrée, sous un ciel étoilé",
      stats: [
        ["Confort", 5],
        ["Guirlandes", 5],
        ["Voisins invités", 4],
      ],
      devise: "Quatre étoiles seulement : la cinquième a sauté à cause du ronflement.",
      indice: "Pour qui transforme sa tente en palace.",
    },
    {
      article: "Le",
      nom: "Talkie de la bande",
      alt: "un talkie-walkie et ses ondes dorées, devant les tentes du camping",
      stats: [
        ["Portée", 4],
        ["Messages", 5],
        ["Code secret", 5],
      ],
      devise: "Allô ? Vous êtes où ? Non, l'autre scène. Non, l'autre. Terminé.",
      indice: "Pour qui garde le contact avec toute la bande.",
    },
    {
      article: "Le",
      nom: "Cerf-volant du grand final",
      alt: "un cerf-volant aux quatre couleurs dans le ciel, au-dessus des tours du château",
      stats: [
        ["Altitude", 5],
        ["Ficelle", 4],
        ["Rires des petits", 5],
      ],
      devise: "Au grand final, ce sont les enfants qui tirent les ficelles.",
      indice: "Pour qui fait voler les rêves des plus petits.",
    },
    {
      article: "Les",
      nom: "Bracelets de l'amitié",
      alt: "trois bracelets tressés de toutes les couleurs, sur un plaid",
      stats: [
        ["Nœuds", 5],
        ["Couleurs", 5],
        ["Amitiés", 5],
      ],
      devise: "Un bracelet par ami. Il va falloir un deuxième bras.",
      indice: "Pour qui noue des amitiés pour la vie.",
    },
    {
      article: "Le",
      nom: "Casque des petites oreilles",
      alt: "un casque anti-bruit pour enfant décoré d'étoiles, devant la scène au loin",
      stats: [
        ["Protection", 5],
        ["Style", 4],
        ["Concerts vus", 5],
      ],
      devise: "Mini oreilles, maxi festival. Les parents sont jaloux.",
      indice: "Pour qui veille sur les petites oreilles.",
    },
    {
      article: "Le",
      nom: "Goûter partagé",
      alt: "une boîte à goûter ouverte avec une pomme, une madeleine et un biscuit, sur un plaid",
      stats: [
        ["Parts égales", 5],
        ["Miettes", 4],
        ["Générosité", 5],
      ],
      devise: "Le goûter se partage. Le dernier biscuit, lui, se négocie.",
      indice: "Pour qui partage toujours son goûter.",
    },
    {
      article: "Le",
      nom: "Plaid volant",
      alt: "un plaid à carreaux qui vole dans la nuit au-dessus des tours du château",
      stats: [
        ["Vol", 4],
        ["Places", 5],
        ["Douceur", 5],
      ],
      devise: "Posé dans l'herbe, il accueille trois personnes. En pratique, onze.",
      indice: "Pour qui emmène toute la bande au pays des rêves.",
    },
    {
      article: "Le",
      nom: "Bocal à souvenirs",
      alt: "un bocal fermé d'un ruban rose, rempli d'étoiles qui brillent",
      stats: [
        ["Souvenirs", 5],
        ["Étoiles", 5],
        ["Couvercle", 4],
      ],
      devise: "Dedans : des étoiles, des fous rires et une chaussette. On ne sait pas d'où.",
      indice: "Pour qui garde chaque souvenir précieusement.",
    },
  ],
};

const capitale = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
const deux = (v: number) => String(v).padStart(2, "0");

/** La définition d'une carte (n de 1 à 12) */
export function defFestivalier(famille: IdProfil, numero: number): Def {
  if (numero === 1) {
    const p = profils[famille];
    return { article: capitale(p.article.trim()), nom: p.nom, devise: p.devise, ...PREMIERES[famille] };
  }
  return SUITES[famille][numero - 2];
}

/** Le fichier de la gravure : l'ancienne pour la n° 1, « noctambule-07 » ensuite */
export const gravureFestivalier = (famille: IdProfil, numero: number) => (numero === 1 ? famille : `${famille}-${deux(numero)}`);

/** Le numéro de la carte dans la collection (1 à 72) */
export const rangCollection = (famille: IdProfil, numero: number) => ordreProfils.indexOf(famille) * TAILLE_FAMILLE + numero;

export interface Tirage {
  famille: IdProfil;
  numero: number;
  finition: IdFinition;
  /** Numéro de tirage, de 1 à 9999 (absent : ancienne carte du profil) */
  tirage?: number;
}

/** La carte d'un festivalier (avec le prénom, en mode « Entre amis »). */
export function carteFestivalier(t: Tirage, prenom?: string): Carte {
  const d = defFestivalier(t.famille, t.numero);
  const rang = rangCollection(t.famille, t.numero);
  const niveau = NIVEAUX[t.numero - 1];
  const p = profils[t.famille];
  return {
    gravure: gravureFestivalier(t.famille, t.numero),
    alt: d.alt,
    serie: prenom ? `La carte de ${prenom}` : "Collection 2027",
    symboleSerie: "miroir",
    numero: deux(rang),
    total: `${deux(rang)}/${TOTAL_FESTIVALIERS}`,
    article: d.article,
    nom: d.nom,
    famille: SYMBOLES_FAMILLES[t.famille],
    nomFamille: NOMS_FAMILLES[t.famille],
    libelleFamille: "Famille",
    type: ["Festivalier", p.jour],
    stats: d.stats.map(([nom, note]) => ({ nom, note })),
    saveur: d.devise,
    rarete: { nom: RARETES_FESTIVALIERS[niveau].nom, niveau },
    pied: t.tirage ? `Tirage n° ${String(t.tirage).padStart(4, "0")} · ${PIED}` : PIED,
    verso: "Collection 2027",
    finition: t.finition,
    ...(t.tirage ? { tirage: String(t.tirage).padStart(4, "0") } : {}),
  };
}

/** Choix pondéré */
function pondere<T>(liste: T[], poids: (x: T) => number, hasard: () => number): T {
  const total = liste.reduce((s, x) => s + poids(x), 0);
  let r = hasard() * total;
  for (const x of liste) {
    r -= poids(x);
    if (r < 0) return x;
  }
  return liste[liste.length - 1];
}

/**
 * Tire une carte dans une famille : au hasard, pondéré par la rareté, en
 * évitant les cartes déjà dans l'album (si possible) et celles déjà
 * distribuées à la bande (jamais deux fois la même carte entre amis).
 */
export function tirerFestivalier(
  famille: IdProfil,
  { possedees = [], exclues = [], hasard = Math.random }: { possedees?: number[]; exclues?: number[]; hasard?: () => number } = {},
): Tirage {
  const tous = Array.from({ length: TAILLE_FAMILLE }, (_, i) => i + 1);
  let candidats = tous.filter((x) => !exclues.includes(x));
  if (!candidats.length) candidats = tous;
  const neuves = candidats.filter((x) => !possedees.includes(x));
  if (neuves.length) candidats = neuves;
  const numero = pondere(candidats, (x) => RARETES_FESTIVALIERS[NIVEAUX[x - 1]].poids, hasard);
  const finition = pondere(FINITIONS, (f) => f.poids, hasard).id;
  const tirage = 1 + Math.floor(hasard() * 9999);
  return { famille, numero, finition, tirage };
}

/** « noctambule-07-h0427 » : la carte d'un ami, dans l'adresse (?carte=) */
export const codeCarte = (t: Tirage) =>
  `${t.famille}-${deux(t.numero)}-${FINITIONS.find((f) => f.id === t.finition)!.lettre}${String(t.tirage ?? 0).padStart(4, "0")}`;

export function lireCodeCarte(code: string | null): Tirage | null {
  const m = /^([a-z]+)-(\d{2})-([nbhd])(\d{4})$/.exec(code ?? "");
  if (!m || !(ordreProfils as string[]).includes(m[1])) return null;
  const numero = Number(m[2]);
  const tirage = Number(m[4]);
  if (numero < 1 || numero > TAILLE_FAMILLE || tirage < 1) return null;
  return { famille: m[1] as IdProfil, numero, finition: FINITIONS.find((f) => f.lettre === m[3])!.id, tirage };
}

/** Pour l'album (construction du site) : les douze cartes d'une famille */
export const cartesDeFamille = (famille: IdProfil) =>
  Array.from({ length: TAILLE_FAMILLE }, (_, i) => {
    const numero = i + 1;
    const d = defFestivalier(famille, numero);
    const niveau = NIVEAUX[i];
    return { numero, id: idCarteFestivalier(famille, numero), rang: rangCollection(famille, numero), indice: d.indice, niveau, rarete: RARETES_FESTIVALIERS[niveau].nom };
  });
