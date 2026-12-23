"""Largeur de chaque lettre des deux polices des cartes à collectionner.

Sur les « Cartes mystères » de la graphiste, le nom (Fraunces, très gras, en
capitales) tient entre ses deux points et la phrase (Outfit) au-dessus des
deux « ? » du bas. Pour choisir la taille et les retours à la ligne sans
attendre que la police soit chargée (et pareil sur la page et dans l'image à
partager), le site lit la largeur de chaque lettre dans cette table.

Usage (fontTools : `pip install fonttools brotli`) :
    python3 -I outils/chasses-cartes.py
À relancer si l'on change de police ou de réglage (graisse, axes) dans
Carte.astro : les mêmes valeurs y sont écrites (TITRE_AXES, PHRASE_AXES).
"""

import json
import pathlib

from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

RACINE = pathlib.Path(__file__).resolve().parent.parent
POLICES = RACINE / "node_modules" / "@fontsource-variable"
SORTIE = RACINE / "src" / "components" / "cabinet" / "carte" / "chasses.ts"

TITRE_AXES = {"opsz": 48, "wght": 800, "SOFT": 0, "WONK": 0}
PHRASE_AXES = {"wght": 600}

# Tout ce qui peut s'écrire sur une carte (les noms passent en capitales)
LETTRES = (
    "".join(chr(c) for c in range(0x20, 0x7F))
    + "ÀÂÄÇÉÈÊËÎÏÔÖÙÛÜŸŒÆàâäçéèêëîïôöùûüÿœæ"
    + "’‘“”«»…–—·•°ºª\u00a0\u202f"
)


def table(fichier, axes):
    police = instantiateVariableFont(TTFont(fichier), axes)
    em = police["head"].unitsPerEm
    cmap = police.getBestCmap()
    hmtx = police["hmtx"]
    largeurs = {}
    for lettre in LETTRES:
        glyphe = cmap.get(ord(lettre))
        if glyphe is not None:
            largeurs[lettre] = round(hmtx[glyphe][0] * 1000 / em)
    hhea = police["hhea"]
    return {
        "largeurs": largeurs,
        "capitale": round(police["OS/2"].sCapHeight * 1000 / em),
        "montante": round(hhea.ascent * 1000 / em),
        "descendante": round(-hhea.descent * 1000 / em),
    }


titre = table(POLICES / "fraunces" / "files" / "fraunces-latin-full-normal.woff2", TITRE_AXES)
phrase = table(POLICES / "outfit" / "files" / "outfit-latin-wght-normal.woff2", PHRASE_AXES)

SORTIE.write_text(
    "// Fichier fabriqué par outils/chasses-cartes.py : ne pas modifier à la main.\n"
    "// Largeur de chaque lettre en millièmes de la taille de la police, hauteur\n"
    "// des capitales, montante et descendante (mêmes unités).\n"
    f"// Titre : Fraunces {json.dumps(TITRE_AXES)}. Phrase : Outfit {json.dumps(PHRASE_AXES)}.\n\n"
    f"export const CHASSE_TITRE = {json.dumps(titre, ensure_ascii=False)};\n\n"
    f"export const CHASSE_PHRASE = {json.dumps(phrase, ensure_ascii=False)};\n",
    encoding="utf-8",
)
print(f"{SORTIE.relative_to(RACINE)} : {len(titre['largeurs'])} + {len(phrase['largeurs'])} lettres")
print("titre", {k: v for k, v in titre.items() if k != "largeurs"})
print("phrase", {k: v for k, v in phrase.items() if k != "largeurs"})
