/* What the scenes stand on and what is around them: paving stones, planks, trees with their leaves, grass, little houses,
   clouds. Everything comes out of ``hash``, so it is always the same. */
(function () {
  "use strict";
  if (!window.m3d || !window.m3d.taller) return;
  const K = window.m3d, T = K.T, W = K.taller, { PI, clamp, mix, ease, hash, once, lin, S, sculpt, put, lathe, pipe, ball, ring, drum, rbox, plate, thick, outline, geo, crease, group, rod, light, print, screw } = W, sin = Math.sin, cos = Math.cos;
  const box = (g, c, m, x, y, z, w, h, d, r = .012, o) => put(g, rbox(w, h, d, r, (o && o.n) || 1), c, m, { p: [x, y, z], ...o });
  const shade = (c, k) => new T.Color(c).lerp(new T.Color(k > 0 ? 0xffffff : 0x1a1530), Math.abs(k)).getHex();

  /* Paving stones over their mortar; ``y`` is the height you step on. */
  function paving(g, x, y, z, w, d, nx, nz, colors = [0xc9ccd6, 0xbfc3cf, 0xd3d5dd], h = .08) {
    box(g, 0x8f929e, "stone", x, y - h / 2 - .008, z, w, h, d, .02); const a = w / nx, b = d / nz, gap = .012; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const q = hash(i + x * 7, j + z * 5); put(g, rbox(a - gap, .05, b - gap, .012, 2), shade(colors[Math.floor(q * colors.length)], (hash(i, j, 3) - .5) * .12), "stone", { p: [x - w / 2 + (i + .5) * a, y - .025 + (q - .5) * .004, z - d / 2 + (j + .5) * b], r: [(q - .5) * .008, 0, (hash(j, i) - .5) * .008] }); }
  }
  /* A little square of street for a loose post. */
  function plinth(g, w = .92, d = .92) { put(g, plate(w, d, .08, .09, .025, { n: 3 }), 0x9a9dab, "stone", { p: [0, .04, 0], r: [-PI / 2, 0, 0] }); paving(g, 0, .118, 0, w - .06, d - .06, 3, 3, undefined, .06); }
  /* A floor of planks along z, with its joints and its nails. */
  function planks(g, x, y, z, w, d, n, colors, o = {}) {
    const a = w / n; for (let i = 0; i < n; i++) { let from = -d / 2, j = 0; const cuts = [mix(.3, .7, hash(i, 1, x))]; for (const c of [...cuts, 1]) { const to = -d / 2 + d * c, l = to - from; put(g, rbox(a - .008, o.h || .05, l - .008, .007, 2), shade(colors[Math.floor(hash(i, j, 2) * colors.length)], (hash(j, i, 7) - .5) * .16), o.mat || "plank", { p: [x - w / 2 + (i + .5) * a, y - (o.h || .05) / 2, z + (from + to) / 2] }); for (const e of [from + .05, to - .05]) for (const s of [-.28, .28]) put(g, drum(8, .1), 0x2b2450, "dark", { p: [x - w / 2 + (i + .5) * a + s * a, y - .002, z + e], s: [.008, .006, .008] }); from = to; j++; } }
  }
  /* Many small leaves (or blades) in one geometry. ``at(i)`` = {p, n, s, r, c}. */
  function scatter(key, n, shape, at) {
    return once("scatter " + key, () => { const P = [], N = [], C = [], I = [], up = new T.Vector3(0, 1, 0), q = new T.Quaternion(), v = new T.Vector3(), t = new T.Quaternion(); for (let i = 0; i < n; i++) { const e = at(i); if (!e) continue; q.setFromUnitVectors(up, v.set(...(e.d || e.n)).normalize()); t.setFromAxisAngle(up, e.r || 0); q.multiply(t); const c = lin(e.c), b = P.length / 3; shape.p.forEach((w, j) => { v.set(...w).multiplyScalar(e.s).applyQuaternion(q); P.push(v.x + e.p[0], v.y + e.p[1], v.z + e.p[2]); N.push(...e.n); const k = shape.k[j]; C.push(c.r * k, c.g * k, c.b * k); }); shape.i.forEach(w => I.push(b + w)); } return geo(P, N, I, C); });
  }
  const LEAF = { p: [[0, 0, 0], [.32, .5, .1], [0, .46, -.04], [-.32, .5, .1], [0, 1.1, .12]], k: [.62, .95, .8, .95, 1.12], i: [0, 1, 2, 0, 2, 3, 2, 1, 4, 2, 4, 3] }, BLADE = { p: [[-.09, 0, 0], [.09, 0, 0], [.05, .55, .06], [-.05, .55, .06], [0, 1, .2]], k: [.5, .5, .9, .9, 1.25], i: [0, 1, 2, 0, 2, 3, 3, 2, 4] };
  const both = () => W.material("leaf", { side: T.DoubleSide });
  function leaves(g, key, balls, n, colors, size) {
    const total = balls.reduce((s, b) => s + b[3] * b[3], 0); balls.forEach((b, k) => { put(g, ball(18), shade(colors[0], -.42), "leaf", { p: b.slice(0, 3), s: b[3] * .9 }); const m = Math.round(n * b[3] * b[3] / total);
      put(g, scatter(key + k, m, LEAF, i => { const y = 1 - 2 * (i + .5) / m, r = Math.sqrt(1 - y * y), a = i * 2.39996, d = [r * cos(a), y, r * sin(a)], R = b[3] * mix(.86, 1.02, hash(i, k)), p = d.map((v, j) => b[j] + v * R); if (balls.some((e, j) => j !== k && Math.hypot(p[0] - e[0], p[1] - e[1], p[2] - e[2]) < e[3] * .86)) return null; const j = [hash(i, 1) - .5, hash(i, 2) - .35, hash(i, 3) - .5]; return { p, n: d, d: d.map((v, q) => v * .55 + j[q] * 1.5), s: size * mix(.75, 1.25, hash(i, 4)), r: hash(i, 5) * 6, c: shade(colors[Math.floor(hash(i, 6) * colors.length)], (y + .1) * .16) }; }), null, both()); });
  }
  const GREEN = [0x2f9e52, 0x3fb563, 0x57c97a, 0x7bd66c];
  /* A tree with its roots, two branches and its leaves; ``s`` its size. */
  function tree(g, x, y, z, s, key = "a", colors = GREEN) {
    const n = group(g, [x, y, z], s, [0, hash(x, z) * 6, 0]); put(n, pipe([[0, -.02, 0], [.012, .2, .01], [-.015, .45, 0], [.01, .75, .01]], [.13, .075, .062, .055, .045], { sides: 14, seg: 18 }), 0x8a5a3b, "bark"); for (let i = 0; i < 4; i++) { const a = i * 1.6 + .5; put(n, pipe([[cos(a) * .05, .1, sin(a) * .05], [cos(a) * .12, .02, sin(a) * .12], [cos(a) * .19, -.02, sin(a) * .19]], [.045, .035, .012], { sides: 8, seg: 8 }), 0x8a5a3b, "bark"); }
    for (const [a, h] of [[.4, .5], [3.4, .58]]) put(n, pipe([[0, h, 0], [cos(a) * .12, h + .12, sin(a) * .12], [cos(a) * .24, h + .3, sin(a) * .24]], [.04, .03, .02], { sides: 8, seg: 10 }), 0x7d5035, "bark");
    leaves(n, "tree" + key, [[0, 1.02, 0, .34], [.24, .86, .1, .23], [-.23, .9, -.02, .25], [.02, .84, -.2, .22], [-.02, .88, .22, .22]], 1300, colors, .085); return n;
  }
  function bush(g, x, y, z, s, key = "a", colors = GREEN, petals) { const n = group(g, [x, y, z], s); leaves(n, "bush" + key, [[0, .14, 0, .19], [.17, .11, .03, .14], [-.16, .11, .02, .15]], 460, colors, .07); if (petals) for (let i = 0; i < 7; i++) { const a = i * 2.4, r = .06 + .18 * hash(i, 8), p = [cos(a) * r * 1.3, .25 + .06 * hash(i, 9), sin(a) * r * .7 + .06]; for (let k = 0; k < 5; k++) put(n, ball(10), petals[i % petals.length], "vinyl", { p: [p[0] + cos(k * 1.257) * .021, p[1], p[2] + sin(k * 1.257) * .021], s: [.016, .009, .016] }); put(n, ball(10), 0xffd23d, "vinyl", { p: [p[0], p[1] + .006, p[2]], s: [.012, .01, .012] }); } return n; }
  /* Turf with its blades of grass. */
  function lawn(g, x, y, z, w, d, n = 900, colors = [0x5fbf4f, 0x7ad05e, 0x4aa844]) { put(g, rbox(w, .06, d, .02, 2), 0x57ad48, "grass", { p: [x, y - .03, z] }); put(g, scatter("lawn" + [x, z, w, d, n], n, BLADE, i => ({ p: [x + (hash(i, 1) - .5) * w * .97, y - .004, z + (hash(i, 2) - .5) * d * .94], n: [0, 1, 0], d: [(hash(i, 3) - .5) * .7, 1, (hash(i, 4) - .5) * .7], s: .05 + .045 * hash(i, 5), r: hash(i, 6) * 6, c: colors[Math.floor(hash(i, 7) * colors.length)] })), null, W.material("grass", { side: T.DoubleSide })); }
  function cloud(g, key, balls, color = 0xffffff) { put(g, sculpt("cloud " + key, () => balls.map(b => ({ f: S.ball(b.slice(0, 3), b[3]), k: .05 })), [-.62, -.26, -.3, .62, .42, .3], .024, (x, y) => { const k = clamp((y + .14) * 3.4), a = lin(0xc3d3ee), b = lin(0xffffff); return a.lerp(b, k); }), color, "matte"); }
  const CLOUD = [[0, 0, 0, .19], [.2, -.02, .02, .14], [-.2, -.01, 0, .15], [.08, .13, 0, .14], [-.1, .12, .02, .13], [.36, -.06, 0, .085], [-.36, -.06, 0, .09]];

  /* A small house of the back of the street: ``o``: wall, roof, door, shop (its awning), h. */
  function house(g, x, y, z, w, o) {
    const n = group(g, [x, y, z]), h = o.h || .9, d = .42, wall = o.wall, trim = 0xfff8ec, F = d / 2;
    box(n, wall, "stone", 0, h / 2, 0, w, h, d, .02); box(n, shade(wall, -.25), "stone", 0, .05, 0, w + .02, .1, d + .02, .012); box(n, trim, "matte", 0, h - .02, 0, w + .05, .04, d + .05, .012);
    /* The roof: rows of curved tiles over two slopes. */
    const rise = .26, L = Math.hypot(F + .06, rise), a = Math.atan2(rise, F + .06), tile = once("tile", () => lathe([[.03, 0], [.035, 0], [.031, .1], [.026, .1]], 8, { arc: PI, from: -PI / 2 })), m = Math.round((w + .1) / .062); for (const s of [1, -1]) { const q = group(n, [0, h + rise, 0], 1, [s > 0 ? 0 : 0, s > 0 ? 0 : PI, 0]), e = group(q, [0, 0, 0], 1, [a, 0, 0]); box(e, shade(o.roof, -.3), "matte", 0, -.012, L / 2, w + .1, .02, L, .006); for (let r = 0; r < 4; r++) for (let i = 0; i < m; i++) put(e, tile, shade(o.roof, (hash(i, r, s) - .5) * .25), "matte", { p: [-(w + .1) / 2 + (i + .5) * (w + .1) / m, .004 + (3 - r) * .001, L * (r + 1) / 4 + .005], r: [-PI / 2, 0, 0] }); }
    put(n, once("ridge" + w, () => pipe([[-(w + .12) / 2, 0, 0], [(w + .12) / 2, 0, 0]], .032, { sides: 12, seg: 2 })), shade(o.roof, .08), "matte", { p: [0, h + rise + .012, 0] }); for (const s of [-1, 1]) put(n, thick(outline([[-F - .02, 0], [F + .02, 0], [0, rise - .01]]), .03, .004, { n: 1 }), wall, "stone", { p: [s * (w / 2 - .02), h, 0], r: [0, PI / 2, 0] });
    if (o.chimney) { box(n, 0xb5654a, "stone", w * .28, h + .3, -.05, .12, .3, .12, .01); box(n, trim, "stone", w * .28, h + .46, -.05, .15, .035, .15, .01); put(n, lathe([[.035, 0], [.035, .06], [.028, .06], [.028, 0]], 14), 0x9a4f38, "matte", { p: [w * .28, h + .47, -.05] }); }
    const pane = (u, v, a, b) => { box(n, trim, "gloss", u, v, F + .008, a + .05, b + .05, .035, .01); box(n, 0x2c4a6e, "enamel", u, v, F + .018, a, b, .03, .005); print(n, a, b, [u, v, F + .0335], q => { const c = q.createLinearGradient(-a / 2, b / 2, a / 2, -b / 2); c.addColorStop(0, "rgba(190,225,255,.95)"); c.addColorStop(.42, "rgba(120,175,225,.55)"); c.addColorStop(.43, "rgba(60,100,150,.2)"); c.addColorStop(1, "rgba(255,220,150,.5)"); q.fillStyle = c; q.fillRect(-a / 2, -b / 2, a, b); }, { px: 64, key: "pane" + [a, b], rough: .1 }); box(n, trim, "gloss", u, v, F + .034, .016, b, .012, .004, { n: 1 }); box(n, trim, "gloss", u, v, F + .034, a, .016, .012, .004, { n: 1 }); box(n, trim, "stone", u, v - b / 2 - .035, F + .03, a + .1, .025, .07, .008); };
    const rows = o.rows || 1; for (let r = 0; r < rows; r++) for (const s of [-1, 1]) { const v = h - .22 - r * .36; pane(s * w * .25, v, .17, .2); if (o.flowers) { box(n, 0xb5654a, "matte", s * w * .25, v - .13, F + .06, .22, .05, .06, .012); for (let i = 0; i < 6; i++) { put(n, ball(8), [0xff5a7a, 0xffc83d, 0xff8ad0][i % 3], "vinyl", { p: [s * w * .25 - .085 + i * .034, v - .09 + .012 * (i % 2), F + .065], s: .019 }); put(n, ball(8), 0x3fa357, "leaf", { p: [s * w * .25 - .07 + i * .03, v - .105, F + .062], s: .018 }); } } }
    const dx = o.shop ? w * .3 : 0; box(n, trim, "gloss", dx, .2, F + .008, .24, .4, .035, .012); box(n, o.door, "wood", dx, .195, F + .02, .19, .36, .035, .008); for (const v of [.28, .12]) box(n, shade(o.door, -.2), "wood", dx, v, F + .036, .12, .1, .012, .005); put(n, ball(12), 0xffd070, "gold", { p: [dx + .07, .2, F + .05], s: .013 }); box(n, 0xa9adb8, "stone", dx, .015, F + .06, .3, .03, .12, .008);
    if (o.shop) { const c = -w * .16, sw = w * .52; pane(c, .24, sw - .06, .24); const k = 8; for (let i = 0; i < k; i++) put(n, once("awning" + sw, () => { const q = thick(outline([[0, 0], [.2, -.1], [.2, -.145, .02], [.185, -.145, .01], [.185, -.108], [0, -.014]]), sw / k - .001, .001, { n: 1 }); return q; }), i % 2 ? 0xffffff : o.shop, "cloth", { p: [c - sw / 2 + (i + .5) * sw / k, .5, F], r: [0, -PI / 2, 0] }); }
    return n;
  }
  /* The moon and the stars of the night, with the shape of today's cover. */
  const crescent = () => once("crescent", () => { const S = W.S; return W.sculpt("crescent", () => [{ f: S.oval([0, 0, 0], [.29, .29, .1]) }, { f: S.oval([.155, .06, 0], [.235, .235, .4]), k: .014, cut: true }], [-.32, -.32, -.13, .32, .32, .13], .0125); });
  const spark = R => once("spark" + R, () => { const n = 48, rows = [1, .8, .5, .2, 0], P = [], I = [], far = a => R * 1.45 * Math.pow(Math.pow(Math.abs(cos(a)), .56) + Math.pow(Math.abs(sin(a)), .56), -1 / .56); for (const side of [1, -1]) { const from = P.length / 3; rows.forEach((k, j) => { for (let i = 0; i <= n; i++) { const a = i / n * PI * 2, l = far(a) * k; P.push(l * cos(a), l * sin(a), side * R * .34 * (1 - Math.pow(k, .8))); if (j && i) { const D = from + j * (n + 1) + i, C = D - 1, B = D - n - 1, A = B - 1; side > 0 ? I.push(A, B, D, A, D, C) : I.push(A, D, B, A, C, D); } } }); } return W.geo(P, null, I); });

  K.escena = { box, shade, paving, plinth, planks, scatter, leaves, tree, bush, lawn, cloud, CLOUD, house, crescent, spark, GREEN, LEAF, BLADE };
})();
