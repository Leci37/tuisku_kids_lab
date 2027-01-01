"""The page for the owner: that of ``tools/pagina.py`` with what detailed models need.

    python 3d/models/hacer_pagina.py <folder to write in> <group> "<title>" <id> [<id> ...]

* The pictures of the list are drawn here and go inside the page: making thirty detailed models on a phone takes too long.
* One can come closer (two fingers, or the buttons) and look from above, and it says «Preparando…» while a model is made.
* On a slow phone it draws with fewer points instead of stuttering.

While at it, in the same turn of browser, it opens every model, plays every movement, takes the page at the width of a phone and
writes ``comprobado.json`` (triangles, milliseconds, errors) next to the page.
"""
import json, pathlib, re, shutil, sys, tempfile, time

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent.parent
sys.path[:0] = [str(HERE), str(HERE.parent / "tools")]
from mirar import FIT, turn
import pagina

IDS = sys.argv[4:]
CONF_PAGE = json.loads((HERE.parent / "config.json").read_text(encoding="utf-8")).get("page", {})  # optional: search, video, video_title, video_text
WHO = json.loads((HERE.parent / "config.json").read_text(encoding="utf-8")); WHO = WHO.get("session") or WHO["tool"] + "_3D"
CDN = "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"
CHANGES = [
    # the pictures of the list, drawn twice as big and made smaller; the light goes with the camera, so a still is drawn twice
    ("R.setPixelRatio(1);R.setSize(px,px,false);R.render(scene,cam);", "R.setPixelRatio(1);R.setSize(px,px,false);R.render(scene,cam);R.render(scene,cam);"),
    ("$('foto-'+i).src=shot({id:i,stage:d.stages?d.stages[0]:'adulta',view:.4,eyes:opt.eyes},300).toDataURL('image/webp',.85)", "const c=document.createElement('canvas'),x=c.getContext('2d');c.width=c.height=340;x.imageSmoothingQuality='high';x.drawImage(shot({id:i,stage:d.stages?d.stages[0]:'adulta',view:(d.view||[.4])[0],up:(d.view||[0,.14])[1]},680),0,0,340,340);$('foto-'+i).src=c.toDataURL('image/webp',.88)"),
    # pictures already made
    ("const start=()=>{size();if(ids.length)show(ids[0],true);requestAnimationFrame(frame);window.visor.first=true;const left=ids.slice(),",
     "const start=()=>{const done=PAGINA.fotos;if(done)ids.forEach(i=>$('foto-'+i).src=done[i]);size();setTimeout(()=>{if(ids.length)show(ids[0],false);$('espera').hidden=true;requestAnimationFrame(frame);window.visor.first=true;const left=done?[]:ids.slice(),"),
    ("setTimeout(next,120)};", "setTimeout(next,120)},60)};"),
    ("else if(d.ver){show(d.id,true);", "else if(d.ver){paso(()=>show(d.id,true));"),
    ("$('etapa').onchange=e=>{opt.stage=e.target.value;show(m.id,true)}", "$('etapa').onchange=e=>{opt.stage=e.target.value;paso(()=>show(m.id,true))}"),
    # closer, and from above
    ("function size(){", "let zoom=1,tilt=.14,slow=0,sharp=1,wide=1.06,calm=4000;const paso=f=>{$('espera').hidden=false;setTimeout(()=>{zoom=1;tilt=.14;slow=0;sharp=1;size();f();calm=performance.now()+2500;lens();$('espera').hidden=true},50)},lens=()=>{zoom=Math.max(1,Math.min(5,zoom));$('lienzo').style.touchAction=zoom>1?'none':'pan-y';$('menos').disabled=zoom<=1;dirty=true};\nfunction size(){"),
    ("m.tick(clock);draw()}", "if(ms>calm){slow+=(dt-slow)*.04;if(slow>.042&&sharp>.6){sharp*=.8;slow=0;size()}}wide+=((m.now?1.18:1.06)-wide)*Math.min(1,dt*4);m.tick(clock);draw()}"),
    ("aim(fit,yaw,.14,e.clientWidth/e.clientHeight,1.75);", "live(fit,yaw,tilt,e.clientWidth/e.clientHeight,wide/zoom);"),
    # the piece fills the picture whatever its shape, goes round its own axis, and is first seen from where the model says (``view``)
    ("function aim(f,a,up,asp,room=1.5){", FIT.strip().replace("seen(", "outline(") + "\nfunction live(f,a,up,asp,room){const h=Math.max(f.tall*Math.cos(up)+f.wide*2*Math.abs(Math.sin(up)),f.wide*2/asp,.2)*room,d=h/2/Math.tan(13*Math.PI/180)+f.wide*.6*Math.cos(up);cam.aspect=asp;cam.updateProjectionMatrix();cam.position.set(Math.sin(a)*Math.cos(up)*d,f.y+Math.sin(up)*d,Math.cos(a)*Math.cos(up)*d);cam.lookAt(0,f.y,0)}\nfunction aim(f,a,up,asp,room=1.5){"),
    # a slow phone: if the first model takes long to make, the next ones come in their light finish
    ("function use(id,o){if(m)m.dispose();m=K.make(id,o);", "function use(id,o){if(m)m.dispose();const t0=performance.now();m=K.make(id,o);if(performance.now()-t0>1800)window.M3D_FINE=false;"),
    ("fit=box(m.root);dirty=true;return m}", "fit=box(m.root);{const e=outline(m.root,0,0),q=outline(m.root,Math.PI/2,0);fit.y=(e.d+e.u)/2;fit.tall=e.u-e.d;fit.wide=Math.max(e.r,-e.l,q.r,-q.l)}dirty=true;return m}"),
    ("$('caras').hidden=!m.moods.length;", "$('caras').hidden=!m.moods.length;{const w=d.view||[.45,.14];yaw=w[0];vy=0;tilt=w[1]}"),
    ("aim(fit,s.view||0,s.up===undefined?.12:s.up,1,s.move?1.75:1.25);", "aimAt(cam,outline(m.root,s.view||0,s.up===undefined?.12:s.up),s.view||0,s.up===undefined?.12:s.up,1.06,1);"),
    ("R.setPixelRatio(crisp(e));", "R.setPixelRatio(crisp(e)*sharp);"),
    ("else if(b.id==='linea'){", "else if(b.id==='mas'||b.id==='menos'){zoom*=b.id==='mas'?1.45:1/1.45;lens()}\n  else if(b.id==='linea'){"),
    ("cv.onpointerdown=e=>{drag=e.clientX;cv.setPointerCapture(e.pointerId)};cv.onpointermove=e=>{if(drag===null)return;vy=(drag-e.clientX)*.008;yaw+=vy;drag=e.clientX;dirty=true};cv.onpointerup=cv.onpointercancel=()=>drag=null;",
     "const at=new Map();let gap=0;cv.onpointerdown=e=>{at.set(e.pointerId,e);gap=0;drag=e.clientX;cv.setPointerCapture(e.pointerId)};cv.onpointermove=e=>{const old=at.get(e.pointerId);if(!old)return;at.set(e.pointerId,e);if(at.size>1){const [a,b]=[...at.values()],g=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);if(gap){zoom*=g/gap;lens()}gap=g;return}vy=(drag-e.clientX)*.008/Math.sqrt(zoom);yaw+=vy;drag=e.clientX;dirty=true;if(e.pointerType==='mouse'||zoom>1){tilt=Math.max(-.25,Math.min(1.1,tilt+(e.clientY-old.clientY)*.006))}};cv.onpointerup=cv.onpointercancel=e=>{at.delete(e.pointerId);gap=0;drag=at.size?[...at.values()][0].clientX:null};cv.ontouchstart=e=>{if(e.touches.length>1)e.preventDefault()};"),
]
PAGE = [
    ('<button type="button" id="linea" aria-pressed="true">Con línea</button>', '<button type="button" id="linea" aria-pressed="true">Con línea</button><button type="button" id="mas">Acercar</button><button type="button" id="menos" disabled>Alejar</button>'),
    ("</style>", "#ojos,#linea,#arco{display:none!important}#espera{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);background:#fff;border:3px solid var(--ink);border-radius:14px;padding:8px 18px;font-weight:700}.m button:disabled{opacity:.45}\n</style>"),
    ("<figure id=\"hoy\">", "<div id=\"espera\" role=\"status\">Preparando…</div><figure id=\"hoy\">"),
    ("<p>Toca uno para verlo arriba.", "<p>Toca uno para verlo arriba. Gíralo con el dedo y acércate con dos dedos o con «Acercar»."),
]


def make(out, group, title):
    page = pagina.build(group, title, out, IDS)
    html = page.read_text(encoding="utf-8").replace("<script>const PAGINA=", "<script>window.M3D_FINE=true;const PAGINA=")
    for old, new in CHANGES + PAGE:
        assert html.count(old) == 1, (html.count(old), old[:70])
        html = html.replace(old, new)
    film = HERE.parent / CONF_PAGE.get("video", "-"); words = CONF_PAGE.get("search", "") + (" " + CONF_PAGE["video_search"] if film.is_file() else "")
    if words:  # what the page says of itself: what is in it, not what a pet does
        html = re.sub(r'(<meta name="claude:search" content=")[^"]*"', lambda m: m[1] + words + '"', html)
    if film.is_file():  # the video goes beside the page, as one more file of it
        shutil.copyfile(film, page.parent / "video.mp4")
        html = html.replace('<div class="fin">', f'<div class="w"><h2>{CONF_PAGE["video_title"]}</h2><p>{CONF_PAGE["video_text"]}</p><video src="video.mp4" controls muted loop playsinline preload="metadata" style="display:block;width:100%;aspect-ratio:16/9;border:3px solid var(--ink);border-radius:18px;margin:16px 0 34px;background:#dbeafe"></video></div>\n<div class="fin">', 1)
    page.write_text(html, encoding="utf-8")
    return page, html


def look(page, html):
    """Every picture, movement and error, in a real browser."""
    from playwright.sync_api import sync_playwright

    local = pathlib.Path(tempfile.mkdtemp()) / "pagina.html"
    local.write_text(html.replace(CDN, (HERE.parent / "vendor/three.min.js").as_uri()), encoding="utf-8")
    if (page.parent / "video.mp4").is_file():
        shutil.copyfile(page.parent / "video.mp4", local.parent / "video.mp4")
    errors, report, start = [], {}, time.time()
    with sync_playwright() as p:
        b = p.chromium.launch(args=["--headless=new", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"])
        pg = b.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=2)
        pg.on("console", lambda m: errors.append(m.text[:600]) if m.type in ("error", "warning") else None)
        pg.on("pageerror", lambda e: errors.append("PAGE " + str(e)[:600]))
        pg.goto(local.as_uri(), wait_until="commit", timeout=90000)
        pg.wait_for_function("window.visor&&window.visor.ready", timeout=330000)
        photos = pg.evaluate("Object.fromEntries(visor.ids.map(i=>[i,document.getElementById('foto-'+i).src]))")
        for i in IDS:
            report[i] = pg.evaluate("""i=>{const K=m3d,d=K.defs[i],t=performance.now(),m=K.make(i,{stage:d.stages?d.stages[0]:undefined}),ms=Math.round(performance.now()-t),s=m.stats(),mv=m.moves;
              m.dispose();return{triangulos:s.tris,mallas:s.calls,ms,gestos:mv}}""", i)
        pg.screenshot(path=str(page.parent / "movil.png"))
        wide = pg.evaluate("document.documentElement.scrollWidth")
        b.close()
    data = {"errores": list(dict.fromkeys(errors)), "ancho_en_movil": wide, "segundos": round(time.time() - start), "modelos": report}
    (page.parent / "comprobado.json").write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")
    return photos, data


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    page, html = make(*sys.argv[1:4])
    print(page, len(html) // 1024, "KB without pictures")
    if not any(turn("pedir", WHO) for _ in range(160)):
        sys.exit("No turn yet: the page is there, without its pictures.")
    try:
        photos, data = look(page, html)
    finally:
        turn("soltar", WHO)
    html = html.replace("const PAGINA={", "const PAGINA={\"fotos\":" + json.dumps(photos) + ",", 1)
    page.write_text(html, encoding="utf-8")
    print(page, len(html) // 1024, "KB;", "errors:", data["errores"] or "none", "| width on a phone", data["ancho_en_movil"], "|", data["segundos"], "s")
