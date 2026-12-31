/* The three worlds as a little theatre: a painted sky, far hills, near hills and the ground that Chispa runs on, cut like a
   cake to see what it has inside; each at its own speed. The hills do not end anywhere: they grow at one edge and shrink
   at the other, so the lap closes on itself. In the movement «juega» Chispa runs, jumps what comes and takes a bolt, to
   see the whole thing together. The sun, the moon and the Earth have no face: they are things. */
(function () {
  "use strict";
  if (!window.m3d) return;
  const m3d = window.m3d, W = m3d.shared.taller, C = m3d.shared.cosas, G = m3d.shared.gestos, T = W.T, PI = Math.PI, HID = G.HID, clamp = W.clamp, up = G.up, hex = c => "#" + ("00000" + c.toString(16)).slice(-6);
  const X = 3.6, LAP = 8.7, FAR = 3, NEAR = 4, FLOOR = 7;
  /* The colours of WORLDS and of the sky in juego.js: by day, in the evening and at night. */
  const SKY = { top: [0x4db4ff, 0xff7e5f, 0x120d36], low: [0xdcf4ff, 0xffdca0, 0x4a3aa6] };
  const P = {
    campo: { far: [0x9dbdf5, 0xc98aa8, 0x4a429c], near: [0x74cc5f, 0xaead55, 0x3a7a5c], blade: [[0x4fae42, 0xb4ea6c], [0x7f9a3a, 0xe6d271], [0x2a6a4c, 0x7ab882]], dirt: [0xcf9358, 0xc98850, 0x8a6250], deep: [0x7a4a2c, 0x74422c, 0x4a3038], path: [0xf0cf9a, 0xf2bf86, 0xa88a86] },
    granja: { far: [0xa8cf86, 0xdd9678, 0x4a429c], near: [0xe8c456, 0xdf9f4a, 0x5f6a4a], blade: [[0xd19d2a, 0xffe58a], [0xc7802a, 0xffcf7a], [0x6a6a3e, 0xb8b070]], dirt: [0xb97a48, 0xb57044, 0x7a5648], deep: [0x6a3f28, 0x663a28, 0x44303a], path: [0xe6bd84, 0xe8ae78, 0x9a8082] },
    luna: { far: [0, 0, 0x5a5596], near: [0, 0, 0x8f8cb2], blade: null, dirt: [0, 0, 0xa19ebd], deep: [0, 0, 0x5c5884], path: [0, 0, 0xc4c1da] }
  };
  /* The light of each hour: the sun is on the right, as in the sky. */
  const LUZ = [
    { dir: [2.6, 5.6, 5.6], power: 1.6 },
    { dir: [4.6, 3.4, 5.2], power: 1.75, sun: 0xffb273, key: 0xffcf9f, top: 0xffd3bd, mid: 0xffdcc6, low: 0xa87a78, back: 0xff9a8a, sky: ["#ff9f7c", "#ffeed6"], ground: "#b98a8a", shade: .6 },
    { dir: [2.8, 5.4, 5.4], power: 1.15, sun: 0xb4c2ff, key: 0xb9c4ff, top: 0x7484d8, mid: 0x6a6cb4, low: 0x453a70, back: 0x9aa8ff, dome: .42, boxes: .6, sky: ["#1a1548", "#54489e"], ground: "#231c48", shade: .7, exposure: .98, bloom: .5 }
  ];
  /* Who comes in each world: [model, when, how big, how it is turned, options]. */
  const CAST = { campo: [["cactus", 0, .8, -.5], ["brocoli", 1, .74, -.5], ["coche", 2, .78, -.2]], granja: [["valla", 0, .8, -.35], ["gallina", 1, .8, -1.05], ["paca", 2, .8, -.35]], luna: [["roca", 0, .85, -.45], ["alien", 1, .72, -.7], ["crater", 2, .8, 0, { flat: true }]] };

  /* Where a piece is on its lap: ``u`` from 0 (right) to 1 (left), and how grown it is there. */
  const place = (u, w) => { u = ((u % 1) + 1) % 1; const x = X * (1 - 2 * u), e = clamp((X - Math.abs(x)) / w, HID, 1); return [x, e]; };
  const kept = {}, once = (k, f) => kept[k] || (kept[k] = f());
  /* A hill: half a ball with bumps, so that no two are alike. ``sx, sy, sz``: half its size. */
  const hill = (g, p, s, mat, seed, paint, rough = .1, seg = 72) => W.put(g, W.warp(new T.SphereGeometry(1, seg, seg >> 1, 0, PI * 2, 0, PI / 2), v => { const k = 1 + rough * W.noise(v[0] * 2.1 + seed * 7, v[1] * 2.1, v[2] * 2.1) + rough * .45 * W.noise(v[0] * 5 + seed, v[1] * 5, v[2] * 5); return [v[0] * k, v[1] * k, v[2] * k]; }), mat, null, { p, s, paint });

  /* ---------- what is in the sky ---------- */
  function sky(b, i, moon) {
    const top = moon ? 0x080719 : SKY.top[i], low = moon ? 0x3a3088 : SKY.low[i], night = i === 2;
    W.print(b, 7.5, 4.3, (x, w, h) => {
      const g = x.createLinearGradient(0, 0, 0, h * .8); g.addColorStop(0, hex(top)); g.addColorStop(1, hex(low)); x.fillStyle = g; x.fillRect(0, 0, w, h); const r = W.rng(5), sx = w * .8, sy = h * .235, k = x.createRadialGradient(sx, sy, 0, sx, sy, w * .4), c = moon ? "110,170,255" : night ? "200,190,255" : i ? "255,236,170" : "255,252,225"; k.addColorStop(0, "rgba(" + c + "," + (night ? .4 : .85) + ")"); k.addColorStop(1, "rgba(" + c + ",0)"); x.fillStyle = k; x.fillRect(0, 0, w, h);
      /* Brush strokes of high cloud by day; the Milky Way at night. */
      for (let q = 0; q < (night ? 260 : 60); q++) { const t = r(), a = night ? .03 : .075, px = night ? t * w : r(0, w), py = night ? h * (.62 - t * .6) + r(-.13, .13) * h : h * r(.06, .6); x.fillStyle = night ? (q % 3 ? "rgba(170,150,255," + a + ")" : "rgba(255,190,235," + a + ")") : "rgba(255,255,255," + a + ")"; x.beginPath(); x.ellipse(px, py, w * r(.02, night ? .06 : .16), h * r(.006, night ? .05 : .016), night ? -.5 : -.04, 0, PI * 2); x.fill(); }
      if (night) for (let q = 0; q < 420; q++) { x.fillStyle = q % 6 ? "rgba(255,250,230," + r(.35, 1) + ")" : "rgba(165,205,255,.95)"; x.beginPath(); x.arc(r(0, w), r(0, h * .85), w * r(.0004, .0015), 0, PI * 2); x.fill(); }
    }, { p: [0, 1.6, -2.02], px: 900, mat: "matte", nx: 24, bend: v => [v[0], v[1], v[2] + .02 * v[0] * v[0]], glow: night ? .5 : .22 });
    /* The board that holds it, with its struts and its bolt, so that behind it is not a bare wall. */
    const wood = night ? 0x7a6488 : 0xd9a565; W.put(b, W.warp(W.cut(W.shape([[-3.84, -2.24, .16], [3.84, -2.24, .16], [3.84, 2.24, .16], [-3.84, 2.24, .16]]), .12, .03), v => v), "wood", wood, { p: [0, 1.6, -2.2] }); for (const d of [-1, 1]) W.put(b, W.warp(W.rbox(.14, 4.42, .22, .04, 3), v => v), "wood", wood, { p: [3.77 * d, 1.6, -1.95] }); for (const y of [-.58, 3.79]) W.put(b, W.warp(W.rbox(7.64, .13, .22, .04, 3), v => v), "wood", wood, { p: [0, y, -2.02] });
    for (const d of [-1, 1]) { W.put(b, W.rbox(.24, 3.9, .12, .03), "wood", wood, { p: [2.6 * d, 1.2, -2.32] }); W.put(b, W.rbox(.2, 2.1, .12, .03), "wood", wood, { p: [2.6 * d, .15, -2.7], r: [.62, 0, 0] }); C.screws(b, [2.9, 1.2, -.3].map(y => [[2.6 * d, y, -2.385], [0, 0, -1]]), .045); } C.bolt(b, 1.4, .12, { at: { p: [0, 1.75, -2.3] } });
    if (night) { const r = W.rng(11), L = []; for (let q = 0; q < 46; q++) L.push({ p: [r(-3.5, 3.5), r(1.2, 3.65), -1.8], s: r(.008, .024) }); W.many(b, W.sphere(8, 6), W.light(0xfff3cc, 1.5), null, L, { shadow: false }); }
  }
  function star(r, b, i, moon) {
    const s = r.add("sun", b, [2.25, 2.75, -1.55]);
    if (moon) { /* The Earth: sea, land by noise, ice and two layers of cloud. */
      const land = (x, y, z) => W.noise(x * 1.5 + 3, y * 1.5, z * 1.5 + 1) + .5 * W.noise(x * 3.4, y * 3.4 + 2, z * 3.4) + .22 * W.noise(x * 8, y * 8, z * 8); W.put(s, W.warp(new T.SphereGeometry(1, 120, 84), v => { const k = land(...v), l = 1 + .02 * W.smooth(.08, .16, k); return v.map(q => q * l); }), W.material("satin", { glow: .16, glowC: 0x4c97ff }), null, { s: .44, paint: v => { const k = land(...v), y = Math.abs(v[1]), a = W.smooth(.06, .1, k), sea = W.blend(0x1f5fd0, 0x4fb2ff, W.smooth(-.4, .08, k)), g = W.blend(0x3fa64a, 0xd6b866, W.smooth(.18, .5, k + .3 * W.noise(v[0] * 5, v[1] * 5, 4) - .2 * y)), c = sea.map((q, j) => W.mix(q, g[j], a)), e = W.smooth(.84, .9, y + .06 * W.noise(v[0] * 6, v[1] * 6, v[2] * 6)); return c.map(q => W.mix(q, .95, e)); } });
      const q = W.rng(3), L = []; for (let k = 0; k < 170; k++) { const band = [.55, .1, -.35, -.62, .3][k % 5], a = q(0, 6.283), y = band + q(-.07, .07) + .08 * Math.sin(a * 3 + k % 5), h = Math.sqrt(1 - y * y); if (W.noise(a * 1.4, band * 5, 2) < -.05) continue; const w = q(.02, .055); L.push({ p: [Math.sin(a) * h * .452, y * .452, Math.cos(a) * h * .452], q: W.toward([0, 0, 1], [Math.sin(a) * h, y, Math.cos(a) * h]), s: [w * 1.7, w * .7, .008] }); } W.many(s, W.sphere(12, 8), "cloud", 0xffffff, L, { shadow: false }); W.ball(s, W.glassy(0x7fc4ff, { a: .05, edge: .75, glow: .6 }), null, [0, 0, 0], .492); return; }
    if (i === 2) { const a = .5, m = W.clay().ball([0, 0, 0], [.42, .42, .3]).ball([.2 * Math.cos(a), .2 * Math.sin(a), .0], [.33, .33, .8], { op: "cut", k: .04 }); for (const [x, y, q] of [[-.31, .03, .062], [-.2, -.22, .052], [-.29, .16, .036], [-.04, -.33, .045], [-.35, -.1, .032], [-.14, -.31, .026], [.12, -.35, .026], [-.23, .28, .03]]) m.ball([x, y, .2], [q, q, q * 1.6], { op: "cut", k: .02, c: 0xd9b24a, soft: .016 }); W.put(s, once("luna", () => m.rough((x, y, z) => .004 * W.noise(x * 14, y * 14, z * 14)).mesh({ cell: .016, c: 0xfff0b0 })), W.material("satin", { glow: .55, glowC: 0xffdf9a }), null); return; }
    /* The sun: a ball of light with its rays, long and short. */
    W.ball(s, W.light(i ? 0xffb05a : 0xffdc5a, 1.35), null, [0, 0, 0], .36); W.ball(s, W.glassy(i ? 0xffb27a : 0xfff0a0, { a: .16, edge: .5, glow: .7 }), null, [0, 0, 0], .43); const g = r.add("rays", s, [0, 0, 0]); for (let q = 0; q < 16; q++) { const a = q * PI / 8, l = q % 2 ? .13 : .22; W.put(g, W.lathe([[0, 0], [.034, .02, .02], [.02, l * .7, .05], [0, l]], { seg: 16 }), W.material("candy", { glow: .55, glowC: i ? 0xff7a2a : 0xffb000 }), i ? 0xff9a4a : 0xffcf3a, { p: [Math.sin(a) * .47, Math.cos(a) * .47, 0], r: [0, 0, -a], shadow: false }); }
  }
  const puff = v => once("cloud" + v, () => { const c = W.clay(), r = W.rng(v * 7 + 2), big = [[[-.38, 0, 0, .23], [0, .1, 0, .33], [.4, .01, 0, .24], [.62, -.08, 0, .14], [-.6, -.08, 0, .14]], [[-.3, 0, 0, .25], [.12, .06, 0, .3], [.45, -.05, 0, .19]], [[-.42, -.04, 0, .18], [-.12, .08, 0, .27], [.22, .03, 0, .25], [.5, -.06, 0, .16]]][v]; big.forEach(([x, y, z, s]) => c.ball([x, y, z], [s, s * .94, s * .62], { k: .05 })); c.cap([big[0][0], -.15, 0], [big[big.length - 1][0], -.15, 0], .1, .085, { k: .09 }); big.forEach(([x, y, z, s], i) => { for (let j = 0; j < 9; j++) { const t = 1 - (j + .5) / 9 * 1.3, a = j * 2.4 + i, h = Math.sqrt(1 - t * t), q = s * r(.3, .5); c.ball([x + Math.cos(a) * h * s * .92, y + t * s * .86, Math.sin(a) * h * s * .56], [q, q * .92, q * .8], { k: .025 }); } }); return c.mesh({ cell: .027, paint: (p, n) => { const t = W.smooth(-.24, .26, p[1] + n[1] * .12); return [t, t, t]; } }); });

  /* ---------- what grows on the hills ---------- */
  const leafs = once("leaf", () => C.leaf(.115, .036, { bend: .03, cup: .25, n: 3, m: 1 }));
  function tree(g, i, seed) {
    const r = W.rng(seed + 3), night = i === 2, bark = [0x8a5a38, 0x84503a, 0x6a5060][i], c1 = [0x2f8a3a, 0x5f7a2a, 0x24604c][i], c2 = [0x9be05a, 0xe8b850, 0x6fc48c][i], heads = [[0, .66, 0, .3], [-.22, .47, .04, .21], [.23, .45, .03, .22], [.04, .47, .17, .2], [0, .5, -.16, .2]];
    W.put(g, once("trunk", () => { const c = W.clay().cap([0, -.1, 0], [.01, .3, 0], .075, .045); for (const [x, y, z] of [[.2, .42, .02], [-.2, .44, .03], [.02, .52, .14], [0, .55, -.1]]) c.cap([.005, .22, 0], [x, y, z], .036, .016, { k: .03 }); for (let q = 0; q < 5; q++) { const a = q * 1.26; c.cap([Math.cos(a) * .04, -.06, Math.sin(a) * .04], [Math.cos(a) * .12, -.12, Math.sin(a) * .1], .032, .014, { k: .03 }); } return c.rough((x, y, z) => .006 * W.noise(x * 30, y * 7, z * 30)).mesh({ cell: .015 }); }), "wood", bark); const L = [], F = [];
    heads.forEach(([x, y, z, s]) => { W.ball(g, "floret", W.blend(c1, 0x0a1a14, .25), [x, y, z], [s * .86, s * .84, s * .82]); const n = Math.round(s * s * 2600); for (let q = 0; q < n; q++) { const v = 1 - (q + .5) / n * 1.9, a = q * 2.39996 + s * 9, h = Math.sqrt(Math.max(0, 1 - v * v)), N = [Math.cos(a) * h, v, Math.sin(a) * h], p = [x + N[0] * s * .88, y + N[1] * s * .86, z + N[2] * s * .84]; if (heads.some(e => e[3] !== s && Math.hypot(p[0] - e[0], p[1] - e[1], p[2] - e[2]) < e[3] * .8)) continue; L.push({ p, q: W.toward([0, 1, 0], [N[0] + r(-.7, .7), N[1] - .35 + r(-.5, .5), N[2] + r(-.7, .7)]), s: r(.75, 1.25), c: W.blend(c1, c2, W.clamp(.42 + .4 * v + r(-.25, .3), 0, 1)) }); if (q % 41 === 7 && N[2] > -.2) F.push({ p: p.map((e, j) => e + N[j] * .035), s: r(.03, .04) }); } });
    W.many(g, leafs, "leaf", null, L); W.many(g, W.sphere(16, 12), "candy", night ? 0xc04a6a : i ? 0xe8542a : 0xf0303c, F);
  }
  /* A barn of planks with its shingles, its big door and a weathercock that is a bolt. */
  function barn(g, i) {
    const night = i === 2, red = [0xd43a34, 0xd64a34, 0x9a4460][i], dark = [0x8e2226, 0x96302a, 0x5a2c4c][i], cream = [0xfff4e2, 0xffe6cc, 0xb9b0d8][i], r = W.rng(4), end = x => x < -.3 || x > .3 ? W.mix(.62, .86, (.42 - Math.abs(x)) / .12) : W.mix(.86, 1.02, (.3 - Math.abs(x)) / .3), L = [];
    W.put(g, W.cut(W.shape([[-.4, -.08], [.4, -.08], [.4, .6], [.29, .83], [0, .98], [-.29, .83], [-.4, .6]]), .56, .01), "board", dark); for (let q = 0; q < 14; q++) { const x = -.385 + q * .0592, h = end(x); W.put(g, W.rbox(.056, h + .02, .02, .005, 2), "board", W.blend(red, dark, r(0, .28)), { p: [x, h / 2 - .06, .288] }); } for (const d of [-1, 1]) for (let q = 0; q < 10; q++) W.put(g, W.rbox(.02, .68, .054, .005, 2), "board", W.blend(red, dark, r(0, .28)), { p: [.408 * d, .27, -.255 + q * .0567] });
    /* The roof has two slopes on each side; its shingles go over one another. */
    for (const d of [-1, 1]) for (const [x0, y0, x1, y1, n] of [[.47, .56, .3, .87, 5], [.31, .855, 0, 1.03, 5]]) { const a = Math.atan2(y1 - y0, x0 - x1), l = Math.hypot(x1 - x0, y1 - y0); W.put(g, W.rbox(l + .02, .022, .68, .006, 2), "board", dark, { p: [(x0 + x1) / 2 * d, (y0 + y1) / 2, 0], r: [0, 0, -a * d] }); for (let q = 0; q < n; q++) for (let j = 0; j < 11; j++) { const t = (q + .5) / n; L.push({ p: [(x0 + (x1 - x0) * t) * d + Math.sin(a) * .018 * d, y0 + (y1 - y0) * t + Math.cos(a) * .018, -.31 + j * .062 + (q % 2 ? .012 : -.012)], r: [0, 0, (-a + .1) * d], c: W.blend(W.blend(dark, 0x2a1420, .2) && dark, 0xffffff, r(.0, .16)) }); } } W.many(g, W.rbox(.082, .013, .057, .004, 2), "board", null, L); W.rod(g, "board", cream, [0, 1.045, -.35], [0, 1.045, .35], .02);
    const F = [[[-.18, -.05], [-.18, .4]], [[.18, -.05], [.18, .4]], [[-.18, .4], [.18, .4]], [[-.17, -.04], [-.01, .39]], [[.17, -.04], [.01, .39]], [[0, -.05], [0, .4]], [[-.18, .17], [.18, .17]]]; W.put(g, W.rbox(.36, .46, .02, .006), "board", W.blend(red, 0xffffff, .06), { p: [0, .175, .302] }); F.forEach(([a, b]) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); W.put(g, W.rbox(.028, l + .02, .02, .006, 2), "paint", cream, { p: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, .318], r: [0, 0, -Math.atan2(b[0] - a[0], b[1] - a[1])] }); });
    W.put(g, W.rbox(.19, .19, .02, .012), "paint", cream, { p: [0, .68, .3] }); W.put(g, W.rbox(.145, .145, .02, .008), night ? W.light(0xffcf6a, 1.4) : W.material("gem"), night ? null : 0x3a4a78, { p: [0, .68, .305] }); for (const q of [0, 1]) W.put(g, W.rbox(q ? .15 : .016, q ? .016 : .15, .02, .004, 2), "paint", cream, { p: [0, .68, .314] }); W.rod(g, "iron", 0x4a4660, [0, 1.04, .1], [0, 1.24, .1], .007); W.rod(g, "iron", 0x4a4660, [-.08, 1.15, .1], [.08, 1.15, .1], .006); C.bolt(g, .16, .03, { at: { p: [0, 1.29, .1] } });
  }
  /* Two silos of ribbed zinc, with their hoops, their ladder and the pipe that joins them. */
  function silo(g, i) {
    const c = [0xdfe6f2, 0xf2d6c4, 0x9a9ccc][i], roof = [0xe04038, 0xd8503a, 0x8a4a78][i]; for (const [x, z, R, h] of [[0, 0, .21, 1.02], [.42, -.03, .155, .66]]) { const pts = [[R, -.08]]; for (let q = 0; q <= 22; q++) pts.push([R + (q % 2 ? .007 : -.004), -.04 + (h + .04) * q / 22, .004]); W.put(g, W.lathe(pts, { seg: 56 }), "zinc", c, { p: [x, 0, z] }); W.put(g, W.lathe([[R * 1.1, h - .01], [R * 1.12, h + .01, .006], [R * .5, h + R * .62, .03], [R * .16, h + R * .86, .01], [R * .16, h + R * .98, .01], [0, h + R * 1.04]], { seg: 56, wave: a => 1 + .012 * Math.cos(a * 16) }), "paint", roof, { p: [x, 0, z] }); for (const q of [.22, .52, .82]) W.put(g, W.lathe([[R + .004, h * q - .016], [R + .018, h * q - .01, .005], [R + .018, h * q + .01, .005], [R + .004, h * q + .016]], { seg: 56 }), "iron", 0x7d8296, { p: [x, 0, z] }); }
    for (const d of [-1, 1]) W.rod(g, "iron", 0x5a6074, [.03 * d - .09, -.06, .205], [.03 * d - .09, 1.05, .205], .006); for (let q = 0; q < 14; q++) W.rod(g, "iron", 0x5a6074, [-.12, q * .077, .205], [-.06, q * .077, .205], .005); W.put(g, W.tube([[0, 1.2, 0], [.1, 1.3, 0], [.32, 1.12, -.02], [.42, .86, -.03]], .024, { rad: 14 }), "zinc", c);
  }
  /* On the moon: a crater with its rays, or what somebody left: a landing craft and the flag of the bolt. */
  function dish(g, q) { W.put(g, W.lathe([[.0, -.02], [.16, -.012, .03], [.235, .035, .03], [.275, .075, .02], [.34, .035, .04], [.46, -.05]], { seg: 90, wave: (a, y) => 1 + .05 * Math.sin(a * 5 + q) + .03 * Math.sin(a * 11) }), "regolith", null, { s: [1, 1, .62], paint: p => { const l = Math.hypot(p[0], p[2]); return W.blend(0x4a4672, 0xb7b4d2, W.smooth(.1, .27, l)); } }); C.pebbles(g, [[.52, .1, .05], [-.45, .14, .035], [.4, .2, .025], [-.3, .24, .028], [.62, .02, .03]], 0x8d89ae, { c2: 0xdcd9f0, vary: .6, seed: q + 2 }); }
  function craft(g) {
    const gold = W.material("brass", { r: .3 }), q = W.rng(9); W.put(g, W.warp(new T.CylinderGeometry(.2, .2, .15, 8, 6), p => { const k = 1 + .05 * W.noise(p[0] * 17, p[1] * 17, p[2] * 17); return [p[0] * k, p[1], p[2] * k]; }, 12), gold, 0xf2bd4a, { p: [0, .21, 0] }); W.put(g, W.warp(W.rbox(.24, .17, .22, .05, 3), p => p), "satin", 0xd9dcea, { p: [0, .37, 0] }); W.put(g, W.rbox(.13, .1, .1, .03, 3), "satin", 0xc2c6da, { p: [0, .37, .12] }); for (const d of [-1, 1]) W.put(g, W.cut(W.shape([[-.03, -.025, .006], [.03, -.03, .006], [.024, .028, .006]]), .012, .003), "gem", 0x3fb4ff, { p: [.075 * d, .4, .112], s: [d, 1, 1] }); W.put(g, W.lathe([[.05, .13], [.075, .06, .01], [.07, .06], [.045, .13]], { seg: 32 }), W.material("iron", { two: 1 }), 0x6d7285);
    for (let k = 0; k < 4; k++) { const a = k * PI / 2 + PI / 4, s = Math.sin(a), c = Math.cos(a); W.rod(g, "steel", 0xd9deea, [s * .18, .26, c * .18], [s * .33, .015, c * .33], .011); W.rod(g, "steel", 0xd9deea, [s * .19, .15, c * .19], [s * .29, .09, c * .29], .007); W.put(g, W.lathe([[0, 0], [.055, 0, .01], [.05, .016, .008], [0, .022]], { seg: 24 }), gold, 0xf2bd4a, { p: [s * .335, 0, c * .335] }); } W.put(g, W.lathe([[0, 0], [.05, .012], [.075, .045], [.07, .045], [.045, .018], [0, .008]], { seg: 30 }), W.material("satin", { two: 1 }), 0xf2f4fa, { p: [.09, .5, 0], r: [.5, 0, -.5] }); W.rod(g, "steel", 0xd9deea, [.07, .44, 0], [.09, .5, 0], .008);
    W.rod(g, "chrome", 0xe4e8f2, [.62, -.05, .06], [.62, .52, .06], .009); W.print(g, .27, .17, (x, w, h) => { x.fillStyle = "#ff7a1f"; x.fillRect(0, 0, w, h); x.fillStyle = "#fff4d6"; x.fillRect(0, h * .78, w, h * .22); x.fillStyle = "#ffe14a"; x.beginPath(); C.BOLT.forEach((p, j) => x[j ? "lineTo" : "moveTo"](w * .5 + p[0] * h * .72, h * .4 - p[1] * h * .66)); x.fill(); }, { p: [.76, .43, .06], nx: 14, ny: 6, px: 220, mat: "cloth", bend: p => [p[0], p[1], .018 * Math.sin(p[0] * 26)] }); C.pebbles(g, [...Array(9)].map(() => [q(-.6, .7), q(.18, .34), q(.015, .035), -.02]), 0x8d89ae, { c2: 0xdcd9f0, vary: .6 });
  }

  /* ---------- the ground, cut like a cake ---------- */
  function soil(b, c, i, id) {
    const moon = id === "luna", lay = [c.path[i], c.dirt[i], W.blend(c.dirt[i], c.deep[i], .5) && c.dirt[i], c.deep[i]].map(W.lin), green = moon ? W.lin(0xa9a6c4) : W.lin(c.near[i]), seg = W.warp(new T.BoxGeometry(7.5, .92, 2.76, 150, 26, 60), p => { const top = p[1] > .455, f = W.smooth(1.3, 1.38, Math.abs(p[2])), q = top ? (moon ? .02 : .014) * W.noise(p[0] * 2.4, 3, p[2] * 2.4) - .035 * f : 0, e = !top ? .02 * W.noise(p[0] * 3, p[1] * 7, 5) : 0; return [p[0], p[1] + q, p[2] + (p[2] > 1.37 ? e : 0)]; });
    W.put(b, seg, moon ? "regolith" : "soil", null, { p: [0, -.45, .32], paint: p => { const w = .05 * W.noise(p[0] * 1.3, 1, 4) + .02 * W.noise(p[0] * 5, 2, 7), y = p[1] + w; if (p[1] > .44) { const z = p[2] + .32 - .5, k = W.smooth(.42, .3, Math.abs(z) + .07 * W.noise(p[0] * 2.2, 6, p[2] * 3)); return green.map((v, j) => W.mix(v * .8, lay[0][j], k)); } if (!moon && y > .375) return green.map(v => v * .72); const a = W.smooth(.12, .06, y), d = W.smooth(-.16, -.22, y), s = 1 - .3 * W.smooth(.02, .0, Math.abs(y - .09)) - .25 * W.smooth(.018, .0, Math.abs(y + .19)); return lay[1].map((v, j) => W.mix(W.mix(v, (v + lay[3][j]) / 2, a), lay[3][j], d) * s); } });
  }
  function floor(g, c, i, id, q) {
    const moon = id === "luna", farm = id === "granja", night = i === 2, r = W.rng(q * 13 + 5), F = 1.39, W2 = .54;
    /* What is inside the ground: stones, roots and, in some places, something to find. */
    const S = []; for (let j = 0; j < 9; j++) { const s = r(.018, .06); S.push({ p: [r(-W2, W2), r(-.78, -.16), F - s * .15], r: [r(0, 6), r(0, 6), r(0, 6)], s: [s * 1.25, s, s * .7], c: W.blend(moon ? 0x7d7aa2 : night ? 0x7a6a78 : 0xb9a48a, 0xffffff, r(0, .4)) }); } W.many(g, C.lump, "rock", null, S);
    if (!moon) { const L = []; for (let j = 0; j < 4; j++) { let x = r(-W2, W2), y = -.09, V = [[x, y, F - .01]]; for (let k = 0; k < 4; k++) { x += r(-.05, .05); y -= r(.03, .07); V.push([x, y, F + .008]); } L.push(V); } L.forEach(V => W.put(g, W.tube(V, t => .009 * (1 - t * .8), { rad: 6, seg: 14 }), "wood", night ? 0x9a8078 : 0xd9b98a, { shadow: false })); }
    if (q === 1 && !moon) { /* a fossil: a spiral shell */ const V = []; for (let k = 0; k <= 60; k++) { const a = k / 60 * PI * 4.6, l = .012 + .1 * k / 60; V.push([Math.cos(a) * l, Math.sin(a) * l, 0]); } W.put(g, W.tube(V, t => .008 + .026 * t, { rad: 12, seg: 130, rib: [46, .1] }), "rock", night ? 0xb0a4b4 : 0xf0dcb8, { p: [.05, -.52, F + .004], s: [1, 1, .7] }); }
    if (q === 4 && !moon) { /* a bone */ const m = W.clay().cap([-.1, 0, 0], [.1, 0, 0], .02, .02); for (const d of [-1, 1]) for (const e of [-1, 1]) m.ball([.115 * d, .02 * e, 0], .028, { k: .012 }); W.put(g, m.mesh({ cell: .009, c: night ? 0xc8c0d4 : 0xfff6e2 }), "satin", null, { p: [-.02, -.44, F + .006], r: [0, 0, .5] }); }
    if (q === 6 && farm) for (const [x, k] of [[-.2, 1], [0, .8], [.18, 1.1]]) { /* carrots */ W.put(g, W.lathe([[0, -.2 * k], [.012, -.16 * k, .02], [.034 * k, -.03, .03], [.026 * k, .0, .01], [0, .004]], { seg: 24, wave: (a, y) => 1 + .05 * Math.sin(y * 160) }), "wax", night ? 0xc8704a : 0xff8a2a, { p: [x, -.1, F] }); C.grass(g, [[x, F, .7, -.09]], { n: 9, seed: 3 }); }
    if (q === 2 || (moon && q === 5)) C.crystals(g, [.1, -.56, F - .02], [[0, 0, .15, .026, 0], [.05, 0, .1, .02, .0], [-.05, 0, .11, .022, 0], [.09, 0, .07, .015, 0]], moon ? 0xa98bff : 0x7fd8ff, { dir: [.1, .5, .8], glow: .45, seed: q });
    /* A row of flat stones, as the line along the road in the game. */
    W.put(g, W.warp(W.rbox(.4, .05, .04, .02, 3), p => [p[0], p[1] + .008 * W.noise(p[0] * 9, 1, 1), p[2]]), "rock", night ? 0xb8a6b4 : 0xffe6c0, { p: [0, -.31, F + .002] });
    /* What is on top, leaving free the road where Chispa runs. */
    if (moon) { const L = []; for (let j = 0; j < 14; j++) { const back = r() < .6, s = r(.012, .042); L.push([r(-W2, W2), back ? r(-.85, .02) : r(1.02, 1.55), s, .004]); } C.pebbles(g, L, 0x8d89ae, { c2: 0xe2dff4, vary: .7, seed: q + 1 }); W.put(g, W.lathe([[0, .004], [.08, .008], [.115, .035, .012], [.15, .02, .02], [.2, .002]], { seg: 48, wave: a => 1 + .05 * Math.sin(a * 5 + q) }), "regolith", null, { p: [r(-.3, .3), 0, q % 2 ? 1.22 : -.45], s: [1, 1, .8], paint: p => W.blend(0x55507e, 0xc9c6e0, W.smooth(.03, .12, Math.hypot(p[0], p[2]))) }); for (const [x, z] of [[-.22, .43], [.05, .57]]) { const f = new T.Group(); f.position.set(x, .012, z); f.rotation.y = -PI / 2; g.add(f); for (let k = 0; k < 5; k++) W.put(f, W.rbox(.075 - Math.abs(k - 2) * .006, .006, .014, .003, 2), "matte", 0x7f7ca4, { p: [0, 0, -.05 + k * .024], shadow: false }); } return; }
    const [c1, c2] = c.blade[i], T1 = []; for (let j = 0; j < 9; j++) T1.push([r(-W2, W2), r(-.92, .02), r(.55, 1.15)]); for (let j = 0; j < 7; j++) T1.push([r(-W2, W2), r(1.05, 1.58), r(.5, .95)]); for (let j = 0; j < 9; j++) T1.push([-W2 + (j + .5) * W2 * 2 / 9 + r(-.03, .03), 1.63, r(.45, .7), -.02]); C.grass(g, T1, { n: 17, seed: q + 2, c1, c2 });
    if (farm) { const V = [], E = []; for (let j = 0; j < 26; j++) { const x = -W2 + (j % 13 + .5) * W2 * 2 / 13 + r(-.02, .02), z = -.62 - (j > 12 ? .14 : 0) + r(-.03, .03), h = r(.3, .4), a = r(-.14, .14), b2 = r(-.12, .12); V.push({ p: [x, 0, z], r: [b2, 0, -a], s: [1, h, 1] }); E.push({ p: [x + Math.sin(a) * h, h * .98, z + Math.sin(b2) * h], r: [b2 * 2, r(0, 3), -a * 2], s: r(.85, 1.15), c: W.blend(c1, c2, r(.2, .9)) }); } W.many(g, once("stalk", () => W.tube([[0, 0, 0], [0, 1, 0]], .006, { straight: true, rad: 5 })), "stalk", c2, V); W.many(g, once("ear", () => W.lathe([[0, -.01], [.017, .02, .01], [.022, .06, .02], [.014, .12, .02], [0, .15]], { seg: 14, wave: (a, y) => 1 + .3 * Math.sin(a * 4 + Math.round(y * 60) * 1.6) })), "straw", null, E); }
    if (q % 2 === 0) { const cs = night ? [0xb9b4f0, 0xd48ac0] : [0xffffff, 0xff7eb6, 0xffd23d]; for (const [x, z, s] of [[-.32, 1.3, .055], [.2, 1.46, .045], [-.05, -.25, .05]]) { const h = r(.12, .19); W.put(g, W.tube([[x, 0, z], [x + .012, h * .5, z], [x, h, z + .01]], .0055, { rad: 6, seg: 8 }), "grass", c1); C.flower(g, [x, h, z + .01], [r(-.3, .3), .7, .9], s, cs[(q / 2 + Math.round(z)) % cs.length | 0], { n: 7 }); } }
    if (q % 3 === 1 && !farm) { /* a mushroom, or two */ for (const [x, z, k] of [[.34, 1.32, 1], [.42, 1.4, .65]]) { W.put(g, W.lathe([[0, 0], [.022, 0, .006], [.016, .05, .02], [.014, .075], [0, .075]].map(p => [p[0] * k, p[1] * k, (p[2] || 0) * k]), { seg: 24 }), "satin", 0xfff2dc, { p: [x, 0, z] }); W.put(g, W.lathe([[0, .066], [.05, .062, .008], [.052, .078, .02], [.03, .112, .03], [0, .12]].map(p => [p[0] * k, p[1] * k, (p[2] || 0) * k]), { seg: 32 }), "enamel", night ? 0xb8486a : 0xf0403c, { p: [x, 0, z] }); W.many(g, W.sphere(10, 6), "satin", 0xffffff, [[.5, .7], [2.4, .62], [4, .75], [5.3, .5], [1.5, .3]].map(([a, l]) => ({ p: [x + Math.sin(a) * l * .046 * k, (.115 - l * l * .036) * k, z + Math.cos(a) * l * .046 * k], s: [.009 * k, .005 * k, .009 * k] }))); } }
    if (night && q % 2) W.many(g, W.sphere(10, 8), W.light(0xe9ff8a, 2), null, [[-.2, .3, 1.2], [.3, .42, -.3], [0, .55, .9]].map(p => ({ p, s: .013 })), { shadow: false });
  }

  function world(id) {
    const c = P[id], moon = id === "luna", farm = id === "granja", days = ["Día", "Tarde", "Noche"];
    return {
      kind: "scene",
      build(W, o) {
        const r = W.rig(), i = Math.max(0, days.indexOf(o.stage || (moon ? "Noche" : "Día"))), b = r.add("set", r.body, [0, 0, 0]), night = i === 2; r.luz = LUZ[i]; sky(b, i, moon); star(r, b, i, moon);
        /* The clouds: the same three shapes, with the colours of the hour. */
        if (!moon) for (let q = 0; q < 3; q++) { const g = r.add("cloud" + q, b, [0, 2.3 + [.4, 0, .62][q], -1.5]), hi = [0xffffff, 0xfff0dc, 0x9a9ae0][i], lo = [0xb9cdec, 0xe88f8a, 0x4a4690][i]; W.put(g, puff(q), "cloud", 0xffffff, { s: [.92, .8, .74][q], paint: (p, n) => { const t = W.smooth(-.26, .3, p[1]); return W.blend(lo, hi, t); } }); }
        /* The far hills: mountains with snow, fields in stripes or the ranges of the moon. */
        const strip = (z, y, h, col, d) => W.put(b, W.rbox(7.36, h, d, .02, 2), moon ? "regolith" : "satin", col, { p: [0, y, z] }); strip(-1.72, .1, 1.3, c.far[i], .16);
        for (let q = 0; q < FAR; q++) {
          const g = r.add("far" + q, b, [0, .5, -1.62]), lo = W.lin(c.far[i]), snow = W.lin([0xffffff, 0xffe6d8, 0xb4b0f0][i]); hill(g, [-.32, -.05, 0], [1.36, moon ? .8 : farm ? .72 : 1.08, .24], moon ? "regolith" : farm ? "grass" : "rock", q + 1, p => { if (farm) { const s = .5 + .5 * Math.sin((p[0] * 1.5 + p[1] * 2.6) * 22); return lo.map((v, j) => v * (.78 + .3 * s) * (.9 + .15 * p[1])); } const s = moon ? 0 : W.smooth(.6, .7, p[1] + .16 * W.noise(p[0] * 7, p[1] * 5, q)); return lo.map((v, j) => W.mix(v * (.75 + .35 * p[1]), snow[j], s)); }, farm ? .05 : .22); hill(g, [.76, -.05, .05], [.95, moon ? .5 : .56, .22], moon ? "regolith" : "grass", q + 5, p => lo.map(v => v * (.7 + .3 * p[1]) * (farm ? .8 + .3 * (.5 + .5 * Math.sin(p[0] * 40)) : 1)), .12);
          if (!moon) { const R = W.rng(q + 21), L = [], t1 = W.blend(c.far[i], [0x2f7a4a, 0x7a4a3a, 0x1c2a5a][i], .55), t2 = W.blend(c.far[i], [0x7fc46a, 0xf0b070, 0x5a6ab0][i], .5); for (let j = 0; j < 60; j++) { const x = R(-.15, 1.6), u = (x - .76) / .95, h = .54 * Math.sqrt(Math.max(0, 1 - u * u)); if (h < .05) continue; const y = R(.02, h * .96); L.push({ p: [x, y - .05, .05 + .22 * Math.sqrt(Math.max(0, 1 - u * u - Math.pow(y / .56, 2)))], s: [R(.035, .055), R(.05, .09), .04], c: W.mix(0, 1, R()) > .5 ? t1 : t2 }); } W.many(g, W.sphere(10, 8), "floret", null, L.map(e => ({ ...e, c: e.c }))); } else { const R = W.rng(q + 3), L = []; for (let j = 0; j < 12; j++) L.push([R(-1.2, 1.4), R(.22, .3), R(.03, .07), R(-.05, .1)]); C.pebbles(g, L, 0x6a6698, { c2: 0xb0acd6, vary: .5, seed: q }); }
        }
        /* The near hills, each with what grows on it. */
        strip(-1.18, .0, .62, W.blend(c.near[i], c.deep[i], .15), .5);
        for (let q = 0; q < NEAR; q++) {
          const g = r.add("near" + q, b, [0, .2, -1.08]), lo = W.lin(c.near[i]); hill(g, [0, 0, 0], [1.25, .44, .42], moon ? "regolith" : "grass", q + 2, p => lo.map(v => v * (.55 + .5 * p[1])), .07); if (!moon) { const R = W.rng(q + 31), L = [], [c1, c2] = c.blade[i]; for (let j = 0; j < 520; j++) { const a = R(-1.45, 1.45), e = R(.05, 1), x = Math.sin(a) * .96, y = Math.cos(a) * Math.sin(e * PI / 2), z = Math.cos(a) * Math.cos(e * PI / 2); L.push({ p: [x * 1.24, y * .435 - .005, z * .42], r: [R(-.1, .5), R(-.6, .6), -x * .6 + R(-.25, .25)], s: [1.1, R(.6, 1.1), 1.1], c: W.blend(c1, c2, R()) }); } W.many(g, W.blade(.095, .009, .03, 3), "grass", null, L, { shadow: false }); }
          const t = r.sway(r.add("grow" + q, g, [q % 2 ? -.2 : .15, .41, .1]), { amp: moon || farm ? 0 : .025, speed: 1.6 }); if (moon) q === 1 ? craft(t) : dish(t, q); else if (farm) q % 2 ? silo(t, i) : barn(t, i); else tree(t, i, q);
        }
        soil(b, c, i, id); for (let q = 0; q < FLOOR; q++) floor(r.add("floor" + q, b, [0, 0, 0]), c, i, id, q);
        r.anchor("eyes", b, [0, 1.5, 1.5]); return r;
      },
      /* Everything is where ``lap`` says: at rest it goes round very slowly, so that the sky is alive. */
      idle(a, t) { lay(a, moon, t * .004, 1); a("sun", "y", .03 * Math.sin(t * 1.1)); a("rays", "rz", t * .12); },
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
    const T0 = k * LAP, step = LAP / 3, c = r.cast, defs = m3d.defs.chispa; let near = null;
    c.foes.forEach(f => { const u = ((T0 - f.i * step) / step), x = X * (1 - 2 * u), e = clamp((X - Math.abs(x)) / .6, 0, 1); f.box.visible = u >= 0 && u < 1 && e > .02; if (!f.box.visible) { if (f.live) { f.live = false; f.m.now = null; f.m.tick(0); } return; } f.live = true; f.box.position.x = x; f.box.scale.setScalar(Math.max(.01, e * f.size)); f.m.now = f.move ? { n: f.move, q: m3d.defs[f.id].moves[f.move], at: 0 } : null; f.m.tick(T0); near = f; });
    /* The jump: it starts before the obstacle arrives, so that Chispa is at the top when it passes below. */
    const pass = (1 - c.x / X) / 2 * step, D = 1.36, s = (T0 % step) - (pass - D * .53), h = s >= 0 && s < D ? up((s / D - .2) / .65) : 0;
    c.hero.now = s >= 0 && s < D ? { n: "jump", q: m3d.MOVES.jump, at: T0 - s / D } : { n: "corre", q: defs.moves.corre, at: 0 }; c.hero.tick(T0); c.hold.position.y = h * (id === "luna" ? 1.35 : 1.15);
    /* A bolt high up, over each obstacle: Chispa takes it at the top. */
    c.bolts.forEach((b, i) => { const u = (T0 - i * step) / step, x = X * (1 - 2 * u), got = x < c.x + .12, e = clamp((X - Math.abs(x)) / .6, 0, 1), g = got ? clamp((c.x + .12 - x) / .5, 0, 1) : 0; b.box.visible = u >= 0 && u < 1 && g < .98 && e > .02; b.m.tick(T0); b.m.root.rotation.y = T0 * 2; if (b.box.visible) { b.box.position.set(got ? c.x + .12 : x, (id === "luna" ? 2.75 : 2.6) + g * .5, .5); b.box.scale.setScalar(.5 * e * (1 - g)); } });
  }
  function hire(r, id) {
    const stage = new T.Group(), x = -1.45, hero = m3d.make("chispa"), hold = new T.Group(); r.joints.set.add(stage); hold.add(hero.root); hold.position.set(x, 0, .5); hold.rotation.y = .95; stage.add(hold);
    const foes = CAST[id].filter(f => m3d.defs[f[0]]).map(([n, i, size, turn, o]) => { const box = new T.Group(), m = m3d.make(n, o || {}); m.root.rotation.y = 0; box.rotation.y = turn; box.position.z = .5; box.add(m.root); stage.add(box); return { id: n, i, size, box, m, move: { coche: "corre", gallina: "corre", paca: "rueda" }[n] }; });
    const bolts = m3d.defs.rayo ? [0, 1, 2].map(() => { const box = new T.Group(), m = m3d.make("rayo"); box.add(m.root); stage.add(box); return { box, m }; }) : []; return { stage, x, hero, hold, foes, bolts };
  }
  W.define("mundo-campo", { name: "Mundo 1: el campo", today: "../3d/models/juego/hoy/mundo-campo-{stage}.svg", stages: ["Día", "Tarde", "Noche"], ...world("campo") });
  W.define("mundo-granja", { name: "Mundo 2: la granja", today: "../3d/models/juego/hoy/mundo-granja-{stage}.svg", stages: ["Día", "Tarde", "Noche"], ...world("granja") });
  /* On the moon it is always night, as in the game. */
  W.define("mundo-luna", { name: "Mundo 3: la luna", today: "../3d/models/juego/hoy/mundo-luna-{stage}.svg", stages: ["Noche"], ...world("luna") });
})();
