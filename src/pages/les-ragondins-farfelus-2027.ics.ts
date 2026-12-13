// Le festival dans l'agenda du visiteur (bouton « Ajouter à mon agenda ») :
// fichier iCalendar fabriqué à la construction depuis site.ts (src/lib/agenda.ts).
import type { APIRoute } from "astro";
import { texteAgenda } from "../lib/agenda";

export const GET: APIRoute = () =>
  new Response(texteAgenda(), {
    headers: { "Content-Type": "text/calendar; charset=utf-8" },
  });
