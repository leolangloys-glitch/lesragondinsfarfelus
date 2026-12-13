"""Fabrique la police italique des mots en rose (« .accent ») : Fraunces
italique figée à la graisse 300 (la seule utilisée hors du cabinet), axe
« opsz » gardé (le dessin s'adapte toujours à la taille du texte), lettres
du français seulement (PLAGE ci-dessous, la même que le « unicode-range » de
Base.astro : une lettre hors plage s'écrit avec la police suivante).

Usage (depuis la racine du dépôt) :
  python3 -I outils/police-italique.py

Lit  node_modules/@fontsource-variable/fraunces/files/fraunces-latin-opsz-italic.woff2
Écrit public/polices/fraunces-italique-300.woff2 (licence SIL OFL 1.1,
voir public/polices/LICENCES.txt).
"""
import io
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

PLAGE = "U+0020-007E,U+00A0-00FF,U+0152-0153,U+0178,U+2010-2014,U+2018-201D,U+2026,U+202F,U+20AC"

racine = Path(__file__).resolve().parent.parent
source = racine / "node_modules/@fontsource-variable/fraunces/files/fraunces-latin-opsz-italic.woff2"
cible = racine / "public/polices/fraunces-italique-300.woff2"

police = TTFont(source)
figee = instancer.instantiateVariableFont(police, {"wght": 300}, updateFontNames=False)
tampon = io.BytesIO()
figee.save(tampon)  # relue avant le découpage (tables chargées à la demande)
tampon.seek(0)
figee = TTFont(tampon)
options = subset.Options()
options.flavor = "woff2"
options.layout_features = ["*"]
options.name_IDs = ["*"]
options.name_languages = ["*"]
options.notdef_outline = True
decoupe = subset.Subsetter(options)
decoupe.populate(unicodes=subset.parse_unicodes(PLAGE))
decoupe.subset(figee)
figee.flavor = "woff2"
cible.parent.mkdir(parents=True, exist_ok=True)
figee.save(cible)
print(f"{cible.relative_to(racine)} : {source.stat().st_size // 1024} Ko -> {cible.stat().st_size // 1024} Ko")
