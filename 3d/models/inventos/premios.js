/* The prizes: the stars of the challenges, the medal of the clapping duel and the cup of the ghost hunt. */
(function () {
  "use strict";
  if (!window.m3d || !window.m3d.escena) return;
  const K = window.m3d, T = K.T, W = K.taller, F = K.figuras, E = K.escena, { PI, clamp, mix, ease, up, hash, once, lin, S, sculpt, put, lathe, pipe, ball, ring, drum, rbox, plate, thick, outline, soften, geo, crease, group, rod, light, halo, print, picture, material, screw, tiny, show } = W, { box, shade } = E, sin = Math.sin, cos = Math.cos, abs = Math.abs;
  const GOLD = 0xffd35a, FACE = [PI / 2, 0, 0], NIGHT = { night: .5 };

  /* ---------- the stars ---------- */
  /* A puffy star: five round points, with a soft edge from each point to the middle. */
  function puffy(R, deep, fine = 1) {
    return once("puffy" + [R, deep, fine], () => {
      const pts = []; for (let i = 0; i < 10; i++) { const a = i * PI / 5, l = i % 2 ? R * .6 : R * 1.08; pts.push([l * sin(a), l * cos(a), i % 2 ? R * .3 : R * .34]); } const o = soften(pts.reverse(), fine ? 13 : 5, true), n = o.length, m = fine ? 16 : 7, P = [], I = [], add = (x, y, z) => P.push(x, y, z);
      /* The nearer to the edge, the steeper: as a cushion. The points keep a ridge that runs to the middle. */
      const lift = (x, y, k) => { const a = Math.atan2(x, y) * 2.5, ridge = Math.pow(abs(cos(a)), 3); return deep * Math.pow(1 - Math.pow(k, 2.6), .52) * (1 - .34 * Math.pow(k, 1.3)) * (1 + .13 * ridge * k); };
      for (let j = 1; j <= m; j++) { const k = 1 - Math.pow(1 - j / m, 1.7); o.forEach(([x, y]) => add(x * k, y * k, lift(x, y, k))); } for (let j = m - 1; j >= 1; j--) { const k = 1 - Math.pow(1 - j / m, 1.7); o.forEach(([x, y]) => add(x * k, y * k, -lift(x, y, k))); } const A = P.length / 3; add(0, 0, deep); add(0, 0, -deep);
      const L = 2 * m - 1; for (let j = 1; j < L; j++) for (let i = 0; i < n; i++) { const a = (j - 1) * n + i, b = (j - 1) * n + (i + 1) % n, c = a + n, d = b + n; I.push(a, c, d, a, d, b); } for (let i = 0; i < n; i++) { I.push(A, i, (i + 1) % n); const q = (L - 1) * n; I.push(A + 1, q + (i + 1) % n, q + i); } return geo(P, null, I);
    });
  }
  const PLACE = { "1 estrella": [[0, .55, .52]], "2 estrellas": [[-.42, .5, .4], [.42, .5, .4]], "3 estrellas": [[-.72, .44, .36], [0, .62, .46], [.72, .44, .36]] };
  K.define("estrellas", W.model({
    kind: "thing", name: "Estrellas de los retos", today: "../3d/models/inventos/hoy/estrella.svg", stages: ["1 estrella", "2 estrellas", "3 estrellas"], look: { sky: ["#5f6fd0", "#dfe3ff"], floor: "#c9cff5", glow: "#ffe9a8", glowing: .3, yaw: .35, up: .08, room: 1.45 },
    build(K, o) {
      const r = K.rig(), L = PLACE[o.stage]; L.forEach(([x, y, s], i) => { const j = r.add("star" + i, r.body, [x, y, 0]); put(j, puffy(s, s * .36), GOLD, "gold", { mat: { coat: .8, rough: .26 } }); if (i === Math.floor(L.length / 2)) r.anchor("eyes", j, [0, .02 * s, .335 * s]).userData.size = .16 * s; });
      for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2 + .4, R = L.length > 1 ? 1.05 : .72, n = r.sway(r.add("glint" + i, r.body, [cos(a) * R, .58 + sin(a) * .5, -.12 + .3 * hash(i, 2)]), { amp: .6, speed: 1.4 + i * .1 }), s = .028 + .024 * hash(i, 1); put(n, E.spark(1), 0xffffff, light(0xffe08a, 1.8), { s }); halo(n, 0xffcf5a, s * 7, .5); } return r;
    },
    idle(a, t) { for (let i = 0; i < 3; i++) { a("star" + i, "y", .03 * sin(t * 2.2 + i)); a("star" + i, "ry", .3 * sin(t * 1.1 + i * .5)); } for (let i = 0; i < 6; i++) W.zoom(a, "glint" + i, -.45 + .45 * sin(t * 2.3 + i * 1.9)); },
    moves: { gana: { dur: 2.4, label: "¡Reto conseguido!", f(a, k) { for (let i = 0; i < 3; i++) { const q = clamp(k * 2.6 - i * .5), e = q < .7 ? 1.25 * sin(q / .7 * PI / 2) : 1.25 - .25 * ((q - .7) / .3); for (const x of ["sx", "sy", "sz"]) a("star" + i, x, Math.max(.001, e) - 1); a("star" + i, "ry", (1 - ease(q)) * 7); a("star" + i, "y", .22 * up(q)); } a("body", "y", .12 * up(k * 3 - 2)); } } }
  }));

  /* ---------- the medal of the duel: two hands that clap, with the ribbon of the team that wins ---------- */
  const TEAM = { "equipo rojo": [0xe8403c, 0xa81f2c], "equipo verde": [0x1fb866, 0x0f7a44] };
  const relief = (R, d, c = 24) => once("relief" + [R, d], () => { const p = []; for (let i = 0; i < 10; i++) { const l = i % 2 ? R * .46 : R, q = i * PI / 5; p.push([l * sin(q), l * cos(q), R * .06]); } return thick(outline(p.reverse(), 3), d, d * .4, { n: 2, deg: 40 }); });
  /* A strip of ribbon that hangs: its cloth, its white band and its stitches. */
  function ribbon(g, c, dark, s) {
    const n = group(g, [.165 * s, 1.27, -.014 * s], 1, [0, 0, -.42 * s]), w = .2, h = .6, sheet = (a, x, z, key) => once("ribbon" + key, () => { const q = new T.PlaneGeometry(a, h, 6, 24), p = q.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + x, p.getY(i), z + .012 * sin(p.getY(i) * 17) * (1 + p.getX(i) * 2)); q.computeVertexNormals(); return q; }), D = { mat: { side: T.DoubleSide, grain: [46, .3, .05, 0], stretch: [1, .25, 1] } };
    put(n, sheet(w, 0, 0, "a"), c, "cloth", D); for (const z of [.0025, -.0025]) put(n, sheet(.062, 0, z, "b" + z), 0xffffff, "cloth", D); for (const x of [-.078, .078]) for (const z of [.002, -.002]) put(n, sheet(.012, x, z, "c" + x + z), 0xffd976, "cloth", D);
  }
  /* The medal alone, hung from its ring; ``tag`` goes after the names of its two hands. */
  function medal(r, m, c, tag = "") {
    const Y = -.49;
    /* The ring, the disc with its bead edge, the enamel of the team and the laurel. */
    put(m, ring(.06, .015, { seg: 40, sides: 12 }), GOLD, "gold", { p: [0, -.005, 0], r: [0, .5, 0] }); put(m, ring(.032, .013, { seg: 28, sides: 10 }), GOLD, "gold", { p: [0, -.06, 0] });
    put(m, once("medal disc", () => lathe([[0, -.034], [.36, -.034], [.37, -.05, .008], [.44, -.05, .012], [.46, -.03, .014], [.46, .03, .014], [.44, .05, .012], [.37, .05, .008], [.355, .03], [0, .03]], 96)), GOLD, "gold", { p: [0, Y, 0], r: FACE }); for (let i = 0; i < 48; i++) { const a = i / 48 * PI * 2; for (const z of [.047, -.047]) put(m, ball(8), GOLD, "gold", { p: [cos(a) * .416, Y + sin(a) * .416, z], s: [.0165, .0165, .012] }); }
    put(m, once("enamel ring", () => lathe([[.306, 0], [.348, 0], [.348, .009, .003], [.306, .009, .003]].reverse(), 80)), c, "enamel", { p: [0, Y, .03], r: [PI / 2, 0, 0], mat: { side: T.DoubleSide } }); print(m, .72, .72, [0, Y, .0405], (x, word) => { const s = "LABORATORIO DE INVENTOS"; [...s].forEach((q, i) => { const b = -PI / 2 + (i - (s.length - 1) / 2) * .105; word(q, cos(b) * .327, sin(b) * .327, .031, "#fff", "center", { r: b + PI / 2 }); }); }, { px: 1024, key: "medal words" });
    const leaf = once("laurel", () => { const s = new T.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(.02, .03, 0, .075); s.quadraticCurveTo(-.02, .03, 0, 0); return thick(s, .014, .006, { n: 2, curve: 6, deg: 50 }); }); for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const a = -PI / 2 + s * (.28 + i * .235), R = .272; for (const k of [-1, 1]) put(m, leaf, GOLD, "gold", { p: [cos(a) * R, Y + sin(a) * R, .034], r: [0, 0, a - (s > 0 ? 0 : PI) + k * .55], s: [1, 1 - i * .035, 1] }); }
    /* The two hands, in white and yellow gold, and the three sparks of the clap. */
    for (const [n, s] of [["handL", -1], ["handR", 1]]) { const j = r.add(n + tag, m, [.108 * s, Y - .05, .075]); j.rotation.set(0, 0, .2 * s); F.hand(group(j, [0, 0, 0], .66), s < 0 ? 0xfff0c4 : 0xffd257, [1, 1, 1, 1], s, "gold", { cell: .0115, stub: true }); }
    for (const [x, y, w, q] of [[-.13, -.235, .07, .7], [0, -.205, .08, 0], [.13, -.235, .07, -.7]]) put(m, rbox(.024, w, .022, .01, 3), 0x2a7fe6, "enamel", { p: [x, y, .042], r: [0, 0, q] }); put(m, puffy(.26, .05, 0), GOLD, "gold", { p: [0, Y, -.02] });
  }
  K.define("medalla-palmadas", W.model({
    kind: "thing", name: "Medalla del duelo de palmadas", today: "../3d/models/inventos/hoy/palmadas.svg", stages: ["equipo rojo", "equipo verde"], look: { sky: ["#8c9be6", "#eef0ff"], floor: "#dbe0fa", yaw: .38, up: .08, room: 1.36 },
    build(K, o) {
      const r = K.rig(), [c, dark] = TEAM[o.stage], m = r.add("medal", r.body, [0, 1.06, 0]); for (const s of [-1, 1]) ribbon(r.body, c, dark, s);
      /* The bar it hangs from. */
      put(r.body, plate(.78, .13, .06, .045, .02, { n: 4 }), GOLD, "gold", { p: [0, 1.55, 0] }); put(r.body, plate(.68, .07, .02, .025, .008), c, "enamel", { p: [0, 1.55, .026] }); for (const x of [-.34, .34]) put(r.body, ball(20), GOLD, "gold", { p: [x * 1.16, 1.55, 0], s: .034 }); print(r.body, .62, .06, [0, 1.55, .0375], (x, word) => word("DUELO DE PALMADAS", 0, 0, .046, "#fff"), { px: 512, key: "duel" });
      medal(r, m, c); r.anchor("eyes", m, [0, -.76, .055]).userData.size = .045; return r;
    },
    idle(a, t) { a("medal", "rz", .09 * sin(t * 2)); a("body", "ry", .3 * sin(t * .9)); },
    moves: { aplaude: { dur: 2.4, label: "¡Palmadas!", f(a, k, t) { const u = clamp(k * 8) * clamp((1 - k) * 8), o = abs(sin(t * 10)); a("handL", "x", -.09 * o * u); a("handR", "x", .09 * o * u); a("handL", "rz", .25 * o * u); a("handR", "rz", -.25 * o * u); a("medal", "z", .05 * (1 - o) * u); a("medal", "sx", .05 * (1 - o) * u); a("medal", "sy", .05 * (1 - o) * u); } }, gira: { dur: 2.2, label: "Gira", f(a, k) { a("medal", "ry", ease(k) * PI * 4); a("medal", "rz", .3 * sin(k * 14) * (1 - k)); } } }
  }));

  /* ---------- the cup of the ghost hunt: the ghost lives in it ---------- */
  function cup(g) {
    put(g, rbox(.72, .09, .56, .03, 4), 0x5a2f22, "beam", { p: [0, .045, 0] }); put(g, rbox(.62, .16, .46, .03, 4), 0x6b3a2a, "beam", { p: [0, .15, 0] }); put(g, rbox(.54, .03, .4, .012, 3), GOLD, "gold", { p: [0, .238, 0] }); for (const x of [-.28, .28]) for (const z of [-.2, .2]) put(g, drum(20, .3), 0x2a1a18, "rubber", { p: [x, .002, z], s: [.03, .02, .03] });
    put(g, plate(.42, .115, .014, .018, .005), GOLD, "gold", { p: [0, .15, .235] }); print(g, .4, .1, [0, .15, .2425], (x, word) => { word("CAZAFANTASMAS", 0, .018, .042, "#5a3408"); x.fillStyle = "#5a3408"; for (const s of [-1, 0, 1]) { x.beginPath(); for (let i = 0; i < 10; i++) { const l = i % 2 ? .005 : .012, q = i * PI / 5; x.lineTo(s * .05 + l * sin(q), -.026 + l * cos(q)); } x.fill(); } }, { px: 512, key: "cup words", metal: .4 }); for (const x of [-.19, .19]) screw(g, [x, .15, .242], .009, GOLD, { mat: "gold", slot: true });
    /* The cup, turned in one piece: foot, knot, bowl with its ribs and a rolled lip. */
    const PROFILE = [[0, .25], [.215, .25], [.225, .262, .008], [.215, .28, .012], [.13, .3, .04], [.062, .355, .03], [.05, .39], [.085, .4, .012], [.092, .418, .012], [.085, .436, .012], [.052, .45, .012], [.06, .49, .03], [.19, .56, .05], [.285, .68, .07], [.335, .84, .08], [.36, 1.02, .03], [.392, 1.055, .014], [.392, 1.078, .014], [.36, 1.085, .012], [.342, 1.06, .012], [.322, .86, .05], [.24, .7, .06], [0, .66]]; put(g, once("gold cup", () => lathe(PROFILE, 80, { n: 5 })), GOLD, "gold"); for (let i = 0; i < 20; i++) { const a = i / 20 * PI * 2; put(g, once("gadroon", () => pipe([[.1, .515, 0], [.198, .568, 0], [.268, .655, 0], [.3, .74, 0]], [.006, .023, .022, .003], { sides: 10, seg: 16 })), GOLD, "gold", { r: [0, a, 0] }); } for (const [y, R] of [[.79, .3215], [.815, .328]]) put(g, ring(R, .006, { seg: 80, sides: 8 }), GOLD, "gold", { p: [0, y, 0], r: FACE });
    put(g, puffy(.08, .026, 0), 0xfff0c4, "gold", { p: [0, .93, .352], r: [-.13, 0, 0] }); for (const s of [-1, 1]) { put(g, puffy(.045, .017, 0), 0xfff0c4, "gold", { p: [.125 * s, .915, .325], r: [-.12, .36 * s, 0] }); put(g, pipe([[.335 * s, .99, 0], [.42 * s, 1.03, 0], [.52 * s, 1.0, 0], [.565 * s, .89, 0], [.52 * s, .76, 0], [.41 * s, .69, 0], [.29 * s, .67, 0]], [.02, .024, .031, .034, .029, .023, .018], { sides: 16, seg: 60 }), GOLD, "gold"); put(g, pipe([[.52 * s, 1.0, 0], [.6 * s, 1.035, 0], [.625 * s, 1.075, 0], [.595 * s, 1.09, 0], [.585 * s, 1.066, 0]], [.02, .016, .011, .009, .012], { sides: 12, seg: 30 }), GOLD, "gold"); }
  }
  K.define("trofeo-fantasmas", W.model({
    kind: "thing", name: "Trofeo de cazafantasmas", today: "../3d/models/inventos/hoy/trofeo.svg", look: { sky: ["#251c62", "#7a66d0"], floor: "#5b4ab0", glow: "#ffd98a", glowing: .22, night: .3, yaw: .32, up: .1, room: 1.36 },
    build(K) {
      const r = K.rig(), g = r.body; cup(g);
      const q = r.add("ghost", g, [0, .62, 0]), n = group(q, [0, 0, 0], .68); F.little(n, [0, -.04, 0], 1, { seg: 72, arms: false }); for (const [k, s] of [["armL", 1], ["armR", -1]]) { const j = r.add(k, n, [.31 * s, .5, .06]); j.rotation.z = 2.1 * s; put(j, F.arm(), null, "ghost", { s: [s, 1, 1] }); }
      W.lamp(r, "ghost", 0xb9a5ff, .7, .9, [0, .35, .1]); for (const [x, y, z, s] of [[-.55, 1.42, 0, .04], [.5, 1.5, -.1, .05], [.66, .42, .2, .03], [-.66, .5, .1, .032]]) { const e = r.sway(r.add("glint" + x, g, [x, y, z]), { amp: .5, speed: 1.5 }); put(e, E.spark(1), 0xffffff, light(0xffe08a, 1.8), { s }); halo(e, 0xffcf5a, s * 7, .5); }
      r.anchor("eyes", q, [0, .37, .23]); r.face = { eyes: [], moods: [], mood: "", set() {} }; return r;
    },
    idle(a, t) { a("ghost", "y", .07 + .05 * sin(t * 1.6)); a("ghost", "ry", .3 * sin(t * .8)); a("armL", "rz", .15 * sin(t * 3)); a("armR", "rz", -.15 * sin(t * 3)); a("body", "ry", .2 * sin(t * .7)); },
    moves: { asoma: { dur: 2.6, label: "¡Buuu! Sale el fantasma", f(a, k, t) { const h = clamp(k * 5), o = clamp((k - .3) * 9) * clamp((1 - k) * 6), b = .9 * (h - clamp((k - .28) * 9)); a("ghost", "y", -.06 * Math.max(0, b) + .2 * o); a("ghost", "sy", -.5 * Math.max(0, b) + .18 * o * (1 + .3 * sin(t * 24))); a("armL", "rz", .5 * o * sin(t * 22)); a("armR", "rz", -.5 * o * sin(t * 22)); a("body", "sy", -.05 * up(k * 4)); a("body", "rz", .03 * o * sin(t * 26)); } } }
  }));
  K.labAgain = { ...K.labAgain, puffy, medal, ribbon, cup, TEAM, GOLD };
})();
