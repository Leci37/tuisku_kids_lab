/* Looks for jerks: what moves must go from one picture to the next without jumps, also when a move cuts another one short.

     node 3d/tools/flow.js <id[:stage]> [<id> ...] [--most .3]

   It asks for every move of each model, first whole and then one on top of another, at 60 pictures a second, and says the biggest jump of any piece
   between two pictures, in which move and how far into it. It FAILS over ``--most`` (more in a model taller than 1.6, in proportion): then a ``f(a, k, t)`` goes from one value to
   another at once (look for a ``k < .35 ? … : 0``). ``attack`` and ``hit`` are quick: they come near .25 and are right. */
"use strict";
const { K, T } = require("./page.js"), arg = process.argv.slice(2), at = arg.indexOf("--most"), most = at < 0 ? .3 : +arg.splice(at, 2)[1]; let bad = 0;
for (const name of arg) {
  const [id, stage] = name.split(":"), m = K.make(id, stage ? { stage } : {}); if (!m) { console.log(`FAIL no model called ${id}`); bad++; continue; }
  const pieces = [], v = new T.Vector3(); m.root.traverse(n => { if (n.isMesh && !n.userData.isLine) { n.geometry.computeBoundingSphere(); const c = n.geometry.boundingSphere; pieces.push([n, [[1, 0, 0], [0, 1, 0]].map(d => new T.Vector3(...d).multiplyScalar(c.radius).add(c.center))]); } });
  const seen = n => { for (let q = n; q; q = q.parent) if (!q.visible) return false; return true; }, jump = {}, moves = m.moves.filter(n => !["appear", "vanish"].includes(n)); let t = 0, was = null; const tall = new T.Box3().setFromObject(m.root).getSize(v.clone()).y, top = most * Math.max(1, tall / 1.6);
  const when = {}; let end = 40; for (const n of moves) { when[end] = n; end += Math.ceil(Math.min(8, ((K.defs[id].moves || {})[n] || K.MOVES[n]).dur || 1) * 60) + 30; } for (const n of moves) { when[end] = n; end += 64; }
  for (let i = 0; i < end + 60; i++) {
    t += 1 / 60; if (when[i]) m.play(when[i]); m.tick(t); m.root.updateMatrixWorld(true); const now = pieces.map(([n, p]) => (seen(n) ? p.map(q => v.copy(q).applyMatrix4(n.matrixWorld).clone()) : null));
    if (was) now.forEach((p, j) => p && was[j] && p.forEach((q, e) => { const d = q.distanceTo(was[j][e]), w = m.now ? m.now.n : "still"; if (!(d >= 0)) { console.log(`FAIL ${name}: a place that is not a number, in ${w}`); bad++; } if (!jump[w] || d > jump[w][0]) jump[w] = [d, m.now && m.now.at !== null ? t - m.now.at : 0]; })); was = now;
  }
  const all = Object.entries(jump).sort((a, b) => b[1][0] - a[1][0]), over = all.filter(q => q[1][0] > top); if (over.length) bad++;
  console.log(`${over.length ? "FAIL" : "ok  "} ${name}: ${(over.length ? over : all.slice(0, 1)).map(([w, [d, s]]) => `${w} ${d.toFixed(2)} at ${s.toFixed(2)} s`).join(", ")}`);
}
process.exit(bad ? 1 : 0);
