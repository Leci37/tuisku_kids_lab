/* Looks for jerks in every movement, from beginning to end and in every version of a scene, without a browser.

     node 3d/models/juego/estudio/fluido.cjs [<id[:version]> ...] [--all]

   ``3d/tools/flow.js`` looks at the first second of each movement, and a scene here lasts up to seven. This one also tells a jump
   from a quick movement: in a jump one picture alone goes far while the one before and the one after hardly move. It counts what
   is seen: a piece that is hidden or has no size does not. ``--all`` also says the worst place of what is right. */
"use strict";
const fs = require("fs"), path = require("path"), HERE = path.join(__dirname, ".."), M3D = path.join(HERE, "../..");
const pen = new Proxy({}, { get: (t, k) => (k in t ? t[k] : () => ({ addColorStop() {}, width: 1 })), set: (t, k, v) => ((t[k] = v), true) });
global.window = global; global.self = global; global.M3D_INK = 0x2b2140; global.M3D_FINE = .3;
global.document = { createElement: () => ({ width: 1, height: 1, getContext: () => pen, style: {} }), addEventListener() {} };
const T = (global.THREE = require(path.join(M3D, "vendor/three.min.js"))); require(path.join(M3D, "kit.js")); fs.readdirSync(HERE).filter(f => f.endsWith(".js")).sort().forEach(f => require(path.join(HERE, f)));
const K = global.m3d, arg = process.argv.slice(2), all = arg.includes("--all"), want = arg.filter(a => a[0] !== "-"), FPS = 60, v = new T.Vector3(); let bad = 0, n = 0;
for (const name of want.length ? want : Object.keys(K.defs)) {
  const [id, only] = name.split(":"), d = K.defs[id]; if (!d) { console.log("FAIL no model called " + id); bad++; continue; }
  for (const stage of only ? [only] : d.kind === "scene" && d.stages ? d.stages : [(d.stages || [undefined])[0]]) {
    const m = K.make(id, stage ? { stage } : {}); m.tick(49); const tall = Math.min(1.7, Math.max(1, new T.Box3().setFromObject(m.root).getSize(new T.Vector3()).y)), list = []; let t = 50;
    m.root.traverse(q => { if (!q.isMesh || q.isInstancedMesh || q.userData.isLine) return; if (!q.geometry.boundingSphere) q.geometry.computeBoundingSphere(); const s = q.geometry.boundingSphere, light = !!(q.material.userData && q.material.userData.solo && q.geometry.type === "PlaneGeometry"); list.push({ q, light, R: s.radius, p: [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(e => new T.Vector3(...e).multiplyScalar(s.radius).add(s.center)) }); });
    /* Seen: nothing above it is hidden and it is not a thread or a dot. The hills of a world turn round where they have no width. */
    const big = ({ q, R }) => { const e = q.matrixWorld.elements, l = [0, 4, 8].map(i => Math.hypot(e[i], e[i + 1], e[i + 2])).sort((a, b) => a - b); return l[1] * R > .025 && l[0] > .12 * l[2]; }, seen = q => { for (; q; q = q.parent) if (!q.visible) return false; return true; }, nameOf = q => { const l = []; for (; q; q = q.parent) { const a = q.userData.joint || q.name; if (a) l.push(a); } return l.slice(0, 2).join("<"); };
    for (const move of m.moves) {
      const w = d.moves[move] || K.MOVES[move], N = Math.round((w.dur || 1) * (w.loop ? 2.5 : 1) * FPS) + (w.loop ? 0 : 20), tail = list.map(() => [0, 0]); let tops = [[0], [0]], was = null; m.stop(); m.tick(t += 1); m.play(move); const from = t;
      for (let i = 0; i <= N; i++) {
        t = from + i / FPS; m.tick(t); m.root.updateMatrixWorld(true);
        const now = list.map(l => (seen(l.q) && big(l) ? l.p.map(e => v.copy(e).applyMatrix4(l.q.matrixWorld).clone()) : null));
        if (was) now.forEach((p, j) => { const [a, b] = tail[j], c = p && was[j] ? Math.max(...p.map((e, k) => e.distanceTo(was[j][k]))) : p || was[j] ? -1 : 0; if (!(c <= 1e9)) { console.log(`FAIL ${id} ${move}: a place that is not a number`); bad++; }
          const jump = b - Math.max(a, c, 0); /* the picture before this one, against its two neighbours */ const top = tops[+list[j].light]; if (jump > top[0]) tops[+list[j].light] = [jump, (i - 1) / FPS, list[j]]; tail[j] = [Math.max(b, 0), Math.max(c, 0)]; }); was = now;
      }
      n++; tops.forEach(([jump, at, piece], light) => { const over = jump > .045 * tall; if (over && !light) bad++; if (over || (all && !light)) console.log(`${over ? (light ? "luz " : "FAIL") : "ok  "} ${id}${stage ? ":" + stage : ""} ${move}: ${(jump / tall).toFixed(3)} at ${(at || 0).toFixed(2)} s of ${w.dur}${piece ? ", " + nameOf(piece.q) : ""}`); });
    }
    m.dispose();
  }
}
console.log(`${n} movements, ${bad} with a jump`); process.exit(bad ? 1 : 0);
