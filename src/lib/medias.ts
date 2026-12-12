// Outils pour les liens de musique et de vidéo saisis dans l'administration.

/** Identifiant d'une vidéo YouTube à partir de n'importe quel lien (watch, youtu.be, shorts, embed). */
export function idYouTube(lien: string | undefined): string | null {
  if (!lien) return null;
  const m = lien.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/);
  return m ? m[1] : null;
}

/** Lecteur intégré Spotify (artiste, album, titre ou playlist), sinon null. */
export function lecteurSpotify(lien: string | undefined): string | null {
  if (!lien) return null;
  const m = lien.match(/open\.spotify\.com\/(?:intl-[a-z]+\/)?(artist|album|track|playlist)\/([A-Za-z0-9]+)/);
  return m ? `https://open.spotify.com/embed/${m[1]}/${m[2]}?theme=0` : null;
}

/** Nom lisible d'une plateforme d'écoute, pour le bouton. */
export function nomPlateforme(lien: string): string {
  const plateformes: [RegExp, string][] = [
    [/spotify\./, "Spotify"],
    [/deezer\./, "Deezer"],
    [/soundcloud\./, "SoundCloud"],
    [/music\.apple\./, "Apple Music"],
    [/bandcamp\./, "Bandcamp"],
    [/youtube\.|youtu\.be/, "YouTube"],
  ];
  return plateformes.find(([r]) => r.test(lien))?.[1] ?? "Écouter";
}

/**
 * Version allégée d'une photo de /medias/ (fabriquée à chaque construction du
 * site par outils/vignettes.mjs : largeurs 480, 720, 960 et 1600 px). Les autres
 * images (logos des partenaires, visuels de la graphiste) sont rendues telles quelles.
 */
export type LargeurVignette = 480 | 720 | 960 | 1600;

export function vignette(src: string, largeur: LargeurVignette = 960): string {
  if (!/^\/medias\/(?!partenaires\/).+\.(webp|jpe?g|png)$/i.test(src)) return src;
  return src.replace(/\.(webp|jpe?g|png)$/i, `-${largeur}.webp`);
}

/** Liste srcset des versions allégées (le navigateur choisit la plus petite suffisante). */
export function srcsetPhoto(src: string, largeurs: LargeurVignette[] = [480, 720, 960]): string | undefined {
  if (vignette(src) === src) return undefined;
  return largeurs.map((l) => `${vignette(src, l)} ${l}w`).join(", ");
}
