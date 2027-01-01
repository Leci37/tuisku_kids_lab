"""Films movements of the models, for a screen: a fluid MP4 on the colour of that screen, and an animated WebP with a clear background.

    python 3d/models/filmar.py <folder> <id[:stage]>!<movement> [...] [--mp4 "#dff3ff"] [--px 320] [--kb 100] [--rest 0.6] [--still 2.5]
        [--pri "#d31a5e" --acc "#c2410c" --name rojo] [--yaw 0.4] [--again] [--frames <folder> [--later]] [--avif]
    python 3d/models/filmar.py <folder> --from <folder of frames> [<film> ...] [--px 400] [--kb 100] [--avif]

- **MP4** (``--mp4`` with the colour behind it): 30 pictures a second, seen in every phone, and the lightest. The first choice.
- **WebP**, clear background: for a place whose colour changes. 30 pictures a second if they fit in ``--kb``, or else 15; then it
  lowers its quality until it weighs ``--kb``.
- **AVIF** (``--avif``, instead of the WebP), clear background and 30 pictures a second, at less than half the weight. For a place whose
  colour changes, it is the first choice; a browser that does not know it is given the still picture (``<picture>``).
- **``…_quieta.webp``**: the last picture, for who asks for less movement and while the film loads.

``<id>!<movement>`` films one movement from start to end, then rests. ``<id>!quieto`` films what the model does on its own, for
``--still`` seconds; if that is meant to repeat (a wait), make its idle start and end alike. ``<id>!vuelta`` turns it all the way round.
``<id>!quieto@1.2`` says for how long, one by one. A gesture is seen once and stays at its end (``--again``: over and over); what the
model does on its own repeats, and so does a movement with ``loop: true``, filmed from its second round. It is seen from where the
model says (``view: [yaw, up]``), or from ``--yaw``. ``--pri`` and ``--acc``: the colours of the tool, for models that take them; ``--name`` goes in the
name of the file.
``--frames`` keeps every picture as it was drawn (twice ``--px``; with ``--later``, and nothing else), and ``--from`` writes the films again from them, at another size or
weight: without a browser and without waiting for a turn. The picture is cut close round what the piece takes up in the whole film.

One hidden browser, with its turn. It says the size of each file and which one goes over ``--kb``.
"""
import base64, io, json, math, pathlib, shutil, subprocess, sys, tempfile, time

from PIL import Image, ImageChops

from mirar import CONF, HERE, M3D, turn

JS = """
const K=window.m3d,T=THREE,R=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(26,1,.1,80),floor=new T.Mesh(new T.CircleGeometry(4,48),new T.ShadowMaterial({opacity:.2}));K.lights(scene);floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
let from=.4,up=.14,lap=0,m=null,fit=null,cut=null;
function grow(b,o){const q=new T.Box3();o.updateMatrixWorld(true);o.traverse(c=>{if(!c.isMesh)return;let v=c;while(v){if(!v.visible)return;v=v.parent}c.geometry.computeBoundingBox();b.union(q.copy(c.geometry.boundingBox).applyMatrix4(c.matrixWorld))})}
window.use=(id,stage,mv,still,col,yaw)=>{if(m)m.dispose();m=K.make(id,{...(stage?{stage}:{}),...(col||{})});scene.add(m.root);const def=(K.defs[id].moves||{})[mv]||(K.MOVES||{})[mv],own=mv==='quieto'||mv==='vuelta',dur=own?still:def&&def.dur;if(!dur)return 0;lap=def&&def.loop?dur:0;const see=K.defs[id].view||[.4,.14];up=see[1];if(yaw===null)yaw=see[0];from=yaw;
 const b=new T.Box3();m.stop();m.tick(0);grow(b,m.root);if(!own){m.play(mv);m.tick(0)}for(let i=0;i<=30;i++){m.tick(dur*i/30*.999);grow(b,m.root)}m.stop();
 const s=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3());fit={h:Math.max(s.y,...[b.max.x,-b.min.x,b.max.z,-b.min.z].map(v=>v*1.9),.2)*1.16,y:c.y};
 cut=null;if(mv!=='vuelta'){const e=[9,-9,9,-9],v=new T.Vector3();aim(yaw);m.tick(0);if(!own){m.play(mv);m.tick(0);m.tick(dur/2)}for(let i=0;i<=30;i++){m.tick(dur*i/30*.999);m.root.updateMatrixWorld(true);m.root.traverse(c=>{if(!c.isMesh||c.material.isMeshBasicMaterial)return;for(let q=c;q;q=q.parent)if(!q.visible)return;const p=c.geometry.attributes.position;for(let k=0;k<p.count;k+=2){v.fromBufferAttribute(p,k).applyMatrix4(c.matrixWorld).project(cam);e[0]=Math.min(e[0],v.x);e[1]=Math.max(e[1],v.x);e[2]=Math.min(e[2],v.y);e[3]=Math.max(e[3],v.y)}})}
  const w=Math.max(e[1]-e[0],e[3]-e[2])/2*1.13;cut=[((e[0]+e[1])/2-w+1)*500,(1-(e[2]+e[3])/2-w)*500,w*1000];m.stop()}
 return lap?-dur:dur};
/* The camera; and, of what it sees, only the square where the piece moves (the floor goes on, and its shadow fades at the edge). */
function aim(a){const d=fit.h/2/Math.tan(13*Math.PI/180);cam.clearViewOffset();cam.aspect=1;cam.updateProjectionMatrix();cam.position.set(Math.sin(a)*Math.cos(up)*d,fit.y+Math.sin(up)*d,Math.cos(a)*Math.cos(up)*d);cam.lookAt(0,fit.y,0);cam.updateMatrixWorld(true);if(cut)cam.setViewOffset(1000,1000,cut[0],cut[1],cut[2],cut[2])}
/* The jump to half way and back leaves out the .17 s of passing from rest to the movement: a film starts at its own first pose. */
window.frame=(mv,t,dur,px)=>{const yaw=from;const own=mv==='quieto'||mv==='vuelta';if(t===0){m.stop();m.tick(0);if(!own)m.play(mv);m.tick(0);if(!own)m.tick(dur/2)}m.tick(lap+t);aim(mv==='vuelta'?t/dur*Math.PI*2+yaw:yaw);
 R.setPixelRatio(1);R.setSize(px*2,px*2,false);R.render(scene,cam);R.render(scene,cam);return R.domElement.toDataURL('image/png')};
window.ready=true;
"""


def edge(px):
    """What is near the edge of the picture goes away little by little: a long shadow must not end in a straight cut."""
    ramp = [min(255, 255 * min(i, px - 1 - i) // max(1, px // 22)) for i in range(px)]
    line = Image.new("L", (px, 1)); line.putdata(ramp)
    wide = line.resize((px, px)); return ImageChops.multiply(wide, wide.transpose(Image.Transpose.ROTATE_90))


def clean(im, mask):
    """Soft edges, and nothing hidden under what is clear: that weighs and is not seen."""
    alpha = ImageChops.multiply(im.getchannel("A"), mask).point(lambda v: 0 if v < 6 else v)
    new = Image.new("RGBA", im.size, (0, 0, 0, 0)); new.paste(im, (0, 0), alpha.point(lambda v: 255 if v else 0)); new.putalpha(alpha); return new


def bleed(im):
    """Under what is clear goes the colour of what is beside it: with black there, AVIF leaves a dark line round the piece."""
    alpha, base, pre = im.getchannel("A"), Image.new("RGBA", im.size, (200, 200, 210, 255)), im.convert("RGBa")
    for k in (40, 16, 6, 2):
        less = pre.resize((max(2, im.width // k),) * 2, Image.Resampling.BOX).convert("RGBA")
        less.putalpha(less.getchannel("A").point(lambda v: 255 if v > 8 else 0))
        base = Image.alpha_composite(base, less.resize(im.size, Image.Resampling.BILINEAR))
    top = im.copy(); top.putalpha(alpha.point(lambda v: 255 if v > 24 else 0)); base = Image.alpha_composite(base, top); base.putalpha(alpha); return base


def avif(file, pics, fps, most, again):
    """Colour and clearness go in two streams. It looks for the finest quality that fits, in three tries at most."""
    tmp, tag = pathlib.Path(tempfile.mkdtemp()), "setparams=range=pc:color_primaries=bt709:color_trc=iec61966-2-1:colorspace=bt709"
    for k, im in enumerate(pics):
        bleed(im).save(tmp / f"{k:04d}.png", compress_level=1)
    graph = f"[0:v]format=rgba,split[a][b];[a]scale=out_color_matrix=bt709:out_range=pc,format=yuv420p,{tag}[c];[b]alphaextract,format=gray,{tag}[d]"
    crf, low, high, made = 42, 22, 60, {}
    for _ in range(3):
        each = [x for v, q in ((0, crf), (1, min(62, crf + 10))) for x in (f"-c:v:{v}", "libaom-av1", f"-cpu-used:v:{v}", "8", f"-b:v:{v}", "0", f"-crf:v:{v}", str(q), f"-row-mt:v:{v}", "1")]
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(fps), "-i", str(tmp / "%04d.png"), "-filter_complex", graph, "-map", "[c]", "-map", "[d]", *each, "-loop", "0" if again else "1", str(tmp / f"{crf}.avif")], check=True)
        kb = made[crf] = (tmp / f"{crf}.avif").stat().st_size / 1024
        low, high = (low, crf - 1) if kb <= most else (crf + 1, high)
        if most * .86 < kb <= most or low > high:
            break
        crf = max(low, min(high, crf + round(9 * math.log2(kb / (most * .94)))))
    best = min((q for q in made if made[q] <= most), default=max(made))
    shutil.copyfile(tmp / f"{best}.avif", file); shutil.rmtree(tmp); return made[best], best


def write(out, name, pics, fps, opt):
    px, most = pics[0].width, float(opt["kb"]); mask = edge(px); pics = [clean(im, mask) for im in pics]
    turns = name.endswith(("_quieto", "_vuelta")) or name in opt["loops"]; rest = 0 if turns else float(opt["rest"]); file = out / f"{name}_{px}.webp"
    pics[0 if turns else -1].save(out / f"{name}_{px}_quieta.webp", quality=86, method=5)
    if "avif" in opt:
        file = file.with_suffix(".avif"); kb, q = avif(file, pics, fps, most, turns or "again" in opt)
        print(f"{name}: {len(pics) / fps:.1f} s | AVIF {kb:.0f} KB ({len(pics)} pictures, crf {q})" + (f", OVER {most:.0f}" if kb > most else ""), flush=True); return
    half = pics[::2] if turns or len(pics) % 2 else pics[::2] + pics[-1:]
    for some, each, q in ((pics, 1000, 70), (pics, 1000, 58), (half, 2000, 70), (half, 2000, 56), (half, 2000, 42), (half, 2000, 30)):
        some[0].save(file, save_all=True, append_images=some[1:], duration=[round(each / fps)] * (len(some) - 1) + [round(each / fps + rest * 1000)], loop=0 if turns or "again" in opt else 1, quality=q, alpha_quality=min(60, q), method=4)
        kb = file.stat().st_size / 1024
        if kb <= most:
            break
    line = [f"{name}: {len(pics) / fps:.1f} s", f"WebP {kb:.0f} KB ({len(some)} pictures, quality {q})" + (f", OVER {most:.0f}" if kb > most else "")]
    if "mp4" in opt:
        tmp, video = pathlib.Path(tempfile.mkdtemp()), file.with_suffix(".mp4")
        for k, im in enumerate(pics + [pics[-1]] * round(rest * fps)):
            Image.alpha_composite(Image.new("RGBA", im.size, opt["mp4"]), im).convert("RGB").save(tmp / f"{k:04d}.png", compress_level=1)
        for crf in (21, 25, 29):
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(fps), "-i", str(tmp / "%04d.png"), "-c:v", "libx264", "-preset", "slow", "-pix_fmt", "yuv420p", "-crf", str(crf), "-movflags", "+faststart", str(video)], check=True)
            kb = video.stat().st_size / 1024
            if kb <= most:
                break
        shutil.rmtree(tmp); line.append(f"MP4 {kb:.0f} KB (crf {crf})" + (f", OVER {most:.0f}" if kb > most else ""))
    print(" | ".join(line) + (" | over the limit: a smaller --px or a shorter movement" if any("OVER" in x for x in line) else ""))


def main(out, args):
    from playwright.sync_api import sync_playwright

    opt, films, i = {"px": "320", "fps": "30", "kb": "100", "rest": "0.6", "still": "2.5", "loops": []}, [], 0
    while i < len(args):
        if args[i] in ("--again", "--avif", "--later"):
            opt[args[i][2:]] = True; i += 1
        elif args[i].startswith("--"):
            opt[args[i][2:]] = args[i + 1]; i += 2
        else:
            films.append(args[i]); i += 1
    px, fps, out = int(opt["px"]), int(opt["fps"]), pathlib.Path(out)
    out.mkdir(parents=True, exist_ok=True)
    small = lambda raw: Image.open(raw).convert("RGBA").resize((px, px), Image.Resampling.LANCZOS)
    if "from" in opt:
        for d in sorted(p for p in pathlib.Path(opt["from"]).iterdir() if p.is_dir() and (not films or p.name in films)):
            write(out, d.name, [small(f) for f in sorted(d.glob("*.png"))], fps, opt)
        return
    code = [M3D / "vendor/three.min.js", M3D / "kit.js", *sorted(HERE.glob("_*.js")), *[p for p in sorted(HERE.glob("*.js")) if not p.name.startswith("_")]]
    page = pathlib.Path(tempfile.mkdtemp()) / "filmar.html"
    page.write_text(f"<!DOCTYPE html><meta charset=utf-8><script>window.M3D_INK=parseInt('{CONF['ink'][1:]}',16)</script>" + "".join(f"<script src='{p.as_uri()}'></script>" for p in code) + f"<script>{JS}</script>", encoding="utf-8")
    who, errors, done = CONF.get("session") or CONF["tool"] + "_3D", [], []
    if not any(turn("pedir", who) or time.sleep(15) for _ in range(160)):
        sys.exit("No turn yet: try again in a while.")
    start = time.time()
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(args=["--headless=new", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"])
            pg = b.new_page()
            pg.on("console", lambda m: errors.append(m.text[:600]) if m.type == "error" else None)
            pg.on("pageerror", lambda e: errors.append("PAGE " + str(e)[:600]))
            pg.goto(page.as_uri())
            pg.wait_for_function("window.ready", timeout=60000)
            for film in films:
                one, move = film.split("!")
                move, _, still = move.partition("@")
                one, stage = (one.split(":") + [""])[:2]
                dur = pg.evaluate("a=>use(...a)", [one, stage, move, float(still or opt["still"]), {k: opt[k] for k in ("pri", "acc") if k in opt}, float(opt["yaw"]) if "yaw" in opt else None])
                if not dur:
                    errors.append(f"{one} has no movement called {move}"); continue
                own = dur < 0 or move in ("quieto", "vuelta"); dur = abs(dur); n = max(2, round(dur * fps))
                name = f"{one}{'-' + (stage or opt.get('name', '')) if stage or 'name' in opt else ''}_{move}"
                if own:
                    opt["loops"].append(name)
                done.append((name, dur, [pg.evaluate("a=>frame(...a)", [move, dur * k / (n if own else n - 1) * (1 if own else .9999), dur, px]) for k in range(n)]))
            b.close()
    finally:
        turn("soltar", who)
    print(f"{time.time() - start:.0f} s with the turn | errors:", "\n".join(dict.fromkeys(errors)) or "none")
    for name, dur, shots in done:
        shots = [base64.b64decode(u.split(",")[1]) for u in shots]
        if "frames" in opt:
            keep = pathlib.Path(opt["frames"]) / name; shutil.rmtree(keep, ignore_errors=True); keep.mkdir(parents=True)
            for k, raw in enumerate(shots):
                (keep / f"{k:04d}.png").write_bytes(raw)
        if "later" not in opt:
            write(out, name, [small(io.BytesIO(raw)) for raw in shots], fps, opt)


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    main(sys.argv[1], sys.argv[2:])
