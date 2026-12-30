/* The sound meter: the microphone that beats with the noise, the needle, the four faces and everything together. */
(function () {
  "use strict";
  if (!window.m3d) return;
  const K = window.m3d, T = K.T, PI = Math.PI, sin = Math.sin, cos = Math.cos, clamp = k => Math.max(0, Math.min(1, k)), up = k => sin(clamp(k) * PI), ease = k => { k = clamp(k); return k * k * (3 - 2 * k); };
  const INK = 0x23214a, PURPLE = 0x8b5cf6, DARK = 0x6a3bd8, GREEN = 0x22d47b, YELLOW = 0xffc83d, RED = 0xff4f4f;
  const BOX = new T.BoxGeometry(1, 1, 1), HALO = new T.SphereGeometry(1, 16, 9), DRUM = {}, drum = n => (DRUM[n] = DRUM[n] || new T.CylinderGeometry(1, 1, 1, n));
  const box = (g, c, x, y, z, w, h, d, o) => K.put(g, BOX, c, { p: [x, y, z], s: [w, h, d], line: false, ...o }), plate = (w, h, d, r, bevel = .03) => K.thick(K.round(w, h, r), d, bevel, 3);
  const disc = (g, c, x, y, z, r, d, n = 18, o) => K.put(g, drum(n), c, { p: [x, y, z], r: [PI / 2, 0, 0], s: [r, d, r], line: false, ...o });
  const glow = (color, opacity) => new T.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, depthWrite: opacity >= 1 }), halo = (g, c, p, s, o) => K.put(g, HALO, glow(c, o), { p, s });
  const soft = (g, c, p, s, o) => K.put(g, HALO, c, { ...o, p, s });
  const LOW = [new T.SphereGeometry(1, 8, 6), new T.SphereGeometry(1, 10, 7), new T.SphereGeometry(1, 12, 8), new T.SphereGeometry(1, 20, 14), new T.SphereGeometry(1, 6, 5)], low = (g, n, c, p, s, o) => K.put(g, LOW[n], c, { ...o, p, s });
  const HIDE = .001, tiny = n => { n.scale.setScalar(HIDE); return n; }, show = (a, n, k = 1) => { for (const x of ["sx", "sy", "sz"]) a(n, x, k / HIDE - 1); };
  const hand = r => (n, ax, v) => { const j = r.joints[n], c = ax[ax.length - 1]; if (!j) return; if (ax[0] === "s") { j.scale[c] *= 1 + v; j.visible = Math.min(j.scale.x, j.scale.y, j.scale.z) >= .02; } else if (ax[0] === "r") j.rotation[c] += v; else j.position[c] += v; };
  /* Noise from 0 to 1 at an instant: a voice that goes up and down. Always the same for the same ``t``. */
  const voice = t => .5 + .28 * sin(t * 3.1) + .14 * sin(t * 7.7 + 1) + .08 * sin(t * 13 + 2);

  /* ---------- the microphone of the cover ---------- */
  function mic(r, g) {
    K.put(g, K.lathe([[0, 0], [.3, 0], [.3, .05], [.08, .1], [0, .1]], 24), INK); K.rod(g, INK, [0, .06, 0], [0, .42, 0], .038); K.put(g, new T.TorusGeometry(.3, .036, 7, 20, PI), INK, { p: [0, .71, 0], r: [0, 0, PI] }); for (const x of [-.3, .3]) K.ball(g, INK, [x, .72, 0], .042);
    const c = r.add("capsule", g, [0, .86, 0]); K.put(c, K.lathe([[0, -.36], [.09, -.345], [.16, -.29], [.195, -.2], [.2, -.1], [.2, .16], [.195, .22], [.16, .31], [.09, .365], [0, .38]], 22), [0x9a72f0, DARK, 0x4f28b0]);
    for (const y of [.05, .12, .19]) K.put(c, new T.TorusGeometry(.203, .011, 4, 22), 0x4f28b0, { p: [0, y, 0], r: [PI / 2, 0, 0], line: false }); K.put(c, new T.TorusGeometry(.203, .02, 5, 22), 0xffc83d, { p: [0, -.04, 0], r: [PI / 2, 0, 0], line: false }); K.ball(c, 0xffffff, [-.09, .24, .145], [.03, .06, .016], { line: false, r: [-.4, -.5, 0] });
    for (let i = 0; i < 2; i++) for (const [n, d] of [["R", 1], ["L", -1]]) { const w = tiny(r.add("wave" + n + i, g, [.4 * d + .16 * i * d, .86, 0])); K.put(w, new T.TorusGeometry(.19 + .1 * i, .026, 6, 12, 1.5), PURPLE, { p: [-(.19 + .1 * i) * d, 0, 0], r: [0, 0, (d > 0 ? 0 : PI) - .75], line: false }); }
  }
  /* ``q``: the noise, 0 to 1. The capsule swells and the waves come out on both sides. */
  function beat(a, q, t) { const b = q * (.6 + .4 * Math.abs(sin(t * 11))); a("capsule", "sx", .22 * b); a("capsule", "sz", .22 * b); a("capsule", "sy", .1 * b); for (let i = 0; i < 2; i++) if (q > .2 + .3 * i) for (const n of ["R", "L"]) show(a, "wave" + n + i, .7 + .4 * b); }
  K.define("microfono", {
    kind: "thing", name: "Micrófono del sonómetro", today: "../3d/models/inventos/hoy/microfono.svg",
    build(K) { const r = K.rig(); mic(r, r.body); r.anchor("eyes", r.capsule, [0, -.16, .19]).userData.size = .058; return r; },
    idle(a, t) { a("body", "ry", .3 * sin(t * .8)); }, tick(r, t, m) { if (!m.now || !/^(susurro|palmada|canta)$/.test(m.now.n)) beat(hand(r), .3 * voice(t), t); },
    moves: {
      susurro: { dur: 2.4, label: "Habla bajito", f(a, k, t) { beat(a, .34 * up(k), t); a("body", "rz", .05 * sin(t * 4)); } },
      canta: { dur: 3, label: "Canta", f(a, k, t) { beat(a, .25 + .45 * voice(t * 1.6), t); a("body", "rz", .12 * sin(t * 5)); a("body", "y", .04 * Math.abs(sin(t * 5))); } },
      palmada: { dur: 1.6, label: "¡Palmada!", f(a, k, t) { const q = k < .08 ? k / .08 : Math.pow(1 - (k - .08) / .92, 2); beat(a, q, t); a("body", "sy", -.12 * up(k * 5)); a("body", "rx", -.2 * q); } }
    }
  });

  /* ---------- the needle: green up to 45, yellow up to 70, red up to 100, as the board brings it ---------- */
  const ZONE = [[0, 45, GREEN], [45, 70, YELLOW], [70, 100, RED]], turn = v => PI * (1 - v / 100);
  function gauge(r, g) {
    const half = new T.Shape(); half.moveTo(-.86, -.12); half.lineTo(.86, -.12); half.lineTo(.86, 0); half.absarc(0, 0, .86, 0, PI, false);
    K.put(g, K.thick(half, .22, .04, 7), [0xa884ff, PURPLE, 0x5b34c4], { p: [0, .44, 0] }); const face = new T.Shape(); face.moveTo(-.77, -.05); face.lineTo(.77, -.05); face.absarc(0, 0, .77, 0, PI, false); K.put(g, K.thick(face, .03, .005, 7), 0xffffff, { p: [0, .44, .115], line: false }); K.put(g, K.thick(face, .03, .005, 5), 0x5b34c4, { p: [0, .44, -.115], line: false });
    ZONE.forEach(([from, to, c]) => { const s = new T.Shape(), n = Math.ceil((to - from) / 7), at = (R, i) => { const q = turn(from + (to - from) * i / n); return [R * cos(q), R * sin(q)]; }; for (let i = 0; i <= n; i++) i ? s.lineTo(...at(.74, i)) : s.moveTo(...at(.74, 0)); for (let i = n; i >= 0; i--) s.lineTo(...at(.58, i)); K.put(g, K.thick(s, .04, .008, 1), c, { p: [0, .44, .145], line: false }); });
    K.put(g, plate(.95, .16, .42, .06, .03), DARK, { p: [0, .08, 0] }); box(g, DARK, 0, .24, 0, .3, .2, .14, { line: true });
    const c = document.createElement("canvas"); c.width = 512; c.height = 256; const x = c.getContext("2d"); x.fillStyle = "#4a4775"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = '700 42px Ubuntu, "Segoe UI", sans-serif'; for (const v of [0, 25, 50, 75, 100]) x.fillText(String(v), 256 + cos(turn(v)) * .47 * 330, 228 - sin(turn(v)) * .47 * 330);
    const m = new T.CanvasTexture(c); m.anisotropy = 4; K.put(g, new T.PlaneGeometry(512 / 330, 256 / 330), new T.MeshBasicMaterial({ map: m, transparent: true, depthWrite: false }), { p: [0, .44 + 100 / 330, .134] });
    for (let i = 0; i < 4; i++) box(g, 0x3f1fa0, 0, .62 + i * .09, -.135, .5 - i * .06, .03, .02); for (const [x, y] of [[-.66, .46], [.66, .46], [0, 1.12]]) disc(g, 0xb9bfd0, x, y, -.135, .035, .02, 8);
    const p = r.add("peak", g, [0, .44, .175]); K.put(p, plate(.17, .04, .03, .018, .006), DARK, { p: [-.66, 0, 0], line: false });
    const n = r.add("needle", g, [0, .44, .2]); const s = new T.Shape(); s.moveTo(.1, -.035); s.lineTo(.1, .035); s.lineTo(-.6, .013); s.lineTo(-.6, -.013); K.put(n, K.thick(s, .035, .005, 1), INK); disc(n, INK, 0, 0, .01, .085, .08, 18, { line: true }); disc(n, 0x8f8bc0, 0, 0, .055, .035, .02, 10);
  }
  const level = (a, v, peak = v) => { a("needle", "rz", -PI * v / 100); a("peak", "rz", -PI * peak / 100); };
  const clap = k => (k < .1 ? 16 + 78 * ease(k / .1) : 94 - 78 * ease((k - .16) / .6));
  K.define("medidor", {
    kind: "thing", name: "Medidor de aguja", today: "../3d/models/inventos/hoy/medidor.webp",
    build(K) { const r = K.rig(); gauge(r, r.body); r.anchor("eyes", r.body, [0, .09, .235]).userData.size = .05; return r; },
    idle(a, t) { a("body", "ry", .25 * sin(t * .8)); }, tick(r, t, m) { if (!m.now || !/^(silencio|habla|palmada)$/.test(m.now.n)) level(hand(r), 12 + 14 * voice(t), 30); },
    moves: {
      silencio: { dur: 3, label: "Silencio", f(a, k, t) { level(a, 26 * (1 - ease(k * 1.4)) + 4 + 1.5 * sin(t * 6), 30); } },
      habla: { dur: 3.4, label: "La clase habla", f(a, k, t) { const u = clamp(k * 6) * clamp((1 - k) * 6); level(a, 16 + (30 + 20 * voice(t * 1.3)) * u, 66 * u + 30 * (1 - u)); a("body", "rz", .02 * sin(t * 11) * u); } },
      palmada: { dur: 2.6, label: "¡Palmada!", f(a, k, t) { const v = clap(k); level(a, v, k < .1 ? v : 94 - 64 * ease((k - .85) / .15)); a("body", "x", v > 70 ? .014 * sin(t * 60) : 0); a("body", "sy", .1 * up(k * 6)); } }
    }
  });

  /* ---------- the four faces of the noise ---------- */
  const R = .5, z = (x, y) => Math.sqrt(Math.max(0, R * R - x * x - y * y)), FACE = [0xffe88f, 0xffd23d, 0xf2a71b], GLOVE = [0xfff0ae, 0xffdb5c, 0xf4b42c];
  const arc = (g, c, x, y, w, h, t = .016) => { const p = []; for (let i = -3; i <= 3; i++) { const u = x + w * i / 3, v = y + h * (1 - i * i / 9); p.push([u, v, z(u, v) + .012]); } K.put(g, K.tube(p, t, false, 12), c, { line: false }); };
  const eyes = (g, k = 1, gap = .165, y = .1) => { for (const x of [-gap, gap]) { K.ball(g, INK, [x, y, z(x, y) - .012], [.055 * k, .082 * k, .03], { line: false, r: [-.2, x * 2, 0] }); K.ball(g, 0xffffff, [x + .018, y + .034 * k, z(x, y) + .02], [.02 * k, .02 * k, .01], { line: false }); } };
  /* A hand of rounded fingers, its palm towards -z; ``out``: how many are up, the others stay folded. */
  function glove(g, color, out = [1, 1, 1, 1], thumb = 1) {
    K.ball(g, color, [0, 0, 0], [.125, .135, .07]); out.forEach((o, i) => { const x = -.09 + i * .06; if (o) K.ball(g, color, [x * 1.12, .19 + (i === 1 || i === 2 ? .025 : 0), 0], [.036, .115, .038]); else K.ball(g, color, [x, .085, .05], [.036, .05, .042]); }); K.ball(g, color, [.13 * thumb, .02, .01], [.038, .09, .038], { r: [0, 0, -.75 * thumb] });
  }
  const FACES = {
    "cara-silencio": { name: "Cara de silencio", today: "../3d/models/inventos/hoy/cara-silencio.svg", own: "shhh", label: "Shhh…", make(r, h) {
      const e = r.add("eyes2", h, [0, 0, 0]); eyes(e); for (const x of [-.165, .165]) arc(h, 0xb9770f, x, .235, .06, .025, .014); K.ball(h, 0x9a3b1f, [0, -.16, z(0, .16) - .01], [.04, .035, .025], { line: false });
      const j = r.add("hand", h, [.03, -.33, .5]); glove(j, GLOVE, [0, 1, 0, 0], 1); }, f(a, k, t) { const u = clamp(k * 6) * clamp((1 - k) * 6); a("head", "rx", .2 * u); a("body", "z", .12 * u); a("hand", "y", .035 * u * Math.abs(sin(t * 6))); a("hand", "rz", .07 * u * sin(t * 12)); a("eyes2", "x", .05 * sin(k * PI * 4)); } },
    "cara-tranquila": { name: "Cara de ruido tranquilo", today: "../3d/models/inventos/hoy/cara-tranquila.svg", own: "canturrea", label: "Canturrea", make(r, h) { const e = r.add("eyes2", h, [0, 0, 0]); eyes(e); arc(h, INK, 0, -.13, .19, -.085, .02); for (const x of [-.29, .29]) K.ball(h, 0xff9a6b, [x, -.06, z(x, .06) - .012], [.055, .035, .02], { line: false, r: [0, x * 2, 0] }); }, f(a, k, t) { a("head", "rz", .2 * sin(k * PI * 4)); a("body", "y", .05 * Math.abs(sin(k * PI * 4))); a("body", "sy", -.03 * Math.abs(sin(k * PI * 4))); } },
    "cara-jaleo": { name: "Cara de jaleo", today: "../3d/models/inventos/hoy/cara-jaleo.svg", own: "asombro", label: "¡Cuánto jaleo!", make(r, h) { const e = r.add("eyes2", h, [0, 0, 0]); eyes(e, 1.12); for (const x of [-.17, .17]) arc(h, 0xb9770f, x, .27, .06, .04, .016); const m = r.add("mouth", h, [0, -.19, z(0, .19) - .015]); K.ball(m, 0x7d1d2b, [0, 0, 0], [.095, .12, .035], { r: [.35, 0, 0] }); K.ball(m, 0xff7f8f, [0, -.065, .02], [.055, .04, .016], { line: false, r: [.35, 0, 0] }); }, f(a, k, t) { const u = up(k); a("mouth", "sy", .6 * u); a("mouth", "sx", .3 * u); a("eyes2", "sy", .15 * u); a("eyes2", "z", .02 * u); a("body", "sy", .1 * u); a("body", "x", .02 * u * sin(t * 40)); } },
    "cara-ruido": { name: "Cara de demasiado ruido", today: "../3d/models/inventos/hoy/cara-ruido.svg", own: "tapa", label: "Se tapa los oídos", make(r, h) {
      const FUR = [0xb07a4a, 0x94602f, 0x6f4520], SKIN = 0xf3cfa0; for (const x of [-.175, .175]) low(h, 2, SKIN, [x, .1, z(x, .1) - .125], [.195, .2, .145], { line: false }); low(h, 2, SKIN, [0, -.17, .345], [.3, .21, .19], { line: false }); low(h, 4, FUR, [0, .52, 0], [.05, .09, .05], { r: [0, 0, .3] });
      const e = r.add("eyes2", h, [0, 0, .02]); eyes(e, 1.05, .15, .1); for (const x of [-.035, .035]) box(h, 0x7a4a22, x, -.1, .537, .025, .016, .012); K.put(h, K.tube([[-.13, -.21, .505], [-.05, -.245, .53], [.05, -.245, .53], [.13, -.21, .505]], .016, false, 8), 0x7a3b1d, { line: false });
      for (const [n, d] of [["L", 1], ["R", -1]]) { low(h, 0, FUR, [.5 * d, .06, -.05], [.12, .16, .07]); const j = r.add("arm" + n, h, [.5 * d, -.36, 0]); low(j, 1, FUR, [.05 * d, .12, 0], [.085, .23, .09]); low(j, 1, FUR, [.02 * d, .42, .02], [.095, .17, .14]); for (let i = 0; i < 3; i++) low(j, 4, FUR, [-.015 * d, .55, -.06 + i * .075], [.05, .09, .04]); } }, f(a, k, t) { const q = 1 - (ease(k * 5) - ease(k * 5 - 1.6)), u = clamp(k * 5) * clamp((1 - k) * 5); a("armL", "rz", -1.1 * (1 - q)); a("armR", "rz", 1.1 * (1 - q)); a("armL", "y", -.08 * (1 - q)); a("armR", "y", -.08 * (1 - q)); a("head", "rz", .09 * u * sin(t * 22)); a("eyes2", "sy", k > .35 ? -.88 * u : 0); a("eyes2", "y", k > .35 ? .085 * u : 0); a("body", "sy", -.05 * u); } }
  };
  function face(id) { const q = FACES[id]; return { kind: "thing", name: q.name, today: q.today,
    build(K) { const r = K.rig(), h = r.add("head", r.body, [0, .56, 0]); if (id === "cara-ruido") low(h, 3, [0xb07a4a, 0x94602f, 0x6f4520], [0, 0, 0], R); else K.ball(h, FACE, [0, 0, 0], R); if (id !== "cara-ruido") K.ball(h, 0xfff7d6, [-.24, .32, .28], [.07, .045, .02], { line: false, r: [-.8, -.6, .5] }); q.make(r, h); r.anchor("eyes", h, [0, .1, .5]); r.face = { eyes: [], moods: [], mood: "", set() {} }; return r; },
    tick(r, t, m) { if (!(m.now && m.now.n === q.own) && (t + .7) % 3.9 < .12) { r.eyes2.scale.y = .1; r.eyes2.position.y += .09; } }, moves: { [q.own]: { dur: 2.6, label: q.label, f: q.f } } }; }
  K.define("cara-silencio", face("cara-silencio")); K.define("cara-tranquila", face("cara-tranquila")); K.define("cara-jaleo", face("cara-jaleo")); K.define("cara-ruido", face("cara-ruido"));

  /* ---------- everything together: the microphone hears, the bars go up and the lights say it ---------- */
  const BAR = [GREEN, GREEN, YELLOW, RED];
  /* ``v``, 0 to 100, is what is heard. */
  function hear(a, v, t, peak) { level(a, v, peak); beat(a, v / 100, t); BAR.forEach((_, i) => a("bar" + i, "sy", clamp((v - i * 14) / 52) * [2.6, 4, 5.6, 7.6][i])); show(a, v >= 70 ? "red" : v >= 45 ? "yellow" : "green"); }
  function lesson(a, k, t) {
    const v = k < .3 ? 8 + 14 * voice(t) : k < .6 ? 34 + 34 * voice(t) * ease((k - .3) * 9) : k < .82 ? Math.max(18, clap(((k - .6) / .11) % 1)) : 14 * (1 - ease((k - .82) * 8)) + 5; hear(a, v, t, k > .6 ? 94 : k > .3 ? 66 : 28);
    const c = clamp((k - .56) * 30) * clamp((.84 - k) * 30), o = Math.abs(cos(PI * (k - .6) / .11)); if (c > .02) { show(a, "palmL", c); show(a, "palmR", c); a("palmL", "x", .27 * (1 - o)); a("palmR", "x", -.27 * (1 - o)); }
  }
  K.define("sonometro", {
    kind: "scene", name: "El sonómetro", today: "../3d/models/inventos/hoy/portada-sonometro.svg",
    build(K) {
      const r = K.rig(), g = r.body, at = (x, y, w, s, ry = 0) => { const q = new T.Group(); q.position.set(x, y, w); q.scale.setScalar(s); q.rotation.y = ry; g.add(q); return q; };
      K.put(g, plate(4, 2, .24, .3, .05), [0xcdb8ff, 0xb59af5, 0x8f6fe0], { p: [0, .12, 0], r: [-PI / 2, 0, 0] }); mic(r, at(-1.35, .24, .1, 1.22, .15)); gauge(r, at(.62, .3, -.62, 1.32)); box(g, 0x7a57d6, .62, .27, -.62, 1.9, .1, .62, { line: true });
      BAR.forEach((c, i) => { const j = r.add("bar" + i, g, [1.02 + i * .235, .25, .42]); K.put(j, plate(.17, .1, .17, .03, .015), c, { p: [0, .05, 0] }); });
      K.put(g, plate(1.16, .34, .3, .13, .03), 0x2b2d42, { p: [-.05, .43, .56] }); [["green", GREEN, 0x23563f], ["yellow", YELLOW, 0x6b5a2b], ["red", RED, 0x6b2f36]].forEach(([n, c, off], i) => { const x = -.4 + i * .35; K.ball(g, off, [x, .43, .7], [.115, .115, .05]); const j = tiny(r.add(n, g, [x, .43, .72])); K.ball(j, 0, [0, 0, 0], [.118, .118, .055]).material = glow(new T.Color(c).lerp(new T.Color(0xffffff), .25).getHex(), 1); j.children[0].userData = { own: true }; halo(j, c, [0, 0, .02], .19, .3); });
      for (const [n, d] of [["palmL", -1], ["palmR", 1]]) { const j = tiny(r.add(n, g, [-.4 + .42 * d, 1.72, .5])), q = new T.Group(); q.rotation.set(.1, d * .8, -d * .3); q.scale.setScalar(2.1); j.add(q); glove(q, 0xf2b98a, [1, 1, 1, 1], -d); }
      return r;
    },
    tick(r, t, m) { if (!m.now) lesson(hand(r), (t + 5.2) / 12 % 1, t); }, moves: { clase: { dur: 12, label: "Silencio, charla y palmadas", f(a, k, t) { lesson(a, k, t); } } }
  });
  K.labGlove = glove;
})();
