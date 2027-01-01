/* The studio where the pieces of the game are looked at, photographed and filmed: soft boxes all around, one sun with a
   soft shadow, contact shade where two things come close, bloom around what gives light, and the colours kept as they are.

   ``const s = new m3d.shared.Estudio(canvas)``; ``s.use(model)``; ``s.render({yaw, n})``. ``n`` is how many pictures are added
   into one, each with the sun and the camera a hair apart: 1 to move, 24 or more for a photo. */
(function () {
  "use strict";
  if (!window.m3d || !window.document || !document.body) return;
  const T = window.THREE, W = m3d.shared.taller, PI = Math.PI, U = W.U;

  /* The room: a dome from floor to ceiling, a big window up to the left, two tall strips behind and a warm floor. */
  function room(R, o) {
    const s = new T.Scene(), c = (h, k) => { const q = new T.Color(h).convertSRGBToLinear(); return q.multiplyScalar(k); }, top = c(o.top, o.dome), mid = c(o.mid, o.dome), low = c(o.low, o.dome * .8);
    const dome = new T.Mesh(new T.SphereGeometry(20, 32, 24), new T.ShaderMaterial({ side: T.BackSide, uniforms: { a: { value: top }, b: { value: mid }, c: { value: low } }, vertexShader: "varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying vec3 d;uniform vec3 a,b,c;void main(){float y=normalize(d).y;vec3 k=y>0.?mix(b,a,smoothstep(0.,.8,y)):mix(b,c,smoothstep(0.,-.35,y));gl_FragColor=vec4(k,1.);\n#include <encodings_fragment>\n}" }));
    s.add(dome); const box = (w, h, p, col, k) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: c(col, k), side: T.DoubleSide })); m.position.set(...p); m.lookAt(0, 0, 0); s.add(m); };
    box(7, 6, [-8, 9, 8], o.key, 7 * o.boxes); box(3, 9, [11, 4, 3], o.fill, 3 * o.boxes); box(2.2, 11, [-10, 4, -8], o.rim, 7 * o.boxes); box(2.2, 11, [10, 5, -9], o.rim, 6 * o.boxes); box(9, 3, [0, 13, -3], o.top, 4 * o.boxes); box(5, 1.2, [3, -2, 13], o.fill, 1.2 * o.boxes);
    const p = new T.PMREMGenerator(R), t = p.fromScene(s); p.dispose(); s.traverse(q => { if (q.isMesh) { q.geometry.dispose(); q.material.dispose(); } }); return t.texture;
  }
  const LUZ = { dome: .5, boxes: .85, top: 0xdcecff, mid: 0xf4f1ec, low: 0xc9b69c, key: 0xfff3df, fill: 0xe6efff, rim: 0xdfeaff, sun: 0xfff0d8, power: 1.55, dir: [-3.4, 6.4, 5.2], soft: .55, back: 0xbcd8ff, backPower: .7, sky: ["#8fd0fb", "#eef8ff"], ground: "#7fa6c4", shade: .66, exposure: .86, bloom: .34 };

  const VS = "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}";
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2)), flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), stage = new T.Scene(); stage.add(quad); quad.frustumCulled = false;
  const pass = (fs, u, extra) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader: "precision highp float;varying vec2 v;" + fs, uniforms: u, depthTest: false, depthWrite: false, ...extra });

  class Estudio {
    constructor(canvas, o = {}) {
      this.keep = !!o.keep; const R = this.R = new T.WebGLRenderer({ canvas, antialias: false, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: !!o.keep, powerPreference: "high-performance" });
      R.outputEncoding = T.LinearEncoding; R.toneMapping = T.NoToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.autoClear = false; R.setPixelRatio(1); this.gl2 = R.capabilities.isWebGL2;
      this.scene = new T.Scene(); this.cam = new T.PerspectiveCamera(24, 1, .1, 120); this.cam.layers.enable(1); this.turn = new T.Group(); this.scene.add(this.turn);
      const sun = this.sun = new T.DirectionalLight(0xffffff, 1); sun.castShadow = true; sun.shadow.mapSize.set(o.map || 2048, o.map || 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .012; this.scene.add(sun, sun.target); this.rim = new T.DirectionalLight(0xffffff, 1); this.rim.position.set(3.5, 4, -6); this.scene.add(this.rim);
      const fm = this.floorMat = new T.ShadowMaterial({ transparent: true, opacity: .5, color: 0x1c2b48 }); fm.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform sampler2D tAO;uniform vec2 uRes;uniform float uAO;").replace(/gl_FragColor\s*=\s*vec4\(\s*color\s*,\s*opacity\s*\*\s*\(\s*1\.0\s*-\s*getShadowMask\(\)\s*\)\s*\)\s*;/, "float ao=uAO>.5?texture2D(tAO,gl_FragCoord.xy/uRes).r:1.;float k=1.-(1.-(1.-getShadowMask())*.78)*mix(1.,ao,.9);gl_FragColor=vec4(color,opacity*k);"); };
      this.floor = new T.Mesh(new T.CircleGeometry(14, 64), fm); this.floor.rotation.x = -PI / 2; this.floor.receiveShadow = true; this.scene.add(this.floor);
      this.depthMat = new T.ShaderMaterial({ side: T.DoubleSide, vertexShader: "varying vec3 n;varying float z;void main(){n=normalMatrix*normal;vec4 p=modelViewMatrix*vec4(position,1.);z=-p.z;gl_Position=projectionMatrix*p;}", fragmentShader: "varying vec3 n;varying float z;void main(){vec3 q=normalize(n);if(!gl_FrontFacing)q=-q;gl_FragColor=vec4(q,z);}" });
      const px = "uniform sampler2D t;uniform vec2 r;";
      this.pAO = pass(`uniform sampler2D t;uniform vec2 r;uniform float th,asp,seed,rad;
        vec3 P(vec2 u,float z){return vec3((u*2.-1.)*vec2(th*asp,th)*z,-z);}
        void main(){vec4 g=texture2D(t,v);float z=g.w;if(z<=0.){gl_FragColor=vec4(1.);return;}vec3 p=P(v,z),n=normalize(g.xyz);float a0=fract(52.9829189*fract(dot(gl_FragCoord.xy+seed*5.588238,vec2(.06711056,.00583715))))*6.2831853;
          float o1=0.,o2=0.;for(int i=0;i<NS;i++){float f=(float(i)+.5)/float(NS),a=a0+float(i)*2.3999632;vec2 d=vec2(cos(a),sin(a));
            for(int k=0;k<2;k++){float rr=k==0?rad:rad*.24;vec2 u=v+d*sqrt(f)*rr/(z*th*2.)*vec2(1./asp,1.);float q=texture2D(t,u).w;if(q<=0.)continue;vec3 w=P(u,q)-p;float l=length(w)+1e-5;float c=max(0.,dot(w/l,n)-.08)*(1.-smoothstep(rr*.35,rr*1.25,l));if(k==0)o1+=c;else o2+=c;}}
          float ao=pow(clamp(1.-2.1*o1/float(NS),0.,1.),1.25)*pow(clamp(1.-1.7*o2/float(NS),0.,1.),1.1);gl_FragColor=vec4(ao,z,0.,1.);}`, { t: { value: null }, r: { value: new T.Vector2() }, th: { value: 1 }, asp: { value: 1 }, seed: { value: 0 }, rad: { value: .3 } }, { defines: { NS: o.ns || 12 } });
      this.pBlur = pass(px + "uniform sampler2D q;void main(){float z=texture2D(q,v).w;if(z<=0.){gl_FragColor=vec4(1.);return;}float s=0.,w=0.;for(int j=-2;j<=1;j++)for(int i=-2;i<=1;i++){vec2 u=v+(vec2(float(i),float(j))+.5)/r;vec2 a=texture2D(t,u).rg;float k=exp(-abs(a.g-z)*30./z)+1e-4;s+=a.r*k;w+=k;}gl_FragColor=vec4(s/w,z,0.,1.);}", { t: { value: null }, q: { value: null }, r: { value: new T.Vector2() } });
      this.pAdd = pass("uniform sampler2D t,q;uniform float k,ln,fz;uniform vec2 r;uniform vec3 ink;" + `
        void main(){vec4 c=min(texture2D(t,v),vec4(14.));if(ln>0.){vec4 a=texture2D(q,v);float z=a.w;float e=0.;vec2 d=ln/r;for(int i=0;i<8;i++){float g=float(i)*.785398;vec4 b=texture2D(q,v+vec2(cos(g),sin(g))*d);if(b.w<=0.&&z<=0.)continue;if(min(z>0.?z:1e9,b.w>0.?b.w:1e9)>fz)continue;if(b.w<=0.||z<=0.){e=1.;break;}if(z-b.w>.045*z*.35)e=1.;}
          c=mix(c,vec4(ink,1.),e);}gl_FragColor=c*k;}`, { t: { value: null }, q: { value: null }, k: { value: 1 }, ln: { value: 0 }, fz: { value: 1e9 }, r: { value: new T.Vector2() }, ink: { value: new T.Color(0x2b2140).convertSRGBToLinear() } }, { blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendEquation: T.AddEquation, transparent: true });
      this.pLow = pass(px + "uniform float th;void main(){vec4 s=vec4(0.);for(int j=0;j<2;j++)for(int i=0;i<2;i++)s+=texture2D(t,v+(vec2(float(i),float(j))-.5)*1.1/r);s*=.25;if(th>0.){float l=max(s.r,max(s.g,s.b));s.rgb*=smoothstep(th,th*2.4,l);}gl_FragColor=vec4(min(s.rgb,vec3(10.)),1.);}", { t: { value: null }, r: { value: new T.Vector2() }, th: { value: 0 } });
      this.pUp = pass(px + "uniform float k;void main(){vec3 s=vec3(0.);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){float w=(2.-abs(float(i)))*(2.-abs(float(j)));s+=texture2D(t,v+vec2(float(i),float(j))*1.15/r).rgb*w;}gl_FragColor=vec4(s/16.*k,1.);}", { t: { value: null }, r: { value: new T.Vector2() }, k: { value: 1 } }, { blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, transparent: true });
      this.pOut = pass(`uniform sampler2D t,b;uniform float ex,bl,bg;uniform vec3 s0,s1,s2;uniform vec2 r;
        vec3 tm(vec3 c){float x=min(c.r,min(c.g,c.b));float o=x<.08?x-6.25*x*x:.04;c-=o;float p=max(c.r,max(c.g,c.b));const float a=.76;if(p<a)return c;float d=1.-a;float n=1.-d*d/(p+d-a);c*=n/p;float g=1.-1./(.15*(p-n)+1.);return mix(c,vec3(n),g);}
        vec3 enc(vec3 c){return mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(vec3(.0031308),c));}
        void main(){vec4 c=texture2D(t,v);vec3 g=texture2D(b,v).rgb*bl;float al=clamp(c.a,0.,1.);float n=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
          if(bg>.5){vec2 q=(v-vec2(.5,.46))*vec2(r.x/r.y,1.);vec3 k=mix(s1,s0,smoothstep(.1,1.05,v.y+.12*length(q)));k=mix(k,s2,smoothstep(.36,-.12,v.y)*.55);k*=1.-.16*smoothstep(.45,1.15,length(q));vec3 f=c.rgb+k/ex*(1.-al)+g;gl_FragColor=vec4(enc(tm(f*ex))+n/255.,1.);}
          else{float ga=clamp(max(g.r,max(g.g,g.b))*.9,0.,1.);float a2=max(al,ga);vec3 f=(c.rgb+g)/max(a2,1e-4);gl_FragColor=vec4((enc(tm(f*ex))+n/255.)*a2,a2);}}`, { t: { value: null }, b: { value: null }, ex: { value: 1 }, bl: { value: .5 }, bg: { value: 1 }, s0: { value: new T.Color() }, s1: { value: new T.Color() }, s2: { value: new T.Color() }, r: { value: new T.Vector2() } });
      this.rooms = new Map(); this.line = 0; this.frameN = 0; this.quality = 2; this.setLight({}); this.size(canvas.width || 300, canvas.height || 300);
    }
    /* The light a piece asks for (``rig.luz``), over the usual one. */
    setLight(o) {
      const l = this.luz = { ...LUZ, ...o }, key = JSON.stringify([l.dome, l.boxes, l.top, l.mid, l.low, l.key, l.fill, l.rim]); if (!this.rooms.has(key)) this.rooms.set(key, room(this.R, l)); this.scene.environment = this.rooms.get(key);
      this.sun.color.set(l.sun).convertSRGBToLinear(); this.sun.intensity = l.power; this.rim.color.set(l.back).convertSRGBToLinear(); this.rim.intensity = l.backPower; U.uKeyC.value.copy(this.sun.color).multiplyScalar(Math.min(1, l.power * .55));
      const u = this.pOut.uniforms; u.s0.value.set(l.sky[0]).convertSRGBToLinear(); u.s1.value.set(l.sky[1]).convertSRGBToLinear(); u.s2.value.set(l.ground).convertSRGBToLinear(); u.ex.value = l.exposure; u.bl.value = l.bloom; this.floorMat.opacity = l.shade;
    }
    size(w, h) {
      w = Math.max(8, Math.round(w)); h = Math.max(8, Math.round(h)); if (w === this.w && h === this.h) return; this.w = w; this.h = h; this.R.setSize(w, h, false); (this.rts || []).forEach(t => t.dispose());
      const hf = T.HalfFloatType, rt = (a, b, o = {}) => new T.WebGLRenderTarget(Math.max(2, a), Math.max(2, b), { type: hf, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false, stencilBuffer: false, ...o });
      const ms = this.gl2 && this.quality >= 0; this.main = ms ? new T.WebGLMultisampleRenderTarget(w, h, { type: hf, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter, stencilBuffer: true }) : rt(w, h, { depthBuffer: true, stencilBuffer: true }); if (ms) this.main.samples = 4;
      /* The stencil is not used: with it the depth has 24 bits and not 16, and what lies on the floor does not flicker. */
      this.nz = rt(w, h, { depthBuffer: true, stencilBuffer: true, minFilter: T.NearestFilter, magFilter: T.NearestFilter }); this.ao = rt(w, h); this.ao2 = rt(w, h); this.acc = rt(w, h, { type: this.gl2 && this.keep ? T.FloatType : hf, minFilter: T.NearestFilter, magFilter: T.NearestFilter }); this.low = []; let a = w, b = h; for (let i = 0; i < 5; i++) { a = a >> 1; b = b >> 1; if (Math.min(a, b) < 4) break; this.low.push(rt(a, b)); }
      this.rts = [this.main, this.nz, this.ao, this.ao2, this.acc, ...this.low]; this.cam.aspect = w / h;
    }
    use(m, fit) {
      while (this.turn.children.length) this.turn.remove(this.turn.children[0]); this.m = m; if (!m) return; this.turn.add(m.root); this.setLight(m.rig.luz || {}); this.fit = fit || m.rig.fit || Estudio.box(m.root); const s = this.fit;
      const R = Math.max(s.h, s.w, s.d) * .85 + .2; this.reach = R; Object.assign(this.sun.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: .5, far: R * 8 + 6 }); this.sun.shadow.camera.updateProjectionMatrix(); this.floor.visible = !m.rig.noFloor; this.rad = Math.min(.42, .16 + s.h * .1);
    }
    /* How big it is, counting only what is seen at rest. */
    static box(o) { const b = new T.Box3(), q = new T.Box3(); o.updateMatrixWorld(true); o.traverse(c => { if (!c.isMesh || c.userData.isLine || c.userData.loose) return; let p = c; while (p) { if (!p.visible) return; p = p.parent; } if (!c.geometry.boundingBox) c.geometry.computeBoundingBox(); b.union(q.copy(c.geometry.boundingBox).applyMatrix4(c.matrixWorld)); }); const s = b.getSize(new T.Vector3()), c = b.getCenter(new T.Vector3()); return { h: s.y, w: Math.max(s.x, s.z), d: s.z, y: c.y, min: b.min, max: b.max }; }
    aim(yaw, up, room, at) { const f = this.fit, a = this.w / this.h, h = Math.max(f.h, f.w / a) * room, tan = Math.tan(this.cam.fov / 2 * PI / 180), d = h / 2 / tan + f.w * .22; this.turn.rotation.y = -yaw; const y = at === undefined ? f.y : at; this.cam.position.set(0, y + Math.sin(up) * d, Math.cos(up) * d); this.cam.lookAt(0, y, 0); this.dist = d; }
    q(mat, to) { quad.material = mat; this.R.setRenderTarget(to); this.R.render(stage, flat); }
    /* One picture. ``bg`` false: only the piece, over nothing, to film it. */
    render(o = {}) {
      const R = this.R, l = this.luz, n = o.n || 1, w = this.w, h = this.h, cam = this.cam; this.aim(o.yaw || 0, o.up === undefined ? .13 : o.up, o.room || 1.28, o.at); U.uRes.value.set(w, h); cam.near = Math.max(.1, this.dist - this.reach * 2); cam.far = this.dist + 40; const th = Math.tan(cam.fov / 2 * PI / 180);
      const D = new T.Vector3(...l.dir).normalize(), sx = new T.Vector3().crossVectors(D, new T.Vector3(0, 1, 0)).normalize(), sy = new T.Vector3().crossVectors(sx, D), floor = this.floor.visible; this.floor.visible = floor && o.floor !== false; const sky = this.scene.environment;
      R.setRenderTarget(this.acc); R.setClearColor(0, 0); R.clear();
      for (let i = 0; i < n; i++) {
        const f = (i + .5) / n, a = i * 2.39996 + (n > 1 ? 0 : 0), sr = n > 1 ? Math.sqrt(f) * l.soft : 0, k = this.reach * 3.2 + 2; this.sun.target.position.set(0, this.fit.y * .8, 0); this.sun.position.copy(D).addScaledVector(sx, Math.cos(a) * sr * .32).addScaledVector(sy, Math.sin(a) * sr * .32).normalize().multiplyScalar(k).add(this.sun.target.position); this.sun.shadow.radius = n > 1 ? 1.4 : 3.2;
        if (n > 1) cam.setViewOffset(w, h, (i * .7548776662) % 1 - .5, (i * .5698402909) % 1 - .5, w, h); else cam.clearViewOffset(); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); U.uKey.value.copy(D).transformDirection(cam.matrixWorldInverse);
        /* 1: how far everything is and where it looks. */
        const ao = this.quality > 0; if (ao || this.line) { cam.layers.set(0); this.scene.environment = null; this.scene.overrideMaterial = this.depthMat; const sh = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false; this.mark(true); R.setRenderTarget(this.nz); R.setClearColor(0, 0); R.clear(); R.render(this.scene, cam); this.mark(false); R.shadowMap.autoUpdate = sh; this.scene.overrideMaterial = null; this.scene.environment = sky; cam.layers.enable(1); }
        /* 2: the shade where things come close. */
        if (ao) { const u = this.pAO.uniforms; u.t.value = this.nz.texture; u.th.value = th; u.asp.value = w / h; u.seed.value = n > 1 ? i : 0; u.rad.value = this.rad; this.q(this.pAO, this.ao); const b = this.pBlur.uniforms; b.t.value = this.ao.texture; b.q.value = this.nz.texture; b.r.value.set(w, h); this.q(this.pBlur, this.ao2); U.tAO.value = this.ao2.texture; U.uAO.value = 1; } else U.uAO.value = 0;
        /* 3: the piece itself. */
        R.setRenderTarget(this.main); R.setClearColor(0, 0); R.clear(); R.render(this.scene, cam);
        const u = this.pAdd.uniforms; u.t.value = this.main.texture; u.q.value = this.nz.texture; u.k.value = 1 / n; u.ln.value = this.line * (o.lineK || Math.max(1, h / 420)); /* The floor ends far behind: no line there. */ u.fz.value = this.dist + this.reach * 1.4; u.r.value.set(w, h); this.q(this.pAdd, this.acc);
      }
      /* 4: what shines spreads, and the colours go to the screen. */
      let src = this.acc; this.low.forEach((t, i) => { const u = this.pLow.uniforms; u.t.value = src.texture; u.r.value.set(src.width, src.height); u.th.value = i ? 0 : 1.5; R.setRenderTarget(t); R.setClearColor(0, 0); R.clear(); this.q(this.pLow, t); src = t; }); for (let i = this.low.length - 1; i > 0; i--) { const u = this.pUp.uniforms; u.t.value = this.low[i].texture; u.r.value.set(this.low[i].width, this.low[i].height); u.k.value = .85; this.q(this.pUp, this.low[i - 1]); }
      const u = this.pOut.uniforms; u.t.value = this.acc.texture; u.b.value = this.low[0].texture; u.bg.value = o.bg === false ? 0 : 1; u.r.value.set(w, h); R.setRenderTarget(null); R.setClearColor(0, 0); R.clear(); this.q(this.pOut, null); this.floor.visible = floor; cam.clearViewOffset();
    }
    /* The graphics card translates each material the first time it sees it, and that takes a while. ``toWarm`` lists the materials of
       the piece, also those of what is still hidden, and ``warm`` prepares one, so that the page can do it little by little. */
    toWarm() { const seen = new Set(), l = []; this.scene.traverse(o => { if (!o.material) return; const k = o.material.uuid + !!o.isInstancedMesh; if (!seen.has(k)) { seen.add(k); l.push(o); } }); return l; }
    warm(o) { const s = this.scene; this.R.setRenderTarget(this.main); s.traverse = f => f(o); try { this.R.compile(s, this.cam); } finally { delete s.traverse; } }
    /* What is see-through does not count for the shade: it hides while distances are measured. */
    mark(on) { this.scene.traverse(q => { if (!q.isMesh) return; if (on) { const m = q.material; q.userData.was = q.visible; if (m !== this.floorMat && (m.transparent || (m.userData && (m.userData.glass || m.userData.light)) || q.userData.isLine)) q.visible = false; } else if (q.userData.was !== undefined) { q.visible = q.userData.was; delete q.userData.was; } }); }
  }
  m3d.shared.Estudio = Estudio; m3d.shared.LUZ = LUZ;
})();
