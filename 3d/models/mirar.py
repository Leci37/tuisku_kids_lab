"""Looks closely at some models: big pictures, with the real light, in one hidden browser and with its turn.

    python 3d/models/mirar.py <out.png> <id[:stage]> [...] [--views frente,tres,lado,espalda,arriba] [--moves abrir@.4,girar@.5]
        [--px 460] [--cols 4] [--near x,y,width]  [--light] [--line]

``ver.py`` is the check of the base (small pictures, all the movements); this one is to judge the finish. ``--near``: only that part
of the piece, in its own units. It says the triangles, how long each one takes to make and whatever the browser complains about.
"""
import base64, json, os, pathlib, subprocess, sys, tempfile, time

HERE = pathlib.Path(__file__).resolve().parent
M3D, ROOT = HERE.parent, HERE.parent.parent
TURN = ROOT.parent / "pruebas/2026-12-30_3d_herramientas/turno_3d.py"  # one place in the PC queue for the whole family
CONF = json.loads((M3D / "config.json").read_text(encoding="utf-8"))
# What a camera that looks from (yaw, up) has to see for the whole piece to fit, measured on its own points.
FIT = """
function seen(root,a,up,f){f=f||{l:1e9,r:-1e9,d:1e9,u:-1e9,p:[]};const v=new THREE.Vector3(),ca=Math.cos(a),sa=Math.sin(a),cu=Math.cos(up),su=Math.sin(up);root.updateMatrixWorld(true);root.traverse(c=>{if(!c.isMesh||c.material.isMeshBasicMaterial&&!c.material.map===false)return;let q=c;while(q){if(!q.visible)return;q=q.parent}const p=c.geometry.attributes.position,n=Math.max(1,Math.floor(p.count/2500));for(let i=0;i<p.count;i+=n){v.fromBufferAttribute(p,i).applyMatrix4(c.matrixWorld);const x=v.x*ca-v.z*sa,y=v.y*cu-(v.x*sa+v.z*ca)*su;f.l=Math.min(f.l,x);f.r=Math.max(f.r,x);f.d=Math.min(f.d,y);f.u=Math.max(f.u,y);if(i%(n*4)===0)f.p.push(x,y,(v.x*sa+v.z*ca)*cu+v.y*su)}});f.is=null;return f}
/* What is nearer looks bigger: the distance and the centre come from the points themselves, tried again until they settle. */
function aimAt(cam,f,a,up,room,ratio){const key=room+'/'+ratio;if(!f.is||f.is.key!==key){const t=Math.tan(cam.fov*Math.PI/360)/room,p=f.p;let x=(f.l+f.r)/2,y=(f.d+f.u)/2,d=1;for(let k=0;k<7;k++){d=.1;for(let i=0;i<p.length;i+=3)d=Math.max(d,p[i+2]+Math.abs(p[i+1]-y)/t,p[i+2]+Math.abs(p[i]-x)/t/ratio);let l=1e9,r=-1e9,b=1e9,u=-1e9;for(let i=0;i<p.length;i+=3){const q=1/(d-p[i+2]),h=(p[i]-x)*q,v=(p[i+1]-y)*q;l=Math.min(l,h);r=Math.max(r,h);b=Math.min(b,v);u=Math.max(u,v)}if(k<6){x+=(l+r)/2*d*.9;y+=(b+u)/2*d*.9}}f.is={key,x,y,d}}
const{x,y,d}=f.is,t=new THREE.Vector3(x*Math.cos(a)-y*Math.sin(a)*Math.sin(up),y*Math.cos(up),-x*Math.sin(a)-y*Math.cos(a)*Math.sin(up));cam.aspect=ratio;cam.updateProjectionMatrix();cam.position.set(t.x+Math.sin(a)*Math.cos(up)*d,t.y+Math.sin(up)*d,t.z+Math.cos(a)*Math.cos(up)*d);cam.lookAt(t);cam.updateMatrixWorld(true)}
"""
STAGE = FIT + """
const K=window.m3d,T=THREE,cv=document.getElementById('c'),R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:true});R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(26,1,.1,80),floor=new T.Mesh(new T.CircleGeometry(4,48),new T.ShadowMaterial({opacity:.2}));K.lights(scene);floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
let m=null,key='',ms=0;const VIEW={frente:[0,.12],tres:[.6,.16],otro:[-.6,.16],lado:[1.57,.12],espalda:[3.14,.12],arriba:[.4,.7],abajo:[.3,-.12]};
function box(o){const b=new T.Box3(),q=new T.Box3();o.updateMatrixWorld(true);o.traverse(c=>{if(!c.isMesh)return;let v=c;while(v){if(!v.visible)return;v=v.parent}c.geometry.computeBoundingBox();b.union(q.copy(c.geometry.boundingBox).applyMatrix4(c.matrixWorld))});const s=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3());return{h:0,y:c.y,b,s:[s.x,s.y,s.z].map(v=>+v.toFixed(2))}}
window.shot=(s,px)=>{const k=s.id+s.stage+s.light;window.M3D_FINE=!s.light;if(k!==key){if(m)m.dispose();const t=performance.now();m=K.make(s.id,{stage:s.stage||undefined,light:s.light});ms=performance.now()-t;scene.add(m.root);key=k}m.stop();m.tick(.4);const [a,up]=s.view==='tres'&&K.defs[s.id].view||VIEW[s.view]||VIEW.tres,f=box(m.root),e=seen(m.root,a,up);if(s.move){m.play(s.move);m.tick(1);m.tick(1+(K.defs[s.id].moves[s.move]||K.MOVES[s.move]).dur*s.k);seen(m.root,a,up,e)}
 if(s.near){const[x,y,w]=s.near,d=w/2/Math.tan(13*Math.PI/180);cam.position.set(x*Math.cos(a)+Math.sin(a)*Math.cos(up)*d,y+Math.sin(up)*d,-x*Math.sin(a)+Math.cos(a)*Math.cos(up)*d);cam.lookAt(x*Math.cos(a),y,-x*Math.sin(a));cam.updateMatrixWorld(true)}else aimAt(cam,e,a,up,1.07,1);
 R.setPixelRatio(1);R.setSize(px*2,px*2,false);R.render(scene,cam);R.render(scene,cam);return{ms:Math.round(ms),size:f.s,...m.stats()}};
window.sheet=async(rows,px)=>{const cols=Math.max(...rows.map(r=>r.length)),c=document.createElement('canvas');c.width=px*cols;c.height=px*rows.length;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,px);x.fillStyle='#e4ebfb';x.fillRect(0,0,c.width,c.height);x.imageSmoothingQuality='high';const out={};rows.forEach((r,j)=>r.forEach((s,i)=>{out[s.id]=shot(s,px);x.drawImage(cv,i*px,j*px,px,px)}));return[c.toDataURL('image/png'),out]};window.ready=true;
"""


def turn(what, who):
    if os.environ.get("TURNO_MIO"):  # who calls several times in a row asks for the turn and gives it back itself
        return True
    return subprocess.run([sys.executable, str(TURN), what, who], capture_output=True, text=True).returncode == 0


def main(out, args):
    from playwright.sync_api import sync_playwright

    opt, names, i = {"views": "tres", "px": "460", "cols": "4"}, [], 0
    while i < len(args):
        if args[i] in ("--light", "--line", "--soft"):
            opt[args[i][2:]] = True
        elif args[i].startswith("--"):
            opt[args[i][2:]] = args[i + 1]; i += 1
        else:
            names.append(args[i])
        i += 1
    px, near = int(opt["px"]), [float(v) for v in opt["near"].split(",")] if "near" in opt else None
    cells = []
    for n in names:
        if "!" in n:  # one moment of one movement: maletin!abrir@.5
            one, q = n.split("!"); cells.append({"id": one, "stage": "", "light": bool(opt.get("light")), "near": near, "view": "tres", "move": q.split("@")[0], "k": float(q.split("@")[1])}); continue
        one, stage = (n.split(":") + [""])[:2]
        base = {"id": one, "stage": stage, "light": bool(opt.get("light")), "near": near}
        cells += [{**base, "view": v} for v in opt["views"].split(",") if v]
        cells += [{**base, "view": "tres", "move": q.split("@")[0], "k": float((q.split("@") + [".5"])[1])} for q in opt.get("moves", "").split(",") if q]
    cols = int(opt["cols"]); rows = [cells[i:i + cols] for i in range(0, len(cells), cols)]
    code = [M3D / "vendor/three.min.js", M3D / "kit.js", *sorted(HERE.glob("_*.js")), *[p for p in sorted(HERE.glob("*.js")) if not p.name.startswith("_")]]
    page = pathlib.Path(tempfile.mkdtemp()) / "mirar.html"
    page.write_text(f"<!DOCTYPE html><meta charset=utf-8><canvas id=c></canvas><script>window.M3D_INK=parseInt('{CONF['ink'][1:]}',16)</script>" + "".join(f"<script src='{p.as_uri()}'></script>" for p in code) + f"<script>{STAGE}</script>", encoding="utf-8")
    who, errors, start = CONF.get("session") or CONF["tool"] + "_3D", [], time.time()
    for _ in range(160):
        if turn("pedir", who):
            break
    else:
        sys.exit("No turn yet: try again in a while.")
    waited, start = time.time() - start, time.time()
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] if opt.get("soft") else ["--headless=new", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"])
            pg = b.new_page()
            pg.on("console", lambda m: errors.append(m.text[:1500]) if m.type in ("error", "warning") else None)
            pg.on("pageerror", lambda e: errors.append("PAGE " + str(e)[:800] + (getattr(e, "stack", "") or "")[:600]))
            pg.goto(page.as_uri())
            try:
                pg.wait_for_function("window.ready", timeout=30000)
                print(pg.evaluate("(()=>{const g=document.createElement('canvas').getContext('webgl2'),e=g&&g.getExtension('WEBGL_debug_renderer_info');return e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):'?'})()"))
                print(f"open {time.time() - start:.1f} s")
                print("first picture", pg.evaluate("(r)=>{const t=performance.now();shot(r,64);const q=new Uint8Array(4),g=R.getContext();g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,q);return Math.round(performance.now()-t)+' ms, making it '+Math.round(ms)}", rows[0][0]), f"{time.time() - start:.1f} s")
                data, info = pg.evaluate("([r,p])=>sheet(r,p)", [rows, px])
                pathlib.Path(out).write_bytes(base64.b64decode(data.split(",")[1]))
                for k, v in info.items():
                    print(k, v)
            finally:
                b.close()
    finally:
        turn("soltar", who)
        print("errors:", "\n".join(dict.fromkeys(errors)) or "none", f"| waited {waited:.0f} s, {time.time() - start:.0f} s with the turn")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    main(sys.argv[1], sys.argv[2:])
