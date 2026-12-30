/* What gets in Chispa's way in the field: one cactus, two of them, the broccoli and the car in a hurry. */
(function () {
  "use strict";
  if (!window.m3d) return;
  const PI = Math.PI, up = k => Math.sin(Math.max(0, Math.min(1, k)) * PI), soft = (k, a, b) => Math.max(0, Math.min(1, k / a, (1 - k) / b));
  /* The grumpy brows of today's drawings; they go with the eyes, so they come and go with them. */
  const brows = (K, g, [x, y, z], s) => { for (const d of [-1, 1]) K.rod(g, K.INK, [x + d * s * .45, y + s * 1.02, z + s * .55], [x + d * s * 2.2, y + s * 1.85, z + s * .3], s * .24, { line: false }); };
  /* Small round pieces with few triangles: a phone draws several of these at once. */
  const T = window.m3d.T, dot = new T.SphereGeometry(1, 7, 5), orb = new T.SphereGeometry(1, 14, 10), tip = new T.SphereGeometry(1, 9, 6), bit = new T.SphereGeometry(1, 5, 4), spike = new T.ConeGeometry(1, 1, 5, 1, true), box = new T.BoxGeometry(1, 1, 1);
  const flat = (K, w, h, d, r) => K.thick(K.round(w, h, r), d, .012, 2);
  const GREEN = [0x63d184, 0x3fb563, 0x2b9450], THORN = 0xfff3c4;

  /* One cactus on its joints: ``n`` tells the pair apart. */
  function cactus(K, r, n, x, k, flip) {
    const c = r.add("cactus" + n, r.body, [x, 0, 0]), S = v => v * k; if (flip) c.rotation.y = -.35; else c.rotation.y = .2;
    K.put(c, K.lathe([[0, 0], [.17, 0], [.2, .06], [.205, .5], [.2, .86], [.165, 1], [.09, 1.08], [0, 1.1]].map(p => p.map(S)), 14), GREEN);
    /* The ribs: thin darker strips laid on the body, and the thorns between them. */
    for (let i = 0; i < 7; i++) { const a = (i + .5) * PI * 2 / 7 + .45, s = Math.sin(a), q = Math.cos(a); K.put(c, bit, 0x23824a, { p: [S(.198 * s), S(.5), S(.198 * q)], s: [S(.022), S(.42), S(.022)], line: false }); }
    for (let i = 0; i < 9; i++) { const a = i * 2.4 + .9, y = .16 + i * .095; if (Math.cos(a) > .55 && y > .5 && y < .9) continue; K.put(c, spike, THORN, { p: [S(.23 * Math.sin(a)), S(y), S(.23 * Math.cos(a))], r: [Math.cos(a) * PI / 2, 0, -Math.sin(a) * PI / 2], s: [S(.018), S(.075), S(.018)], line: false }); }
    [["L", 1, .34], ["R", -1, .54]].forEach(([s, d, y]) => { const a = r.add("arm" + s + n, c, [S(.17 * d), S(y), 0]); K.put(a, K.tube([[0, 0, 0], [S(.13 * d), S(.005), 0], [S(.2 * d), S(.07), 0], [S(.215 * d), S(.2), 0], [S(.215 * d), S(.27), 0]], S(.075), false, 6), GREEN[1]); K.put(a, tip, 0x63d184, { p: [S(.215 * d), S(.28), 0], s: S(.076) }); for (const [px, py, pz] of [[.215 * d, .37, 0], [.31 * d, .2, 0], [.215 * d, .15, .09]]) K.put(a, spike, THORN, { p: [S(px), S(py), S(pz)], r: [pz ? PI / 2 : 0, 0, px * d > .3 ? -PI / 2 * d : 0], s: [S(.016), S(.06), S(.016)], line: false }); });
    /* The pink flower. */
    for (let i = 0; i < 5; i++) { const a = i * PI * 2 / 5; K.put(c, bit, 0xff7eb6, { p: [S(.06 * Math.sin(a)), S(1.12), S(.06 * Math.cos(a))], s: [S(.052), S(.035), S(.052)] }); } K.put(c, bit, 0xffe066, { p: [0, S(1.145), 0], s: S(.034), line: false });
    return c;
  }
  const arms = (a, n, u, t) => { a("armR" + n, "rz", -.35 * u - .5 * u * Math.sin(t * 9)); a("armL" + n, "rz", .15 * u + .12 * u * Math.sin(t * 9)); a("cactus" + n, "rz", .07 * u * Math.sin(t * 4.5)); };
  const prick = (a, n, k) => { const u = up(k * 3 % 1) * (k < .67 ? 1 : 0); a("cactus" + n, "sy", .14 * u); a("cactus" + n, "sx", .1 * u); a("cactus" + n, "sz", .1 * u); a("cactus" + n, "y", .1 * u); a("armL" + n, "rz", .4 * u); a("armR" + n, "rz", -.4 * u); };

  m3d.define("cactus", {
    kind: "thing", name: "Cactus", today: "../3d/models/juego/hoy/cactus.svg",
    build(K, o) { const r = K.rig(), c = cactus(K, r, "", 0, 1); c.rotation.y = 0; r.anchor("eyes", c, [0, .74, .2]).userData.size = .075; if (o.eyes) brows(K, c, [0, .74, .2], .075); return r; },
    moves: { saluda: { dur: 1.8, label: "Saludar", f(a, k, t) { arms(a, "", soft(k, .15, .15), t); } }, pincha: { dur: 1.2, label: "Pinchar", f(a, k) { prick(a, "", k); } } }
  });
  m3d.define("cactus2", {
    kind: "thing", name: "Dos cactus", today: "../3d/models/juego/hoy/cactus2.svg",
    build(K, o) { const r = K.rig(), c = cactus(K, r, "A", -.33, .82), d = cactus(K, r, "B", .3, .98, true); r.anchor("eyes", c, [0, .61, .165]).userData.size = .062; if (o.eyes) { brows(K, c, [0, .61, .165], .062); const e = [0, .73, .197], s = .072; brows(K, d, e, s); for (const q of [-1, 1]) { K.ball(d, K.INK, [q * s * 1.15, e[1], e[2]], [s + .014, s * 1.2 + .014, s * .3], { line: false }); K.ball(d, 0xffffff, [q * s * 1.15, e[1], e[2]], [s, s * 1.2, s * .5], { line: false }); K.ball(d, K.INK, [q * s * 1.15 - .02, e[1], e[2] + s * .32], [s * .56, s * .68, s * .28], { line: false }); } } return r; },
    moves: { saluda: { dur: 1.8, label: "Saludar", f(a, k, t) { const u = soft(k, .15, .15); arms(a, "A", u, t); arms(a, "B", u, t + .35); } }, pincha: { dur: 1.2, label: "Pinchar", f(a, k) { prick(a, "A", k); prick(a, "B", Math.max(0, k - .12)); } } }
  });

  m3d.define("brocoli", {
    kind: "thing", name: "Brócoli", today: "../3d/models/juego/hoy/brocoli.svg",
    build(K, o) {
      const r = K.rig(), t = r.add("stem", r.body, [0, 0, 0]), DARK = 0x3c9d4e, LITE = 0x55b864;
      K.put(t, K.lathe([[0, 0], [.13, 0], [.16, .05], [.135, .22], [.14, .4], [.2, .56], [0, .56]], 16), [0xb6ec97, 0x9be27a, 0x82cd62]);
      for (const d of [-1, 1]) K.put(t, K.tube([[.06 * d, .3, 0], [.17 * d, .42, .02], [.27 * d, .56, .02]], .062, false, 4), 0x9be27a);
      for (const [x, y, z, a] of [[-.05, .18, .13, .2], [.06, .3, .125, -.2]]) K.put(t, dot, 0x7cc65c, { p: [x, y, z], s: [.018, .07, .012], line: false, r: [0, 0, a] });
      const h = r.add("top", t, [0, .5, 0]);
      [[0, .3, 0, .29], [-.27, .14, .02, .22], [.27, .14, .02, .22], [0, .13, .19, .22], [0, .15, -.2, .22]].forEach(([x, y, z, s]) => K.put(h, orb, y > .2 ? [LITE, DARK, DARK] : DARK, { p: [x, y, z], s: [s, s * .93, s] }));
      /* The little florets that make it a broccoli and not a tree. */
      [[-.3, .3, .12], [.3, .3, .1], [-.13, .52, .16], [.15, .53, .13], [0, .6, -.02], [-.41, .1, .12], [.41, .1, .12], [-.2, .42, -.2], [.2, .42, -.2], [0, .27, -.38], [-.38, .2, -.1], [.38, .2, -.1], [-.17, .05, .34], [.17, .05, .34]].forEach(([x, y, z], i) => K.put(h, dot, i % 2 ? 0x6fcb74 : LITE, { p: [x, y, z], s: [.068, .06, .068], line: false }));
      r.anchor("eyes", h, [0, .17, .385]).userData.size = .08; if (o.eyes) brows(K, h, [0, .17, .385], .08); return r;
    },
    moves: { sacude: { dur: 1.3, label: "Sacudirse", f(a, k, t) { const u = up(k); a("top", "ry", .5 * u * Math.sin(t * 15)); a("top", "sy", .08 * u); a("stem", "rz", .09 * u * Math.sin(t * 15 + 1)); } }, bota: { dur: 1, label: "Dar un bote", f(a, k) { const h = up((k - .2) / .55), c = k < .2 ? up(k / .2) : k > .75 ? up((k - .75) / .25) : 0; a("body", "y", .4 * h); a("stem", "sy", -.24 * c + .1 * h); a("stem", "sx", .14 * c); a("stem", "sz", .14 * c); a("top", "y", .06 * h); a("body", "rz", .12 * h); } } }
  });

  /* The car. In the game it comes from the right, so at rest its front already looks to the left of the screen. */
  m3d.define("coche", {
    kind: "thing", name: "Coche con prisa", today: "../3d/models/juego/hoy/coche.svg",
    build(K, o) {
      const r = K.rig(), c = r.add("car", r.body, [0, .19, 0]), RED = 0xff4f4f; r.body.rotation.y = -.62;
      /* The side profile, with thickness across. */
      const side = (pts, w, col, x = 0) => { const s = new K.T.Shape(); pts.forEach((p, i) => { if (!i) s.moveTo(p[0], p[1]); else if (p.length > 2) s.quadraticCurveTo(p[0], p[1], p[2], p[3]); else s.lineTo(p[0], p[1]); }); const g = K.thick(s, w, .035, 3); g.rotateY(-PI / 2); return K.put(c, g, col, { p: [x, 0, 0] }); };
      side([[-.78, .06], [-.8, .34, -.66, .36], [.55, .36], [.82, .34, .8, .08], [.8, .02], [-.74, .02]], .74, RED);
      side([[-.46, .33], [-.42, .68, -.22, .7], [.12, .7], [.3, .68, .4, .33]], .64, RED);
      /* The glass, a little out of the bodywork on the four sides. */
      side([[-.36, .39], [-.32, .62, -.2, .63], [-.07, .63], [-.07, .39]], .67, 0xbfe9ff).userData.line = false; side([[-.01, .39], [-.01, .63], [.1, .63], [.21, .61, .27, .39]], .67, 0xbfe9ff).userData.line = false;
      K.put(c, flat(K, .5, .25, .03, .07), 0xbfe9ff, { p: [0, .52, .325], r: [-.3, 0, 0], line: false }); K.put(c, flat(K, .48, .22, .03, .07), 0xbfe9ff, { p: [0, .52, -.42], r: [.24, 0, 0], line: false });
      for (const d of [-1, 1]) { K.put(c, orb, 0xffe066, { p: [.26 * d, .23, .785], s: [.085, .085, .05] }); K.put(c, dot, 0xc62839, { p: [.27 * d, .24, -.77], s: [.06, .05, .035], line: false }); }
      K.put(c, flat(K, .72, .1, .1, .05), 0xc3c8d4, { p: [0, .07, .79] }); K.put(c, flat(K, .72, .1, .1, .05), 0xc3c8d4, { p: [0, .07, -.78] }); K.put(c, K.onSkin(() => .8, [[-.09, .22], [0, .185], [.09, .22]], .014), K.INK, { line: false });
      const w = (n, zz) => { const j = r.add(n, r.body, [0, .19, zz]); for (const d of [-1, 1]) { K.put(j, K.CYL, 0x2f2c5c, { p: [.35 * d, 0, 0], r: [0, 0, PI / 2], s: [.19, .13, .19] }); K.put(j, K.CYL, 0xc3c8d4, { p: [.41 * d, 0, 0], r: [0, 0, PI / 2], s: [.1, .03, .1], line: false }); K.put(j, box, 0x7d8296, { p: [.425 * d, 0, 0], s: [.03, .17, .03], line: false }); K.put(j, box, 0x7d8296, { p: [.425 * d, 0, 0], s: [.03, .17, .03], r: [PI / 2, 0, 0], line: false }); } };
      w("wheelF", .46); w("wheelB", -.46);
      const f = r.add("wind", r.body, [0, .45, -1]); f.scale.setScalar(.001); for (const [x, y, l] of [[-.25, .14, .3], [.2, 0, .4], [-.1, -.16, .26]]) K.rod(f, 0xffffff, [x, y, 0], [x, y, -l], .022, { line: false });
      r.anchor("eyes", c, [0, .515, .35]).userData.size = .088; if (o.eyes) brows(K, c, [0, .515, .35], .088); return r;
    },
    moves: {
      corre: { dur: .8, loop: true, label: "Con prisa", f(a, k, t) { a("wheelF", "rx", k * PI * 4); a("wheelB", "rx", k * PI * 4); a("car", "y", .018 * Math.sin(k * PI * 8)); a("car", "rx", .05); for (const x of ["sx", "sy", "sz"]) a("wind", x, 998 + 180 * Math.sin(k * PI * 6)); } },
      frena: { dur: 1.3, label: "Frenar en seco", f(a, k) { const u = k < .3 ? k / .3 : Math.max(0, 1 - (k - .3) / .5), q = u * u * (3 - 2 * u); a("car", "rx", .17 * q); a("car", "y", .05 * q); a("body", "x", -.14 * q); a("wheelF", "rx", k * 2); if (k > .55) a("car", "rx", -.06 * up((k - .55) / .3)); } },
      pita: { dur: .9, label: "Pitar", f(a, k) { const u = up(k * 2 % 1); a("car", "sx", .06 * u); a("car", "sy", .09 * u); a("car", "y", .06 * u); a("wheelF", "sy", -.08 * u); } }
    }
  });
})();
