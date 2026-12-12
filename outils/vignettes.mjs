// Intégration Astro « vignettes » : versions allégées des photos de public/medias/.
//
// Les photos (envoyées par l'équipe ou par l'administration) font jusqu'à
// 2000 px de large, mais s'affichent souvent en petit (photothèque, cartes).
// À chaque construction du site, on fabrique pour chacune trois versions WebP
// plus légères, à côté de l'originale :
//   /medias/souvenirs/photo.webp  ->  photo-480.webp, photo-720.webp, photo-960.webp, photo-1600.webp
// (720 depuis le 12/12/2026 : la bonne taille pour une photo de 300 à 380 px
// sur un téléphone ; avant, il prenait la 960, souvent deux fois plus lourde)
// Les pages les proposent au navigateur (srcset), qui prend la plus petite
// suffisante ; la photo originale reste pour l'agrandissement (visionneuse).
// En développement (npm run dev), les versions sont fabriquées à la demande.
// Les logos des partenaires (déjà petits) ne sont pas concernés.
import { existsSync } from "node:fs";
import { readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

export const LARGEURS = [480, 720, 960, 1600];
const EXTENSIONS = [".webp", ".jpg", ".jpeg", ".png"];
const VARIANTE = /-(480|720|960|1600)\.webp$/;
const QUALITE = 72;

const fabriquer = (source, largeur) =>
  sharp(source).rotate().resize({ width: largeur, withoutEnlargement: true }).webp({ quality: QUALITE });

async function* images(dossier) {
  for (const entree of await readdir(dossier, { withFileTypes: true })) {
    const chemin = path.join(dossier, entree.name);
    if (entree.isDirectory()) {
      if (entree.name !== "partenaires") yield* images(chemin);
    } else if (EXTENSIONS.includes(path.extname(entree.name).toLowerCase()) && !VARIANTE.test(entree.name)) {
      yield chemin;
    }
  }
}

export default function vignettes() {
  let dossierPublic = "";
  return {
    name: "vignettes",
    hooks: {
      "astro:config:done": ({ config }) => {
        dossierPublic = fileURLToPath(config.publicDir);
      },
      // npm run dev : fabrique la version demandée à la volée
      "astro:server:setup": ({ server }) => {
        server.middlewares.use(async (req, res, next) => {
          const chemin = decodeURIComponent((req.url ?? "").split("?")[0]);
          const m = chemin.match(/^(\/medias\/(?!partenaires\/).+)-(480|720|960|1600)\.webp$/);
          if (!m) return next();
          const base = path.join(dossierPublic, m[1]);
          const source = EXTENSIONS.map((e) => base + e).find((f) => existsSync(f));
          if (!source) return next();
          try {
            const tampon = await fabriquer(source, Number(m[2])).toBuffer();
            res.setHeader("Content-Type", "image/webp");
            res.end(tampon);
          } catch (e) {
            next(e);
          }
        });
      },
      // npm run build : toutes les versions, dans dist/medias/
      "astro:build:done": async ({ dir, logger }) => {
        const medias = path.join(fileURLToPath(dir), "medias");
        if (!existsSync(medias)) return;
        let n = 0;
        for await (const source of images(medias)) {
          const sansExtension = source.slice(0, -path.extname(source).length);
          for (const largeur of LARGEURS) {
            const cible = `${sansExtension}-${largeur}.webp`;
            if (existsSync(cible)) continue;
            await fabriquer(source, largeur).toFile(cible);
            n++;
          }
        }
        logger.info(`${n} versions allégées des photos fabriquées`);
      },
    },
  };
}
