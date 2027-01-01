"""Films the moments of the game for a screen, each under 100 KB, into ``3d/filmado/``:

- ``<card>.mp4``: on the white of the cards of the game, 30 pictures a second. The first choice: it is the most fluid and the sharpest.
- ``<card>.webp``: with a clear background, for anywhere else; smaller and with fewer pictures, because there each one weighs almost whole.
- ``<card>_quieta.webp``: the last picture, for while it loads and for who asks for less movement.

    python 3d/models/juego/estudio/filmar.py <folder for the frames> [card …]      (films; asks for its turn)
    python 3d/models/juego/estudio/filmar.py <folder for the frames> --empaquetar [card …]      (no browser)

The same studio as the page, so the film and the live piece look alike. A moment plays once and stays in its last picture; a wait
(``escucha``) repeats.
"""
import base64, io, pathlib, subprocess, sys, tempfile, time

from PIL import Image, ImageChops, ImageStat

import foto

OUT = foto.M3D / "filmado"
LIMIT = 97 * 1000
FPS = 30
CARD = "#ffffff"
GESTO = {"h": 1.75, "w": 1.75, "d": .9, "y": .8}
# card: (model, version, movement, width and height in pixels, turn, up, seconds if it is not its whole length, {frame of its own})
FILMS = {
    "g-sorpresa": ("chispa", "Chispa", "sorpresa", 240, 240, .18, .1, {"h": 2.0, "w": 2.0, "d": .9, "y": .88}),
    "g-susto": ("chispa", "Chispa", "susto", 240, 240, .18, .1, GESTO),
    "g-escucha": ("chispa", "Chispa", "escucha", 290, 220, .05, .1, {"h": 1.9, "w": 2.5, "d": .9, "y": .84}),
    "g-senala": ("chispa", "Chispa", "senala", 290, 220, .05, .1, {"h": 1.9, "w": 2.5, "d": .9, "y": .84}),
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
  window.SHOOT = i => { m.tick(1 + (loops ? q.dur : 0) + i / fps); S.render({ yaw, up, room: 1, bg: false, n: 12 }); return document.getElementById("c").toDataURL("image/png").split(",")[1]; };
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


def soft(im):
    """The faint end of the shadow goes, and the rest stays in a few steps: its thousand greys weighed more than the piece itself."""
    a = im.getchannel("A").point(lambda v: 0 if v < 26 else 255 if v > 232 else round(v / 18) * 18)
    new = Image.new("RGBA", im.size, (0, 0, 0, 0))
    new.paste(im, (0, 0), a.point(lambda v: 255 if v else 0))
    new.putalpha(a)
    return new


def moves(pics):
    """How much is seen to change from each picture to the next one."""
    small = [im.resize((90, 60), Image.Resampling.BILINEAR).convert("RGBa").convert("RGB") if im.mode == "RGBA" else im for im in pics]
    return [0] + [sum(ImageStat.Stat(ImageChops.difference(a, b)).mean) for a, b in zip(small, small[1:])]


def choose(change, n):
    """``n`` pictures, more where more happens, so that what stays still does not spend what a jump needs. Never longer than 0.2 s on one."""
    base = sum(change) / len(change) * .55 + 1e-6
    sums, total = [], 0
    for c in change:
        total += c + base
        sums.append(total)
    keep = {0, len(change) - 1}
    for k in range(n):
        goal = total * k / max(1, n - 1)
        keep.add(min(range(len(sums)), key=lambda i: abs(sums[i] - goal)))
    return sorted(keep)


def webp(raw, w, h, loops):
    """With a clear background every picture is stored almost whole, so what counts is how many there are and how big."""
    change = moves(raw)
    seconds = len(raw) / FPS
    for scale in (1, .88, .78, .7, .62, .55, .5):
        size = round(w * scale), round(h * scale)
        pics = [soft(im.resize(size, Image.Resampling.LANCZOS)) for im in raw]
        for q in (62, 48):
            weight = []
            for im in pics[:: max(1, len(pics) // 6)]:
                f = io.BytesIO()
                im.save(f, "WEBP", quality=q, alpha_quality=50, method=4)
                weight.append(f.tell())
            n = min(round(seconds * 15), int(LIMIT / (sum(weight) / len(weight))))
            if n < seconds * (9 if scale > .62 or q > 48 else 1):
                continue
            while True:
                keep = choose(change, n)
                last = [b - a for a, b in zip(keep, keep[1:])] + [1 if loops else FPS]
                f = io.BytesIO()
                pics[keep[0]].save(f, "WEBP", save_all=True, append_images=[pics[i] for i in keep[1:]], duration=[round(1000 * d / FPS) for d in last], loop=0 if loops else 1, quality=q, alpha_quality=50, method=4, minimize_size=True)
                if f.tell() <= LIMIT:
                    return f.getvalue(), size, len(keep), q
                n = int(n * min(.94, LIMIT / f.tell()))
                if n < seconds * 6:
                    break


def clean(im):
    """Far behind, the floor leaves a veil that is not seen over the sky of the page, and over white it draws a line."""
    a = im.getchannel("A").point(lambda v: max(0, round((v - 9) * 255 / 246)))
    im = im.copy()
    im.putalpha(a)
    return im


def mp4(raw, w, h, file):
    """On the white of the cards of the game: whole, at 30 pictures a second, and lighter than the other."""
    with tempfile.TemporaryDirectory() as t:
        raw = [clean(im) for im in raw]
        for k, im in enumerate(raw + [raw[-1]] * (0 if file.stem in LOOPS else FPS // 2)):
            Image.alpha_composite(Image.new("RGBA", im.size, CARD), im).convert("RGB").resize((w * 2 // 2 * 2, h * 2 // 2 * 2), Image.Resampling.LANCZOS).save(f"{t}/{k:04d}.png", compress_level=1)
        for side, crf in ((2, 24), (2, 27), (1.5, 25), (1.5, 28), (1.5, 31)):
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(FPS), "-i", f"{t}/%04d.png", "-vf", f"scale={round(w * side / 2) * 2}:{round(h * side / 2) * 2}:flags=lanczos", "-c:v", "libx264", "-preset", "veryslow", "-tune", "animation", "-pix_fmt", "yuv420p", "-crf", str(crf), "-movflags", "+faststart", str(file)], check=True)
            if file.stat().st_size <= LIMIT:
                break
    return file.stat().st_size, side, crf


def pack(folder, name):
    w, h = FILMS[name][3:5]
    raw = [Image.open(f).convert("RGBA") for f in sorted(folder.glob(f"{name}-*.png"))]
    if not raw:
        return print(name, "has no frames")
    OUT.mkdir(exist_ok=True)
    soft(raw[-1].resize((w, h), Image.Resampling.LANCZOS)).save(OUT / f"{name}_quieta.webp", quality=84, method=6)
    size, side, crf = mp4(raw, w, h, OUT / f"{name}.mp4")
    out = [f"{name}: {len(raw) / FPS:.1f} s", f"MP4 {size / 1024:.0f} KB, {round(w * side)}x{round(h * side)}, crf {crf}" + ("" if size <= LIMIT else "  TOO BIG")]
    got = webp(raw, w, h, name in LOOPS)
    if got:
        (OUT / f"{name}.webp").write_bytes(got[0])
        out.append(f"WebP {len(got[0]) / 1024:.0f} KB, {got[1][0]}x{got[1][1]}, {got[2]} pictures, quality {got[3]}")
    else:
        out.append("WebP TOO BIG")
    print(" | ".join(out), flush=True)


if __name__ == "__main__":
    where = pathlib.Path(sys.argv[1])
    where.mkdir(parents=True, exist_ok=True)
    want = [a for a in sys.argv[2:] if not a.startswith("--")] or list(FILMS)
    if "--empaquetar" not in sys.argv:
        film(where, want)
    for one in want:
        pack(where, one)
