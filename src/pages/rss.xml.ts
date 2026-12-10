// Flux RSS des actualités du festival : les newsletters publiées et les
// artistes dévoilés sur la programmation. Il se remplit tout seul quand
// l'équipe publie dans l'administration. Lu par les lecteurs de flux
// (Feedly…), les agrégateurs et les robots des moteurs et des assistants IA,
// qui y trouvent les nouveautés sans parcourir tout le site.
import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { SITE, festival } from "../data/site";
import { dateDePage } from "../../outils/dates-pages.mjs";

const echapper = (t: string) =>
  t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const GET: APIRoute = async () => {
  const lettres = await getCollection("lettres", (l) => l.data.publie);
  const artistes = await getCollection("artistes", (a) => a.data.publie);

  const articles = [
    ...lettres.map((l) => ({
      titre: l.data.titre,
      lien: `${SITE}/lettres/${l.id}/`,
      date: l.data.date,
      texte: l.data.chapo || `La newsletter des ${festival.nom}.`,
      categorie: "Newsletter",
    })),
    ...artistes.map((a) => ({
      titre: `${a.data.nom} rejoint la programmation`,
      lien: `${SITE}/artistes/${a.id}/`,
      date: dateDePage(`/artistes/${a.id}/`),
      texte:
        a.data.accroche ||
        `${a.data.nom} sera au festival ${festival.nom} le ${a.data.jour} (${a.data.plateau === "magie" ? "magie" : "musique"}).`,
      categorie: a.data.plateau === "magie" ? "Magie" : "Musique",
    })),
  ].sort((x, y) => y.date.getTime() - x.date.getTime());

  const derniere = articles[0]?.date ?? dateDePage("/");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${echapper(`${festival.nom} : les actualités du festival`)}</title>
    <link>${SITE}/</link>
    <atom:link href="${SITE}/rss.xml" rel="self" type="application/rss+xml" />
    <description>${echapper(
      `Newsletters et artistes dévoilés du festival de musique et de magie ${festival.nom}, ${festival.dates.affichage}, ${festival.lieu.nom} (Loiret).`,
    )}</description>
    <language>fr-FR</language>
    <lastBuildDate>${derniere.toUTCString()}</lastBuildDate>
    <image>
      <url>${SITE}/icone-192.png</url>
      <title>${echapper(festival.nom)}</title>
      <link>${SITE}/</link>
    </image>
${articles
  .map(
    (a) => `    <item>
      <title>${echapper(a.titre)}</title>
      <link>${a.lien}</link>
      <guid isPermaLink="true">${a.lien}</guid>
      <pubDate>${a.date.toUTCString()}</pubDate>
      <category>${a.categorie}</category>
      <description>${echapper(a.texte)}</description>
    </item>`,
  )
  .join("\n")}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
};
