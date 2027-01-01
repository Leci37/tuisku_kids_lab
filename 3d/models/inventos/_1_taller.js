/* The workshop of the inventions: what every piece is made of. It goes on top of ../../kit.js (joints, movements) and
   does not touch it. The kit paints everything with one plastic and a dark line; here each piece has its own material
   (metal, varnish, epoxy, cloth, wood…), round edges that catch the light, and as many triangles as its shape asks for.

     const W = m3d.taller;
     W.put(g, W.rbox(1, .4, .2, .05), 0x2b2d42, "gloss", {p: [0, 1, 0]});      // geometry, colour, material, place
     K.define("id", W.model({ … }));                                           // melts the pieces of each joint together

   Nothing is downloaded: the textures are drawn here, always the same. ``_2_vista.js`` is the light and the lens. */
(function () {
  "use strict";
  if (!window.m3d) return;
  const K = window.m3d, T = K.T, PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, sqrt = Math.sqrt;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, ease = k => { k = clamp(k); return k * k * (3 - 2 * k); }, up = k => sin(clamp(k) * PI);
  const store = new Map(), once = (key, make) => { if (!store.has(key)) store.set(key, make()); return store.get(key); };
  /* Always the same «random» number for the same place: a model has to come out equal twice. */
  const hash = (a, b = 0, c = 0) => { const s = sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s); };
  const lin = c => (c && c.isColor ? c.clone() : new T.Color(c).convertSRGBToLinear());

  /* ---------- the grain: one small tile of noise that every material reads at its own size ---------- */
  const GRAIN = once("grain", () => {
    const n = 128, H = new Float32Array(n * n), data = new Uint8Array(n * n * 4);
    /* Each corner of the noise is worked out once: for every point of it, this was the slowest part of opening the page on a phone. */
    const table = (f, s) => ({ f, C: Float64Array.from({ length: f * f }, (_, k) => hash(k % f + s * 17, Math.floor(k / f) + s * 5)) });
    const noise = (x, y, { f, C }) => { const i = Math.floor(x * f), j = Math.floor(y * f), u = x * f - i, v = y * f - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), I = (i + 1) % f, J = (j + 1) % f; return mix(mix(C[j * f + i], C[j * f + I], a), mix(C[J * f + i], C[J * f + I], a), b); };
    const A = table(16, 1), B = table(32, 2), D = table(64, 3), E = table(3, 4), F = table(7, 5), low = new Float32Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const X = x / n, Y = y / n; H[y * n + x] = noise(X, Y, A) * .45 + noise(X, Y, B) * .32 + noise(X, Y, D) * .23; low[y * n + x] = noise(X, Y, E) * .6 + noise(X, Y, F) * .4; }
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x, dx = H[y * n + (x + 1) % n] - H[y * n + (x + n - 1) % n], dy = H[(y + 1) % n * n + x] - H[(y + n - 1) % n * n + x]; data.set([clamp(dx * .9 + .5) * 255, clamp(dy * .9 + .5) * 255, clamp(H[i]) * 255, clamp(low[i]) * 255], i * 4); }
    const t = new T.DataTexture(data, n, n, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
  });

  /* ---------- the materials ---------- */
  /* rough, metal, varnish | grain: size, relief, stains, uneven shine, stretch | rim: velvet on the edges, soft: light that
     goes through (skin, wax) | wood: rings. Sizes are in units of the finished model, not of each piece. */
  const MATS = {
    gloss: { rough: .3, coat: .7, grain: [3, .012, .02, .05] }, plastic: { rough: .46, grain: [26, .1, .02, .1] }, matte: { rough: .72, grain: [30, .2, .04, .1] },
    rubber: { rough: .62, grain: [22, .1, .05, .15], rim: .05 }, silicone: { rough: .4, coat: .25, grain: [8, .03, .03, .1], soft: .06 }, vinyl: { rough: .42, coat: .3, grain: [9, .03, .03, .08], soft: .1 },
    epoxy: { rough: .16, coat: 1, grain: [3, .01, .02, .02], soft: .3 }, enamel: { rough: .2, coat: 1, grain: [2, .008, .03, .02] }, ceramic: { rough: .26, coat: .8, grain: [6, .03, .03, .06] },
    paint: { rough: .34, coat: 1, coatRough: .03, metal: .25, grain: [60, .05, .03, .05] }, steel: { rough: .32, metal: 1, grain: [14, .03, .02, .09], stretch: [1, .06, 1] }, tin: { rough: .3, metal: 1, grain: [14, .14, .05, .25] },
    chrome: { rough: .09, metal: 1, grain: [3, .012, .02, .05] }, gold: { rough: .22, metal: 1, env: 1.35, soft: .07, grain: [5, .03, .03, .1] }, brass: { rough: .32, metal: 1, grain: [14, .06, .09, .25] }, dark: { rough: .5, metal: .7, grain: [18, .1, .06, .2] },
    chip: { rough: .58, grain: [60, .16, .05, .1] }, mask: { rough: .36, coat: .5, coatRough: .25, grain: [10, .02, .06, .1] }, cloth: { rough: .94, grain: [38, .5, .07, 0], rim: .3 }, felt: { rough: 1, grain: [24, .7, .1, 0], rim: .4 },
    skin: { rough: .5, grain: [11, .05, .05, .1], soft: .16, rim: .12 }, ghost: { rough: .42, coat: .2, grain: [4, .03, .02, .05], soft: .22, rim: .5 }, fur: { rough: .9, grain: [16, .9, .22, 0], stretch: [1, .22, 1], rim: .35 }, hair: { rough: .5, grain: [14, .6, .2, .2], stretch: [1, .12, 1], rim: .15 },
    leather: { rough: .56, grain: [15, .55, .08, .2] }, paper: { rough: .9, grain: [20, .12, .03, 0] }, stone: { rough: .86, grain: [9, .5, .2, .1] }, asphalt: { rough: .92, grain: [14, .9, .3, .1] }, grass: { rough: .95, grain: [10, 1, .35, 0], rim: .2 }, leaf: { rough: .8, grain: [6, .9, .3, 0], rim: .22, soft: .1 }, bark: { rough: .95, grain: [8, 1, .4, 0], stretch: [1, .2, 1] },
    wood: { rough: .5, coat: .35, coatRough: .3, grain: [5, .12, .1, .15], stretch: [1, .05, 1], wood: 1 }, plank: { rough: .6, coat: .2, coatRough: .4, grain: [5, .14, .12, .15], stretch: [1, 1, .05], wood: 2 }, beam: { rough: .5, coat: .35, coatRough: .3, grain: [5, .12, .1, .15], stretch: [.05, 1, 1], wood: 3 }
  };
  const PATCH = {
    vert: s => s.replace("#include <common>", "#include <common>\nattribute float gs;varying vec3 vOP;varying vec3 vON;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvOP=position*gs;vON=normal;"),
    frag: (s, m) => s.replace("#include <common>", `#include <common>
      uniform sampler2D tGrain;uniform vec4 tG;uniform vec3 tS;uniform vec3 tR;uniform mat3 normalMatrix;varying vec3 vOP;varying vec3 vON;vec4 tN;vec3 tD;
      void grain(){vec3 w=pow(abs(normalize(vON)),vec3(5.));w/=w.x+w.y+w.z;vec3 q=vOP*tG.x*tS;vec4 a=texture2D(tGrain,q.zy),b=texture2D(tGrain,q.xz+.37),c=texture2D(tGrain,q.xy+.71);
        tN=a*w.x+b*w.y+c*w.z;vec2 g=a.xy-.5,h=b.xy-.5,k=c.xy-.5;tD=vec3(0.,g.y,g.x)*w.x+vec3(h.x,0.,h.y)*w.y+vec3(k.xy,0.)*w.z;tD*=tS;}`)
      .replace("#include <color_fragment>", `#include <color_fragment>
        grain();diffuseColor.rgb*=1.+tG.z*((tN.z-.5)*1.6+(tN.w-.5)*1.8);
        ${m.wood ? `{vec3 o=vOP,q=o${["", ".xyz", ".xzy", ".yxz"][m.wood]}*vec3(1.,.12,1.);float a=texture2D(tGrain,q.xy*.9).w,b=texture2D(tGrain,q.xy*.33+q.zz*.3).w,r=sin((q.x*5.+a*4.+b*8.)*6.2832),f=texture2D(tGrain,q.xy*vec2(7.,2.4)).z;diffuseColor.rgb*=mix(vec3(.74,.63,.52),vec3(1.05),smoothstep(-1.,.5,r)*.75+.25)*(.86+.28*f);}`: ""}`)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor*(1.+tG.w*((tN.w-.5)*2.+(tN.z-.5))),.03,1.);")
      .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\n{vec3 g=normalMatrix*tD;g-=dot(g,normal)*normal;normal=normalize(normal-g*tG.y);}")
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n{float f=1.-abs(dot(normalize(vViewPosition),normal));totalEmissiveRadiance+=diffuseColor.rgb*(tR.x*f*f*f+tR.y*(.45+.55*f));}")
  };
  function dress(mat, m) {
    const g = m.grain || [1, 0, 0, 0];
    mat.onBeforeCompile = s => { s.uniforms.tGrain = { value: GRAIN }; s.uniforms.tG = { value: new T.Vector4(...g) }; s.uniforms.tS = { value: new T.Vector3(...(m.stretch || [1, 1, 1])) }; s.uniforms.tR = { value: new T.Vector3(m.rim || 0, m.soft || 0, 0) }; s.vertexShader = PATCH.vert(s.vertexShader); s.fragmentShader = PATCH.frag(s.fragmentShader, m); };
    mat.customProgramCacheKey = () => "taller" + (m.wood || 0); return mat;
  }
  /* A material by its name; ``o`` changes something of it ({rough: .1, map: texture, side: …}). */
  function material(name, o) {
    return once("mat " + name + (o ? Object.entries(o).map(([k, v]) => k + (v && v.isTexture ? v.uuid : v)) : ""), () => {
      const m = { ...MATS[name], ...o }, q = { vertexColors: true, roughness: m.rough, metalness: m.metal || 0, envMapIntensity: m.env || 1 }; for (const k of ["map", "bumpMap", "bumpScale", "roughnessMap", "side", "alphaTest"]) if (m[k] !== undefined) q[k] = m[k];
      if (m.coat) Object.assign(q, { clearcoat: m.coat, clearcoatRoughness: m.coatRough === undefined ? .08 : m.coatRough }); if (m.see) Object.assign(q, { transparent: true, depthWrite: false });
      const mat = dress(m.coat ? new T.MeshPhysicalMaterial(q) : new T.MeshStandardMaterial(q), m); mat.name = name; return mat;
    });
  }
  /* What lets you see through: the lens of the studio leaves it out when it measures how deep things are. */
  const CLEAR = [], unseen = m => { m.userData.clear = true; CLEAR.push(m); return m; };
  /* Glass and epoxy: what shines keeps its strength although the rest lets you see through. ``see``: how much colour it has. */
  function glass(color, see = .25, o = {}) {
    return once("glass " + [color, see, JSON.stringify(o)], () => {
      const m = new T.MeshPhysicalMaterial({ color: lin(color), roughness: o.rough || .05, metalness: 0, clearcoat: 1, clearcoatRoughness: .03, transparent: true, opacity: see, depthWrite: false, side: o.back ? T.BackSide : T.FrontSide, envMapIntensity: o.env || 1.2 });
      m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace("gl_FragColor = vec4( outgoingLight, diffuseColor.a );", `{vec3 sp=reflectedLight.directSpecular+reflectedLight.indirectSpecular;float f=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.5),k=clamp(diffuseColor.a+f*${(o.edge === undefined ? .45 : o.edge).toFixed(2)},0.,1.),a=clamp(k+max(sp.r,max(sp.g,sp.b)),0.,1.);gl_FragColor=vec4(((outgoingLight-sp)*k+sp)/max(a,.001),a);}`); };
      m.customProgramCacheKey = () => "glass" + (o.edge === undefined ? .45 : o.edge); return unseen(m);
    });
  }
  /* What gives light: over 1 the lens of the studio makes it bloom. */
  const light = (color, power = 3, see = 1) => once("light " + [color, power, see], () => { const m = new T.MeshBasicMaterial({ color: lin(color).multiplyScalar(power), transparent: see < 1, opacity: see, depthWrite: see >= 1, toneMapped: false }); m.userData.plain = true; return see < 1 ? unseen(m) : m; });
  /* A picture that gives light: the figure of a traffic light, a screen. ``paint`` as in ``print``. */
  function neon(g, w, h, p, color, power, paint, o = {}) { const px = o.px || 256, py = Math.round(px * h / w), t = once("neon " + (o.key || [w, h, paint]), () => picture(px, py, x => { x.scale(px / w, -px / w); x.translate(w / 2, -h / 2); x.textBaseline = "middle"; x.lineJoin = x.lineCap = "round"; paint(x, word(x)); })), m = once("neon mat " + [t.uuid, color, power, o.see], () => unseen(new T.MeshBasicMaterial({ map: t, color: lin(color).multiplyScalar(power), transparent: true, opacity: o.see || 1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: o.side || T.FrontSide, ...(o.add ? ADD : {}) }))); const q = new T.Mesh(o.geo || new T.PlaneGeometry(w, h), m); q.position.set(...p); if (o.r) q.rotation.set(...o.r); q.renderOrder = o.order || 1; q.userData = { own: true, line: false, color: 0xffffff }; g.add(q); return q; }
  /* A soft round glow that always faces whoever looks. */
  const HALO = () => once("halo", () => picture(128, 128, x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(.25, "rgba(255,255,255,.42)"); g.addColorStop(.6, "rgba(255,255,255,.1)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }));
  /* Light that only adds: it leaves alone how covered the background is (T.AdditiveBlending does not, and a glow over the
     sky came out with a dark ring). */
  const ADD = { blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor };
  function halo(g, color, size, power = .6, p = [0, 0, 0]) { const s = new T.Sprite(once("halo " + color + power, () => unseen(new T.SpriteMaterial({ map: HALO(), color: lin(color).multiplyScalar(power), ...ADD, depthWrite: false, transparent: true })))); s.scale.setScalar(size); s.position.set(...p); s.renderOrder = 5; g.add(s); return s; }

  /* ---------- pictures drawn here: boards, dials, labels ---------- */
  function canvas(w, h, paint) { const c = document.createElement("canvas"); c.width = w; c.height = h; if (c.toDataURL) paint(c.getContext("2d"), w, h); return c; }
  /* ``data``: it is relief or shine, not colour. */
  function picture(w, h, paint, data) { const t = new T.CanvasTexture(canvas(w, h, paint)); t.encoding = data ? T.LinearEncoding : T.sRGBEncoding; t.anisotropy = 8; return t; }
  const FONT = 'Ubuntu, "Segoe UI", sans-serif';
  /* Something printed on a flat face. ``paint(x, word)`` draws in the units of the model with (0, 0) in the middle and y up. */
  function print(g, w, h, p, paint, o = {}) {
    const px = o.px || 512, py = Math.max(8, Math.round(px * h / w)), make = () => { const c = canvas(px, py, x => { x.scale(px / w, -px / w); x.translate(w / 2, -h / 2); x.textBaseline = "middle"; x.lineJoin = x.lineCap = "round"; paint(x, word(x)); }), t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; const m = new T.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, roughness: o.rough || .55, metalness: o.metal || 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); if (o.glow) { m.emissive = new T.Color(1, 1, 1).multiplyScalar(o.glow); m.emissiveMap = t; } return unseen(m); };
    const m = new T.Mesh(o.geo || new T.PlaneGeometry(w, h), o.key ? once("print " + o.key, make) : make()); m.position.set(...p); if (o.r) m.rotation.set(...o.r); m.renderOrder = 1; m.userData = { own: true, line: false, color: 0xffffff }; m.castShadow = false; m.receiveShadow = true; g.add(m); return m;
  }
  const word = x => (s, px, py, size, color = "#fff", align = "center", o = {}) => { x.save(); x.translate(px, py); if (o.r) x.rotate(o.r); x.scale(size / 100, -size / 100); x.font = `${o.weight || 700} 100px ${o.font || FONT}`; x.textAlign = align; x.fillStyle = color; if (o.stroke) { x.strokeStyle = o.stroke; x.lineWidth = o.wide || 20; x.strokeText(s, 0, 0); } x.fillText(s, 0, 6); x.restore(); };

  /* ---------- shapes with round edges ---------- */
  /* A box whose edges and corners are round: ``r`` the radius, ``n`` its steps. */
  function rbox(w, h, d, r = .04, n = 2) {
    r = Math.min(r, w / 2, h / 2, d / 2);
    return once("rbox " + [w, h, d, r].map(v => v.toFixed(4)) + n, () => {
      const P = [], N = [], I = [], H = [w / 2, h / 2, d / 2], m = 2 * n + 2;
      for (let a = 0; a < 3; a++) for (const s of [-1, 1]) {
        const u = (a + 1) % 3, v = (a + 2) % 3, from = P.length / 3, side = i => (i <= n ? [-1, i / n - 1] : [1, (i - n - 1) / n]);
        for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) { const [su, tu] = side(i), [sv, tv] = side(j), q = [0, 0, 0]; q[a] = s; q[u] = Math.tan(tu * PI / 4); q[v] = Math.tan(tv * PI / 4); const l = Math.hypot(...q), c = [0, 0, 0]; c[a] = s * (H[a] - r); c[u] = su * (H[u] - r); c[v] = sv * (H[v] - r); for (let k = 0; k < 3; k++) { P.push(c[k] + q[k] / l * r); N.push(q[k] / l); } }
        for (let j = 0; j < m - 1; j++) for (let i = 0; i < m - 1; i++) { const A = from + j * m + i, B = A + 1, C = A + m, D = C + 1; s > 0 ? I.push(A, B, D, A, D, C) : I.push(A, D, B, A, C, D); }
      }
      return geo(P, N, I);
    });
  }
  function geo(P, N, I, C, U) { const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); if (N) g.setAttribute("normal", new T.Float32BufferAttribute(N, 3)); if (C) g.setAttribute("color", new T.Float32BufferAttribute(C, 3)); if (U) g.setAttribute("uv", new T.Float32BufferAttribute(U, 2)); if (I) g.setIndex(I); if (!N) g.computeVertexNormals(); return g; }
  /* Smooth where it curves and sharp where it folds more than ``deg``. */
  function crease(src, deg = 38) {
    const g = src.index ? src.toNonIndexed() : src, p = g.attributes.position, F = p.count / 3, fn = [], at = new Map(), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), lim = cos(deg * PI / 180), N = new Float32Array(p.count * 3), key = i => Math.round(p.getX(i) * 4e3) * 73856093 ^ Math.round(p.getY(i) * 4e3) * 19349663 ^ Math.round(p.getZ(i) * 4e3) * 83492791;
    for (let f = 0; f < F; f++) { a.fromBufferAttribute(p, f * 3); b.fromBufferAttribute(p, f * 3 + 1).sub(a); c.fromBufferAttribute(p, f * 3 + 2).sub(a); const n = b.clone().cross(c), l = n.length(); fn.push([n, l]); if (l > 1e-12) n.divideScalar(l); for (let j = 0; j < 3; j++) { const k = key(f * 3 + j); at.has(k) ? at.get(k).push(f) : at.set(k, [f]); } }
    for (let i = 0; i < p.count; i++) { const me = fn[Math.floor(i / 3)][0]; let x = 0, y = 0, z = 0; for (const f of at.get(key(i))) { const [n, l] = fn[f]; if (n.dot(me) > lim) { x += n.x * l; y += n.y * l; z += n.z * l; } } const l = Math.hypot(x, y, z) || 1; N[i * 3] = x / l; N[i * 3 + 1] = y / l; N[i * 3 + 2] = z / l; }
    g.setAttribute("normal", new T.BufferAttribute(N, 3)); return g;
  }
  /* A flat outline with thickness and a round edge. */
  function thick(shape, depth, bevel = .03, o = {}) { bevel = Math.min(bevel, depth / 2 - .0005); const g = new T.ExtrudeGeometry(shape, { depth: depth - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelOffset: (o.grow || 0) - bevel, bevelThickness: bevel, bevelSegments: o.n || 3, curveSegments: o.curve || 10 }); g.translate(0, 0, -depth / 2 + bevel); return crease(g, o.deg || 34); }
  const plate = (w, h, d, r = .1, bevel = .03, o) => once("plate " + [w, h, d, r, bevel, JSON.stringify(o || 0)], () => thick(K.round(w, h, r), d, bevel, o));
  /* An outline ``[x, y, radius]`` whose corners are rounded by their radius. */
  function soften(pts, n = 4, closed = false) {
    const out = [], L = pts.length; for (let i = 0; i < L; i++) { const q = pts[i], r = q[2] || 0; if (!r || (!closed && (!i || i === L - 1))) { out.push([q[0], q[1]]); continue; } const a = pts[(i + L - 1) % L], b = pts[(i + 1) % L], la = Math.hypot(a[0] - q[0], a[1] - q[1]) || 1, lb = Math.hypot(b[0] - q[0], b[1] - q[1]) || 1, ka = Math.min(r / la, .5), kb = Math.min(r / lb, .5), A = [mix(q[0], a[0], ka), mix(q[1], a[1], ka)], B = [mix(q[0], b[0], kb), mix(q[1], b[1], kb)]; for (let j = 0; j <= n; j++) { const t = j / n, u = 1 - t; out.push([u * u * A[0] + 2 * u * t * q[0] + t * t * B[0], u * u * A[1] + 2 * u * t * q[1] + t * t * B[1]]); } } return out;
  }
  const outline = (pts, n = 5) => { const s = new T.Shape(); soften(pts, n, true).forEach((p, i) => (i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1]))); return s; };
  /* Turned on a lathe: the profile ``[radius, height, rounding]`` from the bottom up; ``wave(angle, k)`` moves the radius. */
  function lathe(pts, seg = 40, o = {}) {
    const p = soften(pts, o.n || 4), S = [], P = [], N = [], U = [], I = [], lim = cos((o.deg || 40) * PI / 180), arc = o.arc || PI * 2, from = o.from || 0;
    for (let i = 0; i < p.length - 1; i++) { const dx = p[i + 1][0] - p[i][0], dy = p[i + 1][1] - p[i][1], l = Math.hypot(dx, dy); if (l > 1e-6) S.push({ a: p[i], b: p[i + 1], n: [dy / l, -dx / l] }); }
    let len = 0; const total = S.reduce((s, q) => s + Math.hypot(q.b[0] - q.a[0], q.b[1] - q.a[1]), 0), rows = []; S.forEach((q, i) => { const end = (m, me) => { if (!m || m.n[0] * me.n[0] + m.n[1] * me.n[1] < lim) return me.n; const x = m.n[0] + me.n[0], y = m.n[1] + me.n[1], l = Math.hypot(x, y); return [x / l, y / l]; }, d = Math.hypot(q.b[0] - q.a[0], q.b[1] - q.a[1]); rows.push([q.a, end(S[i - 1], q), len / total], [q.b, end(S[i + 1], q), (len + d) / total]); len += d; });
    rows.forEach(([q, n, v], j) => { for (let i = 0; i <= seg; i++) { const a = from + i / seg * arc, s = sin(a), c = cos(a), r = q[0]; P.push(r * s, q[1], r * c); N.push(n[0] * s, n[1], n[0] * c); U.push(i / seg, v); if (j % 2 && i) { const A = (j - 1) * (seg + 1) + i - 1, B = A + 1, C = A + seg + 1, D = C + 1; if (rows[j - 1][0][0] > 1e-6) I.push(A, B, D); if (q[0] > 1e-6) I.push(A, D, C); } } });
    return geo(P, N, I, null, U);
  }
  /* A pipe through the points: ``rad`` a number or a list along it, round ends. ``smooth``: a curve; if not, the corners of a
     bent wire with radius ``bend``. */
  function pipe(pts, rad = .03, o = {}) {
    let C; const V = pts.map(p => new T.Vector3(p[0], p[1], p[2] || 0));
    if (o.bend !== undefined) { C = [V[0]]; for (let i = 1; i < V.length - 1; i++) { const q = V[i], a = V[i - 1], b = V[i + 1], A = q.clone().lerp(a, Math.min(.5, o.bend / q.distanceTo(a))), B = q.clone().lerp(b, Math.min(.5, o.bend / q.distanceTo(b))), n = o.steps || 5; for (let j = 0; j <= n; j++) { const t = j / n; C.push(A.clone().multiplyScalar((1 - t) ** 2).addScaledVector(q, 2 * t * (1 - t)).addScaledVector(B, t * t)); } } C.push(V[V.length - 1]); }
    else { const c = new T.CatmullRomCurve3(V, !!o.closed, "centripetal"), n = o.seg || Math.max(16, V.length * 8); C = []; for (let i = 0; i <= n; i++) C.push(c.getPointAt(i / n)); }
    const m = o.sides || 12, R = Array.isArray(rad) ? rad : [rad], at = t => { const q = t * (R.length - 1), i = Math.min(R.length - 2, Math.floor(q)); return R.length < 2 ? R[0] : mix(R[i], R[i + 1], q - i); }, L = C.length - 1, P = [], N = [], I = [], U = [], rows = [];
    let nrm = null, last = null; C.forEach((p, i) => { const t = (i < L ? C[i + 1] : p).clone().sub(i ? C[i - 1] : p).normalize(); if (!nrm) { nrm = new T.Vector3(abs(t.x) < .8 ? 1 : 0, abs(t.x) < .8 ? 0 : 1, 0); nrm.addScaledVector(t, -nrm.dot(t)).normalize(); } else { const ax = last.clone().cross(t), s = ax.length(); if (s > 1e-6) nrm.applyAxisAngle(ax.divideScalar(s), Math.asin(clamp(s))); nrm.addScaledVector(t, -nrm.dot(t)).normalize(); } last = t; const b = t.clone().cross(nrm), r = at(i / L); const row = (k, e) => rows.push([p, t, nrm.clone(), b, r, k, e, i / L]); if (!i && !o.closed && o.flat !== true) for (const q of [0, .35, .7]) row(sin(q * PI / 2), -cos(q * PI / 2)); row(1, 0); if (i === L && !o.closed && o.flat !== true) for (const q of [.7, .35, 0]) row(sin(q * PI / 2), cos(q * PI / 2)); });
    rows.forEach(([p, t, n, b, r, k, e, v], j) => { for (let i = 0; i <= m; i++) { const a = i / m * PI * 2, x = cos(a), y = sin(a) * (o.flatten || 1), d = n.clone().multiplyScalar(x * k).addScaledVector(b, y * k).addScaledVector(t, e); P.push(p.x + d.x * r, p.y + d.y * r, p.z + d.z * r); d.normalize(); N.push(d.x, d.y, d.z); U.push(i / m, v); if (j && i) { const A = (j - 1) * (m + 1) + i - 1, B = A + 1, D = A + m + 1, E = D + 1; I.push(A, B, E, A, E, D); } } }); return geo(P, N, I, null, U);
  }
  const ring = (R, r, o = {}) => once("ring " + [R, r, JSON.stringify(o)], () => new T.TorusGeometry(R, r, o.sides || 10, o.seg || 48, o.arc || PI * 2)), ball = (n = 32) => once("ball" + n, () => new T.SphereGeometry(1, n, Math.round(n * .66))), drum = (n = 32, r = .08) => once("drum" + [n, r], () => lathe([[0, -.5], [1, -.5, r], [1, .5, r], [0, .5]], n, { n: 2 }));
  /* A screw or a rivet that looks at +z. */
  function screw(g, p, r, color = 0xcfd3dc, o = {}) { const n = new T.Group(); n.position.set(...p); if (o.r) n.rotation.set(...o.r); g.add(n); put(n, once("screw" + r, () => lathe([[0, 0], [r, 0], [r, r * .28, r * .22], [0, r * .5]], 20)), color, o.mat || "steel", { r: [PI / 2, 0, 0] }); const a = o.turn === undefined ? hash(p[0], p[1], p[2]) * 3 : o.turn; for (const q of o.slot ? [0] : [0, PI / 2]) put(n, rbox(r * 1.25, r * .24, r * .16, .001, 1), 0x2a2c36, "dark", { p: [0, 0, r * .42], r: [0, 0, a + q] }); return n; }

  /* ---------- the sculptor: soft shapes that melt into one skin ---------- */
  const len = Math.hypot, S = {
    ball: (c, r) => (x, y, z) => len(x - c[0], y - c[1], z - c[2]) - r,
    oval: (c, r) => (x, y, z) => { const a = (x - c[0]) / r[0], b = (y - c[1]) / r[1], d = (z - c[2]) / r[2], k = len(a, b, d), q = len(a / r[0], b / r[1], d / r[2]); return q < 1e-9 ? -Math.min(...r) : k * (k - 1) / q; },
    /* A limb: from a to b, with its thickness at each end. */
    limb: (a, b, ra, rb = ra) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = d[0] * d[0] + d[1] * d[1] + d[2] * d[2] || 1; return (x, y, z) => { const t = clamp(((x - a[0]) * d[0] + (y - a[1]) * d[1] + (z - a[2]) * d[2]) / l); return len(x - a[0] - d[0] * t, y - a[1] - d[1] * t, z - a[2] - d[2] * t) - mix(ra, rb, t); }; },
    box: (c, h, r = .02) => (x, y, z) => { const a = abs(x - c[0]) - h[0] + r, b = abs(y - c[1]) - h[1] + r, d = abs(z - c[2]) - h[2] + r; return len(Math.max(a, 0), Math.max(b, 0), Math.max(d, 0)) + Math.min(Math.max(a, b, d), 0) - r; },
    /* A drum along an axis (0 x, 1 y, 2 z) with round edges. */
    drum: (c, R, h, axis = 1, r = .01) => (x, y, z) => { const p = [x - c[0], y - c[1], z - c[2]], q = len(p[(axis + 1) % 3], p[(axis + 2) % 3]) - R + r, e = abs(p[axis]) - h + r; return len(Math.max(q, 0), Math.max(e, 0)) + Math.min(Math.max(q, e), 0) - r; },
    ring: (c, R, r, axis = 1) => (x, y, z) => { const p = [x - c[0], y - c[1], z - c[2]]; return len(len(p[(axis + 1) % 3], p[(axis + 2) % 3]) - R, p[axis]) - r; },
    turn: (f, c, e) => { const m = new T.Matrix4().makeRotationFromEuler(new T.Euler(...e)).invert().elements; return (x, y, z) => { x -= c[0]; y -= c[1]; z -= c[2]; return f(m[0] * x + m[4] * y + m[8] * z, m[1] * x + m[5] * y + m[9] * z, m[2] * x + m[6] * y + m[10] * z); }; },
    twin: f => (x, y, z) => f(abs(x), y, z), below: (y0) => (x, y) => y0 - y, above: y0 => (x, y) => y - y0,
    path: (pts, R) => { const f = pts.slice(1).map((p, i) => S.limb(pts[i], p, R[i], R[i + 1])); return (x, y, z) => { let d = 1e9; for (const q of f) d = Math.min(d, q(x, y, z)); return d; }; }
  };
  /* ``parts``: {f, c: colour, k: how much it melts into the ones before, kc: the same for the colour, cut: it takes away}. */
  function clay(parts) {
    const Q = parts.map(p => ({ ...p, k: p.k || 1e-4, rgb: p.c === undefined ? null : typeof p.c === "function" ? p.c : lin(p.c) }));
    const d = (x, y, z) => { let v = 1e3; for (const p of Q) { const e = p.f(x, y, z), k = p.k; if (p.cut) { const h = clamp(.5 - .5 * (v + e) / k); v = mix(v, -e, h) + k * h * (1 - h); } else if (e < v + k) { const h = clamp(.5 + .5 * (v - e) / k); v = mix(v, e, h) - k * h * (1 - h); } } return v; };
    const color = (x, y, z, n) => { let v = 1e3; const c = [1, 1, 1]; for (const p of Q) { const e = p.f(x, y, z), k = p.kc || p.k; let h; if (p.cut) { h = clamp(.5 - .5 * (v + e) / k); v = Math.max(v, -e); } else { h = clamp(.5 + .5 * (v - e) / k); v = Math.min(v, e); } if (p.rgb && h > 0) { const q = typeof p.rgb === "function" ? lin(p.rgb(x, y, z, n)) : p.rgb; c[0] = mix(c[0], q.r, h); c[1] = mix(c[1], q.g, h); c[2] = mix(c[2], q.b, h); } } return c; };
    return { d, color };
  }
  /* The skin of that clay inside ``[x0, y0, z0, x1, y1, z1]``, with triangles of size ``cell``. ``tint(x, y, z, n, c)`` paints. */
  function sculpt(key, parts, b, cell, tint) {
    return once("clay " + key, () => {
      const F = parts.d ? parts : clay(parts()), d = F.d, X = Math.ceil((b[3] - b[0]) / cell) + 1, Y = Math.ceil((b[4] - b[1]) / cell) + 1, Z = Math.ceil((b[5] - b[2]) / cell) + 1, D = new Float32Array(X * Y * Z), B = 5, far = cell * B * .87 * 1.7 + cell;
      const id = (i, j, k) => (k * Y + j) * X + i, px = i => b[0] + i * cell, py = j => b[1] + j * cell, pz = k => b[2] + k * cell;
      for (let k0 = 0; k0 < Z; k0 += B) for (let j0 = 0; j0 < Y; j0 += B) for (let i0 = 0; i0 < X; i0 += B) { const m = d(px(i0 + B / 2), py(j0 + B / 2), pz(k0 + B / 2)), skip = abs(m) > far; for (let k = k0; k < Math.min(Z, k0 + B); k++) for (let j = j0; j < Math.min(Y, j0 + B); j++) for (let i = i0; i < Math.min(X, i0 + B); i++) D[id(i, j, k)] = skip ? m : d(px(i), py(j), pz(k)); }
      const V = new Int32Array(X * Y * Z).fill(-1), P = [], N = [], C = [], I = [], e = cell * .35, E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], v = new Float32Array(8);
      const slope = (x, y, z) => { const a = d(x + e, y, z) - d(x - e, y, z), q = d(x, y + e, z) - d(x, y - e, z), c = d(x, y, z + e) - d(x, y, z - e), l = len(a, q, c) || 1; return [a / l, q / l, c / l, l / (2 * e)]; };
      for (let k = 0; k < Z - 1; k++) for (let j = 0; j < Y - 1; j++) for (let i = 0; i < X - 1; i++) {
        let s = 0; for (let q = 0; q < 8; q++) { v[q] = D[id(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]; if (v[q] < 0) s++; } if (!s || s === 8) continue;
        let x = 0, y = 0, z = 0, n = 0; for (const [a, c] of E) if (v[a] < 0 !== v[c] < 0) { const t = v[a] / (v[a] - v[c]); x += mix(a & 1, c & 1, t); y += mix(a >> 1 & 1, c >> 1 & 1, t); z += mix(a >> 2, c >> 2, t); n++; }
        x = px(i + x / n); y = py(j + y / n); z = pz(k + z / n); let g = slope(x, y, z); for (let r = 0; r < 2; r++) { const w = clamp(d(x, y, z) / Math.max(g[3], .4), -cell, cell); x -= g[0] * w; y -= g[1] * w; z -= g[2] * w; } g = slope(x, y, z);
        V[id(i, j, k)] = P.length / 3; P.push(x, y, z); N.push(g[0], g[1], g[2]); let c = F.color(x, y, z, g); if (tint) c = tint(x, y, z, g, c) || c; if (c.isColor) c = [c.r, c.g, c.b]; C.push(c[0], c[1], c[2]);
      }
      const quad = (a, c, f, g, flip) => { if (a < 0 || c < 0 || f < 0 || g < 0) return; flip ? I.push(a, f, c, a, g, f) : I.push(a, c, f, a, f, g); };
      for (let k = 1; k < Z - 1; k++) for (let j = 1; j < Y - 1; j++) for (let i = 1; i < X - 1; i++) { const o = D[id(i, j, k)] < 0; if (o !== D[id(i + 1, j, k)] < 0) quad(V[id(i, j - 1, k - 1)], V[id(i, j, k - 1)], V[id(i, j, k)], V[id(i, j - 1, k)], !o); if (o !== D[id(i, j + 1, k)] < 0) quad(V[id(i - 1, j, k - 1)], V[id(i - 1, j, k)], V[id(i, j, k)], V[id(i, j, k - 1)], !o); if (o !== D[id(i, j, k + 1)] < 0) quad(V[id(i - 1, j - 1, k)], V[id(i, j - 1, k)], V[id(i, j, k)], V[id(i - 1, j, k)], !o); }
      const g = geo(P, N, I, C); g.d = d; return g;
    });
  }

  /* From p towards ``dir`` until ``lift`` from the skin of ``d``: the point and which way the skin looks there. */
  function reach(d, p, dir, lift = 0) { let t = 0, near = 0, least = 1e9, hit = false; for (let i = 0; i < 90; i++) { const e = d(p[0] + dir[0] * t, p[1] + dir[1] * t, p[2] + dir[2] * t) - lift; if (abs(e) < least) { least = abs(e); near = t; } if (abs(e) < 2e-5) { hit = true; break; } if (t > 9) break; t += e * .8; } if (!hit) t = near; const q = p.map((v, i) => v + dir[i] * t), e = 2e-3;
    /* A line that misses the shape goes to its nearest point, not to the other end of the world. */
    if (!hit) for (let k = 0; k < 8; k++) { const g = [0, 1, 2].map(i => { const a = [...q], b = [...q]; a[i] += e; b[i] -= e; return d(...a) - d(...b); }), l = len(...g) || 1, m = d(...q) - lift; g.forEach((v, i) => { q[i] -= v / l * m; }); } const n = [0, 1, 2].map(i => { const a = [...q], b = [...q]; a[i] += e; b[i] -= e; return d(...a) - d(...b); }), l = len(...n) || 1; return { p: q, n: n.map(v => v / l) }; }
  /* A sheet laid on a skin: a window, a label, a cheek. ``at(u, v)`` gives where each point starts and which way it falls. */
  function drape(d, nu, nv, at, lift = .004) { const P = [], N = [], U = [], I = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const [p, dir] = at(i / nu, j / nv), q = reach(d, p, dir, lift); P.push(...q.p); N.push(...q.n); U.push(i / nu, j / nv); if (i && j) { const D = j * (nu + 1) + i, C = D - 1, B = D - nu - 1, A = B - 1; I.push(A, B, D, A, D, C); } } const a = new T.Vector3(P[3] - P[0], P[4] - P[1], P[5] - P[2]).cross(new T.Vector3(P[(nu + 1) * 3] - P[0], P[(nu + 1) * 3 + 1] - P[1], P[(nu + 1) * 3 + 2] - P[2])); if (a.dot(new T.Vector3(N[0], N[1], N[2])) < 0) for (let i = 0; i < I.length; i += 3) [I[i + 1], I[i + 2]] = [I[i + 2], I[i + 1]]; return geo(P, N, I, null, U); }
  /* A thread laid on a skin: a seam, a groove, a mouth. ``o`` as in ``pipe``. */
  const seam = (d, pts, dir, r, o = {}) => pipe((o.soft === false ? pts : new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), !!o.closed, "centripetal").getPoints(o.n || pts.length * 6).map(v => v.toArray())).map(p => reach(d, p, typeof dir === "function" ? dir(p) : dir, o.lift || 0).p), r, { sides: 8, seg: (o.n || pts.length * 6), ...o });

  /* ---------- putting pieces, and melting the ones of each joint ---------- */
  /* ``color``: a hex, ``[top, middle, bottom]``, or null if the geometry brings its own. ``mat``: a name, or a material. */
  function put(g, geometry, color, mat = "gloss", o = {}) {
    const M = typeof mat === "string" ? material(mat, o.mat) : mat, m = new T.Mesh(geometry, M), s = o.s === undefined ? 1 : o.s; m.position.set(...(o.p || [0, 0, 0])); m.rotation.set(...(o.r || [0, 0, 0])); Array.isArray(s) ? m.scale.set(...s) : m.scale.setScalar(s);
    const clear = M.userData.clear || M.userData.plain; m.castShadow = o.cast === undefined ? !clear : o.cast; m.receiveShadow = !clear; m.renderOrder = o.order || (M.userData.clear ? (M.side === T.BackSide ? 2 : 3) : 0); m.userData = { own: true, line: false, color: color === null ? 0xffffff : color, melt: true }; g.add(m); return m;
  }
  /* From a to b, looking along +y. */
  function between(m, a, b) { const A = new T.Vector3(...a), B = new T.Vector3(...b); m.position.copy(A).lerp(B, .5); m.scale.y = A.distanceTo(B); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.sub(A).normalize()); return m; }
  const rod = (g, color, a, b, r, mat = "gloss", n = 16) => { const m = put(g, drum(n, .04), color, mat); between(m, a, b); m.scale.x = m.scale.z = r; return m; };
  const group = (parent, p, s = 1, r) => { const g = new T.Group(); g.position.set(...(p || [0, 0, 0])); Array.isArray(s) ? g.scale.set(...s) : g.scale.setScalar(s); if (r) g.rotation.set(...r); parent.add(g); return g; };
  function seal(r) {
    r.swings.forEach((s, i) => { if (!s.n.userData.joint) s.n.userData.joint = "sway" + i; }); r.root.updateMatrixWorld(true); const joints = [r.root]; r.root.traverse(n => { if (n.userData.joint && n !== r.root) joints.push(n); });
    joints.forEach(node => {
      const own = []; (function look(g) { g.children.forEach(c => { if (c.userData.joint) return; if (c.isMesh && c.userData.melt) own.push(c); look(c); }); })(node); if (!own.length) return;
      const inv = new T.Matrix4().copy(node.matrixWorld).invert(), sets = new Map(); own.forEach(m => { const k = m.material.uuid + m.castShadow + m.renderOrder; sets.has(k) ? sets.get(k).push(m) : sets.set(k, [m]); });
      sets.forEach(list => {
        let nv = 0, ni = 0; list.forEach(m => { nv += m.geometry.attributes.position.count; ni += m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count; }); const mat = list[0].material, P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), C = new Float32Array(nv * 3), U = mat.map || mat.bumpMap ? new Float32Array(nv * 2) : null, I = new (nv > 65535 ? Uint32Array : Uint16Array)(ni); let v0 = 0, i0 = 0;
        list.forEach(m => {
          const g = m.geometry, p = g.attributes.position.array, n = g.attributes.normal.array, col = g.attributes.color && g.attributes.color.array, uv = U && g.attributes.uv, M = new T.Matrix4().multiplyMatrices(inv, m.matrixWorld), e = M.elements, q = new T.Matrix3().getNormalMatrix(M).elements, cnt = g.attributes.position.count, tint = m.userData.color, grad = Array.isArray(tint) ? tint.map(lin) : null, one = grad ? null : lin(tint); let y0 = 0, H = 1; if (grad) { if (!g.boundingBox) g.computeBoundingBox(); y0 = g.boundingBox.min.y; H = g.boundingBox.max.y - y0 || 1; }
          for (let i = 0; i < cnt; i++) { const x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2], a = n[i * 3], b = n[i * 3 + 1], c = n[i * 3 + 2], o = (v0 + i) * 3; P[o] = e[0] * x + e[4] * y + e[8] * z + e[12]; P[o + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; P[o + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; const nx = q[0] * a + q[3] * b + q[6] * c, ny = q[1] * a + q[4] * b + q[7] * c, nz = q[2] * a + q[5] * b + q[8] * c, l = len(nx, ny, nz) || 1; N[o] = nx / l; N[o + 1] = ny / l; N[o + 2] = nz / l;
            let R = 1, G = 1, B = 1; if (grad) { const k = clamp((y - y0) / H), f = k > .5 ? grad[1] : grad[2], t = k > .5 ? grad[0] : grad[1], w = k > .5 ? k * 2 - 1 : k * 2; R = mix(f.r, t.r, w); G = mix(f.g, t.g, w); B = mix(f.b, t.b, w); } else { R = one.r; G = one.g; B = one.b; } if (col) { R *= col[i * 3]; G *= col[i * 3 + 1]; B *= col[i * 3 + 2]; } C[o] = R; C[o + 1] = G; C[o + 2] = B; if (uv) { U[(v0 + i) * 2] = uv.getX(i); U[(v0 + i) * 2 + 1] = uv.getY(i); } }
          const flip = M.determinant() < 0, idx = g.index ? g.index.array : null, k = idx ? idx.length : cnt; for (let i = 0; i < k; i++) { const j = flip ? i - i % 3 + (2 - i % 3) : i; I[i0 + i] = v0 + (idx ? idx[j] : j); } v0 += cnt; i0 += k; m.parent.remove(m);
        });
        const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(P, 3)); g.setAttribute("normal", new T.BufferAttribute(N, 3)); g.setAttribute("color", new T.BufferAttribute(C, 3)); if (U) g.setAttribute("uv", new T.BufferAttribute(U, 2)); g.setIndex(new T.BufferAttribute(I, 1));
        /* How big this joint is drawn, so that the grain has the same size in a loose piece and in the whole circuit. */
        g.setAttribute("gs", new T.BufferAttribute(new Float32Array(nv).fill(new T.Vector3().setFromMatrixScale(node.matrixWorld).x || 1), 1));
        const m = new T.Mesh(g, mat); m.castShadow = list[0].castShadow; m.receiveShadow = list[0].receiveShadow; m.renderOrder = list[0].renderOrder; m.userData = { own: true, line: false, color: 0xffffff }; node.add(m);
      });
    });
    return r;
  }

  /* ---------- a model ---------- */
  /* ``lamps``: a real light that follows a joint: it shines on what is around while the joint is seen. The number of lights
     never changes, because changing it makes the graphics card start again. */
  function lamp(r, joint, color, power = 1.5, far = 1.4, p = [0, 0, 0]) { const l = new T.PointLight(lin(color), 0, far, 2); r.root.add(l); (r.lamps = r.lamps || []).push({ joint: typeof joint === "string" ? r.joints[joint] : joint, l, power, p: new T.Vector3(...p) }); return l; }
  const seen = n => { for (let q = n; q; q = q.parent) if (!q.visible) return 0; return Math.min(1, Math.max(abs(n.scale.x), .0001)); }, spot = new T.Vector3(), back = new T.Matrix4();
  function model(d) {
    return { ...d,
      build(k, o) { const r = seal(d.build(k, o)); return r; },
      tick(r, t, m) { if (d.tick) d.tick(r, t, m); if (r.lamps) { r.root.updateMatrixWorld(true); back.copy(r.root.matrixWorld).invert(); r.lamps.forEach(q => { const s = seen(q.joint); q.l.intensity = s < .02 ? 0 : q.power * Math.min(1, s); if (s >= .02) q.l.position.copy(spot.copy(q.p).applyMatrix4(q.joint.matrixWorld).applyMatrix4(back)); }); } } };
  }
  /* A cable that bends as its ends move: ``path()`` gives its points, in the space of ``g``. It is worked out when the matrices are
     brought up to date, after the last word on where each joint is: in the ``tick`` of the model, the end of the cable and the plug
     came apart while a move ran into the next. */
  function hose(g, radius, color, path, o = {}) {
    const L = o.seg || 46, M = o.sides || 12, n = (L + 1) * (M + 1), q = new T.BufferGeometry(), P = new Float32Array(n * 3), N = new Float32Array(n * 3), I = [], c = lin(color), C = new Float32Array(n * 3); for (let i = 0; i < n; i++) { C[i * 3] = c.r; C[i * 3 + 1] = c.g; C[i * 3 + 2] = c.b; } for (let i = 1; i <= L; i++) for (let j = 1; j <= M; j++) { const D = i * (M + 1) + j, E = D - 1, B = D - M - 1, A = B - 1; I.push(A, B, D, A, D, E); }
    q.setAttribute("position", new T.BufferAttribute(P, 3)); q.setAttribute("normal", new T.BufferAttribute(N, 3)); q.setAttribute("color", new T.BufferAttribute(C, 3)); q.setAttribute("gs", new T.BufferAttribute(new Float32Array(n).fill(1), 1)); q.setIndex(I);
    const m = new T.Mesh(q, material(o.mat || "silicone")), p = new T.Vector3(), b = new T.Vector3(), nrm = new T.Vector3(), tan = new T.Vector3(), was = new T.Vector3(), ax = new T.Vector3(); let key = "";
    function bend() {
      const pts = path(), now = pts.map(v => v.map(w => w.toFixed(4))).join(); if (now === key) return; key = now; const C3 = new T.CatmullRomCurve3(pts.map(v => new T.Vector3(...v)), false, "centripetal"), at = []; for (let i = 0; i <= L; i++) at.push(C3.getPoint(i / L));
      for (let i = 0; i <= L; i++) {
        p.copy(at[i]); tan.copy(at[Math.min(L, i + 1)]).sub(at[Math.max(0, i - 1)]).normalize(); if (!i) { nrm.set(abs(tan.x) < .8 ? 1 : 0, abs(tan.x) < .8 ? 0 : 1, 0); } else { ax.copy(was).cross(tan); const s = ax.length(); if (s > 1e-6) nrm.applyAxisAngle(ax.divideScalar(s), Math.asin(Math.min(1, s))); } nrm.addScaledVector(tan, -nrm.dot(tan)).normalize(); was.copy(tan); b.copy(tan).cross(nrm);
        for (let j = 0; j <= M; j++) { const a = j / M * PI * 2, x = cos(a), y = sin(a), k = (i * (M + 1) + j) * 3; for (const [d, w] of [["x", 0], ["y", 1], ["z", 2]]) { const v = nrm[d] * x + b[d] * y; N[k + w] = v; P[k + w] = p[d] + v * radius; } }
      }
      q.attributes.position.needsUpdate = q.attributes.normal.needsUpdate = true;
    }
    bend(); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.userData = { own: true, line: false, color: 0xffffff }; m.updateMatrixWorld = function (f) { bend(); T.Mesh.prototype.updateMatrixWorld.call(this, f); }; g.add(m); return m;
  }
  /* A word that comes out by itself in a bubble, with its tail. */
  const bubble = (g, text, w = .84, size = .2, color = "#4b3aa8", o = {}) => { const h = .17, d = o.flip ? -1 : 1, tail = [[-w / 2 + .12, -h, .02], [-w / 2 + .02, -h * 2, .02], [-w / 2 + .28, -h, .02]].map(([x, y, s]) => [x * d, y, s]); put(g, once("bubble" + [w, d], () => thick(outline([[-w / 2, -h, .12], ...(d > 0 ? tail : tail.reverse()), [w / 2, -h, .12], [w / 2, h, .12], [-w / 2, h, .12]]), .07, .024, { n: 4, deg: 45 })), 0xffffff, "vinyl"); print(g, w - .04, .32, [0, 0, .0365], (x, word) => word(text, 0, 0, size, color, "center", { weight: 700 }), { px: 640, key: "bubble" + text }); };
  /* Joints that are only seen in a movement. */
  const HIDE = .001, tiny = n => { n.scale.setScalar(HIDE); return n; }, show = (a, n, k = 1) => { for (const x of ["sx", "sy", "sz"]) a(n, x, k / HIDE - 1); }, zoom = (a, n, v) => { for (const x of ["sx", "sy", "sz"]) a(n, x, v); };
  /* The same ``a(joint, axis, value)`` of the movements, for what a model does by itself at rest. */
  const hand = r => (n, ax, v) => { const j = r.joints[n], c = ax[ax.length - 1]; if (!j) return; if (ax[0] === "s") { j.scale[c] *= 1 + v; j.visible = Math.min(j.scale.x, j.scale.y, j.scale.z) >= .02; j.userData.tiny = !j.visible; /* as the kit says it: if not, it would never come out again */ } else if (ax[0] === "r") j.rotation[c] += v; else j.position[c] += v; };

  K.taller = { CLEAR, PI, clamp, mix, ease, up, hash, lin, once, MATS, material, glass, light, halo, neon, canvas, picture, print, word, FONT, rbox, geo, crease, thick, plate, soften, outline, lathe, pipe, ring, ball, drum, screw, S, clay, sculpt, reach, drape, seam, put, between, rod, group, seal, lamp, model, hose, bubble, tiny, show, zoom, hand };
})();
