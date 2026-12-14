"""Transforme le site construit (dist/) en pages autonomes pour l'aperçu Artifact.

- CSS et JS intégrés dans chaque page, polices (latin) en data: URI
- Images publiées à côté, en chemins relatifs (brouillon/...)
- Liens internes réécrits : /programmation/ -> programmation.html, / -> ./
- Le module 3D (chargé à la demande sur le vrai site) est intégré directement
"""
import base64, re, sys, pathlib, shutil
dist = pathlib.Path(sys.argv[1]); sortie = pathlib.Path(sys.argv[2])
if sortie.exists(): shutil.rmtree(sortie)
for dossier in ("brouillon", "medias", "monde", "photos", "sons", "grimoire", "cabinet/rideaux", "cabinet/gravures", "cabinet/cartes", "cabinet/polices", "polices/premier-ecran", "textures"):
    if (dist / dossier).exists():
        shutil.copytree(dist / dossier, sortie / dossier)
# Polices : les CSS sont écrites dans les pages (url(/_astro/…woff2)) -> copiées à côté
(sortie / "polices").mkdir(parents=True, exist_ok=True)
for police in (dist / "_astro").glob("*.woff2"):
    shutil.copy(police, sortie / "polices" / police.name)
for police in (dist / "polices").glob("*.woff2") if (dist / "polices").exists() else []:
    shutil.copy(police, sortie / "polices" / police.name)  # italique allégée (public/polices)
# Le travailleur du rideau du cabinet (fichier à part, chargé par new Worker) : publié dans scripts/
for travail in (dist / "_astro").glob("cabinet-rideaux-travail-*.js"):
    (sortie / "scripts").mkdir(parents=True, exist_ok=True)
    shutil.copy(travail, sortie / "scripts" / travail.name)
# Fichier d'agenda (« Ajouter à mon agenda »)
for ics in dist.glob("*.ics"):
    shutil.copy(ics, sortie / ics.name)
# Le service d'aperçu limite le nombre de fichiers (511 par version) : les photos y
# restent en WebP seulement (même image), les variantes AVIF ne sont pas publiées
for avif in (sortie / "medias").rglob("*.avif") if (sortie / "medias").exists() else []:
    avif.unlink()
for glb in (sortie / "monde").glob("*.glb") if (sortie / "monde").exists() else []:
    glb.rename(glb.with_name(glb.name + ".wasm"))

def data_uri(p):
    mime = {"woff2": "font/woff2"}[p.suffix[1:]]
    return f"data:{mime};base64," + base64.b64encode(p.read_bytes()).decode()

def css_integre(href):
    css = (dist / href.lstrip("/")).read_text()
    morceaux = re.split(r"(?=@font-face)", css)
    garde = []
    for b in morceaux:
        if b.startswith("@font-face"):
            fin = b.index("}") + 1
            if "-latin-wght" in b[:fin] or "-latin-full" in b[:fin]:
                garde.append(b[:fin])
            garde.append(b[fin:])
        else:
            garde.append(b)
    css = "".join(garde)
    return re.sub(r"url\((/_astro/[^)]+\.woff2)\)", lambda u: f"url({data_uri(dist / u.group(1).lstrip('/'))})", css)

deja_integres = set()  # morceaux partagés déjà écrits dans la page en cours

def statiques(code):
    """Remplace les imports statiques (import{a as e,n}from"./x.js") par window.__rf ;
    renvoie le code et les morceaux à écrire avant lui (dans l'ordre des dépendances)."""
    avant = ""
    def remplace(m):
        nonlocal avant
        nom = m.group(2)
        avant += morceau_partage(nom)
        noms = ",".join(f"{a.strip()}:{b.strip()}" if " as " in x else f"{x.strip()}:{x.strip()}" for x in m.group(1).split(",") for a, b in [x.split(" as ") if " as " in x else (x, x)])
        return f"const{{{noms}}}=window.__rf['{nom}'];"
    code = re.sub(r'import\{([^}]*)\}from"\./([\w.-]+\.js)";?', remplace, code)
    return code, avant

def morceau_partage(nom):
    """Un module partagé (import statique) écrit une fois dans la page, exposé dans window.__rf."""
    if nom in deja_integres:
        return ""
    deja_integres.add(nom)
    code, avant = statiques((dist / "_astro" / nom).read_text())
    code, dyn = dynamiques(code)
    assert not re.search(r"^import |\bimport\(|\bimport\{", code, re.M), f"{nom} importe d'autres fichiers"
    m = re.search(r"export\{([^}]*)\};?\s*$", code)
    exports = ",".join(f"{b.strip()}:{a.strip()}" for a, b in (x.split(" as ") if " as " in x else (x, x) for x in m.group(1).split(",")))
    code = code[: m.start()] + f"window.__rf=window.__rf||{{}};window.__rf['{nom}']={{{exports}}};"
    return avant + f"<script type=\"module\">{code}</script>" + dyn

def dynamiques(js):
    """Imports à la demande (import(`./x.js`)) : le module est écrit dans la page
    (window.__rf) et l'import devient Promise.resolve(window.__rf['x.js'])."""
    modules = ""
    for nom in re.findall(r"import\(`\./([\w.-]+\.js)`\)", js):
        modules += morceau_partage(nom)
        # le module peut être écrit après (dépendances circulaires) : on l'attend
        js = js.replace(f"import(`./{nom}`)", f"new Promise(r=>{{const f=()=>window.__rf&&window.__rf['{nom}']?r(window.__rf['{nom}']):setTimeout(f,0);f()}})")
    # Plus rien à précharger : les modules chargés à la demande sont déjà dans la page
    js = re.sub(r"const __vite__mapDeps=\(i,m=__vite__mapDeps,d=\(m\.f\|\|\(m\.f=\[[^\]]*\]\)\)\)=>i\.map\(i=>d\[i\]\);", "const __vite__mapDeps=()=>[];", js)
    return js, modules

def js_integre(src):
    chemin = dist / src.lstrip("/")
    if src.startswith("/_astro/") and re.search(r"export\{([^}]*)\};?\s*$", chemin.read_text()):
        # Script de la page qui sert aussi de module à d'autres : écrit une seule fois
        return morceau_partage(chemin.name)
    js, modules = statiques(chemin.read_text())
    js, dyn = dynamiques(js)
    return modules + f"<script type=\"module\">{js}</script>" + dyn

def nom_page(chemin):
    # /lettres/ma-lettre/ -> lettres--ma-lettre.html (aperçu à plat)
    return "index.html" if chemin == "" else f"{chemin.replace('/', '--')}.html"

def reecrire(html, principale):
    deja_integres.clear()
    html = html.replace("url(/_astro/", "url(polices/")  # « _ » est réservé par le service d'aperçu
    html = re.sub(r'href="/_astro/([^"]+\.woff2)"', r'href="polices/\1"', html)  # polices préchargées
    html = re.sub(r'"/_astro/([^"]+\.woff2)"', r'"polices/\1"', html)  # polices nommées dans les scripts
    html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', lambda m: f"<style>{css_integre(m.group(1))}</style>", html)
    html = re.sub(r'<script type="module" src="([^"]+)"></script>', lambda m: js_integre(m.group(1)), html)
    html = html.replace("/_astro/cabinet-rideaux-travail-", "scripts/cabinet-rideaux-travail-")  # voir plus haut
    html = re.sub(r'<source type="image/avif" srcset="/medias/[^"]*"[^>]*>', "", html)  # voir plus haut (AVIF)
    html = html.replace("/brouillon/", "brouillon/").replace("/photos/", "photos/").replace('"/medias/', '"medias/').replace('href="/favicon.svg"', 'href="data:,"')
    # Fichiers du site en chemins relatifs, partout (attributs, srcset, url(), scripts)
    html = re.sub(r"(?<=[\s\"'`(,])/(medias|sons|grimoire|cabinet/rideaux|cabinet/gravures|cabinet/cartes|cabinet/polices|polices/premier-ecran|polices|textures)/", r"\1/", html)
    html = re.sub(r'href="/([a-z0-9-]+\.ics)"', r'href="\1"', html)  # fichier d'agenda
    # Le service d'aperçu ne sert pas les .glb : on les publie en .glb.wasm (données binaires brutes)
    html = html.replace(".glb`", ".glb.wasm`")
    html = html.replace('"/monde"', '"monde"').replace('`/monde`', '`monde`').replace("/monde/", "monde/")
    html = re.sub(r'<link rel="sitemap"[^>]*>', "", html)
    # L'aperçu est servi ailleurs (autre adresse, scripts du lecteur) : pas de CSP ni d'icônes d'application
    html = re.sub(r'<meta http-equiv="Content-Security-Policy"[^>]*>', "", html)
    html = re.sub(r'<link rel="(?:manifest|apple-touch-icon)"[^>]*>', "", html)
    html = re.sub(r'<link rel="alternate" type="text/markdown"[^>]*>', "", html)  # versions Markdown (absentes de l'aperçu)
    def lien(m):
        chemin, ancre = m.group(1).strip("/"), m.group(2) or ""
        if chemin == "": return f'href="./{ancre}"'
        return f'href="{nom_page(chemin)}{ancre}"'
    html = re.sub(r'href="(/[a-z0-9-]+(?:/[a-z0-9-]+)*/?|/)(#[\w-]+)?"', lien, html)
    if principale:
        html = re.sub(r"<!DOCTYPE html>|</?html[^>]*>|</?head>|</?body>", "", html)
        html = re.sub(r"<title>.*?</title>", "<title>Les Ragondins Farfelus</title>", html, count=1)
    return html

for page in sorted(dist.rglob("index.html")):
    chemin = str(page.parent.relative_to(dist)).replace(".", "")
    if (page.parent / "config.yml").exists() or chemin.endswith("/email"):
        continue  # l'administration et les versions e-mail ne servent pas dans l'aperçu
    html = reecrire(page.read_text(), chemin == "")
    (sortie / nom_page(chemin)).write_text(html)
    print(nom_page(chemin), round(len(html) / 1024), "Ko")
