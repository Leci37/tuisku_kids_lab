"""Films the moments of the game as light animated pictures with a clear background: ``3d/filmado/<card>.webp``.

    python 3d/models/juego/estudio/filmar.py <folder for the frames> [card …]      (films; asks for its turn)
    python 3d/models/juego/estudio/filmar.py <folder for the frames> --empaquetar [card …]      (no browser)

The same studio as the page, so the film and the live piece look alike. A screen takes less than 100 KB: each film keeps the best
quality that fits. A moment plays once and stays in its last picture; a wait (``escucha``) repeats.
"""
import base64, io, pathlib, sys, time

from PIL import Image

import foto

OUT = foto.M3D / "filmado"
LIMIT = 98 * 1024
FPS = 15
GESTO = {"h": 1.75, "w": 1.75, "d": .9, "y": .8}
# card: (model, version, movement, width and height in pixels, turn, up, seconds if it is not its whole length, {frame of its own})
FILMS = {
    "g-sorpresa": ("chispa", "Chispa", "sorpresa", 240, 240, .18, .1, {"h": 2.0, "w": 2.0, "d": .9, "y": .88}),
    "g-susto": ("chispa", "Chispa", "susto", 240, 240, .18, .1, GESTO),
    "g-escucha": ("chispa", "Chispa", "escucha", 260, 220, .05, .1, {"h": 1.7, "w": 2.0, "d": .9, "y": .8}),
    "g-senala": ("chispa", "Chispa", "senala", 260, 220, .05, .1, {"h": 1.7, "w": 2.0, "d": .9, "y": .8}),
    "m-pilla": ("m-pilla", "", "cuenta", 340, 200, .02, .12, None),
    "m-nueva": ("m-nueva", "", "cuenta", 260, 240, .02, .1, None),
    "m-viaje": ("m-viaje", "", "cuenta", 360, 230, .02, .1, None),
    "m-duo": ("m-duo", "", "cuenta", 340, 220, .0, .12, None),
    "m-cosechadora": ("m-cosechadora", "", "cuenta", 360, 220, .02, .14, None),
    "m-podio": ("m-podio", "", "cuenta", 340, 230, .02, .14, None),
    "m-album": ("m-album", "", "cuenta", 340, 240, .02, .1, None),
    "m-cinco": ("m-cinco", "", "cuenta", 380, 200, .0, .1, None),
    "m-tortuga": ("m-tortuga", "", "cuenta", 320, 240, .02, .1, None),
    "m-liebre": ("m-liebre", "", "cuenta", 320, 240, .02, .1, None),
    "m-boton": ("m-boton", "", "cuenta", 360, 210, .0, .2, None),
    "m-palmada": ("m-palmada", "", "cuenta", 360, 210, .0, .2, None),
    "m-mano": ("m-mano", "", "cuenta", 360, 210, .0, .2, None),
}
LOOPS = {"g-escucha"}
JS = """([id, stage, move, w, h, yaw, up, fit, fps, loops]) => {
  const K = m3d, S = window.S, all = window.ALL || (window.ALL = {}), key = id + "|" + stage, d = K.defs[id], m = all[key] || (all[key] = K.make(id, { stage: stage || (d.stages || ["adulta"])[0] })), q = d.moves[move] || K.MOVES[move];
  m.stop().setMood("happy"); m.tick(.4); S.size(w * 2, h * 2); S.use(m, fit || undefined); m.play(move); m.tick(1); const n = Math.round(q.dur * fps), out = [];
  /* A wait is filmed in its second lap: the first one starts from the pose at rest. */
  window.SHOOT = i => { m.tick(1 + (loops ? q.dur : 0) + i / fps); S.render({ yaw, up, room: 1, bg: false, n: 3 }); return document.getElementById("c").toDataURL("image/png").split(",")[1]; };
  return loops ? n : n + 1;
}"""


def film(folder, names):
    from playwright.sync_api import sync_playwright

    while not foto.turn("pedir"):
        pass
    start = time.time()
    try:
        with sync_playwright() as p:
            b = foto.launch(p)
            pg = foto.page(b)
            for name in names:
                if time.time() - start > 9 * 60:
                    print("left for the next turn:", name, flush=True)
                    continue
                one, stage, move, w, h, yaw, up, fit = FILMS[name]
                for f in folder.glob(f"{name}-*.png"):
                    f.unlink()
                n = pg.evaluate(JS, [one, stage, move, w, h, yaw, up, fit, FPS, name in LOOPS])
                for i in range(n):
                    (folder / f"{name}-{i:03d}.png").write_bytes(base64.b64decode(pg.evaluate("i=>SHOOT(i)", i)))
                print(f"{name}: {n} frames, {time.time() - start:.0f} s", flush=True)
            print("errors:", "\n".join(dict.fromkeys(pg.errors)) or "none")
            b.close()
    finally:
        foto.turn("soltar")


def soft(im, w, h):
    """At its size, and with the shadow in a few steps: its thousand greys weighed more than the piece itself."""
    im = im.resize((w, h), Image.Resampling.LANCZOS)
    a = im.getchannel("A").point(lambda v: 0 if v < 10 else 255 if v > 236 else round(v / 12) * 12)
    im.putalpha(a)
    return im


def pack(folder, name):
    _, _, _, w, h, *_ = FILMS[name]
    raw = [Image.open(f).convert("RGBA") for f in sorted(folder.glob(f"{name}-*.png"))]
    if not raw:
        return print(name, "has no frames")
    OUT.mkdir(exist_ok=True)
    best = None
    for scale, step in ((1, 1), (.9, 1), (.9, 1.25), (.8, 1.25), (.75, 1.5), (.7, 1.5)):
        size = round(w * scale), round(h * scale)
        keep = sorted({min(len(raw) - 1, round(i * step)) for i in range(int((len(raw) - 1) / step) + 2)})
        pics = [soft(raw[i], *size) for i in keep]
        for q in (72, 60, 50, 42, 34):
            f = io.BytesIO()
            pics[0].save(f, "WEBP", save_all=True, append_images=pics[1:], duration=round(1000 * step / FPS), loop=0 if name in LOOPS else 1, quality=q, alpha_quality=60, method=4, minimize_size=True)
            best = (f.getvalue(), size, len(pics), q)
            if f.tell() < LIMIT:
                break
        if len(best[0]) < LIMIT:
            break
    (OUT / f"{name}.webp").write_bytes(best[0])
    print(f"{name}: {len(best[0]) / 1024:.0f} KB, {best[1][0]}x{best[1][1]}, {best[2]} pictures, quality {best[3]}" + ("" if len(best[0]) < LIMIT else "  TOO BIG"), flush=True)


if __name__ == "__main__":
    where = pathlib.Path(sys.argv[1])
    where.mkdir(parents=True, exist_ok=True)
    want = [a for a in sys.argv[2:] if not a.startswith("--")] or list(FILMS)
    if "--empaquetar" not in sys.argv:
        film(where, want)
    for one in want:
        pack(where, one)
