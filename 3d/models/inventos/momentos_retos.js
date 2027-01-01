/* A challenge done: its stars fall and stay standing; and all the challenges of an invention done: the invention itself comes up in
   the middle of its stars. */
(function () {
  "use strict";
  if (!window.m3d || !window.m3d.escena) return;
  const K = window.m3d, T = K.T, W = K.taller, F = K.figuras, E = K.escena, { PI, clamp, mix, ease, up, hash, once, lin, put, rbox, plate, pipe, ball, ring, drum, lathe, thick, outline, group, light, halo, neon, print, tiny, show, zoom, hand } = W, { shade } = E, sin = Math.sin, cos = Math.cos, abs = Math.abs;
  const FACE = [PI / 2, 0, 0], GOLD = 0xffd35a, CONFETTI = [0xff5d6c, 0xffc83d, 0x35d98a, 0x4aa8ff, 0xb47bff, 0xff8ac2], BITS = 26;
  /* The confetti comes down turning. ``k`` 0 to 1; each bit has its own way. */
  function confetti(a, k, t, top, wide) { for (let i = 0; i < BITS; i++) { const u = clamp(k * 1.35 - .35 * hash(i, 1)); if (u <= 0 || u >= 1) continue; const g = clamp(Math.min(u * 12, (1 - u) * 6)), n = "c" + i; show(a, n, g); a(n, "x", (hash(i, 2) - .5) * wide + .12 * sin(t * 3 + i * 2)); a(n, "y", top - (top - .1) * u * (.6 + .4 * u) + .0); a(n, "z", (hash(i, 3) - .35) * 1.1); a(n, "rx", t * (3 + 4 * hash(i, 4)) + i); a(n, "rz", t * (2 + 3 * hash(i, 5)) + i * 2); } }
  const bits = (r, g) => { for (let i = 0; i < BITS; i++) put(tiny(r.add("c" + i, g, [0, 0, 0])), i % 3 ? plate(.075, .045, .006, .006, .002) : drum(18, .2), CONFETTI[i % 6], "vinyl", { s: i % 3 ? 1 : [.03, .006, .03], r: i % 3 ? [0, 0, 0] : FACE }); };

  /* ---------- the stars that fall ---------- */
  const STEP = { "1 estrella": [[0, .34, .44]], "2 estrellas": [[-.5, .34, .4], [.5, .34, .4]], "3 estrellas": [[-.86, .24, .36], [0, .44, .46], [.86, .24, .36]] }, WIDTH = { "1 estrella": .98, "2 estrellas": .9, "3 estrellas": .8 };
  /* A step of the podium: velvet above, its gold edge and the star engraved in front. */
  function step(g, x, h, w, c) {
    put(g, rbox(w, h, .74, .035, 5), [shade(c, .16), c, shade(c, -.22)], "enamel", { p: [x, h / 2, 0] }); put(g, rbox(w + .05, .045, .79, .02, 4), GOLD, "gold", { p: [x, h - .01, 0] }); put(g, rbox(w - .06, .03, .68, .014, 4), 0xc42b56, "cloth", { p: [x, h + .018, 0] }); put(g, rbox(w + .05, .04, .79, .016, 4), GOLD, "gold", { p: [x, .02, 0] }); put(g, K.labAgain.puffy(Math.min(.085, h * .28), .022, 0), GOLD, "gold", { p: [x, h * .5, .372] }); for (const s of [-1, 1]) put(g, rbox(.02, h * .5, .012, .004, 2), GOLD, "gold", { p: [x + s * (w / 2 - .09), h * .5, .371] });
  }
  /* How it falls: ``q`` seconds from when it is let go. Two bounces, each with its squash, and it turns until it looks at the front. */
  function fall(q) { const H = 2.1, T1 = .5; if (q < 0) return { y: H, s: 0, in: 0 }; if (q < T1) return { y: H * (1 - (q / T1) ** 2), s: .16 * (q / T1), in: clamp(q * 9) }; let d = q - T1, h = .42, L = .46; for (let i = 0; i < 3; i++) { if (d < L) { const u = d / L; return { y: 4 * h * u * (1 - u), s: -.3 * Math.pow(.5, i) * Math.exp(-u * 9) + .08 * Math.pow(.5, i) * sin(u * PI), in: 1 }; } d -= L; h *= .3; L *= .58; } return { y: 0, s: -.02 * Math.exp(-d * 7) * cos(d * 30), in: 1 }; }
  K.define("reto-conseguido", W.model({
    kind: "scene", name: "¡Reto conseguido! Las estrellas caen", stages: ["1 estrella", "2 estrellas", "3 estrellas"], look: { sky: ["#5f6fd0", "#e4e7ff"], floor: "#c9cff5", glow: "#ffe9a8", glowing: .3, yaw: .22, up: .1, room: 1.16, still: true },
    build(K, o) {
      const r = K.rig(), g = r.body, L = STEP[o.stage], w = WIDTH[o.stage]; L.forEach(([x, h, s], i) => { step(g, x, h, w, L.length === 3 && i !== 1 ? 0x6f5be0 : 0x5a48cf); const j = r.add("star" + i, g, [x, h + .035, .02]); put(group(j, [0, s * .79, 0]), K.labAgain.puffy(s, s * .34), GOLD, "gold", { mat: { coat: .8, rough: .26 } }); const d = tiny(r.add("dust" + i, g, [x, h + .05, .02])); put(d, ring(.5, .02, { seg: 60, sides: 8 }), 0xffffff, light(0xfff0b8, 1.4, .8), { r: FACE }); });
      for (let i = 0; i < 7; i++) { const [x, h, s] = L[i % L.length], n = r.sway(r.add("glint" + i, g, [x + cos(i * 2.4) * s * 1.35, h + s * .75 + abs(sin(i * 2.4)) * s * 1.1, .1 + .2 * hash(i, 1)]), { amp: .6, speed: 1.4 + i * .1 }); put(n, E.spark(1), 0xffffff, light(0xffe08a, 1.8), { s: .03 + .022 * hash(i, 2) }); halo(n, 0xffcf5a, .3, .5); } bits(r, g); r.anchor("eyes", g, [0, .2, .4]).userData.size = .05; return r;
    },
    tick(r, t, m) { if (m.now) return; const a = hand(r); for (let i = 0; i < 3; i++) { a("star" + i, "ry", .26 * sin(t * 1.1 + i * .6)); a("star" + i, "sy", .015 * sin(t * 2.2 + i)); } for (let i = 0; i < 7; i++) zoom(a, "glint" + i, -.45 + .45 * sin(t * 2.3 + i * 1.9)); },
    moves: { caen: { dur: 3.4, label: "¡Reto conseguido!", f(a, k, t, r) {
      const s = k * 3.4, go = [0, 1, 2].filter(i => r["star" + i]), order = go.length === 3 ? [0, 2, 1] : go; go.forEach(i => { const q = s - .3 - order.indexOf(i) * .3, f = fall(q), n = "star" + i; if (s < .28) return zoom(a, n, -.999 * clamp(s / .24)); if (!f.in) return zoom(a, n, -.999); a(n, "y", f.y); zoom(a, n, f.in - 1); a(n, "sy", f.s); a(n, "sx", -f.s * .5); a(n, "sz", -f.s * .5); a(n, "ry", -7 * Math.pow(1 - clamp(q / 1.5), 2)); const d = clamp((q - .5) / .4); if (d > 0 && d < 1) show(a, "dust" + i, (.6 + 1.1 * d) * clamp((1 - d) * 4)); });
      const land = .3 + (go.length - 1) * .3 + .5; confetti(a, (s - land) / 2, t, 2.2, 2.7); for (let i = 0; i < 7; i++) zoom(a, "glint" + i, clamp((s - land) * 2) * (1.1 + .5 * sin(t * 6 + i * 1.9)) - 1); } } }
  }));

  /* ---------- all the challenges of an invention ---------- */
  const DONE = { "semáforo": 5, "sonómetro": 6, "fantasmas": 6 }, BASE = .5;
  const spot = (i, n) => { const a = PI * (.94 - .88 * i / (n - 1)); return [cos(a) * 1.42, .78 + sin(a) * 1.3, -.34]; };
  /* The pedestal: turned wood and gold, with the ribbon in front that says what has been done. */
  function pedestal(g) {
    put(g, once("pedestal", () => lathe([[0, 0], [.86, 0], [.88, .02, .015], [.88, .1, .02], [.8, .14, .02], [.74, .17, .03], [.7, .36, .04], [.72, .4, .02], [.78, .43, .015], [.78, .48, .015], [.74, .5, .01], [0, .5]], 96, { n: 4 })), [0x7d63ea, 0x5a42cf, 0x38258f], "enamel"); for (const [y, R, q] of [[.125, .842, .018], [.415, .755, .016], [.49, .765, .014]]) put(g, ring(R, q, { seg: 110, sides: 10 }), GOLD, "gold", { p: [0, y, 0], r: FACE }); for (let i = 0; i < 24; i++) { const a = i / 24 * PI * 2; if (abs(Math.atan2(sin(a - PI / 2), cos(a - PI / 2))) > .95) put(g, ball(14), GOLD, "gold", { p: [cos(a) * .722, .27, sin(a) * .722], s: [.028, .06, .028] }); } put(g, once("velvet", () => lathe([[0, 0], [.72, 0], [.715, .018, .01], [0, .022]], 72)), 0xc42b56, "cloth", { p: [0, .498, 0] });
    /* The ribbon bends with the pedestal; its two tails go behind, in darker red. */
    const A = 1.62, H = .24, R = .9, band = (key, a0, a1, rad, y, h) => once("band " + key, () => { const n = 44, P = [], U = [], I = []; for (let i = 0; i <= n; i++) { const u = i / n, a = mix(a0, a1, u), w = .018 * cos(u * PI * 2); for (const s of [0, 1]) { P.push(rad * sin(a), y + w + (s - .5) * h, rad * cos(a)); U.push(u, s); } if (i) { const b = i * 2 - 2; I.push(b, b + 2, b + 3, b, b + 3, b + 1); } } return W.geo(P, null, I, null, U); });
    put(g, band("front", -A / 2, A / 2, R, .27, H), 0xe5405e, "cloth", { mat: { side: T.DoubleSide, grain: [46, .3, .05, 0] } }); for (const s of [-1, 1]) put(g, band("tail" + s, s > 0 ? A / 2 - .16 : -A / 2 - .22, s > 0 ? A / 2 + .22 : -A / 2 + .16, R - .035, .2, H), 0xa82640, "cloth", { mat: { side: T.DoubleSide, grain: [46, .3, .05, 0] } });
    print(g, 1, .24, [0, 0, 0], (x, word) => { x.fillStyle = "#ffd98a"; for (const y of [-.1, .092]) x.fillRect(-.5, y, 1, .008); x.scale(1 / (A * R), 1); word("¡Todos los retos!", 0, -.002, .135, "#fff"); }, { px: 1400, geo: band("words", -A / 2, A / 2, R + .004, .27, H), key: "all done" });
  }
  function invention(r, g, n) {
    const P = K.labAgain, j = r.add("hero", g, [0, BASE, 0]); if (n === "semáforo") { P.carLight(r, group(j, [0, 0, 0], .74), { power: .8, far: .9 }); return; }
    if (n === "sonómetro") { P.microphone(r, group(j, [0, 0, 0], 1.08)); return; }
    r.ghost2 = F.ghost(r, r.add("ghost", group(j, [0, .16, 0], 1.12), [0, 0, 0]), { seg: 104, rows: 34 }); W.lamp(r, "ghost", 0xa78bff, .9, 1.5, [0, .6, .8]);
  }
  /* What each one does to show off. ``u`` how much. */
  function works(r, a, t, u) {
    if (r.ghost2) { K.labAgain.floating(a, t, "ghost"); a("armL", "rz", u * (1.9 + .3 * sin(t * 9))); a("armR", "rz", -u * (1.9 + .3 * sin(t * 9 + 1))); r.want = u > .4 ? "Risa" : "Mimos"; }
    else if (r.capsule) K.labAgain.beat(a, .28 + .5 * u * (.6 + .4 * sin(t * 5)), t); else show(a, ["green", "yellow", "red"][Math.floor(t * (u > .4 ? 2.6 : .7)) % 3]);
  }
  K.define("invento-completo", W.model({
    kind: "scene", name: "Todos los retos de un invento", stages: ["semáforo", "sonómetro", "fantasmas"], look: { sky: ["#33277f", "#a78ce8"], floor: "#7a64c6", glow: "#ffdf9a", glowing: .34, night: .16, yaw: .16, up: .1, room: .88, still: true },
    build(K, o) {
      const r = K.rig(), g = r.body, n = DONE[o.stage]; r.stars2 = n; pedestal(g); invention(r, g, o.stage);
      /* The rays behind: two wheels of light that turn against each other. */
      for (const [q, s, c, w] of [["raysA", 1, 0xffd98a, .2], ["raysB", -1, 0xffb7e0, .14]]) { const j = r.add(q, g, [0, 1.16, -.62]); neon(j, 3.5, 3.5, [0, 0, s * .01], c, 1, x => { const R = 1.72, N = s > 0 ? 14 : 11, f = x.createRadialGradient(0, 0, .2, 0, 0, R); f.addColorStop(0, `rgba(255,255,255,${w * 2.6})`); f.addColorStop(.55, `rgba(255,255,255,${w * 1.3})`); f.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = f; for (let i = 0; i < N; i++) { const a = i / N * PI * 2, d = PI / N * .5; x.beginPath(); x.moveTo(0, 0); x.lineTo(R * cos(a - d), R * sin(a - d)); x.lineTo(R * cos(a + d), R * sin(a + d)); x.fill(); } }, { px: 768, key: "wheel" + s, add: true }); }
      for (let i = 0; i < n; i++) { const j = r.add("s" + i, g, spot(i, n)); put(j, K.labAgain.puffy(.15, .052), GOLD, "gold", { mat: { coat: .8, rough: .26 } }); halo(j, 0xffcf5a, .7, .35); } bits(r, g); r.anchor("eyes", g, [0, .3, .9]).userData.size = .04; r.want = "Mimos"; return r;
    },
    tick(r, t, m) { const a = hand(r); a("raysA", "rz", t * .16); a("raysB", "rz", -t * .11); if (!m.now) { works(r, a, t, 0); for (let i = 0; i < r.stars2; i++) { a("s" + i, "y", .03 * sin(t * 2 + i)); a("s" + i, "ry", .35 * sin(t * 1.3 + i * .7)); } } if (r.ghost2) { if (r.ghost2.mood !== r.want) r.ghost2.set(r.want); F.blink(r.ghost2, t); } },
    moves: { completo: { dur: 5, hold: true, label: "¡Invento completo!", f(a, k, t, r) {
      const s = k * 5, n = r.stars2, e = clamp((s - 1.95) / .75), rise = e < .7 ? 1.13 * sin(e / .7 * PI / 2) : 1.13 - .13 * ease((e - .7) / .3);
      /* One star for each challenge, then the invention comes up through the velvet and everybody celebrates. */
      for (let i = 0; i < n; i++) { const q = clamp((s - .35 - i * .22) / .5), p = s < .3 ? 1 - clamp(s / .26) : q < .7 ? 1.3 * sin(q / .7 * PI / 2) : 1.3 - .3 * ease((q - .7) / .3), cheer = clamp((s - 2.3) * 3); zoom(a, "s" + i, Math.max(.001, p) - 1); a("s" + i, "rz", s < .3 ? 0 : (1 - ease(q)) * -4); a("s" + i, "y", .09 * cheer * abs(sin(t * 4.4 + i * .8))); a("s" + i, "ry", .5 * cheer * sin(t * 2.6 + i)); }
      if (s < .3) zoom(a, "hero", -.999 * clamp(s / .26)); else if (e <= 0) zoom(a, "hero", -.999); else { zoom(a, "hero", rise - 1); a("hero", "ry", (1 - ease(e)) * -5); a("hero", "y", .2 * up(e)); } const big = .002 + .998 * ease((s - 1.9) * 2); for (const q of ["raysA", "raysB"]) zoom(a, q, s < .3 ? -.998 * clamp(s / .26) : big - 1);
      if (e > 0) { works(r, a, t, clamp((s - 2.4) * 2)); confetti(a, (s - 2.2) / 2.8, t, 2.6, 3.2); } } } }
  }));
})();
