/* Chispa, the bulb of «¡Salta, Chispa!», in its five colours. Real glass: a lit wall behind, the filament in the
   middle and a clear shell in front, so that switching it on is seen from every side. */
(function () {
  "use strict";
  if (!window.m3d) return;
  const T = window.m3d.T, GREY = 0xa7b0c2, LIMB = 0x45428a, R = .41;
  /* [body, wall, filament lid] of each colour; the first one is the ``body`` of SKINS in juego.js. */
  const SKIN = { Chispa: [0xffd84d, 0xffe27a, 0xe0a92a], Menta: [0x6fe3a6, 0x93f0bf, 0x3fae78], Uva: [0xc4a3ff, 0xd6bfff, 0x8f6bd6], Fresa: [0xff9fc2, 0xffbfd6, 0xd9668f], Hielo: [0x9fe6ff, 0xc3f0ff, 0x5fb4d6] };
  /* Half the outline of the bulb, from the neck to the top; the same curve as ``BULB`` in juego.js. */
  const SIDE = [[.19, -.5], [.196, -.45], [.222, -.38], [.268, -.312], [.32, -.245], [.366, -.17], [.396, -.09], [.41, 0], [.4, .092], [.368, .184], [.313, .266], [.24, .333], [.152, .381], [.06, .406], [0, .41]];
  const wide = y => { for (let i = 1; i < SIDE.length; i++) if (y <= SIDE[i][1]) { const a = SIDE[i - 1], b = SIDE[i]; return a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]); } return 0; };
  const z = (x, y) => Math.sqrt(Math.max(0, Math.pow(wide(y), 2) - x * x));
  /* The same surface seen from inside. */
  function inside(g) { g = g.clone(); const i = g.index.array, n = g.attributes.normal.array; for (let k = 0; k < i.length; k += 3) { const q = i[k]; i[k] = i[k + 1]; i[k + 1] = q; } for (let k = 0; k < n.length; k++) n[k] = -n[k]; return g; }
  const up = k => Math.sin(Math.max(0, Math.min(1, k)) * Math.PI), soft = (k, a, b) => Math.max(0, Math.min(1, k / a, (1 - k) / b)), all = (a, j, v) => { a(j, "sx", v); a(j, "sy", v); a(j, "sz", v); };
  const HID = .001, show = (a, j, u) => all(a, j, u / HID - 1 + HID);

  m3d.define("chispa", {
    kind: "pet", name: "Chispa", today: "../3d/models/juego/hoy/chispa-{stage}.svg", stages: ["Chispa", "Menta", "Uva", "Fresa", "Hielo"], only: ["wave", "walk", "jump", "celebrate", "sleep", "turn"],
    build(K, o) {
      const r = K.rig(), [body, wall, lid] = SKIN[o.stage], y = .93, t = r.add("torso", r.body, [0, y, 0]), g = K.lathe(SIDE, 28);
      if (o.paint === "normal") {
        r.wall = new T.MeshPhongMaterial({ color: wall, emissive: body, emissiveIntensity: .16, shininess: 20 });
        K.put(t, inside(g), r.wall, { s: .985 });
        /* The dark outline alone: a solid piece would hide the inside. ``tick`` swaps it for the line of the kit. */
        r.ink = K.put(t, g, new T.MeshBasicMaterial({ color: K.INK, side: T.BackSide })); r.ink.userData.isLine = true;
        const clear = K.glass(body, .3); K.put(t, g, clear);
      } else K.put(t, g, body, { skin: true });
      /* The filament: two wires from the base and a coil that ends in a little peak, above the face. */
      for (const d of [-1, 1]) K.put(t, K.tube([[.05 * d, -.5, -.03], [.07 * d, -.2, -.06], [.17 * d, .16, -.06]], .011, false, 8), 0x8d7a5a, { line: false });
      K.put(t, K.tube([[-.17, .16, -.06], [-.1, .27, -.06], [-.055, .17, -.05], [0, .3, -.05], [.055, .17, -.05], [.1, .27, -.06], [.17, .16, -.06]], .02, false, 30), 0xf0791c, { line: false });
      const glow = r.add("glow", t, [0, .1, -.04]); if (o.paint === "normal") { const warm = K.glass(0xfff6c9, .5); warm.emissive.setHex(0xffe9a0); K.ball(glow, warm, [0, 0, 0], .1); }
      /* The shine of today's drawing, on the side of the light. */
      K.put(t, K.onSkin(z, [[-.285, .12], [-.262, .19], [-.215, .25], [-.15, .295]], .02), 0xffffff, { line: false }); K.ball(t, 0xffffff, [-.3, .055, z(-.3, .055)], [.018, .024, .014], { line: false, r: [0, -.7, 0] });
      /* The screw base. */
      K.put(t, K.lathe([[0, -.7], [.09, -.7], [.13, -.665], [.2, -.65], [.208, -.625], [.18, -.605], [.208, -.58], [.208, -.56], [.18, -.545], [.214, -.52], [.214, -.485], [.17, -.47], [0, -.47]], 24), [0xc9d0de, GREY, 0x8b94a8]);
      const f = K.face(r, t, z, { s: .92, y: .035, mouthY: -.17, lid, cheek: 0xff7d8e });
      /* Its eyes are two dark ovals, as in the icon of the app: the white stays for the other moods. */
      f.eyes.forEach(v => { v.open.children.filter(c => c.isMesh).forEach(c => v.open.remove(c)); v.pupil.scale.set(1.02, 1.18, 1.1); v.pupil.position.z = -.018; });
      /* The shoulder rests on the glass: a little further in, it would be seen inside the bulb. */
      for (const [s, d] of [["L", 1], ["R", -1]]) {
        const a = r.add("arm" + s, r.body, [.386 * d, y - .2, 0]); a.rotation.z = .42 * d; K.rod(a, LIMB, [0, 0, 0], [0, -.2, 0], .034); K.ball(a, LIMB, [0, 0, 0], .038); K.ball(a, LIMB, [0, -.245, .01], [.07, .078, .066]); K.ball(a, LIMB, [-.055 * d, -.225, .035], [.03, .042, .03]); r.anchors["hand" + s] = r.anchor("hand" + s, a, [0, -.28, 0]);
        const l = r.add("leg" + s, r.root, [.105 * d, .3, 0]); K.rod(l, LIMB, [0, .02, 0], [0, -.23, 0], .038); K.ball(l, LIMB, [0, -.235, .05], [.082, .062, .125]);
      }
      /* What only shows in its movement: the rocket, the shield, the stars of a knock and the rays of the light. */
      const m = r.add("rocket", r.body, [0, .72, -.47]); m.scale.setScalar(HID); K.put(m, K.lathe([[0, -.27], [.1, -.27], [.135, -.2], [.14, .1], [.11, .24], [.05, .33], [0, .35]], 16), 0xff9f1c); K.ball(m, 0xffffff, [0, .08, -.135], [.055, .055, .02]); K.put(m, K.CONE, 0xff4f4f, { p: [0, .3, 0], s: [.085, .13, .085] }); for (const d of [-1, 1]) K.put(m, K.slab(.1, .16, .03, .03, .01), 0xff4f4f, { p: [.15 * d, -.2, 0], r: [0, 0, .35 * d] });
      const fl = r.add("flame", m, [0, -.26, 0]); K.put(fl, K.DROP, 0xff8a1f, { r: [Math.PI, 0, 0], s: 1.05 }); K.put(fl, K.DROP, 0xffe066, { r: [Math.PI, 0, 0], p: [0, 0, -.05], s: [.6, .7, .6], line: false });
      const b = r.add("shield", r.body, [0, .7, 0]); b.scale.setScalar(HID); K.ball(b, K.glass(0x4cb2ff, .3), [0, 0, 0], .86); K.put(b, K.tube([[-.5, .42, .56], [-.36, .58, .53], [-.18, .69, .49]], .022, false, 8), 0xffffff, { line: false });
      const st = r.add("stars", r.body, [0, 1.46, 0]); st.scale.setScalar(HID); for (let i = 0; i < 3; i++) { const q = i * 2.094; K.put(st, K.thick(star(.095), .05, .012), 0xffd23d, { p: [Math.cos(q) * .33, 0, Math.sin(q) * .33], r: [0, -q + 1.57, 0] }); }
      const ray = r.add("rays", t, [0, 0, 0]); ray.scale.setScalar(HID); for (let i = 0; i < 9; i++) { const q = (i - 4) * .47, s = Math.sin(q), c = Math.cos(q), w = i % 2 ? .13 : .19; K.rod(ray, 0xffc83d, [s * .54, c * .54, 0], [s * (.54 + w), c * (.54 + w), 0], .026, { line: false }); }
      r.anchor("head", t, [0, .38, 0]); r.anchor("eyes", t, [0, .035, z(0, .035)]); r.anchor("neck", t, [0, -.43, 0]); r.anchor("chest", t, [0, -.34, z(0, -.34)]); r.anchor("back", t, [0, -.2, -.36]);
      return r;
    },
    tick(r) {
      if (r.ink) { r.root.traverse(q => { if (r.ink && q.userData.isLine && q !== r.ink) { r.ink.material = q.material; r.ink = null; } }); }
      if (r.wall) r.wall.emissiveIntensity = Math.min(.75, .06 + r.joints.glow.scale.x * .1);
    },
    moves: {
      corre: { dur: .52, loop: true, label: "Correr", f(a, k) { const s = Math.sin(k * Math.PI * 2), h = Math.abs(Math.cos(k * Math.PI * 2)); a("body", "rx", .2); a("body", "y", .02 + .09 * h); a("body", "rz", .05 * s); a("body", "ry", .1 * s); a("legL", "rx", -1.15 * s); a("legR", "rx", 1.15 * s); a("legL", "y", .02 + .11 * Math.max(0, Math.cos(k * Math.PI * 2))); a("legR", "y", .02 + .11 * Math.max(0, -Math.cos(k * Math.PI * 2))); a("armL", "rx", 1.25 * s - .5); a("armR", "rx", -1.25 * s - .5); a("armL", "rz", -.1); a("armR", "rz", .1); } },
      agacha: { dur: 1.3, label: "Agacharse", f(a, k) { const u = soft(k, .16, .2), q = up((k - .2) / .55); a("body", "sy", -.41 * u); a("body", "sx", .18 * u); a("body", "sz", .18 * u); a("body", "x", .02 * u * Math.sin(k * 40)); for (const [l, d] of [["legL", 1], ["legR", -1]]) { a(l, "y", -.12 * u); a(l, "sy", -.42 * u); a(l, "x", .07 * d * u); } a("armL", "rz", .75 * u + .2 * q); a("armR", "rz", -.75 * u - .2 * q); } },
      hit: { dur: 1.8, label: "Chocar", mood: "dizzy", f(a, k, t) { const u = soft(k, .1, .22), b = k < .3 ? up(k / .3) : 0; a("body", "rx", -.34 * u); a("root", "z", -.2 * u); a("root", "y", .2 * b); a("body", "rz", .1 * u * Math.sin(t * 7)); for (const l of ["legL", "legR"]) a(l, "z", -.09 * u); a("legL", "rx", -.7 * b - .12 * u); a("legR", "rx", -.45 * b - .12 * u); a("armL", "rz", 1.5 * b + .5 * u); a("armR", "rz", -1.5 * b - .5 * u); show(a, "stars", u); a("stars", "ry", t * 4); a("stars", "z", -.38 * u); a("glow", "sx", -.6 * u); a("glow", "sy", -.6 * u); } },
      enciende: { dur: 2.2, label: "Encenderse", mood: "celebrate", f(a, k, t) { const f = k < .16 ? (k * 25 % 2 < 1 ? .5 : 0) : 1, u = soft(k, .02, .15) * f, w = 1 + .05 * Math.sin(t * 9); all(a, "glow", 2.1 * u * w); show(a, "rays", soft(k - .16, .12, .15) * w); a("rays", "rz", .12 * Math.sin(t * 3)); a("body", "sy", .07 * u); a("body", "y", .05 * u); a("armL", "rz", 1.9 * u); a("armR", "rz", -1.9 * u); } },
      cohete: { dur: 2.6, label: "Volar con el cohete", mood: "celebrate", f(a, k, t) { const u = soft(k, .1, .08), h = Math.min(1, Math.max(0, (k - .14) / .2)) * Math.min(1, Math.max(0, (.9 - k) / .2)), e = h * h * (3 - 2 * h); show(a, "rocket", u); a("flame", "sy", -.6 + 1.5 * e + .25 * Math.sin(t * 50)); a("root", "y", .46 * e + .05 * e * Math.sin(t * 6)); a("body", "rx", .5 * e); a("legL", "rx", .85 * e + .15 * Math.sin(t * 9) * e); a("legR", "rx", .6 * e - .15 * Math.sin(t * 9) * e); a("legL", "z", -.2 * e); a("legR", "z", -.2 * e); a("armL", "rx", -2.5 * e); a("armR", "rx", .9 * e); } },
      escudo: { dur: 2.2, label: "Ponerse el escudo", f(a, k, t) { const u = soft(k, .14, .1), e = k < .14 ? u * (1 + .25 * up(k / .14)) : u; show(a, "shield", e * (1 + .03 * Math.sin(t * 6))); a("shield", "ry", t * .8); const q = up((k - .45) / .14); a("shield", "x", .05 * q * Math.sin(t * 60)); a("body", "x", .04 * q); a("armL", "rz", .9 * u); a("armR", "rz", -.9 * u); a("body", "y", .04 * u * Math.abs(Math.sin(t * 5))); } }
    }
  });
  /* A star of five points and round corners. */
  function star(s) { const q = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, l = i % 2 ? s * .5 : s; q[i ? "lineTo" : "moveTo"](Math.sin(a) * l, Math.cos(a) * l); } return q; }
})();
