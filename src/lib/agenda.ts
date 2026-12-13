// « Ajouter à mon agenda » : les trois jours du festival en un seul
// événement « journée entière », lu par toutes les applications d'agenda
// (iPhone, Mac, Android, Outlook, Thunderbird…) au format iCalendar
// (RFC 5545), et un lien Google Agenda déjà rempli. Tout vient de
// `festival` (site.ts) : rien à recopier si une date change.
import { SITE, festival } from "../data/site";

/** Adresse du fichier .ics (fabriqué par src/pages/les-ragondins-farfelus-2027.ics.ts) */
export const fichierAgenda = "/les-ragondins-farfelus-2027.ics";

const sansTirets = (d: string) => d.replaceAll("-", "");

/** Lendemain d'une date AAAA-MM-JJ (la fin d'un événement « journée entière » est exclue) */
function lendemain(d: string) {
  const [a, m, j] = d.split("-").map(Number);
  const date = new Date(Date.UTC(a, m - 1, j + 1));
  return date.toISOString().slice(0, 10);
}

const lieu = festival.lieu;
const adresse = `${lieu.nom}, ${lieu.rue}, ${lieu.codePostal} ${lieu.commune} (${lieu.departement})`;
const titre = `${festival.nom} · ${festival.accroche}`;
const description =
  `${festival.accroche} au ${lieu.nom}, dans le Loiret : DJ sets, pop, rock et électro, ` +
  `magie sur scène et en close-up, camping gratuit sur place avec les pass 2 et 3 jours. Programme, pass et infos : ${SITE}/`;

/** Lien Google Agenda (ouvre l'événement prêt à enregistrer) */
export const lienGoogleAgenda =
  "https://calendar.google.com/calendar/render?" +
  new URLSearchParams({
    action: "TEMPLATE",
    text: titre,
    dates: `${sansTirets(festival.dates.debut)}/${sansTirets(lendemain(festival.dates.fin))}`,
    details: description,
    location: adresse,
    ctz: "Europe/Paris",
  }).toString();

/** Texte iCalendar : lignes terminées par CRLF, pliées à 75 octets, caractères spéciaux échappés */
export function texteAgenda() {
  const echapper = (t: string) =>
    t.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
  const plier = (ligne: string) => {
    const octets = new TextEncoder();
    const morceaux: string[] = [];
    let courant = "";
    for (const c of ligne) {
      const limite = morceaux.length === 0 ? 75 : 74; // l'espace de reprise compte
      if (octets.encode(courant + c).length > limite) {
        morceaux.push(courant);
        courant = c;
      } else courant += c;
    }
    morceaux.push(courant);
    return morceaux.join("\r\n ");
  };
  const lignes = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    `PRODID:-//${festival.nom}//Festival ${festival.dates.debut.slice(0, 4)}//FR`,
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${echapper(`${festival.nom} ${festival.dates.debut.slice(0, 4)}`)}`,
    "BEGIN:VEVENT",
    `UID:festival-${festival.dates.debut}@${new URL(SITE).hostname}`,
    // Date fixe (le fichier ne change pas à chaque construction)
    "DTSTAMP:20261213T000000Z",
    `DTSTART;VALUE=DATE:${sansTirets(festival.dates.debut)}`,
    `DTEND;VALUE=DATE:${sansTirets(lendemain(festival.dates.fin))}`,
    `SUMMARY:${echapper(titre)}`,
    `LOCATION:${echapper(adresse)}`,
    `GEO:${lieu.latitude};${lieu.longitude}`,
    `DESCRIPTION:${echapper(description)}`,
    `URL:${SITE}/`,
    "TRANSP:TRANSPARENT",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lignes.map(plier).join("\r\n") + "\r\n";
}
