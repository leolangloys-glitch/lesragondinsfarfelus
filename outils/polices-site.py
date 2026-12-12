"""Polices de la maquette « nuit de festival » (décembre 2026).

Fabrique, à partir des polices variables des paquets @fontsource-variable
(licence SIL Open Font License 1.1), deux fichiers légers hébergés avec le site :

- public/polices/archivo-etroit.woff2 : Archivo en largeur 62 (la plus étroite),
  graisses 500 à 900 : titres, chiffres, boutons, en capitales serrées ;
- public/polices/fraunces-italique.woff2 : Fraunces italique, dessin « affiche »
  (opsz 144), sans les déformations « SOFT » et « WONK », graisse 400 : quelques
  mots d'accent seulement.

Usage (depuis la racine du dépôt, après npm install) :
    python3 -I outils/polices-site.py
"""

from pathlib import Path

from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

RACINE = Path(__file__).resolve().parent.parent
PAQUETS = RACINE / "node_modules" / "@fontsource-variable"
SORTIE = RACINE / "public" / "polices"

POLICES = [
    ("archivo/files/archivo-latin-wdth-normal.woff2", {"wdth": 62, "wght": (500, 900)}, "archivo-etroit.woff2"),
    (
        "fraunces/files/fraunces-latin-full-italic.woff2",
        {"opsz": 144, "SOFT": 0, "WONK": 0, "wght": 400},
        "fraunces-italique.woff2",
    ),
]


def main() -> None:
    SORTIE.mkdir(parents=True, exist_ok=True)
    for source, axes, nom in POLICES:
        police = instancer.instantiateVariableFont(TTFont(PAQUETS / source), axes)
        police.flavor = "woff2"
        police.save(SORTIE / nom)
        print(f"{nom} : {(SORTIE / nom).stat().st_size // 1024} Ko")


if __name__ == "__main__":
    main()
