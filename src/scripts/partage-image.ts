// Partage d'une image du cabinet (story, carte, fond d'écran).
//
// 1. Téléphone : la feuille de partage du système (Instagram, WhatsApp…).
// 2. Sinon (ordinateur, navigateur intégré d'Instagram ou de Facebook, aperçu
//    qui bloque les téléchargements) : l'image s'affiche dans une fenêtre, avec
//    « Enregistrer l'image », l'appui long ou le clic droit, et le lien à copier.
//    On ne lance plus de téléchargement à l'aveugle : s'il est bloqué, le
//    visiteur ne voyait rien.
// Rien n'est envoyé : l'image est fabriquée et reste dans le navigateur.

export interface ImageAPartager {
  blob: Blob;
  /** Nom du fichier enregistré */
  nom: string;
  /** Titre de la feuille de partage */
  titre: string;
  /** Texte qui accompagne l'image (feuille de partage) */
  texte?: string;
  /** Lien de la page, proposé à la copie */
  lien?: string;
  /** Titre de la fenêtre (« Votre carte est prête ») */
  intitule?: string;
  /** Texte de remplacement de l'image */
  alt?: string;
}

export type Resultat = "partagee" | "annulee" | "montree";

// Les espaces insécables ne sont pas posées toutes seules dans les scripts
const NBSP = " ";

let fenetre: HTMLDialogElement | null = null;
let urlFichier = "";
let declencheur: HTMLElement | null = null;
// Le dernier bouton touché : si le bouton de partage perd le focus pendant
// que l'image se prépare (il est désactivé un instant), c'est lui qui le
// retrouve à la fermeture de la fenêtre (sinon le clavier repartait du haut).
// (Rien au chargement côté serveur : ce module est aussi lu à la construction.)
let dernierBouton: HTMLElement | null = null;
if (typeof document !== "undefined")
  document.addEventListener(
    "click",
    (e) => {
      const b = (e.target as Element | null)?.closest?.("button, a[href]");
      if (b instanceof HTMLElement) dernierBouton = b;
    },
    true,
  );

const lireDataUrl = (blob: Blob) =>
  new Promise<string>((ok, ko) => {
    const lecteur = new FileReader();
    lecteur.onload = () => ok(String(lecteur.result));
    lecteur.onerror = () => ko(lecteur.error);
    lecteur.readAsDataURL(blob);
  });

function construire(): HTMLDialogElement {
  const d = document.createElement("dialog");
  d.className = "fenetre-image";
  d.setAttribute("aria-labelledby", "fenetre-image-titre");
  d.innerHTML = `
    <div class="fenetre-image__haut">
      <h2 class="fenetre-image__titre" id="fenetre-image-titre"></h2>
      <button class="fenetre-image__fermer" type="button" data-fermer>
        <span aria-hidden="true">×</span><span class="sr-only">Fermer</span>
      </button>
    </div>
    <img class="fenetre-image__img" alt="" decoding="async" />
    <p class="fenetre-image__aide">
      Sur téléphone${NBSP}: appui long sur l'image, puis «${NBSP}Enregistrer${NBSP}».
      Sur ordinateur${NBSP}: le bouton ci-dessous, ou clic droit sur l'image.
    </p>
    <div class="fenetre-image__actions">
      <a class="bouton-laiton bouton-laiton--rose" data-enregistrer>Enregistrer l'image</a>
      <button class="bouton-laiton bouton-laiton--discret" type="button" data-copier hidden>Copier le lien</button>
    </div>
    <p class="fenetre-image__message" aria-live="polite" data-message></p>`;
  document.body.append(d);
  d.querySelector("[data-fermer]")!.addEventListener("click", () => d.close());
  // Un clic sur le fond (en dehors de la fenêtre) la ferme
  d.addEventListener("click", (e) => {
    if (e.target === d) d.close();
  });
  d.addEventListener("close", () => {
    if (urlFichier) URL.revokeObjectURL(urlFichier);
    urlFichier = "";
    declencheur?.focus();
  });
  return d;
}

function montrer(img: ImageAPartager, dataUrl: string) {
  fenetre ??= construire();
  const d = fenetre;
  const message = d.querySelector<HTMLElement>("[data-message]")!;
  message.textContent = "";
  d.querySelector("#fenetre-image-titre")!.textContent = img.intitule ?? "Votre image est prête";
  const image = d.querySelector<HTMLImageElement>(".fenetre-image__img")!;
  image.src = dataUrl;
  image.alt = img.alt ?? "L'image à partager";
  if (urlFichier) URL.revokeObjectURL(urlFichier);
  urlFichier = URL.createObjectURL(img.blob);
  const lienFichier = d.querySelector<HTMLAnchorElement>("[data-enregistrer]")!;
  lienFichier.href = urlFichier;
  lienFichier.download = img.nom;
  const copier = d.querySelector<HTMLButtonElement>("[data-copier]")!;
  copier.hidden = !img.lien;
  copier.onclick = async () => {
    if (!img.lien) return;
    try {
      await navigator.clipboard.writeText(img.lien);
      message.textContent = `Lien copié${NBSP}: collez-le où vous voulez${NBSP}!`;
    } catch {
      message.textContent = `Le lien${NBSP}: ${img.lien}`;
    }
  };
  const actif = document.activeElement;
  declencheur = actif instanceof HTMLElement && actif !== document.body ? actif : dernierBouton;
  d.showModal();
}

export async function partagerImage(img: ImageAPartager): Promise<Resultat> {
  const fichier = new File([img.blob], img.nom, { type: img.blob.type });
  if (navigator.canShare?.({ files: [fichier] })) {
    try {
      await navigator.share({
        files: [fichier],
        title: img.titre,
        ...(img.texte || img.lien ? { text: [img.texte, img.lien].filter(Boolean).join(" ") } : {}),
      });
      return "partagee";
    } catch (e) {
      if ((e as DOMException).name === "AbortError") return "annulee";
      // Partage refusé (navigateur intégré, cadre…) : on montre l'image
    }
  }
  montrer(img, await lireDataUrl(img.blob));
  return "montree";
}
