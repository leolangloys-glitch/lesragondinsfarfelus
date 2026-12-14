// Blocs repliés sur téléphone seulement (groupes du pied de page, « Le
// festival en bref » de l'accueil). Dans le HTML :
//   <div data-replie-telephone>
//     <h2 class="repli__titre">Titre</h2>
//     <div class="repli__contenu">…</div>
//   </div>
// - Sans JavaScript, et sur un écran plus grand qu'un téléphone : un titre
//   normal et son contenu, toujours visibles.
// - Téléphone (moins de 40rem) : le texte du titre passe dans un bouton
//   (modèle « accordéon » recommandé pour l'accessibilité : le titre reste un
//   titre pour les lecteurs d'écran, le bouton dit « replié » ou « déplié »),
//   et le contenu est replié au chargement.
// Le contenu reste dans la page dans tous les cas (moteurs de recherche) ;
// replié en « hidden=until-found », la recherche dans la page le trouve et
// l'ouvre ; les navigateurs qui ne le connaissent pas (Safari) reçoivent un
// simple « hidden » (global.css le force à disparaître).
// Styles du bouton : .repli__bouton dans global.css.
const TELEPHONE = matchMedia("(max-width: 39.99rem)");
const blocs = document.querySelectorAll<HTMLElement>("[data-replie-telephone]");
const TROUVABLE = "onbeforematch" in document.body;

function plier(bouton: HTMLButtonElement, contenu: HTMLElement, ouvert: boolean) {
  bouton.setAttribute("aria-expanded", String(ouvert));
  if (ouvert) contenu.removeAttribute("hidden");
  else contenu.setAttribute("hidden", TROUVABLE ? "until-found" : "");
}

function activer(bloc: HTMLElement, titre: HTMLElement, contenu: HTMLElement, n: number) {
  if (titre.querySelector(".repli__bouton")) return;
  contenu.id ||= `repli-${n}`;
  const bouton = document.createElement("button");
  bouton.type = "button";
  bouton.className = "repli__bouton";
  bouton.setAttribute("aria-controls", contenu.id);
  bouton.append(...titre.childNodes);
  const signe = document.createElement("span");
  signe.className = "repli__signe";
  signe.setAttribute("aria-hidden", "true");
  bouton.append(signe);
  titre.append(bouton);
  bouton.addEventListener("click", () => {
    plier(bouton, contenu, bouton.getAttribute("aria-expanded") !== "true");
  });
  bloc.classList.add("repli--actif");
  plier(bouton, contenu, false);
}

function desactiver(bloc: HTMLElement, titre: HTMLElement, contenu: HTMLElement) {
  const bouton = titre.querySelector<HTMLButtonElement>(".repli__bouton");
  if (bouton) {
    bouton.querySelector(".repli__signe")?.remove();
    titre.append(...bouton.childNodes);
    bouton.remove();
  }
  bloc.classList.remove("repli--actif");
  contenu.removeAttribute("hidden");
}

function maj() {
  blocs.forEach((bloc, n) => {
    const titre = bloc.querySelector<HTMLElement>(".repli__titre");
    const contenu = bloc.querySelector<HTMLElement>(".repli__contenu");
    if (!titre || !contenu) return;
    if (TELEPHONE.matches) activer(bloc, titre, contenu, n);
    else desactiver(bloc, titre, contenu);
  });
}

// Recherche dans la page : le navigateur ouvre le bloc, le bouton suit
for (const bloc of blocs) {
  bloc.querySelector(".repli__contenu")?.addEventListener("beforematch", () => {
    bloc.querySelector(".repli__bouton")?.setAttribute("aria-expanded", "true");
  });
}

maj();
TELEPHONE.addEventListener("change", maj);
