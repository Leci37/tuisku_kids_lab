/* The Super Harvester, the boss of the 800 metres: it throws one bale, then three in a row, then it comes for Chispa; and
   when it loses it is happy, because nobody gets hurt here. Its measures are the ones of ``DRAW.cosechadora``. */
(function () {
  "use strict";
  if (!window.m3d) return;
  const T = window.m3d.T, PI = Math.PI, up = k => Math.sin(Math.max(0, Math.min(1, k)) * PI), soft = (k, a, b) => Math.max(0, Math.min(1, k / a, (1 - k) / b)), HID = .001, all = (a, j, v) => { for (const x of ["sx", "sy", "sz"]) a(j, x, v); }, show = (a, j, u) => all(a, j, u / HID - 1 + HID);
  const box = new T.BoxGeometry(1, 1, 1), dot = new T.SphereGeometry(1, 7, 5), orb = new T.SphereGeometry(1, 14, 10), tube6 = new T.CylinderGeometry(1, 1, 1, 7), cog = new T.CylinderGeometry(1, 1, 1, 22), puff = new T.SphereGeometry(1, 10, 7);
  const RED = 0xe53935, STEEL = 0x9aa3b5, TYRE = 0x2f2c5c, GOLD = 0xffc83d;
  /* Capital letters as strokes on a 4 x 6 grid, like the ones of the paper pieces. */
  const ABC = { S: [4, 5.2, 3, 6, 1, 6, 0, 4.7, 1, 3.3, 3, 2.7, 4, 1.4, 3, 0, 1, 0, 0, .8], U: [0, 6, 0, 1.4, 1, 0, 3, 0, 4, 1.4, 4, 6], P: [0, 0, 0, 6, 3, 6, 4, 4.7, 3, 3, 0, 3], E: [4, 6, 0, 6, 0, 3, 3, 3, 0, 3, 0, 0, 4, 0], R: [0, 0, 0, 6, 3, 6, 4, 4.7, 3, 3, 0, 3, 2, 3, 4, 0] };
  /* From the drawing (pixels, front at x = 0, ground at y = 139) to the model (front at +z). */
  const Z = x => (100 - x) / 65, Y = y => (139 - y) / 65;
  /* A side profile given in the pixels of the drawing, with thickness across. */
  const side = (K, pts, w, bevel = .04) => { const s = new T.Shape(); pts.forEach((p, i) => s[i ? "lineTo" : "moveTo"](Z(p[0]) * -1, Y(p[1]))); const g = K.thick(s, w, bevel, 1); g.rotateY(PI / 2); return g; };

  function bale(K, g, k) {
    const R = .3 * k, w = .4 * k, pts = d => { const p = []; for (let i = 0; i <= 26; i++) { const q = i / 26 * PI * 4.2, l = (.03 + .2 * i / 26) * k; p.push(new T.Vector3(d * (w / 2 + .004), Math.cos(q) * l, Math.sin(q) * l)); } return new T.CatmullRomCurve3(p); };
    K.put(g, K.lathe([[0, -w / 2], [R * .9, -w / 2], [R, -w / 2 + .03], [R, w / 2 - .03], [R * .9, w / 2], [0, w / 2]], 18), 0xf2c14e, { r: [0, 0, PI / 2] }); for (const d of [-1, 1]) K.put(g, new T.TubeGeometry(pts(d), 32, .013, 4, false), 0xc99a2e, { line: false }); for (const x of [-.09, .09]) K.put(g, new T.TorusGeometry(R + .003, .013, 4, 18), 0xe5533d, { p: [x * k, 0, 0], r: [0, PI / 2, 0], line: false });
  }

  m3d.define("cosechadora", {
    kind: "boss", name: "Súper Cosechadora", today: "../3d/models/juego/hoy/cosechadora.svg", only: ["wave", "jump", "hit", "turn"],
    build(K) {
      const r = K.rig(); r.body.rotation.y = -.72; const b = r.add("chassis", r.body, [0, 0, 0]);
      /* The body, its yellow stripe and its name on both sides. */
      K.put(b, side(K, [[44, 58], [58, 44], [188, 44], [194, 52], [194, 98], [184, 110], [60, 110], [44, 98]], 1.3, .07), RED); K.put(b, side(K, [[47, 76], [192, 76], [192, 84], [47, 84]], 1.325, .012), 0xffd84d, { line: false });
      for (const d of [-1, 1]) {
        const g = new T.Group(); g.position.set(.665 * d, Y(62), Z(126)); g.rotation.y = d * PI / 2; b.add(g);
        [..."SUPER"].forEach((c, i) => { const p = ABC[c], w = .2, h = .27, x0 = (i - 2) * .285 - w / 2, y0 = -h / 2; for (let j = 2; j < p.length; j += 2) { const A = [x0 + p[j - 2] * w / 4, y0 + p[j - 1] * h / 6], B = [x0 + p[j] * w / 4, y0 + p[j + 1] * h / 6]; K.put(g, box, 0xffffff, { p: [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, 0], r: [0, 0, Math.atan2(B[1] - A[1], B[0] - A[0])], s: [Math.hypot(B[0] - A[0], B[1] - A[1]) + .045, .05, .03], line: false }); } if (c === "U") K.put(g, box, 0xffffff, { p: [x0 + w * .58, h / 2 + .085, 0], r: [0, 0, .7], s: [.1, .04, .03], line: false }); });
        /* Vents and the mudguard of the big wheel. */
        for (let i = 0; i < 4; i++) K.put(b, box, 0xb3261f, { p: [.655 * d, Y(96), Z(118 + i * 6)], s: [.02, .14, .045], line: false });
        K.put(b, dot, 0xffe066, { p: [.5 * d, Y(66), Z(43)], s: [.09, .09, .05] });
      }
      K.put(b, side(K, [[176, 40], [186, 40], [190, 46], [172, 46]], .8, .01), 0xb3261f); for (const x of [-.3, 0, .3]) K.put(b, box, STEEL, { p: [x, Y(75), Z(195)], s: [.2, .3, .02], line: false });
      /* The chimney, and the puffs that come out in its movements. */
      const c = r.add("pipe", b, [-.3, Y(46), Z(180)]); K.put(c, tube6, 0x7d8296, { p: [0, .37, 0], s: [.075, .74, .075] }); K.put(c, tube6, 0x5c6475, { p: [0, .74, 0], s: [.098, .08, .098] });
      for (let i = 0; i < 3; i++) { const q = r.add("puff" + i, c, [0, .84, 0]); q.scale.setScalar(HID); K.put(q, puff, 0xd3d8e4, { s: .16, line: false }); K.put(q, puff, 0xe4e8f0, { p: [.09, .07, .04], s: .1, line: false }); }
      /* The cab, which is its head: glass on the four sides and the face behind the windscreen. */
      const h = r.add("cab", b, [0, Y(47), Z(136)]); h.position.z += .1; K.put(h, K.slab(1.06, .8, .98, .14, .05), RED, { p: [0, .36, 0] }); K.put(h, K.slab(1.16, .09, 1.08, .04, .03), 0xb3261f, { p: [0, .77, 0] });
      K.put(h, K.slab(.92, .58, .04, .1, .012), 0xbfe9ff, { p: [0, .4, .485], line: false }); for (const d of [-1, 1]) K.put(h, K.slab(.72, .5, .04, .1, .012), 0xbfe9ff, { p: [.522 * d, .4, 0], r: [0, PI / 2, 0], line: false }); K.put(h, K.slab(.8, .46, .04, .1, .012), 0xbfe9ff, { p: [0, .4, -.485], line: false });
      for (const d of [-1, 1]) K.put(h, tube6, 0xffe066, { p: [.36 * d, .79, .54], r: [PI / 2, 0, 0], s: [.07, .06, .07] }); const lamp = r.add("lamp", h, [0, .84, 0]); K.put(lamp, orb, 0xff9f1c, { s: [.1, .11, .1] });
      const z = x => .507 + .02 * (1 - x * x); K.face(r, h, z, { s: 1.42, y: .44, mouthY: -.165, cheek: null, lid: 0x8cc4e0 });
      const w = r.add("brows", h, [0, 0, 0]); for (const d of [-1, 1]) K.rod(w, K.INK, [.07 * d, .6, .58], [.39 * d, .71, .56], .03, { line: false });
      /* Its arms: steel, with yellow gloves. */
      for (const [s, d] of [["L", 1], ["R", -1]]) { const a = r.add("arm" + s, h, [.56 * d, .22, .28]); a.rotation.set(-1.15, 0, .5 * d); K.put(a, tube6, STEEL, { p: [0, -.16, 0], s: [.05, .34, .05] }); K.put(a, dot, 0x5c6475, { s: .08 }); K.put(a, orb, 0xffd84d, { p: [0, -.4, 0], s: [.115, .13, .1] }); K.put(a, dot, 0xffd84d, { p: [-.1 * d, -.35, .04], s: [.045, .065, .045] }); r.anchors["hand" + s] = r.anchor("hand" + s, a, [0, -.48, 0]); }
      /* The header: a trough as wide as the machine, with its teeth, and the reel over it. */
      const f = r.add("header", b, [0, 0, 0]); K.put(f, side(K, [[40, 88], [66, 74], [66, 104], [40, 112]], .8, .02), 0x7d8296);
      K.put(f, side(K, [[2, 113], [40, 113], [44, 96], [50, 96], [50, 119], [2, 119]], 1.9, .015), STEEL);
      for (const d of [-1, 1]) { const p = [[0, 102], [4, 98], [50, 98], [50, 118]]; for (let i = 5; i > 0; i--) p.push([i * 10 - 3, 126], [i * 10 - 8 + (i === 1 ? 0 : 0), 118]); p.push([0, 116]); K.put(f, side(K, p, .07, .01), STEEL, { p: [.97 * d, 0, 0] }); }
      for (let i = 0; i < 9; i++) K.put(f, new T.ConeGeometry(1, 1, 5), 0x5c6475, { p: [(i - 4) * .215, Y(117), Z(-2)], r: [PI / 2 + .2, 0, 0], s: [.05, .18, .04] });
      const e = r.add("reel", f, [0, Y(78), Z(34)]); for (const d of [-1, 1]) { K.put(e, new T.TorusGeometry(.43, .028, 5, 24), 0xe0a800, { p: [.84 * d, 0, 0], r: [0, PI / 2, 0] }); K.put(e, cog, TYRE, { p: [.86 * d, 0, 0], r: [0, 0, PI / 2], s: [.085, .08, .085] }); }
      K.put(e, tube6, 0x7d8296, { r: [0, 0, PI / 2], s: [.035, 1.7, .035], line: false }); for (let i = 0; i < 5; i++) { const q = i * PI * 2 / 5, y = Math.cos(q) * .43, x = Math.sin(q) * .43; K.put(e, box, GOLD, { p: [0, y, x], r: [q, 0, 0], s: [1.68, .1, .035] }); for (const d of [-1, 1]) K.put(e, box, GOLD, { p: [.84 * d, y / 2, x / 2], r: [q, 0, 0], s: [.045, .43, .05], line: false }); }
      for (const d of [-1, 1]) K.put(f, side(K, [[34, 74], [36, 82], [58, 92], [60, 84]], .05, .01), RED, { p: [.76 * d, 0, 0] });
      /* The wheels: each axle is one joint. */
      const axle = (n, x, y, R, w) => { const j = r.add(n, r.body, [0, Y(y), Z(x)]); for (const d of [-1, 1]) { K.put(j, cog, TYRE, { p: [.78 * d, 0, 0], r: [0, 0, PI / 2], s: [R, w, R] }); K.put(j, cog, 0xffd84d, { p: [(.78 + w / 2) * d, 0, 0], r: [0, 0, PI / 2], s: [R * .46, .05, R * .46] }); for (let i = 0; i < 9; i++) { const q = i * PI * 2 / 9; K.put(j, box, 0x45428a, { p: [.78 * d, Math.cos(q) * R, Math.sin(q) * R], r: [q, 0, 0], s: [w * .92, .05, .07], line: false }); } for (let i = 0; i < 4; i++) { const q = i * PI / 2; K.put(j, dot, TYRE, { p: [(.78 + w / 2 + .03) * d, Math.cos(q) * R * .27, Math.sin(q) * R * .27], s: .03, line: false }); } } };
      axle("wheelB", 168, 112, .415, .32); axle("wheelF", 92, 118, .323, .26);
      /* The bales it throws, one joint each. */
      for (let i = 0; i < 3; i++) { const j = r.add("bale" + i, r.body, [0, .5, 1.9]); j.scale.setScalar(HID); bale(K, j, i ? 1 : 1.25); }
      /* What comes out of the chimney at the end: flowers. */
      for (let i = 0; i < 3; i++) { const j = r.add("flower" + i, c, [0, .85, 0]); j.scale.setScalar(HID); for (let q = 0; q < 5; q++) { const v = q * PI * 2 / 5; K.put(j, dot, [0xff7eb6, 0xffffff, 0xc4a3ff][i], { p: [Math.cos(v) * .1, Math.sin(v) * .1, 0], s: [.075, .075, .045] }); } K.put(j, dot, 0xffd23d, { p: [0, 0, .03], s: [.06, .06, .04], line: false }); }
      r.anchor("head", h, [0, .9, 0]); r.anchor("eyes", h, [0, .44, .53]); r.anchor("chest", f, [0, .6, 1.5]); r.anchor("back", b, [0, 1.5, -1.3]); return r;
    },
    idle(a, t) { a("chassis", "y", .012 * Math.sin(t * 19)); a("cab", "rz", .012 * Math.sin(t * 2.2)); a("reel", "rx", t * .9); a("lamp", "sy", .12 * Math.sin(t * 6)); a("armL", "rz", .08 * Math.sin(t * 2.2)); a("armR", "rz", -.08 * Math.sin(t * 2.2)); smoke(a, t * .45, .7); },
    moves: {
      avanza: { dur: 1.6, loop: true, label: "Avanzar", f(a, k) { a("wheelF", "rx", k * PI * 4); a("wheelB", "rx", k * PI * 2); a("reel", "rx", k * PI * 4); a("chassis", "y", .02 * Math.sin(k * PI * 10)); a("chassis", "rx", .015 * Math.sin(k * PI * 6)); a("cab", "rz", .03 * Math.sin(k * PI * 4)); a("armL", "rx", .3 * Math.sin(k * PI * 4)); a("armR", "rx", -.3 * Math.sin(k * PI * 4)); } },
      fase1: { dur: 2, label: "Fase 1: una paca", f(a, k) { shove(a, k); fling(a, 0, (k - .24) / .74); } },
      fase2: { dur: 2.8, label: "Fase 2: tres seguidas", f(a, k) { for (let i = 0; i < 3; i++) { const q = (k - i * .2) / .56; if (q > 0 && q < 1) { shove(a, q, .75); fling(a, i, (q - .2) / .8); } } a("reel", "rx", k * PI * 12); } },
      attack: { dur: 2.2, label: "Fase 3: ¡a por ti!", f(a, k, t) { const w = up(k / .36), g = k > .3 ? soft((k - .3) / .7, .25, .42) : 0, e = g * g * (3 - 2 * g); a("body", "x", -.62 * e + .16 * w); a("body", "z", .56 * e - .14 * w); a("chassis", "rx", -.07 * w + .035 * e); a("chassis", "x", .018 * (w + e) * Math.sin(t * 55)); a("wheelF", "rx", 9 * k * k * 3); a("wheelB", "rx", 7 * k * k * 3); a("reel", "rx", k * k * 40); a("brows", "y", -.035 * (w + e)); a("header", "y", .16 * w); a("armL", "rx", -1.3 * e); a("armR", "rx", -1.3 * e); a("lamp", "sy", .5 * (w + e) * Math.abs(Math.sin(t * 12))); } },
      /* The happy end: it stops, it smiles and flowers come out of its chimney. The last pose keeps moving. */
      defeated: { dur: 2.2, hold: true, label: "Final contento", mood: "cuddle", f(a, k, t) { const s = up(k / .22), u = Math.max(0, Math.min(1, (k - .15) / .25)), e = u * u * (3 - 2 * u); a("chassis", "rx", .06 * s); a("chassis", "y", .07 * e * Math.abs(Math.sin(t * 4.6))); a("cab", "rz", .09 * e * Math.sin(t * 4.6)); a("brows", "y", .1 * e); a("brows", "sy", -.02 * e); a("armL", "rz", e * (2 + .3 * Math.sin(t * 9))); a("armR", "rz", -e * (2 - .3 * Math.sin(t * 9))); a("armL", "rx", .35 * e); a("armR", "rx", .35 * e); a("reel", "rx", t * 1.6); for (let i = 0; i < 3; i++) { const q = (t * .42 + i / 3) % 1; show(a, "flower" + i, e * up(q) * 1.35); a("flower" + i, "y", .75 * q); a("flower" + i, "x", .22 * Math.sin(q * 6 + i * 2)); a("flower" + i, "rz", q * 3); } } }
    }
  });
  /* Only the rest pose smokes: ``a`` multiplies the scales, so a movement must not touch the same joint. */
  function smoke(a, c, n) { for (let i = 0; i < 3; i++) { const q = (c + i / 3) % 1; show(a, "puff" + i, up(q) * n); a("puff" + i, "y", .55 * q); a("puff" + i, "z", -.35 * q); } }
  function shove(a, k, n = 1) { const w = up(k / .24) * n, g = up((k - .18) / .3) * n; a("chassis", "rx", -.05 * w + .05 * g); a("header", "y", -.05 * w + .2 * g); a("header", "z", .1 * g); a("brows", "y", -.03 * w); a("armL", "rx", -.9 * g); a("armR", "rx", -.9 * g); a("reel", "rx", k * 9); }
  /* One bale: it jumps out of the header, bounces and rolls away in front of the machine. */
  function fling(a, i, q) { if (q <= 0 || q >= 1) return; show(a, "bale" + i, Math.min(1, q * 7) * Math.min(1, (1 - q) * 9)); const R = i ? .3 : .375, h = q < .45 ? .55 * up(q / .45) : .2 * up((q - .45) / .3); a("bale" + i, "y", R - .5 + h + Math.max(0, .15 - q) * 1.2); a("bale" + i, "z", 1.35 * q); a("bale" + i, "rx", q * 11); }
})();
