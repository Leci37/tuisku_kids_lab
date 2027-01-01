/* The moments of the ghost detector: the ghost the nearer it comes, and the jar that fills up in the hunt against the clock. */
(function () {
  "use strict";
  if (!window.m3d || !window.m3d.escena) return;
  const K = window.m3d, T = K.T, W = K.taller, F = K.figuras, E = K.escena, { PI, clamp, mix, ease, up, hash, once, put, rbox, plate, pipe, ball, ring, drum, lathe, thick, outline, group, rod, light, glass, halo, print, picture, screw, tiny, show, zoom, hand } = W, { box } = E, sin = Math.sin, cos = Math.cos, abs = Math.abs;
  const FACE = [PI / 2, 0, 0], GOLD = 0xffd35a, NIGHT = { sky: ["#17123f", "#4a3a9c"], floor: "#3a2f80", glow: "#8f7bff", glowing: .3, bloom: .7 };

  /* ---------- the nearer it comes, the braver it gets: from 0, asleep at the back, to 5 ---------- */
  /* Where it is at each level: place, size, how it leans, its arms and its face. At 1 and 2 it hides behind the frame of the door. */
  const LEVEL = [
    { p: [-.13, .5, -1.72], s: .58, rz: -.5, ry: .2, L: -.25, R: -.35, mood: "Sueño" },
    { p: [.47, .3, -1.3], s: .84, rz: .34, ry: -.5, L: .1, R: -1.5, mood: "Asombro" },
    { p: [.24, .26, -1.26], s: .86, rz: .24, ry: -.28, L: .1, R: -1.75, mood: "Mimos" },
    { p: [-.1, .27, -.74], s: .94, rz: -.05, ry: .1, L: .5, R: -.5, mood: "Mimos" },
    { p: [.08, .28, -.12], s: 1.04, rz: .07, ry: -.06, L: 1.5, R: -1.5, mood: "Risa" },
    { p: [.0, .3, .42], s: 1.24, rz: 0, ry: 0, L: 2.25, R: -2.25, mood: "Susto" }
  ];
  function nearer(a, q, t, r, o = {}) {
    const i = Math.min(4, Math.floor(q)), k = ease(q - i), A = LEVEL[i], B = LEVEL[i + 1], v = (f, n) => (n === undefined ? mix(A[f], B[f], k) : mix(A[f][n], B[f][n], k)), awake = clamp(q * 2), boo = clamp(q - 4), fl = .35 + .65 * awake;
    a("ghost", "x", v("p", 0) + .03 * fl * sin(t * 1.1)); a("ghost", "y", v("p", 1) + .045 * fl * sin(t * 2.1)); a("ghost", "z", v("p", 2)); zoom(a, "ghost", v("s") * (1 + (o.pop || 0)) - 1); a("ghost", "sy", (1 - awake) * .035 * sin(t * 1.9)); a("ghost", "rz", v("rz") + .04 * awake * sin(t * 1.3)); a("ghost", "ry", v("ry")); a("ghost", "rx", .12 * boo);
    a("armL", "rz", v("L") + .12 * fl * sin(t * 2.1) + .22 * boo * sin(t * 24)); a("armR", "rz", v("R") - .12 * fl * sin(t * 2.1) - .22 * boo * sin(t * 24)); a("bed", "rz", .08 * sin(t * 1.5)); a("bed", "y", .02 * sin(t * 1.5 + 1));
    /* The door opens a little more with each level, and the lamps get nervous. */
    a("door", "ry", -1.5 - .12 * q - .07 * boo * sin(t * 30)); a("body", "x", .008 * boo * sin(t * 46)); for (let n = 0; n < 3; n++) { const u = (t / 3.2 + n / 3) % 1, w = clamp(Math.min(u * 6, (1 - u) * 4)) * clamp(1 - q * 3); if (w > .03) { show(a, "zed" + n, w * (.5 + .7 * u)); a("zed" + n, "x", .2 * u); a("zed" + n, "y", .5 * u); a("zed" + n, "z", .45 * u); a("zed" + n, "rz", .25 * sin(u * 7)); } }
    if (boo > .3) show(a, "boo", clamp((boo - .3) * 1.5) * (1 + .05 * sin(t * 20))); r.want = LEVEL[Math.round(q)].mood;
  }
  /* A visit, for when nobody asks for anything: it comes level by level, gives the fright and goes back to bed. */
  const VISIT = [[0, 0], [.16, 0], [.22, 1], [.33, 1], [.38, 2], [.48, 2], [.54, 3], [.6, 3], [.65, 4], [.7, 4], [.735, 5], [.86, 5], [.99, 0], [1, 0]], visit = k => { for (let i = 1; i < VISIT.length; i++) if (k <= VISIT[i][0]) return mix(VISIT[i - 1][1], VISIT[i][1], ease((k - VISIT[i - 1][0]) / (VISIT[i][0] - VISIT[i - 1][0]))); return 0; };
  function threshold(r, g) {
    const P = K.labAgain, DARK = 0x573a74, WOOD = 0x6d4a8a; put(g, W.plate(2.7, 2.15, .16, .2, .04, { n: 4 }), 0x2b2158, "wood", { p: [-.11, .08, .0], r: [-PI / 2, 0, 0] }); E.planks(g, -.11, .21, .05, 2.56, 1.96, 9, [0x8a5a9e, 0x7a4f94, 0x9a68aa, 0x83569a]);
    const w = new T.Shape(); w.moveTo(-1.3, -.86); w.lineTo(1.08, -.86); w.lineTo(1.08, .62); w.quadraticCurveTo(1.08, .96, .74, .96); w.lineTo(-.96, .96); w.quadraticCurveTo(-1.3, .96, -1.3, .62); w.closePath(); const h = new T.Path(); h.moveTo(-.52, -.86); h.lineTo(.3, -.86); h.lineTo(.3, .4); h.lineTo(-.52, .4); w.holes.push(h); put(g, once("wall of the visit", () => thick(w, .14, .012, { n: 2, curve: 12 })), 0xffffff, "paper", { p: [0, 1.07, -1.05], mat: { map: P.wallpaper() } });
    for (const [x0, x1] of [[-1.3, -.62], [.4, 1.08]]) { const d = x1 - x0, m = (x0 + x1) / 2; box(g, WOOD, "beam", m, .46, -.965, d, .5, .04, .01); box(g, DARK, "beam", m, .725, -.95, d, .045, .075, .015, { n: 2 }); box(g, DARK, "beam", m, .255, -.945, d, .09, .06, .015, { n: 2 }); for (let i = 0; i < 2; i++) put(g, plate(d / 2 - .07, .3, .03, .015, .012, { n: 2 }), 0x7d579c, "wood", { p: [x0 + (i + .5) * d / 2, .49, -.935] }); }
    /* Behind the door: a deep room, dark, with its own little stars. */
    const night = 0x0d0930; box(g, night, "matte", -.11, .9, -2.3, 1.9, 1.6, .03); for (const x of [-1.05, .83]) box(g, night, "matte", x, .9, -1.72, .03, 1.6, 1.16); box(g, night, "matte", -.11, 1.68, -1.72, 1.9, .03, 1.16); box(g, 0x1a1247, "wood", -.11, .15, -1.72, 1.9, .1, 1.16); for (let i = 0; i < 16; i++) { const x = -.85 + 1.45 * hash(i, 1), y = .55 + 1.05 * hash(i, 2), s = .012 + .016 * hash(i, 3); put(g, E.spark(1), 0xffffff, light(0xffe6a0, 1.3), { p: [x, y, -2.27], s }); }
    P.frame(g); P.sconce(g, -.95); P.sconce(g, .76); P.door(r, g); W.lamp(r, "body", 0xffa040, 1, 1.5, [-.95, 1.5, -.6]); W.lamp(r, "body", 0xffa040, 1, 1.5, [.76, 1.5, -.6]);
    /* The mat at the door. */
    put(g, thick(K.round(1.05, .56, .1), .026, .009, { n: 2, curve: 14 }), 0xffffff, "cloth", { p: [-.11, .224, -.42], r: [-PI / 2, 0, 0], mat: { map: once("mat of the door", () => { const t = picture(512, 274, x => { x.fillStyle = "#c23b6b"; x.fillRect(0, 0, 512, 274); x.strokeStyle = "#ffd27a"; x.lineWidth = 12; x.strokeRect(24, 24, 464, 226); x.fillStyle = "#ffe7b5"; x.font = "700 74px " + W.FONT; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("¿Quién es?", 256, 142); }); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1 / 1.05, 1 / .56); t.offset.set(.5, .5); return t; }) } });
  }
  const NAMES = ["Duerme: todo tranquilo", "Asoma un ojo", "Mira desde la puerta", "Sale a la puerta", "Se acerca", "¡Buuu!"];
  const levels = Object.fromEntries(NAMES.map((label, i) => ["nivel" + i, { dur: 1.1, hold: true, label: `${i}. ${label}`, f(a, k, t, r) { const w = i === 5 ? .22 * up(k * 1.6) - .16 * up(k * 5) : 0; nearer(a, i, t, r, { pop: w }); } }]));
  K.define("fantasma-se-acerca", W.model({
    kind: "scene", name: "El fantasma según se acerca", look: { ...NIGHT, yaw: .16, up: .1, room: .86, still: true, night: .5 },
    build(K) {
      const r = K.rig(), g = group(r.body, [.11, 0, .2]); threshold(r, g);
      const b = r.add("bed", g, [-.12, .52, -1.74]); put(b, E.crescent(), 0xffffff, light(0xffe9a0, 1.15), { r: [0, 0, 2.15], s: 1.25 }); halo(b, 0xffe08a, 1.5, .35); W.lamp(r, "bed", 0xffe2a0, 1.5, 1.6, [0, .3, .5]);
      const q = r.add("ghost", g, [0, 0, 0]); r.ghost2 = F.ghost(r, q, { seg: 112, rows: 36 }); r.ghost2.moods = []; W.lamp(r, "ghost", 0xa78bff, .9, 1.6, [0, .6, .8]);
      for (let i = 0; i < 3; i++) K.labZed(tiny(r.add("zed" + i, g, [.05, .98, -1.4])), .09);
      W.bubble(group(tiny(r.add("boo", g, [.9, 1.72, .3])), [0, 0, 0], 1, [0, -.1, .1]), "¡BUUU!"); r.want = "Sueño"; r.anchor("eyes", q, [0, .66, .36]); return r;
    },
    /* ``m.rig.near``, 0 to 5, also with decimals, is the level of the detector. */
    tick(r, t, m) { if (!m.now) nearer(hand(r), r.near === undefined ? visit((t + 1) / 15 % 1) : clamp(r.near / 5) * 5, t, r); if (r.ghost2.mood !== r.want) r.ghost2.set(r.want); F.blink(r.ghost2, t); },
    moves: levels
  }));

  /* ---------- the end of the hunt against the clock ---------- */
  const JAR = [-.3, .2, 0], RAD = .6, MANY = 8, TINT = [0xffffff, 0xd2fbe6, 0xffdcee, 0xd8e4ff, 0xfff0c8, 0xe9dcff, 0xffffff, 0xd2f6fb], SEAT = [[-.04, .15, .2], [-.3, .2, -.08], [.3, .18, -.04], [-.18, .52, .14], [.19, .56, .12], [-.14, .77, .0], [.17, .82, -.04], [.02, .5, -.24]];
  function jar(r, g) {
    const P = [[0, .0], [.5, 0], [.575, .03, .05], [.6, .12, .05], [.6, .92, .1], [.56, 1.06, .1], [.45, 1.15, .05], [.44, 1.2, .01], [.455, 1.215, .01], [.455, 1.24, .01], [.435, 1.255, .01], [.455, 1.27, .01], [.455, 1.295, .01], [.44, 1.31, .01], [.415, 1.31, .01]], IN = [[.41, 1.3], [.405, 1.17, .05], [.52, 1.03, .1], [.56, .9, .1], [.56, .13, .05], [.53, .05, .05], [0, .045]];
    put(g, once("jar inside", () => lathe(IN, 72, { n: 5 })), 0xffffff, glass(0xbfe9ff, .05, { edge: .22, back: false }), { order: 3, cast: false }); put(g, once("jar outside", () => lathe(P, 88, { n: 5 })), 0xffffff, glass(0xcdeeff, .05, { edge: .5, env: 1.6 }), { order: 4, cast: false }); put(g, once("jar base", () => lathe([[0, .004], [.5, .004], [.56, .035, .03], [.5, .05, .02], [0, .046]], 64)), 0xffffff, glass(0xa9dcf5, .22, { edge: .4 }), { order: 3, cast: false });
    /* The label goes round the glass as it does on a jam jar. */
    const a = 1.24, h = .24, L = once("label", () => { const q = new T.CylinderGeometry(.606, .606, h, 40, 1, true, -a / 2, a); return q; }); put(g, L, 0xfff8e6, "paper", { p: [0, .2, 0], order: 5 }); print(g, 1, h, [0, .2, 0], (x, word) => { const w = .5; x.strokeStyle = "#7b5bd6"; x.lineWidth = .009; x.strokeRect(-w + .03, -h / 2 + .02, 2 * w - .06, h - .04); word("FANTASMAS", .09, .0, .125, "#5a3fc0"); x.save(); x.translate(-.37, -.078); x.scale(.155, .155); K.labAgain.drawn(x, "#d9ccff", "#3b2a80", "#ff9bd2"); x.restore(); }, { px: 1024, geo: once("label print", () => new T.CylinderGeometry(.6075, .6075, h, 40, 1, true, -a / 2, a)), key: "jar label" }).renderOrder = 6;
    /* A cord with its bow round the neck. */
    for (let i = 0; i < 3; i++) put(g, ring(.452, .011, { seg: 80, sides: 8 }), 0xd9a441, "gold", { p: [0, 1.165 + i * .018, 0], r: FACE });
  }
  function lid(r, g) {
    const l = r.add("lid", g, [0, 1.31, -.47]), n = group(l, [0, 0, .47]); put(n, once("jar lid", () => lathe([[0, .03], [.38, .03], [.4, .0, .01], [.47, -.07], [.487, -.075, .006], [.49, -.06, .01], [.49, .035, .02], [.46, .06, .02], [.3, .066], [.28, .08, .01], [0, .084]], 88, { n: 4 })), [0xa98bff, 0x7d57ea, 0x5533b8], "enamel", { mat: { side: T.DoubleSide } }); for (let i = 0; i < 44; i++) { const a = i / 44 * PI * 2; put(n, rbox(.012, .07, .014, .004, 1), 0x6a45d2, "enamel", { p: [cos(a) * .49, -.01, sin(a) * .49], r: [0, -a, 0] }); }
    for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; put(n, drum(14, .2), 0x1c1240, "matte", { p: [cos(a) * (i ? .16 : .16), .0845, sin(a) * .16], s: [.018, .004, .018] }); } put(n, ring(.42, .022, { seg: 90, sides: 10 }), 0xff8ac2, "rubber", { p: [0, .024, 0], r: FACE }); put(n, K.labAgain.puffy(.1, .035, 0), GOLD, "gold", { p: [0, .1, 0], r: [-PI / 2, 0, 0] }); put(l, rbox(.14, .05, .05, .014, 3), GOLD, "gold", { p: [0, -.03, -.03] });
  }
  /* The net of hunting: its handle, its hoop and the bag, thread by thread. */
  function net(g) {
    rod(g, 0xd39a5e, [0, 0, 0], [0, 1.25, 0], .026, "wood", 18); put(g, pipe([[0, .02, 0], [0, .36, 0]], .034, { sides: 16 }), 0xc23b6b, "leather"); for (let i = 0; i < 6; i++) put(g, ring(.0345, .005, { seg: 20, sides: 6 }), 0x8f2a63, "leather", { p: [0, .06 + i * .05, 0], r: FACE }); put(g, drum(20, .1), GOLD, "gold", { p: [0, 1.24, 0], s: [.038, .08, .038] });
    const C = group(g, [0, 1.52, 0]), R = .26; put(C, ring(R, .018, { seg: 64, sides: 10 }), 0xdfe3ea, "chrome"); for (let i = 0; i < 20; i++) { const a = i / 20 * PI * 2, tw = .35; put(C, pipe([0, .2, .45, .7, 1].map(k => { const q = R * (1 - .62 * Math.pow(k, 1.6)), b = a + tw * k; return [cos(b) * q, sin(b) * q - .26 * k * k, -.62 * k]; }), .0045, { sides: 5, seg: 14 }), 0xf4f0ff, "cloth"); } for (let j = 1; j < 9; j++) { const k = j / 8, q = R * (1 - .62 * Math.pow(k, 1.6)); put(C, ring(q, .0042, { seg: 40, sides: 5 }), 0xf4f0ff, "cloth", { p: [0, -.26 * k * k, -.62 * k] }); }
  }
  /* A ghost of the jar: it floats about its place and squeezes against the glass. ``e`` 0 outside, at the mouth, to 1 in its place. */
  const inside = (a, i, t, mad = 0) => { const [x, y, z] = SEAT[i], w = 1.1 + .25 * hash(i, 1), p = i * 1.9, j = mad * abs(sin(t * 7 + p)); a("g" + i, "x", x + .05 * sin(t * w + p)); a("g" + i, "y", y + .045 * sin(t * w * 1.4 + p) + .09 * j); a("g" + i, "z", z + .04 * cos(t * w + p)); a("g" + i, "rz", .2 * sin(t * w * .9 + p)); a("g" + i, "ry", .5 * sin(t * .7 + p)); a("g" + i, "sy", .08 * sin(t * w * 2.8 + p) - .1 * j); a("g" + i, "sx", -.05 * sin(t * w * 2.8 + p) + .06 * j); };
  /* One that comes flying, goes round and is sucked in through the mouth. ``k`` 0 to 1. */
  function dives(a, i, k, t) {
    if (k <= 0) return zoom(a, "g" + i, -.999); if (k >= 1) return inside(a, i, t); const s = i % 2 ? -1 : 1, M = [0, 1.34, 0];
    if (k < .62) { const u = k / .62, e = ease(u), an = s * (1.2 + 3.4 * u), R = mix(1.12, .05, e * e); a("g" + i, "x", M[0] + R * sin(an)); a("g" + i, "y", M[1] + .28 * e + .1 * sin(u * PI) * (1 - u * .4) - .25 * (1 - e)); a("g" + i, "z", .55 * R * cos(an)); a("g" + i, "ry", an + s * .8); a("g" + i, "rz", -s * .5 * (1 - u)); zoom(a, "g" + i, clamp(u * 7) * mix(1.15, 1, u) - 1); }
    else { const u = (k - .62) / .38, [x, y, z] = SEAT[i], e = ease(u), st = up(u * 1.3); a("g" + i, "x", x * e * e); a("g" + i, "y", mix(M[1] + .28, y, e)); a("g" + i, "z", z * e * e); a("g" + i, "sy", .75 * st); a("g" + i, "sx", -.34 * st); a("g" + i, "sz", -.34 * st); }
  }
  const count = r => Math.round(clamp((r && r.count !== undefined ? r.count : 5) / MANY) * MANY), open = (a, e) => { a("lid", "rx", -1.95 * e); a("lid", "y", .03 * e); };
  function full(a, n, t, mad, coming) { for (let i = 0; i < MANY; i++) if (i !== coming) i < n ? inside(a, i, t, mad) : zoom(a, "g" + i, -.999); }
  K.define("tarro-fantasmas", W.model({
    kind: "scene", name: "Fin de la caza: el tarro de fantasmas", look: { ...NIGHT, yaw: .16, up: .14, room: 1.14, still: true, night: .34 },
    build(K) {
      const r = K.rig(), g = r.body; put(g, rbox(2.9, .1, 1.5, .045, 5), 0x6b3f78, "beam", { p: [.1, .05, 0] }); E.planks(g, .1, .135, 0, 2.8, 1.4, 7, [0xa06a86, 0x92607c, 0xb0789a], { h: .05 }); for (const x of [-1.2, 1.4]) for (const z of [-.6, .6]) put(g, drum(20, .3), 0x2b2158, "rubber", { p: [x, .004, z], s: [.07, .03, .07] });
      put(g, once("coaster", () => lathe([[0, 0], [.72, 0], [.74, .02, .015], [.7, .05, .02], [0, .05]], 72)), 0xc23b6b, "cloth", { p: [JAR[0], .136, 0] }); put(g, ring(.7, .014, { seg: 90, sides: 8 }), GOLD, "gold", { p: [JAR[0], .18, 0], r: FACE });
      const j = r.add("jar", g, [JAR[0], .186, 0]); for (let i = 0; i < MANY; i++) { const n = r.add("g" + i, j, [0, 0, 0]); F.little(n, [0, 0, 0], .42, { seg: 48, rows: 22, tint: TINT[i], up: 1.1 + .9 * hash(i, 5) }); } jar(r, j); lid(r, j); W.lamp(r, "jar", 0xa78bff, 1.5, 1.5, [0, .75, .15]); halo(j, 0x9a78ff, 2.1, .3, [0, .6, -.35]);
      net(group(g, [1.34, .14, -.45], .98, [-.1, -.3, .18])); const t = tiny(r.add("prize", g, [.86, .135, .3])); K.labAgain.cup(group(t, [0, 0, 0], .88)); halo(t, 0xffcf5a, 1.9, .35, [0, .7, -.3]); W.lamp(r, "prize", 0xffd98a, 1, 1.6, [0, 1, .7]);
      for (let i = 0; i < 10; i++) { const e = tiny(r.add("bit" + i, g, [.98, .95, .3])); put(e, K.labAgain.puffy(.06, .022, 0), 0xffffff, light([0xffd35a, 0xff8ac2, 0x49e0b0, 0x8fb0ff][i % 4], 1.25)); } r.anchor("eyes", j, [0, .6, .55]); return r;
    },
    /* ``m.rig.count``: how many were caught, up to 8; from there on the jar is full. */
    tick(r, t, m) { if (!m.now) full(hand(r), count(r), t, 0); },
    moves: {
      /* One more than those that were there; it stays in, and then the page says how many there are with ``count``. */
      entra: { dur: 2.2, hold: true, label: "¡Uno más!", f(a, k, t, r) { const n = Math.min(MANY, count(r) + 1); full(a, n - 1, t, 0, n - 1); /* the one that comes is not put away: sizes multiply, and it would stay at nothing */ dives(a, n - 1, k / .78, t); open(a, ease(k * 6) * (1 - Math.pow(clamp((k - .76) / .07), 2))); const b = k > .83 ? Math.exp(-(k - .83) * 22) : 0; a("jar", "rz", .05 * b * sin(k * 130)); a("jar", "sy", -.05 * b); } },
      tiempo: { dur: 4.4, hold: true, label: "¡Tiempo! Todos al tarro", f(a, k, t, r) { const n = count(r), s = k * 4.4, gap = Math.min(.4, 1.9 / Math.max(1, n)); for (let i = 0; i < MANY; i++) if (i >= n) zoom(a, "g" + i, -.999); else if (s < .46) { inside(a, i, t); zoom(a, "g" + i, -.999 * clamp(s / .3)); } else dives(a, i, (s - .48 - i * gap) / 1.25, t); /* The jar empties first, to see it fill up whole. */ const shut = .48 + (n - 1) * gap + 1.3, c = clamp((s - shut) / .22), b = s > shut + .22 ? Math.exp(-(s - shut - .22) * 5) : 0; open(a, ease(s * 4) * (1 - c * c)); a("jar", "y", .1 * b * abs(sin((s - shut) * 11))); a("jar", "rz", .06 * b * sin((s - shut) * 23)); } },
      record: { dur: 3.6, hold: true, label: "¡Récord nuevo!", f(a, k, t, r) { const s = k * 3.6, e = clamp((s - .35) / .8), mad = clamp(s * 3) * (k < 1 ? 1 : .55); full(a, Math.max(1, count(r)), t, mad); a("jar", "rz", .035 * mad * sin(t * 13) * (1 - .5 * k)); if (e > 0) { show(a, "prize", e < .7 ? 1.16 * sin(e / .7 * PI / 2) : 1.16 - .16 * ease((e - .7) / .3)); a("prize", "ry", (1 - ease(e)) * -6); a("prize", "y", .32 * up(e)); } for (let i = 0; i < 10; i++) { const u = clamp((s - 1) / 1.6), an = i / 10 * PI * 2; if (u > 0 && u < 1) { show(a, "bit" + i, 1.25 * (1 - u * u)); a("bit" + i, "x", cos(an) * (.7 + .15 * (i % 3)) * ease(u * 1.2)); a("bit" + i, "y", .25 + sin(an) * .6 * ease(u * 1.2) - .8 * u * u); a("bit" + i, "z", .3 * u); a("bit" + i, "rz", u * 7); } } } }
    }
  }));
})();
