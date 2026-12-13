// Une lumière douce suit la souris sur les cartes (style v3, pages hors
// cabinet). Ordinateur seulement ; rien au toucher. La lumière elle-même est
// dessinée en CSS (global.css, « lueur qui suit la souris ») et s'efface avec
// « réduire les animations » ou « contraste renforcé ».
const CIBLES = ".carte, .jour, .carte-photo, .rejoindre__liens a, .formule, .pass3, .etapes li, .inclus li, .plateau";

if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
  let cible: HTMLElement | null = null;
  let x = 0;
  let y = 0;
  let prevu = false;
  document.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType !== "mouse") return;
      cible = (e.target as Element | null)?.closest?.<HTMLElement>(CIBLES) ?? null;
      x = e.clientX;
      y = e.clientY;
      if (!cible || prevu) return;
      prevu = true;
      requestAnimationFrame(() => {
        prevu = false;
        if (!cible) return;
        const r = cible.getBoundingClientRect();
        cible.style.setProperty("--mx", `${Math.round(x - r.left)}px`);
        cible.style.setProperty("--my", `${Math.round(y - r.top)}px`);
      });
    },
    { passive: true },
  );
}
