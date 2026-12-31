/* The real pieces of the Laboratorio, with the detail of the real ones: the NodeMCU, the LEDs, the resistors, the buzzer,
   the distance sensor, the microphone, the cables and the breadboard. Everything is measured in holes of the breadboard
   (2.54 mm = 1), so that a leg falls in its hole and a cable in its pin. ``circuito.js`` wires them. */
(function () {
  "use strict";
  if (!window.m3d || !window.m3d.taller) return;
  const K = window.m3d, T = K.T, W = K.taller, { PI, clamp, mix, hash, once, rbox, plate, lathe, pipe, ring, drum, ball, put, print, group, rod, material, glass, light } = W, sin = Math.sin, cos = Math.cos;
  const RED = 0xff3b3b, YELLOW = 0xffb91a, GREEN = 0x17c86a, INK = 0x23214a, STEEL = 0xd9dde4, TIN = 0xc4c8d0, GOLD = 0xe9b84a, BLACK = 0x15161c, PIN = 0xffd23a;
  const box = (g, c, m, x, y, z, w, h, d, r = .05, o) => put(g, rbox(w, h, d, r, (o && o.n) || 2), c, m, { p: [x, y, z], ...o }), FACE = [PI / 2, 0, 0];

  /* ---------- a printed board: its varnish, its tracks under it and its white letters ---------- */
  /* ``paint(p)`` draws at once the colour and the relief: tracks stand out a little, as in a real one. */
  function board(key, w, h, mask, paint, px = 1024) {
    return once("board " + key, () => {
      const py = Math.round(px * h / w), pair = [0, 1].map(() => { const c = W.canvas(px, py, () => 0); return c; }), X = pair.map(c => (c.toDataURL ? c.getContext("2d") : null)); if (!X[0]) return {};
      X[0].fillStyle = mask; X[0].fillRect(0, 0, px, py); X[1].fillStyle = "#808080"; X[1].fillRect(0, 0, px, py); X.forEach(x => { x.scale(px / w, -px / w); x.translate(w / 2, -h / 2); x.lineJoin = x.lineCap = "round"; x.textBaseline = "middle"; });
      const both = (a, b, f) => { X[0].strokeStyle = X[0].fillStyle = a; X[1].strokeStyle = X[1].fillStyle = b; X.forEach(f); }, way = (x, pts) => { x.beginPath(); pts.forEach((q, i) => (i ? x.lineTo(...q) : x.moveTo(...q))); };
      const box2 = (x, a, b, c, d, r) => { r = Math.min(r, c / 2, d / 2); x.beginPath(); x.moveTo(a - c / 2 + r, b - d / 2); for (const [sx, sy, i] of [[1, -1, 0], [1, 1, 1], [-1, 1, 2], [-1, -1, 3]]) x.arc(a + sx * (c / 2 - r), b + sy * (d / 2 - r), r, -PI / 2 + i * PI / 2, i * PI / 2); x.closePath(); };
      const light2 = "#" + new T.Color(mask).lerp(new T.Color(0xffffff), .13).getHexString(), p = {
        trace: (pts, l = .13, c = light2) => both(c, "#b4b4b4", x => { x.lineWidth = l; way(x, pts); x.stroke(); }), via: (a, b, r = .13) => { both("#a98d4a", "#c0c0c0", x => { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); }); both("#0b0c10", "#303030", x => { x.beginPath(); x.arc(a, b, r * .5, 0, 7); x.fill(); }); },
        pad: (a, b, c, d, r = .06, col = "#c9ccd2") => both(col, "#a8a8a8", x => { box2(x, a, b, c, d, r); x.fill(); }), line: (pts, l = .07, c = "#eef1f6") => both(c, "#a0a0a0", x => { x.lineWidth = l; way(x, pts); x.stroke(); }), frame: (a, b, c, d, r = .1, l = .07, col = "#eef1f6") => both(col, "#a0a0a0", x => { x.lineWidth = l; box2(x, a, b, c, d, r); x.stroke(); }), fill: (a, b, c, d, r, col) => both(col, "#a0a0a0", x => { box2(x, a, b, c, d, r); x.fill(); }),
        ring: (a, b, r, l, c = "#d9b45a") => both(c, "#b8b8b8", x => { x.lineWidth = l; x.beginPath(); x.arc(a, b, r, 0, 7); x.stroke(); }), word: (s, a, b, size, c = "#eef1f6", al, o) => { W.word(X[0])(s, a, b, size, c, al, o); W.word(X[1])(s, a, b, size, "#a0a0a0", al, o); }, x: X[0]
      }; paint(p); const map = new T.CanvasTexture(pair[0]), bump = new T.CanvasTexture(pair[1]); map.encoding = T.sRGBEncoding; map.anisotropy = bump.anisotropy = 8; return { map, bumpMap: bump, bumpScale: .006 };
    });
  }
  /* The face of a board on top of its body, with its holes. ``back``: seen from behind, so its x goes the other way. */
  function facing(g, shape, w, h, z, tex, back) { const q = new T.ShapeGeometry(shape, 12), p = q.attributes.position, u = q.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5); return put(g, q, 0xffffff, material("mask", tex), { p: [0, 0, z], r: back ? [0, PI, 0] : [0, 0, 0] }); }
  function pcb(g, w, h, d, r, mask, front, back, holes = []) {
    const cut = (k, m = 1) => { const s = K.round(w - k * 2, h - k * 2, r - k); holes.forEach(([x, y, R]) => { const q = new T.Path(); q.absarc(x * m, y, R + k, 0, PI * 2, true); s.holes.push(q); }); return s; }, key = [w, h, d, r, holes.join("/")].join();
    put(g, once("pcb " + key, () => W.thick(cut(0), d, .035, { n: 1, curve: 20 })), mask, "mask"); facing(g, cut(.045), w, h, d / 2 + .008, front); if (back) facing(g, cut(.045, -1), w, h, -d / 2 - .008, back, true);
    holes.forEach(([x, y, R]) => { for (const s of [1, -1]) put(g, once("eyelet" + R, () => lathe([[R + .02, 0], [R + .3, 0], [R + .28, .03], [R + .02, .03]], 32)), GOLD, "gold", { p: [x, y, s * (d / 2 + .004)], r: [s * PI / 2, 0, 0] }); put(g, once("bore" + R + d, () => lathe([[R + .005, d / 2], [R + .005, -d / 2]], 32)), GOLD, "gold", { p: [x, y, 0], r: FACE }); });
  }

  /* ---------- the small pieces soldered on a board ---------- */
  const turned = (g, x, y, z, a) => group(g, [x, y, z], 1, [0, 0, a || 0]);
  function capacitor(g, x, y, z, a = 0, w = .8, h = .46, c = 0xb08a5c) { const n = turned(g, x, y, z, a); box(n, c, "ceramic", 0, 0, h * .42, w * .66, h, h * .84, .05, { n: 1 }); for (const s of [-1, 1]) { box(n, TIN, "tin", s * w * .4, 0, h * .43, w * .24, h * 1.03, h * .88, .05, { n: 1 }); box(n, TIN, "tin", s * w * .52, 0, .05, w * .24, h * 1.1, .1, .05, { n: 1 }); } }
  function chipres(g, x, y, z, a = 0, text = "103", w = .84, h = .46) { const n = turned(g, x, y, z, a); box(n, 0x1b1c22, "ceramic", 0, 0, .1, w * .7, h, .2, .03, { n: 1 }); for (const s of [-1, 1]) { box(n, TIN, "tin", s * w * .42, 0, .1, w * .2, h * 1.02, .21, .03, { n: 1 }); box(n, TIN, "tin", s * w * .53, 0, .04, w * .2, h * 1.1, .08, .03, { n: 1 }); } print(n, w * .6, h * .8, [0, 0, .206], (q, word) => word(text, 0, 0, h * .62, "#dfe3ea"), { px: 64, key: "res" + text }); }
  /* A black chip with its bent legs. ``sides``: 2 or 4. */
  function chip(g, x, y, z, w, h, d, legs, o = {}) {
    const n = turned(g, x, y, z, o.a); put(n, plate(w, h, d, .1, Math.min(.09, d * .4)), 0x1a1b21, "chip", { p: [0, 0, d / 2 + .06] }); put(n, once("dimple", () => lathe([[0, .012], [.08, .012], [.1, .03], [.11, .03]], 20)), 0x24252d, "chip", { p: [-w / 2 + .28, h / 2 - .28, d + .035], r: FACE });
    const leg = once("leg" + d, () => pipe([[0, 0, d * .55], [.16, 0, d * .5], [.24, 0, .06], [.46, 0, .05]], .07, { bend: .08, steps: 3, sides: 6 })), side = (len, count, r) => { for (let i = 0; i < count; i++) put(n, leg, TIN, "tin", { p: r % 2 ? [(i - (count - 1) / 2) * len / count, (r === 1 ? h : -h) / 2 - .06 * (r === 1 ? 1 : -1), .02] : [(r ? -w : w) / 2 - (r ? -.06 : .06), (i - (count - 1) / 2) * len / count, .02], r: [0, 0, r * PI / 2] }); };
    side(h * .94, legs, 0); side(h * .94, legs, 2); if (o.sides === 4) { side(w * .94, legs, 1); side(w * .94, legs, 3); } if (o.text) print(n, w * .9, h * .9, [0, 0, d + .066], (q, word) => o.text.forEach((s, i) => word(s, 0, ((o.text.length - 1) / 2 - i) * (o.size || .4) * 1.25, o.size || .4, "#9a9da8")), { px: 160, key: "chip" + o.text }); return n;
  }
  const SOLDER = () => once("solder", () => lathe([[.46, 0], [.42, .07], [.3, .16], [.21, .32], [.17, .5], [.13, .56], [0, .58]], 20)), PINNED = () => once("pin", () => { const g = rbox(.25, 3.3, .25, .06, 1); return g; });
  function button(g, x, y, z, color, cap) {
    const n = group(g, [x, y, z]); put(n, plate(1.62, 1.62, .5, .14, .06), 0x2a2c34, "plastic", { p: [0, 0, .28] }); put(n, plate(1.66, 1.66, .1, .16, .03), STEEL, "steel", { p: [0, 0, .56] }); for (const a of [-1, 1]) for (const b of [-1, 1]) { put(n, once("rivet", () => lathe([[0, 0], [.13, 0], [.12, .05, .03], [0, .07]], 16)), 0x23252d, "plastic", { p: [a * .58, b * .58, .6], r: FACE }); put(n, once("btnleg", () => pipe([[0, 0, .3], [.14, 0, .28], [.2, 0, .05], [.42, 0, .04]], .09, { bend: .08, sides: 6 })), TIN, "tin", { p: [a * .78, b * .45, 0], r: [0, 0, a < 0 ? PI : 0] }); }
    put(cap || n, once("cap", () => lathe([[0, 0], [.46, 0], [.46, .34, .08], [.36, .38, .04], [0, .36]], 32)), color, "plastic", { p: [x * (cap ? 1 : 0), y * (cap ? 1 : 0), (cap ? z : 0) + .6], r: FACE });
  }

  /* ---------- the NodeMCU, seen as in the diagram: the antenna up, the USB down ---------- */
  const LEFT = ["A0", "RSV", "RSV", "SD3", "SD2", "SD1", "CMD", "SD0", "CLK", "GND", "3V3", "EN", "RST", "GND", "VIN"];
  const RIGHT = ["D0", "D1", "D2", "D3", "D4", "3V3", "GND", "D5", "D6", "D7", "D8", "RX", "TX", "GND", "3V3"];
  const HOLES = [-4.2, 4.2].flatMap(x => [-8.75, 8.75].map(y => [x, y, .55]));
  /* ``used``: the pins that light up, as today («L0» is the first one on the left). ``tint``: each in the colour of its cable, which is what tells
     two neighbours apart (all of them yellow, D6 and D7 were mixed up); a black cable or none: white, that is seen on the dark board. ``at(name)``: where to hang what moves. */
  function nodemcu(g, used = [], at = () => g, tint) {
    const color = n => !tint ? PIN : !tint[n] || tint[n] === INK ? 0xf4f6fb : tint[n], pale = n => { const c = new T.Color(color(n)); return c.r * .3 + c.g * .59 + c.b * .11 > .45; }, names = used.slice().sort().map(n => n + color(n)).join(), mask = "#1b2333";
    const front = board("mcu front " + names, 10.08, 19.2, mask, p => {
      for (let i = 0; i < 15; i++) for (const s of [-1, 1]) { const y = 7 - i, k = hash(i, s), x1 = 2.55 - k * .5; p.trace([[s * 4.5, y], [s * 3.9, y], [s * (3.9 - .25), y + (i < 8 ? -.25 : .25)], [s * x1, y + (i < 8 ? -.25 : .25)]], .1); if (k > .55) p.via(s * x1, y + (i < 8 ? -.25 : .25), .1); }
      for (let i = 0; i < 9; i++) { const x = -2.1 + i * .52, y = -2.7 - hash(i, 9) * .5; p.trace([[x, 0], [x, -.8 - hash(i, 3) * .4], [x + (hash(i, 4) - .5) * .9, -1.6 - hash(i, 3) * .4], [x + (hash(i, 4) - .5) * .9, y], [x * .8, y - .6], [x * .8, -5]], .09); if (i % 2) p.via(x, -.5, .1); }
      for (let i = 0; i < 6; i++) p.trace([[-1 + i * .4, -6.2], [-1 + i * .4, -6.9 - i * .06], [-1.6 + i * .64, -7.5], [-1.6 + i * .64, -8.2]], .1);
      for (let i = 0; i < 26; i++) p.via((hash(i, 1) - .5) * 5.6, -.4 - hash(i, 2) * 8, .07);
      for (const x of [-4.5, 4.5]) for (let i = 0; i < 15; i++) p.ring(x, 7 - i, .4, .16, "#c8a24c"); p.line([[-4.98, -7.62], [-4.02, -7.62], [-4.02, 7.62], [-4.98, 7.62], [-4.98, -7.62]], .05); p.line([[4.98, -7.62], [4.02, -7.62], [4.02, 7.62], [4.98, 7.62], [4.98, -7.62]], .05);
      [[LEFT, -3.88, "left", "L"], [RIGHT, 3.88, "right", "R"]].forEach(([list, x, al, side]) => list.forEach((n, i) => { const on = used.includes(side + i); if (on) p.fill(side === "L" ? -3.2 : 3.2, 7 - i, 1.5, .84, .2, "#" + new T.Color(color(side + i)).getHexString()); p.word(n, on ? (side === "L" ? -3.2 : 3.2) : x, 7 - i - .02, on ? .72 : .52, on && pale(side + i) ? "#1d1b3d" : "#f1f4f9", on ? "center" : al); }));
      p.word("NodeMCU", 0, -.32, .62); p.word("RST", -1.72, -7.2, .42, undefined, "left"); p.word("FLASH", 1.74, -7.2, .42, undefined, "right"); p.frame(0, -5.35, 2.9, 2.9, .1, .06); p.line([[-1.45, -4.1], [-1.2, -3.9]], .08); p.frame(-2.6, -4.6, .8, 1.5, .1, .05); p.frame(2.75, -4.6, .9, 1.5, .1, .05); p.word("+", -2.4, -.7, .5); for (const x of [-2.9, 2.9]) p.frame(x, -7.75, 2.05, 2.05, .2, .05);
    });
    const rear = board("mcu back", 10.08, 19.2, mask, p => {
      for (let i = 0; i < 15; i++) for (const s of [-1, 1]) { p.ring(s * 4.5, 7 - i, .4, .16, "#c8a24c"); const k = hash(i, s * 3), x = 3 - k * 2.4, y2 = 7 - i + (k - .5) * 3.2; p.trace([[s * 4.5, 7 - i], [s * 3.6, 7 - i], [s * x, 7 - i + (3.6 - x) * (k > .5 ? .5 : -.5)], [s * x, y2]], .13); p.via(s * x, y2, .13); }
      for (let i = 0; i < 6; i++) p.trace([[-1.2 + i * .48, -8], [-1.2 + i * .48, -4 - i * .3], [-2 + i * .8, -3 - i * .1], [-2 + i * .8, 4 + i * .5]], .13); p.word("NodeMCU", 0, .6, 1.25); p.word("Laboratorio de inventos", 0, -.7, .46); p.frame(0, .1, 6, 3, .4, .08);
    });
    pcb(g, 10.08, 19.2, .6, .9, mask, front, rear, HOLES);
    [[LEFT, -4.5, "L"], [RIGHT, 4.5, "R"]].forEach(([list, x, side]) => list.forEach((_, i) => {
      const on = used.includes(side + i); put(g, SOLDER(), on ? 0xffe08a : TIN, on ? "gold" : "tin", { p: [x, 7 - i, .305], r: [PI / 2, hash(i) * 6, 0] }); if (on) put(g, ring(.47, .1, { sides: 8, seg: 28 }), color(side + i), "gloss", { p: [x, 7 - i, .36] });
      put(g, plate(.98, .98, .92, .16, .05, { curve: 2, n: 1 }), BLACK, "plastic", { p: [x, 7 - i, -.78] }); put(g, PINNED(), GOLD, "gold", { p: [x, 7 - i, -2.2], r: FACE }); }));
    /* The ESP module: its own little board, its half holes with tin, the metal lid and the antenna. */
    const M = group(g, [0, 4.98, .47]), mod = board("esp", 4.9, 9, "#10182a", p => { for (let i = 0; i < 8; i++) for (const s of [-1, 1]) p.pad(s * 2.25, 2.2 - i * .82, .5, .5, .06, "#d9b45a"); for (let i = 0; i < 9; i++) p.trace([[-1.9 + i * .47, -3], [-1.9 + i * .47, -4.2]], .1); for (let i = 0; i < 22; i++) p.via(-2 + (i % 11) * .4, 2.75 - Math.floor(i / 11) * .2, .05); }, 512);
    pcb(M, 4.9, 9, .32, .06, "#10182a", mod); for (let i = 0; i < 8; i++) for (const s of [-1, 1]) { put(M, once("half", () => lathe([[0, -.17], [.2, -.17], [.2, .17], [0, .17]], 14)), GOLD, "gold", { p: [s * 2.44, 2.2 - i * .82, 0], r: FACE }); put(M, once("fillet", () => { const q = new T.SphereGeometry(.26, 14, 8, 0, PI * 2, 0, PI / 2); q.scale(1, .55, .8); return q; }), TIN, "tin", { p: [s * 2.6, 2.2 - i * .82, -.17], r: FACE }); }
    { const a = [[-2.1, 2.9], [-2.1, 4.2], [-1.5, 4.2], [-1.5, 3.35], [-.9, 3.35], [-.9, 4.2], [-.3, 4.2], [-.3, 3.35], [.3, 3.35], [.3, 4.2], [.9, 4.2], [.9, 3.35], [1.5, 3.35], [1.5, 4.2], [2.1, 4.2], [2.1, 3.1]]; a.slice(1).forEach((q, i) => { const p = a[i], v = Math.abs(q[1] - p[1]) > .1; box(M, GOLD, "gold", (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, .175, v ? .2 : .8, v ? Math.abs(q[1] - p[1]) + .2 : .2, .05, .02, { n: 1 }); }); }
    put(M, plate(4.02, 5.9, .12, .2, .04), STEEL, "steel", { p: [0, -.98, .24] }); put(M, plate(3.8, 5.66, .8, .34, .13, { n: 4 }), STEEL, "steel", { p: [0, -.98, .62] }); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) box(M, 0x8d93a0, "dark", s * 1.92, 1.2 - i * .86, .56, .06, .3, .2, .02, { n: 1 });
    print(M, 3.4, 5.2, [0, -.98, 1.027], (x, word) => { x.strokeStyle = "#4c5261"; x.lineWidth = .24; for (let i = 1; i < 4; i++) { x.beginPath(); x.arc(0, .75, i * .46, PI * .22, PI * .78); x.stroke(); } x.fillStyle = "#4c5261"; x.beginPath(); x.arc(0, .78, .2, 0, 7); x.fill(); word("ESP8266", 0, -.35, .74, "#4c5261"); word("WiFi 2,4 GHz", 0, -1.15, .44, "#4c5261"); x.lineWidth = .06; x.strokeRect(-1.45, -2.2, 2.9, .5); word("3,3 V", 0, -1.95, .36, "#4c5261"); }, { px: 384, key: "esp lid", metal: .5, rough: .5 });
    box(M, 0x9fd0ff, "epoxy", 1.75, 2.72, .24, .3, .5, .16, .04); capacitor(M, -1.75, 2.72, .16, PI / 2, .56, .3);
    /* What the photo of the real board has below: the regulator, its yellow capacitor and the chip of the USB. */
    { const r = chip(g, .75, -1.95, .3, 1.35, 2.3, .56, 1, { text: ["1117", "3,3 V"], size: .36, a: 0 }); box(r, STEEL, "steel", 1.0, 0, .16, .9, 1.5, .16, .05); for (const y of [-.72, 0, .72]) put(r, once("leg.56", () => pipe([[0, 0, .3], [.16, 0, .28], [.24, 0, .06], [.46, 0, .05]], .07, { bend: .08, steps: 3, sides: 6 })), TIN, "tin", { p: [-.62, y, .02], r: [0, 0, PI], s: [1.2, 1.8, 1] }); }
    { const n = group(g, [-1.75, -1.8, .3]); box(n, 0xf0a02e, "ceramic", 0, 0, .36, 1.05, 1.9, .64, .09); box(n, 0x8a4c14, "ceramic", 0, .62, .37, 1.07, .34, .65, .06); for (const s of [-1, 1]) box(n, TIN, "tin", 0, s * .98, .16, .72, .24, .3, .05); print(n, .8, 1, [0, -.25, .688], (x, word) => { word("106", 0, .16, .36, "#6b3a0c"); word("16V", 0, -.24, .28, "#6b3a0c"); }, { px: 96, key: "106" }); }
    chip(g, 0, -5.35, .3, 2, 2, .3, 7, { sides: 4, text: ["USB", "UART"], size: .42 }); for (let i = 0; i < 7; i++) (i % 3 === 1 ? capacitor : chipres)(g, -2.55 + i * .85, -3.55, .305, PI / 2, i % 3 === 1 ? .84 : ["103", "472", "103", "221", "0", "122", "103"][i]);
    capacitor(g, -2.6, -4.6, .305, PI / 2, 1, .5); chip(g, 2.75, -4.6, .3, .6, .95, .32, 2); capacitor(g, 1.9, -.75, .305, 0, .8, .44, 0xc9b48a); chipres(g, -.55, -.9, .305, PI / 2, "0");
    /* The micro USB: a sheet of steel folded, with its seam, its two latches and the tongue inside. */
    { const n = group(g, [0, -8.95, .3]), D = [[-1.5, .98, .3], [1.5, .98, .3], [1.5, .42, .15], [1.12, .04, .15], [-1.12, .04, .15], [-1.5, .42, .15]], shell = once("usb", () => { const s = W.outline(D); s.holes.push(new T.Path(W.soften(D.map(([x, y, r]) => [x * .92, .51 + (y - .51) * .82, r]).reverse(), 4, true).map(p => new T.Vector2(...p)))); return W.thick(s, 2.3, .03, { n: 1 }); }); put(n, shell, STEEL, "steel", { p: [0, 0, .04], r: [PI / 2, 0, 0], s: [1, 1, -1] });
      box(n, BLACK, "plastic", 0, .55, .52, 2.6, .7, .7, .05); box(n, 0x202128, "plastic", 0, -.35, .5, 1.9, 1.2, .16, .04); for (let i = 0; i < 5; i++) box(n, GOLD, "gold", -.6 + i * .3, -.5, .42, .12, .9, .03, .01, { n: 1 }); for (const s of [-1, 1]) { box(n, 0x3b3e49, "dark", s * .8, .1, 1.025, .3, .7, .02, .01, { n: 1 }); box(n, STEEL, "steel", s * .8, .02, 1.04, .2, .56, .05, .02); box(n, TIN, "tin", s * 1.62, .5, .08, .3, .9, .16, .06); } box(n, 0x6d7280, "dark", 0, 0, 1.024, .03, 2.2, .01, .003, { n: 1 }); }
    button(g, -2.9, -7.75, .3, 0x2b2d36); const f = at("flash"); button(g, 2.9, -7.75, .3, 0xff8a1f, f === g ? null : f);
  }

  /* ---------- an LED: the dome up (+y), the long leg (+) at the right ---------- */
  const DOME = [[1.0, .36], [1.0, 1.8], [.985, 2.05], [.93, 2.3], [.83, 2.52], [.69, 2.71], [.5, 2.86], [.27, 2.95], [0, 2.98]];
  function led(g, c, o = {}) {
    const n = o.seg || 40, dome = once("dome" + n, () => lathe([[0, .02], [.98, .02], ...DOME], n)), collar = once("collar" + n, () => { const s = new T.Shape(); s.absarc(0, 0, 1.18, PI + .56, PI - .56 + PI * 2, false); return W.thick(s, .4, .05, { curve: n, n: 2 }); }), deep = "#" + new T.Color(c).lerp(new T.Color(0x000000), .12).getHexString();
    /* Epoxy: the far side first, then what is inside, then the near side. */
    put(g, dome, 0xffffff, glass(c, .62, { back: true, edge: .3 })); put(g, collar, 0xffffff, glass(deep, .74, { edge: .3 }), { p: [0, .2, 0], r: [-PI / 2, 0, 0] }); put(g, dome, 0xffffff, glass(c, o.see || .46, { edge: .42 }));
    const plateOf = pts => W.thick(W.outline(pts), .16, .03, { n: 1 });
    put(g, once("anvil", () => plateOf([[-.62, 0], [-.4, 0], [-.4, .7, .1], [-.02, 1.05, .1], [-.02, 1.42, .08], [-.68, 1.42, .1], [-.72, .9, .1]])), STEEL, "steel"); put(g, once("post", () => plateOf([[.4, 0], [.62, 0], [.62, 1.3, .06], [.2, 1.44, .06], [.2, 1.18, .06], [.4, 1.05, .06]])), STEEL, "steel");
    put(g, once("cup", () => lathe([[.1, 0], [.34, .3], [.3, .31], [.09, .08], [0, .08]], 20)), 0xffffff, "chrome", { p: [-.36, 1.4, 0] }); box(g, 0xffe9a8, "enamel", -.36, 1.53, 0, .15, .08, .15, .01, { n: 1 }); put(g, once("bond", () => pipe([[-.36, 1.57, 0], [-.2, 1.86, 0], [.15, 1.8, 0], [.34, 1.43, 0]], .018, { sides: 5, seg: 14 })), GOLD, "gold");
  }
  /* What lights inside it: a core, and the epoxy full of light. */
  function shine(j, c, s = 1, o = {}) { const hot = new T.Color(c).lerp(new T.Color(0xffffff), .55).getHex(); W.halo(j, hot, 2.6 * s, 2.4, [-.1 * s, 1.6 * s, .1 * s]); put(j, once("dome glow", () => lathe([[0, .1], [.94, .1], ...DOME.map(([a, b]) => [a * .95, b * .985])], 28)), 0xffffff, light(c, o.power || 1.7, .8), { s }); W.halo(j, c, 7.5 * s, o.halo || .34, [0, 1.6 * s, 0]); }

  /* ---------- a resistor lying along x, with the four stripes that say how much it holds back ---------- */
  const BANDS = { "220 Ω": [0xd32f2f, 0xd32f2f, 0x6d4c41, 0xc9a227], "1 kΩ": [0x6d4c41, 0x16161a, 0xd32f2f, 0xc9a227], "2 kΩ": [0xd32f2f, 0x16161a, 0xd32f2f, 0xc9a227] };
  const BODY = [[.11, -1.32], [.16, -1.3], [.33, -1.24], [.47, -1.12], [.53, -.95], [.52, -.74], [.46, -.58], [.42, -.45], [.42, .45], [.46, .58], [.52, .74], [.53, .95], [.47, 1.12], [.33, 1.24], [.16, 1.3], [.11, 1.32]];
  const girth = y => { for (let i = 1; i < BODY.length; i++) if (y <= BODY[i][1]) return mix(BODY[i - 1][0], BODY[i][0], (y - BODY[i - 1][1]) / (BODY[i][1] - BODY[i - 1][1])); return .1; };
  function resistor(g, value, seg = 40) {
    const lie = { r: [0, 0, -PI / 2] }; put(g, once("resistor" + seg, () => lathe(BODY, seg, { deg: 60 })), 0xecd3a2, "ceramic", lie);
    BANDS[value].forEach((c, i) => { const at = [-.88, -.32, .1, .86][i], w = .11; put(g, once("band" + i + seg, () => lathe([-1, -.9, -.4, 0, .4, .9, 1].map((k, j) => [girth(at + k * w) + (j && j < 6 ? .014 : -.004), at + k * w]), seg, { deg: 60 })), c, i === 3 ? "gold" : "enamel", lie); });
  }

  /* ---------- the buzzer, its hole looking at +y; the long leg (+) at the left, under its cross ---------- */
  function buzzer(g, r = 2, h = 3.2) {
    put(g, once("buzzer" + r + h, () => lathe([[0, .16], [r - .1, .16], [r, .24, .05], [r, h - .34, .06], [r - .07, h - .28, .04], [r - .07, h, .16], [.74, h, .08], [.6, h - .22, .05], [.56, h - .8], [0, h - .8]], 56)), 0x20212b, "plastic"); put(g, lathe([[0, 0], [r - .16, 0], [r - .16, .17], [0, .17]], 40), 0x1f6b45, "mask");
    put(g, ring(.67, .05, { seg: 36, sides: 8 }), 0x3a3c4a, "gloss", { p: [0, h - .06, 0], r: FACE }); put(g, once("reed", () => lathe([[0, 0], [.55, 0], [.5, .05], [.2, .09], [0, .1]], 28)), 0xc7a65a, "brass", { p: [0, h - .78, 0] });
    print(g, r * 1.7, r * 1.7, [0, h + .012, 0], (x, word) => { word("+", -r * .56, 0, r * .62, "#f4f6fb"); x.strokeStyle = "rgba(244,246,251,.28)"; x.lineWidth = .035; x.beginPath(); x.arc(0, 0, r * .8, 0, 7); x.stroke(); }, { px: 256, r: [-PI / 2, 0, 0], key: "buzz" + r });
  }

  /* ---------- the distance sensor, looking at +z, its four pins down ---------- */
  const SENSOR = ["VCC", "TRIG", "ECHO", "GND"];
  /* The metal net over each capsule: seen through, as the real one. */
  const net = () => once("net", () => W.picture(256, 256, x => { x.clearRect(0, 0, 256, 256); x.fillStyle = "#fff"; x.fillRect(0, 0, 256, 256); x.globalCompositeOperation = "destination-out"; for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { x.beginPath(); for (let k = 0; k < 6; k++) { const a = k * PI / 3 + PI / 6; x.lineTo((i + .5 * (j % 2) + .25) * 32 + cos(a) * 14.4, (j + .5) * 32 + sin(a) * 14.4); } x.fill(); if (i === 7 && j % 2) { x.beginPath(); for (let k = 0; k < 6; k++) { const a = k * PI / 3 + PI / 6; x.lineTo(-8 + cos(a) * 14.4, (j + .5) * 32 + sin(a) * 14.4); } x.fill(); } } }));
  const grid = (R, n = 5) => once("grid" + R + n, () => { const g = new T.CircleGeometry(R, 40), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / R * n / 2, p.getY(i) / R * n / 2); return g; });
  const wire = (of = "steel") => { const m = net(); m.wrapS = m.wrapT = T.RepeatWrapping; return material(of, { map: m, alphaTest: .5 }); };
  function sonar(g) {
    const front = board("sonar", 17.7, 8, "#1360b8", p => {
      for (let i = 0; i < 24; i++) { const x = -8 + hash(i, 1) * 16, y = -3.2 + hash(i, 2) * 6.4, l = 1 + hash(i, 3) * 3, s = hash(i, 4) > .5 ? 1 : -1; p.trace([[x, y], [x + l, y], [x + l + .5, y + .5 * s], [x + l + .5, y + 1.6 * s]], .12); p.via(x, y, .12); }
      p.word("HC-SR04", 0, 3.35, .82); SENSOR.forEach((n, i) => p.word(n, -1.5 + i, -2.62, .46, "#fff", "left", { r: PI / 2 })); p.word("T", -8.2, -3.1, .8); p.word("R", 8.2, -3.1, .8); for (const x of [-5.1, 5.1]) p.ring(x, .3, 3.45, .08, "#eef1f6"); p.line([[-2.1, -3.2], [2.1, -3.2]], .06);
    }), rear = board("sonar back", 17.7, 8, "#1360b8", p => { for (let i = 0; i < 30; i++) { const x = -8 + hash(i, 5) * 14, y = -3.2 + hash(i, 6) * 6.4; p.trace([[x, y], [x + 1 + hash(i, 7) * 2, y], [x + 1.6 + hash(i, 7) * 2, y + .6]], .13); p.via(x, y, .12); } p.word("Mide con sonido", 0, -2.6, .62); });
    pcb(g, 17.7, 8, .6, .3, "#1360b8", front, rear, [-8.2, 8.2].flatMap(x => [[x, 3.4, .28]]).concat([-7.4, 7.4].map(x => [x, -3.5, .28])));
    for (const x of [-5.1, 5.1]) { const n = group(g, [x, .3, .3]), r = FACE;
      put(n, once("can", () => lathe([[3.02, 0], [3.2, .02], [3.2, .22, .06], [3.05, .26, .04], [3.05, 4.3, .1], [3.14, 4.42, .08], [3.1, 4.62, .1], [2.86, 4.64, .08], [2.74, 4.5, .04], [2.74, 4.2], [2.7, 2.2], [0, 2.2]], 72)), STEEL, "steel", { r }); put(n, grid(2.76, 7), 0xb9bec9, wire(), { p: [0, 0, 4.28] }); put(n, once("under", () => new T.CircleGeometry(2.7, 40)), 0x17181f, "matte", { p: [0, 0, 3.55] }); put(n, once("horn", () => lathe([[0, 0], [.55, .1], [1.6, .62, .1], [1.7, .6], [1.62, .5], [.5, -.05]], 40)), 0x565b67, "matte", { p: [0, 0, 3.6], r }); put(n, ring(2.2, .09, { seg: 56 }), 0x3c404c, "rubber", { p: [0, 0, 3.7] }); }
    put(g, plate(2.4, 1.02, .95, .5, .16, { n: 4 }), STEEL, "steel", { p: [0, 2.35, .8] }); print(g, 1.6, .5, [0, 2.35, 1.29], (x, word) => word("4.000", 0, 0, .42, "#6d7280"), { px: 96, key: "xtal" });
    chip(g, 0, .2, .3, 1.5, 2.3, .4, 5, { text: ["SR04"], size: .4 }); for (const [x, y, a] of [[-1.5, 1.4, 0], [1.5, 1.4, 0], [-1.55, -.9, 1.57], [1.55, -.9, 1.57]]) (a ? chipres : capacitor)(g, x * (a ? 1.02 : 1), y, .305, a, a ? "102" : .8);
    const b = group(g, [0, 0, -.3], 1, [0, PI, 0]); chip(b, -3.4, .2, 0, 1.6, 3.2, .42, 7, { text: ["74HC"], size: .4 }); chip(b, 3.2, .2, 0, 1.6, 2.4, .42, 5, { text: ["324"], size: .4 }); for (let i = 0; i < 6; i++) (i % 2 ? capacitor : chipres)(b, -1.2 + (i % 3) * 1.1, 1.6 - Math.floor(i / 3) * 2.4, .005, 0, i % 2 ? .8 : "472");
    /* The header folded downwards. */
    SENSOR.forEach((_, i) => { put(g, plate(.98, .98, .92, .16, .05, { curve: 2, n: 1 }), BLACK, "plastic", { p: [-1.5 + i, -4.36, .02], r: FACE }); put(g, rbox(.25, 2.4, .25, .06, 1), GOLD, "gold", { p: [-1.5 + i, -5.5, 0] }); put(g, SOLDER(), TIN, "tin", { p: [-1.5 + i, -3.55, .305], r: FACE }); });
  }

  /* ---------- the microphone module, its three pins at the right, in the order of the diagram ---------- */
  const MIC = ["OUT", "GND", "VCC"];
  function mic(g, at = g) {
    const front = board("mic", 9, 6, "#6a26dc", p => { for (let i = 0; i < 12; i++) { const x = -.2 + hash(i, 1) * 3, y = -2.5 + hash(i, 2) * 5; p.trace([[x, y], [x + .6 + hash(i, 3), y], [x + 1 + hash(i, 3), y + .4]], .12); p.via(x, y, .1); } MIC.forEach((n, i) => { p.trace([[4.05, 1 - i], [3.5, 1 - i]], .14); p.word(n, 3.42, 1 - i, .54, "#fff", "right"); }); p.word("MICRÓFONO", -1.2, 2.55, .52); p.ring(-1.6, 0, 2.2, .07, "#fff"); p.word("+", .3, -2.55, .5); p.word("−", 2.4, -2.55, .5); }, 768), rear = board("mic back", 9, 6, "#6a26dc", p => { for (let i = 0; i < 3; i++) { p.trace([[-4, 1 - i], [-2.4, 1 - i], [-1.8, (1 - i) * .6], [1.4, (1 - i) * .6]], .16); p.ring(-4.05, 1 - i, .3, .14); } p.word("Oye el ruido", .6, -2.1, .6); }, 768);
    pcb(g, 9, 6, .6, .5, "#6a26dc", front, rear, [[-3.9, 2.3, .3], [-3.9, -2.3, .3]]); const c = group(at, [-1.6, 0, .3]);
    put(c, once("capsule", () => lathe([[1.9, 0], [2, .05], [2, 1.75, .12], [1.86, 1.95, .08], [1.62, 1.95, .06], [1.55, 1.8], [0, 1.8]], 56)), STEEL, "steel", { r: FACE }); put(c, once("felt", () => lathe([[1.6, 0], [1.5, .1], [.9, .17], [0, .19]], 36)), 0x23242b, "felt", { p: [0, 0, 1.78], r: FACE }); put(c, ring(1.98, .05, { seg: 56, sides: 8 }), STEEL, "chrome", { p: [0, 0, .4] });
    chip(g, 1.45, 1.35, .3, 1.5, 1.1, .4, 4, { a: PI / 2, text: ["393"], size: .34 }); { const n = group(g, [1.35, -1.35, .3]); box(n, 0x2f74d0, "plastic", 0, 0, .5, 1.7, 1.7, 1, .08); put(n, once("trim", () => lathe([[0, 0], [.52, 0], [.52, .16, .05], [0, .18]], 28)), 0xe2b85a, "brass", { p: [-.2, .2, 1], r: FACE }); box(n, 0x5c4514, "dark", -.2, .2, 1.17, .86, .13, .05, .01, { n: 1, r: [0, 0, .6] }); print(n, .9, .4, [.25, -.6, 1.006], (x, word) => word("103", 0, 0, .34, "#dbe8ff"), { px: 64, key: "trim103" }); }
    chipres(g, -.1 + .2, 2.2, .305, 0, "103"); capacitor(g, 3.1, 2.3, .305, 0, .7, .4); box(g, 0xff6a5a, "epoxy", .1, -2.3, .42, .5, .3, .22, .04); chipres(g, 3.1, -2.3, .305, 0, "102");
    MIC.forEach((_, i) => { put(g, plate(.98, .98, .92, .16, .05, { curve: 2, n: 1 }), BLACK, "plastic", { p: [4.36, 1 - i, .76], r: [0, PI / 2, 0] }); put(g, once("bentpin", () => pipe([[-.5, 0, -.9], [-.5, 0, .02], [1.9, 0, .02]], .13, { bend: .2, sides: 6 })), GOLD, "gold", { p: [4.36, 1 - i, .42] }); put(g, SOLDER(), TIN, "tin", { p: [3.86, 1 - i, -.305], r: [-PI / 2, 0, 0] }); }); for (const y of [.8, -.8]) put(g, SOLDER(), TIN, "tin", { p: [-1.6, y, -.305], r: [-PI / 2, 0, 0] });
  }

  /* ---------- the breadboard and the name of each of its holes: «j22», «-27» (the blue line at the right)… ---------- */
  const COL = "abcde fghij", colX = c => { const i = COL.indexOf(c); return i < 5 ? i - 5.5 : i - 4.5; }, rowY = r => 15.5 - r, railRow = r => (r - 1) % 6 !== 5;
  const RAIL = { "-": 8.5, "+": 9.5, "l-": -9.5, "l+": -8.5 };
  function hole(name) { const m = /^(l?[-+]|[a-j])(\d+)$/.exec(name), r = +m[2]; if (r < 1 || r > 30 || (RAIL[m[1]] && !railRow(r))) throw Error("no hole " + name); return [RAIL[m[1]] === undefined ? colX(m[1]) : RAIL[m[1]], rowY(r), 0]; }
  /* The face of a block with its real square holes: a chamfer that catches the light, the walls that get dark and the spring. */
  function pits(xs, rows, x0, x1, y0, y1) {
    const P = [], N = [], C = [], I = [], F = W.lin(0xf4f1ea), D = W.lin(0x1c1916), M = W.lin(0x8e939e), at = c => [c.r, c.g, c.b];
    const quad = (v, n, c) => { const i = P.length / 3; v.forEach((q, j) => { P.push(...q); N.push(...n); C.push(...at(c[j] || c[0])); }); I.push(i, i + 1, i + 2, i, i + 2, i + 3); }, UP = [0, 0, 1], flat = (a, b, c, d) => quad([[a, b, 0], [c, b, 0], [c, d, 0], [a, d, 0]], UP, [F]);
    const X = [...xs].sort((a, b) => a - b), Y = [...rows].sort((a, b) => a - b), a = .27, b = .19, h = .07, deep = 1.05, s = Math.SQRT1_2; let y = y0;
    Y.forEach(cy => { flat(x0, y, x1, cy - a); let x = x0; X.forEach(cx => {
      flat(x, cy - a, cx - a, cy + a); const o = [[-1, -1], [1, -1], [1, 1], [-1, 1]], q = (r, z) => o.map(([i, j]) => [cx + i * r, cy + j * r, z]), A = q(a, 0), B = q(b, -h), E = q(b, -deep); for (let k = 0; k < 4; k++) { const l = (k + 1) % 4, n = [[0, 1], [-1, 0], [0, -1], [1, 0]][k]; quad([A[k], A[l], B[l], B[k]], [n[0] * s, n[1] * s, s], [F]); quad([B[k], B[l], E[l], E[k]], [n[0], n[1], 0], [F, F, D, D]); } quad(E, UP, [D]); for (const t of [-1, 1]) quad([[cx - b, cy + t * .1 - .035, -.42], [cx + b, cy + t * .1 - .035, -.42], [cx + b, cy + t * .1 + .035, -.42], [cx - b, cy + t * .1 + .035, -.42]], UP, [M]); x = cx + a; }); flat(x, cy - a, x1, cy + a); y = cy + a; }); flat(x0, y, x1, y1); return W.geo(P, N, I, C);
  }
  /* z = 0 is its face. */
  function breadboard(g) {
    const rows = [...Array(30)].map((_, i) => rowY(i + 1)), rails = rows.filter((_, i) => railRow(i + 1)), white = "plastic", H = 16;
    for (const s of [-1, 1]) { put(g, once("pits main" + s, () => pits([1.5, 2.5, 3.5, 4.5, 5.5].map(v => v * s), rows, s < 0 ? -6.62 : .56, s < 0 ? -.56 : 6.62, -H, H)), null, white); put(g, once("pits rail" + s, () => pits([8.5 * s, 9.5 * s], rails, s < 0 ? -10.72 : 7.14, s < 0 ? -7.14 : 10.72, -H, H)), null, white); }
    /* Its edges, the groove in the middle and the two at the sides, and the tongues that join one board to another. */
    const side = (x0, x1, key) => { const w = x1 - x0; put(g, once("block" + key, () => { const s = new T.Shape(), e = .1; const a = W.soften([[x0 - e, -H - e, .3], [x1 + e, -H - e, .3], [x1 + e, H + e, .3], [x0 - e, H + e, .3]], 4, true); a.forEach((p, i) => (i ? s.lineTo(...p) : s.moveTo(...p))); const q = new T.Path(); q.moveTo(x0, -H); q.lineTo(x0, H); q.lineTo(x1, H); q.lineTo(x1, -H); s.holes.push(q); return W.thick(s, 1.3, .05, { n: 2 }).translate(0, 0, -.65); }), 0xf4f1ea, white); return w; }; side(-6.62, -.56, "a"); side(.56, 6.62, "b"); side(-10.72, -7.14, "c"); side(7.14, 10.72, "d");
    put(g, plate(21.75, 32.3, 2.2, .45, .1), 0xe9e4d6, white, { p: [0, 0, -2.2] }); put(g, plate(20.6, 31, .16, .5, .04), 0xf3e9c4, "paper", { p: [0, 0, -3.36] }); for (const y of [-9, 0, 9]) { put(g, plate(1.6, .8, 1.9, .2, .06), 0xe9e4d6, white, { p: [y, 16.4, -2.1], r: [0, 0, 0] }); } for (const y of [-10, 10]) put(g, plate(.7, 1.6, 1.9, .2, .06), 0xe9e4d6, white, { p: [11.1, y, -2.1] });
    print(g, 21.6, 32.2, [0, 0, .006], (x, word) => {
      x.lineCap = "round"; for (const s of [-1, 1]) for (const [v, c] of [[s < 0 ? -10.15 : 7.85, "#2563d8"], [s < 0 ? -7.8 : 10.2, "#e02f35"]]) { x.strokeStyle = c; x.lineWidth = .13; x.beginPath(); x.moveTo(v, -14.6); x.lineTo(v, 14.6); x.stroke(); for (const y of [15.3, -15.3]) word(c === "#2563d8" ? "−" : "+", v, y, .95, c); }
      for (const c of "abcdefghij") for (const y of [15.35, -15.35]) word(c, colX(c), y, .72, "#6f6a60", "center", { weight: 500 }); for (let r = 1; r <= 30; r++) if (r === 1 || r % 5 === 0) for (const v of [-6.25, 6.25]) word(String(r), v, rowY(r), .52, "#6f6a60", "center", { weight: 500 });
    }, { px: 1024, key: "breadboard" });
  }

  /* ---------- the cables ---------- */
  function plug(g, p, d, color) {
    const n = new T.Group(); n.position.copy(p); n.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d); g.add(n); const L = 2.1;
    put(n, plate(.92, L, .92, .1, .06, { curve: 3, n: 2 }), 0x17181e, "plastic", { p: [0, L / 2 + .06, 0] }); box(n, 0xb08c3e, "brass", 0, L * .52, .455, .34, .62, .03, .01, { n: 1 }); box(n, 0x08090c, "matte", 0, L * .52, .462, .4, .16, .03, .01, { n: 1 });
    /* A sleeve in the colour of the cable: among several, the black plug alone did not say whose it was. */
    put(n, plate(1.02, .62, 1.02, .16, .08, { curve: 4, n: 2 }), color, "silicone", { p: [0, L - .28, 0] }); put(n, once("boot", () => lathe([[.37, 0], [.42, .02], [.41, .22, .05], [.35, .26]], 20)), color, "silicone", { p: [0, L, 0] }); put(n, once("jack", () => { const q = rbox(.24, 1.5, .24, .07, 1); return q; }), GOLD, "gold", { p: [0, -.55, 0] });
  }
  /* From a to b; ``da``/``db`` say where each plug points out to. ``rise``: how far it arches; ``via``: a point to pass by. */
  function cable(g, color, a, b, o = {}) {
    const A = new T.Vector3(...a), B = new T.Vector3(...b), da = new T.Vector3(...(o.da || [0, 0, 1])), db = new T.Vector3(...(o.db || [0, 0, 1])), L = 2.1, rise = o.rise || 3, dark = color === 0x23214a ? 0x2b2c3a : color;
    const pts = [A.clone().addScaledVector(da, L * .85), A.clone().addScaledVector(da, L + .75)]; (o.via || [A.clone().lerp(B, .5).setZ(Math.max(A.z, B.z) + rise).toArray()]).forEach(v => pts.push(new T.Vector3(...v))); pts.push(B.clone().addScaledVector(db, L + .75), B.clone().addScaledVector(db, L * .85));
    put(g, pipe(pts.map(v => v.toArray()), .34, { seg: o.seg || 56, sides: 14 }), dark, "silicone"); plug(g, A, da, dark); plug(g, B, db, dark);
  }

  K.lab = { ...(K.lab || {}), LEFT, RIGHT, SENSOR, MIC, RED, YELLOW, GREEN, INK, STEEL, TIN, GOLD, BLACK, PIN, hole, rowY, colX, nodemcu, led, shine, resistor, buzzer, sonar, mic, breadboard, cable, box, board, pcb, chip, capacitor, chipres, DOME, grid, wire, FACE };
})();
