"""Photographs the pieces of the game in the studio, without a window: one sheet per call.

    python 3d/models/juego/estudio/foto.py --servir          (in the background: opens the studio when there is a turn)
    python 3d/models/juego/estudio/foto.py <out.png> <spec> [<spec> …] [--px 420] [--cols 4] [--n 24] [--line 1.6]

A spec is ``id[:stage][@view=.7,up=.1,move=corre,k=.4,room=1.2,mood=dizzy,at=.9,zoom=…]``; ``id@vueltas`` gives front, three
quarters, side and back. The studio asks for a turn with ``turno_3d.py``, which the 3D sessions share, holds it while there is work and gives it
back: 2 minutes without being asked, or 10 in all. It uses the graphics card,
so that the processor, which many sessions share, stays free.
"""
import base64, json, pathlib, re, subprocess, sys, tempfile, time

HERE = pathlib.Path(__file__).resolve().parent
M3D = HERE.parents[2]
ROOT = M3D.parent
TURN = ROOT.parent / "pruebas/2026-12-30_3d_herramientas/turno_3d.py"
WHO = "Laboratorio_3D del juego (fotos)"
QUEUE = pathlib.Path(tempfile.gettempdir()) / "lab_juego_estudio"


def turn(what):
    return subprocess.run([sys.executable, str(TURN), what, WHO], capture_output=True, text=True).returncode == 0


def short(text):
    """Of a shader that does not compile, the reason and its line; the rest is a thousand lines of code."""
    bad = re.findall(r"ERROR: 0:(\d+): ([^\n]*?)(?:\d+: #version|\n|$)", text)
    return "\n".join(f"{why} -> " + "".join(re.findall(rf"^{n}: (.*)$", text, re.M))[:300] for n, why in bad) if bad else text[:300]


def launch(p):
    return p.chromium.launch(args=["--use-angle=d3d11", "--ignore-gpu-blocklist", "--enable-gpu"])


def page(b, w=900, h=700):
    pg = b.new_page(viewport={"width": w, "height": h})
    pg.errors = []
    pg.on("console", lambda m: pg.errors.append(short(m.text)) if m.type in ("error", "warning") and "GPU stall" not in m.text and "X3595" not in m.text else None)
    pg.on("pageerror", lambda e: pg.errors.append("PAGE " + (e.stack or str(e))[:900]))
    pg.goto("about:blank")
    pg.set_content("<!doctype html><meta charset=utf-8><body style='margin:0'><canvas id=c width=300 height=300></canvas>")
    conf = json.loads((M3D / "config.json").read_text(encoding="utf-8"))
    pg.evaluate("i=>{window.M3D_INK=i}", int(conf["ink"][1:], 16))
    for f in [M3D / "vendor/three.min.js", M3D / "kit.js", HERE.parent / "_0_taller.js", HERE / "luz.js", *sorted(q for q in HERE.parent.glob("*.js") if q.name != "_0_taller.js")]:
        pg.add_script_tag(content=f.read_text(encoding="utf-8"))
    pg.evaluate("window.S=new m3d.shared.Estudio(document.getElementById('c'),{keep:true})")
    return pg


SHOT = """async ([s,px,n,line])=>{const K=m3d,t0=performance.now(),key=s.id+'|'+(s.stage||'');window.MADE=window.MADE||{};const d=K.defs[s.id];if(!d)throw new Error('no model '+s.id);
 const m=MADE[key]=MADE[key]||K.make(s.id,{stage:s.stage||(d.stages||['adulta'])[0]});const t1=performance.now();m.stop().setMood(s.mood||d.rest||'happy');m.tick(.4);S.size(s.w||px,s.h||px);S.use(m);S.line=line;
 if(s.move){m.play(s.move);m.tick(1);const q=(d.moves[s.move]||K.MOVES[s.move]).dur;m.tick(1+q*(s.k===undefined?.45:s.k))}
 S.render({yaw:s.view||0,up:s.up===undefined?(d.up||.13):s.up,room:s.room||(s.move?1.6:1.22),at:s.at,n,bg:s.bg===undefined?undefined:!!s.bg});const st=m.stats();
 return [document.getElementById('c').toDataURL('image/png').split(',')[1],Math.round(t1-t0),Math.round(performance.now()-t1),st.tris,st.calls]}"""


def spec(a):
    head, _, rest = a.partition("@")
    one, _, stage = head.partition(":")
    s = {"id": one, "stage": stage}
    if rest == "vueltas":
        return [{**s, "view": v} for v in (0, .7, 1.57, 3.14)]
    for kv in filter(None, rest.split(",")):
        k, v = kv.split("=")
        s[k] = v if k in ("move", "mood") else float(v)
    return [s]


def parse(argv):
    o = {"--px": "420", "--cols": "4", "--n": "24", "--line": "0"}
    names, i = [], 1
    while i < len(argv):
        if argv[i] in o:
            o[argv[i]] = argv[i + 1]
            i += 1
        else:
            names += spec(argv[i])
        i += 1
    return argv[0], names, int(o["--px"]), int(o["--cols"]), int(o["--n"]), float(o["--line"])


def shoot(b, argv):
    """One sheet with a browser that is already open. Every sheet reads the models again."""
    from PIL import Image
    import io

    out, names, px, cols, n, line = parse(argv)
    pg, shots, says = page(b), [], []
    try:
        for s in names:
            try:
                d, made, drawn, tris, calls = pg.evaluate(SHOT, [s, px, n, line])
            except Exception as e:
                says.append(f"{s['id']}: {str(e)[:500]}")
                continue
            shots.append(Image.open(io.BytesIO(base64.b64decode(d))).convert("RGBA"))
            if made > 1:
                says.append(f"{s['id']}:{s['stage']} made in {made} ms, {tris} triangles, {calls} meshes")
    finally:
        says.append("errors: " + ("\n".join(dict.fromkeys(pg.errors)) or "none"))
        pg.close()
    if shots:
        w, h = max(q.width for q in shots), max(q.height for q in shots)
        cols = min(cols, len(shots))
        sheet = Image.new("RGB", (cols * w, -(-len(shots) // cols) * h), "#e8f3fb")
        for k, im in enumerate(shots):
            sheet.paste(im, (k % cols * w, k // cols * h), im)
        sheet.save(out)
        says.append(f"{out} {sheet.size}")
    return "\n".join(says)


def serve(minutes=10, idle=2):
    """Waits for a turn, opens one browser and attends what is asked through ``cola/`` until nobody asks for a while."""
    from playwright.sync_api import sync_playwright

    QUEUE.mkdir(exist_ok=True)
    for f in QUEUE.glob("*"):
        f.unlink()
    while not turn("pedir"):
        pass
    print("studio open", flush=True)
    start = last = time.time()
    try:
        with sync_playwright() as p:
            b = launch(p)
            while time.time() - start < minutes * 60 and time.time() - last < idle * 60 and not (QUEUE / "cerrar").exists():
                jobs = sorted(QUEUE.glob("*.json"))
                if not jobs:
                    (QUEUE / "abierto").write_text("")
                    time.sleep(0.3)
                    continue
                argv = json.loads(jobs[0].read_text(encoding="utf-8"))
                t = time.time()
                try:
                    said = shoot(b, argv)
                except Exception as e:
                    said = "FAILED " + str(e)[:800]
                    b = launch(p)
                jobs[0].unlink()
                jobs[0].with_suffix(".tmp").write_text(f"{said}\n{time.time() - t:.0f} s", encoding="utf-8")
                jobs[0].with_suffix(".tmp").rename(jobs[0].with_suffix(".txt"))
                last = time.time()
            b.close()
    finally:
        for f in QUEUE.glob("*"):
            f.unlink()
        turn("soltar")
        print("studio closed", flush=True)


def main(argv):
    if argv == ["--servir"]:
        return serve()
    sign = QUEUE / "abierto"
    for _ in range(3):
        if sign.exists():
            break
        time.sleep(1)
    else:
        sys.exit("The studio is not open yet: foto.py --servir")
    job = QUEUE / f"{time.time():.3f}.json"
    job.with_suffix(".part").write_text(json.dumps(argv), encoding="utf-8")
    job.with_suffix(".part").rename(job)
    for _ in range(200):
        if job.with_suffix(".txt").exists():
            print(job.with_suffix(".txt").read_text(encoding="utf-8"))
            return job.with_suffix(".txt").unlink()
        if not sign.exists():
            break
        time.sleep(0.5)
    sys.exit("The studio closed before answering.")


if __name__ == "__main__":
    main(sys.argv[1:])
