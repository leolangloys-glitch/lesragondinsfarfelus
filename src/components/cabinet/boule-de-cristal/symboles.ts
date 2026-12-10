// Les symboles du grimoire de la boule de cristal (dessins originaux,
// viewBox 0 0 24 24, remplis avec la couleur du texte).

export interface Symbole {
  id: string;
  /** Avec son article, pour l'annonce : « la lune » */
  nom: string;
  d: string;
  /** Tracé avec des trous (règle evenodd) */
  trous?: boolean;
}

export const SYMBOLES: Symbole[] = [
  { id: "etoile", nom: "l'étoile", d: "M12 2.4l2.8 6.2 6.7.7-5 4.5 1.4 6.6L12 17l-5.9 3.4 1.4-6.6-5-4.5 6.7-.7z" },
  { id: "lune", nom: "la lune", d: "M15.2 2.8a9.2 9.2 0 1 0 6 15.4 7.6 7.6 0 0 1-6-15.4z" },
  {
    id: "coeur",
    nom: "le cœur",
    d: "M12 20.6C7.4 16.9 2.8 13.6 2.8 9 2.8 6.2 5 4.2 7.6 4.2c1.8 0 3.4 1 4.4 2.5 1-1.5 2.6-2.5 4.4-2.5 2.6 0 4.8 2 4.8 4.8 0 4.6-4.6 7.9-9.2 11.6z",
  },
  {
    id: "note",
    nom: "la note de musique",
    d: "M9.4 5.6l10.2-2.4v12.6a3.1 3.1 0 1 1-2.1-2.9V7.4l-6 1.5v9.9a3.1 3.1 0 1 1-2.1-2.9z",
  },
  {
    id: "cle",
    nom: "la clé",
    d: "M7.5 7a5 5 0 1 0 4.6 7h2.5v3h2.4v-3h1.4v2.2h2.4V14h.7v-4h-9.4A5 5 0 0 0 7.5 7zm0 2.6a2.4 2.4 0 1 1 0 4.8 2.4 2.4 0 0 1 0-4.8z",
    trous: true,
  },
  {
    id: "chapeau",
    nom: "le chapeau de magicien",
    d: "M7 3.5h10v11h4c0 2.2-1.6 3.8-3.8 3.8H6.8C4.6 18.3 3 16.7 3 14.5h4zm0 8.3v1.8h10v-1.8z",
    trous: true,
  },
  {
    id: "oeil",
    nom: "l'œil",
    d: "M12 5.5C6.4 5.5 2.3 12 2.3 12s4.1 6.5 9.7 6.5 9.7-6.5 9.7-6.5S17.6 5.5 12 5.5zm0 2.8a3.7 3.7 0 1 1 0 7.4 3.7 3.7 0 0 1 0-7.4zm0 2.1a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2z",
    trous: true,
  },
  { id: "couronne", nom: "la couronne", d: "M2.8 7.5l4.6 4.2L12 4.5l4.6 7.2 4.6-4.2-2 10.5H4.8zM4.8 19.2h14.4v2H4.8z" },
  {
    id: "flamme",
    nom: "la flamme",
    d: "M12 2.2c1.2 3.6 5.8 5.9 5.8 11.3a5.8 5.8 0 0 1-11.6 0c0-2.7 1.3-4.5 2.7-5.9.2 1.9 1 3.1 2.4 3.8-.6-3.4.2-6.6.7-9.2z",
  },
  { id: "plume", nom: "la plume", d: "M20.8 3.2C13 3.7 7.4 8.9 6.1 16.5L3.8 20.8l1.4.5 2-3.8c7.6-1.3 12.8-6.5 13.6-14.3z" },
  { id: "eclair", nom: "l'éclair", d: "M13.8 2.2L4.8 13.6h6.3L9.6 21.8l9.4-12h-6.4z" },
  { id: "diamant", nom: "le diamant", d: "M6.8 3.6h10.4l4.2 5.2-9.4 11.6L2.6 8.8zM8.6 9l3.4 7.2L15.4 9z", trous: true },
  {
    id: "soleil",
    nom: "le soleil",
    d: "M12 1.6l1.7 3.5 3.5-1.5-.6 3.8 3.8-.5-1.6 3.5 3.6 1.6-3.6 1.6 1.6 3.5-3.8-.5.6 3.8-3.5-1.5L12 22.4l-1.7-3.5-3.5 1.5.6-3.8-3.8.5 1.6-3.5L1.6 12l3.6-1.6-1.6-3.5 3.8.5-.6-3.8 3.5 1.5z",
  },
];
