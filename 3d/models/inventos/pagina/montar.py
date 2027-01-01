"""Puts together the page of the inventions, ready to publish as a private artifact.

    python 3d/models/inventos/pagina/mira.py --fotos <folder>      (the small pictures, in a browser: ``fotos.json``)
    python 3d/models/inventos/pagina/montar.py <folder>            (the page, with them inside)

The small pictures travel in the page: drawn there, a slow phone needed 86 seconds for all of them. Those of other models than
the ones of now are not used, and the page draws the ones that are missing.

It is the page of 3d/tools/pagina.py with the studio of ``_2_vista.js``; the marks go to the same place of the database.
"""
import base64, hashlib, json, pathlib, re, sys

HERE = pathlib.Path(__file__).resolve().parent
MODELS, M3D = HERE.parent, HERE.parent.parent.parent
ROOT = M3D.parent
CONF = json.loads((M3D / "config.json").read_text(encoding="utf-8"))
MIME = {".svg": "svg+xml", ".png": "png", ".webp": "webp"}
TITLE = "Laboratorio de inventos en 3D"
GROUPS = [
    ("Nuevo", ["reto-silencio", "fantasma-se-acerca", "luz-roja-luz-verde", "martillo-feria", "tarro-fantasmas", "empate", "reto-conseguido", "invento-completo", "sin-placa", "falta-microfono", "falta-sensor"]),
    ("Montar, cable a cable", ["montaje-semaforo", "montaje-sonometro", "montaje-fantasmas"]),
    ("Las piezas de verdad", ["nodemcu", "led", "resistencia", "zumbador", "sensor", "modulo-microfono", "cables", "protoboard"]),
    ("El semáforo", ["cruce", "semaforo", "semaforo-peatones", "coche", "peaton", "meta"]),
    ("El detector de fantasmas", ["caza", "fantasma", "radar", "camara"]),
    ("El sonómetro", ["sonometro", "microfono", "medidor", "cara-silencio", "cara-tranquila", "cara-jaleo", "cara-ruido"]),
    ("Los premios", ["estrellas", "medalla-palmadas", "trofeo-fantasmas"]),
]


def mark():
    """What the pictures were taken of: the kit and all the models."""
    return hashlib.sha1(b"".join(p.read_bytes().replace(b"\r\n", b"\n") for p in [M3D / "kit.js", *sorted(MODELS.glob("*.js"))])).hexdigest()


def pictures(folder):
    f = pathlib.Path(folder) / "fotos.json"
    d = json.loads(f.read_text(encoding="utf-8")) if f.exists() else {}
    if d.get("mark") != mark():
        print("No small pictures of these models: the page will draw them. Run mira.py --fotos", folder)
        return {}
    return d["fotos"]


def build(out, ids=None, still=False, photos=None):
    code = {p: p.read_text(encoding="utf-8") for p in sorted(MODELS.glob("*.js"))}
    where = {i: p for p, t in code.items() for i in re.findall(r'define\(\s*"([^"]+)"', t)}
    every = [i for _, l in GROUPS for i in l]
    lost = [i for i in (ids or every) if i not in where]
    if lost:
        sys.exit("No model called: " + ", ".join(lost))
    ids = ids or every
    mine = {where[i] for i in ids}
    # The moments are made with the pieces of all the other files.
    if any(p.name.startswith("momentos") for p in mine):
        mine = {p for p in code if not p.name.startswith("_")}
    files = [p for p in code if p.name.startswith("_")] + sorted(mine)
    svg = {}
    for p in files:
        for ref in re.findall(r'today: "([^"]+)"', code[p]):
            f = ROOT / CONF["today"] / ref
            if f.exists():
                svg[ref] = f"data:image/{MIME[f.suffix.lower()]};base64," + base64.b64encode(f.read_bytes()).decode()
    data = json.dumps({"group": "lab-inventos", "ids": ids, "groups": GROUPS, "svg": svg, "still": still, "fotos": photos or {}}, ensure_ascii=False).replace("<", "\\u003c")
    scripts = "\n".join(f"<script>\n{t}\n</script>" for t in [(M3D / "kit.js").read_text(encoding="utf-8"), *(code[f] for f in files), (HERE / "visor.mjs").read_text(encoding="utf-8")])
    search = f"Los inventos del Laboratorio en 3D: se giran con el dedo, se mueven con botones, se comparan con el dibujo de hoy y se marcan con Vale o Cambiar."
    html = (HERE / "visor.html").read_text(encoding="utf-8")
    for key, value in (("{{TITLE}}", TITLE), ("{{SEARCH}}", search), ("{{DATA}}", data), ("{{INK}}", CONF["ink"]), ("{{PRI}}", CONF["pri"]), ("{{CODE}}", scripts)):
        html = html.replace(key, value)
    out = pathlib.Path(out)
    out.mkdir(parents=True, exist_ok=True)
    (out / "index.html").write_bytes(html.encode("utf-8"))
    return out / "index.html"


if __name__ == "__main__":
    page = build(sys.argv[1], photos=pictures(sys.argv[1]))
    print(page, page.stat().st_size // 1024, "KB")
