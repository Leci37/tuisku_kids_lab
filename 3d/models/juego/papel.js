/* The paper ones, that are in every world: homework, the maths book, the surprise exam and the exam that flies. */
(function () {
  "use strict";
  if (!window.m3d) return;
  const T = window.m3d.T, PI = Math.PI, up = k => Math.sin(Math.max(0, Math.min(1, k)) * PI), soft = (k, a, b) => Math.max(0, Math.min(1, k / a, (1 - k) / b));
  const brows = (K, g, [x, y, z], s) => { for (const d of [-1, 1]) K.rod(g, K.INK, [x + d * s * .45, y + s * 1.02, z + s * .55], [x + d * s * 2.2, y + s * 1.85, z + s * .3], s * .24, { line: false }); };
  const flat = (K, w, h, d, r, b = .014) => K.thick(K.round(w, h, r), d, b, 2), box = new T.BoxGeometry(1, 1, 1), dot = new T.SphereGeometry(1, 7, 5), loop = new T.TorusGeometry(.05, .013, 4, 10);
  /* Letters and signs as solid strokes: they do not need a font and are the same in every browser. ``w`` x ``h`` is one
     letter; a stroke is a list of points of a 4 x 6 grid. */
  const ABC = { D: [[0, 0, 0, 6, 2.4, 6, 4, 4.6, 4, 1.4, 2.4, 0, 0, 0]], E: [[4, 0, 0, 0, 0, 6, 4, 6], [0, 3, 3, 3]], B: [[0, 0, 0, 6, 3, 6, 3.8, 4.6, 3, 3.1, 0, 3.1], [3, 3.1, 4, 1.6, 3, 0, 0, 0]], R: [[0, 0, 0, 6, 3, 6, 4, 4.6, 3, 3, 0, 3], [2, 3, 4, 0]], S: [[4, 5.2, 3, 6, 1, 6, 0, 4.7, 1, 3.3, 3, 2.7, 4, 1.4, 3, 0, 1, 0, 0, .8]], 2: [[0, 4.8, 1, 6, 3, 6, 4, 4.7, 0, 0, 4, 0]], "+": [[2, 1.2, 2, 4.8], [.2, 3, 3.8, 3]], "?": [[.2, 4.8, 1, 6, 3, 6, 3.9, 4.6, 2, 3, 2, 2]], "÷": [[.2, 3, 3.8, 3]], "√": [[0, 2.4, 1, 2.8, 1.8, .2, 3, 5.8, 4.4, 5.8]], "π": [[0, 4.4, 4, 4.4], [1.1, 4.4, 1.1, .2], [2.9, 4.4, 2.9, .6, 3.6, .2]], 0: [[1, 0, 0, 1.4, 0, 4.6, 1, 6, 3, 6, 4, 4.6, 4, 1.4, 3, 0, 1, 0]] };
  function word(g, K, str, x, y, z, w, h, r, color) {
    const step = w * 1.42, x0 = x - step * (str.length - 1) / 2 - w / 2;
    [...str].forEach((c, i) => { if (c === "?") K.put(g, dot, color, { p: [x0 + i * step + w / 2, y - h / 2 + h * .06, z], s: r * 1.25, line: false }); if (c === "÷") for (const q of [1.4, 4.6]) K.put(g, dot, color, { p: [x0 + i * step + w / 2, y - h / 2 + q * h / 6, z], s: r * 1.2, line: false });
      (ABC[c] || []).forEach(p => { for (let j = 2; j < p.length; j += 2) { const a = [x0 + i * step + p[j - 2] * w / 4, y - h / 2 + p[j - 1] * h / 6], b = [x0 + i * step + p[j] * w / 4, y - h / 2 + p[j + 1] * h / 6], l = Math.hypot(b[0] - a[0], b[1] - a[1]); K.put(g, box, color, { p: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z], r: [0, 0, Math.atan2(b[1] - a[1], b[0] - a[0])], s: [l + r, r * 1.6, r * 1.2], line: false }); } }); });
  }

  /* A closed book lying down: covers, spine and the pages between them. */
  function lying(K, g, w, h, d, color) {
    K.put(g, flat(K, w, h, d, .035, .016), color, { p: [0, h / 2, 0] });
    K.put(g, box, 0xfff6e0, { p: [w * .5 - .02, h / 2, 0], s: [.06, h * .6, d * .9], line: false }); K.put(g, box, 0xfff6e0, { p: [.03, h / 2, -d / 2 + .02], s: [w * .88, h * .6, .06], line: false });
  }
  m3d.define("deberes", {
    kind: "thing", name: "Deberes", today: "../3d/models/juego/hoy/deberes.svg",
    build(K, o) {
      const r = K.rig(), a = r.add("low", r.body, [0, 0, 0]), b = r.add("mid", a, [.02, .272, 0]), c = r.add("high", b, [-.03, .272, 0]);
      lying(K, a, 1.03, .26, .7, 0x4c97ff); lying(K, b, .92, .26, .64, 0xffc83d); lying(K, c, .97, .26, .68, 0xff5a5a); b.rotation.y = .1; c.rotation.y = -.08;
      /* The rings of the binding, on the left as in the drawing. */
      for (const [g, w, d] of [[a, 1.03, .7], [b, .92, .64], [c, .97, .68]]) for (const q of [-.3, 0, .3]) { K.put(g, loop, 0xffffff, { p: [-w / 2 + .01, .13, q * d], r: [0, 0, 0], line: false }); }
      K.put(c, flat(K, .62, .15, .02, .04, .006), 0xffffff, { p: [.06, .13, .35], line: false }); word(c, K, "DEBERES", .06, .13, .366, .052, .085, .012, K.INK);
      /* A sheet that sticks out and the pencil on top. */
      K.put(c, box, 0xffffff, { p: [.1, .285, .04], r: [0, .35, 0], s: [.5, .014, .46] });
      const p = r.add("pencil", c, [0, .32, .03]); p.rotation.y = -.45; const six = new T.CylinderGeometry(1, 1, 1, 6), tip = new T.ConeGeometry(1, 1, 6); K.put(p, six, 0xff9f1c, { r: [0, 0, PI / 2], s: [.036, .5, .036] }); K.put(p, tip, 0xffe3b8, { p: [-.3, 0, 0], r: [0, 0, PI / 2], s: [.036, .1, .036] }); K.put(p, tip, K.INK, { p: [-.335, 0, 0], r: [0, 0, PI / 2], s: [.014, .034, .014], line: false }); K.put(p, six, 0xff7eb6, { p: [.28, 0, 0], r: [0, 0, PI / 2], s: [.037, .07, .037] });
      r.anchor("eyes", a, [.02, .125, .352]).userData.size = .066; if (o.eyes) brows(K, a, [.02, .115, .352], .058); return r;
    },
    moves: {
      baila: { dur: 1.5, label: "Tambalearse", f(a, k, t) { const u = up(k), s = Math.sin(t * 9); a("mid", "x", .09 * u * s); a("mid", "rz", .07 * u * s); a("high", "x", .1 * u * Math.sin(t * 9 + .8)); a("high", "rz", -.1 * u * s); a("pencil", "ry", u * 1.4 * s); a("pencil", "y", .05 * u * Math.abs(s)); } },
      crece: { dur: 1.4, label: "¡Hoy no!", f(a, k) { const h = up((k - .12) / .6); a("mid", "y", .13 * h); a("high", "y", .2 * h); a("pencil", "y", .22 * h); a("pencil", "ry", 6.283 * Math.min(1, k * 1.3)); a("high", "ry", .7 * h); a("mid", "ry", -.5 * h); a("low", "sy", -.12 * up(k / .15)); } }
    }
  });

  m3d.define("mates", {
    kind: "thing", name: "Libro de mates", today: "../3d/models/juego/hoy/mates.svg",
    build(K, o) {
      const r = K.rig(), b = r.add("book", r.body, [0, 0, 0]), H = 1.36; b.rotation.y = .12;
      K.put(b, flat(K, .8, H - .1, .25, .03), 0xfff6e0, { p: [.07, H / 2, -.02], line: false });
      for (let i = 0; i < 4; i++) K.put(b, box, 0xe0cfa8, { p: [.474, H / 2, -.1 + i * .052], s: [.008, H - .18, .008], line: false });
      K.put(b, flat(K, .9, H, .07, .08), 0xc62828, { p: [0, H / 2, -.17] }); K.put(b, K.lathe([[0, 0], [.17, 0], [.17, H], [0, H]], 12), 0xb71c1c, { p: [-.41, 0, -.02], s: [.42, 1, 1.02] });
      /* The front cover opens: it hangs from the spine. */
      const c = r.add("cover", b, [-.43, 0, .13]); K.put(c, flat(K, .9, H, .08, .08), [0xf0524d, 0xe53935, 0xd32f2f], { p: [.44, H / 2, 0] });
      word(c, K, "2+2", .5, 1.1, .045, .14, .2, .026, 0xffffff); word(c, K, "π÷√", .5, .85, .045, .115, .145, .02, 0xffffff);
      K.put(c, K.tube([[.37, .22, .045], [.5, .29, .05], [.63, .22, .045]], .017, false, 8), K.INK, { line: false });
      /* What is written inside, that shows when it opens. */
      for (let i = 0; i < 5; i++) K.put(b, box, i ? 0xb9c3d6 : 0xff7a59, { p: [.06 - (i % 2) * .06, 1.08 - i * .19, .108], s: [i % 2 ? .4 : .52, .03, .008], line: false });
      r.anchor("eyes", c, [.5, .5, .05]).userData.size = .098; if (o.eyes) brows(K, c, [.5, .5, .05], .098); return r;
    },
    moves: {
      abre: { dur: 1.9, label: "Abrirse", f(a, k, t) { const u = soft(k, .2, .2), e = u * u * (3 - 2 * u); a("cover", "ry", -1.5 * e - .1 * u * Math.sin(t * 10)); a("book", "ry", .25 * e); } },
      salto: { dur: 1.1, label: "Dar golpes", f(a, k) { const q = k * 2 % 1, h = up(q), n = 1 - k * .4; a("book", "y", .22 * h * n); a("book", "rz", (k < .5 ? .12 : -.12) * h); a("cover", "ry", -.22 * h * n); } }
    }
  });

  /* The exam: a sheet with its lines and the red question mark; ``bend`` curls its corner. */
  m3d.define("examen", {
    kind: "thing", name: "Examen sorpresa", today: "../3d/models/juego/hoy/examen.svg",
    build(K, o) {
      const r = K.rig(), s = r.add("sheet", r.body, [0, .42, 0]); s.rotation.z = -.15;
      const g = new T.PlaneGeometry(1, .66, 12, 3), p = g.attributes.position, wave = x => .05 * Math.sin(x * 5.2); for (let i = 0; i < p.count; i++) p.setZ(i, wave(p.getX(i))); g.computeVertexNormals();
      /* Two faces and the edge between them, so that it is paper from both sides. */
      const back = g.clone(), ix = back.index.array; for (let i = 0; i < ix.length; i += 3) { const q = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = q; } back.computeVertexNormals();
      K.put(s, g, 0xffffff, { p: [0, 0, .012] }); K.put(s, back, 0xf1f4fa, { p: [0, 0, -.012] }); for (const d of [-1, 1]) { K.put(s, K.tube([-.5, -.25, 0, .25, .5].map(x => [x, .33 * d, wave(x)]), .014, false, 8), 0xffffff); K.put(s, box, 0xffffff, { p: [.5 * d, 0, wave(.5 * d)], s: [.024, .66, .026] }); }
      for (let i = 0; i < 3; i++) K.put(s, K.tube([-.38, -.2, 0, .14].map(x => [x, .18 - i * .145, wave(x) + .02]), .012, false, 6), 0xb9c3d6, { line: false });
      word(s, K, "?", .33, .0, wave(.33) + .045, .17, .34, .04, 0xff4f4f);
      r.anchor("eyes", s, [-.12, .04, wave(-.12) + .02]).userData.size = .085; if (o.eyes) brows(K, s, [-.12, .04, wave(-.12) + .02], .085); return r;
    },
    moves: {
      cae: { dur: 1.7, label: "Caer del Nubarrón", f(a, k, t) { const h = 1 - Math.min(1, k / .75), e = h * (2 - h); a("sheet", "y", .75 * e); a("sheet", "x", .28 * Math.sin(k * 13) * h); a("sheet", "rz", .5 * Math.cos(k * 13) * h); a("sheet", "rx", .5 * h * Math.sin(t * 5)); if (k > .75) { const q = up((k - .75) / .25); a("body", "sy", -.16 * q); } } },
      aletea: { dur: 1.2, label: "Aletear", f(a, k, t) { const u = up(k); a("sheet", "ry", .5 * u * Math.sin(t * 16)); a("sheet", "sx", -.12 * u * Math.abs(Math.sin(t * 16))); a("sheet", "y", .16 * u); } }
    }
  });

  /* The paper plane. As in the game it flies to the left of the screen. */
  m3d.define("avion", {
    kind: "thing", name: "Examen volador", today: "../3d/models/juego/hoy/avion.svg",
    build(K, o) {
      const r = K.rig(), f = r.add("fly", r.body, [0, .46, 0]); f.rotation.set(.12, -1.02, 0);
      /* Folded paper: thin wedges. The nose is at +z. */
      const wedge = (a, b, c, th) => { const n = new T.Vector3().crossVectors(new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), new T.Vector3(c[0] - a[0], c[1] - a[1], c[2] - a[2])).normalize().multiplyScalar(th / 2), P = [], q = (p, s) => [p[0] + n.x * s, p[1] + n.y * s, p[2] + n.z * s], A = q(a, 1), B = q(b, 1), C = q(c, 1), D = q(a, -1), E = q(b, -1), F = q(c, -1), tri = (...v) => v.forEach(x => P.push(...x)); tri(A, B, C); tri(D, F, E); for (const [u, v, w, x] of [[A, D, E, B], [B, E, F, C], [C, F, D, A]]) { tri(u, v, w); tri(u, w, x); } const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g; };
      const N = [0, .02, .62];
      for (const d of [-1, 1]) {
        const w = r.add(d > 0 ? "wingL" : "wingR", f, [0, .1, 0]); const tri = d > 0 ? [N.map((v, i) => i === 1 ? v - .1 : v), [.46, .07, -.5], [.035, 0, -.36]] : [N.map((v, i) => i === 1 ? v - .1 : v), [-.035, 0, -.36], [-.46, .07, -.5]]; K.put(w, wedge(...tri, .026), 0xffffff);
        /* The lines of the exam on the wing. */
        for (let i = 0; i < 3; i++) K.put(w, box, 0xb9c3d6, { p: [d * (.13 + i * .055), .032 + i * .009, -.26 - i * .03], r: [0, d * -.36, d * .15], s: [.014, .012, .26 - i * .05], line: false });
        K.put(f, d > 0 ? wedge(N, [.03, .1, -.36], [0, -.2, -.42], .024) : wedge(N, [0, -.2, -.42], [-.03, .1, -.36], .024), 0xe6ebf5);
      }
      const q = new T.Group(); q.position.set(.2, .175, -.16); q.rotation.set(-PI / 2 + .02, 0, -.1); r.joints.wingL.add(q); q.position.y = .062; word(q, K, "?", 0, 0, 0, .1, .19, .028, 0xff4f4f);
      const l = r.add("wind", f, [0, .08, -.62]); for (const [x, y, n] of [[-.3, .06, .16], [0, -.08, .22], [.3, .06, .16]]) K.rod(l, 0xffffff, [x, y, 0], [x, y, -n], .016, { line: false });
      r.anchor("eyes", f, [.01, .15, .2]).userData.size = .085; r.anchors.eyes.rotation.set(-.2, .4, 0); return r;
    },
    moves: {
      planea: { dur: 1.8, loop: true, label: "Planear", f(a, k) { const s = Math.sin(k * PI * 2), c = Math.cos(k * PI * 2); a("fly", "y", .1 * s); a("fly", "rx", -.16 * c); a("fly", "rz", .16 * s); a("wingL", "rz", .13 * c); a("wingR", "rz", -.13 * c); a("wind", "sz", .4 * c); } },
      rizo: { dur: 1.5, label: "Hacer un rizo", f(a, k) { const e = k * k * (3 - 2 * k); a("fly", "rx", -e * PI * 2); a("fly", "y", .3 * (1 - Math.cos(e * PI * 2)) / 2); } }
    }
  });
})();
