/* The moments of «¡Salta, Chispa!» that today are only a word on the screen: an obstacle catches her, a new Chispa is won, a
   world opens, a match of two ends, the harvester gives up… Each one is a short scene played by the same models of the game.

   A scene has one movement, ``cuenta``, and ends in a pose that says it all when it is still; at rest it shows that pose. The
   actors are whole models moved by the clock of the scene, so a film of it comes out the same every time. */
(function () {
  "use strict";
  if (!window.m3d) return;
  const m3d = window.m3d, W = m3d.shared.taller, C = m3d.shared.cosas, G = m3d.shared.gestos, T = W.T, PI = Math.PI, { up, soft, ease, reach } = G, mix = W.mix, clamp = W.clamp;
  const NIGHT = { dir: [2.8, 5.4, 5.4], power: 1.3, sun: 0xd3dbff, key: 0xd6ddff, top: 0x9aa6e0, mid: 0x9090c4, low: 0x6c6290, back: 0xa8b4ff, dome: .46, boxes: .66, sky: ["#34346c", "#7d78b8"], ground: "#3a3464", shade: .65, exposure: .98, bloom: .5 };

  /* ---------- the company ---------- */
  /* A lighter copy of a piece that is seen small among others: the points that fall in the same little cube become one, so nine
     stickers together do not weigh as nine seen from close. The place is shared by the whole cube, or the skin would crack; the
     direction is kept apart by sides, or the edges would look melted. */
  const LIGHT = new WeakMap();
  function lighter(geo, cell) {
    const had = LIGHT.get(geo); if (had && had.cell === cell) return had.g; const P = geo.attributes.position, N = geo.attributes.normal, n = P.count; if (n < 1500 || geo.morphAttributes.position || !N) return geo;
    const cubes = new Map(), ids = new Map(), to = new Uint32Array(n), home = [], sum = [], names = Object.keys(geo.attributes).filter(k => k !== "position"), acc = names.map(() => []);
    for (let i = 0; i < n; i++) {
      const x = P.getX(i), y = P.getY(i), z = P.getZ(i), key = Math.floor(x / cell) + "," + Math.floor(y / cell) + "," + Math.floor(z / cell); let c = cubes.get(key); if (c === undefined) { c = sum.length; cubes.set(key, c); sum.push([0, 0, 0, 0]); } const s = sum[c]; s[0] += x; s[1] += y; s[2] += z; s[3]++;
      const side = c + ":" + Math.round(N.getX(i) * 1.1) + Math.round(N.getY(i) * 1.1) + Math.round(N.getZ(i) * 1.1); let v = ids.get(side); if (v === undefined) { v = home.length; ids.set(side, v); home.push([c, 0]); names.forEach((k, a) => { for (let j = 0; j < geo.attributes[k].itemSize; j++) acc[a].push(0); }); } to[i] = v; home[v][1]++; names.forEach((k, a) => { const t = geo.attributes[k], w = t.itemSize; for (let j = 0; j < w; j++) acc[a][v * w + j] += t.array[i * w + j]; });
    }
    const g = new T.BufferGeometry(), pos = new Float32Array(home.length * 3), I = geo.index ? geo.index.array : null, out = [], put3 = (a, b, c) => { a = to[a]; b = to[b]; c = to[c]; const A = home[a][0], B = home[b][0], D = home[c][0]; if (A !== B && B !== D && A !== D) out.push(a, b, c); };
    home.forEach(([c], v) => { const s = sum[c]; pos[v * 3] = s[0] / s[3]; pos[v * 3 + 1] = s[1] / s[3]; pos[v * 3 + 2] = s[2] / s[3]; }); g.setAttribute("position", new T.BufferAttribute(pos, 3));
    names.forEach((k, a) => { const w = geo.attributes[k].itemSize, r = new Float32Array(acc[a].length); for (let v = 0; v < home.length; v++) { let l = home[v][1]; if (k === "normal") l = Math.hypot(acc[a][v * 3], acc[a][v * 3 + 1], acc[a][v * 3 + 2]) || 1; for (let j = 0; j < w; j++) r[v * w + j] = acc[a][v * w + j] / l; } g.setAttribute(k, new T.BufferAttribute(r, w)); });
    const list = geo.groups.length ? geo.groups : [{ start: 0, count: I ? I.length : n, materialIndex: 0 }]; for (const q of list) { const from = out.length; for (let i = q.start; i < q.start + q.count; i += 3) I ? put3(I[i], I[i + 1], I[i + 2]) : put3(i, i + 1, i + 2); if (geo.groups.length) g.addGroup(from, out.length - from, q.materialIndex); }
    g.setIndex(out); LIGHT.set(geo, { cell, g }); return g;
  }
  /* A scene needs up to eleven whole models. Made all at once the page stays frozen for many seconds, so whoever shows a scene may
     ask first for its company one by one (``ready``); they wait in ``POOL`` until the scene takes them. ``roll``: while it is a
     list, the actors only sign it, which is how the company of a scene is known without writing it twice. */
  const POOL = new Map(), sign = (id, o) => id + JSON.stringify(o); let roll = null;
  function build(id, o) { const m = m3d.make(id, o); if (o.light) m.root.traverse(q => { if (q.isMesh && !q.isInstancedMesh) q.geometry = lighter(q.geometry, o.light); }); return m; }
  async function ready(list, pause) {
    const names = new Set(list.map(q => sign(...q))), got = new Map(); for (const [k, l] of POOL) if (!names.has(k)) { l.forEach(m => m.dispose()); POOL.delete(k); }
    for (let i = 0; i < list.length; i++) { const k = sign(...list[i]), n = (got.get(k) || 0) + 1, l = POOL.get(k) || []; got.set(k, n); POOL.set(k, l); if (l.length < n) { l.push(build(...list[i])); if ((await pause(i + 1, list.length)) === false) return false; } } return true;
  }
  /* An actor: a model of the game on its own little platform. ``act(move, s, now, mood)``: it is ``s`` seconds into that move, which
     may also be one written for the scene; two of those in a row need a ``key`` each, to know when one gives way to the other. */
  class Actor {
    constructor(set, id, o = {}) { this.id = id; if (roll) { roll.push([id, o]); return; } const l = POOL.get(sign(id, o)); this.m = (l && l.pop()) || build(id, o); this.box = new T.Group(); this.box.userData.guest = true; this.box.add(this.m.root); set.add(this.box); this.size = 1; }
    at(x, y, z, turn = 0, k = this.size) { const b = this.box; b.visible = k > .02; b.position.set(x, y, z); b.rotation.set(0, turn, 0); b.scale.setScalar(Math.max(.01, k)); return this; }
    act(n, s, now, mood) { const q = typeof n === "string" ? m3d.defs[this.id].moves[n] || m3d.MOVES[n] : n; G.link(this.m, typeof n === "string" ? n : n ? n.key || "own" : "", now, q, now - Math.max(0, s)); this.m.mood = mood || "happy"; this.m.tick(now); return this; }
    /* Where one of its hands is, seen from the stage. */
    hand(n, set) { const a = this.m.anchors["hand" + n]; a.updateWorldMatrix(true, false); return set.worldToLocal(a.getWorldPosition(new T.Vector3())); }
  }
  /* A thing of the stage that is not a model of its own: built and joined here, moved by the scene. */
  const prop = (set, f) => { const g = new T.Group(); if (roll) return g; g.userData.guest = true; f(g); W.fuse(g); set.add(g); return g; };
  const put = (g, x, y, z, k = 1) => { g.visible = k > .02; g.position.set(x, y, z); g.scale.setScalar(Math.max(.001, k)); return g; };
  /* Little stars that jump out of a point, and papers that fall and stay on the floor. */
  const stars = (set, n, c = [0xffc21f, 0xffffff]) => [...Array(n)].map((_, i) => prop(set, g => W.put(g, C.starGeo(i % 2 ? .07 : .11, .035), "candy", c[i % c.length])));
  const burst = (list, q, x, y, z, R = .6) => list.forEach((g, i) => { const a = i / list.length * PI * 2 + .35, l = R * (1 - Math.pow(1 - clamp(q, 0, 1), 3)); put(g, x + Math.cos(a) * l, y + Math.sin(a) * l, z + .12 * Math.sin(i * 2.4), q > 0 && q < 1 ? Math.pow(up(q), .6) : 0); g.rotation.z = q * 3 + i; });
  const PAPER = [0xff5a7a, 0xffc21f, 0x35b4ff, 0x5fe39c, 0xb88fff];
  const papers = (set, n) => [...Array(n)].map((_, i) => prop(set, g => W.put(g, W.rbox(.075, .012, .05, .005, 1), "satin", PAPER[i % 5])));
  const rain = (list, s, w, h, z0, d, seed = 1) => { const r = W.rng(seed); list.forEach((g, i) => { const x = r(-w, w), z = z0 + r(-d, d), v = r(1.3, 2), t = s - r(0, .5), y = h - v * t, a = r(0, 6), left = Math.min(0, t - (h - .012) / v); /* it turns so that it arrives flat: turned flat on arrival, it was a jump */ put(g, x + .07 * Math.sin(left * 5), Math.max(.012, y), z, t > 0 ? 1 : 0); g.rotation.set(left * 5, a, left * 3); }); };
  const puffs = (set, n, c = 0xffffff) => [...Array(n)].map((_, i) => prop(set, g => { const k = W.clay().ball([0, 0, 0], [.1, .09, .1]), R = W.rng(i + 3); for (let j = 0; j < 9; j++) { const a = j * 2.4 + i, h = .8 - j * .2, l = Math.sqrt(Math.max(0, 1 - h * h)) * .1, q = R(.05, .075); k.ball([Math.cos(a) * l, h * .085, Math.sin(a) * l], q, { k: .012 }); } W.put(g, k.mesh({ cell: .014 }), "cloud", c); }));

  /* ``d``: {dur, fit, stages, luz, floor, cast(r, set, o), play(c, s, now, set)}. ``s``: seconds since it began; once over it goes on counting. */
  function moment(id, name, d) {
    W.define(id, {
      kind: "scene", name, stages: d.stages, up: d.up || .13,
      ready(stage, pause) { let l; roll = []; try { d.cast(null, null, { stage }, Math.max(0, (d.stages || []).indexOf(stage))); } finally { l = roll; roll = null; } return ready(l, pause); },
      build(W, o) { const r = W.rig(); r.set = r.add("set", r.body, [0, 0, 0]); r.o = o; r.fit = d.fit; const l = typeof d.luz === "function" ? d.luz(o) : d.luz; if (l) r.luz = l; if (d.floor === false) r.noFloor = true; return r; },
      tick(r, t, m) { const on = m.now && m.now.at !== null; if (!r.cast) { r.cast = d.cast(r, r.set, r.o, Math.max(0, (d.stages || []).indexOf(r.o.stage))); } r.set.updateWorldMatrix(true, false); d.play(r.cast, on ? t - m.now.at : d.dur + 7 + t, on ? t : t + 50, r.set); },
      moves: { cuenta: { dur: d.dur, hold: true, label: "Verlo otra vez", f() {} } }
    });
  }

  /* ---------- an obstacle catches you ---------- */
  /* [name, model, how big, where its near edge is, how it is turned, what it does when it is touched, how high, where, options] */
  const FOE = [
    ["Cactus", "cactus", 1, .5, -.25, "pincha"], ["Dos cactus", "cactus2", .95, .66, -.2, "pincha"], ["Brócoli", "brocoli", 1, .55, -.3, "sacude"], ["Montón de deberes", "deberes", 1, .62, -.3, "crece"], ["Libro de mates", "mates", .9, .48, -.3, "salto"], ["Coche", "coche", .8, .72, -.5, "frena", 0, .82],
    ["Valla", "valla", 1, .62, -.35, "tabla"], ["Gallina con prisa", "gallina", 1, .45, -.8, "aletea"], ["Cerdo dormilón", "cerdo", .95, .62, -.5, "despierta"], ["Paca de paja", "paca", 1, .6, -.6, "bota"], ["Roca lunar", "roca", 1.1, .6, -.25, "flota"], ["Cráter", "crater", .8, .55, -.1, "polvo", 0, .82, { flat: true }], ["Marciano", "alien", .9, .4, -.45, "antena"],
    ["Nubarrón", "nubarron", .72, .5, -.3, "relampago", .32, .96], ["Examen sorpresa", "examen", .95, .5, -.3, "aletea", .5], ["Avión de papel", "avion", .9, .6, -.2, "rizo", .45], ["Súper Cosechadora", "cosechadora", .42, .72, -.5, "avanza", 0, .76]
  ];
  moment("m-pilla", "¡Te ha pillado!", {
    dur: 3.9, fit: { h: 2.06, w: 3.35, d: 1.3, y: .84 }, stages: FOE.map(f => f[0]),
    cast(r, set, o, i) { const f = FOE[i]; return { f, hero: new Actor(set, "chispa"), foe: new Actor(set, f[1], f[8]), hit: stars(set, 7) }; },
    play(c, s, now) {
      /* She runs into it, the knock puts her out, she shakes, lights up again and points at who did it. */
      const [, , k, edge, turn, move, high = 0, X = .86] = c.f, touch = X - edge - .34, far = X - edge - 1.1, run = .5, a = s - run, back = ease(a, 0, .34), x = s < run ? mix(-2.1, touch, s / run) : mix(touch, far, back), say = a > 2.75;
      c.hero.at(x, 0, .05, s < run ? .85 : mix(.85, -.04, ease(a, .2, .6)));
      if (s < run) c.hero.act("corre", s + .1, now); else if (!say) c.hero.act("apaga", a * 1.24, now); else c.hero.act("senala", a - 2.75, now, "brave");
      const q = m3d.defs[c.f[1]].moves[move], hitting = a > -.04 && (q.loop ? a < 1.2 : a < q.dur - .06); c.foe.at(X, high + (high ? .04 * Math.sin(now * 2.4) : 0), 0, turn + .1 * (a > 0 ? Math.exp(-a * 4) * Math.sin(a * 34) : 0), k).act(hitting ? move : null, a + .04, now);
      burst(c.hit, a / .55, X - edge + .02, .85, .35, .62);
    }
  });

  /* ---------- a new Chispa, made with your bolts ---------- */
  moment("m-nueva", "Tu nueva Chispa", {
    dur: 4, fit: { h: 2.4, w: 2.6, d: 1, y: 1.03 }, stages: ["Menta", "Uva", "Fresa", "Hielo"],
    cast(r, set, o) { const c = { off: new Actor(set, "chispa", { stage: o.stage, off: true }), on: new Actor(set, "chispa", { stage: o.stage }), bolts: [...Array(6)].map(() => new Actor(set, "rayo")), hit: stars(set, 9) }; return c; },
    play(c, s, now) {
      /* Six bolts wait around her and go in one by one: the light rises inside the glass, and when it is full she wakes up. */
      const t0 = .45, step = .3, fly = .42, n = c.bolts.length, full = t0 + step * (n - 1) + fly + .12, lit = s >= full; let got = 0, bump = 0;
      c.bolts.forEach((b, i) => { const d = i % 2 ? 1 : -1, k = i >> 1, x0 = d * (.98 - .14 * k + .1 * (k === 1)), y0 = .55 + .55 * k, q = clamp((s - t0 - i * step) / fly, 0, 1), e = q * q, x = mix(x0, 0, e), y = mix(y0, 1.25, e) + .55 * up(q) * (1 - k * .22), pop = clamp((s - i * .04) / .22, 0, 1); if (q >= 1) { const g = s - t0 - i * step - fly; got += ease(g, 0, .16); bump += Math.exp(-g * 11) * (g > 0 ? 1 : 0); } b.at(x, y - .2, .34 * (1 - e) + .1, 0, q < 1 ? (.42 - .2 * e) * (pop < 1 ? pop * (1 + .5 * up(pop)) : 1) : 0); if (q < 1) { b.act(null, 0, now); b.box.rotation.y = d * -.3 + q * 7; } });
      c.off.at(0, 0, 0, 0, lit ? 0 : 1); c.on.at(0, 0, 0, 0, lit ? 1 : 0);
      if (!lit) {
        const f = got / n, u = c.off.m.rig.fill; u.h.value = mix(-.52, .43, f); u.t.value = now;
        /* Without light she sleeps; she opens her eyes half full, and can hardly believe it. */
        c.off.act({ dur: 9, f(a, k, t, r) { r.feel = f < .3 ? "asleep" : f < .62 ? "tired" : "wow"; G.all(a, "glow", -.985 + .25 * f); a("body", "sy", .05 * bump - .05 * (1 - f)); a("body", "sx", -.03 * bump); a("body", "rz", .05 * (1 - f) + .02 * f * Math.sin(t * 38)); a("armL", "rz", -.18 * (1 - f) + .7 * f); a("armR", "rz", .18 * (1 - f) - .7 * f); } }, s, now);
      } else { const a = s - full; c.on.act("viva", a, now); G.show((j, ax, v) => { const q = c.on.m.rig.joints[j]; if (ax === "sx") { q.visible = true; q.scale.setScalar(.001 * (1 + v)); } }, "rays", ease(a, .02, .2) * (1 + .04 * Math.sin(now * 7))); }
      burst(c.hit, (s - full) / .6, 0, .95, .5, .95);
    }
  });

  /* ---------- the trip to a new world ---------- */
  /* A piece of world that floats: its ground on top, its earth below. */
  function isle(set, kind, R) {
    return prop(set, g => {
      const moon = kind === "luna", farm = kind === "granja", r = W.rng(kind.length * 7 + 1), top = W.lin(moon ? 0xb7b4d2 : farm ? 0xe2c25a : 0x74cc5f), dirt = W.lin(moon ? 0xa19ebd : farm ? 0xb97a48 : 0xcf9358), deep = W.lin(moon ? 0x5c5884 : farm ? 0x6a3f28 : 0x7a4a2c), P = [[0, 0], [R * .5, .012], [R * .93, -.005], [R, -.05, .03], [R * .98, -.14, .05], [R * .8, -.26, .06], [R * .5, -.42, .08], [R * .2, -.56, .08], [0, -.62]].reverse(); /* from below upwards, or its faces look inwards */
      W.put(g, W.warp(W.lathe(P, { seg: 96 }), p => { const k = W.smooth(-.06, -.2, p[1]), q = 1 + (.03 + .13 * k) * W.noise(p[0] * 3.1 / R + 5, p[1] * 5, p[2] * 3.1 / R); return [p[0] * q, p[1] * (1 + .2 * k * W.noise(p[0] * 5, 3, p[2] * 5)), p[2] * q]; }, 50), moon ? "regolith" : "soil", null, { paint: p => { const w = .03 * W.noise(p[0] * 6, 2, p[2] * 6), y = p[1] + w; return y > -.12 ? top : y > -.3 ? dirt : deep; } });
      const L = []; for (let i = 0; i < 90 * R; i++) { const a = r(0, 6.283), l = Math.sqrt(r()) * R * .93; L.push([Math.sin(a) * l, Math.cos(a) * l, r(.5, 1)]); } const M = m3d.shared.mundos;
      if (!moon) C.grass(g, L, { n: 12, seed: 3, c1: farm ? 0xd19d2a : 0x4fae42, c2: farm ? 0xffe58a : 0xb4ea6c });
      const on = (f, x, z, k, turn = 0) => { const q = new T.Group(); q.position.set(x, .02, z); q.rotation.y = turn; q.scale.setScalar(k); g.add(q); f(q); };
      if (farm) { on(q => M.barn(q, 0), .22 * R, -.34 * R, R * .95, -.25); on(q => M.silo(q, 0), .56 * R, .1 * R, R * .62, -.1); }
      else if (moon) { on(q => M.craft(q), .1 * R, -.3 * R, R * .95, -.2); on(q => M.dish(q, 1), -.42 * R, -.48 * R, R * .62); on(q => M.dish(q, 3), .3 * R, .5 * R, R * .5); C.crystals(g, [-.72 * R, 0, .1 * R], [[0, 0, .24, .036, 0], [.06, .02, .16, .028, .5], [-.05, .04, .14, .025, .5]], 0x7fd8ff, { glow: .4, seed: 2 }); }
      else { on(q => M.tree(q, 0, 1), -.35 * R, -.35 * R, R * 1.05); C.flower(g, [.5 * R, .1, .4 * R], [0, .7, .9], .07, 0xff7eb6, { n: 7 }); C.flower(g, [-.55 * R, .1, .35 * R], [-.2, .7, .9], .06, 0xffd23d, { n: 7 }); W.rod(g, "grass", 0x4fae42, [.5 * R, 0, .4 * R], [.5 * R, .1, .4 * R], .007); W.rod(g, "grass", 0x4fae42, [-.55 * R, 0, .35 * R], [-.55 * R, .1, .35 * R], .007); }
    });
  }
  /* The padlock of a world that was closed. */
  const lock = set => { const box = prop(set, g => { W.put(g, W.rbox(.4, .34, .17, .07, 6), "paint", 0xffb020, { p: [0, 0, 0] }); W.put(g, W.rbox(.33, .27, .02, .05, 4), "brass", 0xffd873, { p: [0, 0, .083] }); W.ball(g, "enamel", 0x2a2140, [0, .03, .092], [.042, .042, .014]); W.put(g, W.cut(W.shape([[-.018, .02, .004], [.018, .02, .004], [.03, -.085, .008], [-.03, -.085, .008]]), .014, .004), "enamel", 0x2a2140, { p: [0, 0, .094] }); }), ring = prop(box, g => W.put(g, W.tube([[-.115, -.06, 0], [-.115, .08, 0], [-.1, .16, 0], [0, .225, 0], [.1, .16, 0], [.115, .08, 0], [.115, -.06, 0]], .034, { rad: 16, seg: 60 }), "chrome", 0xe4e8f2)); return { box, ring }; };
  /* The flag of the bolt, for who gets somewhere first. On the moon there is already one. */
  const flag = set => prop(set, g => { W.rod(g, "chrome", 0xe4e8f2, [0, 0, 0], [0, .78, 0], .014); W.ball(g, "brass", 0xffd873, [0, .79, 0], .026); W.print(g, .4, .26, (x, w, h) => { x.fillStyle = "#ff7a1f"; x.fillRect(0, 0, w, h); x.fillStyle = "#ffe14a"; x.beginPath(); C.BOLT.forEach((p, j) => x[j ? "lineTo" : "moveTo"](w * .5 + p[0] * h * .84, h * .5 - p[1] * h * .8)); x.fill(); }, { p: [-.21, .63, 0], nx: 16, ny: 6, px: 260, mat: "cloth", bend: p => [p[0], p[1], .022 * Math.sin(p[0] * 17)] }); });
  moment("m-viaje", "¡Nuevo mundo!", {
    dur: 4.6, fit: { h: 3.1, w: 5, d: 2.2, y: 1.25 }, stages: ["Del campo a la granja", "De la granja a la luna"], floor: false, luz: o => (/luna/.test(o.stage) ? NIGHT : null),
    cast(r, set, o, i) { const c = { flag: i ? null : flag(set), from: isle(set, i ? "granja" : "campo", .82), to: isle(set, i ? "luna" : "granja", 1.16), hero: new Actor(set, "chispa"), smoke: puffs(set, 13), hit: stars(set, 9), lock: lock(set) }; return c; },
    play(c, s, now) {
      /* The rocket lights, she flies over in an arc leaving smoke, and when she lands the padlock of the new world opens. */
      const A = [-1.55, .32, .2], B = [.62, .86, .42], K0 = .66, go = .75, end = 2.5, q = ease(s, go, end) * .35 + .65 * clamp((s - go) / (end - go), 0, 1), path = u => [mix(A[0], B[0], u), mix(A[1], B[1], u) + 4 * .78 * u * (1 - u), mix(A[2], B[2], u)], p = path(q), air = soft((s - go + .12) / (end - go + .24), .14, .14) * (s > go - .12 && s < end + .12 ? 1 : 0), a = s - end;
      put(c.from, -1.55, .32 + .02 * Math.sin(now * 1.3), 0); const bounce = a > 0 ? Math.exp(-a * 5) * Math.sin(a * 20) : 0; put(c.to, 1.1, .86 - .07 * bounce + .02 * Math.sin(now * 1.3 + 1), 0);
      c.hero.at(p[0], p[1] + (s > end ? -.07 * bounce : 0), p[2], mix(.3, .8, soft((s - .3) / (end + .1 - .3), .2, .12) * (s < end + .1 ? 1 : 0)), K0); c.hero.box.rotation.z = -.42 * air * (q - .35);
      /* ``cohete`` of Chispa: up to .34 she takes off, from .7 she lands. */
      if (s < end + .7) c.hero.act("cohete", 2.6 * (s < go ? .3 * s / go : s < end ? .34 + .36 * (s - go) / (end - go) : .7 + .3 * (s - end) / .7), now); else c.hero.act("viva", s - end - .7, now);
      if (s < end) c.hero.box.position.y -= .46 * K0 * air * .55;
      c.smoke.forEach((g, i) => { const u = (i + .4) / c.smoke.length * .93, when = go + .1 + u * (end - go) * .97, v = (s - when) / 1.5, w = path(u); put(g, w[0] - .16, w[1] + .16 - .12 * v, w[2] - .2, v > 0 && v < 1 ? (.8 + 1.1 * v) * Math.min(1, (1 - v) * 2.2) : 0); g.rotation.y = i; });
      const open = ease(a, .05, .2), gone = ease(a, .42, .66); put(c.lock.box, 1.1, 2.35 + .03 * Math.sin(now * 2) + .12 * up(a / .5), .5, (1 - gone) * (1 + .12 * open)); c.lock.box.rotation.z = a > 0 ? .1 * Math.sin(a * 30) * Math.exp(-a * 5) : 0; c.lock.ring.position.set(.1 * open, .15 + .1 * open, 0); c.lock.ring.rotation.set(0, 0, -.5 * open);
      burst(c.hit, (a - .45) / .6, 1.1, 2.4, .6, .8); if (c.flag) { const f = a - .75; put(c.flag, .14, .88, .5, f > 0 ? ease(f, 0, .22) * (1 + .25 * up(f / .3)) : 0); c.flag.rotation.z = .08 + (f > 0 ? .25 * Math.sin(f * 16) * Math.exp(-f * 4) : 0); }
    }
  });

  /* ---------- a match of two ends ---------- */
  moment("m-duo", "El final a dos", {
    dur: 3, fit: { h: 2.36, w: 3.55, d: 1.2, y: 1.02 }, stages: ["Gana el jugador 1", "Gana el jugador 2", "Empate"],
    cast(r, set, o, i) { return { win: i, one: new Actor(set, "chispa"), two: new Actor(set, "chispa", { stage: "Menta" }), cup: i < 2 ? new Actor(set, "copa") : null, hit: stars(set, 9), paper: papers(set, i < 2 ? 18 : 0) }; },
    play(c, s, now, set) {
      if (c.win === 2) {
        /* A draw: they run to each other and their gloves meet up high. */
        const q = ease(s, 0, .7), x = mix(1.5, .71, q), run = s < .62; [[c.one, -1, 1], [c.two, 1, -1]].forEach(([b, d, side]) => { b.at(d * x, 0, 0, run ? -d * 1.1 : -d * mix(1.1, .16, ease(s, .62, .9)), 1); run ? b.act("corre", s + (d > 0 ? .13 : 0), now) : b.act({ dur: 1.3, hold: true, f: (a, k, t, r) => G.choca(a, k, t, r, side) }, s - .55, now); });
        burst(c.hit, (s - 1.06) / .6, 0, 1.42, .25, .75); return;
      }
      /* The one who wins jumps for the cup and raises it; the other one claps, and means it. */
      const d = c.win ? 1 : -1, win = c.win ? c.two : c.one, other = c.win ? c.one : c.two, get = .62, g = ease(s, get - .12, get + .1), side = -d, j = up((s - .3) / .66), hold = ease(s, .95, 1.3);
      win.at(d * .62, 0, .05, 0, 1.06).act({ dur: 99, f(a, k, t, r) { r.feel = s < get ? "wow" : "laugh"; const c0 = up(s / .32), b = .5 + .5 * Math.sin((s - 1.3) * 5), live = ease(s, 1.3, 1.6) * .03; a("body", "sy", -.14 * c0 + .07 * j + live * b); a("root", "y", .27 * j); for (const e of [side, -side]) { const u = ease(s, .2, .45); if (e === -d) reach(a, e, [.58, mix(1.12, 1.08, hold) + live * b, .2], u); else reach(a, e, [mix(.52, .37, hold), mix(1.1, .5, hold), .14], u, { from: [mix(.407, .37, hold), .73, .08 * hold] }); } a("body", "rz", .05 * side * hold); a("legL", "rz", .3 * j); a("legR", "rz", -.3 * j); G.all(a, "glow", .35 * g); r.gaze = s < get ? [.25 * side, .4] : [.2 * side * hold, .1]; } }, s, now);
      const h = win.hand(side > 0 ? "L" : "R", set), y = mix(2.3, 1.62, ease(s, 0, get)); c.cup.at(mix(d * .62 + side * .62, h.x, g), mix(y, h.y - .06, g), mix(.2, h.z + .02, g), -.2 * d + Math.max(0, get - s) * 6 + .12 * Math.sin(now * 2) * ease(s, get, get + .4), .6 * ease(s, 0, .18)); c.cup.act(null, 0, now);
      other.at(-d * .78, 0, 0, d * .42, 1).act(s < .2 ? null : s < .75 ? "sorpresa" : "aplaude", s < .75 ? s - .2 : s - .75, now);
      burst(c.hit, (s - get) / .6, d * .62 + side * .62, 1.5, .3, .7); rain(c.paper, s - .9, 1.6, 2.1, .1, .6);
    }
  });

  /* ---------- the harvester gives up ---------- */
  moment("m-cosechadora", "Ganas a la Cosechadora", {
    dur: 3.4, fit: { h: 2.34, w: 4.24, d: 2.2, y: .98 }, stages: ["Tres estrellas", "Dos estrellas", "Una estrella"],
    cast(r, set, o, i) {
      const won = 3 - i; return { won, big: new Actor(set, "cosechadora"), hero: new Actor(set, "chispa", { light: .006 }), star: [...Array(won)].map(() => new Actor(set, "estrella")), hit: [...Array(won)].map(() => stars(set, 5)),
        /* Where each star goes: the ones still to be won stay as a mark. */
        mark: [0, 1, 2].map(k => prop(set, g => W.put(g, C.starGeo(.27, .05), "satin", 0xb9c6dc))) };
    },
    play(c, s, now) {
      const P = [[.72, 1.36, .3], [1.24, 1.56, .3], [1.76, 1.36, .3]], all = .75 + (c.won - 1) * .42 + .34; c.big.at(-.66, 0, -.1, .38, .62).act("defeated", s, now);
      /* Chispa looks at her stars as they arrive, and with the last one she cheers. */
      c.hero.at(1.24, 0, .46, -.12, .78); if (s < all) c.hero.act({ dur: 1e6, f(a, k, t, r) { const q = clamp((s - .55) / .3, 0, 1); r.gaze = [-.3 * (1 - q), .45 * q]; r.feel = s > .5 ? "brave" : "happy"; a("armL", "rz", .3 * q); a("armR", "rz", -.3 * q); } }, s, now); else c.hero.act("viva", s - all, now);
      c.mark.forEach((g, k) => { const [x, y, z] = P[k]; put(g, x, y + .31, z - .06, 1); g.rotation.set(0, -.12, 0); });
      c.star.forEach((b, k) => { const [x, y, z] = P[k], t = s - .75 - k * .42, f = clamp(t / .34, 0, 1), y1 = 2.3 * (1 - f * f), a = t - .34, j = a > 0 ? .2 * Math.abs(Math.sin(a * 11)) * Math.exp(-a * 5.5) : 0; b.at(x, y - .03 + y1 + j, z, -.12 + (1 - f) * 5, t > 0 ? .6 : 0).act(null, 0, now); if (a > 0) b.box.scale.y *= 1 - .24 * G.flash(a, 0, 14, .05); burst(c.hit[k], a / .5, x, y + .3, z + .2, .48); });
    }
  });

  /* ---------- your mark goes into the table ---------- */
  /* Five places, like the table of the class: the first one in the middle and the others on both sides, going down. */
  const PLACE = [[0, .88, 0xffc21f], [-.68, .68, 0xd3dbe8], [.68, .53, 0xe0915a], [-1.36, .39, 0xb88fff], [1.36, .27, 0x5fe39c]];
  moment("m-podio", "Entras en los récords", {
    dur: 2.9, fit: { h: 2.35, w: 3.95, d: 1.5, y: 1.02 }, stages: ["Primer puesto", "Segundo puesto", "Tercer puesto", "Cuarto puesto", "Quinto puesto"],
    cast(r, set, o, i) {
      const steps = PLACE.map(([x, h, c], k) => { const g = prop(set, q => { W.put(q, W.rbox(.66, h, .66, .045, 5), "enamel", c, { p: [0, h / 2, 0] }); W.put(q, W.rbox(.7, .05, .7, .024, 4), "satin", 0x5b49b4, { p: [0, h - .012, 0] }); /* not white: on the white cards of the game she would be standing on nothing */ C.relief(q, String(k + 1), 0, h * .5 - .01, .332, Math.min(.27, h * .56), .024, "enamel", k === i ? 0xffffff : 0x3a2f5c); }); g.position.set(x, 0, 0); return g; });
      return { i, steps, hero: new Actor(set, "chispa"), hit: stars(set, 9), paper: papers(set, 22), light: prop(set, g => { const [x, h] = PLACE[i]; for (let k = 0; k < 9; k++) { const a = (k - 4) * .36; W.put(g, W.tube([[x + Math.sin(a) * .62, h + .52 + Math.cos(a) * .62, -.3], [x + Math.sin(a) * (.78 + .1 * (k % 2)), h + .52 + Math.cos(a) * (.78 + .1 * (k % 2)), -.3]], u => .012 + .016 * Math.sin(PI * u), { rad: 10, seg: 10 }), W.light(0xffbf3a, 1.6), null); } }) };
    },
    play(c, s, now) {
      /* She runs along the front, jumps to her step, and the step goes down a little with the weight. */
      const [x, h] = PLACE[c.i], K0 = .58, from = Math.max(-2.1, x - 2.2), run = .75, fly = .5, q = clamp((s - run) / fly, 0, 1), a = s - run - fly, sink = a > 0 ? -.06 * Math.exp(-a * 7) * Math.cos(a * 22) : 0;
      c.steps.forEach((g, k) => { g.scale.y = k === c.i ? 1 + sink : 1; }); const x1 = x - .28, px = s < run ? mix(from, x1, s / run) : mix(x1, x, q), py = s < run ? 0 : mix(0, h, q) + .2 * up(q) * (q < 1 ? 1 : 0), z = s < run ? .78 : mix(.78, .02, ease(q));
      c.hero.at(px, a > 0 ? h * (1 + sink) : py, z, s < run ? .9 : mix(.9, 0, ease(q)), K0); if (s < run) c.hero.act("corre", s, now); else if (a < 0) c.hero.act("jump", .2 + .65 * q, now, "wow"); /* its stretch in the air, from floor to floor */ else c.hero.act("viva", a, now);
      const l = ease(a, .25, .5); c.light.visible = l > .02; burst(c.hit, a / .6, x, h + .5, .3, .8); rain(c.paper, a - .1, 1.8, 2.4, .25, .75, 4);
    }
  });

  /* ---------- what nobody celebrates today ---------- */
  moment("m-cinco", "Las cinco Chispas", {
    dur: 2.8, fit: { h: 2.05, w: 4.3, d: 1.2, y: .95 }, 
    cast(r, set) { return { all: m3d.defs.chispa.stages.map(n => new Actor(set, "chispa", { stage: n, light: .0075 })), hit: stars(set, 11, [0xffc21f, 0x5fe39c, 0xb88fff, 0xff8ab6, 0x86dcff]), paper: papers(set, 24) }; },
    play(c, s, now) {
      /* They take each other by the hand: each glove goes to the middle of both. All jump at once, so that the hands do not part. */
      const X = k => (k - 2) * .83, Z = k => .34 - .2 * Math.abs(k - 2), hands = k => ({ dur: 1e6, f(a, q, t, r) {
        const w = s - 1.5, bend = up(w / .2), j = up((w - .16) / .52), u = ease(w, .1, .36), land = up((w - .68) / .22), turn = -.1 * (k - 2), sway = ease(w, .8, 1.2) * Math.sin(w * 4); r.feel = "laugh"; a("body", "sy", -.13 * bend + .08 * j - .07 * land); a("body", "sx", .06 * bend - .04 * j + .03 * land); a("root", "y", .34 * j); G.all(a, "glow", .35 * j);
        for (const d of [1, -1]) { const n = k + d; if (n < 0 || n > 4) { a(d > 0 ? "armL" : "armR", "rz", d * (-.3 * bend * (1 - u) + 1.95 * u + .06 * sway)); continue; } const x = (X(n) - X(k)) / 2, z = (Z(n) - Z(k)) / 2; reach(a, d, [d * (x * Math.cos(turn) - z * Math.sin(turn)) / .84 - .035, 1.04 + .015 * sway, (x * Math.sin(turn) + z * Math.cos(turn)) / .84 + .1], u, { from: [.395, .78, .07] }); }
      } });
      /* One after another they drop in, from the sides to the middle; when all are there they jump together. */
      c.all.forEach((b, i) => { const k = [0, 1, 2, 3, 4][i], x = (k - 2) * .83, z = .34 - .2 * Math.abs(k - 2), order = [4, 2, 0, 3, 1][k], t0 = .1 + .2 * (4 - order), q = clamp((s - t0) / .34, 0, 1), together = 1.5, a = s - t0 - .34; b.at(x, 2.5 * (1 - q * q), z, -.1 * (k - 2), q > 0 ? .84 : 0); if (s < together) b.act(a < 0 ? { key: "fall", dur: 1e6, f(j, u, t) { const f = .12 * Math.sin(t * 22 + k); j("body", "sy", .06); j("armL", "rz", 1.7 + f); j("armR", "rz", -1.7 + f); j("legL", "rx", .35 + f); j("legR", "rx", .2 - f); } } : a < .22 ? { key: "land", dur: .22, f(j, u) { j("body", "sy", -.2 * up(u)); j("body", "sx", .1 * up(u)); j("armL", "rz", .5 * up(u)); j("armR", "rz", -.5 * up(u)); } } : null, a < 0 ? s : a, now); else b.act(hands(k), s - together, now); });
      burst(c.hit, (s - 1.7) / .7, 0, 1.45, .3, 1.5); rain(c.paper, s - 1.75, 2, 2.2, .3, .8, 6);
    }
  });
  const ALBUM = ["deberes", "noche", "cosechadora", "escudos", "rayos", "brocoli", "agachado", "granja", "luna"];
  moment("m-album", "Las nueve pegatinas", {
    dur: 3.5, fit: { h: 2.44, w: 3.65, d: 1.1, y: 1.12 },
    cast(r, set) {
      /* The page of an album with its rings: nine places, and the last one still empty. */
      const page = prop(set, g => { W.put(g, W.rbox(2.12, 2.16, .07, .05, 5), "card", 0x6a5be0, { p: [0, 0, -.06] }); W.put(g, W.rbox(1.98, 2.02, .03, .03, 3), "paper", 0xfffaf0, { p: [.03, 0, -.02] }); for (let i = 0; i < 9; i++) W.put(g, W.rbox(.56, .56, .012, .05, 4), "paper", 0xe4def2, { p: [(i % 3 - 1) * .625 + .05, .625 - (i / 3 | 0) * .625, .0] }); for (let i = 0; i < 7; i++) W.put(g, new T.TorusGeometry(.085, .017, 12, 40), "chrome", 0xe4e8f2, { p: [-1.06, (i - 3) * .29, -.02], r: [PI / 2, 0, 0] }); });
      return { page, item: ALBUM.map(n => new Actor(set, "peg-" + n, { light: .013 })), hero: new Actor(set, "chispa"), hit: stars(set, 11), big: prop(set, g => { W.put(g, W.lathe([[0, -.03], [.23, -.03, .01], [.25, 0, .02], [.23, .03, .01], [0, .03]], { seg: 60 }), "brass", 0xffc93a, { r: [PI / 2, 0, 0] }); C.relief(g, "9", 0, 0, .036, .22, .026, "enamel", 0xc2410c); for (const d of [-1, 1]) W.put(g, W.cut(W.shape([[-.07, 0], [.07, 0], [.07, -.3], [0, -.22], [-.07, -.3]]), .016, .005), "cloth", 0xff5a7a, { p: [.09 * d, -.16, -.03], r: [0, 0, .25 * d] }); }) };
    },
    play(c, s, now) {
      const X0 = -.52, Y0 = 1.13, K0 = .5, slap = .95, place = i => [X0 + (i % 3 - 1) * .625 + .05, Y0 + .625 - (i / 3 | 0) * .625], a = s - slap; put(c.page, X0, Y0, 0).rotation.set(0, 0, 0);
      /* She has the last one in her glove, jumps and sticks it; then the nine of them jump one after another. */
      const [lx, ly] = place(8), q = ease(s, .5, slap), hx = 1.18, hold = [hx - .58, .98], wave = i => { const t = a - .3 - ((i % 3) + (2 - (i / 3 | 0))) * .11; return t > 0 && t < .4 ? up(t / .4) : 0; };
      c.item.forEach((b, i) => { const [x, y] = place(i), w = wave(i), last = i === 8, u = last ? q : 1; b.at(mix(hold[0], x, u), mix(hold[1], y, u) - .27 * (last && u < 1 ? 1 : 1) + .05 * w + (last ? .32 * up(q) * (q < 1 ? 1 : 0) : 0), mix(.5, .02, u) + .16 * w, 0, K0 * (1 + .16 * w) * (last && a > 0 && a < .2 ? 1 + .12 * up(a / .2) : 1)).act(null, 0, now); b.box.rotation.z = .16 * w * (i % 2 ? 1 : -1) + (last ? -.18 * (1 - u) + .03 * Math.sin(now * 3) * (1 - u) : 0); });
      c.hero.at(hx, 0, .32, -.34, .86); if (a < .35) c.hero.act({ dur: 9, f(j, k, t, r) { const jump = up((s - .5) / .62) * (s < 1.12 ? 1 : 0); j("root", "y", .34 * jump); j("body", "sy", -.12 * up((s - .36) / .22) + .06 * jump); reach(j, -1, [.66 + .1 * q, mix(1.02, .92, q), .3], 1, { from: [.407, .76, .06] }); j("armL", "rz", .5 * jump); r.gaze = [-.35, .1 - .2 * q]; r.feel = s < .5 ? "brave" : "laugh"; } }, s, now); else c.hero.act("viva", a - .35, now);
      burst(c.hit, (a - .02) / .55, lx, ly, .3, .6); const g = ease(a, 1.15, 1.4), m = a - 1.15; put(c.big, X0 + .98, Y0 + 1.02, .14, g * (1 + .4 * up(m / .35) * (m < .35 ? 1 : 0))); c.big.rotation.set(0, (1 - g) * 5, -.12);
    }
  });

  /* ---------- the tortoise and the hare ---------- */
  /* Chispa sitting on somebody: her legs to both sides and forward. ``u``: how much she raises her arms. */
  const ride = (u, mood) => ({ dur: 1e6, f(a, k, t, r) { const b = Math.sin(t * 4); for (const [n, d] of [["L", 1], ["R", -1]]) { a("leg" + n, "rx", -1.25); a("leg" + n, "rz", .62 * d); a("leg" + n, "y", -.05); reach(a, d, [.3, .52, .42], 1 - u, { from: [.36, .66, .2] }); a("arm" + n, "rz", d * (1.95 + .06 * b) * u); a("arm" + n, "sy", .25 * u); } a("glow", "sx", .35 * u); a("glow", "sy", .35 * u); a("glow", "sz", .35 * u); r.feel = mood; } });
  function rider(id, o) {
    moment(id, o.name, {
      dur: o.dur, fit: { h: 2.55, w: 3.5, d: 1.5, y: 1.2 },
      cast(r, set) { return { beast: new Actor(set, o.beast), hero: new Actor(set, "chispa"), heart: [...Array(o.hearts)].map(() => new Actor(set, "corazon")), dust: puffs(set, 9, 0xf4e6d2) }; },
      play(c, s, now, set) {
        const end = o.stop, going = s < end, q = o.fast ? 1 - Math.pow(1 - clamp(s / end, 0, 1), 2.2) : clamp(s / end, 0, 1), x = mix(-2.7, -.06, q), a = s - end, turn = mix(1.02, o.face, ease(a, 0, .4)); c.beast.at(x, 0, 0, turn, o.k).act(going ? o.move : a < o.bow ? o.hello : o.wait || null, going ? s * (o.fast ? 1.15 : 1) : a, now);
        if (o.fast && a > -.12 && a < .5) c.beast.box.rotation.x = -.16 * up((a + .12) / .62);
        const v = c.beast.m.anchors.saddle; v.updateWorldMatrix(true, false); const p = set.worldToLocal(v.getWorldPosition(new T.Vector3())); c.hero.at(p.x, p.y - .17 * .7, p.z, mix(turn - .12, .3, ease(a, 0, .4)), .7).act(ride(ease(a, .1, .35), a > .1 ? "laugh" : o.fast ? "wow" : "happy"), now, now); c.hero.box.rotation.z = (o.fast ? -.1 : .04 * Math.sin(s * 4.2)) * (1 - ease(a, 0, .25));
        c.heart.forEach((b, i) => { const t = a - .3 - i * .16, f = (i - (o.hearts - 1) / 2), g = ease(t, 0, .2); b.at(f * .47, 2.02 - .07 * f * f, .2, 0, t > 0 ? .4 * g * (1 + .35 * up(t / .3) * (t < .3 ? 1 : 0)) : 0); if (t > 0) b.act(null, 0, now); });
        c.dust.forEach((g, i) => { const t0 = o.fast ? .08 + i * .075 : 9, t = (s - t0) / .7, xx = mix(-2.7, -.06, 1 - Math.pow(1 - clamp(t0 / end, 0, 1), 2.2)) - .45; put(g, xx - .25 * t, .09 + .18 * t, .15 * Math.sin(i * 2), t > 0 && t < 1 ? (.7 + .9 * t) * Math.min(1, (1 - t) * 2) : 0); });
      }
    });
  }
  /* The hare stops in profile with its ears forward: back, or looking at us, they covered Chispa's face. */
  const EARS = { dur: 1e6, f(a, k, t) { const q = Math.exp(-Math.max(0, t) * 1.6), n = Math.sin(t * 13) * q; a("earL", "rx", .16 + .1 * n); a("earR", "rx", .22 - .1 * n); a("neck", "rx", .1 * up(t / .5) * (t < .5 ? 1 : 0)); a("neck", "ry", -.5 * Math.min(1, Math.max(0, t) * 3)); } };
  rider("m-tortuga", { name: "Modo tortuga: 5 vidas", beast: "tortuga", move: "anda", hello: "saluda", bow: 1.85, hearts: 5, dur: 4.4, stop: 2.3, k: 1, face: .5 });
  rider("m-liebre", { name: "Modo liebre: a toda velocidad", beast: "liebre", move: "corre", hello: EARS, bow: 1.65, hearts: 3, dur: 2.6, stop: .8, k: 1.05, face: 1.12, fast: true, wait: EARS });
  m3d.shared.escena = { Actor, prop, put, stars, burst, puffs, moment };
})();
