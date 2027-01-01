"""The moments filmed with their real light, for a screen that does not want to carry the living models.

    python 3d/models/inventos/pagina/filma.py <folder of pictures> [<film> ...]            (one turn of the browser: draws every picture)
    python 3d/models/inventos/pagina/filma.py <folder of pictures> --write [<film> ...]    (no browser: writes 3d/filmado/ from them)

Each film is an MP4 of 30 pictures a second under 100 KB, that every phone and old tablet plays, and its last picture still (WebP), for who
asks for less movement and while the film loads. It is not the common filmar.py because these scenes have their own sky, light and lens,
that are in _2_vista.js: the film is a card with its background, to be given round corners by the screen.
"""
import base64, concurrent.futures, pathlib, subprocess, sys, tempfile, time

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from montar import M3D, build  # noqa: E402
from mira import turn  # noqa: E402

OUT, FPS, KB, W, H = M3D / "filmado", 30, 97, 360, 270
NEAR = {"view": 0.3, "up": 0.12, "room": 0.64, "at": [-0.35, 1.95, 0]}
PINS = {"view": 0.42, "up": 0.14, "room": 0.88, "at": [0.05, 2.25, 0], "size": (270, 360)}
DOOR = {"view": 0.12, "up": 0.08, "room": 0.76, "at": [0.02, 1.02, -0.3]}
ROAD = {"view": 0.16, "up": 0.2, "room": 0.86}
# name of the film: (piece, movement, what changes). ``hold``: seconds more of the last pose, when it goes on moving. ``skip``: seconds left
# out at the start, where a living piece puts away what it was showing.
FILMS = {
    "sin-placa": ("sin-placa", "enchufa", {"room": 0.92}),
    "falta-microfono": ("falta-microfono", "conecta", NEAR),
    "falta-sensor": ("falta-sensor", "conecta", PINS),
    "luz-verde": ("luz-roja-luz-verde", "corre", ROAD),
    "luz-roja": ("luz-roja-luz-verde", "quieto", {**ROAD, "after": "corre"}),
    "te-he-visto": ("luz-roja-luz-verde", "pillado", ROAD),
    "a-la-meta": ("luz-roja-luz-verde", "llega", ROAD),
    "silencio-duerme": ("reto-silencio", "duerme", {}),
    "silencio-despierta": ("reto-silencio", "despierta", {"after": "duerme"}),
    "silencio-conseguido": ("reto-silencio", "conseguido", {"after": "duerme"}),
    "empate": ("empate", "empatan", {"skip": 0.34}),
    "palmada": ("martillo-feria", "palmada", {"size": (270, 360)}),
    "palmada-record": ("martillo-feria", "campana", {"size": (270, 360)}),
    **{f"fantasma-{i}": ("fantasma-se-acerca", f"nivel{i}", {**DOOR, "after": f"nivel{i - 1 if i else 1}", "hold": 0.7}) for i in range(6)},
    "tarro-uno-mas": ("tarro-fantasmas", "entra", {}),
    "tarro-tiempo": ("tarro-fantasmas", "tiempo", {"skip": 0.46}),
    "tarro-record": ("tarro-fantasmas", "record", {}),
    "reto-1-estrella": ("reto-conseguido:1 estrella", "caen", {"skip": 0.28}),
    "reto-2-estrellas": ("reto-conseguido:2 estrellas", "caen", {"skip": 0.28}),
    "reto-3-estrellas": ("reto-conseguido:3 estrellas", "caen", {"skip": 0.28}),
    "completo-semaforo": ("invento-completo:semáforo", "completo", {"skip": 0.3, "room": 0.72, "at": [0, 1.06, 0]}),
    "completo-sonometro": ("invento-completo:sonómetro", "completo", {"skip": 0.3, "room": 0.72, "at": [0, 1.06, 0]}),
    "completo-fantasmas": ("invento-completo:fantasmas", "completo", {"skip": 0.3, "room": 0.72, "at": [0, 1.06, 0]}),
}


def draw(folder, names):
    from playwright.sync_api import sync_playwright

    who, errors = "3D inventos", []
    if not any(turn("pedir", who) or time.sleep(15) for _ in range(20)):
        sys.exit("No turn yet: go on with something else and try again.")
    start = time.time()
    try:
        file = build(tempfile.mkdtemp(), list(dict.fromkeys(FILMS[n][0].split(":")[0] for n in names)), True)
        with sync_playwright() as p:
            b = p.chromium.launch(args=["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"])
            pg = b.new_page(viewport={"width": 1280, "height": 860})
            pg.on("pageerror", lambda e: errors.append("PAGE " + (e.stack or str(e))[:900]))
            pg.route("**/three.min.js", lambda r: r.fulfill(path=str(M3D / "vendor/three.min.js"), content_type="text/javascript"))
            pg.goto(file.as_uri())
            pg.wait_for_function("window.visor&&visor.ready", timeout=60000)
            for name in names:
                piece, move, o = FILMS[name]
                one, _, stage = piece.partition(":")
                shot = {"id": one, "move": move, **({"stage": stage} if stage else {}), **{k: v for k, v in o.items() if k not in ("size", "hold", "skip")}}
                w, h = o.get("size", (W, H))
                dur = pg.evaluate("([i,m])=>visor.dur(i,m)", [one, move]); cut = o.get("skip", 0); n = round((dur + o.get("hold", 0) - cut) * FPS); to = folder / name
                to.mkdir(parents=True, exist_ok=True); [f.unlink() for f in to.glob("*.jpg")]
                # Only ``hold`` goes past the end: one picture before it, a gesture that does not stay would already be going back to rest.
                for k in range(n):
                    data = pg.evaluate("([s,n,t,w,h])=>visor.film(s,n,t,w,h)", [shot, k, k / FPS if o.get("hold") else cut + (dur * .9999 - cut) * k / (n - 1), w, h])
                    (to / f"{k:04d}.jpg").write_bytes(base64.b64decode(data.split(",")[1]))
            b.close()
    finally:
        turn("soltar", who)
    print("errors:", errors[:5] or "none", f"| {time.time() - start:.0f} s with the turn")


def encode(src, to, w, h):
    """The finest quality that fits at this size, and its number: under 24 nothing is noticed, over 30 it is."""
    low, high, best = 17, 36, None
    while low <= high:
        q = (low + high) // 2; f = to / f"{w}_{q}.mp4"
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(FPS), "-i", str(src / "%04d.jpg"), "-vf", f"scale={w}:{h}:flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv420p", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-c:v", "libx264", "-preset", "slower", "-tune", "animation", "-crf", str(q), "-threads", "2", "-movflags", "+faststart", str(f)], check=True)
        if f.stat().st_size <= KB * 1024:
            best, high = (q, f), q - 1
        else:
            low = q + 1
    return best


def write(folder, name):
    """As big as it can be without the quality being noticed: a short or calm film comes out at 480 wide, a long one at 360."""
    from PIL import Image

    w, h = FILMS[name][2].get("size", (W, H)); src = folder / name; pics = sorted(src.glob("*.jpg")); OUT.mkdir(exist_ok=True); tmp = pathlib.Path(tempfile.mkdtemp()); got = None
    for big in (4 / 3, 7 / 6, 1):
        size = [round(v * big / 2) * 2 for v in (w, h)]; now = encode(src, tmp, *size)
        if now:
            got = (*now, size)
            if now[0] <= 28:
                break
    if not got:
        return f"{name}: OVER {KB} KB"
    q, f, size = got; (OUT / f"{name}.mp4").write_bytes(f.read_bytes()); Image.open(pics[-1]).resize(size, Image.Resampling.LANCZOS).save(OUT / f"{name}_quieta.webp", quality=84, method=6)
    return f"{name}: {len(pics) / FPS:.1f} s | {size[0]}x{size[1]} | MP4 {f.stat().st_size / 1024:.0f} KB (crf {q}) | still {(OUT / f'{name}_quieta.webp').stat().st_size / 1024:.0f} KB"


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    folder, rest = pathlib.Path(sys.argv[1]), sys.argv[2:]
    names = [a for a in rest if not a.startswith("--")] or list(FILMS)
    if "--write" in rest:
        with concurrent.futures.ThreadPoolExecutor(3) as pool:
            for line in pool.map(lambda n: write(folder, n), names):
                print(line, flush=True)
    else:
        draw(folder, names)
