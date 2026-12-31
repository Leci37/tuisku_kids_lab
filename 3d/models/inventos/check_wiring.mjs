/* Checks the 3D circuit against today's diagram and the firmware: a cable drawn in the wrong pin breaks a real board.

     node 3d/models/inventos/check_wiring.mjs

   Three sources that do not know each other:
     1. web/esquema.js, by running it and following the lines it draws from each pin;
     2. laboratorio/config.h, by its #define;
     3. the 3D circuit, by joining the holes that a real breadboard joins and following the current from pin to pin.
   It is .mjs so that look.js, which loads every .js of models/, leaves it alone. */
import fs from "fs"; import path from "path"; import { createRequire } from "module"; import { fileURLToPath } from "url";
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, "../../.."), require = createRequire(import.meta.url), read = f => fs.readFileSync(path.join(root, f), "utf8");
let bad = 0; const say = (ok, text) => { if (!ok) bad++; console.log((ok ? "ok   " : "FAIL ") + text); };

/* ---------- the 3D circuit ---------- */
const pen = new Proxy({}, { get: (t, k) => (k === "measureText" ? () => ({ width: 1 }) : k in t ? t[k] : () => {}), set: (t, k, v) => { t[k] = v; return true; } });
Object.assign(globalThis, { window: globalThis, self: globalThis, document: { createElement: () => ({ width: 1, height: 1, getContext: () => pen, style: {} }), createElementNS: () => ({ style: {} }) } });
globalThis.THREE = require(path.join(root, "3d/vendor/three.min.js")); require(path.join(root, "3d/kit.js")); [...fs.readdirSync(here).filter(f => /^_.*[.]js$/.test(f)).sort(), "circuito.js"].forEach(f => require(path.join(here, f)));
const L = globalThis.m3d.lab;

/* ---------- 1. the diagram: which colour of line leaves which pin, and where it gets to ---------- */
let svg = ""; const win = {}; new Function("window", "document", read("web/esquema.js"))(win, { addEventListener() {} });
const box = { previousElementSibling: { className: "wiring-hint" }, offsetParent: null, set innerHTML(v) { svg = v; } };
function diagram(show) {
  win.Esquema.draw(box, { show, dim: [] });
  /* A pin is a circle followed by its name; the yellow ones are the ones in use. */
  const pins = [...svg.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)" r="([68])" fill="([^"]+)"[^>]*\/><text [^>]*>(\w+)<\/text>/g)].map((m, i) => ({ x: +m[1], y: +m[2], used: m[4] === "#ffd84d", name: m[5], key: (i < 15 ? "L" : "R") + (i % 15) }));
  const lines = [...svg.matchAll(/<polyline points="([^"]+)"[^>]* stroke="(#\w+)" stroke-width="5"\/>/g)].map(m => ({ color: m[2], pts: m[1].split(" ").map(p => p.split(",").map(Number)) }));
  return { pins, used: pins.filter(p => p.used).map(p => p.key).sort(), lines: lines.map(l => ({ ...l, pins: pins.filter(p => [l.pts[0], l.pts[l.pts.length - 1]].some(q => q[0] === p.x && q[1] === p.y)) })).filter(l => l.pins.length) };
}
const all = diagram(["leds", "buzzer", "mic", "sonar"]), names = { L: L.LEFT, R: L.RIGHT };
say(all.pins.length === 30 && all.pins.every(p => names[p.key[0]][+p.key.slice(1)] === p.name), "the 30 pins of the 3D board, in the order of web/esquema.js");

/* The 3D board, pin by pin: is each one really in the hole that the circuit says? */
{ const [x, y] = L.BOARD_AT, off = []; for (const s of "LR") for (let i = 0; i < 15; i++) { const h = L.hole((s === "L" ? "b" : "i") + (L.FIRST + i)); if (Math.hypot(x + (s === "L" ? -4.5 : 4.5) - h[0], y + 7 - i - h[1]) > 1e-9) off.push(s + i); } say(!off.length, "each pin of the 3D board falls in its hole (rows 15 to 29, columns b and i)" + off); }

/* ---------- 3. the current: holes joined as in a real breadboard ---------- */
const PIN = key => names[key[0]][+key.slice(1)] + (["GND", "3V3"].includes(names[key[0]][+key.slice(1)]) ? "@" + key.slice(1) + key[0] : "");
function node(name) {
  if (name.includes(".")) return name; const m = /^(l?[-+]|[a-j])(\d+)$/.exec(name); L.hole(name); if (!/[a-j]/.test(m[1])) return "rail " + m[1];
  const side = m[1] < "f" ? "L" : "R", i = +m[2] - L.FIRST; return i >= 0 && i < 15 ? "pin " + PIN(side + i) : `row ${side}${m[2]}`;
}
function net(groups) {
  const up = {}, find = n => (up[n] === undefined || up[n] === n ? n : find(up[n])), join = (a, b) => { up[find(a)] = find(b); }, parts = [], taken = {}, twice = [];
  for (let i = 0; i < 15; i++) { taken["b" + (L.FIRST + i)] = taken["i" + (L.FIRST + i)] = "board"; }
  groups.flatMap(g => L.CIRCUIT[g]).forEach(s => s.parts.forEach(q => { for (const h of [q.a, q.b]) { if (taken[h]) twice.push(h); taken[h] = 1; } if (q.cable !== undefined) join(node(q.a), node(q.b)); else parts.push(q); }));
  const same = (a, b) => find(a) === find(b); return { same, parts, twice, find };
}
const every = net(["leds", "buzzer", "mic", "sonar"]), { same, parts } = every;
say(!every.twice.length, "no hole has two legs in it " + every.twice);
const GND = "pin GND@6R";

/* ---------- 2. the firmware ---------- */
const define = {}; read("laboratorio/config.h").replace(/^#define (PIN_\w+)\s+(\w+)/gm, (_, k, v) => { define[k] = v; return ""; });
console.log("config.h: " + Object.entries(define).map(e => e.join(" = ")).join(", "));

const led = n => parts.find(q => q.name === n), hex = c => "#" + c.toString(16).padStart(6, "0"), cableAt = pin => Object.values(L.CIRCUIT).flat().flatMap(s => s.parts).find(q => q.cable !== undefined && node(q.a) === "pin " + pin) || { cable: 0 };
const lineAt = key => all.lines.filter(l => l.pins.some(p => p.key === key));
console.log("\nCable by cable: the pin of config.h, the pin and the colour of esquema.js, and the way the current goes in 3D");
for (const [name, macro, key, color] of [["red", "PIN_RED", "R7", "#ff4f4f"], ["yellow", "PIN_YELLOW", "R8", "#e0a800"], ["green", "PIN_GREEN", "R9", "#22d47b"]]) {
  const pin = PIN(key), q = led(name), res = parts.find(p => p.resistor === "220 Ω" && [p.a, p.b].some(h => same(node(h), node(q.a))));
  const goes = res && [res.a, res.b].some(h => same(node(h), "pin " + pin)) && !same(node(q.a), "pin " + pin);
  say(define[macro] === pin && lineAt(key).some(l => l.color === color) && hex(cableAt(pin).cable) === color && goes && same(node(q.b), GND), `${macro} = ${define[macro]} · diagram ${pin} ${lineAt(key).map(l => l.color)} · 3D ${pin} → cable ${hex(cableAt(pin).cable)} → 220 Ω → long leg of the ${name} LED; short leg → blue line → GND`);
}
{ const b = parts.find(q => q.buzzer); say(define.PIN_BUZZER === "D8" && lineAt("R10").length && same(node(b.a), "pin D8") && same(node(b.b), GND), `PIN_BUZZER = ${define.PIN_BUZZER} · diagram D8 ${lineAt("R10").map(l => l.color)} · 3D + in the hole of D8, − → blue line → GND (its own legs, without a cable)`); }
{ const c = lineAt("R6"); say(c.length && c.every(l => l.color === "#23214a") && same("rail -", GND) && hex(cableAt("GND@6R").cable) === "#23214a", `blue line · diagram GND of the right ${c[0] && c[0].color} · 3D blue line → black cable → the GND between 3V3 and D5`); }
for (const [leg, key, color, macro] of [["mic.OUT", "L0", "#00897b", "PIN_MIC"], ["mic.GND", "L9", "#23214a"], ["mic.VCC", "L10", "#e53935"]]) say((!macro || define[macro] === PIN(key)) && lineAt(key).some(l => l.color === color) && hex(cableAt(PIN(key)).cable) === color && same(leg, "pin " + PIN(key)), `${macro ? macro + " = " + define[macro] + " · " : ""}diagram ${PIN(key)} ${lineAt(key).map(l => l.color)} · 3D ${leg} → cable ${hex(cableAt(PIN(key)).cable)} → ${PIN(key)}`);
say(lineAt("L14").some(l => l.color === "#e53935") && same("sonar.VCC", "pin VIN"), "diagram VIN #e53935 · 3D sonar.VCC → red cable → VIN (5 V)");
say(same("sonar.GND", GND), "diagram GND · 3D sonar.GND → black cable → blue line → GND");
say(define.PIN_TRIG === "D1" && lineAt("R1").some(l => l.color === "#fb8c00") && hex(cableAt("D1").cable) === "#fb8c00" && same("sonar.TRIG", "pin D1"), `PIN_TRIG = ${define.PIN_TRIG} · diagram D1 ${lineAt("R1").map(l => l.color)} · 3D sonar.TRIG → orange cable → D1`);
{ const k1 = parts.find(q => q.resistor === "1 kΩ"), k2 = parts.find(q => q.resistor === "2 kΩ"), has = (q, n) => [q.a, q.b].some(h => same(node(h), n));
  say(define.PIN_ECHO === "D2" && lineAt("R2").some(l => l.color === "#8e24aa") && hex(cableAt("D2").cable) === "#8e24aa" && has(k1, "sonar.ECHO") && has(k1, "pin D2") && !same("sonar.ECHO", "pin D2"), `PIN_ECHO = ${define.PIN_ECHO} · diagram D2 ${lineAt("R2").map(l => l.color)} · 3D sonar.ECHO → 1 kΩ → D2: the 5 V never reach D2 without the resistor`);
  say(has(k2, "pin D2") && has(k2, GND), "diagram 2 kΩ between D2 and GND · 3D 2 kΩ from D2 to the blue line → GND"); }
/* Nothing else is joined by mistake. */
{ const ends = ["pin 3V3@10L", "pin VIN", "pin A0", "pin D1", "pin D2", "pin D5", "pin D6", "pin D7", "pin D8", GND], shorts = []; ends.forEach((a, i) => ends.slice(i + 1).forEach(b => { if (same(a, b)) shorts.push(a + " = " + b); })); say(!shorts.length, "no short circuit between pins " + shorts); }
/* The yellow pins and each scene against the diagram that its page draws. */
for (const [scene, page, groups] of [["montaje-semaforo", "semaforo.js", ["leds", "buzzer"]], ["montaje-sonometro", "sonometro.js", ["mic", "leds"]], ["montaje-fantasmas", "fantasmas.js", ["sonar", "leds", "buzzer"]]]) {
  const shown = /show: \[([^\]]+)\]/.exec(read("web/" + page))[1].match(/\w+/g), mine = [...new Set(groups.flatMap(g => L.CIRCUIT[g]).map(s => s.pin))].sort(), today = diagram(shown).used;
  say(shown.sort().join() === [...groups].sort().join() && mine.join() === today.join(), `${scene}: the same pins in yellow as in web/${page}: ${today.map(PIN).join(" ")}`);
}
console.log(bad ? `\n${bad} FAIL` : "\nall ok"); process.exitCode = bad ? 1 : 0;
