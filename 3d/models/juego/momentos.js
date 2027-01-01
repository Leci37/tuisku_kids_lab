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
  /* An actor: a model of the game on its own little platform. ``act(move, s, now, mood)``: it is ``s`` seconds into that move. */
  class Actor {
    constructor(set, id, o = {}) { this.id = id; this.m = m3d.make(id, o); this.box = new T.Group(); this.box.userData.guest = true; this.box.add(this.m.root); set.add(this.box); this.size = 1; }
    at(x, y, z, turn = 0, k = this.size) { const b = this.box; b.visible = k > .02; b.position.set(x, y, z); b.rotation.set(0, turn, 0); b.scale.setScalar(Math.max(.01, k)); return this; }
    act(n, s, now, mood) { const q = typeof n === "string" ? m3d.defs[this.id].moves[n] || m3d.MOVES[n] : n; this.m.now = q ? { n: "", q, at: now - Math.max(0, s) } : null; this.m.mood = mood || "happy"; this.m.tick(now); return this; }
    /* Where one of its hands is, seen from the stage. */
    hand(n, set) { const a = this.m.anchors["hand" + n]; a.updateWorldMatrix(true, false); return set.worldToLocal(a.getWorldPosition(new T.Vector3())); }
  }
  /* A thing of the stage that is not a model of its own: built and joined here, moved by the scene. */
  const prop = (set, f) => { const g = new T.Group(); g.userData.guest = true; f(g); W.fuse(g); set.add(g); return g; };
  const put = (g, x, y, z, k = 1) => { g.visible = k > .02; g.position.set(x, y, z); g.scale.setScalar(Math.max(.001, k)); return g; };
  /* Little stars that jump out of a point, and papers that fall and stay on the floor. */
  const stars = (set, n, c = [0xffc21f, 0xffffff]) => [...Array(n)].map((_, i) => prop(set, g => W.put(g, C.starGeo(i % 2 ? .07 : .11, .035), "candy", c[i % c.length])));
  const burst = (list, q, x, y, z, R = .6) => list.forEach((g, i) => { const a = i / list.length * PI * 2 + .35, l = R * (1 - Math.pow(1 - clamp(q, 0, 1), 3)); put(g, x + Math.cos(a) * l, y + Math.sin(a) * l, z + .12 * Math.sin(i * 2.4), q > 0 && q < 1 ? Math.pow(up(q), .6) : 0); g.rotation.z = q * 3 + i; });
  const PAPER = [0xff5a7a, 0xffc21f, 0x35b4ff, 0x5fe39c, 0xb88fff];
  const papers = (set, n) => [...Array(n)].map((_, i) => prop(set, g => W.put(g, W.rbox(.075, .012, .05, .005, 1), "satin", PAPER[i % 5])));
  const rain = (list, s, w, h, z0, d, seed = 1) => { const r = W.rng(seed); list.forEach((g, i) => { const x = r(-w, w), z = z0 + r(-d, d), v = r(1.3, 2), t = s - r(0, .5), y = h - v * t, a = r(0, 6), down = y < .012; put(g, x + (down ? 0 : .07 * Math.sin(t * 5 + a)), Math.max(.012, y), z, t > 0 ? 1 : 0); g.rotation.set(down ? 0 : t * 5 + a, a, down ? 0 : t * 3); }); };
  const puffs = (set, n, c = 0xffffff) => [...Array(n)].map((_, i) => prop(set, g => { const k = W.clay().ball([0, 0, 0], [.1, .09, .1]), R = W.rng(i + 3); for (let j = 0; j < 9; j++) { const a = j * 2.4 + i, h = .8 - j * .2, l = Math.sqrt(Math.max(0, 1 - h * h)) * .1, q = R(.05, .075); k.ball([Math.cos(a) * l, h * .085, Math.sin(a) * l], q, { k: .012 }); } W.put(g, k.mesh({ cell: .014 }), "cloud", c); }));

  /* ``d``: {dur, fit, stages, luz, floor, cast(r, set, o), play(c, s, now, set)}. ``s``: seconds since it began; once over it goes on counting. */
  function moment(id, name, d) {
    W.define(id, {
      kind: "scene", name, stages: d.stages, up: d.up || .13,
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
    ["Nubarrón", "nubarron", .72, .5, -.3, "relampago", .32, .8], ["Examen sorpresa", "examen", .95, .5, -.3, "aletea", .5], ["Avión de papel", "avion", .9, .6, -.2, "rizo", .45], ["Súper Cosechadora", "cosechadora", .42, .72, -.5, "avanza", 0, .76]
  ];
  moment("m-pilla", "¡Te ha pillado!", {
    dur: 3.9, fit: { h: 1.95, w: 3.3, d: 1.3, y: .8 }, stages: FOE.map(f => f[0]),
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
    dur: 4, fit: { h: 2.15, w: 2.5, d: 1, y: .93 }, stages: ["Menta", "Uva", "Fresa", "Hielo"],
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
    dur: 3, fit: { h: 2.2, w: 3.5, d: 1.2, y: .95 }, stages: ["Gana el jugador 1", "Gana el jugador 2", "Empate"],
    cast(r, set, o, i) { return { win: i, one: new Actor(set, "chispa"), two: new Actor(set, "chispa", { stage: "Menta" }), cup: i < 2 ? new Actor(set, "copa") : null, hit: stars(set, 9), paper: papers(set, i < 2 ? 18 : 0) }; },
    play(c, s, now, set) {
      if (c.win === 2) {
        /* A draw: they run to each other and their gloves meet up high. */
        const q = ease(s, 0, .7), x = mix(1.5, .71, q), run = s < .62; [[c.one, -1, 1], [c.two, 1, -1]].forEach(([b, d, side]) => { b.at(d * x, 0, 0, run ? -d * 1.1 : -d * mix(1.1, .16, ease(s, .62, .9)), 1); run ? b.act("corre", s + (d > 0 ? .13 : 0), now) : b.act({ dur: 1.3, hold: true, f: (a, k, t, r) => G.choca(a, k, t, r, side) }, s - .55, now); });
        burst(c.hit, (s - 1.06) / .6, 0, 1.42, .25, .75); return;
      }
      /* The one who wins jumps for the cup and raises it; the other one claps, and means it. */
      const d = c.win ? 1 : -1, win = c.win ? c.two : c.one, other = c.win ? c.one : c.two, get = .62, g = ease(s, get - .12, get + .1), side = -d, j = up((s - .3) / .66), hold = ease(s, .95, 1.3);
      win.at(d * .62, 0, .05, 0, 1.06).act({ dur: 99, f(a, k, t, r) { r.feel = s < get ? "wow" : "laugh"; const c0 = up(s / .32), b = .5 + .5 * Math.sin((s - 1.3) * 5), live = ease(s, 1.3, 1.6) * .03; a("body", "sy", -.14 * c0 + .07 * j + live * b); a("root", "y", .42 * j); for (const e of [side, -side]) { const u = ease(s, .2, .45); if (e === -d) reach(a, e, [.58, mix(1.12, 1.08, hold) + live * b, .2], u); else reach(a, e, [mix(.52, .37, hold), mix(1.1, .5, hold), .14], u, { from: [mix(.407, .37, hold), .73, .08 * hold] }); } a("body", "rz", .05 * side * hold); a("legL", "rz", .3 * j); a("legR", "rz", -.3 * j); G.all(a, "glow", .35 * g); r.gaze = s < get ? [.25 * side, .4] : [.2 * side * hold, .1]; } }, s, now);
      const h = win.hand(side > 0 ? "L" : "R", set), y = s < get ? mix(2.3, 1.62, ease(s, 0, get)) : 0; c.cup.at(mix(d * .62 + side * .62, h.x, g), mix(y, h.y - .06, g), mix(.2, h.z + .02, g), -.2 * d + (s < get ? (get - s) * 6 : .12 * Math.sin(now * 2)), .6 * ease(s, 0, .18)); c.cup.act(null, 0, now);
      other.at(-d * .78, 0, 0, d * .42, 1).act(s < .75 ? "sorpresa" : "aplaude", s < .75 ? s : s - .75, now); if (s < .2) other.act(null, 0, now);
      burst(c.hit, (s - get) / .6, d * .62 + side * .62, 1.5, .3, .7); rain(c.paper, s - .9, 1.6, 2.1, .1, .6);
    }
  });

  /* ---------- the harvester gives up ---------- */
  moment("m-cosechadora", "Ganas a la Cosechadora", {
    dur: 3.4, fit: { h: 2.3, w: 4, d: 2.2, y: .98 }, stages: ["Tres estrellas", "Dos estrellas", "Una estrella"],
    cast(r, set, o, i) {
      const won = 3 - i; return { won, big: new Actor(set, "cosechadora"), star: [...Array(won)].map(() => new Actor(set, "estrella")), hit: [...Array(won)].map(() => stars(set, 5)),
        /* Where each star goes: the ones still to be won stay as a mark. */
        mark: [0, 1, 2].map(k => prop(set, g => W.put(g, C.starGeo(.27, .05), "satin", 0xb9c6dc))) };
    },
    play(c, s, now) {
      const P = [[1.02, .0, .78], [1.66, .0, .62], [1.34, .53, .66]]; c.big.at(-.62, 0, -.1, .38, .62).act("defeated", s, now);
      c.mark.forEach((g, k) => { const [x, y, z] = P[k]; put(g, x, y + .31, z - .06, 1); g.rotation.set(0, -.12, 0); });
      c.star.forEach((b, k) => { const [x, y, z] = P[k], t = s - .75 - k * .42, f = clamp(t / .34, 0, 1), y1 = 2.3 * (1 - f * f), a = t - .34, j = a > 0 ? .2 * Math.abs(Math.sin(a * 11)) * Math.exp(-a * 5.5) : 0; b.at(x, y - .03 + y1 + j, z, -.12 + (1 - f) * 5, t > 0 ? .6 : 0).act(null, 0, now); if (a > 0) b.box.scale.y *= 1 - .22 * Math.exp(-a * 14); burst(c.hit[k], a / .5, x, y + .3, z + .2, .48); });
    }
  });
})();
