/* How much room each move of a piece alone needs, so that the page's camera gives it: a head that leaves the picture when it jumps,
 * or the hand of a greeting on a phone, is not understood. Without a browser.
 *
 *     node 3d/models/juego/estudio/encuadre.cjs            writes encuadre.js
 *     node 3d/models/juego/estudio/encuadre.cjs --check    says what is cut with the encuadre.js there is, or whether it is old
 *
 * For each move, two looks (a wide page and a phone): [room, how much higher it looks]. Only the moves that need it are written. The
 * scenes have their own picture, which marco.cjs watches.
 */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm"), M3D = path.join(__dirname, "../../.."), JUEGO = path.join(__dirname, ".."), OUT = path.join(__dirname, "encuadre.js"), check = process.argv.includes("--check");
const ctx = new Proxy({}, { get: (t, k) => (k in t ? t[k] : () => ({ addColorStop() {}, width: 1 })), set: (t, k, v) => ((t[k] = v), true) });
global.window = global.self = global; global.document = { createElement: () => ({ width: 1, height: 1, getContext: () => ctx, style: {} }), addEventListener() {} }; global.M3D_FINE = .3;
global.THREE = require(path.join(M3D, "vendor/three.min.js"));
for (const f of [path.join(M3D, "kit.js"), ...fs.readdirSync(JUEGO).filter(f => f.endsWith(".js")).sort().map(f => path.join(JUEGO, f))]) vm.runInThisContext(fs.readFileSync(f, "utf8"), f);
const T = THREE, luz = fs.readFileSync(path.join(__dirname, "luz.js"), "utf8"), TAN = Math.tan(+/PerspectiveCamera\((\d+)/.exec(luz)[1] / 2 * Math.PI / 180), visor = fs.readFileSync(path.join(__dirname, "visor.mjs"), "utf8");
const num = re => { const q = re.exec(visor); if (!q) throw new Error("visor.mjs has changed: " + re); return +q[1]; }, REST = num(/REST = ([\d.]+)/), TIGHT = num(/TIGHT = ([\d.]+)/), OUTWARDS = num(/OUTWARDS = ([\d.]+)/);
/* The tablet is in the wide look: its sides are nearer. */
const LOOKS = [{ as: [2.1, 1.25], rest: REST }, { as: [390 / 523, 360 / 500], rest: REST * TIGHT }], YAW = .4, FPS = 15, /* a thing that seems to need more than this is throwing small sparks and stars: going after them would leave it tiny, so only what is big counts */ FLIES = 1.86;
/* These fall in from above, or fly away: until they stop it does not count. */
const LANDS = { examen: ["cae"], pacaMini: ["bota"], paca: ["bota"], brocoli: ["bota"] };
const box = o => { const b = new T.Box3(), q = new T.Box3(); o.updateMatrixWorld(true); o.traverse(c => { if (!c.isMesh || c.userData.isLine || c.userData.loose) return; for (let p = c; p; p = p.parent) if (!p.visible) return; if (!c.geometry.boundingBox) c.geometry.computeBoundingBox(); b.union(q.copy(c.geometry.boundingBox).applyMatrix4(c.matrixWorld)); }); const s = b.getSize(new T.Vector3()), c = b.getCenter(new T.Vector3()); return { h: s.y, w: Math.max(s.x, s.z), y: c.y }; };
/* The same sum as ``aim`` in luz.js, for points already turned. */
function edges(pts, f, a, room, dy, up) {
  const h = Math.max(f.h, f.w / a) * room, d = h / 2 / TAN + f.w * .22, s = Math.sin(up), c = Math.cos(up); let top = -9, low = 9, side = 0;
  for (let i = 0; i < pts.length; i += 3) { const y = pts[i + 1] - f.y - dy, z = pts[i + 2], far = d - y * s - z * c, v = (y * c - z * s) / far / TAN; if (v > top) top = v; if (v < low) low = v; side = Math.max(side, Math.abs(pts[i]) / far / TAN / a); }
  return { top, low, side };
}
const table = {}, cut = []; let moves = 0;
const old = check ? (fs.existsSync(OUT) ? JSON.parse(/=\s*(\{[\s\S]*\});/.exec(fs.readFileSync(OUT, "utf8"))[1]) : {}) : null;
for (const id of Object.keys(m3d.defs)) {
  const d = m3d.defs[id]; if (d.kind === "scene") continue; const up = d.up || .13;
  for (const mv of m3d.make(id).moves) {
    moves++; const m = m3d.make(id), f = m.rig.fit || box(m.root), g = new T.Group(), v = new T.Vector3(), steps = [], bulky = [], lands = (LANDS[id] || []).includes(mv); g.rotation.y = -YAW; g.add(m.root); m.tick(.5); m.play(mv);
    for (let t = .5; m.now && t < 4.5;) { t += 1 / FPS; m.tick(t); g.updateMatrixWorld(true); const pts = [], big = []; m.root.traverseVisible(o => { if (!o.isMesh || o.userData.loose || (o.material.transparent && o.material.opacity < .5)) return; const p = o.geometry.attributes.position; if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); const bulk = o.geometry.boundingSphere.radius * o.matrixWorld.getMaxScaleOnAxis() > .3 * f.h; for (let k = 0; k < p.count; k += Math.max(1, p.count >> 6)) { v.fromBufferAttribute(p, k).applyMatrix4(o.matrixWorld); pts.push(v.x, v.y, v.z); if (bulk) big.push(v.x, v.y, v.z); } }); steps.push(pts); bulky.push(big); }
    const sure = q => [].concat(...(lands ? q.slice(-8) : q)), every = sure(steps), chosen = [], solve = (look, all) => { let room = look.rest, dy = 0; for (let n = 0; n < 14; n++) for (const a of look.as) { const e = edges(all, f, a, room, dy, up), tall = (e.top - e.low) / 1.84; if (tall > 1) room *= tall; if (e.side > .95) room *= e.side / .95; const h = Math.max(f.h, f.w / a) * room / 2, more = edges(all, f, a, room, dy, up); if (more.top > .9) dy += (more.top - .9) * h; else if (more.low < -.93) dy += (more.low + .93) * h; } return [+room.toFixed(2), +dy.toFixed(2)]; };
    const cam = LOOKS.map((look, i) => { const c = solve(look, every); chosen[i] = c[0] > (d.kind === "pet" ? 2 : FLIES) ? bulky : steps; if (chosen[i] === steps) return c; const b = solve(look, sure(bulky)); return b[0] > look.rest * 1.2 ? b : [+(look.rest * 1.2).toFixed(2), b[1]]; });
    if (cam.some((c, i) => c[0] > LOOKS[i].rest + .015 || Math.abs(c[1]) > .01)) (table[id] = table[id] || {})[mv] = cam;
    if (check) { const has = (old[id] || {})[mv] || LOOKS.map(l => [l.rest, 0]);
      /* The camera takes its time to arrive: it is watched picture by picture, as the page does it. */
      LOOKS.forEach((look, i) => { for (const a of look.as) { let room = look.rest, dy = 0, worst = 0, at = 0; chosen[i].forEach((pts, n) => { const k = 1 - Math.exp(-OUTWARDS / FPS); room += (has[i][0] - room) * k; dy += (has[i][1] - dy) * k; if (!pts.length || (lands && n < steps.length - 8)) return; const e = edges(pts, f, a, room, dy, up), w = Math.max(e.top, -e.low, e.side); if (w > worst) { worst = w; at = n / FPS; } }); if (worst > 1.03) cut.push(`${id} ${mv}, ${a.toFixed(2)} wide: ${worst.toFixed(2)} at ${at.toFixed(2)} s`); } }); }
  }
}
const text = `/* Made by encuadre.cjs: how much room the page's camera gives each move, [wide page, phone], each [room, how much higher]. */\nwindow.ENCUADRE = ${JSON.stringify(table).replace(/\},/g, "},\n")};\n`;
if (check) { const stale = fs.readFileSync(OUT, "utf8").replace(/\r/g, "") !== text; cut.forEach(c => console.log("CUT", c)); console.log(moves, "moves,", cut.length || "nothing", "cut,", stale ? "encuadre.js is OLD: run it without --check" : "encuadre.js up to date"); process.exit(cut.length || stale ? 1 : 0); }
fs.writeFileSync(OUT, text); console.log(moves, "moves,", Object.values(table).reduce((n, q) => n + Object.keys(q).length, 0), "need room,", text.length, "bytes");
