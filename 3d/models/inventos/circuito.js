/* The real pieces of the Laboratorio (the NodeMCU, the LEDs, the sensor…) and the circuit wired cable by cable.
   Everything is measured in holes of the breadboard (2.54 mm = 1), so that a leg falls in its hole and a cable in its pin.
   ``m3d.lab`` keeps the board, the holes and the list of cables: ``check_wiring.mjs`` reads it to compare every pin with
   web/esquema.js and laboratorio/config.h. Nobody writes a pin twice: the drawing is made from that same list. */
(function () {
  "use strict";
  if (!window.m3d) return;
  const K = window.m3d, T = K.T, PI = Math.PI, sin = Math.sin, up = k => sin(Math.max(0, Math.min(1, k)) * PI), clamp = k => Math.max(0, Math.min(1, k)), ease = k => { k = clamp(k); return k * k * (3 - 2 * k); };
  const RED = 0xff4f4f, YELLOW = 0xffc83d, GREEN = 0x22d47b, INK = 0x23214a, METAL = 0xc9ced8, GOLD = 0xe0b44c, PLUG = 0x2b2d42;

  /* ---------- light pieces: a thing has 2,500 triangles, and one rod of the kit already takes 80 ---------- */
  const BOX = new T.BoxGeometry(1, 1, 1), QUAD = new T.PlaneGeometry(1, 1), DRUM = {}, drum = n => (DRUM[n] = DRUM[n] || new T.CylinderGeometry(1, 1, 1, n));
  const box = (g, c, x, y, z, w, h, d, o) => K.put(g, BOX, c, { p: [x, y, z], s: [w, h, d], ...o });
  const quad = (g, c, x, y, z, w, h, o) => K.put(g, QUAD, c, { p: [x, y, z], s: [w, h, 1], line: false, ...o });
  const plate = (w, h, d, r, bevel = .08) => K.thick(K.round(w, h, r), d, bevel, 2);
  /* A disc that looks at +z. */
  const disc = (g, c, x, y, z, r, d, n = 12, o) => K.put(g, drum(n), c, { p: [x, y, z], r: [PI / 2, 0, 0], s: [r, d, r], ...o });
  function stick(g, c, a, b, r, n = 5, o) { const A = new T.Vector3(...a), B = new T.Vector3(...b), m = K.put(g, drum(n), c, { line: false, ...o, s: [r, A.distanceTo(B), r] }); m.position.copy(A).lerp(B, .5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.sub(A).normalize()); return m; }
  const glow = (color, opacity) => new T.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, depthWrite: opacity >= 1 });
  /* What is printed on a board: one picture for all the words, because each ``K.text`` would be one more mesh. */
  function print(g, w, h, p, paint, o = {}) {
    const c = document.createElement("canvas"); c.width = o.px || 512; c.height = c.width * 2 ** Math.round(Math.log2(h / w)); const x = c.getContext("2d");
    x.scale(c.width / w, c.height / h); x.translate(w / 2, h / 2); x.textBaseline = "middle";
    paint((s, px, py, size, color, align) => { x.font = `700 ${size}px Ubuntu, "Segoe UI", sans-serif`; x.fillStyle = color || "#fff"; x.textAlign = align || "center"; x.fillText(s, px, -py); }, x);
    const t = new T.CanvasTexture(c); t.anisotropy = 4; return K.put(g, new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }), { p, r: o.back ? [0, PI, 0] : [0, 0, 0] });
  }
  const group = (parent, p, s = 1, r) => { const g = new T.Group(); g.position.set(...(p || [0, 0, 0])); g.scale.setScalar(s); if (r) g.rotation.set(...r); parent.add(g); return g; };

  /* ---------- the NodeMCU, seen as in the diagram: the antenna up, the USB down ---------- */
  const LEFT = ["A0", "RSV", "RSV", "SD3", "SD2", "SD1", "CMD", "SD0", "CLK", "GND", "3V3", "EN", "RST", "GND", "VIN"];
  const RIGHT = ["D0", "D1", "D2", "D3", "D4", "3V3", "GND", "D5", "D6", "D7", "D8", "RX", "TX", "GND", "3V3"];
  /* ``used``: the pins in yellow, as today («L0» is the first one on the left). ``at(name)``: where to hang what moves. */
  function nodemcu(g, used = [], at = n => g) {
    const edge = K.round(10.08, 19.2, .9); for (const x of [-4.2, 4.2]) for (const y of [-8.75, 8.75]) { const h = new T.Path(); h.absarc(x, y, .58, 0, PI * 2, true); edge.holes.push(h); }
    K.put(g, K.thick(edge, .6, 0, 4), 0x2b3445);
    [[LEFT, -4.5, "L"], [RIGHT, 4.5, "R"]].forEach(([names, x, side]) => {
      box(g, 0x14161d, x, 0, -.78, .96, 15, .95, { line: false });
      names.forEach((_, i) => { const on = used.includes(side + i); K.put(g, new T.ConeGeometry(on ? .52 : .42, on ? .5 : .34, 7, 1, true), on ? 0xffd84d : 0xaab0bd, { p: [x, 7 - i, .3 + (on ? .25 : .17)], r: [PI / 2, 0, 0], line: false }); box(g, GOLD, x, 7 - i, -2.35, .24, .24, 2.3, { line: false }); });
    });
    /* The ESP module: its little board, the metal lid and the antenna, which is a drawing in gold. */
    box(g, 0x14161d, 0, 5.15, .46, 4.7, 8.7, .32, { line: false }); K.put(g, plate(3.9, 5.7, .8, .3, .12), [0xeef1f5, METAL, 0xa3abb9], { p: [0, 4.1, 1] });
    for (let i = 0; i < 7; i++) for (const x of [-2.32, 2.32]) box(g, GOLD, x, 6.4 - i * .82, .56, .3, .4, .2, { line: false });
    for (let i = 0; i < 6; i++) { box(g, GOLD, -1.75 + i * .7, 8.35, .65, .17, 1, .08, { line: false }); if (i < 5) box(g, GOLD, -1.4 + i * .7, i % 2 ? 7.93 : 8.77, .65, .87, .17, .08, { line: false }); }
    /* What the photo of the real board has below: the regulator, its yellow capacitor and the chip of the USB. */
    box(g, 0x101218, .7, -1.7, .62, 1.3, 2.3, .64, { line: false }); box(g, METAL, 1.65, -1.7, .45, .7, 1.5, .25, { line: false }); box(g, 0xe8a33d, -1.5, -1.6, .6, 1.05, 1.9, .6, { line: false }); box(g, 0xb9802a, -1.5, -.85, .61, 1.07, .4, .61, { line: false });
    box(g, 0x101218, 0, -5.35, .48, 1.9, 1.9, .36, { line: false }); for (let i = 0; i < 6; i++) box(g, i % 2 ? METAL : 0x9a6b3f, -2 + i * .8, -3.85, .4, .42, .62, .2, { line: false });
    K.put(g, plate(3.1, 2.5, 1.1, .3, .1), [0xe6e9ee, 0x9aa3b5, 0x7d8696], { p: [0, -8.95, .85] }); box(g, 0x14161d, 0, -10.2, .85, 2.3, .06, .6, { line: false });
    [["rst", -2.9], ["flash", 2.9]].forEach(([n, x]) => { box(g, 0xd6d9e0, x, -7.75, .55, 1.7, 1.7, .5); disc(at(n), n === "flash" ? 0xff9f1c : 0x3b3d55, x, -7.75, .98, .52, .4, 10, { line: false }); });
    disc(g, 0x2f6fb0, 1.9, 7.35, .68, .2, .14, 6, { line: false });
    print(g, 10.08, 19.2, [0, 0, .315], word => {
      [[LEFT, -3.95, "left", "L"], [RIGHT, 3.95, "right", "R"]].forEach(([names, x, al, side]) => names.forEach((n, i) => word(n, x, 7 - i - .02, .8, used.includes(side + i) ? "#ffd84d" : "#e8ebf2", al)));
      word("NodeMCU", 0, .35, .72); word("RST", -2.9, -6.45, .55); word("FLASH", 2.8, -6.45, .55);
    });
    /* The back: its tracks and its name, because the child turns it round. */
    for (const [x, y, w, h] of [[-1.6, 1.2, .16, 9], [-.8, 2.4, .16, 6.4], [1.2, -2, .16, 8.6], [2, 1, .16, 7], [-.2, 5.6, 1.4, .16], [2.9, 4.5, 1.8, .16], [-2.9, 5.7, 2.6, .16], [-2.4, -3.3, 1.8, .16], [2.3, -6.3, 2.2, .16]]) quad(g, 0x56657f, x, y, -.312, w, h, { r: [0, PI, 0] });
    print(g, 7.4, 3, [0, -.6, -.32], word => word("NodeMCU", 0, 0, 1.5), { px: 256, back: true });
    print(g, 3.6, 5.4, [0, 4.1, 1.41], word => { word("ESP", 0, 1.2, 1.25, "#4a5266"); word("8266", 0, -.1, .95, "#4a5266"); word("wifi", 0, -1.5, .9, "#1f7a4d"); }, { px: 128 });
  }

  /* ---------- the loose pieces ---------- */
  /* An LED: the dome up (+y), the long leg (+) at the right. ``legs`` false: its legs are drawn by the circuit. */
  function led(g, c, o = {}) {
    const dome = K.lathe([[1.16, 0], [1.16, .4], [.98, .42], [.98, 1.9], [.9, 2.32], [.68, 2.68], [.36, 2.9], [0, 2.97]], o.seg || 18);
    if (o.glass) { K.put(g, K.lathe([[0, 0], [1.18, 0], [1.18, .42], [.96, .44], [0, .44]], 22), c); K.put(g, dome, K.glass(c, .72)); box(g, METAL, -.36, 1.1, 0, .5, 1.3, .2, { line: false }); box(g, METAL, .3, 1, 0, .22, 1.1, .2, { line: false }); K.put(g, K.lathe([[.12, 0], [.36, .3], [.3, .3], [0, .12]], 8), METAL, { p: [-.3, 1.7, 0], line: false }); }
    else { K.put(g, dome, c); K.ball(g, 0xffffff, [-.4, 2.3, .55], [.16, .3, .1], { line: false, r: [-.6, -.5, .4] }); }
  }
  /* A resistor lying along x, with the four stripes that say how much it holds back. */
  const BANDS = { "220 Ω": [0xd32f2f, 0xd32f2f, 0x6d4c41, 0xc9a227], "1 kΩ": [0x6d4c41, 0x111111, 0xd32f2f, 0xc9a227], "2 kΩ": [0xd32f2f, 0x111111, 0xd32f2f, 0xc9a227] };
  function resistor(g, value, seg = 10) {
    const lie = { r: [0, 0, -PI / 2] }; K.put(g, K.lathe([[0, -1.25], [.36, -1.2], [.5, -.95], [.5, -.62], [.4, -.45], [.4, .45], [.5, .62], [.5, .95], [.36, 1.2], [0, 1.25]], seg), 0xe8d3a7, lie);
    BANDS[value].forEach((c, i) => { const x = [-.78, -.28, .16, .78][i], r = i % 3 ? .43 : .53; K.put(g, new T.CylinderGeometry(r, r, .2, seg, 1, true), c, { ...lie, p: [x, 0, 0], line: false }); });
  }
  /* The buzzer, its hole looking at +y; the long leg (+) at the left, under its cross. */
  function buzzer(g, r = 2, h = 3.2) {
    K.put(g, K.lathe([[0, 0], [r, 0], [r, h - .25], [r - .22, h], [.62, h], [.5, h - .5], [0, h - .5]], 24), 0x2a2850); K.put(g, new T.TorusGeometry(.62, .1, 5, 14), 0x8a8fa8, { p: [0, h, 0], r: [PI / 2, 0, 0], line: false }); K.put(g, drum(12), 0x0c0b1c, { p: [0, h - .4, 0], s: [.55, .04, .55], line: false });
    box(g, 0xffffff, -r * .66, h + .02, 0, .7, .06, .18, { line: false }); box(g, 0xffffff, -r * .66, h + .03, 0, .18, .06, .7, { line: false });
  }
  /* The distance sensor, looking at +z, its four pins down. */
  const SENSOR = ["VCC", "TRIG", "ECHO", "GND"];
  function sonar(g, words = true) {
    K.put(g, plate(17.7, 8, .6, .5, .06), 0x1565c0);
    for (const x of [-5.1, 5.1]) { K.put(g, K.lathe([[0, 0], [3.15, 0], [3.15, 4.4], [2.95, 4.6], [2.6, 4.6], [2.55, 4.1], [0, 4.1]], 26), 0xcfd5df, { p: [x, .3, .3], r: [PI / 2, 0, 0] }); disc(g, 0x4a5163, x, .3, 4.42, 2.5, .06, 18, { line: false }); K.put(g, new T.TorusGeometry(1.5, .1, 4, 16), 0x7d8696, { p: [x, .3, 4.48], line: false }); K.put(g, new T.TorusGeometry(.7, .1, 4, 12), 0x7d8696, { p: [x, .3, 4.48], line: false }); }
    K.put(g, plate(2.2, 1, .7, .5, .1), 0xdfe3ea, { p: [0, 2.9, .6], line: false }); box(g, 0x101218, 0, -.1, .5, 1.3, 2.4, .4, { line: false });
    box(g, 0x101218, -4.6, 0, -.5, 2.2, 1.4, .4, { line: false }); box(g, 0x101218, 0, 0, -.5, 2.2, 1.4, .4, { line: false }); box(g, 0x101218, 4.6, 0, -.5, 2.2, 1.4, .4, { line: false });
    box(g, 0x14161d, 0, -4.35, 0, 4.1, .9, .9, { line: false }); SENSOR.forEach((_, i) => box(g, GOLD, -1.5 + i, -5.4, 0, .24, 1.7, .24, { line: false }));
    if (words) print(g, 17.7, 8, [0, 0, .32], word => { word("HC-SR04", 0, 1.55, .95); SENSOR.forEach((n, i) => word(n, [-3.15, -1.05, 1.05, 3.15][i], -2.75, .62)); }, { px: 1024 });
  }
  /* The microphone module, its three pins at the right, in the order of the diagram. */
  const MIC = ["OUT", "GND", "VCC"];
  function mic(g, at = g) {
    K.put(g, plate(9, 6, .6, .6, .06), 0x7b2ff7); K.put(at, K.lathe([[0, 0], [2, 0], [2, 1.7], [1.85, 1.9], [1.6, 1.9], [1.55, 1.6], [0, 1.6]], 22), METAL, { p: [-1.6, 0, .3], r: [PI / 2, 0, 0] }); disc(at, 0x2b2b2b, -1.6, 0, 1.92, 1.56, .06, 16, { line: false });
    for (const [x, y] of [[0, 0], [.7, 0], [-.7, 0], [0, .7], [0, -.7]]) disc(at, 0x6e6e78, -1.6 + x, y, 1.96, .17, .04, 6, { line: false });
    box(g, 0x101218, 1.4, 1.9, .5, 1.2, .8, .4, { line: false }); box(g, 0x2f6fb0, 1.3, -1.9, .55, 1.2, 1.2, .5, { line: false }); K.put(g, new T.CylinderGeometry(.34, .34, .2, 8), GOLD, { p: [1.3, -1.9, .85], r: [PI / 2, 0, 0], line: false });
    box(g, 0x14161d, 4.2, 0, .4, .9, 3, .9, { line: false }); MIC.forEach((_, i) => box(g, GOLD, 5.4, 1 - i, .4, 1.7, .24, .24, { line: false }));
    for (let i = 0; i < 3; i++) disc(g, METAL, 4.2, 1 - i, -.36, .3, .16, 8, { line: false }); for (const y of [.8, -.8]) disc(g, METAL, -1.6, y, -.36, .34, .16, 8, { line: false }); quad(g, 0xb48cff, 1.2, .8, -.312, 5, .16, { r: [0, PI, 0] }); quad(g, 0xb48cff, 1.2, -.8, -.312, 5, .16, { r: [0, PI, 0] });
    print(g, 9, 6, [0, 0, .32], word => MIC.forEach((n, i) => word(n, 3.65, 1 - i, .72, "#fff", "right")), { px: 256 });
  }

  /* ---------- the breadboard and the name of each of its holes: «j22», «-27» (the blue line at the right)… ---------- */
  const COL = "abcde fghij", colX = c => { const i = COL.indexOf(c); return i < 5 ? i - 5.5 : i - 4.5; }, rowY = r => 15.5 - r, railRow = r => (r - 1) % 6 !== 5;
  const RAIL = { "-": 8.5, "+": 9.5, "l-": -9.5, "l+": -8.5 };
  function hole(name) { const m = /^(l?[-+]|[a-j])(\d+)$/.exec(name), r = +m[2]; if (r < 1 || r > 30 || (RAIL[m[1]] && !railRow(r))) throw Error("no hole " + name); return [RAIL[m[1]] === undefined ? colX(m[1]) : RAIL[m[1]], rowY(r), 0]; }
  /* z = 0 is its face; its four blocks are apart so that the grooves are real. */
  function breadboard(g) {
    K.put(g, plate(21.8, 32.4, 2.4, .7, .1), 0xeceae2, { p: [0, 0, -2.1] });
    K.put(g, plate(19, 29.6, .3, .4, .04), 0xf2d27a, { p: [0, 0, -3.35], line: false });
    for (const x of [-3.5, 3.5]) box(g, 0xfaf8f2, x, 0, -.5, 5.9, 31.6, 1, { line: false }); for (const x of [-9, 9]) { box(g, 0xfaf8f2, x, 0, -.5, 3.3, 31.6, 1, { line: false }); quad(g, 0x2b6fd6, x - 1.3 * (x < 0 ? 1 : 1), 0, .012, .16, 29.6); quad(g, 0xe53935, x + 1.3, 0, .012, .16, 29.6); }
    for (let r = 1; r <= 30; r++) { for (const c of "abcdefghij") quad(g, 0x4a4b58, colX(c), rowY(r), .012, .4, .4); if (railRow(r)) for (const k in RAIL) quad(g, 0x4a4b58, RAIL[k], rowY(r), .012, .4, .4); }
    for (const y of [15.3, -15.3]) for (const x of [-9, 9]) { quad(g, 0x2b6fd6, x - .5, y, .012, .5, .14); quad(g, 0xe53935, x + .5, y, .012, .5, .14); quad(g, 0xe53935, x + .5, y, .013, .14, .5); }
  }

  /* ---------- the cables ---------- */
  /* From a to b; ``da``/``db`` say where each plug points out to. ``rise``: how far it arches; ``via``: a point to pass by. */
  function cable(g, color, a, b, o = {}) {
    const A = new T.Vector3(...a), B = new T.Vector3(...b), da = new T.Vector3(...(o.da || [0, 0, 1])), db = new T.Vector3(...(o.db || [0, 0, 1])), L = 1.9, rise = o.rise || 3;
    const pts = [A.clone().addScaledVector(da, L * .8), A.clone().addScaledVector(da, L + .7)]; (o.via || [A.clone().lerp(B, .5).setZ(Math.max(A.z, B.z) + rise).toArray()]).forEach(v => pts.push(new T.Vector3(...v))); pts.push(B.clone().addScaledVector(db, L + .7), B.clone().addScaledVector(db, L * .8));
    K.put(g, K.tube(pts.map(v => v.toArray()), .36, false, o.seg || 26), color, { line: false });
    for (const [p, d] of [[A, da], [B, db]]) { const m = K.put(g, BOX, PLUG, { s: [.86, L, .86], line: false }); m.position.copy(p).addScaledVector(d, L / 2 + .06); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d); stick(g, GOLD, p.clone().addScaledVector(d, -.9).toArray(), p.clone().addScaledVector(d, .1).toArray(), .13, 4); }
  }
  /* A piece with two legs in two holes: a resistor lying down or an LED with its dome towards whoever looks. */
  function lying(g, value, a, b) {
    const A = new T.Vector3(...a), B = new T.Vector3(...b), n = group(g, A.clone().lerp(B, .5).setZ(.62).toArray(), 1, [0, 0, Math.atan2(B.y - A.y, B.x - A.x)]), h = A.distanceTo(B) / 2; resistor(n, value, 8);
    for (const s of [-1, 1]) { stick(n, METAL, [s * 1.1, 0, 0], [s * h, 0, 0], .11, 4); stick(n, METAL, [s * h, 0, .08], [s * h, 0, -1.4], .11, 4); }
  }
  function standing(g, c, a, b) { const x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2; led(group(g, [x, y, 1.5], 1, [PI / 2, 0, 0]), c, { seg: 14 }); for (const p of [a, b]) { const q = [x + Math.sign(p[0] - x) * .5, y, 1.5]; stick(g, METAL, q, [p[0], p[1], .7], .12, 4); stick(g, METAL, [p[0], p[1], .72], [p[0], p[1], -.8], .12, 4); } }

  /* The first pin of the NodeMCU goes in row 15: fifteen pins, rows 15 to 29, columns b and i. One hole of each pin stays
     free, in the columns a and j, and that is where the cables go. */
  const FIRST = 15, pinHole = (side, i) => (side === "L" ? "a" : "j") + (FIRST + i);
  /* The circuit. ``join``: which hole or which pin of a piece each end is in; ``pin``: the pin of the NodeMCU it is for.
     Colours: the ones of today's diagram. Each step is one movement of the scene. */
  const CIRCUIT = {
    leds: [
      { id: "red", label: "El LED rojo, a D5", pin: "R7", tag: "D5", parts: [{ cable: 0xff4f4f, a: "j22", b: "i2", via: [[6.3, -1, 4.6], [5.3, 6, 5]] }, { resistor: "220 Ω", a: "g2", b: "g5" }, { led: RED, name: "red", a: "j5", b: "-5" }] },
      { id: "yellow", label: "El LED amarillo, a D6", pin: "R8", tag: "D6", parts: [{ cable: 0xe0a800, a: "j23", b: "i4", via: [[5.6, -2, 5.2], [4.3, 5, 5.2]] }, { resistor: "220 Ω", a: "f4", b: "f8" }, { led: YELLOW, name: "yellow", a: "j8", b: "-8" }] },
      { id: "green", label: "El LED verde, a D7", pin: "R9", tag: "D7", parts: [{ cable: 0x22d47b, a: "j24", b: "i7", via: [[4.9, -3, 5.6], [3.7, 3.5, 5]] }, { resistor: "220 Ω", a: "g7", b: "g11" }, { led: GREEN, name: "green", a: "j11", b: "-11" }] },
      { id: "gnd", label: "La fila azul, a GND", pin: "R6", tag: "GND", parts: [{ cable: INK, a: "j21", b: "-20", rise: 3.4 }] }
    ],
    buzzer: [{ id: "buzzer", label: "El zumbador, a D8", pin: "R10", tag: "D8", parts: [{ buzzer: true, a: "j25", b: "-27" }] }],
    mic: [
      { id: "out", label: "OUT, a A0", pin: "L0", tag: "A0", parts: [{ cable: 0x00897b, a: "a15", b: "mic.OUT", rise: 2 }] },
      { id: "micgnd", label: "GND, a GND", pin: "L9", tag: "GND", parts: [{ cable: INK, a: "a24", b: "mic.GND", via: [[-9.6, -7.4, 3.4], [-12, -3, 2.4]] }] },
      { id: "micvcc", label: "VCC, a 3V3", pin: "L10", tag: "3V3", parts: [{ cable: 0xe53935, a: "a25", b: "mic.VCC", via: [[-10.2, -9.4, 4.2], [-13.4, -6, 2.8]] }] }
    ],
    sonar: [
      { id: "vcc", label: "VCC, a VIN (5 V)", pin: "L14", tag: "VIN", parts: [{ cable: 0xe53935, a: "a29", b: "sonar.VCC", via: [[-10, -12, 4.4], [-12.2, 0, 3.6], [-9.5, 14.5, 3.2]] }] },
      { id: "sgnd", label: "GND, a la fila azul", pin: "R6", tag: "GND", parts: [{ cable: INK, a: "-3", b: "sonar.GND", via: [[7.8, 16.6, 4]] }] },
      { id: "trig", label: "TRIG, a D1", pin: "R1", tag: "D1", parts: [{ cable: 0xfb8c00, a: "j16", b: "sonar.TRIG", via: [[6, 5, 7.8], [3.4, 14, 7]] }] },
      { id: "echo", label: "ECHO, con la de 1 kΩ, a D2", pin: "R2", tag: "D2", parts: [{ cable: 0x8e24aa, a: "c1", b: "sonar.ECHO", rise: 3 }, { resistor: "1 kΩ", a: "d1", b: "g1" }, { cable: 0x8e24aa, a: "j17", b: "h1", via: [[5.2, 3, 6.8], [3.4, 9.6, 6.6]] }] },
      { id: "divider", label: "La de 2 kΩ, de D2 a GND", pin: "R2", tag: "2 kΩ", parts: [{ resistor: "2 kΩ", a: "j1", b: "-1" }] }
    ]
  };
  K.lab = { BOARD_AT: [0, rowY(FIRST + 7), 1.3], LEFT, RIGHT, FIRST, CIRCUIT, SENSOR, MIC, hole, pinHole, nodemcu, led, resistor, buzzer, sonar, mic, breadboard, cable, box, quad, disc, stick, plate, print, group, glow };

  /* ---------- each piece on its own ---------- */
  const HIDE = .001, SHOW = 1 / HIDE - 1, tiny = n => { n.scale.setScalar(HIDE); return n; }, show = (a, n, k = 1) => { for (const x of ["sx", "sy", "sz"]) a(n, x, SHOW * k); };

  K.define("nodemcu", {
    kind: "thing", name: "La placa NodeMCU", today: "../3d/models/inventos/hoy/placa.svg",
    build(K) {
      const r = K.rig(), s = .066, g = group(r.body, [0, .72, 0], s), cap = r.add("flash", r.body, [0, .72, 0]), on = tiny(r.add("blue", r.body, [1.9 * s, .72 + 7.35 * s, .07]));
      nodemcu(g, [], n => n === "flash" ? group(cap, [0, 0, 0], s) : g); K.ball(on, 0, [0, 0, 0], .03); on.children[0].material = glow(0x7fd4ff, 1); on.children[0].userData = { own: true }; K.ball(on, 0, [0, 0, 0], .1); on.children[1].material = glow(0x3aa8ff, .4); on.children[1].userData = { own: true };
      r.anchor("eyes", r.body, [0, .72 + 5.2 * s, .1]).userData.size = .062; return r;
    },
    moves: {
      viva: { dur: 2.4, label: "Estoy viva", f(a, k) { const n = Math.floor(k * 6); if (n % 2 === 0) show(a, "blue"); a("body", "y", .05 * up(k * 3 % 1)); } },
      flash: { dur: 1.2, label: "Botón FLASH", f(a, k) { const q = up(k * 2 % 1); a("flash", "z", -.018 * q); a("body", "rx", .12 * q); a("body", "ry", -.35 * up(k)); } },
      reves: { dur: 3, label: "Mírala por detrás", f(a, k) { const q = ease(k * 3) - ease(k * 3 - 2); a("root", "ry", PI * q); a("body", "rx", -.3 * q); } }
    }
  });

  const COLORS = { rojo: RED, amarillo: YELLOW, verde: GREEN };
  K.define("led", {
    kind: "thing", name: "LED rojo, amarillo y verde", today: "../3d/models/inventos/hoy/led-rojo.svg", stages: ["rojo", "amarillo", "verde"],
    build(K, o) {
      const r = K.rig(), s = .235, c = COLORS[o.stage], g = group(r.body, [0, .52, 0], s), on = tiny(r.add("on", r.body, [0, .9, 0]));
      led(g, c, { glass: true });
      /* The long leg is the + one: that is how a child tells them apart. */
      stick(g, 0xb4bbc8, [.5, .05, 0], [.5, -2.1, 0], .13, 6); stick(g, 0xb4bbc8, [-.5, .05, 0], [-.5, -1.45, 0], .13, 6);
      for (const [x, y, tint] of [[1.15, -1.5, 0xe53935], [-1.15, -.95, INK]]) { disc(g, tint, x, y, 0, .46, .22, 14); for (const z of [.12, -.12]) { box(g, 0xffffff, x, y, z, .54, .15, .03, { line: false }); if (x > 0) box(g, 0xffffff, x, y, z, .15, .54, .04, { line: false }); } }
      const m = K.put(on, K.egg(.21, .3, 0), glow(new T.Color(c).lerp(new T.Color(0xffffff), .45).getHex(), .85), { p: [0, 0, 0] }); K.ball(on, 0, [0, .02, 0], .5).material = glow(c, .3); on.children[1].userData = { own: true };
      r.anchor("eyes", r.body, [0, .85, .23]).userData.size = .068; return r;
    },
    moves: {
      enciende: { dur: 2.2, label: "Enciende", f(a, k) { const q = clamp(Math.min(k * 8, (1 - k) * 8)); if (q > .02) show(a, "on", q); a("body", "sy", .08 * up(k * 6)); } },
      parpadea: { dur: 2.4, label: "Parpadea", f(a, k) { if (k * 5 % 1 < .5) show(a, "on"); a("body", "y", .04 * up(k * 5 % 1)); } },
      reves: { dur: 2.8, label: "Al revés no luce", f(a, k) { const q = ease(k * 4) - ease(k * 4 - 3); a("root", "ry", PI * q); a("body", "rz", k > .3 && k < .7 ? .1 * sin(k * 60) : 0); } }
    }
  });

  K.define("resistencia", {
    kind: "thing", name: "Resistencias de 220 Ω, 1 kΩ y 2 kΩ", today: "../3d/models/inventos/hoy/resistencia.svg", stages: ["220 Ω", "1 kΩ", "2 kΩ"],
    build(K, o) {
      const r = K.rig(), s = .36, g = group(r.body, [0, .62, 0], s); resistor(g, o.stage, 20);
      for (const d of [-1, 1]) { K.put(g, K.tube([[d * 1.15, 0, 0], [d * 1.7, 0, 0], [d * 1.95, -.25, 0], [d * 2, -.8, 0], [d * 2, -1.6, 0]], .09, false, 12), 0xb4bbc8, { line: false }); }
      /* The current: it runs up to the resistor and leaves slowly, like a tap half closed. */
      for (let i = 0; i < 5; i++) { const e = tiny(r.add("spark" + i, r.body, [0, .62, 0])); K.ball(e, 0xffd23d, [0, 0, 0], .055); }
      r.anchor("eyes", r.body, [0, .63, .16]).userData.size = .07; return r;
    },
    moves: { frena: { dur: 4, label: "Frena la corriente", f(a, k, t) {
      for (let i = 0; i < 3; i++) { const q = (k * 9 + i / 3) % 1; if (q > .04 && q < .96) { show(a, "spark" + i); a("spark" + i, "x", -1.15 + .68 * q); a("spark" + i, "y", .02 * sin(t * 30 + i)); } }
      for (let i = 0; i < 2; i++) { const q = (k * 2.5 + i / 2) % 1; if (q > .04 && q < .96) { show(a, "spark" + (3 + i)); a("spark" + (3 + i), "x", .5 + .65 * q); } }
      a("body", "sx", .05 * sin(t * 18) * up(k)); a("body", "rz", .03 * sin(t * 9) * up(k)); } } }
  });

  K.define("zumbador", {
    kind: "thing", name: "Zumbador", today: "../3d/models/inventos/hoy/zumbador.svg",
    build(K) {
      const r = K.rig(), s = .2, tilt = r.add("tilt", r.body, [0, .52, 0]), g = group(tilt, [0, -.1, 0], s); tilt.rotation.x = .62; buzzer(g, 2.3, 2.7);
      stick(g, 0xb4bbc8, [-1.4, 0, 0], [-1.4, -1.9, 0], .13, 6); stick(g, 0xb4bbc8, [1.4, 0, 0], [1.4, -1.3, 0], .13, 6);
      for (let i = 0; i < 3; i++) { const w = tiny(r.add("wave" + i, tilt, [0, .6, 0])); K.put(w, new T.TorusGeometry(.3, .022, 5, 22), 0xb06be0, { r: [PI / 2, 0, 0], line: false }); }
      r.anchor("eyes", tilt, [0, .2, .465]).userData.size = .1; return r;
    },
    moves: { pita: { dur: 1.8, label: "Pita", f(a, k, t) { for (let i = 0; i < 3; i++) { const q = (k * 3 + i / 3) % 1; if (q > .06 && k < .95) { show(a, "wave" + i, .4 + q); a("wave" + i, "y", .5 * q); } } a("tilt", "x", .016 * sin(t * 90)); a("body", "sy", .03 * sin(t * 40)); a("body", "y", .05 * up(k * 6 % 1)); } } }
  });

  K.define("sensor", {
    kind: "thing", name: "Sensor de distancia HC-SR04", today: "../3d/models/inventos/hoy/sensor.svg",
    build(K) {
      const r = K.rig(), s = .08; sonar(group(r.body, [0, .55, 0], s));
      for (const n of ["go", "back"]) { const w = tiny(r.add(n, r.body, [(n === "go" ? -5.1 : 5.1) * s, .57, .45])); K.put(w, new T.TorusGeometry(.2, .02, 5, 24), n === "go" ? 0xfb8c00 : 0x8e24aa, { line: false }); }
      r.anchor("eyes", r.body, [0, .73, .09]).userData.size = .05; return r;
    },
    /* It shouts through one eye and listens to the echo with the other: TRIG in orange and ECHO in purple, as their cables. */
    moves: { eco: { dur: 2.6, label: "Grita y escucha", f(a, k) { const g = k * 2 % 1, out = g < .5, q = out ? g * 2 : (g - .5) * 2, n = out ? "go" : "back"; if (q > .03 && q < .97) { show(a, n, out ? .6 + q * .9 : 1.5 - q * .9); a(n, "z", out ? 1.3 * q : 1.3 * (1 - q)); a(n, "x", (out ? 1 : -1) * .4 * (out ? q : 1 - q)); } a("body", "z", out ? -.05 * up(q * 2) : 0); a("body", "ry", .06 * sin(k * 12)); } } }
  });

  K.define("modulo-microfono", {
    kind: "thing", name: "Módulo de micrófono", today: "../3d/models/inventos/hoy/modulo-microfono.svg",
    build(K) {
      const r = K.rig(), s = .115, g = group(r.body, [-.06, .5, 0], s), cap = r.add("capsule", r.body, [-.06 - 1.6 * s, .5, 0]); mic(g, group(cap, [1.6 * s, 0, 0], s));
      for (let i = 0; i < 2; i++) { const w = tiny(r.add("wave" + i, r.body, [-.24, .5, .3])); K.put(w, new T.TorusGeometry(.26, .022, 5, 24), 0x00a591, { line: false }); }
      r.anchor("eyes", cap, [0, .02, .245]).userData.size = .075; return r;
    },
    moves: { oye: { dur: 2.2, label: "Oye un ruido", f(a, k, t) { for (let i = 0; i < 2; i++) { const q = (k * 3 + i / 2) % 1; if (q > .05 && k < .95) { show(a, "wave" + i, 1.6 - q * 1.1); a("wave" + i, "z", .7 * (1 - q)); } } const b = up(k * 6 % 1); for (const x of ["sx", "sy"]) a("capsule", x, .14 * b); a("capsule", "sz", .3 * b); a("body", "rz", .03 * sin(t * 30) * b); } } }
  });

  K.define("cables", {
    kind: "thing", name: "Cables", 
    build(K) {
      const r = K.rig(), s = .072; [0xe53935, 0xfb8c00, 0xffc83d, 0x22b86a, 0x1e88e5, 0x23214a].forEach((c, i) => {
        const j = r.add("c" + i, r.body, [0, .13, .25 - i * .1]), w = 3.2 + i * 1.1, h = 5.6 + i * 1.45, g = group(j, [0, 0, 0], s); cable(g, c, [-w, 0, 0], [w, 0, 0], { da: [0, 1, 0], db: [0, 1, 0], via: [[-w * .72, h * .78, 0], [0, h, 0], [w * .72, h * .78, 0]], seg: 22 }); });
      r.anchor("eyes", r.c0, [0, 5.6 * s, .04]).userData.size = .07; return r;
    },
    moves: { enchufa: { dur: 2.6, label: "¡A enchufar!", f(a, k) { for (let i = 0; i < 6; i++) { const q = clamp(k * 2.2 - i * .2); a("c" + i, "y", .3 * up(q)); a("c" + i, "sy", -.12 * up(q * 1.2 - .2) + .1 * up(q)); } } } }
  });

  K.define("protoboard", {
    kind: "thing", name: "Placa de pruebas (protoboard)",
    build(K) {
      const r = K.rig(), s = .04, g = group(r.body, [0, .72, 0], s); breadboard(g);
      const bar = (n, c, x, y, w, h) => { const j = tiny(r.add(n, r.body, [x * s, .72 + y * s, .012])); K.put(j, plate(w * s, h * s, .03, .35 * s, .006), c, { line: false }); };
      bar("five", 0xffb000, -3.5, rowY(8), 5.4, 1.2); bar("five2", 0x1fa463, 3.5, rowY(8), 5.4, 1.2); bar("minus", 0x2b6fd6, 8.5, 0, .9, 30); bar("plus", 0xe53935, 9.5, 0, .9, 30);
      r.anchor("eyes", r.body, [0, .72 + 9.5 * s, .035]).userData.size = .07; return r;
    },
    /* Which holes are joined underneath: what a child has to know to use it. */
    moves: {
      cinco: { dur: 3.2, label: "Cinco agujeros unidos", f(a, k) { if (k < .94) { show(a, "five"); a("five", "y", -.04 * Math.floor(k * 8)); if (k > .3) { show(a, "five2"); a("five2", "y", -.04 * Math.floor(k * 8)); } } a("body", "ry", .25 * up(k)); } },
      filas: { dur: 2.8, label: "La fila azul y la roja", f(a, k) { if (k < .94) { if (k * 6 % 1 < .7) show(a, "minus"); if (k > .4 && k * 6 % 1 < .7) show(a, "plus"); } a("body", "ry", -.3 * up(k)); } }
    }
  });

  /* ---------- the circuit, wired step by step ---------- */
  const SONAR_AT = [2, 26, -1.6], MIC_AT = [-20.6, -3.4, -2.2], P = .13;
  /* Where an end of a cable is, and which way its plug points out: a hole, or a pin of the sensor or of the microphone. */
  function end(name) {
    const [piece, pin] = name.split(".");
    if (piece === "sonar") return { p: [SONAR_AT[0] - 1.5 + SENSOR.indexOf(pin), SONAR_AT[1] - 5.9, SONAR_AT[2]], d: [0, -1, 0] };
    if (piece === "mic") return { p: [MIC_AT[0] + 5.9, MIC_AT[1] + 1 - MIC.indexOf(pin), MIC_AT[2] + .4], d: [1, 0, 0] };
    return { p: hole(name), d: [0, 0, 1] };
  }
  K.lab.end = end;
  function part(g, q) {
    const a = end(q.a), b = end(q.b);
    if (q.cable !== undefined) cable(g, q.cable, a.p, b.p, { da: a.d, db: b.d, via: q.via, rise: q.rise });
    else if (q.resistor) lying(g, q.resistor, a.p, b.p); else if (q.led) standing(g, q.led, a.p, b.p);
    else if (q.buzzer) { const c = [7.4, rowY(26.2), .35]; buzzer(group(g, c, 1, [PI / 2, 0, 0]), 2, 3.2); for (const [p, x] of [[a.p, -1.4], [b.p, 1.4]]) { stick(g, METAL, [c[0] + x, c[1], .3], [p[0], p[1], .25], .13, 4); stick(g, METAL, [p[0], p[1], .3], [p[0], p[1], -.8], .13, 4); } }
  }
  /* ``steps``: the groups of cables that go in one by one; ``done``: what was already wired. */
  function circuit(K, steps, done) {
    const r = K.rig(), all = [...done, ...steps].flatMap(n => CIRCUIT[n]), sound = [...done, ...steps].includes("sonar"), ear = [...done, ...steps].includes("mic");
    const x0 = ear ? -27 : -13, x1 = 13, y1 = sound ? 32 : 18.4, y0 = -19.6, tilt = group(r.body, [-(x0 + x1) / 2 * P, 2.95, 0], P, [-.17, 0, 0]);
    /* The wooden stand: everything is held up, so that it is seen from the front and one can go round it. */
    K.put(tilt, K.thick(K.round(x1 - x0, y1 - y0, 1.4), 1.2, .25, 4), [0xf0c890, 0xe4b679, 0xd5a265], { p: [(x0 + x1) / 2, (y0 + y1) / 2, -4.2] }); K.put(tilt, plate(x1 - x0 + 1.6, 1.8, 5.8, .5, .2), 0xc98f52, { p: [(x0 + x1) / 2, y0 - .6, -2.7] });
    for (const x of [x0 + 5, x1 - 5]) K.rod(tilt, 0xc98f52, [x, y1 - 7, -4.8], [x, y0 + .7, -18.5], .62);
    breadboard(tilt); if (sound) { sonar(group(tilt, SONAR_AT)); for (const x of [-7.6, 7.6]) for (const y of [-3.2, 3.2]) stick(tilt, GOLD, [SONAR_AT[0] + x, SONAR_AT[1] + y, -3.7], [SONAR_AT[0] + x, SONAR_AT[1] + y, -1.6], .35, 6); }
    if (ear) { mic(group(tilt, MIC_AT)); for (const x of [-3.8, 3]) for (const y of [-2.3, 2.3]) stick(tilt, GOLD, [MIC_AT[0] + x, MIC_AT[1] + y, -3.7], [MIC_AT[0] + x, MIC_AT[1] + y, -2.2], .35, 6); }
    const chip = r.add("board", tilt, K.lab.BOARD_AT); nodemcu(chip, all.map(s => s.pin));
    done.flatMap(n => CIRCUIT[n]).forEach(s => s.parts.forEach(q => part(tilt, q)));
    steps.flatMap(n => CIRCUIT[n]).forEach(s => s.parts.forEach((q, i) => { const a = end(q.a).p, b = end(q.b).p, c = a.map((v, j) => (v + b[j]) / 2), j = r.add(s.id + i, tilt, c); part(group(j, c.map(v => -v)), q); }));
    all.forEach(s => s.parts.forEach(q => { if (!q.led) return; const a = end(q.a).p, b = end(q.b).p, j = tiny(r.add("lit-" + q.name, tilt, [(a[0] + b[0]) / 2, a[1], 3])); const h = K.ball(j, 0, [0, 0, 0], 2.5), c = K.ball(j, 0, [0, 0, .1], [1.2, 1.2, 1.75]); h.material = glow(q.led, .34); c.material = glow(new T.Color(q.led).lerp(new T.Color(0xffffff), .4).getHex(), .9); h.userData = c.userData = { own: true }; }));
    /* What points at the two ends of the cable, and the sign with the name of the pin over the metal lid. */
    for (const n of ["ringA", "ringB"]) { const j = tiny(r.add(n, tilt, [0, 0, .35])); K.put(j, new T.TorusGeometry(1.15, .2, 5, 18), 0xffd84d); }
    const sign = tiny(r.add("sign", tilt, [0, rowY(FIRST + 7) + 4.4, 4.6])); K.put(sign, plate(6.2, 3.6, .8, .8, .15), 0xffd84d); [...new Set(steps.flatMap(n => CIRCUIT[n]).map(s => s.tag))].forEach(n => { const j = tiny(r.add("tag-" + n, sign, [0, 0, .43])); print(j, 5.6, 3, [0, 0, 0], word => word(n, 0, 0, n.length > 2 ? 2.2 : 2.7, "#23214a"), { px: 256 }); });
    const usb = r.add("usb", tilt, [0, -16.6, 2.1]); K.put(usb, plate(3.2, 3, 1.7, .4, .12), 0x2b2d42, { p: [0, -1.9, 0] }); K.put(usb, K.tube([[0, -3.2, 0], [0, -4.3, .8], [1.4, -5.3, 2], [4.6, -5.5, 1.6], [7.4, -5.2, -1.6], [8, -4.6, -8]], .5), 0x2b2d42, { line: false });
    if (sound) for (const n of ["go", "back"]) { const j = tiny(r.add(n, tilt, [SONAR_AT[0] + (n === "go" ? -5.1 : 5.1), SONAR_AT[1] + .3, 4])); K.put(j, new T.TorusGeometry(2.6, .26, 5, 22), n === "go" ? 0xfb8c00 : 0x8e24aa, { line: false }); }
    if (ear) { const j = tiny(r.add("noise", tilt, [MIC_AT[0] - 1.6, MIC_AT[1], 1])); K.put(j, new T.TorusGeometry(2.6, .26, 5, 22), 0x00a591, { line: false }); }
    { const j = tiny(r.add("beep", tilt, [7.4, rowY(26.2), 4])); K.put(j, new T.TorusGeometry(1.5, .2, 5, 18), 0xb06be0, { line: false }); }
    return r;
  }
  /* One movement for each step: what comes later is taken away, and its pieces go in one after another. */
  function wiring(steps, done, last) {
    /* While it is being wired it comes closer: on a phone, the name of a pin would be too small otherwise. */
    const near = steps.includes("mic") ? [1.55, .55, 1.1] : steps.includes("sonar") ? [1.42, -.03, 1.35] : [1.75, -.45, 1.35], zoom = (a, k) => { const e = ease(k * 5); for (const x of ["sx", "sy", "sz"]) a("root", x, (near[0] - 1) * e); a("root", "x", near[1] * e); a("root", "y", -near[2] * near[0] * .75 * e); };
    const list = steps.flatMap(n => CIRCUIT[n]), moves = {}, gone = (a, n) => { for (const x of ["sx", "sy", "sz"]) a(n, x, -.999); };
    const put = (a, s, k) => { const n = s.parts.length, u = clamp(k * 9);
      s.parts.forEach((q, i) => { const e = clamp(k * (n + .35) - i), name = s.id + i, fall = ease(e * 1.5); if (e <= 0) return gone(a, name); a(name, "z", 9 * (1 - fall)); if (e < .18) for (const x of ["sx", "sy", "sz"]) a(name, x, e / .18 - .999); const b = up((e - .66) * 3); a(name, "sz", -.1 * b);
        if (e < 1 || (i === n - 1 && k < 1)) { const A = end(q.a).p, B = end(q.b).p, big = .8 + .35 * Math.abs(sin(e * 14)); if (e > 0 && e <= 1) [["ringA", A], ["ringB", B]].forEach(([r, p]) => { show(a, r, big); a(r, "x", p[0]); a(r, "y", p[1]); a(r, "z", p[2]); }); } });
      if (u > .02) { show(a, "sign", u); show(a, "tag-" + s.tag); } };
    moves.placa = { dur: 1.6, hold: true, label: "La placa, a caballo de la ranura", f(a, k) { zoom(a, k); list.forEach(s => s.parts.forEach((q, i) => gone(a, s.id + i))); gone(a, "usb"); const e = ease(k * 1.3); a("board", "z", 11 * (1 - e)); a("board", "rx", -.5 * (1 - e)); a("board", "sz", -.06 * up(k * 4 - 3)); } };
    list.forEach((s, i) => { moves["paso" + (i + 1)] = { dur: 1.1 + 1.1 * s.parts.length, hold: true, label: `${i + 1}. ${s.label}`, f(a, k) { zoom(a, 1); gone(a, "usb"); list.forEach((q, j) => { if (j > i) q.parts.forEach((_, m) => gone(a, q.id + m)); }); put(a, s, k); } }; });
    const cost = list.map(s => s.parts.length + .4), total = cost.reduce((x, y) => x + y, 0);
    moves.todo = { dur: total * .95 + .8, label: "Móntalo entero", f(a, k) { zoom(a, Math.min(k * 4, (1 - k) * 8)); gone(a, "usb"); let at = 0; const q = k * (total + .6); list.forEach((s, i) => { const e = (q - at) / cost[i]; at += cost[i]; if (e <= 0) s.parts.forEach((_, m) => gone(a, s.id + m)); else if (e < 1) put(a, s, e); }); } };
    return { ...moves, ...last };
  }
  const plug = (a, k) => { const e = ease(k * 6); a("usb", "y", -5 * (1 - e)); a("usb", "z", 3 * (1 - e)); };
  /* At rest it is switched on, as the invention it is. */
  const lamp = (r, n) => { const j = r["lit-" + n]; if (j) { j.visible = true; j.scale.setScalar(1); } }, light = cycle => (r, t, m) => { if (!m.now) cycle(t).forEach(n => lamp(r, n)); };
  const beep = (a, q) => { if (q > .05 && q < .95) { show(a, "beep", .7 + q * 1.5); a("beep", "z", 5 * q); } };

  K.define("montaje-semaforo", {
    kind: "scene", name: "Montar el semáforo, cable a cable", today: "../3d/models/inventos/hoy/montar-semaforo.svg",
    build: K => circuit(K, ["leds", "buzzer"], []), tick: light(t => { const q = t % 7; return [q < 3 ? "green" : q < 4 ? "yellow" : "red"]; }),
    /* As when it starts up: red, yellow and green, each with its note. */
    moves: wiring(["leds", "buzzer"], [], { enciende: { dur: 4.4, label: "¡Enchufa el USB!", f(a, k) { plug(a, k); const q = (k - .2) * 1.25; ["red", "yellow", "green"].forEach((n, i) => { const e = q * 4 - i; if (e > 0 && (e < 1 || q > .75)) { show(a, "lit-" + n); if (e < 1) beep(a, e); } }); } } })
  });
  K.define("montaje-sonometro", {
    kind: "scene", name: "Montar el sonómetro, cable a cable", today: "../3d/models/inventos/hoy/montar-sonometro.svg",
    build: K => circuit(K, ["mic"], ["leds"]), tick: light(t => { const q = t % 6; return [q < 3.4 ? "green" : q < 4.6 ? "yellow" : "red"]; }),
    moves: wiring(["mic"], ["leds"], { escucha: { dur: 4.4, label: "¡Enchúfalo y da una palmada!", f(a, k) { plug(a, k); const q = (k - .2) * 1.25; if (q < 0) return; const e = q * 5 % 1; if (e > .05 && e < .9) { show(a, "noise", 2.2 - e * 1.4); a("noise", "z", 5 * (1 - e)); } show(a, "lit-" + (q < .35 ? "green" : q < .6 ? "yellow" : "red")); } } })
  });
  K.define("montaje-fantasmas", {
    kind: "scene", name: "Montar el detector de fantasmas, cable a cable", today: "../3d/models/inventos/hoy/montar-fantasmas.svg",
    build: K => circuit(K, ["sonar", "buzzer"], ["leds"]), tick: light(t => { const q = t % 6; return [q < 3 ? "green" : q < 4.4 ? "yellow" : "red"]; }),
    moves: wiring(["sonar", "buzzer"], ["leds"], { detecta: { dur: 5, label: "¡Enchúfalo y a cazar!", f(a, k) { plug(a, k); const q = (k - .16) * 1.19; if (q < 0) return; const e = q * 4 % 1, out = e < .5, w = out ? e * 2 : e * 2 - 1, n = out ? "go" : "back"; if (w > .05 && w < .95) { show(a, n, out ? .8 + w * .6 : 1.4 - w * .6); a(n, "z", 9 * (out ? w : 1 - w)); a(n, "x", (out ? 4 * w : -4 * (1 - w))); } show(a, "lit-" + (q < .35 ? "green" : q < .65 ? "yellow" : "red")); if (q > .65) beep(a, q * 12 % 1); } } })
  });
})();
