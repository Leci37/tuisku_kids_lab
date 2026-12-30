/* What gets in Chispa's way in the farm: the fence, the hen in a hurry, the pig that sleeps and the bales. */
(function () {
  "use strict";
  if (!window.m3d) return;
  const T = window.m3d.T, PI = Math.PI, up = k => Math.sin(Math.max(0, Math.min(1, k)) * PI), soft = (k, a, b) => Math.max(0, Math.min(1, k / a, (1 - k) / b));
  const brows = (K, g, [x, y, z], s) => { for (const d of [-1, 1]) K.rod(g, K.INK, [x + d * s * .45, y + s * 1.02, z + s * .55], [x + d * s * 2.2, y + s * 1.85, z + s * .3], s * .24, { line: false }); };
  const dot = new T.SphereGeometry(1, 7, 5), orb = new T.SphereGeometry(1, 14, 10), box = new T.BoxGeometry(1, 1, 1), flat = (K, w, h, d, r) => K.thick(K.round(w, h, r), d, .014, 2);
  const rope = (pts, r, seg, sides = 5) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), seg, r, sides, false);

  m3d.define("valla", {
    kind: "thing", name: "Valla", today: "../3d/models/juego/hoy/valla.svg",
    build(K, o) {
      const r = K.rig(), WOOD = [0xe0ab6c, 0xd39a5c, 0xb87f44], RAIL = 0xe2ad6e;
      for (const d of [-1, 1]) { const p = r.add(d > 0 ? "postL" : "postR", r.body, [.4 * d, 0, 0]), s = new T.Shape(); s.moveTo(-.1, 0); s.lineTo(.1, 0); s.lineTo(.1, .86); s.lineTo(0, .98); s.lineTo(-.1, .86); K.put(p, K.thick(s, .17, .02, 1), WOOD); for (const [x, y, h] of [[-.04, .3, .16], [.045, .52, .12]]) K.put(p, box, 0xa8713a, { p: [x, y, .087], s: [.012, h, .006], line: false }); K.put(p, dot, 0x63c155, { p: [.09 * d, .02, .07], s: [.09, .1, .05], line: false }); K.put(p, dot, 0x4aa845, { p: [-.06 * d, .015, .09], s: [.06, .07, .04], line: false }); }
      const rail = (n, y, tilt) => { const g = r.add(n, r.body, [-.46, y, .115]); K.put(g, flat(K, 1.18, .23, .07, .06), RAIL, { p: [.46, 0, 0], r: [0, 0, tilt] }); for (const [x, yy, w] of [[.1, .05, .22], [.62, -.05, .3], [.86, .04, .14]]) K.put(g, box, 0xc78d4e, { p: [x, yy + (x - .46) * tilt, .036], s: [w, .014, .006], line: false }); for (const x of [.06, .86]) K.put(g, dot, 0x6d4a2a, { p: [x, (x - .46) * tilt, .04], s: [.026, .026, .016], line: false }); };
      rail("railTop", .7, .03); rail("railLow", .3, -.02);
      const c = [0, .705, .155]; r.anchor("eyes", r.railTop, [.46, .005, .042]).userData.size = .076; if (o.eyes) brows(K, r.railTop, [.46, -.005, .042], .068); return r;
    },
    moves: {
      cruje: { dur: 1.4, label: "Crujir", f(a, k, t) { const u = up(k), s = Math.sin(t * 13); a("body", "rz", .07 * u * s); a("railTop", "rz", -.07 * u * s); a("railLow", "rz", -.09 * u * s); a("postL", "rz", .05 * u * Math.sin(t * 13 + 1)); a("postR", "rz", .05 * u * Math.sin(t * 13 + 2)); } },
      tabla: { dur: 1.9, label: "Se suelta la tabla", f(a, k) { const q = k < .72 ? 1 - Math.exp(-k * 7) * Math.cos(k * 22) : 1 - (k - .72) / .28; a("railTop", "rz", -.62 * q); a("body", "y", k > .92 ? .04 * up((k - .92) / .08) : 0); } }
    }
  });

  m3d.define("gallina", {
    kind: "pet", name: "Gallina con prisa", today: "../3d/models/juego/hoy/gallina.svg", only: ["wave", "jump", "celebrate", "sleep", "hit", "turn"],
    build(K) {
      const r = K.rig(), t = r.add("torso", r.body, [0, .47, 0]), W = [0xffffff, 0xffffff, 0xdfe5f0], RED = 0xff4f4f, LEG = 0xf0ad17;
      /* The body, that ends in the raised tail. */
      const b = K.put(t, K.egg(.27, .34, .16), W, { r: [PI / 2 - .25, 0, 0], p: [0, 0, -.02] }); b.userData.skin = true;
      const tail = r.sway(r.add("tail", t, [0, .12, -.27]), { axis: "rx", amp: .07, speed: 5 }); for (const [x, a, l] of [[0, 0, .26], [-.07, .3, .22], [.07, -.3, .22]]) K.put(tail, orb, x ? 0xe9eef7 : 0xffffff, { p: [x * 1.3, .13, -.09], r: [-.65, 0, a], s: [.075, l, .06] });
      const n = r.add("neck", t, [0, .12, .16]), z = K.skin(.175, .18, .05); K.put(n, K.lathe([[.17, -.12], [.15, .02], [.13, .12], [.1, .2]], 14), 0xffffff, { r: [.28, 0, 0], line: true });
      const h = r.add("face0", n, [0, .245, .08]); K.put(h, K.egg(.175, .18, .05), W, { skin: true });
      for (const [y, q, s] of [[.175, .07, .062], [.205, -.005, .072], [.17, -.085, .058]]) K.put(h, orb, RED, { p: [0, y, q], s: [.036, s, s * .82] });
      K.put(h, new T.ConeGeometry(1, 1, 10), 0xffb703, { p: [0, -.045, .22], r: [PI / 2, 0, 0], s: [.062, .13, .048] }); K.put(h, orb, RED, { p: [0, -.125, .165], s: [.034, .056, .03] });
      K.face(r, h, z, { s: .6, y: .035, mouth: false, cheek: null, lid: 0xe4e9f2 });
      for (const [s, d] of [["L", 1], ["R", -1]]) {
        const a = r.add("arm" + s, r.body, [.235 * d, .61, .02]); a.rotation.z = .1 * d; K.put(a, orb, 0xf4f7fc, { p: [.02 * d, -.13, -.03], s: [.055, .165, .185], r: [.25, 0, 0] }); K.put(a, orb, 0xd5dcea, { p: [.05 * d, -.17, -.05], s: [.035, .09, .12], r: [.25, 0, 0], line: false }); r.anchors["hand" + s] = r.anchor("hand" + s, a, [0, -.27, 0]);
        const l = r.add("leg" + s, r.root, [.105 * d, .27, 0]); K.put(l, new T.CylinderGeometry(1, 1, 1, 7), LEG, { p: [0, -.12, 0], s: [.024, .24, .024] }); for (const q of [-.55, 0, .55]) K.put(l, dot, LEG, { p: [Math.sin(q) * .07, -.245, .02 + Math.cos(q) * .07], r: [0, q, 0], s: [.024, .02, .075] });
      }
      r.anchor("head", h, [0, .2, 0]); r.anchor("eyes", h, [0, .035, z(0, .035)]); r.anchor("neck", n, [0, .1, .05]); r.anchor("chest", t, [0, -.02, .3]); r.anchor("back", t, [0, .15, -.2]); return r;
    },
    moves: {
      corre: { dur: .42, loop: true, label: "Correr", f(a, k, t) { const s = Math.sin(k * PI * 2), c = Math.abs(Math.cos(k * PI * 2)); a("legL", "rx", -1.1 * s); a("legR", "rx", 1.1 * s); a("legL", "y", .05 * Math.max(0, Math.cos(k * PI * 2))); a("legR", "y", .05 * Math.max(0, -Math.cos(k * PI * 2))); a("body", "y", .05 * c); a("torso", "rx", .16); a("neck", "z", .05 * s); a("neck", "rx", .14 + .1 * s); a("armL", "rz", .75 + .45 * Math.sin(k * PI * 4)); a("armR", "rz", -.75 - .45 * Math.sin(k * PI * 4)); } },
      picotea: { dur: 1.5, label: "Picotear", f(a, k) { const u = soft(k, .15, .15), q = Math.abs(Math.sin(k * PI * 4)); a("torso", "rx", .5 * u); a("neck", "rx", u * (.55 + .5 * q)); a("tail", "rx", .3 * u); a("armL", "rz", .12 * u); a("armR", "rz", -.12 * u); } },
      aletea: { dur: 1.4, label: "Aletear", mood: "celebrate", f(a, k, t) { const u = up(k), q = Math.sin(t * 34); a("root", "y", .34 * u); a("armL", "rz", u * (1.5 + .7 * q)); a("armR", "rz", -u * (1.5 + .7 * q)); a("legL", "rx", .4 * u * Math.sin(t * 20)); a("legR", "rx", -.4 * u * Math.sin(t * 20)); a("neck", "sy", .12 * u); } }
    }
  });

  m3d.define("cerdo", {
    kind: "pet", name: "Cerdo dormilón", today: "../3d/models/juego/hoy/cerdo.svg", only: ["wave", "jump", "eat", "hit", "turn"],
    build(K) {
      const r = K.rig(), PINK = [0xffc6d5, 0xffb3c7, 0xf094b0], DEEP = 0xff8fb1, t = r.add("torso", r.body, [0, .5, 0]);
      K.put(t, K.egg(.36, .53, .06), PINK[1], { r: [PI / 2, 0, 0], p: [0, 0, -.08], s: [1, 1, .92], skin: true });
      const h = r.add("face0", t, [0, .1, .4]), z = K.skin(.29, .27, .08); K.put(h, K.egg(.29, .27, .08), PINK, { skin: true });
      K.put(h, new T.CylinderGeometry(1, 1.06, 1, 16), DEEP, { p: [0, -.055, .31], r: [PI / 2, 0, 0], s: [.13, .1, .105] }); for (const d of [-1, 1]) K.put(h, dot, K.INK, { p: [.045 * d, -.05, .362], s: [.018, .03, .012], line: false });
      for (const d of [-1, 1]) { const e = r.sway(r.add(d > 0 ? "earL" : "earR", h, [.175 * d, .2, .02]), { axis: "rx", amp: .05, speed: 2 }); e.rotation.z = -.35 * d; K.put(e, orb, PINK[1], { p: [0, .06, 0], s: [.085, .125, .045], r: [.35, 0, 0] }); K.put(e, dot, DEEP, { p: [0, .055, .045], s: [.045, .075, .02], r: [.35, 0, 0], line: false }); }
      K.face(r, h, z, { s: .72, y: .075, mouthY: -.29, cheek: 0xff6f91, lid: 0xf094b0 });
      const tail = r.sway(r.add("tail", t, [0, .08, -.56]), { amp: .3, speed: 3 }), pts = []; for (let i = 0; i <= 14; i++) { const q = i / 14 * PI * 3.4; pts.push([Math.cos(q) * .05 - .05, Math.sin(q) * .05, -i * .011]); } K.put(tail, rope(pts, .02, 22), DEEP);
      for (const [n, d, zz, p] of [["armL", 1, .24, r.body], ["armR", -1, .24, r.body], ["legL", 1, -.36, r.root], ["legR", -1, -.36, r.root]]) { const l = r.add(n, p, [.2 * d, .3, zz]); K.put(l, new T.CylinderGeometry(1, .86, 1, 12), 0xf7a3ba, { p: [0, -.13, 0], s: [.095, .26, .095] }); K.put(l, new T.CylinderGeometry(.86, .9, 1, 12), 0xc96a87, { p: [0, -.265, 0], s: [.095, .07, .095] }); if (/arm/.test(n)) r.anchors["hand" + n[3]] = r.anchor("hand" + n[3], l, [0, -.29, 0]); }
      /* Its three snores. */
      [[.36, .72, .34, .085], [.5, .9, .3, .07], [.6, 1.05, .26, .055]].forEach(([x, y, zz, s], i) => { const g = r.sway(r.add("z" + i, r.body, [x, y + .12, zz]), { axis: "y", amp: .035, speed: 2.2 }); for (const [px, py, l, q] of [[0, 1, 2, 0], [0, -1, 2, 0], [0, 0, 2.7, .82]]) K.put(g, box, K.INK, { p: [px * s, py * s * .85, 0], r: [0, 0, q], s: [l * s * .82, s * .34, s * .34], line: false }); });
      r.anchor("head", h, [0, .27, 0]); r.anchor("eyes", h, [0, .075, z(0, .075)]); r.anchor("neck", t, [0, 0, .22]); r.anchor("chest", t, [0, -.18, .36]); r.anchor("back", t, [0, .3, -.1]); return r;
    },
    /* It is asleep until something wakes it. */
    tick(r, t, m) { if (!r.slept) { r.slept = true; m.setMood("asleep"); r.face.set("asleep"); } },
    idle(a, t) { const b = Math.sin(t * 1.7); a("torso", "sy", .05 * b); a("torso", "sx", .03 * b); a("face0", "rx", .07 + .05 * b); a("face0", "y", .012 * b); },
    moves: {
      ronca: { dur: 2.4, loop: true, label: "Roncar", mood: "asleep", f(a, k) { const b = Math.sin(k * PI * 2); a("torso", "sy", .1 * b); a("torso", "sx", .07 * b); a("face0", "rx", -.12 * b); for (let i = 0; i < 3; i++) { const q = (k + i / 3) % 1; a("z" + i, "y", .32 * q - .06); a("z" + i, "x", .1 * Math.sin(q * 7)); for (const x of ["sx", "sy", "sz"]) a("z" + i, x, up(q) * 1.25 - .99); } } },
      despierta: { dur: 2.4, label: "Despertarse", mood: "happy", f(a, k, t) { const u = soft(k, .1, .12); for (let i = 0; i < 3; i++) for (const x of ["sx", "sy", "sz"]) a("z" + i, x, -.999 * u); a("body", "y", .16 * up(k / .18)); a("face0", "ry", .5 * u * Math.sin(k * 11)); a("face0", "rx", -.12 * u); a("earL", "sy", .25 * u); a("earR", "sy", .25 * u); a("armL", "rx", -.5 * up(k / .18)); a("armR", "rx", -.5 * up(k / .18)); } }
    }
  });

  /* The round bale; the small one is the same, for the three jumps in a row. It rolls and its eyes stay looking. */
  const bale = k => ({
    build(K, o) {
      const r = K.rig(), R = .5 * k, w = .56 * k, j = r.add("roll", r.body, [0, R, 0]), HAY = 0xf2c14e, DARK = 0xc99a2e;
      K.put(j, K.lathe([[0, -w / 2], [R * .92, -w / 2], [R, -w / 2 + .04 * k], [R, w / 2 - .04 * k], [R * .92, w / 2], [0, w / 2]], 22), HAY, { r: [PI / 2, 0, 0] });
      const sp = d => { const p = []; for (let i = 0; i <= 44; i++) { const q = i / 44 * PI * 5.4, l = (.03 + .4 * i / 44) * k; p.push([Math.cos(q) * l, Math.sin(q) * l, d * (w / 2 + .004)]); } return p; };
      for (const d of [-1, 1]) K.put(j, rope(sp(d), .016 * k, 66, 4), DARK, { line: false });
      for (const zz of [-.13, .13]) K.put(j, new T.TorusGeometry(R + .004, .016 * k, 4, 26), 0xe5533d, { p: [0, 0, zz * k], line: false });
      for (let i = 0; i < 16; i++) { const q = i * 2.4, l = R + .02 * k; K.put(j, box, i % 2 ? 0xffd978 : 0xd9a83a, { p: [Math.cos(q) * l, Math.sin(q) * l, ((i * 7) % 11 / 11 - .5) * w * .8], r: [0, .5 * ((i % 3) - 1), q + (i % 2 ? .6 : -.6)], s: [.11 * k, .018 * k, .018 * k], line: false }); }
      r.anchor("eyes", r.body, [0, R + .06 * k, w / 2 + .012]).userData.size = .1 * k; if (o.eyes) brows(K, r.body, [0, R + .06 * k, w / 2 + .012], .1 * k); return r;
    },
    moves: {
      rueda: { dur: .9, loop: true, label: "Rodar", f(a, k) { a("roll", "rz", k * PI * 2); a("body", "y", .035 * Math.abs(Math.sin(k * PI * 4))); } },
      bota: { dur: 1.1, label: "Botar", f(a, k) { const q = k * 2 % 1, n = k < .5 ? 1 : .55, h = up(q), c = q < .12 ? 1 - q / .12 : q > .88 ? (q - .88) / .12 : 0; a("body", "y", .42 * h * n); a("body", "sy", -.16 * c * n); a("body", "sx", .1 * c * n); a("roll", "rz", k * PI * 2); } }
    }
  });
  m3d.define("paca", { kind: "thing", name: "Paca de paja", today: "../3d/models/juego/hoy/paca.svg", ...bale(1) });
  m3d.define("pacaMini", { kind: "thing", name: "Paca pequeña", today: "../3d/models/juego/hoy/pacaMini.svg", ...bale(.77) });
})();
