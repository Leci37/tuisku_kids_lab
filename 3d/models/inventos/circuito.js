/* The electronic pieces one by one, and the circuit wired cable by cable. The pieces are made in ``_3_piezas.js``.
   ``m3d.lab`` keeps the board, the holes and the list of cables: ``check_wiring.mjs`` reads it to compare every pin with
   web/esquema.js and laboratorio/config.h. Nobody writes a pin twice: the drawing is made from that same list. */
(function () {
  "use strict";
  if (!window.m3d || !window.m3d.lab) return;
  const K = window.m3d, T = K.T, W = K.taller, L = K.lab, L2 = L, { clamp, ease, up, once, put, rbox, plate, lathe, pipe, ring, ball, group, print, light, halo, tiny, show, zoom, screw } = W, PI = Math.PI, sin = Math.sin, cos = Math.cos;
  const { RED, YELLOW, GREEN, INK, STEEL, TIN, GOLD, SENSOR, MIC, hole, rowY, nodemcu, led, shine, resistor, buzzer, sonar, mic, breadboard, cable, box, FACE } = L;
  /* A ring of light that goes out: sound, noise, an echo. */
  const wave = (j, R, r, color, o = {}) => { put(j, ring(R, r, { seg: 56, sides: 10 }), 0xffffff, light(color, 1.5), { r: o.r || [0, 0, 0] }); put(j, ring(R, r * 2.6, { seg: 56, sides: 10 }), 0xffffff, light(color, .8, .22), { r: o.r || [0, 0, 0] }); };
  /* A bent leg of tinned wire. */
  const leg = (g, pts, r = .13, bend = .5) => put(g, pipe(pts, r, { bend, sides: 10 }), TIN, "tin");

  /* A piece with two legs in two holes: a resistor lying down or an LED with its dome towards whoever looks. */
  function lying(g, value, a, b) {
    const A = new T.Vector3(...a), B = new T.Vector3(...b), n = group(g, A.clone().lerp(B, .5).setZ(.68).toArray(), 1, [0, 0, Math.atan2(B.y - A.y, B.x - A.x)]), h = A.distanceTo(B) / 2; resistor(n, value, 28);
    for (const s of [-1, 1]) leg(n, [[s * 1.2, 0, 0], [s * h, 0, 0], [s * h, 0, -1.4]], .1, .34);
  }
  function standing(g, c, a, b) { const x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2, z = 1.5; led(group(g, [x, y, z], 1, [PI / 2, 0, 0]), c); for (const p of [a, b]) { const s = Math.sign(p[0] - x); leg(g, [[x + s * .5, y, z + .1], [x + s * .5, y, z - .25], [p[0], p[1], .75], [p[0], p[1], -.8]], .12, .3); } }

  /* The first pin of the NodeMCU goes in row 15: fifteen pins, rows 15 to 29, columns b and i. One hole of each pin stays
     free, in the columns a and j, and that is where the cables go. */
  const FIRST = 15, pinHole = (side, i) => (side === "L" ? "a" : "j") + (FIRST + i);
  /* The circuit. ``join``: which hole or which pin of a piece each end is in; ``pin``: the pin of the NodeMCU it is for.
     Colours: the ones of today's diagram. The paths (``via``) are measured from where the scene is seen:
     none of them covers the name of a pin in use, a light or the plug of another cable, as the first ones did. Each step is one movement of the scene. */
  const CIRCUIT = {
    leds: [
      { id: "red", label: "El LED rojo, a D5", pin: "R7", tag: "D5", parts: [{ cable: 0xff4f4f, a: "j22", b: "i2", via: [[8.1, -5.6, 3.6], [8.9, -1.8, 4.8], [7.3, 2.8, 5.8], [6.8, 7, 5.8], [6.5, 10.8, 5.2]] }, { resistor: "220 Ω", a: "g2", b: "g5" }, { led: RED, name: "red", a: "j5", b: "-5" }] },
      { id: "yellow", label: "El LED amarillo, a D6", pin: "R8", tag: "D6", parts: [{ cable: 0xe0a800, a: "j23", b: "i4", via: [[7.3, -6, 4.6], [7.6, -1.5, 5], [6.25, 3.2, 5.2], [5.95, 8, 5]] }, { resistor: "220 Ω", a: "f4", b: "f8" }, { led: YELLOW, name: "yellow", a: "j8", b: "-8" }] },
      { id: "green", label: "El LED verde, a D7", pin: "R9", tag: "D7", parts: [{ cable: 0x22d47b, a: "j24", b: "i7", via: [[5.5, -6.5, 5], [5.5, -1, 5], [5.2, 3.5, 4.6]] }, { resistor: "220 Ω", a: "g7", b: "g11" }, { led: GREEN, name: "green", a: "j11", b: "-11" }] },
      { id: "gnd", label: "La fila azul, a GND", pin: "R6", tag: "GND", parts: [{ cable: INK, a: "j21", b: "-20", via: [[7.3, -4.7, 2.6]] }] }
    ],
    buzzer: [{ id: "buzzer", label: "El zumbador, a D8", pin: "R10", tag: "D8", parts: [{ buzzer: true, a: "j25", b: "-27" }] }],
    mic: [
      { id: "out", label: "OUT, a A0", pin: "L0", tag: "A0", parts: [{ cable: 0x00897b, a: "a15", b: "mic.OUT", rise: 2 }] },
      { id: "micgnd", label: "GND, a GND", pin: "L9", tag: "GND", parts: [{ cable: INK, a: "a24", b: "mic.GND", via: [[-9.6, -7.4, 3.4], [-12, -3, 2.4]] }] },
      { id: "micvcc", label: "VCC, a 3V3", pin: "L10", tag: "3V3", parts: [{ cable: 0xe53935, a: "a25", b: "mic.VCC", via: [[-10.2, -9.4, 4.2], [-13.4, -6, 2.8]] }] }
    ],
    sonar: [
      { id: "vcc", label: "VCC, a VIN (5 V)", pin: "L14", tag: "VIN", parts: [{ cable: 0xe53935, a: "a29", b: "sonar.VCC", via: [[-10, -12, 4.4], [-12.2, 0, 3.6], [-9.5, 14.5, 3.2]] }] },
      { id: "sgnd", label: "GND, a la fila azul", pin: "R6", tag: "GND", parts: [{ cable: INK, a: "-3", b: "sonar.GND", via: [[7.1, 14.4, 2.4]] }] },
      /* These two leave on the left: beside the cables of the lights, nobody could follow them to their pin. */
      { id: "trig", label: "TRIG, a D1", pin: "R1", tag: "D1", parts: [{ cable: 0xfb8c00, a: "j16", b: "sonar.TRIG", via: [[3.7, 1.7, 3.2], [1.3, 5, 3], [0.8, 9.5, 3], [1.4, 14.5, 2]] }] },
      { id: "echo", label: "ECHO, con la de 1 kΩ, a D2", pin: "R2", tag: "D2", parts: [{ cable: 0x8e24aa, a: "c1", b: "sonar.ECHO", via: [[0, 15.6, 3.4]] }, { resistor: "1 kΩ", a: "d1", b: "g1" }, { cable: 0x8e24aa, a: "j17", b: "h1", via: [[6.4, -0.9, 2.8], [5.7, 1.6, 3], [3.6, 4.8, 2.7], [3.6, 10, 2.7]] }] },
      { id: "divider", label: "La de 2 kΩ, de D2 a GND", pin: "R2", tag: "2 kΩ", parts: [{ resistor: "2 kΩ", a: "j1", b: "-1" }] }
    ]
  };
  Object.assign(L, { BOARD_AT: [0, rowY(FIRST + 7), 1.3], FIRST, CIRCUIT, pinHole });

  /* ---------- each piece on its own ---------- */
  K.define("nodemcu", W.model({
    kind: "thing", name: "La placa NodeMCU", today: "../3d/models/inventos/hoy/placa.svg", look: { sky: ["#9fc3ee", "#eef4ff"], floor: "#dfe8f8", yaw: .5, up: .1 },
    build(K) {
      const r = K.rig(), s = .066, g = group(r.body, [0, .72, 0], s), cap = r.add("flash", r.body, [0, .72, 0]), on = tiny(r.add("blue", r.body, [1.75 * s, .72 + 7.7 * s, .055]));
      nodemcu(g, [], n => (n === "flash" ? group(cap, [0, 0, 0], s) : g)); put(on, rbox(.022, .034, .012, .003), 0xffffff, light(0x5db9ff, 6)); halo(on, 0x3aa8ff, .5, .8); W.lamp(r, "blue", 0x4db2ff, 1.4, .8, [0, 0, .1]);
      r.anchor("eyes", r.body, [0, .72 + 5.2 * s, .1]).userData.size = .062; return r;
    },
    moves: {
      viva: { dur: 2.4, label: "Estoy viva", f(a, k) { const n = Math.floor(k * 6); if (n % 2 === 0) show(a, "blue"); a("body", "y", .05 * up(k * 3 % 1)); } },
      flash: { dur: 1.2, label: "Botón FLASH", f(a, k) { const q = up(k * 2 % 1); a("flash", "z", -.012 * q); a("body", "rx", .12 * q); a("body", "ry", -.35 * up(k)); } },
      reves: { dur: 3, label: "Mírala por detrás", f(a, k) { const q = ease(k * 3) - ease(k * 3 - 2); a("root", "ry", PI * q); a("body", "rx", -.3 * q); } }
    }
  }));

  const COLORS = { rojo: RED, amarillo: YELLOW, verde: GREEN };
  K.define("led", W.model({
    kind: "thing", name: "LED rojo, amarillo y verde", today: "../3d/models/inventos/hoy/led-rojo.svg", stages: ["rojo", "amarillo", "verde"], look: { sky: ["#8d9fd6", "#e3e8fb"], floor: "#cfd6f0", yaw: .3, up: .12 },
    build(K, o) {
      const r = K.rig(), s = .235, c = COLORS[o.stage], g = group(r.body, [0, .52, 0], s), on = tiny(r.add("on", r.body, [0, .52, 0])); led(g, c, { seg: 64 });
      /* The long leg is the + one: that is how a child tells them apart. */
      for (const [x, y] of [[.5, -2.12], [-.5, -1.45]]) { put(g, rbox(.24, 2.12 - (x > 0 ? 0 : .67) + .02, .24, .05), TIN, "tin", { p: [x, y / 2, 0] }); box(g, TIN, "tin", x, -.42, 0, .4, .22, .26, .06); }
      for (const [x, y, tint] of [[1.25, -1.35, 0xe0303a], [-1.25, -.95, 0x2b2a55]]) { put(g, once("badge", () => lathe([[0, -.13], [.5, -.13, .05], [.5, .13, .06], [.42, .13, .03], [.4, .09], [0, .09]], 40)), tint, "enamel", { p: [x, y, 0], r: FACE }); for (const [w, h] of x > 0 ? [[.5, .13], [.13, .5]] : [[.5, .13]]) box(g, 0xffffff, "enamel", x, y, .1, w, h, .07, .03); }
      shine(group(on, [0, 0, 0], s), c); W.lamp(r, "on", c, 1.7, 2.6, [0, .42, .05]); r.anchor("eyes", r.body, [0, .85, .23]).userData.size = .068; return r;
    },
    moves: {
      enciende: { dur: 2.2, label: "Enciende", f(a, k) { const q = clamp(Math.min(k * 8, (1 - k) * 8)); if (q > .02) show(a, "on", q > .98 ? 1 : q * q); a("body", "sy", .05 * up(k * 6)); } },
      parpadea: { dur: 2.4, label: "Parpadea", f(a, k) { if (k * 5 % 1 < .5) show(a, "on"); a("body", "y", .04 * up(k * 5 % 1)); } },
      reves: { dur: 2.8, label: "Al revés no luce", f(a, k) { const q = ease(k * 4) - ease(k * 4 - 3); a("root", "ry", PI * q); a("body", "rz", k > .3 && k < .7 ? .1 * sin(k * 60) : 0); } }
    }
  }));

  K.define("resistencia", W.model({
    kind: "thing", name: "Resistencias de 220 Ω, 1 kΩ y 2 kΩ", today: "../3d/models/inventos/hoy/resistencia.svg", stages: ["220 Ω", "1 kΩ", "2 kΩ"], look: { sky: ["#f0c48f", "#fff4e3"], floor: "#f6e3c8", yaw: .28, up: .2, room: 1.45 },
    build(K, o) {
      const r = K.rig(), s = .36, g = group(r.body, [0, .62, 0], s); resistor(g, o.stage, 72); for (const d of [-1, 1]) leg(g, [[d * 1.2, 0, 0], [d * 2, 0, 0], [d * 2, -1.7, 0]], .1, .42);
      /* The current: it runs up to the resistor and leaves slowly, like a tap half closed. */
      for (let i = 0; i < 5; i++) { const e = tiny(r.add("spark" + i, r.body, [0, .62, 0])); put(e, ball(18), 0xffffff, light(0xffd23d, 4), { s: .05 }); halo(e, 0xffb300, .36, .8); }
      r.anchor("eyes", r.body, [0, .63, .16]).userData.size = .07; return r;
    },
    moves: { frena: { dur: 4, label: "Frena la corriente", f(a, k, t) {
      for (let i = 0; i < 3; i++) { const q = (k * 9 + i / 3) % 1; if (q > .04 && q < .96) { show(a, "spark" + i); a("spark" + i, "x", -1.15 + .68 * q); a("spark" + i, "y", .02 * sin(t * 30 + i)); } }
      for (let i = 0; i < 2; i++) { const q = (k * 2.5 + i / 2) % 1; if (q > .04 && q < .96) { show(a, "spark" + (3 + i)); a("spark" + (3 + i), "x", .5 + .65 * q); } }
      a("body", "sx", .05 * sin(t * 18) * up(k)); a("body", "rz", .03 * sin(t * 9) * up(k)); } } }
  }));

  K.define("zumbador", W.model({
    kind: "thing", name: "Zumbador", today: "../3d/models/inventos/hoy/zumbador.svg", look: { sky: ["#b9a3ea", "#f3edff"], floor: "#e2d8f8", yaw: .35, up: .1, room: 1.5 },
    build(K) {
      const r = K.rig(), s = .2, tilt = r.add("tilt", r.body, [.06, .62, 0]), g = group(tilt, [0, -.1, 0], s); buzzer(g, 2.3, 2.7);
      /* It leans to a side, with its legs in sight and its rings of sound: from the front alone it was taken for a battery. */
      tilt.rotation.set(.6, 0, -.75);
      leg(g, [[-1.4, .2, 0], [-1.4, -3.7, 0]], .13); leg(g, [[1.4, .2, 0], [1.4, -3, 0]], .13);
      for (let i = 0; i < 3; i++) wave(tiny(r.add("wave" + i, tilt, [0, .6, 0])), .3, .018, 0xb06be0, { r: FACE });
      r.anchor("eyes", tilt, [0, .2, .465]).userData.size = .1; return r;
    },
    tick(r, t, m) { if (!m.now) for (let i = 0; i < 2; i++) { const a = W.hand(r), q = (t / 2.4 + .1 + i * .3) % 1; if (q > .04 && q < .6) { show(a, "wave" + i, .5 + q * 1.3); a("wave" + i, "y", .55 * q); } } },
    moves: { pita: { dur: 1.8, label: "Pita", f(a, k, t) { for (let i = 0; i < 3; i++) { const q = (k * 3 + i / 3) % 1; if (q > .06 && k < .95) { show(a, "wave" + i, .4 + q); a("wave" + i, "y", .5 * q); } } a("tilt", "x", .012 * sin(t * 90)); a("body", "sy", .03 * sin(t * 40)); a("body", "y", .05 * up(k * 6 % 1)); } } }
  }));

  K.define("sensor", W.model({
    kind: "thing", name: "Sensor de distancia HC-SR04", today: "../3d/models/inventos/hoy/sensor.svg", look: { sky: ["#93c4ee", "#eaf5ff"], floor: "#d8e8f7", yaw: .8, up: .34, room: 1.4 },
    build(K) {
      const r = K.rig(), s = .08; sonar(group(r.body, [0, .55, 0], s)); for (const n of ["go", "back"]) wave(tiny(r.add(n, r.body, [(n === "go" ? -5.1 : 5.1) * s, .57, .45])), .2, .015, n === "go" ? 0xfb8c00 : 0x9c3ad0);
      r.anchor("eyes", r.body, [0, .73, .09]).userData.size = .05; return r;
    },
    /* It shouts through one side and listens to the echo with the other: TRIG in orange and ECHO in purple, as their cables. */
    /* At rest it sends its sound now and then, only from one side: still, its two metal cans were seen as two eyes. */
    tick(r, t, m) { if (m.now) return; const a = W.hand(r), q = (t / 2.6 + .1) % 1; if (q > .04 && q < .5) { show(a, "go", .7 + q * 1.5); a("go", "z", 1.5 * q); } },
    moves: { eco: { dur: 2.6, label: "Grita y escucha", f(a, k) { const g = k * 2 % 1, out = g < .5, q = out ? g * 2 : (g - .5) * 2, n = out ? "go" : "back"; if (q > .03 && q < .97) { show(a, n, out ? .6 + q * .9 : 1.5 - q * .9); a(n, "z", out ? 1.3 * q : 1.3 * (1 - q)); a(n, "x", (out ? 1 : -1) * .4 * (out ? q : 1 - q)); } a("body", "z", out ? -.05 * up(q * 2) : 0); a("body", "ry", .06 * sin(k * 12)); } } }
  }));

  K.define("modulo-microfono", W.model({
    kind: "thing", name: "Módulo de micrófono", today: "../3d/models/inventos/hoy/modulo-microfono.svg", look: { sky: ["#b7a0ee", "#f2ecff"], floor: "#e2d8fa", yaw: .4, up: .2, room: 1.45 },
    build(K) {
      const r = K.rig(), s = .115, g = group(r.body, [-.06, .5, 0], s), cap = r.add("capsule", r.body, [-.06 - 1.6 * s, .5, 0]); mic(g, group(cap, [1.6 * s, 0, 0], s));
      for (let i = 0; i < 2; i++) wave(tiny(r.add("wave" + i, r.body, [-.24, .5, .3])), .26, .017, 0x00bfa5); r.anchor("eyes", cap, [0, .02, .245]).userData.size = .075; return r;
    },
    moves: { oye: { dur: 2.2, label: "Oye un ruido", f(a, k, t) { for (let i = 0; i < 2; i++) { const q = (k * 3 + i / 2) % 1; if (q > .05 && k < .95) { show(a, "wave" + i, 1.6 - q * 1.1); a("wave" + i, "z", .7 * (1 - q)); } } const b = up(k * 6 % 1); for (const x of ["sx", "sy"]) a("capsule", x, .06 * b); a("capsule", "sz", .14 * b); a("body", "rz", .03 * sin(t * 30) * b); } } }
  }));

  K.define("cables", W.model({
    kind: "thing", name: "Cables", look: { sky: ["#9fd3cf", "#effaf8"], floor: "#d9eeeb", yaw: .55, up: .22 },
    build(K) {
      const r = K.rig(), s = .072; [0xe53935, 0xfb8c00, 0xffc31f, 0x1fb566, 0x1e88e5, 0x23214a].forEach((c, i) => {
        const j = r.add("c" + i, r.body, [0, .13, .3 - i * .12]), w = 3.2 + i * 1.1, h = 5.6 + i * 1.45, g = group(j, [0, 0, 0], s); cable(g, c, [-w, 0, 0], [w, 0, 0], { da: [0, 1, 0], db: [0, 1, 0], via: [[-w * .72, h * .78, 0], [0, h, 0], [w * .72, h * .78, 0]], seg: 72 }); });
      r.anchor("eyes", r.c0, [0, 5.6 * s, .04]).userData.size = .07; return r;
    },
    moves: { enchufa: { dur: 2.6, label: "¡A enchufar!", f(a, k) { for (let i = 0; i < 6; i++) { const q = clamp(k * 2.2 - i * .2); a("c" + i, "y", .3 * up(q)); a("c" + i, "sy", -.12 * up(q * 1.2 - .2) + .1 * up(q)); } } } }
  }));

  K.define("protoboard", W.model({
    kind: "thing", name: "Placa de pruebas (protoboard)", look: { sky: ["#a4c6ea", "#f1f6ff"], floor: "#e0e9f7", yaw: .5, up: .16 },
    build(K) {
      const r = K.rig(), s = .04, g = group(r.body, [0, .72, 0], s); breadboard(g);
      const bar = (n, c, x, y, w, h) => { const j = tiny(r.add(n, r.body, [x * s, .72 + y * s, .014])); put(j, plate(w * s, h * s, .02, .35 * s, .006), 0xffffff, light(c, 1.5, .6)); };
      bar("five", 0xffb000, -3.5, rowY(8), 5.4, 1.2); bar("five2", 0x1fc46a, 3.5, rowY(8), 5.4, 1.2); bar("minus", 0x2b7bff, 8.5, 0, .9, 30); bar("plus", 0xff3b38, 9.5, 0, .9, 30); r.anchor("eyes", r.body, [0, .72 + 9.5 * s, .035]).userData.size = .07; return r;
    },
    /* Which holes are joined underneath: what a child has to know to use it. */
    moves: {
      cinco: { dur: 3.2, label: "Cinco agujeros unidos", f(a, k) { if (k < .94) { show(a, "five"); a("five", "y", -.04 * Math.floor(k * 8)); if (k > .3) { show(a, "five2"); a("five2", "y", -.04 * Math.floor(k * 8)); } } a("body", "ry", .25 * up(k)); } },
      filas: { dur: 2.8, label: "La fila azul y la roja", f(a, k) { if (k < .94) { if (k * 6 % 1 < .7) show(a, "minus"); if (k > .4 && k * 6 % 1 < .7) show(a, "plus"); } a("body", "ry", -.3 * up(k)); } }
    }
  }));

  /* ---------- the circuit, wired step by step ---------- */
  const SONAR_AT = [2, 26, -1.6], MIC_AT = [-20.6, -3.4, -2.2], P = .13;
  /* Where an end of a cable is, and which way its plug points out: a hole, or a pin of the sensor or of the microphone. */
  function end(name) {
    const [piece, pin] = name.split(".");
    if (piece === "sonar") return { p: [SONAR_AT[0] - 1.5 + SENSOR.indexOf(pin), SONAR_AT[1] - 5.9, SONAR_AT[2]], d: [0, -1, 0] };
    if (piece === "mic") return { p: [MIC_AT[0] + 5.9, MIC_AT[1] + 1 - MIC.indexOf(pin), MIC_AT[2] + .4], d: [1, 0, 0] };
    return { p: hole(name), d: [0, 0, 1] };
  }
  L.end = end;
  function part(g, q) {
    const a = end(q.a), b = end(q.b);
    if (q.cable !== undefined) cable(g, q.cable, a.p, b.p, { da: a.d, db: b.d, via: q.via, rise: q.rise });
    else if (q.resistor) lying(g, q.resistor, a.p, b.p); else if (q.led) standing(g, q.led, a.p, b.p);
    else if (q.buzzer) { const c = [7.4, rowY(26.2), .35]; buzzer(group(g, c, 1, [PI / 2, 0, 0]), 2, 3.2); for (const [p, x] of [[a.p, -1.4], [b.p, 1.4]]) leg(g, [[c[0] + x, c[1], .5], [c[0] + x, c[1], .26], [p[0], p[1], .24], [p[0], p[1], -.8]], .13, .1); }
  }
  /* The wooden stand: everything is held up, so that it is seen from the front and one can go round it. */
  function stand(g, x0, x1, y0, y1) {
    const w = x1 - x0, h = y1 - y0, mx = (x0 + x1) / 2, my = (y0 + y1) / 2, OAK = 0xe9bf84, DARK = 0xc98d4e;
    put(g, W.thick(K.round(w, h, 1.6), 1.2, .28, { n: 5, curve: 20 }), OAK, "wood", { p: [mx, my, -4.2] }); put(g, rbox(w + 1.6, 1.9, 5.8, .42, 5), DARK, "beam", { p: [mx, y0 - .6, -2.7] }); put(g, rbox(w + 1.6, .62, .8, .28, 4), DARK, "beam", { p: [mx, y0 + .5, -.2] });
    for (const x of [x0 + 1.3, x1 - 1.3]) for (const y of [y0 + 1.9, y1 - 1.3]) screw(g, [x, y, -3.6], .42, 0xe2b04e, { mat: "brass" });
    print(g, 10.4, 1.4, [-7.9, y0 - .62, .21], (x, word) => word("Laboratorio de inventos", 0, 0, .92, "rgba(70,34,10,.8)"), { px: 768, key: "burnt" });
    for (const x of [x0 + 4, x1 - 4]) { const m = put(g, rbox(1.5, 1, .8, .22, 4), DARK, "wood"); W.between(m, [x, y1 - 6, -5.1], [x, y0 + .2, -18.6]); m.scale.y = Math.hypot(h - 6.2, 13.5); box(g, 0xe2b04e, "brass", x, y1 - 6.2, -5, 2, 1.8, .3, .1); for (const s of [-.6, .6]) screw(g, [x + s, y1 - 5.8, -5.18], .24, 0xe2b04e, { mat: "brass", r: [0, PI, 0] }); put(g, W.drum(24, .3), 0x2b2c36, "rubber", { p: [x, y0 - .1, -18.7], s: [.9, .9, .9] }); }
    put(g, rbox(w - 8, 1.1, .7, .2, 4), DARK, "beam", { p: [mx, y0 + 6.2, -14.6] }); for (const x of [x0 + 1, x1 - 1]) for (const z of [-5, -.6]) put(g, W.drum(24, .3), 0x2b2c36, "rubber", { p: [x, y0 - 1.6, z], s: [.7, .4, .7] });
  }
  const spacer = (g, x, y, z0, z1) => { put(g, once("spacer" + (z1 - z0), () => lathe([[0, 0], [.52, 0], [.52, z1 - z0], [0, z1 - z0]], 6)), 0xe2b04e, "brass", { p: [x, y, z0], r: FACE }); screw(g, [x, y, z1 + .62], .42); };
  /* The USB plug: its metal tip, the moulded grip and the ribs that let the cable bend. It points up (+y) and the cable leaves at y = -4.4. */
  function usbPlug(usb) {
    put(usb, rbox(2.5, 1.4, .72, .2, 3), STEEL, "steel", { p: [0, .1, 0] }); put(usb, plate(3.3, 3, 1.7, .6, .3, { n: 5, curve: 14 }), 0x2a2b36, "rubber", { p: [0, -1.95, 0] }); for (let i = 0; i < 3; i++) put(usb, rbox(1.6, .14, .1, .05), 0x3d3f4e, "rubber", { p: [0, -1.3 - i * .45, .86] });
    for (let i = 0; i < 4; i++) put(usb, ring(.5 - i * .03, .13, { seg: 28, sides: 8 }), 0x2a2b36, "rubber", { p: [0, -3.55 - i * .3, i * i * .02], r: FACE });
  }
  /* A cable with an end that has come out: the end at ``q.b`` stays and the one at ``q.a`` is the joint ``name``, whose place at rest is
     the hole. Plugged, it goes by the same points as the wired one; the nearer a point is to the loose end, the more it follows it. */
  function dangling(r, g, q, name) {
    const A = end(q.a), B = end(q.b), j = r.add(name, g, A.p), L = 2.1, up3 = new T.Vector3(0, 0, 1), d = new T.Vector3(), color = q.cable === INK ? 0x2b2c3a : q.cable; L2.plug(j, new T.Vector3(), up3, color); L2.plug(g, new T.Vector3(...B.p), new T.Vector3(...B.d), color);
    const via = q.via || [A.p.map((v, i) => (v + B.p[i]) / 2).map((v, i) => (i === 2 ? Math.max(A.p[2], B.p[2]) + (q.rise || 3) : v))], out = (p, e, k) => p.map((v, i) => v + e[i] * k);
    W.hose(g, .34, color, () => { d.copy(up3).applyQuaternion(j.quaternion); const t = [d.x, d.y, d.z], p = j.position.toArray(), m = p.map((v, i) => v - A.p[i]), n = via.length; return [out(p, t, L * .85), out(p, t, L + .75), ...via.map((v, i) => v.map((w, c) => w + m[c] * .8 * (1 - (i + 1) / (n + 1)))), out(B.p, B.d, L + .75), out(B.p, B.d, L * .85)]; }, { seg: 52, sides: 14 });
  }
  /* ``steps``: the groups of cables that go in one by one; ``done``: what was already wired; ``loose``: the parts with an end out. */
  function circuit(K, steps, done, loose = []) {
    const r = K.rig(), all = [...done, ...steps].flatMap(n => CIRCUIT[n]), sound = [...done, ...steps].includes("sonar"), ear = [...done, ...steps].includes("mic");
    const x0 = ear ? -27 : -13, x1 = 13, y1 = sound ? 32 : 18.4, y0 = -19.6, tilt = group(r.body, [-(x0 + x1) / 2 * P, 2.95, 0], P, [-.17, 0, 0]);
    stand(tilt, x0, x1, y0, y1); breadboard(tilt); if (sound) { sonar(group(tilt, SONAR_AT)); for (const [x, y] of [[-8.2, 3.4], [8.2, 3.4], [-7.4, -3.5], [7.4, -3.5]]) spacer(tilt, SONAR_AT[0] + x, SONAR_AT[1] + y, -3.6, -1.92); }
    if (ear) { mic(group(tilt, MIC_AT)); for (const y of [-2.3, 2.3]) spacer(tilt, MIC_AT[0] - 3.9, MIC_AT[1] + y, -3.6, -2.52); }
    const chip = r.add("board", tilt, L.BOARD_AT); nodemcu(chip, all.map(s => s.pin), undefined, Object.fromEntries(all.flatMap(s => s.parts.filter(q => q.cable !== undefined).map(q => [s.pin, q.cable])))); done.flatMap(n => CIRCUIT[n]).forEach(s => s.parts.forEach(q => part(tilt, q)));
    steps.flatMap(n => CIRCUIT[n]).forEach(s => s.parts.forEach((q, i) => { if (loose.includes(s.id + i)) return dangling(r, tilt, q, s.id + i); const a = end(q.a).p, b = end(q.b).p, c = a.map((v, j) => (v + b[j]) / 2), j = r.add(s.id + i, tilt, c); part(group(j, c.map(v => -v)), q); }));
    all.forEach(s => s.parts.forEach(q => { if (!q.led) return; const a = end(q.a).p, b = end(q.b).p, j = tiny(r.add("lit-" + q.name, tilt, [(a[0] + b[0]) / 2, a[1], 1.5])); shine(group(j, [0, 0, 0], 1, [PI / 2, 0, 0]), q.led, 1, { halo: .22 }); W.lamp(r, j, q.led, .5, 1.3, [0, .4, 2.6]); }));
    /* What points at the two ends of the cable, and the sign with the name of the pin over the metal lid. */
    for (const n of ["ringA", "ringB"]) { const j = tiny(r.add(n, tilt, [0, 0, .35])); put(j, ring(1.15, .17), 0xffffff, light(0xffcf2e, 1.8)); halo(j, 0xffb300, 5, .3); }
    const sign = tiny(r.add("sign", tilt, [0, rowY(FIRST + 7) + 4.4, 4.6])); put(sign, plate(6.4, 3.8, .9, .9, .2, { n: 4, curve: 14 }), 0xffc928, "enamel"); put(sign, plate(5.8, 3.2, .06, .65, .02, { curve: 14 }), 0xffe07a, "enamel", { p: [0, 0, .45] });
    [...new Set(steps.flatMap(n => CIRCUIT[n]).map(s => s.tag))].forEach(n => { const j = tiny(r.add("tag-" + n, sign, [0, 0, .5])); print(j, 5.6, 3, [0, 0, 0], (x, word) => word(n, 0, 0, n.length > 2 ? 2.2 : 2.7, "#23214a"), { px: 256, key: "tag" + n }); });
    const usb = r.add("usb", tilt, [0, -16.6, 2.1]); usbPlug(usb); put(usb, pipe([[0, -3.2, 0], [0, -4.4, .3], [.6, -5.4, 1.4], [3, -5.7, 1.8], [6, -5.5, .4], [7.8, -5.2, -4], [8, -4.9, -9]], .42, { seg: 64, sides: 14 }), 0x2a2b36, "silicone");
    if (sound) for (const n of ["go", "back"]) wave(tiny(r.add(n, tilt, [SONAR_AT[0] + (n === "go" ? -5.1 : 5.1), SONAR_AT[1] + .3, 4])), 2.6, .19, n === "go" ? 0xfb8c00 : 0x9c3ad0);
    if (ear) wave(tiny(r.add("noise", tilt, [MIC_AT[0] - 1.6, MIC_AT[1], 1])), 2.6, .19, 0x00bfa5); wave(tiny(r.add("beep", tilt, [7.4, rowY(26.2), 4])), 1.5, .15, 0xb06be0); return r;
  }
  /* One movement for each step: what comes later is taken away, and its pieces go in one after another. */
  function wiring(steps, done, last) {
    /* While it is being wired it comes closer: on a phone, the name of a pin would be too small otherwise. */
    const near = steps.includes("mic") ? [1.42, .42, 1.45] : steps.includes("sonar") ? [1.3, -.03, 1.4] : [1.48, -.34, 1.5], zoom = (a, k) => { const e = ease(k * 5); for (const x of ["sx", "sy", "sz"]) a("root", x, (near[0] - 1) * e); a("root", "x", near[1] * e); a("root", "y", -near[2] * near[0] * .75 * e); };
    const list = steps.flatMap(n => CIRCUIT[n]), moves = {}, gone = (a, n) => { for (const x of ["sx", "sy", "sz"]) a(n, x, -.999); };
    const put = (a, s, k) => { const n = s.parts.length, u = clamp(k * 9);
      s.parts.forEach((q, i) => { const e = clamp(k * (n + .35) - i), name = s.id + i, fall = ease(e * 1.5); if (e <= 0) return gone(a, name); a(name, "z", 9 * (1 - fall)); if (e < .18) for (const x of ["sx", "sy", "sz"]) a(name, x, e / .18 - .999); const b = up((e - .66) * 3); a(name, "sz", -.1 * b);
        if (e < 1 || (i === n - 1 && k < 1)) { const A = end(q.a).p, B = end(q.b).p, big = (.8 + .35 * Math.abs(sin(e * 14))) * clamp(Math.min(e, 1 - e) * 9 - .4); /* They close before they go to the next cable: left open, they jumped from one to the other. */ if (big > .02) [["ringA", A], ["ringB", B]].forEach(([r, p]) => { show(a, r, big); a(r, "x", p[0]); a(r, "y", p[1]); a(r, "z", p[2]); }); } });
      if (u > .02) { show(a, "sign", u); show(a, "tag-" + s.tag); } };
    moves.placa = { dur: 1.6, hold: true, label: "La placa, a caballo de la ranura", f(a, k) { zoom(a, k); list.forEach(s => s.parts.forEach((q, i) => gone(a, s.id + i))); gone(a, "usb"); const e = ease(k * 1.3); a("board", "z", 11 * (1 - e)); a("board", "rx", -.5 * (1 - e)); a("board", "sz", -.06 * up(k * 4 - 3)); } };
    list.forEach((s, i) => { moves["paso" + (i + 1)] = { dur: 1.1 + 1.1 * s.parts.length, hold: true, label: `${i + 1}. ${s.label}`, f(a, k) { zoom(a, 1); gone(a, "usb"); list.forEach((q, j) => { if (j > i) q.parts.forEach((_, m) => gone(a, q.id + m)); }); put(a, s, k); } }; });
    const cost = list.map(s => s.parts.length + .4), total = cost.reduce((x, y) => x + y, 0);
    moves.todo = { dur: total * .95 + .8, label: "Móntalo entero", f(a, k) { zoom(a, Math.min(k * 4, (1 - k) * 8)); gone(a, "usb"); let at = 0; const q = k * (total + .6); list.forEach((s, i) => { const e = (q - at) / cost[i]; at += cost[i]; if (e <= 0) s.parts.forEach((_, m) => gone(a, s.id + m)); else if (e < 1) put(a, s, e); }); } };
    return { ...moves, ...last };
  }
  const plug = (a, k) => { const e = ease(k * 6); a("usb", "y", -5 * (1 - e)); a("usb", "z", 3 * (1 - e)); };
  /* At rest it is switched on, as the invention it is. */
  const lamp = (r, n) => { const j = r["lit-" + n]; if (j) { j.visible = true; j.scale.setScalar(1); } }, shown = cycle => (r, t, m) => { if (!m.now) cycle(t).forEach(n => lamp(r, n)); };
  const beep = (a, q) => { if (q > .05 && q < .95) { show(a, "beep", .7 + q * 1.5); a("beep", "z", 5 * q); } };

  const BENCH = { sky: ["#8fb6e6", "#f0f5ff"], floor: "#dbe6f7", yaw: .32, up: .14, room: 1.36, still: true };
  K.define("montaje-semaforo", W.model({
    kind: "scene", look: BENCH, name: "Montar el semáforo, cable a cable", today: "../3d/models/inventos/hoy/montar-semaforo.svg",
    build: K => circuit(K, ["leds", "buzzer"], []), tick: shown(t => { const q = t % 7; return [q < 3 ? "green" : q < 4 ? "yellow" : "red"]; }),
    /* As when it starts up: red, yellow and green, each with its note. */
    moves: wiring(["leds", "buzzer"], [], { enciende: { dur: 4.4, label: "¡Enchufa el USB!", f(a, k) { plug(a, k); const q = (k - .2) * 1.25; ["red", "yellow", "green"].forEach((n, i) => { const e = q * 4 - i; if (e > 0 && (e < 1 || q > .75)) { show(a, "lit-" + n); if (e < 1) beep(a, e); } }); } } })
  }));
  K.define("montaje-sonometro", W.model({
    kind: "scene", look: BENCH, name: "Montar el sonómetro, cable a cable", today: "../3d/models/inventos/hoy/montar-sonometro.svg",
    build: K => circuit(K, ["mic"], ["leds"]), tick: shown(t => { const q = t % 6; return [q < 3.4 ? "green" : q < 4.6 ? "yellow" : "red"]; }),
    moves: wiring(["mic"], ["leds"], { escucha: { dur: 4.4, label: "¡Enchúfalo y da una palmada!", f(a, k) { plug(a, k); const q = (k - .2) * 1.25; if (q < 0) return; const e = q * 5 % 1; if (e > .05 && e < .9) { show(a, "noise", 2.2 - e * 1.4); a("noise", "z", 5 * (1 - e)); } show(a, "lit-" + (q < .35 ? "green" : q < .6 ? "yellow" : "red")); } } })
  }));
  K.define("montaje-fantasmas", W.model({
    kind: "scene", look: BENCH, name: "Montar el detector de fantasmas, cable a cable", today: "../3d/models/inventos/hoy/montar-fantasmas.svg",
    build: K => circuit(K, ["sonar", "buzzer"], ["leds"]), tick: shown(t => { const q = t % 6; return [q < 3 ? "green" : q < 4.4 ? "yellow" : "red"]; }),
    moves: wiring(["sonar", "buzzer"], ["leds"], { detecta: { dur: 5, label: "¡Enchúfalo y a cazar!", f(a, k) { plug(a, k); const q = (k - .16) * 1.19; if (q < 0) return; const e = q * 4 % 1, out = e < .5, w = out ? e * 2 : e * 2 - 1, n = out ? "go" : "back"; if (w > .05 && w < .95) { show(a, n, out ? .8 + w * .6 : 1.4 - w * .6); a(n, "z", 9 * (out ? w : 1 - w)); a(n, "x", (out ? 4 * w : -4 * (1 - w))); } show(a, "lit-" + (q < .35 ? "green" : q < .65 ? "yellow" : "red")); if (q > .65) beep(a, q * 12 % 1); } } })
  }));
  K.labAgain = { ...K.labAgain, circuit, usbPlug, wave, stand, end };
})();
