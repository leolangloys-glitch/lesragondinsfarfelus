# Site du Festival des Ragondins Farfelus

Ce fichier est la mémoire du projet. Toute nouvelle décision doit y être notée,
pour que chaque session (quelle que soit la personne qui la lance) reparte des
mêmes informations.

## Le festival

- Festival de musique et de magie, édité et organisé par l'association
  **7 DE COEUR** (association déclarée, voir les mentions légales).
- Lieu : Domaine de Briquemault, 971 route de Briquemault, 45230
  Sainte-Geneviève-des-Bois (Loiret) (adresse relevée sur le site du domaine,
  `festival.lieu.rue` dans `site.ts`).
  Site du domaine : https://domainedebriquemault.com
- **Numérotation (Léo, 21/12/2026 : « mets 3e édition partout »)** : 2027 est
  la **3e édition** et 2026 (30 et 31 mai) la **2e**. La 1re a eu lieu avant
  2026 (date et contenu non donnés : ne rien inventer ; l'association
  7 DE COEUR organise le festival depuis 2026, année de sa création). Ne plus
  écrire que 2026 était la « première » édition ni que le festival est « né en
  2026 ». Wilout affiche aussi « Édition 3 ».
- 3e édition : **vendredi 28, samedi 29 et dimanche 30 mai 2027** (confirmé par
  l'équipe ; « été 2027 » sur le site du domaine est une erreur).
- **Plus au profit de Handi'Chiens** (novembre 2026). Une autre association est
  envisagée mais pas encore confirmée : **rien n'est publié à ce sujet** tant
  que l'équipe ne l'a pas validé (pas de section « solidarité » pour l'instant).
- Entrée gratuite pour les moins de 11 ans (info de l'édition 2026, à
  reconfirmer pour 2027).
- **Aucune information d'accessibilité du lieu (15/12/2026, Léo : « je
  préfère pas dire tout ça »)** : la section « Un monde ouvert à toutes et
  tous » d'Infos est supprimée, et partout (Infos, Billetterie, accueil,
  À propos, Venir, page Accessibilité, `llms.txt`) plus de gratuité pour les
  personnes en situation de handicap, de chiens d'assistance, de
  stationnement réservé, de cheminements ou sanitaires adaptés, ni de « besoin
  particulier ». Ne pas les remettre. **Chiens : non acceptés** (FAQ Infos et
  `llms.txt`, demande de Léo). Signalé à Léo : la loi (art. 88 de la loi du
  30 juillet 1987) oblige quand même les lieux ouverts au public à laisser
  entrer les chiens guides et d'assistance (amende en cas de refus).
  La page `/accessibilite/` (accessibilité **du site** : réglages
  d'affichage, déclaration) est gardée (choix de Léo, 15/12/2026).
- **Animations surprises** (15/12/2026, Léo) : « plein d'animations
  surprises » dans tout le domaine, les trois jours (Infos, « Ce qui vous
  attend dans le domaine » ; `llms.txt`).
- Mission : « vous faire vivre une expérience immersive où la musique
  rencontre l'illusion ».
- Univers : un monde mystérieux, onirique et hors du temps qui s'éveille une
  fois par an au cœur du Loiret. Croisement entre « surréalisme magique » et
  « grand spectacle pop rock électro ». Fusion nature, musique, illusion.

### Déroulé prévu pour 2027

- Deux plateaux : **musique** = DJ sets, pop, rock, électro (**pas de jazz**)
  et **magie** = magie fun (avec de l'humour), impressionnante et pleine de
  surprises, sur scène et en close-up (pas de
  « grands numéros d'illusion »).
- **Nombre d'artistes prévus (donné par l'équipe, novembre 2026)** : musique
  6 le vendredi, 13 le samedi, 5 le dimanche (24) — **des groupes autant que
  des artistes solo et des DJ** : toujours écrire « groupes, artistes et DJ »,
  jamais seulement « artistes musique » ; magie **revue par Léo le
  13/12/2026** (« beaucoup plus que 3 à 4 », « une dizaine » le samedi) :
  **6 à 8 le vendredi, une dizaine le samedi, 5 le dimanche**, écrit « une
  vingtaine de magiciens » au total (avant : 3 à 4, 5 à 6, 5, soit 13 à 15).
  Samedi = `magie: [10, 10]` + `environ: true` dans `programmation.astro`
  (« Une dizaine de magiciens », puis « Environ N » quand des magiciens sont
  publiés). Publiés sur Programmation
  (compteurs par jour + bloc « Encore à révéler » : une carte retournée par
  artiste attendu, en éventail, vertes pour la musique, roses pour la magie,
  les dernières en pointillés pour les fourchettes « 6 à 8 », dessinées en CSS
  (`.dos`, fonction `eventail`), à ajuster dans `programmation.astro`), accueil, données structurées et
  `llms.txt`. Bien expliquer les
  deux formes de magie : **sur scène** et **en close-up** (de tout près, au
  milieu du public).
- Vendredi : ouverture du camping, premiers concerts (et premiers tours de
  magie) en fin d'après-midi, puis DJ sets jusque tard dans la nuit.
- Samedi : magiciens sur scène et en close-up, concerts toute la journée,
  grande soirée avec les têtes d'affiche.
- Dimanche : journée des familles : de la musique **et** des spectacles de
  magie sur scène pour les enfants.
- Public : vendredi et samedi plutôt adulte ; dimanche ouvert aux familles et
  aux plus jeunes (pas « tout public »).
- Billetterie (**règles de Léo, 13/12/2026**) :
  - **pass 1 jour** (vendredi, samedi ou dimanche) : **sans camping** (« quand
    une personne reste un jour, elle ne peut pas dormir sur place ») ;
  - **pass 2 jours** : **vendredi + samedi** ou **samedi + dimanche** (pas
    vendredi + dimanche), **avec ou sans camping** ;
  - **pass 3 jours** : **avec ou sans camping** ;
  - **Camping (24/12/2026, Léo)** : on dit « avec ou sans camping » pour les
    pass 2 et 3 jours, plus jamais « gratuit » ni « compris » : sur Wilout,
    la version avec camping coûte un peu plus que sans. Donc jamais
    « camping gratuit », « offert », « compris », « inclus », « compris dans
    les pass », ni « camping sur place avec les pass 2 et 3 jours » (qui
    laisse croire que le camping vient avec le pass) ; écrire « Pass 2 et
    3 jours, avec ou sans camping » ou « pour dormir sur place, prenez un
    pass 2 ou 3 jours dans sa version avec camping, à choisir en
    réservant ». Là où les pass 2 et 3 jours sont en vente et pas encore le
    pass 1 jour : « Pass 1 jour : bientôt, sans camping ». Aucun prix du
    camping ni équipement promis. **Ne pas toucher** (autres sujets, déjà
    justes) : l'entrée gratuite des moins de 11 ans (12 ans sur la branche
    Wilout), « le camping ouvre le vendredi après-midi », les bénévoles qui
    « veillent sur le camping », « Le camping s'éveille ». « Avec » ou
    « sans » sert aussi à l'équipe pour savoir combien de personnes
    dormiront au camping (sur le site : « nous aide à préparer la bonne
    place pour chacun »). Sans répéter : sur la Billetterie, chaque carte
    de pass le dit deux fois au plus (sous-titre + une phrase), titre de la
    page « Billets 2027 : pass 1, 2 ou 3 jours » (le camping est dans la
    description, pour ne pas laisser croire que le pass 1 jour existe avec
    camping) ; `llms.txt` précise que la version avec camping a son propre
    tarif (sans prix). Appliqué
    partout le 24/12/2026 (Billetterie, accueil, Infos, Venir, Week-end,
    quiz du cabinet, données structurées, agenda, `llms.txt`) ; **la branche
    `claude/billetterie-wilout` (pas encore fusionnée) contient encore les
    mêmes phrases « camping gratuit » : à aligner avant sa fusion** ;
  - tarifs « à venir » (pas encore fixés). « Disponibles très prochainement ».
- **Billetterie Wilout prête, pas en ligne (19/12/2026)** : le site branché
  sur Wilout (boutons « Réserver » sans prix, pass pas encore vendus en
  « Bientôt en vente », entrée gratuite pour les **moins de 12 ans**) est sur
  la branche **`claude/billetterie-wilout`**, avec ses notes. Léo ouvre la
  vente **lundi 21/12/2026** : ne fusionner cette branche que sur sa demande
  (« pas la billetterie maintenant »), puis reporter ses notes ici. **Avant
  de la fusionner, l'aligner sur la décision camping du 24/12/2026** : elle
  dit encore « camping gratuit » (Billetterie, accueil, Infos, Venir,
  Week-end, quiz du cabinet, `site.ts`, `agenda.ts`, `llms.txt`, ses
  notes).
- Ton de la billetterie (demande de l'équipe) : donner envie à des
  **25-30 ans** sur **chacun des trois jours**, pas seulement le samedi ;
  **des surprises** annoncées chaque jour. Noms des jours : vendredi
  « L'éveil » (la soirée d'ouverture), samedi « La grande nuit » (la nuit des
  têtes d'affiche), dimanche **« Le grand final »** (entre amis ou en famille ;
  c'est toujours la journée des familles, avec les spectacles pour enfants).
- **Concours du meilleur costume** (demande de l'équipe, novembre 2026) : thème
  de la magie au sens large, ingéniosité et créativité, LED, paillettes,
  couleurs ; « les déguisements les plus créatifs seront choisis ». Section
  complète sur Programmation (`#concours`), une ligne sous les trois jours de
  l'accueil (« Venez déguisés ! », depuis le 13/12/2026), FAQ
  Infos, `llms.txt` (`src/components/ConcoursCostume.astro`). **À confirmer** :
  jour, déroulé, jury, récompenses (le site dit « annoncés très bientôt »).
- **Nouveauté 2027 (donnée par l'équipe, novembre 2026)** : le château fort
  sera illuminé, avec une **scène sur pilotis** (page Domaine, accueil,
  `llms.txt`).
- L'équipe va reprendre tous les textes du site.

**Aucun nom d'artiste n'est publié sur le site ni écrit dans ce dépôt tant
que l'équipe ne l'a pas confirmé.** Les listes de têtes d'affiche envisagées
sont des souhaits, pas une programmation.

## Direction artistique

La graphiste, **Cécilie Larroya**, travaille sur la nouvelle identité (piste n°1 en cours, piste
n°2 pas encore commencée). Tout ce qui suit est provisoire.

- Couleurs (relevées sur la piste n°1) : vert `#083D3D`, rose `#FFA0CB`,
  crème `#FFF6D8`, noir, et un doré en dégradé pour les touches « magie /
  premium ». Variables dans `src/styles/global.css`.
- Brief couleurs de l'équipe : garder vert + rose, aller vers des teintes
  riches et profondes « nuit de festival » (vert forêt/émeraude, rose néon /
  violet mystique, doré brillant en touche).
- Typographie : titre du festival en style « grimoire / cabaret chic »
  modernisé (c'est le logo) ; informations et noms d'artistes en typo
  contemporaine, épurée, très lisible.
- Polices provisoires du site : Fraunces (titres) et Outfit (texte),
  hébergées avec le site (pas de Google Fonts, pour le RGPD).
- Éléments graphiques de la piste n°1 : logo avec grain, cadre doré organique
  (portail), sol en damier, escalier, fond vert en dégradé radial avec grain.
- La mascotte ragondin est en refonte (majestueuse, charismatique,
  énigmatique). L'ancienne illustration faite par IA n'est plus utilisée.
- Ton : magique, onirique, premium, avec une pointe d'humour. Inspiration
  « monde merveilleux », sans copier un univers existant.
- **Règle de Léo (12/12/2026)** : « le titre, le logo, tout ce que la
  graphiste a fait, je ne veux pas que tu modifies. Mais tout le reste, tu
  peux modifier pour que ça fasse moins enfantin. » Ses éléments (logo, titre,
  miroir et cadre doré, damier, escalier, étoiles, grain, couleurs) : jamais
  redessinés, recolorés ni déformés ; on choisit seulement où et à quelle
  taille les placer.
- **Style des pages hors cabinet (12/12/2026)** : Léo les trouve « trop
  enfantin, pas assez festival haut de gamme » (référence de niveau :
  Tomorrowland, sans rien copier). Diagnostic : même modèle de section
  partout, pilules roses, étiquettes mignonnes, puces ✦, icônes dans des
  ronds, arches, Fraunces « livre de contes », petites photos, trop de texte.
  Maquette « nuit de festival haut de gamme » faite (accueil après le
  miroir, Programmation, Billetterie, en-tête, pied de page) sur la branche
  **`claude/proposition-style`** (aperçu séparé, page privée « Proposition de
  style »), puis la **v2** et la **v3** ci-dessous sur toutes les pages,
  **validée par Léo et mise en ligne le 13/12/2026** (« mets en ligne »,
  avec la typo d'avant). Le cabinet garde son style (Léo l'aime).
- **Style v2 « niveau Tomorrowland » (13/12/2026)** : une seule famille
  (Outfit), lueurs sur fond noir, pilules, carrousels. Léo l'a vu et a
  répondu : « rends-le plus beau, ça manque de vie, la typo je préfère celle
  d'avant, copie pas le site de Tomorrowland, fais ton propre style en
  prenant en compte toute la DA de notre festival », puis « fais un style qui
  plaît aux gens de 25-30 ans ». D'où la v3. Gardé de la v2 : carrousels
  (`Carrousel.astro`, photos demandées dès que le carrousel approche),
  cartes photo `.carte-photo`, petites étiquettes en capitales espacées,
  boutons en pilule à chevron, pas d'arches, d'étoiles ✦ ni d'icônes dans
  des ronds, barres masquées « Encore à révéler » (`.barre`).
- **Style v3 « Minuit au domaine » (13/12/2026, en ligne depuis le 13/12/2026)** : notre
  propre style, tiré de la DA (aucun site copié), sur **toutes les pages hors
  cabinet** (branche `claude/proposition-style`). Bloc à la fin de
  `src/styles/global.css` :
  - **Typo d'avant (13/12/2026, Léo : « j'aime pas trop la typo que tu as
    utilisée pour les titres… je préférais celle d'avant », ni les chiffres
    « 28 », ni l'italique, ni « Festival de musique et de magie »)** : retour
    à la typo du site en ligne. **Titres et chiffres en Fraunces grasse
    arrondie** (graisse 600, `"SOFT" 100, "WONK" 1`, sans espacement serré),
    partout hors cabinet ; **plus d'italique fine** : le mot mis en valeur
    (`.accent`) garde la police du titre, simplement en rose ; notes « à
    venir » (`.a-completer`) en Outfit dorée droite ; accueil : « Festival de
    musique et de magie » dans un fin cadre crème, **lieu | dates côte à
    côte en Outfit grasse capitale** (« 28-29-30 / MAI 2027 », comme
    l'affiche de la graphiste), genres en rose, compte à rebours en Outfit.
    Le logo ne change pas. La police « Fraunces Italique » ne sert plus
    qu'aux cartes du cabinet (`Carte.astro`, `carte.ts`). Ne pas revenir aux
    titres fins ni à l'italique sans demande de Léo. Vérifié : batterie
    complète 0 échec (un seul échec isolé du miroir, « eau lancée avant le
    premier mouvement », non reproduit en 5 passages), aucun texte en
    Fraunces fine ou italique hors cabinet (390 et 1280 px), haut de
    l'accueil complet de 320 px à 1280×720 ; Lighthouse téléphone accueil
    98, Programmation 99, Billetterie 99, Domaine 98, À propos 99,
    ordinateur 100 partout. Ce qui suit décrit la v3 avant ce changement ;
  - **Fraunces revient pour les titres** (h1, h2 en graisse 330, h3 en 400,
    `"SOFT" 0, "WONK" 0` : nette, allure magazine de soirée ; **remplacé
    le 13/12/2026 par la typo d'avant**, voir plus haut), un mot en
    **italique rose** (`<span class="accent">`, police « Fraunces
    Italique », retirée hors cabinet le 13/12/2026 ; fichier allégé
    `public/polices/fraunces-italique-300.woff2`, graisse 300 seule et
    lettres du français, 39 Ko au lieu de 79, refait par
    `python3 -I outils/police-italique.py`) ; textes, boutons et
    étiquettes en Outfit ; un petit filet doré devant chaque étiquette
    (`.surtitre::before`) ; plus de pilule rose pour les étiquettes des pass
    (« Le plus magique », « La soirée d'ouverture ») : un losange doré ;
  - **grands chiffres en Fraunces dorée** (dégradé `--or-degrade` en
    `background-clip: text` : dates, compteurs, taux, numéros des étapes),
    avec une règle `forced-colors` pour chacun (sinon invisibles en contraste
    élevé de Windows) ;
  - **la nuit verte de l'affiche** : fond `--nuit: #040b0a`, lueurs vertes,
    **violet mystique** (`rgba(61, 29, 99, …)`) et **rose néon** en dégradés
    radiaux ; **une seule nuit continue** d'une section à l'autre (chaque
    section fond vers `--nuit` en haut et en bas, `.section::before` ; les
    lueurs restent à l'intérieur des sections : **jamais de bordure ni de
    lueur coupée au bord d'une section**) ; un seul grain, celui de
    `body::before` (l'ancien `grain.svg` est supprimé) ;
  - **de la vie** : les **étoiles de la graphiste** (`ciel-etoiles.webp`,
    telles quelles) scintillent dans le haut de l'accueil, des pages
    intérieures (`EnTetePage.astro`), des cartes des jours et du panneau
    billetterie, et dans le pied de page (fixes) ; des **lumières qui
    dérivent** (`.ciel-nuit__lueur`) ; des **lucioles** dans le haut de
    l'accueil (`.lucioles`, inspiration envoyée par l'équipe) ; un **ruban
    de mots** qui défile sous le haut de l'accueil (`.defile`, décor
    `aria-hidden`) ; le ciel s'éloigne plus lentement au défilement ; les
    cartes s'élèvent et s'éclairent au survol, avec une **lumière qui suit
    la souris** (`scripts/lueur-souris.ts`, ordinateur seulement) ; les
    en-têtes de section et les cartes des grilles **glissent en place** au
    défilement (`animation-timeline: view()`, **sans transparence** : le
    texte garde son contraste) ; jamais dans un carrousel ;
  - accueil : « Ouverture du portail dans N jours » (date de Paris, une
    seule ligne, le texte change sans rien déplacer), **recalculé chaque
    minute et au retour sur l'onglet** (13/12/2026, Léo : « tous les jours,
    le nombre de jours se met à jour ») : une page restée ouverte passe au
    jour suivant à minuit. Vérifié : 166 jours le 13/12/2026, 11 dates × 3
    fuseaux (Paris, New York, Tokyo), heure d'été, veille, jours J, après,
    et minuit sans recharger (`compte.cjs`, notes de session) ; dates, accroche et
    lieu : voir « Typo d'avant » plus haut ; sous le miroir, le décor est à
    l'arrêt (Fraunces est chargée au premier geste, `auBonMoment`) ; le
    ruban n'est pas dessiné sous le miroir ;
  - **bouton « pause »** rond (`PauseAnimations.astro`) dans le haut de
    l'accueil et de chaque page intérieure : il arrête tout ce qui bouge
    (critère WCAG 2.2.2 « Pause, arrêt, masquage ») ; c'est le même réglage
    que « Réduire les animations » du pied de page (`choisir("mouvement")`),
    caché quand l'appareil le demande déjà ;
  - **fondu enchaîné entre les pages** (`@view-transition`, 0,4 s) avec
    l'en-tête qui reste immobile (`view-transition-name: entete`) ; sauté
    avec « réduire les animations » (événement `pagereveal`, Base.astro) ;
  - finitions : paragraphes sans mot orphelin (`text-wrap: pretty`), titres
    h3/h4 et étiquettes équilibrés (`text-wrap: balance`), **lignes de texte
    d'environ 75 signes** (`max-width: 52ch` : FAQ, pages de texte, notes,
    intros de section ; la police Outfit est étroite, 52ch ≈ 75 signes),
    texte sélectionné en rose, curseur des champs rose, barre de
    défilement sombre ;
  - **boutons toujours sur une ligne** de 320 à 1920 px (libellés courts :
    « Être prévenu » avec la fin lue par les lecteurs d'écran, `sr-only` ;
    sous 336 px, lettres un peu moins espacées) ; vérifié par `boutons.cjs`
    (notes de session) ;
  - **photothèques en rangées complètes** sur grand écran
    (`Phototheque.astro` choisit 3, 4 ou 5 colonnes selon le nombre de
    photos, ou met la 1re en grand) ; photos recadrées : `sizes` multiplié
    par le recadrage (sinon floues) ; logos partenaires sur fond ivoire
    (`mix-blend-mode: multiply`, ils sont découpés sur du blanc) ;
  - accueil, « Le lieu » sur téléphone : la photo en bandeau 4:3 au-dessus
    du texte (la source ne fait que 1000 px de large) ;
  - **tout mouvement s'arrête avec « réduire les animations »** (ruban
    immobile sur plusieurs lignes, pas de lucioles ni de lumière à la
    souris) ; en « contraste renforcé », lumières, lucioles et étoiles des
    cartes s'effacent ;
  - **relecture visuelle (13/12/2026, session de 8 h)** :
    - **jamais une carte seule sur sa ligne** : `.grille` choisit ses
      colonnes selon le nombre de cartes (2/4/6/8 → 2 colonnes dès 40rem,
      3 et 6 → 3 colonnes dès 56rem, 4 et 8 → 4 colonnes dès 64rem) ; même
      chose pour toute liste qui a la classe **`equilibre`** (avantages et
      étapes des Bénévoles, pass et « Dans tous les pass » de la
      Billetterie, lieux du week-end) ; logos partenaires : 3 par ligne sur
      téléphone, 6 dès 48rem, dernière ligne centrée ;
    - sections plus aérées (`clamp(3.75rem, 8vw, 6.5rem)`), contenu à
      1240 px sur les très grands écrans (≥ 100rem), barre de l'en-tête
      alignée sur le contenu ; **flou de l'en-tête** : écrire seulement
      `backdrop-filter` (avec `-webkit-backdrop-filter` à côté, le
      minifieur ne garde que la version préfixée, que Chrome ignore) ;
    - **en-têtes en photo de nuit** (`photo` + `cadrage` d'`EnTetePage`,
      rendue par `Photo.astro`, donc en AVIF) : Programmation, Billetterie,
      Édition 2026 (manoir aux projections orange), Bénévoles (cours
      illuminées), Partenaires (régie), Presse (forteresse de nuit), Infos
      (manoir aux projections bleues) ; jamais une photo déjà présente sur
      la même page ; Billetterie : « Voir les pass » et « Être prévenu »
      dans l'en-tête ;
    - **un ou deux mots en italique rose par page** (au lieu de 3 à 7 :
      l'effet s'use), là où le mot compte (« l'illusion », « miroir »,
      « tout près », « toutes et tous »…) ; grands titres à
      `letter-spacing: -0.02em` ;
    - **apostrophe typographique** (’) posée à la construction par
      `outils/typographie.mjs`, seulement dans le corps des pages du
      festival (texte et attributs lus : alt, aria-label, title…) ; le
      `<title>`, les balises de partage et les données structurées gardent
      l'apostrophe droite (comparées par Google et la batterie), et le
      cabinet aussi (ses scripts écrivent avec l'apostrophe droite) ;
    - pied de page : colonnes « Le festival / Nous rejoindre / Nous
      trouver », liens légaux sur une ligne à part (`liensLegaux` dans
      `site.ts`), étoiles de la graphiste répétées jusqu'en bas ;
    - en-tête du téléphone : pilule Billetterie plus fine (36 px, zone de
      toucher de 44 px par une marge invisible), cachée quand le menu est
      ouvert (le menu a sa grande Billetterie) ;
    - **jamais un séparateur seul en bout de ligne** (sommaire d'Infos,
      noms des artistes 2026) : le losange ou le point est posé *avant*
      chaque élément et celui du début de ligne tombe hors du cadre, qui le
      coupe (`overflow`) ;
    - Programmation : compteurs seulement quand des artistes sont publiés,
      cartes des plateaux alignées (sous-grille), liens du rappel 2026
      harmonisés ; Domaine : chiffres sur une ligne, « au-delà du
      festival » en liste sobre, trois liens de même largeur sur
      téléphone ; Billetterie : « Tarif à venir » en petite étiquette ;
      Presse : toute la carte d'un article est cliquable ; aftermovie pas
      encore publié : un bandeau au lieu d'un grand cadre vide ; « à
      compléter » (`.a-completer`) en petite note dorée ;
      newsletters : une enveloppe scellée « La première lettre arrive très
      bientôt » ; 404 : « Cette page s'est égarée dans le monde des
      Ragondins » ;
    - Domaine : l'histoire en deux colonnes sur ordinateur (texte et
      chiffres à gauche, grande photo des tours à droite), panorama fondu
      en haut et en bas ; menu du téléphone en Fraunces sur le ciel étoilé
      de la graphiste, liens qui montent l'un après l'autre (rien avec
      « réduire les animations », fond uni en « contraste renforcé ») ;
      accueil : pass en liste alignée, « Billetterie 2027 » ;
    - **mots composés jamais coupés** (`.insecable`, posé par
      `typographie.mjs`) : 14 caractères au plus dans le texte, 12 dans les
      `h1`/`h2` (« au-delà » oui) ; les noms de lieux longs
      (Sainte-Geneviève-des-Bois, Châtillon-Coligny, Nogent-sur-Vernisson…,
      liste `COMMUNE`) seulement dans le texte, jamais dans un titre ; jamais
      dans un conteneur flex ou grid (les espaces autour disparaissent) :
      entourer le texte d'un `<span>`. Contrôle : aucun ne déborde de 320 à
      1280 px. `outils/polices-cabinet.mjs` lit
      aussi les contenus décoratifs écrits `"·" / ""`.
    - pages de texte long (Accessibilité, Confidentialité, Mentions
      légales) : sommaire « Sur cette page » (`TexteSommaire.astro`), en haut
      sur téléphone, fixe à droite sur ordinateur, partie en cours marquée
      (`aria-current`) ; chaque `h2` a un `id`. La Confidentialité dit tout
      ce que le navigateur garde (réglages, progression du cabinet, signe,
      dernière visite, copie hors ligne des pages) : **à mettre à jour à
      chaque nouvelle clé `ragondins-…`** ;
    - questions fréquentes sur ordinateur (≥ 64rem) : titre à gauche, qui
      reste en vue, questions à droite (règle de `global.css` sur
      `.contenu:has(> .titre-section + .faq)` : garder cette structure) ;
      Venir : l'Yonne et le Cher rejoignent la section Loiret (« Le Loiret
      et ses voisins », ancre `#yonne` gardée) ;
    - **deuxième relecture visuelle** : ordinaux en exposant (« 1ʳᵉ »,
      « XIXᵉ », posés par `typographie.mjs` dans le texte, jamais dans un
      conteneur flex) ; Programmation : jours en petits billets sur
      téléphone (jour en capitales, date en Fraunces : **refaire les
      morceaux de police** si on change les dates), « Sous vos yeux » aligné
      sur les chiffres ; accueil : « Le festival en bref » en deux colonnes
      et « L'expérience » titre à gauche, intro à droite sur ordinateur,
      boutons crème remplacés par des boutons roses (le bouton laiton du
      cabinet reste) ; en-têtes en photo sur très grand écran (≥ 80rem) :
      photo à droite, fondue vers le titre ; Infos : une seule note
      « Horaires dévoilés » sous la grille, contacts entièrement
      cliquables (en liste depuis la 3e relecture) ; Billetterie : une seule étiquette par pass (« Vendredi
      28 mai · La soirée d'ouverture », coupure seulement au « · ») ;
      « Prochaine révélation » sans date : un bandeau compact
      (`revelation--attente`) ; formulaires : cases, boutons radio et listes
      dessinés aux couleurs du site (retour aux contrôles du système en
      contraste élevé) ; Bénévoles : avantages sans numéros ; vidéo pas
      encore lancée : losange doré dans un cercle pointillé ; Roabee : photo
      bord à bord ; Domaine : panorama juste avant « Toute l'année », lieux en
      rangée qui défile sur téléphone (carte suivante visible) ;
    - **fiche artiste** (`artistes/[slug].astro`, jamais vue tant qu'aucune
      fiche n'est publiée ; testée avec des fiches d'essai jamais
      enregistrées) : en-tête de nuit étoilée, photo en affiche (5:4 sur
      téléphone, 4:5 sur ordinateur), **nom en Outfit** (la DA veut les noms
      d'artistes en typo contemporaine, comme les cartes de la
      Programmation), lignes Jour / Plateau / Horaire, présentation à gauche
      et vidéo + écoute à droite, « Aussi le samedi » en petites cartes,
      appel « Vivez-le en vrai » vers le pass du jour
      (`/billetterie/#pass-samedi` : chaque pass a son ancre, le pass 3 jours
      `#pass-3-jours`) ; Programmation : affiches en portrait, 4 par ligne
      sur ordinateur ; vidéo YouTube : la mention « hébergée par YouTube »
      passe sous le cadre (elle chevauchait le titre sur téléphone) ;
    - **newsletters** (vues en publiant les lettres le temps d'un essai) :
      page d'une lettre avec l'en-tête commun (`EnTetePage` : date, titre,
      chapô), couverture en AVIF, colonne de lecture, « Lettre précédente /
      suivante » et « Toutes les newsletters » ; archives : la dernière
      lettre en grand (image à gauche, texte à droite), les autres en
      cartes ; listes écrites dans l'administration (Markdown) : puces en
      or ;
    - **les annonces suivent les réglages** (vu en réglant un lien de
      billetterie et de recharge d'essai, jamais enregistrés) : lien de
      billetterie réglé → Billetterie « La billetterie est ouverte », « Tarif
      sur la billetterie », FAQ des prix et module à jour, accueil « Réserver
      mon pass » ; lien de recharge réglé → Cashless « La recharge en ligne
      est ouverte » ; un artiste publié → accueil « Les premiers artistes
      sont dévoilés » ; aftermovie en ligne → « Revivez-la en vidéo ».
      Restent à changer à la main : les notes « à compléter » d'Infos
      (tarif du camping…) ;
    - **troisième relecture visuelle (13/12/2026, 2e relecteur)** :
      **colonnes à filets** (`grille grille--filets`, global.css) au lieu de
      cartes encadrées pour les listes d'informations (Infos, Bénévoles,
      Partenaires, Venir, À propos, Presse, Week-end ; « Dans tous les
      pass » et avantages bénévoles sur le même modèle) : un filet en haut
      avec un petit trait doré, et sur ordinateur les titres et textes
      alignés d'une colonne à l'autre (`subgrid`) ; les cartes encadrées
      restent pour ce qui se clique. Pass du jour alignés aussi (`subgrid`,
      `.formule`) ; tant que la billetterie est fermée, leur appel est un
      lien « Être prévenu › » (un seul bouton rose : le pass 3 jours).
      Infos : contacts en **liste à filets** (`dl.contacts`, ligne entière
      cliquable). Accueil : ~~un seul logo à la fois~~ (**annulé le 13/12/2026** : Léo
      croyait à un bug, « on voit plus le header » ; logo et bouton
      Billetterie de l'en-tête **toujours visibles**, seule la barre reste
      transparente sur le ciel tant que le grand logo est à l'écran,
      `entete--sur-ciel`) ; boutons du haut
      empilés pleine largeur sur téléphone ; « Le Domaine de Briquemault » :
      photo nette à côté du texte sur ordinateur, au-dessus en fondu sur
      téléphone ; transition fondue au-dessus et au-dessous du cabinet.
      Menu du téléphone : fond plein, dates et lieu en bas. Domaine :
      en-tête en photo (forteresse de nuit), flèches et barre de progression
      sous la rangée de lieux (comme le carrousel 2026). Presse et
      Partenaires : les explications restent en vue à côté du long
      formulaire (≥ 64rem). Aftermovie pas encore en ligne : un simple cadre
      avec le titre et « bientôt », sans icône. Programmation : les deux
      plateaux l'un sous l'autre. **Proposés mais écartés** : logos des
      partenaires en gris (leurs couleurs sont celles de leur marque),
      vidéos des bénévoles recadrées (elles deviendraient floues), accueil
      raccourci en repliant « en bref » (contenu utile à Google et aux
      assistants) ; la ligne Instagram sous les boutons reste (demande de
      l'équipe). Logos partenaires : **une planche ivoire** (cases égales,
      logos dans leurs couleurs, `mix-blend-mode: multiply`) ;
    - **quatrième relecture visuelle (13/12/2026, 3e relecteur, téléphone)** :
      **le rose est réservé au billet** : sur une page, un seul bouton rose
      (le pass ou l'inscription) ; les autres appels sont en contour
      (`bouton--contour`) ou en **liens à filets** (`ul.liens-filets`,
      global.css : lignes en Fraunces avec un chevron doré, fins du Domaine
      et d'Édition 2026). En-têtes à photo sous 64rem : la photo forme un
      bandeau net en haut (≈ 58 % de la largeur), fondu vers la nuit, le
      titre dessous (avant : photo agrandie et floue derrière le texte) ;
      bouton pause des animations plus discret, en bas. Accueil : en haut de
      page, ~~ni logo ni bouton Billetterie dans l'en-tête~~ (annulé le
      13/12/2026, voir plus haut : ils restent visibles) ; les trois jours empilés sur téléphone
      (`carrousel--empile`) ; les pass de l'encart billetterie sont des
      liens vers leur ancre. Billetterie : sur téléphone, un **sommaire des
      pass** en 4 tuiles (`.pass-nav`, caché dès 48rem) ; **plus de « Tarif
      à venir » sur les cartes** (dit une fois dans l'intro et la FAQ ;
      « Tarif sur la billetterie » s'affiche quand elle ouvre ; le pass
      2 jours a l'ancre `#pass-2-jours`). Programmation : **une photo 2026
      par jour** (allée illuminée, concert de nuit, magicien en plein air,
      avec « Édition 2026 » dessus pour ne pas faire croire à 2027), jamais
      répétée sur la page ; « Encore à révéler » en 2 colonnes dès 40rem.
      Surtitres : le petit trait doré en retrait, les lignes suivantes
      alignées sous le texte. Vidéos des bénévoles : un petit bouton
      lecture/pause à nous au lieu des commandes du navigateur (commandes
      gardées sans JavaScript). Pied de page sur téléphone : sans le rappel
      des dates (déjà dans le bloc newsletter juste au-dessus). Infos :
      sommaire en 2 colonnes, adresses e-mail en Outfit. Aftermovie pas
      encore en ligne : bandeau bas (plus un grand cadre vide). **Écartés** :
      raccourcir les textes de vente des pass (écrits pour l'équipe),
      photos dans l'en-tête des pages pratiques, harmoniser « en bref » de
      la Presse ;
    - **cinquième relecture visuelle (13/12/2026, 4e relecteur, ordinateur
      et tablette, 768 à 1920 px)** : menu de l'accueil centré au-dessus du
      grand logo (en-tête en grille `1fr auto 1fr` dès 1100 px) ; focus
      clavier visible sur les cartes des jours ; carrousels de 3 cartes
      (`carrousel--trois`) sans carte coupée à 1024 ; sections moins hautes
      (`clamp(3.5rem, 6.5vw, 5.5rem)`) ; **plus de boîtes pour ce qui ne se
      clique pas** : étapes (Cashless, Bénévoles), « Deux plateaux » et
      « Encore à révéler » (Programmation), lieux du Domaine (photo puis
      texte, 2 puis 4 colonnes, jamais 3 + 3 + 2 ; la nouveauté 2027 garde
      son cadre), « Dans votre sac », taux du mécénat (`carte--filet`,
      global.css), fiche À propos, lieux et « Où dormir » du week-end
      (offices de tourisme sur une ligne sous les cartes), magie 2026 ;
      revue de presse en lignes pleine largeur (média, titre, date), type
      en petites capitales (plus de pilule) ; « Le festival en bref » de
      l'accueil sans cadre, « Pour qui » sur toute la largeur, mêmes
      étiquettes dorées que la fiche de la Presse ; rubans des pass sur deux
      lignes, trait doré au lieu du losange ; dates des jours de la
      Programmation avec le trait des surtitres ; titres des FAQ équilibrés ;
      lignes limitées à 62 caractères ; tableau des trajets aligné ; offres
      des partenaires alignées (sous-grille) ; grilles de 3 en 1 ou 3
      colonnes, de 4 en 2 ou 4 (jamais une carte seule) ; pass de l'accueil
      dans l'ordre 3, 2, 1 jour ; boutons d'affichage du pied de page plus
      légers ; bouton pause du haut de l'accueil au bas du premier écran
      dès 768 px (le haut dépasse 900 px : il était coupé ; sur téléphone
      il reste en bas de la section, sinon il recouvre les boutons). **Écartés** : retoucher la position des étoiles du pied de
      page (travail de la graphiste), le bouton laiton du cabinet sur
      l'accueil (style du cabinet, aimé de Léo), le parrain en arche et les
      noms en billets (Édition 2026), le grand cadre de l'aftermovie ;
      **en attente de l'équipe** : photos d'origine en haute définition
      (panorama et tour du Domaine, en-têtes, magicien du dimanche, logos
      des partenaires) ;
    - **sixième relecture visuelle (13/12/2026, 5e relecteur, 390 à
      1920 px)** : accueil : logo et bouton Billetterie de l'en-tête
      **effacés dès le HTML** (`Entete.astro`, classes posées sur `/`, le
      script ne fait que les rendre ; avant, ils apparaissaient 0,2 s puis
      s'effaçaient), le bouton de l'en-tête revient si les boutons du haut ne
      sont pas **entièrement** à l'écran ; en-tête **transparent** tant que le
      grand logo est visible ; sur ordinateur peu haut (1280 × 720,
      1366 × 768), logo du haut un peu plus petit (même dessin) pour que
      Billetterie et Programmation tiennent dans le premier écran ; titres
      des cartes musique / magie / nature alignés ; « Le festival en bref » :
      « Organisé par » seul sur la dernière ligne ; photo « Le lieu » sur
      toute la hauteur du texte (`sizes` 1000px : nette) ; « Retour sur
      2026 » en deux colonnes ; « Rejoindre l'aventure » compact sur
      tablette ; logos partenaires en plaques séparées (plus une grande dalle
      claire) ; « · » toujours en fin de ligne (newsletter, pied de page :
      un morceau par ligne sur téléphone) ; bouton pause des en-têtes de
      page en haut à droite sur téléphone ; plus de double filet au-dessus
      du sommaire (mentions, confidentialité, accessibilité) ; À propos :
      surtitres « L'essentiel » et « Ce qui compte pour nous », pseudo
      Instagram lu seulement ; cabinet : paragraphe des cartes décollé.
      **Laissé** : la photo des tours illuminées sert sur l'accueil, le
      Domaine (en-tête et carte) et la Presse (la plus parlante pour le lieu ;
      à revoir avec d'autres photos de nuit de l'équipe) ;
    - **relecture des textes (13/12/2026, agent relecteur)** : plus aucun
      horaire promis (« vous repartez au bout de la nuit », « Le dernier DJ
      set de la grande nuit » au lieu du lever du soleil) ; vendredi : « le
      portail et le camping ouvrent l'après-midi, premiers concerts et
      premiers tours de magie en fin d'après-midi » ; pas de DJ sets
      attribués à 2026 (non confirmés) ; trajets depuis Montargis et Gien
      « 10 à 25 minutes » ; train : Paris-Bercy (TER vers Nevers) et ligne R
      jusqu'à Montargis ; « coupe-vent » (pas une marque) ; FAQ du cabinet :
      tout ce que le navigateur garde, écrit en entier ; cinq questions de
      FAQ qui doublaient une autre page reformulées (**jamais deux fois la
      même question**) ; bloc « Prochaine révélation » : la newsletter avant
      Instagram quand elle est branchée. **À trancher par l'équipe** :
      gratuités 2027 (la FAQ Programmation dit « règle 2026, à
      reconfirmer », les autres pages l'affirment), photo du « Théâtre de
      Verdure » (des bâtiments au bord de l'eau, pas un amphithéâtre ?),
      cascade « naturelle » / « du Loing » à confirmer ;
  Les règles visent `:where(.site-festival)` (classe du `<body>` hors
  `/cabinet`), ou `:global(.site-festival)` dans les composants partagés ;
  le cabinet garde son style. Le minifieur fond `animation-timeline` dans le
  raccourci `animation` : toujours l'écrire dans une règle à part. Les
  morceaux de Fraunces du premier écran (`public/polices/premier-ecran/`)
  servent de nouveau : après un changement de titre, refaire
  `node outils/polices-cabinet.mjs`.

## Décisions prises

- **Site séparé** du site du domaine, avec une identité propre.
- **Liens dans les deux sens** : une page « Le lieu » renvoie vers le site du
  domaine ; le site du domaine garde une courte page festival qui renvoie ici.
- **Nom de domaine** : `lesragondinsfarfelus.com`, acheté chez OVH (avec la zone
  DNS, un MX Plan pour les e-mails, et un hébergement web OVH
  `lesragb.cluster129.hosting.ovh.net` qui ne sert pas : le site est sur GitHub
  Pages).
- **Hébergement** : GitHub Pages, domaine géré chez OVH.
- **Technique** : site statique avec Astro.
- **Billetterie** : outil externe intégré au site (nom exact à confirmer).

## Pages du site

Menu principal : Programmation · Le Domaine · Édition 2026 · Passage secret ·
Boutique · Infos · Cashless · Bénévoles · Partenaires + bouton Billetterie
(**« Passage secret » = le cabinet de curiosités, « Boutique » = sa vitrine
« Les trésors interdits » `/cabinet/boutique/`** : Léo, 19/12/2026,
« Curiosités » ne donnait pas envie de cliquer et « Jeux magiques » faisait
enfantin ; la boutique a son propre lien parce que c'est le mot que les gens
cherchent, et reste aussi la vitrine II du cabinet ; avant : « Curiosités »,
décembre 2026 ; tient encore sur une ligne à 1100 px (vérifié le 19/12/2026) ;
**le logo de la graphiste ne rétrécit jamais** (`.entete__logo { flex-shrink:
0 }`, 12/12/2026 : avec « Curiosités », le menu l'écrasait et le déformait
au-delà de 1100 px, jusqu'à 1,5 px de large à 1920 px ; menu resserré ;
contrôlé par la batterie de vérifications, « images déformées ») ;
Domaine et Édition 2026 ajoutés à
la demande de l'équipe, novembre 2026, qui ne les retrouvait pas ; menu burger
en dessous de 1100 px de large, sinon le menu ne tient pas sur une ligne ; sous
1100 px, un petit bouton Billetterie reste visible à côté du burger, décembre
2026). Pied de page : sous le logo, l'adresse exacte « Domaine de
Briquemault, 971 route de Briquemault, 45230 Sainte-Geneviève-des-Bois »
(Léo, 17/12/2026 ; chaque morceau reste entier sur sa ligne,
`.pied__adresse`) ; liens : Édition 2026, Les newsletters, Comment venir, Le
week-end dans le Loiret, Presse, À propos, Contact, Le Domaine de Briquemault
(rangé dans « Nous trouver »), Mentions légales, Confidentialité. Menus :
`src/data/site.ts`.

| Page | Fichier |
| --- | --- |
| Accueil : entrée par le miroir, puis le haut sur fond noir (titre, infos), **le teaser de l'annonce 2027** (`#teaser`, voir « Teaser de l'annonce des dates »), le festival en bref, trois arches musique / magie / nature **avec une photo chacune** (concert guitare 2026, magicien sur scène 2026, cascade du domaine : aucune n'est répétée ailleurs sur l'accueil), programme (chaque carte de jour mène à `/programmation/#vendredi`…), billetterie, retour 2026 (carte musique + magie + lien), le lieu. **Plus d'invitation au cabinet de curiosités** (14/12/2026, Léo : « je veux pas que tu mettes [le cabinet] sur la page d'accueil »). **Allégé le 13 et le 14/12/2026** (voir « Accueil plus court sur téléphone ») | `src/pages/index.astro` |
| Programmation (compte à rebours « Prochaine révélation », 3 jours, plateaux musique/magie : les artistes publiés, puis le bloc « Encore à révéler » de chaque jour) | `programmation.astro` |
| Une page par artiste (photo, texte, écoute, clip, liens), créée toute seule pour chaque fiche publiée | `artistes/[slug].astro` |
| Billetterie : « Pass 3 jours » et « Pass 2 jours » (vendredi + samedi ou samedi + dimanche), **avec ou sans camping** (jamais « gratuit » : la version avec camping coûte un peu plus, Léo, 24/12/2026), mis en avant côte à côte (13/12/2026, Léo : « tu as oublié le pass 2 jours »), puis pass vendredi / samedi / dimanche **sans camping** en arches (ambiance, accroche, chiffres du programme, « pour qui », bouton « Être prévenu » vers la newsletter tant que la billetterie n'est pas ouverte, « Réserver » ensuite), « Dans tous les pass », gratuités, module du prestataire, FAQ. Textes vendeurs (novembre 2026) : les 3 jours aussi désirables, surprises chaque jour, dimanche « Le grand final » ; pass 1, 2 et 3 jours confirmés, camping seulement avec les pass 2 et 3 jours, dans leur version avec camping, **tarifs à venir** | `billetterie.astro` |
| Cashless (étapes, recharge en ligne, FAQ) | `cashless.astro` |
| Infos pratiques (dates, accès, camping, sur place avec les animations surprises, FAQ, contact ; plus de section accessibilité depuis le 15/12/2026) | `infos.astro` |
| Venir au festival (temps de trajet, train, covoiturage, FAQ) | `venir.astro` |
| Le week-end dans le Loiret (décembre 2026, idée validée par l'équipe) : 8 lieux à voir de 5 à 50 min (Châtillon-Coligny, arboretum des Barres, écluses de Rogny, château de La Bussière, Montargis, Gien, pont-canal de Briare, Guédelon), où dormir (camping, chambres d'hôtes du domaine, offices de tourisme), idées de week-end, FAQ structurée + `ItemList` de `TouristAttraction`. Pas de photo des lieux (droits). **Temps de trajet estimés : à faire vérifier.** Liens depuis Venir, Infos (camping), pied de page, `llms.txt` | `week-end-loiret.astro` |
| Devenir bénévole (teaser du recrutement juste sous l'en-tête, avantages, aftermovie bénévoles, missions, formulaire) | `benevoles.astro` |
| Devenir partenaire (Club Ragondins Farfelus VIP, Mécénat, Sponsoring, « Rejoignez l'aventure » + formulaire) | `partenaires.astro` |
| Le Domaine de Briquemault | `domaine.astro` |
| Espace presse (accréditation + formulaire, « Ils parlent de nous », en bref, ressources) | `presse.astro` |
| Édition 2026 (« Vous avez été nombreux, merci encore ! », **la magie en 2026** juste après l'en-tête, aftermovie, photothèque, partenaires) | `edition-2026.astro` |
| Le cabinet de curiosités : la pièce (rideau de scène, six vitrines, tiroir secret) et six curiosités (voir « Le cabinet de curiosités ») | `cabinet/index.astro`, `cabinet/<curiosité>.astro` |
| Les newsletters (archives) ; chaque lettre a une page web et une version e-mail | `lettres/index.astro`, `lettres/[slug]/` |
| À propos : l'association 7 DE COEUR, l'histoire du festival, ses engagements, FAQ | `a-propos.astro` |
| Mentions légales, confidentialité, page 404 | `mentions-legales.astro`, `confidentialite.astro`, `404.astro` |

Billetterie, recharge cashless, formulaires externes, newsletter et réseaux
sociaux : leurs liens sont dans `src/data/reglages.json` (modifiable dans
l'administration, « Liens et contact ») et repris par `liensExternes`
(`src/data/site.ts`) ; les boutons s'activent tout seuls. Les éléments à
compléter sont marqués avec la classe `a-completer` (chercher `a-completer`
dans `src/`) : pour le visiteur, une petite étiquette dorée « ✦ … » avec une
formule positive (« Horaires dévoilés avec la programmation », « Navettes
depuis les gares : à l'étude »), jamais « à compléter ».

**Tant qu'un lien externe manque, pas de bouton grisé** (décembre 2026) :
- billetterie fermée : les boutons « Réserver » des pages (Domaine, Venir,
  Infos, Programmation, fiche artiste) deviennent « Voir les pass » vers
  `/billetterie/` ; sur la Billetterie, le module du prestataire
  (`ModuleExterne.astro`, prop `attente`) propose « Être prévenu de
  l'ouverture » (vers la newsletter) ; sans `attente`, une pastille
  « Ouverture prochaine » ;
- Édition 2026 : le bouton « L'aftermovie » n'apparaît qu'avec un lien ;
- Presse : les ressources (logo, photos, dossier) sont « Sur demande » par
  e-mail (objet déjà rempli).

## Le cabinet de curiosités (`/cabinet/`, décembre 2026)

- **Demande de l'équipe** : une expérience « de dingue », entièrement codée
  (plusieurs expériences de magie derrière une porte). Choix : un **cabinet de
  curiosités « de dessin animé, mais haut de gamme »** caché derrière le
  miroir, avec la boutique (« Les trésors interdits »), la légende et le quiz à partager (seul
  ou à plusieurs).
- **La pièce** (`src/pages/cabinet/index.astro`) : un **rideau de scène qui
  s'ouvre tout seul** à chaque arrivée dans le cabinet (menu, accueil, lien,
  rechargement ; Léo, 11/12/2026 : « je trouvais ça sympa » ; tout seul et
  façon spectacle depuis le 14/12/2026), sauf au retour d'une curiosité ou
  avec le bouton retour, et pas avec « réduire les animations », mur
  damassé, appliques, poussière d'or, meuble laqué vert à fronton (hublot
  avec les étoiles de la graphiste), six vitrines en arche (objets en SVG
  animés, `src/components/cabinet/objets/`), sol en damier, compteur
  « X sur 6 curiosités découvertes » (retenu dans le navigateur seulement,
  `localStorage`), **tiroir secret** ouvert à 6/6 : fond d'écran à télécharger
  (1080×1920, logo + dates). Texte et FAQ pour Google sous le meuble.
- **Les six curiosités** (données `src/data/cabinet.ts`, gabarit commun
  `src/layouts/Curiosite.astro`, matières communes `src/styles/cabinet.css`,
  outils `src/scripts/cabinet.ts`), **dans cet ordre** (18/12/2026, Léo :
  « la boutique plus mise en avant, à la place de la prédiction scellée ») :
  I platine (vrais instruments), II **« Les trésors interdits »**, la
  boutique (nouveau nom pour donner envie de cliquer, avant « La boutique
  enchantée » ; adresse inchangée `/cabinet/boutique/` ; objets **sous le
  voile**, **aucun prix ni achat** : « Être prévenu de l'ouverture »),
  III miroir de poche (quiz « Quel festivalier es-tu ? », seul ou entre
  amis, image story à partager), IV boule de cristal (l'horoscope du jour),
  V grimoire (la légende, conte provisoire **à relire par l'équipe**),
  VI tour de cartes « La prédiction scellée ». L'ordre vient du tableau
  `curiosites` (`src/data/cabinet.ts`) : meuble, « Vitrine suivante »,
  données et `llms.txt` suivent ; l'image de partage
  `public/partage/cabinet-boutique.jpg` a été refaite avec le nouveau nom
  (le 11/12/2026 : platine, tour de cartes, miroir, boule, grimoire,
  boutique). Chaque page : scène interactive, **un seul court paragraphe** +
  4 questions de FAQ structurée, autres vitrines, appel « La vraie magie,
  c'est en vrai » (billetterie, programmation). Fondu enchaîné entre la pièce
  et les pages (View Transitions). **Pas de dessin de ragondin** tant que la
  mascotte est en refonte. Ne jamais révéler le secret des tours.
- Détails :
  - **tour de cartes « La prédiction scellée »** (11/12/2026,
    `/cabinet/tour-de-cartes/`, vitrine VI depuis le 18/12/2026) : remplace le jeu des gobelets,
    que Léo trouvait « un peu nul ». Adapté, à sa demande, d'une expérience
    de mentalisme en ligne (code et dessin à nous). **Son auteur n'est cité
    nulle part, ni sur le site ni dans le dépôt** (12/12/2026, Léo : « j'ai
    son accord pour ne pas le citer ») : pas de crédit, de FAQ, de données
    structurées ni de commentaire ; ne pas en remettre. 16 cartes, une
    enveloppe scellée
    dès le départ ; on pose le doigt sur une carte, on se promène, les
    cartes s'envolent en quatre vagues, la dernière brille, l'enveloppe
    s'ouvre. 1re partie = **le 7 de cœur** (clin d'œil à l'association
    7 DE COEUR), retenue dans le navigateur (`ragondins-tour-de-cartes`),
    puis nouvelle donne et nouvelle prédiction. La page ne lit jamais le
    doigt (aucun écouteur sur les cartes ; on avance avec le bouton, ou
    Entrée/Espace/→ à la souris). Méthode : 4 déroulés × 8 orientations dans
    `src/data/tour-de-cartes.ts`, **prouvée par un test exhaustif**
    (258,7 millions de chemins, 0 erreur ; script dans les notes de session) :
    pour changer un déroulé, refaire la preuve. **Ne jamais expliquer le
    secret.** Cartes dessinées en code (`faceCarte`, `DOS_CARTE`) : carton
    crème, encres vert, rose et or, rose légèrement décalé comme à
    l'impression, trame sur les as ; grain `public/cabinet/cartes/grain.webp`.
    Taille des cartes selon la hauteur de l'écran (cartes, consigne et bouton
    tiennent sur un téléphone). Pendant l'ouverture de l'enveloppe, le bouton
    **garde sa place, invisible et inactif** (`tc__bouton--reserve`), jusqu'au
    bilan (12/12/2026 : la page réagit dès que le doigt se lève ; si le
    bouton disparaissait, « Retour au cabinet » remontait sous le doigt et un
    second appui faisait quitter le jeu, vu 5 fois en 77 parties sur tablette
    par la batterie). Et le « click » que le navigateur envoie après un
    toucher du bouton est **annulé** (`touchend` + `preventDefault`) : la
    page a déjà agi au lever du doigt, et ce clic tombait parfois sur le lien
    venu sous le doigt (« Vitrine suivante »). Preuve : 360 parties, dont 100
    sur tablette en temps accéléré, sans échec (avant : 6 sur 77).
    Lighthouse téléphone 99. **« Recommencer » pendant que des cartes
    s'envolent (13/12/2026)** : le retrait s'arrête (`retirer(vague,
    encore)`) ; avant, une seconde après, des cartes de la partie
    recommencée s'envolaient toutes seules. La batterie le vérifie (aucune
    place vide 2,5 s après « Recommencer ») et, si un bouton est déclaré
    « instable », relève sur 20 images sa position, le défilement et la
    hauteur de la page. Même genre de défaut corrigé dans le quiz :
    « Question précédente » est sans effet pendant le court délai qui suit
    un choix (la page reculait, puis repartait seule en avant) ;
  - **boule de cristal = l'horoscope du jour de la voyante** (10/12/2026,
    Léo : « c'est la même chose que le miroir », « plutôt lire l'avenir en
    mode horoscope ») : on choisit son signe (12 boutons) ou on donne jour et
    mois de naissance (sans l'année, rien n'est envoyé) ; la boule se
    trouble, le symbole apparaît, puis : rencontres, musique, magie (une
    phrase et 3 à 5 étoiles), conseil, porte-bonheur, nombre fétiche, « Votre
    avenir au festival » et « J-xxx ». **Signes plus festival et plus positifs
    (11/12/2026, demande de Léo)** : rubriques **Rencontres** (amis, bande,
    voisins de camping, amour), **Musique** (concerts, DJ sets, danse ; les
    styles se mélangent les trois jours, jamais un style lié à un jour) et
    **Magie** (close-up, scène, surprises, chance), notées **de 3 à 5 étoiles
    seulement** (5 pendant le festival, au moins 14 phrases à 5 étoiles par
    rubrique) ; toutes les phrases, conseils, porte-bonheur (objets du
    festival), prédictions et traits des 12 signes réécrits, tous liés au
    festival et positifs. Vérification : `verifier.mts` (notes de session :
    400 jours × 12 signes, répétitions, notes, mots interdits). Données et
    calcul : `src/data/horoscope.ts`
    (40 à 44 phrases par rubrique ; même signe + même jour = même horoscope,
    il change à minuit, heure de Paris ; une phrase ne revient pas avant
    39 jours ; la veille « C'est demain ! », les 3 jours du festival : textes
    de L'éveil, La grande nuit, Le grand final, 5 étoiles ; après :
    « Rendez-vous en 2028 »). Règles : vouvoiement sans adjectif accordé,
    jamais d'alcool, de santé ni d'argent, aucun fait non confirmé. **Textes
    à relire par l'équipe.** Partage : `?signe=<id>` (n'écrase pas le signe
    du visiteur) + image story ; signe gardé dans le navigateur
    (`ragondins-signe`, « Bon retour, Lion. ») ; ancien `?ragondin=` → accueil.
    Données structurées `CreativeWork` (pas `WebApplication`, qui exige des
    notes d'utilisateurs). Poussière d'or limitée à la boule et aux grands
    écrans (vitesse). `ragondins.ts` et `EmblemeRagondin.astro` supprimés ;
  - **platine (10/12/2026, Léo : « vraie musique »)** : vrais instruments
    enregistrés, sous licences libres : batterie Virtuosity Drums, basse
    Growlybass et guitare Emilyguitar (Karoryfer), boîte à rythmes FreePats
    (CC0), piano Salamander Grand Piano V3 d'Alexander Holm (**CC BY 3.0 :
    crédit obligatoire**, sous la platine et dans les mentions légales). Six
    « planches » MP3 (1,3 Mo) dans `public/sons/platine/` avec
    `LICENCES.txt`, chargées **seulement au premier lancement de la musique**
    (« Accordage des instruments… »), synthèse en secours (échec ou plus de
    7 s). Pas de banque GPL, NC ou BY-SA. Planches fabriquées par `prepare.py`
    (notes de session, pas dans le dépôt) : en les refaisant, garder la marque
    de synchronisation et les positions de `PLANCHES` dans
    `cabinet-platine.ts` ;
  - **platine** : 6 pistes × 16 pas, motif partagé dans l'adresse `#m=…` ;
    rock (guitares saturées, basse, batterie, écho de salle) et pop (guitare
    claire, piano, basse, batterie douce, claps) en vrais instruments
    synthétisés, électro en synthé ; pop au démarrage ; noms des pistes selon
    le style ; grille d'accords sur 4 mesures ;
  - **platine : styles sans jours (11/12/2026, Léo : « les gens vont penser
    que c'est que électro, que rock et que pop, alors qu'on va faire un mix
    des trois les 3 jours »)** : les boutons disent seulement « Électro /
    Boîte à rythmes et synthé », « Rock / Guitares saturées », « Pop /
    Piano, guitare et voix » (plus aucun jour), avec dessous « Au festival,
    pas besoin de choisir : électro, rock, pop et DJ sets se mélangent les
    trois jours » (aussi dans la FAQ). **Ne jamais associer un style à un
    jour** (le Rockeur du quiz est passé à « Les trois jours ») ; sons
    gardés à l'identique ;
  - **platine : voix dans la pop** (11/12/2026, demande de Léo) : 7e piste
    « Voix » (seulement en pop, cachée ailleurs), une chanteuse en « ah »
    accordée note à note (`public/sons/platine/voix.mp3`, Freesound 442571
    « Singing Scale - A Major » de mooncubedesign, **CC0**, `LICENCES.txt`,
    crédit sous la platine et dans les mentions légales) ; motifs à 28
    chiffres dans l'adresse (les anciens liens à 24 restent valables) ;
  - **platine en story (23/12/2026, idée de la sœur de Léo : « que ça
    devienne viral »)** : bouton « Partager en story » (image 1080×1920 :
    la grille allumée aux couleurs des pistes, style, tempo, « Vous pensez
    faire mieux ? », « taguez @lesragondinsfarfelus » ; `platine-story.ts`,
    chargé au premier partage) + « Envoyer le lien ». Base du futur
    **Grand Prix de la platine** (participations en story, finalistes,
    vote du public sur Instagram) : **lots, dates et règlement à décider
    par l'équipe** ; jamais de « consos » (pas d'alcool dans la
    communication) ;
  - **tour de cartes et grimoire en story (23/12/2026, même demande)** :
    « Défier un ami » au bilan du tour partage maintenant une image
    (`tour-story.ts` : la carte prédite **floutée sous un sceau « ? »**,
    « Le cabinet m'a eu. », « Saurez-vous le piéger ? » ; **jamais la
    méthode**, et **jamais la carte nommée ni lisible**, Léo, 23/12/2026 :
    la 1re partie donne toujours le 7 de cœur, des stories toutes
    identiques trahiraient le tour) avec le lien
    `?defi=1` ; **pas de 3e bouton au bilan** (il renvoyait « Rejouer » à la
    ligne, sous le doigt : 1 partie sur 17 relancée sur tablette) et « Partager cette page en story »
    sous le grimoire (`legende-story.ts` : vélin, chapitre ouvert et sa
    `citation`, phrase exacte du conte, `legende.ts`). Avec le quiz et la
    boule (déjà partageables), les quatre jeux ont leur image story, toutes
    avec « taguez @lesragondinsfarfelus » ;
  - **grimoire** : 4 pages courtes (50 mots max), barre « Page X sur 4 », tout
    le texte dans le HTML, données `ShortStory` ;
  - **grimoire réaliste (10/12/2026, Léo : « que le grimoire fasse vrai
    grimoire »)** : livre fermé en 3D CSS (cuir, nerfs, coins et fermoir en
    laiton, tranche dorée, signet, bougie), le plat tourne sur sa charnière ;
    pages en vélin, lettrines enluminées, illustrations en gravure (filtre SVG
    `#grimoire-gravure`) ; page qui se courbe (bandes 3D, ombre, reflet), à
    tirer par le coin au doigt ou à la souris, clic et clavier la tournent
    seuls, double page à partir de 58rem ; fondu avec « réduire les
    animations ». Textures `public/grimoire/` (CC0 ambientCG + code, 92 Ko,
    `LICENCES.txt`). Le vélin se charge après la page ; « 365ᵉ » écrit en
    `<sup>` (sinon 105 Ko de police en plus). Lighthouse téléphone 96-98 ;
  - **rideau de scène (14/12/2026, Léo : « ça fait vieux rideau… un vrai
    rideau de spectacle de scène, qui s'ouvre quand on ouvre la page »)** :
    remplace les rideaux « à l'ancienne » du 10/12 (lambrequin festonné,
    glands, franges et galon dorés, plaque « Entrée réservée aux curieux »,
    bouton « Tirer les rideaux », rideaux retenus par des embrasses) :
    **plus rien de tout cela, ne pas le remettre**. Deux grands pans de
    velours rouge (calculé en WebGL sans bibliothèque,
    `src/scripts/cabinet-rideaux.ts` : plis irréguliers, creux, reflets,
    grain), éclairés par une poursuite ronde, une douche venue des cintres
    et la rampe, avec deux faisceaux de lumière en CSS. Déroulé : la salle
    est sombre, la lumière monte dès que le velours est affiché (et la page
    visible), puis il **s'ouvre tout seul « à la grecque »** : chaque pan
    file vers sa coulisse, le bas suit avec retard et se balance, les deux
    pans sortent de l'écran (≈ 2,5 s en tout) ; un toucher, un clic ou
    Échap l'ouvrent tout de suite. Le titre reçoit ensuite le focus (pour
    les lecteurs d'écran ; sans contour), sauf si le visiteur est déjà
    ailleurs. Au repos : une image rendue d'avance par le même code
    (`public/cabinet/rideaux/velours-*.webp`, 43 Ko en tout, aucune texture
    extérieure, `LICENCES.txt`). **Vitesse** : le velours est dessiné dans un
    **travailleur** (OffscreenCanvas, `cabinet-rideaux-travail.ts`), à un
    pixel de toile par pixel CSS : la page reste libre pendant l'ouverture
    (fil principal 1 200 → 10 ms ; Lighthouse de la pièce 82-87 → 99 sur
    téléphone et ordinateur) ; les animations de la pièce et la poussière
    d'or attendent la fin du rideau. Secours : sans travailleur, la page
    dessine elle-même (toile neuve) ; sans WebGL, les pans glissent en CSS.
    Couleur, lumière ou nombre de plis : `FORMATS` et les shaders du
    script, puis refaire les images avec `rendreRepos` (script `repos.cjs`
    des notes de session). Le bruitage « rideaux » ne s'entend que si le
    visiteur a touché la page (règle des navigateurs : pas de son sans
    geste).
    L'ombre du meuble est une forme floutée fixe (`.meuble::after`) et non un
    `filter` sur tout le meuble (recalculé à chaque image des objets animés :
    30 images/s au lieu de 46) ;
  - **boutique** : t-shirt vert ou rose, tote bag, briquet « souvenir »,
    affiche, badge, tous **flous derrière une vitre givrée** avec un sceau
    « Bientôt dévoilé » ; toucher un objet le rend presque net une seconde
    puis « Pas si vite ! » (`repliquesVoile`) ; pour les dévoiler, retirer le
    flou ; « Mes envies » gardées sur l'appareil ; blague du tote bag à
    valider ; **visuels des t-shirts 2026 non utilisés** (décision de Léo) ;
  - **miroir de poche = le vrai miroir de la graphiste** (10/12/2026, Léo :
    « reprends le design du miroir de ma graphiste ») :
    `src/components/cabinet/quiz/MiroirMagique.astro`, son cadre `cadre-or`
    tel quel (ne pas le redessiner, recolorer ni déformer) ; dans
    l'ouverture (`ouverture.ts`, calculée depuis `cadre-or.json`) le
    dégradé, le grain et les étoiles de l'affiche, à la même échelle que sur
    l'accueil. Le titre, le prénom (« Entre amis ») et les questions
    s'écrivent dans le miroir ; la brume monte puis se dissipe sur le
    portrait. Vitrine VI : le même miroir en petit (`MiroirPoche.astro`).
    Carte de résultat isolée dans `CartePortrait.astro` ;
  - **quiz** : 7 questions, 6 profils au masculin générique à valider, textes
    farfelus, mode « Entre amis » de 2 à 6 prénoms jamais envoyés, image story
    1080×1920 (outils communs `src/scripts/cabinet-story.ts`), lien
    `?profil=…` « Votre ami est… et vous ? ». Jours conseillés : Noctambule
    et Explorateur vendredi, Illusionniste samedi, Gardien dimanche,
    Rockeur et Costumé les trois jours (pas de style lié à un jour) ;
  - **cartes à collectionner (11/12/2026, Léo : « que la carte fasse moins
    IA… comme un graphiste… cartes Pokémon »)** : le résultat du quiz et de
    la boule est une vraie carte imprimée (`src/components/cabinet/Carte.astro`,
    classe `.lame`, données `src/data/cartes.ts` et `cartes-zodiaque.ts`) :
    séries « Collection 2027 » (quiz, 72 cartes depuis le 12/12/2026) et « Arcanes du zodiaque »
    (boule, 12), gravures en SVG fabriquées à la construction
    (`/cabinet/gravures/<id>.svg`, `gravures.ts`, `symboles.ts`), statistiques,
    rareté, devise en Fraunces italique ; elle se retourne (0,65 s) avec un
    reflet holographique au mouvement, fondu avec « réduire les animations »
    (`src/scripts/carte.ts`) ; même carte sur l'image story
    (`cabinet-story.ts`). `Embleme.astro` supprimé ; quiz en `CreativeWork`.
    **Statistiques et raretés à relire par l'équipe** ; petit texte des
    cartes (≈ 8-9 px à 320 px) à juger sur un vrai téléphone.
  - **« Cartes Mystères » de la graphiste (23/12/2026, Léo : « change le
    texte … sur les cartes de la graphiste … les petites illustrations à
    l'intérieur restent les mêmes »)** : toutes les cartes (72 festivaliers,
    12 arcanes, 2 secrètes) prennent **son dessin** : carte rose à grain,
    bord crème, « ? » aux coins, logo, fenêtre en arche, nom entre deux
    points, phrase ; dos « CARTES M?STÈRES » avec le nom de la série à la
    place de « ANNONCE ». Ses fichiers nettoyés de son texte provisoire :
    `public/cabinet/cartes-mysteres/` (recto et verso 480 et 764 px, AVIF et
    WebP ; `fenetre.png` = masque de l'arche ; `verso-mini.webp` pour les
    petites icônes). **Ne pas redessiner ni recolorer** : seuls nos textes et
    nos gravures (dans l'arche) changent. Nettoyage fait par `preparer.py`
    (notes de session, pas dans le dépôt) : **demander à Cécilie ses
    fichiers sans texte** pour remplacer ce nettoyage. Ses lettres ≈ Fraunces
    800 (opsz 48) pour le nom, Outfit 600 pour la phrase : la mise en page
    est calculée à la construction et dans le navigateur, sans attendre la
    police, avec les largeurs des lettres (`src/components/cabinet/carte/
    chasses.ts`, refait par `python3 -I outils/chasses-cartes.py` si on
    change d'axes ou de police) et les mesures de son modèle 764×1090
    (`mise-en-page.ts` : `ajusterNom` essaie toutes les coupures et évite un
    petit mot en fin de ligne, `ajusterPhrase` 3 lignes au plus). La carte du
    site (`carte/Carte.astro`) et celle de l'image story (`preparerCarte`,
    `carte.ts`, canvas) utilisent les mêmes calculs. **Retirés de la face** :
    statistiques, type, famille, série (la série est au dos) ; restent la
    rareté (losanges), le n° et la finition. Finitions = reflets posés sur
    son dessin (brillante : vernis sur l'arche ; holographique : irisé ;
    dorée : liseré doré autour de la carte), jamais une autre couleur de
    carte. Contraste crème sur rose ≈ 3,7 à 4,3:1 (son dessin), adouci par
    une ombre légère, plus forte en « contraste renforcé ». **Lisibilité
    (Léo, 23/12/2026 : « que le logo et les textes soient un peu plus
    lisibles »)** : son logo est détouré de la carte (ses pixels tels
    quels), agrandi de 15 % sans déformation, remonté de 10 px et posé sur
    une ombre rose foncé, au recto et au verso ; textes avec un halo rose
    foncé + une ombre courte (`--ombre-texte`, même chose en deux passes
    dans le canvas), phrase en Outfit 600, rareté et numéro plus grands
    (`PIED` : 22 et 24 px du modèle). **Phrases
    réécrites avec de l'humour** (Léo, 23/12/2026 : « n'hésite pas à faire
    des jeux de mots », puis, sur une première version à calembours :
    « nuls, on dirait que j'ai 5 ans ») : humour d'adulte pour des 25-30 ans
    (vécu de festival, autodérision, double sens), **jamais de calembour
    enfantin** (« je suis très chouette », « c'est du gâteau »), ni alcool,
    ni drogue, ni horaire promis. 60 phrases des festivaliers
    (`festivaliers.ts`) et la carte légendaire ; les n° 1 gardent la devise
    du profil du quiz (`quiz.ts`). **À relire par l'équipe.** Signature
    **« Design par Cécilie Larroya »** dans la marge du bas de chaque carte
    (`CREDIT`, `mise-en-page.ts` ; cachée sur les vignettes de moins de
    200 px), aussi sur l'image à partager (Léo, 23/12/2026).
  - Bandeau commun « Curiosité découverte : X sur 6 » :
    `src/components/cabinet/Decouverte.astro`. Événements comptés :
    `cabinet-tour-de-cartes-partie`, `-fini`, `-partage`, etc.
  - **Le tiroir secret** (sous le meuble) : la récompense des 6 curiosités
    découvertes, un fond d'écran de téléphone à télécharger, pour garder le
    festival sous les yeux jusqu'en mai.
  - **« Ma collection » (11/12/2026, Léo : « 17 c'est nul », esprit cartes
    Pokémon)** : `/cabinet/collection/` (`collection.astro`), album de 86
    cartes (20 au départ) gardé dans le navigateur seulement (`ragondins-collection`,
    `src/scripts/collection.ts`, `src/data/collection.ts`) : 72 festivaliers
    (quiz ; entre amis, toutes les cartes tirées sur le téléphone),
    12 arcanes (boule, lien d'un ami compris), « Secrets du cabinet »
    (`src/data/cartes-secretes.ts`) : le Sept de cœur (tour de cartes) et
    **« Le Passe-Miroir », carte légendaire du tiroir secret** (vernis irisé
    `.lame--legendaire`, chargée à l'ouverture du tiroir,
    `scripts/carte-legendaire.ts`). Silhouettes avec indice, loupe, partage
    d'une carte ou de l'album (story 1080×1920), FAQ + `CollectionPage`,
    image `public/partage/cabinet-collection.jpg`. Accès : ligne « Ma
    collection de cartes X/86 » de la pièce, bandeau de fin, tiroir, FAQ du
    cabinet, `llms.txt`. **À décider par l'équipe : une surprise au festival
    pour qui montre la carte légendaire ?** (le site ne promet rien) ;
  - **Beaucoup plus de cartes (12/12/2026, Léo : « très rare de tomber 2 fois
    sur la même », « la carte du jour change chaque jour, sinon ça fonctionne
    pas »)** : « Collection 2027 » = **72 cartes** (6 familles × 12 ; n° 1 =
    l'ancienne carte du profil), données `src/data/festivaliers.ts`, gravures
    `gravures-festivaliers.ts` + `motifs.ts` (en code, sans ragondin ni
    visage). Raretés par famille : 5 Communes, 3 Peu communes, 2 Rares,
    1 Très rare, 1 Introuvable (poids 8 / 6 / 3,5 / 1,5 / 0,6) ; finitions
    normale 40 %, brillante 35 %, holographique 22 %, **dorée 3 %**
    (`FINITIONS`), nommées sur la carte et sur l'image story, n° de tirage
    imprimé. Tirage pondéré qui évite les cartes déjà dans l'album ; entre
    amis, jamais deux fois la même carte. Preuve (simulation.mts, notes de
    session) : mêmes réponses → même carte et même finition 1 fois sur 30 ;
    deux inconnus 1 sur 169 (exigé : < 1/25 et < 1/150) : **en changeant un
    poids, refaire la simulation**. Partage `?carte=noctambule-07-h0427`
    (carte exacte de l'ami) ; anciens liens `?profil=` = carte n° 1 normale.
    Album à **86 cartes** (72 + 12 + 2) ; l'ancienne clé `profil-<famille>`
    devient `profil-<famille>-01` ; l'album garde la plus belle finition.
    Carte dorée : son « légendaire » (cabinet-sons.ts).
  - **Carte du jour de la boule** (`src/data/carte-du-jour.ts`) : même signe
    + même jour = même carte, elle change à minuit (heure de Paris) : vraie
    phase de la lune, un des 14 décors du ciel (deux jours qui se suivent
    n'ont jamais le même), le porte-bonheur du jour gravé dans un médaillon
    (36 dessins), finition du jour (62 % normale, 24 % brillante, 11 %
    holographique, 3 % dorée ; **dorée les trois jours du festival**). Les
    morceaux sont des SVG fabriqués à la construction
    (`/cabinet/gravures/ciel-<id>.svg`, `pb-<id>.svg`) et assemblés dans le
    navigateur (`svgGravure`, `carte.ts`). Un nouveau porte-bonheur dans
    `horoscope.ts` doit avoir un dessin (`dessinPorteBonheur`), sinon la
    construction échoue. Test : 12 signes × 60 jours rendus, chaque jour
    différent de la veille (jours60.mts + jours60-pixels.cjs, notes de
    session) ;
  - **bandeau de fin** (`Decouverte.astro`) : « Nouvelle carte dans votre
    collection », « Vitrine suivante : … » (prochaine vitrine fermée dans
    l'ordre du meuble, puis « Ouvrir le tiroir secret » → `/cabinet/#tiroir`),
    « Ma collection (n/86) ». Son script n'importe rien (liens dans un
    `<template>`) pour rester écrit dans la page ;
  - vibration très courte (Android, `vibrer()`) : prédiction du tour, carte
    gagnée ; jamais avec « réduire les animations » ;
  - poids : `cabinet.ts` réexporte `collection.ts` : aucune page du cabinet
    ne charge un script de plus. Lighthouse téléphone : collection 98-99,
    pièce 96 (les rideaux), curiosités 97-98 (avant la vitesse du 11/12) ;
  - **Sons du cabinet (11/12/2026, « 100/100 et au-delà »)** : bruitages
    **coupés par défaut** ; bouton « Sons du cabinet » (`ReglageSons.astro` :
    interrupteur dans les réglages de la pièce et de la collection, médaillon
    en laiton sous l'objet de chaque curiosité ; `aria-pressed`, choix gardé
    dans `ragondins-sons`). **Aucun fichier son** : tout est calculé en
    WebAudio (`src/scripts/cabinet-sons.ts`, 4 Ko compressés, chargé
    seulement quand les sons sont allumés ; `sons.ts` = le petit
    interrupteur, à ne pas importer ailleurs). Contexte audio créé au premier
    geste, en pause onglet caché, fermé au départ de la page ; silence pendant
    que la platine joue. Les sons s'accrochent aux classes et événements
    existants (`CLASSES_AJOUTEES` du moteur : `tc--donne`, `voyance--transe`,
    `chapitre--dessous`, `echoppe--souleve`, `tiroir--ouvert`…, et
    `cabinet:carte`, `cabinet:decouverte`) : **en renommant une de ces
    classes, mettre la table à jour**. Son ponctuel ailleurs :
    `window.dispatchEvent(new CustomEvent("cabinet:son", { detail: "nom" }))`.
    Volumes : `VOLUMES`. Test : 47 vérifications (`sons-test.cjs`, notes de
    session) ;
  - **Le Conservateur (11/12/2026)** : une voix écrite, sans personnage
    dessiné, sur un cartel en laiton sous le meuble (`Conservateur.astro`).
    Sa phrase dépend de la progression (0 à 6, tiroir, collection, carte
    légendaire), de l'heure de Paris, du retour du visiteur
    (`ragondins-conservateur`), du compte à rebours, de la veille, des trois
    jours et de l'après-festival (`src/data/conservateur.ts` : 41 messages,
    22 salutations, 9 répliques de l'horloge ; même état + même jour = même
    phrase ; 23 856 situations vérifiées par `conservateur-test.mts`, notes
    de session). Phrase par défaut dans le HTML ; le reste
    (`conservateur-piece.ts`) se charge au repos ou à l'approche du cartel.
    Mêmes règles que l'horoscope. **Textes à relire par l'équipe** ;
  - **Le secret de la pièce : l'horloge du Conservateur** (dessinée par nous,
    vrai bouton, à l'heure de Paris) : chaque tour l'avance d'une heure avec
    une réplique ; au 7e (`TOURS_AVANT_CARILLON`), elle sonne midi,
    étincelles et vague de lumière sur les six vitrines. **Pas de carte en
    plus** (collection à 86) ;
  - **Relecture des textes (11/12/2026)** : tous les textes du cabinet relus
    (pages, FAQ, données structurées, scripts, images à partager,
    `llms.txt`), 23 corrections. Règles : textes des scripts sans accord qui
    dépend de l'objet ou du visiteur (« L'affiche du festival rejoint vos
    envies », « je l'ai promené ») ; pas d'horaire promis (« jusqu'au bout de
    la nuit », comme l'accueil, jamais « au petit matin ») ; scène sur
    pilotis « au pied des tours » (page Domaine) ; les FAQ disent exactement
    ce que le navigateur garde. **À trancher par l'équipe** : la scène qui
    « surgit des douves » dans le conte, les gobelets dessinés sur la carte
    Illusionniste, le masculin générique des profils du quiz (« le
    Noctambule »…). Réglés le 13/12/2026 : « Encore un doute ? » (tour),
    « Un peu de patience » (boutique), « efficace, mais ça chatouille »
    (grimoire) ;
  - **Vitesse et réactivité (11/12/2026, « 100/100 et au-delà »)** :
    Lighthouse téléphone 98-99 sur les 8 pages du cabinet (pièce 95 → 99),
    CLS 0. **Polices du premier écran** : chaque curiosité charge d'abord un
    morceau de Fraunces limité aux lettres de son premier écran
    (`public/cabinet/polices/<page>.woff2`, OFL, `LICENCES.txt`), via
    `PolicePremierEcran.astro` et `sansPrechargerTitres` (Base.astro) ; la
    police entière se charge au premier geste (classe `titres-prets`,
    retenue dans `ragondins-titres`). Ne jamais la charger plus tôt (un
    repeint tardif = un LCP tardif). **Après avoir changé un titre ou un texte du premier
    écran** : `npm run build`, `node outils/polices-cabinet.mjs` (fontTools),
    puis reconstruire. Ne jamais écrire « Fraunces Variable » en dur dans un
    élément du premier écran : `var(--font-titre)`, y compris dans les SVG.
    Poussière d'or : une image de grain dessinée une fois (plus de flou par
    grain), en pause derrière le rideau. Sections sous la scène en
    `content-visibility: auto`, cartes de l'album aussi (taille 5 × 7).
    Platine : contexte audio ouvert pendant le geste, instruments fabriqués
    après l'affichage (`apresAffichage()` dans `cabinet.ts`) : INP 696 →
    104 ms. Boutons de départ du tour et du quiz visibles sans défiler
    (390×844, 375×667, 360×740). Sans JavaScript : commandes des jeux
    masquées (`@media (scripting: none)` dans `cabinet.css`). Robustesse
    testée sans erreur : stockage bloqué, hors ligne, 3G, sans WebGL, 320 px,
    téléphone couché, 2560 px, rotation, 20 allers-retours. **Restent
    au-dessus de 200 ms d'INP (processeur × 4, sans carte graphique)** :
    tiroir, tour de page du grimoire, boutique, loupe de la
    collection ; à juger sur un vrai téléphone. Non testés ici : Safari,
    vrais téléphones, Windows en contraste élevé. **Essai de Léo sur un
    vrai iPhone (20/12/2026)** : « ça fonctionne super bien » (miroir,
    cabinet et ses jeux, rideau de scène).
  - **Réactivité des gestes (13/12/2026, branche `claude/cabinet-vitesse`,
    rendu inchangé)** : INP sur téléphone simulé (390×844, processeur × 4,
    sans carte graphique, médiane de 5 parties alternées avant/après, avec
    le temps de lire) : rideaux 480 → 96 ms, ouvrir le tiroir 352 → 224,
    choisir un signe (boule) 192 → 120, partager l'album 352 → 256, loupe
    416 → 352, page du grimoire 408 → 352 ; le reste ne bouge pas (40 à
    180 ms). Deux règles : **ce qui coûte cher attend l'image qui suit le
    geste** (`apresAffichage()`) : WebGL des rideaux, poussière d'or,
    police des titres (`titres.ts`), images à partager, petit son
    « active » ; **ce qui peut se préparer se prépare au repos** : feuille
    de la page suivante du grimoire et intérieur de la couverture
    (invisibles : `feuille--reserve`, opacité nulle), chaîne audio
    (`prechauffer`, `cabinet-sons.ts`), calendriers du navigateur (dates de
    la boule et de la loupe : 45 ms à la première utilisation). La toile de
    poussière d'or suit la taille de la pièce 180 ms plus tard (ses grains
    ne sautent plus). Vérifié : 74 captures avant/après (390 et 1280 px,
    normal, contraste, animations réduites) identiques, sauf ce qui dépend
    du hasard (poussière, image pas encore chargée) ; LCP, CLS et TBT
    inchangés. **Restent au-dessus de 200 ms ici**, à cause du dessin sans
    carte graphique : page du grimoire (bandes 3D), loupe (flou de
    l'arrière-plan), boutique (verre givré), tiroir (toile de poussière
    d'or haute comme la pièce : 40 à 55 ms à chaque image) ; sur un vrai
    téléphone, la carte graphique s'en charge.
  - **Septième relecture : le cabinet (13/12/2026, agent relecteur, 360 à
    1920 px)** : **grimoire** : le livre ouvert est calé sous l'en-tête
    (jamais sous lui) ; sur portable peu haut (1280 × 720, 1366 × 768) le
    livre se règle sur la hauteur de l'écran et les boutons se resserrent
    (« Page n sur 4 » lu seulement) : livre et boutons tiennent ensemble,
    texte vérifié sans débordement sur les 4 pages ; le bandeau de fin ne
    fait plus remonter la page (`overflow-anchor: none` sur la scène) ;
    gravure plus petite sur téléphone peu haut. **Quiz** : à chaque
    question, « Question n sur 7 » juste sous l'en-tête (calcul sans
    l'animation d'entrée, à l'image suivante : avant, 80 px trop loin à la
    1re question) ; sur téléphone peu haut, miroir un peu plus petit (même
    cadre), progression sur une ligne, réponses resserrées : **les quatre
    réponses tiennent à l'écran à 375 × 667 et 360 × 640** ; lien copié :
    « Copiez ce lien : … » si le presse-papiers refuse. **Tour de cartes**
    (présentation seulement, méthode intacte) : consigne assez haute pour
    l'étape la plus longue, cartes recalculées en conséquence : sur
    téléphone, **le bouton ne bouge plus d'un pixel d'une étape à
    l'autre** ; « Ouvrir la prédiction » sur une ligne même à 360 px.
    Aussi : étiquettes de l'horoscope alignées, réglages de la pièce
    centrés, « Ouvrez-le ! » insécable, raretés de la collection centrées,
    horloge du Conservateur alignée, « Retour au cabinet » de la
    collection à la même place que dans les curiosités. **Écartés** : faire
    défiler jusqu'au bilan du tour (bouger la page sous le doigt est
    justement ce que la méthode évite). Sur ordinateur
    peu haut (1280 × 720, 1366 × 768), avant le tour, l'enveloppe se range
    à côté du texte (comme sur téléphone) : « Commencer le tour » se voit
    sans défiler ; le tour lancé, la mise en page habituelle revient.
    Quiz, pour ne promettre aucun horaire ni lier les DJ sets au samedi :
    « Il est deux heures du matin » devient « Au cœur de la nuit » et « Le
    dernier DJ set de la grande nuit » devient « Le dernier DJ set, au bout
    de la nuit ».
    0 erreur axe et console sur les 8 pages.
- **Finitions du cabinet (10/12/2026)** : Lighthouse téléphone 97-98 sur les
  7 pages (mesuré avec un serveur qui compresse, comme GitHub Pages ; sans
  compression les notes sont trop basses), accessibilité, bonnes pratiques et
  SEO 100, axe sans erreur. Boutique allégée (`logo-mini.webp`,
  `brouillon/partage-480.webp` sous le flou). Titres équilibrés
  (`text-wrap: balance`), bouton de départ en laiton, partage en rose.
  `titreSeo` : 40 caractères au plus (suffixe ajouté). `about` des données
  structurées = `{ "@id": SITE + "/#festival" }`.
- **Retours de Léo sur l'aperçu (10/12/2026)**, appliqués :
  - le premier tour de cartes (« nul ») est remplacé par le jeu des
    gobelets, lui-même remplacé le 11/12/2026 par « La prédiction scellée »
    (voir plus haut) ;
  - la boule de cristal ne devine plus de symbole : d'abord « Quel Ragondin
    es-tu ? » (3 questions), puis, le même jour, **l'horoscope du jour**
    (« la boule c'est la même chose que le miroir ») ;
  - le quiz du miroir, très aimé, est renommé **« Quel festivalier es-tu ? »**
    (`/cabinet/quel-festivalier-es-tu/`) pour ne pas doubler la boule, avec
    des textes plus drôles (« c'est quand même les Ragondins Farfelus ») ;
  - platine : plus de vrais instruments (guitares, basse, piano, batterie
    acoustique), surtout en rock et pop ;
  - grimoire raccourci (« les gens ne liront pas jusqu'au bout ») ;
  - texte sous chaque curiosité réduit à un court paragraphe + 3 à 4
    questions de FAQ ;
  - boutique : **pas les t-shirts de 2026** (décision de Léo) ; les objets
    sont **floutés, « Bientôt dévoilé »**, pour montrer qu'ils ne sont pas
    encore sortis ; t-shirt en vert et rose.
- Partout : menu « Passage secret » (+ « Boutique »), pied de page, `llms.txt`, plan du site,
  image de partage `public/partage/cabinet.jpg` (+ une par curiosité,
  `cabinet-<slug>.jpg`). **Plus sur l'accueil** depuis le 14/12/2026 (Léo
  ne veut pas le cabinet sur la page d'accueil) : la section d'invitation
  (`src/components/cabinet/Teaser.astro`, étagère des six objets) a été
  supprimée ; elle reste dans l'historique git si l'équipe la redemande.

## L'interface d'administration (adresse secrète)

- **Sveltia CMS** (version figée 0.256.1, chargée depuis unpkg **avec son
  empreinte `integrity`** : en changeant de version, recalculer l'empreinte,
  sinon l'administration ne se charge plus), configuré dans
  `config.yml`. Pas de serveur ni de base de données : chaque
  enregistrement crée un commit sur **`main`**, le site se reconstruit tout seul
  (≈ 2 min). Elle ne fonctionne donc **qu'une fois le site fusionné dans
  `main` et en ligne**.
- **Accès protégé par un code** : on se connecte avec un jeton GitHub, que
  seules les personnes ayant le droit d'écrire dans le dépôt peuvent créer.
  Léo (propriétaire du dépôt) : jeton « fine-grained », uniquement ce dépôt,
  droit « Contents : Read and write ». Romane, Lolo… : d'abord invités comme
  collaborateurs (Settings > Collaborators), puis jeton « classic » avec la
  case `public_repo` (un jeton fine-grained personnel ne donne pas accès au
  dépôt de quelqu'un d'autre). Le jeton reste sur leur ordinateur : ne jamais
  le demander ni l'écrire dans le dépôt.
- **Adresse secrète** (demande de l'équipe, 02/12/2026 : « si quelqu'un fait
  /admin, que ce soit vraiment secret ») : l'administration n'est plus à
  `/admin/` (qui donne une page 404) mais à **`/camo/`** (nom choisi par
  l'équipe, en minuscules : `/Camo/` donne une 404), dossier `public/camo/`. **Ne jamais écrire cette adresse sur le site** : ni lien, ni
  `robots.txt` (qui la dévoilerait ; la page est `noindex, nofollow`), ni
  commentaire. Les outils la reconnaissent à son `config.yml`
  (`referencement.mjs`, `apercu.py`). Le dépôt étant public, le nom du dossier
  y reste visible : c'est de la discrétion contre les robots et les curieux ;
  la vraie protection reste le jeton GitHub (et la double vérification du
  compte GitHub, conseillée à l'équipe). Mot de passe écrit dans la page :
  refusé (un site statique ne peut pas garder de secret). Piste proposée :
  bouton « Se connecter avec GitHub » (e-mail + mot de passe GitHub, sans
  jeton à copier), qui demande un petit service gratuit (Sveltia CMS
  Authenticator sur Cloudflare Workers) + une application OAuth GitHub, puis
  `base_url` dans `config.yml` : en attente de l'équipe.
- Ce qu'on y modifie :
  - **Artistes** (`src/content/artistes/*.md`) : nom, publié oui/non, jour,
    plateau, style, horaire, photo, accroche, ordre, lien d'écoute (Spotify,
    Deezer, SoundCloud…), clip YouTube, Instagram, site, texte. Rien n'apparaît
    tant que « Publié » n'est pas coché (règle : pas de nom non confirmé).
    `exemple-artiste.md` sert de modèle (non publié).
  - **Newsletters** (`src/content/lettres/*.md`) : titre, date, image de
    couverture, chapô, texte avec photos, bouton. Modèle toujours identique.
  - **Revue de presse** (`src/content/presse/*.md`) : média, titre, date, type,
    lien, résumé.
  - **Souvenirs 2026** (`src/data/souvenirs.json`) : aftermovie, aftermovie
    bénévoles (liens YouTube), photothèque (photo, légende, crédit), photos
    de la magie 2026 (`photosMagie`).
  - **Liens et contact** (`src/data/reglages.json`).
  - **Prochaine révélation** (`src/data/revelation.json`, demande de l'équipe,
    décembre 2026) : date et heure (heure de Paris) + ce qui sera révélé
    (facultatif, jamais de nom non confirmé). Compte à rebours en haut de la
    Programmation (`ProchaineRevelation.astro`, il tourne dans le navigateur) ;
    sans date ou plus d'un jour après : « Très bientôt… ». Le jour J : publier
    la fiche de l'artiste, puis régler la date suivante. **Une date écrite
    sans fuseau est lue à l'heure de Paris** (`heureDeParis`, 13/12/2026 :
    avant, la machine de GitHub, à l'heure universelle, l'affichait une heure
    plus tard en hiver, deux en été).
- Images envoyées depuis l'administration : `public/medias/` (sous-dossiers
  artistes, lettres, presse, souvenirs). Pas de photo de personne sans son
  accord.

## Instagram et newsletter

- **Instagram officiel : https://www.instagram.com/lesragondinsfarfelus/**
  (donné par l'équipe, décembre 2026), dans `reglages.json`. Affiché : bouton
  avec icône dans le pied de page, menu du téléphone, ligne sous les boutons
  du haut de l'accueil, bloc newsletter, `llms.txt`, données `Organization`
  (`sameAs`). `pseudoInstagram` (`@lesragondinsfarfelus`) est tiré du lien.
- **Brevo est branché depuis le 01/12/2026** : formulaire Brevo « Newsletter
  site » (champ e-mail seul, sans captcha, confirmation simple : « Votre
  inscription est confirmée »), qui remplit la liste « Newsletter site ». Son
  lien est dans `reglages.json` (« Liens et contact > Newsletter »). Testé
  (envoi intercepté : `EMAIL`, `email_address_check`, `locale`) ; l'équipe
  doit faire un vrai essai avec sa propre adresse une fois en ligne. **Ne pas
  ajouter de champ obligatoire, de case à cocher obligatoire ni de captcha
  dans le formulaire Brevo** : les inscriptions depuis le site seraient
  refusées (ou adapter `Newsletter.astro`). Confidentialité : Brevo cité
  (outil français, données hébergées en Europe).
- Sans lien Brevo, le bloc newsletter (en bas de toutes
  les pages) n'affiche plus de formulaire grisé : il propose « Suivre
  @lesragondinsfarfelus » sur Instagram. Les textes « inscrivez-vous à la
  newsletter » de la programmation et de la billetterie utilisent
  `restezInformes` (`site.ts`) : « suivez-nous sur Instagram » tant que la
  newsletter n'est pas branchée, puis « inscrivez-vous à la newsletter ».
- Outil conseillé : **Brevo** (gratuit jusqu'à 300 e-mails par jour,
  hébergé en Europe). L'équipe crée le compte et un formulaire d'inscription,
  puis colle son adresse (`https://….sibforms.com/serve/…`) dans « Liens et
  contact > Newsletter » : le formulaire du site l'envoie directement
  (`Newsletter.astro`, champs `EMAIL`, `email_address_check`, `locale`).
  Avec un autre outil, le bouton mène simplement à son lien.
- **Newsletter n° 1 « Le miroir se rouvre »** (texte du plan de campagne de
  l'équipe) : **brouillon** dans l'administration
  (`src/content/lettres/2026-12-le-miroir-se-rouvre.md`, couverture
  `public/medias/lettres/2026-12-couverture-manoir.jpg`). À relire, cocher
  « Publiée » le **mardi 8 décembre** (annonce officielle), puis l'importer dans
  Brevo. Elle annonce la billetterie le vendredi 11 décembre à 12 h et l'accès
  anticipé du jeudi 10 : à corriger si ces dates changent. Le calendrier des
  newsletters suivantes est dans Asana (projets « Ragondins · Décembre »,
  « Janvier » et « Ragondins · Newsletters »).
- Envoyer une lettre : l'écrire dans l'administration (« Newsletters »), la
  publier, puis dans Brevo créer une campagne > « Importer depuis une URL »
  avec `https://lesragondinsfarfelus.com/lettres/NOM-DE-LA-LETTRE/email/`
  (HTML e-mail : tableaux, styles en ligne, adresses absolues, lien de
  désinscription `{{ unsubscribe }}`). La lettre reste aussi en ligne sur
  `/lettres/NOM/` (archives). Les versions e-mail sont `noindex` et hors du
  plan du site.

## Agenda et partage (13/12/2026, session de 8 h)

- **« Ajouter à mon agenda »** (`AjouterAgenda.astro`) : accueil (« Le
  festival en bref », ligne « Quand ») et Infos (« Dates et horaires ») ;
  un fichier iCalendar `/les-ragondins-farfelus-2027.ics` (trois jours en
  « journée entière », lieu, coordonnées, lien du site ; fabriqué depuis
  `festival` de `site.ts` par `src/lib/agenda.ts`, rien à recopier si une
  date change) et un lien Google Agenda déjà rempli. Rien n'est envoyé avant
  le clic.
- **« Envoyer à ma bande »** (`EnvoyerBande.astro`) : Billetterie (sous les
  pass) et Programmation (« Préparer sa venue ») ; feuille de partage du
  téléphone (WhatsApp, Messages…), sinon le lien est copié avec une phrase
  (« On y va ? … »). Caché sans JavaScript et hors des versions Markdown.
- **Pages préparées au survol** (13/12/2026) : `<script type="speculationrules">`
  dans Base.astro (Chrome, Edge ; ignoré ailleurs) : `prefetch` des liens du
  site, `eagerness: "moderate"` (survol, approche du doigt), sauf fichiers
  (`/*.*`), `[download]`, nouvel onglet et `nofollow`. Avec le fondu
  enchaîné, le changement de page paraît instantané. Autorisé par la CSP
  (`'unsafe-inline'`).
- **Mode hors ligne** (le réseau peut manquer au domaine) : un « service
  worker » `/sw.js`, fabriqué à chaque construction par `src/pages/sw.js.ts`
  (une faute de syntaxe arrête la construction). Pages du site : le réseau
  d'abord ; sans réseau (ou après 4 s), la version gardée ; sinon la page
  `/hors-ligne/` (noindex, hors plan du site : l'essentiel + les pages
  gardées sur l'appareil). Dès la 1re visite, Infos, Venir et Programmation
  sont gardées avec leurs polices et le logo (pas leurs photos, ≈ 400 Ko) ;
  images et scripts vus ensuite aussi (160 fichiers au plus). **Seules les
  pages fabriquées par Astro (`src/pages`) sont concernées** : tout le reste
  (dont l'administration) passe par le réseau sans être gardé, et son
  adresse n'est jamais écrite dans le script. Activé par `Base.astro`
  seulement sur lesragondinsfarfelus.com et en local, 3 s après le
  chargement, **jamais pendant les tests automatiques** (`navigator.webdriver`)
  ni dans l'aperçu ; pas de bandeau « Installer l'application ». FAQ Infos
  « Le site fonctionne-t-il sans réseau sur place ? ». Test : `test-sw.cjs`
  (notes de session : visite, coupure du réseau, pages gardées, secours,
  retour du réseau, 0 erreur).

## Mesure d'audience

- **GoatCounter** (sans cookie, pas d'adresse IP conservée, pas de bandeau de
  consentement ; gratuit pour une association), choisi en décembre 2026.
  Script hébergé avec le site : `public/scripts/goatcounter.js` (copie de
  `count.v4.js`, licence ISC, téléchargée le 01/12/2026). Il ne se charge que
  si le **code GoatCounter** est réglé (`goatcounter` dans `reglages.json`,
  champ « Mesure d'audience » de l'administration ; on accepte
  `lesragondinsfarfelus` ou `https://lesragondinsfarfelus.goatcounter.com`) :
  `mesureAudience` dans `site.ts`, balise dans `Base.astro`. **Décision de
  l'équipe (01/12/2026) : elle préfère ne pas créer de compte pour l'instant**
  (ni GoatCounter, ni Google Analytics, qui imposerait un bandeau cookies
  par-dessus le miroir) : la mesure reste **éteinte** (aucun script chargé),
  prête à être activée si l'équipe donne un code un jour. Ne pas relancer le
  sujet sans demande. Statistiques disponibles en attendant : Google Search
  Console (recherches Google) et les statistiques du compte Instagram.
- Événements comptés : `entree-miroir` (traversée du miroir),
  `clic-billetterie-entete` / `-accueil`, `clic-pass-3-jours` /
  `-vendredi` / `-samedi` / `-dimanche`, `clic-instagram-*` (pied, menu,
  accueil, newsletter), `inscription-newsletter`, `formulaire-<id>` (envoi des
  formulaires bénévoles, partenaires, presse), `clic-<bouton>` des modules
  externes (billetterie, cashless). Attribut `data-goatcounter-click` ou
  `goatcounter.count({… event: true})`. Testé avec un code d'essai.
- Page Confidentialité : paragraphe GoatCounter affiché seulement quand la
  mesure est activée ; mention YouTube/Spotify au clic et Instagram.

## Formulaires (bénévoles, partenaires, accréditation presse)

- `src/components/Formulaire.astro` : sans outil externe, l'envoi ouvre la
  messagerie du visiteur avec un e-mail déjà rempli (« Question : réponse »),
  et un bouton « Copier mes réponses » sert de secours si aucune messagerie ne
  s'ouvre. Types de champs : texte, e-mail, tél., liste, zone de texte,
  `cases` (plusieurs choix, « au moins une » si obligatoire) et `choix` (un
  seul). Dès qu'un lien de formulaire externe (Tally conseillé, hébergé en
  Europe) est renseigné dans « Liens et contact », un bouton y mène à la place.
- **Où arrivent les demandes** : partenaires et presse vers l'e-mail de
  contact (contact@domainedebriquemault.com) ; **bénévoles** vers « E-mail des
  inscriptions bénévoles » (`emailBenevoles` dans `reglages.json`, vide =
  e-mail de contact). Newsletter : Brevo, branché le 01/12/2026.
- **Inscriptions bénévoles ouvertes (novembre 2026)**, formulaire demandé par
  l'équipe : nom, e-mail, téléphone, ville, tranche d'âge, taille de t-shirt,
  disponibilités (montage, vendredi, samedi, dimanche, démontage), missions
  souhaitées, **qualités, défauts, motivation, expérience similaire de près
  ou de loin** (+ quelques mots), et **accord pour les photos et vidéos**
  (oui / non, obligatoire ; pour les mineurs, l'accord d'un parent est demandé
  avec l'autorisation parentale). Âge minimum : non fixé (FAQ : autorisation
  parentale pour les mineurs, à confirmer). Ne jamais stocker les réponses
  dans le dépôt.

## Contenus confirmés (novembre 2026)

- **Bénévoles** : accès au festival en dehors de leurs créneaux et repas
  offerts pendant leurs missions : confirmés par l'équipe, mis en avant.
- **Partenaires** : structure inspirée de Cocorico Electro (Club VIP, mécénat,
  sponsoring, formulaire), **textes originaux**. Nom de l'espace VIP à
  confirmer.
- **Mécénat : l'association est éligible** (confirmé par l'équipe, novembre
  2026). Section « Le mécénat en pratique » sur la page Partenaires :
  entreprises 60 % du don en réduction d'impôt (plafond 20 000 € ou 0,5 % du
  CA HT, report sur 5 ans), particuliers 66 % (plafond 20 % du revenu
  imposable), reçu fiscal pour chaque don, dons en nature ou en compétences
  possibles. Taux 2026 (art. 200 et 238 bis du CGI) : à revérifier chaque
  année (loi de finances). Le formulaire accepte aussi les dons de
  particuliers.
  **Éligibilité à revérifier (21/12/2026)** : en préparant des reçus fiscaux
  (Cerfa 2041-RD et 2041-MEC-SD), Léo s'est demandé si l'association a
  vraiment le droit d'en délivrer. Aucune vérification officielle connue
  (« éligible » = parole de l'équipe). Il n'y a pas d'autorisation préalable :
  l'association s'auto-évalue et « certifie sur l'honneur ». Points délicats
  pour un festival : activité lucrative (billets, bar, sponsoring) et gestion
  désintéressée (festival tenu dans un domaine privé). Conseillé : rescrit
  mécénat (art. L. 80 C du LPF, DDFiP du Loiret, réponse sous 6 mois, silence
  = accord) ou avis d'un expert-comptable, avant d'envoyer d'autres reçus.
  **Une demande de rescrit a déjà été rédigée le 18/12/2026** (dans une
  autre conversation, transmise par Léo au trésorier) : envoi et date de
  dépôt à confirmer ; la réponse des impôts tranche la question. Son contenu
  (budget, chiffres, association bénéficiaire des excédents) est interne :
  jamais dans le dépôt ni sur le site.
  Risque si non éligible : amende égale au taux de la réduction (66 % ou 60 %
  des montants des reçus, art. 1740 A du CGI). Si l'éligibilité n'est pas
  confirmée, adoucir les promesses de réduction d'impôt (Partenaires, À
  propos) : à décider par l'équipe. Les reçus et les coordonnées des
  donateurs ne vont jamais dans le dépôt.
- **Presse** : seule la fiche agenda du JDS (2026) a été trouvée en ligne ;
  la presse locale bloque les robots. L'équipe ajoute les articles dans
  l'administration. Les publications LinkedIn de particuliers ne sont **pas**
  reprises sans leur accord. Date limite des accréditations : à préciser.
- **Partenaires 2026** (liste donnée par l'équipe, novembre 2026) : 18 logos
  dans `src/data/partenaires.json` (modifiable dans l'administration,
  « Partenaires (logos) », images dans `public/medias/partenaires/`),
  affichés sur Partenaires et Édition 2026 (`LogosPartenaires.astro`) et cités
  dans `llms.txt`. **Retirés à la demande de l'équipe : 7 DE COEUR
  (l'organisateur) et AU 13.** Les logos ont été découpés dans une capture
  d'écran (petite résolution) : à remplacer par les fichiers d'origine en
  haute définition. Liens vers les sites (en `rel="sponsored"`, **ouverts
  dans un nouvel onglet** à la demande de l'équipe, décembre 2026) : Brasserie
  Galilée, Mobilier Carrier, le Domaine, puis (08/12/2026) Ciel 45, L'Agence
  des Magiciens, Empreinte Production (site en maintenance ce jour-là), Temps
  Pastel et Amixia ; les autres à compléter.
- **Photos et vidéos des bénévoles 2026** (envoyées par l'équipe, novembre
  2026) : `public/medias/benevoles/`, listes `photosBenevoles` et
  `videosBenevoles` de `souvenirs.json` (administration, « Souvenirs 2026 »),
  section « La troupe 2026 en action » de la page Bénévoles. Vidéos courtes
  réencodées **sans son** (musique de fond peut-être protégée), lecture
  automatique en boucle sauf « réduire les animations »
  (`src/components/Clips.astro`). Une photo recadrée pour retirer deux enfants
  au premier plan ; sur `2026-danse.webp`, le visage d'une enfant assise est
  **flouté** (décembre 2026) ; sur `2026-bar-equipe.webp`, un enfant vu de dos
  (visage invisible) : à valider par l'équipe. Crédits photo à demander. Les
  longues vidéos vont sur YouTube (vidéos du site réencodées en décembre 2026 :
  720 px et 400 px, environ 550 et 215 Ko).
- **Photos du domaine** (novembre 2026, à la demande de l'équipe) : reprises
  du site domainedebriquemault.com (lieux : forteresse, manoir, orangerie,
  théâtre de verdure, tente bambou, guinguette, cascade, parc ; 3 photos de
  concerts 2026), dans `public/medias/domaine/` et `public/medias/souvenirs/`,
  crédit « Domaine de Briquemault » (page Domaine, photothèque 2026, mentions
  légales). Textes des lieux réécrits pour le festival. Page Domaine : grande
  photo panoramique, photo des tours dans l'histoire, section « Un domaine,
  mille décors » (la forteresse illuminée en grand, « Nouveauté 2027 »).
  Photos envoyées par l'équipe ensuite : cours illuminées rose et vert (carte
  « Les cours illuminées »), concert de jour, régie, allée illuminée
  (photothèque 2026 ; l'accueil ne montre plus ces photos depuis le
  13/12/2026). Projections lumineuses sur le manoir : carte « Le Manoir » (photo
  orange) et photothèque 2026 (photo bleue).
  Photo de nuit de l'Orangerie : à renvoyer (non reçue en fichier).
- **Édition 2026** : aucun chiffre de fréquentation publié (« vous avez été
  nombreux »). Aftermovies « bientôt publiés ».
- **Teaser de l'annonce des dates (22/12/2026, vidéo de l'équipe « v10 avec musique », 37 s, vertical)** : sur l'accueil juste après le haut (`#teaser`, `src/components/TeaserAnnonce.astro`, données `src/data/teaser.ts` : `VideoObject` sur l'accueil, ligne dans `llms.txt`). Vidéo réencodée pour le web (`public/medias/teaser/2027-annonce-dates.mp4` : 720 × 1280, deux passes ≈ 1,75 Mb/s, AAC 128 k, `+faststart` : 48 → 8,8 Mo), **téléchargée seulement au clic** ; avant, la miniature de l'équipe (AVIF/WebP, chargée à l'approche) et un bouton lecture rose ; à la fin, la miniature revient (« Revoir le teaser »). Textes à l'écran retranscrits pour les lecteurs d'écran (`transcription`). Contenu vérifié image par image : bénévoles en t-shirt rose présentés comme l'équipe, aucune marque, pas d'enfant reconnaissable. **Musique : libre de droits** (confirmé par Léo le 23/12/2026, pour les deux teasers ; titre et licence non transmis : si la licence demande un crédit, l'ajouter dans les mentions légales). **Teaser des bénévoles** (22/12/2026, « Recrutement bénévoles v9 avec musique », 47 s) : en haut de la page Bénévoles, juste sous l'en-tête (`/benevoles/#teaser`, « Avant la magie, il y a la team », bouton « Je m'inscris »), même lecteur, `teaserBenevoles` dans `teaser.ts` (61 → 10 Mo). Musique libre de droits elle aussi. Les deux sections passent par `SectionTeaser.astro` (texte + vidéo) et `VideoVerticale.astro` (lecteur) ; une nouvelle vidéo verticale de l'équipe = une entrée `VideoEquipe` dans `teaser.ts` + `<SectionTeaser>` + `videoSchema()`.
- **Aftermovie (décembre 2026)** : l'équipe a envoyé 15 vols de drone FPV
  (liens OneDrive, 4K, ≈ 110 Go en tout : trop lourds à télécharger ; les
  versions HD se récupèrent par le lecteur OneDrive, en morceaux de 5 s).
  Seuls **DJI_0084 et DJI_0083** sont tournés au crépuscule pendant le
  festival (scène éclairée, orangerie violette, allée illuminée avec du
  public, tours du château fort et douves, panoramas) ; les 13 autres sont de
  jour, pendant le montage (domaine, scènes, tentes, orangerie vide).
  **Décision : ne pas utiliser d'images d'autres événements pour faire croire
  à plus de monde** (droits d'auteur, publicité trompeuse). Pistes proposées :
  teaser 2027 « Le miroir se rouvre » (drone + photos 2026 animées + magie),
  vidéos des festivaliers, bénévoles et du vidéaste 2026 (avec accord), et un
  vrai tournage de nuit en 2027. En attente : une musique (droits) et les
  vidéos 2026. Vidéos Instagram (illisibles sans connexion, donc à envoyer en
  fichiers d'origine) : le reel de @flavie.prsn et du Domaine (photo de
  groupe de l'équipe et des bénévoles 2026 ; **accord de Flavie confirmé par
  l'équipe**, mais sa musique, Amy Macdonald, est protégée : à retirer) et la
  vidéo du **Bal des Ragondins Maudits** (Halloween, 31 octobre 2026,
  Orangerie, DJ Dranok, environ 300 personnes, avec @maolamagicienne) :
  utilisable en le disant, jamais présentée comme le festival de mai.
  **Teaser (décembre 2026)** : v1 avec photos refusée (« que des vidéos ») ;
  **v3 envoyée à l'équipe** (67 s, 16:9 et 9:16, sans musique, cartons aux
  couleurs du site) : grande scène éclairée avec le public, bar des bénévoles
  (sans la fin où apparaît une marque de bière : pas d'alcool dans la
  communication), allée et manoir illuminés en rose et vert avec les
  festivaliers, pelouse et orangerie violette, tours du château, **la voyante**
  (le drone entre par une fenêtre, au ralenti ; animation 2026 à garder), cours
  vues du ciel, dates 2027. Plan d'ouverture en panorama retiré (pas aimé).
  v3 jugée « pas du tout assez dynamique » ; **v4** (≈ 45 s) : plans de 1,5 à
  3 s, drone accéléré, coups de zoom et éclairs aux coupes, vidéos iPhone de
  l'équipe ; voyante coupée **avant la dame qui a peur** ; plus de vidéo floue
  du bar (remplacée par l'originale, nette). **Les t-shirts roses ou verts au
  logo = bénévoles et techniciens** (pas le public) : leurs vidéos (montage,
  briefing, bar, régie, fête de l'équipe) vont dans un passage « Dans les
  coulisses », jamais présentées comme la foule du festival.
  **Jeux en bois** (autre animation 2026) : introuvables dans les vols drone ;
  vidéos de téléphone demandées. Musique : à ajouter dans Instagram (bibliothèque
  de l'appli) ou morceau aux droits fournis par l'équipe. Les fichiers et
  scripts de montage sont dans les notes de session, pas dans le dépôt.
- **La musique en 2026** (demande de l'équipe, décembre 2026 : « on dirait que
  c'est juste un festival de magie ») : parrain **Francis Lockwood** (pianiste)
  et, sur scène, The Procrastinators, Cherry Pop, Olivier Broca, Jay,
  Phil Figuera, Bernice Duo (noms dictés par l'équipe : **orthographe à
  vérifier**, introuvables en ligne). **Coup de cœur 2026 : Roabee**
  (orthographe confirmée par l'équipe ; chanteuse et son groupe), grand bloc
  avec photo (`public/medias/souvenirs/2026-concert-roabee.webp`, envoyée par
  l'équipe) dans la section musique, champ « Coup de cœur » de
  l'administration. L'équipe veut les faire revenir en 2027 : **ne pas les
  mettre dans la programmation 2027 tant que ce n'est pas confirmé** (ensuite :
  fiche « Artistes » publiée avec cette photo). Données modifiables dans l'administration
  (« Souvenirs 2026 > La musique en 2026 » : `musique2026` et
  `photosMusique` = les 4 photos de concerts). Composant `Musique2026.astro`
  (section `#musique`, avant la magie, sur Édition 2026 : parrain en arche
  dorée, noms en « billets », photos, puis « en 2027 : 24 groupes, artistes et
  DJ… têtes d'affiche » pour ne pas laisser croire à une programmation
  identique) ; carte d'accueil commune musique + magie (`Artistes2026.astro`,
  seule carte de « Retour sur 2026 » depuis le 13/12/2026) ; rappel sur la
  Programmation, `llms.txt`, données `Festival` 2026 (`performer`). La
  photothèque de la page Édition 2026 n'y répète pas les photos des sections
  musique et magie. Pas de genre musical attribué aux artistes de 2026 (non
  connu ; 2027 = pas de jazz).
- **La magie en 2026** (demande de l'équipe, décembre 2026 : « mettre plus en
  avant le récap sur les magiciens ») : **close-up pendant les deux jours** et
  **spectacle de magie sur scène par Antonio et Mao la magicienne** (noms
  donnés par l'équipe : artistes de 2026, donc publiables ; orthographe exacte
  à faire confirmer). Composant `src/components/Magie2026.astro` : section
  complète `#magie` sur Édition 2026 (2 cartes + 5 photos : une grande puis
  2 × 2 sur téléphone, 5 en ligne sur grand écran), carte commune musique + magie
  dans « Retour sur 2026 » de l'accueil (`Artistes2026.astro`), phrase avec lien sous les plateaux de la
  Programmation, `llms.txt`, données `Festival` 2026 (`performer`). Photos
  envoyées par l'équipe (`public/medias/souvenirs/2026-magie-*.webp`),
  vérifiées sans doublon ; sur `2026-magie-close-up-table.webp`, le visage
  d'un enfant (t-shirt à requins, au bord gauche) est **flouté**. Le public
  est reconnaissable sur plusieurs photos : accord à vérifier par l'équipe.
  Les légendes ne nomment pas les magiciens (on ne sait pas qui est sur
  quelle photo). Photothèque : `visionneuse={false}` pour une 2e galerie sur
  la même page.

## La page d'accueil : l'entrée par le miroir

- **Demande de l'équipe (novembre 2026)** : quand on arrive sur le site, on ne
  voit **que le miroir** de l'affiche de la graphiste et la phrase « Cliquez sur
  le miroir pour entrer » (« Touchez » sur téléphone) : pas de menu, pas de
  défilement. **En cliquant sur le miroir, on entre dans le site** : le haut de
  l'accueil sur **fond noir** (logo, festival de musique et de magie, lieu,
  dates, genres, têtes d'affiche, boutons Billetterie et Programmation), puis
  toutes les sections de l'accueil, le menu, le pied de page et toutes les pages.
- Technique : l'entrée (`.entree`) est un écran fixe par-dessus la page ; tout
  le contenu de l'accueil reste dans le HTML (bon pour Google). Un petit script
  dans le `<head>` affiche le miroir **à l'arrivée sur le site** (adresse
  tapée, favori, lien WhatsApp, Facebook, Instagram, e-mail) et à chaque
  rechargement de cette arrivée (pour pouvoir le montrer). **Pas de miroir**
  (décembre 2026, demande de l'équipe : « il revient à chaque retour sur
  l'accueil ») : en revenant à l'accueil depuis une autre page du site (logo,
  liens : `document.referrer` du même site), avec le bouton « retour »
  (navigation `back_forward`), depuis un moteur de recherche ou un assistant IA
  (Google, Bing, DuckDuckGo, Qwant, Ecosia, ChatGPT, Perplexity, Claude,
  Copilot, Gemini, Mistral… : Google pénalise les écrans qui cachent le contenu,
  « interstitiels intrusifs »), et avec l'adresse `/#site`. **`/#miroir` force
  le miroir** (pour le montrer). Sans JavaScript : le site s'affiche
  directement. **Robots des moteurs et des assistants (12/12/2026)** :
  Googlebot, Bingbot, DuckDuckBot, Applebot, Qwant, OAI-SearchBot, GPTBot,
  PerplexityBot, ClaudeBot… (liste `robot` du script, reconnus à leur
  `userAgent`) voient l'accueil **sans le miroir**, exactement comme un
  visiteur venu de Google (même HTML, même texte : pas de « cloaking »).
  Avant, Google ne voyait que le miroir, le reste de la page étant caché
  (`content-visibility: hidden`) et inerte. Les visiteurs et Lighthouse
  gardent le miroir (notes mesurées honnêtes). Un nom de téléphone qui
  contient « bot » (CUBOT) garde le miroir : la liste ne contient que des
  noms de robots complets. Les 9 cas sont testés (batterie, partie
  « miroir »).
- L'affiche est reproduite **au pixel près** : miroir doré, sol en damier,
  escalier, positions relevées sur l'affiche de 848 × 1200 (commentaires de
  `.affiche` dans `index.astro`). Dans le miroir, **seul le titre** (le logo),
  un peu plus grand que sur l'affiche, centré dans l'ouverture.
- Dans l'affiche, le miroir n'est pas tout à fait centré : marches et damier
  sont un peu à droite du miroir. L'affiche est décalée de 1,63 % : le point de
  fuite du damier et l'escalier tombent pile au milieu de l'écran (carreaux
  bien droits). **Puis, à la demande de l'équipe (novembre 2026, sur
  téléphone : « c'est pas centré »), le miroir lui-même est décalé de 1,97 %
  vers la droite** (cadre, titre, eau, bouton ; halo du fond et texte « Touchez
  le miroir » recentrés aussi, `0.5163` dans `miroir-eau.ts`) : miroir,
  escalier et damier sont maintenant tous au milieu de l'écran. Ne pas revenir
  aux positions exactes de l'affiche.
- **Les étoiles derrière le miroir sont celles de la graphiste** : un ciel
  étoilé fait par nous (01/12/2026) a été **retiré le 02/12/2026** à la demande
  de l'équipe, pour respecter son travail. Le 08/12/2026, la graphiste a envoyé
  son propre fond étoilé (PDF + SVG : le miroir sur un ciel vert étoilé) et
  l'équipe a demandé de le mettre. Ses étoiles sont isolées de son image par
  `python3 -I outils/ciel-etoiles.py IMAGE.png public/brouillon/ciel-etoiles.webp`
  (étoiles blanches + opacité, sans grain, cadre ni titre), posées à la même
  échelle et à la même place autour du miroir que sur son visuel
  (`.affiche__ciel` dans `index.astro`), répétées au-delà sur les grands écrans,
  fixes comme sur son visuel, et redessinées dans l'eau du miroir (`CIEL` dans
  `miroir-eau.ts`, mêmes valeurs). Ne pas toucher à l'écran du miroir ni
  réinterpréter ses visuels de notre côté : les changements de l'univers
  graphique viennent d'elle.
- Le sol est un SVG extensible qui reproduit celui de la graphiste (mêmes
  couleurs, même perspective, même découpe) pour remplir tout l'écran :
  `python3 -I outils/sol-damier.py public/brouillon/sol-damier.webp public/brouillon/sol-damier.svg`
  (à relancer si la graphiste change son sol).
- **L'eau du miroir** (`src/scripts/miroir-eau.ts`, WebGL sans bibliothèque) :
  au survol ou au toucher, de petites vagues partent comme un caillou tombé
  dans l'eau et le titre ondule ; une goutte tombe aussi toute seule de temps
  en temps (plus souvent sur téléphone). Le canvas redessine le dégradé, les
  étoiles de la graphiste, le grain et le logo (à l'identique), découpé à la forme de l'ouverture
  (`cadre-or.json`). Il est posé **au-dessus** du vrai titre HTML et
  transparent s'il est effacé : si l'eau ne peut pas s'afficher (pas de WebGL,
  téléphone qui perd le contexte WebGL…), on voit le titre normal, jamais un
  miroir noir. Au clic, on laisse voir la vague (0,33 s depuis le 13/12/2026) avant de plonger.
- **Entrée** : uniquement en cliquant ou touchant le miroir (vrai bouton,
  clavier compris). Grosse vague, l'affiche grandit autour du miroir, tout passe
  au noir et le site apparaît (titre puis infos). **Accélérée le 13/12/2026**
  (Léo : « le site met trop de temps ») : vague 0,33 s + plongée 0,52 s
  (avant 0,65 + 0,75), puis titre en 0,55 s et infos en 0,45 s (avant 1,4 s
  et 1 s après 0,6 s) : tout est là en ≈ 1,5 s au lieu de ≈ 3 s.
  L'entrée a l'ancre `id="miroir"` (lien « Traverser le miroir » d'À propos). Tant que le
  miroir est affiché, le reste de la page est inaccessible (`inert`).
- **Chargement** (décembre 2026) : les images de l'affiche (cadre, sol,
  escalier) ont un `data-src` et ne se chargent que si le miroir est affiché
  (le script du `<head>` les précharge alors en priorité) : quand on arrive
  sans le miroir (moteur de recherche, retour), l'accueil ne les télécharge pas.
- **Toute la 3D a été retirée** à la demande de l'équipe (« pas très beau ») :
  le haut de l'accueil est sur fond noir. La dernière version est archivée dans
  `archives/3d/monde-peinture.ts` (voir le LISEZMOI). La graphiste va dessiner le
  monde **en illustrations par calques**, que le site animera (profondeur,
  lucioles, reflets, brume, personnages), probablement derrière ce fond noir.
- Avec « réduire les animations » : pas de vagues ni de zoom, le noir arrive
  en fondu.
- Note : l'affiche de la graphiste indique « 42350 », le bon code postal est
  **45230**.
- Inspirations envoyées par l'équipe (ne pas utiliser telles quelles, droits
  inconnus) : forêt de champignons lumineux, îles flottantes, jardin au clair
  de lune, martin-pêcheur, pic noir, effraie, renard, ragondin, fritillaire,
  citron, caloptéryx, lucioles, photo du château (ruines du domaine : deux
  tours rondes sans toit, mur en briques à arcades, douves, lavande, peupliers).
- Pas de son pour l'instant (à décider, droits sur la musique nécessaires).

## Accessibilité (11/12/2026, Léo : « 100 sur 100, voire plus »)

- Boutons « Réduire les animations » et « Contraste renforcé » (pied de page,
  cabinet, page Accessibilité ; `ReglagesAffichage.astro`), gardés dans le
  navigateur (`ragondins-mouvement`, `ragondins-contraste`, posés dans le
  `<head>` par Base.astro). Ils font EXACTEMENT comme les réglages de
  l'appareil : `outils/preferences-css.mjs` recopie chaque
  `@media (prefers-reduced-motion: reduce)` / `(prefers-contrast: more)` pour
  `html[data-mouvement="reduit"]` / `[data-contraste="renforce"]` ; en JS,
  toujours `mouvementReduit()` et `surChangement()`
  (`src/scripts/preferences.ts`), jamais `matchMedia` directement.
- Contraste renforcé : rose #ffc8e0, or #e6c88c, or foncé #c9a066, textes
  doux crème, liens soulignés. Mode normal : couleurs de la graphiste (AA).
  Les ors en dégradé (dates, chiffres) restent un peu sous AAA (≈ 6:1) en
  contraste renforcé.
- **Audit « au-delà d'axe » (13/12/2026)**, corrigé :
  - photothèques : contour du focus posé sur la case (`li:has(…:focus-visible)`),
    le bouton rognait le sien ; nom « Agrandir la photo : … » ;
  - carrousel : `aria-disabled` au lieu de `disabled` (un bouton désactivé
    perdait le focus au bout de la rangée) ;
  - **2e lien d'évitement « Réduire les animations »** (Base.astro, visible
    au focus, même réglage que le pied de page ; un seul écouteur de clic
    dans `ReglagesAffichage.astro` pour tous les `[data-reglage]`) ; ruban
    en pause au survol ;
  - contenus décoratifs en CSS : toujours `content: "x"; content: "x" / "";`
    (sinon le « + » des FAQ entrait dans le nom lu) ;
  - confirmations : zone `role="status"` **toujours présente et vide**,
    remplie à l'envoi (newsletter : `.newsletter__merci:empty` caché ;
    formulaires : `.formulaire__annonce` en sr-only, le bloc d'aide hors de
    la zone) ; idem bandeau « Curiosité découverte » (`data-decouverte-annonce`) ;
  - formulaires : « Les champs marqués d'une étoile (*) sont obligatoires »
    avant le premier champ ; bordure des champs crème à 0,4 (3,9:1) ;
  - liens : « Demander par e-mail : <ressource> » (Presse), « Ça
    m'intéresse : <offre> » (Partenaires, au lieu du masculin « Je suis
    intéressé »), cartes des jours « L'éveil : le programme du vendredi
    28 mai » ; dates lues « 28 au 30 » ; vitrines lues en chiffres
    (« Vitrine 6 sur 6 ») ;
  - cabinet au niveau AA : sceau de la boutique en cire `#a83068`, note du
    registre `#5b4a2c`, plaques `#1a1005` ;
  - compte à rebours : une mise à jour par minute, sans secondes, avec
    « réduire les animations » ; vidéos : le focus passe au lecteur ;
    légende des clips lue une seule fois (`aria-labelledby`) ;
  - zoom 400 % (moins de 288 px de haut) : en-tête non fixe ; débordements
    à 320 px avec texte espacé (étagère du cabinet, Musique 2026, rareté de
    l'album) ; Windows contraste élevé : texte des cartes photo sur `Canvas`.
  - **Bug trouvé au passage** : `preferences-css.mjs` recopiait
    `@view-transition { navigation: none }` sans condition, ce qui coupait
    le fondu enchaîné **pour tout le monde**, sur tout le site. Il ne le
    recopie plus (le bouton du site saute le fondu par `pagereveal`, Base.astro).
  - **Choix laissés tels quels** : gouttes automatiques de l'eau du miroir et
    indice qui respire (écran du miroir, on n'y touche pas ; coupés avec
    « réduire les animations » de l'appareil) ; pas de la platine 22-23 px
    (AA respecté par l'espacement, pas AAA) ; `touch-action: none` sur la
    grille du tour pendant le tour (le pincement marche ailleurs).
- Contraste élevé de Windows (`forced-colors`) : règles dans global.css et dans
  les composants (burger, platine, boutique, points des cartes, fenêtre de
  partage). Un nouvel indicateur dessiné en fond, dégradé ou ombre disparaît
  dans ce mode : lui donner une règle `forced-colors`.
- Tour de cartes : chaque étape est lue en entier (zone `aria-live`), consigne
  pour lecteur d'écran sous le tableau ; ne jamais y révéler le secret.
- Cartes à collectionner : textes d'au moins 9 px (10 px dès 280 px de
  carte), rareté lue « carte 1 sur 6 » (`totalLu`, symboles.ts) ; depuis
  les « Cartes Mystères » (23/12/2026), crème sur rose ≈ 3,7 à 4,3:1 (dessin
  de la graphiste), adouci par une ombre.
- Liens du texte : 24 px de haut ; actions principales 44 px ; titres :
  `overflow-wrap`.
- Page `/accessibilite/` : déclaration (audit interne, non certifié), à mettre
  à jour après chaque gros changement ; elle ne parle que du site (aucune
  information d'accessibilité du lieu, décision du 15/12/2026).
- Contrôles du 11/12/2026 : axe 0 erreur (WCAG 2.2 AA + bonnes pratiques) sur
  les 26 pages à 390 et 1280 px et dans 46 états des jeux ; texte espacé
  (1.4.12) et zoom 400 % sans rien de coupé. **Manque : un test par une
  personne aveugle ou malvoyante (NVDA, VoiceOver, TalkBack)**, et un vrai
  Windows en contraste élevé.
- **Partage des images** (`src/scripts/partage-image.ts`, 11/12/2026, Léo ne
  pouvait pas partager sa carte depuis l'aperçu) : feuille de partage du
  téléphone si possible ; sinon une fenêtre montre l'image avec « Enregistrer
  l'image », l'appui long ou le clic droit, et « Copier le lien ». Jamais de
  téléchargement à l'aveugle (bloqué dans les navigateurs intégrés
  d'Instagram et Facebook, et dans l'aperçu).

## Référencement et « GEO » (priorité de l'équipe)

- **Publics visés** : Paris et l'Île-de-France, le Loiret (Orléans, Montargis,
  Gien), et les grandes villes autour (Fontainebleau, Melun, Auxerre, Sens…).
- Chaque page a un titre (≈ 70 caractères max avec le suffixe du nom) et une
  description (≤ 160) uniques, avec les mots-clés locaux (props de
  `Base.astro` ; `nomCourt` pour le fil d'Ariane, `indexer={false}` pour la 404).
- Page **« Venir au festival »** (`venir.astro`) : temps de trajet depuis
  Paris, l'Île-de-France, le Loiret, l'Yonne et le Cher (données `trajets`
  dans `site.ts`), train, covoiturage, FAQ. **Temps de trajet, gares et
  navettes : estimations à faire valider par l'équipe.**
- Accueil : phrase d'introduction factuelle (qui, quoi, où, quand) et fiche
  « Le festival en bref », faciles à citer par Google et les assistants IA
  (le miroir est par-dessus, mais tout ce contenu est dans le HTML).
- Données structurées (`site.ts`) : `WebSite` + `Organization` (accueil),
  `Festival` avec les trois jours, lieu géolocalisé, `Place` (domaine, venir),
  `FAQPage` (infos, venir), fil d'Ariane sur toutes les pages intérieures.
- Balises : robots, canonique, hreflang fr-FR, Open Graph et Twitter complets,
  balises géographiques (FR-45, point de l'adresse depuis le 13/12/2026, voir
  plus bas).
- **GEO** (assistants IA) : `/llms.txt` (résumé du festival généré depuis
  `site.ts`, `src/pages/llms.txt.ts`) ; `robots.txt` autorise explicitement
  les robots des moteurs et des assistants (GPTBot, ClaudeBot, PerplexityBot…).
- Plan du site généré automatiquement (`@astrojs/sitemap`, avec date de mise
  à jour).
- Logo de l'accueil en trois tailles (`srcset`) pour charger vite sur téléphone.
- Adresses officielles avec barre finale : les liens internes s'écrivent
  `/programmation/`, jamais `/programmation`.
- Adresse du site : `https://lesragondinsfarfelus.com` (dans `astro.config.mjs`,
  `public/robots.txt`, `src/data/site.ts` et `public/CNAME`).
- Images de partage : `public/brouillon/partage.jpg` (accueil, affiche) et une
  par page dans `public/partage/` (1200×630, photo + logo), fabriquées par
  `python3 -I outils/images-partage.py` (liste des photos sources dans le
  script) ; aussi `festival-16x9/4x3/1x1.jpg` pour les données « Festival »
  (formats demandés par Google).
- **Renforcement SEO/GEO (novembre 2026)** :
  - titre principal (h1) des pages intérieures = surtitre avec mots-clés +
    titre (« Billetterie du festival 2027 : Votre billet pour l'autre monde »),
    même apparence (`EnTetePage.astro`) ;
  - FAQ structurées aussi sur Billetterie, Cashless et Bénévoles ; vidéos des
    bénévoles en `VideoObject` ; Domaine en `Place` + `TouristAttraction` avec
    ses 9 lieux (`containsPlace`) et photos ; Édition 2026 en `Festival` passé
    (30-31 mai 2026, photos, 18 partenaires en `sponsor`) ; Organisation
    enrichie (association 7 DE COEUR en `parentOrganization` avec SIRET,
    contact, adresse, date de création) ;
  - `llms.txt` enrichi (lieux, 2026, bénévoles, questions fréquentes) et
    **`/llms-full.txt`** : le texte de toutes les pages, et **photos ajoutées
    au plan du site** (sitemap images), par l'intégration
    `outils/referencement.mjs` (fin de construction, sans bibliothèque) ;
  - `robots.txt` : plus de robots d'assistants autorisés (DuckAssistBot,
    meta-externalagent, Amazonbot, MistralAI-User, CCBot…) ;
  - **IndexNow** : après chaque mise en ligne, le job `signaler` du workflow
    envoie toutes les adresses du plan du site à Bing (qui alimente ChatGPT,
    Copilot, DuckDuckGo, Qwant), Yandex, Seznam, Naver. Clé publique :
    `public/070ec91cfce7ceb1224b9c9875dcca25.txt` (ne pas supprimer) ;
  - codes de vérification Google Search Console et Bing Webmaster Tools :
    champs de l'administration (« Liens et contact »), balises `meta` ajoutées
    automatiquement (`verification` dans `site.ts`) ;
  - photos vérifiées sans doublon (comparaison visuelle de toutes les images ;
    seule reprise voulue : logos partenaires sur 2 pages ; les 4 photos 2026
    de l'accueil ont été retirées le 13/12/2026).
- **SEO/GEO encore plus loin (13/12/2026, Léo : « améliore tout »)** :
  - **le lieu sans ambiguïté** : Sainte-Geneviève-des-Bois existe aussi dans
    l'Essonne (91), au sud de Paris (`festival.lieu.homonyme`). FAQ Venir
    « Quelle Sainte-Geneviève-des-Bois : Loiret ou Essonne ? », section
    « À ne pas confondre » de `llms.txt`, et le lieu relié (`containedInPlace`)
    à la commune, au Loiret et à la région, avec leurs fiches Wikidata
    (Q1423876, code postal 45230 vérifié ; Q12574 ; Q13947) et Wikipédia ;
    `hasMap` partout. **Coordonnées** : le point du n° 971 dans la Base
    Adresse Nationale (géocodeur de l'IGN), 47.8038 / 2.8398, au hameau de
    Briquemault (avant : le bourg, à 2 km). À noter : la BAN nomme la voie
    « chemin de Briquemault » (le domaine écrit « route ») ;
  - **`llms.txt` réorganisé** : faits clés, nouveau en 2027 (trois jours au
    lieu de deux, château fort illuminé), programme jour par jour, artistes
    publiés listés tout seuls (sinon « aucun nom annoncé »), **« Pas encore
    annoncé »** (noms, tarifs, horaires, concours, navettes, remboursement :
    pour qu'aucun assistant n'invente un prix ou un nom ; noms et
    tarifs en sortent tout seuls à la publication d'un artiste ou du lien de
    billetterie, **les autres lignes sont à retirer à la main** quand
    l'information est publiée), « À ne pas confondre », FAQ (prix, Essonne,
    close-up, week-end depuis Paris, horaires). Ces trois sections ouvrent
    aussi `llms-full.txt` ; chaque version Markdown se termine par la
    présentation du festival (dates, lieu, organisateur) et ses questions de
    FAQ sont en gras (`outils/referencement.mjs`) ;
  - **données structurées** : les pass nommés (`offers`, sans prix), chaque
    jour avec `@id` (`/#festival-vendredi`…), `url`
    (`/programmation/#vendredi`) et public (`audience`) ; artistes avec
    `@id` `/artistes/<slug>/#artiste`, reliés à leur jour (groupe : `event`,
    magicien : `performerIn`, qui n'existe que pour une personne) ;
    organisation : `slogan`, `contactPoint`, association avec siège,
    `legalName` et `iso6523Code` (SIRET) ; site : `description`, `about` ;
    série : `eventSchedule` annuel ; `about` de chaque page selon son sujet
    (`sujetsDePage`, `site.ts`). Validé contre le vocabulaire schema.org
    (types, propriétés, domaines) : 0 erreur ;
  - **FAQ ajoutées** : Billetterie « Combien coûtent les pass ? » (tarifs pas
    encore fixés), À propos « Qu'est-ce qui change en 2027 ? », Venir (Essonne).
    `robots.txt` : un commentaire mène à `llms.txt`.

## À décider

- Formulaires bénévoles / partenaires / presse : outil externe (Tally
  conseillé) ou garder l'envoi par la messagerie.
- Langues : français seul ou français + anglais.
- Son d'ambiance sur l'entrée 3D.

## Technique

- `npm install` puis `npm run dev` pour travailler, `npm run build` pour
  construire le site dans `dist/`.
- Pages : `src/pages/`. Mise en page commune : `src/layouts/Base.astro`.
  En-tête et pied de page : `src/components/`.
- Couleurs, polices et boutons communs : `src/styles/global.css`.
- Aperçu partageable (Artifact) : `npm run build` puis
  `python3 -I outils/apercu.py dist <dossier>` produit des pages autonomes
  (CSS et JS intégrés, images publiées à côté).
- Poids : environ 1,3 Mo en tout (plus de 3D ni de Three.js).
- **Photos allégées** (décembre 2026) : à chaque construction,
  `outils/vignettes.mjs` (bibliothèque `sharp`) fabrique pour chaque photo de
  `public/medias/` (sauf `partenaires/`) des versions WebP de 480, 720, 960
  et 1600 px (720 depuis le 12/12/2026 : la bonne taille pour une photo de
  300 à 380 px sur téléphone ; `photo-480.webp`…, dans `dist/` seulement ; en
  `npm run dev`, à la demande). **En AVIF aussi depuis le 12/12/2026**
  (`photo-480.avif`…, qualité 50, effort 3 : à l'œil la même photo, 30 à
  50 % plus légère ; toutes les photos 8,4 → 5,6 Mo ; panorama du Domaine
  82 → 46 Ko). Les versions sont gardées dans `node_modules/.cache/vignettes`
  (repérées par le contenu de la photo) et fabriquées 4 à la fois : une
  construction complète prend ≈ 15 s de plus la première fois, rien
  ensuite. **Dans les pages, toujours `Photo.astro`** (`<picture>` : AVIF,
  sinon WebP), jamais un `<img>` avec `vignette()` à la main ; `<picture>`
  est en `display: contents` et `<source>` en `display: none` (global.css),
  donc la mise en page et les styles de la page restent ceux de l'`<img>`
  (vérifié : 222 photos à la même place à 390, 1280 et 1920 px). Outils :
  `vignette(src, largeur, format)` et `srcsetPhoto(src, largeurs, format)`
  (`src/lib/medias.ts`) ; la visionneuse garde l'originale ; le plan du
  site cite l'originale. Logo de l'accueil en trois
  tailles (`logo-petit` 564, `logo-moyen` 840, `logo` 1200). Poids d'une page
  entièrement parcourue sur téléphone : accueil 1,6 → 0,85 Mo, Édition 2026
  1,6 → 0,8 Mo, Bénévoles 4,1 → 1,8 Mo, Domaine 1,9 → 1,4 Mo.
- Liens du pied de page : zone de toucher d'au moins 32 px de haut.
- **En-tête et pied de page sur téléphone (13/12/2026, Léo : « le header
  n'est pas jusqu'en haut, c'est bizarre » ; « le pied de page est un peu
  large, en plus petit »)** :
  - sous 1100 px (menu burger) **et sur tout écran tactile**, l'en-tête est
    une **barre noire unie** (`var(--nuit)`, sans flou ni transparence ;
    tout en haut de l'accueil elle reste transparente sur le ciel), **plus un
    prolongement au-dessus de l'écran** (`.entete::before`, 9rem, de la
    couleur de la barre). Raison (capture de Léo sur iPhone) : Safari 26
    place les éléments fixes **sous** l'heure et la batterie mais continue
    d'y dessiner la page, qu'on voyait défiler au-dessus de l'en-tête ; il
    est censé y prolonger la couleur d'un en-tête fixe, ce qu'il ne faisait
    pas avec la barre translucide floutée. Le prolongement recouvre cette
    zone dans tous les cas ; ailleurs il est hors de l'écran. Sur ordinateur
    (souris), la barre translucide floutée reste ;
  - `theme-color` (barre de l'heure sur Android) = **`#040b0a`**, le noir de
    l'en-tête, **cabinet compris** (avant : vert `#083d3d` dans le cabinet,
    `#050807` ailleurs : une bande d'une autre couleur au-dessus de
    l'en-tête) ; même couleur dans `manifest.webmanifest`. **Ne pas
    remettre de couleur différente de celle de l'en-tête** ;
  - pied de page du téléphone resserré : 1 170 → 820 px de haut sur un
    iPhone 13 (il tient dans un écran) : petit logo avec le festival à côté,
    liens en 14 px (toujours 32 px de zone de toucher), interrupteurs
    « Affichage » et liens légaux plus petits, morceau « Festival de musique
    et de magie » du bas masqué (déjà à côté du logo). Ordinateur inchangé ;
  - corrigé en passant : les morceaux du bas (« © … · Édité par… »)
    étaient collés (« Farfelus ·Édité ») : `{" "}` après chaque morceau ;
  - non testable ici : Safari sur un vrai iPhone (la batterie n'a que
    Chromium) : **à confirmer par Léo sur son téléphone**.
- **Accueil plus court sur téléphone (13/12/2026, Léo : « c'est ultra long
  sur téléphone… il y a trop de choses », puis le 14/12 : « fais encore plus
  petit »)** : 16,7 → 11,6 → 9,8 → **8,6 écrans** d'iPhone 13 (11 100 →
  5 740 px ; le dernier pas : l'invitation au cabinet retirée de l'accueil,
  sur tous les écrans).
  Rien n'est perdu : chaque contenu retiré reste sur sa page (menu, pied de
  page), et ce qui est seulement caché sur téléphone reste dans le HTML :
  - « Le festival en bref » se replie sur téléphone (une ligne « + » ; tout
    reste dans le HTML pour Google), ouvert sur ordinateur ;
  - les trois jours défilent de côté sur téléphone (plus empilés) ;
  - concours du costume : une ligne « Venez déguisés ! » sous les trois jours
    (la section complète reste sur Programmation ; prop `court` de
    `ConcoursCostume.astro` supprimée) ;
  - « Retour sur 2026 » sans les 4 photos (photothèque sur Édition 2026),
    seulement la carte musique + magie ;
  - section « Rejoindre l'aventure » (bénévoles, partenaires, presse)
    retirée de l'accueil ;
  - chiffres du lieu masqués sur téléphone ;
  - deuxième tour (14/12/2026), sur téléphone seulement : ruban de mots
    qui défile caché, marges des sections 56 → 40 px, bas du haut de page
    plus court, photos musique / magie / nature en 5:4 (au lieu de 4:5) et
    du lieu en 16:10, détail sous chaque pass caché (« Pass 3 jours »… restent
    des liens), paragraphe de « Retour sur 2026 » caché, carte 2026 réduite
    à la photo et au bouton (noms des artistes et magiciens sur Édition
    2026), newsletter :
    adresse et bouton sur une ligne dès 360 px et marges plus courtes
    (toutes les pages) ;
  - **pied de page en accordéon sur téléphone** (Le festival, Nous
    rejoindre, Nous trouver, Affichage) : 820 → 550 px. Ordinateur
    inchangé. Outil commun `src/scripts/replier.ts` : un bloc
    `data-replie-telephone` avec un titre `.repli__titre` et un
    `.repli__contenu` ; sous 40rem, le texte du titre passe dans un bouton
    (`aria-expanded`, `aria-controls`, « + »/« − » doré, styles
    `.repli__bouton` dans global.css) et le contenu est replié en
    `hidden="until-found"` (la recherche dans la page l'ouvre ; simple
    `hidden` forcé là où le navigateur ne le connaît pas, Safari) ;
    au-dessus de 40rem et sans JavaScript, titre et contenu normaux.
    **Pas de `<details>`/`<summary>`** : un titre dans un `summary` perd son
    rôle de titre pour certains lecteurs d'écran (VoiceOver sur iPhone) ;
    ici le titre reste un titre qui contient un bouton (modèle accordéon
    recommandé). Ne pas replier le groupe des réglages lui-même : son
    script le rend visible (d'où la boîte `.repli__contenu` autour).
- **Pages intérieures plus rapides sur téléphone (12/12/2026)** : les
  sections après la première (`main:has(> .ouverture-page) > .section`) sont
  en `content-visibility: auto` (global.css) : le haut s'affiche plus tôt et
  les photos du bas ne passent plus avant lui. **Rien ne doit déborder d'une
  section** (dessin coupé à son bord). Les hauteurs étant estimées, la tête
  de page (Base.astro) pose `html.tout-dessiner` (tout est dessiné tout de
  suite) sur une ancre à l'arrivée (`/infos/#contact`), un clic sur un lien
  de la même page, `hashchange`, un rechargement et un retour : sinon on
  tombait au mauvais endroit. À l'impression, tout est dessiné. Vidéos des
  bénévoles (`Clips.astro`) : l'image d'attente n'est posée qu'à l'approche
  (un `poster` se télécharge tout de suite). Lighthouse téléphone, machine
  calme : Domaine 91 → 96, Bénévoles 93 → 95.
- **Police des titres sur les pages intérieures (12/12/2026)** : comme dans
  le cabinet, le premier écran s'écrit avec un petit morceau de Fraunces
  (seulement ses lettres, 27 à 44 Ko au lieu de 118 ;
  `public/polices/premier-ecran/<page>.woff2`, OFL, `LICENCES.txt`), repris
  tout seul par `Base.astro` quand le fichier de la page existe ; la police
  entière suit au premier geste (`scripts/titres.ts`, sorti de `cabinet.ts`,
  appelé par `EnTetePage.astro`) et elle est retenue sur l'appareil
  (`ragondins-titres`). Chaque morceau déclare ses lettres
  (`unicode-range`, liste écrite par l'outil dans
  `src/data/polices-premier-ecran.json`). Newsletters : tout l'alphabet (74 Ko ;
  les titres des lettres, écrits dans l'administration, sont en haut).
  Programmation : seulement ses lettres (30 Ko) ; le bloc « Prochaine
  révélation » a la classe **`texte-administration`** (global.css) : une
  lettre absente du morceau y fait charger la police entière, pour lui
  seulement. **Ne jamais mettre « Fraunces Variable » dans la pile générale
  du premier écran** (essayé le 12/12/2026 : les titres plus bas dans la page
  la faisaient charger tout de suite sur 20 pages). **Après avoir changé le
  titre ou le haut d'une page intérieure** : `npm run build`,
  `node outils/polices-cabinet.mjs` (qui fait aussi le cabinet), puis
  reconstruire. Lighthouse téléphone : Bénévoles 95 → 99, Édition 2026
  97 → 99, Programmation 99-100 (morceau 74 → 30 Ko, le titre s'affiche à
  1,7-1,8 s au lieu de 2,1).
- **Audit du site en ligne (01/12/2026, Lighthouse téléphone)** : SEO 100 et
  accessibilité 100 partout ; performance 94 à 99 sur les pages intérieures,
  75 sur l'accueil (98 depuis le 10/12/2026, voir « Vitesse ») (l'eau du miroir en WebGL : en test, sans carte graphique,
  elle pèse sur le processeur ; sur un vrai téléphone elle est fluide ; la
  boucle s'arrête déjà quand l'eau est calme). Corrigé ensuite :
  - formulaires : plus d'attribut `action="mailto:…"` (Chrome le signalait
    « non sécurisé », note « bonnes pratiques » 79 sur Bénévoles) ; l'envoi
    passe par le script, le bouton est inactif sans JavaScript ;
  - logo de l'en-tête : `logo-mini.webp` (270 px, 25 Ko au lieu de 85),
    puis `logo-micro.webp` (180 px) en `srcset` (décembre 2026) ;
    cadre doré des pages intérieures : `cadre-or-500` / `-840` (décor très
    transparent) ;
  - CSS écrit dans chaque page (`build.inlineStylesheets: "always"`) ;
  - logos partenaires avec largeur et hauteur (lues par `sharp`) ;
  - données « Festival » : chaque jour (`subEvent`) a son lieu avec adresse,
    ses images, l'organisateur et les billets ;
  - titres raccourcis (Billetterie, Partenaires, Presse) ; description des
    mentions légales ; `llms.txt` : révélations et newsletter.
  Non modifiable : GitHub Pages met en cache 10 min seulement (note « cache »).
- **Vitesse (10/12/2026)** : Lighthouse téléphone 98 sur l'accueil (75-88
  avant) et 99-100 sur toutes les pages intérieures, CLS 0. L'eau du miroir
  (WebGL) démarre au premier geste ou 3,5 s après le chargement (le vrai
  titre HTML, identique à l'eau au repos, est visible en attendant) ;
  compilation des shaders sans bloquer ; sous le miroir, la suite de
  l'accueil n'est pas dessinée (`content-visibility: hidden`, tout reste dans
  le HTML) ; sections de l'accueil en `content-visibility: auto`. Polices de
  secours aux mesures de Fraunces et d'Outfit (plus de saut au chargement),
  Outfit préchargée partout, Fraunces hors accueil. Les 8 cas du miroir
  revérifiés.
- **Titre du miroir (10/12/2026)** : Léo trouvait que « le nom du festival
  n'apparaît plus au moment où on veut cliquer ». Cause : sur un réseau de
  téléphone, le logo (175 Ko, son grain coûte cher) arrivait après le cadre
  doré. Corrigé : logo en **AVIF** (`logo-480/640/840/1200.avif`, qualité 70,
  même grain, 2,5 fois plus léger ; WebP pour les anciens navigateurs, dans un
  `<picture>`), `sizes` calculés sur sa vraie largeur (60 % de l'affiche :
  `(max-aspect-ratio: 59/100) 70vw, 42vh`), **préchargé en premier** par le
  script du `<head>` (mêmes `imagesrcset`/`imagesizes`) ; cadre doré en trois
  tailles (`cadre-or-500/-840`, le même dessin redimensionné) ; contour vide
  des images sans `src` caché ; logo de l'en-tête en `fetchpriority="low"`.
  **Filet de sécurité de l'eau** (`titreDessine` dans `miroir-eau.ts`) : après
  le premier dessin, quelques points clairs des lettres sont relus dans le
  canvas ; si le titre n'y est pas (texture refusée par un téléphone), l'eau
  reste cachée et on voit le vrai titre. Pour refaire les AVIF :
  `sharp(logo.webp).resize({width}).avif({quality: 70, effort: 7})`.
  Lighthouse téléphone accueil : 98-99 (LCP 2,0 s simulé, au lieu de 2,3) ;
  100 demanderait de retoucher l'affiche, ce qu'on ne fait pas.
- **Référencement (10/12/2026)** : page **À propos** (`a-propos.astro` :
  l'association, l'histoire, les engagements, FAQ dont « le site officiel »
  contre la confusion avec un autre événement « Ragondin ») ; nœud `WebPage`
  sur chaque page (`typePage` de `Base.astro` : `AboutPage`,
  `CollectionPage`…), relié au site, au festival et à l'organisateur ;
  **dates de mise à jour réelles** tirées de git (`outils/dates-pages.mjs` :
  fichier de la page + contenus de l'administration qu'elle lit) pour le plan
  du site (`lastmod`), `dateModified` et « Page mise à jour le … » dans le
  pied de page (le workflow récupère tout l'historique, `fetch-depth: 0`) ;
  **flux RSS** `/rss.xml` (newsletters publiées + artistes dévoilés,
  annoncé dans chaque page et `llms.txt`).
- **SEO/GEO « à 100 » (11/12/2026)** : audit automatique de toutes les pages
  (`audit.cjs`, notes de session) : 0 défaut corrigeable ; restent seulement
  les données qui dépendent de l'équipe (prix et date de vente des billets,
  artistes). Lighthouse SEO 100 sur les 23 pages.
  - **Versions Markdown** : `outils/referencement.mjs` écrit
    `/<page>/index.html.md` pour chaque page référencée (convention llms.txt,
    liens absolus, plateaux de jeu `role="table|grid"` exclus), annoncées par
    `<link rel="alternate" type="text/markdown">` (`Base.astro`) et listées
    dans `llms.txt` ; `robots.txt` les interdit aux moteurs classiques
    (Googlebot, Bingbot, DuckDuckBot, Qwantbot, YandexBot : pas de doublons),
    les robots des assistants IA y ont accès. **Séparateurs (13/12/2026)** :
    deux éléments en ligne collés (« <span>JDS</span><span>Agenda</span> »,
    numéro et nom d'une vitrine) sont séparés par « · » si le texte suivant
    commence par une majuscule ou un chiffre (« 28 au 30 mai »,
    « Sainte-Geneviève-des-Bois » restent d'un seul tenant) ; un texte
    `sr-only` (« au », « · ») fait la liaison ; texte alternatif des logos
    partenaires repris ; « (nouvel onglet) » et réglages du cabinet retirés.
  - Données structurées : `organisationRef()` (organisateur complet) partout,
    jamais un organisateur réduit à son nom ; `autresNoms` = noms alternatifs
    du festival, de l'organisation et du site ; `lieuSchema()` toujours
    `["Place", "TouristAttraction"]`.
  - Photos : largeur et hauteur toujours renseignées (`src/lib/dimensions.ts`,
    lues par `sharp`).
  - Programmation : FAQ structurée (qui joue, styles mélangés les trois jours,
    close-up, enfants, concours, horaires). **Jamais deux fois la même
    question de FAQ sur deux pages.**
  - Questions sans réponse (à demander à l'équipe) : tarifs, jours du pass 2 jours,
    horaires, navettes, nourriture et boissons, pluie,
    âge minimum, gratuités 2027.
- **Typographie automatique** (décembre 2026) : `outils/typographie.mjs` pose
  à la construction les espaces insécables (avant : ; ? ! », après «) dans
  tout le site (texte, titres, alt, aria-label…), sauf l'administration,
  les scripts et le code. Inutile de les taper dans les textes. Depuis le
  13/12/2026 aussi : un nombre ne quitte pas son unité (« 1 h 30 »,
  « 45 min », « 20 % », « 30 mai 2027 ») et, sur les pages hors cabinet,
  les mots courts à trait d'union (« close-up », « e-mail », « au-delà »,
  14 signes au plus) sont entourés de `<span class="insecable">`, **jamais
  dans un lien, une question de FAQ (`summary`), un bouton, un h1/h2, une
  liste, un SVG ou `<title>`** : dans un élément en flex, les espaces autour
  du `<span>` disparaissent (« Leweek-enddans le Loiret », vu et corrigé).
- **Formulaires accessibles** : erreurs en français sous chaque champ
  (`aria-invalid` + `aria-describedby`), résumé annoncé, focus sur le premier
  champ à corriger (`Formulaire.astro`). **Menu** : Échap le ferme et rend le
  focus au burger ; il se ferme quand le focus ou un clic sort de l'en-tête.
- **Référencement** : titres de 65 caractères au plus, nom compris (le
  suffixe « · Les Ragondins Farfelus » en prend 25) ; mentions légales et
  confidentialité dans le plan du site ; pas de canonique ni de hreflang sur
  les pages `noindex` (404) ; `imageAlt` (prop de `Base.astro`) pour le texte
  de l'image de partage.
- **Données « Festival »** : `evenementSchema(siteUrl, artistes)` ajoute en
  `performer` de chaque jour les artistes publiés (`src/lib/artistes.ts`) ;
  billets en `PreOrder` tant que le lien de billetterie est vide, puis
  `InStock`. Les autres pages renvoient au festival par
  `{ "@id": "…/#festival" }`, jamais par un `Festival` incomplet.
- **Audit du 10/12/2026** (hors cabinet) : Lighthouse accessibilité, bonnes
  pratiques et SEO à 100 sur toutes les pages (404 : SEO 66, normal car
  `noindex`), axe sans erreur (menu ouvert, visionneuse, formulaires en
  erreur), clavier, 320 px, texte à 200 %.
- **Attention au nom** : un autre événement « Ragondin » existe (billetterie
  HelloAsso d'une autre association, août 2026). Toujours écrire le nom
  complet « Les Ragondins Farfelus » + « Loiret » / « Briquemault ».
- **Référencement « au-delà de 100 » (12/12/2026, Léo : « fais un
  référencement supérieur à 100 »)** : la note SEO de Lighthouse plafonne à
  100 (atteinte partout) ; le travail porte sur ce qu'elle ne mesure pas :
  - robots sans miroir sur l'accueil (voir « L'entrée par le miroir ») ;
  - **festival en `EventSeries`** (`serieSchema()`, `#serie`, accueil et
    À propos) : chaque édition (`#festival-2026`, `#festival`) a
    `superEvent` ; aide Google et les assistants à relier 2026 et 2027 au
    même festival ;
  - **liens dans le contenu** (pas seulement menu et pied de page) vers les
    pages qui n'en recevaient pas : « Le festival en bref » de l'accueil
    (Domaine, week-end dans le Loiret, À propos, ligne « Organisé par »),
    fiche de la Presse (Domaine, Programmation, édition 2026, À propos),
    boutons en bas du Domaine (Comment venir, Que voir autour du domaine),
    du Cashless (pass, Infos) et des Partenaires (Édition 2026), lien
    « Revivre l'édition 2026 » chez les Bénévoles ;
  - **constat (recherches du 12/12/2026)** : le site n'apparaît pas encore
    dans un moteur de recherche testé, même sur son nom ; les assistants
    citent surtout **la page festival du site du domaine**
    (`domainedebriquemault.com/festival`), qui dit encore « deux jours »,
    « été 2027 », « au profit de Handi'Chiens » et **ne renvoie pas vers
    lesragondinsfarfelus.com** : texte de remplacement proposé à l'équipe
    (le site du domaine n'est pas dans ce dépôt). Ensuite seulement,
    ajouter cette page en `sameAs` de `#serie`. La fiche JDS 2026 (« Festival
    de musique et de magie 2026 ») est aussi citée : à mettre à jour (kit
    notoriété) ;
  - **le plus gros gain reste la mise en ligne** : au 12/12/2026, 105
    modifications de la branche (À propos, RSS, versions Markdown, photos
    AVIF, robots sans miroir…) n'étaient pas encore sur le site en ligne :
    **tout est en ligne depuis le 13/12/2026** (avec le nouveau style).
- **Piège Astro** : un retour à la ligne entre un mot et un lien (ou un
  composant) en début de ligne suivante fait disparaître l'espace (« et<a »).
  Écrire `{" "}` en fin de ligne. Vérification : chercher dans `dist/` un
  caractère collé à `<a ` ou à `</a>`.
- Contenus éditables : collections Astro dans `src/content.config.ts`
  (artistes, lettres, presse) ; vidéos YouTube et lecteur Spotify chargés
  seulement au clic (RGPD) : `src/components/Video.astro`, `src/lib/medias.ts`.
  Avant le clic, **aucune requête vers YouTube, pas même la miniature**
  (12/12/2026 : fond aux couleurs du site avec le titre).
- **Batterie de vérifications (12/12/2026, Léo : « teste tout… je ne veux
  aucune erreur »)** : `npm run build` puis `node outils/verifier/tout.mjs`
  (`--sans=lighthouse`, `--seulement=pages,clics,…`, `--parties=510`,
  `--passages=3`), mode d'emploi dans `outils/verifier/LISEZMOI.md`. Elle
  lance son propre serveur qui compresse, **n'envoie rien** (Brevo intercepté ;
  pour les formulaires, on lit l'e-mail préparé) et écrit `verifier-rapport.md`
  (ignoré par git). Huit parties : pages (390, 768, 1280 px × normal, réduire
  les animations, contraste renforcé, + 1920 px : erreurs, CSP, 4xx/5xx,
  défilement horizontal, **images déformées**, axe), liens et boutons,
  formulaires et newsletter, les 9 cas du miroir, le cabinet de bout en bout
  (rideaux, sons, partage), **le tour de cartes en boucle** (doigt simulé,
  souris, clavier, doubles appuis, rafales ; preuve de tous les chemins ;
  24 variantes), le référencement, Lighthouse (téléphone et ordinateur,
  médiane de 3, cause de chaque note sous 100). **Lancer Lighthouse sur une
  machine calme** (rien d'autre en parallèle : sous charge, les notes de
  vitesse baissent de 5 à 8 points). Premier passage complet : 496 parties
  du tour sans erreur, 0 violation axe, SEO et accessibilité 100. Ce qu'elle
  ne peut pas tester : la vraie réception des e-mails (formulaires et
  newsletter, à faire par l'équipe avec une vraie adresse), les vrais
  téléphones, Safari et Firefox, Windows en contraste élevé, les lecteurs
  d'écran. (Vrai iPhone : essayé par Léo le 20/12/2026, « ça fonctionne
  super bien ».) Le site ne peut pas lire la réponse de Brevo (envoi sans CORS) :
  si Brevo refuse une adresse, « Merci » s'affiche quand même.
  `--pages=/infos/,/programmation/` limite à quelques pages (remesurer
  Lighthouse vite). La page `/hors-ligne/` est `noindex` exprès : son SEO
  66 n'est pas un échec (`PAGES_NOINDEX`, `lighthouse.mjs`).
- **Bilan de la session de 8 h (13/12/2026, machine calme, médiane de 3)** :
  batterie complète sans échec (590 vérifications des pages, boutons,
  formulaires, miroir et cabinet ; 510 parties du tour de cartes ;
  référencement ; 0 violation axe sur 274 affichages). Lighthouse
  **ordinateur : 100 / 100 / 100 / 100 sur toutes les pages** ; téléphone :
  accessibilité, bonnes pratiques et SEO 100 partout, performance 96 à 99
  (accueil 96 : l'affiche du miroir, qu'on ne retouche pas ; grimoire 96 ;
  Infos 96 : photo d'en-tête en portrait ; Bénévoles et Domaine 97 ;
  Programmation 93 → 98 après le réglage des photos d'en-tête : sur
  téléphone elles demandaient 150 % de l'écran et chargeaient la version
  1600 ; maintenant 110 %, toujours nettes sur un iPhone à écran 3×). Les
  pertes de vitesse viennent surtout du délai d'affichage simulé (processeur
  ralenti 4 fois) ; elles sont à juger sur un vrai téléphone.
- L'aperçu ignore l'administration et les versions e-mail des lettres (et
  retire la CSP, inutile dans l'aperçu).
- **Sécurité (décembre 2026, demande de l'équipe)** :
  - politique de sécurité du contenu (CSP) en `<meta>` dans chaque page
    (`politiqueSecurite` dans `site.ts`, seulement dans le site construit) :
    scripts du site seulement, cadres YouTube (nocookie) et Spotify, envois
    vers Brevo ; les services réglés dans l'administration (newsletter,
    billetterie, cashless, mesure d'audience) sont ajoutés tout seuls. **Pour
    intégrer un nouveau service (cadre, script), l'ajouter dans
    `politiqueSecurite`**, sinon le navigateur le bloque ;
  - `referrer` strict, `/.well-known/security.txt` (contact, expire fin
    2027 : à prolonger), SRI de l'administration ;
  - GitHub Pages ne permet pas d'en-têtes HTTP (HSTS, `frame-ancestors`) ;
  - conseils donnés à l'équipe : double authentification GitHub et OVH,
    « Enforce HTTPS » coché, chez OVH DNSSEC + enregistrement CAA
    (letsencrypt.org) + DMARC pour les e-mails.
- Icônes d'application (`apple-touch-icon.png`, `icone-192/512.png`,
  `icone-masquable-512.png`, dessin du `favicon.svg`) et
  `manifest.webmanifest` (ouverture sur `/#site`, sans le miroir).
- **Liens vers les magiciens cités** (demande de l'équipe, décembre 2026) :
  `magiciens2026` dans `site.ts` + `NomMagicien.astro` (nouvel onglet,
  `sameAs` dans les données structurées). Mao la magicienne : son Instagram
  (pas de site trouvé) ; Antonio : **lien à fournir par l'équipe** ;
  Laurent Langloys : pas cité pour l'instant.
- `public/brouillon/` : visuels de la graphiste (logo, miroir, escalier, sol,
  image de partage). **La graphiste a donné son accord (novembre 2026)** : ils
  sont maintenant dans le dépôt et seront publiés avec le site.

## Mise en ligne

- **Le site est en ligne depuis le 16 novembre 2026** : demande de fusion
  `leolangloys-glitch/lesragondinsfarfelus#1` fusionnée dans `main`,
  publication GitHub Actions réussie, domaine personnalisé enregistré dans
  Settings > Pages (l'adresse `leolangloys-glitch.github.io/lesragondinsfarfelus/`
  redirige vers lesragondinsfarfelus.com).
- Publication automatique : `.github/workflows/mise-en-ligne.yml` (à chaque
  modification de `main`, le site est reconstruit et publié sur GitHub Pages,
  environ 2 min). Il refuse de publier si les visuels de `public/brouillon/`
  manquent. Settings > Pages > Source = « GitHub Actions » (fait).
- Méthode de travail : on modifie une branche de travail (d'abord
  `claude/memoire-projet`, puis `claude/proposition-style`, qui contient
  tout depuis le 13/12/2026), puis on fusionne dans `main`. Soit l'équipe ouvre la demande de fusion et clique
  « Merge », soit **Claude le fait lui-même quand l'équipe le demande
  explicitement** (« mets en ligne », accord de l'équipe le 17/11/2026) :
  créer la demande de fusion vers `main` (API REST de GitHub, `gh api`),
  la fusionner, puis suivre la publication (onglet Actions) jusqu'aux trois
  coches vertes. Jamais sans demande. L'administration écrit
  directement dans `main` : bien partir de `origin/main` à jour.
- **Zone DNS chez OVH (faite le 16/11/2026, vérifiée sur le DNS public)** :
  4 A `@` vers 185.199.108.153, .109.153, .110.153, .111.153 ; 4 AAAA `@` vers
  2606:50c0:8000::153, 8001, 8002, 8003 ; `www` en CNAME vers
  `leolangloys-glitch.github.io.`. Supprimés : l'ancien A et AAAA de
  l'hébergement OVH (51.91.236.255, 2001:41d0:301::29), la redirection OVH
  (`@ TXT "1|www…"`), `www` A/AAAA/TXT `3|welcome`. **Gardés intacts** : MX,
  SPF, DKIM (`ovhmo-selector-*`), mail, pop3, smtp, imap, SRV, autoconfig,
  autodiscover, ftp, NS. Dans la nouvelle interface OVH, la racine s'écrit `@`.
  Ajouté ensuite : `@ TXT "google-site-verification=…"` (Search Console) :
  **ne jamais le supprimer**, Google le revérifie.
- **Certificat HTTPS** : resté bloqué à « 1 of 3, Certificate Requested »
  plusieurs heures (le site en https affichait une alerte) ; domaine retiré
  puis remis dans Settings > Pages le 16/11/2026 au soir, « DNS check
  successful » aussitôt ; certificat prêt le soir même. **HTTPS fonctionne
  depuis le 17/11/2026** (le job `signaler` lit le plan du site en https et
  IndexNow répond 202). Si le certificat rebloque un jour plus de 24 h : Remove
  puis Save dans Settings > Pages. Le job `signaler` échoue (sans gêner la mise
  en ligne) si le certificat n'est pas valide.
- **Publication bloquée (13/12/2026, `leolangloys-glitch/lesragondinsfarfelus#19`)** :
  le job `publier` est resté « deployment_queued » 10 min puis « Deployment
  failed, try again later » ; les relances du même run échouent aussi (même
  identifiant de publication = même commit). Une nouvelle demande de fusion
  (`#20`, nouveau commit) a échoué aussi ; **ce qui a marché : attendre une
  dizaine de minutes puis relancer les jobs en échec** (`rerun-failed-jobs`).
  Panne passagère de GitHub (incident en cours ce soir-là), pas du site.
- **Vitesse sur plusieurs appareils (13/12/2026, site en ligne, Lighthouse
  12.8.2 émulé dans Chromium, médiane de 3, script `appareils.mjs` des notes
  de session)** : petit Android en 4G lente 98 / 100 / 100 / 99 (accueil,
  Programmation, Billetterie, cabinet) ; Android milieu de gamme en 4G,
  iPhone récent, tablette et ordinateur portable : 100 partout ; vieil
  ordinateur en ADSL 99 / 100 / 100 / 99. Sous 100 : l'accueil (image du
  cadre doré de la graphiste, LCP 2,0 s sur petit Android) et les rideaux du
  cabinet. Ce ne sont pas de vrais appareils (ni Safari ni Firefox).
- **Google Search Console** : propriété « Domaine » validée par TXT chez OVH
  (16/11/2026). **Bing Webmaster Tools** : site importé depuis Search Console
  (16/11/2026). Plan du site : dans une propriété « Domaine », Search Console
  exige l'adresse complète `https://lesragondinsfarfelus.com/sitemap-index.xml`
  (pas seulement `sitemap-index.xml`). Fait le 17/11/2026 : plan du site
  envoyé, indexation demandée pour l'accueil, `/programmation/` et
  `/domaine/`. Première mise en ligne faite par Claude sur demande : PR
  `leolangloys-glitch/lesragondinsfarfelus#9` (17/11/2026). Puis
  `leolangloys-glitch/lesragondinsfarfelus#10` (01/12/2026 : photos allégées,
  juridique, compte à rebours, newsletter Brevo) et les corrections de l'audit.
- Mentions légales et confidentialité : éditeur association **7 DE COEUR**,
  association déclarée, siège à la mairie de Sainte-Geneviève-des-Bois, SIRET
  104 227 723 00012, contact contact@domainedebriquemault.com (aussi contact
  général sur la page Infos). **Décembre 2026** : durées de conservation
  écrites (newsletter : jusqu'à la désinscription, 3 ans sans ouverture ;
  bénévoles : l'édition + 2 ans ; partenaires, presse, messages : 3 ans après
  le dernier échange ; reçus fiscaux et comptabilité : 10 ans), section
  « Photos et vidéos » (confidentialité), crédits photo honnêtes + « droit à
  l'image » (retrait ou flou sur simple demande, accord des parents pour les
  enfants) dans les mentions légales, question « Des photos seront-elles
  prises ? » dans la FAQ Infos. Espace presse : plus de « libres de droits »
  (photos sur demande, pour parler du festival, avec crédit). **À faire par
  l'équipe** : recueillir l'accord écrit des personnes reconnaissables (et des
  parents pour les enfants) avant de publier une photo ; faire relire ces
  durées.
- Crédit de la graphiste (Cécilie Larroya, `festival.graphiste` dans
  `site.ts`) : mentions légales, pied de page de toutes les pages (son nom
  mène à `/a-propos/#univers`), ressources de l'espace presse et `llms.txt`.
  **Mise en valeur (Léo, 13/12/2026 : « plus haut que tout en bas de la
  page »)** : sur l'accueil, signature « Univers visuel imaginé par la
  graphiste Cécilie Larroya » sous la présentation du festival (2e écran,
  `.signature`) et ligne « Univers visuel » de la fiche « en bref » ; section
  **« L'univers visuel : Dessiné par Cécilie Larroya »** sur À propos
  (`#univers` : son logo tel quel sur le vert de son affiche, ce qu'elle a
  dessiné, bouton « Traverser le miroir » vers `/#miroir`) ; données
  structurées : `Person` `graphisteSchema()` (`/a-propos/#graphiste`), en
  `contributor` du festival 2027. Pas de lien vers son site ou son Instagram
  (inconnus : à demander à l'équipe). **Toujours rien sur l'écran du
  miroir** (décision de l'équipe, décembre 2026). Idée : une newsletter sur son univers visuel, si elle est
  d'accord (l'équipe lui demande).
- Ne jamais demander ni accepter les mots de passe OVH ou GitHub : l'équipe
  fait elle-même les réglages, on la guide.
- **Notoriété (10/12/2026)** : c'est le point faible (presque aucun site ne
  renvoie vers le festival). Kit pour l'équipe publié en page privée
  (Artifact « Kit notoriété Ragondins ») : fiche type, 17 démarches classées,
  4 e-mails prêts. À retenir : l'office de tourisme compétent est **Gâtinais
  Sud** (bureau de Châtillon-Coligny ; Montargis, Gien et Briare sont hors
  territoire), qui crée la fiche **Tourinsoft** (reprise par Tourisme Loiret,
  le Val de Loire, les offices, DATAtourisme) ; **L'Agenda du Loiret**
  (OpenAgenda du Département) ; JDS (fiche 2026 à mettre à jour) ; Festivals
  en France ; mairie (lien dans l'annuaire des associations, PanneauPocket) ;
  liens des 18 partenaires. Google n'affiche pas de cartes « événement » en
  France : passer par un post « Événement » sur la fiche Google du domaine.
- **DNS vérifié (10/12/2026)** : DNSSEC actif, SPF bon (`-all`), DKIM OVH.
  **Manquent** : CAA (`0 issue "letsencrypt.org"`) et DMARC (`_dmarc` TXT
  `v=DMARC1; p=none; adkim=r; aspf=r`, puis `p=quarantine` après un mois, en
  authentifiant d'abord le domaine dans Brevo si les newsletters partent d'une
  adresse du domaine). Pas de HSTS (GitHub Pages) : possible en passant par
  Cloudflare (gratuit), à décider avec l'équipe.
- Après : inscription du festival dans les agendas
  (OpenAgenda, Tourisme Loiret, offices de tourisme de Montargis et Gien, JDS,
  Facebook événement), jetons d'accès à
  l'administration. (Mesure d'audience : écartée pour l'instant par l'équipe.)

## Règles de travail

- **Exigence de Léo (12/12/2026)** : « minimum 100/100 sur tout », le
  référencement d'abord, une expérience parfaite, « je ne veux aucune
  erreur ». Avant de montrer un changement : construire, lancer la batterie
  de vérifications (`outils/verifier/tout.mjs`), et dire honnêtement chaque
  note sous 100 et sa cause, et ce qui n'a pas pu être testé ici.
- On s'inspire de la **structure** d'autres sites de festival, jamais de leur
  design, de leurs textes, de leurs images ni de leur code.
- **Accessibilité** prioritaire (public du festival) : contrastes suffisants,
  textes alternatifs sur les images, navigation au clavier, tailles de texte
  lisibles, respect de « réduire les animations ».
- Conçu d'abord pour le téléphone.
- **Dépôt public** : ne jamais y mettre de données personnelles (bénévoles,
  contacts, adresses e-mail privées), de mots de passe, ni d'informations
  internes (budget, artistes non confirmés, objectifs de fréquentation).
- Mentions légales obligatoires avant la mise en ligne.
- `main` = version en ligne. Les modifications se font sur une branche et sont
  validées par l'équipe avant d'être fusionnées.
- Tous les textes sont provisoires : à faire relire par l'équipe. Points à
  valider en priorité : FAQ cashless (paiement uniquement cashless, recharge
  sur place, remboursement, bracelet perdu), FAQ billetterie, avantages
  bénévoles, niveaux de partenariat, gratuité des moins de 11 ans (info 2026
  à reconfirmer).
