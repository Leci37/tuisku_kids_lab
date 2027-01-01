/* What is alive in the Laboratorio: eyes, hands, the ghost and the child. Each body is one sculpted skin, not balls stuck
   together. Only who has eyes in nature, or is a character, has them here: things do not. */
(function () {
  "use strict";
  if (!window.m3d || !window.m3d.taller) return;
  const K = window.m3d, T = K.T, W = K.taller, { PI, clamp, mix, ease, once, S, clay, sculpt, reach, drape, seam, put, lathe, pipe, ball, ring, rbox, plate, group, light, tiny } = W, sin = Math.sin, cos = Math.cos, abs = Math.abs;
  const INK = 0x1f1a3a;

  /* ---------- eyes: a wet ball, with its iris, its pupil and the two shines of the window ---------- */
  /* ``o``: rx, ry (half sizes), iris (a colour, or null: all pupil), white, look (joint of the pupil). */
  function eye(j, p, n, o = {}) {
    const g = new T.Group(); g.position.set(...p); g.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), new T.Vector3(...n).normalize()); j.add(g); const { rx = .07, ry = .09, deep = .4 } = o, z = Math.min(rx, ry) * deep;
    if (o.white !== undefined) { put(g, ball(36), o.white, "enamel", { s: [rx, ry, z], mat: { soft: .22 } }); if (o.lid !== undefined) o.hinge ? hinged(g, rx, ry, z, o) : lid(g, rx, ry, z, o.lid); const q = K.taller.group(g, [0, 0, z * .55]); q.userData.joint = "pupil"; (o.out || (o.out = [])).push(q); const k = o.pupil || .56, a = rx * k, b = Math.min(ry, rx * 1.12) * k; if (o.iris) put(q, ball(32), o.iris, "enamel", { s: [a, b, z * .6] }); put(q, ball(32), INK, "enamel", { p: [0, 0, z * (o.iris ? .16 : 0)], s: o.iris ? [a * .62, b * .62, z * .52] : [a, b, z * .6] }); shineOn(q, a, b, z * .6); return q; }
    put(g, ball(36), o.color || INK, "enamel", { s: [rx, ry, z] }); shineOn(g, rx, ry, z); return g;
  }
  /* The skin that covers the top of an eye, with its lashes: without it an eye stares. */
  const LID = [.5, 1.4], RIM = f => { const [a, w] = LID, s = sin(w), c = cos(w); return [s * sin(f), c * cos(a) + s * cos(f) * sin(a), -c * sin(a) + s * cos(f) * cos(a)]; };
  function lid(g, rx, ry, z, color) { const s = [rx * 1.07, ry * 1.06, z * 1.42]; put(g, once("eyelid", () => new T.SphereGeometry(1, 32, 14, 0, PI * 2, 0, LID[1]).rotateX(-LID[0])), color, "skin", { s }); const p = []; for (let i = -7; i <= 7; i++) p.push(RIM(i / 7 * 1.36).map((v, k) => v * s[k])); put(g, once("lash" + [rx, ry, z], () => pipe(p, [.002, .0065, .0075, .0075, .0065, .002].map(v => v * rx / .056), { sides: 8, seg: 30 })), 0x3a2318, "enamel"); }
  /* The same lid with a hinge: its joint turns in ``rx`` from 0, open, to SHUT, and the eye closes little by little. It turns inside a
     space where the eye is a ball: that is why it never goes into it. */
  const SHUT = 1.42;
  function hinged(g, rx, ry, z, o) { const s = [rx * 1.07, ry * 1.06, z * 1.42], j = o.hinge(K.taller.group(g, [0, 0, 0], s)); put(j, once("eyelid", () => new T.SphereGeometry(1, 32, 14, 0, PI * 2, 0, LID[1]).rotateX(-LID[0])), o.lid, "skin"); const p = []; for (let i = -7; i <= 7; i++) p.push(RIM(i / 7 * 1.36)); put(j, once("lash hinged", () => pipe(p, [.03, .1, .115, .115, .1, .03], { sides: 8, seg: 30 })), 0x3a2318, "enamel"); return j; }
  function shineOn(g, a, b, z) { const at = (x, y) => [x * a, y * b, z * Math.sqrt(Math.max(0, 1 - x * x - y * y)) + z * .02]; put(g, ball(16), 0xffffff, light(0xffffff, 1.25), { p: at(-.32, .38), s: [a * .27, b * .24, z * .1], cast: false }); put(g, ball(12), 0xffffff, light(0xffffff, .85), { p: at(.34, -.36), s: [a * .13, b * .11, z * .08], cast: false }); }
  /* A cheek: colour that fades into the skin, laid on it. */
  const blushMat = () => once("blush", () => { const t = W.picture(128, 128, x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(.45, "rgba(255,255,255,.72)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }); return t; });
  const blush = color => once("blush " + color, () => { const m = new T.MeshStandardMaterial({ color: W.lin(color), map: blushMat(), transparent: true, depthWrite: false, roughness: .55, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }); m.userData.clear = true; W.CLEAR.push(m); return m; });
  const cheek = (j, d, x, y, w, h, color, from = 1) => put(j, drape(d, 14, 14, (u, v) => [[x + (u - .5) * 2 * w, y + (v - .5) * 2 * h, from], [0, 0, -1]], .003), 0xffffff, blush(color), { order: 1 });
  /* A smile, a closed eye, an eyebrow: a thread that follows the skin. ``bend`` > 0 opens upwards. */
  function curve(j, d, x, y, w, bend, r, color, o = {}) { const p = []; for (let i = -6; i <= 6; i++) { const k = i / 6; p.push([x + w * k, y + bend * k * k + (o.tilt || 0) * k, o.from || 1]); } return put(j, seam(d, p, [0, 0, -1], o.rad || [r * .55, r, r, r * .55], { lift: o.lift === undefined ? r * .2 : o.lift, n: 28 }), color, o.mat || "gloss"); }
  /* An open mouth: the rim, the dark inside that goes in, the tongue and, if asked, the teeth. */
  function mouth(j, d, x, y, w, h, o = {}) {
    const from = o.from || 1, at = (u, v) => { const a = u * PI * 2, k = o.shape ? o.shape(cos(a), sin(a)) : [cos(a), sin(a)]; return [[x + k[0] * w * v, y + k[1] * h * v, from], [0, 0, -1]]; };
    put(j, once("mouth " + [x, y, w, h, o.key, d.key], () => { const P = [], N = [], C = [], I = [], n = 40, rows = [1, .86, .66, .4, 0], A = W.lin(o.edge || 0x6d1230), B = W.lin(o.deep || 0x2c0716); rows.forEach((v, q) => { for (let i = 0; i <= n; i++) { const e = reach(d, ...at(i / n, v), .0055), k = clamp(.42 + .75 * v * sin(i / n * PI * 2)); P.push(...e.p); N.push(0, 0, 1); C.push(mix(A.r, B.r, k), mix(A.g, B.g, k), mix(A.b, B.b, k)); if (q && i) { const a = (q - 1) * (n + 1) + i - 1; I.push(a, a + 1, a + n + 2, a, a + n + 2, a + n + 1); } } }); const g = W.geo(P, null, I.map((v, i) => I[i - i % 3 + (2 - i % 3)]), C); return g; }), null, "gloss", { mat: { side: T.DoubleSide } });
    const rim = []; for (let i = 0; i < 40; i++) { const [p, dir] = at(i / 40, 1); rim.push(reach(d, p, dir, .001).p); } put(j, pipe(rim, o.lip || .008, { closed: true, sides: 8, seg: 80 }), o.rim || o.edge || 0x6d1230, "vinyl");
    if (o.tongue !== false) { const q = reach(d, [x, y - h * .5, from], [0, 0, -1]); put(j, ball(28), o.tongue || 0xff6f8f, "epoxy", { p: [q.p[0], q.p[1], q.p[2] - .006], s: [w * .62, h * .42, .02] }); }
    if (o.teeth) { const top = o.shape ? o.shape(0, 1)[1] : 1, c = o.shape ? top - .2 : .74, half = o.shape ? .74 : Math.sqrt(1 - c * c) * .84, q = reach(d, [x, y + h * c, from], [0, 0, -1]); put(j, rbox(w * 2 * half, h * .27, .02, .009, 3), 0xffffff, "enamel", { p: [q.p[0], q.p[1], q.p[2] + .001], r: [-.1, 0, 0], mat: { soft: .2 } }); }
  }

  /* ---------- a hand, its palm towards -z; ``out``: how many fingers are up, the others stay folded ---------- */
  function hand(g, color, out = [1, 1, 1, 1], thumb = 1, mat = "vinyl", o = {}) {
    const key = "hand " + [out, thumb, o.cuff, o.tuck, o.cell, o.straight, o.stub];
    put(g, sculpt(key, () => [
      { f: S.box([0, -.005, 0], [.105, .105, .046], .045) }, { f: S.oval([.05 * thumb, -.05, -.02], [.075, .085, .05]), k: .04 },
      ...out.map((up, i) => { const x = -.085 + i * .0567, h = o.straight ? .215 : [.155, .19, .182, .13][i], t = o.straight ? 0 : (i - 1.5) * .07; return up ? { f: S.path([[x, .08, 0], [x + t * .5, .08 + h * .55, .008], [x + t, .08 + h, -.004]], [.031, .03, .025]), k: .014 } : { f: S.path([[x, .085, .01], [x, .13, .035], [x, .095, .075], [x, .045, .07]], [.031, .033, .032, .028]), k: .012 }; }),
      { f: S.path(o.tuck ? [[.09 * thumb, -.03, .02], [.075 * thumb, .035, .075], [-.01 * thumb, .055, .1]] : [[.09 * thumb, -.03, 0], [.15 * thumb, .03, .012], [.185 * thumb, .095, .006]], [.042, .037, .029]), k: .03 },
      ...(o.cuff ? [{ f: S.drum([0, -.135, 0], .088, .035, 1, .02), k: .02 }] : o.stub ? [{ f: S.oval([0, -.075, 0], [.095, .085, .06]), k: .04 }] : [{ f: S.limb([0, -.08, 0], [0, -.16, 0], .06, .055), k: .04 }])
    ], [-.26, -.22, -.09, .26, .32, .15], o.cell || .0095, (x, y, z, n, c) => { const k = clamp((y + .15) * 2.6); return [c[0] * mix(.93, 1.02, k), c[1] * mix(.86, 1.02, k), c[2] * mix(.8, 1.02, k)]; }), color, mat);
  }

  /* ---------- the ghost: 1 = its height ---------- */
  /* A sheet: a dome that falls in folds and ends in soft points, as in the drawing; it is hollow and it has a hem. */
  const DOWN = [[.392, 0], [.385, .1], [.374, .2], [.365, .36], [.36, .5], [.36, .58]], WIDE = y => { if (y >= .58) return .36 * Math.sqrt(Math.max(0, 1 - ((y - .58) / .42) ** 2)); for (let i = 1; i < DOWN.length; i++) if (y <= DOWN[i][1]) return mix(DOWN[i - 1][0], DOWN[i][0], (y - DOWN[i - 1][1]) / (DOWN[i][1] - DOWN[i - 1][1])); return .36; };
  /* How the cloth waves at each angle, 0 at the shoulders and full at the hem; the face keeps smooth. */
  const TIPS = 8, fold = (a, y) => { const k = clamp((.56 - y) / .56) ** 1.4, f = a => cos(a * TIPS) * .5 + sin(a * 3 + 1.3) * .16; return k * .05 * f(a); }, hemY = a => .02 + .1 * Math.pow(abs(sin(a * TIPS / 2)), 1.25);
  function sheet(seg = 128, rows = 44) {
    return once("sheet" + seg + rows, () => {
      const P = [], N = [], C = [], I = [], top = W.lin(0xffffff), mid = W.lin(0xf3effe), low = W.lin(0xb9a8ee), inn = W.lin(0x5b4aa8), at = (a, k, r) => { const y0 = hemY(a), y = 1 - (1 - y0) * k, R = (WIDE(y) + fold(a, y)) * r; return [R * sin(a), y, R * cos(a)]; };
      const row = (k, r, inside) => { for (let i = 0; i <= seg; i++) { const a = i / seg * PI * 2, p = at(a, k, r), e = .012, u = at(a + e, k, r), v = at(a - e, k, r), w = at(a, Math.min(1, k + e), r), x = at(a, Math.max(0, k - e), r), du = [u[0] - v[0], u[1] - v[1], u[2] - v[2]], dv = [w[0] - x[0], w[1] - x[1], w[2] - x[2]]; let n = [dv[1] * du[2] - dv[2] * du[1], dv[2] * du[0] - dv[0] * du[2], dv[0] * du[1] - dv[1] * du[0]]; const l = Math.hypot(...n); if (l < 1e-7) n = [0, 1, 0]; else n = n.map(q => q / l * (inside ? -1 : 1)); P.push(...p); N.push(...n); const y = p[1], c = inside ? inn.clone().lerp(low, clamp(1 - y * 2.4) * .7) : y > .5 ? mid.clone().lerp(top, clamp((y - .5) * 2.4)) : low.clone().lerp(mid, clamp(y * 2.1)); if (!inside) c.multiplyScalar(1 + fold(a, y) * 2.4); C.push(c.r, c.g, c.b); } };
      const list = []; const D0 = Math.round(rows * .46); for (let i = 0; i <= rows; i++) list.push([i <= D0 ? .42 * (1 - cos(i / D0 * PI / 2)) / .93 : mix(.42 / .93, 1, (i - D0) / (rows - D0)), 1, false]); for (const r of [.985, .965]) list.push([1, r, r < .97]); for (const k of [.9, .7, .45]) list.push([k, .95, true]); list.forEach(q => row(...q)); const w = seg + 1; for (let j = 1; j < list.length; j++) for (let i = 1; i <= seg; i++) { const D = j * w + i, E = D - 1, B = D - w, A = B - 1; I.push(A, E, D, A, D, B); } return W.geo(P, N, I, C);
    });
  }
  /* The skin of the front, to lay the face on it. */
  const front = Object.assign((x, y, z) => { const a = Math.atan2(x, z); return (Math.hypot(x, z) - WIDE(clamp(y, 0, 1)) - fold(a, y)) * .8; }, { key: "ghost" });
  const MOODS = { Asombro: ["open", "oh"], Susto: ["wide", "boo"], Risa: ["laugh", "grin"], Mimos: ["laugh", "smile"], Sueño: ["shut", "small"], Mareo: ["dizzy", "oh"] }, SAME = { happy: "Asombro", celebrate: "Risa", eating: "Risa", asleep: "Sueño", tired: "Sueño", hungry: "Asombro", dizzy: "Mareo", cuddle: "Mimos" };
  const ARM = () => sculpt("ghost arm", () => [{ f: S.path([[0, .05, 0], [0, -.06, .012], [0, -.17, .03]], [.075, .072, .056]) }, { f: S.limb([-.035, -.1, .045], [-.045, -.14, .06], .022, .018), k: .03 }], [-.1, -.26, -.1, .1, .14, .13], .011, (x, y) => { const k = clamp((y + .22) * 3.2), a = W.lin(0xcabdf3), b = W.lin(0xfbf9ff); return a.lerp(b, k); });
  /* ``o``: seg, anchors, moods. The parts of the face that change are apart, and only one of each kind is seen. */
  function ghost(r, g, o = {}) {
    put(g, sheet(o.seg || 144, o.rows || 44), null, "ghost", { mat: { side: T.DoubleSide } });
    for (const [s, d] of [["L", 1], ["R", -1]]) { const j = r.add("arm" + s, g, [.335 * d, .5, .07]); j.rotation.z = .5 * d; put(j, ARM(), null, "ghost", { s: [d, 1, 1] }); if (o.anchors) r.anchor("hand" + s, j, [0, -.2, 0]); }
    const face = r.add("mask", g, [0, 0, 0]), eyes = {}, mouths = {}, X = .118, Y = .665, set = (list, kind, n, make) => { const j = list[n] = r.add(kind + "-" + n, face, [0, 0, 0]); make(j); };
    const oval = (j, k) => { for (const x of [-X, X]) { const q = reach(front, [x, Y, 1], [0, 0, -1]); eye(j, q.p, [q.n[0], q.n[1] * .4, q.n[2]], { rx: .058 * k, ry: .086 * k, deep: .42 }); } }, E = (n, f) => set(eyes, "eyes", n, f), M = (n, f) => set(mouths, "mouth", n, f);
    E("open", j => oval(j, 1)); E("wide", j => oval(j, 1.28)); E("laugh", j => { for (const x of [-X, X]) curve(j, front, x, Y + .04, .062, -.06, .0145, INK, { mat: "enamel" }); }); E("shut", j => { for (const x of [-X, X]) curve(j, front, x, Y - .03, .062, .042, .0135, INK, { mat: "enamel" }); });
    E("dizzy", j => { for (const x of [-X, X]) { const p = []; for (let i = 0; i <= 34; i++) { const q = i / 34 * PI * 4.4, l = .008 + .066 * i / 34; p.push([x + cos(q) * l, Y + sin(q) * l * 1.15, 1]); } put(j, seam(front, p, [0, 0, -1], [.006, .011, .011, .007], { n: 80, lift: .003 }), INK, "enamel"); } });
    M("oh", j => mouth(j, front, 0, .455, .058, .078)); M("boo", j => mouth(j, front, 0, .44, .1, .125)); M("smile", j => curve(j, front, 0, .43, .078, .05, .0135, INK, { mat: "enamel" })); M("grin", j => mouth(j, front, 0, .47, .1, .085, { key: "grin", shape: (x, y) => [x, y > 0 ? y * .18 : y], teeth: false })); M("small", j => mouth(j, front, 0, .46, .026, .028, { tongue: false }));
    for (const x of [-.225, .225]) cheek(face, front, x, .548, .062, .042, 0xff7fc0);
    const f = { node: face, eyes: [], moods: o.moods === false ? [] : Object.keys(MOODS), mood: "", open: eyes.open, set(m) { const q = MOODS[SAME[m] || m] || MOODS.Asombro; f.mood = m; for (const n in eyes) eyes[n].visible = n === q[0]; for (const n in mouths) mouths[n].visible = n === q[1]; } }; f.set("happy"); return f;
  }
  /* 0 with the eye open, 1 shut: it closes and opens in a sixth of a second, not from one picture to the next. */
  const wink = (t, every) => { const q = (t + .7) % every / .17; return q < 1 ? sin(q * PI) : 0; };
  const blink = (f, t, y = .665) => { const shut = 1 - .92 * wink(t, 4.3); f.open.scale.y = shut; f.open.position.y = y * (1 - shut); };
  /* A small one, in one piece, for the radar, the photo and the cup. */
  function little(g, p, s, o = {}) { const q = group(g, p, s); put(q, sheet(o.seg || 64, o.rows || 28), o.tint || null, "ghost", { mat: { side: T.DoubleSide } }); for (const x of [-.118, .118]) { const e = reach(front, [x, .66, 1], [0, 0, -1]); eye(q, e.p, e.n, { rx: .058, ry: .084 }); } const m = reach(front, [0, .46, 1], [0, 0, -1]); put(q, ball(20), 0x4a0f2c, "enamel", { p: m.p, s: [.05, .066, .014] }); for (const x of [-.225, .225]) cheek(q, front, x, .548, .06, .04, 0xff7fc0); if (o.arms !== false) for (const d of [-1, 1]) put(q, ARM(), o.tint || null, "ghost", { p: [.335 * d, .5, .07], r: [0, 0, (o.up || .8) * d], s: [d, 1, 1] }); return q; }

  K.figuras = { arm: ARM, INK, eye, SHUT, cheek, curve, mouth, hand, ghost, little, blink, wink, sheet, front, WIDE, MOODS, SAME };
})();
