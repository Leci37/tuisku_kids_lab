/* What the screens say when something is not plugged in: the board without its cable, and the two modules with a cable out.
   Everything is made again from the pieces of the other files: ``m3d.labAgain``. */
(function () {
  "use strict";
  if (!window.m3d || !window.m3d.lab) return;
  const K = window.m3d, T = K.T, W = K.taller, L = K.lab, { PI, clamp, mix, ease, up, once, put, rbox, plate, lathe, pipe, ring, ball, drum, group, print, light, halo, tiny, show, screw, thick, outline } = W, { box, FACE, FIRST, rowY } = L, sin = Math.sin, cos = Math.cos, abs = Math.abs;
  const OAK = 0xe9bf84, DARK = 0xc98d4e, BRASS = 0xe2b04e, BLUE = 0x58b6ff, AMBER = 0xffb300;
  /* From 0 to 1 and a little over before it settles: what pops out. */
  const pop = k => (k <= 0 ? 0 : k < .6 ? 1.18 * sin(k / .6 * PI / 2) : k < 1 ? 1.18 - .18 * ease((k - .6) / .4) : 1);

  /* ---------- the board switched off: it is the first thing that nearly everybody sees ---------- */
  const S0 = .066, PORT = 10.1 * S0;
  function wooden(g) {
    put(g, rbox(1.62, .1, .74, .035, 5), DARK, "beam", { p: [0, .07, .02] }); put(g, rbox(1.44, .06, .5, .02, 4), OAK, "beam", { p: [0, .145, -.02] }); for (const x of [-.7, .7]) for (const z of [-.24, .28]) put(g, drum(24, .3), 0x2b2c36, "rubber", { p: [x, .012, z], s: [.05, .03, .05] });
    /* The back that holds the board, its two struts and the lip where it rests. */
    const b = group(g, [0, .2, -.02], 1, [-.36, 0, 0]); put(b, thick(K.round(1.24, .74, .09), .05, .014, { n: 4, curve: 20 }), OAK, "wood", { p: [0, .36, -.1], r: [0, 0, PI / 2], s: [.6, 1.67, 1] }); put(b, rbox(1.3, .07, .2, .022, 4), DARK, "beam", { p: [0, -.005, .0] }); put(b, rbox(1.3, .05, .035, .014, 3), DARK, "beam", { p: [0, .045, .09] });
    for (const x of [-.42, .42]) { const m = put(g, rbox(.07, 1, .05, .014, 3), DARK, "wood"); W.between(m, [x, .17, -.33], [x, .62, -.27]); } for (const x of [-.55, .55]) screw(b, [x, .66, -.07], .024, BRASS, { mat: "brass" });
    print(g, 1.1, .09, [0, .07, .3915], (x, word) => word("Laboratorio de inventos", 0, 0, .062, "rgba(70,34,10,.85)"), { px: 768, key: "burnt small" }); return b;
  }
  /* The battery that gives the current: it has charge, so the only thing missing is the cable. */
  function battery(g) {
    put(g, thick(K.round(.44, .74, .09), .13, .04, { n: 6, curve: 20 }), [0x9a78f5, 0x7448e0, 0x4a2aa8], "enamel", { p: [0, .075, 0], r: [-PI / 2, 0, 0] }); put(g, thick(K.round(.36, .66, .06), .012, .005, { n: 2, curve: 16 }), 0x5a34c4, "plastic", { p: [0, .139, 0], r: [-PI / 2, 0, 0] });
    print(g, .2, .3, [0, .1465, -.04], x => { x.fillStyle = "#ffd84d"; x.beginPath(); [[.03, .13], [-.075, -.015], [-.008, -.015], [-.03, -.13], [.075, .025], [.008, .025]].forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p))); x.fill(); }, { px: 192, r: [-PI / 2, 0, 0], key: "ray of charge" });
    for (let i = 0; i < 4; i++) { put(g, drum(16, .2), 0xffffff, light(0x3dff9c, 2.4), { p: [-.09 + i * .06, .147, .2], s: [.014, .008, .014] }); halo(g, 0x3dff9c, .1, .5, [-.09 + i * .06, .155, .2]); }
    /* Its mouth, with the other end of the cable already in. */
    put(g, rbox(.2, .075, .03, .01, 2), 0x14151c, "plastic", { p: [-.04, .075, .365] }); put(g, rbox(.17, .06, .1, .012, 2), 0xdfe3ea, "steel", { p: [-.04, .075, .4] }); put(g, rbox(.21, .1, .24, .03, 4), 0x2a2b36, "rubber", { p: [-.04, .075, .56] }); for (let i = 0; i < 3; i++) put(g, ring(.03 - i * .002, .009, { seg: 24, sides: 8 }), 0x2a2b36, "rubber", { p: [-.04, .075, .7 + i * .022] });
  }
  /* How far out the plug is: 0 in its place. It looks for its socket while it waits. */
  function away(a, q, t) { const n = .5 + .5 * sin(t * 1.9); a("usb", "x", q * (.3 - .13 * n)); a("usb", "y", q * (.05 + .035 * sin(t * 3.8))); a("usb", "z", q * .1); a("usb", "rz", q * (-.22 + .12 * n)); a("usb", "ry", q * .14); }
  function alive(a, k, t) { [0, 1, 2].forEach(i => { const e = pop(clamp(k * 3.2 - i * .8)); if (e > .02) show(a, "wifi" + i, e * (1 + (k >= 1 ? .07 * sin(t * 4 - i * .9) : 0))); }); }
  K.define("sin-placa", W.model({
    kind: "thing", name: "Sin placa: falta enchufarla", look: { sky: ["#8fb6e6", "#f0f5ff"], floor: "#dbe6f7", yaw: .28, up: .24, room: 1.16 },
    build(K) {
      const r = K.rig(), g = group(r.body, [-.42, 0, 0]), back = wooden(g), J = group(back, [0, .4, .0]), chip = group(J, [0, 0, 0], S0, [0, 0, PI / 2]); L.nodemcu(chip);
      const on = tiny(r.add("blue", J, [-7.7 * S0, 1.75 * S0, .055])); put(on, rbox(.034, .022, .012, .003), 0xffffff, light(0x5db9ff, 6)); halo(on, 0x8fd2ff, .3, 1.6); halo(on, 0x3aa8ff, .95, .9); W.lamp(r, "blue", 0x4db2ff, .8, 1, [0, 0, .12]);
      /* The plug looks to the left, towards the mouth of the board. */
      const usb = r.add("usb", J, [PORT, 0, .8 * S0]); K.labAgain.usbPlug(group(usb, [0, 0, 0], S0, [0, 0, PI / 2]));
      const hint = tiny(r.add("hint", J, [PORT - .03, 0, .8 * S0])); put(hint, ring(.115, .013, { seg: 48, sides: 10 }), 0xffffff, light(0xffc62e, 1.8), { r: [0, PI / 2, 0], s: [.72, 1, 1] }); halo(hint, AMBER, .6, .4);
      const C = group(g, [1.62, 0, -.3], 1, [0, -.25, 0]); battery(C);
      /* From the plug to the battery: it falls to the table, makes a loop and goes in. */
      const q = new T.Vector3(); r.root.updateMatrixWorld(true); const inv = new T.Matrix4().copy(g.matrixWorld).invert(), E1 = C.localToWorld(new T.Vector3(-.04, .075, .74)).applyMatrix4(inv).toArray(), E2 = C.localToWorld(new T.Vector3(-.04, .075, .88)).applyMatrix4(inv).toArray();
      W.hose(g, .028, 0x2a2b36, () => { usb.updateMatrix(); J.updateMatrix(); back.updateMatrix(); const at = (x, y, z) => q.set(x, y, z).applyMatrix4(usb.matrix).applyMatrix4(J.matrix).applyMatrix4(back.matrix).toArray(), a = at(3.9 * S0, 0, .004), b = at(6 * S0, 0, .01), x = Math.min(b[0] + .04, 1); const loop = []; for (let n = 0; n <= 7; n++) { const w = PI - n * PI / 3.2, R = .21; loop.push([1.1 + R * cos(w) + n * .012, n < 6 ? .03 : .078, .74 + R * sin(w)]); } return [a, b, [x + .06, .3, .16], [mix(x, .89, .6), .1, .4], ...loop, [1.62, .036, 1.0], [E2[0] + .0, .05, E2[2] + .16], E2, E1]; }, { seg: 130 });
      [.1, .2, .3].forEach((R, i) => { const j = tiny(r.add("wifi" + i, J, [-7.7 * S0, .41, .03])), p = []; for (let n = -10; n <= 10; n++) { const a = n / 10 * .8; p.push([R * sin(a), R * cos(a), 0]); } put(j, once("wifi" + i, () => pipe(p, .021, { sides: 12, seg: 36 })), 0xffffff, light(BLUE, 1.7)); halo(j, BLUE, .3 + R * 1.4, .28, [0, R * .8, 0]); if (!i) put(j, ball(20), 0xffffff, light(BLUE, 1.7), { s: .034 }); });
      r.anchor("eyes", J, [.1, 0, .1]).userData.size = .05; return r;
    },
    idle(a, t) { a("body", "ry", .1 * sin(t * .6)); },
    tick(r, t, m) { if (m.now && /^(enchufa|desenchufa)$/.test(m.now.n)) return; const a = W.hand(r); away(a, 1, t); show(a, "hint", .9 + .25 * sin(t * 3.8)); },
    moves: {
      tap: { ...K.MOVES.tap, dur: 1.3 },
      enchufa: { dur: 3.4, hold: true, label: "¡Enchúfala!", f(a, k, t) {
        const q = k < .14 ? 1 + .55 * up(k / .28) : 1.55 * (1 - Math.pow(clamp((k - .14) / .09), 2)), hit = clamp((k - .23) / .16), b = k < .23 ? 0 : Math.exp(-hit * 3.4) * (1 - hit); away(a, q, 1.65); a("usb", "sx", -.1 * b);
        a("body", "x", -.05 * b * cos(hit * 15)); a("body", "rz", .035 * b * cos(hit * 15)); if (k < .2) show(a, "hint", .9 + .2 * sin(t * 9));
        /* As it really starts: two blinks and then it stays. */
        const l = k > .33 && k < .38 || k > .43 && k < .48 || k > .54; if (l) show(a, "blue", k > .54 ? 1 + .6 * up((k - .54) * 8) : .9); alive(a, clamp((k - .58) / .3), t); a("body", "y", .07 * up((k - .58) * 5)); } },
      desenchufa: { dur: 1.7, label: "Se ha soltado el cable", f(a, k, t) { const q = clamp((k - .2) / .25); away(a, q < 1 ? 1.3 * sin(q * PI / 2) : 1 + .3 * (1 - ease((k - .45) / .4)), t); a("body", "x", .03 * up((k - .2) * 4)); if (k < .22) show(a, "blue"); alive(a, k < .25 ? 1 - k * 4 : 0, t); if (k > .6) show(a, "hint", clamp((k - .6) * 4)); } }
    }
  }));

  /* ---------- a module with a cable out ---------- */
  /* The plug above its hole, looking for it; ``q``: 1 out, 0 in. The holes are in z = 0 and the plug points at the board. */
  const seek = (a, n, q, t, side, rise = 0) => { a(n, "x", q * (side * 4.6 + 1.3 * sin(t * 1.5))); a(n, "y", q * (1.2 + rise + 1.1 * sin(t * 2.1 + 1))); a(n, "z", q * (6.4 + 1.5 * sin(t * 2.9))); a(n, "rx", q * (-.2 + .2 * sin(t * 1.7))); a(n, "ry", q * (side * .5 + .2 * sin(t * 1.3))); };
  const WAIT = { sky: ["#9dafe8", "#f2f4ff"], floor: "#dfe5f9", yaw: .42, up: .14, room: 1.14, still: true };
  /* ``ends``: each loose end, with its pin, its hole and its side. ``after``: what it does once it is well plugged. */
  function missing(name, step, loose, ends, near, after, label) {
    const closer = a => { W.zoom(a, "root", near[0] - 1); a("root", "x", near[1]); a("root", "y", -near[2]); }, sign = (a, n, u = 1) => { show(a, "sign", u); show(a, "tag-" + n); };
    const where = (a, e, ring, k) => { if (k < .05) return; const p = L.end(e.hole).p; show(a, ring, k); a(ring, "x", p[0]); a(ring, "y", p[1]); a(ring, "z", p[2]); };
    return W.model({
      kind: "scene", name, look: WAIT, build: K => K.labAgain.circuit(K, [step], [], loose),
      tick(r, t, m) { const a = W.hand(r), busy = m.now && /^(conecta|suelta)$/.test(m.now.n); closer(a); if (busy) return; ends.forEach((e, i) => { seek(a, e.part, 1, t + i * 1.7, e.side, e.rise); where(a, e, i ? "ringB" : "ringA", .9 + .3 * sin(t * 4 + i * PI)); }); const turn = t / 2.4 % ends.length, i = Math.floor(turn), u = turn % 1; sign(a, ends[i].tag, ends.length > 1 ? clamp(Math.min(u, 1 - u) * 12) : 1); },
      moves: {
        conecta: { dur: 1.9 + ends.length * .7, hold: true, label, f(a, k, t) {
          const n = ends.length, q = k * (n + 1.1); ends.forEach((e, i) => { const u = q - i, go = clamp((u - .3) / .4), d = 1 - go * go; seek(a, e.part, d, 1.05 + i, e.side, e.rise); const b = u > .7 ? up((u - .7) * 5) : 0; a(e.part, "sz", -.14 * b); where(a, e, i ? "ringB" : "ringA", u < .7 ? 1 : clamp(1.9 - (u - .7) * 5) * (1 + b)); if (u > 0 && (u < 1 || i === n - 1)) sign(a, e.tag, clamp(Math.min(u * 9, i === n - 1 ? 9 : (1 - u) * 9))); });
          a("body", "y", -.02 * up((q - .7) * 5)); const z = clamp((q - n) / 1.1); if (z > 0) after(a, t, clamp(z * 4)); } },
        suelta: { dur: 1.3, label: "Se ha soltado", f(a, k, t) { ends.forEach((e, i) => { const u = clamp((k - .1 - i * .12) * 2.6); seek(a, e.part, u < .6 ? 1.2 * sin(u / .6 * PI / 2) : 1.2 - .2 * ease((u - .6) / .4), t + i * 1.7, e.side, e.rise); }); } }
      }
    });
  }
  K.define("falta-microfono", missing("Falta el micrófono", "mic", ["out0"], [{ part: "out0", hole: "a15", tag: "A0", side: -1 }], [1.42, .55, 1.15], (a, t, u) => { for (let i = 0; i < 1; i++) { const q = t * .9 % 1; if (q > .05 && q < .95) { show(a, "noise", u * (2.1 - q * 1.3)); a("noise", "z", 5 * (1 - q)); } } }, "¡A su sitio, al A0!"));
  K.define("falta-sensor", missing("Falta el sensor", "sonar", ["trig0", "echo2"], [{ part: "trig0", hole: "j16", tag: "D1", side: .7, rise: 4.4 }, { part: "echo2", hole: "j17", tag: "D2", side: 1.15, rise: -3.2 }], [1.2, 0, 1.3], (a, t, u) => { const e = t * .8 % 1, out = e < .5, w = out ? e * 2 : e * 2 - 1, n = out ? "go" : "back"; if (w > .05 && w < .95) { show(a, n, u * (out ? .8 + w * .6 : 1.4 - w * .6)); a(n, "z", 9 * (out ? w : 1 - w)); a(n, "x", out ? 4 * w : -4 * (1 - w)); } }, "¡A su sitio: D1 y D2!"));
})();
