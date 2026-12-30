/* Today's drawings of the game as files, to put them beside the 3D ones.

     node 3d/models/juego/hoy/hoy.cjs

   The game paints everything on a canvas (``web/juego.js``), so there is no file to compare with. This runs that very
   code against a canvas that writes down every stroke as SVG. Run it again if the drawings of the game change. */
"use strict";
const fs = require("fs"), path = require("path"), OUT = __dirname, SRC = fs.readFileSync(path.join(OUT, "../../../../web/juego.js"), "utf8");
const n = v => +v.toFixed(2);

/* The little of a 2D canvas that the game uses. */
function pen() {
  let M = [1, 0, 0, 1, 0, 0], st = { fillStyle: "#000", strokeStyle: "#000", lineWidth: 1, lineCap: "butt", lineJoin: "miter", font: "10px sans-serif", textAlign: "left", globalAlpha: 1 }, d = "", last = null, dash = [];
  const saved = [], out = [], defs = [], P = (x, y) => [n(M[0] * x + M[2] * y + M[4]), n(M[1] * x + M[3] * y + M[5])], mul = (a, b) => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]];
  const line = (x, y) => { d += (last ? "L" : "M") + P(x, y).join(" "); last = [x, y]; }, scale = () => Math.sqrt(Math.abs(M[0] * M[3] - M[1] * M[2]));
  const ink = v => { if (!v || !v.stops) return v; const id = "g" + defs.length; defs.push(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${v.p[0]}" y1="${v.p[1]}" x2="${v.p[2]}" y2="${v.p[3]}">${v.stops.map(s => `<stop offset="${s[0]}" stop-color="${s[1]}"/>`).join("")}</linearGradient>`); return `url(#${id})`; };
  const curve = (at, a, b) => { const k = Math.max(4, Math.ceil(Math.abs(b - a) / .2)); for (let i = 0; i <= k; i++) line(...at(a + (b - a) * i / k)); };
  const c = {
    out, defs,
    save() { saved.push([M, { ...st }]); }, restore() { [M, st] = saved.pop(); Object.assign(c, st); },
    translate(x, y) { M = mul(M, [1, 0, 0, 1, x, y]); }, scale(x, y) { M = mul(M, [x, 0, 0, y, 0, 0]); }, rotate(a) { M = mul(M, [Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), 0, 0]); },
    beginPath() { d = ""; last = null; }, closePath() { d += "Z"; }, moveTo(x, y) { last = null; line(x, y); }, lineTo: line,
    quadraticCurveTo(x1, y1, x, y) { d += "Q" + P(x1, y1).join(" ") + " " + P(x, y).join(" "); last = [x, y]; },
    bezierCurveTo(x1, y1, x2, y2, x, y) { d += "C" + [P(x1, y1), P(x2, y2), P(x, y)].map(q => q.join(" ")).join(" "); last = [x, y]; },
    /* A round corner: straight up to where the circle starts, and a quarter of it (the game only rounds square corners). */
    arcTo(x1, y1, x2, y2, r) { const to = (x, y, k) => { const l = Math.hypot(x - x1, y - y1) || 1; return [x1 + (x - x1) / l * k, y1 + (y - y1) / l * k]; }, a = last, b = [x2, y2]; line(...to(...a, r)); c.bezierCurveTo(...to(...a, r * .4477), ...to(...b, r * .4477), ...to(...b, r)); },
    arc(x, y, r, a, b) { curve(q => [x + Math.cos(q) * r, y + Math.sin(q) * r], a, b); },
    ellipse(x, y, rx, ry, rot, a, b) { if (b < a) b += Math.PI * 2; curve(q => { const u = Math.cos(q) * rx, v = Math.sin(q) * ry; return [x + u * Math.cos(rot) - v * Math.sin(rot), y + u * Math.sin(rot) + v * Math.cos(rot)]; }, a, b); },
    clip() {}, setLineDash(v) { dash = v; }, fill(p) { const o = c.globalAlpha < 1 ? ` opacity="${n(c.globalAlpha)}"` : ""; out.push(p ? `<path d="${p.d}" transform="matrix(${M.map(n).join(" ")})" fill="${ink(c.fillStyle)}"/>` : `<path d="${d}" fill="${ink(c.fillStyle)}"${o}/>`); },
    stroke(p) { const s = `fill="none" stroke="${c.strokeStyle}" stroke-linecap="${c.lineCap}" stroke-linejoin="round"${dash.length ? ` stroke-dasharray="${dash.join(" ")}"` : ""}`; out.push(p ? `<path d="${p.d}" transform="matrix(${M.map(n).join(" ")})" ${s} stroke-width="${c.lineWidth}"/>` : `<path d="${d}" ${s} stroke-width="${n(c.lineWidth * scale())}"/>`); },
    strokeRect(x, y, w, h) { c.beginPath(); c.moveTo(x, y); line(x + w, y); line(x + w, y + h); line(x, y + h); c.closePath(); c.stroke(); },
    fillRect(x, y, w, h) { c.beginPath(); c.moveTo(x, y); line(x + w, y); line(x + w, y + h); line(x, y + h); c.closePath(); c.fill(); },
    fillText(s, x, y) { const px = +/([\d.]+)px/.exec(c.font)[1], q = P(x, y); out.push(`<text x="${q[0]}" y="${q[1]}" font-family="sans-serif" font-weight="700" font-size="${n(px * scale())}" text-anchor="middle" fill="${c.fillStyle}">${s}</text>`); },
    createLinearGradient(x1, y1, x2, y2) { const v = { p: [...P(x1, y1), ...P(x2, y2)], stops: [], addColorStop(a, b) { v.stops.push([a, b]); } }; return v; }
  };
  return Object.assign(c, st);
}

const cut = (a, b) => { const i = SRC.indexOf(a), j = SRC.indexOf(b, i); if (i < 0 || j < 0) throw Error("not in juego.js any more: " + (i < 0 ? a : b)); return SRC.slice(i, j); };
const code = cut("  var KINDS = {", "  var WORLDS = {") + cut("  var SKINS = [", "  // v3 (idea 4)") + cut("  var POWERS = {", "  var params") + cut("  var BULB =", "  // Los momentos del día") + cut("  // ---------- Chispa ----------", "  // ---------- El marcador ----------") + cut("  function heart(", "  function pill(");
global.Path2D = class { constructor(d) { this.d = d; } };
const G = new Function(`var PLAYER_W = 44, PLAYER_H = 58, DUCK_H = 34, FONT = "sans-serif", g = { t: 0 };${code}; return { KINDS, SKINS, STICKERS, DRAW, drawChispa, drawPower, drawBolt, drawCloudEnemy, heart };`)();

function save(name, box, f) { const c = pen(); f(c); fs.writeFileSync(path.join(OUT, name + ".svg"), `<svg xmlns="http://www.w3.org/2000/svg" width="${box[2] * 4}" height="${box[3] * 4}" viewBox="${box.join(" ")}">${c.defs.length ? `<defs>${c.defs.join("")}</defs>` : ""}${c.out.join("")}</svg>\n`); }
const still = { spin: 0, t: 0, x: 0 };
G.SKINS.forEach(s => save("chispa-" + s.name, [-4, -4, 52, 66], c => G.drawChispa(c, 0, 0, { fly: 0, ground: true, run: 1, squash: 0 }, { body: s.body })));
for (const k in G.KINDS) { const q = G.KINDS[k], m = { coche: [62, 6, 26, 6], alien: [6, 14, 6, 6], cerdo: [6, 20, 8, 6], gallina: [8, 6, 8, 6], cosechadora: [8, 14, 8, 8], avion: [6, 6, 30, 6] }[k] || [6, 6, 6, 6]; save(k, [-m[0], -m[1], q.w + m[0] + m[2], q.h + m[1] + m[3]], c => G.DRAW[k](c, 0, 0, q.w, q.h, still)); }
save("nubarron", [-62, -42, 128, 104], c => G.drawCloudEnemy(c, { x: 0, y: 0, t: Math.PI / 14 }));
save("rayo", [-14, -14, 28, 28], c => G.drawBolt(c, 0, 0, 0));
["escudo", "cohete", "reloj"].forEach(p => save(p, [-24, -24, 48, 48], c => G.drawPower(c, 0, 0, p, 0)));
save("corazon", [-14, -14, 28, 28], c => G.heart(c, 0, 0, true));
/* The three worlds, each at its moment of the day (metres that make it so); on the moon it is always night. */
const world = new Function("ctx", "id", "metres", `var W = 800, H = 300, GY = 252, PX_PER_M = 40, FONT = "sans-serif", g = { t: 0, dist: metres * 40, world: id };${cut("  var WORLDS = {", "  var WORLD_ORDER") + cut("  function makeRng(", "  var seedParam") + cut("  var BULB =", "  // ---------- Chispa ----------")} function wd() { return WORLDS[id]; } var dl = daylight(); drawSky(dl); drawHills(dl); drawGround(dl);`);
for (const [id, name, m] of [["campo", "Día", 10], ["campo", "Tarde", 336], ["campo", "Noche", 480], ["granja", "Día", 420], ["granja", "Tarde", 56], ["granja", "Noche", 200], ["luna", "Noche", 10]]) save(`mundo-${id}-${name}`, [300, 0, 500, 300], c => { const f = c.fillRect; c.fillRect = (x, y, w, h) => f(x, Math.max(0, y), w, Math.min(300, y + h) - Math.max(0, y)); world(c, id, m); });
/* The stickers are emoji on a card. */
G.STICKERS.forEach(s => fs.writeFileSync(path.join(OUT, `peg-${s.id}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 120 120"><rect x="6" y="6" width="108" height="108" rx="16" fill="#fff" stroke="#f97316" stroke-width="4"/><text x="60" y="80" font-size="56" text-anchor="middle">${s.emoji}</text></svg>\n`));
/* The star of winning and the cup of the records are emoji too, without a card. */
for (const [k, e] of [["estrella", "⭐"], ["copa", "🏆"]]) fs.writeFileSync(path.join(OUT, k + ".svg"), `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 120 120"><text x="60" y="84" font-size="72" text-anchor="middle">${e}</text></svg>\n`);
console.log(fs.readdirSync(OUT).filter(f => /svg$/.test(f)).join(" "));
