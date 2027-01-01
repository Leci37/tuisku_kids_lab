/* Does a moment leave its picture? Without a browser: every mesh of every scene, through the same camera as the page and the films.
 *
 *     node 3d/models/juego/estudio/marco.cjs [card …]
 *
 * 1.00 is the edge. ``top``: how high somebody alive gets, which must never pass it: a head that is cut is not understood. A thing may
 * fall in from above, and anybody may come in from the sides; but not at the ``end``, which is the picture that stays.
 */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm"), M3D = path.join(__dirname, "../../.."), JUEGO = path.join(__dirname, "..");
const ctx = new Proxy({}, { get: (t, k) => (k in t ? t[k] : () => ({ addColorStop() {}, width: 1 })), set: (t, k, v) => ((t[k] = v), true) });
global.window = global.self = global; global.document = { createElement: () => ({ width: 1, height: 1, getContext: () => ctx, style: {} }), addEventListener() {} };
for (const f of [path.join(M3D, "vendor/three.min.js"), path.join(M3D, "kit.js"), ...fs.readdirSync(JUEGO).filter(f => f.endsWith(".js")).sort().map(f => path.join(JUEGO, f))]) { vm.runInThisContext(fs.readFileSync(f, "utf8"), f); if (!global.THREE) global.THREE = require(path.join(M3D, "vendor/three.min.js")); }
const T = global.THREE, luz = fs.readFileSync(path.join(__dirname, "luz.js"), "utf8"), fov = +/PerspectiveCamera\((\d+)/.exec(luz)[1], visor = fs.readFileSync(path.join(__dirname, "visor.mjs"), "utf8"), films = fs.readFileSync(path.join(__dirname, "filmar.py"), "utf8");
const ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(m3d.defs).filter(i => i.startsWith("m-"));
/* [name, width / height, room]: the page on a computer and on a phone, as visor.mjs looks at a piece from afar, and the film. */
const room = +/wide \? ([\d.]+)/.exec(visor)[1], ALIVE = ["chispa", "tortuga", "liebre"], make = m3d.make; m3d.make = (id, o) => { const m = make(id, o); m.root.userData.alive = ALIVE.includes(id); return m; };
const size = id => { const q = new RegExp(`"${id}": \\("[^)]*?, (\\d+), (\\d+), ([-.\\d]+), ([-.\\d]+)`).exec(films); return q ? [q[1] / q[2], +q[3], +q[4]] : [1.5, 0, .12]; };
const LANDS = { "m-cinco": .6 }; /* these fall in from above: until then it does not count */
let bad = 0;
for (const id of ids) for (const st of m3d.defs[id].stages || [undefined]) {
  const d = m3d.defs[id], m = m3d.make(id, { stage: st }), f = m.rig.fit, dur = d.moves.cuenta.dur, film = size(id), eyes = [["page", 2.1, room, 0, d.up || .13], ["phone", .75, room, 0, d.up || .13], ["film", film[0], 1, film[1], film[2]]];
  const cams = eyes.map(([name, a, r, yaw, up]) => { const c = new T.PerspectiveCamera(fov, a, .1, 99), h = Math.max(f.h, f.w / a) * r, l = h / 2 / Math.tan((fov / 2) * Math.PI / 180) + f.w * .22; c.position.set(0, f.y + Math.sin(up) * l, Math.cos(up) * l); c.lookAt(0, f.y, 0); c.updateMatrixWorld(true); c.updateProjectionMatrix(); return { name, c, yaw, top: 0, at: 0, low: 0, side: 0 }; });
  const v = new T.Vector3(), all = new T.Box3();
  const look = (k, last) => { m.root.updateMatrixWorld(true); (function go(o, alive) {
    if (!o.visible) return;
    if (o.isMesh && !(o.material.transparent && o.material.opacity < .3)) { const p = o.geometry.attributes.position; if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); const e = o.matrixWorld.elements; if (o.geometry.boundingSphere.radius * Math.hypot(e[0], e[1], e[2]) > .02) for (let i = 0, n = Math.max(1, p.count >> 7); i < p.count; i += n) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); if (last) all.expandByPoint(v); const [x, y, z] = [v.x, v.y, v.z]; for (const q of cams) { v.set(x * Math.cos(q.yaw) - z * Math.sin(q.yaw), y, x * Math.sin(q.yaw) + z * Math.cos(q.yaw)).project(q.c); if ((last || (alive && k >= (LANDS[id] || 0))) && Math.abs(v.x) < 1.02 && v.y > q.top) { q.top = v.y; q.at = k; } if (last) { q.low = Math.min(q.low, v.y); q.side = Math.max(q.side, Math.abs(v.x)); } } } }
    o.children.forEach(c => go(c, alive || c.userData.alive)); })(m.root, false); };
  m.tick(.1); m.play("cuenta"); m.tick(1); for (let i = 0; i <= 40; i++) { m.tick(1 + (dur * i) / 40); look(i / 40, i === 40); }
  const cut = cams.filter(q => q.top > 1 || q.side > 1.01 || q.low < -1.01); bad += cut.length ? 1 : 0;
  console.log((cut.length ? "CUT " : "ok  ") + (id + (st ? " · " + st : "")).padEnd(38), cams.map(q => `${q.name}: top ${q.top.toFixed(2)} (k ${q.at.toFixed(2)}), end low ${(-q.low).toFixed(2)} side ${q.side.toFixed(2)}`).join(" | "));
}
console.log(bad ? bad + " cut" : "nothing is cut"); process.exit(bad ? 1 : 0);
