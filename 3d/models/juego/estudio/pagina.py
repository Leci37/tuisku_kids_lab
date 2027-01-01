"""Puts the page of the pieces of the game together, as files: ``index.html``, ``js/``, ``fotos/`` and ``hoy/``.

    python 3d/models/juego/estudio/pagina.py --fotos [id …]     (takes the photos: the studio has to be open, see foto.py)
    python 3d/models/juego/estudio/pagina.py <folder>           (writes the page there, ready to publish)
"""
import pathlib, re, shutil, subprocess, sys, tempfile, unicodedata

from PIL import Image

HERE = pathlib.Path(__file__).resolve().parent
JUEGO, M3D = HERE.parent, HERE.parents[2]
FOTOS = HERE / "fotos"
SEEN = {  # how each piece looks best; the rest, from three quarters. With its model before the @, when the card is one of its movements
    "g-sorpresa": "chispa@view=.2,move=sorpresa,k=.999,room=1.24", "g-susto": "chispa@view=.2,move=susto,k=.999,room=1.18", "g-escucha": "chispa@view=.05,move=escucha,k=.3,room=1.6", "g-senala": "chispa@view=.05,move=senala,k=.999,room=1.56",
    "m-pilla": "view=.04,room=.86,up=.16", "m-nueva": "view=.04,room=.92", "m-viaje": "view=.04,room=.88", "m-duo": "view=.02,room=.82,up=.16", "m-cosechadora": "view=.04,room=1,up=.16",
    "m-podio": "view=.02,room=.9,up=.14", "m-album": "view=.04,room=1", "m-cinco": "view=.0,room=1,up=.12", "m-tortuga": "view=.04,room=.9", "m-liebre": "view=.04,room=.9", "m-boton": "view=.0,room=.99,up=.2", "m-palmada": "view=.0,room=.97,up=.2", "m-mano": "view=.0,room=.99,up=.2",
    "chispa": "view=.35", "deberes": "view=.35,up=.3", "mates": "view=.3", "crater": "up=.46,room=1.1", "cosechadora": "view=0,up=.2",
    "cactus": "view=.3", "cactus2": "view=.2", "brocoli": "view=.4", "coche": "view=-.5,up=.2", "valla": "view=.35", "gallina": "view=.7", "cerdo": "view=.6",
    "paca": "view=.35", "pacaMini": "view=.35", "roca": "view=.15", "alien": "view=.3", "nubarron": "view=.2", "examen": "view=.25", "avion": "view=.0,up=.25",
    "rayo": "view=.4", "escudo": "view=.4", "cohete": "view=.4", "reloj": "view=.4", "corazon": "view=.35", "estrella": "view=.35", "copa": "view=.25",
    "mundo-campo": "view=0,up=.16,room=.86,move=juega,k=.12", "mundo-granja": "view=0,up=.16,room=.86,move=juega,k=.3", "mundo-luna": "view=0,up=.16,room=.86,move=juega,k=.3",
}


def ids():
    return [i for g in re.findall(r'\["[^"]+", \[([^\]]+)\]\]', (HERE / "visor.mjs").read_text(encoding="utf-8")) for i in re.findall(r'"([^"]+)"', g)]


def photo(specs, names, px=640, n=32, extra=()):
    """Several photos in one sheet, which is cut afterwards."""
    sheet = pathlib.Path(tempfile.gettempdir()) / f"lab_juego_{names[0]}.png"
    cols = min(3, len(specs))
    said = subprocess.run([sys.executable, str(HERE / "foto.py"), str(sheet), *specs, "--px", str(px), "--cols", str(cols), "--n", str(n), *extra], capture_output=True, text=True, encoding="utf-8")
    print(said.stdout.strip().splitlines()[-2:] if said.returncode == 0 else said.stdout + said.stderr, flush=True)
    im = Image.open(sheet)
    w, h = im.width // cols, im.height // -(-len(specs) // cols)
    FOTOS.mkdir(exist_ok=True)
    for k, name in enumerate(names):
        im.crop((k % cols * w, k // cols * h, k % cols * w + w, k // cols * h + h)).save(FOTOS / f"{name}.webp", quality=88, method=6)
    sheet.unlink()


def fotos(want):
    want = want or [*ids(), "portada"]
    if "portada" in want:
        photo(["chispa@view=.35,room=1.34,w=1680,h=860"], ["portada"], n=48)
    rest = [i for i in want if i != "portada"]
    for k in range(0, len(rest), 6):
        some = rest[k:k + 6]
        photo([s if "@" in s else f"{i}@{s}" for i in some for s in [SEEN.get(i, "view=.3")]], some)


def montar(out):
    out = pathlib.Path(out)
    for d in ("js", "fotos", "hoy", "filmado"):
        shutil.rmtree(out / d, ignore_errors=True)
        (out / d).mkdir(parents=True)
    shutil.copy(HERE / "visor.html", out / "index.html")
    shutil.copy(HERE / "visor.mjs", out / "visor.js")  # here it is called .mjs so that the shared tools, which load every .js, leave it alone
    for f in [M3D / "kit.js", HERE / "luz.js", HERE / "encuadre.js", *JUEGO.glob("*.js")]:
        shutil.copy(f, out / "js" / f.name.lstrip("_"))
    lost = [i for i in [*ids(), "portada"] if not (FOTOS / f"{i}.webp").exists()]
    for f in FOTOS.glob("*.webp"):
        shutil.copy(f, out / "fotos" / f.name)
    for f in (JUEGO / "hoy").glob("*.svg"):
        shutil.copy(f, out / "hoy" / "".join(c for c in unicodedata.normalize("NFD", f.name) if not unicodedata.combining(c)))
    for f in [*(M3D / "filmado").glob("*.mp4"), *(M3D / "filmado").glob("*_quieta.webp")]:
        shutil.copy(f, out / "filmado" / f.name)
    files = [f for f in out.rglob("*") if f.is_file() and f.relative_to(out).parts[0] in ("js", "fotos", "hoy", "filmado", "index.html", "visor.js")]
    print(len(files), "files,", sum(f.stat().st_size for f in files) // 1024, "KB; photos missing:", lost or "none", "; films missing:", [i for i in ids() if i[:2] in ("g-", "m-") and not (M3D / "filmado" / f"{i}.mp4").exists()] or "none")


if __name__ == "__main__":
    fotos(sys.argv[2:]) if sys.argv[1] == "--fotos" else montar(sys.argv[1])
