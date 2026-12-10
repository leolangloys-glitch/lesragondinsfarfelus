// La boule de cristal : « Quel Ragondin es-tu ? ». Trois questions, six
// Ragondins, une prophécie pour le week-end. La boule tutoie (c'est une
// voyante de festival). Textes provisoires : à relire par l'équipe.
// Rien n'est envoyé : les réponses restent dans la page.

export type IdRagondin = "fetard" | "paillettes" | "marmotte" | "gourmand" | "mystique" | "egare";

export interface Ragondin {
  id: IdRagondin;
  /** Nom avec majuscule, sans article : « Ragondin fêtard » */
  nom: string;
  /** Une phrase qui claque */
  devise: string;
  /** La prophécie de la boule pour le week-end */
  prophetie: string;
  /** Le jour conseillé */
  jour: string;
  /** Pourquoi ce jour */
  pourquoi: string;
  /** Ce que montre l'emblème (texte pour les lecteurs d'écran) */
  embleme: string;
}

export const ragondins: Record<IdRagondin, Ragondin> = {
  fetard: {
    id: "fetard",
    nom: "Ragondin fêtard",
    devise: "Je ne suis pas fatigué : je danse au ralenti.",
    prophetie:
      "Je vois une piste, des bras en l'air… et toi, en train d'inventer un pas de danse que trois inconnus copieront jusqu'au bout de la nuit. Lundi, tes mollets demanderont des vacances. Ils ne les auront pas.",
    jour: "Vendredi · L'éveil",
    pourquoi: "La soirée d'ouverture : premiers concerts, puis DJ sets jusque tard dans la nuit.",
    embleme: "une boule à facettes",
  },
  paillettes: {
    id: "paillettes",
    nom: "Ragondin à paillettes",
    devise: "Discret ? Je ne connais pas ce mot.",
    prophetie:
      "Je vois une paillette. Puis mille. On en retrouvera dans ta tente, dans tes chaussures et, mystère absolu, dans tes affaires de 2028. Le concours du meilleur costume a déjà entendu parler de toi.",
    jour: "Samedi · La grande nuit",
    pourquoi: "La nuit des têtes d'affiche : il faut bien briller plus fort que les projecteurs.",
    embleme: "une étoile pailletée",
  },
  marmotte: {
    id: "marmotte",
    nom: "Ragondin marmotte",
    devise: "Je suis venu pour le festival. Et pour ma tente. Surtout pour ma tente.",
    prophetie:
      "Je vois un duvet, un oreiller moelleux, un petit oiseau qui chante… et toi, qui te réveilles pile pour le meilleur concert du week-end, comme par magie. Le camping n'a jamais vu un dormeur aussi doué.",
    jour: "Dimanche · Le grand final",
    pourquoi: "Une grasse matinée bien méritée, puis de la musique et de la magie pour finir en beauté.",
    embleme: "une lune en bonnet de nuit",
  },
  gourmand: {
    id: "gourmand",
    nom: "Ragondin gourmand",
    devise: "Je ne grignote pas : je fais des dégustations.",
    prophetie:
      "Je vois quelque chose de sucré… Ah non, c'est fini : tu l'as mangé pendant que je regardais. Je vois aussi un plaid dans l'herbe, des amis, et toi qui partages ton goûter. Enfin, la moitié. Enfin, un bout.",
    jour: "Dimanche · Le grand final",
    pourquoi: "La journée à vivre entre amis ou en famille, avec des spectacles de magie pour les enfants (et les grands).",
    embleme: "une barbe à papa",
  },
  mystique: {
    id: "mystique",
    nom: "Ragondin mystique",
    devise: "Je l'avais prédit. Enfin, je crois. Peut-être.",
    prophetie:
      "Je vois un magicien, une carte… et toi, à dix centimètres, qui murmures « je le savais ». Tu ne le savais pas. Mais je ne dirai rien : entre voyants, on se serre les coudes.",
    jour: "Samedi · La grande nuit",
    pourquoi: "Les magiciens jouent sur scène et en close-up, au milieu du public, avant la soirée des têtes d'affiche.",
    embleme: "un œil étoilé",
  },
  egare: {
    id: "egare",
    nom: "Ragondin égaré",
    devise: "Je ne suis pas perdu : je fais un détour. Depuis trois heures.",
    prophetie:
      "Je vois un plan du domaine… à l'envers. Tu partiras chercher ta tente et tu trouveras le château fort illuminé, une scène sur pilotis et trois nouveaux amis. Personne ne saura jamais comment. Toi non plus.",
    jour: "Vendredi · L'éveil",
    pourquoi: "Arriver dès l'ouverture du camping, pour avoir le temps de se perdre (et de tout découvrir).",
    embleme: "une boussole qui hésite",
  },
};

export const ordreRagondins: IdRagondin[] = ["fetard", "paillettes", "marmotte", "gourmand", "mystique", "egare"];

/** « le Ragondin fêtard » */
export const nomRagondin = (r: Ragondin) => `le ${r.nom}`;

export type PointsRagondin = Partial<Record<IdRagondin, number>>;

export interface QuestionBoule {
  question: string;
  reponses: { texte: string; points: PointsRagondin }[];
}

// Chaque réponse donne 2 points à un Ragondin (et parfois 1 à un autre) :
// sur les 64 combinaisons, chaque Ragondin sort de 8 à 13 fois.
export const questionsBoule: QuestionBoule[] = [
  {
    question: "Il est trois heures du matin au festival. Où es-tu ?",
    reponses: [
      { texte: "Au milieu de la piste, à inventer une danse que personne n'a demandée", points: { fetard: 2, paillettes: 1 } },
      { texte: "Dans mon duvet depuis 22 h 30, avec une bouillotte et zéro regret", points: { marmotte: 2 } },
      { texte: "Aucune idée. J'ai suivi une luciole, elle avait l'air sûre d'elle", points: { egare: 2, mystique: 1 } },
      { texte: "En pyjama, à la recherche d'un petit quelque chose à grignoter", points: { gourmand: 2, marmotte: 1 } },
    ],
  },
  {
    question: "Qu'est-ce que tu mets en premier dans ton sac ?",
    reponses: [
      { texte: "Des paillettes. Et des paillettes de secours pour les paillettes", points: { paillettes: 2 } },
      { texte: "Mon oreiller. Le vrai. Et un petit-déjeuner, au cas où", points: { marmotte: 2, gourmand: 1 } },
      { texte: "Un pendule, trois cristaux et un pressentiment", points: { mystique: 2 } },
      { texte: "Un goûter pour six. Pour moi tout seul. Pour tenir la nuit", points: { gourmand: 2, fetard: 1 } },
    ],
  },
  {
    question: "Un magicien te tend un jeu : « Choisis une carte. » Tu…",
    reponses: [
      { texte: "…la choisis en dansant, les yeux fermés (je dors un peu, en fait)", points: { fetard: 2, marmotte: 1 } },
      { texte: "…lui annonces sa carte avant lui, puis t'éloignes, l'air mystérieux, dans la mauvaise direction", points: { mystique: 2, egare: 1 } },
      { texte: "…lui demandes si elle existe en version pailletée. Ou en chocolat", points: { paillettes: 2, gourmand: 1 } },
      { texte: "…l'as déjà perdue. Ton goûter aussi. Et le magicien", points: { egare: 2, gourmand: 1 } },
    ],
  },
];

/** Le Ragondin qui l'emporte (égalité : celui de la réponse la plus récente). */
export function ragondinGagnant(reponses: number[]): IdRagondin {
  const total = Object.fromEntries(ordreRagondins.map((id) => [id, 0])) as Record<IdRagondin, number>;
  const dernier = Object.fromEntries(ordreRagondins.map((id) => [id, -1])) as Record<IdRagondin, number>;
  reponses.forEach((r, i) => {
    const points = questionsBoule[i]?.reponses[r]?.points ?? {};
    for (const [id, n] of Object.entries(points) as [IdRagondin, number][]) {
      total[id] += n;
      if (n >= 2) dernier[id] = i;
    }
  });
  return ordreRagondins.reduce((meilleur, id) =>
    total[id] > total[meilleur] || (total[id] === total[meilleur] && dernier[id] > dernier[meilleur]) ? id : meilleur,
  );
}
