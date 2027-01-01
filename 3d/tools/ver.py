"""Looks at the models without a window: one contact sheet per call, plus triangles and errors.

    python 3d/tools/ver.py "<session name>" <out.png> <model id> [<model id>:<stage> ...] [--moves wave,jump] [--moods] [--page]

Each row is a model: today's drawing, front, three quarters, side, back and its movements halfway. It asks for a turn with
the shared ``turno.py``, uses one Chromium and always gives the turn back. ``--page`` also saves the page at phone and
desktop size.
"""
import base64, pathlib, subprocess, sys, tempfile, time

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent.parent
TURN = ROOT.parent / "pruebas/2026-12-30_3d_herramientas/turno_3d.py"  # one place in the PC queue for the whole family
LIMIT = {"pet": 9000, "boss": 12000, "thing": 2500, "icon": 1500, "scene": 25000}


def turn(what, who):
    return subprocess.run([sys.executable, str(TURN), what, who], capture_output=True, text=True).returncode == 0


def main(who, out, args):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")  # a Windows console cannot write every sign
    from playwright.sync_api import sync_playwright

    sys.path.insert(0, str(HERE))
    from pagina import build

    opts = [a for a in args if a.startswith("--")]
    moves = next((args[i + 1].split(",") for i, a in enumerate(args) if a == "--moves"), None)
    names = [a for i, a in enumerate(args) if not a.startswith("--") and (not i or args[i - 1] != "--moves")]
    pairs = [(n.split(":") + [""])[:2] for n in names]
    out = pathlib.Path(out)
    for _ in range(15):
        if turn("pedir", who):
            break
    else:
        sys.exit("No turn yet: go on with something else and try again.")
    errors, start = [], time.time()
    try:
        page_file = build("ver", "Prueba", tempfile.mkdtemp(), list(dict.fromkeys(i for i, _ in pairs)))
        with sync_playwright() as p:
            b = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
            pg = b.new_page(viewport={"width": 1180, "height": 860})
            pg.on("console", lambda m: errors.append(m.text[:300]) if m.type == "error" else None)
            pg.on("pageerror", lambda e: errors.append("PAGE " + str(e)[:500]))
            pg.route("**/three.min.js", lambda r: r.fulfill(path=str(HERE.parent / "vendor/three.min.js"), content_type="text/javascript"))
            pg.goto(page_file.as_uri())
            pg.wait_for_function("window.visor&&visor.ready", timeout=60000)
            rows = []
            for one, stage in pairs:
                kind, own = pg.evaluate("i=>[m3d.defs[i].kind,m3d.make(i).moves]", one)
                base = {"id": one, "stage": stage}
                row = [{**base, "today": True, "label": f"{one} {stage}: hoy"}, {**base, "label": "frente"}, {**base, "view": .75, "label": "3/4"}, {**base, "view": 1.57, "label": "lado"}, {**base, "view": 3.14, "label": "espalda"}]
                for mv in [m for m in (moves or own) if m in own][:9]:
                    row.append({**base, "move": mv, "k": .45, "view": .3, "label": mv})
                rows.append(row)
                if "--moods" in opts:
                    rows.append([{**base, "mood": m, "label": m} for m in pg.evaluate("i=>m3d.make(i).moods", one)])
                s = pg.evaluate("([i,s])=>visor.stats(i,s)", [one, stage])
                print(f"{one}:{stage} {kind} triangles={s['tris']} (limit {LIMIT[kind]}{', OVER' if s['tris'] > LIMIT[kind] else ''}) meshes={s['calls']}")
            data = pg.evaluate("([r,p,c])=>visor.sheet(r,p,c)", [rows, 190 if len(rows) < 7 else 140, max(map(len, rows))])
            out.write_bytes(base64.b64decode(data.split(",")[1]))
            if "--page" in opts:
                pg.screenshot(path=str(out.with_name(out.stem + "_pc.png")))
                pg.set_viewport_size({"width": 375, "height": 760})
                pg.wait_for_timeout(400)
                pg.screenshot(path=str(out.with_name(out.stem + "_movil.png")))
                print("wide:", pg.evaluate("[document.documentElement.scrollWidth,innerWidth]"))
            b.close()
    finally:
        turn("soltar", who)
    print("errors:", errors or "none", f"| {time.time() - start:.0f} s with the turn")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2], sys.argv[3:])
