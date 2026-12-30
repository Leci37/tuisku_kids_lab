/* The traffic light: the one for cars, the one for people, a car, somebody who crosses and the whole crossing. */
(function () {
  "use strict";
  if (!window.m3d) return;
  const K = window.m3d, T = K.T, PI = Math.PI, sin = Math.sin, clamp = k => Math.max(0, Math.min(1, k)), up = k => sin(clamp(k) * PI), ease = k => { k = clamp(k); return k * k * (3 - 2 * k); };
  const INK = 0x23214a, CASE = 0x2b2d42, POLE = 0x5b5f73, LAMPS = [["red", 0xff4f4f, 0x6b2f36], ["yellow", 0xffc83d, 0x6b5a2b], ["green", 0x22d47b, 0x23563f]];
  const BOX = new T.BoxGeometry(1, 1, 1), DRUM = {}, drum = n => (DRUM[n] = DRUM[n] || new T.CylinderGeometry(1, 1, 1, n));
  const box = (g, c, x, y, z, w, h, d, o) => K.put(g, BOX, c, { p: [x, y, z], s: [w, h, d], line: false, ...o }), plate = (w, h, d, r, bevel = .03) => K.thick(K.round(w, h, r), d, bevel, 3);
  const disc = (g, c, x, y, z, r, d, n = 18, o) => K.put(g, drum(n), c, { p: [x, y, z], r: [PI / 2, 0, 0], s: [r, d, r], line: false, ...o });
  const glow = (color, opacity) => new T.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, depthWrite: opacity >= 1 }), white = (c, k) => new T.Color(c).lerp(new T.Color(0xffffff), k).getHex();
  const DOME = new T.SphereGeometry(1, 18, 5, 0, PI * 2, 0, PI / 2), HALO = new T.SphereGeometry(1, 16, 9), halo = (g, c, p, s, o) => { const m = K.put(g, HALO, glow(c, o), { p, s }); return m; };
  const HOOD = (() => { const s = new T.Shape(); s.absarc(0, 0, .2, .2, PI - .2, false); s.absarc(0, 0, .172, PI - .2, .2, true); return K.thick(s, .17, 0, 5); })();
  const HIDE = .001, tiny = n => { n.scale.setScalar(HIDE); return n; }, show = (a, n, k = 1) => { for (const x of ["sx", "sy", "sz"]) a(n, x, k / HIDE - 1); };
  /* The same ``a(joint, axis, value)`` of the movements, for what a model does by itself at rest. */
  const hand = r => (n, ax, v) => { const j = r.joints[n], c = ax[ax.length - 1]; if (!j) return; if (ax[0] === "s") { j.scale[c] *= 1 + v; j.visible = Math.min(j.scale.x, j.scale.y, j.scale.z) >= .02; } else if (ax[0] === "r") j.rotation[c] += v; else j.position[c] += v; };

  /* ---------- the one for cars ---------- */
  function carLight(r, g) {
    K.put(g, plate(.56, 1.3, .36, .15, .05), [0x3a3d58, CASE, 0x23253a], { p: [0, 1.14, 0] }); K.rod(g, POLE, [0, 0, 0], [0, .52, 0], .06); K.put(g, K.lathe([[0, 0], [.24, 0], [.24, .06], [.1, .12], [0, .12]], 18), POLE);
    LAMPS.forEach(([n, on, off], i) => {
      const y = 1.42 - i * .355; disc(g, 0x1a1b2b, 0, y, .18, .175, .04); K.put(g, DOME, off, { p: [0, y, .17], r: [PI / 2, 0, 0], s: [.145, .065, .145], line: false });
      /* The little roof that keeps the sun off each lamp. */
      K.put(g, HOOD, CASE, { p: [0, y, .26] });
      const j = tiny(r.add(n, g, [0, y, .175])); K.put(j, DOME, glow(white(on, .25), 1), { r: [PI / 2, 0, 0], s: [.149, .075, .149] }); halo(j, on, [0, 0, .05], .26, .3);
    });
    /* Two arms at the back that hold it, so that it is not bare from behind. */
    for (const y of [.8, 1.46]) box(g, POLE, 0, y, -.21, .3, .07, .1, { line: true }); K.rod(g, POLE, [0, .4, -.24], [0, 1.6, -.24], .035);
  }
  const lit = (a, n) => { for (const q of [].concat(n)) show(a, q); };

  K.define("semaforo", {
    kind: "thing", name: "Semáforo de coches", today: "../3d/models/inventos/hoy/semaforo.webp",
    build(K) { const r = K.rig(); carLight(r, r.body); r.anchor("eyes", r.body, [0, 1.68, .19]).userData.size = .05; return r; },
    idle(a, t) { a("body", "ry", .3 * sin(t * .8)); }, tick(r, t, m) { if (!m.now || !/^(rojo|amarillo|verde|noche|solo)$/.test(m.now.n)) { const q = t % 6; lit(hand(r), q < 2.6 ? "green" : q < 3.6 ? "yellow" : "red"); } },
    moves: {
      rojo: { dur: .8, hold: true, label: "Rojo", f(a, k) { lit(a, "red"); a("body", "sy", -.08 * up(k)); } },
      amarillo: { dur: .8, hold: true, label: "Amarillo", f(a, k) { lit(a, "yellow"); a("body", "rz", .08 * sin(k * 12) * (1 - k)); } },
      verde: { dur: .8, hold: true, label: "Verde", f(a, k) { lit(a, "green"); a("body", "y", .12 * up(k)); } },
      solo: { dur: 6, loop: true, label: "Automático", f(a, k) { const n = k < .45 ? "green" : k < .6 ? "yellow" : "red", q = k < .45 ? k : k < .6 ? k - .45 : k - .6; lit(a, n); a("body", "sy", -.06 * up(q * 14)); } },
      noche: { dur: 1.2, loop: true, label: "Noche", f(a, k) { if (k < .5) lit(a, "yellow"); a("body", "rz", .05 * sin(k * PI * 2)); } }
    }
  });

  /* ---------- the one for people: the same two figures that the screen has ---------- */
  const STOP = c => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 60"><circle cx="20" cy="8" r="6.5" fill="${c}"/><path d="M12 17h16a3 3 0 0 1 3 3v18h-4v19h-5V41h-4v16h-5V38H9V20a3 3 0 0 1 3-3z" fill="${c}"/></svg>`;
  const GO = c => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 60"><circle cx="22" cy="8" r="6.5" fill="${c}"/><path d="M19 16h7l3 13 7 4-2 4-9-5-1 9 7 18-5 2-7-16-6 16-5-2 6-20 1-10-4 4v8h-5V28z" fill="${c}"/></svg>`;
  function walkLight(r, g) {
    K.put(g, plate(.56, 1.02, .3, .11, .05), [0x3a3d58, CASE, 0x23253a], { p: [0, 1.12, 0] }); K.put(g, drum(12), POLE, { p: [0, .32, 0], s: [.05, .64, .05] }); K.put(g, K.lathe([[0, 0], [.22, 0], [.22, .06], [.09, .11], [0, .11]], 14), POLE); box(g, POLE, 0, .98, -.2, .07, .96, .07, { line: true }); for (const y of [.85, 1.36]) box(g, POLE, 0, y, -.18, .28, .06, .09, { line: true });
    [["stop", STOP, 0xff4f4f, 1.35], ["go", GO, 0x22d47b, .89]].forEach(([n, draw, c, y]) => {
      K.put(g, plate(.43, .41, .03, .07, .008), 0x14152a, { p: [0, y, .15], line: false }); const off = new T.Group(); off.position.set(0, y - .165, .165); g.add(off); K.svg(off, draw("#3b3d55"), { size: .34, depth: .02, step: 0, line: false });
      const j = tiny(r.add(n, g, [0, y, .18])), on = new T.Group(); on.position.y = -.165; j.add(on); K.svg(on, draw("#" + c.toString(16)), { size: .34, depth: .035, step: 0, line: false }); halo(j, c, [0, 0, 0], [.25, .25, .1], .28);
    });
    K.put(g, plate(.24, .3, .16, .05, .02), 0xffc83d, { p: [0, .38, .07] }); const b = r.add("button", g, [0, .38, .16]); disc(b, 0xff9f1c, 0, 0, 0, .075, .07, 14, { line: true });
  }
  K.define("semaforo-peatones", {
    kind: "thing", name: "Semáforo de peatones", today: "../3d/models/inventos/hoy/peatones.webp",
    build(K) { const r = K.rig(); walkLight(r, r.body); r.anchor("eyes", r.body, [0, 1.585, .16]).userData.size = .04; return r; },
    idle(a, t) { a("body", "ry", .3 * sin(t * .8)); }, tick(r, t, m) { if (!m.now || !/^(cruza|espera|boton)$/.test(m.now.n)) { const a = hand(r); if (t % 6 < 3) { lit(a, "go"); a("go", "rz", .09 * sin(t * 8)); } else lit(a, "stop"); } },
    moves: {
      cruza: { dur: 3, label: "Verde: ¡cruza!", f(a, k, t) { if (k < .75 || k * 24 % 1 < .5) lit(a, "go"); a("go", "rz", .11 * sin(t * 10)); a("go", "y", .012 * Math.abs(sin(t * 10))); a("body", "y", .05 * up(k * 3)); } },
      espera: { dur: .9, hold: true, label: "Rojo: espera", f(a, k) { lit(a, "stop"); a("body", "rz", .07 * sin(k * 12) * (1 - k)); } },
      boton: { dur: 3.4, label: "Quiero cruzar", f(a, k, t) { const p = up(k * 7); a("button", "z", -.05 * p); a("body", "sy", -.05 * p); if (k < .4) lit(a, "stop"); else { lit(a, "go"); a("go", "rz", .11 * sin(t * 10)); } } }
    }
  });

  /* ---------- the car: it goes towards +x, seen from its side ---------- */
  const path = (pts, holes) => { const s = new T.Shape(); pts.forEach((p, i) => i ? (p.length > 2 ? s.quadraticCurveTo(...p) : s.lineTo(...p)) : s.moveTo(...p)); return s; };
  function car(r, g, color) {
    K.put(g, K.thick(path([[-.74, .17], [-.77, .4], [-.76, .52, -.6, .54], [-.42, .56], [-.32, .85, -.12, .87], [.16, .87], [.33, .85, .44, .57], [.62, .53], [.77, .5, .77, .34], [.77, .17]]), .64, .05, 4), color);
    K.put(g, K.thick(path([[-.31, .58], [-.24, .77, -.12, .79], [-.03, .79], [-.03, .58]]), .665, .01, 3), 0xd5f1ff, { line: false }); K.put(g, K.thick(path([[.04, .58], [.04, .79], [.15, .79], [.25, .78, .33, .58]]), .665, .01, 3), 0xd5f1ff, { line: false });
    box(g, 0xd5f1ff, .4, .7, 0, .03, .25, .5, { r: [0, 0, .42] }); box(g, 0xd5f1ff, -.385, .7, 0, .03, .25, .5, { r: [0, 0, -.38] }); box(g, INK, 0, .2, 0, 1.6, .09, .6, { line: true }); box(g, 0xffffff, .02, .36, 0, 1.3, .035, .655);
    for (const z of [-.2, .2]) { K.ball(g, 0xfff3b0, [.765, .39, z], [.03, .065, .065], { line: false }); K.ball(g, 0xa3202c, [-.765, .43, z], [.03, .05, .065], { line: false }); }
    [["front", .44], ["rear", -.44]].forEach(([n, x]) => { const j = r.add(n, g, [x, .17, 0]); for (const z of [-.29, .29]) { K.put(j, drum(16), INK, { p: [0, 0, z], r: [PI / 2, 0, 0], s: [.17, .13, .17] }); for (const d of [-.068, .068]) { disc(j, 0xd6d9e0, 0, 0, z + d, .095, .01, 12); box(j, 0x8a90a3, 0, 0, z + d * 1.1, .16, .035, .012); box(j, 0x8a90a3, 0, 0, z + d * 1.1, .035, .16, .012); } } });
    const b = tiny(r.add("brake", g, [-.78, .43, 0])); for (const z of [-.2, .2]) halo(b, 0xff3b3b, [0, 0, z], .13, .55); const h = tiny(r.add("beam", g, [.8, .39, 0])); for (const z of [-.2, .2]) halo(h, 0xfff3a0, [.06, 0, z], .14, .5);
  }
  const roll = (a, x) => { a("front", "rz", -x / .17); a("rear", "rz", -x / .17); };
  K.define("coche", {
    kind: "thing", name: "Coche",
    build(K) { const r = K.rig(); car(r, r.body, [0x5cc3f2, 0x2a9fdc, 0x1c7fb8]); r.anchor("eyes", r.body, [.2, .68, .345]).userData.size = .07; return r; },
    idle(a, t) { a("body", "sy", .012 * sin(t * 14)); a("body", "ry", .25 * sin(t * .8)); },
    moves: {
      arranca: { dur: 2.2, label: "Arranca", f(a, k) { const x = 1.5 * ease(k * 1.6 - .2) - 1.5 * ease(k * 3 - 2); a("body", "x", x); roll(a, x); a("body", "rz", .1 * up(k * 2.4 - .1)); show(a, "beam", .9); } },
      frena: { dur: 2, label: "Frena", f(a, k) { const q = clamp(k * 1.7), x = -1.4 * (1 - q) * (1 - q); a("body", "x", x); roll(a, x); if (k > .12 && k < .92) show(a, "brake"); a("body", "rz", -.1 * up((k - .25) * 2)); } },
      pita: { dur: 1, label: "¡Piii!", f(a, k) { const q = up(k * 2 % 1); a("body", "sy", .09 * q); a("body", "sx", -.03 * q); a("body", "y", .06 * q); show(a, "beam", .4 + q * .7); } }
    }
  });

  /* ---------- somebody who crosses: a child with a cap and a rucksack ---------- */
  function kid(r, g) {
    const SKIN = 0xf2b98a, SHIRT = [0x4fd08a, 0x1fa463, 0x178a52], JEANS = 0x3f57a8, z = K.skin(.335, .315, .06), torso = r.add("torso", g, [0, .56, 0]);
    K.ball(torso, SHIRT, [0, 0, 0], [.225, .27, .215]);
    K.put(torso, plate(.36, .4, .2, .1, .05), 0xe8564f, { p: [0, .02, -.24] }); K.put(torso, plate(.24, .16, .08, .05, .02), 0xc93f3a, { p: [0, -.08, -.35] }); for (const x of [-.14, .14]) K.put(torso, K.tube([[x, .2, -.14], [x * 1.05, .22, .02], [x * 1.15, .1, .17], [x * 1.1, -.1, .16]], .022, false, 8), 0xc93f3a, { line: false });
    const head = r.add("head", g, [0, 1.02, 0]); K.put(head, K.egg(.335, .315, .06), SKIN); for (const d of [-1, 1]) K.ball(head, SKIN, [d * .335, -.03, 0], [.05, .07, .05]);
    K.put(head, K.egg(.35, .325, .02, .1, .62), 0x6b4226, { p: [0, .01, -.045], s: [1, 1, .98], line: false }); K.put(head, K.egg(.37, .33, 0, .56, 1), [0xffe28a, 0xffc83d, 0xf0ae1f], { p: [0, .035, -.01] }); K.ball(head, 0xf0ae1f, [0, .37, -.01], .035); K.ball(head, 0xf0ae1f, [0, .1, .34], [.25, .025, .17], { r: [.18, 0, 0] });
    K.face(r, head, z, { s: .8, y: -.05, lid: 0xe0a273, mouthY: -.17 }); K.ball(head, 0xe8a374, [0, -.1, .335], [.03, .024, .02], { line: false });
    for (const [s, d] of [["L", 1], ["R", -1]]) {
      const arm = r.add("arm" + s, g, [.2 * d, .7, 0]); arm.rotation.z = .28 * d; K.ball(arm, 0x1fa463, [0, -.07, 0], [.075, .11, .075]); K.ball(arm, SKIN, [0, -.23, 0], [.055, .12, .055]); K.ball(arm, SKIN, [0, -.34, .01], .062); r.anchor("hand" + s, arm, [0, -.36, 0]);
      const leg = r.add("leg" + s, r.kidRoot || r.root, [.1 * d, .36, 0]); K.ball(leg, JEANS, [0, -.13, 0], [.088, .19, .09]); K.ball(leg, 0xffffff, [0, -.3, .045], [.085, .055, .135]); K.ball(leg, 0xe8564f, [0, -.275, .05], [.07, .045, .105], { line: false });
    }
    r.anchor("head", head, [0, .34, 0]); r.anchor("eyes", head, [0, -.05, .33]); r.anchor("neck", g, [0, .76, 0]); r.anchor("chest", torso, [0, 0, .24]); r.anchor("back", torso, [0, 0, -.34]);
  }
  const step = (a, t, u = 1) => { const s = sin(t); a("legL", "rx", s * .7 * u); a("legR", "rx", -s * .7 * u); a("armL", "rx", -s * .7 * u); a("armR", "rx", s * .7 * u); return Math.abs(s) * .035 * u; };
  K.define("peaton", {
    kind: "pet", name: "Peatón", today: "../3d/models/inventos/hoy/andar.svg", only: ["wave", "walk", "jump", "celebrate", "turn"],
    build(K) { const r = K.rig(); kid(r, r.body); return r; },
    moves: {
      cruza: { dur: 4.2, label: "Mira y cruza", f(a, k, t) { const look = clamp(k / .36), go = clamp((k - .36) / .06) * clamp((1 - k) / .06); a("head", "ry", .95 * sin(look * PI * 2)); a("root", "ry", PI / 2 * go); a("body", "y", step(a, t * 9, go)); } },
      espera: { dur: 2.4, label: "Espera", f(a, k) { a("legR", "rx", -.45 * Math.abs(sin(k * PI * 5))); a("armL", "rz", -.5 * up(k)); a("armL", "rx", -1.1 * up(k * 1.1)); a("head", "rz", .12 * up(k)); a("head", "ry", .4 * up(k)); } }
    }
  });

  /* ---------- the crossing ---------- */
  /* ``k``, 0 to 1: the car comes, brakes at the yellow, waits at the red while the child crosses, and goes. */
  function crossing(a, k, t) {
    const stop = -1.3, come = ease(k / .2), go = clamp((k - .84) / .15), x = k < .84 ? -2.4 + (2.4 + stop) * come : stop + 4.2 * go * go;
    a("car", "x", x - stop); roll(a, x); a("car", "rz", k < .84 ? -.05 * up((k - .12) * 9) : .05 * up(go)); if (k > .11 && k < .8) show(a, "brake");
    for (const s of ["sx", "sy", "sz"]) a("car", s, -.999 * (k < .03 ? 1 - k / .03 : k > .97 ? (k - .97) / .03 : 0));
    lit(a, k < .1 || k > .82 ? "green" : k < .2 ? "yellow" : "red"); const walk = k > .28 && k < .72; if (k > .26 && k < .74) { lit(a, "go"); a("go", "rz", .1 * sin(t * 9)); } else lit(a, "stop");
    const q = (k - .3) / .4, near = ease(q); a("kid", "z", 1.92 * near); a("head", "ry", .9 * sin(clamp((k - .16) / .13) * PI * 2)); if (walk) a("kidBody", "y", step(a, t * 8, clamp(q * 12) * clamp((1 - q) * 12))); if (k > .74) { const u = clamp((k - .74) * 20) * clamp((.97 - k) * 20); a("armL", "rz", u * (2.2 + .4 * sin(t * 12))); }
    if (k > .97 || k < .03) for (const s of ["sx", "sy", "sz"]) a("kid", s, -.999 * (k > .97 ? (k - .97) / .03 : 1 - k / .03)); a("cloud", "x", .25 * sin(k * PI * 2));
  }
  K.define("cruce", {
    kind: "scene", name: "El cruce", today: "../3d/models/inventos/hoy/portada-semaforo.svg",
    build(K) {
      const r = K.rig(), g = r.body; K.put(g, plate(4.2, 2.7, .22, .25, .04), 0x8bcf7a, { p: [0, .11, 0], r: [-PI / 2, 0, 0] }); box(g, 0x4a4e69, 0, .2, 0, 4.12, .07, 1.4); for (const z of [-.95, .95]) box(g, 0xe3e5ee, 0, .235, z, 4.12, .12, .5, { line: true });
      for (const x of [-1.7, -1.15, 1.15, 1.7]) box(g, 0xffffff, x, .237, 0, .36, .012, .07); for (let i = 0; i < 5; i++) box(g, 0xffffff, 0, .238, -.54 + i * .27, 1.05, .014, .14); box(g, 0xffffff, -.68, .238, .36, .08, .012, .62);
      const pole = (s, x, z, ry) => { const q = new T.Group(); q.position.set(x, .29, z); q.scale.setScalar(s); q.rotation.y = ry; g.add(q); return q; }; carLight(r, pole(1.05, -.95, -.98, -.25)); walkLight(r, pole(.86, .95, -.98, -.1));
      const c = r.add("car", g, [-1.3, .235, .3]); c.scale.setScalar(.9); car(r, c, [0xff8a80, 0xef5350, 0xc93f3a]);
      const k = r.add("kid", g, [.02, .29, -.95]); k.scale.setScalar(.84); r.kidRoot = k; kid(r, r.add("kidBody", k));
      /* The sun, the cloud and two trees of today's cover. */
      K.ball(g, 0xffd84d, [1.62, 2.4, -1.2], .26); const n = r.add("cloud", g, [-1.72, 2.2, -1.2]); K.ball(n, 0xffffff, [0, 0, 0], [.34, .15, .15]); K.ball(n, 0xffffff, [-.12, .12, 0], .16); K.ball(n, 0xffffff, [.12, .09, 0], .13);
      for (const [x, h] of [[1.75, .5], [-1.8, .42]]) { K.rod(g, 0x8a5a3b, [x, .25, -1.05], [x, .3 + h, -1.05], .055); K.ball(g, 0x3fb563, [x, .5 + h, -1.05], [.3, .32, .27]); K.ball(g, 0x57c97a, [x - .1, .62 + h, -.95], [.15, .14, .14], { line: false }); }
      return r;
    },
    tick(r, t, m) { if (!m.now) { const q = t + 5; crossing(hand(r), q / 11 % 1, t); } }, moves: { cruzar: { dur: 11, label: "Cruzar con el semáforo", f(a, k, t) { crossing(a, k, t); } } }
  });

  /* ---------- «Luz roja, luz verde»: the flag at the end of the way ---------- */
  K.define("meta", {
    kind: "thing", name: "La meta de «Luz roja, luz verde»", today: "../3d/models/inventos/hoy/meta.svg",
    build(K) {
      const r = K.rig(); K.rod(r.body, 0xd6d9e0, [-.45, .05, 0], [-.45, 1.4, 0], .035); K.ball(r.body, 0xffc83d, [-.45, 1.43, 0], .07); K.put(r.body, K.lathe([[0, 0], [.26, 0], [.24, .08], [.08, .14], [0, .14]], 18), 0x1fa463, { p: [-.45, 0, 0] });
      let p = r.body, x = -.42, y = 1.06; for (let i = 0; i < 5; i++) { const j = r.add("cloth" + i, p, [x, y, 0]); for (let q = 0; q < 4; q++) box(j, (i + q) % 2 ? 0xffffff : INK, .1, .24 - q * .155, 0, .2, .155, .03, { line: true }); p = j; x = .2; y = 0; }
      r.anchor("eyes", r.cloth1, [.2, .02, .03]).userData.size = .085; return r;
    },
    idle(a, t) { for (let i = 0; i < 5; i++) a("cloth" + i, "ry", (i ? .3 : .18) * sin(t * 3.2 - i * .9)); a("body", "ry", .15 * sin(t)); },
    moves: { llegada: { dur: 2.2, label: "¡Has llegado!", f(a, k, t) { const u = up(k); for (let i = 0; i < 5; i++) a("cloth" + i, "ry", .4 * u * sin(t * 13 - i)); a("body", "rz", .35 * u * sin(t * 7)); a("body", "y", .1 * up(k * 3 % 1)); } } }
  });
})();
