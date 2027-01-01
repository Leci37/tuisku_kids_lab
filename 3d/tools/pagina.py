"""Puts together the page of a group of models, ready to publish as a private artifact.

    python 3d/tools/pagina.py <group> "<title>" <folder to write in> <model id> [<model id> ...]

The models are found by their id: each file of 3d/models/ says ``define("<id>"`` or ``icon("<id>"``.
"""
import base64, json, pathlib, re, sys

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent.parent
M3D = HERE.parent
CONF = json.loads((M3D / "config.json").read_text(encoding="utf-8"))
KIT, MODELS, IMG = M3D / "kit.js", M3D / "models", ROOT / CONF["today"]
MIME = {".svg": "svg+xml", ".png": "png", ".webp": "webp", ".jpg": "jpeg", ".jpeg": "jpeg"}


def build(group, title, out, ids):
    where, code = {}, {}
    for path in sorted(MODELS.rglob("*.js")):
        code[path] = path.read_text(encoding="utf-8")
        for found in re.findall(r'(?:define|icon)\(\s*"([^"]+)"', code[path]):
            where.setdefault(found, path)
    lost = [i for i in ids if i not in where]
    if lost:
        sys.exit("No model called: " + ", ".join(lost))
    files = sorted({where[i] for i in ids})
    files = [p for p in code if p.name.startswith("_") and p not in files] + files  # what several models share
    svg = {}
    for path in files:
        stages = re.findall(r'"([^"]+)"', " ".join(re.findall(r'stages: \[([^\]]*)\]', code[path])))
        for ref in re.findall(r'today: "([^"]+)"', code[path]):
            for one in ([ref.replace("{stage}", s) for s in stages] if "{stage}" in ref else [ref]):
                if (IMG / one).exists():
                    svg[one] = f"data:image/{MIME[(IMG / one).suffix.lower()]};base64," + base64.b64encode((IMG / one).read_bytes()).decode()
    data = json.dumps({"group": group, "ids": ids, "svg": svg, "eyes": CONF.get("eyes", False)}, ensure_ascii=False).replace("<", "\\u003c")
    scripts = "\n".join(f"<script>\n{t}\n</script>" for t in [KIT.read_text(encoding="utf-8"), *(code[f] for f in files), (HERE / "visor.js").read_text(encoding="utf-8")])
    search = f"Visor de modelos en 3D de {CONF['tool']}: {title}. Se giran con el dedo, se les hace saludar, andar o saltar con botones, se comparan con el dibujo de hoy y se marcan con Vale o Cambiar."
    html = (HERE / "visor.html").read_text(encoding="utf-8")
    for key, value in (("{{TITLE}}", title), ("{{SEARCH}}", search), ("{{DATA}}", data), ("{{INK}}", CONF.get("ink", "#16263a")), ("{{PRI}}", CONF.get("pri", "#0950e3")), ("{{SKY}}", CONF.get("sky", "#cfe6fb")), ("{{CODE}}", scripts)):
        html = html.replace(key, value)
    out = pathlib.Path(out)
    out.mkdir(parents=True, exist_ok=True)
    (out / "index.html").write_text(html, encoding="utf-8")
    return out / "index.html"


if __name__ == "__main__":
    page = build(sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4:])
    print(page, page.stat().st_size // 1024, "KB")
