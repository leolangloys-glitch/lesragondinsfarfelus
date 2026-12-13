// Petit serveur statique qui compresse (gzip), comme GitHub Pages : pages en
// « /dossier/ », redirection 301 sans barre finale, 404.html avec le code 404.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const TYPES = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8", ".json": "application/json", ".svg": "image/svg+xml", ".webp": "image/webp",
  ".avif": "image/avif", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".gif": "image/gif",
  ".ico": "image/x-icon", ".woff2": "font/woff2", ".woff": "font/woff", ".txt": "text/plain; charset=utf-8",
  ".md": "text/markdown; charset=utf-8", ".xml": "application/xml; charset=utf-8", ".webmanifest": "application/manifest+json",
  ".mp4": "video/mp4", ".webm": "video/webm", ".mp3": "audio/mpeg", ".yml": "text/yaml; charset=utf-8", ".pdf": "application/pdf",
};
const COMPRESSIBLES = new Set([".html", ".css", ".js", ".mjs", ".json", ".svg", ".txt", ".md", ".xml", ".webmanifest", ".yml"]);

/** Démarre le serveur ; renvoie { base, fermer() }. port 0 = un port libre au hasard. */
export function demarrerServeur(dossier, port = 0) {
  const racine = path.resolve(dossier);
  const envoyer = (req, res, code, fichier) => {
    const ext = path.extname(fichier).toLowerCase();
    let corps = fs.readFileSync(fichier);
    const entetes = { "content-type": TYPES[ext] || "application/octet-stream", "cache-control": "max-age=600" };
    if (COMPRESSIBLES.has(ext) && /gzip/.test(req.headers["accept-encoding"] || "")) {
      corps = zlib.gzipSync(corps, { level: 6 });
      entetes["content-encoding"] = "gzip";
    }
    res.writeHead(code, entetes);
    res.end(req.method === "HEAD" ? undefined : corps);
  };
  const serveur = http.createServer((req, res) => {
    let url;
    try {
      url = decodeURIComponent(new URL(req.url, "http://x").pathname);
    } catch {
      res.writeHead(400);
      return res.end();
    }
    let fichier = path.join(racine, url);
    if (!fichier.startsWith(racine)) {
      res.writeHead(403);
      return res.end();
    }
    try {
      if (fs.statSync(fichier).isDirectory()) {
        if (!url.endsWith("/")) {
          res.writeHead(301, { location: url + "/" });
          return res.end();
        }
        fichier = path.join(fichier, "index.html");
      }
      if (!fs.existsSync(fichier)) throw new Error("absent");
      envoyer(req, res, 200, fichier);
    } catch {
      const page404 = path.join(racine, "404.html");
      if (fs.existsSync(page404)) envoyer(req, res, 404, page404);
      else {
        res.writeHead(404, { "content-type": "text/plain" });
        res.end("404");
      }
    }
  });
  return new Promise((ok, ko) => {
    serveur.once("error", ko);
    serveur.listen(port, "127.0.0.1", () => {
      const { port: p } = serveur.address();
      ok({ base: `http://127.0.0.1:${p}`, port: p, fermer: () => new Promise((f) => serveur.close(() => f())) });
    });
  });
}
