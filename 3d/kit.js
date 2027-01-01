/* m3d: the common base of the 3D models of the tuisku tools (characters, things, icons, scenery).
   Copied from Mascotas (claude/3d-base a69f248); only the ink and the first stage changed.

   A model is code, never a downloaded file: ``m3d.define(id, {kind, build})``. The kit gives the pieces (``ball``,
   ``egg``, ``slab``, ``svg``…), the face with its eight moods, a rig with arms and legs, and the movements every model
   shares (``idle``, ``wave``, ``walk``, ``jump``…). A model only adds its shape and what it alone does.

   Units: 100 units of today's drawing = 1; the feet at y = 0; the model looks at +z. ``L`` is the side of x > 0 (the
   right of the screen). The rules for whoever writes a model are in ``3d/README.md``. */
(function () {
  "use strict";
  const T = window.THREE;
  if (!T) return;
  const INK = window.M3D_INK || 0x16263a, PI = Math.PI, clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- materials: one for everything opaque (the colour goes in the vertices), one for the dark line ---------- */
  const SKIN = new T.MeshPhongMaterial({ vertexColors: true, shininess: 50, specular: 0x40372f });
  const LINE = new T.ShaderMaterial({
    side: T.BackSide, uniforms: { w: { value: 0.026 } },
    vertexShader: "uniform float w;void main(){vec4 p=modelViewMatrix*vec4(position,1.);p.xyz+=normalize(normalMatrix*normal)*w;gl_Position=projectionMatrix*p;}",
    fragmentShader: "void main(){gl_FragColor=vec4(" + [16, 8, 0].map(s => ((INK >> s & 255) / 255).toFixed(4)).join(",") + ",1.);}"
  });
  const glass = (color, opacity) => new T.MeshPhongMaterial({ color, transparent: true, opacity, shininess: 110, specular: 0xffffff, depthWrite: false });

  /* ---------- shapes ---------- */
  const BALLS = [[24, 16], [14, 9], [8, 6]].map(a => new T.SphereGeometry(1, a[0], a[1]));
  const CYL = new T.CylinderGeometry(1, 1, 1, 20), CONE = new T.ConeGeometry(1, 1, 20);
  /* A body of revolution: half width, half height, k > 0 wider at the bottom; ``from``/``to`` (0 bottom, 1 top) cut it. */
  function egg(w, h, k = 0, from = 0, to = 1) {
    const v = [], n = Math.max(5, Math.round(22 * (to - from)));
    for (let i = 0; i <= n; i++) { const t = PI * (from + (to - from) * i / n); v.push(new T.Vector2(Math.max(0, w * Math.sin(t) * (1 + k * Math.cos(t))), -h * Math.cos(t))); }
    return new T.LatheGeometry(v, 32);
  }
  /* How far forward the surface of that egg is at (x, y): to lay eyes, spots or buttons on it. */
  const skin = (w, h, k = 0) => (x, y) => { const c = clamp(-y / h, -1, 1), r = w * Math.sqrt(1 - c * c) * (1 + k * c); return Math.sqrt(Math.max(0, r * r - x * x)); };
  const lathe = (pts, seg = 24) => new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), seg);
  const DROP = lathe([[0, 0], [.05, .02], [.085, .07], [.096, .13], [.082, .19], [.054, .26], [.024, .32], [0, .37]], 16);
  function round(w, h, r) {
    const s = new T.Shape(), x = w / 2, y = h / 2; r = Math.min(r, x, y);
    s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y);
    s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); return s;
  }
  function thick(shapes, depth, bevel = .03, curve = 6, grow = 0) {
    const g = new T.ExtrudeGeometry(shapes, { depth: Math.max(.002, depth - bevel * 2), bevelEnabled: bevel > 0, bevelSize: bevel, bevelOffset: grow - bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: curve });
    g.translate(0, 0, -depth / 2 + bevel); return g;
  }
  const slab = (w, h, d, r = .08, bevel = .04) => thick(round(w, h, r), d, bevel);
  const tube = (pts, r = .03, closed = false, seg) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(p[0], p[1], p[2] || 0)), closed), seg || Math.max(8, pts.length * 4), r, 7, closed);
  const ring = (r, t, arc = PI * 2) => new T.TorusGeometry(r, t, 8, 28, arc);

  /* A tube with its own thickness at each point (``rad``: a list) and round ends: tentacles, horns, tails, trunks.
     ``flat``: its depth over its width; ``n``, ``m``: rings and sides. */
  function sweep(pts, rad, flat = 1, n = 14, m = 8, ref = [0, 0, 1]) {
    const c = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(p[0], p[1], p[2] || 0))), P = [], I = [], rows = [[0, 0, -1], [0, .5, -.87], [0, .87, -.5]];
    for (let i = 0; i <= n; i++) rows.push([i, 1, 0]); rows.push([n, .87, .5], [n, .5, .87], [n, 0, 1]);
    rows.forEach(([i, s, e], j) => { const q = i / n * (rad.length - 1), b = Math.min(rad.length - 2, Math.floor(q)), r = rad[b] + (rad[b + 1] - rad[b]) * (q - b), o = c.getPointAt(i / n), t = c.getTangentAt(i / n), N = new T.Vector3(...ref).addScaledVector(t, -t.dot(new T.Vector3(...ref))).normalize(), B = t.clone().cross(N);
      for (let k = 0; k < m; k++) { const a = k / m * PI * 2, v = o.clone().addScaledVector(N, Math.cos(a) * r * s * flat).addScaledVector(B, Math.sin(a) * r * s).addScaledVector(t, e * r); P.push(v.x, v.y, v.z); if (j) { const x = (j - 1) * m + k, y = (j - 1) * m + (k + 1) % m; I.push(x, y, x + m, y, y + m, x + m); } } });
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
  }
  /* A piece of skin laid on a body, ``lift`` above it: a belly, a spot, the disc of an eye. ``z``: the ``skin`` of that body. */
  function patch(z, x, y, w, h, lift = .012, n = 22) {
    const P = [], I = [], rings = [0, .5, .85, .97, 1], e = .004;
    rings.forEach((t, i) => { for (let j = 0; j < n; j++) { const a = j / n * PI * 2, X = x + w * t * Math.cos(a), Y = y + h * t * Math.sin(a), Z = z(X, Y), dx = (z(X + e, Y) - z(X - e, Y)) / 2 / e, dy = (z(X, Y + e) - z(X, Y - e)) / 2 / e, l = (i === rings.length - 1 ? -.012 : lift) / Math.hypot(dx, dy, 1); P.push(X - dx * l, Y - dy * l, Z + l); } });
    for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + (j + 1) % n; I.push(a, a + n, b + n, a, b + n, b); }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
  }

  /* ---------- today's SVG, puffed up: for icons, accessories and small things ---------- */
  const NUM = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };
  function pathOf(d) {
    const sp = new T.ShapePath(), out = { path: sp, closed: false };
    let x = 0, y = 0, sx = 0, sy = 0, px = 0, py = 0, last = "";
    (d.match(/[a-zA-Z][^a-zA-Z]*/g) || []).forEach(part => {
      const c = part[0], C = c.toUpperCase(), rel = c !== C;
      let n = [];
      if (C === "A") { const re = /\s*,?\s*([-+]?[\d.]+(?:e[-+]?\d+)?)\s*,?\s*([-+]?[\d.]+(?:e[-+]?\d+)?)\s*,?\s*([-+]?[\d.]+)\s*,?\s*([01])\s*,?\s*([01])\s*,?\s*([-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?)\s*,?\s*([-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?)/g; let m; while ((m = re.exec(part.slice(1)))) n.push(...m.slice(1).map(Number)); }
      else n = (part.slice(1).match(/[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi) || []).map(Number);
      const step = NUM[C]; let i = 0;
      do {
        const a = n.slice(i, i + step), k = i && C === "M" ? "L" : C; i += step;
        if (step && a.length < step) break;
        const X = v => rel ? x + v : v, Y = v => rel ? y + v : v;
        if (k === "M") { x = X(a[0]); y = Y(a[1]); sx = x; sy = y; sp.moveTo(x, y); }
        else if (k === "L") { x = X(a[0]); y = Y(a[1]); sp.lineTo(x, y); }
        else if (k === "H") { x = X(a[0]); sp.lineTo(x, y); }
        else if (k === "V") { y = Y(a[0]); sp.lineTo(x, y); }
        else if (k === "Z") { x = sx; y = sy; sp.lineTo(x, y); if (sp.currentPath) sp.currentPath.autoClose = true; out.closed = true; }
        else if (k === "C" || k === "S") {
          const s = k === "S", c1 = s ? (/[CS]/.test(last) ? [2 * x - px, 2 * y - py] : [x, y]) : [X(a[0]), Y(a[1])], q = s ? a : a.slice(2);
          px = X(q[0]); py = Y(q[1]); const ex = X(q[2]), ey = Y(q[3]); sp.bezierCurveTo(c1[0], c1[1], px, py, ex, ey); x = ex; y = ey;
        } else if (k === "Q" || k === "T") {
          const t = k === "T", c1 = t ? (/[QT]/.test(last) ? [2 * x - px, 2 * y - py] : [x, y]) : [X(a[0]), Y(a[1])], q = t ? a : a.slice(2);
          px = c1[0]; py = c1[1]; const ex = X(q[0]), ey = Y(q[1]); sp.quadraticCurveTo(px, py, ex, ey); x = ex; y = ey;
        } else if (k === "A") { const ex = X(a[5]), ey = Y(a[6]); arc(sp, x, y, Math.abs(a[0]), Math.abs(a[1]), a[2] * PI / 180, a[3], a[4], ex, ey); x = ex; y = ey; }
        last = k;
      } while (i < n.length);
    });
    return out;
  }
  function arc(sp, x0, y0, rx, ry, phi, large, sweep, x, y) {
    if (!rx || !ry || (x0 === x && y0 === y)) { sp.lineTo(x, y); return; }
    const c = Math.cos(phi), s = Math.sin(phi), dx = (x0 - x) / 2, dy = (y0 - y) / 2, u = c * dx + s * dy, v = -s * dx + c * dy;
    const l = u * u / (rx * rx) + v * v / (ry * ry); if (l > 1) { rx *= Math.sqrt(l); ry *= Math.sqrt(l); }
    const q = Math.max(0, (rx * rx * ry * ry - rx * rx * v * v - ry * ry * u * u) / (rx * rx * v * v + ry * ry * u * u)), f = (large === sweep ? -1 : 1) * Math.sqrt(q);
    const a = f * rx * v / ry, b = -f * ry * u / rx, cx = c * a - s * b + (x0 + x) / 2, cy = s * a + c * b + (y0 + y) / 2;
    const t0 = Math.atan2((v - b) / ry, (u - a) / rx); let dt = Math.atan2((-v - b) / ry, (-u - a) / rx) - t0;
    if (!sweep && dt > 0) dt -= 2 * PI; if (sweep && dt < 0) dt += 2 * PI;
    const n = Math.max(3, Math.ceil(Math.abs(dt) / (PI / 8)));
    for (let i = 1; i <= n; i++) { const t = t0 + dt * i / n, p = rx * Math.cos(t), r = ry * Math.sin(t); sp.lineTo(c * p - s * r + cx, s * p + c * r + cy); }
  }
  const kids = e => [...e.children].filter(q => !/^(defs|clipPath|mask|title|desc|style|metadata|text)$/.test(q.tagName));
  function hex(v, doc) {
    if (!v || v === "none" || v === "transparent") return null;
    const u = /url\(["']?#([^"')]+)/.exec(v);
    if (u) { const g = doc.getElementById(u[1]), st = g && [...g.querySelectorAll("stop")], m = st && st[Math.floor(st.length / 2)]; return m ? hex(m.getAttribute("stop-color") || m.style.stopColor, doc) : null; }
    if (v === "currentColor") return INK;
    try { return new T.Color(v).getHex(); } catch (e) { return INK; }
  }
  /* ``svg(g, text, {size, depth, step, line})``: every filled shape becomes a slice with thickness, each a little in
     front of the one below, and every loose stroke a round tube. The result is centred at x = 0 and stands on y = 0. */
  function svg(g, text, o = {}) {
    const doc = new DOMParser().parseFromString(text, "image/svg+xml"), el = doc.documentElement, vb = (el.getAttribute("viewBox") || "0 0 24 24").trim().split(/[\s,]+/).map(Number);
    const S = (o.size || 1) / Math.max(vb[2], vb[3]), depth = o.depth || .16, step = o.step || .03, holder = new T.Group(); let level = 0;
    const base = new T.Matrix4().makeScale(S, -S, 1); base.setPosition(-(vb[0] + vb[2] / 2) * S, (vb[1] + vb[3]) * S, 0);
    const mat = s => { const m = new T.Matrix4(); (s || "").replace(/(\w+)\(([^)]*)\)/g, (_, f, a) => { const n = a.trim().split(/[\s,]+/).map(Number), q = new T.Matrix4();
      if (f === "translate") q.makeTranslation(n[0], n[1] || 0, 0); else if (f === "scale") q.makeScale(n[0], n.length > 1 ? n[1] : n[0], 1);
      else if (f === "rotate") { q.makeRotationZ(n[0] * PI / 180); if (n.length > 2) q.premultiply(new T.Matrix4().makeTranslation(n[1], n[2], 0)).multiply(new T.Matrix4().makeTranslation(-n[1], -n[2], 0)); }
      else if (f === "matrix") q.set(n[0], n[2], 0, n[4], n[1], n[3], 0, n[5], 0, 0, 1, 0, 0, 0, 0, 1); m.multiply(q); return ""; }); return m; };
    const num = (e, k, d = 0) => { const v = parseFloat(e.getAttribute(k)); return isNaN(v) ? d : v; };
    const dOf = e => { const n = e.tagName;
      if (n === "path") return e.getAttribute("d");
      if (n === "circle" || n === "ellipse") { const x = num(e, "cx"), y = num(e, "cy"), a = num(e, n === "circle" ? "r" : "rx"), b = num(e, n === "circle" ? "r" : "ry"); return `M${x - a},${y}A${a},${b} 0 1 1 ${x + a},${y}A${a},${b} 0 1 1 ${x - a},${y}Z`; }
      if (n === "rect") { const x = num(e, "x"), y = num(e, "y"), w = num(e, "width"), h = num(e, "height"), r = Math.min(num(e, "rx", num(e, "ry")), w / 2, h / 2); return r ? `M${x + r},${y}H${x + w - r}A${r},${r} 0 0 1 ${x + w},${y + r}V${y + h - r}A${r},${r} 0 0 1 ${x + w - r},${y + h}H${x + r}A${r},${r} 0 0 1 ${x},${y + h - r}V${y + r}A${r},${r} 0 0 1 ${x + r},${y}Z` : `M${x},${y}H${x + w}V${y + h}H${x}Z`; }
      if (n === "line") return `M${num(e, "x1")},${num(e, "y1")}L${num(e, "x2")},${num(e, "y2")}`;
      if (n === "polyline" || n === "polygon") return "M" + e.getAttribute("points").trim().replace(/\s+/g, " ") + (n === "polygon" ? "Z" : ""); return ""; };
    (function walk(e, M, st) {
      const get = k => (e.style && e.style[k.replace(/-(\w)/g, (_, c) => c.toUpperCase())]) || e.getAttribute(k), s = { ...st };
      for (const k of ["fill", "stroke", "stroke-width", "opacity"]) { const v = get(k); if (v) s[k] = k === "opacity" ? st.opacity * parseFloat(v) : v; }
      M = M.clone().multiply(mat(e.getAttribute("transform")));
      const d = dOf(e);
      if (d && s.opacity > .3) {
        const p = pathOf(d), fill = hex(s.fill, doc), stroke = hex(s.stroke, doc), A = base.clone().multiply(M), k = Math.sqrt(Math.abs(A.determinant())), sw = parseFloat(s["stroke-width"] || 1);
        const at = (x, y) => { const v = new T.Vector3(x, y, 0).applyMatrix4(A); return new T.Vector2(v.x, v.y); };
        const subs = p.path.subPaths.map(q => ({ pts: q.getPoints(5).map(v => at(v.x, v.y)).filter((v, i, a) => !i || v.distanceTo(a[i - 1]) > 1e-4), closed: q.autoClose })).filter(q => q.pts.length > 1);
        if (fill !== null && subs.length) {
          
          const area = subs.map(q => T.ShapeUtils.area(q.pts)), big = area.reduce((a, b) => Math.abs(b) > Math.abs(a) ? b : a, 0);
          const shapes = solids(subs.map(q => q.pts), area);
          const dd = depth + level * step * 2, bev = Math.min(.025, Math.sqrt(Math.abs(big)) * .12);
          if (shapes.length) { const edge = stroke !== null && stroke !== INK ? Math.max(.012, sw * k / 2) : 0, line = o.line !== false && stroke !== null || o.line === true;
            if (edge) { put(holder, thick(shapes, dd, bev, 1, edge), stroke, { line }); if (Math.sqrt(Math.abs(big)) > edge * 5) put(holder, thick(shapes, dd + .02, .008, 1, -edge), fill, { line: false }); }
            else put(holder, thick(shapes, dd, bev, 1), fill, { line }); level++; }
        }
        if (stroke !== null && fill === null) { const z = level ? depth / 2 + level * step : 0;
          subs.forEach(q => { const v = q.pts.map(c => new T.Vector3(c.x, c.y, z)); const cu = new T.CurvePath(); for (let i = 1; i < v.length; i++) cu.add(new T.LineCurve3(v[i - 1], v[i])); if (v.length < 2) return;
            const r = Math.max(.012, sw * k / 2); put(holder, new T.TubeGeometry(new T.CatmullRomCurve3(even(v, r)), Math.min(60, v.length * 3), r, 7, false), stroke, { line: false }); [v[0], v[v.length - 1]].forEach(e2 => ball(holder, stroke, [e2.x, e2.y, e2.z], r, { line: false })); }); }
      }
      kids(e).forEach(c => walk(c, M, s));
    })(el, new T.Matrix4(), { fill: "#000", stroke: "none", "stroke-width": "1", opacity: 1 });
    g.add(holder); return holder;
  }
  /* An outline of the drawing (the ``d`` of its path) blown up like a cushion: leaves, clouds, stains. ``depth``: half its
     thickness; o: ``mid`` and ``ground`` (the x and the y of the drawing that are 0 here), ``unit`` (.01), ``n`` points,
     ``rings``, ``bend(x, y)``. ``geometry.z(x, y)`` is its surface, to lay things on it. */
  function puff(d, depth, o = {}) {
    const U = o.unit || .01, ground = o.ground || 0, X = x => (x - (o.mid || 0)) * U, cos = Math.cos, sin = Math.sin;
    const n = o.n || 28, rings = o.rings || 4, bend = o.bend || (() => 0), raw = pathOf(d).path.subPaths[0].getPoints(8).map(v => [X(v.x), (ground - v.y) * U]), len = [0];
    raw.push(raw[0]); for (let i = 1; i < raw.length; i++) len.push(len[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]));
    let pts = []; for (let i = 0, j = 1; i < n; i++) { const w = i / n * len[len.length - 1]; while (len[j] < w) j++; const q = (w - len[j - 1]) / (len[j] - len[j - 1] || 1); pts.push([raw[j - 1][0] + (raw[j][0] - raw[j - 1][0]) * q, raw[j - 1][1] + (raw[j][1] - raw[j - 1][1]) * q]); }
    if (pts.reduce((s, p, i) => { const q = pts[(i + 1) % n]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) < 0) pts = pts.reverse();
    const c = o.c ? [X(o.c[0]), (ground - o.c[1]) * U] : pts.reduce((s, p) => [s[0] + p[0] / n, s[1] + p[1] / n], [0, 0]), P = [], I = [], add = (x, y, z) => P.push(x, y, z + bend(x, y));
    pts.forEach(p => add(p[0], p[1], 0)); for (const s of [1, -1]) { for (let j = 1; j < rings; j++) { const q = j / rings * PI / 2, k = cos(q) ** .75; pts.forEach(p => add(c[0] + (p[0] - c[0]) * k, c[1] + (p[1] - c[1]) * k, s * depth * sin(q))); } add(c[0], c[1], s * depth); }
    const at = (s, j, i) => j ? n + s * ((rings - 1) * n + 1) + (j - 1) * n + i % n : i % n;
    for (const s of [0, 1]) for (let i = 0; i < n; i++) { const tri = (a, b, e) => I.push(...(s ? [a, e, b] : [a, b, e])); for (let j = 0; j < rings - 1; j++) { tri(at(s, j, i), at(s, j, i + 1), at(s, j + 1, i + 1)); tri(at(s, j, i), at(s, j + 1, i + 1), at(s, j + 1, i)); } tri(at(s, rings - 1, i), at(s, rings - 1, i + 1), n + s * ((rings - 1) * n + 1) + (rings - 1) * n); }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
    g.z = (x, y) => { const dx = x - c[0], dy = y - c[1], q = Math.atan2(dy, dx), far = Math.hypot(dx, dy); let best = 9, R = 1; pts.forEach(p => { const e = Math.abs(Math.atan2(sin(Math.atan2(p[1] - c[1], p[0] - c[0]) - q), cos(Math.atan2(p[1] - c[1], p[0] - c[0]) - q))); if (e < best) { best = e; R = Math.hypot(p[0] - c[0], p[1] - c[1]); } }); const k = Math.min(1, (far / R) ** (1 / .75)); return depth * Math.sqrt(1 - k * k) + bend(x, y); };
    return g;
  }
  /* Which outlines are bodies and which are holes: a hole lies inside a body and turns the other way. */
  function solids(polys, area) {
    const inside = (p, q) => { let c = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) if ((q[i].y > p.y) !== (q[j].y > p.y) && p.x < (q[j].x - q[i].x) * (p.y - q[i].y) / (q[j].y - q[i].y) + q[i].x) c = !c; return c; };
    const home = polys.map((p, i) => { let best = -1; polys.forEach((q, j) => { if (j !== i && area[i] * area[j] < 0 && Math.abs(area[j]) > Math.abs(area[i]) && inside(p[0], q) && inside(p[p.length >> 1], q) && (best < 0 || Math.abs(area[j]) < Math.abs(area[best]))) best = j; }); return best; });
    const made = polys.map((p, i) => home[i] < 0 && Math.abs(area[i]) > 1e-5 ? new T.Shape(p) : null);
    polys.forEach((p, i) => { if (home[i] >= 0 && made[home[i]] && Math.abs(area[i]) > 1e-5) made[home[i]].holes.push(new T.Path(p)); }); return made.filter(Boolean);
  }
  /* Corners stay corners: extra points right next to each vertex of a stroke. */
  function even(v, r) { const o = [v[0]]; for (let i = 1; i < v.length; i++) { const a = v[i - 1], b = v[i], d = a.distanceTo(b), e = Math.min(.35, r / Math.max(d, 1e-6)); if (d > r * 2) o.push(a.clone().lerp(b, e), a.clone().lerp(b, 1 - e)); o.push(b); } return o; }

  /* ---------- putting pieces ---------- */
  /* ``color``: a hex, ``[top, middle, bottom]`` for a gradient, or a material of your own (glass). ``o``: p, r, s, line,
     skin (true: what the rainbow paints). */
  function put(g, geo, color, o = {}) {
    const own = color && color.isMaterial, m = new T.Mesh(geo, own ? color : SKIN), s = o.s === undefined ? 1 : o.s;
    m.position.set(...(o.p || [0, 0, 0])); m.rotation.set(...(o.r || [0, 0, 0])); Array.isArray(s) ? m.scale.set(...s) : m.scale.setScalar(s);
    m.castShadow = !own; m.receiveShadow = !own; m.userData = { color, line: o.line !== false && !own, skin: !!o.skin, own }; g.add(m); return m;
  }
  function ball(g, color, p, s, o = {}) { s = Array.isArray(s) ? s : [s, s, s]; const q = [...s].sort((a, b) => b - a)[1]; return put(g, BALLS[o.low === undefined ? (q < .06 ? 2 : q < .2 ? 1 : 0) : o.low], color, { ...o, p, s }); }
  const rod = (g, color, a, b, r, o = {}) => { const A = new T.Vector3(...a), B = new T.Vector3(...b), m = put(g, CYL, color, { ...o, s: [r, A.distanceTo(B), r] }); m.position.copy(A).lerp(B, .5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.sub(A).normalize()); return m; };
  /* A word or a number on a flat face. The font is the one of the page. */
  function text(g, str, w, h, o = {}) {
    const c = document.createElement("canvas"), k = 160; c.width = Math.ceil(w * k); c.height = Math.ceil(h * k); const x = c.getContext("2d");
    const font = o.font || window.M3D_FONT || "Fredoka"; let px = c.height * .8; x.font = `700 ${px}px ${font}, sans-serif`; const tw = x.measureText(str).width; if (tw > c.width * .94) px *= c.width * .94 / tw;
    x.font = `700 ${px}px ${font}, sans-serif`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = o.color || "#" + INK.toString(16).padStart(6, "0"); x.fillText(str, c.width / 2, c.height * .54);
    const t = new T.CanvasTexture(c); t.minFilter = T.LinearFilter; t.anisotropy = 4;
    const m = put(g, new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, transparent: true }), o); return m;
  }

  /* ---------- the rig: named joints that the movements turn ---------- */
  function joint(parent, name, p) { const n = new T.Group(); n.position.set(...(p || [0, 0, 0])); n.userData.joint = name; parent.add(n); return n; }
  function rig() {
    const root = new T.Group(), r = { root, joints: {}, swings: [], standing: [], anchors: {}, face: null };
    root.userData.joint = "root";
    r.body = r.joints.body = joint(root, "body");
    /* ``add("armL", parent, [x, y, z])``: the joint sits at the shoulder or the hip and what you hang goes down from it. */
    r.add = (name, parent, p) => (r[name] = r.joints[name] = joint(parent || r.body, name, p));
    /* What moves by itself all the time: a flame, leaves, ears, tentacles. */
    r.sway = (n, o = {}) => { r.swings.push({ n, axis: "rz", amp: .08, speed: 3, phase: r.swings.length * 1.7, ...o }); return n; };
    /* What stands on the floor beside the model (a crane, a blackboard): it stays there while the model jumps or falls, and
       the screen can leave it out with ``make(id, {props: false})``. */
    r.planted = (name, p) => { const n = r.add(name, root, p); r.standing.push(n); return n; };
    r.anchor = (name, parent, p) => (r.anchors[name] = joint(parent || r.body, "anchor-" + name, p));
    return r;
  }
  /* The two little legs and the two little arms of almost every pet. */
  function limbs(r, color, o = {}) {
    const a = { armX: .46, armY: .62, arm: [.085, .15, .085], legX: .18, foot: [.15, .085, .19], line: true, ...o }, c2 = o.footColor || color;
    for (const [s, d] of [["L", 1], ["R", -1]]) {
      if (a.arm) { const j = r.add("arm" + s, r.body, [a.armX * d, a.armY, .06]); j.rotation.z = .3 * d; ball(j, color, [0, -a.arm[1] * .8, 0], a.arm, { skin: true }); r.anchors["hand" + s] = joint(j, "anchor-hand" + s, [0, -a.arm[1] * 1.6, 0]); }
      if (a.foot) { const j = r.add("leg" + s, r.root, [a.legX * d, .16, .02]); ball(j, c2, [0, -.075, .08], a.foot, { skin: true }); }
    }
    return r;
  }

  /* ---------- the face: the same eyes for the 17 species, with the eight moods of ``expressions/`` ---------- */
  const STAR = "M0,-9 L2.7,-3 L9.2,-2.8 L4.2,1.5 L5.8,7.8 L0,4.3 L-5.8,7.8 L-4.2,1.5 L-9.2,-2.8 L-2.7,-3 Z";
  function face(r, parent, z, o = {}) {
    const a = { y: 0, s: 1.12, cheek: 0xe8505f, lid: 0xdc6326, mouth: true, mouthY: -.175, ...o }, s = a.s, f = joint(parent, "face"), eyes = [];
    for (const d of [-1, 1]) {
      const x = .15 * s * d, e = joint(f, "eye", [x, a.y, z(x, a.y) - .012]); e.rotation.y = d * .3; const v = {};
      const state = n => (v[n] = joint(e, "mood-" + n));
      const white = g => { put(g, BALLS[1], INK, { s: [.118 * s + .017, .138 * s + .017, .034 * s], line: false }); put(g, BALLS[1], 0xffffff, { s: [.118 * s, .138 * s, .055 * s], line: false }); };
      const shine = (g, k, y) => { ball(g, 0xffffff, [.032 * s, y + .036 * s, .064 * s], [.032 * k * s, .032 * k * s, .012 * s], { line: false }); ball(g, 0xffffff, [-.024 * s, y - .04 * s, .062 * s], [.016 * s, .016 * s, .01 * s], { line: false }); };
      let g = state("open"); white(g); const pupil = joint(g, "pupil"); ball(pupil, INK, [0, -.01 * s, .036 * s], [.074 * s, .088 * s, .03 * s], { line: false }); shine(pupil, 1, -.01 * s); v.pupil = pupil;
      g = state("star"); white(g); put(g, thick(starShape(.0096 * s), .03, .006), 0xffd23d, { p: [0, 0, .065 * s] });
      g = state("up"); put(g, tube([[-.1 * s, -.03 * s, .01], [0, .055 * s, .035], [.1 * s, -.03 * s, .01]], .022 * s), INK, { line: false });
      g = state("down"); put(g, tube([[-.1 * s, .02 * s, .01], [0, -.05 * s, .035], [.1 * s, .02 * s, .01]], .022 * s), INK, { line: false });
      g = state("tired"); white(g); ball(g, INK, [0, -.055 * s, .036 * s], [.064 * s, .064 * s, .03 * s], { line: false }); ball(g, 0xffffff, [.028 * s, -.035 * s, .064 * s], [.02 * s, .02 * s, .01], { line: false }); put(g, egg(.128 * s, .146 * s, 0, .52, 1), a.lid, { s: [1, 1, .56] });
      g = state("spiral"); white(g); const sp = []; for (let i = 0; i <= 30; i++) { const q = i / 30 * PI * 4.4, l = (.012 + .072 * i / 30) * s; sp.push([Math.cos(q) * l, Math.sin(q) * l * 1.1, .062 * s - l * l * 2]); } const w = joint(g, "whirl"); put(w, tube(sp, .011 * s, false, 46), INK, { line: false }); v.whirl = w;
      eyes.push(v); e.userData.v = v;
      if (a.cheek !== null) { const cx = .27 * s * d, cy = a.y - .15 * s; put(f, BALLS[2], new T.MeshPhongMaterial({ color: a.cheek, transparent: true, opacity: .62, shininess: 10 }), { p: [cx, cy, z(cx, cy) - .004], s: [.066 * s, .043 * s, .022], r: [0, d * .6, 0] }); }
    }
    const my = a.y + a.mouthY * s, mouths = {};
    if (a.mouth) {
      let g = mouths.smile = joint(f, "mouth-smile"); put(g, onSkin(z, [[-.075, 0], [-.04, -.034], [0, -.045], [.04, -.034], [.075, 0]].map(p => [p[0] * s, my + p[1] * s]), .013), INK, { line: false });
      g = mouths.open = joint(f, "mouth-open", [0, my - .02 * s, z(0, my) - .012]); ball(g, 0x8f1f2c, [0, 0, 0], [.07 * s, .06 * s, .03]); ball(g, 0xff8fa3, [0, -.028 * s, .02], [.042 * s, .024 * s, .014], { line: false });
      g = mouths.sad = joint(f, "mouth-sad"); put(g, onSkin(z, [[-.055, -.03], [0, 0], [.055, -.03]].map(p => [p[0] * s, my + p[1] * s]), .013), INK, { line: false });
    }
    const MOOD = { happy: ["open", "smile"], celebrate: ["star", "open"], eating: ["up", "open"], asleep: ["down", "smile"], tired: ["tired", "sad"], hungry: ["open", "sad"], dizzy: ["spiral", "sad"], cuddle: ["up", "smile"] };
    r.face = { node: f, eyes, mouths, moods: Object.keys(MOOD), mood: "", set(m) { const q = MOOD[m] || MOOD.happy; this.mood = m; eyes.forEach(v => { for (const k of ["open", "star", "up", "down", "tired", "spiral"]) v[k].visible = k === q[0]; }); for (const k in mouths) mouths[k].visible = k === q[1]; this.look = m === "hungry" ? .04 * s : 0; } };
    r.face.set("happy"); return r.face;
  }
  function starShape(k) { const p = pathOf(STAR).path.subPaths[0].getPoints(1), s = new T.Shape(); p.slice(0, -1).forEach((v, i) => i ? s.lineTo(v.x * k, -v.y * k) : s.moveTo(v.x * k, -v.y * k)); return s; }
  const onSkin = (z, pts, r) => tube(pts.map(p => [p[0], p[1], z(p[0], p[1]) + .006]), r);

  /* ---------- the movements ---------- */
  /* ``f(a, k, t, r)``: ``a(joint, axis, value)`` adds to the rest pose; ``k`` goes from 0 to 1; ``t``, in seconds.
     Axes: x y z (moves), rx ry rz (turns), sx sy sz (scale, 0 = as it is). ``mood``: the face meanwhile. */
  const sin = Math.sin, up = k => sin(clamp(k, 0, 1) * PI);
  const squash = (a, v) => { a("body", "sy", -v); a("body", "sx", v * .5); a("body", "sz", v * .5); };
  const MOVES = {
    /* Alive: smile (from head to foot, with the best smile its face has), hop and wiggle. From the base of Mascotas, 1-1-2027. */
    smile: { dur: 2.2, f(a, k, t) { const u = Math.min(1, k * 7, (1 - k) * 5), s = sin(t * 5.2), h = Math.abs(sin(t * 10.4)); a("body", "rz", .1 * u * s); a("body", "x", .03 * u * s); a("body", "y", .03 * u * h); squash(a, u * .035 * (1 - h)); a("armL", "rz", u * (.75 + .18 * s)); a("armR", "rz", -u * (.75 - .18 * s)); a("armL", "rx", -.35 * u); a("armR", "rx", -.35 * u); }, mood: ["laugh", "smile", "cuddle", "celebrate", "happy"] },
    hop: { dur: 1.2, f(a, k) { const h = k < .16 || k > .9 ? 0 : k < .6 ? up((k - .16) / .44) : .28 * up((k - .6) / .3), c = k < .16 ? up(k / .16 * .9) : k > .9 ? up((k - .9) / .1) * .4 : 0; squash(a, c * .2 - h * .09); a("root", "y", h * .3); a("body", "ry", .5 * sin(k * PI * 2) * (1 - k)); a("body", "rz", .12 * sin(k * PI * 3) * (1 - k)); } },
    wiggle: { dur: 1.6, f(a, k, t) { const u = Math.min(1, k * 6, (1 - k) * 4), s = sin(t * 8); a("body", "rz", .2 * u * s); a("body", "x", -.03 * u * s); a("body", "y", .05 * u * Math.abs(sin(t * 8 + .6))); squash(a, .05 * u * sin(t * 16)); } },
    wave: { dur: 1.9, f(a, k, t) { const u = Math.min(1, k * 6, (1 - k) * 6); a("armL", "rz", u * (2.3 + .45 * sin(t * 13))); a("armL", "sy", .45 * u); a("armR", "rz", -.35 * u); a("body", "rz", -.1 * u + .04 * u * sin(t * 6.5)); a("body", "y", .035 * u * Math.abs(sin(t * 6.5))); }, mood: "happy" },
    walk: { dur: .7, loop: true, f(a, k) { const s = sin(k * PI * 2); a("legL", "rx", s * .75); a("legR", "rx", -s * .75); a("legL", "y", Math.max(0, -s) * .07); a("legR", "y", Math.max(0, s) * .07); a("armL", "rx", -s * .8); a("armR", "rx", s * .8); a("body", "y", Math.abs(s) * .05); a("body", "rz", s * .05); } },
    jump: { dur: 1, f(a, k) { const c = k < .2 ? up(k / .2) : k > .85 ? up((k - .85) / .15) : 0, h = k > .2 && k < .85 ? up((k - .2) / .65) : 0; squash(a, c * .22 - h * .1); a("root", "y", h * .75); a("armL", "rz", h * 1.9); a("armR", "rz", -h * 1.9); a("legL", "rx", h * .5); a("legR", "rx", h * .3); } },
    celebrate: { dur: 1.1, loop: true, f(a, k, t) { const h = up((k * 2) % 1); squash(a, (1 - h) * .1 - .04); a("root", "y", h * .3); a("armL", "rz", 2.3 + .3 * sin(t * 15)); a("armR", "rz", -2.3 + .3 * sin(t * 15)); a("body", "rz", .1 * sin(k * PI * 2)); }, mood: "celebrate" },
    eat: { dur: 2.2, f(a, k, t) { const u = Math.min(1, k * 6, (1 - k) * 6); a("armL", "rx", -1.7 * u); a("armR", "rx", -1.7 * u); a("armL", "rz", -.5 * u); a("armR", "rz", .5 * u); a("body", "rx", .08 * u); squash(a, u * .05 * Math.abs(sin(t * 11))); }, mood: "eating" },
    sleep: { dur: 3, loop: true, f(a, k) { a("body", "rz", .1); a("body", "sy", -.08 + .035 * sin(k * PI * 2)); a("body", "sx", .04); a("armL", "rz", -.15); a("armR", "rz", .15); }, mood: "asleep" },
    dizzy: { dur: 1.6, loop: true, f(a, k) { a("body", "rz", .14 * sin(k * PI * 2)); a("body", "rx", .1 * Math.cos(k * PI * 2)); a("armL", "rz", .5); a("armR", "rz", -.5); }, mood: "dizzy" },
    hit: { dur: .6, f(a, k, t) { const u = up(k); a("body", "rx", -.38 * u); a("root", "x", .05 * u * sin(t * 60)); a("armL", "rz", .9 * u); a("armR", "rz", -.9 * u); squash(a, .1 * u); }, mood: "dizzy" },
    attack: { dur: .9, f(a, k) { const w = k < .35 ? up(k / .7) : 0, g = k > .35 ? up((k - .35) / .65) : 0; a("body", "rx", -.3 * w + .42 * g); a("root", "z", -.15 * w + .55 * g); a("armL", "rx", .8 * w - 1.6 * g); a("armR", "rx", .8 * w - 1.6 * g); squash(a, .12 * w - .06 * g); } },
    defeated: { dur: 1.3, hold: true, f(a, k) { const q = clamp(k / .55, 0, 1), e = q * q, b = k > .55 ? .1 * up((k - .55) / .3) : 0; a("root", "rx", -1.35 * e + b); a("root", "y", .1 * e); a("armL", "rz", 1.3 * e); a("armR", "rz", -1.3 * e); a("legL", "rx", -.4 * e); a("legR", "rx", -.2 * e); }, mood: "dizzy" },
    turn: { dur: 1.4, f(a, k) { a("root", "ry", (k * k * (3 - 2 * k)) * PI * 2); } },
    tap: { dur: .7, f(a, k) { squash(a, .28 * sin(k * PI * 3) * (1 - k)); a("root", "ry", k * k * k * (k * (k * 6 - 15) + 10) * PI * 2); } },
    appear: { dur: .7, f(a, k) { const e = k < .6 ? 1.18 * sin(k / .6 * PI / 2) : 1.18 - .18 * ((k - .6) / .4); for (const x of ["sx", "sy", "sz"]) a("root", x, e - 1); a("root", "ry", (1 - k) * 2.2); } },
    vanish: { dur: .6, hold: true, f(a, k) { for (const x of ["sx", "sy", "sz"]) a("root", x, -.999 * k * k); a("root", "ry", k * 3); } }
  };
  const IDLE = {
    pet(a, t) { a("body", "sy", .022 * sin(t * 2.4)); a("body", "sx", -.01 * sin(t * 2.4)); a("armL", "rz", .06 * sin(t * 2.4)); a("armR", "rz", -.06 * sin(t * 2.4)); },
    thing(a, t) { a("body", "y", .035 * (1 + sin(t * 2.2))); a("body", "ry", .35 * sin(t * 1.1)); },
    icon() {}, scene() {}
  };
  IDLE.boss = IDLE.pet;
  const SETS = { pet: ["wave", "smile", "walk", "jump", "celebrate", "eat", "sleep", "dizzy", "hit", "attack", "defeated", "turn"], boss: ["wave", "smile", "walk", "jump", "attack", "hit", "defeated", "turn"], thing: ["tap", "appear", "vanish", "turn"], icon: ["tap", "appear", "turn"], scene: [] };

  /* ---------- baking: all the pieces of a joint become one mesh, plus one for its line ---------- */
  const RAIN = [0xff9db0, 0xffc979, 0xfff184, 0x9ff3b4, 0x9fd8ff, 0xd2b0ff].map(c => new T.Color(c));
  function weld(P, N) {
    const at = new Map(), key = i => Math.round(P[i] * 2e3) + "," + Math.round(P[i + 1] * 2e3) + "," + Math.round(P[i + 2] * 2e3);
    for (let i = 0; i < P.length; i += 3) { const k = key(i), q = at.get(k) || at.set(k, { n: [0, 0, 0], seen: new Set() }).get(k), s = N[i].toFixed(2) + N[i + 1].toFixed(2) + N[i + 2].toFixed(2); if (!q.seen.has(s)) { q.seen.add(s); q.n[0] += N[i]; q.n[1] += N[i + 1]; q.n[2] += N[i + 2]; } }
    for (let i = 0; i < P.length; i += 3) { const n = at.get(key(i)).n, l = Math.hypot(...n); if (l > .05) for (let j = 0; j < 3; j++) N[i + j] = n[j] / l; }
  }
  function bake(node, paint) {
    const own = [], next = [];
    (function look(g) { g.children.forEach(c => { if (c.userData.joint) next.push(c); else { if (c.isMesh) own.push(c); look(c); } }); })(node);
    node.updateMatrixWorld(true); const inv = new T.Matrix4().copy(node.matrixWorld).invert(), P = [], N = [], C = [], LP = [], LN = [], c = new T.Color(), v = new T.Vector3(), rest = [];
    own.forEach(m => {
      if (m.userData.own) { rest.push(m); return; }
      const M = new T.Matrix4().multiplyMatrices(inv, m.matrixWorld), Q = new T.Matrix3().getNormalMatrix(M), g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry, p = g.attributes.position, n = g.attributes.normal, u = m.userData, flip = M.determinant() < 0;
      m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox, H = b.max.y - b.min.y || 1, W = b.max.x - b.min.x || 1, grad = Array.isArray(u.color) && u.color.map(q => new T.Color(q)); c.set(grad ? u.color[1] : u.color);
      for (let i = 0; i < p.count; i++) { const j = flip ? i - i % 3 + (2 - i % 3) : i, y = (p.getY(j) - b.min.y) / H;
        if (grad) y > .5 ? c.copy(grad[1]).lerp(grad[0], (y - .5) * 2) : c.copy(grad[2]).lerp(grad[1], y * 2);
        if (paint === "silhouette") c.setHex(0x4a3f52); else if (paint === "rainbow" && u.skin) { const q = clamp((1 - y) * .7 + (p.getX(j) - b.min.x) / W * .3, 0, .999) * 5, e = Math.floor(q); c.copy(RAIN[e]).lerp(RAIN[e + 1], q - e); }
        v.fromBufferAttribute(p, j).applyMatrix4(M); P.push(v.x, v.y, v.z); if (u.line) LP.push(v.x, v.y, v.z);
        v.fromBufferAttribute(n, j).applyMatrix3(Q).normalize(); N.push(v.x, v.y, v.z); if (u.line) LN.push(v.x, v.y, v.z); C.push(c.r, c.g, c.b); }
    });
    weld(LP, LN); own.forEach(m => m.parent.remove(m)); const F = T.Float32BufferAttribute;
    if (P.length) { const g = new T.BufferGeometry(); g.setAttribute("position", new F(P, 3)); g.setAttribute("normal", new F(N, 3)); g.setAttribute("color", new F(C, 3)); const m = new T.Mesh(g, SKIN); m.castShadow = m.receiveShadow = true; node.add(m); }
    if (LP.length) { const g = new T.BufferGeometry(); g.setAttribute("position", new F(LP, 3)); g.setAttribute("normal", new F(LN, 3)); const m = new T.Mesh(g, LINE); m.userData.isLine = true; node.add(m); }
    rest.forEach(m => { const M = new T.Matrix4().multiplyMatrices(inv, m.matrixWorld); M.decompose(m.position, m.quaternion, m.scale); if (paint !== "silhouette") node.add(m); });
    next.forEach(n => bake(n, paint));
  }

  /* Where the eyes look: ahead most of the time, and a glance to each side now and then. */
  const glance = t => { const q = t % 7.3, g = (a, b, d) => clamp((q - a) * 9, 0, 1) * clamp((b - q) * 9, 0, 1) * d; return g(2.1, 3, 1) + g(3.1, 3.9, -1) + g(5.6, 6.4, 1); };
  /* Little eyes for a thing or an icon (``make(id, {eyes: true})``): they sit on its ``eyes`` anchor, whose ``userData.size``
     says how big, and blink and glance like the ones of the pets. */
  function little(r) {
    const n = r.anchors.eyes; if (!n) return; const s = n.userData.size || .1, eyes = [];
    for (const d of [-1, 1]) { const e = joint(n, "eye", [d * s * 1.15, 0, 0]), pupil = joint(e, "pupil"); put(e, BALLS[1], INK, { s: [s + .014, s * 1.2 + .014, s * .3], line: false }); put(e, BALLS[1], 0xffffff, { s: [s, s * 1.2, s * .5], line: false }); ball(pupil, INK, [0, 0, s * .32], [s * .58, s * .7, s * .28], { line: false }); ball(pupil, 0xffffff, [s * .22, s * .28, s * .58], [s * .22, s * .22, s * .1], { line: false }); eyes.push({ e, pupil, s }); }
    r.little = eyes;
  }

  /* ---------- the models ---------- */
  const defs = {};
  /* What a character does by itself when nobody asks it anything (``m.lively()``); a thing stays still unless its ``alone`` says what. */
  const ALONE = { pet: ["wave", "smile", "jump", "smile", "wave", "turn"] }; ALONE.boss = ALONE.pet;
  function define(id, d) { defs[id] = { id, kind: "thing", moves: {}, only: null, ...d }; }
  function make(id, o = {}) {
    const d = defs[id]; if (!d) return null;
    const opt = { stage: (d.stages || ["adulta"])[0], paint: "normal", ...o }, r = d.build(api, opt); if (opt.eyes && !r.face) little(r); if (opt.props === false) r.standing.forEach(n => n.parent.remove(n)); const rest = new Map(), all = { ...r.joints, root: r.root };
    r.swings.forEach((s, i) => { if (!Object.values(all).includes(s.n)) all["sway" + i] = s.n; if (!s.n.userData.joint) s.n.userData.joint = "sway" + i; });
    bake(r.root, opt.paint);
    for (const k in all) { const n = all[k]; rest.set(n, [n.position.clone(), n.rotation.clone(), n.scale.clone()]); }
    const set = (n, ax, v) => { if (!n || !rest.has(n)) return; const c = ax[ax.length - 1]; if (ax[0] === "r") n.rotation[c] += v; else if (ax[0] === "s") n.scale[c] *= 1 + v; else n.position[c] += v; };
    const names = [...new Set([...(d.only || SETS[d.kind]), ...Object.keys(d.moves)])], get = n => d.moves[n] || MOVES[n];
    /* Without jumps: one move runs into the next (.17 s; .4 from one that stays, like lying down). Only from one picture to the next:
       a model put at a far instant is as its move says. A move with ``cut: true`` starts at once. */
    const still = new Set(r.standing), turning = new T.Quaternion(), can = l => (l || []).filter(n => get(n) && (!d.only || names.includes(n))); let from = null, last = null, next = null, turnOf = 0, own = can(d.alone || ALONE[d.kind]);
    const keep = () => { const w = m.now; from = { at: null, soft: w && (w.q.hold || w.n === "defeated" || w.n === "sleep") ? .4 : .17, all: [...rest.keys()].filter(n => !still.has(n)).map(n => [n, n.position.clone(), n.quaternion.clone(), n.scale.clone()]) }; };
    const moodOf = q => Array.isArray(q) ? (r.face && q.find(n => r.face.moods.includes(n))) || "happy" : q;
    function flow(t) {
      if (from.at === null) from.at = t; const u = (t - from.at) / from.soft; if (u >= 1) { from = null; return; } const w = u * u * (3 - 2 * u);
      for (const [n, p, q, s] of from.all) {
        n.position.lerpVectors(p, n.position, w); turning.copy(n.quaternion); n.quaternion.copy(q).slerp(turning, w); n.scale.lerpVectors(s, n.scale, w);
        const tiny = Math.min(Math.abs(n.scale.x), Math.abs(n.scale.y), Math.abs(n.scale.z)) < .02; if (tiny && n.visible) { n.visible = false; n.userData.tiny = true; } else if (!tiny && n.userData.tiny) { n.visible = true; n.userData.tiny = false; }
      }
    }
    const m = {
      id, kind: d.kind, root: r.root, rig: r, anchors: r.anchors, auto: false, moves: names, moods: r.face ? r.face.moods : [], glance, now: null, mood: "happy", done: null,
      play(n, then) { const q = get(n); if (q && !q.cut) keep(); else from = null; m.now = q ? { n, q, at: null } : null; m.done = then || null; return m; },
      stop() { if (m.now) keep(); m.now = null; return m; },
      /* It greets and smiles by itself every few seconds while nobody asks it for anything; ``list``: which moves. */
      lively(on = true, list) { m.auto = on; next = null; if (list) own = can(list); return m; },
      setMood(x) { m.mood = x; if (r.face && !m.now) r.face.set(x); return m; },
      tick(t) {
        const dt = last !== null && t > last && t - last <= .1 ? t - last : 0; if (!dt && t !== last) from = null; last = t;
        if (dt && m.now && m.now.at !== null && !m.now.q.loop && !m.now.q.hold && t - m.now.at >= m.now.q.dur) keep();
        if (m.auto && !m.now && own.length) { if (next === null) next = t + .5 + (turnOf ? 2 + 2.4 * ((turnOf * .618 + id.length * .37) % 1) : 0); else if (t >= next) { m.play(own[turnOf++ % own.length]); next = null; } } else if (m.now) next = null;
        rest.forEach((q, n) => { if (n.userData.tiny) { n.visible = true; n.userData.tiny = false; } n.position.copy(q[0]); n.rotation.copy(q[1]); n.scale.copy(q[2]); });
        const a = (j, ax, v) => set(typeof j === "string" ? all[j] : j, ax, v), w = m.now; let mood = m.mood, calm = 1;
        if (w) { if (w.at === null) w.at = t; let k = (t - w.at) / w.q.dur; if (w.q.loop) k %= 1; else if (k >= 1) { if (w.q.hold) k = 1; else { m.now = null; const f = m.done; m.done = null; if (f) f(); } }
          if (m.now) { const u = w.q.loop ? Math.min(1, (t - w.at) / .15) : 1; w.q.f((j, ax, v) => a(j, ax, v * u), clamp(k, 0, 1), t - w.at, r); mood = moodOf(w.q.mood) || mood; calm = w.q.hold ? 1 - clamp(k * 3, 0, 1) : .4; } }
        (d.idle || IDLE[d.kind])((j, ax, v) => a(j, ax, v * calm), t, r);
        r.swings.forEach(s => a(s.n, s.axis, s.amp * sin(t * s.speed + s.phase)));
        if (r.face) { if (r.face.mood !== mood) r.face.set(mood); const shut = mood === "happy" && (t + .7) % 3.9 < .12; (r.face.eyes || []).forEach(v => { v.open.scale.y = shut ? .12 : 1; v.pupil.position.y = r.face.look || 0; v.pupil.position.x = glance(t) * .02; v.whirl.rotation.z = -t * 4; }); }
        if (r.standing.length && w && !["turn", "tap", "appear", "vanish"].includes(w.n)) { const q = rest.get(r.root), h = r.root, back = new T.Matrix4().compose(h.position, h.quaternion, h.scale).invert().multiply(new T.Matrix4().compose(q[0], new T.Quaternion().setFromEuler(q[1]), q[2])); r.standing.forEach(n => { n.updateMatrix(); new T.Matrix4().multiplyMatrices(back, n.matrix).decompose(n.position, n.quaternion, n.scale); }); }
        (r.little || []).forEach(v => { v.e.scale.y = (t + .7) % 3.9 < .12 ? .1 : 1; v.pupil.position.x = glance(t) * v.s * .3; });
        rest.forEach((q, n) => { if (n.visible && Math.min(Math.abs(n.scale.x), Math.abs(n.scale.y), Math.abs(n.scale.z)) < .02) { n.visible = false; n.userData.tiny = true; } });
        if (d.tick) d.tick(r, t, m);
        if (from) flow(t);
        return m;
      },
      stats() { let tris = 0, calls = 0; r.root.traverseVisible(q => { if (q.isMesh) { calls++; const g = q.geometry; if (!q.userData.isLine) tris += (g.index ? g.index.count : g.attributes.position.count) / 3; } }); return { tris: Math.round(tris), calls }; },
      dispose() { r.root.traverse(q => { if (q.isMesh && !BALLS.includes(q.geometry)) q.geometry.dispose(); }); if (r.root.parent) r.root.parent.remove(r.root); }
    };
    m.tick(0); return m;
  }
  /* An icon straight from its drawing of today: ``color`` repaints its dark strokes, ``tilt`` leans it a little. */
  function icon(id, text2, o = {}) { define(id, { kind: "icon", ...o, build(K) { const r = K.rig(), h = svg(r.body, o.color ? text2.replace(/#31231b|currentColor|#000000|#000\b/gi, "#" + o.color.toString(16).padStart(6, "0")) : text2, { size: 1, depth: .2, ...o }); h.rotation.x = -(o.tilt || 0); r.anchor("eyes", r.body, o.eyes || [0, .55, (o.depth || .2) / 2 + .03]).userData.size = o.eyeSize || .09; return r; } }); }
  /* The same light for every screen, so that a pet looks the same in the box and in a game. */
  function lights(scene, o = {}) {
    scene.add(new T.HemisphereLight(0xffffff, 0xd6cfc8, .76)); const s = new T.DirectionalLight(0xfffbf4, .5), R = o.radius || 3; s.position.set(-3.5, 8, 6);
    if (o.shadows !== false) { s.castShadow = true; s.shadow.mapSize.set(1024, 1024); s.shadow.bias = -.002; s.shadow.normalBias = .02; Object.assign(s.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: .5, far: 30 }); }
    scene.add(s, s.target); return s;
  }
  const setLine = on => { LINE.visible = on; };

  const api = { T, INK, PI, define, make, defs, icon, lights, setLine, setLineWidth: w => { LINE.uniforms.w.value = w; }, rig, limbs, face, put, ball, rod, text, svg, glass, egg, skin, lathe, slab, thick, round, tube, ring, sweep, patch, puff, onSkin, pathOf, DROP, CYL, CONE, MOVES, SETS };
  window.m3d = api;
})();
