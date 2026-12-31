"""Puts together the page of the inventions, ready to publish as a private artifact.

    python 3d/models/inventos/pagina/montar.py <folder to write in>

It is the page of 3d/tools/pagina.py with the studio of ``_2_vista.js``; the marks go to the same place of the database.
"""
import base64, json, pathlib, re, sys

HERE = pathlib.Path(__file__).resolve().parent
MODELS, M3D = HERE.parent, HERE.parent.parent.parent
ROOT = M3D.parent
CONF = json.loads((M3D / "config.json").read_text(encoding="utf-8"))
MIME = {".svg": "svg+xml", ".png": "png", ".webp": "webp"}
TITLE = "Laboratorio de inventos en 3D"
GROUPS = [
    ("Montar, cable a cable", ["montaje-semaforo", "montaje-sonometro", "montaje-fantasmas"]),
    ("Las piezas de verdad", ["nodemcu", "led", "resistencia", "zumbador", "sensor", "modulo-microfono", "cables", "protoboard"]),
    ("El semáforo", ["cruce", "semaforo", "semaforo-peatones", "coche", "peaton", "meta"]),
    ("El detector de fantasmas", ["caza", "fantasma", "radar", "camara"]),
    ("El sonómetro", ["sonometro", "microfono", "medidor", "cara-silencio", "cara-tranquila", "cara-jaleo", "cara-ruido"]),
    ("Los premios", ["estrellas", "medalla-palmadas", "trofeo-fantasmas"]),
]


def build(out, ids=None, still=False):
    code = {p: p.read_text(encoding="utf-8") for p in sorted(MODELS.glob("*.js"))}
    where = {i: p for p, t in code.items() for i in re.findall(r'define\(\s*"([^"]+)"', t)}
    every = [i for _, l in GROUPS for i in l]
    lost = [i for i in (ids or every) if i not in where]
    if lost:
        sys.exit("No model called: " + ", ".join(lost))
    ids = ids or every
    files = [p for p in code if p.name.startswith("_")] + sorted({where[i] for i in ids})
    svg = {}
    for p in files:
        for ref in re.findall(r'today: "([^"]+)"', code[p]):
            f = ROOT / CONF["today"] / ref
            if f.exists():
                svg[ref] = f"data:image/{MIME[f.suffix.lower()]};base64," + base64.b64encode(f.read_bytes()).decode()
    data = json.dumps({"group": "lab-inventos", "ids": ids, "groups": GROUPS, "svg": svg, "still": still}, ensure_ascii=False).replace("<", "\\u003c")
    scripts = "\n".join(f"<script>\n{t}\n</script>" for t in [(M3D / "kit.js").read_text(encoding="utf-8"), *(code[f] for f in files), (HERE / "visor.mjs").read_text(encoding="utf-8")])
    search = f"Los inventos del Laboratorio en 3D: se giran con el dedo, se mueven con botones, se comparan con el dibujo de hoy y se marcan con Vale o Cambiar."
    html = (HERE / "visor.html").read_text(encoding="utf-8")
    for key, value in (("{{TITLE}}", TITLE), ("{{SEARCH}}", search), ("{{DATA}}", data), ("{{INK}}", CONF["ink"]), ("{{PRI}}", CONF["pri"]), ("{{CODE}}", scripts)):
        html = html.replace(key, value)
    out = pathlib.Path(out)
    out.mkdir(parents=True, exist_ok=True)
    (out / "index.html").write_text(html, encoding="utf-8", newline="\n")
    return out / "index.html"


if __name__ == "__main__":
    page = build(sys.argv[1])
    print(page, page.stat().st_size // 1024, "KB")
