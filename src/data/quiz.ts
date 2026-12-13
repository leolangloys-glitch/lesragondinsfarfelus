// Le quiz du miroir de poche : « Quel festivalier es-tu ? ». Sept questions, six
// profils de festivaliers. Textes provisoires : à relire par l'équipe.
// Rien n'est envoyé : les réponses et les prénoms restent dans la page.

export type IdProfil = "noctambule" | "illusionniste" | "rockeur" | "costume" | "explorateur" | "gardien";

export interface Profil {
  id: IdProfil;
  /** Article devant le nom (« le », « l' ») */
  article: string;
  /** Nom sans article, avec majuscule */
  nom: string;
  /** Une phrase qui claque (résultat, image à partager) */
  devise: string;
  /** Le portrait */
  texte: string;
  /** Trois traits de caractère */
  traits: [string, string, string];
  /** Le jour conseillé */
  jour: string;
  /** Pourquoi ce jour */
  pourquoi: string;
  /** Le profil avec qui partager le festival */
  allie: IdProfil;
  /** Nom de la bande quand ce profil domine le groupe */
  bande: string;
}

export const profils: Record<IdProfil, Profil> = {
  noctambule: {
    id: "noctambule",
    article: "le ",
    nom: "Noctambule de l'Éveil",
    devise: "Dormir ? Oui, en juin.",
    texte:
      "Vous arrivez au coucher du soleil, vous repartez au bout de la nuit, et vous saluez la lune comme une vieille copine. Le vendredi, quand le portail s'ouvre, vous êtes déjà devant la scène : les DJ sets jusque tard dans la nuit sont votre habitat naturel. Votre lampe frontale ne vous sert qu'à une chose : retrouver la piste.",
    traits: ["Infatigable (en apparence)", "Premier sur la piste", "Dernier à retrouver sa tente"],
    jour: "Vendredi · L'éveil",
    pourquoi: "La soirée d'ouverture : premiers concerts, puis DJ sets jusque tard dans la nuit.",
    allie: "costume",
    bande: "une bande de noctambules qui ne dorment jamais",
  },
  illusionniste: {
    id: "illusionniste",
    article: "l'",
    nom: "Illusionniste",
    devise: "Je cherche le truc. Je ne le trouve jamais. J'adore ça.",
    texte:
      "Vous suivez les magiciens de groupe en groupe, le nez à dix centimètres des cartes, en jurant que cette fois, vous allez comprendre. Vous ne comprenez pas. Rentré chez vous, vous essayez le tour sur votre chat. Le chat non plus ne comprend pas. La magie en close-up, c'est votre terrain de jeu.",
    traits: ["Œil de lynx (qui ne sert à rien)", "Bluffé avec bonheur", "Toujours au premier rang"],
    jour: "Samedi · La grande nuit",
    pourquoi: "Les magiciens jouent sur scène et en close-up, au milieu du public, toute la journée.",
    allie: "explorateur",
    bande: "un cercle d'illusionnistes très perplexes",
  },
  rockeur: {
    id: "rockeur",
    article: "le ",
    nom: "Rockeur des douves",
    devise: "Je connais le refrain avant qu'il commence. Je le chante faux, mais fort.",
    texte:
      "Le samedi soir, pour la nuit des têtes d'affiche, vous êtes au premier rang, entre les douves et la scène, à jouer de la guitare imaginaire avec une précision chirurgicale. Vous avez de la voix pour trois, des bras pour applaudir dix fois plus fort, et le dimanche, vous communiquez par gestes.",
    traits: ["Voix d'or (le samedi)", "Voix de canard (le dimanche)", "Guitare imaginaire de niveau international"],
    jour: "Les trois jours",
    pourquoi: "Rock, pop et électro se mélangent les trois jours ; le samedi soir, en plus, les têtes d'affiche.",
    allie: "noctambule",
    bande: "une meute de rockeurs des douves",
  },
  costume: {
    id: "costume",
    article: "le ",
    nom: "Costumé flamboyant",
    devise: "Ma valise pèse plus lourd que ma tente.",
    texte:
      "Paillettes, LED, capes et chapeaux : vous ne venez pas au festival, vous y faites une entrée. Le concours du meilleur costume, sur le thème de la magie, vous y pensez depuis l'an dernier. Vous avez trois tenues de rechange, deux paires d'ailes et un plan B en cas de pluie (lui aussi à paillettes).",
    traits: ["Créatif", "Lumineux (piles comprises)", "Photographié quatre cents fois par jour"],
    jour: "Les trois jours",
    pourquoi: "Trois jours, trois tenues : il faut bien ça pour le concours du meilleur costume.",
    allie: "gardien",
    bande: "une parade de costumés flamboyants",
  },
  explorateur: {
    id: "explorateur",
    article: "l'",
    nom: "Explorateur du domaine",
    devise: "Je connais un passage secret. Enfin, presque. Enfin, non.",
    texte:
      "Les ruines du château fort, la cascade, l'orangerie, les recoins du parc : vous avez tout exploré avant que les autres aient fini de planter leur tente (la vôtre non plus n'est pas finie, d'ailleurs). En 2027, le château fort sera illuminé, avec une scène sur pilotis : vous trouverez le meilleur point de vue. Et vous ne le direz à personne.",
    traits: ["Curieux", "Lève-tôt (une fois)", "Sens de l'orientation discutable"],
    jour: "Vendredi · L'éveil",
    pourquoi: "Arriver dès l'ouverture du camping, pour explorer le domaine avant tout le monde.",
    allie: "illusionniste",
    bande: "une expédition d'explorateurs (un peu perdus)",
  },
  gardien: {
    id: "gardien",
    article: "le ",
    nom: "Gardien du grand final",
    devise: "Personne ne rentre avant le dernier morceau. J'ai compté.",
    texte:
      "C'est vous qui rassemblez la bande : les amis, la famille, les cousins éloignés et le voisin qui passait par là. Vous avez prévu les goûters, les plaids, les pansements et un point de rendez-vous « au cas où ». Le dimanche, le grand final, est fait pour vous : de la musique, des spectacles de magie pour les plus jeunes et un dernier tour de piste ensemble. Vous comptez les têtes. Il en manque toujours une.",
    traits: ["Rassembleur", "Prévoyant (trois plaids)", "Cœur immense"],
    jour: "Dimanche · Le grand final",
    pourquoi: "La journée à vivre entre amis ou en famille, avec des spectacles de magie pour les enfants.",
    allie: "rockeur",
    bande: "un clan de gardiens du grand final",
  },
};

export const ordreProfils: IdProfil[] = ["noctambule", "illusionniste", "rockeur", "costume", "explorateur", "gardien"];

/** Nom complet avec l'article : « le Noctambule de l'Éveil » */
export const nomComplet = (p: Profil) => `${p.article}${p.nom}`;
/** Avec majuscule : « Le Noctambule de l'Éveil » */
export const nomTitre = (p: Profil) => `${p.article.charAt(0).toUpperCase()}${p.article.slice(1)}${p.nom}`;

export type Points = Partial<Record<IdProfil, number>>;

export interface QuestionQuiz {
  /** Illustration (icône dessinée dans la page) */
  icone: "portail" | "malle" | "lune" | "carte" | "note" | "tour" | "cle";
  question: string;
  reponses: { texte: string; points: Points }[];
}

export const questionsQuiz: QuestionQuiz[] = [
  {
    icone: "portail",
    question: "Le portail s'ouvre. Votre premier réflexe ?",
    reponses: [
      { texte: "Foncer vers la musique : je l'entends déjà (ce sont peut-être les balances)", points: { noctambule: 2, rockeur: 1 } },
      { texte: "Repérer les magiciens qui rôdent dans la foule, l'air de rien", points: { illusionniste: 2 } },
      { texte: "Explorer chaque recoin du domaine, avec ou sans plan", points: { explorateur: 2 } },
      { texte: "Compter la bande. Recompter. Il en manque un.", points: { gardien: 2 } },
    ],
  },
  {
    icone: "malle",
    question: "Dans votre sac, l'objet indispensable ?",
    reponses: [
      { texte: "Des bouchons d'oreilles… que je n'utiliserai pas", points: { rockeur: 2 } },
      { texte: "Un jeu de cartes, pour piéger les magiciens à leur propre jeu", points: { illusionniste: 2 } },
      { texte: "Des paillettes. Et des paillettes de secours", points: { costume: 2 } },
      { texte: "Des goûters pour toute la bande (et pour la bande d'à côté)", points: { gardien: 2 } },
    ],
  },
  {
    icone: "lune",
    question: "Il est deux heures du matin. Où êtes-vous ?",
    reponses: [
      { texte: "Devant les platines, évidemment. Où d'autre ?", points: { noctambule: 2 } },
      { texte: "Au bord des douves, à discuter avec une grenouille", points: { explorateur: 2 } },
      { texte: "Au premier rang, la voix déjà cassée", points: { rockeur: 2 } },
      { texte: "Sous la tente, avec un masque de nuit et beaucoup de dignité", points: { gardien: 2 } },
    ],
  },
  {
    icone: "carte",
    question: "Un magicien vous tend un jeu : « Choisissez une carte. »",
    reponses: [
      { texte: "Je la prends en le fixant droit dans les yeux. Il ne m'aura pas.", points: { illusionniste: 2 } },
      { texte: "Je lui demande de faire apparaître la tête d'affiche", points: { rockeur: 2 } },
      { texte: "J'observe ses mains, ses manches, ses chaussures. Tout.", points: { illusionniste: 1, explorateur: 1 } },
      { texte: "Je la glisse dans mon chapeau à paillettes. Elle est à moi, maintenant.", points: { costume: 2 } },
    ],
  },
  {
    icone: "note",
    question: "La bande-son idéale de votre week-end ?",
    reponses: [
      { texte: "Un DJ set qui monte, qui monte, qui monte…", points: { noctambule: 2 } },
      { texte: "Des guitares, et un refrain à hurler avec des inconnus", points: { rockeur: 2 } },
      { texte: "Un tube pop que même mamie connaît par cœur", points: { gardien: 2, costume: 1 } },
      { texte: "Le vent dans les arbres du parc (un hibou fait les chœurs)", points: { explorateur: 2 } },
    ],
  },
  {
    icone: "tour",
    question: "Le château fort s'illumine. Vous…",
    reponses: [
      { texte: "…cherchez le meilleur point de vue (sans escalader, promis)", points: { explorateur: 2 } },
      { texte: "…chantez devant : quel décor de concert !", points: { rockeur: 2, noctambule: 1 } },
      { texte: "…vous demandez, très sérieusement, si c'est un tour de magie", points: { illusionniste: 2 } },
      { texte: "…assortissez votre tenue aux lumières, en direct", points: { costume: 2 } },
    ],
  },
  {
    icone: "cle",
    question: "Dimanche soir, le portail se referme. Votre souvenir préféré ?",
    reponses: [
      { texte: "Le dernier morceau, tous ensemble, bras dessus bras dessous", points: { gardien: 2, rockeur: 1 } },
      { texte: "Le tour qui m'a retourné le cerveau (il l'est toujours)", points: { illusionniste: 2 } },
      { texte: "Le dernier DJ set de la grande nuit", points: { noctambule: 2 } },
      { texte: "Mon costume, élu le plus farfelu (par moi, mais quand même)", points: { costume: 2 } },
    ],
  },
];

/** Le profil qui l'emporte (égalité : celui qui a marqué le plus récemment). */
export function profilGagnant(reponses: number[]): IdProfil {
  const total: Record<IdProfil, number> = { noctambule: 0, illusionniste: 0, rockeur: 0, costume: 0, explorateur: 0, gardien: 0 };
  const dernier: Record<IdProfil, number> = { noctambule: -1, illusionniste: -1, rockeur: -1, costume: -1, explorateur: -1, gardien: -1 };
  reponses.forEach((r, i) => {
    const points = questionsQuiz[i]?.reponses[r]?.points ?? {};
    for (const [id, n] of Object.entries(points) as [IdProfil, number][]) {
      total[id] += n;
      dernier[id] = i;
    }
  });
  return ordreProfils.reduce((meilleur, id) =>
    total[id] > total[meilleur] || (total[id] === total[meilleur] && dernier[id] > dernier[meilleur]) ? id : meilleur,
  );
}
