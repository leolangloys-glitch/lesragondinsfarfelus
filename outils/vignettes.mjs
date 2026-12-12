// Intégration Astro « vignettes » : versions allégées des photos de public/medias/.
//
// Les photos (envoyées par l'équipe ou par l'administration) font jusqu'à
// 2000 px de large, mais s'affichent souvent en petit (photothèque, cartes).
// À chaque construction du site, on fabrique pour chacune des versions plus
// légères, à côté de l'originale, en WebP et en AVIF :
//   /medias/souvenirs/photo.webp  ->  photo-480.webp … photo-1600.webp
//                                     photo-480.avif … photo-1600.avif
// (720 depuis le 12/12/2026 : la bonne taille pour une photo de 300 à 380 px
// sur un téléphone ; avant, il prenait la 960, souvent deux fois plus lourde.
// AVIF depuis le 12/12/2026 : à l'œil, la même photo, 30 à 50 % plus légère ;
// les navigateurs qui ne le lisent pas prennent le WebP, voir Photo.astro.)
// Les pages les proposent au navigateur (srcset), qui prend la plus petite
// suffisante ; la photo originale reste pour l'agrandissement (visionneuse).
// Les versions déjà fabriquées sont gardées dans node_modules/.cache/vignettes
// (repérées par le contenu de la photo) : seules les nouvelles photos coûtent
// du temps (l'AVIF est lent à fabriquer, une à cinq secondes par version).
// En développement (npm run dev), les versions sont fabriquées à la demande.
// Les logos des partenaires (déjà petits) ne sont pas concernés.
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { copyFile, mkdir, readdir, readFile, rename } from "node:fs/promises";
import { availableParallelism } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

export const LARGEURS = [480, 720, 960, 1600];
export const FORMATS = ["webp", "avif"];
const EXTENSIONS = [".webp", ".jpg", ".jpeg", ".png"];
const VARIANTE = /-(480|720|960|1600)\.(webp|avif)$/;
// Réglages choisis en comparant les photos côte à côte (12/12/2026)
const REGLAGES = { webp: { quality: 72 }, avif: { quality: 50, effort: 3 } };
// Changer ce numéro quand les réglages changent : le cache repart de zéro
const VERSION_CACHE = "1";
const CACHE = path.join(process.cwd(), "node_modules", ".cache", "vignettes");

const fabriquer = (source, largeur, format = "webp") =>
  sharp(source).rotate().resize({ width: largeur, withoutEnlargement: true })[format](REGLAGES[format]);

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
          const m = chemin.match(/^(\/medias\/(?!partenaires\/).+)-(480|720|960|1600)\.(webp|avif)$/);
          if (!m) return next();
          const base = path.join(dossierPublic, m[1]);
          const source = EXTENSIONS.map((e) => base + e).find((f) => existsSync(f));
          if (!source) return next();
          try {
            const tampon = await fabriquer(source, Number(m[2]), m[3]).toBuffer();
            res.setHeader("Content-Type", `image/${m[3]}`);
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
        await mkdir(CACHE, { recursive: true });
        const travaux = [];
        for await (const source of images(medias)) {
          const sansExtension = source.slice(0, -path.extname(source).length);
          const empreinte = createHash("sha1")
            .update(VERSION_CACHE)
            .update(await readFile(source))
            .digest("hex");
          for (const format of FORMATS) {
            for (const largeur of LARGEURS) {
              const cible = `${sansExtension}-${largeur}.${format}`;
              if (!existsSync(cible)) travaux.push({ source, largeur, format, cible, cache: path.join(CACHE, `${empreinte}-${largeur}.${format}`) });
            }
          }
        }
        // Plusieurs photos à la fois (une par cœur du processeur, quatre au plus)
        let suivant = 0;
        let fabriquees = 0;
        const ouvrier = async () => {
          while (suivant < travaux.length) {
            const t = travaux[suivant++];
            if (!existsSync(t.cache)) {
              // fichier provisoire puis renommage : jamais de version à moitié écrite dans le cache
              const provisoire = `${t.cache}.${process.pid}-${suivant}.tmp`;
              await fabriquer(t.source, t.largeur, t.format).toFile(provisoire);
              await rename(provisoire, t.cache);
              fabriquees++;
            }
            await copyFile(t.cache, t.cible);
          }
        };
        await Promise.all(Array.from({ length: Math.min(4, availableParallelism()) }, ouvrier));
        logger.info(`${travaux.length} versions allégées des photos (${fabriquees} fabriquées, les autres reprises du cache)`);
      },
    },
  };
}
