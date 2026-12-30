/* What gets in Chispa's way on the moon: the rock, the crater and the Martian who comes to say hello. */
(function () {
  "use strict";
  if (!window.m3d) return;
  const T = window.m3d.T, PI = Math.PI, up = k => Math.sin(Math.max(0, Math.min(1, k)) * PI), soft = (k, a, b) => Math.max(0, Math.min(1, k / a, (1 - k) / b)), HID = .001, show = (a, j, u) => { for (const x of ["sx", "sy", "sz"]) a(j, x, u / HID - 1 + HID); };
  const brows = (K, g, [x, y, z], s) => { for (const d of [-1, 1]) K.rod(g, K.INK, [x + d * s * .45, y + s * 1.02, z + s * .55], [x + d * s * 2.2, y + s * 1.85, z + s * .3], s * .24, { line: false }); };
  const dot = new T.SphereGeometry(1, 8, 6), orb = new T.SphereGeometry(1, 14, 10);
  /* The shape of the rock: a dome with bumps, flat below. ``R(a, h)``: how far out it is at that turn and height. */
  const R = (a, h) => (1 + .07 * Math.sin(a * 3 + 1) + .05 * Math.sin(a * 5 + h * 4)) * Math.pow(Math.max(0, 1 - Math.pow(h, 2.3)), .5);

  m3d.define("roca", {
    kind: "thing", name: "Roca lunar", today: "../3d/models/juego/hoy/roca.svg",
    build(K, o) {
      const r = K.rig(), g = new T.BufferGeometry(), P = [], I = [], n = 20, m = 9, W = .5, H = .76, D = .42, b = r.add("rock", r.body, [0, 0, 0]);
      for (let j = 0; j <= m; j++) for (let i = 0; i < n; i++) { const a = i / n * PI * 2, h = Math.sin(j / m * PI / 2), l = R(a, h) * (j ? 1 : .97); P.push(Math.sin(a) * l * W, h * H, Math.cos(a) * l * D); } P.push(0, 0, 0); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const p = j * n + i, q = j * n + (i + 1) % n; I.push(p, q, p + n, q, q + n, p + n); } for (let i = 0; i < n; i++) I.push(P.length / 3 - 1, (i + 1) % n, i);
      g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); K.put(b, g, [0xaeabc8, 0x8d8aa8, 0x706d8e]);
      /* Its holes: a rim and the dark inside, laid on the stone. */
      const hole = (to, a, h, s) => { const l = R(a, h), x = Math.sin(a) * l * W, y = h * H, z = Math.cos(a) * l * D, tilt = Math.atan2(h * 1.1, 1); K.put(to, dot, 0xbdbad6, { p: [x, y - .012, z], r: [-tilt, a, 0], s: [s * 1.22, s * 1.12, .02], line: false }); K.put(to, dot, 0x5d5a7c, { p: [x * 1.012, y, z * 1.012], r: [-tilt, a, 0], s: [s, s * .9, .024], line: false }); };
      for (const [a, h, s] of [[.62, .8, .085], [-.78, .28, .07], [.85, .3, .055], [2.3, .5, .1], [3.6, .3, .07], [4.3, .66, .08], [1.7, .45, .065], [3, .8, .06], [-1.2, .62, .045]]) hole(b, a, h, s);
      const y = r.add("mouth", b, [0, .2, D * R(0, .26) + .004]); K.put(y, dot, 0x4a476b, { s: [.075, .028, .02], line: false });
      for (const [x, z, s] of [[-.47, .16, .07], [.5, .1, .055], [.42, .28, .04]]) K.put(r.body, dot, 0x9d9ab8, { p: [x, s * .6, z], s: [s, s * .8, s] });
      r.anchor("eyes", b, [0, .4, D * R(0, .53) - .005]).userData.size = .085; if (o.eyes) brows(K, b, [0, .4, D * R(0, .53) - .005], .085); return r;
    },
    moves: {
      bosteza: { dur: 1.9, label: "Abrir la boca", f(a, k) { const u = soft(k, .3, .2), e = u * u * (3 - 2 * u); a("mouth", "sy", 2.4 * e); a("mouth", "sx", .15 * e); a("rock", "sy", .1 * e); a("rock", "sx", -.04 * e); } },
      flota: { dur: 2.1, label: "Dar un salto lunar", f(a, k) { const h = up((k - .12) / .76), c = k < .12 ? up(k / .12) : k > .88 ? up((k - .88) / .12) : 0; a("body", "y", .42 * h); a("rock", "rz", .3 * Math.sin(k * PI * 2)); a("rock", "sy", -.13 * c); a("rock", "sx", .07 * c); } }
    }
  });

  m3d.define("crater", {
    kind: "thing", name: "Cráter", today: "../3d/models/juego/hoy/crater.svg",
    build(K, o) {
      const r = K.rig(), g = r.add("rim", r.body, [0, 0, 0]); r.body.rotation.x = .2; r.body.position.y = .05;
      K.put(g, K.lathe([[.85, 0], [.8, .055], [.7, .13], [.61, .165], [.54, .15], [.5, .09], [.46, .03]], 30), [0xb3b0cd, 0x918eb0, 0x7d7a9e], { s: [1, 1, .62] }); K.put(g, new T.CircleGeometry(1, 26), 0x2a2650, { p: [0, .045, 0], r: [-PI / 2, 0, 0], s: [.5, .31, 1], line: false }); K.put(g, new T.CircleGeometry(1, 26), 0x7d7a9e, { r: [PI / 2, 0, 0], s: [.85, .527, 1], line: false });
      for (const [a, l, s] of [[.5, .7, .05], [1.5, .68, .035], [2.7, .7, .045], [3.9, .69, .04], [5.2, .7, .05], [5.9, .74, .03]]) K.put(g, dot, a % 2 > 1 ? 0xa6a4bb : 0x6f6c8c, { p: [Math.cos(a) * l, .135, Math.sin(a) * l * .62], s: [s, s * .6, s * .8], line: false });
      /* Who lives below: the top of a Martian's head, that only comes out in its movement. */
      const p = r.add("peek", r.body, [0, .02, 0]); p.scale.setScalar(HID); K.put(p, K.egg(.24, .24, .1, .5, 1), 0x7be07b); const n = r.sway(r.add("antenna", p, [0, .22, 0]), { amp: .16, speed: 6 }); K.put(n, new T.CylinderGeometry(1, 1, 1, 6), K.INK, { p: [0, .07, 0], s: [.014, .16, .014], line: false }); K.put(n, orb, 0xff5ad1, { p: [0, .17, 0], s: .05 });
      const l = r.add("look", r.body, [0, .1, .02]); r.anchor("eyes", l, [0, 0, 0]).userData.size = .078;
      for (let i = 0; i < 1; i++) { const d = r.add("dust", r.body, [0, .16, 0]); d.scale.setScalar(HID); for (let q = 0; q < 7; q++) K.put(d, dot, q % 2 ? 0xc9c7da : 0xa6a4bb, { p: [Math.cos(q * .9) * .55, .12 + (q * 5 % 7) * .035, Math.sin(q * .9) * .34], s: .05 + (q % 3) * .015, line: false }); }
      return r;
    },
    idle(a, t) { a("look", "y", .02 * Math.sin(t * 2)); a("body", "ry", .3 * Math.sin(t * .9)); },
    moves: {
      asoma: { dur: 2.3, label: "Asomarse", f(a, k, t) { const u = soft(k, .16, .14), e = u * u * (3 - 2 * u); show(a, "peek", e); a("look", "y", .05 * e); a("look", "z", .2 * e); a("peek", "ry", .35 * e * Math.sin(t * 3)); a("look", "x", .06 * e * Math.sin(t * 3)); a("antenna", "rz", .3 * e * Math.sin(t * 8)); } },
      polvo: { dur: 1, label: "Soltar polvo", f(a, k) { const u = up(k); show(a, "dust", u); a("dust", "y", .3 * k); a("dust", "ry", k * 1.5); a("rim", "sy", .3 * up(k / .35)); } }
    }
  });

  m3d.define("alien", {
    kind: "pet", name: "Marciano", today: "../3d/models/juego/hoy/alien.svg", only: ["wave", "walk", "jump", "celebrate", "sleep", "hit", "turn"],
    build(K) {
      const r = K.rig(), G = [0xa2f0a0, 0x7be07b, 0x56c25a];
      K.limbs(r, 0x6fd670, { armX: .27, armY: .52, arm: [.065, .15, .065], legX: .13, foot: [.11, .08, .15], footColor: 0x4cc94c });
      for (const d of [-1, 1]) K.put(r[d > 0 ? "legL" : "legR"], new T.CylinderGeometry(1, 1, 1, 10), 0x4cc94c, { p: [0, .06, 0], s: [.07, .2, .07] });
      for (const [s, d] of [["L", 1], ["R", -1]]) for (const q of [-.5, .1, .7]) K.put(r["arm" + s], dot, 0x7be07b, { p: [Math.sin(q) * .06 * d, -.27 - Math.cos(q) * .03, .03], s: [.03, .042, .03] });
      const t = r.add("torso", r.body, [0, .42, 0]); K.put(t, K.egg(.3, .25, .12), G, { skin: true }); K.put(t, orb, 0xc9f7c0, { p: [0, -.02, .205], s: [.17, .16, .09], line: false });
      const h = r.add("face0", r.body, [0, .84, 0]), z = K.skin(.36, .31, -.08); K.put(h, K.egg(.36, .31, -.08), G, { skin: true });
      for (const [x, y, s] of [[-.2, .17, .04], [-.27, .1, .026], [.22, .19, .03]]) K.put(h, dot, 0x4cc94c, { p: [x, y, z(x, y) - .006], s: [s, s, .014], line: false, r: [-.5, x * 2, 0] });
      K.face(r, h, z, { s: 1.02, y: .02, mouthY: -.165, lid: 0x4cc94c, cheek: 0xff7eb6 });
      const a = r.sway(r.add("antenna", h, [0, .29, 0]), { amp: .1, speed: 3.2 }); K.put(a, K.tube([[0, 0, 0], [.015, .09, 0], [0, .18, 0]], .018, false, 5), K.INK, { line: false }); const p = r.add("light", a, [0, .215, 0]); K.put(p, orb, 0xff5ad1, { s: .066 }); K.put(p, dot, 0xffffff, { p: [-.02, .025, .055], s: [.014, .018, .01], line: false });
      const w = r.add("halo", p, [0, 0, 0]); w.scale.setScalar(HID); K.ball(w, K.glass(0xff9be8, .4), [0, 0, 0], .19);
      r.anchor("head", h, [0, .3, 0]); r.anchor("eyes", h, [0, .02, z(0, .02)]); r.anchor("neck", h, [0, -.28, 0]); r.anchor("chest", t, [0, 0, .27]); r.anchor("back", t, [0, .05, -.28]); return r;
    },
    moves: {
      flota: { dur: 2.4, label: "Flotar", f(a, k, t) { const u = soft(k, .25, .25), e = u * u * (3 - 2 * u); a("root", "y", .3 * e + .05 * e * Math.sin(t * 4)); a("body", "rz", .16 * Math.sin(k * PI * 4) * e); a("armL", "rz", 1.1 * e + .25 * Math.sin(t * 5) * e); a("armR", "rz", -1.1 * e + .25 * Math.sin(t * 5) * e); a("legL", "rx", .35 * e * Math.sin(t * 5)); a("legR", "rx", -.35 * e * Math.sin(t * 5)); } },
      antena: { dur: 2, label: "Encender la antena", mood: "celebrate", f(a, k, t) { const u = soft(k, .15, .2), q = .75 + .25 * Math.sin(t * 16); show(a, "halo", u * q); a("light", "sx", .35 * u * q); a("light", "sy", .35 * u * q); a("light", "sz", .35 * u * q); a("antenna", "sy", .22 * u); a("antenna", "rz", .4 * u * Math.sin(t * 7)); a("armR", "rz", -2.4 * u); a("body", "y", .05 * u * Math.abs(Math.sin(t * 7))); } }
    }
  });
})();
