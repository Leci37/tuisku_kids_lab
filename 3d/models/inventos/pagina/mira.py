"""Pictures of the inventions with their real light, materials and textures (3d/tools/look.js does not draw them).

    python 3d/models/inventos/pagina/mira.py <out.png> <shot> [<shot> ...] [--px 520] [--h 400] [--cols 3] [--page]

    python 3d/models/inventos/pagina/mira.py --fotos <folder>       (the small pictures of every piece, for montar.py)

A shot is ``id[:stage][@yaw,up,room[,x,y,z]][+move,k][/t]``; ``room`` under 1 comes closer and x, y, z is where to look at.
Several sheets with one turn: put ``::`` between them. It asks for a turn with the shared ``turno.py``, uses the graphics card (not the processor) and always gives the turn back.
"""
import base64, json, pathlib, re, subprocess, sys, tempfile, time

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from montar import GROUPS, M3D, build, mark  # noqa: E402

TURN = M3D.parent.parent / "pruebas/2026-12-30_3d_herramientas/turno_3d.py"
LIMIT = {"pet": 105000, "thing": 105000, "scene": 380000}


def turn(what, who):
    return subprocess.run([sys.executable, str(TURN), what, who], capture_output=True, text=True).returncode == 0


def parse(s):
    m = re.fullmatch(r"([\w-]+)(?::([^@+/]+))?(?:@([-\d.,]+))?(?:\+(\w+),([\d.]+))?(?:/([\d.]+))?", s)
    if not m:
        sys.exit("Not a shot: " + s)
    o = {"id": m[1], "label": s}
    if m[2]:
        o["stage"] = m[2]
    v = [float(x) for x in m[3].split(",")] if m[3] else []
    o.update(zip(("view", "up", "room"), v))
    if len(v) == 6:
        o["at"] = v[3:]
    if m[4]:
        o.update(move=m[4], k=float(m[5]))
    if m[6]:
        o["t"] = float(m[6])
    return o


def job(args):
    """One sheet: where it goes, what is in it and the size of each picture."""
    out, args = pathlib.Path(args[0]), args[1:]
    opt = lambda n, d: int(args[args.index(n) + 1]) if n in args else d
    skip = {i + 1 for i, a in enumerate(args) if a in ("--px", "--h", "--cols", "--who")}
    shots = [parse(a) for i, a in enumerate(args) if not a.startswith("--") and i not in skip]
    px = opt("--px", 520)
    return out, shots, [px, opt("--h", px), opt("--cols", min(3, len(shots)))]


def photos(pg, folder):
    """Every piece small, for the list of the page."""
    ids = [i for _, l in GROUPS for i in l]
    d = {i: pg.evaluate("i=>visor.shot({id:i},360).toDataURL('image/webp',.84)", i) for i in ids}
    f = pathlib.Path(folder) / "fotos.json"
    f.write_bytes(json.dumps({"mark": mark(), "fotos": d}).encode())
    print(f, f.stat().st_size // 1024, "KB")


def main(args):
    from playwright.sync_api import sync_playwright

    who = args[args.index("--who") + 1] if "--who" in args else "3D inventos"
    cuts = [-1, *(i for i, a in enumerate(args) if a == "::"), len(args)]
    folder = args[1] if args[0] == "--fotos" else None
    jobs = [] if folder else [job(args[a + 1 : b]) for a, b in zip(cuts, cuts[1:])]
    ids = list(dict.fromkeys(s["id"] for _, shots, _ in jobs for s in shots)) or None
    out = jobs[0][0] if jobs else None
    for _ in range(15):
        if turn("pedir", who):
            break
    else:
        sys.exit("No turn yet: go on with something else and try again.")
    errors, start = [], time.time()
    try:
        page_file = build(tempfile.mkdtemp(), ids, "--page" not in args)
        with sync_playwright() as p:
            b = p.chromium.launch(args=["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"])
            pg = b.new_page(viewport={"width": 1280, "height": 860})
            pg.on("console", lambda m: errors.append(m.text[:900]) if (m.type == "error" or "THREE" in m.text) and "X3595" not in m.text else None)
            pg.on("pageerror", lambda e: errors.append("PAGE " + (e.stack or str(e))[:900]))
            pg.route("**/three.min.js", lambda r: r.fulfill(path=str(M3D / "vendor/three.min.js"), content_type="text/javascript"))
            pg.goto(page_file.as_uri())
            try:
                pg.wait_for_function("window.visor&&visor.ready", timeout=180000 if "--page" in args else 60000)
                for one, stage in dict.fromkeys((s["id"], s.get("stage")) for _, shots, _ in jobs for s in shots):
                    s = pg.evaluate("([i,s])=>({...visor.stats(i,s),kind:m3d.defs[i].kind})", [one, stage])
                    print(f"{one}:{stage or ''} {s['kind']} triangles={s['tris']}{' OVER' if s['tris'] > LIMIT[s['kind']] else ''} meshes={s['calls']} made in {s['ms']} ms")
                for to, shots, size in jobs:
                    data = pg.evaluate("([l,w,h,c])=>visor.sheet(l,w,h,c)", [shots, *size])
                    to.write_bytes(base64.b64decode(data.split(",")[1]))
                if folder:
                    photos(pg, folder)
                if "--page" in args:
                    pg.wait_for_timeout(700)
                    pg.screenshot(path=str(out.with_name(out.stem + "_pc.png")))
                    pg.set_viewport_size({"width": 375, "height": 760})
                    pg.wait_for_timeout(700)
                    pg.screenshot(path=str(out.with_name(out.stem + "_movil.png")))
                    print("wide:", pg.evaluate("[document.documentElement.scrollWidth,innerWidth]"))
            except Exception as e:  # what the page said matters more than where it stopped
                errors.append("STOP " + str(e)[:600])
            b.close()
    finally:
        turn("soltar", who)
    print("errors:", errors[:6] or "none", f"| {time.time() - start:.0f} s with the turn")


if __name__ == "__main__":
    main(sys.argv[1:])
