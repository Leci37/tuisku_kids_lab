/* The studio (``m3d.estudio``), born in Bancada: what makes the pieces look made of something.

   - One material for everything, physical: how rough, how much metal, how much varnish, and its grain (brushed metal, wood,
     leather, paper, velvet, marble, wax, engine turning), all drawn by the graphics card. ``MATS`` is the list.
   - The light of a photo studio: a big window, a strip and a floor, reflected on what shines. They stay still while the
     piece turns, as when one turns it in the hand.
   - Shapes with round edges (``lathe``, ``rbox``, ``plate``, ``trim``, ``tube``...): an edge without a radius never shines.
   - ``model({...})``: the definition of a model whose pieces go through here. All the pieces of a joint become one mesh, and
     each point keeps how much the others cover it.

   The base of three.js and its rig are those of ``kit.js``, which is not touched. */
(function () {
  "use strict";
  if (!window.m3d) return;
  const K = window.m3d, T = K.T, PI = Math.PI, S = {}, clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- what things are made of ----------
     rough, metal, coat (varnish), grain | size of the grain, relief, stain, extra | coat rough, own light, velvet, wax */
  /* A grain is two noises, one over the other: [which pattern, how much it stretches along y, how much finer the second one is,
     its weight, 1 if they make folds instead of bumps]. Patterns: 1 the point itself, 2 round the axis y, 3 round z (rays);
     drawn with a rule: 4 cloth, 5 engine turning, 6 little pyramids; 7 wood; 8 marble. */
  const G = { none: [0, 1, 1, 0, 0], brushed: [1, .025, 2.3, .5, 0], turned: [2, 1, 2.4, .5, 0], wood: [7, .03, 2.1, .4, 0], leather: [1, 1, .47, .9, 1], paper: [1, 1, 3.1, .7, 0], cloth: [4, 1, 1, 0, 0], marble: [8, 1, 1, 0, 0], hammered: [1, 1, 1, 0, 1], wobble: [1, 1, 2.1, .4, 0], rose: [5, 1, 1, 0, 0], hatch: [6, 1, 1, 0, 0], stone: [1, 1, 2.7, .6, 0], sunray: [3, 1, 2.7, .6, 0], frost: [1, 1, 2.2, .5, 0], velvet: [1, 1, .31, 1.5, 0] };
  /* The list goes to the graphics card as a small picture: a row for each material, four numbers in each of its four points. */
  const MATS = {}, LIST = [], MOST = 128, ROWS = new Uint16Array(MOST * 16), TABLE = new T.DataTexture(ROWS, 4, MOST, T.RGBAFormat, T.HalfFloatType); TABLE.minFilter = TABLE.magFilter = T.NearestFilter; TABLE.needsUpdate = true;
  function mat(name, q) {
    const m = { rough: .5, metal: 0, coat: 0, grain: "none", size: 20, relief: 0, stain: 0, extra: 0, coatRough: .06, glow: 0, velvet: 0, wax: 0, ...q }; let i = LIST.indexOf(name); if (i < 0) i = LIST.push(name) - 1;
    MATS[name] = m; const g = G[m.grain]; [m.rough, m.metal, m.coat, g[0], m.size, m.relief, m.stain, m.extra, m.coatRough, m.glow, m.velvet, m.wax, g[1], g[2], g[3], g[4]].forEach((v, k) => { ROWS[i * 16 + k] = T.DataUtils.toHalfFloat(v); }); TABLE.needsUpdate = true; return name;
  }
  mat("satin", { rough: .42, coat: .25, coatRough: .25 }); mat("matt", { rough: .85 }); mat("enamel", { rough: .3, coat: 1, coatRough: .05, grain: "wobble", size: 5, relief: .0009 }); mat("plastic", { rough: .38, coat: .55, coatRough: .16 });
  mat("gold", { rough: .2, metal: 1, grain: "wobble", size: 9, relief: .0009 }); mat("goldbrushed", { rough: .34, metal: 1, grain: "brushed", size: 420, relief: .00016, stain: .05 }); mat("goldturned", { rough: .3, metal: 1, grain: "turned", size: 360, relief: .00016, stain: .04 }); mat("goldfrost", { rough: .46, metal: 1, grain: "frost", size: 520, relief: .0002, stain: .05 }); mat("goldray", { rough: .3, metal: 1, grain: "sunray", size: 70, relief: .0006, stain: .07 }); mat("hammered", { rough: .22, metal: 1, grain: "hammered", size: 26, relief: .006 });
  mat("steel", { rough: .24, metal: 1, grain: "wobble", size: 8, relief: .0008 }); mat("steelbrushed", { rough: .36, metal: 1, grain: "brushed", size: 420, relief: .00016, stain: .05 }); mat("steelturned", { rough: .3, metal: 1, grain: "turned", size: 360, relief: .00016, stain: .04 }); mat("steelfrost", { rough: .48, metal: 1, grain: "frost", size: 520, relief: .0002, stain: .05 }); mat("steelray", { rough: .32, metal: 1, grain: "sunray", size: 70, relief: .0006, stain: .07 });
  mat("wood", { rough: .46, coat: .5, coatRough: .2, grain: "wood", size: 118, relief: .0012, stain: 1 }); mat("darkwood", { rough: .4, coat: .8, coatRough: .12, grain: "wood", size: 90, relief: .0008, stain: .8 }); mat("leather", { rough: .56, coat: .3, coatRough: .34, grain: "leather", size: 95, relief: .0013, stain: .2 }); mat("smoothleather", { rough: .44, coat: .4, coatRough: .26, grain: "leather", size: 170, relief: .00035, stain: .08 });
  mat("paper", { rough: .9, grain: "paper", size: 110, relief: .0005, stain: .05 }); mat("card", { rough: .78, grain: "paper", size: 70, relief: .0007, stain: .06 }); mat("cloth", { rough: .95, grain: "cloth", size: 420, relief: .0006, stain: .1, velvet: .25 }); mat("velvet", { rough: 1, grain: "velvet", size: 60, relief: .0008, stain: .2, velvet: 1 });
  mat("marble", { rough: .2, coat: .6, coatRough: .08, grain: "marble", size: 3.2, stain: 1 }); mat("plaster", { rough: .9, grain: "stone", size: 36, relief: .0016, stain: .06 }); mat("stone", { rough: .62, grain: "stone", size: 60, relief: .0006, stain: .1 });
  mat("wax", { rough: .36, coat: .55, coatRough: .2, grain: "wobble", size: 13, relief: .0032, wax: 1 }); mat("rose", { rough: .3, metal: .75, coat: 1, coatRough: .05, grain: "rose", size: 36, relief: .003, stain: .35 }); mat("hatch", { rough: .32, metal: .7, coat: 1, coatRough: .06, grain: "hatch", size: 70, relief: .004, stain: .3 });
  mat("gem", { rough: .08, metal: .25, coat: 1, coatRough: .04, glow: .22 }); mat("light", { rough: .6, glow: 1 }); mat("liquid", { rough: .08, coat: 1, coatRough: .04 }); mat("rubber", { rough: .72, grain: "stone", size: 260, relief: .0002 }); mat("ink", { rough: .6, coat: .15, coatRough: .4 }); mat("letter", { rough: .42, coat: .35, coatRough: .3 });

  /* ---------- the material ---------- */
  const HEAD = `
    varying vec3 vLoc;varying vec4 vA,vB,vC;varying float vAo;
    #ifdef STAMP
      varying vec2 vStamp;uniform sampler2D stampMap,stampRelief;uniform vec4 stamp;
    #endif
    uniform sampler2D dust;varying vec4 vD;
    /* noise in space out of a small picture: one look for each */
    float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);vec2 g=texture2D(dust,(i.xy+vec2(37.,17.)*i.z+f.xy+.5)/256.).xy;return mix(g.x,g.y,f.z);}
    float ridge(vec3 p){return 1.-abs(ns(p));}
    /* the height of the grain at a point, from -1 to 1 */
    float grain(vec3 p,float k,float f){
      float h=0.;vec3 q;
      if(k>3.5&&k<4.5){q=sin(p*f);h=(q.x*q.y+q.y*q.z+q.z*q.x)*.6;}
      else if(k>4.5&&k<5.5)h=sin(atan(p.y,p.x)*f+sin(length(p.xy)*62.)*2.4);
      else if(k>5.5&&k<6.5){q.xy=abs(fract(vec2(p.x+p.y,p.x-p.y)*f*.16)-.5);h=1.-4.*max(q.x,q.y);}
      else{q=k>1.5&&k<2.5?vec3(length(p.xz),p.y,.0137):k>2.5&&k<3.5?vec3(normalize(p.xy+1e-5),.0137):p;q*=vec3(f,f*vD.x,f);
      float a=ns(q),b=ns(q*vD.y+5.3);if(vD.w>.5){a=1.-abs(a);b=1.-abs(b);a=a*a-.5;b=b*b-.5;}h=a*.7+b*vD.z;}return h;}
    /* The studio: its window, its strip and its floor. d is where one looks, with the camera always in front; k, how much metal: varnish and enamel do not see the front light, or dark colours would go grey. */
    float pane(vec3 d,vec3 c,vec3 u,vec3 v,vec2 h,float b){float z=dot(d,c);if(z<=.02)return 0.;vec2 p=vec2(dot(d,u),dot(d,v))/z,q=smoothstep(-h-b,-h+b,p)-smoothstep(h-b,h+b,p);return q.x*q.y*smoothstep(.02,.2,z);}
    vec3 studio(vec3 d,float r,float k){
      float s=.05+r*.95,b=.03+r*1.05;
      vec3 c=mix(vec3(.17,.14,.14),vec3(.92,.88,.90),smoothstep(-.9-r*.5,-.22+s*.3,d.y));
      c=mix(c,vec3(1.08,1.12,1.2),smoothstep(-.05-s*.5,.14+s,d.y));c*=1.-.5*smoothstep(.4-s*.4,.95+s*.3,d.y);{float e=(abs(d.x)-.8)/(.1+s*.35);c*=1.-.5*exp(-e*e)*(1.-r*.6);}
      c*=.42+.58*k;c+=vec3(.72,.69,.64)*k*pane(d,vec3(0.,.0,1.),vec3(1.,0.,0.),vec3(0.,1.,0.),vec2(.55,.36),b+.1);
      c+=vec3(4.1,3.95,3.7)*pane(d,vec3(-.486,.62,.616),vec3(.785,0.,.619),vec3(-.384,.785,.487),vec2(.42,.3),b);
      c+=vec3(1.9,2.05,2.4)*pane(d,vec3(.861,.22,.459),vec3(-.47,0.,.883),vec3(-.194,.975,-.104),vec2(.11,.95),b);
      c+=vec3(1.7,1.8,2.1)*pane(d,vec3(.28,.5,-.82),vec3(-.946,0.,-.323),vec3(.162,.866,.473),vec2(.9,.16),b);
      return c;}
    vec3 dome(vec3 n){return mix(vec3(.30,.27,.30),vec3(.80,.84,.94),smoothstep(-1.,1.,n.y))+vec3(.34,.325,.30)*pow(max(dot(n,vec3(-.486,.62,.616)),0.),1.5)+vec3(.09,.1,.13)*max(dot(n,vec3(.861,.22,.459)),0.);}
    /* Bright without burning: it keeps the colour (Khronos PBR neutral). */
    vec3 tone(vec3 c){float x=min(c.r,min(c.g,c.b)),o=x<.08?x-6.25*x*x:.04;c-=o;float p=max(c.r,max(c.g,c.b));if(p<.76)return c;float n=1.-.0576/(p-.52);c*=n/p;return mix(vec3(n),c,1./(.15*(p-n)+1.));}
    vec3 tilt(vec3 pos,vec3 n,vec2 dh,float side){vec3 x=dFdx(pos),y=dFdy(pos),a=cross(y,n),b=cross(n,x);float det=dot(x,a)*side;vec3 g=sign(det)*(dh.x*a+dh.y*b);return normalize(abs(det)*n-g);}`;
  /* What the grain and the picture do to the point, before the light. */
  const POINT = `
    float gk=vA.w,gf=vB.x;vec3 lx=dFdx(vLoc),ly=dFdy(vLoc);float calm=1.-smoothstep(.25,.9,max(length(lx),length(ly))*gf*(gk>5.5&&gk<6.5?.35:gk>2.5&&gk<3.5||gk>4.5&&gk<5.5?.12:1.));
    roughnessFactor=vA.x;metalnessFactor=vA.y;float coatOf=vA.z,coatRough=vC.x;
    #ifdef STAMP
      vec4 pic=texture2D(stampMap,vStamp),mark=texture2D(stampRelief,vStamp);diffuseColor.rgb*=pow(pic.rgb,vec3(2.2));metalnessFactor=mark.g;roughnessFactor=mark.b;
      {vec2 ux=dFdx(vStamp),uy=dFdy(vStamp);vec2 dh=vec2(texture2D(stampRelief,vStamp+ux).r-mark.r,texture2D(stampRelief,vStamp+uy).r-mark.r)*stamp.x;normal=tilt(-vViewPosition,normal,dh,faceDirection);}
    #endif
    if(gk>.5){
      float h0=grain(vLoc,gk,gf);
      if(vB.y>0.&&calm>.01){vec2 dh=vec2(grain(vLoc+lx,gk,gf)-h0,grain(vLoc+ly,gk,gf)-h0)*vB.y*calm;normal=tilt(-vViewPosition,normal,dh,faceDirection);}
      if(gk>6.5&&gk<7.5){gf*=.145;vec3 q=vLoc*vec3(1.,.09,1.);float w=ns(q*gf*.55)*1.3+ns(q*gf*1.7)*.35,ring=.5+.5*sin((vLoc.x*1.1+vLoc.z*.7)*gf*2.4+w*5.);ring=smoothstep(.1,.95,ring);float fine=h0*calm;
        diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.46,.36,.30),vec3(1.12,1.06,1.),ring)*(1.+.16*fine),vB.z);roughnessFactor+=.12*(1.-ring);}
      else if(gk>7.5){vec3 q=vLoc*gf;vec3 w=q+1.4*vec3(ns(q*.8),ns(q*.8+9.),ns(q*.8+17.));float v=pow(ridge(w*1.1),9.),t=pow(ridge(w*2.6+4.),12.)*.55,m=ns(w*.6)*.5+.5;
        diffuseColor.rgb*=mix(vec3(1.),mix(vec3(1.),vec3(.52,.53,.60),clamp(v+t,0.,1.))*mix(.90,1.03,m),vB.z);}
      else diffuseColor.rgb*=1.+vB.z*(h0*calm*.6+ns(vLoc*gf*.13)*.4);
    }
    float cover=clamp(vAo,0.,1.);`;
  let DUST = null;
  function dust() {
    if (DUST) return DUST; const n = 256, v = new Float32Array(n * n), H = T.DataUtils.toHalfFloat, d = new Uint16Array(n * n * 4); let s = 7; for (let i = 0; i < n * n; i++) { s = (s * 16807) % 2147483647; v[i] = s / 1073741823.5 - 1; }
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (y * n + x) * 4; d[i] = H(v[y * n + x]); d[i + 1] = H(v[((y + 17) & 255) * n + ((x + 37) & 255)]); d[i + 2] = 0; d[i + 3] = H(1); }
    DUST = new T.DataTexture(d, n, n, T.RGBAFormat, T.HalfFloatType); DUST.wrapS = DUST.wrapT = T.RepeatWrapping; DUST.minFilter = DUST.magFilter = T.LinearFilter; DUST.needsUpdate = true; return DUST;
  }
  function material(o = {}) {
    const m = new T.MeshPhysicalMaterial({ vertexColors: true, clearcoat: 1, roughness: .5, metalness: 0, side: o.side || T.FrontSide, transparent: !!o.glass, depthWrite: !o.glass, opacity: o.glass || 1 }); m.defines = { ...m.defines, ...(o.map ? { STAMP: 1 } : {}), ...(o.glass ? { SEETHROUGH: 1 } : {}) };
    m.userData.uni = { table: { value: TABLE }, dust: { value: dust() }, stampMap: { value: o.map || null }, stampRelief: { value: o.relief || null }, stamp: { value: new T.Vector4(o.depth === undefined ? .012 : o.depth, o.foil || 0, o.tiles || 0, 0) } };
    if (o.color !== undefined) m.color.set(o.color);
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, m.userData.uni);
      s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>
        attribute vec3 loc;attribute float mat;attribute float shade;uniform sampler2D table;varying vec3 vLoc;varying vec4 vA,vB,vC,vD;varying float vAo;
        #ifdef STAMP
          attribute vec2 stampUv;varying vec2 vStamp;
        #endif`)
        .replace("#include <color_vertex>", `#include <color_vertex>
        vColor=pow(vColor,vec3(2.2));float mi=(floor(mat+.5)+.5)/${MOST}.;vA=texture2D(table,vec2(.125,mi));vB=texture2D(table,vec2(.375,mi));vC=texture2D(table,vec2(.625,mi));vD=texture2D(table,vec2(.875,mi));vLoc=loc;vAo=shade;
        #ifdef STAMP
          vStamp=stampUv;
        #endif`);
      s.fragmentShader = s.fragmentShader.replace("#include <clearcoat_pars_fragment>", "#include <clearcoat_pars_fragment>" + HEAD)
        .replace("#include <normal_fragment_maps>", POINT)
        .replace("#include <clearcoat_normal_fragment_maps>", "clearcoatNormal=normalize(mix(geometryNormal,normal,smoothstep(.1,.3,coatRough)*.75));")
        .replace("#include <lights_physical_fragment>", `#include <lights_physical_fragment>
          material.clearcoat=coatOf;material.clearcoatRoughness=clamp(coatRough+geometryRoughness,.0525,1.);`)
        .replace("#include <lights_fragment_maps>", `
          /* the key light is the one of the kit, brighter; the rest of the light is the studio */
          reflectedLight.directDiffuse*=3.1*mix(1.,cover,.35);reflectedLight.directSpecular*=1.5*cover;
          vec3 front=normalize(vec3(viewMatrix[0][2],0.,viewMatrix[2][2])),side=vec3(front.z,0.,-front.x),wn=inverseTransformDirection(normal,viewMatrix),wv=inverseTransformDirection(geometry.viewDir,viewMatrix),wc=inverseTransformDirection(clearcoatNormal,viewMatrix);
          mat3 room=mat3(side.x,0.,front.x,0.,1.,0.,side.z,0.,front.z);
          vec3 away=room*reflect(-wv,wn),gloss=room*reflect(-wv,wc);float nv=clamp(dot(wn,wv),0.,1.);
          vec3 own=diffuseColor.rgb/max(max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)),.01);
          float hide=mix(1.,cover,.55+.45*material.specularRoughness);hide*=hide;
          irradiance=dome(room*wn)*PI*mix(vec3(cover),vec3(1.),.12*diffuseColor.rgb);
          radiance+=studio(normalize(mix(away,room*wn,material.specularRoughness*material.specularRoughness*.6)),material.specularRoughness,metalnessFactor)*hide;
          /* metal sees itself in its dark parts: gold goes to orange there, not to green */
          {float lum=max(radiance.r,radiance.g);radiance*=mix(vec3(1.),mix(pow(own,vec3(.42))*.84,vec3(1.24),smoothstep(.4,1.7,lum)),metalnessFactor);}
          clearcoatRadiance+=studio(gloss,material.clearcoatRoughness,0.)*hide;
          #ifdef STAMP
            /* the foil: colours that run along the card when it turns */
            if(stamp.y>0.){vec2 cell=floor(vStamp*vec2(1.,1.4)*stamp.z);float jitter=stamp.z>0.?ns(vec3(cell*1.37,3.5))*.5:0.;float q=(away.x*1.1+away.y*.8)*1.5+vStamp.x*1.1+vStamp.y*.55+jitter;vec3 bow=.5+.5*cos(6.2832*(q+vec3(0.,.33,.67)));float band=exp(-pow(fract(q*.5)-.5,2.)*18.);radiance=mix(radiance,radiance*(.4+1.9*bow)+bow*band*.75,stamp.y*metalnessFactor);}
          #endif`)
        .replace("#include <aomap_fragment>", `
          /* velvet shines on its edges, and wax lets some light through */
          reflectedLight.indirectDiffuse+=diffuseColor.rgb*(1.-metalnessFactor)*vC.z*(pow(1.-nv,2.5)*1.5+.05)*cover+diffuseColor.rgb*vC.w*(.16+.3*pow(1.-nv,2.))*mix(cover,1.,.5);
          totalEmissiveRadiance+=diffuseColor.rgb*vC.y;`)
        .replace("#include <encodings_fragment>", `
          #ifdef SEETHROUGH
            float shine=dot(reflectedLight.directSpecular+reflectedLight.indirectSpecular,vec3(.33));gl_FragColor.a=clamp(opacity+shine*.75+.45*pow(1.-nv,3.),0.,1.);
          #endif
          gl_FragColor.rgb=pow(tone(max(gl_FragColor.rgb,0.)),vec3(1./2.2));`);
    };
    return m;
  }
  let BASE = null; const base = () => BASE || (BASE = material());

  /* ---------- shapes ---------- */
  /* ``S.q``: 1 for one piece on its own; less for a light model (``make(id, {light: true})``). */
  S.q = 1; const seg = (n, least = 3) => Math.max(least, Math.round(n * S.q)), V = (x, y, z) => new T.Vector3(x, y, z);
  function mesh(P, N, I, U) { const g = new T.BufferGeometry(), F = T.Float32BufferAttribute; if (N) for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2]; if ((uy * vz - uz * vy) * (N[a] + N[b] + N[c]) + (uz * vx - ux * vz) * (N[a + 1] + N[b + 1] + N[c + 1]) + (ux * vy - uy * vx) * (N[a + 2] + N[b + 2] + N[c + 2]) < 0) { const q = I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = q; } } g.setAttribute("position", new F(P, 3)); if (N) g.setAttribute("normal", new F(N, 3)); if (U) g.setAttribute("uv", new F(U, 2)); g.setIndex(I); return g; }
  /* Normals again, from the faces: those that meet at a point are one when they turn less than ``crease`` (a cosine). */
  function smooth(g, crease = .5) {
    const p = g.attributes.position.array, uv = g.attributes.uv && g.attributes.uv.array, ix = g.index ? g.index.array : null, n = ix ? ix.length : p.length / 3, at = i => ix ? ix[i] : i, ids = new Int32Array(n), table = new Map(), F = new Float32Array(n * 3), P = [], N = [], I = [], U = uv ? [] : null, seen = new Map(), who = [];
    for (let i = 0; i < n; i++) { const k = at(i) * 3, key = Math.round(p[k] * 2e4) + "," + Math.round(p[k + 1] * 2e4) + "," + Math.round(p[k + 2] * 2e4); let id = table.get(key); if (id === undefined) { table.set(key, id = who.length); who.push([]); } ids[i] = id; who[id].push(i - i % 3); }
    for (let i = 0; i < n; i += 3) { const a = at(i) * 3, b = at(i + 1) * 3, c = at(i + 2) * 3, ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2]; F[i] = uy * vz - uz * vy; F[i + 1] = uz * vx - ux * vz; F[i + 2] = ux * vy - uy * vx; }
    for (let i = 0; i < n; i++) { const f = i - i % 3, l = Math.hypot(F[f], F[f + 1], F[f + 2]); if (l < 1e-12) { I.push(0); continue; } let x = 0, y = 0, z = 0; for (const q of who[ids[i]]) if (F[q] * F[f] + F[q + 1] * F[f + 1] + F[q + 2] * F[f + 2] >= crease * l * Math.hypot(F[q], F[q + 1], F[q + 2])) { x += F[q]; y += F[q + 1]; z += F[q + 2]; } const m = Math.hypot(x, y, z) || 1, k = at(i); x /= m; y /= m; z /= m; const key = ids[i] + "|" + x.toFixed(2) + "," + y.toFixed(2) + "," + z.toFixed(2) + (uv ? "|" + uv[k * 2].toFixed(4) + "," + uv[k * 2 + 1].toFixed(4) : ""); let j = seen.get(key); if (j === undefined) { seen.set(key, j = P.length / 3); P.push(p[k * 3], p[k * 3 + 1], p[k * 3 + 2]); N.push(x, y, z); if (U) U.push(uv[k * 2], uv[k * 2 + 1]); } I.push(j); }
    const J = []; for (let i = 0; i < n; i += 3) if (F[i] || F[i + 1] || F[i + 2]) J.push(I[i], I[i + 1], I[i + 2]); return mesh(P, N, J, U);
  }
  /* The same piece somewhere else; ``join``: several as one. */
  const place = o => { const m = new T.Matrix4(), s = o.s === undefined ? [1, 1, 1] : Array.isArray(o.s) ? o.s : [o.s, o.s, o.s]; return m.compose(V(...(o.p || [0, 0, 0])), new T.Quaternion().setFromEuler(new T.Euler(...(o.r || [0, 0, 0]))), V(...s)); };
  function at(g, o) { const q = g.clone(); q.applyMatrix4(o.isMatrix4 ? o : place(o)); return q; }
  function join(list) { const P = [], N = [], I = [], U = []; let n = 0; const uv = list.every(g => g.attributes.uv); for (const g of list) { const p = g.attributes.position.array, m = g.attributes.normal.array, c = p.length / 3, ix = g.index ? g.index.array : null; for (let i = 0; i < p.length; i++) { P.push(p[i]); N.push(m[i]); } if (uv) for (const v of g.attributes.uv.array) U.push(v); if (ix) for (const i of ix) I.push(i + n); else for (let i = 0; i < c; i++) I.push(i + n); n += c; } return mesh(P, N, I, uv ? U : null); }
  /* A new shape from another: ``f([x, y, z])`` says where each point goes. */
  const warp = (g, f, crease = .5) => { const q = g.clone(), p = q.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, ...f([p.getX(i), p.getY(i), p.getZ(i)])); return smooth(q, crease); };
  /* Long edges in halves until none is over ``most``: a big flat face needs points for its shadows. */
  function tess(g, most) {
    let P = Array.from(g.attributes.position.array), N = Array.from(g.attributes.normal.array), U = g.attributes.uv ? Array.from(g.attributes.uv.array) : null, I = g.index ? Array.from(g.index.array) : Array.from({ length: P.length / 3 }, (_, i) => i); const lim = most * most;
    for (let pass = 0; pass < 8; pass++) { const mid = new Map(), J = []; let cut = false; const half = (a, b) => { const x = P[a * 3] - P[b * 3], y = P[a * 3 + 1] - P[b * 3 + 1], z = P[a * 3 + 2] - P[b * 3 + 2]; if (x * x + y * y + z * z <= lim) return -1; const k = a < b ? a * 1e7 + b : b * 1e7 + a; let m = mid.get(k); if (m === undefined) { m = P.length / 3; mid.set(k, m); for (let c = 0; c < 3; c++) { P.push((P[a * 3 + c] + P[b * 3 + c]) / 2); } const n = [0, 1, 2].map(c => N[a * 3 + c] + N[b * 3 + c]), l = Math.hypot(...n) || 1; N.push(n[0] / l, n[1] / l, n[2] / l); if (U) U.push((U[a * 2] + U[b * 2]) / 2, (U[a * 2 + 1] + U[b * 2 + 1]) / 2); } cut = true; return m; };
      for (let i = 0; i < I.length; i += 3) { const [a, b, c] = [I[i], I[i + 1], I[i + 2]], x = half(a, b), y = half(b, c), z = half(c, a), k = (x >= 0) + (y >= 0) + (z >= 0); if (!k) J.push(a, b, c); else if (k === 3) J.push(a, x, z, x, b, y, z, y, c, x, y, z); else if (k === 1) { if (x >= 0) J.push(a, x, c, x, b, c); else if (y >= 0) J.push(a, b, y, a, y, c); else J.push(a, b, z, z, b, c); } else if (x < 0) J.push(a, b, y, a, y, z, z, y, c); else if (y < 0) J.push(a, x, z, x, b, c, x, c, z); else J.push(b, y, x, a, x, y, a, y, c); }
      I = J; if (!cut) break; }
    return mesh(P, N, I, U);
  }
  /* A line of points [x, y, radius] with its corners rounded. */
  function round(pts, closed = false, n = 4) {
    const out = [], c = pts.length; n = seg(n, 2);
    pts.forEach((p, i) => { const r = p[2] || 0; if (!r || (!closed && (i === 0 || i === c - 1))) { out.push([p[0], p[1]]); return; } const a = pts[(i + c - 1) % c], b = pts[(i + 1) % c], la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]), ta = Math.min(r, la * .49) / (la || 1), tb = Math.min(r, lb * .49) / (lb || 1), A = [p[0] + (a[0] - p[0]) * ta, p[1] + (a[1] - p[1]) * ta], Z = [p[0] + (b[0] - p[0]) * tb, p[1] + (b[1] - p[1]) * tb]; for (let j = 0; j <= n; j++) { const s = j / n, u = 1 - s; out.push([u * u * A[0] + 2 * s * u * p[0] + s * s * Z[0], u * u * A[1] + 2 * s * u * p[1] + s * s * Z[1]]); } });
    return out;
  }
  /* The directions of a line at each point, one per side where it folds. */
  function turns(p, closed, fold = .8) { const n = p.length, e = []; for (let i = 0; i < n; i++) { const w = p[(i + 1) % n], l = Math.hypot(w[0] - p[i][0], w[1] - p[i][1]) || 1; e.push([(w[1] - p[i][1]) / l, -(w[0] - p[i][0]) / l]); } return p.map((_, i) => { const a = i || closed ? e[(i + n - 1) % n] : e[0], b = i < n - 1 || closed ? e[i] : e[n - 2], d = a[0] * b[0] + a[1] * b[1], l = Math.hypot(a[0] + b[0], a[1] + b[1]) || 1, m = [(a[0] + b[0]) / l, (a[1] + b[1]) / l]; return d > fold ? { in: m, out: m, mid: m, d } : { in: a, out: b, mid: m, d }; }); }
  /* A body of revolution. ``line``: [radius, height, how round the corner is], from below upwards and outside. ``mod(angle, r,
     y)``: another radius at that angle (flutes, petals); ``arc``: only a part of the turn. */
  function lathe(line, o = {}) {
    const p = o.raw ? line : round(line, false, o.n || 4), s = turns(p, false, o.fold === undefined ? .82 : o.fold), m = seg(o.seg || 56, 8), arc = o.arc || PI * 2, P = [], N = [], I = [], U = [], rows = []; let len = 0; p.forEach((v, i) => { if (i) len += Math.hypot(v[0] - p[i - 1][0], v[1] - p[i - 1][1]); if (s[i].in === s[i].out || !i || i === p.length - 1) rows.push([v, i ? s[i].in : s[i].out, len, i > 0]); else rows.push([v, s[i].in, len, true], [v, s[i].out, len, false]); });
    rows.forEach(([v, n, u, link], j) => { for (let i = 0; i <= m; i++) { const a = i / m * arc + (o.from || 0), r = o.mod ? o.mod(a, v[0], v[1]) : v[0]; P.push(Math.sin(a) * r, v[1], Math.cos(a) * r); N.push(Math.sin(a) * n[0], n[1], Math.cos(a) * n[0]); U.push(i / m, u / (len || 1)); if (j && link && i) { const x = j * (m + 1) + i; I.push(x, x - 1, x - m - 2, x, x - m - 2, x - m - 1); } } });
    const g = mesh(P, N, I, U); return o.mod ? smooth(g, o.crease === undefined ? .4 : o.crease) : g;
  }
  /* A box with every edge rounded. */
  function rbox(w, h, d, r = .03, n = 3) {
    n = seg(n, 1); r = Math.min(r, w / 2, h / 2, d / 2); const line = []; for (const s of [-1, 1]) for (let i = 0; i <= n; i++) line.push([s, Math.tan((s < 0 ? -1 + i / n : i / n) * PI / 4)]); const k = line.length, P = [], N = [], I = [], half = [w / 2 - r, h / 2 - r, d / 2 - r];
    for (let f = 0; f < 6; f++) { const x = f % 3, y = (x + 1) % 3, z = (x + 2) % 3, s = f < 3 ? 1 : -1, from = P.length / 3; for (const [sa, ta] of line) for (const [sb, tb] of line) { const v = [0, 0, 0], c = [0, 0, 0], l = Math.hypot(ta, tb, 1); v[y] = ta / l; v[z] = tb / l; v[x] = s / l; c[y] = sa * half[y]; c[z] = sb * half[z]; c[x] = s * half[x]; P.push(c[0] + v[0] * r, c[1] + v[1] * r, c[2] + v[2] * r); N.push(...v); } for (let i = 1; i < k; i++) for (let j = 1; j < k; j++) { const a = from + i * k + j; I.push(a, a - 1, a - k - 1, a, a - k - 1, a - k); } }
    return mesh(P, N, I);
  }
  const vec2 = q => q.map(v => new T.Vector2(v[0], v[1]));
  function lid(P, N, I, rings, z, front, U, uv) { const all = rings.flat(), from = P.length / 3; all.forEach(v => { P.push(v[0], v[1], z); N.push(0, 0, front ? 1 : -1); if (U) U.push(...uv(v)); }); T.ShapeUtils.triangulateShape(vec2(rings[0]), rings.slice(1).map(vec2)).forEach(f => I.push(f[0] + from, f[1] + from, f[2] + from)); }
  /* A profile that goes round an outline: a frame, a rim, the edge of a card. ``line``: [grow, z, round]; ``back``/``front``:
     closed there. ``pts`` turns to the left (as every outline here). */
  function trim(pts, line, o = {}) {
    const p = o.raw ? line : round(line, !!o.loop, o.n || 4), s = turns(p, !!o.loop, .8), c = turns(pts, true, o.fold === undefined ? .75 : o.fold), P = [], N = [], I = [], n = pts.length, k = v => Math.min(1.6, 1 / Math.sqrt(Math.max(.12, (1 + v.d) / 2))), ring = g => o.scale ? pts.map(v => [v[0] * (1 + g * 2), v[1] * (1 + g * 2)]) : pts.map((v, i) => [v[0] + c[i].mid[0] * k(c[i]) * g, v[1] + c[i].mid[1] * k(c[i]) * g]), R = p.map(v => ring(v[0]));
    const last = o.loop ? p.length : p.length - 1; for (let j = 0; j < last; j++) { const q = (j + 1) % p.length, a = s[j].out, b = s[q].in, from = P.length / 3; for (let i = 0; i < n; i++) { const w = (i + 1) % n; for (const [ii, m] of [[i, c[i].out], [w, c[w].in]]) { P.push(R[j][ii][0], R[j][ii][1], p[j][1]); N.push(-m[0] * -a[0], -m[1] * -a[0], a[1]); P.push(R[q][ii][0], R[q][ii][1], p[q][1]); N.push(m[0] * b[0], m[1] * b[0], b[1]); } const x = from + i * 4; I.push(x, x + 2, x + 3, x, x + 3, x + 1); } }
    if (o.back) lid(P, N, I, [R[0]], p[0][1], false); if (o.front) lid(P, N, I, [R[p.length - 1]], p[p.length - 1][1], true); return mesh(P, N, I);
  }
  /* How much of ``d`` a shape with holes can give away on every side before two of its edges cross (1: all of it). An
     edge that crosses another leaves the holes filled in. */
  const inward = (pts, d) => { const c = turns(pts, true, .75); return pts.map((v, i) => { const k = Math.min(1.5, 1 / Math.sqrt(Math.max(.15, (1 + c[i].d) / 2))); return [v[0] - c[i].mid[0] * k * d, v[1] - c[i].mid[1] * k * d]; }); };
  const cut = (a, b, c, d) => { const o = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return o(a, b, c) * o(a, b, d) <= 0 && o(c, d, a) * o(c, d, b) <= 0; };
  function room(q, d) {
    if (!q.holes.length || !d) return 1;
    for (let k = 1; k > .02; k *= .6) {
      const R = [q.pts, ...q.holes].map(p => inward(p, d * k)), box = R.map(p => [Math.min(...p.map(v => v[0])), Math.min(...p.map(v => v[1])), Math.max(...p.map(v => v[0])), Math.max(...p.map(v => v[1]))]);
      const meet = R.some((p, a) => R.some((w, b) => b > a && box[a][0] <= box[b][2] && box[b][0] <= box[a][2] && box[a][1] <= box[b][3] && box[b][1] <= box[a][3] && p.some((v, i) => w.some((u, j) => cut(v, p[(i + 1) % p.length], u, w[(j + 1) % w.length])))));
      if (!meet) return k;
    }
    return 0;
  }
  /* Shapes ([{pts, holes}]) with height, from z0 to z1 and a round edge. ``back``: the same behind. */
  function plate(shapes, z0, z1, o = {}) {
    const most = Math.min(o.bevel === undefined ? .008 : o.bevel, (z1 - z0) * (o.back ? .5 : 1)), n = most ? seg(o.n || 3, 1) : 0, list = [];
    for (const q of shapes) { const P = [], N = [], I = [], top = [], low = [], fit = room(q, most + (o.inset || 0)), bevel = most * fit, inset0 = (o.inset || 0) * fit; for (const pts of [q.pts, ...q.holes]) { const c = turns(pts, true, .75), rings = []; const at = (inset, z, a, side) => rings.push([pts.map((v, i) => { const k = Math.min(1.5, 1 / Math.sqrt(Math.max(.15, (1 + c[i].d) / 2))); return [v[0] - c[i].mid[0] * k * (inset + inset0), v[1] - c[i].mid[1] * k * (inset + inset0)]; }), z, Math.cos(a), Math.sin(a) * side]);
        if (o.back) for (let j = n; j >= 0; j--) { const a = j / (n || 1) * PI / 2 * (n ? 1 : 0); at(bevel * (1 - Math.cos(a)), z0 + bevel - bevel * Math.sin(a), a, -1); } else at(0, z0, 0, 1); for (let j = 0; j <= n; j++) { const a = j / (n || 1) * PI / 2 * (n ? 1 : 0); at(bevel * (1 - Math.cos(a)), z1 - bevel + bevel * Math.sin(a), a, 1); }
        for (let j = 1; j < rings.length; j++) { const [A1, za, ca, sa] = rings[j - 1], [B1, zb, cb, sb] = rings[j], from = P.length / 3, m = pts.length; for (let i = 0; i < m; i++) { const w = (i + 1) % m; for (const [ii, e] of [[i, c[i].out], [w, c[w].in]]) { P.push(A1[ii][0], A1[ii][1], za, B1[ii][0], B1[ii][1], zb); N.push(e[0] * ca, e[1] * ca, sa, e[0] * cb, e[1] * cb, sb); } const x = from + i * 4; I.push(x, x + 2, x + 3, x, x + 3, x + 1); } }
        top.push(rings[rings.length - 1][0]); low.push(rings[0][0]); }
      lid(P, N, I, top, z1, true); if (o.back) lid(P, N, I, low, z0, false); list.push(mesh(P, N, I)); }
    return list.length === 1 ? list[0] : join(list);
  }
  /* A flat face with its picture: ``cell`` = [x, y, w, h] of the texture. */
  function sheet(pts, z, front = true, cell = [0, 0, 1, 1]) { const xs = pts.map(v => v[0]), ys = pts.map(v => v[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0, P = [], N = [], I = [], U = []; lid(P, N, I, [pts], z, front, U, v => { const u = (v[0] - x0) / w; return [cell[0] + (front ? u : 1 - u) * cell[2], cell[1] + (v[1] - y0) / h * cell[3]]; }); return mesh(P, N, I, U); }
  /* An outline a little bigger or smaller, and the same one with its points at equal steps. */
  function grow(pts, d) { const c = turns(pts, true, .75); return pts.map((v, i) => { const k = Math.min(1.6, 1 / Math.sqrt(Math.max(.12, (1 + c[i].d) / 2))); return [v[0] + c[i].mid[0] * k * d, v[1] + c[i].mid[1] * k * d]; }); }
  function along(pts, step) { const L = [0]; pts.forEach((v, i) => { const w = pts[(i + 1) % pts.length]; L.push(L[i] + Math.hypot(w[0] - v[0], w[1] - v[1])); }); const all = L[pts.length], n = Math.max(8, Math.round(all / step)), out = []; let j = 0; for (let i = 0; i < n; i++) { const q = i / n * all; while (L[j + 1] < q) j++; const a = pts[j], b = pts[(j + 1) % pts.length], u = (q - L[j]) / (L[j + 1] - L[j] || 1); out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]); } return out; }
  /* A piece cut by ``x = crack(y)`` (what is on the side ``d``), with its wall down to z = 0: a broken seal. */
  function crack(g, d, f) {
    const p = g.attributes.position.array, q = g.attributes.normal.array, ix = g.index.array, P = [], N = [], I = [], add = v => { P.push(v[0], v[1], v[2]); N.push(v[3], v[4], v[5]); return P.length / 3 - 1; }, on = v => (v[0] - f(v[1])) * d;
    for (let i = 0; i < ix.length; i += 3) { const t = [0, 1, 2].map(k => { const a = ix[i + k] * 3; return [p[a], p[a + 1], p[a + 2], q[a], q[a + 1], q[a + 2]]; }), s = t.map(on), out = [], cut = []; t.forEach((v, k) => { const w = t[(k + 1) % 3], a = s[k], b = s[(k + 1) % 3]; if (a >= 0) out.push(v); if (a * b < 0) { const u = a / (a - b), m = v.map((e, j) => e + (w[j] - e) * u); out.push(m); cut.push(m); } }); if (out.length < 3) continue; const id = out.map(add); for (let k = 2; k < id.length; k++) I.push(id[0], id[k - 1], id[k]); if (cut.length === 2) { const wall = cut.flatMap(m => [[m[0], m[1], m[2], -d, 0, 0], [m[0], m[1], 0, -d, 0, 0]]).map(add); I.push(wall[0], wall[1], wall[2], wall[2], wall[1], wall[3]); } }
    return mesh(P, N, I);
  }
  /* A tube along some points. ``r``: its radius, or a function of 0 to 1; ``form(angle, t)``: another section (a rope, a leaf);
     ``flat``: its height over its width. */
  function tube(pts, r, o = {}) {
    const c = pts.isCurve ? pts : new T.CatmullRomCurve3(pts.map(p => V(p[0], p[1], p[2] || 0)), !!o.closed, "catmullrom", o.tension === undefined ? .5 : o.tension), n = seg(o.n || Math.max(16, pts.length * 7), 4), m = seg(o.m || 14, 5), f = c.computeFrenetFrames(n, !!o.closed), P = [], I = [], rad = typeof r === "function" ? r : () => r, flat = o.flat || 1; let N = null;
    if (o.up) { N = V(...o.up); }
    const rows = []; if (!o.closed && o.caps !== false) for (const a of [0, .35, .7]) rows.push([0, Math.sin(a * PI / 2), -Math.cos(a * PI / 2)]); for (let i = 0; i <= n; i++) rows.push([i / n, 1, 0]); if (!o.closed && o.caps !== false) for (const a of [.7, .35, 0]) rows.push([1, Math.sin(a * PI / 2), Math.cos(a * PI / 2)]);
    rows.forEach(([t, k, e], j) => { const q = c.getPointAt(t), i = Math.round(t * n), tn = f.tangents[i], nn = N ? N.clone().addScaledVector(tn, -tn.dot(N)).normalize() : f.normals[i], bn = N ? tn.clone().cross(nn) : f.binormals[i], R = rad(t); for (let s = 0; s < m; s++) { const a = s / m * PI * 2, z = (o.form ? o.form(a, t) : 1) * R * k, x = Math.cos(a) * z * flat, y = Math.sin(a) * z; P.push(q.x + nn.x * x + bn.x * y + tn.x * e * R * (o.cap || .8), q.y + nn.y * x + bn.y * y + tn.y * e * R * (o.cap || .8), q.z + nn.z * x + bn.z * y + tn.z * e * R * (o.cap || .8)); if (j) { const u = j * m + s, w = j * m + (s + 1) % m; I.push(u, u - m, w - m, u, w - m, w); } } });
    return smooth(mesh(P, null, I), o.crease === undefined ? .2 : o.crease);
  }
  const rope = (pts, r, o = {}) => tube(pts, r, { m: 15, ...o, form: (a, t) => .84 + .2 * Math.abs(Math.cos(1.5 * (a + t * (o.twist || 40)))) });
  function ball(rx, ry = rx, rz = rx, n = 28) { const a = seg(n, 6), g = new T.SphereGeometry(1, a, Math.max(4, Math.round(a * .66))); g.scale(rx, ry, rz); return g; }
  const ring = (r, t, o = {}) => { const g = new T.TorusGeometry(r, t, seg(o.m || 12, 6), seg(o.n || 56, 12), o.arc || PI * 2); if (o.flat) g.scale(1, 1, o.flat); return g; };
  /* ``n`` copies around the axis z: beads, teeth, petals. ``f(i, angle)`` gives how each is placed. */
  const around = (g, n, f) => join(Array.from({ length: n }, (_, i) => at(g, f(i, i / n * PI * 2))));

  /* ---------- pieces ---------- */
  /* ``color``: one, three (top, middle, bottom) or a function of the point ([x, y, z], [nx, ny, nz]) that gives one of those.
     ``o``: mat, p, r, s, and ``stamp`` (a material with a picture, from ``S.material``). */
  function put(g, geo, color, o = {}) { const m = new T.Mesh(geo, undefined), s = o.s === undefined ? 1 : o.s; m.position.set(...(o.p || [0, 0, 0])); m.rotation.set(...(o.r || [0, 0, 0])); Array.isArray(s) ? m.scale.set(...s) : m.scale.setScalar(s); m.userData = { studio: true, color, mat: o.mat || "satin", stamp: o.stamp || null, shade: o.shade !== false, tag: o.tag || null, cast: o.cast !== false }; g.add(m); return m; }
  const RGB = {}, rgb = h => RGB[h] || (RGB[h] = [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255]), mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], hex = c => { const q = new T.Color(c); return q.getHex(); };
  const blend = (a, b, k) => mix(Array.isArray(a) ? a : rgb(a), Array.isArray(b) ? b : rgb(b), clamp(k, 0, 1));

  /* A flat relief (x, y, z) put round a body of revolution: ``R(y)`` is its radius there. */
  const wrap = (g, R, crease = .5) => warp(g, ([x, y, z]) => { const r = typeof R === "function" ? R(y) : R, a = x / r; return [Math.sin(a) * (r + z), y, Math.cos(a) * (r + z)]; }, crease);

  /* All the pieces of a joint in one mesh per material. */
  const MOVED = new Set(["none", "rose", "turned", "sunray", "hatch"]);
  function melt(r, o) {
    const root = r.root, nodes = []; r.swings.forEach((s, i) => { if (!s.n.userData.joint) s.n.userData.joint = "sway" + i; }); root.updateMatrixWorld(true); let count = 0; const made = [];
    (function walk(node) { const own = [], next = []; (function look(g) { g.children.forEach(c => { if (c.userData.joint) next.push(c); else { if (c.isMesh && c.userData.studio) own.push(c); look(c); } }); })(node); if (own.length) nodes.push([node, own]); next.forEach(walk); })(root);
    for (const [node, own] of nodes) {
      const inv = new T.Matrix4().copy(node.matrixWorld).invert(), groups = new Map(); own.forEach(m => { const k = m.userData.stamp || "base"; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(m); });
      groups.forEach((list, key) => {
        let nv = 0, ni = 0; for (const m of list) { const g = m.geometry; if (!g.attributes.normal) g.computeVertexNormals(); nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
        const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), Q = new Float32Array(nv * 3), L = new Float32Array(nv * 3), M = new Float32Array(nv), I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), stamp = key !== "base", U = stamp ? new Float32Array(nv * 2) : null, dim = new Uint8Array(nv); let v = 0, w = 0; const a = V(), n = V();
        for (const m of list) {
          const X = new T.Matrix4().multiplyMatrices(inv, m.matrixWorld), Y = new T.Matrix3().getNormalMatrix(X), g = m.geometry, p = g.attributes.position, q = g.attributes.normal, u = m.userData, flip = X.determinant() < 0, scale = Math.cbrt(Math.abs(X.determinant())), name = MATS[u.mat] ? u.mat : "satin", id = LIST.indexOf(name), off = MOVED.has(MATS[name].grain) ? 0 : (count++ * 1.37) % 11, fun = typeof u.color === "function", grad = Array.isArray(u.color); let y0 = 0, H = 1;
          if (grad) { g.computeBoundingBox(); y0 = g.boundingBox.min.y; H = g.boundingBox.max.y - y0 || 1; }
          const soft = q => S.calm ? S.calm(q, name) : q, flat = !fun && !grad && soft(rgb(u.color)), three = grad && u.color.map(q => soft(rgb(q)));
          for (let i = 0; i < p.count; i++) {
            const x = p.getX(i), y = p.getY(i), z = p.getZ(i), j = (v + i) * 3; a.set(x, y, z).applyMatrix4(X); P[j] = a.x; P[j + 1] = a.y; P[j + 2] = a.z; n.fromBufferAttribute(q, i).applyMatrix3(Y).normalize(); N[j] = n.x; N[j + 1] = n.y; N[j + 2] = n.z;
            let c = flat; if (grad) { const k = (y - y0) / H; c = k > .5 ? mix(three[1], three[0], (k - .5) * 2) : mix(three[2], three[1], k * 2); } else if (fun) { c = u.color([x, y, z], [q.getX(i), q.getY(i), q.getZ(i)], i); if (typeof c === "number") c = rgb(c); c = soft(c); }
            Q[j] = c[0]; Q[j + 1] = c[1]; Q[j + 2] = c[2]; L[j] = x * scale + off; L[j + 1] = y * scale + off; L[j + 2] = z * scale; M[v + i] = id; dim[v + i] = u.shade ? 1 : 0; if (U) { const e = g.attributes.uv; U[(v + i) * 2] = e ? e.getX(i) : 0; U[(v + i) * 2 + 1] = e ? e.getY(i) : 0; }
          }
          const c = g.index ? g.index.count : p.count; for (let i = 0; i < c; i++) { const e = flip ? i - i % 3 + (2 - i % 3) : i; I[w + i] = (g.index ? g.index.getX(e) : e) + v; } v += p.count; w += c; m.parent.remove(m); m.geometry.dispose();
        }
        const g = new T.BufferGeometry(), F = (k, arr, s) => g.setAttribute(k, new T.BufferAttribute(arr, s)); F("position", P, 3); F("normal", N, 3); F("color", Q, 3); F("loc", L, 3); F("mat", M, 1); F("shade", new Float32Array(nv).fill(1), 1); if (U) F("stampUv", U, 2); g.setIndex(new T.BufferAttribute(I, 1));
        const q = new T.Mesh(g, stamp ? key : base()); q.castShadow = !(stamp && key.transparent) && list[0].userData.cast; q.receiveShadow = true; q.userData = { own: true, line: false, studio: true, dim, ...(list[0].userData.tag || {}) }; q.onBeforeRender = follow; node.add(q); made.push(q);
      });
    }
    if (o.shade !== false) occlude(root, made, o); made.forEach(m => delete m.userData.dim); return r;
  }
  /* How much each point is covered by the rest: the surface is summed up in small discs, and each point looks at those near and
     in front of it. Twice: once for the corners and once for the big shapes. */
  function occlude(root, made, o) {
    root.updateMatrixWorld(true); const box = new T.Box3(); made.forEach(m => { m.geometry.computeBoundingBox(); box.union(new T.Box3().copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld)); }); if (box.isEmpty()) return; const size = box.getSize(V()), big = Math.max(size.x, size.y, size.z);
    const world = made.map(m => { const p = m.geometry.attributes.position, n = m.geometry.attributes.normal, P = new Float32Array(p.count * 3), N = new Float32Array(p.count * 3), Q = new T.Matrix3().getNormalMatrix(m.matrixWorld), v = V(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld).toArray(P, i * 3); v.fromBufferAttribute(n, i).applyMatrix3(Q).normalize().toArray(N, i * 3); } return { P, N, I: m.geometry.index.array, dim: m.userData.dim, out: m.geometry.attributes.shade.array }; });
    for (const [part, force] of o.shades || [[56, .8], [18, .9]]) {
      const cell = big / part, R = cell * 3, key = (x, y, z) => (x + 512) + (y + 512) * 1024 + (z + 512) * 1048576, bits = new Map();
      for (const { P, I, dim } of world) for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3; if (!dim[I[i]]) continue; const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz); if (l < 1e-9) continue; nx /= l; ny /= l; nz /= l; const long = Math.sqrt(Math.max(ux * ux + uy * uy + uz * uz, vx * vx + vy * vy + vz * vz)), cut = clamp(Math.ceil(long / cell * .8), 1, 10), area = l / 2 / (cut * cut);
        const X = Math.abs(nx), Y = Math.abs(ny), Z = Math.abs(nz), side = X > Y && X > Z ? (nx > 0 ? 0 : 1) : Y > Z ? (ny > 0 ? 2 : 3) : nz > 0 ? 4 : 5;
        for (let q = 0; q < cut; q++) for (let s = 0; s < cut - q; s++) for (let t = 0; t < (s < cut - q - 1 ? 2 : 1); t++) { const e = (q + (t ? .667 : .333)) / cut, f = (s + (t ? .667 : .333)) / cut, x = P[a] + ux * e + vx * f, y = P[a + 1] + uy * e + vy * f, z = P[a + 2] + uz * e + vz * f, k = key(Math.floor(x / cell), Math.floor(y / cell), Math.floor(z / cell)) * 6 + side; let d = bits.get(k); if (!d) bits.set(k, d = [0, 0, 0, 0, 0, 0, 0]); d[0] += x * area; d[1] += y * area; d[2] += z * area; d[3] += nx * area; d[4] += ny * area; d[5] += nz * area; d[6] += area; } }
      const grid = new Map(); bits.forEach(d => { const w = d[6]; d[0] /= w; d[1] /= w; d[2] /= w; const l = Math.hypot(d[3], d[4], d[5]) || 1; d[3] /= l; d[4] /= l; d[5] /= l; const k = key(Math.floor(d[0] / R), Math.floor(d[1] / R), Math.floor(d[2] / R)), g = grid.get(k); if (g) g.push(d); else grid.set(k, [d]); });
      const near = cell * .22, far = cell * .7, R2 = R * R, lists = new Map(), around = (x, y, z) => { const k = key(x, y, z); let f = lists.get(k); if (f) return f; const l = []; for (let i = x - 1; i <= x + 1; i++) for (let j = y - 1; j <= y + 1; j++) for (let m = z - 1; m <= z + 1; m++) { const g = grid.get(key(i, j, m)); if (g) for (const d of g) l.push(...d); } lists.set(k, f = new Float32Array(l)); return f; }, fine = cell * .15, same = new Map();
      for (const { P, N, out } of world) for (let i = 0; i < out.length; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], nx = N[i * 3], ny = N[i * 3 + 1], nz = N[i * 3 + 2], id = ((Math.round(x / fine) + 1024) + (Math.round(y / fine) + 1024) * 2048 + (Math.round(z / fine) + 1024) * 4194304) * 128 + (Math.round(nx * 2) + 2) + (Math.round(ny * 2) + 2) * 5 + (Math.round(nz * 2) + 2) * 25, had = same.get(id); if (had !== undefined) { out[i] *= had; continue; } const L = around(Math.floor(x / R), Math.floor(y / R), Math.floor(z / R)); let sum = 0;
        for (let q = 0; q < L.length; q += 7) { const dx = L[q] - x, dy = L[q + 1] - y, dz = L[q + 2] - z, front = dx * nx + dy * ny + dz * nz; if (front <= 0) continue; const d2 = dx * dx + dy * dy + dz * dz; if (d2 > R2) continue; const d = Math.sqrt(d2) + 1e-6, e = front / d; if (e < .1 || d < near) continue; sum += L[q + 6] * (e - .1) * Math.abs(dx * L[q + 3] + dy * L[q + 4] + dz * L[q + 5]) / d / (PI * d2 + L[q + 6]) * Math.min(1, (d - near) / (far - near)) * (1 - d / R); }
        const k = 1 - Math.min(.72, sum * 1.9) * force; same.set(id, k); out[i] *= k; }
    }
    /* and the floor under it */
    if (o.floor !== false) for (const { P, N, out } of world) for (let i = 0; i < out.length; i++) { const y = P[i * 3 + 1] - box.min.y; out[i] *= 1 - .5 * (.5 - .5 * N[i * 3 + 1]) * Math.exp(-y / (big * .07)); }
    made.forEach(m => { m.geometry.attributes.shade.needsUpdate = true; });
  }

  /* ---------- the light goes with the camera: the piece turns, the studio does not ---------- */
  let sun = null; const lights = K.lights;
  K.lights = (scene, o = {}) => { sun = lights(scene, { radius: 2.7, ...o }); sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 2.2; return sun; };
  function follow(_, __, cam) { if (!sun) return; const e = cam.matrixWorld.elements, l = Math.hypot(e[8], e[10]) || 1, s = e[8] / l, c = e[10] / l; sun.position.set(-3.5 * c + 6 * s, 8, 3.5 * s + 6 * c); }
  /* A soft shadow on the floor, right under the piece. */
  let soft = null;
  function floor(r, w, d, o = {}) {
    if (!soft) { const n = 64, q = new Uint8Array(n * n * 4); for (let i = 0; i < n * n; i++) { const x = Math.hypot(i % n - 31.5, (i / n | 0) - 31.5) / 31.5, k = clamp(1 - x, 0, 1); q[i * 4] = 255; q[i * 4 + 1] = 255; q[i * 4 + 2] = 255; q[i * 4 + 3] = 255 * k * k * (3 - 2 * k); } soft = new T.DataTexture(q, n, n, T.RGBAFormat); soft.minFilter = soft.magFilter = T.LinearFilter; soft.needsUpdate = true; }
    const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ color: 0x141a33, map: soft, transparent: true, opacity: o.opacity || .5, depthWrite: false })); m.rotation.x = -PI / 2; m.position.set(...(o.p || [0, .004, 0])); m.userData = { own: true, line: false }; const g = m.geometry; g.boundingBox = new T.Box3(V(0, 0, 0), V(0, 0, 0)); g.computeBoundingBox = () => {}; r.root.add(m); return m;
  }
  /* The definition of a model whose pieces are put with ``S.put``. ``floor``: [width, depth] of its shadow. */
  const model = d => ({ ...d, build(k, o) { const q = S.q; S.q = o.light ? .5 : 1; try { const r = d.build(k, o); if (d.floor && o.floor !== false) floor(r, ...d.floor); return melt(r, d); } finally { S.q = q; } } });

  Object.assign(S, { MATS, mat, material, mesh, smooth, at, join, warp, wrap, tess, round, lathe, rbox, trim, plate, sheet, grow, along, crack, tube, rope, ball, ring, around, put, rgb, mix, blend, hex, model, seg, floor, melt, clamp }); K.estudio = S;
  /* Strong colours as they are written: the light of the studio made them 1.7 times lighter. ``S.calm = null`` turns it off. */
  const CALM_RAW = new Set(["gold", "goldbrushed", "steel", "steelbrushed", "oak", "leather", "smoothleather", "board", "stone", "paper", "lamp", "plaster"]), calmStep = (a, b, v) => { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
  S.calm = (c, mat) => { if (CALM_RAW.has(mat)) return c; const M = Math.max(...c), k = Math.pow(1 - .42 * calmStep(.25, .75, M ? (M - Math.min(...c)) / M : 0) * calmStep(.08, .35, Math.pow(M, 2.2)), 1 / 2.2); return k > .999 ? c : c.map(v => v * k); };
})();
