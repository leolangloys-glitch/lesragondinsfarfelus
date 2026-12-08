"""Les étoiles du fond dessiné par la graphiste, en calque transparent.

La graphiste a envoyé (décembre 2026) un visuel du miroir sur un fond vert
étoilé (PDF + SVG). Ses étoiles sont fondues dans l'image : ce script les
isole (étoiles blanches + opacité, sans le grain, le cadre, le titre ni
l'escalier) pour que le site les pose derrière le miroir, à la même échelle
que sur son visuel.

Usage :
    python3 -I outils/ciel-etoiles.py IMAGE_DU_VISUEL.png public/brouillon/ciel-etoiles.webp

IMAGE_DU_VISUEL.png : l'image intégrée à son fichier (1994 × 1128 ; dans le
SVG, c'est la grande image en base64, à enregistrer en PNG). Si elle envoie un
nouveau fond, relancer le script, puis reporter les valeurs affichées à la fin
dans .affiche__ciel (src/pages/index.astro) et CIEL (src/scripts/miroir-eau.ts).
"""

import sys

import numpy as np
from PIL import Image

# Ciel visible de son image (sans le bord noir, ni le sol à partir de y 877)
X0, X1, Y0, Y1 = 40, 1956, 40, 876
# Son cadre doré va de x 658 à 1298 (640 px) et son haut est à y 90
CADRE_X0, CADRE_X1, CADRE_Y0 = 658, 1298, 90


def flou(a: np.ndarray, r: int) -> np.ndarray:
    """Flou en boîte séparable, 3 passes (proche d'un flou gaussien)."""
    for _ in range(3):
        for ax in (0, 1):
            marge = [(0, 0), (0, 0)]
            marge[ax] = (r + 1, r)
            c = np.cumsum(np.pad(a, marge, mode="edge"), axis=ax)
            if ax == 0:
                a = (c[2 * r + 1 :] - c[: -2 * r - 1]) / (2 * r + 1)
            else:
                a = (c[:, 2 * r + 1 :] - c[:, : -2 * r - 1]) / (2 * r + 1)
    return a


def main(entree: str, sortie: str) -> None:
    im = np.asarray(Image.open(entree).convert("RGB")).astype(np.float32)[Y0:Y1, X0:X1]
    R, G, B = im[..., 0], im[..., 1], im[..., 2]
    L = 0.2126 * R + 0.7152 * G + 0.0722 * B
    fond = flou(L, 6)
    fond = flou(np.minimum(L, fond + 3), 6)  # sans les étoiles
    ecart = L - fond

    # Ses étoiles sont du blanc posé avec une opacité (même opacité mesurée sur
    # le rouge, le vert et le bleu). Le grain de l'image (écart < 6) est écarté.
    t = np.clip((ecart - 6) / 6, 0, 1)
    t = t * t * (3 - 2 * t)
    alpha = np.clip(ecart / (255 - fond), 0, 1) * t

    # Cadre doré, titre et escalier (couleurs chaudes), élargis d'environ 6 px,
    # et de 14 px dans le miroir (grain clair autour des lettres du titre)
    chaud = ((R > 90) & (R > G - 5) & (R - B > 25)).astype(np.float32)
    masque = flou(chaud, 2) > 0.001
    interieur = np.zeros_like(masque)
    interieur[130 - Y0 : 860 - Y0, 700 - X0 : 1260 - X0] = True
    masque |= (flou(chaud, 5) > 0.001) & interieur
    # un fin trait vertical (raccord dans son image, x 676-677) et le haut de l'escalier
    masque[:, 672 - X0 : 682 - X0] = True
    masque[855 - Y0 :, 840 - X0 : 1130 - X0] = True

    a = alpha.copy()
    a[-4:] = 0  # le bord du sol
    a[masque] = 0
    # Sous le cadre et le titre, on reprend le ciel d'à côté : le motif se répète
    # sur les grands écrans, il ne doit pas y avoir de « trou » sans étoiles.
    rempli = ~masque
    for dy, dx in ((0, 640), (0, -640), (0, 1280), (300, 0), (-300, 0)):
        src_a = np.roll(a, (dy, dx), axis=(0, 1))
        src_m = np.roll(masque, (dy, dx), axis=(0, 1))
        ok = ~rempli & ~src_m
        a[ok] = src_a[ok]
        rempli |= ok

    h, w = a.shape
    rgba = np.zeros((h, w, 4), np.uint8)
    rgba[..., :3] = 255
    rgba[..., 3] = np.round(a * 255).astype(np.uint8)
    Image.fromarray(rgba, "RGBA").save(sortie, lossless=True, quality=100, method=6)

    # Placement sur le site, en cqw (centièmes de la largeur de l'affiche) :
    # l'or du cadre y fait 81,13 % × 1006/1007 de large, son centre est à
    # 51,535 cqw et son haut à 14 % de la hauteur de l'affiche (141,509 cqw).
    s = 81.13 * 1006 / 1007 / (CADRE_X1 - CADRE_X0)
    cx = 51.535 + ((X0 + X1) / 2 - (CADRE_X0 + CADRE_X1) / 2) * s
    cy = 0.14 * 141.509 + ((Y0 + Y1) / 2 - CADRE_Y0) * s
    print(f"{sortie} : {w} × {h}")
    print(f"taille du motif : {w * s:.2f}cqw {h * s:.2f}cqw")
    print(f"centre du motif : {cx:.3f}cqw {cy:.3f}cqw")
    print(f"décalage depuis le centre du fond (51,63 %, 49 %) : {cx - 51.63:.3f}cqw {cy - 0.49 * 141.509:.3f}cqw")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
