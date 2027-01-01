/* The little of a page that the kit asks for, so that Node can load it with every model: for ``look.js`` and ``flow.js``.
   It gives {K: m3d, T: THREE, from: the file of each model, CONF: config.json}. */
"use strict";
const fs = require("fs"), path = require("path"), M3D = path.join(__dirname, "..");
const CONF = JSON.parse(fs.readFileSync(path.join(M3D, "config.json"), "utf8")); global.M3D_INK = CONF.ink ? parseInt(CONF.ink.slice(1), 16) : undefined;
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
const T = global.THREE; require(path.join(M3D, "kit.js")); const K = global.m3d, from = {};
(function load(d) { fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1)).forEach(f => { const p = path.join(d, f.name); if (f.isDirectory()) return load(p); if (!/\.js$/.test(f.name)) return; const had = new Set(Object.keys(K.defs)); try { require(p); } catch (e) { console.log(`FAIL ${f.name}: ${e.stack.split("\n").slice(0, 2).join(" ")}`); process.exitCode = 1; } Object.keys(K.defs).forEach(i => { if (!had.has(i)) from[i] = p; }); }); })(path.join(M3D, "models"));

module.exports = { K, T, from, CONF };
