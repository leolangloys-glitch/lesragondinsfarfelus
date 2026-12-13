# La batterie de vérifications

Elle teste tout le site construit, comme un visiteur : chaque page, chaque
bouton, les formulaires, le miroir, le cabinet, le tour de cartes en boucle,
le référencement et Lighthouse. À relancer après chaque gros changement.

```bash
npm run build
node outils/verifier/tout.mjs
```

Options utiles :

- `--seulement=pages,clics` : quelques parties seulement (pages, clics,
  formulaires, miroir, cabinet, tour, referencement, lighthouse) ;
- `--sans=lighthouse` : tout sauf Lighthouse (la partie la plus longue) ;
- `--pages=/infos/,/programmation/` : seulement ces pages (adresses du plan du site, avec la barre finale), par exemple pour remesurer Lighthouse après une retouche ;
- `--parties=510` : nombre de parties du tour de cartes (510 par défaut) ;
- `--passages=3` : mesures Lighthouse par page et par appareil (médiane) ;
- `--port=4451` : port du petit serveur (sinon un port libre) ;
- `--rapport=chemin.md` : où écrire le rapport (par défaut
  `verifier-rapport.md` à la racine, ignoré par git).

Elle a besoin de Playwright et de Chromium (déjà installés dans les sessions
Claude Code). axe-core et Lighthouse 12.8.2 sont téléchargés par npm au
premier lancement s'ils manquent (rien n'est ajouté à `package.json`).

Rien ne sort : toutes les requêtes vers l'extérieur sont interceptées (le
formulaire Brevo n'est jamais envoyé, les e-mails des formulaires ne partent
pas : on lit seulement le lien `mailto:` préparé). Seule la partie « clics »
vérifie que les liens externes répondent (simple requête, sans données).

| Fichier | Ce qu'il vérifie |
| --- | --- |
| `pages.mjs` | chaque page à 390, 768 et 1280 px, en mode normal, « réduire les animations » et « contraste renforcé » : aucune erreur, aucune violation de la politique de sécurité, aucun 4xx/5xx, pas de défilement horizontal, axe (WCAG 2.2 AA + bonnes pratiques) |
| `clics.mjs` | liens internes et ancres, liens externes, tous les boutons visibles, menu, FAQ, visionneuse, vidéo au clic, réglages d'affichage, compte à rebours |
| `formulaires.mjs` | bénévoles, partenaires, presse (erreurs, e-mail préparé, copie) et newsletter (succès, erreur, adresse invalide) |
| `miroir.mjs` | les 9 cas d'arrivée sur l'accueil (dont les robots des moteurs) |
| `cabinet.mjs`, `sons.mjs` | le cabinet de bout en bout, les rideaux, le partage, les sons |
| `tour.mjs` | le tour de cartes en boucle, avec un doigt simulé, et la preuve de tous les chemins possibles |
| `referencement.mjs` | titres, descriptions, h1, images, canoniques, plan du site, robots.txt, llms.txt, versions Markdown, RSS, données structurées, FAQ, espaces autour des liens |
| `lighthouse.mjs` | Lighthouse téléphone et ordinateur sur toutes les pages, avec la cause de chaque note sous 100 |
