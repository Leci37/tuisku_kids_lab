# 3D models

The drawings of this tool, in 3D and moving. **Nothing here is used by the app yet**: this folder holds the models and what
draws and checks them, so that the owner can choose. The look (the owner, 30 Dec 2026): solid 3D figures seen from the side in
front of drawn backgrounds, as in the platform games of the DS. Only the genre: nothing is copied from any other game.

| Here | What it is |
|---|---|
| `config.json` | the tool's name, the folder of today's drawings (`today`), its colours, and whether things have eyes |
| `kit.js` | the shared pieces, face, joints and movements. Copied from Mascotas; **not edited here** |
| `models/` | the models of this tool: the only folder one writes in |
| `tools/look.js` | draws and checks the models in seconds, without a browser |
| `tools/ver.py`, `tools/pagina.py` | the same in a real browser, once, at the end; and the page the owner looks at |
| `vendor/` | three.js r128 (MIT) and its fingerprint |

## What a model is

Code, never a downloaded file (`.glb`, textures). One file per thing or family in `3d/models/<name>.js`:

```js
(function () {
  "use strict";
  if (!window.m3d) return;
  m3d.define("vela", {
    kind: "thing",                         // pet (a character) | boss | thing | icon | scene
    name: "Vela",                          // what the viewer shows, in Spanish
    today: "candle.svg",                   // today's drawing, under config.today; leave it out if there is none
    build(K, o) { const r = K.rig(); K.put(r.body, K.slab(.4, .8, .4), 0x20b26b, { p: [0, .5, 0] }); r.anchor("eyes", r.body, [0, .6, .22]).userData.size = .07; return r; },
    moves: { sube: { dur: 1.2, label: "Sube", f(a, k, t, r) { a("body", "sy", .3 * Math.sin(k * Math.PI)); } } }
  });
})();
```

Read three real ones first: `brasa.js` (a character with arms, face and stages), `zanahoria.js` (a thing) and
`iconos_muestra.js` (icons from their SVG), in `C:/Users/leci/Documents/tuisku/pruebas/2026-12-30_3d_herramientas/base/ejemplos/`.

**Units.** A thing is about 1 tall; a character, 1.3. Feet at y = 0, looking at +z. `L` is x > 0.

## The kit

| For | Use |
|---|---|
| Pieces | `K.ball(g, color, [x,y,z], size)`, `K.put(g, geometry, color, {p, r, s, line, skin})`, `K.rod(g, color, a, b, radius)`, `K.text(g, "7", w, h)` |
| Shapes | `K.egg(w, h, k, from, to)` (a body, or a part of it), `K.lathe(points)`, `K.slab(w, h, d)`, `K.tube(points, r)`, `K.ring`, `K.thick(shape, depth)`, `K.DROP`, `K.CYL`, `K.CONE` |
| Tentacles, horns, tails | `K.sweep(points, [radius, radius, …], flat, rings, sides)`: a tube that gets thinner, with round ends |
| Leaves, clouds, stains | `K.puff(d, depth, {mid, ground})`: an outline of the drawing blown up like a cushion |
| Laying on a body | `z = K.skin(w, h, k)`; `z(x, y)` is how far forward the surface is there. `K.patch(z, x, y, w, h)`: a belly or a spot that follows the curve |
| Fewer triangles | `K.ball(…, {low: 1})` (224) or `{low: 2}` (80); by itself a big ball uses 720 |
| What stands beside it | `r.planted("crane", [x, y, z])` and hang things there: it stays on the floor when the model jumps, and a game can leave it out (`{props: false}`) |
| Several files that share something | a file `models/_<group>.js` that hangs it from `m3d.shared = m3d.shared \|\| {}`: it is loaded first, here and in the page |
| Today's SVG, with thickness | `K.svg(group, text, {size, depth})` and, for a whole icon, `m3d.icon(id, text, {name, today, color})` |
| Colours | a hex; `[top, middle, bottom]` for a gradient; `K.glass(color, opacity)` for glass and water |
| Joints | `r.add("armL", parent, [x, y, z])`: what you hang goes **down** from the shoulder or the hip. `K.limbs(r, color, {…})` makes the usual arms and legs |
| What moves by itself | `r.sway(joint, {axis, amp, speed})` |
| Face | `K.face(r, parent, z, {y, s, lid, cheek})`: eyes and mouth with eight moods, for characters |
| Eyes for a thing | `r.anchor("eyes", parent, [x, y, z]).userData.size = .08`: small eyes that blink, only when the screen asks for them |
| Variants of one figure | `stages: ["a", "b"]`; `build` gets `o.stage` |

## Movements

A character (`pet`) already has `wave walk jump celebrate eat sleep dizzy hit attack defeated turn`; a thing, `tap appear
vanish turn`; an icon, `tap appear turn`. Each model adds what it alone does: a sun rises, a card turns over, a padlock
closes. A move is a function of `k` (0 to 1) that **adds** to the rest pose with `a(joint, axis, value)`; axes `x y z rx ry rz
sx sy sz`. No timers, no state, nothing random: the same `k` always gives the same picture.

## Limits (a cheap phone has to move them)

| Kind | Triangles | Joints that draw |
|---|---|---|
| pet | 9,000 | 30 |
| boss | 12,000 | 35 |
| thing | 2,500 | 8 |
| icon | 1,500 | 4 |
| scene | 25,000 | 40 |

## Is it good?

1. It is recognised at once beside today's drawing: same colours, same silhouette.
2. From the side and from behind there is no hole, nothing floating, no flat piece.
3. It says what it says today. **A figure, a chart or a table does not go into 3D**: the eye reads it wrong.
4. Nothing shakes or flickers where two surfaces touch (separate them by 0.01).
5. It moves little and well, and stands still with `prefers-reduced-motion` when it is used on a screen.

**While you work: `node 3d/tools/look.js <out.png> <ids…>`** (`vela:stage`, `--moves sube --k .2,.45,.7`, `--moods`). It says FAIL
when a limit is broken, a movement moves nothing or a drawing does not exist. Look at the picture with your own eyes.
**Once, at the end: `python 3d/tools/ver.py "<session>" <out.png> <ids…> --page`**: a real browser, with a turn.

Comments and names in English; `name` and `label`, in Spanish with its accents. No `console.*`, network, storage, `Math.random`
or the clock inside a model.

## Fluid moves

One move runs into the next in .17 s (.4 s from one that stays as it ends), also when it is cut short or stopped; `cut: true` in a
move makes it start at once. It only works from one picture to the next: a model put at a far instant is as its move says.
`smile`, `hop` and `wiggle` are common moves for characters, and `m.lively()` makes one greet and smile by itself (`alone: [...]` in the
model says with which moves; a thing stays still without it). `node 3d/tools/flow.js <ids>` looks for jerks at 60 pictures a second.
