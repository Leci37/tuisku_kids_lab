/* The tortoise and the hare of the two ways of playing: with the tortoise everything goes slower and there are five lives; the
   hare goes at full speed. They are animals, so they do have eyes. Both carry Chispa in ``momentos.js``. */
(function () {
  "use strict";
  if (!window.m3d) return;
  const W = window.m3d.shared.taller, G = window.m3d.shared.gestos, T = W.T, PI = Math.PI, { up, soft, ease } = G;

  /* ---------- the tortoise ---------- */
  const SKIN = 0x8fca5c, PALE = 0xdcefa0, DARK = 0x4c8a3c;
  /* The plates of the shell: a cell around each of these points. */
  const PLATES = (() => { const L = [[0, 1, 0]]; for (const [n, e, o] of [[6, .86, 0], [12, .3, .5]]) for (let i = 0; i < n; i++) { const a = (i + o) / n * PI * 2; L.push([Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)]); } return L; })();
  const plate = v => { const l = Math.hypot(...v) || 1; let a = 9, b = 9, n = 0; PLATES.forEach((p, i) => { const d = Math.acos(W.clamp((v[0] * p[0] + v[1] * p[1] + v[2] * p[2]) / l, -1, 1)); if (d < a) { b = a; a = d; n = i; } else if (d < b) b = d; }); return [a, W.smooth(.01, .12, b - a), n]; };
  W.define("tortuga", {
    kind: "pet", name: "Tortuga", alone: ["saluda"], only: ["turn"],
    build(W) {
      const r = W.rig(), t = r.add("torso", r.body, [0, .33, 0]), rough = (x, y, z) => .0011 * W.noise(x * 22, y * 22, z * 22);
      /* Shell: a dome with its plates in relief, its rim and the pale belly. */
      W.put(t, W.warp(new T.SphereGeometry(1, 168, 72, 0, PI * 2, 0, PI * .52), v => { const [a, k] = plate(v), h = 1 - .055 * (1 - k) + .03 * W.smooth(.5, 0, a) * k; return v.map(q => q * h); }), W.material("satin", { r: .46, coat: .5, coatR: .2 }), null, { s: [.53, .47, .62], paint: v => { const [a, k, n] = plate(v), rings = .5 + .5 * Math.sin(a * 46), c1 = W.lin(0xf7bd4c), c2 = W.lin(0xcf7a28), u = W.clamp(a * 2.2, 0, 1), c = c1.map((x, j) => W.mix(x, c2[j], u) * (1 - .2 * rings)), e = W.lin(0x5a3216), q = 1 + .1 * Math.sin(n * 2.3); return c.map((x, j) => W.mix(e[j], x * q, k)); } });
      W.put(t, W.warp(new T.TorusGeometry(1, .095, 20, 150), v => { const a = Math.atan2(v[1], v[0]), k = 1 + .035 * Math.pow(Math.abs(Math.sin(a * 11)), .6); return [v[0] * k, v[1] * k, v[2] * .9]; }), W.material("satin", { r: .5, coat: .4, coatR: .25 }), 0xe0993a, { r: [PI / 2, 0, 0], s: [.535, .62, .6], p: [0, -.02, 0] }); W.ball(t, "satin", PALE, [0, -.03, 0], [.5, .12, .585]);
      /* Head and neck in one skin. */
      const h = r.add("neck", t, [0, -.02, .5]), c = W.clay().cap([0, 0, -.04], [0, .16, .12], .115, .1).ball([0, .27, .19], [.185, .165, .19], { k: .06 }).ball([0, .215, .29], [.15, .1, .115], { k: .07 }).ball([.1, .2, .24], [.075, .06, .07], { k: .05 }).ball([-.1, .2, .24], [.075, .06, .07], { k: .05 }).rough(rough);
      for (const d of [-1, 1]) c.ball([.03 * d, .258, .402], [.006, .008, .016], { op: "cut", k: .005, soft: .008, c: 0x3a5a28 }); for (const [x, y, z, s] of [[0, .43, .16, .05], [.09, .4, .1, .035], [-.1, .39, .12, .04], [.03, .41, .05, .03], [-.14, .3, .05, .03]]) c.ball([x, y, z], s, { op: "tint", c: DARK, soft: .012 });
      W.put(h, c.mesh({ cell: .0135, c: SKIN, paint: (p, n, q) => { const l = W.lin(PALE), k = .7 * W.smooth(.24, .12, p[1]) * W.smooth(.08, .2, p[2]); return q.map((v, i) => W.mix(v, l[i], k)); } }), "skin", null); const Z = c.relief(-.2, .2, .1, .4, 24); for (const d of [-1, 1]) W.stain(h, (u, v) => [.125 * d + u, .212 + v, Z(.125 * d + u, .212 + v) + .002], 0xff6f7a, .036, .025, { a: .55 });
      W.face(r, W.eyes(r, h, { at: [.088, .315, Z(.088, .315) - .03], dir: [.34, .1, 1], s: .082, flat: .62, tall: 1.18, iris: 0x7a4a1c, size: .76, lid: 0x84c052, line: 0x3f6f2c }), W.mouth(r, h, Z, { y: .197, w: .062 }));
      for (const [n, d, z] of [["armL", 1, .33], ["armR", -1, .33], ["legL", 1, -.36], ["legR", -1, -.36]]) { const l = r.add(n, r.body, [.36 * d, .29, z]), q = W.clay().cap([-.04 * d, .03, 0], [.05 * d, -.19, .03], .115, .108).rough(rough); for (const [x, y, zz, s] of [[.11, -.02, .06, .04], [.13, -.1, 0, .034], [.09, -.12, .1, .03]]) q.ball([x * d, y, zz], s, { op: "tint", c: DARK, soft: .01 }); W.put(l, q.mesh({ cell: .014, c: SKIN, cut: (x, y) => -.285 - y }), "skin", null); for (let i = -1; i <= 1; i++) W.ball(l, "enamel", 0xfff3cf, [.05 * d + i * .055, -.258, .125 - Math.abs(i) * .012], [.024, .024, .026]); }
      const tail = r.sway(r.add("tail", t, [0, -.06, -.58]), { amp: .2, speed: 2.4 }); W.put(tail, W.tube([[0, 0, .03], [0, -.01, -.06], [0, .02, -.14]], q => .05 * (1 - q * .8), { rad: 14 }), "skin", SKIN);
      r.anchor("saddle", t, [0, .43, -.06]); r.anchor("eyes", h, [0, .3, .36]); return r;
    },
    idle(a, t) { a("neck", "rx", .05 * Math.sin(t * 1.5)); a("neck", "ry", .1 * Math.sin(t * .7)); a("torso", "sy", .012 * Math.sin(t * 1.5)); },
    moves: {
      anda: { dur: 1.5, loop: true, label: "Andar despacio", f(a, k) { const s = Math.sin(k * PI * 2), c = Math.cos(k * PI * 2); for (const [n, d] of [["armL", 1], ["legR", 1], ["armR", -1], ["legL", -1]]) { a(n, "rx", -.42 * d * s); a(n, "y", .05 * Math.max(0, d * c)); } a("torso", "rz", .045 * s); a("torso", "y", .018 * Math.abs(c)); a("neck", "ry", -.1 * s); a("neck", "rx", .05 * c); a("neck", "z", .02 * s); } },
      saluda: { dur: 1.9, label: "Saludar", f(a, k, t) { const u = soft(k, .16, .16); a("neck", "y", .07 * u); a("neck", "rx", -.16 * u); a("neck", "rz", .12 * u * Math.sin(t * 5)); a("armR", "rx", -1.3 * u); a("armR", "y", .06 * u); a("armR", "rz", -.3 * u + .22 * u * Math.sin(t * 11)); a("torso", "rx", -.07 * u); } },
      esconde: { dur: 2.6, label: "Meterse en la concha", f(a, k) { const u = soft(k, .1, .22), e = u; a("neck", "z", -.34 * e); a("neck", "y", -.12 * e); for (const x of ["sx", "sy", "sz"]) a("neck", x, -.3 * e); for (const n of ["armL", "armR", "legL", "legR"]) { a(n, "y", .12 * e); a(n, "sy", -.5 * e); } a("body", "y", -.16 * e); } }
    }
  });

  /* ---------- the hare ---------- */
  const FUR = 0xc8976a, CREAM = 0xfff0dc, TIP = 0x6a4630;
  W.define("liebre", {
    kind: "pet", name: "Liebre", alone: ["saluda"], only: ["turn"],
    build(W) {
      const r = W.rig(), t = r.add("torso", r.body, [0, .5, 0]), hair = (x, y, z) => .0007 * W.noise(x * 60, y * 60, z * 18), belly = (p, n, c) => { const l = W.lin(CREAM), k = W.smooth(.02, -.16, p[1] + .05 * W.noise(p[0] * 8, p[1] * 8, p[2] * 8)); return c.map((v, i) => W.mix(v * (.92 + .16 * W.noise(p[0] * 9, p[1] * 9, p[2] * 5)), l[i], k)); };
      W.put(t, W.clay().ball([0, .0, -.06], [.24, .225, .34]).ball([0, .01, .18], [.2, .215, .2], { k: .12 }).ball([0, .035, -.24], [.25, .255, .24], { k: .14 }).ball([.14, -.05, -.26], [.15, .22, .21], { k: .06 }).ball([-.14, -.05, -.26], [.15, .22, .21], { k: .06 }).cap([0, .05, .2], [0, .17, .29], .15, .135, { k: .09 }).ball([0, -.03, .3], [.13, .15, .1], { k: .08, c: CREAM, soft: .05 }).rough(hair).mesh({ cell: .017, c: FUR, paint: belly }), "skin", null);
      const h = r.add("neck", t, [0, .13, .27]), c = W.clay().cap([0, -.06, -.03], [0, .1, .04], .12, .12).ball([0, .2, .07], [.18, .172, .19], { k: .07 }).ball([0, .145, .2], [.1, .072, .085], { k: .05, c: CREAM, soft: .03 }).ball([.065, .14, .22], [.055, .045, .05], { k: .03, c: CREAM, soft: .02 }).ball([-.065, .14, .22], [.055, .045, .05], { k: .03, c: CREAM, soft: .02 }).rough(hair);
      W.put(h, c.mesh({ cell: .0135, c: FUR }), "skin", null); const Z = c.relief(-.2, .2, .04, .36, 24); W.ball(h, "satin", 0xff7f97, [0, .187, Z(0, .187) + .004], [.027, .02, .018]); for (const d of [-1, 1]) { W.stain(h, (u, v) => [.112 * d + u, .165 + v, Z(.112 * d + u, .165 + v) + .002], 0xff5f7a, .026, .02, { a: .5 }); for (let i = 0; i < 3; i++) W.rod(h, "satin", 0xfffaf0, [.075 * d, .15 - i * .014, Z(.075, .15)], [(.25 - i * .012) * d, .19 - i * .042, .19], [.0032, .0014], { shadow: false }); W.put(h, W.rbox(.026, .042, .012, .005, 3), "enamel", 0xffffff, { p: [.0145 * d, .088, Z(0, .11) + .004] }); }
      W.face(r, W.eyes(r, h, { at: [.088, .24, Z(.088, .24) - .024], dir: [.38, .08, 1], s: .068, flat: .6, tall: 1.25, iris: 0x8a4a1c, size: .78, lid: 0xbd8a5c, line: 0x5a3820 }), W.mouth(r, h, Z, { y: .118, w: .048 }));
      /* Long ears, pink inside and dark at the tip: they say hare from afar. */
      for (const d of [-1, 1]) { const e = r.sway(r.add(d > 0 ? "earL" : "earR", h, [.075 * d, .33, .02]), { axis: "rx", amp: .05, speed: 2.1 }); e.rotation.set(-.14, 0, -.2 * d); const q = W.clay().own((x, y, z) => { const u = W.clamp((y + .03) / .5, 0, 1), w = .072 * Math.pow(Math.sin(PI * Math.pow(W.clamp(u * .95 + .04, 0, 1), .7)), .7), zz = -.03 * u - 3.2 * x * x, A = Math.max(Math.abs(x) - w, 0), B = Math.max(Math.abs(z - zz) - .014, 0), D = Math.max(Math.max(y - .46, -.05 - y), 0); return (Math.hypot(A, B, D) - .012) * .6; }, [0, .2, -.02], [.1, .28, .08]); W.put(e, q.mesh({ cell: .012, c: FUR, paint: (p, n, c2) => { const pink = W.lin(0xff9fb0), tip = W.lin(TIP), k = W.smooth(.2, .6, n[2]) * W.smooth(.05, .02, Math.abs(p[0])) * W.smooth(-.01, .05, p[1]) * W.smooth(.42, .34, p[1]), u = W.smooth(.36, .43, p[1]); return c2.map((v, i) => W.mix(W.mix(v, pink[i], k * .85), tip[i], u)); } }), "skin", null); }
      const leg = (n, d, p, f) => { const l = r.add(n, r.body, p); W.put(l, f(W.clay()).rough(hair).mesh({ cell: .0135, c: FUR, paint: (q, m, c2) => { const l2 = W.lin(CREAM), k = W.smooth(-.2, -.27, q[1]); return c2.map((v, i) => W.mix(v, l2[i], k)); } }), "skin", null); };
      for (const [s, d] of [["L", 1], ["R", -1]]) { leg("arm" + s, d, [.1 * d, .38, .22], q => q.cap([0, .05, 0], [.005 * d, -.2, .03], .068, .046).ball([.005 * d, -.325, .06], [.052, .042, .075], { k: .03 }).cap([.005 * d, -.2, .03], [.005 * d, -.31, .05], .046, .042, { k: .02 })); leg("leg" + s, d, [.15 * d, .36, -.27], q => q.ball([.03 * d, -.0, .03], [.1, .17, .17]).cap([.04 * d, -.12, .0], [.04 * d, -.28, -.07], .07, .05, { k: .05 }).cap([.04 * d, -.305, -.08], [.05 * d, -.312, .17], .046, .054, { k: .03 })); }
      const tail = r.sway(r.add("tail", t, [0, .08, -.44]), { amp: .18, speed: 5 }), b = W.clay().ball([0, 0, 0], .07), q = W.rng(6); for (let i = 0; i < 26; i++) { const y = 1 - (i + .5) / 13, a = i * 2.4, l = Math.sqrt(1 - y * y); b.ball([Math.cos(a) * l * .065, y * .065, Math.sin(a) * l * .065], q(.028, .04), { k: .012 }); } W.put(tail, b.mesh({ cell: .0125 }), "cloud", 0xfff8ee);
      /* A big head on a small body: seen small, it is the head that says who it is. */
      h.scale.setScalar(1.28); r.anchor("saddle", t, [0, .24, -.25]); r.anchor("eyes", h, [0, .25, .26]); return r;
    },
    idle(a, t) { a("torso", "sy", .015 * Math.sin(t * 2.6)); a("neck", "rx", .03 * Math.sin(t * 2.6)); const q = t % 3.7; if (q < .4) a("earL", "rz", -.35 * up(q / .4)); },
    moves: {
      corre: { dur: .44, loop: true, label: "Correr", f(a, k) { const s = Math.sin(k * PI * 2), c = Math.cos(k * PI * 2), p = Math.sin(k * PI * 2 + 2.2); a("body", "y", .1 + .1 * c); a("torso", "rx", .17 * s); a("torso", "sz", .07 * c); for (const [n, q] of [["armL", 0], ["armR", .35]]) a(n, "rx", -1.05 * Math.sin(k * PI * 2 + q)); for (const [n, q] of [["legL", 2.3], ["legR", 2.6]]) a(n, "rx", -1.05 * Math.sin(k * PI * 2 + q)); a("neck", "rx", -.12 * s); for (const n of ["earL", "earR"]) a(n, "rx", -.5 - .16 * p); a("tail", "y", .02 * p); } },
      saluda: { dur: 1.7, label: "Saludar", f(a, k, t) { const u = soft(k, .15, .15); a("torso", "rx", -.42 * u); a("torso", "y", .07 * u); a("neck", "rx", .34 * u); a("armR", "rx", -1.7 * u); a("armR", "y", .16 * u); a("armR", "rz", .3 * u * Math.sin(t * 13)); a("armL", "rx", -.5 * u); a("armL", "y", .09 * u); a("earL", "rz", .22 * u * Math.sin(t * 8)); a("earR", "rz", -.22 * u * Math.sin(t * 8)); } },
      salta: { dur: .95, label: "Dar un brinco", f(a, k) { const c = k < .2 ? up(k / .2) : k > .84 ? up((k - .84) / .16) : 0, j = k > .16 && k < .86 ? up((k - .16) / .7) : 0; a("root", "y", .55 * j); a("body", "sy", -.16 * c); a("torso", "rx", -.22 * Math.sin(Math.min(1, Math.max(0, (k - .16) / .7)) * PI * 2) * (j > 0 ? 1 : 0)); for (const n of ["armL", "armR"]) a(n, "rx", -.9 * j); for (const n of ["legL", "legR"]) a(n, "rx", .9 * j); for (const n of ["earL", "earR"]) a(n, "rx", -.5 * j); } }
    }
  });
})();
