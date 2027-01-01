/* The three ways of playing with the board: the FLASH button, a clap and the hand over the distance sensor. On the left what the
   child does; on the right what Chispa does, and between them how one reaches the other. Each scene plays once with everything
   moving and stays still with the hand doing it and Chispa in the air over the cactus, so that the picture alone explains it.

   The boards are pictures of the real ones (same places for the USB, the buttons, the aerial and the cans), made bigger than the
   hands would need so that one sees what has to be pressed. */
(function () {
  "use strict";
  if (!window.m3d) return;
  const m3d = window.m3d, W = m3d.shared.taller, C = m3d.shared.cosas, G = m3d.shared.gestos, { Actor, prop, put, stars, burst, moment } = m3d.shared.escena, T = W.T, PI = Math.PI, { up, soft, ease, reach } = G, mix = W.mix, clamp = W.clamp;

  /* ---------- a hand ---------- */
  /* Its wrist is at the origin, the fingers go up, the palm looks to +z and the thumb is on the side ``d``. Yellow, as the hand
     of the sticker: it is nobody's hand, so it is everybody's. */
  const SKIN = 0xffc23a;
  function hand(g, d, pose, sleeve) {
    const c = W.clay().cap([0, -.14, 0], [0, .08, 0], .078, .09);
    if (pose === "point") {
      c.ball([.005 * d, .17, .005], [.135, .145, .085], { k: .05 }).limb([[.088 * d, .24, .0, .052], [.094 * d, .4, .004, .046], [.096 * d, .565, 0, .042]], { k: .03 });
      for (const [x, y, s] of [[.018, .275, 1], [-.052, .262, .96], [-.113, .235, .86]]) c.limb([[x * d, y - .03, -.015, .046 * s], [x * d, y + .012, .05, .045 * s], [x * d * .95, y - .075, .098, .042 * s]], { k: .012 });
      c.limb([[.09 * d, .1, .03, .05], [.105 * d, .19, .095, .045], [.03 * d, .215, .135, .04]], { k: .02 });
    } else {
      c.ball([0, .17, 0], [.138, .155, .058], { k: .06 }).ball([.075 * d, .11, .03], [.06, .085, .045], { k: .04 }).ball([-.08 * d, .12, .025], [.05, .09, .04], { k: .04 });
      for (const [x, y, u, v, s] of [[.1, .26, .122, .5, .96], [.034, .285, .042, .555, 1], [-.034, .275, -.045, .525, .97], [-.1, .24, -.128, .435, .84]]) c.limb([[x * d, y - .04, 0, .046 * s], [mix(x, u, .5) * d, mix(y, v, .5), -.006, .043 * s], [u * d, v, .008, .037 * s]], { k: .014 });
      c.limb([[.085 * d, .09, .015, .054], [.185 * d, .2, .03, .045], [.225 * d, .3, .03, .038]], { k: .03 }); for (const V of [[[-.11, .2], [-.03, .165], [.07, .19]], [[-.1, .245], [0, .225], [.1, .245]]]) for (let i = 1; i < V.length; i++) c.cap([V[i - 1][0] * d, V[i - 1][1], .062], [V[i][0] * d, V[i][1], .062], .006, .006, { op: "cut", k: .012, c: 0xe8912a, soft: .01 });
    }
    W.put(g, c.rough((x, y, z) => .0014 * W.noise(x * 30, y * 30, z * 30)).mesh({ cell: .0125, c: SKIN, paint: (p, n, q) => { const l = W.lin(0xff9440), k = .42 * W.smooth(.42, .58, p[1]) + .25 * W.smooth(.05, -.08, p[1]); return q.map((v, i) => W.mix(v, l[i], k)); } }), "satin", null);
    /* The sleeve ends by itself, rounded: a cut arm would be worse than no arm. */
    W.put(g, W.lathe([[0, -.42], [.11, -.42, .05], [.142, -.27, .03], [.128, -.1, .01], [.1, -.085, .01], [.09, -.12]], { seg: 56 }), "cloth", sleeve); for (const y of [-.1, -.135]) W.put(g, new T.TorusGeometry(.128, .017, 14, 56), "cloth", 0xffffff, { p: [0, y, 0], r: [PI / 2, 0, 0] });
  }
  /* A hand that hangs from the point that matters (the tip of the finger, the middle of the palm), so that it turns around it. */
  const held = (set, d, pose, sleeve, pivot, turn) => prop(set, g => { const a = new T.Group(), b = new T.Group(); g.add(a); a.add(b); if (turn) a.quaternion.copy(turn); b.position.set(-pivot[0], -pivot[1], -pivot[2]); hand(b, d, pose, sleeve); });

  /* ---------- the boards ---------- */
  /* Words printed on a board that lies down: read from the front. */
  const words = (g, s, x, y, z, h, c = 0xffffff) => { const q = new T.Group(); q.position.set(x, y, z); q.rotation.x = -PI / 2; g.add(q); C.relief(q, s, 0, 0, 0, h, h * .07, "enamel", c); };
  const pins = (g, n, x0, x1, z, y) => { W.put(g, W.rbox(x1 - x0 + .07, .03, .062, .006, 2), "plastic", 0x17181d, { p: [(x0 + x1) / 2, y, z] }); for (let i = 0; i < n; i++) W.put(g, W.rbox(.026, .03, .026, .006, 2), "brass", 0xffd873, { p: [mix(x0, x1, i / (n - 1)), y + .016, z] }); };
  const TILT = .52, BX = -.9, BY = .33, KEY = [-.6, .045, .2];
  /* A point of the tilted board, seen from the stage. */
  const onBoard = ([x, y, z]) => [BX + x, BY + y * Math.cos(TILT) - z * Math.sin(TILT), y * Math.sin(TILT) + z * Math.cos(TILT)];
  function nodemcu(g) {
    const b = new T.Group(); b.position.set(BX, BY, 0); b.rotation.x = TILT; g.add(b); W.put(b, W.rbox(1.56, .05, .84, .045, 4), "board", 0x2b3445, { p: [0, 0, 0] });
    /* The radio: its little board, the metal lid and the aerial drawn in gold. */
    W.put(b, W.rbox(.62, .03, .5, .012, 2), "board", 0x1c2c56, { p: [.44, .038, 0] }); W.put(b, W.rbox(.38, .075, .4, .018, 4), "chrome", 0xdfe4ee, { p: [.345, .085, 0] }); W.put(b, W.rbox(.3, .008, .32, .004, 2), "steel", 0xc4cbd8, { p: [.345, .124, 0] });
    { const P = []; for (let i = 0; i < 6; i++) { const z = -.19 + i * .075, a = i % 2 ? .705 : .59, c = i % 2 ? .59 : .705; P.push([a, .056, z], [c, .056, z]); } for (let i = 1; i < P.length; i++) W.rod(b, "brass", 0xffd05a, P[i - 1], P[i], [.011, .011]); }
    /* The USB, where the cable of the computer goes, and the two buttons at its sides. */
    W.put(b, W.rbox(.2, .09, .25, .022, 4), "chrome", 0xe2e6ee, { p: [-.72, .07, 0] }); W.put(b, W.rbox(.02, .05, .19, .01, 3), "plastic", 0x14151a, { p: [-.817, .07, 0] });
    for (const z of [KEY[2], -KEY[2]]) { W.put(b, W.rbox(.19, .05, .17, .014, 3), "chrome", 0xd5dae4, { p: [KEY[0], .05, z] }); for (const [x, q] of [[-.07, -.06], [.07, -.06], [-.07, .06], [.07, .06]]) W.ball(b, "steel", 0xaab2c2, [KEY[0] + x, .076, z + q], .012); }
    W.put(b, W.lathe([[0, 0], [.056, 0], [.056, .028, .012], [0, .03]], { seg: 40 }), "plastic", 0x22252e, { p: [KEY[0], .074, -KEY[2]] });
    words(b, "FLASH", -.19, .027, KEY[2] + .005, .105); words(b, "RST", -.33, .027, -KEY[2], .085);
    /* The chip that talks with the computer, and crumbs around. */
    W.put(b, W.rbox(.17, .035, .17, .008, 2), "plastic", 0x16181f, { p: [-.2, .042, -.02] }); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) W.put(b, W.rbox(.014, .012, .03, .004, 1), "chrome", 0xd5dae4, { p: [-.265 + i * .026, .032, -.02 + s * .098] }); const r = W.rng(4); for (let i = 0; i < 9; i++) W.put(b, W.rbox(.04, .022, .024, .005, 2), "enamel", i % 3 ? 0xc9a26a : 0x20242e, { p: [r(-.44, .06), .036, (i % 2 ? 1 : -1) * r(.11, .13)] });
    pins(b, 15, -.44, .72, .365, .038); pins(b, 15, -.44, .72, -.365, .038); for (const x of [-.715, .745]) for (const z of [-.365, .365]) W.put(b, new T.TorusGeometry(.03, .009, 10, 32), "brass", 0xffd873, { p: [x, .026, z], r: [PI / 2, 0, 0] });
    /* A little stand of wood: lying flat on the floor one would only see its edge. */
    const s = Math.tan(TILT), side = W.cut(W.shape([[-.33, 0], [.33, 0], [.33, BY - .05 + .33 * s], [-.33, Math.max(.03, BY - .05 - .33 * s)]]), .09, .014); for (const x of [-.5, .5]) W.put(g, side, "wood", 0xd9a066, { p: [BX + x, 0, 0], r: [0, PI / 2, 0] });
  }
  /* The distance sensor, lying on its back: it looks up, at the hand. Turned, and with its cans like two cups: it has no face. */
  function sonar(g) {
    W.put(g, W.rbox(1.02, .05, .46, .03, 4), "board", 0x1360b8, { p: [0, .09, 0] }); for (const x of [-.27, .27]) { W.put(g, W.lathe([[0, 0], [.185, 0, .01], [.185, .2, .016], [.158, .2, .008], [.158, .17, .006], [0, .17]], { seg: 72 }), "chrome", 0xe3e7ef, { p: [x, .115, 0] }); W.put(g, W.lathe([[0, 0], [.156, 0], [.13, .016, .02], [0, .02]], { seg: 48 }), "rubber", 0x3a3f4c, { p: [x, .284, 0] }); for (let i = -4; i <= 4; i++) for (const a of [0, PI / 2]) { const l = Math.sqrt(1 - Math.pow(i / 5, 2)) * .15; W.put(g, W.rbox(l * 2, .006, .007, .002, 1), "steel", 0x8d95a6, { p: [x + (a ? i * .03 : 0), .306, a ? 0 : i * .03], r: [0, a, 0] }); } }
    W.put(g, W.rbox(.15, .05, .06, .025, 4), "chrome", 0xd9dee8, { p: [0, .135, -.17] }); for (let i = 0; i < 4; i++) { const x = (i - 1.5) * .07; W.put(g, W.rbox(.05, .05, .05, .008, 2), "plastic", 0x17181d, { p: [x, .13, .195] }); W.rod(g, "brass", 0xffd873, [x, .13, .2], [x, .13, .34], [.011, .009]); } for (const x of [-.46, .46]) for (const z of [-.18, .18]) W.put(g, new T.TorusGeometry(.024, .008, 10, 28), "brass", 0xffd873, { p: [x, .116, z], r: [PI / 2, 0, 0] });
  }
  /* The microphone of the sound meter: a small red board with its silver ear. */
  function mic(g) {
    W.put(g, W.rbox(.62, .045, .27, .025, 4), "board", 0xc8322e, { p: [0, .06, 0] }); W.put(g, W.lathe([[0, 0], [.1, 0, .01], [.1, .12, .018], [.084, .12, .006], [.084, .108], [0, .108]], { seg: 56 }), "chrome", 0xe3e7ef, { p: [-.25, .085, 0], r: [0, 0, .5] }); W.put(g, W.lathe([[0, 0], [.083, 0], [.083, .01, .004], [0, .012]], { seg: 40 }), "rubber", 0x23252d, { p: [-.25 - .108 * Math.sin(.5), .085 + .108 * Math.cos(.5), 0], r: [0, 0, .5] });
    W.put(g, W.rbox(.12, .13, .1, .012, 3), "enamel", 0x2a6fd6, { p: [0, .14, -.04] }); W.put(g, W.lathe([[0, 0], [.03, 0], [.03, .02, .006], [0, .02]], { seg: 30 }), "brass", 0xffd873, { p: [.03, .205, -.04] }); W.put(g, W.rbox(.09, .03, .12, .006, 2), "plastic", 0x16181f, { p: [.13, .096, .02] }); for (let i = 0; i < 4; i++) W.rod(g, "brass", 0xffd873, [.28, .1, (i - 1.5) * .06], [.42, .1, (i - 1.5) * .06], [.01, .008]);
  }

  /* ---------- what reaches Chispa ---------- */
  /* A piece of a ring of light that grows as it goes: sound. It opens towards +x. */
  const arc = (set, R, c, a = .75) => prop(set, g => W.put(g, W.tube([...Array(9)].map((_, i) => { const q = mix(-a, a, i / 8); return [Math.cos(q) * R - R, Math.sin(q) * R, 0]; }), u => .006 + .019 * Math.sin(PI * u), { rad: 12, seg: 30 }), W.light(c, 1.7), null));
  /* The right half, the same in the three: Chispa jumps over a cactus when told, and the second time the clock stops in the air. */
  const HX = 1.12, V = 2.3, K0 = .84, T1 = .5, T2 = 1.85, FLY = .74;
  const cast = (set, foe = "cactus") => ({ hero: new Actor(set, "chispa"), foe: [new Actor(set, foe, { light: .007 }), new Actor(set, foe, { light: .007 })] });
  function jumper(c, s, now) {
    const top = T2 + FLY * .5, q1 = clamp((s - T1 - .06) / FLY, 0, 1), still = s >= top, q2 = clamp((s - T2 - .06) / FLY, 0, .5), q = s < T2 ? q1 : q2, air = q > 0 && q < 1, y = .5 * up(q) + (still ? .018 * Math.sin((s - top) * 2.2) : 0);
    c.hero.at(HX, y, .04, -.16, K0); if (air) c.hero.act("jump", .2 + .65 * q, now, "celebrate"); else c.hero.act({ dur: 1e6, f(a, k, t, r) { const near = Math.max(up((s - T1 + .5) / .56), up((s - T2 + .5) / .56)) * (s < T2 + .06 ? 1 : 0), land = up((s - T1 - .06 - FLY) / .2); a("body", "sy", -.1 * near - .13 * land); a("body", "sx", .05 * near + .06 * land); a("armL", "rz", -.3 * near); a("armR", "rz", .3 * near); r.gaze = [.3 * near, -.15 * near]; } }, s, now);
    c.foe.forEach((b, i) => { const at = (i ? T2 : T1) + .06 + FLY * .5, t = Math.min(s - at, i ? 0 : 9), x = HX - V * t, k = W.smooth(2.15, 1.85, x) * W.smooth(.12, .42, x); b.at(x, 0, .04, -.25, .44 * k).act(null, 0, now); });
  }
  const pressed = s => Math.max(soft((s - T1 + .16) / .5, .32, .5), s < T2 - .16 ? 0 : ease(s, T2 - .16, T2)), FIT = { h: 2.6, w: 4.06, d: 1.2, y: 1.15 },
    /* The light from higher up than usual: whoever jumps has the shadow below, and not as a loose stain at one side. */
    HIGH = { dir: [-.9, 7.4, 2.6] };

  moment("m-boton", "El botón FLASH", {
    dur: 2.5, fit: FIT, luz: HIGH, up: .2,
    cast(r, set) { const [x, y, z] = onBoard(KEY); return { ...cast(set), at: [x, y, z], board: prop(set, nodemcu), key: prop(set, g => { W.put(g, W.lathe([[0, 0], [.06, 0], [.06, .045, .016], [0, .05]], { seg: 44 }), "enamel", 0xff7a1a); }), ring: prop(set, g => W.put(g, new T.TorusGeometry(.13, .014, 12, 60), W.light(0xff9a2e, 1.8), null, { r: [PI / 2, 0, 0] })), finger: held(set, 1, "point", 0x6a5be0, [.096, .605, 0], new T.Quaternion().setFromEuler(new T.Euler(0, PI, 0))), sound: [.1, .13, .16].map(R => arc(set, R * 1.5, 0xff9a2e)) }; },
    play(c, s, now) {
      const p = pressed(s), [x, y, z] = c.at, n = [0, Math.cos(TILT), Math.sin(TILT)], h = .03 - .026 * p; jumper(c, s, now);
      put(c.key, x + n[0] * h, y + n[1] * h, z + n[2] * h).rotation.x = TILT; const l = .05 + h + .3 * (1 - p); put(c.finger, x + n[0] * l, y + n[1] * l, z + n[2] * l).rotation.set(TILT * .55, 0, PI + .34 - .1 * (1 - p)); c.finger.scale.setScalar(1.22);
      const g = Math.max(up((s - T1) / .5) * (s < T1 + .5 ? 1 : 0), ease(s, T2, T2 + .15) * (.9 + .1 * Math.sin(now * 3))); put(c.ring, x + n[0] * .03, y + n[1] * .03, z + n[2] * .03, g * (1 + .15 * (1 - p))).rotation.x = TILT;
      wire(c.sound, s, now, [-.14, .98]);
    }
  });
  /* The three marks between both halves: they go out one behind another and the last time they stay. */
  function wire(list, s, now, [x, y]) { list.forEach((g, i) => { const a = (s - T1 - .05 - i * .07) / .42, b = ease(s, T2 + .02 + i * .07, T2 + .16 + i * .07), on = s < T2 ? (a > 0 && a < 1 ? up(a) : 0) : b; put(g, x + i * .13 + (s < T2 ? .12 * clamp(a, 0, 1) : .02 * Math.sin(now * 3 - i)), y, .1, on * (1 + .32 * i)); }); }

  moment("m-palmada", "Una palmada", {
    dur: 2.5, fit: FIT, luz: HIGH, up: .2,
    cast(r, set) { const turn = d => new T.Quaternion().setFromEuler(new T.Euler(0, d * (PI / 2 + .5), 0)); return { ...cast(set), left: held(set, -1, "open", 0x6a5be0, [0, .27, .055], turn(1)), right: held(set, 1, "open", 0x6a5be0, [0, .27, .055], turn(-1)), mic: prop(set, mic), lamp: prop(set, g => W.ball(g, W.light(0x5fff8a, 2.4), null, [0, 0, 0], .024)), hit: stars(set, 8), sound: [.16, .2, .24].map(R => arc(set, R * 1.5, 0x35b4ff)) }; },
    play(c, s, now) {
      const p = pressed(s), gap = .3 * (1 - p) + .098, /* only the fingers touch: closer, they would go through each other */ x = -1.02, y = .98; jumper(c, s, now); const bump = Math.max(up((s - T1) / .2) * (s < T1 + .2 ? 1 : 0), up((s - T2) / .2) * (s < T2 + .2 ? 1 : 0));
      put(c.left, x - gap, y - .05 * (1 - p), .1, 1.18).rotation.set(0, 0, -.34 - .2 * (1 - p)); put(c.right, x + gap, y - .05 * (1 - p), .1, 1.18).rotation.set(0, 0, .34 + .2 * (1 - p)); c.left.scale.x = c.right.scale.x = 1.18 * (1 - .1 * bump);
      put(c.mic, -.16, 0, .5, 1.25).rotation.y = .5; put(c.lamp, -.16 + .25, .16, .5 - .03, Math.max(up((s - T1) / .6) * (s < T1 + .6 ? 1 : 0), ease(s, T2, T2 + .1)));
      const q = s < T2 ? (s - T1) / .5 : (s - T2) / .5; burst(c.hit, s < T2 || q < 1 ? q : .0, x, y + .26, .3, .52); wire(c.sound, s, now, [-.3, .92]);
    }
  });

  moment("m-mano", "La mano sobre el sensor", {
    dur: 2.5, fit: FIT, luz: HIGH, up: .2, stages: ["Cerca: salta", "Más lejos: se agacha"],
    cast(r, set, o, i) {
      const flat = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(0, 0, -1), new T.Vector3(1, 0, 0), new T.Vector3(0, -1, 0)));
      return { i, ...cast(set, i ? "avion" : "cactus"), sonar: prop(set, sonar), hand: held(set, -1, "open", 0x6a5be0, [0, .24, .05], flat), sound: [0, 1, 2].map(k => arc(set, .24 + .05 * k, 0x35b4ff, .7)), sign: prop(set, g => W.put(g, W.cut(W.shape([[-.06, -.13, .01], [.06, -.13, .01], [.06, .02, .01], [.14, .02, .02], [0, .17, .02], [-.14, .02, .02], [-.06, .02, .01]]), .05, .014), "candy", i ? 0x8a6bff : 0x2fb45f)),
        rule: prop(set, g => { W.put(g, W.rbox(.33, 1.56, .05, .025, 4), "enamel", 0xfffaf0, { p: [0, .78, 0] }); W.put(g, W.rbox(.29, .56, .02, .012, 3), "enamel", 0x45c772, { p: [0, .59, .022] }); W.put(g, W.rbox(.29, .56, .02, .012, 3), "enamel", 0x9a80ff, { p: [0, 1.17, .022] }); for (let k = 0; k <= 30; k += 3) W.put(g, W.rbox(k % 15 ? .06 : .12, .012, .012, .003, 1), "enamel", 0x2b2140, { p: [k % 15 ? -.11 : -.085, .31 + k * .038, .034] }); C.relief(g, "cm", 0, .17, .03, .15, .011, "enamel", 0x2b2140); C.relief(g, "15", .04, .795, .034, .105, .01, "enamel", 0xffffff); C.relief(g, "30", .04, 1.365, .034, .105, .01, "enamel", 0xffffff); }) };
    },
    play(c, s, now) {
      const p = pressed(s), x = -1.06, low = c.i ? 1.12 : .66, y = mix(1.62, low, p) + .012 * Math.sin(now * 2.6); put(c.sonar, x, 0, .02).rotation.y = -.42; put(c.rule, -.22, 0, -.16).rotation.y = -.1; put(c.hand, x - .02, y, .04, 1.16).rotation.set(.06, 0, -.05 * (1 - p));
      /* The sound goes up from the sensor to the hand; it goes on for as long as the hand is there. */
      c.sound.forEach((g, k) => { const q = (now * .9 + k / 3) % 1, room = y - .5; put(g, x - .2, .4 + room * q, .12, p * up(q) * .9).rotation.z = PI / 2; }); const e = ease(s, T2, T2 + .25), w = Math.max(e, up((s - T1) / .7) * (s < T1 + .7 ? 1 : 0)); put(c.sign, .4, c.i ? .86 + .03 * Math.sin(now * 3) : .98 + .03 * Math.sin(now * 3), .1, 1.15 * w).rotation.z = c.i ? PI : 0;
      if (!c.i) return jumper(c, s, now);
      /* The exam made a plane goes over her head: she ducks, and the second time the clock stops with it above. */
      const top = T2 + .36, d = m3d.defs.chispa.moves.agacha, q = Math.max(0, Math.min(1, (s - T1) / .26, (T1 + .76 - s) / .3), Math.min(1, (s - T2) / .26)), u = ease(q); c.hero.at(HX, 0, .04, -.16, K0).act({ dur: 1e6, f(a, k, t, r) { d.f(a, .16 * q, t, r); /* the first stretch of «agacha», where she goes down */ r.gaze = [.1, .5 * u]; r.feel = u > .5 ? "brave" : "happy"; } }, s, now);
      c.foe.forEach((b, i) => { const t = Math.min(s - (i ? top : T1 + .36), i ? 0 : 9), xx = HX - V * t; b.at(xx, 1.14 + .03 * Math.sin(now * 3), .04, -.2, .62 * W.smooth(2.15, 1.85, xx) * W.smooth(.1, .4, xx)).act(null, 0, now); });
    }
  });
})();
