/* What gets in Chispa's way on the moon: the rock, the crater and the Martian who comes to say hello. */
(function () {
  "use strict";
  if (!window.m3d) return;
  const W = window.m3d.shared.taller, C = window.m3d.shared.cosas, G = window.m3d.shared.gestos, T = W.T, PI = Math.PI, HID = G.HID;
  const GREY = 0x9c98bd, DARK = 0x4d4a70, LITE = 0xd4d1ea;

  /* A cluster of crystals: six-sided, pointed, each leaning out from the middle. ``list``: ``[x, z, height, radius, lean]``. */
  C.crystals = (g, p, list, c, o = {}) => { const m = o.mat || W.material("gem", { glow: o.glow === undefined ? .28 : o.glow, glowC: c }), r = W.rng(o.seed || 3), hex = new Map(), geo = (h, R) => { const k = h.toFixed(2) + R.toFixed(3); if (!hex.has(k)) { const rows = [[R * .82, 0], [R, h * .62], [0, h]], P = [], I = []; rows.forEach(([q, y]) => { for (let i = 0; i < 6; i++) { const a = i * PI / 3 + .2; P.push(Math.sin(a) * q, y + (y === h * .62 ? Math.sin(i * 2.4) * h * .05 : 0), Math.cos(a) * q); } }); for (let j = 0; j < 2; j++) for (let i = 0; i < 6; i++) { const a = j * 6 + i, b = j * 6 + (i + 1) % 6; I.push(a, b, a + 6, b, b + 6, a + 6); } hex.set(k, W.crease(W.geom(P, null, I), 12)); } return hex.get(k); }; list.forEach(([x, z, h, R, lean = .5]) => W.put(g, geo(h, R), m, null, { p: [p[0] + x, p[1], p[2] + z], q: W.toward([0, 1, 0], o.dir ? [o.dir[0] + x * lean * 12, o.dir[1] + z * lean * 12 * (o.flip || 1), o.dir[2]] : [x * lean * 9, 1, z * lean * 9]), paint: (v, n, q) => { const t = W.clamp(v[1] / h, 0, 1); return W.blend(W.mix(0, 1, t) > .5 ? c : o.c2 || 0x4a2fb0, 0xffffff, .1 + .5 * t * t * r(.7, 1)); } })); };
  const holes = (c, list, far, dark) => list.forEach(([d, s]) => { const h = far(d); if (!h) return; const n = h.n, p = h.p; c.ball(p.map((v, i) => v + n[i] * s * .42), [s * .86, s * .86, s * .86], { op: "cut", k: s * .35, c: dark, soft: s * .32 }); });

  W.define("roca", {
    kind: "thing", name: "Roca lunar", today: "../3d/models/juego/hoy/roca.svg",
    build(W) {
      const r = W.rig(), b = r.add("rock", r.body, [0, 0, 0]), base = () => W.clay().ball([0, .22, 0], [.49, .5, .41]).ball([-.14, .5, -.02], [.31, .27, .28], { k: .12 }).ball([.2, .42, .02], [.29, .3, .27], { k: .1 }).ball([.33, .13, .08], [.2, .2, .24], { k: .07 }).ball([-.36, .14, .07], [.2, .23, .25], { k: .07 }); const facet = (x, y, z) => .055 * (Math.abs(W.noise(x * 3.1 + 5, y * 3.1, z * 3.1)) - .3) + .03 * W.noise(x * 6, y * 6 + 3, z * 6) + .008 * W.noise(x * 19, y * 19, z * 19);
      const first = base().rough(facet); first.mesh({ cell: .09 }); const far = d => first.hit(d.map((v, i) => v * 1.5 + (i === 1 ? .3 : 0)), d.map(v => -v)), body = base();
      holes(body, [[[-.36, .5, .8], .115], [[.62, .42, .7], .095], [[.32, .0, .95], .062], [[-.72, -.02, .7], .078], [[-.12, .96, .4], .07], [[.2, .82, .62], .042], [[.95, .1, .1], .1], [[-.95, .3, -.1], .1], [[.3, .3, -1], .13], [[-.4, .1, -1], .09], [[-.2, .7, -.7], .07], [[-.66, .62, .42], .04]], far, DARK); body.rough(facet);
      W.put(b, body.mesh({ cell: .0165, c: GREY, cut: (x, y) => .004 - y, paint: (p, n, c) => { const k = W.smooth(.2, .95, n[1]) * .55, d = W.smooth(.3, 0, p[1]) * .35, l = W.lin(LITE), e = W.lin(0x5c5984), v = .1 * W.noise(p[0] * 5, p[1] * 5, p[2] * 5); return c.map((q, i) => W.mix(W.mix(q, l[i], k), e[i], d) * (1 + v)); } }), "rock", null);
      /* A crack that glows: it opens, and one sees what the rock keeps inside. */
      const y = r.add("mouth", b, [.03, .3, 0]), F0 = body.relief(-.05, .12, .06, .54, 24), F = (x, yy) => F0(x + .03, yy + .3), crack = [[-.012, .2], [.03, .1], [-.004, .06], [.04, -.03], [.01, -.08], [.03, -.19], [-.012, -.09], [-.03, -.05], [.004, .03], [-.03, .09]], S = new T.Shape(crack.map(p => new T.Vector2(...p))); let q = new T.ShapeGeometry(S).toNonIndexed(); q = W.split(W.split(q)); const flat = off => { const e = q.clone(), a = e.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, F(a.getX(i), a.getY(i)) + off); return W.crease(e, 80); }; W.put(y, flat(.004), W.light(0x7b4dff, 1.1), null); C.crystals(y, [0, .02, F(0, .02) - .035], [[.0, .07, .085, .014, .3], [.01, -.05, .09, .015, .3], [0, .0, .07, .013, .2], [.008, -.12, .06, .011, .3], [-.004, .14, .06, .01, .3]].map(v => [v[0], 0, v[2], v[3], v[4]]).map((v, i) => [v[0], 0, v[2], v[3], 0]), 0xb99bff, { dir: [0, .15, 1], glow: .5 });
      C.crystals(r.body, [.46, -.01, .2], [[0, 0, .3, .042, 0], [.06, .03, .2, .034, .5], [-.05, .05, .17, .03, .5], [.03, -.06, .22, .032, .4], [.09, -.03, .12, .022, .5]], 0xa98bff); C.crystals(r.body, [-.47, -.01, .14], [[0, 0, .16, .03, 0], [-.04, .03, .1, .02, .5], [.03, .04, .09, .018, .5]], 0x7fd8ff, { c2: 0x2f7fd0 });
      C.pebbles(r.body, [[-.42, .33, .05], [-.31, .42, .03], [.2, .47, .035], [.32, .41, .022], [.55, .04, .04], [.02, .5, .02], [-.6, .22, .025], [-.12, .47, .026]], 0x8d89ae, { c2: 0xdcd9f0, vary: .6, seed: 3 }); r.anchor("eyes", r.body, [0, .4, .5]); return r;
    }, moves: G.de.roca
  });

  /* A Martian: skin with its spots, big eyes, sucker fingers and an antenna that lights up. The head is apart, because in
     the crater only the head shows. */
  const SKIN = 0x74dd74, BELLY = 0xd6fbc4, SPOT = 0x2fae5e;
  C.martian = (r, h, o = {}) => {
    const c = W.clay().ball([0, .02, 0], [.345, .3, .295]).ball([0, -.09, .05], [.29, .2, .24], { k: .09 }).ball([.21, -.09, .13], [.1, .085, .09], { k: .07 }).ball([-.21, -.09, .13], [.1, .085, .09], { k: .07 }).cap([0, .28, 0], [0, .33, 0], .06, .035, { k: .06 }); for (const d of [-1, 1]) c.cap([.31 * d, .03, -.02], [.385 * d, .1, -.04], .055, .03, { k: .05 }).ball([.365 * d, .085, -.005], [.03, .022, .022], { op: "cut", k: .02, c: 0x2f9a55 }); c.rough((x, y, z) => .003 * W.noise(x * 13, y * 13, z * 13));
    const dots = [[-.2, .19, .2, .055], [-.28, .1, .16, .034], [.24, .2, .15, .045], [.14, .27, .14, .026], [-.1, .28, .13, .022], [.1, .2, -.25, .07], [-.15, .1, -.27, .055], [.2, 0, -.24, .04], [-.02, -.02, -.3, .035]]; dots.forEach(([x, y, z, s]) => c.ball([x, y, z], [s, s, s * 1.6], { op: "tint", c: SPOT, soft: .012 }));
    W.put(h, c.mesh({ cell: .0165, c: SKIN, paint: (p, n, q) => { const l = W.lin(0xb8f59a), k = .5 * W.smooth(.02, -.2, p[1]) * W.smooth(-.1, .2, p[2]), t = W.lin(0x3fbf74), u = .5 * W.smooth(.05, .3, p[1]); return q.map((v, i) => W.mix(W.mix(v, t[i], u), l[i], k)); } }), "skin", null); const Z = c.relief(-.3, .3, -.27, .16);
    for (const d of [-1, 1]) W.stain(h, (u, v) => [.215 * d + u, -.085 + v, Z(.215 * d + u, -.085 + v) + .002], 0xff5fa2, .055, .038, { a: .5 }); const m = W.mouth(r, h, Z, { y: -.155, w: .075 }), e = W.eyes(r, h, { at: [.125, .045, Z(.125, .045) - .045], dir: [.26, .1, 1], s: .102, flat: .62, tall: 1.2, iris: 0x6a35d8, size: .74, lid: 0x5cc963, line: 0x237a43, tilt: -.1 });
    for (const d of [-1, 1]) W.ball(h, "matte", 0x1f7a45, [.016 * d, -.055, Z(.016 * d, -.055) - .002], [.006, .008, .005]); W.face(r, e, m); return c;
  };
  C.antenna = (g, k = 1) => { W.put(g, W.tube([[0, -.03, 0], [.018 * k, .07 * k, 0], [-.012 * k, .14 * k, 0], [0, .19 * k, 0]], q => (.022 - .008 * q + .0016 * Math.sin(q * 70)) * k, { rad: 14, seg: 60 }), "satin", 0x4fbe62); return .215 * k; };
  C.bead = (g, s, c = 0xff4fcb) => { W.ball(g, W.material("gem", { glow: .75, glowC: c }), c, [0, 0, 0], s); W.ball(g, W.light(0xffd6f4, 1.3), null, [0, 0, 0], s * .5); W.ball(g, W.light(0xffffff, 1.3), null, [-s * .38, s * .42, s * .76], [s * .16, s * .12, s * .05], { shadow: false }); };

  W.define("crater", {
    kind: "thing", name: "Cráter", today: "../3d/models/juego/hoy/crater.svg",
    build(W) {
      const r = W.rig(), g = r.add("rim", r.body, [0, 0, 0]), q = W.rng(6); r.body.rotation.x = .2; r.body.position.y = .05;
      /* One skin from the plain to the bottom of the hole: the wall falls in terraces and the rim has its own mountains. */
      const hgt = (l, a) => { const n = W.noise(Math.sin(a) * 2.2 + 4, Math.cos(a) * 2.2, 1) * .5 + W.noise(Math.sin(a) * 5, Math.cos(a) * 5 + 2, 4) * .3, e = l + .035 * n; let y = .175 * (1 + .35 * n) * Math.exp(-Math.pow((e - .6) / (e > .6 ? .115 : .07), 2)); if (e < .58) y += -.24 * W.smooth(.58, .3, e) + .022 * Math.sin(W.clamp((.58 - e) / .24, 0, 1) * PI * 3) * W.smooth(.3, .36, e); if (e < .12) y += .05 * W.smooth(.13, 0, e); const ray = Math.pow(Math.max(0, Math.sin(a * 7 + n * 2)), 3) * .018 * W.smooth(.95, .66, l) * W.smooth(.6, .7, l); return y + ray + .012 * W.noise(Math.sin(a) * l * 16, Math.cos(a) * l * 16, 9); }, P = [], I = [], Cc = [], m = 150, n = 74, R = .93, sq = .7;
      for (let i = 0; i <= n; i++) for (let k = 0; k <= m; k++) { const a = k / m * PI * 2, l = R * Math.pow(i / n, .85), edge = W.smooth(.8, R, l), y = hgt(l, a) * (1 - edge) + .002; P.push(Math.sin(a) * l, y, Math.cos(a) * l * sq); const deep = W.smooth(.6, .34, l), c = W.blend(W.smooth(.1, .2, y) > .5 ? LITE : 0xaeabcb, 0x2c2852, deep * .92), h = W.smooth(.08, .19, y) * (1 - deep), z = W.lin(0xe6e3f6); Cc.push(...c.map((v, j) => W.mix(v, z[j], h * .6))); if (i && k) { const A = (i - 1) * (m + 1) + k - 1, B = A + m + 1; I.push(A, B, A + 1, A + 1, B, B + 1); } }
      W.put(g, W.geom(P, null, I, Cc), "regolith", null); const L = []; for (let i = 0; i < 46; i++) { const a = q(0, 6.283), l = Math.pow(q(), .6) * .3 + .6, s = q(.008, .034) * (l < .7 ? 1.25 : 1); L.push([Math.sin(a) * l, Math.cos(a) * l * sq, s, hgt(l, a) * (1 - W.smooth(.8, R, l)) - s * .2]); } C.pebbles(g, L, 0x918dae, { c2: 0xe2dff4, vary: .6, seed: 8 }); C.crystals(g, [-.5, .1, .24], [[0, 0, .13, .022, 0], [-.03, .02, .09, .017, .5], [.03, .02, .08, .015, .5]], 0x7fd8ff, { c2: 0x2f7fd0 });
      const deep = r.add("look", r.body, [0, .1, .02]); W.stain(deep, (x, y) => [x, -.2, y * sq], 0x8a6bff, .3, .3, { a: .5, soft: 1.6 });
      /* Who lives below: he only comes out in his movement. */
      const p = r.add("peek", r.body, [0, .06, 0]); p.scale.setScalar(HID); const head = new T.Group(); head.position.set(0, -.02, 0); head.scale.setScalar(.86); p.add(head); C.martian(r, head); const an = r.sway(r.add("antenna", p, [0, .25, 0]), { amp: .16, speed: 6 }), y = C.antenna(an, .8), l = new T.Group(); l.position.y = y; an.add(l); C.bead(l, .05);
      const d = r.add("dust", r.body, [0, .16, 0]); d.scale.setScalar(HID); for (let i = 0; i < 16; i++) { const a = i * 2.4, s = q(.03, .085); W.ball(d, "cloud", i % 2 ? 0xd2cfe6 : 0xb1aecb, [Math.sin(a) * q(.45, .62), q(.06, .3), Math.cos(a) * .4], [s, s * .85, s]); } r.anchor("eyes", r.body, [0, .2, 0]); return r;
    },
    moves: G.de.crater
  });

  W.define("alien", {
    kind: "pet", name: "Marciano", today: "../3d/models/juego/hoy/alien.svg", only: ["wave", "walk", "jump", "celebrate", "sleep", "hit", "turn"],
    build(W) {
      const r = W.rig(), rough = (x, y, z) => .003 * W.noise(x * 13, y * 13, z * 13), t = r.add("torso", r.body, [0, .42, 0]);
      const c = W.clay().ball([0, -.04, 0], [.275, .24, .24]).ball([0, .1, 0], [.2, .2, .18], { k: .1 }).ball([.12, -.16, .0], [.13, .1, .13], { k: .07 }).ball([-.12, -.16, .0], [.13, .1, .13], { k: .07 }).ball([0, -.05, .2], [.185, .19, .14], { op: "tint", c: BELLY, soft: .025 }); for (const [x, y, z, s] of [[.24, .02, .08, .035], [-.23, .06, .09, .03], [.25, -.1, -.05, .045], [-.24, -.09, -.07, .05], [.1, .05, -.2, .055], [-.08, -.1, -.24, .06], [.06, -.18, -.2, .035]]) c.ball([x, y, z], [s, s, s * 1.3], { op: "tint", c: SPOT, soft: .012 }); for (const y of [.03, -.045, -.12]) c.own((x, yy, z) => (z < .1 ? .1 : Math.hypot(yy - y - .5 * x * x, .0) - .0035), [0, 0, 0], .1, { op: "cut", k: .012 });
      W.put(t, c.rough(rough).mesh({ cell: .0165, c: SKIN }), "skin", null);
      /* A collar of the ship, with its three lights. */
      W.put(t, W.lathe([[.17, .0], [.2, -.012, .01], [.225, .012, .015], [.2, .045, .012], [.165, .04]], { seg: 60 }), "chrome", 0xe4e8f3, { p: [0, .175, .01], r: [.12, 0, 0] }); [0xffc21f, 0x4ad9ff, 0xff5fa2].forEach((q, i) => { const a = (i - 1) * .34; W.ball(t, W.material("gem", { glow: .6, glowC: q }), q, [Math.sin(a) * .218, .162, .012 + Math.cos(a) * .218], .019); });
      for (const [s, d] of [["L", 1], ["R", -1]]) {
        const a = r.add("arm" + s, r.body, [.245 * d, .54, 0]), hand = W.clay().limb([[-.04 * d, .02, 0, .062], [.03 * d, -.07, .005, .05], [.05 * d, -.17, .02, .046], [.05 * d, -.225, .03, .058]]); for (const [x, y, z] of [[-.035, -.29, .05], [.012, -.302, .055], [.058, -.288, .045]]) hand.cap([.05 * d + x * .5, -.24, .032], [.05 * d + x, y, z], .024, .02, { k: .014 }).ball([.05 * d + x * 1.08, y - .012, z + .004], [.03, .024, .03], { k: .01, c: 0xa8f59a, soft: .01 }); hand.cap([.03 * d, -.215, .045], [-.012 * d, -.235, .085], .023, .02, { k: .014 }).ball([-.02 * d, -.239, .092], [.027, .024, .027], { k: .01, c: 0xa8f59a, soft: .01 }); W.put(a, hand.rough(rough).mesh({ cell: .0115, c: SKIN }), "skin", null); r.anchors["hand" + s] = r.anchor("hand" + s, a, [.05 * d, -.3, .04]);
        const l = r.add("leg" + s, r.root, [.125 * d, .22, 0]), f = W.clay().cap([0, .06, 0], [0, -.13, 0], .088, .066).ball([0, -.165, .035], [.1, .062, .13], { k: .05 }); for (const x of [-.055, 0, .055]) f.ball([x, -.175, .15 - Math.abs(x) * .4], [.036, .04, .04], { k: .012, c: 0xa8f59a, soft: .012 }); W.put(l, f.rough(rough).mesh({ cell: .013, c: SKIN, cut: (x, y) => -.216 - y, paint: (p, n, q) => { const k = .6 * W.smooth(-.02, -.18, p[1]), e = W.lin(0x3cb86a); return q.map((v, i) => W.mix(v, e[i], k)); } }), "skin", null);
      }
      const h = r.add("face0", r.body, [0, .86, 0]); C.martian(r, h); const a = r.sway(r.add("antenna", h, [0, .33, 0]), { amp: .1, speed: 3.2 }), y = C.antenna(a), p = r.add("light", a, [0, y, 0]); C.bead(p, .062); const w = r.add("halo", p, [0, 0, 0]); w.scale.setScalar(HID); W.ball(w, W.glassy(0xff7fe0, { a: .22, edge: .5, glow: .9 }), null, [0, 0, 0], .19);
      r.anchor("head", h, [0, .3, 0]); r.anchor("eyes", h, [0, .02, .3]); r.anchor("neck", h, [0, -.28, 0]); r.anchor("chest", t, [0, 0, .27]); r.anchor("back", t, [0, .05, -.28]); return r;
    }, moves: G.de.alien
  });
})();
