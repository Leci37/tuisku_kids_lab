/* The paper ones, that are in every world: homework, the maths book, the surprise exam and the exam that flies. */
(function () {
  "use strict";
  if (!window.m3d) return;
  const W = window.m3d.shared.taller, C = window.m3d.shared.cosas, G = window.m3d.shared.gestos.de, T = W.T, PI = Math.PI, INK = "#2b2857", BLUE = "#3563c9", RED = "#e8303c", still = r => { r.anchor("eyes", r.body, [0, .4, .3]); return r; };

  /* A page with sums, as a child writes them, and the marks of the teacher. */
  const sums = (x, w, h, rows, o = {}) => {
    C.sheet(x, w, h, { grid: o.grid || .05 }); C.line(x, [[w * .11, 0], [w * .11, h]], w * .005, "#ff9aa5"); const n = rows.length, q = h / (n + (o.head ? 1.6 : .8)); if (o.head) C.write(x, o.head, w * .55, q * .85, q * .62, INK, { w: 1 });
    rows.forEach((t, i) => { const y = q * (i + (o.head ? 2.05 : .9)); C.write(x, t[0], w * .46, y, q * .5, t[2] || BLUE, { w: .75 }); if (t[1] === 1) C.line(x, [[w * .84, y], [w * .87, y + q * .18], [w * .94, y - q * .26]], w * .011, "#2fa84f"); if (t[1] === 0) { C.line(x, [[w * .85, y - q * .2], [w * .93, y + q * .2]], w * .011, RED); C.line(x, [[w * .93, y - q * .2], [w * .85, y + q * .2]], w * .011, RED); } });
  };

  W.define("deberes", {
    kind: "thing", name: "Deberes", today: "../3d/models/juego/hoy/deberes.svg",
    build(W) {
      const r = W.rig(), a = r.add("low", r.body, [0, 0, 0]), b = r.add("mid", a, [.02, .272, 0]), c = r.add("high", b, [-.03, .272, 0]), label = (g, w, h, bw, bh, draw) => W.print(g, bw, bh, draw, { p: [0, h / 2, 0], ny: 12, px: 640, mat: "card", bend: p => [p[0], p[1], C.spineAt(p[1] + h / 2, .003)] });
      /* The atlas, in blue cloth with golden bands. */
      C.book(a, 1.03, .268, .7, 0x2f7df0, { mat: "cloth", head: 0xff7a59 }); label(a, 1.03, .268, .5, .15, (x, w, h) => { x.fillStyle = "#1c4fae"; x.fillRect(0, 0, w, h); C.line(x, [[h * .08, h * .1], [w - h * .08, h * .1], [w - h * .08, h * .9], [h * .08, h * .9], [h * .08, h * .1]], h * .03, "#ffd873"); C.write(x, "ATLAS", w * .5, h * .5, h * .46, "#ffe08a", { w: 1.05 }); });
      for (const s of [-1, 1]) for (const y of [.013, .255]) W.put(a, W.cut(W.shape([[0, 0, .004], [.1, 0, .012], [0, .1, .012]]), .034, .004), "brass", 0xffd873, { p: [.519 * s, y, -.366], r: [-PI / 2, 0, s > 0 ? PI : -PI / 2], s: [1, 1, 1] });
      /* The exercise book: card covers, two hundred leaves, a wire that goes through all of them and its elastic. */
      const Y = 0xffbe1f; for (const y of [.012, .248]) W.put(b, W.rbox(.92, .018, .64, .007), "card", Y, { p: [0, y, 0] }); const st = new T.Group(); st.position.y = .022; b.add(st); C.stack(st, .885, .216, .605, 30, { seed: 7 });
      const wire = []; for (let i = 0; i <= 15 * 14; i++) { const q = i / 14 * PI * 2; wire.push([-.445 - Math.cos(q) * .055, .13 + Math.sin(q) * .142, -.29 + i / 210 * .58]); } W.put(b, W.tube(wire, .0085, { rad: 8, seg: 15 * 22 }), "chrome", 0xe8ecf4); W.put(b, W.tube([[.3, .003, .31], [.3, .13, .327], [.3, .257, .31], [.3, .262, 0], [.3, .257, -.31], [.3, .13, -.327], [.3, .003, -.31], [.3, -.002, 0]], .012, { closed: true, flat: .35, rad: 10, seg: 90 }), "cloth", 0xe5304a);
      [[-.18, 0xff6f91, .05], [-.06, 0x46c98a, .075], [.08, 0x4aa8ff, .06], [.17, 0xb07bff, .042]].forEach(([x, q, l], i) => W.put(b, W.warp(W.rbox(.07, .003, .14, .001), p => [p[0], p[1] - (p[2] > 0 ? .012 : 0), p[2]]), "paper", q, { p: [x, .1 + i * .035, .27 + l] }));
      /* The one that gives it its name. */
      C.book(c, .97, .262, .68, 0xf0403f, { head: 0xffd84d }); label(c, .97, .262, .68, .17, (x, w, h) => { x.fillStyle = "#fffaf0"; x.fillRect(0, 0, w, h); C.line(x, [[h * .1, h * .12], [w - h * .1, h * .12], [w - h * .1, h * .88], [h * .1, h * .88], [h * .1, h * .12]], h * .028, "#f0403f"); C.write(x, "DEBERES", w * .5, h * .5, h * .5, INK, { w: 1.2 }); });
      /* What sticks out: a sheet full of corrections, a ruler, the pencil and the one thrown away. */
      const sh = new T.Group(); sh.position.set(.08, .266, .06); sh.rotation.y = .3; c.add(sh); const curl = p => { const q = W.smooth(.05, .42, p[0] * .75 - p[1] * .62); return [p[0] - q * .05, p[1] + q * .04, .004 + q * q * .13 + .006 * Math.sin(p[0] * 9)]; }; W.print(sh, .52, .5, (x, w, h) => sums(x, w, h, [["7+5=12", 1], ["3×4=12", 1], ["9-4=6", 0], ["8÷2=4", 1]]), { r: [-PI / 2, 0, 0], nx: 24, ny: 24, bend: curl, px: 640 });
      const p = r.add("pencil", c, [0, .312, .03]); p.rotation.y = -.45; C.pencil(p, .74, .036, 0xff9417);
      const ru = new T.Group(); ru.position.set(-.2, .272, -.2); ru.rotation.y = .16; c.add(ru); W.put(ru, W.rbox(.62, .014, .085, .005), "wood", 0xf2cf92, { grain: (x, y, z) => [z + 3, x, y] }); W.print(ru, .6, .07, (x, w, h) => { for (let i = 0; i <= 50; i++) { const q = w * (.02 + .96 * i / 50); C.line(x, [[q, h], [q, h * (i % 10 ? i % 5 ? .78 : .66 : .5)]], w * .0022, INK); if (i % 10 === 0 && i && i < 50) C.write(x, "" + i / 10, q, h * .28, h * .3, INK, { w: 1 }); } }, { p: [0, .0078, 0], r: [-PI / 2, 0, 0], clear: true, mat: "card" }); C.crumple(r.body, [.68, .075, .2], .085, 3); C.crumple(r.body, [-.66, .055, .28], .06, 6); return still(r);
    }, moves: G.deberes
  });

  W.define("mates", {
    kind: "thing", name: "Libro de mates", today: "../3d/models/juego/hoy/mates.svg",
    build(W) {
      const r = W.rig(), b = r.add("book", r.body, [0, 0, 0]), H = 1.36, R = 0xe22c31, DARK = 0xb01822, t = .042; b.rotation.y = .12; r.body.rotation.y = .16;
      /* Back board, rounded spine and its gold; the sheets stand between them. */
      W.put(b, W.rbox(.9, H, t, .017, 4), "card", R, { p: [.02, H / 2, -.17] }); const P = [], n = 14, X = f => -.425 - .085 * Math.sqrt(Math.max(0, 1 - Math.pow(f * 2 - 1, 2))); for (let i = 0; i <= n; i++) P.push([X(i / n), -.152 + .322 * (1 - i / n) - .02]); for (let i = n; i >= 0; i--) P.push([X(i / n) + .036, -.13 + .28 * (1 - i / n) - .02]); const sp = W.cut(W.shape(P.map(p => [p[0], -p[1]]).reverse()), H - .004, .005); sp.rotateX(-PI / 2); W.put(b, sp, "card", DARK, { p: [0, H / 2, 0] });
      for (const y of [.12, .17, 1.19, 1.24]) W.put(b, W.tube([...Array(13)].map((_, i) => [X((i + .3) / 12.6) - .001, y, -.152 + .322 * (1 - (i + .3) / 12.6) - .02]), y === .12 || y === 1.24 ? .009 : .005, { rad: 8 }), "brass", 0xffd873);
      const q = W.rng(4), L = []; for (let i = 0; i < 26; i++) L.push({ p: [.035 + q(-.003, .003), H / 2 + q(-.002, .002), -.14 + i * .0088], c: W.blend(0xfffaf0, 0xe4d8bd, q(0, .9)) }); W.many(b, W.rbox(.83, H - .075, .0076, .002, 1), "paper", null, L); for (const y of [.045, H - .045]) W.put(b, W.tube([[-.39, y, -.14], [-.4, y, -.02], [-.39, y, .09]], .012, { rad: 10 }), "cloth", 0xffd84d);
      [[.98, 0xffc21f], [.84, 0x46c98a], [.7, 0x4aa8ff], [.56, 0xb07bff]].forEach(([y, c], i) => W.put(b, W.rbox(.09, .095, .008, .003), "card", c, { p: [.475, y, .05 - i * .045] })); W.put(b, W.warp(W.cut(W.shape([[-.026, 0], [.026, 0], [.026, -.3], [0, -.27], [-.026, -.3]]), .005, .001), p => [p[0] + .02 * Math.sin(p[1] * 9), p[1], p[2] + .012 * Math.sin(p[1] * 14)]), "cloth", 0x2f7df0, { p: [.24, H - .02, -.02], r: [.12, 0, .12], s: [1, -.36, 1] });
      /* The page that shows when it opens. */
      W.print(b, .8, H - .1, (x, w, h) => { sums(x, w, h * .62, [["12+30=42", 1], ["5×5=25", 1], ["81÷9=8", 0], ["√25=5", 1]], { head: "TEMA 7", grid: .04 }); x.fillStyle = "#fffdf6"; x.fillRect(0, h * .62, w, h); const o = [w * .2, h * .92]; C.line(x, [[o[0], h * .66], o, [w * .9, o[1]]], w * .008, INK); C.line(x, [...Array(40)].map((_, i) => [o[0] + w * .66 * i / 39, o[1] - h * .11 - h * .1 * Math.sin(i / 39 * 7)]), w * .012, RED); C.line(x, [...Array(30)].map((_, i) => [o[0] + w * .62 * i / 29, o[1] - h * .23 * Math.pow(i / 29, 2)]), w * .012, "#2fa84f"); }, { p: [.035, H / 2, .092], px: 700 });
      /* The front cover hangs from the spine and opens. */
      const c = r.add("cover", b, [-.43, 0, .13]), z = t / 2; W.put(c, W.rbox(.9, H, t, .017, 4), "card", R, { p: [.45, H / 2, 0] }); W.put(c, W.tube([[.07, .02, z], [.07, H - .02, z]], .0045, { rad: 8, straight: true }), "rubber", 0x8a0f18, { shadow: false });
      const frame = (m, th, mat, col) => { const x0 = .07 + m, x1 = .9 - m, y0 = m, y1 = H - m, k = .06; W.put(c, W.tube([[x0 + k, y0], [x1 - k, y0], [x1 - k * .3, y0 + k * .3], [x1, y0 + k], [x1, y1 - k], [x1 - k * .3, y1 - k * .3], [x1 - k, y1], [x0 + k, y1], [x0 + k * .3, y1 - k * .3], [x0, y1 - k], [x0, y0 + k], [x0 + k * .3, y0 + k * .3]].map(p => [p[0], p[1], z]), th, { closed: true, rad: 8, seg: 220 }), mat, col); }; frame(.055, .007, "brass", 0xffd873); frame(.075, .003, "brass", 0xffd873);
      for (const y of [0, 1]) W.put(c, W.cut(W.shape([[0, 0, .02], [-.13, 0, .03], [0, .13, .03]]), t + .014, .005), "brass", 0xffd873, { p: [.905, y ? H + .005 : -.005, 0], s: [1, y ? -1 : 1, 1] });
      C.relief(c, "2+2", .49, 1.1, z + .006, .2, .0215, "enamel", 0xffffff); C.relief(c, "π÷√", .48, .83, z + .005, .135, .0145, "enamel", 0xffe08a);
      /* Set square and compass in relief, where today there is a frown. */
      W.put(c, W.cut(W.shape("M0 0 L46 0 L0 -46 Z M9 -8 L25 -8 L9 -24 Z", .0092), .024, .006), "gem", 0x35c6ff, { p: [.27, .17, z + .013], r: [0, 0, .12] }); for (let i = 0; i < 8; i++) W.put(c, W.rbox(.0045, i % 4 ? .016 : .028, .003, .001), "plastic", 0xffffff, { p: [.315 + i * .043, .19 + i * .005 + (i % 4 ? 0 : .006), z + .0265], r: [0, 0, .12], shadow: false });
      const k = new T.Group(); k.position.set(.645, .615, z + .03); k.rotation.z = -.1; c.add(k); for (const d of [-1, 1]) { W.rod(k, "chrome", 0xe6eaf2, [.012 * d, 0, 0], [.09 * d, -.27, -.006], [.013, .007]); W.rod(k, d > 0 ? "chrome" : "enamel", d > 0 ? 0xc5cbd8 : 0xffb51f, [.09 * d, -.27, -.006], [.115 * d, -.36, -.008], [.009, .002]); } W.put(k, W.lathe([[0, -.02], [.03, -.02, .006], [.03, .02, .006], [0, .022]], { seg: 28 }), "brass", 0xffd873, { r: [PI / 2, 0, 0] }); W.put(k, W.lathe([[0, 0], [.012, 0], [.015, .05, .006], [0, .054]], { seg: 20 }), "chrome", 0xe6eaf2, { p: [0, .02, 0] });
      W.print(c, .78, H - .12, (x, w, h) => { C.sheet(x, w, h, { bg: "#ffe9c9", grid: .1, gridC: "#ffd9a3" }); x.fillStyle = "#fffdf6"; x.fillRect(w * .14, h * .32, w * .72, h * .3); C.write(x, "ESTE LIBRO ES DE", w * .5, h * .39, h * .032, INK, { w: 1 }); C.write(x, "CHISPA", w * .5, h * .52, h * .075, RED, { w: 1.1 }); }, { p: [.47, H / 2, -z - .002], r: [0, PI, 0], px: 640 }); return still(r);
    }, moves: G.mates
  });

  /* What is written in the exam: the plane is folded from the same sheet. */
  const exam = (x, w, h) => {
    C.sheet(x, w, h, { bg: "#fffefa" }); C.write(x, "EXAMEN SORPRESA", w * .36, h * .1, h * .062, INK, { w: 1.15 }); C.line(x, [[w * .06, h * .18], [w * .66, h * .18]], h * .008, RED); C.write(x, "NOMBRE:", w * .15, h * .26, h * .036, INK, { w: .9 }); C.line(x, [[w * .26, h * .285], [w * .62, h * .285]], h * .005, "#9aa6c4");
    [["1) 7 × 8 = ...", .38], ["2) ¿Y SI...?", .54], ["3) √81 = ...", .7]].forEach(([t, y], i) => { C.write(x, t.replace("¿", ""), w * .235, h * y, h * .045, INK, { w: .85 }); for (const q of [.06, .1]) C.line(x, [[w * .08, h * (y + q)], [w * (.6 - i * .04), h * (y + q)]], h * .007, "#b9c6e2"); });
    /* The red question mark, ringed by hand. */
    C.line(x, [...Array(50)].map((_, i) => { const q = i / 49 * PI * 2.15 - 1.2; return [w * .82 + Math.cos(q) * w * (.12 + i * .0002), h * .5 + Math.sin(q) * h * (.3 + i * .0005)]; }), h * .014, "#ff6a72"); C.write(x, "?", w * .82, h * .5, h * .4, RED, { w: 1.1 }); C.write(x, "0/5", w * .87, h * .9, h * .06, RED, { w: 1 });
  };
  C.exam = exam;
  W.define("examen", {
    kind: "thing", name: "Examen sorpresa", today: "../3d/models/juego/hoy/examen.svg",
    build(W) {
      const r = W.rig(), s = r.add("sheet", r.body, [0, .44, 0]), w = 1.06, h = .72; s.rotation.z = -.15;
      const wave = (x, y) => .045 * Math.sin(x * 5.2) + .02 * Math.sin(y * 6 + x * 3), curl = (x, y) => { const q = W.smooth(.28, .62, -x * .7 - y * .8); return [q * q * .16, q * .055]; }, bend = (k, o = 0) => p => { const [z, d] = curl(p[0] * (k < 0 ? -1 : 1), p[1]), x = p[0] * (k < 0 ? -1 : 1); return [(x + d) * (k < 0 ? -1 : 1), p[1] + d, (wave(x, p[1]) + z + o) * k]; };
      W.print(s, w, h, exam, { nx: 44, ny: 30, bend: bend(1, .003), px: 820 }); W.print(s, w, h, (x, a, b) => C.sheet(x, a, b, { bg: "#f6f2e6", grid: .04, gridC: "#dfe4ee" }), { nx: 44, ny: 30, r: [0, PI, 0], bend: bend(-1, -.003) });
      /* A second sheet behind, held by a clip. */
      const g = new T.Group(); g.rotation.z = .07; g.position.set(.02, .015, -.028); s.add(g); W.print(g, w, h, (x, a, b) => C.sheet(x, a, b, { bg: "#fbf6e8", grid: .04 }), { nx: 30, ny: 20, bend: p => [p[0], p[1], wave(p[0], p[1])] }); C.clip(s, { p: [-.34, .34, wave(-.34, .34) + .012], r: [.1, -.12, .06] }, .062); return still(r);
    }, moves: G.examen
  });

  /* The paper plane, folded from the exam. As in the game, it flies to the left of the screen. */
  W.define("avion", {
    kind: "thing", floats: true, name: "Examen volador", today: "../3d/models/juego/hoy/avion.svg",
    build(W) {
      const r = W.rig(), f = r.add("fly", r.body, [0, .46, 0]); f.rotation.set(.42, -1.02, .1); const cv = document.createElement("canvas"); cv.width = 1400; cv.height = 1240; (x => { C.sheet(x, 1400, 1240); for (const y of [0, 620]) { for (let i = 0; i < 7; i++) C.line(x, [[330 + i * 40, y + 90 + i * 76], [1400, y + 90 + i * 76]], 6, "#b9c6e2"); C.write(x, "EXAMEN", 760, y + (y ? 130 : 480), 74, INK, { w: 1.1 }); } C.write(x, "?", 1130, 385 + 620, 330, RED, { w: 1.15 }); C.line(x, [...Array(50)].map((_, i) => { const q = i / 49 * PI * 2.12 - 1; return [1130 + Math.cos(q) * 175, 1005 + Math.sin(q) * 215]; }), 13, "#ff6a72"); C.write(x, "0/5", 1130, 190, 170, RED, { w: 1.1 }); })(cv.getContext("2d")); const tex = new T.CanvasTexture(cv); tex.encoding = T.sRGBEncoding; tex.anisotropy = 8; const mat = W.material("paper", { map: tex });
      /* A bent patch between four corners, with its place on the sheet: folded paper is flat, but never quite. */
      const patch = (g, c, uv, camber = 0, n = 10) => { const P = [], U = [], I = []; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const u = i / n, v = j / n, m = l => l[0].map((_, k) => W.mix(W.mix(l[0][k], l[1][k], u), W.mix(l[3][k], l[2][k], u), v)), p = m(c), q = [(.64 - p[2]) / 1.18, uv ? uv : .5 + (.5 - Math.min(.5, Math.abs(p[0]) / .5 * .5)) * (p[0] < 0 ? 0 : -1) + (p[0] < 0 ? Math.min(.5, Math.abs(p[0]) / .5 * .5) : 0) - (p[0] < 0 ? 0 : 0)]; P.push(p[0], p[1] + camber * Math.sin(PI * u) * v + .004 * Math.sin(v * 7 + u * 4), p[2]); U.push(q[0], q[1]); if (i && j) { const a = (j - 1) * (n + 1) + i - 1, b = a + n + 1; I.push(a, a + 1, b, a + 1, b + 1, b); } } const e = W.geom(P, null, I); e.setAttribute("uv", new T.Float32BufferAttribute(U, 2)); return W.put(g, e, mat, null); };
      for (const d of [-1, 1]) {
        const w = r.add(d > 0 ? "wingL" : "wingR", f, [0, .1, 0]), N = [0, -.08, .64], a = [.028 * d, 0, -.4], t = [.47 * d, .075, -.5], m = [.44 * d, .072, -.4]; patch(w, [N, a, t, m], null, .03); for (const e of [-.007, -.014]) patch(w, [N, [a[0], e, -.33], [.36 * d, .055 + e, -.36], [.34 * d, .052 + e, -.28]].map((p, i) => i ? p : [0, -.08 + e, .62]), .97, .022);
        /* The fold on top, that starts at the nose, and the small one at the tip of the wing. */
        patch(w, [[0, -.074, .63], [a[0], .009, -.12], [.13 * d, .03, -.14], [.115 * d, .028, -.05]], .97, .012); patch(w, [[.4 * d, .067, -.29], [.448 * d, .074, -.505], [.5 * d, .19, -.5], [.455 * d, .15, -.34]], .97);
        patch(f, [[0, .02, .64], [.028 * d, .1, -.4], [.004 * d, -.2, -.46], [.002 * d, -.15, -.2]], .97);
      }
      const l = r.add("wind", f, [0, .08, -.62]); for (const [x, y, n] of [[-.34, .08, .3], [0, -.1, .4], [.34, .08, .3], [.14, .12, .2]]) W.put(l, W.tube([[x, y, 0], [x, y, -n]], t => .015 * Math.sin(PI * Math.min(1, t * .8 + .12)), { rad: 10, seg: 14 }), "cloud", 0xffffff); return still(r);
    }, moves: G.avion
  });
})();
