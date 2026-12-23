#!/bin/bash
# test.sh — comprobaciones verificables de la web publicable (raíz del repositorio o netlify/).
# Uso: ./test.sh  (desde la raíz). Sale con 0 si todo pasa, 2 si hay fallos.
# Solo lee archivos; no modifica nada ni usa la red.
cd "$(dirname "$0")" || exit 2
command -v python3 >/dev/null || { echo "test.sh: falta python3"; exit 2; }

python3 -I - "$PWD" <<'PY'
import sys, os, re, json, glob
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote

ROOT = sys.argv[1]
# En el repositorio el sitio está en la raíz; en la carpeta compartida, en netlify/.
SITE = os.path.join(ROOT, "netlify")
if not os.path.isfile(os.path.join(SITE, "index.html")): SITE = ROOT
SITE_HOSTS = {"verdralux.netlify.app", "www.verdralux.netlify.app"}
fails = []
def fail(page, msg): fails.append(f"{page}: {msg}")

VOID = {"area","base","br","col","embed","hr","img","input","link","meta","param","source","track","wbr"}
# Etiquetas cuyo cierre HTML5 permite omitir: se cierran solas al abrir otra o cerrar el padre.
OPTIONAL_END = {"p","li","dt","dd","option","optgroup","tr","td","th","thead","tbody","tfoot","rt","rp","colgroup","caption"}
RAW = {"script","style"}

class Page(HTMLParser):
    def __init__(self, name):
        super().__init__(convert_charrefs=True)
        self.name = name; self.stack = []; self.counts = {}
        self.refs = []      # (tag, attr, url)
        self.imgs_no_alt = []
        self.metas = []; self.title = None; self._in_title = False
        self.css = []; self._in_style = False; self.doctype = False
    def handle_decl(self, d):
        if d.lower().startswith("doctype html"): self.doctype = True
    def _attrs(self, tag, attrs):
        a = dict(attrs); line = self.getpos()[0]
        self.counts[tag] = self.counts.get(tag, 0) + 1
        for at in ("src","href","poster","data-src"):
            if a.get(at): self.refs.append((tag, at, a[at], line))
        for at in ("srcset","imagesrcset"):
            if a.get(at):
                for part in a[at].split(","):
                    u = part.strip().split(" ")[0]
                    if u: self.refs.append((tag, at, u, line))
        if tag == "img" and "alt" not in a: self.imgs_no_alt.append((line, a.get("src","?")))
        if tag == "meta":
            self.metas.append(a)
            if a.get("property","").startswith("og:image") and a.get("property") in ("og:image","og:image:url") and a.get("content"):
                self.refs.append(("meta", "og:image", a["content"], line))
        if a.get("style"): self.css.append((a["style"], line))
    def handle_starttag(self, tag, attrs):
        self._attrs(tag, attrs)
        if tag == "title": self._in_title = True; self.title = ""
        if tag == "style": self._in_style = True
        if tag in VOID: return
        # cierre implícito de hermanos con fin opcional
        if tag in ("li",) : self._implicit({"li"})
        elif tag in ("dt","dd"): self._implicit({"dt","dd"})
        elif tag in ("tr",): self._implicit({"tr","td","th"})
        elif tag in ("td","th"): self._implicit({"td","th"})
        elif tag == "option": self._implicit({"option"})
        elif tag in ("thead","tbody","tfoot"): self._implicit({"thead","tbody","tfoot","tr","td","th"})
        if tag in ("p","div","ul","ol","table","section","article","header","footer","nav","h1","h2","h3","h4","h5","h6","form","figure","blockquote","pre","dl","main","aside","hr","details","fieldset"):
            if self.stack and self.stack[-1][0] == "p": self.stack.pop()
        self.stack.append((tag, self.getpos()[0]))
    def handle_startendtag(self, tag, attrs):
        self._attrs(tag, attrs)
    def _implicit(self, closeable):
        if self.stack and self.stack[-1][0] in closeable: self.stack.pop()
    def handle_endtag(self, tag):
        line = self.getpos()[0]
        if tag == "title": self._in_title = False
        if tag == "style": self._in_style = False
        if tag in VOID: return
        names = [t for t,_ in self.stack]
        if tag not in names:
            if tag == "p": return  # </p> suelto es válido en HTML5 (crea un <p> vacío)
            fail(self.name, f"línea {line}: </{tag}> sin etiqueta de apertura"); return
        while self.stack:
            t, l = self.stack.pop()
            if t == tag: break
            if t not in OPTIONAL_END:
                fail(self.name, f"línea {l}: <{t}> sin cerrar (se cierra </{tag}> en la línea {line})")
    def handle_data(self, data):
        if self._in_title: self.title += data
        if self._in_style: self.css.append((data, self.getpos()[0]))

def local_path(page_dir, url):
    """Devuelve la ruta local a comprobar, o None si la URL es externa o no es un archivo."""
    url = url.strip()
    if unquote(url).startswith("#"): return None
    if not url or url.startswith(("#","mailto:","tel:","data:","javascript:","blob:","about:")) or "${" in url or "{{" in url:
        return None
    s = urlsplit(url)
    if s.scheme in ("http","https") or url.startswith("//"):
        if (s.hostname or "") not in SITE_HOSTS: return None
        p = unquote(s.path)
    elif s.scheme: return None
    else: p = unquote(s.path)
    if not p: return None
    if p.startswith("/"):
        if p.startswith(("/api/", "/.netlify/")): return None  # funciones de Netlify, no son archivos
        full = os.path.join(SITE, p.lstrip("/"))
    else:
        full = os.path.normpath(os.path.join(page_dir, p))
    if p.endswith("/"): full = os.path.join(full, "index.html")
    return full

reported = set()
pages = sorted(glob.glob(os.path.join(SITE, "*.html")))
if not pages: fail("sitio", "no hay páginas .html")
for path in pages:
    name = os.path.relpath(path, ROOT)
    src = open(path, encoding="utf-8").read()
    pg = Page(name); pg.feed(src); pg.close()
    # 1. HTML bien formado
    if not pg.doctype: fail(name, "falta <!DOCTYPE html>")
    for t in ("html","head","body"):
        if pg.counts.get(t,0) != 1: fail(name, f"<{t}> aparece {pg.counts.get(t,0)} veces (debe ser 1)")
    for t,l in pg.stack:
        if t not in OPTIONAL_END and t not in ("html","head","body"):
            fail(name, f"línea {l}: <{t}> sin cerrar al final del documento")
    # 2. Rutas locales (img/, lib/, fonts/, PDF, otras páginas) y <script>/<link>
    refs = list(pg.refs)
    for css, line in pg.css:
        # quita las URI data: (p. ej. SVG en línea con filter='url(#n)'), que no son archivos
        css = re.sub(r"url\(\s*(['\"])data:.*?\1\s*\)", "", css, flags=re.S)
        for m in re.finditer(r"url\(\s*['\"]?([^'\")]+)['\"]?\s*\)", css):
            refs.append(("css", "url()", m.group(1), line))
    seen = set()
    for tag, at, url, line in refs:
        lp = local_path(os.path.dirname(path), url)
        if lp is None or (url, line) in seen: continue
        seen.add((url, line))
        if tag == "a" and not os.path.splitext(lp)[1]: lp += ".html" if not os.path.exists(lp) else ""
        if not os.path.isfile(lp):
            fail(name, f"línea {line}: <{tag} {at}=\"{url}\"> apunta a un archivo que no existe")
            reported.add((name, line, url))
    # 3. alt en imágenes
    for line, s in pg.imgs_no_alt: fail(name, f"línea {line}: <img src=\"{s}\"> sin atributo alt")
    # 4. meta básicas
    if not (pg.title or "").strip(): fail(name, "falta <title> o está vacío")
    metas = pg.metas
    def has(k, v): return any(m.get(k,"").lower() == v and (m.get("content") or "").strip() for m in metas)
    if not any("charset" in m for m in metas): fail(name, "falta <meta charset>")
    noindex = any(m.get("name","").lower()=="robots" and "noindex" in m.get("content","").lower() for m in metas)
    if not noindex:  # páginas internas (panel, __forms) no se comparten: no se les exige SEO ni og
        if not any(m.get("name","").lower()=="viewport" for m in metas): fail(name, "falta <meta name=\"viewport\">")
        if not has("name","description"): fail(name, "falta <meta name=\"description\">")
        for og in ("og:title","og:description","og:image"):
            if not has("property", og): fail(name, f"falta <meta property=\"{og}\">")

# 2b. Rutas a img/, lib/, fonts/ y .pdf escritas como texto dentro de JS (en línea y lib/*.js)
JS_REF = re.compile(r"""["'`]((?:\./)?(?:img|lib|fonts)/[A-Za-z0-9._/-]+\.[A-Za-z0-9]+|[A-Za-z0-9._-]+\.pdf)["'`]""")
for path in pages + sorted(glob.glob(os.path.join(SITE, "lib", "*.js"))):
    rel = os.path.relpath(path, ROOT)
    for n, line in enumerate(open(path, encoding="utf-8", errors="replace"), 1):
        for m in JS_REF.finditer(line):
            u = m.group(1)
            ctx = line[max(0, m.start()-60):m.start()]
            if re.search(r"(download=|filename:.*\|\|\s*)$", ctx): continue  # nombre de descarga, no una ruta
            if (rel, n, u) in reported: continue  # ya avisado por la comprobación de atributos
            if not os.path.isfile(os.path.join(SITE, u.lstrip("./"))):
                fail(rel, f"línea {n}: la ruta \"{u}\" no existe")

# 5. JSON que deben parsear
jsons = sorted(set(glob.glob(os.path.join(SITE, "**", "*.json"), recursive=True)) |
               set(glob.glob(os.path.join(ROOT, "i18n", "*.json"))))
jsons = [j for j in jsons if "node_modules" not in j]
for j in jsons:
    rel = os.path.relpath(j, ROOT)
    try: json.load(open(j, encoding="utf-8"))
    except Exception as e: fail(rel, f"JSON no válido: {e}")
if not any(j.endswith("model.json") for j in jsons): fail("model.json", "no existe")

for f in fails: print("FALLO:", f)
print(f"test.sh: {len(pages)} páginas y {len(jsons)} JSON revisados, {len(fails)} fallos")
sys.exit(2 if fails else 0)
PY
