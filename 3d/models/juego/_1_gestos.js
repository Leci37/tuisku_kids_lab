/* What every piece of the game does when it is touched: the movements, apart from the shapes. ``f(a, k, t)``: ``k`` goes from
   0 to 1 and ``a(joint, axis, value)`` adds to the pose at rest, as in the kit. */
(function () {
  "use strict";
  if (!window.m3d) return;
  const PI = Math.PI, HID = .001, up = k => Math.sin(Math.max(0, Math.min(1, k)) * PI), soft = (k, a, b) => Math.max(0, Math.min(1, k / a, (1 - k) / b));
  const all = (a, j, v) => { for (const x of ["sx", "sy", "sz"]) a(j, x, v); }, show = (a, j, u) => all(a, j, u / HID - 1 + HID);
  const arms = (a, n, u, t) => { a("armR" + n, "rz", -.35 * u - .5 * u * Math.sin(t * 9)); a("armL" + n, "rz", .15 * u + .12 * u * Math.sin(t * 9)); a("cactus" + n, "rz", .07 * u * Math.sin(t * 4.5)); };
  const prick = (a, n, k) => { const u = up(k * 3 % 1) * (k < .67 ? 1 : 0); a("cactus" + n, "sy", .14 * u); a("cactus" + n, "sx", .1 * u); a("cactus" + n, "sz", .1 * u); a("cactus" + n, "y", .1 * u); a("armL" + n, "rz", .4 * u); a("armR" + n, "rz", -.4 * u); };
  const pop = (a, k) => { all(a, "bubble", k < .25 ? .35 * k / .25 : -.999); };
  function smoke(a, c, n) { for (let i = 0; i < 3; i++) { const q = (c + i / 3) % 1; show(a, "puff" + i, up(q) * n); a("puff" + i, "y", .55 * q); a("puff" + i, "z", -.35 * q); } }
  function shove(a, k, n = 1) { const w = up(k / .24) * n, g = up((k - .18) / .3) * n; a("chassis", "rx", -.05 * w + .05 * g); a("header", "y", -.05 * w + .2 * g); a("header", "z", .1 * g); a("brows", "y", -.03 * w); a("armL", "rx", -.9 * g); a("armR", "rx", -.9 * g); a("reel", "rx", k * 9); }
  /* One bale: it jumps out of the header, bounces and rolls away in front of the machine. */
  function fling(a, i, q) { if (q <= 0 || q >= 1) return; show(a, "bale" + i, Math.min(1, q * 7) * Math.min(1, (1 - q) * 9)); const R = i ? .3 : .375, h = q < .45 ? .55 * up(q / .45) : .2 * up((q - .45) / .3); a("bale" + i, "y", R - .5 + h + Math.max(0, .15 - q) * 1.2); a("bale" + i, "z", 1.35 * q); a("bale" + i, "rx", q * 11); }
  (m3d.shared = m3d.shared || {}).gestos = { HID, up, soft, all, show, smoke, de: {
    "cactus": {
      saluda: { dur: 1.8, label: "Saludar", f(a, k, t) { arms(a, "", soft(k, .15, .15), t); } },
      pincha: { dur: 1.2, label: "Pinchar", f(a, k) { prick(a, "", k); } }
    },
    "cactus2": {
      saluda: { dur: 1.8, label: "Saludar", f(a, k, t) { const u = soft(k, .15, .15); arms(a, "A", u, t); arms(a, "B", u, t + .35); } },
      pincha: { dur: 1.2, label: "Pinchar", f(a, k) { prick(a, "A", k); prick(a, "B", Math.max(0, k - .12)); } }
    },
    "brocoli": {
      sacude: { dur: 1.3, label: "Sacudirse", f(a, k, t) { const u = up(k); a("top", "ry", .5 * u * Math.sin(t * 15)); a("top", "sy", .08 * u); a("stem", "rz", .09 * u * Math.sin(t * 15 + 1)); } },
      bota: { dur: 1, label: "Dar un bote", f(a, k) { const h = up((k - .2) / .55), c = k < .2 ? up(k / .2) : k > .75 ? up((k - .75) / .25) : 0; a("body", "y", .4 * h); a("stem", "sy", -.24 * c + .1 * h); a("stem", "sx", .14 * c); a("stem", "sz", .14 * c); a("top", "y", .06 * h); a("body", "rz", .12 * h); } }
    },
    "coche": {
      corre: { dur: 0.8, loop: true, label: "Con prisa", f(a, k, t) { a("wheelF", "rx", k * PI * 4); a("wheelB", "rx", k * PI * 4); a("car", "y", .018 * Math.sin(k * PI * 8)); a("car", "rx", .05); for (const x of ["sx", "sy", "sz"]) a("wind", x, 998 + 180 * Math.sin(k * PI * 6)); } },
      frena: { dur: 1.3, label: "Frenar en seco", f(a, k) { const u = k < .3 ? k / .3 : Math.max(0, 1 - (k - .3) / .5), q = u * u * (3 - 2 * u); a("car", "rx", .17 * q); a("car", "y", .05 * q); a("body", "x", -.14 * q); a("wheelF", "rx", k * 2); if (k > .55) a("car", "rx", -.06 * up((k - .55) / .3)); } },
      pita: { dur: 0.9, label: "Pitar", f(a, k) { const u = up(k * 2 % 1); a("car", "sx", .06 * u); a("car", "sy", .09 * u); a("car", "y", .06 * u); a("wheelF", "sy", -.08 * u); } }
    },
    "deberes": {
      baila: { dur: 1.5, label: "Tambalearse", f(a, k, t) { const u = up(k), s = Math.sin(t * 9); a("mid", "x", .09 * u * s); a("mid", "rz", .07 * u * s); a("high", "x", .1 * u * Math.sin(t * 9 + .8)); a("high", "rz", -.1 * u * s); a("pencil", "ry", u * 1.4 * s); a("pencil", "y", .05 * u * Math.abs(s)); } },
      crece: { dur: 1.4, label: "¡Hoy no!", f(a, k) { const h = up((k - .12) / .6); a("mid", "y", .13 * h); a("high", "y", .2 * h); a("pencil", "y", .22 * h); a("pencil", "ry", 6.283 * Math.min(1, k * 1.3)); a("high", "ry", .7 * h); a("mid", "ry", -.5 * h); a("low", "sy", -.12 * up(k / .15)); } }
    },
    "mates": {
      abre: { dur: 1.9, label: "Abrirse", f(a, k, t) { const u = soft(k, .2, .2), e = u * u * (3 - 2 * u); a("cover", "ry", -1.5 * e - .1 * u * Math.sin(t * 10)); a("book", "ry", .25 * e); } },
      salto: { dur: 1.1, label: "Dar golpes", f(a, k) { const q = k * 2 % 1, h = up(q), n = 1 - k * .4; a("book", "y", .22 * h * n); a("book", "rz", (k < .5 ? .12 : -.12) * h); a("cover", "ry", -.22 * h * n); } }
    },
    "examen": {
      cae: { dur: 1.7, label: "Caer del Nubarrón", f(a, k, t) { const h = 1 - Math.min(1, k / .75), e = h * (2 - h); a("sheet", "y", .75 * e); a("sheet", "x", .28 * Math.sin(k * 13) * h); a("sheet", "rz", .5 * Math.cos(k * 13) * h); a("sheet", "rx", .5 * h * Math.sin(t * 5)); if (k > .75) { const q = up((k - .75) / .25); a("body", "sy", -.16 * q); } } },
      aletea: { dur: 1.2, label: "Aletear", f(a, k, t) { const u = up(k); a("sheet", "ry", .5 * u * Math.sin(t * 16)); a("sheet", "sx", -.12 * u * Math.abs(Math.sin(t * 16))); a("sheet", "y", .16 * u); } }
    },
    "avion": {
      planea: { dur: 1.8, loop: true, label: "Planear", f(a, k) { const s = Math.sin(k * PI * 2), c = Math.cos(k * PI * 2); a("fly", "y", .1 * s); a("fly", "rx", -.16 * c); a("fly", "rz", .16 * s); a("wingL", "rz", .13 * c); a("wingR", "rz", -.13 * c); a("wind", "sz", .4 * c); } },
      rizo: { dur: 1.5, label: "Hacer un rizo", f(a, k) { const e = k * k * (3 - 2 * k); a("fly", "rx", -e * PI * 2); a("fly", "y", .3 * (1 - Math.cos(e * PI * 2)) / 2); } }
    },
    "valla": {
      cruje: { dur: 1.4, label: "Crujir", f(a, k, t) { const u = up(k), s = Math.sin(t * 13); a("body", "rz", .07 * u * s); a("railTop", "rz", -.07 * u * s); a("railLow", "rz", -.09 * u * s); a("postL", "rz", .05 * u * Math.sin(t * 13 + 1)); a("postR", "rz", .05 * u * Math.sin(t * 13 + 2)); } },
      tabla: { dur: 1.9, label: "Se suelta la tabla", f(a, k) { const q = k < .72 ? 1 - Math.exp(-k * 7) * Math.cos(k * 22) : 1 - (k - .72) / .28; a("railTop", "rz", -.62 * q); a("body", "y", k > .92 ? .04 * up((k - .92) / .08) : 0); } }
    },
    "gallina": {
      corre: { dur: 0.42, loop: true, label: "Correr", f(a, k, t) { const s = Math.sin(k * PI * 2), c = Math.abs(Math.cos(k * PI * 2)); a("legL", "rx", -1.1 * s); a("legR", "rx", 1.1 * s); a("legL", "y", .05 * Math.max(0, Math.cos(k * PI * 2))); a("legR", "y", .05 * Math.max(0, -Math.cos(k * PI * 2))); a("body", "y", .05 * c); a("torso", "rx", .16); a("neck", "z", .05 * s); a("neck", "rx", .14 + .1 * s); a("armL", "rz", .75 + .45 * Math.sin(k * PI * 4)); a("armR", "rz", -.75 - .45 * Math.sin(k * PI * 4)); } },
      picotea: { dur: 1.5, label: "Picotear", f(a, k) { const u = soft(k, .15, .15), q = Math.abs(Math.sin(k * PI * 4)); a("torso", "rx", .5 * u); a("neck", "rx", u * (.55 + .5 * q)); a("tail", "rx", .3 * u); a("armL", "rz", .12 * u); a("armR", "rz", -.12 * u); } },
      aletea: { dur: 1.4, label: "Aletear", mood: "celebrate", f(a, k, t) { const u = up(k), q = Math.sin(t * 34); a("root", "y", .34 * u); a("armL", "rz", u * (1.5 + .7 * q)); a("armR", "rz", -u * (1.5 + .7 * q)); a("legL", "rx", .4 * u * Math.sin(t * 20)); a("legR", "rx", -.4 * u * Math.sin(t * 20)); a("neck", "sy", .12 * u); } }
    },
    "cerdo": {
      ronca: { dur: 2.4, loop: true, label: "Roncar", mood: "asleep", f(a, k) { const b = Math.sin(k * PI * 2); a("torso", "sy", .1 * b); a("torso", "sx", .07 * b); a("face0", "rx", -.12 * b); for (let i = 0; i < 3; i++) { const q = (k + i / 3) % 1; a("z" + i, "y", .32 * q - .06); a("z" + i, "x", .1 * Math.sin(q * 7)); for (const x of ["sx", "sy", "sz"]) a("z" + i, x, up(q) * 1.25 - .99); } } },
      despierta: { dur: 2.4, label: "Despertarse", mood: "happy", f(a, k, t) { const u = soft(k, .1, .12); for (let i = 0; i < 3; i++) for (const x of ["sx", "sy", "sz"]) a("z" + i, x, -.999 * u); a("body", "y", .16 * up(k / .18)); a("face0", "ry", .5 * u * Math.sin(k * 11)); a("face0", "rx", -.12 * u); a("earL", "sy", .25 * u); a("earR", "sy", .25 * u); a("armL", "rx", -.5 * up(k / .18)); a("armR", "rx", -.5 * up(k / .18)); } }
    },
    "paca": {
      rueda: { dur: 0.9, loop: true, label: "Rodar", f(a, k) { a("roll", "rz", k * PI * 2); a("body", "y", .035 * Math.abs(Math.sin(k * PI * 4))); } },
      bota: { dur: 1.1, label: "Botar", f(a, k) { const q = k * 2 % 1, n = k < .5 ? 1 : .55, h = up(q), c = q < .12 ? 1 - q / .12 : q > .88 ? (q - .88) / .12 : 0; a("body", "y", .42 * h * n); a("body", "sy", -.16 * c * n); a("body", "sx", .1 * c * n); a("roll", "rz", k * PI * 2); } }
    },
    "roca": {
      bosteza: { dur: 1.9, label: "Se abre la grieta", f(a, k, t) { const u = soft(k, .3, .2), e = u * u * (3 - 2 * u); a("mouth", "sx", 1.5 * e); a("mouth", "sy", .22 * e); a("rock", "sx", .05 * e); a("rock", "x", .01 * u * Math.sin(t * 50)); } },
      flota: { dur: 2.1, label: "Dar un salto lunar", f(a, k) { const h = up((k - .12) / .76), c = k < .12 ? up(k / .12) : k > .88 ? up((k - .88) / .12) : 0; a("body", "y", .42 * h); a("rock", "rz", .3 * Math.sin(k * PI * 2)); a("rock", "sy", -.13 * c); a("rock", "sx", .07 * c); } }
    },
    "crater": {
      asoma: { dur: 2.3, label: "Asomarse", f(a, k, t) { const u = soft(k, .16, .14), e = u * u * (3 - 2 * u); show(a, "peek", e); a("look", "y", .05 * e); a("look", "z", .2 * e); a("peek", "ry", .35 * e * Math.sin(t * 3)); a("look", "x", .06 * e * Math.sin(t * 3)); a("antenna", "rz", .3 * e * Math.sin(t * 8)); } },
      polvo: { dur: 1, label: "Soltar polvo", f(a, k) { const u = up(k); show(a, "dust", u); a("dust", "y", .3 * k); a("dust", "ry", k * 1.5); a("rim", "sy", .3 * up(k / .35)); } }
    },
    "alien": {
      flota: { dur: 2.4, label: "Flotar", f(a, k, t) { const u = soft(k, .25, .25), e = u * u * (3 - 2 * u); a("root", "y", .3 * e + .05 * e * Math.sin(t * 4)); a("body", "rz", .16 * Math.sin(k * PI * 4) * e); a("armL", "rz", 1.1 * e + .25 * Math.sin(t * 5) * e); a("armR", "rz", -1.1 * e + .25 * Math.sin(t * 5) * e); a("legL", "rx", .35 * e * Math.sin(t * 5)); a("legR", "rx", -.35 * e * Math.sin(t * 5)); } },
      antena: { dur: 2, label: "Encender la antena", mood: "celebrate", f(a, k, t) { const u = soft(k, .15, .2), q = .75 + .25 * Math.sin(t * 16); show(a, "halo", u * q); a("light", "sx", .35 * u * q); a("light", "sy", .35 * u * q); a("light", "sz", .35 * u * q); a("antenna", "sy", .22 * u); a("antenna", "rz", .4 * u * Math.sin(t * 7)); a("armR", "rz", -2.4 * u); a("body", "y", .05 * u * Math.abs(Math.sin(t * 7))); } }
    },
    "nubarron": {
      examen: { dur: 1.9, label: "Soltar un examen", f(a, k, t) { const w = up(k / .3), q = Math.max(0, Math.min(1, (k - .16) / .7)); a("torso", "sy", -.12 * w); a("torso", "sx", .08 * w); a("brows", "y", -.03 * w); if (k > .16 && k < .97) { show(a, "exam", Math.min(1, q * 6) * Math.min(1, (.97 - k) * 12)); a("exam", "y", -.46 * q * q); a("exam", "x", .12 * Math.sin(q * 8)); a("exam", "rz", .6 * Math.sin(q * 8 + 1)); a("exam", "ry", .5 * Math.sin(t * 5)); } } },
      relampago: { dur: 1.3, label: "Lanzar un rayo", f(a, k, t) { const w = up(k / .35), z = k > .3 ? soft((k - .3) / .7, .08, .4) : 0; a("torso", "sy", -.1 * w); a("root", "x", .025 * w * Math.sin(t * 50)); show(a, "bolt", z * 1.25); a("bolt", "y", -.02 * z); a("armL", "rz", 1.6 * z); a("armR", "rz", -1.6 * z); a("body", "y", .07 * z); } },
      alegre: { dur: 1.9, label: "Hacer las paces", mood: "cuddle", f(a, k, t) { const u = soft(k, .15, .15); a("brows", "y", .07 * u); a("brows", "sy", -.75 * u); a("armL", "rz", 1.9 * u + .3 * u * Math.sin(t * 11)); a("armR", "rz", -1.9 * u + .3 * u * Math.sin(t * 11)); a("body", "rz", .07 * u * Math.sin(t * 5.5)); } }
    },
    "rayo": {
      chispea: { dur: 1.2, label: "Echar chispas", f(a, k, t) { const u = up(k); show(a, "spark", u); a("spark", "rz", k * .8); a("bolt", "rz", .16 * u * Math.sin(t * 24)); all(a, "bolt", .1 * u); } },
      recoge: { dur: 1, label: "Recogerlo", f(a, k) { a("bolt", "ry", k * k * PI * 4); a("bolt", "y", .5 * up(k)); const u = k > .65 && k < .98 ? up((k - .65) / .33) : 0; all(a, "bolt", -.95 * u); show(a, "spark", u * 2); } }
    },
    "escudo": {
      usa: { dur: 1.7, label: "Usarlo", f(a, k, t) { pop(a, k); const u = soft(Math.max(0, (k - .2) / .8), .2, .2); all(a, "fig", .75 * u); a("fig", "z", .12 * u); a("coin", "ry", .3 * Math.sin(t * 6) * u); } },
      aguanta: { dur: 1, label: "Aguantar un golpe", f(a, k, t) { const u = up(k) * (1 - k); a("body", "x", .16 * u * Math.sin(t * 45)); a("fig", "sx", .25 * u); a("fig", "sy", .25 * u); all(a, "bubble", .16 * u); } }
    },
    "cohete": {
      usa: { dur: 2.1, label: "Despegar", f(a, k, t) { pop(a, k); const q = Math.max(0, Math.min(1, (k - .22) / .5)), h = k > .8 ? 0 : q * q; a("fig", "x", (k < .3 ? .012 : 0) * Math.sin(t * 60)); a("fig", "z", .2 * Math.min(1, q * 4) * (k < .8)); a("fig", "y", .62 * h); a("flame", "sy", 1.6 * q * (k < .8) + .3 * Math.sin(t * 40)); if (k > .72) all(a, "fig", k < .8 ? -.999 * (k - .72) / .08 : (k - .8) / .2 - 1); } },
      ruge: { dur: 1.1, loop: true, label: "Encender el motor", f(a, k, t) { a("flame", "sy", .7 + .45 * Math.sin(k * PI * 10)); a("flame", "sx", .15 * Math.sin(k * PI * 6)); a("fig", "y", .012 * Math.sin(k * PI * 12)); a("coin", "rz", .05 * Math.sin(k * PI * 2)); } }
    },
    "reloj": {
      usa: { dur: 2.6, label: "Cámara lenta", f(a, k) { const e = k < .3 ? k * 2.6 : .78 + (k - .3) * .45; pop(a, k); a("minute", "rz", -PI * 4 * e); a("hour", "rz", -PI * .5 * e); a("coin", "sy", .06 * Math.sin(k * 9)); } },
      suena: { dur: 1, label: "Sonar", f(a, k, t) { const u = up(k); a("coin", "rz", .16 * u * Math.sin(t * 48)); a("body", "y", .05 * u); a("minute", "rz", -PI * 2 * k); } }
    },
    "corazon": {
      late: { dur: 1, loop: true, label: "Latir", f(a, k) { const b = up(k / .22) + .6 * up((k - .28) / .22); all(a, "heart", .14 * b); } },
      rompe: { dur: 1.9, label: "Perder una vida", f(a, k, t) { const u = soft(k, .16, .16), e = u * u * (3 - 2 * u); if (u > .02) { all(a, "whole", -.999); show(a, "halfL", 1); show(a, "halfR", 1); } a("halfL", "rz", -.5 * e); a("halfR", "rz", .5 * e); a("halfL", "x", .05 * e); a("halfR", "x", -.05 * e); a("heart", "x", (k < .2 ? .03 : 0) * Math.sin(t * 60)); a("heart", "sy", -.08 * e); } }
    },
    "estrella": {
      gana: { dur: 1.5, label: "Ganarla", f(a, k) { const q = Math.min(1, k / .4), e = 1 - Math.pow(1 - q, 3); all(a, "star", 1.6 * (1 - e) + (k > .4 ? .12 * up((k - .4) / .2) : 0)); a("star", "ry", -PI * 2 * (1 - e)); a("star", "y", .5 * (1 - e)); for (let i = 0; i < 6; i++) { const u = k > .4 ? up((k - .4) / .6) : 0, g = Math.max(0, (k - .4) / .6), n = i * PI / 3 + .3; show(a, "bit" + i, u); a("bit" + i, "x", Math.cos(n) * (.3 + .5 * g)); a("bit" + i, "y", Math.sin(n) * (.3 + .5 * g)); a("bit" + i, "rz", g * 4); } } },
      gira: { dur: 1.2, label: "Girar", f(a, k) { a("star", "rz", -PI * 2 / 5 * (1 - Math.pow(1 - k, 3)) * 2); a("star", "y", .12 * up(k)); } }
    },
    "copa": {
      alza: { dur: 1.6, label: "Levantarla", f(a, k, t) { const u = soft(k, .2, .2), e = u * u * (3 - 2 * u); a("cup", "y", .34 * e); a("cup", "rz", .16 * e * Math.sin(t * 8)); a("cup", "ry", .5 * e * Math.sin(t * 4)); } },
      sorpresa: { dur: 1.8, label: "Sale un rayo", f(a, k) { const u = soft(Math.max(0, (k - .15) / .85), .2, .2), e = u * u * (3 - 2 * u); a("cup", "sy", -.12 * up(k / .2)); show(a, "bolt", e); a("bolt", "y", .52 * e); a("bolt", "ry", k * 9); } }
    },
    "cosechadora": {
      avanza: { dur: 1.6, loop: true, label: "Avanzar", f(a, k) { a("wheelF", "rx", k * PI * 4); a("wheelB", "rx", k * PI * 2); a("reel", "rx", k * PI * 4); a("chassis", "y", .02 * Math.sin(k * PI * 10)); a("chassis", "rx", .015 * Math.sin(k * PI * 6)); a("cab", "rz", .03 * Math.sin(k * PI * 4)); a("armL", "rx", .3 * Math.sin(k * PI * 4)); a("armR", "rx", -.3 * Math.sin(k * PI * 4)); } },
      fase1: { dur: 2, label: "Fase 1: una paca", f(a, k) { shove(a, k); fling(a, 0, (k - .24) / .74); } },
      fase2: { dur: 2.8, label: "Fase 2: tres seguidas", f(a, k) { for (let i = 0; i < 3; i++) { const q = (k - i * .2) / .56; if (q > 0 && q < 1) { shove(a, q, .75); fling(a, i, (q - .2) / .8); } } a("reel", "rx", k * PI * 12); } },
      attack: { dur: 2.2, label: "Fase 3: ¡a por ti!", f(a, k, t) { const w = up(k / .36), g = k > .3 ? soft((k - .3) / .7, .25, .42) : 0, e = g * g * (3 - 2 * g); a("body", "x", -.62 * e + .16 * w); a("body", "z", .56 * e - .14 * w); a("chassis", "rx", -.07 * w + .035 * e); a("chassis", "x", .018 * (w + e) * Math.sin(t * 55)); a("wheelF", "rx", 9 * k * k * 3); a("wheelB", "rx", 7 * k * k * 3); a("reel", "rx", k * k * 40); a("brows", "y", -.035 * (w + e)); a("header", "y", .16 * w); a("armL", "rx", -1.3 * e); a("armR", "rx", -1.3 * e); a("lamp", "sy", .5 * (w + e) * Math.abs(Math.sin(t * 12))); } },
      defeated: { dur: 2.2, hold: true, label: "Final contento", mood: "cuddle", f(a, k, t) { const s = up(k / .22), u = Math.max(0, Math.min(1, (k - .15) / .25)), e = u * u * (3 - 2 * u); a("chassis", "rx", .06 * s); a("chassis", "y", .07 * e * Math.abs(Math.sin(t * 4.6))); a("cab", "rz", .09 * e * Math.sin(t * 4.6)); a("brows", "y", .1 * e); a("brows", "sy", -.02 * e); a("armL", "rz", e * (2 + .3 * Math.sin(t * 9))); a("armR", "rz", -e * (2 - .3 * Math.sin(t * 9))); a("armL", "rx", .35 * e); a("armR", "rx", .35 * e); a("reel", "rx", t * 1.6); for (let i = 0; i < 3; i++) { const q = (t * .42 + i / 3) % 1; show(a, "flower" + i, e * up(q) * 1.35); a("flower" + i, "y", .75 * q); a("flower" + i, "x", .22 * Math.sin(q * 6 + i * 2)); a("flower" + i, "rz", q * 3); } } }
    },
    "pegatina": {
      gana: { dur: 1.7, label: "¡Conseguida!", f(a, k) { const q = Math.min(1, k / .42), e = 1 - Math.pow(1 - q, 3), n = k > .4 ? (k - .4) / .6 : 0; all(a, "card", .75 * (1 - e)); a("card", "ry", -PI * 2 * (1 - e)); a("card", "z", .5 * (1 - e)); a("card", "rz", .22 * (1 - e)); all(a, "fig", .22 * up(n * 1.8)); a("fig", "z", .06 * up(n * 1.8)); show(a, "shine", up(n)); a("shine", "rz", n * .9); } },
      despega: { dur: 1.9, label: "La figura se asoma", f(a, k, t) { const u = Math.max(0, Math.min(1, k / .2, (1 - k) / .2)), e = u * u * (3 - 2 * u); a("fig", "z", .2 * e); all(a, "fig", .25 * e); a("fig", "rz", .13 * e * Math.sin(t * 7)); a("fig", "ry", .4 * e * Math.sin(t * 3.4)); } }
    }
  } };
})();
