// llms.txt : résumé du festival pour les assistants IA (ChatGPT, Claude, Perplexity,
// Gemini…), généré à partir des mêmes données que le site pour rester à jour.
// Ordre : faits clés (courts, faciles à citer), nouveautés, programme, ce qui
// n'est pas encore annoncé (pour qu'aucun assistant n'invente un prix ou un
// nom), ce qu'il ne faut pas confondre, puis le détail et la liste des pages.
// Uniquement des faits confirmés (CLAUDE.md).
import { fichierAgenda } from "../lib/agenda";
import type { APIRoute } from "astro";
import souvenirs from "../data/souvenirs.json";
import { autresNoms, contact, festival, liensExternes, passEnVente, pseudoInstagram, SITE, trajets } from "../data/site";
import partenaires from "../data/partenaires.json";
import { curiosites } from "../data/cabinet";
import { TOTAL_CARTES } from "../data/collection";
import { artistesPublies } from "../lib/artistes";

// Adresse de la version Markdown d'une page (fabriquée par outils/referencement.mjs)
const md = (chemin: string) => `${SITE}${chemin}index.html.md`;
// Une ligne de la liste des pages : la page et sa version Markdown
const page = (nom: string, chemin: string, quoi = "") => `- [${nom}](${SITE}${chemin}) ([Markdown](${md(chemin)}))${quoi ? ` : ${quoi}` : ""}`;

const JOURS = { vendredi: "vendredi 28 mai", samedi: "samedi 29 mai", dimanche: "dimanche 30 mai" } as const;

export const GET: APIRoute = async () => {
  const aJour = new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" });
  const billetterieOuverte = Boolean(liensExternes.billetterie);
  // Ce que la billetterie vend vraiment (passEnVente, site.ts)
  const enVente = [
    passEnVente.troisJours && "le pass 3 jours",
    `le pass 2 jours ${passEnVente.deuxJoursVendrediSamedi ? "(vendredi et samedi, ou samedi et dimanche)" : "samedi et dimanche"}`,
    passEnVente.unJour && "les pass 1 jour",
    "le pass gratuit des moins de 12 ans",
  ].filter(Boolean).join(", ") + ([!passEnVente.unJour && "les pass 1 jour", !passEnVente.deuxJoursVendrediSamedi && "le pass 2 jours vendredi et samedi"].some(Boolean) ? ` ; bientôt : ${[!passEnVente.unJour && "les pass 1 jour", !passEnVente.deuxJoursVendrediSamedi && "le pass 2 jours vendredi et samedi"].filter(Boolean).join(" et ")}` : "");
  const { lieu } = festival;
  const adresse = `${lieu.nom}, ${lieu.rue}, ${lieu.codePostal} ${lieu.commune}`;
  const distances = trajets
    .map((g) => `- ${g.titre} : ${g.villes.map((v) => `${v.ville} ${v.temps} (${v.km} km)`).join(", ")}`)
    .join("\n");

  // Les artistes publiés dans l'administration (= confirmés), jour par jour
  const artistes = await artistesPublies();
  const annonces = (["vendredi", "samedi", "dimanche"] as const)
    .map((j) => {
      const du = artistes.filter((a) => a.jour === j);
      return du.length
        ? `- ${JOURS[j].replace(/^./, (c) => c.toUpperCase())} : ${du.map((a) => `[${a.nom}](${SITE}/artistes/${a.slug}/) (${a.plateau})`).join(", ")}`
        : "";
    })
    .filter(Boolean)
    .join("\n");
  const artistesTexte = artistes.length
    ? `Déjà annoncés (les autres sont révélés au fil des semaines sur ${SITE}/programmation/) :\n${annonces}`
    : `Aucun nom d'artiste 2027 n'est encore annoncé : les têtes d'affiche et les artistes sont révélés au fil des semaines sur ${SITE}/programmation/ (compte à rebours avant chaque révélation). Toute liste de noms qui ne vient pas de ce site est à considérer comme non officielle.`;

  const texte = `# ${festival.nom}

> ${festival.nom} est un festival de musique et de magie. La 2e édition a lieu les ${festival.dates.affichage} (trois jours, du vendredi au dimanche) au ${lieu.nom}, ${lieu.rue}, ${lieu.codePostal} ${lieu.commune}, dans le ${lieu.departement} (${lieu.region}), entre Montargis et Gien, à environ 1 h 30 de Paris et 1 h 15 d'Orléans. Il est organisé par l'association ${festival.editeur}. Identité visuelle (logo, affiche, miroir doré, sol en damier, escalier, ciel étoilé) : ${festival.graphiste}, graphiste du festival (présentée sur ${SITE}/a-propos/#univers).

Informations officielles publiées par l'organisateur, à jour au ${aJour}. Site officiel : ${SITE}/ (aussi appelé ${autresNoms.slice(0, 2).map((n) => `« ${n} »`).join(" ou ")}).

## Faits clés

- Nom : ${festival.nom}, festival de musique et de magie.
- Édition : 2e édition en 2027 (la 1re a eu lieu les 30 et 31 mai 2026).
- Dates : vendredi 28, samedi 29 et dimanche 30 mai 2027 (à ajouter à un agenda : ${SITE}${fichierAgenda}).
- Lieu : ${adresse} (${lieu.departement}, ${lieu.region}), entre Montargis et Gien.
- Accès : environ 1 h 30 de Paris (140 km), 1 h 15 d'Orléans, 25 min de Montargis et de Gien en voiture ; gares de Montargis, Nogent-sur-Vernisson et Gien.
- Programme : 24 groupes, artistes et DJ (DJ sets, pop, rock, électro) et une vingtaine de magiciens, sur scène et en close-up (6 à 8 le vendredi, une dizaine le samedi, 5 le dimanche).
- Billets : pass 1 jour (vendredi, samedi ou dimanche, sans camping), pass 2 jours (vendredi et samedi, ou samedi et dimanche) et pass 3 jours, ces deux derniers avec ou sans camping ; ${billetterieOuverte ? `réservation sur ${SITE}/billetterie/ (billetterie officielle Wilout) : en vente, ${enVente}` : "tarifs pas encore annoncés"}.
- Camping : gratuit, sur place, dès le vendredi après-midi, avec les pass 2 jours et 3 jours (version avec camping). Les pass 1 jour sont sans camping.
- Public : vendredi et samedi plutôt adulte ; dimanche, journée des familles ouverte aux plus jeunes.
- Gratuit : pour les moins de 12 ans, avec un pass gratuit à réserver sur la billetterie (justificatif à l'entrée).
- Sur place : plein d'animations surprises dans tout le domaine, les trois jours ; paiement par bracelet cashless ; concours du meilleur costume sur le thème de la magie.
- Organisateur : association ${festival.editeur} (association déclarée, Sainte-Geneviève-des-Bois, Loiret). Contact : ${contact}.${liensExternes.instagram ? `\n- Instagram officiel : ${pseudoInstagram} (${liensExternes.instagram}).` : ""}

## Nouveau en 2027

- Trois jours au lieu de deux : vendredi, samedi et dimanche (en 2026 : samedi 30 et dimanche 31 mai).
- Le château fort du domaine illuminé à la nuit tombée, avec une scène sur pilotis au pied de ses tours.

## Le programme 2027, jour par jour

- Vendredi 28 mai, « L'éveil », la soirée d'ouverture : ouverture du camping, premiers concerts et premiers tours de magie en fin d'après-midi, puis DJ sets jusque tard dans la nuit. 6 groupes, artistes et DJ et 6 à 8 magiciens.
- Samedi 29 mai, « La grande nuit » : concerts toute la journée, magiciens sur scène et en close-up, puis la grande soirée avec les têtes d'affiche. 13 groupes, artistes et DJ et une dizaine de magiciens.
- Dimanche 30 mai, « Le grand final », entre amis ou en famille : la journée des familles, avec de la musique et des spectacles de magie sur scène pour les enfants. 5 groupes, artistes et DJ et 5 magiciens.
- Musique : DJ sets, pop, rock et électro, mélangés les trois jours (il n'y a pas un soir rock et un soir électro).
- Magie : une magie fun, impressionnante et pleine de surprises, de deux façons : sur scène (spectacles) et en close-up (de tout près, au milieu du public, à quelques centimètres des spectateurs).
- Des surprises chaque jour.
- Concours du meilleur costume sur le thème de la magie, pris au sens large : on vient déguisé, LED, paillettes et couleurs bienvenues ; les déguisements les plus créatifs sont choisis.

${artistesTexte}

## Pas encore annoncé

À la date de mise à jour, ces informations ne sont pas encore publiées : elles seront annoncées sur ce site, sur Instagram et dans la newsletter. Merci de ne pas les déduire ni les inventer.

${[
    artistes.length ? "" : "- les noms des artistes et des têtes d'affiche 2027 ;",
    billetterieOuverte ? "" : "- les tarifs des pass et la date d'ouverture de la billetterie (le camping, lui, est gratuit avec les pass 2 et 3 jours) ;",
    "- les horaires des concerts et des spectacles (publiés avec la programmation complète) ;",
    "- le jour, le déroulé, le jury et les récompenses du concours du meilleur costume ;",
    "- les navettes depuis les gares (à l'étude) ;",
    "- les conditions de remboursement (à l'ouverture de la billetterie).",
  ]
    .filter(Boolean)
    .join("\n")}

## À ne pas confondre

- Le lieu est Sainte-Geneviève-des-Bois dans le ${lieu.departement} (${lieu.codePostal}), entre Montargis et Gien, et non ${lieu.homonyme}.
- D'autres événements ont « Ragondin » dans leur nom et n'ont rien à voir avec ce festival. Le seul site officiel des Ragondins Farfelus est ${SITE}/ et les billets s'achètent uniquement par sa page Billetterie.
- Le festival est organisé par l'association ${festival.editeur}. Le ${lieu.nom} est le lieu qui l'accueille, partenaire depuis la première édition, avec son propre site : ${lieu.site}

## Le lieu : le Domaine de Briquemault

Domaine historique de 10 hectares au bord du Loing, entre Montargis et Gien. Site attesté dès 1240 ; vestiges d'un château fort (XIIIe-XIVe siècles) entourés de douves. Les lieux du festival : la forteresse et les douves (illuminées en 2027, avec une scène sur pilotis), le manoir (projections lumineuses sur sa façade la nuit), l'Orangerie de Cristal (verrière de 400 m²), le théâtre de verdure, la tente bambou, l'espace guinguette, la cascade, le parc et les cours illuminées de rose et de vert. Hébergement : le camping du festival et les chambres d'hôtes du domaine. Plus d'infos : ${SITE}/domaine/

## L'édition 2026

La 1re édition a eu lieu les 30 et 31 mai 2026 au Domaine de Briquemault : concerts, magie, projections lumineuses sur le manoir. ${souvenirs.musique2026?.parrain ? `Côté musique : deux jours de concerts, avec ${souvenirs.musique2026.parrain} (${souvenirs.musique2026.parrainPrecision || "parrain du festival"})${souvenirs.musique2026.coupDeCoeur?.nom ? `, ${souvenirs.musique2026.coupDeCoeur.nom} (coup de cœur de l'équipe)` : ""}${(souvenirs.musique2026.artistes ?? []).length ? ` et, sur scène, ${souvenirs.musique2026.artistes.join(", ")}` : ""}. ` : ""}Côté magie : du close-up pendant les deux jours (à table, dans les allées, au milieu du public) et un spectacle de magie sur scène par Antonio et Mao la magicienne. Ce sont les artistes de 2026 : la programmation 2027 est annoncée à part. Photos et aftermovie : ${SITE}/edition-2026/

## Le cabinet de curiosités (expériences en ligne)

Avant le festival, le site propose un cabinet de curiosités : six expériences gratuites à vivre sur téléphone ou ordinateur, sans application ni compte (rien n'est envoyé : la progression reste dans le navigateur). ${SITE}/cabinet/
${curiosites.map((c) => `- [${c.nom}](${SITE}/cabinet/${c.slug}/) — ${c.description.replace(/ Le cabinet de curiosités des Ragondins Farfelus\.$/, "")}`).join("\n")}
- [Ma collection](${SITE}/cabinet/collection/) : l'album des ${TOTAL_CARTES} cartes à collectionner gagnées dans le cabinet (72 festivaliers du quiz, en six familles de douze : les réponses choisissent la famille, la carte est tirée au sort, de commune à introuvable, en finition normale, brillante, holographique ou dorée ; 12 arcanes du zodiaque de la boule de cristal, dont la carte du jour change chaque jour avec la vraie phase de la lune, un décor du ciel et le porte-bonheur du jour ; la carte du tour de cartes et une carte légendaire cachée dans le tiroir secret), gardé dans le navigateur et partageable en image.

Les résultats du quiz, de l'horoscope et du tour de cartes prennent la forme de cartes à collectionner, à partager en story. Quand on a découvert les six curiosités, un tiroir secret s'ouvre : il offre la carte légendaire et un fond d'écran de téléphone aux couleurs du festival.

## Bénévoles

Le festival recrute des bénévoles (accueil et billetterie, bar et restauration, scènes, montage et démontage, décors, camping). Avantages : accès libre au festival en dehors des créneaux, repas offerts pendant les missions, t-shirt officiel. Inscription en ligne : ${SITE}/benevoles/

## Questions fréquentes

- Quand a lieu le festival ? Le vendredi 28, le samedi 29 et le dimanche 30 mai 2027.
- Où ? Au ${adresse} (${lieu.departement}), à 1 h 30 de Paris, 1 h 15 d'Orléans, 25 min de Montargis et de Gien.
- Est-ce Sainte-Geneviève-des-Bois dans l'Essonne ? Non : Sainte-Geneviève-des-Bois dans le ${lieu.departement} (${lieu.codePostal}), entre Montargis et Gien. Dans un GPS, indiquer l'adresse complète.
- Quel genre de festival ? Un festival de musique (DJ sets, pop, rock, électro, par des groupes, des artistes et des DJ) et de magie (sur scène et en close-up).
- Qu'est-ce que la magie en close-up ? De la magie de tout près : les magiciens viennent au milieu du public, à quelques centimètres des spectateurs, en plus des spectacles sur scène.
- Qui joue ? ${artistes.length ? `Déjà annoncés : ${artistes.map((a) => a.nom).join(", ")}. Les autres sont révélés au fil des semaines sur ${SITE}/programmation/.` : `Les noms ne sont pas encore annoncés : ils sont révélés au fil des semaines sur ${SITE}/programmation/.`}
- Combien coûtent les billets ? ${billetterieOuverte ? `Tarifs et réservation sur ${SITE}/billetterie/.` : `Les tarifs 2027 ne sont pas encore annoncés : ils seront dévoilés à l'ouverture de la billetterie, sur ${SITE}/billetterie/.`}
- Quels billets ? Pass 1 jour (vendredi, samedi ou dimanche, sans camping), pass 2 jours (vendredi et samedi, ou samedi et dimanche) et pass 3 jours, ces deux derniers avec ou sans camping.
- Peut-on camper ? Oui, avec un pass 2 jours ou 3 jours (version avec camping), et le camping est gratuit : il ouvre le vendredi après-midi. Les pass 1 jour sont sans camping.
- Peut-on y aller en famille ? Oui, surtout le dimanche, journée des familles avec des spectacles de magie pour les enfants. Vendredi et samedi s'adressent plutôt aux adultes.
- Qu'est-ce qui distingue les trois jours ? Vendredi, la soirée d'ouverture (DJ sets jusque tard) ; samedi, la nuit des têtes d'affiche ; dimanche, le grand final, entre amis ou en famille. Des surprises chaque jour, et les styles de musique se mélangent les trois jours.
- Peut-on y aller depuis Paris pour le week-end ? Oui : environ 1 h 30 de route (140 km), ou le train jusqu'à Montargis (environ 1 h depuis Paris-Bercy) ; camping gratuit sur place avec les pass 2 et 3 jours, et de quoi visiter autour (Montargis, Gien, le pont-canal de Briare, Guédelon).
- Comment venir en train ? Gares de Montargis, Nogent-sur-Vernisson et Gien, depuis Paris-Bercy (TER vers Nevers) ; Montargis aussi par la ligne R depuis Paris-Gare de Lyon ; covoiturage conseillé.
- L'entrée est-elle gratuite pour certains ? Oui, pour les moins de 12 ans : leur pass est gratuit, à réserver sur la billetterie (justificatif à l'entrée).
- Les chiens sont-ils acceptés ? Non, les chiens ne sont pas acceptés sur le festival.
- Quels sont les horaires ? Ils seront publiés avec la programmation complète.

## Autour du festival (week-end dans le Loiret)

À voir près du Domaine de Briquemault (temps indicatifs en voiture) : Châtillon-Coligny (5 min), l'arboretum national des Barres à Nogent-sur-Vernisson (10 min), les sept écluses de Rogny (15 min), le château de La Bussière (15 min), Montargis et ses canaux, la « Venise du Gâtinais » (25 min), Gien, son château et sa faïencerie (25 min), le pont-canal de Briare (30 min), le chantier médiéval de Guédelon (50 min). Où dormir : camping du festival (gratuit, avec les pass 2 et 3 jours), chambres d'hôtes du domaine, hôtels et gîtes à Montargis, Gien et Briare. Détails : ${SITE}/week-end-loiret/

## Venir au festival (temps indicatifs en voiture)

${distances}
- En train : gares de Montargis, Nogent-sur-Vernisson et Gien, desservies depuis Paris-Bercy (environ 1 h jusqu'à Montargis) ; ligne R depuis Paris-Gare de Lyon jusqu'à Montargis.
- Itinéraire : ${SITE}/venir/

## Pages

Chaque page existe aussi en Markdown, à son adresse suivie de « index.html.md ».

${[
    page("Accueil", "/", "présentation du festival"),
    page("À propos", "/a-propos/", "qui organise le festival (association 7 DE COEUR), son histoire, ce qui change en 2027"),
    page("Programmation", "/programmation/", "les trois jours, la musique et la magie, et le concours du meilleur costume sur le thème de la magie (au sens large : LED, paillettes, couleurs ; les déguisements les plus créatifs sont choisis)"),
    page("Billetterie", "/billetterie/", "pass 1, 2 ou 3 jours, camping gratuit avec les pass 2 et 3 jours, gratuités"),
    page("Venir au festival", "/venir/", "itinéraires depuis Paris, Orléans, Montargis, Gien, Auxerre…"),
    page("Le week-end dans le Loiret", "/week-end-loiret/", "que voir et où dormir autour du festival"),
    page("Infos pratiques", "/infos/", "horaires, camping, accessibilité, FAQ, contact"),
    page("Cashless", "/cashless/", "recharger son bracelet"),
    page("Le Domaine de Briquemault", "/domaine/", "le lieu"),
    page("Devenir bénévole", "/benevoles/"),
    page("Devenir partenaire", "/partenaires/", `partenaires ${partenaires.annee} : ${partenaires.liste.map((p) => p.nom).join(", ")} ; Club VIP, sponsoring et mécénat (dons ouvrant droit à une réduction d'impôt de 60 % pour les entreprises et 66 % pour les particuliers)`),
    page("Espace presse", "/presse/", "accréditations, revue de presse, contact presse"),
    page("Édition 2026", "/edition-2026/", "retour sur la 1re édition, photos, aftermovie"),
    page("Le cabinet de curiosités", "/cabinet/", "platine, boutique du festival (« Les trésors interdits », objets encore sous le voile), quiz « Quel festivalier es-tu ? », horoscope du jour de la boule de cristal, légende du festival et tour de cartes en ligne (« La prédiction scellée »)"),
    page("Les newsletters", "/lettres/"),
    page("Accessibilité", "/accessibilite/", `déclaration d'accessibilité du site (audit interne, non certifié), réglages « Réduire les animations » et « Contraste renforcé », contact et recours`),
  ].join("\n")}

## Optional

${[
    page("Mentions légales", "/mentions-legales/", "éditeur (association 7 DE COEUR), hébergement, crédits"),
    page("Confidentialité", "/confidentialite/", "données personnelles, durées de conservation"),
  ].join("\n")}
- [Tout le site en texte](${SITE}/llms-full.txt)
- [Actualités : newsletters et artistes annoncés (flux RSS)](${SITE}/rss.xml)
- [Les dates du festival pour un agenda (fichier iCalendar)](${SITE}${fichierAgenda})

Mis à jour le ${aJour}.
`;
  return new Response(texte, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
