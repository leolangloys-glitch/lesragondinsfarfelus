// Les figures du jeu de la Dame de cœur : cartes crème et or, personnages
// stylisés « art déco » aux couleurs du festival. Dessin original (aucun jeu
// existant n'est copié). Chaque carte devient un <symbol> du sprite.

export type Rang = "R" | "D" | "V";
export type Enseigne = "coeur" | "carreau" | "pique" | "trefle";

interface Teintes {
  enseigne: string;
  habit: string;
  accent: string;
  cheveux: string;
}

// Rouge rosé pour cœur et carreau, vert profond pour pique et trèfle
const TEINTES: Record<Enseigne, Teintes> = {
  coeur: { enseigne: "#c8285f", habit: "#ffa0cb", accent: "#083d3d", cheveux: "#c98d3e" },
  carreau: { enseigne: "#c8285f", habit: "#2c7a6f", accent: "#ffa0cb", cheveux: "#a8502b" },
  pique: { enseigne: "#083d3d", habit: "#12524b", accent: "#d8b36a", cheveux: "#3d2716" },
  trefle: { enseigne: "#083d3d", habit: "#7a2e5e", accent: "#ffa0cb", cheveux: "#241a16" },
};

/** Symboles des quatre enseignes, centrés sur 0,0 (environ 10 × 10) */
export const ENSEIGNES: Record<Enseigne, string> = {
  coeur:
    '<path d="M0 4.6C-2 2.7-5 .7-5-1.8-5-3.6-3.7-4.7-2.4-4.7c1.1 0 1.9.6 2.4 1.5.5-.9 1.3-1.5 2.4-1.5 1.3 0 2.6 1.1 2.6 2.9 0 2.5-3 4.5-5 6.4z"/>',
  carreau: '<path d="M0-5.2L3.7 0 0 5.2-3.7 0z"/>',
  pique:
    '<path d="M0-5C-2-2.8-5-1-5 1.4-5 3.1-3.8 4.1-2.5 4.1c.9 0 1.7-.5 2.1-1.2-.1 1.1-.6 1.7-1.6 2.3h4c-1-.6-1.5-1.2-1.6-2.3.4.7 1.2 1.2 2.1 1.2 1.3 0 2.5-1 2.5-2.7C5-1 2-2.8 0-5z"/>',
  trefle:
    '<circle cx="0" cy="-2.5" r="2.35"/><circle cx="-2.5" cy="1.1" r="2.35"/><circle cx="2.5" cy="1.1" r="2.35"/><path d="M-.55 1L-1.9 5.2h3.8L.55 1z"/>',
};

export const NOMS_RANG: Record<Rang, string> = { R: "Roi", D: "Dame", V: "Valet" };
export const NOMS_ENSEIGNE: Record<Enseigne, string> = {
  coeur: "cœur",
  carreau: "carreau",
  pique: "pique",
  trefle: "trèfle",
};

const pip = (e: Enseigne, x: number, y: number, taille: number, couleur: string) =>
  `<g transform="translate(${x} ${y}) scale(${taille / 10})" fill="${couleur}">${ENSEIGNES[e]}</g>`;

// Rayons « soleil art déco » derrière les personnages
const rayons = (() => {
  let s = "";
  for (let a = -84; a <= 84; a += 12) {
    const r1 = ((a - 4) * Math.PI) / 180;
    const r2 = ((a + 4) * Math.PI) / 180;
    const x1 = (60 + Math.sin(r1) * 95).toFixed(1);
    const y1 = (87 - Math.cos(r1) * 95).toFixed(1);
    const x2 = (60 + Math.sin(r2) * 95).toFixed(1);
    const y2 = (87 - Math.cos(r2) * 95).toFixed(1);
    s += `M60 87L${x1} ${y1}L${x2} ${y2}z`;
  }
  return s;
})();

const visage = (rang: Rang) => `
  <path d="M54.5 47.2q1.9 1.7 3.8 0M61.7 47.2q1.9 1.7 3.8 0" fill="none" stroke="#3b2a1a" stroke-width="1" stroke-linecap="round"/>
  ${rang === "D" ? '<path d="M54.2 46.1l-1-1M65.8 46.1l1-1" stroke="#3b2a1a" stroke-width=".65" stroke-linecap="round"/>' : ""}
  ${rang === "V" ? '<path d="M54.4 43.6q1.9-.9 3.8 0M61.8 43.6q1.9-.9 3.8 0" fill="none" stroke="#3b2a1a" stroke-width=".6" stroke-linecap="round"/>' : ""}
  <path d="M60.3 49l-1 3.3h1.6" fill="none" stroke="#b98a6a" stroke-width=".7" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="55" cy="51.6" r="1.9" fill="#ff8fb4" opacity=".45"/>
  <circle cx="65" cy="51.6" r="1.9" fill="#ff8fb4" opacity=".45"/>
  <path d="M58.1 55.5q1.9 1.3 3.8 0" fill="none" stroke="#c8285f" stroke-width="1" stroke-linecap="round"/>`;

const PEAU = "#f7dcc4";
const main = (x: number, y: number) =>
  `<ellipse cx="${x}" cy="${y}" rx="2.9" ry="2.5" fill="${PEAU}" stroke="#b98a6a" stroke-width=".55"/>`;

/** Le buste (moitié haute de la carte) ; la moitié basse en est le reflet. */
function buste(rang: Rang, e: Enseigne) {
  const t = TEINTES[e];
  const derriere =
    rang === "D"
      ? // longue chevelure de la Dame
        `<path d="M48 50C46 37 52.6 34.4 60 34.4S74 37 72 50c1.6 8.2 3.2 13.2 0 17.8-2.1-5.8-4.2-8.8-4.2-10.8H52.2c0 2-2.1 5-4.2 10.8-3.2-4.6-1.6-9.6 0-17.8z" fill="${t.cheveux}"/>`
      : rang === "V"
        ? `<circle cx="50.8" cy="51.6" r="3" fill="${t.cheveux}"/><circle cx="69.2" cy="51.6" r="3" fill="${t.cheveux}"/>`
        : "";

  const forme = "M32 87c0-11.5 7.5-18.6 20-20.2l8-.8 8 .8c12.5 1.6 20 8.7 20 20.2z";
  const habit = `
    <path d="${forme}" fill="${t.habit}"/>
    <path d="${forme}" fill="url(#cdc-motif)"/>
    <path d="${forme}" fill="none" stroke="#5b4320" stroke-width=".6"/>
    <path d="M55.2 66.8h9.6l-.9 20.2h-7.8z" fill="${t.accent}"/>
    <path d="M44 70.5l5.3 4.6 5.3-4.6 5.4 5 5.4-5 5.3 4.6 5.3-4.6" fill="none" stroke="url(#cdc-or)" stroke-width="1.7" stroke-linejoin="round"/>
    <circle cx="60" cy="81" r="3.1" fill="url(#cdc-or)" stroke="#8a6431" stroke-width=".5"/>
    <path d="M55.8 56h8.4v11h-8.4z" fill="${PEAU}"/>`;

  const tete = `<ellipse cx="60" cy="47.5" rx="9.6" ry="10.8" fill="${PEAU}" stroke="#b98a6a" stroke-width=".5"/>`;

  let dessus = "";
  let objet = "";
  if (rang === "R") {
    dessus = `
      <path d="M50.8 51.2c.2 8.4 4.6 13 9.2 13s9-4.6 9.2-13c-3 3.6-15.4 3.6-18.4 0z" fill="${t.cheveux}"/>
      <path d="M55 54.8c2.2-1.6 3.9-1.2 5-.1 1.1-1.1 2.8-1.5 5 .1-2.2 1.1-3.9 1-5 .4-1.1.6-2.8.7-5-.4z" fill="${t.cheveux}" stroke="#2a1a0e" stroke-width=".3"/>
      <path d="M49.8 41.2l1-11.6 4.6 6 4.6-8.6 4.6 8.6 4.6-6 1 11.6z" fill="url(#cdc-or)" stroke="#8a6431" stroke-width=".6" stroke-linejoin="round"/>
      <path d="M49.8 38.8h20.4v2.8H49.8z" fill="${t.accent}"/>
      <circle cx="50.8" cy="29.6" r="1.5" fill="#ffa0cb"/><circle cx="60" cy="27" r="1.7" fill="#ffa0cb"/><circle cx="69.2" cy="29.6" r="1.5" fill="#ffa0cb"/>`;
    objet = `
      <path d="M82.6 86l1.6-48" stroke="url(#cdc-or)" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="84.3" cy="35" r="3.4" fill="url(#cdc-or)" stroke="#8a6431" stroke-width=".5"/>
      <path d="M84.3 28.6v3M82.8 30.1h3" stroke="#8a6431" stroke-width=".9" stroke-linecap="round"/>
      ${main(83.1, 69)}`;
  } else if (rang === "D") {
    dessus = `
      <path d="M50.8 40q9.2-6.4 18.4 0" fill="none" stroke="url(#cdc-or)" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M60 31l1.8 2.7-1.8 2.7-1.8-2.7z" fill="#ffa0cb" stroke="#8a6431" stroke-width=".4"/>
      <path d="M50.5 67q9.5 6 19 0" fill="none" stroke="#fff6d8" stroke-width="1.6" stroke-dasharray=".1 2.4" stroke-linecap="round"/>`;
    objet = `
      <path d="M39.6 86l1.6-15" stroke="#2c7a6f" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M40.4 82c-3-1.4-4.6-.3-5 1.4 2.2.8 3.8.4 5-1.4z" fill="#2c7a6f"/>
      <circle cx="41.3" cy="68.2" r="4.8" fill="${t.enseigne}" stroke="#7d1a3e" stroke-width=".5"/>
      <path d="M41.3 66.4a1.8 1.8 0 1 1-1.8 1.8M41.3 64.6a3.6 3.6 0 0 1 3.4 4.6" fill="none" stroke="#fff6d8" stroke-opacity=".55" stroke-width=".7" stroke-linecap="round"/>
      ${main(40.6, 76.6)}`;
  } else {
    dessus = `
      <path d="M50.4 45.8c-.2-7 4.2-9.6 9.6-9.6s9.8 2.6 9.6 9.6c-3-2.8-16.2-2.8-19.2 0z" fill="${t.cheveux}"/>
      <path d="M69 36.6c5.4-7.6 11-11 17.6-12-4 4.4-9.2 9.4-15.6 13.6z" fill="${t.accent === "#d8b36a" ? "#ffa0cb" : t.accent}" stroke="#8a6431" stroke-width=".5"/>
      <path d="M71.1 37c4.4-4.4 9-8.6 14.5-11.8" fill="none" stroke="#8a6431" stroke-width=".45"/>
      <path d="M47.8 39.8c0-7.8 24-9.8 25-2.2.3 3.2-25 5.4-25 2.2z" fill="${t.accent === "#ffa0cb" ? "#083d3d" : t.habit}" stroke="#5b4320" stroke-width=".5"/>
      <path d="M48.6 40c7.4 1.4 15.4 1 23.6-2" fill="none" stroke="url(#cdc-or)" stroke-width="1.5"/>`;
    objet = `
      <path d="M35 86V43" stroke="url(#cdc-or)" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M35 32.6l2.6 5.4-2.6 5.4-2.6-5.4z" fill="url(#cdc-or)" stroke="#8a6431" stroke-width=".5"/>
      <path d="M35 45.5c3.4 0 5.6 2.2 5.6 5.4-2.4-1.4-3.8-1.6-5.6-1.2z" fill="${t.enseigne}"/>
      ${main(35.4, 71)}`;
  }

  return `${derriere}${habit}${tete}${visage(rang)}${dessus}${objet}`;
}

/** Contenu d'une face (viewBox 0 0 120 174). */
export function face(rang: Rang, e: Enseigne) {
  const t = TEINTES[e];
  const coin = `
    <text x="15.4" y="24.5" text-anchor="middle" font-family="Fraunces Variable, Georgia, serif" font-weight="700" font-size="17" fill="${t.enseigne}">${rang}</text>
    ${pip(e, 15.4, 34, 9, t.enseigne)}`;
  return `
    <rect x="1" y="1" width="118" height="172" rx="9" fill="url(#cdc-face)" stroke="url(#cdc-or)" stroke-width="2"/>
    <rect x="5.5" y="5.5" width="109" height="163" rx="6" fill="none" stroke="#c9a15f" stroke-opacity=".6" stroke-width=".8"/>
    ${coin}
    <g transform="rotate(180 60 87)">${coin}</g>
    <g clip-path="url(#cdc-panneau)">
      <rect x="25" y="13" width="70" height="148" fill="#fbf1d6"/>
      <path d="${rayons}" fill="#d8b36a" opacity=".16"/>
      <g transform="rotate(180 60 87)"><path d="${rayons}" fill="#d8b36a" opacity=".16"/></g>
      ${buste(rang, e)}
      <g transform="rotate(180 60 87)">${buste(rang, e)}</g>
    </g>
    <rect x="25" y="13" width="70" height="148" rx="4.5" fill="none" stroke="url(#cdc-or)" stroke-width="1.3"/>
    <path d="M25 87h70" stroke="url(#cdc-or)" stroke-width="1.1"/>
    <path d="M60 83.4l3.2 3.6-3.2 3.6-3.2-3.6z" fill="url(#cdc-or)" stroke="#8a6431" stroke-width=".5"/>
    ${pip(e, 31.5, 21, 8, t.enseigne)}
    <g transform="rotate(180 60 87)">${pip(e, 31.5, 21, 8, t.enseigne)}</g>
    <path d="M4 6l30 0-30 52z" fill="#fff" opacity=".22"/>`;
}

/** Le dos des cartes : vert profond, losanges dorés, médaillon étoilé. */
export const DOS = `
  <rect x="1" y="1" width="118" height="172" rx="9" fill="url(#cdc-degrade-dos)" stroke="url(#cdc-or)" stroke-width="2"/>
  <rect x="8" y="8" width="104" height="158" rx="5" fill="url(#cdc-losanges)" stroke="#d8b36a" stroke-opacity=".6" stroke-width=".9"/>
  <rect x="12" y="12" width="96" height="150" rx="3.5" fill="none" stroke="#d8b36a" stroke-opacity=".3" stroke-width=".6"/>
  <circle cx="60" cy="87" r="21" fill="#05302b" stroke="url(#cdc-or)" stroke-width="1.8"/>
  <circle cx="60" cy="87" r="16.5" fill="none" stroke="#d8b36a" stroke-opacity=".5" stroke-width=".7"/>
  <path d="M60 74.5l3 9.5 9.5 3-9.5 3-3 9.5-3-9.5-9.5-3 9.5-3z" fill="url(#cdc-or)"/>
  <path d="M60 18l2 4-2 4-2-4zM60 148l2 4-2 4-2-4z" fill="#d8b36a" opacity=".8"/>
  <path d="M6 6l28 0-28 48z" fill="#fff" opacity=".08"/>`;
