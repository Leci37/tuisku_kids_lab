/* The workshop of «¡Salta, Chispa!» in 3D: what the pieces of the game are made of, on top of the kit and without touching it.

   Three things the kit does not have. Materials that behave like the real ones (glass, chrome, wood, straw, skin…), with
   their grain drawn by the graphics card from the position on the piece, so it needs no pictures. Clay: bodies sculpted as
   one single skin out of soft shapes. And fine geometry: turned, swept and cut pieces with round edges.

   ``W.define(id, d)`` is the ``define`` of the kit, plus joining what each joint carries into one mesh per material.
   The light, the shadows and the camera are in ``estudio/luz.js``. */
(function () {
  "use strict";
  if (!window.m3d || (window.m3d.shared && window.m3d.shared.taller)) return;
  const K = window.m3d, T = window.THREE, PI = Math.PI, shared = K.shared = K.shared || {}, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const cache = new Map(), lin = hex => { let c = cache.get(hex); if (!c) { const q = new T.Color(hex).convertSRGBToLinear(); c = [q.r, q.g, q.b]; cache.set(hex, c); } return c; };
  const blend = (a, b, t) => { const p = lin(a), q = lin(b); return [mix(p[0], q[0], t), mix(p[1], q[1], t), mix(p[2], q[2], t)]; };
  const tone = c => (typeof c === "number" ? lin(c) : c);
  /* Always the same numbers for the same seed: a piece has to come out equal every time. */
  function rng(s) { let a = (s * 2654435761) >>> 0 || 1; const f = (lo = 0, hi = 1) => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return lo + (hi - lo) * (((t ^ (t >>> 14)) >>> 0) / 4294967296); }; f.pick = l => l[Math.floor(f() * l.length)]; return f; }
  const hash = (x, y, z) => { let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  function noise(x, y, z) { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = t => t * t * t * (t * (t * 6 - 15) + 10), u = f(x - i), v = f(y - j), w = f(z - k); return mix(mix(mix(hash(i, j, k), hash(i + 1, j, k), u), mix(hash(i, j + 1, k), hash(i + 1, j + 1, k), u), v), mix(mix(hash(i, j, k + 1), hash(i + 1, j, k + 1), u), mix(hash(i, j + 1, k + 1), hash(i + 1, j + 1, k + 1), u), v), w) * 2 - 1; }

  /* ---------- materials ---------- */
  const GL = `
    varying vec3 vDp;uniform sampler2D tAO,tN;uniform vec2 uRes;uniform float uAO;uniform vec3 uKey;uniform vec3 uKeyC;float gPx;
    vec4 nq(vec3 p){vec3 q=mod(p,64.);return texture2D(tN,vec2((q.x+.5)/64.,(q.y+q.z*64.+.5)/4096.));}
    float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*f*(f*(f*6.-15.)+10.);vec4 a=mix(nq(i),nq(i+vec3(0.,0.,1.)),f.z);vec2 m=mix(a.rb,a.ga,f.x);return mix(m.x,m.y,f.y);}
    float oc(vec3 p,float f){float w=smoothstep(.9,.25,gPx*f);return w<=0.?0.:(n3(p*f)-.5)*w;}
    float ocs(vec3 p,vec3 f){float w=smoothstep(.9,.25,gPx*max(f.x,max(f.y,f.z)));return w<=0.?0.:(n3(p*f)-.5)*w;}
    float fb(vec3 p,float f){return oc(p,f)+.5*oc(p+3.1,f*2.03)+.25*oc(p+7.7,f*4.1);}
    vec2 vo(vec3 x){vec3 n=floor(x),f=fract(x);vec2 r=vec2(8.);for(int k=-1;k<=1;k++)for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec3 g=vec3(float(i),float(j),float(k)),q=n+g;vec3 o=nq(q*vec3(7.,11.,13.)).rgb;vec3 d=g+o-f;float e=dot(d,d);if(e<r.x){r.y=r.x;r.x=e;}else if(e<r.y)r.y=e;}return sqrt(r);}
  `;
  /* H: the height of the relief, in units of the model. C: what changes in the colour and the gloss. */
  const KIND = {
    plastic: { r: .38, coat: .9, coatR: .1, H: "return oc(p,46.)*.0007;" },
    paint: { r: .42, m: .12, coat: 1, coatR: .05, H: "return oc(p,70.)*.0004;", C: "col*=1.+.05*fb(p,5.);" },
    enamel: { r: .3, coat: 1, coatR: .03, H: "return oc(p,24.)*.0009;" },
    satin: { r: .58, coat: .22, coatR: .42, fuzz: .28, H: "return (oc(p,160.)+oc(p,90.))*.0009;", C: "col*=1.+.05*oc(p,9.);" },
    skin: { r: .5, coat: .3, coatR: .34, fuzz: .32, sss: .3, H: "return fb(p,40.)*.0019+oc(p,120.)*.0011;", C: "float a=fb(p,7.);col*=1.+.12*a;rg+=.12*a;" },
    wax: { r: .44, coat: .45, coatR: .28, fuzz: .22, sss: .28, H: "return fb(p,26.)*.0036+ocs(p,vec3(120.,14.,120.))*.0012;", C: "float a=fb(p,8.);col*=1.+.2*a;col=mix(col,col*vec3(1.12,1.08,.7),smoothstep(.15,.5,oc(p,30.)));" },
    floret: { r: .72, fuzz: .5, sss: .22, H: "vec2 v=vo(p*34.);return (1.-smoothstep(0.,.75,v.x))*.013*smoothstep(1.,.3,gPx*34.)+oc(p,120.)*.003;", C: "vec2 v=vo(p*34.);float t=1.-smoothstep(.1,.8,v.x);col*=mix(.62,1.22,t);col*=1.+.25*oc(p,6.);" },
    leaf: { r: .5, coat: .25, coatR: .35, fuzz: .25, sss: .35, two: 1, H: "return oc(p,60.)*.0016;", C: "col*=1.+.3*oc(p,14.);" },
    grass: { r: .62, fuzz: .3, sss: .45, two: 1, C: "col*=1.+.3*oc(p,3.)+.2*oc(p,30.);" },
    feather: { r: .62, fuzz: .5, sss: .25, two: 1, H: "return ocs(p,vec3(26.,210.,26.))*.0022+oc(p,60.)*.002;", C: "col*=1.+.1*ocs(p,vec3(20.,140.,20.))+.08*oc(p,8.);" },
    wood: { r: .66, coat: .12, coatR: .4, H: "vec3 q=p+vec3(.05*(n3(p*vec3(5.,1.2,5.))-.5),0.,.05*(n3(p.zyx*vec3(5.,5.,1.2))-.5));float g=ocs(q,vec3(120.,5.,120.));return g*.004-smoothstep(.15,.45,ocs(p,vec3(70.,3.,70.)))*.004;",
      C: "vec3 q=p+.07*vec3(n3(p*vec3(6.,1.4,6.))-.5,0.,n3(p*vec3(5.,1.1,7.)+9.)-.5);float R=length(q.xz+vec2(.31,.12))*26.;float a=.5+.5*sin(R*6.2831*.55+2.*n3(p*vec3(3.,.8,3.)));col*=mix(.74,1.1,a);col*=1.+.35*ocs(p,vec3(110.,4.,110.));rg+=.12*a;" },
    paper: { r: .86, two: 1, sss: .18, H: "return (oc(p,140.)+.6*ocs(p,vec3(30.,160.,160.)))*.0011;", C: "col*=1.+.045*fb(p,18.);" },
    card: { r: .62, coat: .35, coatR: .22, H: "return (oc(p,150.)+oc(p,70.))*.0011;", C: "col*=1.+.06*fb(p,11.);" },
    straw: { r: .7, fuzz: .25, sss: .2, H: "return ocs(p,vec3(9.,150.,150.))*.013+ocs(p+5.,vec3(14.,70.,70.))*.016;", C: "float a=ocs(p,vec3(7.,120.,120.)),b=ocs(p+5.,vec3(10.,62.,62.));col*=1.+.75*a+.55*b;col=mix(col,col*vec3(.62,.5,.36),smoothstep(.12,.42,-b));" },
    stalk: { r: .55, coat: .2, coatR: .3, fuzz: .2, C: "col*=1.+.4*oc(p,9.);" },
    rock: { r: .92, H: "return fb(p,5.5)*.05+fb(p+3.,21.)*.014+oc(p,95.)*.005;", C: "float a=fb(p,6.),b=oc(p,60.);col*=1.+.35*a+.28*b;" },
    regolith: { r: .96, H: "return fb(p,9.)*.016+oc(p,70.)*.005+oc(p,150.)*.003;", C: "col*=1.+.22*fb(p,4.)+.22*oc(p,80.);" },
    soil: { r: .95, H: "return fb(p,14.)*.022+oc(p,75.)*.008;", C: "col*=1.+.45*fb(p,11.)+.3*oc(p,60.);" },
    steel: { r: .32, m: 1, H: "return ocs(p,vec3(16.,230.,16.))*.0007;", C: "rg+=.16*ocs(p,vec3(10.,120.,10.))+.1*fb(p,6.);" },
    chrome: { r: .09, m: 1, C: "rg+=.05*fb(p,7.);" },
    brass: { r: .24, m: 1, H: "return oc(p,40.)*.0006;", C: "float a=fb(p,8.);rg+=.16*a;col*=1.+.16*a;" },
    iron: { r: .52, m: .85, H: "return (oc(p,85.)+oc(p,45.))*.0035;", C: "float a=fb(p,9.);rg+=.2*a;col*=1.+.25*a;" },
    zinc: { r: .4, m: .9, H: "return oc(p,50.)*.0008;", C: "vec2 v=vo(p*9.);float a=fract(v.y*7.3+v.x*3.1);rg+=.12*(a-.5);col*=1.+.14*(a-.5);" },
    rubber: { r: .82, fuzz: .16, H: "return (oc(p,130.)+oc(p,60.))*.0016;", C: "col*=1.+.16*fb(p,7.);" },
    cloth: { r: .86, fuzz: .5, H: "vec3 q=p*150.;return sin(q.x)*sin(q.y)*.0011*smoothstep(1.,.25,gPx*150.)+oc(p,30.)*.003;", C: "col*=1.+.07*fb(p,20.);" },
    gem: { r: .12, coat: 1, coatR: .02, sss: .55, fuzz: .45, C: "col*=1.+.1*fb(p,3.);" },
    candy: { r: .2, coat: 1, coatR: .03, sss: .42, fuzz: .3, H: "return oc(p,20.)*.0009;" },
    eye: { r: .16, coat: 1, coatR: .015 },
    cloud: { r: 1, fuzz: .75, sss: .9, H: "return fb(p,9.)*.006+oc(p,60.)*.003;", C: "col*=1.+.04*fb(p,5.);" },
    brick: { r: .85, H: "return fb(p,30.)*.006;", C: "col*=1.+.3*fb(p,12.);" },
    board: { r: .8, H: "return ocs(p,vec3(70.,4.,70.))*.004;", C: "col*=1.+.22*ocs(p,vec3(60.,3.,60.))+.14*fb(p,5.);" },
    matte: { r: .9 }
  };
  /* What the studio fills in; anywhere else there is no contact shade and nothing breaks. */
  /* Numbers at random for the grain, in a picture: a cube of 64 on a side whose slices go one over another. Each point keeps also its
     neighbours to the right and above, so that two readings are enough. Calculated in the material itself it looked the same, but
     the graphics card needed seconds to translate each one. */
  const NOISE = () => { const n = 64, r = rng(77), v = new Uint8Array(n * n * n), d = new Uint8Array(n * n * n * 4); for (let i = 0; i < v.length; i++) v[i] = r() * 255.99; const at = (x, y, z) => v[(x % n) + (y % n) * n + z * n * n]; for (let z = 0, i = 0; z < n; z++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++, i += 4) { d[i] = at(x, y, z); d[i + 1] = at(x + 1, y, z); d[i + 2] = at(x, y + 1, z); d[i + 3] = at(x + 1, y + 1, z); } const t = new T.DataTexture(d, n, n * n, T.RGBAFormat); t.needsUpdate = true; return t; };
  const U = { tN: { value: NOISE() }, tAO: { value: null }, uRes: { value: new T.Vector2(1, 1) }, uAO: { value: 0 }, uKey: { value: new T.Vector3(-.4, .7, .6) }, uKeyC: { value: new T.Color(1, 1, 1) } };
  const made = {};
  function material(kind, o = {}) {
    const key = kind + JSON.stringify(o); if (!o.map && made[key]) return made[key];
    const d = { r: .6, m: 0, coat: 0, coatR: .1, fuzz: 0, sss: 0, two: 0, glow: 0, ...KIND[kind], ...o };
    const m = new T.MeshPhysicalMaterial({ vertexColors: !o.map, roughness: d.r, metalness: d.m, clearcoat: d.coat, clearcoatRoughness: d.coatR, side: d.two ? T.DoubleSide : T.FrontSide, emissive: o.glow ? new T.Color(o.glowC === undefined ? 0xffffff : o.glowC).convertSRGBToLinear() : new T.Color(0), emissiveIntensity: o.glow || 0, map: o.map || null, transparent: !!o.clear, opacity: 1, depthWrite: !o.clear, polygonOffset: !!o.clear, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    m.extensions = { derivatives: true }; m.shadowSide = d.two ? T.DoubleSide : T.BackSide; m.userData = { kind, solo: !!o.map };
    m.customProgramCacheKey = () => "w:" + kind + (o.map ? "m" : "") + (o.selfC ? "s" : "") + d.fuzz + d.sss;
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, U);
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec3 dp;varying vec3 vDp;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvDp=dp;");
      let f = s.fragmentShader.replace("#include <common>", "#include <common>\n" + GL + `float HH(vec3 p){${d.H || "return 0.;"}}\nvoid CC(vec3 p,inout vec3 col,inout float rg){${d.C || ""}}`)
        .replace("#include <color_fragment>", "#include <color_fragment>\ngPx=length(fwidth(vDp));float dRg=0.;CC(vDp,diffuseColor.rgb,dRg);diffuseColor.rgb=max(diffuseColor.rgb,0.);")
        .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+dRg,.04,1.);")
        .replace("#include <emissivemap_fragment>", o.selfC ? "totalEmissiveRadiance*=diffuseColor.rgb;" : "")
        .replace("#include <aomap_fragment>", `
          float ao=1.;if(uAO>0.5)ao=texture2D(tAO,gl_FragCoord.xy/uRes).r;
          vec3 alb=clamp(material.diffuseColor,0.,1.);vec3 aoc=max(vec3(ao),((ao*(2.0404*alb-.3324)+(-4.7951*alb+.6417))*ao+(2.7552*alb+.6903))*ao);
          reflectedLight.indirectDiffuse*=aoc;float nv=saturate(dot(geometry.normal,geometry.viewDir));reflectedLight.indirectSpecular*=mix(ao,1.,.25);
          reflectedLight.directDiffuse*=mix(aoc,vec3(1.),.55);
          float rim=pow(1.-nv,3.);float upw=.5+.5*geometry.normal.y;
          totalEmissiveRadiance+=(sqrt(alb)*.75+.25*alb)*rim*${d.fuzz.toFixed(3)}*(.35+.9*upw)*ao*uKeyC;
          float bl=dot(geometry.normal,uKey);totalEmissiveRadiance+=alb*alb*${d.sss.toFixed(3)}*(.55*smoothstep(-.75,.35,bl)*(1.-smoothstep(.0,.7,bl))+.16)*uKeyC*mix(ao,1.,.4);`);
      if (d.H) f = f.replace("#include <normal_fragment_maps>", `
          {vec3 dx=dFdx(vDp),dy=dFdy(vDp);float h0=HH(vDp),hx=HH(vDp+dx)-h0,hy=HH(vDp+dy)-h0;vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);
          vec3 gA1=cross(sy,normal),gB1=cross(normal,sx);float dt=dot(sx,gA1);vec3 gr=sign(dt)*(hx*gA1+hy*gB1);normal=normalize(abs(dt)*normal-gr);}`);
      s.fragmentShader = f;
    };
    if (!o.map) made[key] = m; return m;
  }
  /* Clear glass or a bubble: almost nothing head on, solid and shiny at the edge. */
  function glass(color, o = {}) {
    const d = { a: .1, edge: .62, r: .03, back: false, tint: 1, glow: 0, ...o }, m = new T.MeshPhysicalMaterial({ color: new T.Color(color).convertSRGBToLinear(), roughness: d.r, metalness: 0, clearcoat: 1, clearcoatRoughness: .02, transparent: true, depthWrite: false, side: d.back ? T.BackSide : T.FrontSide, opacity: .3, premultipliedAlpha: true });
    m.userData = { solo: true, glass: true }; m.uniformsG = { gA: { value: d.a }, gE: { value: d.edge }, gGlow: { value: d.glow } }; m.customProgramCacheKey = () => "glass" + d.back;
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, U, m.uniformsG); s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform float gA,gE,gGlow;")
        .replace("#include <premultiplied_alpha_fragment>", "").replace("#include <dithering_fragment>", `
          float nv=abs(dot(normalize(vNormal),normalize(vViewPosition)));float fr=pow(1.-nv,2.6);float al=clamp(mix(gA,gE,fr),0.,1.);
          vec3 sp=(reflectedLight.directSpecular+reflectedLight.indirectSpecular);${d.back ? "sp*=.45;" : ""}
          vec3 body=diffuseColor.rgb*(.62+.75*fr)+diffuseColor.rgb*gGlow;
          gl_FragColor=vec4(body*al+sp,clamp(al+dot(sp,vec3(.3))*.6,0.,1.));`);
    };
    return m;
  }
  /* Something that gives light: the studio makes it bloom. */
  const light = (color, power = 2) => { const m = new T.MeshBasicMaterial({ color: new T.Color(color).convertSRGBToLinear().multiplyScalar(power) }); m.userData = { solo: true, light: true }; return m; };

  /* ---------- fine geometry ---------- */
  const geom = (P, N, I, C) => { const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); if (N) g.setAttribute("normal", new T.Float32BufferAttribute(N, 3)); if (C) g.setAttribute("color", new T.Float32BufferAttribute(C, 3)); if (I) g.setIndex(I); if (!N) g.computeVertexNormals(); return g; };
  /* Normals that keep the edges sharper than ``deg`` and round the others. */
  function crease(g, deg = 35) {
    g = g.index ? g.toNonIndexed() : g; const P = g.attributes.position.array, n = P.length / 9, F = [], at = new Map(), lim = Math.cos(deg * PI / 180), N = new Float32Array(P.length), key = i => Math.round(P[i] * 5e3) + "," + Math.round(P[i + 1] * 5e3) + "," + Math.round(P[i + 2] * 5e3);
    for (let t = 0; t < n; t++) { const o = t * 9, ax = P[o + 3] - P[o], ay = P[o + 4] - P[o + 1], az = P[o + 5] - P[o + 2], bx = P[o + 6] - P[o], by = P[o + 7] - P[o + 1], bz = P[o + 8] - P[o + 2], x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, l = Math.hypot(x, y, z) || 1e-9; F.push([x / l, y / l, z / l, l]); for (let j = 0; j < 3; j++) { const k = key(o + j * 3); (at.get(k) || at.set(k, []).get(k)).push(t); } }
    for (let t = 0; t < n; t++) for (let j = 0; j < 3; j++) { const o = t * 9 + j * 3, f = F[t]; let x = 0, y = 0, z = 0; for (const q of at.get(key(o))) { const e = F[q]; if (e[0] * f[0] + e[1] * f[1] + e[2] * f[2] > lim) { x += e[0] * e[3]; y += e[1] * e[3]; z += e[2] * e[3]; } } const l = Math.hypot(x, y, z) || 1; N[o] = x / l; N[o + 1] = y / l; N[o + 2] = z / l; }
    const out = new T.BufferGeometry(); out.setAttribute("position", new T.Float32BufferAttribute(P, 3)); out.setAttribute("normal", new T.BufferAttribute(N, 3)); return out;
  }
  /* A line of points with its corners rounded: ``[x, y, radius]``. */
  function fillet(pts, closed) {
    const o = [], n = pts.length;
    pts.forEach((p, i) => {
      const r = p[2] || 0, a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n]; if (!r || (!closed && (!i || i === n - 1))) { o.push([p[0], p[1]]); return; }
      const da = Math.hypot(a[0] - p[0], a[1] - p[1]) || 1e-6, db = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1e-6, q = Math.min(r, da * .49, db * .49), A = [p[0] + (a[0] - p[0]) / da * q, p[1] + (a[1] - p[1]) / da * q], B = [p[0] + (b[0] - p[0]) / db * q, p[1] + (b[1] - p[1]) / db * q];
      for (let k = 0; k <= 5; k++) { const t = k / 5, u = 1 - t; o.push([u * u * A[0] + 2 * u * t * p[0] + t * t * B[0], u * u * A[1] + 2 * u * t * p[1] + t * t * B[1]]); }
    }); return o;
  }
  /* How fine everything is cut, from 0 to 1. A phone asks for less with ``M3D_FINE`` before loading this. */
  const FINE = Math.min(1, Math.max(.3, window.M3D_FINE || 1)), fine = (n, least) => FINE === 1 ? n : Math.max(Math.min(n, least), Math.round(n * FINE));
  /* Turned on a lathe: ``[radius, y, corner]`` from the bottom up. ``wave(angle, y)`` multiplies the radius. */
  function lathe(pts, o = {}) {
    const seg = o.wave ? o.seg || 56 : fine(o.seg || 56, 12), L = o.curve ? new T.SplineCurve(pts.map(p => new T.Vector2(p[0], p[1]))).getPoints(o.curve).map(p => [Math.max(0, p.x), p.y]) : fillet(pts), P = [], N = [], I = [], rows = [], lim = Math.cos((o.crease || 38) * PI / 180), nor = L.slice(1).map((b, i) => { const a = L[i], x = b[1] - a[1], y = a[0] - b[0], l = Math.hypot(x, y) || 1; return [x / l, y / l]; });
    L.forEach((p, i) => { const a = nor[i - 1], b = nor[i]; if (a && b && a[0] * b[0] + a[1] * b[1] < lim) { rows.push([p, a, 0], [p, b, 1]); } else { const q = a && b ? [a[0] + b[0], a[1] + b[1]] : a || b, l = Math.hypot(q[0], q[1]) || 1; rows.push([p, [q[0] / l, q[1] / l], i ? 1 : 0, i ? 1 : 0]); } });
    rows.forEach(([p, n]) => { for (let k = 0; k <= seg; k++) { const a = k / seg * PI * 2, s = Math.sin(a), c = Math.cos(a), w = o.wave ? o.wave(a, p[1]) : 1; P.push(p[0] * w * s, p[1], p[0] * w * c); N.push(n[0] * s, n[1], n[0] * c); } });
    for (let i = 1; i < rows.length; i++) { if (rows[i][0] === rows[i - 1][0]) continue; for (let k = 0; k < seg; k++) { const a = (i - 1) * (seg + 1) + k, b = a + seg + 1; I.push(a, a + 1, b, a + 1, b + 1, b); } }
    const g = geom(P, N, I); if (o.wave) { g.computeVertexNormals(); const q = g.attributes.normal; for (let i = 0; i < rows.length; i++) { const a = i * (seg + 1), b = a + seg, v = new T.Vector3(q.getX(a) + q.getX(b), q.getY(a) + q.getY(b), q.getZ(a) + q.getZ(b)).normalize(); q.setXYZ(a, v.x, v.y, v.z); q.setXYZ(b, v.x, v.y, v.z); } } return g;
  }
  /* A tube along some points. ``r``: a number, ``[start, end]`` or a function of 0–1. Round ends. */
  function tube(pts, r = .03, o = {}) {
    const V = pts.map(p => new T.Vector3(p[0], p[1], p[2] || 0)), cu = o.straight ? null : new T.CatmullRomCurve3(V, !!o.closed, "centripetal"), n = o.straight ? V.length - 1 : o.rib ? o.seg || Math.max(10, (pts.length - 1) * 8) : fine(o.seg || Math.max(10, (pts.length - 1) * 8), 6), rad = o.rib ? o.rad || 12 : fine(o.rad || 12, 5), R = typeof r === "function" ? r : Array.isArray(r) ? t => mix(r[0], r[1], t) : () => r;
    const C = [], P = [], N = [], I = []; for (let i = 0; i <= n; i++) C.push(cu ? cu.getPoint(i / n) : V[i]);
    const tan = C.map((c, i) => (o.closed ? C[(i + 1) % n].clone().sub(C[(i - 1 + n) % n]) : C[Math.min(n, i + 1)].clone().sub(C[Math.max(0, i - 1)])).normalize());
    let nn = new T.Vector3(0, 1, 0); if (Math.abs(tan[0].y) > .9) nn.set(1, 0, 0); nn.addScaledVector(tan[0], -nn.dot(tan[0])).normalize();
    const ringAt = (c, t, n0, ra, tilt) => { const b = new T.Vector3().crossVectors(t, n0); for (let k = 0; k <= rad; k++) { const a = k / rad * PI * 2, s = Math.sin(a), q = Math.cos(a) * (o.flat || 1), d = n0.clone().multiplyScalar(Math.cos(a)).addScaledVector(b, s), e = n0.clone().multiplyScalar(q).addScaledVector(b, s), w = o.rib ? o.rib[1] * Math.sqrt(Math.max(0, 1 - tilt * tilt)) : 0, rr = w ? ra * (1 + w * Math.cos(a * o.rib[0])) : ra; if (w) { const u = w * o.rib[0] * Math.sin(a * o.rib[0]); d.addScaledVector(n0, -s * u).addScaledVector(b, Math.cos(a) * u).normalize(); } P.push(c.x + e.x * rr, c.y + e.y * rr, c.z + e.z * rr); d.multiplyScalar(Math.sqrt(1 - tilt * tilt)).addScaledVector(t, tilt); N.push(d.x, d.y, d.z); } };
    let rows = 0; const cap = (i, sgn) => { const c = C[i], t = tan[i], ra = R(i / n), m = 4, l = []; for (let k = 0; k < m; k++) l.push(k / m * PI / 2); if (sgn > 0) l.push(PI / 2 - .02); else l[0] = .02; const list = sgn < 0 ? l : l.map((_, k) => l[l.length - 1 - k] ).map((a, k, arr) => arr[k]); (sgn < 0 ? l : list).forEach(a => { ringAt(c.clone().addScaledVector(t, sgn * Math.cos(a) * ra), t, nn, ra * Math.sin(a), sgn * Math.cos(a)); rows++; }); };
    if (!o.closed && !o.open) cap(0, -1);
    for (let i = 0; i <= n; i++) { if (i) { const q = new T.Quaternion().setFromUnitVectors(tan[i - 1], tan[i]); nn.applyQuaternion(q).addScaledVector(tan[i], -nn.dot(tan[i])).normalize(); } ringAt(C[i], tan[i], nn, R(i / n), 0); rows++; }
    if (!o.closed && !o.open) cap(n, 1);
    for (let i = 1; i < rows; i++) for (let k = 0; k < rad; k++) { const a = (i - 1) * (rad + 1) + k, b = a + rad + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
    return geom(P, N, I);
  }
  const BOX = {};
  /* A box with its edges rounded for real. */
  function rbox(w, h, d, r = .04, seg = 3) {
    r = Math.min(r, w / 2, h / 2, d / 2); const P = [], N = [], I = []; let base = 0; const axes = [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[-1, 0, 0], [0, 1, 0], [0, 0, -1]], [[0, 0, -1], [0, 1, 0], [1, 0, 0]], [[0, 0, 1], [0, 1, 0], [-1, 0, 0]], [[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[1, 0, 0], [0, 0, 1], [0, -1, 0]]], H = [w / 2, h / 2, d / 2], M = 1;
    const steps = []; for (let i = 0; i <= seg; i++) steps.push([-1, i / seg]); for (let i = 1; i < M; i++) steps.push([0, i / M]); for (let i = 0; i <= seg; i++) steps.push([1, i / seg]);
    axes.forEach(([u, v, n]) => {
      const hu = Math.abs(u[0] * H[0] + u[1] * H[1] + u[2] * H[2]), hv = Math.abs(v[0] * H[0] + v[1] * H[1] + v[2] * H[2]), hn = Math.abs(n[0] * H[0] + n[1] * H[1] + n[2] * H[2]);
      const ang = s => (s[0] < 0 ? -(1 - s[1]) * PI / 4 : s[0] > 0 ? s[1] * PI / 4 : 0), S = steps.length;
      steps.forEach(sv => steps.forEach(su => { const a = ang(su), b = ang(sv), D = [0, 1, 2].map(i => u[i] * Math.tan(a) + v[i] * Math.tan(b) + n[i]), l = Math.hypot(...D); const cu = su[0] < 0 ? -(hu - r) : su[0] > 0 ? hu - r : mix(-(hu - r), hu - r, su[1]), cv = sv[0] < 0 ? -(hv - r) : sv[0] > 0 ? hv - r : mix(-(hv - r), hv - r, sv[1]); for (let i = 0; i < 3; i++) { P.push(u[i] * cu + v[i] * cv + n[i] * (hn - r) + D[i] / l * r); N.push(D[i] / l); } }));
      for (let j = 0; j < S - 1; j++) for (let i = 0; i < S - 1; i++) { const a = base + j * S + i, b = a + S; I.push(a, a + 1, b, a + 1, b + 1, b); } base += S * S;
    }); return geom(P, N, I);
  }
  /* A shape with thickness and a really round edge. ``s``: points ``[x, y, corner]``, an SVG path or shapes. */
  function shape(s, k = 1, dx = 0, dy = 0) {
    if (typeof s === "string") { const q = K.pathOf(s).path.subPaths.map(p => p.getPoints(10)), area = q.map(p => Math.abs(T.ShapeUtils.area(p))), big = area.indexOf(Math.max(...area)), put = p => p.map(v => new T.Vector2((v.x + dx) * k, -(v.y + dy) * k)), A = new T.Shape(put(q[big])); q.forEach((p, i) => { if (i !== big && area[i] > 1e-4) A.holes.push(new T.Path(put(p))); }); return A; }
    if (Array.isArray(s)) return new T.Shape(fillet(s, true).map(p => new T.Vector2(p[0] * k, p[1] * k))); return s;
  }
  function cut(s, depth, bevel = .03, o = {}) {
    const S = Array.isArray(s) && s[0] && s[0].isShape ? s : shape(s), b = Math.min(bevel, depth / 2 - .0005), g = new T.ExtrudeGeometry(S, { depth: Math.max(.001, depth - b * 2), bevelEnabled: b > 0, bevelSize: b, bevelOffset: -b, bevelThickness: b, bevelSegments: o.seg || 4, curveSegments: o.curve || 10, steps: 1 });
    g.translate(0, 0, -depth / 2 + b); return crease(g, o.crease || 32);
  }
  /* How far a point is from the edge of a polygon (less than zero inside). With ``soft`` the middle, where one side stops
     being the nearest and another starts, is rounded: without it what is blown up from it has ridges. */
  const poly = (V, soft) => (x, y) => { let d = 1e9, s = 1, sum = 0; for (let i = 0, j = V.length - 1; i < V.length; j = i++) { const a = V[i], b = V[j], ex = b[0] - a[0], ey = b[1] - a[1], wx = x - a[0], wy = y - a[1], t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey), 0, 1), qx = wx - ex * t, qy = wy - ey * t; const e2 = qx * qx + qy * qy; d = Math.min(d, e2); if (soft) sum += Math.exp(-Math.sqrt(e2) / soft); const c1 = y >= a[1], c2 = y < b[1], c3 = ex * wy > ey * wx; if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s; } return soft && s < 0 ? Math.min(0, soft * Math.log(sum)) : s * Math.sqrt(d); };
  /* A flat shape blown up like a balloon: round all along its edge and fuller where it is wide. */
  function pillow(V, depth, o = {}) { const ro = o.round || 0, f0 = poly(V, o.soft === undefined ? .02 : o.soft), f = (x, y) => f0(x, y) - ro, r = o.r || depth * .42, h = depth / 2, xs = V.map(p => p[0]), ys = V.map(p => p[1]), X = [Math.min(...xs), Math.max(...xs)], Y = [Math.min(...ys), Math.max(...ys)]; return clay().own((x, y, z) => { const e = f(x, y), g = h * (1 + (o.full === undefined ? .5 : o.full) * smooth(-r * .4, -(o.reach || r * 2.6), e)), a = e + r, b = (Math.abs(z) * h / g - h + r), u = Math.max(a, 0), v = Math.max(b, 0); return (Math.min(Math.max(a, b), 0) + Math.sqrt(u * u + v * v) - r) * .86; }, [(X[0] + X[1]) / 2, (Y[0] + Y[1]) / 2, 0], [(X[1] - X[0]) / 2 + ro, (Y[1] - Y[0]) / 2 + ro, h * 1.6]).mesh({ cell: o.cell || .016, paint: o.paint }); }
  const sphere = (a0 = 40, b0 = 28, a = fine(a0, 8), b = fine(b0, 6)) => (BOX[a + "," + b] = BOX[a + "," + b] || new T.SphereGeometry(1, a, b));
  /* Moves every point of a piece: ``f([x, y, z])`` gives the new place. */
  function warp(g, f, deg) { g = g.clone(); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = f([p.getX(i), p.getY(i), p.getZ(i)]); p.setXYZ(i, v[0], v[1], v[2]); } if (deg) return crease(g, deg); const at = new Map(), N = g.attributes.normal; g.computeVertexNormals(); const M = g.attributes.normal, key = i => Math.round(p.getX(i) * 1e4) + "," + Math.round(p.getY(i) * 1e4) + "," + Math.round(p.getZ(i) * 1e4);
    for (let i = 0; i < p.count; i++) { const k = key(i), a = at.get(k) || at.set(k, [0, 0, 0]).get(k); a[0] += M.getX(i); a[1] += M.getY(i); a[2] += M.getZ(i); } for (let i = 0; i < p.count; i++) { const a = at.get(key(i)), l = Math.hypot(...a) || 1; M.setXYZ(i, a[0] / l, a[1] / l, a[2] / l); } return g; }
  /* A blade of grass or a straw: a thin bent strip. */
  const blade = (h = .1, w = .01, bend = .03, n = 3) => { const P = [], I = []; for (let i = 0; i <= n; i++) { const t = i / n, q = w * (1 - t * .92); P.push(-q, h * t, bend * t * t, q, h * t, bend * t * t); if (i) { const a = i * 2 - 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } } return geom(P, null, I); };

  /* ---------- clay: soft shapes that melt into one skin ---------- */
  function clay() {
    const L = [], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], grow = (p, r) => { for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i] - (r[i] === undefined ? r : r[i])); hi[i] = Math.max(hi[i], p[i] + (r[i] === undefined ? r : r[i])); } };
    const inv = r => { if (!r) return null; const m = new T.Matrix4().makeRotationFromEuler(new T.Euler(r[0], r[1], r[2])).transpose().elements; return [m[0], m[4], m[8], m[1], m[5], m[9], m[2], m[6], m[10]]; };
    const push = (f, o) => { L.push({ f, k: o.k === undefined ? .05 : o.k, op: o.op || "add", c: o.c === undefined ? null : tone(o.c), soft: o.soft || .02 }); return q; };
    const q = {
      ball(p, s, o = {}) { s = Array.isArray(s) ? s : [s, s, s]; const m = inv(o.r), [a, b, c] = s; if (!o.op) grow(p, o.r ? Math.max(a, b, c) : s); return push((x, y, z) => { x -= p[0]; y -= p[1]; z -= p[2]; if (m) { const X = m[0] * x + m[1] * y + m[2] * z, Y = m[3] * x + m[4] * y + m[5] * z; z = m[6] * x + m[7] * y + m[8] * z; x = X; y = Y; } const u = x / a, v = y / b, w = z / c, k0 = Math.sqrt(u * u + v * v + w * w), k1 = Math.sqrt(u * u / (a * a) + v * v / (b * b) + w * w / (c * c)); return k1 < 1e-9 ? -Math.min(a, b, c) : k0 * (k0 - 1) / k1; }, o); },
      cap(a, b, ra, rb = ra, o = {}) { if (!o.op) { grow(a, ra); grow(b, rb); } const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = d[0] * d[0] + d[1] * d[1] + d[2] * d[2] || 1e-9; return push((x, y, z) => { x -= a[0]; y -= a[1]; z -= a[2]; const t = clamp((x * d[0] + y * d[1] + z * d[2]) / l, 0, 1), u = x - d[0] * t, v = y - d[1] * t, w = z - d[2] * t; return Math.sqrt(u * u + v * v + w * w) - mix(ra, rb, t); }, o); },
      /* Several capsules in a row through points ``[x, y, z, radius]``. */
      limb(pts, o = {}) { pts.slice(1).forEach((b, i) => { const a = pts[i]; q.cap(a, b, a[3], b[3], i ? { ...o, k: Math.min(o.k || .05, .02) } : o); }); return q; },
      box(p, s, r = .03, o = {}) { const m = inv(o.r); if (!o.op) grow(p, o.r ? Math.hypot(...s) : s); const h = s.map(v => v - r); return push((x, y, z) => { x -= p[0]; y -= p[1]; z -= p[2]; if (m) { const X = m[0] * x + m[1] * y + m[2] * z, Y = m[3] * x + m[4] * y + m[5] * z; z = m[6] * x + m[7] * y + m[8] * z; x = X; y = Y; } const a = Math.abs(x) - h[0], b = Math.abs(y) - h[1], c = Math.abs(z) - h[2], u = Math.max(a, 0), v = Math.max(b, 0), w = Math.max(c, 0); return Math.sqrt(u * u + v * v + w * w) + Math.min(Math.max(a, b, c), 0) - r; }, o); },
      ring(p, R, r, o = {}) { const m = inv(o.r); if (!o.op) grow(p, R + r); return push((x, y, z) => { x -= p[0]; y -= p[1]; z -= p[2]; if (m) { const X = m[0] * x + m[1] * y + m[2] * z, Y = m[3] * x + m[4] * y + m[5] * z; z = m[6] * x + m[7] * y + m[8] * z; x = X; y = Y; } const a = Math.sqrt(x * x + z * z) - R; return Math.sqrt(a * a + y * y) - r; }, o); },
      /* Any other: ``f(x, y, z)`` is the distance; it says itself how far it reaches. */
      own(f, p, r, o = {}) { if (!o.op) grow(p, r); return push(f, o); },
      /* Roughness on the whole skin. */
      rough(f) { q.disp = f; return q; },
      mesh(o = {}) {
        const cell = (o.cell || .02) / Math.sqrt(FINE), n = L.length, out = [0, 0, 0], base = tone(o.c === undefined ? 0xffffff : o.c), disp = q.disp, cl = o.cut, ALL = L.map((_, i) => i);
        /* ``on``: which shapes count there. Far from most of them, asking them all is what takes the time. */
        const D = (x, y, z, on = ALL) => { let d = 1e9; for (let a = 0; a < on.length; a++) { const e = L[on[a]]; if (e.op === "tint") continue; const v = e.f(x, y, z), k = e.k; if (e.op === "cut") { const h = k > 0 ? Math.max(k - Math.abs(d + v), 0) / k : 0; d = Math.max(d, -v) + h * h * k * .25; } else { const h = k > 0 ? Math.max(k - Math.abs(d - v), 0) / k : 0; d = Math.min(d, v) - h * h * k * .25; } } if (disp && d < .15) d += disp(x, y, z); if (cl) d = Math.max(d, cl(x, y, z)); return d; };
        const paint = (x, y, z, on) => { let d = 1e9, r = base[0], g = base[1], b = base[2]; for (let a = 0; a < on.length; a++) { const e = L[on[a]], v = e.f(x, y, z); let w; if (e.op === "tint") w = smooth(e.soft, -e.soft, v); else if (e.op === "cut") { w = e.c ? smooth(e.soft, -e.soft, Math.abs(v) - e.soft) : 0; d = Math.max(d, -v); } else { const k = Math.max(e.soft, 1e-4); w = d > 1e8 ? 1 : clamp(.5 + .5 * (d - v) / k, 0, 1); d = Math.min(d, v); } if (e.c && w > 0) { r = mix(r, e.c[0], w); g = mix(g, e.c[1], w); b = mix(b, e.c[2], w); } } out[0] = r; out[1] = g; out[2] = b; return out; };
        const pad = cell * 2.5 + (o.pad || .04), x0 = lo[0] - pad, y0 = lo[1] - pad, z0 = lo[2] - pad, B = 4, dim = i => Math.ceil((hi[i] - lo[i] + pad * 2) / cell / B) * B + 1, X = dim(0), Y = dim(1), Z = dim(2), V = new Float32Array(X * Y * Z).fill(9), seen = new Uint8Array(X * Y * Z), id = (i, j, k) => (k * Y + j) * X + i, blocks = [], reach = cell * B * .87 * 1.35 + (o.slack || .012);
        const live = new Map(), slack = cell * B * 2.4 + .01, near = (x, y, z, d) => { const l = []; for (let i = 0; i < n; i++) { const e = L[i], v = e.f(x, y, z), m = slack + Math.max(e.k, e.soft); if (e.op === "tint" ? v < m : e.op === "cut" ? v < m - d : v < d + m) l.push(i); } return l; }, of = (i, j, k) => live.get((((k / B) | 0) * Y + ((j / B) | 0)) * X + ((i / B) | 0));
        for (let k = 0; k + B < Z; k += B) for (let j = 0; j + B < Y; j += B) for (let i = 0; i + B < X; i += B) { const cx = x0 + (i + B / 2) * cell, cy = y0 + (j + B / 2) * cell, cz = z0 + (k + B / 2) * cell, dc = D(cx, cy, cz); if (Math.abs(dc) > reach) continue; const on = near(cx, cy, cz, dc); live.set(((k / B) * Y + j / B) * X + i / B, on); blocks.push([i, j, k]); for (let c = 0; c <= B; c++) for (let b = 0; b <= B; b++) for (let a = 0; a <= B; a++) { const q2 = id(i + a, j + b, k + c); if (!seen[q2]) { seen[q2] = 1; V[q2] = D(x0 + (i + a) * cell, y0 + (j + b) * cell, z0 + (k + c) * cell, on); } } }
        const vert = new Int32Array(X * Y * Z).fill(-1), P = [], I = [], cells = [], EDGE = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], v = new Float32Array(8);
        for (const [bi, bj, bk] of blocks) for (let k = bk; k < bk + B; k++) for (let j = bj; j < bj + B; j++) for (let i = bi; i < bi + B; i++) {
          let m = 0; for (let c = 0; c < 8; c++) { v[c] = V[id(i + (c & 1), j + (c >> 1 & 1), k + (c >> 2))]; if (v[c] < 0) m |= 1 << c; } if (!m || m === 255) continue;
          let x = 0, y = 0, z = 0, w = 0; for (const [a, b] of EDGE) if ((v[a] < 0) !== (v[b] < 0)) { const t = v[a] / (v[a] - v[b]); x += mix(a & 1, b & 1, t); y += mix(a >> 1 & 1, b >> 1 & 1, t); z += mix(a >> 2, b >> 2, t); w++; }
          vert[id(i, j, k)] = P.length / 3; P.push(x0 + (i + x / w) * cell, y0 + (j + y / w) * cell, z0 + (k + z / w) * cell); cells.push(i, j, k);
        }
        for (let c = 0; c < cells.length; c += 3) { const i = cells[c], j = cells[c + 1], k = cells[c + 2], s0 = V[id(i, j, k)] < 0;
          const quad = (a, b, d, e, flip) => { if (a < 0 || b < 0 || d < 0 || e < 0) return; flip ? I.push(a, d, b, a, e, d) : I.push(a, b, d, a, d, e); };
          if (j && k && s0 !== V[id(i + 1, j, k)] < 0) quad(vert[id(i, j, k)], vert[id(i, j - 1, k)], vert[id(i, j - 1, k - 1)], vert[id(i, j, k - 1)], !s0);
          if (i && k && s0 !== V[id(i, j + 1, k)] < 0) quad(vert[id(i, j, k)], vert[id(i, j, k - 1)], vert[id(i - 1, j, k - 1)], vert[id(i - 1, j, k)], !s0);
          if (i && j && s0 !== V[id(i, j, k + 1)] < 0) quad(vert[id(i, j, k)], vert[id(i - 1, j, k)], vert[id(i - 1, j - 1, k)], vert[id(i, j - 1, k)], !s0); }
        const N = new Float32Array(P.length), C = new Float32Array(P.length), e = cell * .3;
        for (let c = 0; c < P.length; c += 3) {
          let x = P[c], y = P[c + 1], z = P[c + 2], gx, gy, gz, l; const X0 = x, Y0 = y, Z0 = z, on = of(cells[c], cells[c + 1], cells[c + 2]) || ALL;
          for (let t = 0; t < 2; t++) { const d1 = D(x + e, y - e, z - e, on), d2 = D(x - e, y - e, z + e, on), d3 = D(x - e, y + e, z - e, on), d4 = D(x + e, y + e, z + e, on); gx = d1 - d2 - d3 + d4; gy = -d1 - d2 + d3 + d4; gz = -d1 + d2 - d3 + d4; l = Math.hypot(gx, gy, gz) || 1e-9; if (t) break; const s = D(x, y, z, on) / (l / (4 * e)) / l; x -= gx * s; y -= gy * s; z -= gz * s; const q2 = Math.hypot(x - X0, y - Y0, z - Z0), mx = cell * .8; if (q2 > mx) { x = X0 + (x - X0) * mx / q2; y = Y0 + (y - Y0) * mx / q2; z = Z0 + (z - Z0) * mx / q2; } }
          P[c] = x; P[c + 1] = y; P[c + 2] = z; N[c] = gx / l; N[c + 1] = gy / l; N[c + 2] = gz / l; const col = paint(x, y, z, on); C[c] = col[0]; C[c + 1] = col[1]; C[c + 2] = col[2]; if (o.paint) { const a = o.paint([x, y, z], [N[c], N[c + 1], N[c + 2]], [C[c], C[c + 1], C[c + 2]]); if (a) { C[c] = a[0]; C[c + 1] = a[1]; C[c + 2] = a[2]; } }
        }
        const g = geom(P, N, I, C); q.D = D; return g;
      },
      /* How far a point is from the skin: to lay things on it. Call it after ``mesh``. */
      dist: (x, y, z) => q.D(x, y, z),
      /* The skin seen from the front, as ``z(x, y)``: measured once on a net and read between its knots, because a mouth or a
         blush asks for it thousands of times. */
      relief(x0, x1, y0, y1, n = 28) { const V = new Float32Array((n + 1) * (n + 1)); for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const h = q.hit([mix(x0, x1, i / n), mix(y0, y1, j / n), 1.6], [0, 0, -1]); V[j * (n + 1) + i] = h ? h.p[2] : 0; } return (x, y) => { const a = clamp((x - x0) / (x1 - x0), 0, 1) * n, b = clamp((y - y0) / (y1 - y0), 0, 1) * n, i = Math.min(n - 1, a | 0), j = Math.min(n - 1, b | 0), u = a - i, v = b - j, k = j * (n + 1) + i; return mix(mix(V[k], V[k + 1], u), mix(V[k + n + 1], V[k + n + 2], u), v); }; },
      /* The point of the skin that is met going from ``a`` towards ``d``, and which way it looks. */
      hit(a, d) { let l = Math.hypot(...d), t = 0; d = d.map(v => v / l); for (let i = 0; i < 90; i++) { const s = q.D(a[0] + d[0] * t, a[1] + d[1] * t, a[2] + d[2] * t); if (s < 1e-4) break; t += s * .8; if (t > 9) return null; } const p = a.map((v, i) => v + d[i] * t), e = .004, n = [0, 1, 2].map(i => { const u = [...p], w = [...p]; u[i] += e; w[i] -= e; return q.D(...u) - q.D(...w); }); l = Math.hypot(...n) || 1; return { p, n: n.map(v => v / l) }; }
    };
    return q;
  }

  /* ---------- putting pieces, and joining them ---------- */
  let seed = 0;
  /* ``color``: a hex; ``[top, middle, bottom]``; or null when the piece brings its own. ``o``: p, r, s, q (quaternion),
     paint (a function of the point, its direction and its colour), grain (where the grain is read). */
  function put(g, geo, mat, color, o = {}) {
    const m = new T.Mesh(geo, typeof mat === "string" ? material(mat) : mat), s = o.s === undefined ? 1 : o.s; m.position.set(...(o.p || [0, 0, 0])); if (o.q) m.quaternion.copy(o.q); else m.rotation.set(...(o.r || [0, 0, 0])); Array.isArray(s) ? m.scale.set(...s) : m.scale.setScalar(s);
    const own = m.material.userData || {}; m.castShadow = o.shadow !== false && !own.glass && !own.light && !m.material.transparent; m.receiveShadow = !own.glass && !own.light; m.userData = { own: true, line: false, w: { color, paint: o.paint, grain: o.grain, seed: seed = (seed * 16807 + 11) % 2147483647 } };
    if (own.solo || own.light || !own.kind) { m.userData.alone = true; if (own.light && color !== null && color !== undefined) m.material = light(color, 2); if (geo.attributes.dp === undefined && own.kind) geo.setAttribute("dp", geo.attributes.position.clone()); if (own.glass || own.light) m.layers.set(own.glass ? 1 : 0); } g.add(m); return m;
  }
  const UP = new T.Vector3(0, 1, 0), toward = (a, b) => new T.Quaternion().setFromUnitVectors(new T.Vector3(...(a || [0, 1, 0])).normalize(), new T.Vector3(...b).normalize());
  const ball = (g, mat, color, p, s, o = {}) => { const S = Array.isArray(s) ? s : [s, s, s], b = Math.max(...S); return put(g, b < .03 ? sphere(14, 10) : b < .1 ? sphere(24, 16) : sphere(), mat, color, { ...o, p, s }); };
  const rod = (g, mat, color, a, b, r, o = {}) => put(g, tube([a, b], r, { straight: true, rad: o.rad || (Array.isArray(r) ? 16 : r < .012 ? 8 : 16), open: o.open }), mat, color, o);
  /* Many equal pieces in one go: ``list`` of ``{p, q | r, s, c}``. */
  function many(g, geo, mat, color, list, o = {}) {
    if (!list.length) return null; geo = geo.index ? geo : (() => { const q = geo.clone(); q.setIndex([...Array(geo.attributes.position.count).keys()]); return q; })();
    const n = geo.attributes.position.count, ic = geo.index.count, P = new Float32Array(n * 3 * list.length), N = new Float32Array(P.length), C = new Float32Array(P.length), G = new Float32Array(P.length), I = new Uint32Array(ic * list.length), p0 = geo.attributes.position, n0 = geo.attributes.normal, c0 = geo.attributes.color, M = new T.Matrix4(), R = new T.Matrix3(), v = new T.Vector3(), Q = new T.Quaternion(), E = new T.Euler(), S = new T.Vector3(), W2 = new T.Vector3();
    list.forEach((e, k) => { if (e.q) Q.copy(e.q); else Q.setFromEuler(E.set(...(e.r || [0, 0, 0]))); const s = e.s === undefined ? 1 : e.s; Array.isArray(s) ? S.set(...s) : S.setScalar(s); M.compose(W2.set(...e.p), Q, S); R.getNormalMatrix(M); const c = tone(e.c === undefined ? (color === null || color === undefined ? 0xffffff : Array.isArray(color) && color.length === 3 && color[0] > 1 ? color[1] : color) : e.c), off = hash(k, 7, 3) * 9;
      for (let i = 0; i < n; i++) { const o3 = (k * n + i) * 3; v.fromBufferAttribute(p0, i); G[o3] = v.x * S.x + off; G[o3 + 1] = v.y * S.y + off * 1.7; G[o3 + 2] = v.z * S.z; v.applyMatrix4(M); P[o3] = v.x; P[o3 + 1] = v.y; P[o3 + 2] = v.z; v.fromBufferAttribute(n0, i).applyMatrix3(R).normalize(); N[o3] = v.x; N[o3 + 1] = v.y; N[o3 + 2] = v.z; for (let j = 0; j < 3; j++) C[o3 + j] = c[j] * (c0 ? c0.array[i * 3 + j] : 1); }
      for (let i = 0; i < ic; i++) I[k * ic + i] = geo.index.array[i] + k * n; });
    const out = new T.BufferGeometry(); out.setAttribute("position", new T.BufferAttribute(P, 3)); out.setAttribute("normal", new T.BufferAttribute(N, 3)); out.setAttribute("color", new T.BufferAttribute(C, 3)); out.setAttribute("dp", new T.BufferAttribute(G, 3)); out.setIndex(new T.BufferAttribute(I, 1)); return put(g, out, mat, null, o);
  }
  function fuse(node) {
    const mine = [], next = []; (function look(g) { g.children.forEach(c => { if (c.userData.guest) return; if (c.userData.joint) next.push(c); else { if (c.isMesh && c.userData.w && !c.userData.alone) mine.push(c); look(c); } }); })(node);
    node.updateMatrixWorld(true); const back = new T.Matrix4().copy(node.matrixWorld).invert(), by = new Map(); mine.forEach(m => (by.get(m.material) || by.set(m.material, []).get(m.material)).push(m));
    by.forEach((list, mat) => {
      let nv = 0, ni = 0; list.forEach(m => { nv += m.geometry.attributes.position.count; ni += m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count; });
      const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), C = new Float32Array(nv * 3), G = new Float32Array(nv * 3), I = new Uint32Array(ni), v = new T.Vector3(), M = new T.Matrix4(), R = new T.Matrix3(), s = new T.Vector3(); let a = 0, b = 0, cast = false;
      list.forEach(m => {
        M.multiplyMatrices(back, m.matrixWorld); R.getNormalMatrix(M); s.setFromMatrixScale(M); const g = m.geometry, p = g.attributes.position, n = g.attributes.normal, c0 = g.attributes.color, d0 = g.attributes.dp, w = m.userData.w, flip = M.determinant() < 0; cast = cast || m.castShadow; let y0 = 0, H = 1; const grad = Array.isArray(w.color) && w.color[0] > 1 ? w.color.map(lin) : null, one = w.color === null || w.color === undefined ? [1, 1, 1] : grad ? null : tone(w.color), own = c0 && (w.color === null || w.color === undefined), off = [hash(w.seed, 1, 1) * 7, hash(w.seed, 2, 5) * 7, hash(w.seed, 3, 9) * 7];
        if (grad) { g.computeBoundingBox(); y0 = g.boundingBox.min.y; H = g.boundingBox.max.y - y0 || 1; }
        for (let i = 0; i < p.count; i++) { const o = (a + i) * 3, x = p.getX(i), y = p.getY(i), z = p.getZ(i); let c = one; if (own) c = [c0.getX(i), c0.getY(i), c0.getZ(i)]; else if (grad) { const t = (y - y0) / H; c = t > .5 ? [0, 1, 2].map(j => mix(grad[1][j], grad[0][j], (t - .5) * 2)) : [0, 1, 2].map(j => mix(grad[2][j], grad[1][j], t * 2)); }
          v.set(x, y, z); if (w.grain) { const q = w.grain(x, y, z); G[o] = q[0]; G[o + 1] = q[1]; G[o + 2] = q[2]; } else if (d0) { G[o] = d0.getX(i); G[o + 1] = d0.getY(i); G[o + 2] = d0.getZ(i); } else { G[o] = x * s.x + off[0]; G[o + 1] = y * s.y + off[1]; G[o + 2] = z * s.z + off[2]; }
          v.applyMatrix4(M); P[o] = v.x; P[o + 1] = v.y; P[o + 2] = v.z; v.set(n.getX(i), n.getY(i), n.getZ(i)); if (w.paint) c = w.paint([x, y, z], [v.x, v.y, v.z], c) || c; v.applyMatrix3(R).normalize(); N[o] = v.x; N[o + 1] = v.y; N[o + 2] = v.z; C[o] = c[0]; C[o + 1] = c[1]; C[o + 2] = c[2]; }
        const k = g.index ? g.index.count : p.count; for (let i = 0; i < k; i += 3) for (let j = 0; j < 3; j++) { const q = flip ? i + 2 - j : i + j; I[b + i + j] = a + (g.index ? g.index.array[q] : q); } a += p.count; b += k; m.parent.remove(m);
      });
      const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(P, 3)); g.setAttribute("normal", new T.BufferAttribute(N, 3)); g.setAttribute("color", new T.BufferAttribute(C, 3)); g.setAttribute("dp", new T.BufferAttribute(G, 3)); g.setIndex(new T.BufferAttribute(I, 1)); const m = new T.Mesh(g, mat); m.castShadow = cast; m.receiveShadow = true; m.userData = { own: true, line: false }; node.add(m);
    });
    next.forEach(fuse);
  }
  /* Something printed: a drawing on a flat (or bent) sheet. ``draw(pen, width, height)`` in pixels. */
  function print(g, w, h, draw, o = {}) {
    const c = document.createElement("canvas"), k = o.px || 420, e = Math.max(w, h); c.width = Math.round(w / e * k * (e > .5 ? 2 : 1)); c.height = Math.round(h / e * k * (e > .5 ? 2 : 1)); const x = c.getContext("2d"); draw(x, c.width, c.height);
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; let geo = new T.PlaneGeometry(w, h, o.nx || 1, o.ny || 1); if (o.bend) geo = warp(geo, o.bend); geo.setAttribute("dp", geo.attributes.position.clone()); const m = put(g, geo, material(o.mat || "paper", { map: t, clear: o.clear ? 1 : 0, ...(o.glow ? { glow: o.glow } : {}) }), null, o); m.castShadow = !o.clear; return m;
  }

  /* A soft stain laid on a skin (a blush, a shade): it fades towards its edge. ``at(x, y)`` gives the point of the skin. */
  function stain(g, at, color, rx, ry, o = {}) {
    const P = [], C = [], I = [], c = tone(color), n = 7, m = 28, a = o.a === undefined ? .7 : o.a, put1 = (x, y, al) => { const p = at(x, y); P.push(p[0], p[1], p[2]); C.push(c[0], c[1], c[2], al); }; put1(0, 0, a);
    for (let i = 1; i <= n; i++) for (let k = 0; k < m; k++) { const q = k / m * PI * 2, t = i / n; put1(Math.cos(q) * rx * t, Math.sin(q) * ry * t, a * Math.pow(1 - t * t, o.soft || 1.2)); const A = 1 + (i - 1) * m + k, B = 1 + (i - 1) * m + (k + 1) % m; i === 1 ? I.push(0, A, B) : I.push(A - m, A, B, A - m, B, B - m); }
    const q = new T.BufferGeometry(); q.setAttribute("position", new T.Float32BufferAttribute(P, 3)); q.setAttribute("color", new T.Float32BufferAttribute(C, 4)); q.setIndex(I); q.computeVertexNormals(); STAIN = STAIN || (() => { const s = new T.MeshStandardMaterial({ vertexColors: true, transparent: true, depthWrite: false, roughness: .6, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }); s.userData = { solo: true }; return s; })(); return put(g, q, STAIN, null, { ...o, shadow: false });
  }
  let STAIN = null;

  /* ---------- eyes and mouth ---------- */
  /* A face does not go from one look to another at once: the eyes close, change behind the lids and open again, and the mouth shrinks
     and comes out as the new one, all in an eighth of a second. ``clock()(t)``: seconds since the picture before, or -1 if it was not
     the one before; then the face is as its mood says, so that a photo does not catch it half way. */
  const clock = () => { let was = null; return t => { const d = was === null ? -1 : t - was; was = t; return d >= 0 && d <= .1 ? d : -1; }; };
  const near = (from, to, d, speed = 24) => (d < 0 || from === undefined ? to : to + (from - to) * Math.exp(-d * speed));
  /* ``s``: {k: what is seen, u: how open it is, from 0 to 1}. */
  const swap = (s, k, d) => { if (d < 0 || s.k === undefined) { s.k = k; s.u = 1; } else if (s.k !== k) { s.u -= d / .05; if (s.u <= 0) { s.k = k; s.u = 0; } } else s.u = Math.min(1, s.u + d / .08); return .2 + .8 * s.u * (2 - s.u); };
  /* Bright dark eyes without white, as the ones of a soft toy: for who has them drawn that way. ``z(x, y)``: the skin. */
  function beads(r, parent, z, o) {
    const a = { x: .15, y: 0, s: .07, tall: 1.35, iris: 0x7a4a1c, turn: .3, ...o }, set = [], J = (p, n, at) => { const j = new T.Group(); j.userData.joint = n; if (at) j.position.set(...at); p.add(j); return j; }, s = a.s;
    for (const d of [1, -1]) {
      const e = J(parent, "eye", [a.x * d, a.y, z(a.x, a.y)]), v = { d }; e.rotation.set(-a.y * .3, d * a.turn, 0); v.e = e; const open = v.open = J(e, "open"), look = v.look = J(open, "look");
      /* A dome that starts on the skin itself: nothing of it goes inwards. */
      const rest = z(a.x, a.y), back = new T.Euler(e.rotation.x, e.rotation.y, 0), un = new T.Quaternion().setFromEuler(back).invert(), dome = (x, y, h) => { const X = a.x * d + x * s, Y = a.y + y * s * a.tall, q = new T.Vector3(X, Y * .8, z(X, Y)).normalize(), k = s * (a.deep || .44) * h; return new T.Vector3(X + q.x * k - a.x * d, Y + q.y * k - a.y, z(X, Y) + q.z * k - rest).applyQuaternion(un); }, P = [], Cc = [], I = [], m = 40, n = 16;
      const tint = (x, y, l) => blend(0x0d0a1e, a.iris, smooth(-.1, -.66, y) * smooth(1, .82, l) * .95), v0 = dome(0, 0, 1); P.push(v0.x, v0.y, v0.z); Cc.push(...tint(0, 0, 0)); for (let i = 1; i <= n; i++) for (let k = 0; k < m; k++) { const g = k / m * PI * 2, l = Math.sin(i / n * PI / 2), x = Math.cos(g) * l, y = Math.sin(g) * l, w = dome(x, y, Math.sqrt(Math.max(0, 1 - l * l)) - (i === n ? .05 : 0)); P.push(w.x, w.y, w.z); Cc.push(...tint(x, y, l)); const A = 1 + (i - 1) * m + k, B = 1 + (i - 1) * m + (k + 1) % m; i === 1 ? I.push(0, A, B) : I.push(A - m, A, B, A - m, B, B - m); } put(look, geom(P, null, I, Cc), "eye", null);
      const spot = (x, y, l) => { const w = dome(x, y, Math.sqrt(1 - x * x - y * y)); put(look, sphere(16, 12), light(0xffffff, 1.3), null, { p: [w.x, w.y, w.z], s: [l * s, l * s * 1.15, s * .06], r: [-y * .5, x * .6, 0], shadow: false }); }; spot(.26, .4, .3); spot(-.26, -.34, .13);
      const arc = (n, k) => { const g = v[n] = J(e, n); put(g, tube([[-1.05, -.38 * k], [-.6, .2 * k], [0, .42 * k], [.6, .2 * k], [1.05, -.38 * k]].map(q => [q[0] * s, q[1] * s, s * .16 - Math.abs(q[0]) * s * .12]), t => s * (.1 + .13 * Math.sin(PI * t)), { rad: 12 }), "eye", 0x1a1430); g.visible = false; }; arc("up", 1); arc("down", -1);
      const star = v.star = J(e, "star"); put(star, cut(starPts(s * 2, .56), s * .3, s * .1), "satin", 0x2b1c4a, { p: [0, 0, s * .16] }); put(star, cut(starPts(s * 1.5, .5), s * .5, s * .13), "candy", 0xffd21e, { p: [0, 0, s * .3] }); /* the dark edge, because yellow on orange glass is not seen */ star.visible = false;
      const whirl = v.whirl = J(e, "whirl", [0, 0, s * .2]); put(whirl, tube([...Array(50)].map((_, i) => { const t = i / 49, q = t * PI * 4.6, l = s * (.08 + 1.05 * t); return [Math.cos(q) * l, Math.sin(q) * l * 1.1, 0]; }), s * .11, { rad: 8, seg: 80 }), "eye", 0x1a1430); whirl.visible = false;
      /* Brows only for who asks: they show in a fright, in a surprise and when she makes up her mind. */
      if (a.brow !== undefined) { const Y = a.y + s * a.tall * 1.62, b = v.brow = J(parent, "brow", [a.x * d, Y, z(a.x, Y) + s * .16]); b.rotation.set(-.22, d * a.turn, 0); put(b, tube([[-1, -.12, -.1], [-.4, .1, .05], [.4, .12, .05], [1, -.1, -.14]].map(q => q.map(k => k * s * .98)), t => s * (.1 + .13 * Math.sin(PI * clamp(t, .04, .96))), { rad: 10 }), "eye", a.brow); b.visible = false; } set.push(v);
    }
    const tick = clock(), now = {}; return { set, pose(mood, t, glance, gaze) { const d = tick(t), wide = { wow: [1.2, 1.3], fright: [1.02, 1.3] }[mood], b = (t + .7) % 3.9, shut = b < .16 && !wide ? Math.sin(b / .16 * PI) : 0, w = { celebrate: "star", eating: "up", cuddle: "up", asleep: "down", dizzy: "whirl" }[mood] || "open", [gx, gy] = gaze || [glance * .22, mood === "hungry" ? .25 : 0], lid = swap(now, w, d), q = { wow: [0, .42], fright: [-.5, .2], brave: [.42, -.16] }[mood];
      for (const [k, to, speed] of [["w", wide ? wide[0] : 1], ["h", wide ? wide[1] : mood === "tired" ? .55 : 1], ["x", gx, 32], ["y", gy, 32], ["brow", q ? 1 : 0], ...(q ? [["turn", q[0]], ["up", q[1]]] : [])]) now[k] = near(now[k], to, d, speed);
      set.forEach(v => { for (const k of ["open", "star", "up", "down", "whirl"]) { v[k].visible = k === now.k; v[k].scale.y = lid; } v.open.scale.set(now.w, now.h * lid * (1 - .9 * shut), 1); v.look.position.x = now.x * a.s; v.look.position.y = now.y * a.s; v.whirl.rotation.z = -t * 4 * v.d; if (v.brow) { v.brow.visible = now.brow > .06; v.brow.scale.setScalar(Math.max(.06, now.brow)); v.brow.rotation.z = (now.turn || 0) * v.d; v.brow.position.y = a.y + a.s * (a.tall * 1.62 + (now.up || 0)); } }); } };
  }
  /* The mouth, laid on the skin ``z(x, y)``: a smile, an open one with its tongue, a sad one and, with ``more``, a round «oh» and
     the wavy one of a fright. */
  function mouth(r, parent, z, o = {}) {
    const a = { y: -.15, w: .09, ink: 0x2a1a35, open: 1, ...o }, w = a.w, J = n => { const j = new T.Group(); j.userData.joint = "mouth-" + n; parent.add(j); return j; }, on = (x, y, up = .004) => [x, a.y + y, z(x, a.y + y) + up], M = { smile: J("smile"), open: J("open"), sad: J("sad"), angry: J("angry") };
    const line = (g, f, th) => put(g, tube([...Array(13)].map((_, i) => { const t = i / 6 - 1; return on(t * w, f(t)); }), t => th * (.45 + .75 * Math.sin(PI * t)), { rad: 10 }), a.mat || "eye", a.ink); const th = a.th || w * .13;
    line(M.smile, t => w * .55 * (t * t - .7), th); for (const d of [-1, 1]) put(M.smile, tube([on(d * w * 1.02, w * .05), on(d * w * 1.1, w * .17), on(d * w * 1.06, w * .3)], [th * .55, th * .3], { rad: 8 }), a.mat || "eye", a.ink); line(M.sad, t => w * .5 * (.35 - t * t), th); line(M.angry, t => w * .3 * (.35 - t * t) + w * .05 * Math.sin(t * 14), th);
    /* Open: a rounded D, dark inside, with teeth and tongue. */
    const D = (s, e) => { const P = [], n = 28; for (let i = 0; i <= n; i++) { const t = i / n * 2 - 1; P.push([t * w * s, w * .22 * s - w * .1 * s * (1 - t * t)]); } for (let i = 1; i < n; i++) { const q = i / n * PI; P.push([Math.cos(q) * w * s, w * .22 * s - Math.sin(q) * w * 1.12 * s]); } return P; };
    const slab = (P, up, col, mat, f, to = M.open) => { const S = new T.Shape(P.map(p => new T.Vector2(p[0], p[1]))), g = new T.ShapeGeometry(S, 1); let q = g.toNonIndexed(); for (let i = 0; i < 2; i++) q = split(q); const p = q.attributes.position; for (let i = 0; i < p.count; i++) { const v = on(p.getX(i), p.getY(i), up); p.setXYZ(i, v[0], v[1], v[2]); } q = crease(q, 80); return put(to, q, mat, col, { paint: f, shadow: false }); };
    if (a.more) {
      const oh = M.oh = J("oh"), R = (x, y, dy = 0) => [...Array(40)].map((_, i) => [Math.cos(i * PI / 20) * w * x, Math.sin(i * PI / 20) * w * y + w * dy]); slab(R(.56, .8), .002, 0x5a0f1f, "satin", (p, n, c) => blend(0x3a0714, 0x8c1b30, smooth(a.y + w * .3, a.y - w * .8, p[1])), oh); put(oh, tube(R(.58, .82).map(p => on(p[0], p[1], .003)), th * .85, { closed: true, rad: 8, seg: 80 }), a.mat || "eye", a.ink); put(oh, sphere(24, 16), "candy", 0xff6f86, { p: on(0, -w * .42, -w * .1), s: [w * .34, w * .26, w * .2], shadow: false });
      M.wavy = J("wavy"); put(M.wavy, tube([...Array(49)].map((_, i) => { const t = i / 24 - 1; return on(t * w * 1.25, w * .24 * Math.sin((t + 1) * PI * 2)); }), t => th * (.75 + .4 * Math.sin(PI * t)), { rad: 10, seg: 110 }), a.mat || "eye", a.ink);
    }
    slab(D(1.0), .002, 0x5a0f1f, "satin", (p, n, c) => { const k = smooth(a.y + w * .2, a.y - w * .8, p[1]); return blend(0x3a0714, 0x8c1b30, k); }); put(M.open, tube(D(1.02).map(p => on(p[0], p[1], .003)), th * .8, { closed: true, rad: 8, seg: 90 }), a.mat || "eye", a.ink);
    put(M.open, sphere(24, 16), "candy", 0xff6f86, { p: on(0, -w * .56, -w * .1), s: [w * .5, w * .3, w * .2], shadow: false }); put(M.open, sphere(24, 16), "eye", 0xffffff, { p: on(0, w * .1, -w * .02), s: [w * .62, w * .1, w * .1], shadow: false });
    const MOOD = { happy: "smile", celebrate: "open", eating: "open", asleep: "smile", tired: "sad", hungry: "sad", dizzy: "sad", cuddle: "smile", angry: "angry", fright: a.more ? "wavy" : "open", wow: a.more ? "oh" : "open", brave: "smile", laugh: "open", ...(a.calm ? { happy: a.calm } : 0) }; const tick = clock(), now = {}; return { M, pose(m, t) { const s = swap(now, MOOD[m] || "smile", tick(t)); for (const k in M) { M[k].visible = k === now.k; M[k].scale.y = s; M[k].position.y = a.y * (1 - s); } } };
  }
  /* Cuts each triangle in four, so that a flat piece can bend. */
  function split(g) { const p = g.attributes.position.array, o = []; for (let i = 0; i < p.length; i += 9) { const v = [0, 3, 6].map(k => [p[i + k], p[i + k + 1], p[i + k + 2]]), m = [[0, 1], [1, 2], [2, 0]].map(([a, b]) => v[a].map((q, j) => (q + v[b][j]) / 2)); for (const t of [[v[0], m[0], m[2]], [m[0], v[1], m[1]], [m[2], m[1], v[2]], [m[0], m[1], m[2]]]) t.forEach(q => o.push(...q)); } const r = new T.BufferGeometry(); r.setAttribute("position", new T.Float32BufferAttribute(o, 3)); return r; }
  /* Hands them to the kit as its face, so that moods and movements find it. A movement may also say, moment by moment, what it feels
     and where it looks: ``r.feel = "wow"; r.gaze = [.3, 0]`` (in eyes); they last one picture. */
  function face(r, ...parts) { const f = r.face = { node: r.root, eyes: [], mouths: {}, moods: ["happy", "celebrate", "eating", "asleep", "tired", "hungry", "dizzy", "cuddle"], mood: "", set(m) { this.mood = m; }, pose(t, g) { parts.forEach(p => p.pose(r.feel || this.mood, t, g, r.gaze)); r.feel = r.gaze = null; } }; f.set("happy"); return f; }
  /* Eyes of somebody alive: ball, iris with its fibres, pupil, wet shine and lids that close. ``at``: ``[x, y, z]`` of the
     right one (x > 0), ``dir`` where it looks out, ``s`` its radius. */
  function eyes(r, parent, o) {
    const a = { s: .12, flat: .62, tall: 1.15, iris: 0x6b3f1d, lid: 0x63d184, lidMat: "skin", gap: 0, brow: null, browMat: "satin", size: .66, white: 0xffffff, ...o }, set = [], J = (p, n, at) => { const j = new T.Group(); j.userData.joint = n; if (at) j.position.set(...at); p.add(j); return j; };
    for (const d of [1, -1]) {
      const e = J(parent, "eye", [a.at[0] * d, a.at[1], a.at[2]]), s = a.s, v = { d, e }; e.quaternion.copy(toward([0, 0, 1], [a.dir[0] * d, a.dir[1], a.dir[2]])); if (a.tilt) e.rotateZ(a.tilt * d);
      const globe = J(e, "globe"); ball(globe, "eye", a.white, [0, 0, 0], [s, s * a.tall, s * a.flat], { paint: (p, n, c) => { const q = Math.max(0, p[1]); return [c[0] * (1 - .22 * q * q), c[1] * (1 - .2 * q * q), c[2] * (1 - .12 * q * q)]; } });
      const look = v.look = J(globe, "look"), R = s * a.size, bulge = (u, w) => a.flat * Math.sqrt(Math.max(0, 1 - Math.min(.98, (u * u + w * w / (a.tall * a.tall)) / (s * s)))) * s, disc = (rad, up, n, f) => { const P = [0, 0, bulge(0, 0) + up], C = [...f(0, 0)], I = [], m = 48; for (let i = 1; i <= n; i++) for (let k = 0; k < m; k++) { const q = k / m * PI * 2, l = rad * i / n, x = Math.cos(q) * l, y = Math.sin(q) * l * a.tall * .96; P.push(x, y, bulge(x, y) + up * (1 - Math.pow(i / n, 6) * .7)); C.push(...f(i / n, q)); const A = 1 + (i - 1) * m + k, B = 1 + (i - 1) * m + (k + 1) % m; if (i === 1) I.push(0, A, B); else { const c = A - m, e2 = B - m; I.push(c, A, B, c, B, e2); } } return geom(P, null, I, C); };
      const dark = blend(a.iris, 0x050308, .72), mid = lin(a.iris), lite = blend(a.iris, 0xfff2c8, .42);
      put(look, disc(R, s * .035, 14, (t, q) => { const f = .5 + .5 * Math.sin(q * 23 + 3 * Math.sin(q * 7)), low = .5 - .5 * Math.sin(q); if (t > .88) return [0, 1, 2].map(i => mix(mid[i], dark[i], smooth(.88, .97, t))); if (t < .56) return lin(0x07060d); const k = smooth(.56, .62, t); return [0, 1, 2].map(i => mix(lin(0x07060d)[i], mix(mid[i], lite[i], (.25 + .75 * low) * (.55 + .45 * f) * smooth(.95, .62, t)), k)); }), "eye", null);
      const spot = (x, y, l) => put(look, sphere(16, 12), light(0xffffff, 1.35), null, { p: [x, y, bulge(x, y) + s * .045], s: [l, l * 1.12, s * .02], shadow: false }); spot(-.26 * s, .34 * s, .19 * s); spot(.27 * s, -.27 * s, .085 * s);
      /* The lids: two caps of a slightly bigger ball that turn on its axis. */
      if (a.lid !== null) for (const [n, y] of [["up", 1], ["low", -1]]) { const j = v[n] = J(e, "lid-" + n), g = new T.SphereGeometry(1, 30, 12, 0, PI * 2, 0, PI / 2); put(j, g, a.lidMat, a.lid, { s: [s * 1.055, s * a.tall * 1.055 * y, s * a.flat * 1.13], shadow: false }); put(j, tube([...Array(13)].map((_, i) => { const q = PI * i / 12; return [Math.cos(q) * s * 1.055, 0, Math.sin(q) * s * a.flat * 1.13]; }), s * .04, { rad: 8 }), a.lidMat, a.line || a.lid, { shadow: false }); }
      if (a.brow !== null) { const b = v.brow = J(e, "brow", [0, s * a.tall * 1.42, s * a.flat * .55]); put(b, tube([[-.72 * s * d, -.08 * s, 0], [-.1 * s * d, .1 * s, .06 * s], [.7 * s * d, -.1 * s, -.05 * s]], t => s * (.07 + .13 * Math.sin(PI * clamp(t * .9 + .08, 0, 1))), { rad: 12, flat: .8 }), a.browMat, a.brow); }
      const star = v.star = J(e, "star"); put(star, cut(starPts(s * .8, .5), s * .22, s * .06), "candy", 0xffc21f, { p: [0, 0, s * a.flat + s * .05] }); star.visible = false;
      const whirl = v.whirl = J(e, "whirl"); put(whirl, tube([...Array(50)].map((_, i) => { const t = i / 49, q = t * PI * 5, l = s * (.06 + .72 * t), x = Math.cos(q) * l, y = Math.sin(q) * l * a.tall * .95; return [x, y, bulge(x, y) + s * .05]; }), s * .06, { rad: 8, seg: 90 }), "eye", 0x1d1836); whirl.visible = false; set.push(v);
    }
    const tick = clock(), now = {}; return { set, o: a, pose(mood, t, glance) {
      const d = tick(t);
      const blink = (t + .7) % 3.9, shut = blink < .16 ? Math.sin(blink / .16 * PI) : 0, open = { happy: [.12, .04], hungry: [.2, 0], tired: [.52, .1], asleep: [1, 1], eating: [1, 1], cuddle: [1, 1], celebrate: [0, 0], dizzy: [0, 0], angry: [.34, .12], fright: [-.2, -.2] }[mood] || [.12, .04];
      const B = [mood === "angry" ? .42 : mood === "hungry" || mood === "tired" || mood === "dizzy" ? -.3 : a.browTilt || 0, mood === "celebrate" ? 1.66 : mood === "angry" ? 1.2 : 1.42 + (a.browUp || 0)]; for (const [k, to] of [["up", open[0]], ["low", open[1]], ["turn", B[0]], ["brow", B[1]], ["star", mood === "celebrate" ? 1 : 0], ["whirl", mood === "dizzy" ? 1 : 0]]) now[k] = near(now[k], to, d, 20);
      set.forEach(v => { const u = clamp(Math.max(now.up, shut), 0, 1), w = clamp(Math.max(now.low, shut * .25), 0, 1), total = Math.min(1, u); if (v.up) { v.up.rotation.x = mix(-1.02, .42, total); v.low.rotation.x = mix(1.12, .42, w); v.up.rotation.z = mood === "angry" ? -.3 * v.d * -1 : 0; } v.look.position.x = glance * a.s * .16; v.look.position.y = mood === "hungry" ? a.s * .14 : 0; v.look.visible = now.star < .5 && now.whirl < .5 && now.up < .97; for (const k of ["star", "whirl"]) { v[k].visible = now[k] > .06; v[k].scale.setScalar(Math.max(.06, now[k])); } v.whirl.rotation.z = -t * 4 * v.d; if (v.brow) { v.brow.rotation.z = now.turn * v.d; v.brow.position.y = a.s * a.tall * now.brow; } });
    } };
  }
  const starPts = (s, k = .5, n = 5) => [...Array(n * 2)].map((_, i) => { const a = i * PI / n, l = i % 2 ? s * k : s; return [Math.sin(a) * l, Math.cos(a) * l, i % 2 ? s * .06 : s * .16]; });

  /* ---------- the model ---------- */
  function define(id, d) { const build = d.build; K.define(id, { ...(d.kind === "thing" && !d.floats ? { idle() {} } : {}), ...d, build(k, o) { seed = [...id].reduce((s, c) => (s * 31 + c.charCodeAt(0)) % 99991, 7); const r = build(W, o), mine = new Set(Object.values(r.joints)); fuse(r.root); (function walk(n) { if (n.userData.guest) return; if (n.userData.joint && !mine.has(n) && r.keep !== false && n.userData.name) r.joints[n.userData.name] = n; n.children.forEach(walk); })(r.root); return r; }, tick(r, t, m) { if (r.face && r.face.pose) r.face.pose(t, m.glance(t)); if (r.guests) r.guests.forEach(q => q.tick(t)); if (d.tick) d.tick(r, t, m); } }); }
  /* Another whole model inside this one, alive: a sticker with the real hen, a world with its Chispa. */
  const guest = (r, g, id, o = {}) => { const m = K.make(id, o), q = new T.Group(); q.userData.guest = true; q.add(m.root); q.position.set(...(o.p || [0, 0, 0])); q.rotation.set(...(o.r || [0, 0, 0])); q.scale.setScalar(o.k || 1); g.add(q); if (o.mood) m.setMood(o.mood); (r.guests = r.guests || []).push(m); m.tick(.4); return m; };

  const W = Object.create(K); Object.assign(W, { K, T, PI, lin, blend, tone, mix, clamp, smooth, rng, noise, hash, material, glassy: glass, light, geom, crease, fillet, lathe, tube, rbox, shape, cut, sphere, warp, blade, clay, put, ball, rod, many, fuse, print, stain, split, eyes, beads, mouth, face, starPts, toward, define, guest, poly, pillow, U, FINE });
  shared.taller = W;
})();
