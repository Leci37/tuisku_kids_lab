/* The ghost detector: the ghost, the radar, the camera and the hunt. The ghost has the face it has today. */
(function () {
  "use strict";
  if (!window.m3d) return;
  const K = window.m3d, T = K.T, PI = Math.PI, sin = Math.sin, cos = Math.cos, clamp = k => Math.max(0, Math.min(1, k)), up = k => sin(clamp(k) * PI), ease = k => { k = clamp(k); return k * k * (3 - 2 * k); };
  const INK = 0x23214a, NIGHT = 0x241c55, MINT = 0x3ff0b0, GHOST = [0xffffff, 0xf4f0ff, 0xcfc4f5];
  const BOX = new T.BoxGeometry(1, 1, 1), HALO = new T.SphereGeometry(1, 16, 9), DRUM = {}, drum = n => (DRUM[n] = DRUM[n] || new T.CylinderGeometry(1, 1, 1, n));
  const box = (g, c, x, y, z, w, h, d, o) => K.put(g, BOX, c, { p: [x, y, z], s: [w, h, d], line: false, ...o }), plate = (w, h, d, r, bevel = .03) => K.thick(K.round(w, h, r), d, bevel, 3);
  const disc = (g, c, x, y, z, r, d, n = 18, o) => K.put(g, drum(n), c, { p: [x, y, z], r: [PI / 2, 0, 0], s: [r, d, r], line: false, ...o });
  const glow = (color, opacity) => new T.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, depthWrite: opacity >= 1 }), halo = (g, c, p, s, o) => K.put(g, HALO, glow(c, o), { p, s });
  const HIDE = .001, tiny = n => { n.scale.setScalar(HIDE); return n; }, show = (a, n, k = 1) => { for (const x of ["sx", "sy", "sz"]) a(n, x, k / HIDE - 1); };
  const hand = r => (n, ax, v) => { const j = r.joints[n], c = ax[ax.length - 1]; if (!j) return; if (ax[0] === "s") { j.scale[c] *= 1 + v; j.visible = Math.min(j.scale.x, j.scale.y, j.scale.z) >= .02; } else if (ax[0] === "r") j.rotation[c] += v; else j.position[c] += v; };
  const zoom = (a, n, v) => { for (const x of ["sx", "sy", "sz"]) a(n, x, v); };

  /* ---------- the ghost: 1 = its height ---------- */
  /* A sheet: a dome that falls straight and ends in points, as in the drawing, closed underneath. */
  const SHEET = [[.388, .02], [.377, .18], [.366, .36], [.36, .58], ...[1, 2, 3, 4, 5, 6, 7, 8].map(i => [.36 * cos(i * PI / 16), .58 + .42 * sin(i * PI / 16)])], wide = y => { for (let i = 1; i < SHEET.length; i++) if (y <= SHEET[i][1]) { const [a, b] = SHEET[i - 1], [c, d] = SHEET[i]; return a + (c - a) * clamp((y - b) / (d - b)); } return 0; }, front = (x, y) => Math.sqrt(Math.max(0, wide(y) ** 2 - x * x));
  function sheet(seg, tips) {
    /* The hem folds inwards: a sheet without thickness has no dark line under it. */
    const rows = [[.35, .09], ...SHEET], g = K.lathe(rows, seg), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const row = i % rows.length; if (row < 2) { const q = Math.floor(i / rows.length) / seg * tips; p.setY(i, .02 + .11 * Math.abs(q % 1 * 2 - 1) + (row ? 0 : .06)); } }
    g.computeVertexNormals(); const n = g.attributes.normal, v = new T.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(n, i); if (p.getY(i) > .999) v.set(0, 1, 0); v.normalize(); n.setXYZ(i, v.x, v.y, v.z); } return g;
  }
  function ghost(r, g, o = {}) {
    K.put(g, sheet(o.seg || 48, 8), GHOST); K.put(g, new T.CircleGeometry(.37, 24), 0x8f82c9, { p: [0, .15, 0], r: [PI / 2, 0, 0], line: false });
    for (const [s, d] of [["L", 1], ["R", -1]]) { const j = r.add("arm" + s, g, [.335 * d, .5, .06]); j.rotation.z = .5 * d; K.ball(j, GHOST, [0, -.09, 0], [.07, .13, .07]); if (o.anchors) r.anchor("hand" + s, j, [0, -.2, 0]); }
    /* The face: the parts that change are apart, and only one of each kind is seen. */
    const face = r.add("mask", g, [0, 0, 0]), eyes = {}, mouths = {}, set = (o2, n, make) => { const j = o2[n] = r.add((o2 === eyes ? "eyes-" : "mouth-") + n, face, [0, 0, 0]); make(j); return j; }, X = .118, Y = .665;
    const oval = (j, k) => { for (const x of [-X, X]) { K.ball(j, INK, [x, Y, front(x, Y) - .012], [.06 * k, .086 * k, .028], { line: false, r: [0, x * 2.6, 0] }); K.ball(j, 0xffffff, [x + .02, Y + .034 * k, front(x, Y) + .014], [.021 * k, .021 * k, .01], { line: false }); } };
    const curve = (j, x, y, w, h, t = .013, c = INK) => { const p = []; for (let i = -3; i <= 3; i++) { const u = x + w * i / 3; p.push([u, y + h * (1 - i * i / 9), front(u, y) + .012]); } K.put(j, K.tube(p, t, false, 12), c, { line: false }); };
    set(eyes, "open", j => oval(j, 1)); set(eyes, "wide", j => oval(j, 1.3)); set(eyes, "laugh", j => { for (const x of [-X, X]) curve(j, x, Y - .02, .062, .055); }); set(eyes, "shut", j => { for (const x of [-X, X]) curve(j, x, Y + .01, .06, -.04); });
    set(eyes, "dizzy", j => { for (const x of [-X, X]) { const p = []; for (let i = 0; i <= 22; i++) { const q = i / 22 * PI * 4, l = .01 + .06 * i / 22; p.push([x + cos(q) * l, Y + sin(q) * l, front(x, Y) + .014 - Math.abs(cos(q) * l) * .3]); } K.put(j, K.tube(p, .01, false, 34), INK, { line: false }); } });
    const hole = (j, w, h) => { K.ball(j, INK, [0, .45, front(0, .45) - .012], [w, h, .03], { line: false }); K.ball(j, 0xff7fa8, [0, .45 - h * .5, front(0, .45) + .008], [w * .6, h * .36, .012], { line: false }); };
    set(mouths, "oh", j => hole(j, .062, .082)); set(mouths, "boo", j => hole(j, .105, .125)); set(mouths, "smile", j => curve(j, 0, .47, .075, -.045)); set(mouths, "grin", j => hole(j, .09, .062)); set(mouths, "small", j => hole(j, .028, .03));
    for (const x of [-.225, .225]) K.ball(face, 0xff9bd2, [x, .545, front(x, .545) - .008], [.052, .034, .018], { line: false, r: [0, x * 2.6, 0] });
    const LOOK = { Asombro: ["open", "oh"], Susto: ["wide", "boo"], Risa: ["laugh", "grin"], Mimos: ["laugh", "smile"], Sueño: ["shut", "small"], Mareo: ["dizzy", "oh"] }, SAME = { happy: "Asombro", celebrate: "Risa", eating: "Risa", asleep: "Sueño", tired: "Sueño", hungry: "Asombro", dizzy: "Mareo", cuddle: "Mimos" };
    const f = { node: face, eyes: [], moods: o.moods === false ? [] : Object.keys(LOOK), mood: "", open: eyes.open, set(m) { const q = LOOK[SAME[m] || m] || LOOK.Asombro; f.mood = m; for (const n in eyes) eyes[n].visible = n === q[0]; for (const n in mouths) mouths[n].visible = n === q[1]; } };
    f.set("happy"); return f;
  }
  const floating = (a, t, n = "body") => { a(n, "y", .05 * sin(t * 2.1)); a(n, "rz", .045 * sin(t * 1.3)); a("armL", "rz", .16 * sin(t * 2.1)); a("armR", "rz", -.16 * sin(t * 2.1)); };
  const blink = (f, t) => { const shut = (t + .7) % 4.3 < .12; f.open.scale.y = shut ? .1 : 1; f.open.position.y = shut ? .6 : 0; };
  const PET = 1.24;
  K.define("fantasma", {
    kind: "pet", name: "Fantasma", today: "../3d/models/inventos/hoy/fantasma.svg", only: ["wave", "celebrate", "sleep", "dizzy", "turn"],
    build(K) {
      const r = K.rig(), g = r.add("sheet", r.body, [0, .16, 0]); g.scale.setScalar(PET); r.face = ghost(r, g, { anchors: true });
      halo(tiny(r.add("flash", r.body, [0, .8, 0])), 0xffffff, [0, 0, 0], 1, .55);
      r.anchor("head", g, [0, 1, 0]); r.anchor("eyes", g, [0, .66, .36]); r.anchor("neck", g, [0, .4, 0]); r.anchor("chest", g, [0, .34, .37]); r.anchor("back", g, [0, .5, -.36]); return r;
    },
    idle: (a, t) => floating(a, t), tick(r, t) { blink(r.face, t); },
    moves: {
      aparece: { dur: 1.7, label: "Aparece", mood: "cuddle", f(a, k) { const e = ease(k * 1.7); zoom(a, "sheet", (e - 1) * .998); a("body", "y", -.5 * (1 - e) + .22 * up((k - .4) * 2)); a("root", "ry", (1 - e) * 5); a("armL", "rz", 1.6 * up(k * 1.2)); a("armR", "rz", -1.6 * up(k * 1.2)); } },
      asusta: { dur: 1.9, label: "¡Buuu!", mood: "Susto", f(a, k, t) { const w = up(k / .28), g = clamp((k - .2) * 9) * clamp((1 - k) * 5); a("sheet", "sy", -.16 * w + .16 * g); zoom(a, "root", .2 * g); a("body", "z", -.2 * w + .3 * g); a("armL", "rz", 2.1 * g + .25 * g * sin(t * 26)); a("armR", "rz", -2.1 * g - .25 * g * sin(t * 26)); a("body", "rx", -.15 * w + .16 * g); a("body", "x", .02 * g * sin(t * 50)); } },
      foto: { dur: 2.8, label: "Se deja hacer la foto", mood: "Risa", f(a, k, t) { const u = clamp(k * 5) * clamp((1 - k) * 5); a("body", "rz", .2 * u); a("body", "ry", -.3 * u); a("armL", "rz", 2.2 * u); a("armR", "rz", -.7 * u); a("armR", "rx", -.6 * u); const f = k > .42 && k < .6 ? up((k - .42) / .18) : 0; if (f > .05) show(a, "flash", 1.1 * f); if (k > .62) a("body", "y", .12 * Math.abs(sin(t * 8)) * u); } },
      escapa: { dur: 2, label: "Se escapa", mood: "Risa", f(a, k) { const q = clamp((k - .15) / .6), e = q * q; a("root", "ry", 1.5 * clamp(k * 4) * clamp((1 - k) * 6)); a("root", "x", 1.5 * e); a("body", "y", .3 * e); zoom(a, "root", -.98 * e * clamp((1 - k) * 8)); a("body", "rx", .35 * up(k)); } }
    }
  });
  /* A small one, in one piece, for the radar, the photo and the cup. */
  function little(g, p, s, seg = 16) { const q = new T.Group(); q.position.set(...p); q.scale.setScalar(s); g.add(q); K.put(q, sheet(seg, 4), GHOST); K.put(q, new T.CircleGeometry(.36, 10), 0x8f82c9, { p: [0, .14, 0], r: [PI / 2, 0, 0], line: false }); for (const x of [-.12, .12]) K.ball(q, INK, [x, .64, front(x, .64)], [.055, .08, .05], { line: false }); return q; }

  /* ---------- the radar ---------- */
  const APEX = .42, FAN = .95, BARS = [0x22d47b, 0x9be22a, 0xffc83d, 0xff9122, 0xff4f4f];
  function radar(r, g) {
    const fan = (R, s = new T.Shape()) => { s.moveTo(0, -.05); s.lineTo(-R * sin(PI / 4), R * cos(PI / 4)); for (let i = 1; i <= 14; i++) { const q = -PI / 4 + PI / 2 * i / 14; s.lineTo(R * sin(q), R * cos(q)); } s.lineTo(0, -.05); return s; };
    K.put(g, K.thick(fan(FAN + .06), .14, .025, 1), 0x2aa583, { p: [0, APEX, -.02] }); K.put(g, K.thick(fan(FAN - .01), .03, .005, 1), 0x0f2a33, { p: [0, APEX + .015, .06], line: false }); K.put(g, K.thick(fan(FAN - .12), .05, .01, 1), 0x3b2d8f, { p: [0, APEX + .05, -.1], line: false });
    for (const [R, c, n] of [[.3, 0xff4f4f, 5], [.62, 0xffc83d, 9]]) for (let i = 0; i < n; i++) { const q = (-PI / 4) * .94 + (PI / 2) * .94 * (i + .5) / n; box(g, c, R * sin(q), APEX + R * cos(q), .083, .085, .028, .02, { r: [0, 0, -q] }); }
    K.put(g, plate(1.16, .34, .42, .09, .03), [0x5a48c0, 0x3b2d8f, 0x2b2070], { p: [0, .2, 0] }); box(g, 0x1b1546, 0, .02, 0, 1.2, .05, .46, { line: true });
    BARS.forEach((c, i) => { const x = -.4 + i * .2; box(g, new T.Color(c).lerp(new T.Color(0x14103a), .72).getHex(), x, .12, .215, .155, .085, .03); const j = tiny(r.add("bar" + i, g, [x, .12, .225])); K.put(j, plate(.16, .09, .05, .025, .008), glow(c, 1)); });
    /* The sensor is what looks: its two round eyes, in the middle of the desk. */
    K.put(g, plate(.34, .14, .06, .03, .012), 0x1565c0, { p: [0, .3, .22] }); for (const x of [-.09, .09]) { disc(g, 0xcfd5df, x, .3, .28, .055, .09, 12, { line: true }); disc(g, 0x4a5163, x, .3, .328, .04, .01, 10); }
    const s = r.add("sweep", g, [0, APEX, .1]), w = new T.Shape(); w.moveTo(0, .02); w.lineTo(-.085, FAN - .06); w.lineTo(.085, FAN - .06); K.put(s, new T.ShapeGeometry(w), glow(MINT, .5)); const b = r.add("blip", g, [.2, APEX + .72, .13]); K.put(b, drum(16), glow(MINT, .4), { r: [PI / 2, 0, 0], s: [.13, .01, .13], p: [0, 0, 0] }); little(b, [0, -.1, .03], .2, 12);
  }
  /* How near the ghost is, 0 far to 1 touching: the blip comes down, and a light more each time. */
  function near(a, q, side = 0) { const R = .86 - .6 * q; a("blip", "x", R * sin(side) - .2); a("blip", "y", R * cos(side) - .72); for (let i = 0; i < 5; i++) if (q * 5.4 > i + .4) show(a, "bar" + i); }
  K.define("radar", {
    kind: "thing", name: "Radar de fantasmas", today: "../3d/models/inventos/hoy/radar.webp",
    build(K) { const r = K.rig(); radar(r, r.body); r.anchor("eyes", r.body, [0, .3, .345]).userData.size = .06; return r; },
    idle(a, t) { a("sweep", "rz", .62 * sin(t * 1.5)); a("body", "ry", .22 * sin(t * .7)); }, tick(r, t, m) { if (!m.now || !/^(detecta|barre)$/.test(m.now.n)) near(hand(r), .22 + .12 * sin(t * .9), .3 * sin(t * .6)); },
    moves: {
      barre: { dur: 3, label: "Barrido", f(a, k) { a("sweep", "rz", .66 * sin(k * PI * 4)); near(a, .1, .5 - k); } },
      detecta: { dur: 4, label: "¡Espectro detectado!", f(a, k, t) { const q = ease(k * 1.5) * clamp((1 - k) * 8); near(a, q, .35 * (1 - q) * sin(k * 9)); a("sweep", "rz", .6 * sin(k * PI * 8)); if (q > .85) { a("body", "x", .018 * sin(t * 55)); a("body", "sy", .04 * Math.abs(sin(t * 9))); } } }
    }
  });

  /* ---------- the camera, one that gives the photo at once ---------- */
  function camera(r, g) {
    K.put(g, plate(.98, .66, .34, .13, .05), [0x8d78f0, 0x6a55d8, 0x4c3aae], { p: [0, .39, 0] }); box(g, MINT, 0, .3, 0, 1.0, .1, .352, { line: false }); K.put(g, plate(.36, .15, .24, .05, .03), 0x4c3aae, { p: [.02, .76, -.02] });
    K.put(g, K.lathe([[0, 0], [.27, 0], [.27, .1], [.235, .13], [.235, .2], [.2, .22], [.18, .15], [0, .15]], 26), [0x3a3d58, 0x2b2d42, 0x23253a], { p: [0, .38, .16], r: [PI / 2, 0, 0] }); K.put(g, new T.TorusGeometry(.252, .014, 5, 24), 0xd6d9e0, { p: [0, .38, .272], line: false });
    K.ball(g, 0x1b2f6b, [0, .38, .3], [.165, .165, .06], { line: false }); K.ball(g, 0x4f7be0, [-.03, .35, .335], [.085, .085, .03], { line: false }); K.ball(g, 0xffffff, [-.065, .445, .345], [.036, .028, .014], { line: false });
    K.put(g, plate(.22, .13, .05, .03, .012), 0xfff6c9, { p: [.32, .6, .18] }); K.put(g, plate(.12, .1, .04, .02, .01), INK, { p: [-.34, .6, .175], line: false }); const b = r.add("shutter", g, [-.33, .735, 0]); K.put(b, drum(14), 0xff4f4f, { s: [.075, .06, .075] });
    box(g, INK, 0, .4, -.175, .5, .3, .02); box(g, 0x8fd3e8, 0, .4, -.185, .44, .24, .02); box(g, 0x14103a, .02, .84, -.02, .3, .012, .06); K.ball(g, 0xff4f4f, [.34, .4, -.18], .035, { line: false });
    const p = tiny(r.add("photo", g, [.02, .8, -.02])); K.put(p, plate(.52, .62, .03, .02, .008), 0xffffff, { p: [0, 0, 0] }); box(p, NIGHT, 0, .055, .016, .43, .43, .008); little(p, [0, -.12, .005], .34, 12).scale.z = .08; for (const [x, y] of [[-.15, .2], [.16, .13]]) box(p, 0xffd84d, x, y, .024, .035, .035, .006, { r: [0, 0, PI / 4] });
    halo(tiny(r.add("flash", g, [.32, .6, .3])), 0xfffbe0, [0, 0, 0], 1, .5);
  }
  /* ``k``: click, flash, and the photo comes out of the top, white side down. */
  function shoot(a, k) { const p = up(k / .16); a("shutter", "y", -.035 * p); const f = k > .1 && k < .32 ? up((k - .1) / .22) : 0; if (f > .05) show(a, "flash", .55 * f); const e = ease((k - .3) / .35); if (e > .02) { show(a, "photo"); a("photo", "sy", -(1 - e) * .98); a("photo", "y", .32 * e); a("photo", "rz", .06 * sin(k * 24) * e); } }
  K.define("camara", {
    kind: "thing", name: "Cámara de cazar fantasmas", today: "../3d/models/inventos/hoy/camara.svg",
    build(K) { const r = K.rig(); camera(r, r.body); r.anchor("eyes", r.body, [0, .4, .36]).userData.size = .085; return r; },
    moves: { foto: { dur: 3.6, label: "¡Foto!", f(a, k) { shoot(a, k); a("body", "rx", -.09 * up((k - .1) / .2)); a("body", "z", -.07 * up((k - .1) / .2)); } } }
  });

  /* ---------- the hunt: the sensor watches the door ---------- */
  function hunt(a, k, t, r) {
    const come = ease((k - .1) / .22), boo = clamp((k - .36) * 14) * clamp((.56 - k) * 14), pose = clamp((k - .58) * 14) * clamp((.8 - k) * 14), go = ease((k - .84) / .12), here = come * (1 - go);
    a("door", "ry", -1.75 * (ease((k - .04) / .1) - ease((k - .93) / .06))); zoom(a, "ghost", (.35 + .65 * here) - 1); a("ghost", "z", 1.05 * here + .28 * boo); a("ghost", "x", .28 * here); a("ghost", "y", .1 * here); a("ghost", "ry", -.35 * here - .3 * pose); if (k < .05 || k > .97) zoom(a, "ghost", -.999);
    floating(a, t, "ghost"); zoom(a, "ghost", .13 * boo); a("armL", "rz", 2 * boo + 2 * pose + .2 * boo * sin(t * 26)); a("armR", "rz", -2 * boo - .6 * pose - .2 * boo * sin(t * 26)); a("ghost", "rz", .16 * pose);
    near(a, clamp(come * .85 + boo * .3 - go), .25 * (1 - come)); a("sweep", "rz", .62 * sin(t * 2.4)); if (boo > .5) { a("radar", "x", .014 * sin(t * 50)); show(a, "boo", .6 + .4 * boo); } shoot(a, (k - .58) * 3.4); a("moon", "y", .04 * sin(t));
    r.ghost2.set(boo > .1 ? "Susto" : pose > .1 || go > 0 ? "Risa" : "Asombro");
  }
  K.define("caza", {
    kind: "scene", name: "La caza de fantasmas", today: "../3d/models/inventos/hoy/portada-fantasmas.svg",
    build(K) {
      const r = K.rig(), g = r.body; K.put(g, plate(4, 2.6, .2, .3, .04), [0x4a3b9c, 0x3b2d8f, 0x2b2070], { p: [0, .1, 0], r: [-PI / 2, 0, 0] }); for (let i = 0; i < 7; i++) box(g, i % 2 ? 0x4537a0 : 0x5244b4, -1.62 + i * .54, .205, .2, .52, .012, 2.1);
      /* The wall with its door, and behind the door, the dark. */
      const wall = new T.Shape(); wall.moveTo(-1.95, 0); wall.lineTo(1.95, 0); wall.lineTo(1.95, 1.55); wall.quadraticCurveTo(1.95, 1.8, 1.7, 1.8); wall.lineTo(-1.7, 1.8); wall.quadraticCurveTo(-1.95, 1.8, -1.95, 1.55); const h = new T.Path(); h.moveTo(-.52, .06); h.lineTo(.3, .06); h.lineTo(.3, 1.4); h.lineTo(-.52, 1.4); wall.holes.push(h);
      K.put(g, K.thick(wall, .16, .02, 4), [0x3d2f86, NIGHT, 0x1d1647], { p: [0, .2, -1.02] }); box(g, 0x0d0a26, -.11, .93, -1.09, .84, 1.36, .02); for (const y of [.55, 1.35]) box(g, 0x4537a0, 0, y, -1.13, 3.7, .12, .05, { line: true }); for (const x of [-1.5, .75, 1.5]) box(g, 0x4537a0, x, 1.02, -1.12, .12, 1.5, .05, { line: true }); for (const [x, y, w, q] of [[-.56, .94, .08, 1.42], [.34, .94, .08, 1.42], [-.11, 1.64, .98, .08]]) box(g, 0xa9713f, x, y, -.92, w, q, .08, { line: true });
      const d = r.add("door", g, [-.51, .26, -.93]); K.put(d, plate(.8, 1.33, .07, .02, .012), [0xd8955a, 0xb87743, 0x9a5f33], { p: [.4, .67, 0] }); for (const y of [.36, .97]) K.put(d, plate(.54, .45, .1, .03, .015), 0x9a5f33, { p: [.4, y, 0], line: false }); K.ball(d, 0xffd84d, [.71, .68, .06], .045);
      const q = r.add("ghost", g, [-.12, .28, -.98]); r.ghost2 = ghost(r, q, { seg: 32, moods: false }); const rd = r.add("radar", g, [1.18, .2, .3]); rd.scale.setScalar(.86); rd.rotation.y = -.35; radar(r, rd);
      const c = r.add("camera", g, [-1.22, .92, .62]); c.scale.setScalar(.74); c.rotation.y = 2.35; camera(r, c); for (const w of [[-.28, .24], [.26, .2], [0, -.3]]) K.rod(g, 0x5b5f73, [-1.22, .94, .62], [-1.22 + w[0], .2, .62 + w[1]], .03); K.ball(g, INK, [-1.22, .92, .62], .07);
      const m = r.add("moon", g, [1.45, 2.3, -1]), s = new T.Shape(); s.absarc(0, 0, .27, .39 + 1.055, .39 + PI * 2 - 1.055, false); s.absarc(.12, .05, .235, .39 + PI * 2 - 1.558, .39 + 1.558, true); K.put(m, K.thick(s, .12, .02, 8), 0xfff6c9); for (const [x, y, z] of [[-1.5, 2.25, .1], [-.75, 2.5, .07], [.55, 2.4, .085]]) { const n = r.sway(r.add("star" + x, g, [x, y, -1]), { amp: .3, speed: 1.6 }); K.put(n, K.thick((() => { const e = new T.Shape(); for (let i = 0; i < 8; i++) { const w = i * PI / 4, l = i % 2 ? z * .42 : z * 1.35; i ? e.lineTo(l * sin(w), l * cos(w)) : e.moveTo(0, l); } return e; })(), .05, .01, 1), 0xffd84d); }
      const b = tiny(r.add("boo", g, [.98, 1.78, -.5])); K.put(b, plate(.86, .36, .08, .14, .02), 0xffffff, { r: [0, 0, .14] }); K.text(b, "¡BUUU!", .74, .3, { p: [0, 0, .046], r: [0, 0, .14], color: "#23214a" }); return r;
    },
    tick(r, t, m) { if (!m.now) hunt(hand(r), (t + 5.4) / 12 % 1, t, r); blink(r.ghost2, t); }, moves: { caza: { dur: 12, label: "¡A cazar!", f(a, k, t, r) { hunt(a, k, t, r); } } }
  });
  K.labGhost = little;
})();
