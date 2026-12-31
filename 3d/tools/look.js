/* Looks at the models without a browser: draws a contact sheet with its own small painter and checks each model.

     node 3d/tools/look.js <out.png> <id[:stage]> [<id> ...] [--moves wave,jump | --moods | --paint] [--k .2,.45,.7] [--px 190]

   One row per model: front, three quarters, side, back and its movements halfway (or, with ``--k``, one movement at several
   instants). It says what each cell is, the triangles, and FAILS if a model breaks a rule of README.md that can be
   measured. It needs no turn and takes a few seconds, so use it after every change; ``ver.py`` (a real browser) is for the
   end, when the model is right. ``K.text`` and glass come out simplified here. */
"use strict";
const fs = require("fs"), path = require("path"), zlib = require("zlib"), ROOT = path.join(__dirname, "../.."), M3D = path.join(__dirname, "..");
const CONF = JSON.parse(fs.readFileSync(path.join(M3D, "config.json"), "utf8")); global.M3D_INK = CONF.ink ? parseInt(CONF.ink.slice(1), 16) : undefined;
const LIMIT = { pet: [9000, 30], boss: [12000, 35], thing: [2500, 8], icon: [1500, 4], scene: [25000, 40] };

/* ---------- the little of a page that the kit asks for ---------- */
function parse(text) {
  const root = { tagName: "#doc", children: [], a: {} }, stack = [root], byId = {};
  text.replace(/<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<![^>]*>/g, "").replace(/<(\/?)([\w:-]+)((?:\s+[\w:-]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>/g, (_, end, tag, at, self) => {
    if (end) { stack.pop(); return ""; }
    const e = { tagName: tag, a: {}, children: [], style: {}, parentNode: stack[stack.length - 1] };
    at.replace(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g, (q, k, v, w) => { e.a[k] = v === undefined ? w : v; return ""; });
    (e.a.style || "").split(";").forEach(r => { const i = r.indexOf(":"); if (i > 0) e.style[r.slice(0, i).trim().replace(/-(\w)/g, (q, c) => c.toUpperCase())] = r.slice(i + 1).trim(); });
    e.getAttribute = k => (k in e.a ? e.a[k] : null); e.childNodes = e.children; e.nodeType = 1; if (e.a.id) byId[e.a.id] = e;
    e.querySelectorAll = s => { const o = []; (function f(n) { n.children.forEach(c => { if (s === "*" || s.split(",").some(t => t.trim() === c.tagName)) o.push(c); f(c); }); })(e); return o; }; e.querySelector = s => e.querySelectorAll(s)[0] || null;
    stack[stack.length - 1].children.push(e); if (!self) stack.push(e); return "";
  });
  const find = s => (s[0] === "#" ? byId[s.slice(1)] : root.children[0].querySelector(s)) || null;
  return { documentElement: root.children[0], getElementById: i => byId[i] || null, querySelector: find };
}
global.window = global; global.self = global;
global.DOMParser = class { parseFromString(t) { return parse(t); } };
const pen = new Proxy({}, { get: (t, k) => (k === "measureText" ? s => ({ width: String(s).length * 60 }) : k in t ? t[k] : () => {}), set: (t, k, v) => { t[k] = v; return true; } });
global.document = { createElement: () => ({ width: 1, height: 1, getContext: () => pen, style: {} }), createElementNS: () => ({ style: {} }) };
global.THREE = require(path.join(M3D, "vendor/three.min.js"));
const T = global.THREE, INKC = [16, 8, 0].map(s => ((global.M3D_INK || 0x16263a) >> s & 255) / 255); require(path.join(M3D, "kit.js")); const K = global.m3d, from = {};
(function load(d) { fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1)).forEach(f => { const p = path.join(d, f.name); if (f.isDirectory()) return load(p); if (!/\.js$/.test(f.name)) return; const had = new Set(Object.keys(K.defs)); try { require(p); } catch (e) { console.log(`FAIL ${f.name}: ${e.stack.split("\n").slice(0, 2).join(" ")}`); process.exitCode = 1; } Object.keys(K.defs).forEach(i => { if (!had.has(i)) from[i] = p; }); }); })(path.join(M3D, "models"));

/* ---------- the painter: triangles with a depth buffer, twice the size and then halved ---------- */
const shown = o => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; };
function boxOf(root) { const b = new T.Box3(), v = new T.Vector3(); root.updateMatrixWorld(true); root.traverse(m => { if (!m.isMesh || !shown(m)) return; const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) b.expandByPoint(v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld)); }); return b; }
function draw(root, fit, yaw, up, px, room) {
  const W = px * 2, col = new Float32Array(W * W * 3), z = new Float32Array(W * W).fill(-1e9), cam = new T.PerspectiveCamera(26, 1, .1, 100), d = fit.h * room / 2 / Math.tan(13 * Math.PI / 180);
  for (let i = 0; i < W * W; i++) { const g = (i / W | 0) / W; col[i * 3] = .8 + .12 * g; col[i * 3 + 1] = .92 + .04 * g; col[i * 3 + 2] = 1; }
  cam.position.set(Math.sin(yaw) * Math.cos(up) * d, fit.y + Math.sin(up) * d, Math.cos(yaw) * Math.cos(up) * d); cam.lookAt(0, fit.y, 0); cam.updateMatrixWorld(true); const V = cam.matrixWorldInverse, f = W / 2 / Math.tan(13 * Math.PI / 180);
  const L = new T.Vector3(-3.5, 8, 6).normalize().transformDirection(V), U = new T.Vector3(0, 1, 0).transformDirection(V), a = new T.Vector3(), n = new T.Vector3(), list = []; root.updateMatrixWorld(true);
  root.traverse(m => { if (m.isMesh && shown(m) && m.material.visible !== false) list.push(m); }); list.sort((p, q) => !!p.material.transparent - !!q.material.transparent);
  for (const m of list) {
    const MV = new T.Matrix4().multiplyMatrices(V, m.matrixWorld), Q = new T.Matrix3().getNormalMatrix(MV), g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry, P = g.attributes.position, N = g.attributes.normal, C = g.attributes.color, line = m.userData.isLine, glass = m.material.transparent, one = m.material.color, al = glass ? m.material.opacity * (m.material.map ? .35 : 1) : 1, flip = MV.determinant() < 0;
    for (let t = 0; t < P.count; t += 3) {
      const X = [], Y = [], D = [], S = []; let out = false;
      for (let j = 0; j < 3; j++) { a.fromBufferAttribute(P, t + j).applyMatrix4(MV); n.fromBufferAttribute(N, t + j).applyMatrix3(Q).normalize(); if (line) a.addScaledVector(n, .026); if (a.z > -.05) out = true; X.push(W / 2 + a.x * f / -a.z); Y.push(W / 2 - a.y * f / -a.z); D.push(1 / a.z);
        if (!line) { const di = Math.max(0, n.dot(L)), h = .5 + .5 * n.dot(U), sp = Math.pow(Math.max(0, n.x * L.x * .5 + n.y * L.y * .5 + n.z * (L.z + 1) * .5), 50) * .14, k = .74 * (.86 + .14 * h) + .5 * di; S.push((C ? C.getX(t + j) : one ? one.r : 1) * k + sp, (C ? C.getY(t + j) : one ? one.g : 1) * k + sp, (C ? C.getZ(t + j) : one ? one.b : 1) * k + sp); } }
      if (out) continue; const ar = (X[1] - X[0]) * (Y[2] - Y[0]) - (X[2] - X[0]) * (Y[1] - Y[0]), front = flip ? ar > 0 : ar < 0; if (!ar || (line ? front : !front && m.material.side !== T.DoubleSide)) continue;
      const x0 = Math.max(0, Math.floor(Math.min(...X))), x1 = Math.min(W - 1, Math.ceil(Math.max(...X))), y0 = Math.max(0, Math.floor(Math.min(...Y))), y1 = Math.min(W - 1, Math.ceil(Math.max(...Y)));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const u = ((X[1] - x) * (Y[2] - y) - (X[2] - x) * (Y[1] - y)) / ar, v = ((X[2] - x) * (Y[0] - y) - (X[0] - x) * (Y[2] - y)) / ar, w = 1 - u - v; if (u < 0 || v < 0 || w < 0) continue;
        const de = -(u * D[0] + v * D[1] + w * D[2]), i = y * W + x; if (de <= z[i]) continue; if (!glass) z[i] = de;
        for (let c = 0; c < 3; c++) { const s = line ? INKC[c] : Math.min(1, u * S[c] + v * S[3 + c] + w * S[6 + c]); col[i * 3 + c] = col[i * 3 + c] * (1 - al) + s * al; }
      }
    }
  }
  const o = Buffer.alloc(px * px * 3); for (let y = 0; y < px; y++) for (let x = 0; x < px; x++) for (let c = 0; c < 3; c++) { const i = (y * 2 * W + x * 2) * 3 + c; o[(y * px + x) * 3 + c] = Math.round(255 * Math.min(1, (col[i] + col[i + 3] + col[i + W * 3] + col[i + W * 3 + 3]) / 4)); } return o;
}
function png(file, w, h, rgb) {
  const crc = b => { let c = ~0; for (const x of b) { c ^= x; for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1; } return ~c >>> 0; }, chunk = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), o = Buffer.alloc(8); o.writeUInt32BE(d.length); const e = Buffer.alloc(4); e.writeUInt32BE(crc(b)); return Buffer.concat([o.subarray(0, 4), b, e]); };
  const head = Buffer.alloc(13); head.writeUInt32BE(w); head.writeUInt32BE(h, 4); head[8] = 8; head[9] = 2; const raw = Buffer.alloc((w * 3 + 1) * h); for (let y = 0; y < h; y++) rgb.copy(raw, y * (w * 3 + 1) + 1, y * w * 3, (y + 1) * w * 3);
  fs.writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", head), chunk("IDAT", zlib.deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]));
}

/* ---------- what can be measured ---------- */
const pose = m => { const o = []; m.root.traverse(n => { if (n.userData.joint) o.push(...n.position.toArray(), n.rotation.x, n.rotation.y, n.rotation.z, ...n.scale.toArray()); }); return o; };
const gap = (a, b) => a.reduce((s, v, i) => Math.max(s, Math.abs(v - b[i])), 0);
/* One model of each, used again for every picture: making it is what takes time. */
const made = {}; function at(id, o, move, k) { const key = id + JSON.stringify(o), m = made[key] = made[key] || K.make(id, o); m.stop().setMood("happy"); m.tick(.4); if (move) { m.play(move); m.tick(1); m.tick(1 + (K.defs[id].moves[move] || K.MOVES[move]).dur * k); } return m; }
function check(id, stage) {
  const d = K.defs[id], bad = [], m = K.make(id, { stage }), s = m.stats(), [lt, lj] = LIMIT[d.kind], b = boxOf(m.root), size = b.getSize(new T.Vector3());
  if (s.tris > lt) bad.push(`${s.tris} triangles, over ${lt}`); let joints = 0; m.root.traverseVisible(q => { if (q.isMesh && !q.userData.isLine) joints++; }); if (joints > lj) bad.push(`${joints} joints that draw, over ${lj}`);
  if (![size.x, size.y, size.z].every(v => isFinite(v) && v > 0)) bad.push("no size: some coordinate is not a number"); if (d.kind !== "scene" && b.min.y < -.12) bad.push(`goes ${(-b.min.y).toFixed(2)} below the ground`);
  if (d.today) { const f = path.join(ROOT, CONF.today, d.today.replace("{stage}", stage)); if (!fs.existsSync(f)) bad.push("no drawing " + d.today); }
  if (!/^[^\n]+$/.test(d.name || "")) bad.push("no name");
  for (const mv of m.moves) { let most = 0; const rest = pose(at(id, { stage })); for (const k of [.2, .45, .7]) { const p = pose(at(id, { stage }, mv, k)); if (p.some(v => !isFinite(v))) bad.push(`${mv}: not a number`); most = Math.max(most, gap(p, rest)); } if (most < .05) bad.push(`${mv}: nothing moves`); }
  if (["pet", "boss"].includes(d.kind)) { if (!m.rig.joints.armL) bad.push("no armL joint: it cannot wave"); else { const r = pose(at(id, { stage }, "wave", .3)); if (gap(r, pose(at(id, { stage }, "wave", .5))) < .1) bad.push("wave: the arm is still"); } if (d.kind === "pet" && !Object.keys(d.moves).length) bad.push("no move of its own"); if (d.kind === "boss" && !(d.moves.attack && d.moves.defeated)) bad.push("needs its own attack and defeated"); if (d.kind === "pet") for (const n of ["head", "eyes", "neck", "chest", "back"]) if (!m.anchors[n]) bad.push("no anchor " + n); }
  const first = pose(at(id, { stage }, m.moves[0], .45)); delete made[id + JSON.stringify({ stage })]; if (["thing", "icon"].includes(d.kind) && !m.anchors.eyes) bad.push("no eyes anchor"); if (gap(first, pose(at(id, { stage }, m.moves[0], .45))) > 0) bad.push("not the same twice: something is random");
  const src = fs.readFileSync(from[id], "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|\s)\/\/.*$/gm, "$1"); if (/console\.|fetch\(|localStorage|Math\.random|Date\.now/.test(src)) bad.push("uses console, network, storage, random or the clock");
  return { s, joints, size, bad };
}

const arg = process.argv.slice(2), opt = {}, names = []; let i = 0; const out = arg[i++];
for (; i < arg.length; i++) { if (/^--(moves|k|px)$/.test(arg[i])) opt[arg[i].slice(2)] = arg[++i]; else if (/^--/.test(arg[i])) opt[arg[i].slice(2)] = true; else names.push(arg[i]); }
if (!out || !names.length) { console.log("node 3d/tools/look.js <out.png> <id[:stage]> ... [--moves a,b] [--moods] [--paint] [--k .2,.45,.7] [--px 190]\nmodels: " + Object.keys(K.defs).join(" ")); process.exit(2); }
const px = +(opt.px || (names.length > 6 ? 140 : 180)), ks = String(opt.k || .45).split(",").map(Number), rows = [];
for (const w of names) { let small = false;
  const [id, st] = w.split(":"), d = K.defs[id]; if (!d) { console.log(`FAIL no model called ${id}`); process.exitCode = 1; continue; } const stage = st || (d.stages ? d.stages[0] : "adulta"), r = check(id, stage), base = K.make(id, { stage }); base.tick(.4); if (!base.moods.length && base.anchors.eyes) small = true;
  const b = boxOf(base.root), fit = { h: Math.max(b.max.y - b.min.y, ...[b.max.x, -b.min.x, b.max.z, -b.min.z].map(v => v * 1.9), .2), y: (b.max.y + b.min.y) / 2 }, cells = [], put = (label, m, yaw, room = 1.25) => cells.push([label, draw(m.root, room > 1.5 ? { h: fit.h, y: fit.y + fit.h * .2 } : fit, yaw, .12, px, room)]);
  put("front", base, 0); put("3/4", base, .75); put("side", base, 1.57); put("back", base, 3.14);
  if (small) put("eyes", at(id, { stage, eyes: true }), .15); if (opt.moods) base.moods.forEach(q => put(q, at(id, { stage }).setMood(q).tick(.4), 0)); else if (opt.paint) ["rainbow", "silhouette"].forEach(q => { put(q, at(id, { stage, paint: q }), .3); });
  else (opt.moves ? opt.moves.split(",") : base.moves).filter(q => base.moves.includes(q)).forEach(q => (opt.k ? ks : [q === "wave" ? .6 : .45]).forEach(k => put(ks.length > 1 ? q + "@" + k : q, at(id, { stage }, q, k), .3, 1.7)));
  console.log(`${r.bad.length ? "FAIL" : "ok"} ${id}:${stage} ${d.kind} · ${r.s.tris} triangles · ${r.joints} joints · ${r.size.x.toFixed(2)} x ${r.size.y.toFixed(2)} x ${r.size.z.toFixed(2)}${r.bad.map(q => "\n   - " + q).join("")}\n   row ${rows.length + 1}: ${cells.map(c => c[0]).join(" | ")}`); if (r.bad.length) process.exitCode = 1; rows.push(cells);
}
if (rows.length) { const cols = Math.max(...rows.map(r => r.length)), w = cols * px, h = rows.length * px, img = Buffer.alloc(w * h * 3, 255); rows.forEach((r, j) => r.forEach((c, q) => { for (let y = 0; y < px; y++) c[1].copy(img, ((j * px + y) * w + q * px) * 3, y * px * 3, (y + 1) * px * 3); })); png(out, w, h, img); console.log(out, `${w} x ${h}`); }
