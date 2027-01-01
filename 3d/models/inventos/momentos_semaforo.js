/* «Luz roja, luz verde»: the child runs while it is green, keeps still in red and, if it moves, goes back to the start. With the
   child, the traffic light and the flag of semaforo.js. */
(function () {
  "use strict";
  if (!window.m3d || !window.m3d.escena) return;
  const K = window.m3d, T = K.T, W = K.taller, E = K.escena, { PI, clamp, mix, ease, up, hash, once, put, rbox, plate, pipe, ball, ring, drum, lathe, group, rod, light, halo, print, tiny, show, hand } = W, { box, shade } = E, sin = Math.sin, abs = Math.abs;
  /* The way, from the start line to the chequered one, and where the light hangs. */
  const START = -1.72, GOAL = 1.02, TOP = .3, LIGHT = [1.78, TOP, -.42], TURN = -.62, EYE = [LIGHT[0] + .2 * sin(TURN), TOP + 1.42 * .98, LIGHT[2] + .2 * Math.cos(TURN)];
  const at = (r, or) => (r && r.way !== undefined ? mix(START, GOAL, clamp(r.way)) : or);
  /* A step is as long as the legs: the feet do not slide whatever the speed is. */
  function runs(a, x, u, quick = 1) { const s = sin((x - START) / .4 * PI), q = quick; a("legL", "rx", s * 1.02 * q * u); a("legR", "rx", -s * 1.02 * q * u); a("armL", "rx", -s * 1.15 * q * u); a("armR", "rx", s * 1.15 * q * u); a("armL", "rz", .16 * u); a("armR", "rz", -.16 * u); a("kidBody", "rx", .17 * q * u); a("kidBody", "y", .075 * q * abs(s) * u); a("head", "rx", -.1 * q * u); }
  /* Like a statue, but a statue on one leg: it hardly holds on. */
  function freezes(a, u, t) { const w = sin(t * 9) * .6 + sin(t * 14.3) * .4; a("legL", "rx", -1.25 * u); a("legR", "rx", .12 * u); a("armL", "rz", 1.5 * u + .05 * w * u); a("armR", "rz", -1.9 * u + .05 * w * u); a("armR", "rx", -.3 * u); a("armL", "rx", -.35 * u); a("kidBody", "rz", .035 * w * u - .05 * u); a("kidBody", "rx", .1 * u); a("head", "rz", .1 * u - .02 * w * u); a("head", "ry", -.5 * u); }
  /* Seen: a jump, the red ray from the lamp to the child and what the traffic light says. */
  function seen(a, x, u, t) { if (u < .02) return; const d = [x - EYE[0], .98 - EYE[1], -EYE[2]], l = Math.hypot(...d); show(a, "ray", u); a("ray", "ry", Math.asin(d[0] / l)); a("ray", "rx", Math.atan2(-d[1], d[2])); a("ray", "sz", l * .97 - 1); show(a, "says", u); a("says", "rz", .06 * sin(t * 16) * u); }
  function jumps(a, k) { const j = up(k), s = clamp(k * 6) * clamp((1 - k) * 4); a("kid", "y", .26 * j); a("armL", "rz", 2.3 * s); a("armR", "rz", -2.3 * s); a("legL", "rx", -.5 * s); a("legR", "rx", .4 * s); a("kidBody", "sy", .08 * j); }
  const faceTo = (a, v) => a("kid", "ry", v), EAST = PI / 2 - .62, WEST = -PI / 2 + .42, place = (a, x) => a("kid", "x", x - START), lamp = (a, n) => K.labAgain.lit(a, n);
  /* Back to the start, head down. ``k`` 0 to 1. */
  function back(a, x0, k, t) { const w = clamp((k - .08) / .76), x = mix(x0, START, w), u = clamp(w * 14) * clamp((1 - w) * 14), turn = ease(k / .12) - ease((k - .86) / .14); place(a, x); faceTo(a, mix(EAST, WEST, turn)); runs(a, x, u, .55); a("head", "rx", .36 * turn); a("kidBody", "rx", .1 * turn); return turn; }
  /* One whole game in ``S`` seconds. */
  const S = 13;
  function game(a, k, t, r) {
    const s = k * S, n = s < .5 ? "red" : s < 3 ? "green" : s < 3.5 ? "yellow" : s < 5.6 ? "red" : s < 7.3 ? "green" : s < 7.7 ? "yellow" : "red"; lamp(a, n); r.want = "happy";
    if (s < 5.6) { const x = mix(START, -.28, clamp((s - .6) / 2.75)), u = clamp((s - .6) * 5) * clamp((3.45 - s) * 5), f = clamp((s - 3.45) * 6) * clamp((5.65 - s) * 6); place(a, x); faceTo(a, EAST); runs(a, x, u); freezes(a, f, s); if (f > .3) r.want = "eating"; }
    else if (s < 8.9) { const x = mix(-.28, .62, clamp((s - 5.7) / 2)) + .1 * ease((s - 8) * 6), u = clamp((s - 5.7) * 5) * clamp((7.75 - s) * 5), f = clamp((s - 7.72) * 6) * clamp((8.25 - s) * 9); place(a, x); faceTo(a, EAST); runs(a, x, u); freezes(a, f, s); const q = clamp((s - 8.15) / .75); if (q > 0) { jumps(a, q); seen(a, x, clamp(q * 7) * clamp((1 - q) * 7), s); r.want = "hungry"; } else if (f > .3) r.want = "eating"; }
    else if (back(a, .72, clamp((s - 8.9) / 3.4), s) > .4) r.want = "tired";
    K.labAgain.blow(r.cloth, t, .1);
  }
  function field(r, g) {
    put(g, plate(4.5, 2.1, .2, .22, .05, { n: 4 }), 0x8a6a4f, "stone", { p: [0, .1, -.1], r: [-PI / 2, 0, 0] }); E.lawn(g, 0, TOP - .05, -.1, 4.42, 2.02, 2200);
    /* The track: three lanes of red rubber, with its border, as in a stadium. */
    put(g, rbox(3.9, .05, 1.16, .02, 3), 0xd2573f, "asphalt", { p: [-.1, TOP - .025, .16] }); const white = (x, z, w, d) => put(g, rbox(w, .008, d, .003, 1), 0xfaf7f2, "stone", { p: [x, TOP + .001, z] }); for (const z of [-.39, -.02, .34, .71]) white(-.1, z, 3.86, abs(z) < .36 ? .018 : .035); white(START + .3, .16, .06, 1.08);
    print(g, .96, .3, [START + .86, TOP + .003, .525], (x, word) => word("SALIDA", 0, 0, .25, "#fff"), { px: 512, r: [-PI / 2, 0, 0], key: "start" }); for (let i = 0; i < 3; i++) for (let j = 0; j < 12; j++) put(g, rbox(.088, .008, .088, .002, 1), (i + j) % 2 ? 0xfaf7f2 : 0x262348, "stone", { p: [GOAL + .28 + i * .09, TOP + .001, -.335 + j * .09] });
    /* Behind: a white fence, the hedge and two trees. */
    for (let i = 0; i < 15; i++) { const x = -2.02 + i * .2; put(g, W.thick(W.outline([[-.055, 0, .008], [.055, 0, .008], [.055, .36, .012], [0, .43, .012], [-.055, .36, .012]]), .03, .008, { n: 2 }), 0xfdfbf6, "wood", { p: [x, TOP - .06, -.86 + .012 * hash(i, 2)], r: [0, 0, (hash(i, 3) - .5) * .04] }); } for (const y of [.1, .25]) put(g, rbox(2.94, .045, .022, .008, 2), 0xf1ece0, "beam", { p: [-.62, TOP - .03 + y, -.885] });
    E.tree(g, -1.85, TOP - .07, -1, .92, "a"); E.tree(g, .62, TOP - .07, -1, .72, "b"); for (const [x, s, c] of [[-1.25, .66, [0xff6f91, 0xffffff, 0xffc83d]], [-.55, .56, [0xffffff, 0xb48cff, 0xff6f91]], [.05, .62, [0xffc83d, 0xffffff, 0xff6f91]]]) E.bush(g, x, TOP - .07, -1.02, s, "r" + x, undefined, c); for (const [x, c] of [[-2.05, 0xff6f91], [1.4, 0xffc83d]]) E.bush(g, x, TOP - .07, .84, .36, "f" + x, undefined, [c, 0xffffff]);
  }
  K.define("luz-roja-luz-verde", W.model({
    kind: "scene", name: "Luz roja, luz verde", look: { sky: ["#7cc3ec", "#e3f6ff"], floor: "#cfe9dc", yaw: .16, up: .2, room: 1.08, still: true },
    build(K) {
      const r = K.rig(), g = r.body, P = K.labAgain; field(r, g); P.carLight(r, group(g, LIGHT, .98, [0, TURN, 0]), { power: .9, far: 1.1 }); P.flag(r, group(g, [GOAL + .42, TOP - .1, -.72], .8), 0);
      const k = r.add("kid", g, [START, TOP, .16]); k.scale.setScalar(.84); r.kidRoot = k; P.kid(r, r.add("kidBody", k), 1.8);
      /* The ray: a cone one long that opens towards whom it has seen. */
      const ray = tiny(r.add("ray", g, EYE)); put(ray, once("ray cone", () => lathe([[.06, 0], [.4, 1]], 40).rotateX(PI / 2)), 0xffffff, light(0xff3a30, 1.1, .36), { mat: {}, cast: false }); const says = tiny(r.add("says", g, [EYE[0] - .88, EYE[1] + .5, .15])); W.bubble(group(says, [0, 0, 0], .92), "¡Te he visto!", 1.34, .2, "#d8322f", { flip: true });
      const c = r.add("cloud", g, [-.9, 2.3, -1]); E.cloud(group(c, [0, 0, 0], .9), "a", E.CLOUD); r.want = "happy"; return r;
    },
    idle(a, t) { a("cloud", "x", .22 * sin(t * .3)); },
    tick(r, t, m) { if (!m.now) game(hand(r), (t + 4) / S % 1, t, r); if (r.face.mood !== r.want) r.face.set(r.want); K.labAgain.alive(r.face, t); },
    /* ``m.rig.way``, 0 to 1, is how far the child has got: the page gives it from the centimetres of the sensor. */
    moves: {
      juego: { dur: S, label: "Una partida", f(a, k, t, r) { game(a, k, t, r); } },
      corre: { dur: 2.4, hold: true, label: "¡Verde: avanza!", f(a, k, t, r) { lamp(a, "green"); r.want = "happy"; const fixed = r.way !== undefined, x = fixed ? at(r) : mix(START, -.1, k); place(a, x); faceTo(a, EAST); runs(a, fixed ? START + t * 1.1 : x, fixed ? 1 : clamp(k * 9) * clamp((1 - k) * 9)); K.labAgain.blow(r.cloth, t, .1); } },
      quieto: { dur: 2, hold: true, label: "¡Rojo: quieto!", f(a, k, t, r) { lamp(a, "red"); place(a, at(r, -.1)); faceTo(a, EAST); freezes(a, clamp(k * 9), t); r.want = "eating"; K.labAgain.blow(r.cloth, t, .1); } },
      pillado: { dur: 4.6, hold: true, label: "¡Te he visto! A la salida", f(a, k, t, r) { const x = at(r, -.1); lamp(a, "red"); K.labAgain.blow(r.cloth, t, .1); if (k < .24) { const q = k / .24; place(a, x); faceTo(a, EAST); jumps(a, q); seen(a, x, clamp(q * 9) * clamp((1 - q) * 7), t); r.want = "hungry"; } else r.want = back(a, x, (k - .24) / .76, t) > .4 ? "tired" : "happy"; } },
      llega: { dur: 3.4, hold: true, label: "¡Has llegado a la meta!", f(a, k, t, r) { lamp(a, "green"); const q = clamp(k / .36), x = mix(at(r, -.1), GOAL, q), e = clamp((k - .36) * 9); place(a, x); faceTo(a, mix(EAST, .15, ease((k - .34) * 6))); runs(a, x, clamp(k * 20) * clamp((1 - q) * 9)); const h = abs(sin((t - 1.2) * 5.2)); a("kid", "y", .2 * h * e); a("armL", "rz", (2.35 + .25 * sin(t * 12)) * e); a("armR", "rz", (-2.35 + .25 * sin(t * 12)) * e); a("legL", "rx", -.3 * h * e); a("legR", "rx", .25 * h * e); r.want = e > .2 ? "celebrate" : "happy"; K.labAgain.blow(r.cloth, t, .1 + .9 * e); } }
    }
  }));
})();
