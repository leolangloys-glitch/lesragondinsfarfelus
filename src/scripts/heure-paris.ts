// Le jour et l'heure qu'il est à Paris, quel que soit le fuseau du visiteur.
// À part (quelques lignes) pour que l'horloge du Conservateur soit à l'heure
// dès l'affichage, sans attendre ses phrases (src/data/conservateur.ts).

/** Numéro du jour (jours depuis le 1er janvier 1970) d'une date « AAAA-MM-JJ ». */
export const numeroDuJour = (iso: string) => {
  const [a, m, j] = iso.split("-").map(Number);
  return Math.round(Date.UTC(a, m - 1, j) / 864e5);
};

/** Le jour et l'heure qu'il est à Paris. */
export function maintenantAParis(maintenant = new Date()) {
  const morceaux = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Paris",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(maintenant);
  const v = (type: string) => morceaux.find((p) => p.type === type)?.value ?? "0";
  return {
    jour: numeroDuJour(`${v("year")}-${v("month")}-${v("day")}`),
    heure: Number(v("hour")) % 24,
    minute: Number(v("minute")),
  };
}
