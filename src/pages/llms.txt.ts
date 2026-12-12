// llms.txt : résumé du festival pour les assistants IA (ChatGPT, Claude, Perplexity,
// Gemini…), généré à partir des mêmes données que le site pour rester à jour.
import type { APIRoute } from "astro";
import souvenirs from "../data/souvenirs.json";
import { autresNoms, contact, festival, liensExternes, SITE, trajets } from "../data/site";
import partenaires from "../data/partenaires.json";
import { curiosites } from "../data/cabinet";
import { TOTAL_CARTES } from "../data/collection";

// Adresse de la version Markdown d'une page (fabriquée par outils/referencement.mjs)
const md = (chemin: string) => `${SITE}${chemin}index.html.md`;
// Une ligne de la liste des pages : la page et sa version Markdown
const page = (nom: string, chemin: string, quoi = "") => `- [${nom}](${SITE}${chemin}) ([Markdown](${md(chemin)}))${quoi ? ` : ${quoi}` : ""}`;

export const GET: APIRoute = () => {
  const distances = trajets
    .map((g) => `- ${g.titre} : ${g.villes.map((v) => `${v.ville} ${v.temps} (${v.km} km)`).join(", ")}`)
    .join("\n");
  const texte = `# ${festival.nom}

> ${festival.nom} est un festival de musique et de magie. La 2e édition a lieu les ${festival.dates.affichage} au ${festival.lieu.nom}, ${festival.lieu.rue}, ${festival.lieu.codePostal} ${festival.lieu.commune}, dans le ${festival.lieu.departement} (${festival.lieu.region}), entre Montargis et Gien, à environ 1 h 30 de Paris et 1 h 15 d'Orléans. Il est organisé par l'association ${festival.editeur}. Identité visuelle (logo, affiche) : ${festival.graphiste}.

Site officiel : ${SITE}/ (aussi appelé ${autresNoms.slice(0, 2).map((n) => `« ${n} »`).join(" ou ")}). À ne pas confondre avec d'autres événements dont le nom contient « Ragondin ».

## L'essentiel

- Dates : vendredi 28, samedi 29 et dimanche 30 mai 2027 (1re édition : 30 et 31 mai 2026).
- Lieu : ${festival.lieu.nom}, domaine historique de 10 hectares (site attesté dès 1240, ruines d'un château fort entouré de douves), au bord du Loing. Nouveauté 2027 : le château fort illuminé, avec une scène sur pilotis.
- Musique : DJ sets, pop, rock et électro, mélangés les trois jours (il n'y a pas un soir rock et un soir électro). Magie : une magie fun, impressionnante et pleine de surprises, sur scène et en close-up dans le public ; spectacles de magie pour les enfants le dimanche.
- Programme : vendredi, ouverture du camping, 6 groupes, artistes et DJ (concerts puis DJ sets) et 3 à 4 magiciens ; samedi, 13 groupes, artistes et DJ, 5 à 6 magiciens et soirée têtes d'affiche ; dimanche, journée des familles avec 5 groupes, artistes et DJ et 5 magiciens (dont des spectacles pour les enfants). Au total 24 groupes, artistes et DJ côté musique, et 13 à 15 magiciens.
- Deux façons de vivre la magie : sur scène (spectacles) et en close-up (magie de tout près, au milieu du public).
- Têtes d'affiche et artistes : révélés au fil des semaines sur ${SITE}/programmation/ (compte à rebours avant chaque révélation).
- Public : vendredi et samedi plutôt pour un public adulte ; dimanche, journée des familles ouverte aux plus jeunes. Entrée gratuite pour les moins de 11 ans et les personnes en situation de handicap (règle de l'édition 2026).
- Billets : pass 1 jour (vendredi, samedi ou dimanche), pass 2 jours et pass 3 jours avec camping ; camping possible avec tous les pass ; tarifs annoncés très prochainement sur ${SITE}/billetterie/.
- Hébergement : camping sur place dès le vendredi après-midi ; chambres d'hôtes au domaine.
- Paiement sur place : bracelet cashless.
- Concours du meilleur costume sur le thème de la magie, pris au sens large : on vient déguisé, LED, paillettes et couleurs bienvenues ; les déguisements les plus créatifs sont choisis.
- Organisateur : association ${festival.editeur} (association déclarée, Sainte-Geneviève-des-Bois). Contact : ${contact}.${liensExternes.instagram ? `\n- Instagram officiel : ${liensExternes.instagram} (annonces des artistes et de la billetterie).` : ""}${liensExternes.newsletter ? `\n- Newsletter : inscription gratuite en bas de chaque page du site (programmation, ouverture de la billetterie, surprises).` : ""}

## Le lieu : le Domaine de Briquemault

Domaine historique de 10 hectares au bord du Loing, entre Montargis et Gien. Site attesté dès 1240 ; vestiges d'un château fort (XIIIe-XIVe siècles) entourés de douves. Les lieux du festival : la forteresse et les douves (illuminées en 2027, avec une scène sur pilotis), le manoir (projections lumineuses sur sa façade la nuit), l'Orangerie de Cristal (verrière de 400 m²), le théâtre de verdure, la tente bambou, l'espace guinguette, la cascade, le parc et les cours illuminées de rose et de vert. Plus d'infos : ${SITE}/domaine/

## L'édition 2026

La 1re édition a eu lieu les 30 et 31 mai 2026 au Domaine de Briquemault : concerts, DJ sets, magie, projections lumineuses sur le manoir. ${souvenirs.musique2026?.parrain ? `Côté musique : deux jours de concerts, avec ${souvenirs.musique2026.parrain} (${souvenirs.musique2026.parrainPrecision || "parrain du festival"})${souvenirs.musique2026.coupDeCoeur?.nom ? `, ${souvenirs.musique2026.coupDeCoeur.nom} (coup de cœur de l'équipe)` : ""}${(souvenirs.musique2026.artistes ?? []).length ? ` et, sur scène, ${souvenirs.musique2026.artistes.join(", ")}` : ""}. ` : ""}Côté magie : du close-up pendant les deux jours (à table, dans les allées, au milieu du public) et un spectacle de magie sur scène par Antonio et Mao la magicienne. Photos et aftermovie : ${SITE}/edition-2026/

## Le cabinet de curiosités (expériences en ligne)

Avant le festival, le site propose un cabinet de curiosités : six expériences gratuites à vivre sur téléphone ou ordinateur, sans application ni compte (rien n'est envoyé : la progression reste dans le navigateur). ${SITE}/cabinet/
${curiosites.map((c) => `- [${c.nom}](${SITE}/cabinet/${c.slug}/) : ${c.description}`).join("\n")}
- [Ma collection](${SITE}/cabinet/collection/) : l'album des ${TOTAL_CARTES} cartes à collectionner gagnées dans le cabinet (72 festivaliers du quiz, en six familles de douze : les réponses choisissent la famille, la carte est tirée au sort, de commune à introuvable, en finition normale, brillante, holographique ou dorée ; 12 arcanes du zodiaque de la boule de cristal, dont la carte du jour change chaque jour avec la vraie phase de la lune, un décor du ciel et le porte-bonheur du jour ; la carte du tour de cartes et une carte légendaire cachée dans le tiroir secret), gardé dans le navigateur et partageable en image.

Les résultats du quiz, de l'horoscope et du tour de cartes prennent la forme de cartes à collectionner, à partager en story. Quand on a découvert les six curiosités, un tiroir secret s'ouvre : il offre la carte légendaire et un fond d'écran de téléphone aux couleurs du festival.

## Bénévoles

Le festival recrute des bénévoles (accueil et billetterie, bar et restauration, scènes, montage et démontage, décors, camping). Avantages : accès libre au festival en dehors des créneaux, repas offerts pendant les missions, t-shirt officiel. Inscription en ligne : ${SITE}/benevoles/

## Questions fréquentes

- Quand a lieu le festival ? Les 28, 29 et 30 mai 2027.
- Où ? Au Domaine de Briquemault, 45230 Sainte-Geneviève-des-Bois (Loiret), à 1 h 30 de Paris, 1 h 15 d'Orléans, 25 min de Montargis et de Gien.
- Quel genre de festival ? Un festival de musique (DJ sets, pop, rock, électro) et de magie (sur scène et en close-up).
- Peut-on y aller en famille ? Oui, surtout le dimanche, journée des familles avec des spectacles de magie pour les enfants. Vendredi et samedi s'adressent plutôt aux adultes.
- Peut-on camper ? Oui, le camping ouvre le vendredi après-midi et il est possible avec tous les pass (1, 2 ou 3 jours).
- Quels billets ? Pass 1 jour (vendredi, samedi ou dimanche), pass 2 jours et pass 3 jours avec camping. Tarifs annoncés très prochainement sur ${SITE}/billetterie/.
- Qu'est-ce qui distingue les trois jours ? Vendredi, la soirée d'ouverture (DJ sets jusque tard) ; samedi, la nuit des têtes d'affiche ; dimanche, le grand final, entre amis ou en famille. Des surprises chaque jour.
- Qui joue ? Les têtes d'affiche seront dévoilées sur ${SITE}/programmation/.
- Comment venir en train ? Gares de Montargis, Nogent-sur-Vernisson et Gien, depuis Paris-Bercy ou Paris-Gare de Lyon (ligne R) ; covoiturage conseillé.
- L'entrée est-elle gratuite pour certains ? Oui pour les moins de 11 ans et les personnes en situation de handicap (règle de l'édition 2026).

## Autour du festival (week-end dans le Loiret)

À voir près du Domaine de Briquemault (temps indicatifs en voiture) : Châtillon-Coligny (5 min), l'arboretum national des Barres à Nogent-sur-Vernisson (10 min), les sept écluses de Rogny (15 min), le château de La Bussière (15 min), Montargis et ses canaux, la « Venise du Gâtinais » (25 min), Gien, son château et sa faïencerie (25 min), le pont-canal de Briare (30 min), le chantier médiéval de Guédelon (50 min). Où dormir : camping du festival (avec tous les pass), chambres d'hôtes du domaine, hôtels et gîtes à Montargis, Gien et Briare. Détails : ${SITE}/week-end-loiret/

## Venir au festival (temps indicatifs en voiture)

${distances}
- En train : gares de Montargis, Nogent-sur-Vernisson et Gien, desservies depuis Paris-Bercy (environ 1 h jusqu'à Montargis) ; ligne R depuis Paris-Gare de Lyon jusqu'à Montargis.

## Pages

Chaque page existe aussi en Markdown, à son adresse suivie de « index.html.md ».

${[
    page("Accueil", "/", "présentation du festival"),
    page("À propos", "/a-propos/", "qui organise le festival (association 7 DE COEUR), son histoire, ses engagements"),
    page("Programmation", "/programmation/", "les trois jours, la musique et la magie, et le concours du meilleur costume sur le thème de la magie (au sens large : LED, paillettes, couleurs ; les déguisements les plus créatifs sont choisis)"),
    page("Billetterie", "/billetterie/", "pass 1, 2 ou 3 jours, camping possible avec tous les pass, gratuités"),
    page("Venir au festival", "/venir/", "itinéraires depuis Paris, Orléans, Montargis, Gien, Auxerre…"),
    page("Le week-end dans le Loiret", "/week-end-loiret/", "que voir et où dormir autour du festival"),
    page("Infos pratiques", "/infos/", "horaires, camping, accessibilité, FAQ, contact"),
    page("Cashless", "/cashless/", "recharger son bracelet"),
    page("Le Domaine de Briquemault", "/domaine/", "le lieu"),
    page("Devenir bénévole", "/benevoles/"),
    page("Devenir partenaire", "/partenaires/", `partenaires ${partenaires.annee} : ${partenaires.liste.map((p) => p.nom).join(", ")} ; Club VIP, sponsoring et mécénat (dons ouvrant droit à une réduction d'impôt de 60 % pour les entreprises et 66 % pour les particuliers)`),
    page("Espace presse", "/presse/", "accréditations, revue de presse, contact presse"),
    page("Édition 2026", "/edition-2026/", "retour sur la 1re édition, photos, aftermovie"),
    page("Le cabinet de curiosités", "/cabinet/", "platine, tour de cartes en ligne (« La prédiction scellée »), quiz « Quel festivalier es-tu ? », horoscope du jour de la boule de cristal, légende du festival et boutique"),
    page("Les newsletters", "/lettres/"),
    page("Accessibilité", "/accessibilite/", `déclaration d'accessibilité du site (audit interne, non certifié), réglages « Réduire les animations » et « Contraste renforcé », contact et recours ; l'accessibilité du lieu est sur ${SITE}/infos/#accessibilite`),
  ].join("\n")}

## Optional

${[
    page("Mentions légales", "/mentions-legales/", "éditeur (association 7 DE COEUR), hébergement, crédits"),
    page("Confidentialité", "/confidentialite/", "données personnelles, durées de conservation"),
  ].join("\n")}
- [Tout le site en texte](${SITE}/llms-full.txt)

Version complète du site en texte (toutes les pages) : ${SITE}/llms-full.txt
Actualités (newsletters et artistes annoncés, flux RSS) : ${SITE}/rss.xml
Mis à jour le ${new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" })}.
`;
  return new Response(texte, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
