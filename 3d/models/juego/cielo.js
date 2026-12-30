/* What falls from the sky and what helps: the storm cloud, the bolt, the three powers and the heart of a life. And the
   two prizes of the end: the star and the cup. */
(function () {
  "use strict";
  if (!window.m3d) return;
  const T = window.m3d.T, PI = Math.PI, up = k => Math.sin(Math.max(0, Math.min(1, k)) * PI), soft = (k, a, b) => Math.max(0, Math.min(1, k / a, (1 - k) / b)), HID = .001, all = (a, j, v) => { for (const x of ["sx", "sy", "sz"]) a(j, x, v); }, show = (a, j, u) => all(a, j, u / HID - 1 + HID);
  const dot = new T.SphereGeometry(1, 7, 5), orb = new T.SphereGeometry(1, 14, 10), puffy = new T.SphereGeometry(1, 16, 11), box = new T.BoxGeometry(1, 1, 1), globe = new T.SphereGeometry(1, 20, 12);
  const shape = (pts, s = 1) => { const q = new T.Shape(); pts.forEach((p, i) => { const v = p.map(x => x * s); if (!i) q.moveTo(v[0], v[1]); else if (v.length > 4) q.bezierCurveTo(...v); else if (v.length > 2) q.quadraticCurveTo(...v); else q.lineTo(v[0], v[1]); }); return q; };
  /* The bolt of today's drawing, one unit tall. */
  const BOLT = [[.09, .5], [-.32, -.09], [0, -.09], [-.14, -.5], [.32, .09], [0, .09]];

  m3d.define("nubarron", {
    kind: "pet", name: "Nubarrón", today: "../3d/models/juego/hoy/nubarron.svg", only: ["wave", "celebrate", "sleep", "dizzy", "turn"],
    build(K) {
      const r = K.rig(), C = [0x8f9dba, 0x6b7a99, 0x55627f], t = r.add("torso", r.body, [0, .86, 0]);
      [[-.5, -.05, 0, .33], [-.12, .16, 0, .42], [.33, .02, .02, .36], [.66, -.1, 0, .24], [-.12, -.03, .16, .36], [.24, -.12, .16, .27], [-.42, -.12, .16, .23], [.1, .05, -.2, .34]].forEach(([x, y, z, s]) => K.put(t, puffy, s > .3 ? C : 0x6b7a99, { p: [x, y, z], s: [s, s * .92, s * .92], skin: true }));
      K.put(t, puffy, 0x55627f, { p: [.05, -.2, .02], s: [.66, .17, .32], skin: true });
      for (const [x, y, z, s] of [[-.3, .42, .22, .05], [-.62, .16, .2, .04], [.42, .28, .24, .04]]) K.put(t, dot, 0xb5c0d6, { p: [x, y, z], s: [s * 1.5, s, s * .5], r: [-.6, 0, .4], line: false });
      const z = (x, y) => .16 + .36 * .92 * Math.sqrt(Math.max(0, 1 - Math.pow((x) / .36, 2) - Math.pow((y) / .33, 2))), f = r.add("front", t, [-.12, -.03, 0]);
      K.face(r, f, z, { s: 1, y: .05, mouthY: -.2, lid: 0x55627f, cheek: 0xc58aa8 });
      const b = r.add("brows", f, [0, 0, 0]); for (const d of [-1, 1]) K.rod(b, K.INK, [.045 * d, .185, z(.045, .185) + .045], [.25 * d, .275, z(.2, .2) + .06], .022, { line: false });
      /* Two wisps for arms. */
      for (const [s, d] of [["L", 1], ["R", -1]]) { const a = r.add("arm" + s, r.body, [(d > 0 ? .78 : -.76), .74, .1]); a.rotation.z = .5 * d; K.put(a, orb, 0x6b7a99, { p: [0, -.06, 0], s: [.1, .12, .1], skin: true }); K.put(a, orb, 0x7d8cab, { p: [0, -.2, .02], s: [.115, .115, .11], skin: true }); r.anchors["hand" + s] = r.anchor("hand" + s, a, [0, -.3, 0]); }
      const l = r.add("bolt", r.body, [.3, .33, .12]); l.scale.setScalar(HID); K.put(l, K.thick(shape(BOLT, .62), .1, .02, 1), 0xffd84d); const fl = r.add("flash", r.body, [.42, .42, .1]); fl.scale.setScalar(HID); K.put(fl, K.thick(shape(BOLT, .46), .08, .015, 1), 0xffd84d);
      const e = r.add("exam", r.body, [-.1, .62, .1]); e.scale.setScalar(HID); K.put(e, box, 0xffffff, { s: [.42, .28, .025] }); for (let i = 0; i < 3; i++) K.put(e, box, 0xb9c3d6, { p: [-.06, .07 - i * .06, .016], s: [.22, .014, .006], line: false }); K.put(e, K.tube([[.1, .05, .02], [.13, .085, .02], [.17, .05, .02], [.135, 0, .02], [.135, -.03, .02]], .014, false, 8), 0xff4f4f, { line: false }); K.put(e, dot, 0xff4f4f, { p: [.135, -.075, .02], s: .018, line: false });
      r.anchor("head", t, [-.12, .54, 0]); r.anchor("eyes", f, [0, .05, z(0, .05)]); r.anchor("neck", t, [0, -.25, .1]); r.anchor("chest", f, [0, -.3, .4]); r.anchor("back", t, [.1, .05, -.5]); return r;
    },
    /* It floats, and now and then it flashes, as today. */
    idle(a, t) { a("root", "y", .05 * Math.sin(t * 1.9)); a("body", "sx", .015 * Math.sin(t * 2.6)); a("armL", "rz", .1 * Math.sin(t * 1.9)); a("armR", "rz", -.1 * Math.sin(t * 1.9)); const q = Math.sin(t * 1.6); if (q > .82) show(a, "flash", Math.min(1, (q - .82) * 14)); },
    moves: {
      examen: { dur: 1.9, label: "Soltar un examen", f(a, k, t) { const w = up(k / .3), q = Math.max(0, Math.min(1, (k - .16) / .7)); a("torso", "sy", -.12 * w); a("torso", "sx", .08 * w); a("brows", "y", -.03 * w); if (k > .16 && k < .97) { show(a, "exam", Math.min(1, q * 6) * Math.min(1, (.97 - k) * 12)); a("exam", "y", -.46 * q * q); a("exam", "x", .12 * Math.sin(q * 8)); a("exam", "rz", .6 * Math.sin(q * 8 + 1)); a("exam", "ry", .5 * Math.sin(t * 5)); } } },
      relampago: { dur: 1.3, label: "Lanzar un rayo", f(a, k, t) { const w = up(k / .35), z = k > .3 ? soft((k - .3) / .7, .08, .4) : 0; a("torso", "sy", -.1 * w); a("root", "x", .025 * w * Math.sin(t * 50)); show(a, "bolt", z * 1.25); a("bolt", "y", -.02 * z); a("armL", "rz", 1.6 * z); a("armR", "rz", -1.6 * z); a("body", "y", .07 * z); } },
      alegre: { dur: 1.9, label: "Hacer las paces", mood: "cuddle", f(a, k, t) { const u = soft(k, .15, .15); a("brows", "y", .07 * u); a("brows", "sy", -.75 * u); a("armL", "rz", 1.9 * u + .3 * u * Math.sin(t * 11)); a("armR", "rz", -1.9 * u + .3 * u * Math.sin(t * 11)); a("body", "rz", .07 * u * Math.sin(t * 5.5)); } }
    }
  });

  m3d.define("rayo", {
    kind: "thing", name: "Rayo", today: "../3d/models/juego/hoy/rayo.svg",
    build(K) { const r = K.rig(), b = r.add("bolt", r.body, [0, .5, 0]); K.put(b, K.thick(shape(BOLT, .98), .2, .04, 1), [0xffec8a, 0xffd84d, 0xf5b81f]); K.rod(b, 0xfff6c9, [-.02, .33, .105], [-.17, .08, .105], .022, { line: false }); const s = r.add("spark", b, [0, 0, 0]); s.scale.setScalar(HID); for (let i = 0; i < 8; i++) { const a = i * PI / 4 + .4; K.rod(s, 0xffc83d, [Math.cos(a) * .5, Math.sin(a) * .5, 0], [Math.cos(a) * .62, Math.sin(a) * .62, 0], .026, { line: false }); } r.anchor("eyes", b, [0, -.005, .11]).userData.size = .062; return r; },
    moves: {
      chispea: { dur: 1.2, label: "Echar chispas", f(a, k, t) { const u = up(k); show(a, "spark", u); a("spark", "rz", k * .8); a("bolt", "rz", .16 * u * Math.sin(t * 24)); all(a, "bolt", .1 * u); } },
      recoge: { dur: 1, label: "Recogerlo", f(a, k) { a("bolt", "ry", k * k * PI * 4); a("bolt", "y", .5 * up(k)); const u = k > .65 && k < .98 ? up((k - .65) / .33) : 0; all(a, "bolt", -.95 * u); show(a, "spark", u * 2); } }
    }
  });

  /* The three powers: a coin inside a glass bubble, with its figure in relief on both sides. */
  const power = (color, dark, figure, moves, eyes) => ({
    kind: "thing",
    build(K) {
      const r = K.rig(), c = r.add("coin", r.body, [0, .56, 0]); K.put(c, K.lathe([[0, -.07], [.33, -.07], [.345, -.05], [.36, -.085], [.42, -.085], [.435, -.05], [.435, .05], [.42, .085], [.36, .085], [.345, .05], [.33, .07], [0, .07]], 26), dark, { r: [PI / 2, 0, 0] });
      for (const d of [-1, 1]) K.put(c, new T.CircleGeometry(.335, 24), color, { p: [0, 0, .073 * d], r: [0, d < 0 ? PI : 0, 0], line: false });
      figure(K, r, c); const b = r.add("bubble", r.body, [0, .56, 0]); K.put(b, globe, K.glass(0xffffff, .2), { s: .55 }); K.put(b, K.tube([[-.36, .2, .36], [-.29, .32, .34], [-.17, .41, .32]], .022, false, 6), 0xffffff, { line: false }); K.put(b, dot, 0xffffff, { p: [-.39, .08, .37], s: .025, line: false });
      r.anchor("eyes", eyes[3] ? r.joints[eyes[3]] : c, eyes.slice(0, 3)).userData.size = .058; return r;
    }, moves
  });
  const pop = (a, k) => { all(a, "bubble", k < .25 ? .35 * k / .25 : -.999); };
  m3d.define("escudo", { name: "Escudo", today: "../3d/models/juego/hoy/escudo.svg", ...power(0x4cb2ff, 0x1d7fd1, (K, r, c) => { const g = r.add("fig", c, [0, 0, 0]), s = shape([[0, .22], [.19, .15], [.19, -.1, 0, -.24], [-.19, -.1, -.19, .15]]); K.put(g, K.thick(s, .26, .03, 4), 0xffffff); for (const d of [-1, 1]) K.put(g, K.thick(shape([[0, .13], [0, -.15], [-.115, -.05, -.115, .09]]), .012, .003, 4), 0xcfe8ff, { p: [0, 0, .132 * d], r: [0, d < 0 ? PI : 0, 0], line: false }); }, {
    usa: { dur: 1.7, label: "Usarlo", f(a, k, t) { pop(a, k); const u = soft(Math.max(0, (k - .2) / .8), .2, .2); all(a, "fig", .75 * u); a("fig", "z", .12 * u); a("coin", "ry", .3 * Math.sin(t * 6) * u); } },
    aguanta: { dur: 1, label: "Aguantar un golpe", f(a, k, t) { const u = up(k) * (1 - k); a("body", "x", .16 * u * Math.sin(t * 45)); a("fig", "sx", .25 * u); a("fig", "sy", .25 * u); all(a, "bubble", .16 * u); } }
  }, [0, .03, .14, "fig"]) });
  m3d.define("cohete", { name: "Cohete", today: "../3d/models/juego/hoy/cohete.svg", ...power(0xff9f1c, 0xc77300, (K, r, c) => {
    const g = r.add("fig", c, [0, 0, 0]); g.scale.setScalar(1.12); K.put(g, K.lathe([[0, -.17], [.075, -.17], [.1, -.1], [.1, .06], [.07, .17], [.02, .245], [0, .25]], 14), 0xffffff, { s: [1, 1, 1.5] }); K.put(g, K.lathe([[.086, .125], [.07, .172], [.02, .247], [0, .252]], 14), 0xff4f4f, { s: [1.04, 1.01, 1.55], line: false });
    for (const d of [-1, 1]) K.put(g, K.thick(shape([[0, .08], [.11, -.04], [.11, -.14], [0, -.08]].map(p => [p[0] * d, p[1]])), .21, .01, 1), 0xff4f4f, { p: [.09 * d, -.06, 0] });
    const f = r.add("flame", g, [0, -.17, 0]); K.put(f, K.DROP, 0xffe066, { r: [PI, 0, 0], s: [.55, .42, 1], line: false }); K.put(f, K.DROP, 0xff7a1f, { r: [PI, 0, 0], s: [.75, .56, .8], line: false });
  }, {
    usa: { dur: 2.1, label: "Despegar", f(a, k, t) { pop(a, k); const q = Math.max(0, Math.min(1, (k - .22) / .5)), h = k > .8 ? 0 : q * q; a("fig", "x", (k < .3 ? .012 : 0) * Math.sin(t * 60)); a("fig", "z", .2 * Math.min(1, q * 4) * (k < .8)); a("fig", "y", .62 * h); a("flame", "sy", 1.6 * q * (k < .8) + .3 * Math.sin(t * 40)); if (k > .72) all(a, "fig", k < .8 ? -.999 * (k - .72) / .08 : (k - .8) / .2 - 1); } },
    ruge: { dur: 1.1, loop: true, label: "Encender el motor", f(a, k, t) { a("flame", "sy", .7 + .45 * Math.sin(k * PI * 10)); a("flame", "sx", .15 * Math.sin(k * PI * 6)); a("fig", "y", .012 * Math.sin(k * PI * 12)); a("coin", "rz", .05 * Math.sin(k * PI * 2)); } }
  }, [0, .06, .145, "fig"]) });
  m3d.define("reloj", { name: "Cámara lenta", today: "../3d/models/juego/hoy/reloj.svg", ...power(0xa77bff, 0x7a4fe0, (K, r, c) => {
    for (const d of [-1, 1]) { K.put(c, new T.TorusGeometry(.235, .026, 4, 20), 0xffffff, { p: [0, 0, .085 * d], line: false }); for (let i = 0; i < 12; i += 3) { const a = i * PI / 6; K.put(c, dot, 0xffffff, { p: [Math.sin(a) * .185, Math.cos(a) * .185, .078 * d], s: [.018, .018, .01], line: false }); } K.put(c, dot, 0xffffff, { p: [0, 0, .09 * d], s: [.03, .03, .02], line: false }); }
    const h = (n, l, w) => { const j = r.add(n, c, [0, 0, 0]); for (const d of [-1, 1]) K.put(j, box, 0xffffff, { p: [0, l / 2, .088 * d], s: [w, l, .02], line: false }); return j; }; h("minute", .19, .03); h("hour", .125, .036).rotation.z = -2.03;
    for (const d of [-1, 1]) { K.put(c, dot, 0x7a4fe0, { p: [.25 * d, .41, 0], s: [.1, .07, .07], r: [0, 0, -.55 * d] }); } K.put(c, new T.CylinderGeometry(1, 1, 1, 10), 0x7a4fe0, { p: [0, .455, 0], s: [.05, .07, .05] });
  }, {
    usa: { dur: 2.6, label: "Cámara lenta", f(a, k) { const e = k < .3 ? k * 2.6 : .78 + (k - .3) * .45; pop(a, k); a("minute", "rz", -PI * 4 * e); a("hour", "rz", -PI * .5 * e); a("coin", "sy", .06 * Math.sin(k * 9)); } },
    suena: { dur: 1, label: "Sonar", f(a, k, t) { const u = up(k); a("coin", "rz", .16 * u * Math.sin(t * 48)); a("body", "y", .05 * u); a("minute", "rz", -PI * 2 * k); } }
  }, [0, -.085, .1]) });

  /* A life. It is whole until its movement changes it for its two halves. */
  m3d.define("corazon", {
    kind: "thing", name: "Corazón (una vida)", today: "../3d/models/juego/hoy/corazon.svg",
    build(K) { const r = K.rig(), c = r.add("heart", r.body, [0, .46, 0]); for (const d of [-1, 1]) { const h = r.add(d > 0 ? "halfL" : "halfR", c, [0, -.4, 0]), s = shape([[0, 0], [.62 * d, .36, .5 * d, .98, .2 * d, .9], [.07 * d, .86, 0, .76, 0, .66], [.05, .5], [-.045, .34], [.03, .17]]); K.put(h, K.thick(s, .3, .05, 7), [0xff8299, 0xff4f6d, 0xe23553]); h.scale.setScalar(HID); }
      const w = r.add("whole", c, [0, -.4, 0]); K.put(w, K.thick(shape([[0, 0], [.62, .36, .5, .98, .2, .9], [.07, .86, 0, .76, 0, .68], [0, .76, -.07, .86, -.2, .9], [-.5, .98, -.62, .36, 0, 0]]), .32, .08, 7), [0xff8299, 0xff4f6d, 0xe23553]); K.put(w, orb, 0xffffff, { p: [-.24, .7, .155], s: [.075, .045, .02], r: [0, 0, .6], line: false }); r.anchor("eyes", c, [0, .08, .16]).userData.size = .085; return r; },
    moves: {
      late: { dur: 1, loop: true, label: "Latir", f(a, k) { const b = up(k / .22) + .6 * up((k - .28) / .22); all(a, "heart", .14 * b); } },
      rompe: { dur: 1.9, label: "Perder una vida", f(a, k, t) { const u = soft(k, .16, .16), e = u * u * (3 - 2 * u); if (u > .02) { all(a, "whole", -.999); show(a, "halfL", 1); show(a, "halfR", 1); } a("halfL", "rz", -.5 * e); a("halfR", "rz", .5 * e); a("halfL", "x", .05 * e); a("halfR", "x", -.05 * e); a("heart", "x", (k < .2 ? .03 : 0) * Math.sin(t * 60)); a("heart", "sy", -.08 * e); } }
    }
  });

  const starOf = (R, q) => { const s = []; for (let i = 0; i < 10; i++) { const a = i * PI / 5, l = i % 2 ? R * q : R; s.push([Math.sin(a) * l, Math.cos(a) * l]); } return shape(s); };
  m3d.define("estrella", {
    kind: "thing", name: "Estrella del final", today: "../3d/models/juego/hoy/estrella.svg",
    build(K) { const r = K.rig(), s = r.add("star", r.body, [0, .5, 0]); K.put(s, K.thick(starOf(.47, .56), .22, .07, 1), [0xffec8a, 0xffd23d, 0xf2ab1c]); K.put(s, orb, 0xfffbe0, { p: [-.13, .2, .115], s: [.07, .03, .014], r: [0, 0, .9], line: false }); for (let i = 0; i < 6; i++) { const a = i * PI / 3 + .3, q = r.add("bit" + i, s, [0, 0, 0]); q.scale.setScalar(HID); K.put(q, K.thick(starOf(.1, .5), .05, .012, 1), i % 2 ? 0xff7eb6 : 0x4cb2ff); q.userData.a = a; } r.anchor("eyes", s, [0, .02, .115]).userData.size = .078; return r; },
    moves: {
      gana: { dur: 1.5, label: "Ganarla", f(a, k) { const q = Math.min(1, k / .4), e = 1 - Math.pow(1 - q, 3); all(a, "star", 1.6 * (1 - e) + (k > .4 ? .12 * up((k - .4) / .2) : 0)); a("star", "ry", -PI * 2 * (1 - e)); a("star", "y", .5 * (1 - e)); for (let i = 0; i < 6; i++) { const u = k > .4 ? up((k - .4) / .6) : 0, g = Math.max(0, (k - .4) / .6), n = i * PI / 3 + .3; show(a, "bit" + i, u); a("bit" + i, "x", Math.cos(n) * (.3 + .5 * g)); a("bit" + i, "y", Math.sin(n) * (.3 + .5 * g)); a("bit" + i, "rz", g * 4); } } },
      gira: { dur: 1.2, label: "Girar", f(a, k) { a("star", "rz", -PI * 2 / 5 * (1 - Math.pow(1 - k, 3)) * 2); a("star", "y", .12 * up(k)); } }
    }
  });

  m3d.define("copa", {
    kind: "thing", name: "Copa de los récords", today: "../3d/models/juego/hoy/copa.svg",
    build(K) {
      const r = K.rig(), c = r.add("cup", r.body, [0, 0, 0]), G = [0xffe27a, 0xffc83d, 0xe59a1a];
      K.put(c, K.lathe([[0, 0], [.27, 0], [.27, .1], [.2, .13], [0, .13]], 18), 0x6d4a2a); K.put(c, K.lathe([[0, .13], [.16, .13], [.13, .18], [.055, .24], [.05, .36], [.1, .42], [.24, .52], [.32, .7], [.345, .95], [.375, .965], [.365, 1], [.33, .99], [.3, .72], [.2, .56], [0, .5]], 22), G);
      for (const d of [-1, 1]) K.put(c, new T.TubeGeometry(new T.CatmullRomCurve3([[.31, .86], [.48, .88], [.5, .7], [.38, .56], [.25, .55]].map(p => new T.Vector3(p[0] * d, p[1], 0))), 12, .036, 6, false), 0xffc83d);
      K.put(c, box, 0xfff6c9, { p: [0, .065, .272], s: [.24, .05, .01], line: false }); K.put(c, K.thick(starOf(.075, .5), .03, .008, 1), 0xff7a1f, { p: [0, .565, .245], r: [.62, 0, 0], line: false });
      const s = r.add("bolt", c, [0, .72, 0]); K.put(s, K.thick(shape(BOLT, .62), .12, .025, 1), 0xffec8a); s.scale.setScalar(HID);
      r.anchor("eyes", c, [0, .775, .325]).userData.size = .078; return r;
    },
    moves: {
      alza: { dur: 1.6, label: "Levantarla", f(a, k, t) { const u = soft(k, .2, .2), e = u * u * (3 - 2 * u); a("cup", "y", .34 * e); a("cup", "rz", .16 * e * Math.sin(t * 8)); a("cup", "ry", .5 * e * Math.sin(t * 4)); } },
      sorpresa: { dur: 1.8, label: "Sale un rayo", f(a, k) { const u = soft(Math.max(0, (k - .15) / .85), .2, .2), e = u * u * (3 - 2 * u); a("cup", "sy", -.12 * up(k / .2)); show(a, "bolt", e); a("bolt", "y", .52 * e); a("bolt", "ry", k * 9); } }
    }
  });
})();
