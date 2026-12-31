/* Checks every invention with the rules of 3d/tools/look.js, with the budget of triangles of this folder.

     node 3d/models/inventos/check_models.mjs [<id> ...]

   Everything is checked by look.js itself: this only changes its line of limits before running it, because these pieces
   are looked at one by one and near (the owner asked for much more detail), not twenty at a time in a game; and it does
   not draw, because its small painter knows nothing of these materials (pagina/mira.py takes the pictures).
   It is .mjs so that look.js, which loads every .js of models/, leaves it alone. */
import fs from "fs"; import os from "os"; import path from "path"; import Module, { createRequire } from "module"; import { spawn } from "child_process"; import { fileURLToPath } from "url";
const me = fileURLToPath(import.meta.url), here = path.dirname(me), look = path.join(here, "../../tools/look.js"), arg = process.argv.slice(2);
/* Triangles and joints that draw. A phone moves a scene of these at 30 images a second or more; the page lowers the quality alone if it does not. */
const LIMIT = { pet: [105000, 45], boss: [105000, 45], thing: [105000, 45], icon: [1500, 4], scene: [380000, 110] };

if (arg[0] === "--one") {
  const src = fs.readFileSync(look, "utf8"), line = /^const LIMIT = \{.*\};$/m, paint = "function draw(root, fit, yaw, up, px, room) {"; if (!line.test(src) || !src.includes(paint)) throw new Error("look.js has changed: its line of limits or its painter is not there");
  const m = new Module(look, null); m.filename = look; m.paths = Module._nodeModulePaths(path.dirname(look)); process.argv = [process.argv[0], look, path.join(os.tmpdir(), `inventos-${process.pid}.png`), ...arg.slice(1), "--px", "48", "--k", ".45"]; m._compile(src.replace(line, "const LIMIT = " + JSON.stringify(LIMIT) + ";").replace(paint, paint + " return Buffer.alloc(px * px * 3);"), look); fs.rmSync(process.argv[2], { force: true });
} else {
  /* Two shapes with the same name in the store of shapes: the second one would come out with the form of the first. */
  const names = {}; let twice = 0; for (const f of fs.readdirSync(here).filter(f => /[.]js$/.test(f))) for (const [, n, how] of fs.readFileSync(path.join(here, f), "utf8").matchAll(/\bonce\("([^"]+)", (.{60})/g)) { if (names[n] && names[n] !== how) { twice++; console.log(`FAIL two different shapes are called "${n}"`); } names[n] = how; }
  /* Each model with all its stages: the text between one ``define(`` and the next. */
  const all = fs.readdirSync(here).filter(f => /[.]js$/.test(f)).flatMap(f => fs.readFileSync(path.join(here, f), "utf8").replace(/\/\*[^]*?\*\//g, "").split(/K[.]define\((?=")/).slice(1)).flatMap(t => { const id = /"([^"]+)"/.exec(t)[1], st = /stages: \[([^\]]+)\]/.exec(t); return st ? [...st[1].matchAll(/"([^"]+)"/g)].map(q => id + ":" + q[1]) : [id]; });
  const ids = arg.length ? arg : all;
  const heavy = i => (/^(cruce|montaje|caza)/.test(i) ? 5 : /^(coche|peaton|cara-ruido|sonometro)/.test(i) ? 2 : 1), jobs = [[], [], []], load = [0, 0, 0]; [...ids].sort((a, b) => heavy(b) - heavy(a)).forEach(i => { const k = load.indexOf(Math.min(...load)); jobs[k].push(i); load[k] += heavy(i); });
  let bad = twice; const text = await Promise.all(jobs.filter(j => j.length).map(j => new Promise(end => { let t = ""; const p = spawn(process.execPath, [me, "--one", ...j]); p.stdout.on("data", d => { t += d; }); p.stderr.on("data", d => { t += d; }); p.on("close", c => { bad += c ? 1 : 0; end(t); }); })));
  const lines = text.join("\n").split("\n").filter(l => l && !/^ {3}row |[.]png /.test(l)); console.log(lines.join("\n")); const ok = lines.filter(l => /^ok /.test(l)).length; console.log(`\n${ok} of ${ids.length} ok`); process.exitCode = bad || ok !== ids.length ? 1 : 0;
}
