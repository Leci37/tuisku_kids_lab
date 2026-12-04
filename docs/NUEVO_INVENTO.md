# Adding an invention

The Lab is meant to grow: each invention is a firmware piece, a page with its
three tabs and, if needed, new blocks. The current three serve as models (the
sound meter is the most complete).

## 1. The pins

The free one on the NodeMCU is **D0** (no PWM or interrupts). **D4** is not: it
carries the board's little blue LED, which the firmware uses for its heartbeat
(and it must be high at boot). D3 is the FLASH button and D8 must be low at boot:
whatever is connected there must not change that. If more are needed, an I²C
expander would use D1 and D2 (today, the distance sensor). They are set in
[`laboratorio/config.h`](../laboratorio/config.h).

## 2. The firmware

- A new tab, `laboratorio/<piece>.h`, with its `…Begin()` and its `…Loop()`
  without long waits (no `delay()` in the loop: the board has to serve the
  Wi-Fi). If it reads a sensor, it keeps the latest reading in a struct, like
  `sound` or `ghost`.
- It is included and called from [`laboratorio.ino`](../laboratorio/laboratorio.ino).
- What the web app needs to see goes in `stateJson()` in
  [`web_api.h`](../laboratorio/web_api.h); its settings, in `Settings`
  ([`settings.h`](../laboratorio/settings.h)) and in `handleSettings()`; a new
  command, with its `server.on("/api/…")`.
- If the invention uses the lights its own way, a new mode in
  [`lights.h`](../laboratorio/lights.h) (`LightMode`, `MODE_NAMES` and its case in
  `lightsLoop()`).

## 3. The simulator

The same in [`tools/simulador.py`](../tools/simulador.py): its state, its fake
sensor and its commands. The tests compare the firmware's JSON with the
simulator's and fail if they differ.

## 4. The web app

- A page copied from one of the current ones (`web/sonometro.html` and
  `web/sonometro.js`): top bar, **Jugar / Programar / Montar** tabs, Chispa in its
  speech bubble, and challenges. On opening, it asks for its light mode; when a
  block program ends, it takes it back (`onStop`).
- Its blocks, if it needs them: an entry in `BLOCKS` in
  [`web/bloques.js`](../web/bloques.js), and its name in the page's `blocks` list.
- Its drawing in the diagram: an entry in `PARTS` in
  [`web/esquema.js`](../web/esquema.js) with its pins.
- Its card on the home page ([`web/index.html`](../web/index.html)).
- A game inside an invention (like the sound meter's clap duel) is one more card
  in «Jugar», with its challenge in «Programar»; when it ends, it gives the lights
  back to its page's mode.
- The texts in Spanish and for children: short sentences, informal «tú», saying
  what to do.

## 5. Before pushing

```
python tools/build_web.py     # puts the web app into laboratorio/web_pages.h
pytest                        # green
arduino-cli compile --fqbn esp8266:esp8266:nodemcuv2 --warnings all laboratorio
```

No warnings, with core 3.1.2 and also with 2.7.4.

And a [CHANGELOG](../CHANGELOG.md) entry, raising `LAB_VERSION` in `config.h`
(and `VERSION` in the simulator).
