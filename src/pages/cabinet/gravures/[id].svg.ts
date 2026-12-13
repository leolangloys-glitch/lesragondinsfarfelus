// Les gravures des cartes à collectionner, en fichiers SVG fabriqués à la
// construction du site (/cabinet/gravures/noctambule.svg, /cabinet/gravures/lion.svg…).
// Chargées seulement avec le résultat (quiz, horoscope, album), sur la page
// comme dans l'image à partager. Pas dans le plan du site (ce ne sont pas des pages).
// Aussi : les couches du jour de la boule (ciel-<décor>.svg, pb-<porte-bonheur>.svg).
import type { APIRoute, GetStaticPaths } from "astro";
import { gravureProfil, gravureSecrete, gravureSigne } from "../../../components/cabinet/carte/gravures";
import {
  IDS_CIELS,
  IDS_GRAVURES_FESTIVALIERS,
  IDS_PORTE_BONHEUR,
  gravureCiel,
  gravureNouvelleCarte,
  gravurePorteBonheur,
} from "../../../components/cabinet/carte/gravures-festivaliers";
import { ALT_SECRETES, type IdSecrete } from "../../../data/cartes-secretes";
import { ordreProfils, type IdProfil } from "../../../data/quiz";
import { signes } from "../../../data/horoscope";

export const getStaticPaths = (() => [
  ...ordreProfils.map((id) => ({ params: { id } })),
  ...IDS_GRAVURES_FESTIVALIERS.map((id) => ({ params: { id } })),
  ...signes.map((s) => ({ params: { id: s.id } })),
  ...Object.keys(ALT_SECRETES).map((id) => ({ params: { id } })),
  ...IDS_CIELS.map((id) => ({ params: { id: `ciel-${id}` } })),
  ...IDS_PORTE_BONHEUR.map((id) => ({ params: { id: `pb-${id}` } })),
]) satisfies GetStaticPaths;

function svgDe(id: string) {
  const signe = signes.find((s) => s.id === id);
  if (signe) return gravureSigne(signe.id, signe.de, signe.trace);
  if (id in ALT_SECRETES) return gravureSecrete(id as IdSecrete);
  if (id.startsWith("ciel-")) return gravureCiel(id.slice(5));
  if (id.startsWith("pb-")) return gravurePorteBonheur(id.slice(3));
  if (IDS_GRAVURES_FESTIVALIERS.includes(id)) return gravureNouvelleCarte(id);
  return gravureProfil(id as IdProfil);
}

export const GET: APIRoute = ({ params }) =>
  new Response(`<?xml version="1.0" encoding="UTF-8"?>\n${svgDe(params.id!)}\n`, {
    headers: { "Content-Type": "image/svg+xml; charset=utf-8" },
  });
