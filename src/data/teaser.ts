// Le teaser de l'annonce des dates 2027 (vidéo de l'équipe, décembre 2026).
// Vidéo réencodée pour le web (720 × 1280, ≈ 9 Mo, chargée seulement au clic)
// et miniature de l'équipe en image d'attente (versions AVIF/WebP fabriquées
// à la construction). Affiché sur l'accueil (TeaserAnnonce.astro), décrit dans
// les données structurées (VideoObject) et dans llms.txt.
import { organisationRef, SITE } from "./site";

export interface VideoEquipe {
  id: string;
  nomCourt: string;
  video: string;
  miniature: string;
  largeur: number;
  hauteur: number;
  secondes: number;
  titre: string;
  description: string;
  publication: string;
  transcription: string;
  /** adresse de la section qui la montre (embedUrl) */
  page: string;
}

export const teaser: VideoEquipe = {
  id: "annonce-2027",
  nomCourt: "le teaser 2027",
  page: "/#teaser",
  video: "/medias/teaser/2027-annonce-dates.mp4",
  miniature: "/medias/teaser/2027-annonce-dates.webp",
  largeur: 720,
  hauteur: 1280,
  secondes: 37,
  titre: "Les Ragondins Farfelus 2027 : l'annonce des dates",
  description:
    "Le teaser de la 3e édition des Ragondins Farfelus, festival de musique et de magie : rendez-vous les 28, 29 et 30 mai 2027 au Domaine de Briquemault, à Sainte-Geneviève-des-Bois (Loiret). En plus grand, sur trois jours, avec d'énormes surprises.",
  publication: "2026-12-22T18:00:00+01:00",
  // Ce qu'on voit et lit dans la vidéo (pour les lecteurs d'écran et les moteurs)
  transcription:
    "Images de l'édition 2026 : le domaine vu du ciel, les concerts, le public, l'équipe des bénévoles, les confettis. Textes à l'écran : « Le défi de 2026 : un festival en moins d'un mois et demi. Pari relevé ! 2 jours de musique et de magie. Vous avez mis le feu ! Et en 2027 ? On remet ça ! En plus grand et sur 3 jours ! On vous réserve d'énormes surprises. Rendez-vous les 28, 29 et 30 mai. Cette année va être incroyable. 3e édition : préparez-vous. Les Ragondins Farfelus, 28, 29 et 30 mai 2027, Domaine de Briquemault, Loiret. Save the date. »",
};

/** Données structurées d'une vidéo de l'équipe. */
export function videoSchema(v: VideoEquipe) {
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    "@id": `${SITE}${v.page.replace(/#.*/, "")}#video-${v.id}`,
    name: v.titre,
    description: v.description,
    transcript: v.transcription,
    thumbnailUrl: [`${SITE}${v.miniature}`],
    contentUrl: `${SITE}${v.video}`,
    embedUrl: `${SITE}${v.page}`,
    uploadDate: v.publication,
    duration: `PT${v.secondes}S`,
    width: v.largeur,
    height: v.hauteur,
    inLanguage: "fr-FR",
    isFamilyFriendly: true,
    about: { "@id": `${SITE}/#festival` },
    publisher: organisationRef(),
  };
}

export const teaserSchema = () => videoSchema(teaser);
