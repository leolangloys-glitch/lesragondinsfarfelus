// Les gravures des cartes à collectionner, en fichiers SVG fabriqués à la
// construction du site (/cabinet/gravures/noctambule.svg, /cabinet/gravures/lion.svg…).
// Chargées seulement avec le résultat (quiz, horoscope), sur la page comme dans
// l'image à partager. Pas dans le plan du site (ce ne sont pas des pages).
import type { APIRoute, GetStaticPaths } from "astro";
import { gravureProfil, gravureSecrete, gravureSigne } from "../../../components/cabinet/carte/gravures";
import { ALT_SECRETES, type IdSecrete } from "../../../data/cartes-secretes";
import { ordreProfils, type IdProfil } from "../../../data/quiz";
import { signes } from "../../../data/horoscope";

export const getStaticPaths = (() => [
  ...ordreProfils.map((id) => ({ params: { id } })),
  ...signes.map((s) => ({ params: { id: s.id } })),
  ...Object.keys(ALT_SECRETES).map((id) => ({ params: { id } })),
]) satisfies GetStaticPaths;

export const GET: APIRoute = ({ params }) => {
  const signe = signes.find((s) => s.id === params.id);
  const svg = signe
    ? gravureSigne(signe.id, signe.de, signe.trace)
    : params.id! in ALT_SECRETES
      ? gravureSecrete(params.id as IdSecrete)
      : gravureProfil(params.id as IdProfil);
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n${svg}\n`, {
    headers: { "Content-Type": "image/svg+xml; charset=utf-8" },
  });
};
