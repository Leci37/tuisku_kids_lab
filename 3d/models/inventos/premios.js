/* The prizes: the stars of the challenges, the medal of the clapping duel and the cup of the ghost hunt. */
(function () {
  "use strict";
  if (!window.m3d) return;
  const K = window.m3d, T = K.T, PI = Math.PI, sin = Math.sin, cos = Math.cos, clamp = k => Math.max(0, Math.min(1, k)), up = k => sin(clamp(k) * PI), ease = k => { k = clamp(k); return k * k * (3 - 2 * k); };
  const GOLD = [0xffe680, 0xffc83d, 0xe39a12], INK = 0x23214a, BOX = new T.BoxGeometry(1, 1, 1), SOFT = new T.SphereGeometry(1, 8, 6), DRUM = {}, drum = n => (DRUM[n] = DRUM[n] || new T.CylinderGeometry(1, 1, 1, n));
  const box = (g, c, x, y, z, w, h, d, o) => K.put(g, BOX, c, { p: [x, y, z], s: [w, h, d], line: false, ...o }), plate = (w, h, d, r, bevel = .03) => K.thick(K.round(w, h, r), d, bevel, 3), soft = (g, c, p, s, o) => K.put(g, SOFT, c, { ...o, p, s });
  const disc = (g, c, x, y, z, r, d, n = 18, o) => K.put(g, drum(n), c, { p: [x, y, z], r: [PI / 2, 0, 0], s: [r, d, r], line: false, ...o });
  const HIDE = .001, tiny = n => { n.scale.setScalar(HIDE); return n; }, show = (a, n, k = 1) => { for (const x of ["sx", "sy", "sz"]) a(n, x, k / HIDE - 1); };
  /* A puffy star: its middle comes forward, on both sides, and its points are round. */
  function star(R, deep) {
    const n = 10, P = [], rim = [], at = (l, q, z) => [l * sin(q), l * cos(q), z], add = (...v) => v.forEach(p => P.push(...p));
    for (let i = 0; i < n * 2; i++) { const q = i * PI / n, tip = i % 4 === 0, dip = i % 4 === 2; rim.push([(tip ? 1 : dip ? .56 : .735) * R, q]); }
    /* The shoulders next to each point make it round instead of sharp. */
    const ring = []; rim.forEach(([l, q], i) => { if (i % 4 === 0) ring.push([l * .955, q - .085], [l, q], [l * .955, q + .085]); else ring.push([l, q]); });
    for (let i = 0; i < ring.length; i++) { const [l, q] = ring[i], [m, p] = ring[(i + 1) % ring.length]; for (const s of [1, -1]) { const a = at(l, q, 0), b = at(m, p, 0), c = at(l * .8, q, deep * .72 * s), d = at(m * .8, p, deep * .72 * s), e = at(l * .42, q, deep * .95 * s), f = at(m * .42, p, deep * .95 * s), o = [0, 0, deep * s]; const tri = (x, y, z) => s > 0 ? add(x, z, y) : add(x, y, z); tri(a, b, d); tri(a, d, c); tri(c, d, f); tri(c, f, e); tri(e, f, o); } }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.computeVertexNormals();
    /* Soft normals: the light runs over it without edges. */
    const N = g.attributes.normal, sum = {}, key = i => P.slice(i * 3, i * 3 + 3).map(v => Math.round(v * 1e4)).join(); for (let i = 0; i < N.count; i++) { const k = key(i), s = sum[k] = sum[k] || new T.Vector3(); s.add(new T.Vector3().fromBufferAttribute(N, i)); } for (let i = 0; i < N.count; i++) { const v = sum[key(i)].clone().normalize(); N.setXYZ(i, v.x, v.y, v.z); } return g;
  }
  const flat = (R, d) => { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const l = i % 2 ? R * .48 : R, q = i * PI / 5; i ? s.lineTo(l * sin(q), l * cos(q)) : s.moveTo(0, l); } return K.thick(s, d, 0, 1); };
  const PLACE = { "1 estrella": [[0, .55, .52]], "2 estrellas": [[-.42, .5, .4], [.42, .5, .4]], "3 estrellas": [[-.72, .44, .36], [0, .62, .46], [.72, .44, .36]] };
  K.define("estrellas", {
    kind: "thing", name: "Estrellas de los retos", today: "../3d/models/inventos/hoy/estrella.svg", stages: ["1 estrella", "2 estrellas", "3 estrellas"],
    build(K, o) { const r = K.rig(); PLACE[o.stage].forEach(([x, y, s], i) => { const j = r.add("star" + i, r.body, [x, y, 0]); K.put(j, star(s, s * .34), GOLD); K.ball(j, 0xffffff, [-.2 * s, .36 * s, .29 * s], [.09 * s, .05 * s, .03 * s], { line: false, r: [-.4, -.2, .7] }); if (i === Math.floor(PLACE[o.stage].length / 2)) r.anchor("eyes", j, [0, .02 * s, .335 * s]).userData.size = .16 * s; }); return r; },
    idle(a, t) { for (let i = 0; i < 3; i++) { a("star" + i, "y", .03 * sin(t * 2.2 + i)); a("star" + i, "ry", .3 * sin(t * 1.1 + i * .5)); } },
    moves: { gana: { dur: 2.4, label: "¡Reto conseguido!", f(a, k) { for (let i = 0; i < 3; i++) { const q = clamp(k * 2.6 - i * .5), e = q < .7 ? 1.25 * sin(q / .7 * PI / 2) : 1.25 - .25 * ((q - .7) / .3); for (const x of ["sx", "sy", "sz"]) a("star" + i, x, Math.max(.001, e) - 1); a("star" + i, "ry", (1 - ease(q)) * 7); a("star" + i, "y", .22 * up(q)); } a("body", "y", .12 * up(k * 3 - 2)); } } }
  });

  /* ---------- the medal of the duel: two hands that clap, with the ribbon of the team that wins ---------- */
  /* A hand seen from its back, a little relief: ``d`` 1 leans to the left and -1 to the right. */
  function palm(g, c, d) { soft(g, c, [0, 0, 0], [.1, .115, .035]); for (let i = 0; i < 4; i++) soft(g, c, [(-.066 + i * .044) * d, .145 + [0, .022, .024, .006][i], 0], [.026, .085, .027]); soft(g, c, [.105 * d, .015, .008], [.028, .07, .028], { r: [0, 0, -.7 * d] }); }
  const TEAM = { "equipo rojo": [0xff4f4f, 0xc62f3a], "equipo verde": [0x22d47b, 0x138a4f] };
  K.define("medalla-palmadas", {
    kind: "thing", name: "Medalla del duelo de palmadas", today: "../3d/models/inventos/hoy/palmadas.svg", stages: ["equipo rojo", "equipo verde"],
    build(K, o) {
      const r = K.rig(), [c, dark] = TEAM[o.stage], m = r.add("medal", r.body, [0, 1.06, 0]);
      for (const d of [-1, 1]) { box(r.body, c, .17 * d, 1.29, -.012 * d, .19, .56, .035, { r: [0, 0, -.42 * d], line: true }); box(r.body, 0xffffff, .17 * d, 1.29, -.012 * d, .05, .555, .042, { r: [0, 0, -.42 * d] }); } K.put(r.body, plate(.72, .12, .08, .04, .02), dark, { p: [0, 1.54, 0] });
      K.put(m, new T.TorusGeometry(.065, .02, 6, 14), 0xe39a12, { p: [0, .005, 0] }); K.put(m, K.lathe([[0, -.05], [.4, -.05], [.44, -.03], [.45, 0], [.44, .03], [.4, .05], [.37, .035], [0, .035]], 30), GOLD, { p: [0, -.49, 0], r: [PI / 2, 0, 0] }); K.put(m, new T.TorusGeometry(.345, .014, 4, 28), dark, { p: [0, -.49, .045], line: false });
      for (const [n, d] of [["handL", -1], ["handR", 1]]) { const j = r.add(n, m, [.1 * d, -.55, .085]); j.rotation.set(0, 0, .34 * d); j.scale.setScalar(1.1); palm(j, d < 0 ? 0xfff0ae : 0xffe07a, d); }
      for (const [x, y, w, q] of [[-.15, -.23, .09, .7], [0, -.2, .1, 0], [.15, -.23, .09, -.7]]) box(m, dark, x, y, .05, .026, w, .03, { r: [0, 0, q] });
      K.put(m, flat(.22, .06), 0xffe680, { p: [0, -.49, -.05], line: false }); r.anchor("eyes", m, [0, -.76, .055]).userData.size = .045; return r;
    },
    idle(a, t) { a("medal", "rz", .09 * sin(t * 2)); a("body", "ry", .3 * sin(t * .9)); },
    moves: { aplaude: { dur: 2.4, label: "¡Palmadas!", f(a, k, t) { const u = clamp(k * 8) * clamp((1 - k) * 8), o = Math.abs(sin(t * 10)); a("handL", "x", -.09 * o * u); a("handR", "x", .09 * o * u); a("handL", "rz", .25 * o * u); a("handR", "rz", -.25 * o * u); a("medal", "z", .05 * (1 - o) * u); a("medal", "sx", .05 * (1 - o) * u); a("medal", "sy", .05 * (1 - o) * u); } }, gira: { dur: 2.2, label: "Gira", f(a, k) { a("medal", "ry", ease(k) * PI * 4); a("medal", "rz", .3 * sin(k * 14) * (1 - k)); } } }
  });

  /* ---------- the cup of the ghost hunt: the ghost lives in it ---------- */
  K.define("trofeo-fantasmas", {
    kind: "thing", name: "Trofeo de cazafantasmas", today: "../3d/models/inventos/hoy/trofeo.svg",
    build(K) {
      const r = K.rig(), g = r.body; K.put(g, plate(.66, .2, .5, .05, .03), [0x5a48c0, 0x3b2d8f, 0x2b2070], { p: [0, .1, 0] }); box(g, 0xffd84d, 0, .1, .255, .36, .1, .03); for (const x of [-.1, 0, .1]) K.put(g, flat(.036, .012), INK, { p: [x, .1, .274], line: false });
      K.put(g, K.lathe([[0, .19], [.22, .19], [.21, .24], [.09, .3], [.06, .38], [.09, .45], [.2, .5], [.31, .62], [.36, .8], [.375, 1], [.395, 1.03], [.375, 1.055], [.345, 1.03], [.33, .85], [.2, .7], [0, .68]], 26), GOLD); K.ball(g, 0xffffff, [-.2, .83, .295], [.03, .1, .02], { line: false, r: [0, -.6, .12] });
      for (const d of [-1, 1]) K.put(g, K.tube([[.34 * d, .95, 0], [.5 * d, .97, 0], [.56 * d, .83, 0], [.47 * d, .67, 0], [.3 * d, .6, 0]], .032, false, 12), 0xf2b632);
      const q = r.add("ghost", g, [0, .72, 0]); const white = [0xffffff, 0xf4f0ff, 0xcfc4f5]; K.put(q, K.lathe([[.24, 0], [.245, .2], [.24, .36], [.215, .46], [.165, .54], [.09, .59], [0, .605]], 20), white); for (const x of [-.082, .082]) { soft(q, INK, [x, .37, .222], [.04, .058, .022], { line: false, r: [0, x * 3, 0] }); soft(q, 0xffffff, [x + .013, .392, .243], [.014, .014, .007], { line: false }); soft(q, 0xff9bd2, [x * 1.95, .285, .175], [.034, .022, .014], { line: false, r: [0, x * 8, 0] }); } soft(q, INK, [0, .245, .238], [.04, .052, .016], { line: false });
      for (const [n, d] of [["armL", 1], ["armR", -1]]) { const j = r.add(n, q, [.22 * d, .32, .05]); j.rotation.z = 2.1 * d; soft(j, white, [0, -.06, 0], [.045, .09, .045]); }
      r.anchor("eyes", q, [0, .37, .23]); r.face = { eyes: [], moods: [], mood: "", set() {} }; return r;
    },
    idle(a, t) { a("ghost", "y", .07 + .05 * sin(t * 1.6)); a("ghost", "ry", .3 * sin(t * .8)); a("armL", "rz", .15 * sin(t * 3)); a("armR", "rz", -.15 * sin(t * 3)); a("body", "ry", .2 * sin(t * .7)); },
    moves: { asoma: { dur: 2.6, label: "¡Buuu! Sale el fantasma", f(a, k, t) { const h = clamp(k * 5), o = clamp((k - .3) * 9) * clamp((1 - k) * 6), b = .9 * (h - clamp((k - .28) * 9)); a("ghost", "y", -.06 * Math.max(0, b) + .2 * o); a("ghost", "sy", -.5 * Math.max(0, b) + .18 * o * (1 + .3 * sin(t * 24))); a("armL", "rz", .5 * o * sin(t * 22)); a("armR", "rz", -.5 * o * sin(t * 22)); a("body", "sy", -.05 * up(k * 4)); a("body", "rz", .03 * o * sin(t * 26)); } } }
  });
})();
