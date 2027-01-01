/* node prueba_visor.cjs [visor.mjs]: the page's own program without a browser, with a pretend page, studio and database.
   The marks of the owner are not lost (database ready, slow and down), the piece stops with a still finger, and a slow world gets lighter.
   After the test of the common viewer (pruebas/2026-12-30_mascotas_3d/prueba_visor.js), which has the same way of saving. */
const fs = require("fs"), path = require("path"), vm = require("vm"), code = fs.readFileSync(process.argv[2] || path.join(__dirname, "visor.mjs"), "utf8"), ID = "chispa", KEY = "m3d-lab-juego";
/* A clock of its own: the result does not depend on how busy the computer is. */
let now = 0, turnNo = 0, line = []; const later = (f, t) => { line.push({ at: now + (t || 0), n: ++turnNo, f }); return turnNo; }, forget = n => { line = line.filter(q => q.n !== n); }, breathe = () => new Promise(r => setImmediate(r)), sleep = t => new Promise(r => later(r, t));
async function wait(t) { const end = now + t; await breathe(); for (;;) { const q = line.filter(q => q.at <= end).sort((a, b) => a.at - b.at || a.n - b.n)[0]; if (!q) break; forget(q.n); now = Math.max(now, q.at); q.f(); await breathe(); } now = end; }
let bad = 0; const ok = (name, good, more = "") => { if (!good) bad++; console.log((good ? "ok    " : "FALLA ") + name + (more ? " · " + more : "")); };
const names = [...code.match(/NAMES = \{([\s\S]*?)\}/)[1].matchAll(/["']?([\w-]+)["']?\s*:/g)].map(q => q[1]);
/* ``disk``: what stays in the browser between visits; ``base``: what the database holds. */
function visit(disk, base, mode = {}) {
  const make = id => { const made = { id, value: "", textContent: "", innerHTML: "", className: "", style: {}, dataset: {}, clientWidth: 1280, clientHeight: 600, on: {}, classList: { add() {}, remove() {}, toggle(n, x) { made.on[n] = x; } }, append(s) { later(() => s.onload && s.onload(), 0); }, setAttribute() {}, getAttribute: () => "false", closest: () => make("m"), scrollIntoView() {}, setPointerCapture() {}, addEventListener() {}, get firstElementChild() { return this.first || (this.first = make(id + ">")); } }; return made; };
  const els = new Map(), el = id => { if (!els.has(id)) els.set(id, make(id)); return els.get(id); }, v = { sets: 0, open: true, yaw: 0 }, clicks = []; let frames = [];
  const model = id => ({ id, moves: ["a"], moods: [], now: null, dispose() {}, tick() {}, play() {}, stop() { return this; }, setMood() { return this; }, lively(on = true) { v.auto = on; return this; } });
  class Estudio { constructor() { this.quality = 2; this.fit = { y: .5 }; this.luz = { sky: ["#8fd0fb"] }; } size(w) { this.w = w; } use(m) { this.luz = { sky: [m.id === "mundo-luna" ? "#34346c" : "#8fd0fb"] }; } toWarm() { return [{}, {}]; } warm() {} render(o) { v.yaw = o.yaw * 180 / Math.PI; v.room = o.room; v.at = o.at; } }
  const hear = [], snap = () => ({ exists: !!base.doc, data: () => JSON.parse(base.doc), metadata: { fromCache: false } }), watch = class { observe() {} };
  const box = {
    console, Promise, Set, Map, JSON, Math, Date, Error, Object, clearTimeout: forget, devicePixelRatio: 1, performance: { now: () => now }, ResizeObserver: watch, IntersectionObserver: watch, matchMedia: () => ({ matches: false }),
    setTimeout: (f, t) => later(() => { if (v.open) f(); }, t), requestAnimationFrame: f => frames.push(f),
    localStorage: { getItem: k => (k in disk ? disk[k] : null), setItem: (k, x) => { if (v.open) disk[k] = String(x); }, removeItem: k => { if (v.open) delete disk[k]; } },
    document: { getElementById: el, querySelectorAll: () => [], addEventListener: (n, f) => { if (n === "click") clicks.push(f); }, hidden: false, activeElement: null, createElement: () => make("s"), body: make("body") },
    ENCUADRE: { cactus: { a: [[1.7, .4], [1.5, .2]] } },
    m3d: { defs: Object.fromEntries(names.map(n => [n, { kind: /^mundo/.test(n) ? "scene" : "prop", moves: { a: { label: "A" } } }])), make: model, shared: { Estudio } }
  };
  box.window = box; box.claude = { use: async () => { await sleep(mode.use); if (mode.down) throw Error("down"); return { doc: () => ({ set: async x => { if (!v.open) return new Promise(() => {}); if (mode.noset) throw Error("no"); await sleep(mode.set); base.doc = JSON.stringify(x); v.sets++; hear.forEach(f => v.open && f(snap())); if (!v.open) return new Promise(() => {}); }, onSnapshot: (good, no) => { hear.push(good); later(() => v.open && (mode.nosnap ? no(Error("x")) : good(snap())), mode.snap); } }) }; } };
  vm.runInNewContext(code, box); v.vote = (k, id = ID) => clicks.forEach(f => f({ target: { closest: () => ({ dataset: { id, v: k } }) } })); v.click = q => clicks.forEach(f => f({ target: { closest: () => ({ dataset: q, setAttribute() {} }) } })); v.note = t => { el("nota").value = t; el("nota").oninput({ target: el("nota") }); }; v.hear = () => hear.forEach(f => f(snap())); v.disk = () => { v.note(el("nota").value); return JSON.parse(disk[KEY]); }; v.says = () => el("estado").textContent; v.cv = el("lienzo"); v.page = box;
  v.frame = async (n, ms = 16) => { for (let i = 0; i < n; i++) { const f = frames; frames = []; now += ms; f.forEach(q => q(now)); await wait(0); } }; return v;
}
const turn = (a, b) => Math.abs(b - a), doc = b => (b.doc ? JSON.parse(b.doc) : null), was = (votos, nota = "la nota de antes") => ({ doc: JSON.stringify({ votos, nota }) });
(async () => {
  let d = {}, b = was({ [ID]: "vale" }), v = visit(d, b), first = b.doc; await wait(300); ok("abrir la página no escribe nada", !v.sets && b.doc === first);
  v.vote("cambiar"); await wait(700); ok("base lista: se guarda la marca y sigue la nota", doc(b).votos[ID] === "cambiar" && doc(b).nota === "la nota de antes", v.says()); v.open = false;
  v = visit(d, b); await wait(700); ok("base lista: la visita siguiente no escribe otra vez", !v.sets); v.open = false;
  b = was({ [ID]: "cambiar" }); v = visit(d, b); await wait(700); ok("otro aparato marcó después: manda lo suyo", !v.sets && doc(b).votos[ID] === "cambiar"); v.open = false;
  d = {}; b = was({}); v = visit(d, b, { use: 500, snap: 500 }); v.vote("vale"); const s0 = v.says(); await wait(1900); ok("base lenta: la marca espera, sale y sigue la nota", doc(b).votos[ID] === "vale" && doc(b).nota === "la nota de antes", s0 + " → " + v.says()); v.open = false;
  for (const [name, mode] of [["caída al abrir", { down: 1 }], ["falla al leer", { nosnap: 1 }], ["falla al guardar", { noset: 1 }]]) {
    d = {}; b = was({}); v = visit(d, b, mode); await wait(200); v.vote("cambiar"); await wait(700); const s = v.says(), before = !doc(b).votos[ID]; v.open = false;
    v = visit(d, b); await wait(900); ok(`base ${name}: sale en la visita siguiente y sigue la nota`, before && doc(b).votos[ID] === "cambiar" && doc(b).nota === "la nota de antes", s); v.open = false;
    v = visit(d, b); await wait(700); ok("  y a la otra ya no queda nada pendiente", !v.sets); v.open = false;
  }
  d = {}; b = was({}, ""); v = visit(d, b, { down: 1 }); await wait(100); v.note("más grande"); await wait(100); v.open = false; v = visit(d, b); await wait(900); ok("la nota escrita con la base caída también sale", doc(b).nota === "más grande"); v.open = false;
  d = {}; b = was({}, ""); v = visit(d, b, { set: 600 }); await wait(100); v.vote("vale"); await wait(700); v.vote("cambiar"); await wait(3000); ok("marcar otra vez mientras se envía lo anterior: queda la última", doc(b).votos[ID] === "cambiar", JSON.stringify(doc(b).votos)); v.open = false;
  v = visit(d, b); await wait(900); ok("  y a la otra ya no queda nada pendiente", !v.sets && doc(b).votos[ID] === "cambiar"); b.doc = was({ [ID]: "vale" }).doc; v.hear(); ok("lo que marca otro aparato se ve aquí", v.disk().votos[ID] === "vale"); v.open = false;
  d = {}; b = was({}, ""); v = visit(d, b, { set: 600 }); await wait(100); v.vote("vale"); await wait(700); v.vote("cambiar"); await wait(450); v.open = false; await wait(700);
  v = visit(d, b); await wait(900); ok("  lo mismo, cerrando la página antes de que salga", doc(b).votos[ID] === "cambiar", JSON.stringify(doc(b).votos)); v.open = false;
  d = { [KEY]: JSON.stringify({ votos: { [ID]: "vale" }, nota: "" }) }; b = {}; v = visit(d, b); await wait(900); ok("marca que se quedó sin enviar antes del arreglo: sale", doc(b)?.votos[ID] === "vale"); v.open = false;
  /* Two devices: this browser remembers old marks, and only what was touched here may win. */
  for (const [name, mode] of [["lenta", { use: 500, snap: 500 }], ["caída", { down: 1 }]]) {
    d = { [KEY]: JSON.stringify({ votos: { [ID]: "vale", valla: "vale" }, nota: "vieja" }) }; b = was({ [ID]: "cambiar" }, "nueva"); v = visit(d, b, mode); await wait(100); v.vote("vale", "copa"); await wait(1900); v.open = false; v = visit(d, b); await wait(900);
    ok(`base ${name}, dos aparatos: gana lo último de cada uno`, doc(b).votos[ID] === "cambiar" && doc(b).votos.copa === "vale" && doc(b).nota === "nueva", JSON.stringify(doc(b))); ok("  y la marca quitada en el otro no vuelve", !doc(b).votos.valla); v.open = false;
    d = { [KEY]: JSON.stringify({ votos: { [ID]: "vale" }, nota: "" }) }; b = was({ [ID]: "vale", copa: "vale" }, ""); v = visit(d, b, mode); await wait(100); v.vote("vale"); await wait(1900); v.open = false; v = visit(d, b); await wait(900); ok(`base ${name}: quitar aquí una marca la quita`, !doc(b).votos[ID] && doc(b).votos.copa === "vale", JSON.stringify(doc(b).votos)); v.open = false;
  }
  d = {}; b = was({}, "la nota de antes"); v = visit(d, b, { use: 300, snap: 300 }); v.page.document.activeElement = v.page.document.getElementById("nota"); await wait(1500); ok("tocar el recuadro mientras carga no esconde ni borra la nota", v.page.document.getElementById("nota").value === "la nota de antes" && doc(b).nota === "la nota de antes"); v.vote("vale"); await wait(900); ok("  y al marcar después, la nota sigue", doc(b).nota === "la nota de antes" && doc(b).votos[ID] === "vale"); v.open = false;

  d = {}; b = {}; v = visit(d, b); await wait(300); await v.frame(120); ok("la pieza viva se prepara y se dibuja", v.page.visor && v.page.visor.ready);
  ok("la pieza saluda sola", v.auto === true); v.click({ cara: "wow" }); ok("  y se está quieta si se le pide una cara", v.auto === false);
  const a = v.yaw; let x = 300; const y = 100, to = q => v.cv.onpointermove({ clientX: q, clientY: y, pointerType: "touch" }); v.cv.onpointerdown({ clientX: x, clientY: y, pointerId: 1 }); for (let i = 0; i < 8; i++) { x -= 12; to(x); await v.frame(2); }
  const e = v.yaw; await v.frame(30); const f = v.yaw; await v.frame(90); const g = v.yaw; v.cv.onpointerup({}); await v.frame(90); const h = v.yaw;
  ok("dedo: la pieza gira al arrastrar", turn(a, e) > 15, turn(a, e).toFixed(0) + "°"); ok("dedo quieto: la pieza se queda quieta", turn(e, f) < 1 && turn(f, g) < 1, `${turn(e, f).toFixed(0)}° y ${turn(f, g).toFixed(0)}°`); ok("al soltar con el dedo quieto, sigue donde estaba", turn(g, h) < 1, turn(g, h).toFixed(0) + "°");
  x = 200; v.cv.onpointerdown({ clientX: x, clientY: y, pointerId: 1 }); for (let i = 0; i < 5; i++) { x -= 15; to(x); await v.frame(1); } v.cv.onpointerup({}); const j = v.yaw; await v.frame(8); const k = v.yaw; await v.frame(200); const l = v.yaw; await v.frame(60); ok("al soltar en marcha, sigue un poco y se para", turn(j, k) > 1 && turn(l, v.yaw) < .1, `${turn(j, l).toFixed(0)}°`);
  const go = async (id, cost, secs) => { const p = v.page.visor.show(id, true); await v.frame(30); await p; const t = now; while (now - t < secs * 1000) await v.frame(1, cost(v.page.visor.level)); return v.page.visor.level; };
  const one = await go("chispa", () => 16, 3), slow = await go("mundo-campo", q => [1000, 600, 300, 90, 40][q], 12), back = await go("chispa", () => 16, 3); ok("un mundo lento se aligera y la pieza suelta conserva su nitidez", one === 0 && slow === 4 && back === 0, [one, slow, back].join(" → "));
  await go("mundo-luna", () => 16, 1); const dark = () => v.page.document.getElementById("escena").on.noche, moon = dark(); await go("copa", () => 16, 1); ok("de noche el título de la página es claro, y de día oscuro", moon === true && dark() === false);
  /* A scene asks for its company one by one; who looks at another piece meanwhile stays there. */
  { const def = v.page.m3d.defs["m-album"], seen = []; let hired = 0; def.ready = async (st, pause) => { for (let i = 1; i <= 5; i++) { hired++; if ((await pause(i, 5)) === false) return false; seen.push(v.page.document.getElementById("aviso").textContent); } return true; };
    const p = v.page.visor.show("m-album", true); await v.frame(4); const q = v.page.visor.show("copa", true); await v.frame(40); await p; await q; ok("cambiar de pieza mientras se prepara una escena: se queda la última", hired < 5 && v.page.document.getElementById("nombre").textContent.startsWith("Copa"), hired + " de 5 preparadas, " + v.page.document.getElementById("nombre").textContent);
    hired = 0; await go("m-album", () => 16, 1); ok("  y si se espera, dice por cuál va y sale", hired === 5 && seen.some(t => /\d de 5/.test(t)) && /pegatinas/.test(v.page.document.getElementById("nombre").textContent), seen.slice(-1)[0]); }
  let n = 0; const hiccup = await go("cactus", () => (++n === 30 ? 2000 : 16), 4); ok("un tirón suelto no baja la nitidez", hiccup === 0);
  { const m = v.page.visor.m, before = [v.room, v.at], near = (a, b) => Math.abs(a - b) < .02; m.now = { n: "a" }; await v.frame(40); const jump = [v.room, v.at]; m.now = null; await v.frame(240); const r = q => q.map(x => x.toFixed(2)).join(" y ");
    ok("en un salto la cámara sube y se aparta, y luego vuelve", near(before[0], 1.3) && near(jump[0], 1.7) && near(jump[1], .9) && near(v.room, 1.3) && near(v.at, .5), [before, jump, [v.room, v.at]].map(r).join(" → ")); }
 
  const soft = await go("gallina", q => [33, 20, 16][q], 6); ok("a 30 imágenes por segundo suelta los puntos de sobra hasta ir fluido", soft === 1, String(soft)); v.open = false;
  console.log("fallos:", bad); process.exit(bad ? 1 : 0);
})();
