/* The three worlds as a little theatre: a sky, far hills, near hills and the ground that Chispa runs on, each at its own
   speed. The hills do not end anywhere: they grow at one edge and shrink at the other, so the lap closes on itself. In
   the movement «juega» Chispa runs, jumps what comes and takes a bolt, to see the whole thing together. */
(function () {
  "use strict";
  if (!window.m3d) return;
  const m3d = window.m3d, T = m3d.T, PI = Math.PI, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), up = k => Math.sin(clamp(k, 0, 1) * PI), HID = .001;
  const dot = new T.SphereGeometry(1, 7, 5), bit = new T.SphereGeometry(1, 5, 4), orb = new T.SphereGeometry(1, 14, 10), hill = new T.SphereGeometry(1, 18, 7, 0, PI * 2, 0, PI / 2), box = new T.BoxGeometry(1, 1, 1), rod7 = new T.CylinderGeometry(1, 1, 1, 7);
  const X = 3.6, LAP = 8.7, FAR = 3, NEAR = 4, FLOOR = 7;
  /* The colours of WORLDS and of the sky in juego.js: by day, in the evening and at night. */
  const SKY = { top: [0x5ec2ff, 0xff7e5f, 0x160f38], low: [0xd6f1ff, 0xffd59e, 0x3a2c88] }, CLOUD = [0xffffff, 0xffe2cf, 0x5b5a96], LEAF = [0x4db35c, 0x4aa254, 0x1f4a3f], TRUNK = [0x8a5a3b, 0x8a5a3b, 0x4a3535];
  const C = {
    campo: { far: [0xa9c7ff, 0xd99ab0, 0x3a3288], near: [0x7cd36b, 0xb8b25e, 0x24584a], dirt: [0xe0a96d, 0xe0a96d, 0x6b4a40], grass: [0x5cc45a, 0x5cc45a, 0x2f6b45] },
    granja: { far: [0xb8d9a0, 0xe7a487, 0x3a3288], near: [0xefcf63, 0xe2a64f, 0x3d4a3a], dirt: [0xc98b55, 0xc98b55, 0x5a4033], grass: [0xd6b443, 0xd39d3c, 0x4a5a3a] },
    luna: { far: [0, 0, 0x4b4685], near: [0, 0, 0x7d7a9e], dirt: [0, 0, 0xa6a4bb], grass: [0, 0, 0xc9c7da] }
  };
  /* Who comes in each world: [model, when, how big, how it is turned]. */
  const CAST = { campo: [["cactus", 0, .8, -.5], ["brocoli", 1, .74, -.5], ["coche", 2, .78, -.2]], granja: [["valla", 0, .8, -.35], ["gallina", 1, .8, -1.05], ["paca", 2, .8, -.35]], luna: [["roca", 0, .85, -.45], ["alien", 1, .72, -.7], ["crater", 2, .8, 0]] };

  /* Where a piece is on its lap: ``u`` from 0 (right) to 1 (left), and how grown it is there. */
  const place = (u, w) => { u = ((u % 1) + 1) % 1; const x = X * (1 - 2 * u), e = clamp((X - Math.abs(x)) / w, HID, 1); return [x, e]; };

  function world(id) {
    const c = C[id], moon = id === "luna", days = ["Día", "Tarde", "Noche"];
    return {
      kind: "scene",
      build(K, o) {
        const r = K.rig(), i = days.indexOf(o.stage), b = r.add("set", r.body, [0, 0, 0]), night = i === 2;
        /* The sky: a panel with a round top, and its frame. */
        const sky = new T.PlaneGeometry(7.4, 4.2, 1, 8), top = moon ? 0x0b0a26 : SKY.top[i], low = moon ? 0x2e2766 : SKY.low[i]; K.put(b, sky, [top, new T.Color(top).lerp(new T.Color(low), .5).getHex(), low], { p: [0, 1.6, -2.06], line: false }); K.put(b, K.slab(7.6, 4.4, .16, .22, .04), night ? 0x2b2456 : 0xfdefd8, { p: [0, 1.6, -2.16] });
        /* Behind, the props that hold the panel and a bolt, so that it is not a bare wall. */
        for (const d of [-1, 1]) { K.put(b, box, night ? 0x6b5a7a : 0xd39a5c, { p: [2.6 * d, 1.1, -2.32], s: [.22, 3.9, .16] }); K.put(b, box, night ? 0x5c4c6a : 0xb87f44, { p: [2.6 * d, .1, -2.72], r: [.62, 0, 0], s: [.18, 2.1, .14] }); } K.put(b, K.thick(boltShape(1.5), .12, .03, 1), 0xffd84d, { p: [0, 1.75, -2.28] });
        if (night) for (let q = 0; q < 26; q++) K.put(b, dot, 0xfff6c9, { p: [-3.4 + (q * 37 % 69) / 10, 1.2 + (q * 53 % 25) / 10, -2.04], s: .018 + (q % 4) * .008, line: false });
        /* The sun, the moon or, from the moon, the Earth. */
        const s = r.add("sun", b, [2.25, 2.75, -1.86]);
        if (moon) { K.put(s, orb, 0x4c97ff, { s: [.44, .44, .3] }); for (const [x, y, w, h] of [[-.2, .15, .17, .13], [.2, -.17, .15, .12], [.27, .17, .08, .07], [-.05, -.32, .13, .06]]) K.put(s, dot, 0x5cc45a, { p: [x, y, .3 * Math.sqrt(1 - (x * x + y * y) / .1936) - .012], s: [w, h, .035], line: false }); K.put(s, new T.CircleGeometry(.6, 26), K.glass(0x78b4ff, .2), { p: [0, 0, -.1] }); r.anchor("eyes", s, [0, .02, .3]).userData.size = .085; }
        else if (night) { K.put(s, moonShape(K), 0xfff6c9, {}); K.put(s, new T.CircleGeometry(.62, 26), K.glass(0xfff6c9, .12), { p: [0, 0, -.1] }); r.anchor("eyes", s, [-.17, .02, .1]).userData.size = .055; }
        else { K.put(s, orb, i ? 0xff9a4d : 0xffd84d, { s: [.44, .44, .26] }); K.put(s, new T.CircleGeometry(.66, 28), K.glass(i ? 0xffc07a : 0xffe680, .4), { p: [0, 0, -.12] }); for (const d of [-1, 1]) K.put(s, dot, i ? 0xff7e5f : 0xffb347, { p: [.23 * d, -.09, .2], s: [.06, .04, .02], line: false }); K.put(s, K.tube([[-.09, -.1, .25], [0, -.145, .25], [.09, -.1, .25]], .015, false, 6), K.INK, { line: false }); r.anchor("eyes", s, [0, .04, .25]).userData.size = .078; }
        /* The clouds, three alike. */
        if (!moon) for (let q = 0; q < 3; q++) { const g = r.add("cloud" + q, b, [0, 2.3 + [.35, 0, .55][q], -1.72]), v = [1, .82, .7][q]; for (const [x, y, w] of [[-.34, 0, .24], [.02, .13, .32], [.38, 0, .25]]) K.put(g, orb, CLOUD[i], { p: [x * v, y * v, 0], s: [w * v, w * v, .13] }); K.put(g, orb, CLOUD[i], { p: [.02 * v, -.1 * v, 0], s: [.6 * v, .15 * v, .12] }); }
        /* The far hills. */
        K.put(b, box, c.far[i], { p: [0, .1, -1.72], s: [7.38, 1.5, .12], line: false }); for (let q = 0; q < FAR; q++) { const g = r.add("far" + q, b, [0, .5, -1.7]); K.put(g, hill, c.far[i], { p: [-.3, 0, 0], s: [1.4, .98, .2], line: false }); K.put(g, hill, c.far[i], { p: [.75, 0, 0], s: [.95, .6, .18], line: false }); }
        /* The near hills, each with what grows on it. */
        K.put(b, box, c.near[i], { p: [0, .02, -1.2], s: [7.38, .62, .5], line: false });
        for (let q = 0; q < NEAR; q++) {
          const g = r.add("near" + q, b, [0, .24, -1.12]); K.put(g, hill, c.near[i], { s: [1.25, .42, .42] }); const t = r.sway(r.add("grow" + q, g, [q % 2 ? -.2 : .15, .38, .12]), { amp: moon || id === "granja" ? 0 : .025, speed: 1.6 });
          if (moon) { K.put(t, K.lathe([[.4, -.04], [.33, .05], [.24, .07], [.2, .02]], 16), 0x9a97ba, { s: [1, 1, .5] }); K.put(t, new T.CircleGeometry(1, 16), 0x4a4670, { p: [0, .015, 0], r: [-PI / 2, 0, 0], s: [.22, .11, 1], line: false }); K.put(t, dot, 0x8d8aa8, { p: [.62, -.05, .1], s: [.12, .09, .1] }); }
          else if (id === "granja") q % 2 ? silo(K, t, night) : barn(K, t, night);
          else { K.put(t, rod7, TRUNK[i], { p: [0, .14, 0], s: [.06, .42, .06] }); for (const [x, y, z, w] of [[0, .62, 0, .3], [-.2, .43, .03, .21], [.2, .41, .03, .23]]) K.put(t, orb, LEAF[i], { p: [x, y, z], s: [w, w * .95, w * .8] }); if (!night) for (const [x, y] of [[-.1, .7], [.12, .55], [-.2, .42]]) K.put(t, dot, 0xff5a5a, { p: [x, y, .22], s: .038, line: false }); }
        }
        /* The ground, cut like a cake: the grass above and the earth in front. */
        K.put(b, K.slab(7.5, .82, 2.72, .1, .03), c.dirt[i], { p: [0, -.5, .32] }); K.put(b, K.slab(7.56, .17, 2.8, .07, .03), c.grass[i], { p: [0, -.08, .33] });
        for (let q = 0; q < FLOOR; q++) {
          const g = r.add("floor" + q, b, [0, 0, .33]), n = (q * 9301 + 49297) % 233;
          for (let j = 0; j < 3; j++) { const w = .035 + ((n + j * 7) % 4) * .016; K.put(g, bit, moon ? 0x8a88a3 : night ? 0x4a3229 : 0xc4884f, { p: [-.4 + j * .38 + (n % 5) * .02, -.33 - ((n + j * 29) % 40) / 100, 1.36], s: [w * 1.3, w, .02], line: false }); }
          if (moon) { K.put(g, dot, 0xa6a4bb, { p: [(n % 7) * .05, .005, -.55 + (q % 3) * .6], s: [.16, .02, .08], line: false }); K.put(g, dot, 0x9a97ba, { p: [.3, .02, .95 - (q % 2) * 1.5], s: [.06, .05, .05], line: false }); }
          else { K.put(g, box, night ? 0x7a5a4a : 0xf5c99a, { p: [0, -.55, 1.365], s: [.42, .045, .012], line: false }); const tuft = [0x47a845, 0x47a845, 0x2c6a47][i], z = q % 2 ? 1.12 : -.62; for (const [x, a] of [[-.05, .35], [0, 0], [.05, -.35]]) K.put(g, dot, id === "granja" ? [0xe9c85a, 0xe0aa4a, 0x5f6e48][i] : tuft, { p: [x + .1, .08, z], r: [0, 0, a], s: [.022, .13, .022], line: false }); if (q % 2 && !night) { K.put(g, rod7, tuft, { p: [-.35, .07, z - .1], s: [.012, .16, .012], line: false }); for (let j = 0; j < 4; j++) K.put(g, bit, [0xffffff, 0xff7eb6][(q >> 1) % 2], { p: [-.35 + Math.cos(j * PI / 2) * .045, .17 + Math.sin(j * PI / 2) * .045, z - .1], s: .034, line: false }); K.put(g, bit, 0xffd23d, { p: [-.35, .17, z - .07], s: .026, line: false }); } }
        }
        return r;
      },
      /* Everything is where ``lap`` says: at rest it goes round very slowly, so that the sky is alive. */
      idle(a, t) { lay(a, moon, t * .004, 1); a("sun", "y", .03 * Math.sin(t * 1.1)); a("sun", "rz", .05 * Math.sin(t * .8)); },
      tick(r, t, m) { play(r, t, m, id); },
      moves: {
        juega: { dur: LAP, loop: true, label: "Chispa corre y salta", f() {} },
        avanza: { dur: LAP, loop: true, label: "Sólo el mundo, por capas", f() {} }
      }
    };
  }
  /* ``a`` adds, and the pieces rest at x = 0 and full size: so what is added is their place. */
  function lay(a, moon, k, speed) {
    const go = (n, q, of, laps, w) => { const [x, e] = place(q / of + k * laps * speed, w); a(n + q, "x", x); a(n + q, "sx", e - 1); a(n + q, "sy", e - 1); };
    for (let q = 0; q < FLOOR; q++) go("floor", q, FLOOR, 3, .5); for (let q = 0; q < NEAR; q++) go("near", q, NEAR, 1, 1.3); for (let q = 0; q < FAR; q++) go("far", q, FAR, 1 / 3, 1.7); if (!moon) for (let q = 0; q < 3; q++) go("cloud", q, 3, 1 / 3, .7);
  }

  /* The players: other models, made the first time they are needed and moved by the same clock, so ``k`` still says it all. */
  function play(r, t, m, id) {
    const now = m.now, on = now && now.at !== null, k = on ? ((t - now.at) / LAP) % 1 : 0;
    if (on) lay((n, x, v) => { const j = r.joints[n], c = x[x.length - 1]; if (x[0] === "s") j.scale[c] = 1 + v; else j.position[c] = v; }, id === "luna", k, 1);
    const acting = on && now.n === "juega"; if (!r.cast) { if (!acting) return; r.cast = hire(r, id); } r.cast.stage.visible = !!acting; if (!acting) return;
    const T0 = k * LAP, step = LAP / 3, c = r.cast, defs = m3d.defs.chispa; let hop = null, near = null;
    c.foes.forEach(f => { const u = ((T0 - f.i * step) / step), x = X * (1 - 2 * u), e = clamp((X - Math.abs(x)) / .6, 0, 1); f.box.visible = u >= 0 && u < 1 && e > .02; if (!f.box.visible) { if (f.live) { f.live = false; f.m.now = null; f.m.tick(0); } return; } f.live = true; f.box.position.x = x; f.box.scale.setScalar(Math.max(.01, e * f.size)); f.m.now = f.move ? { n: f.move, q: m3d.defs[f.id].moves[f.move], at: 0 } : null; f.m.tick(T0); near = f; });
    /* The jump: it starts before the obstacle arrives, so that Chispa is at the top when it passes below. */
    const pass = (1 - c.x / X) / 2 * step, D = 1.36, s = (T0 % step) - (pass - D * .53), h = s >= 0 && s < D ? up((s / D - .2) / .65) : 0;
    c.hero.now = s >= 0 && s < D ? { n: "jump", q: m3d.MOVES.jump, at: T0 - s / D } : { n: "corre", q: defs.moves.corre, at: 0 }; c.hero.tick(T0); c.hold.position.y = h * (id === "luna" ? 1.35 : 1.15);
    /* A bolt high up, over each obstacle: Chispa takes it at the top. */
    c.bolts.forEach((b, i) => { const u = (T0 - i * step) / step, x = X * (1 - 2 * u), got = x < c.x + .12, e = clamp((X - Math.abs(x)) / .6, 0, 1), g = got ? clamp((c.x + .12 - x) / .5, 0, 1) : 0; b.box.visible = u >= 0 && u < 1 && g < .98 && e > .02; b.m.tick(T0); b.m.root.rotation.y = T0 * 2; if (b.box.visible) { b.box.position.set(got ? c.x + .12 : x, (id === "luna" ? 2.75 : 2.6) + g * .5, .5); b.box.scale.setScalar(.5 * e * (1 - g)); } });
  }
  function hire(r, id) {
    const stage = new T.Group(), x = -1.45, hero = m3d.make("chispa"), hold = new T.Group(); r.joints.set.add(stage); hold.add(hero.root); hold.position.set(x, 0, .5); hold.rotation.y = .95; stage.add(hold);
    const foes = CAST[id].filter(f => m3d.defs[f[0]]).map(([n, i, size, turn]) => { const box = new T.Group(), m = m3d.make(n, { eyes: true }); m.root.rotation.y = 0; box.rotation.y = turn; box.position.z = .5; box.add(m.root); stage.add(box); return { id: n, i, size, box, m, move: { coche: "corre", gallina: "corre", paca: "rueda" }[n] }; });
    const bolts = m3d.defs.rayo ? [0, 1, 2].map(() => { const box = new T.Group(), m = m3d.make("rayo"); box.add(m.root); stage.add(box); return { box, m }; }) : []; return { stage, x, hero, hold, foes, bolts };
  }
  function boltShape(k) { const s = new T.Shape(); [[.09, .5], [-.32, -.09], [0, -.09], [-.14, -.5], [.32, .09], [0, .09]].forEach((p, i) => s[i ? "lineTo" : "moveTo"](p[0] * k, p[1] * k)); return s; }
  const moonShape = K => K.thick(crescent(.44, .36, .24, .45), .16, .012, 12);
  /* A crescent: a disc of radius ``R`` less another of radius ``q`` whose centre is ``d`` away towards ``f``. */
  function crescent(R, q, d, f) { const s = new T.Shape(), A = Math.acos((R * R + d * d - q * q) / (2 * R * d)), B = Math.atan2(R * Math.sin(A), R * Math.cos(A) - d); s.absarc(0, 0, R, f + A, f - A + PI * 2, false); s.absarc(d * Math.cos(f), d * Math.sin(f), q, f - B, f + B, true); return s; }
  function barn(K, g, night) { const red = night ? 0x7a3a52 : 0xd64545, cream = night ? 0x8a86a8 : 0xfff4e6; K.put(g, box, red, { p: [0, .28, 0], s: [.8, .6, .5] }); const s = new T.Shape(); s.moveTo(-.5, 0); s.lineTo(-.3, .28); s.lineTo(0, .42); s.lineTo(.3, .28); s.lineTo(.5, 0); K.put(g, K.thick(s, .6, .02, 1), night ? 0x4a2a44 : 0xb03434, { p: [0, .56, 0] }); K.put(g, box, cream, { p: [0, .22, .252], s: [.34, .42, .02], line: false }); K.put(g, box, red, { p: [0, .22, .262], s: [.28, .36, .02], line: false }); for (const a of [.9, -.9]) K.put(g, box, cream, { p: [0, .22, .274], r: [0, 0, a], s: [.42, .03, .015], line: false }); K.put(g, box, night ? 0xffd84d : cream, { p: [0, .72, .305], s: [.12, .12, .02], line: false }); }
  function silo(K, g, night) { const w = night ? 0x5a5880 : 0xc7ccd9, d = night ? 0x3a3860 : 0x9aa3b5; K.put(g, new T.CylinderGeometry(1, 1, 1, 14), w, { p: [0, .48, 0], s: [.21, 1, .21] }); K.put(g, hill, d, { p: [0, .97, 0], s: [.225, .2, .225] }); for (const y of [.3, .62]) K.put(g, new T.CylinderGeometry(1, 1, 1, 14), d, { p: [0, y, 0], s: [.22, .04, .22], line: false }); K.put(g, new T.CylinderGeometry(1, 1, 1, 14), w, { p: [.4, .3, -.02], s: [.15, .62, .15] }); K.put(g, hill, d, { p: [.4, .6, -.02], s: [.165, .15, .165] }); }
  m3d.define("mundo-campo", { name: "Mundo 1: el campo", today: "../3d/models/juego/hoy/mundo-campo-{stage}.svg", stages: ["Día", "Tarde", "Noche"], ...world("campo") });
  m3d.define("mundo-granja", { name: "Mundo 2: la granja", today: "../3d/models/juego/hoy/mundo-granja-{stage}.svg", stages: ["Día", "Tarde", "Noche"], ...world("granja") });
  /* On the moon it is always night, as in the game. */
  m3d.define("mundo-luna", { name: "Mundo 3: la luna", today: "../3d/models/juego/hoy/mundo-luna-{stage}.svg", stages: ["Noche"], ...world("luna") });
})();
