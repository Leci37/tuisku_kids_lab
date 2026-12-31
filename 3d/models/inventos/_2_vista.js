/* The studio where the inventions are seen: the light, what the metal reflects, the soft shadows and the lens.

     const st = m3d.vista(renderer, scene, camera);
     st.look({sky: ["#…", "#…"], floor: "#…", size: 1.4});      // the background, the ground and how big the model is
     st.render(width, height, pixelRatio);

   Screens without WebGL 2 get the same light without the lens (no bloom, no shadow in the corners). */
(function () {
  "use strict";
  if (!window.m3d || !window.m3d.taller) return;
  const K = window.m3d, T = K.T, W = K.taller, lin = W.lin, KEY = 1.3, AIR = .84;

  /* Soft shadows: sharp where the thing touches the ground and blurred far from it, as those of a big lamp. */
  let soft = false;
  function softShadows() {
    if (soft) return; soft = true; const C = T.ShaderChunk;
    C.shadowmap_pars_fragment = C.shadowmap_pars_fragment.replace("#ifdef USE_SHADOWMAP", `#ifdef USE_SHADOWMAP
      float sIgn(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
      vec2 sDisk(int i,float n,float a){float r=sqrt((float(i)+.5)/n),t=float(i)*2.39996+a;return vec2(cos(t),sin(t))*r;}
      float sSoft(sampler2D m,vec4 c){float a=sIgn(gl_FragCoord.xy)*6.2832,z=c.z,sum=0.,n=0.;
        for(int i=0;i<10;i++){float d=unpackRGBAToDepth(texture2D(m,c.xy+sDisk(i,10.,a)*.016));if(d<z-.0006){sum+=d;n+=1.;}}
        if(n<.5)return 1.;float w=clamp((z-sum/n)*.5,.0011,.02),lit=0.;
        for(int i=0;i<20;i++)lit+=step(z-.0004-w*.03,unpackRGBAToDepth(texture2D(m,c.xy+sDisk(i,20.,a)*w)));return lit/20.;}`)
      .replace("#if defined( SHADOWMAP_TYPE_PCF )", "return sSoft(shadowMap,shadowCoord);\n#if defined( SHADOWMAP_TYPE_PCF )");
  }

  /* The room that the metal and the varnish reflect: a big lamp above, a window at each side and a dark floor. */
  function room() {
    const s = new T.Scene(), wall = (c, k, x, y, z, w, h, d) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: lin(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, y * .55, 0); s.add(m); };
    const dome = new T.SphereGeometry(20, 32, 20), p = dome.attributes.position, col = []; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 20, a = y > 0 ? lin(0xc7d6f2).lerp(lin(0xf6f9ff), Math.pow(y, .6)) : lin(0xb9b0bd).lerp(lin(0x4a4458), Math.pow(-y, .5)); a.multiplyScalar(y > 0 ? .62 : .42); col.push(a.r, a.g, a.b); }
    dome.setAttribute("color", new T.Float32BufferAttribute(col, 3)); s.add(new T.Mesh(dome, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })));
    wall(0xfff6e8, 9, -4.5, 11, 5.5, 8, 6, .1); wall(0xeaf2ff, 5.5, 12, 5, 4, 2.2, 9, .1); wall(0xfff1de, 4.5, -13, 4, -1, 2.6, 10, .1); wall(0xdfe9ff, 5, 3, 7, -13, 9, 2.2, .1); wall(0xffffff, 2.6, 2, 3, 15, 12, 1.1, .1);
    /* The bars of the window: a reflection with something in it looks real. */
    for (const y of [3.2, 6]) wall(0x202030, .4, 11.8, y, 4, 2.4, .28, .12); wall(0x202030, .4, -4.5, 10.85, 5.45, .35, 6, .12); return s;
  }

  const QUAD = "varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}";
  const AO = `varying vec2 vUv;uniform sampler2D tD;uniform vec2 px,nf,fov;uniform float R;
    float z(vec2 u){float d=texture2D(tD,u).x;return nf.x*nf.y/((nf.y-nf.x)*d-nf.y);}
    vec3 P(vec2 u){float d=z(u);return vec3((u*2.-1.)*fov*-d,d);}
    void main(){vec3 p=P(vUv);if(-p.z>nf.y*.9){gl_FragColor=vec4(1.,1.,0.,1.);return;}
      vec3 l=P(vUv-vec2(px.x,0.)),r=P(vUv+vec2(px.x,0.)),b=P(vUv-vec2(0.,px.y)),t=P(vUv+vec2(0.,px.y));
      vec3 dx=abs(l.z-p.z)<abs(r.z-p.z)?p-l:r-p,dy=abs(b.z-p.z)<abs(t.z-p.z)?p-b:t-p,n=normalize(cross(dx,dy));
      float a=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832,s=0.;
      for(int i=0;i<18;i++){float k=(float(i)+.5)/18.,q=R*k*k+R*.03,g=float(i)*2.39996+a;vec2 u=vUv+vec2(cos(g),sin(g))*q/(fov*-p.z)*.5;vec3 v=P(u)-p;float d=dot(v,v);
        s+=max(0.,dot(v,n)-.0025*-p.z*.3)/(d+R*R*.004)*q*step(d,R*R*4.);}
      gl_FragColor=vec4(clamp(1.-s*2.1/18.,0.,1.),0.,-p.z,1.);}`;
  const BLUR = `varying vec2 vUv;uniform sampler2D tA;uniform vec2 dir;void main(){vec4 c=texture2D(tA,vUv);float s=c.r,w=1.;for(int i=-3;i<=3;i++){if(i==0)continue;vec4 q=texture2D(tA,vUv+dir*float(i));float k=exp(-abs(q.b-c.b)*60./max(c.b,.1))*exp(-float(i*i)*.12);s+=q.r*k;w+=k;}gl_FragColor=vec4(s/w,0.,c.b,1.);}`;
  const DOWN = `varying vec2 vUv;uniform sampler2D tA;uniform vec2 px;uniform float cut;void main(){vec3 s=vec3(0.);for(int x=0;x<2;x++)for(int y=0;y<2;y++){vec3 c=texture2D(tA,vUv+(vec2(float(x),float(y))-.5)*px*2.).rgb;c=min(c,vec3(24.));if(cut>0.){float m=max(c.r,max(c.g,c.b));c*=smoothstep(cut,cut*2.2,m);}s+=c;}gl_FragColor=vec4(s*.25,1.);}`;
  const GAUSS = `varying vec2 vUv;uniform sampler2D tA;uniform vec2 dir;void main(){vec3 s=texture2D(tA,vUv).rgb*.227;for(int i=1;i<5;i++){float w=i==1?.1946:i==2?.1216:i==3?.054:.0162;s+=(texture2D(tA,vUv+dir*float(i)).rgb+texture2D(tA,vUv-dir*float(i)).rgb)*w;}gl_FragColor=vec4(s,1.);}`;
  const LAST = `varying vec2 vUv;uniform sampler2D tC,tA,tB0,tB1,tB2,tB3;uniform vec3 top,low;uniform float bloom,horizon,asp;uniform vec3 glow;
    vec3 tone(vec3 c){float x=min(c.r,min(c.g,c.b)),o=x<.08?x-6.25*x*x:.04;c-=o;float p=max(c.r,max(c.g,c.b));if(p<.76)return c;float d=.24,q=1.-d*d/(p+d-.76);c*=q/p;float g=1.-1./(.07*(p-q)+1.);return mix(c,vec3(q),g);}
    void main(){vec4 c=texture2D(tC,vUv);float ao=texture2D(tA,vUv).r;vec2 e=(vUv-vec2(.5,horizon))*vec2(asp,1.);
      vec3 bg=mix(low,top,smoothstep(0.,1.,vUv.y));bg+=glow*exp(-dot(e,e)*5.5);
      vec3 col=c.rgb;float m=max(col.r,max(col.g,col.b));vec3 a=vec3(ao);a=mix(a,vec3(1.),smoothstep(1.2,3.,m));vec3 k=clamp(col/max(m,.001),0.,1.);a=pow(a,1.12-.42*k);
      col=bg*(1.-clamp(c.a,0.,1.))+max(col,vec3(0.))*a;col+=(texture2D(tB0,vUv).rgb*.4+texture2D(tB1,vUv).rgb*.32+texture2D(tB2,vUv).rgb*.24+texture2D(tB3,vUv).rgb*.2)*bloom;
      vec2 v=vUv-.5;col*=1.-dot(v,v)*.22;col=tone(col);col=mix(col,col*col*(3.-2.*col),.14);
      col=mix(col*12.92,1.055*pow(max(col,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,col));
      col+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;gl_FragColor=vec4(col,1.);}`;

  K.vista = function (R, scene, cam, o = {}) {
    softShadows(); const full = R.capabilities.isWebGL2 && R.extensions.has("EXT_color_buffer_float") && o.lens !== false;
    R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.outputEncoding = full ? T.LinearEncoding : T.sRGBEncoding; R.toneMapping = full ? T.NoToneMapping : T.ACESFilmicToneMapping; R.setClearColor(0, 0);
    const pm = new T.PMREMGenerator(R); scene.environment = pm.fromScene(room(), .012, .1, 60).texture; pm.dispose();
    const key = new T.DirectionalLight(lin(0xfff1dc), KEY), rim = new T.DirectionalLight(lin(0xbfd2ff), .85), fill = new T.HemisphereLight(lin(0xe9f0ff), lin(0xcbb9a6), .22); key.position.set(-3.6, 7.6, 6.2); rim.position.set(4.5, 4.5, -6); key.castShadow = true; key.shadow.mapSize.set(o.shadow || 2048, o.shadow || 2048); key.shadow.bias = -.0004; key.shadow.normalBias = .012; scene.add(key, key.target, rim, fill);
    /* The ground: it fades into the background, so that the thing stands on something and the page has no edge. The farther
       than the thing, the more it fades: the horizon is a mist and not a line. */
    const fade = W.picture(256, 256, x => { const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, "#fff"); g.addColorStop(.42, "#e8e8e8"); g.addColorStop(.75, "#565656"); g.addColorStop(1, "#000"); x.fillStyle = g; x.fillRect(0, 0, 256, 256); }, true);
    const floor = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshStandardMaterial({ roughness: .55, metalness: 0, transparent: true, alphaMap: fade, envMapIntensity: .55 })); floor.material.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace("#include <alphamap_fragment>", "#include <alphamap_fragment>\ndiffuseColor.a*=smoothstep(.42,1.02,length(cameraPosition)/length(vViewPosition));"); }; floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; floor.renderOrder = -1; scene.add(floor);
    const st = { full, key, rim, fill, floor, level: 0, size: 1.4, opt: {} };
    const ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), page = new T.Scene(), tri = new T.Mesh(new T.PlaneGeometry(2, 2)), mat = (f, u) => new T.ShaderMaterial({ vertexShader: QUAD, fragmentShader: f, uniforms: Object.fromEntries(Object.entries(u).map(([k, v]) => [k, { value: v }])), depthTest: false, depthWrite: false }); tri.frustumCulled = false; page.add(tri);
    const V = (x = 0, y = 0) => new T.Vector2(x, y), m = full && { ao: mat(AO, { tD: null, px: V(), nf: V(), fov: V(), R: .2 }), blur: mat(BLUR, { tA: null, dir: V() }), down: mat(DOWN, { tA: null, px: V(), cut: 0 }), gauss: mat(GAUSS, { tA: null, dir: V() }), last: mat(LAST, { tC: null, tA: null, tB0: null, tB1: null, tB2: null, tB3: null, top: new T.Color(), low: new T.Color(), glow: new T.Color(), bloom: .55, horizon: .5, asp: 1 }) };
    const flat = new T.MeshBasicMaterial(), white = new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1, T.RGBAFormat); white.needsUpdate = true; let B = null, size = [0, 0];
    const target = (w, h, p = {}) => new T.WebGLRenderTarget(Math.max(1, w | 0), Math.max(1, h | 0), { type: T.HalfFloatType, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false, ...p });
    function make(w, h) {
      if (B) Object.values(B).flat().forEach(t => t.dispose()); const ms = new T.WebGLMultisampleRenderTarget(w, h, { type: T.HalfFloatType, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter }); ms.samples = st.level > 1 ? 2 : 4;
      const hw = w >> 1, hh = h >> 1, depth = target(st.level ? hw : w, st.level ? hh : h, { depthBuffer: true, type: T.UnsignedByteType, minFilter: T.NearestFilter, magFilter: T.NearestFilter }); depth.depthTexture = new T.DepthTexture(); depth.depthTexture.type = T.UnsignedIntType;
      B = { ms: [ms], depth: [depth], ao: [target(depth.width, depth.height), target(depth.width, depth.height)], a: [1, 2, 3, 4].map(i => target(w >> i + 0, h >> i + 0)), b: [1, 2, 3, 4].map(i => target(w >> i, h >> i)) }; size = [w, h, st.level];
    }
    const pass = (q, to, u) => { for (const k in u) { const v = q.uniforms[k].value; v && v.isVector2 && Array.isArray(u[k]) ? v.set(...u[k]) : q.uniforms[k].value = u[k]; } tri.material = q; R.setRenderTarget(to || null); R.render(page, ortho); };
    st.look = q => {
      st.opt = q; const s = st.size = q.size || 1.4, [a, b] = q.sky || ["#cfe6fb", "#ffffff"]; if (m) { m.last.uniforms.top.value = lin(a); m.last.uniforms.low.value = lin(b); m.last.uniforms.glow.value = lin(q.glow || "#ffffff").multiplyScalar(q.glowing === undefined ? .16 : q.glowing); m.last.uniforms.bloom.value = q.bloom === undefined ? .45 : q.bloom; } else scene.background = lin(b);
      floor.material.color = lin(q.floor || b); floor.scale.setScalar(s * 7); floor.visible = q.ground !== false; const n = q.night || 0; key.intensity = KEY * (1 - n * .72); key.color = lin(n ? 0xc9d3ff : 0xfff1dc); rim.intensity = .85 + n * .9; fill.intensity = .22 * (1 - n * .4); st.dim = AIR * (1 - n * .62); scene.traverse(e => { const w = e.material; if (w && w.envMapIntensity !== undefined) { if (w.userData.env0 === undefined) w.userData.env0 = w.envMapIntensity; w.envMapIntensity = w.userData.env0 * st.dim; } });
      const c = key.shadow.camera, r = s * (q.reach || 1.15); Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: 1, far: 11 + r * 2.2 }); c.updateProjectionMatrix(); key.target.position.set(0, s * .42, 0); key.shadow.needsUpdate = true; key.shadow.normalBias = .006 * s; };
    st.render = (w, h, ratio = 1) => {
      R.setPixelRatio(ratio); R.setSize(w, h, false); if (!full) { R.setRenderTarget(null); R.render(scene, cam); return; }
      const pw = Math.floor(w * ratio), ph = Math.floor(h * ratio); if (size[0] !== pw || size[1] !== ph || size[2] !== st.level) make(pw, ph);
      R.setRenderTarget(B.ms[0]); R.clear(); R.render(scene, cam);
      let ao = white; if (st.level < 3) {
        W.CLEAR.forEach(q => { q.visible = false; }); const auto = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false; scene.overrideMaterial = flat; const f = floor.renderOrder; R.setRenderTarget(B.depth[0]); R.clear(); R.render(scene, cam); scene.overrideMaterial = null; R.shadowMap.autoUpdate = auto; floor.renderOrder = f; W.CLEAR.forEach(q => { q.visible = true; });
        const t = Math.tan(cam.fov * Math.PI / 360), d = B.depth[0]; pass(m.ao, B.ao[0], { tD: d.depthTexture, px: [1 / d.width, 1 / d.height], nf: [cam.near, cam.far], fov: [t * cam.aspect, t], R: st.size * .16 }); pass(m.blur, B.ao[1], { tA: B.ao[0].texture, dir: [1.2 / d.width, 0] }); pass(m.blur, B.ao[0], { tA: B.ao[1].texture, dir: [0, 1.2 / d.height] }); ao = B.ao[0].texture; }
      let from = B.ms[0]; for (let i = 0; i < 4; i++) { const a = B.a[i], b = B.b[i]; pass(m.down, a, { tA: from.texture, px: [.5 / a.width, .5 / a.height], cut: i ? 0 : 1.15 }); pass(m.gauss, b, { tA: a.texture, dir: [1 / a.width, 0] }); pass(m.gauss, a, { tA: b.texture, dir: [0, 1 / a.height] }); from = a; }
      pass(m.last, null, { tC: B.ms[0].texture, tA: ao, tB0: B.a[0].texture, tB1: B.a[1].texture, tB2: B.a[2].texture, tB3: B.a[3].texture, asp: w / h });
    };
    return st;
  };
})();
