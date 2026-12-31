/* Checks that no mark of the owner is lost and that a piece stops under a still finger: the real visor.mjs, without a
   browser, with a page and a database made of lies (ready, slow, or failing when it opens, reads or saves).

     node 3d/models/inventos/pagina/check_marks.mjs

   Taken from the test of the common viewer of the 3D pages and adapted to this one. */
import fs from "fs"; import vm from "vm"; import path from "path"; import { fileURLToPath } from "url";
const code = fs.readFileSync(process.argv[2] || path.join(path.dirname(fileURLToPath(import.meta.url)), "visor.mjs"), "utf8"), ID = "led", ID2 = "coche";
/* A clock of its own: the result does not depend on how busy the computer is. */
let now = 0, turnNo = 0, line = []; const later = (f, t) => { line.push({ at: now + (t || 0), n: ++turnNo, f }); return turnNo; }, forget = n => { line = line.filter(q => q.n !== n); }, breathe = () => new Promise(r => setImmediate(r)), sleep = t => new Promise(r => later(r, t));
async function wait(t) { const end = now + t; await breathe(); for (;;) { const q = line.filter(q => q.at <= end).sort((a, b) => a.at - b.at || a.n - b.n)[0]; if (!q) break; forget(q.n); now = q.at; q.f(); await breathe(); } now = end; }
let bad = 0; const ok = (name, good, more = "") => { if (!good) bad++; console.log((good ? "ok    " : "FALLA ") + name + (more ? " · " + more : "")); };
const any = () => new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : k === "x" || k === "y" || k === "z" ? 0 : any()), set: () => true, apply: () => any(), construct: () => any() });
/* ``disk``: what stays in the browser between visits; ``base``: what the database holds. */
function visit(disk, base, mode = {}) {
  const els = new Map(), el = id => { if (!els.has(id)) els.set(id, { id, value: "", textContent: "", style: { setProperty() {} }, firstElementChild: {}, clientWidth: 390, clientHeight: 300, setAttribute() {}, addEventListener() {}, getAttribute: () => "false", scrollIntoView() {}, setPointerCapture() {}, toDataURL: () => "", focus() {} }); return els.get(id); };
  const v = { els, sets: 0, open: true }, frames = [], clicks = []; v.cam = [0, 0];
  const THREE = new Proxy({}, { get: (t, k) => k === "PerspectiveCamera" ? function () { return { position: { set: (x, y, z) => { v.cam = [x, z]; } }, lookAt() {}, updateProjectionMatrix() {} }; } : k === "Box3" ? function () { return { union() {}, copy() { return this; }, applyMatrix4() { return this; }, getSize: () => ({ x: 1, y: 1, z: 1 }), getCenter: () => ({ x: 0, y: .5, z: 0 }), max: { x: .5, z: .5 }, min: { x: -.5, z: -.5 } }; } : k === "WebGLRenderer" ? function () { return { shadowMap: {}, setPixelRatio() {}, setSize() {}, render() {}, domElement: { toDataURL: () => "" } }; } : function () { return any(); } });
  const model = id => ({ id, moves: [], moods: [], root: { updateMatrixWorld() {}, traverse() {}, visible: true }, dispose() {}, tick() {}, play() {}, stop() { return this; }, setMood() { return this; }, stats: () => ({}) });
  const hear = [], snap = () => ({ exists: !!base.doc, data: () => JSON.parse(base.doc), metadata: { fromCache: false } });
  const box = {
    THREE, PAGINA: { group: "prueba", ids: [ID, ID2], svg: {}, groups: [["Todas", [ID, ID2]]] }, console, Promise, Set, Map, JSON, Math, Date, Error, Object, clearTimeout: forget, devicePixelRatio: 1,
    setTimeout: (f, t) => later(() => { if (v.open) f(); }, t), requestAnimationFrame: f => frames.push(f), matchMedia: () => ({ matches: false }), ResizeObserver: class { observe() {} }, IntersectionObserver: class { observe() {} unobserve() {} },
    localStorage: { getItem: k => (k in disk ? disk[k] : null), setItem: (k, x) => { if (v.open) disk[k] = String(x); }, removeItem: k => { if (v.open) delete disk[k]; } },
    document: { getElementById: el, querySelectorAll: () => [], addEventListener: (n, f) => clicks.push(f), hidden: false, activeElement: null, createElement: () => any() },
    m3d: { defs: { [ID]: { kind: "boss", name: "LED", moves: {} }, [ID2]: { kind: "boss", name: "Coche", moves: {} } }, MOVES: {}, taller: {}, vista: () => ({ level: 0, look() {}, render() {} }), make: model }
  };
  box.window = box; box.claude = { use: async () => { await sleep(mode.use); if (mode.down) throw Error("down"); return { doc: () => ({ set: async x => { if (!v.open) return new Promise(() => {}); if (mode.noset) throw Error("no"); await sleep(mode.set); base.doc = JSON.stringify(x); v.sets++; hear.forEach(f => v.open && f(snap())); if (!v.open) return new Promise(() => {}); }, onSnapshot: (good, no) => { hear.push(good); later(() => v.open && (mode.nosnap ? no(Error("x")) : good(snap())), mode.snap); } }) }; } };
  vm.runInNewContext(code, box); v.vote = (k, id = ID) => clicks.forEach(f => f({ target: { closest: () => ({ dataset: { id, v: k } }) } })); v.note = t => { el("nota").value = t; el("nota").oninput({ target: el("nota") }); }; v.hear = () => hear.forEach(f => f(snap())); v.disk = () => { v.note(el("nota").value); return JSON.parse(disk["m3d-prueba"]); }; v.says = () => el("estado").textContent;
  let ms = 0; v.frame = n => { for (let i = 0; i < n; i++) { ms += 16; const f = frames.splice(0); f.forEach(q => q(ms)); } }; v.yaw = () => Math.atan2(...v.cam) * 180 / Math.PI; v.cv = el("lienzo"); return v;
}
const turn = (a, b) => Math.abs(((b - a + 540) % 360) - 180), doc = b => (b.doc ? JSON.parse(b.doc) : null), was = (votos, nota = "la nota de antes") => ({ doc: JSON.stringify({ votos, nota }) });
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
  d = { "m3d-prueba": JSON.stringify({ votos: { [ID]: "vale" }, nota: "" }) }; b = {}; v = visit(d, b); await wait(900); ok("marca que se quedó sin enviar antes del arreglo: sale", doc(b)?.votos[ID] === "vale"); v.open = false;
  /* A mark that is taken off is a choice too, and what another device did later is only replaced where this one was touched. */
  for (const [name, mode] of [["lenta", { use: 500, snap: 500 }], ["caída al abrir", { down: 1 }], ["falla al leer", { nosnap: 1 }], ["falla al guardar", { noset: 1 }]]) {
    d = {}; b = was({ [ID]: "vale" }); v = visit(d, b); await wait(200); v.vote("cambiar"); await wait(900); v.open = false;
    v = visit(d, b, mode); if (name !== "lenta") await wait(200); v.vote("cambiar"); await wait(1900); v.open = false; v = visit(d, b); await wait(900); ok(`base ${name}: la marca quitada no reaparece`, !(ID in doc(b).votos) && doc(b).nota === "la nota de antes", JSON.stringify(doc(b).votos)); v.open = false;
    d = {}; b = was({}); v = visit(d, b); await wait(200); v.vote("vale"); await wait(900); v.open = false; b = was({ [ID]: "cambiar" }, "otra nota");
    v = visit(d, b, mode); if (name !== "lenta") await wait(200); v.vote("vale", ID2); await wait(1900); v.open = false; v = visit(d, b); await wait(900); ok("  y lo que cambió después en otro aparato se respeta", doc(b).votos[ID] === "cambiar" && doc(b).votos[ID2] === "vale" && doc(b).nota === "otra nota", JSON.stringify(doc(b).votos)); v.open = false;
  }
  d = {}; b = was({}, "una nota"); v = visit(d, b, { down: 1 }); await wait(100); v.note("x"); v.note(""); await wait(100); v.open = false; v = visit(d, b); await wait(900); ok("la nota borrada con la base caída no reaparece", doc(b).nota === ""); v.open = false;
  d = {}; b = was({}, ""); const mode = { noset: 1 }; v = visit(d, b, mode); await wait(100); v.vote("vale"); await wait(900); b.doc = was({ [ID2]: "cambiar" }, "").doc; v.hear(); mode.noset = 0; v.vote("cambiar"); await wait(900); ok("otro aparato marca mientras aquí falla: quedan las dos", doc(b).votos[ID] === "cambiar" && doc(b).votos[ID2] === "cambiar", JSON.stringify(doc(b).votos)); v.open = false;
  d = {}; b = {}; v = visit(d, b); await wait(300); v.frame(60); const a = v.yaw(); let x = 300; v.cv.onpointerdown({ clientX: x, pointerId: 1 }); for (let i = 0; i < 8; i++) { x -= 12; v.cv.onpointermove({ clientX: x }); v.frame(2); }
  const e = v.yaw(); v.frame(30); const f = v.yaw(); v.frame(90); const g = v.yaw(); v.cv.onpointerup({}); v.frame(90); const h = v.yaw();
  ok("dedo: el modelo gira al arrastrar", turn(a, e) > 15, turn(a, e).toFixed(0) + "°"); ok("dedo quieto: el modelo se queda quieto", turn(e, f) < 1 && turn(f, g) < 1, `${turn(e, f).toFixed(0)}° y ${turn(f, g).toFixed(0)}°`); ok("al soltar con el dedo quieto, sigue donde estaba", turn(g, h) < 1, turn(g, h).toFixed(0) + "°");
  x = 200; v.cv.onpointerdown({ clientX: x }); for (let i = 0; i < 5; i++) { x -= 15; v.cv.onpointermove({ clientX: x }); v.frame(1); } v.cv.onpointerup({}); const j = v.yaw(); v.frame(8); const k = v.yaw(); v.frame(200); const l = v.yaw(); v.frame(60); ok("al soltar en marcha, sigue un poco y se para", turn(j, k) > 1 && turn(l, v.yaw()) < .1, `${turn(j, l).toFixed(0)}°`); v.open = false;
  console.log("fallos:", bad); process.exit(bad ? 1 : 0);
})();
