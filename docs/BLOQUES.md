# Programming with blocks

How the Lab's block editor is built and where it could go next: which
"Scratch-like" tools could program the board and what each one needs. The second
part is notes for a decision, not something built.

## What there is

Its own small editor (`web/bloques.js`, about 8 kB compressed), living inside the
board like the rest of the web app. That is why it works without internet, on the
board's Wi-Fi, and on tablets (blocks are tapped or dragged with a finger).

- **How it runs.** The browser walks the program block by block; each light or
  sound block is a command to the board (`/api/light`, `/api/beep`), and sensor
  blocks read the state the board sends several times a second. The board only
  obeys: that keeps the firmware simple and lets the running block glow on screen,
  as in Scratch.
- **Step by step, as it is taught:** sequences (lights and waits), loops
  («repetir», «por siempre»), sensors («esperar a que…») and conditions («si…»).
  Each invention shows only the blocks it needs, with an example and its
  challenges.
- **Events, in ¡Salta, Chispa!:** «⚡ cuando Chispa salte, choque, coja un
  rayo…». They are "hat" blocks (`hat: true` in their definition): they always
  sit loose at the top, hold their blocks inside, and each waits for its event
  while the rest of the program runs (`Promise.all`); «■ Parar» stops them all. A
  page without hats works as before. The game adds its blocks (`when_game`,
  `wait_game`, `if_power`) from `web/juego.js`.
- **Details for children:** each «▶» starts with the lights off; blocks that will
  never run (below a «por siempre») are greyed out; loops show which round they
  are on; numbers can be changed while the program runs.
- **The program is JSON** and is saved in the browser:

```json
[{"type": "repeat", "params": {"times": 3}, "body": [
  {"type": "light_on", "params": {"color": "green"}},
  {"type": "wait", "params": {"secs": 3}},
  {"type": "light_off", "params": {"color": "green"}}
]}]
```

A new block is an entry in `BLOCKS` (`web/bloques.js`): its family (the colour),
its parts (text, drop-downs, numbers) and what it does when it runs.

## The door for other tools: the API

Any program that can make an HTTP request can drive the board:
`/api/light?color=red&on=1`, `/api/state`… (the list is in the
[README](../README.md#the-api)). It answers in JSON with CORS
(`Access-Control-Allow-Origin: *`), so it can also be used from a web page other
than the board's.

There is a catch for every web tool: the board speaks `http://` and the Scratch,
TurboWarp or Snap! sites are `https://`. The browser does not let a secure page
call an unencrypted address on the home network (mixed content). So those tools
need their **desktop version**, or to be opened from a local file or server.

## Other tools, one by one

| Tool | How it would connect | For | Against |
|---|---|---|---|
| **Scratch** (scratch.mit.edu) | It cannot: the official site does not accept custom extensions. | It is the one children know. | No extensions, no way. |
| **TurboWarp** (Scratch with extensions) | A custom extension of about 30 lines that calls the API (sketch below). | It is real Scratch, with its costumes and backdrops. | Needs **TurboWarp Desktop** because of mixed content. |
| **Snap!** | Its «url» block can read `/api/state` and send commands. | Free, very complete, in Spanish. | The web version hits mixed content: use the downloaded one. |
| **MicroBlocks** | Replaces the firmware: blocks run **inside** the board, over USB. Supports the NodeMCU and the D1 mini. | Live programming, no Wi-Fi, keeps working when the computer is closed. | This web app and the three inventions as they are would be lost. |
| **ArduinoBlocks** | Generates Arduino code from blocks. Widely used in Spanish schools. | In Spanish, made for class. | Check whether its current version supports the NodeMCU; it would also replace the firmware. |
| **Blockly** (the Google library Scratch was built with) | Replace our editor with Blockly. | Variables, operators, functions… | It weighs about 1 MB: it does not fit comfortably on the board, and from the internet it does not load on its Wi-Fi. |

**Proposal:** our own editor to start with (no internet, instant, on the tablet),
and for older children a **TurboWarp extension** over the same API, with
TurboWarp Desktop. Since programs are JSON, later an AI (GPT or Claude) could
propose one from a sentence («haz que el amarillo parpadee») and the editor would
show it as blocks to understand and change it.

## Sketch: a TurboWarp extension

Untested: it is the starting point if this path is chosen. It is loaded in
TurboWarp Desktop as a custom extension ("Custom Extension"), without "sandbox"
mode. The block texts are in Spanish, as the children read them.

```js
(function (Scratch) {
  "use strict";
  const PLACA = "http://192.168.4.1";

  class Laboratorio {
    getInfo() {
      return {
        id: "laboratorio",
        name: "Laboratorio",
        blocks: [
          {
            opcode: "luz",
            blockType: Scratch.BlockType.COMMAND,
            text: "luz [COLOR] [ESTADO]",
            arguments: {
              COLOR: { type: Scratch.ArgumentType.STRING, menu: "colores", defaultValue: "red" },
              ESTADO: { type: Scratch.ArgumentType.STRING, menu: "estados", defaultValue: "1" },
            },
          },
          { opcode: "ruido", blockType: Scratch.BlockType.REPORTER, text: "ruido" },
          { opcode: "distancia", blockType: Scratch.BlockType.REPORTER, text: "distancia (cm)" },
        ],
        menus: {
          colores: { acceptReporters: true, items: ["red", "yellow", "green", "all"] },
          estados: { acceptReporters: true, items: ["1", "0"] },
        },
      };
    }

    async luz({ COLOR, ESTADO }) {
      await Scratch.fetch(`${PLACA}/api/light?color=${COLOR}&on=${ESTADO}`);
    }

    async estado() {
      const res = await Scratch.fetch(`${PLACA}/api/state`);
      return res.json();
    }

    async ruido() {
      return (await this.estado()).sound.level;
    }

    async distancia() {
      return (await this.estado()).ghost.cm;
    }
  }

  Scratch.extensions.register(new Laboratorio());
})(Scratch);
```
