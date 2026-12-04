# Laboratorio de inventos

Three inventions and a game for children with a **NodeMCU (ESP8266)** board,
part of the **zlecitool** tool family by **tuisku**
([tuisku.ai](https://tuisku.ai)): a **traffic light**, a **sound meter**, a
**ghost detector** (each with its own games) and **¡Salta, Chispa!**, a
run-and-jump game played with the board, alone or in pairs. Everything is
driven from a phone, tablet or computer, and **programmed with blocks, as in
Scratch**. The web app lives inside the board: no internet, no accounts, nothing
to install.

![The home page, served by the board: the three inventions and the game](docs/img/portada.png)

*The home page as the board serves it on its own Wi-Fi. Chispa, the light bulb,
is the mascot. The whole web app (87 kB compressed) is inside the firmware.*

This README matches version **1.2.3** (see [CHANGELOG.md](CHANGELOG.md)). Today
the Lab runs on its own, without the `zlecitool-core` core; how it would join the
platform is in [docs/PLATAFORMA.md](docs/PLATAFORMA.md).

The web app's texts are in Spanish, for Spanish-speaking children: the screen
texts quoted here («Jugar», «¡Ejecutar!»…) are what the screen shows.

| Document | For whom |
|---|---|
| [docs/PLATAFORMA.md](docs/PLATAFORMA.md) | Whoever brings it into tuisku: what stays on the board, what would go to a `lab` tool and what the core already provides (accounts, schools, devices, AI). |
| [docs/BLOQUES.md](docs/BLOQUES.md) | Whoever wants to program it with blocks or with another tool (TurboWarp, Snap!, MicroBlocks…). |
| [docs/NUEVO_INVENTO.md](docs/NUEVO_INVENTO.md) | Whoever adds an invention: pins, firmware, simulator and web. |
| [docs/handoff/](docs/handoff/) | Whoever brings a new design: each Claude Design export as it came, with its `CAMBIOS.md` (what is applied and what stays as the app has it). |
| [CHANGELOG.md](CHANGELOG.md) | What each version brings. |
| [CLAUDE.md](CLAUDE.md) | The rules for working in this repo, for the AI too. |

## What it does, piece by piece

Each invention, and the game too, has three tabs: **Jugar** (play),
**Programar** (program, with five or six challenges) and **Montar** (build, with
the wiring drawing). For each piece, "Wiring" says what to connect to the board.
Everything lives at once on the same board with the same three LEDs: you wire it
once and move from one invention to another without unplugging anything.

**All the games**, each with its screenshot further down:

| Game | Where | Played with |
|---|---|---|
| 🎮 ¡Salta, Chispa! (one or two players) | [its page](#-salta-chispa) | the FLASH button, a clap or a hand; or tapping the screen |
| 🟢🔴 Luz roja, luz verde (red light, green light) | [the traffic light](#-the-traffic-light) | the distance sensor: you are the game piece |
| 🤫 Reto del silencio (silence challenge) | [the sound meter](#-the-sound-meter) | the microphone: ten seconds without reaching yellow |
| 👏 Récord de palmada (clap record) | [the sound meter](#-the-sound-meter) | the microphone |
| ⚔️ Duelo de palmadas (clap duel) | [the sound meter](#-the-sound-meter) | the microphone, in teams |
| 👻 Cazar fantasmas (ghost hunt) | [the detector](#-the-ghost-detector) | the distance sensor: a hand, up to 5 |
| ⏱ Caza contrarreloj (timed hunt) | [the detector](#-the-ghost-detector) | the distance sensor, for one minute |

### 🚦 The traffic light

The lights on the screen are the real ones: tap them and they light up on the
board. Three modes: **Yo** (by hand), **Automático** (green, yellow, red, at
three speeds) and **Noche** (yellow blinks). In automatic, «Quiero cruzar» (or
the board's FLASH button) brings red forward, the pedestrian light turns green
and the buzzer beeps for blind people.

![The traffic light with red on and the pedestrian on green, and the modes](docs/img/semaforo.png)

Below it, a game to move around: **🟢🔴 Luz roja, luz verde**. You start more than
40 cm from the board; on green you walk towards it and on red, freeze! The
distance sensor is the referee: if you move more than 6 cm on red, back to the
start. Whoever reaches 12 cm wins, and the best time is kept as the record.

![Luz roja, luz verde: on green, 54 cm from the board and moving closer](docs/img/luzroja.png)

**Wiring:** three LEDs, each with its 220 Ω resistor, on D5 (red), D6 (yellow)
and D7 (green); the buzzer on D8, for sound. The pedestrian button is already
on the board. For «Luz roja, luz verde», the ghost detector's distance sensor.

### 🧩 Programming with blocks

Blocks are tapped (or dragged) into a sequence, and **▶ ¡Ejecutar!** runs it
step by step: the board does each thing and the running block glows, as in
Scratch. By family, with their colours: 💡 lights (on, off, all off), 🔊 sound
(beep, play a note), 🔁 control (wait, repeat, forever) and 📡 sensors (wait for
the button, for noise or for something to come close; «si el ruido es…», «si
algo está a menos de…»). Loops show which round they are on; what will never run
(below a «por siempre») is greyed out. Each invention shows its blocks, comes
with an example and its challenges with stars. The game also has ⚡ events,
«cuando Chispa salte, choque, coja un rayo…», each waiting on its own while the
rest of the program runs. The program is saved in the browser.

![The block editor running the traffic light example: «esperar 3 segundos» glows and the loop is on round 1 of 3](docs/img/bloques.png)

**Wiring:** nothing else; you program whatever is wired.

### 🎤 The sound meter

A needle from 0 to 100 (like decibels: hearing works in steps), Chispa's face,
a graph of the last 30 seconds and, on the board, the traffic light LEDs: green,
yellow or red depending on the noise. Colours and sensitivity are set with
sliders. Three games: the **silence challenge** (ten seconds without reaching
yellow), the **clap record** and the **⚔️ clap duel**: two teams take turns at
the loudest clap, over three rounds, and the board's light shows who is winning
(yellow on a tie). The board keeps each clap's peak for two seconds, so in the
duel even a very short one counts (one before «¡AHORA!» does not).

![The sound meter: the needle, the graph with a clap and the board's lights](docs/img/sonometro.png)

![The sound meter games: the silence challenge at six seconds, and the clap record](docs/img/sonometro-juegos.png)

![The clap duel: red scored 88 and it is green's turn](docs/img/duelo.png)

**Wiring:** a microphone with an amplifier (MAX4466 or MAX9814; KY-038 also
work, though they hear less): OUT on A0, VCC on 3V3 and GND on GND.

### 👻 The ghost detector

An ultrasonic radar: the closer something is, the more **spectral energy** (0
to 5), the more the ghost shows and the faster the board beeps. At 5, «¡BUUU!»
and a ghost caught (with its flash). The "near" and "far" distances can be set.
In the **⏱ timed hunt** you have one minute to catch as many as you can, with
the clock and the score above the radar; at the end the clock stays four seconds
with the result and goes away.

![The detector at 9 cm: the radar, energy at maximum and the ghost](docs/img/fantasmas.png)

![The timed hunt: 52 seconds left and three ghosts so far](docs/img/contrarreloj.png)

**Wiring:** an HC-SR04 sensor: VCC on VIN (5 V), GND on GND, TRIG on D1 and ECHO
on D2 through a 1 kΩ resistor, with a 2 kΩ one from D2 to GND (ECHO gives 5 V
and the board takes 3.3 V). With an HC-SR04P they are not needed: VCC on 3V3 and
ECHO straight to D2.

### 🎮 ¡Salta, Chispa!

Like Chrome's dinosaur when there is no internet, but with Chispa, colourful
drawings, day and night, and **real controllers**: the board's **FLASH button**,
a **clap** or a **hand** less than 15 cm from the sensor (and always tapping the
screen or the space bar). With the hand between 15 and 30 cm (or the ↓ arrow, or
«Agáchate»), Chispa **ducks** and the flying exam passes overhead (jumping also
works). Unwelcome things come along: cactus, homework, broccoli, the maths book,
a car in a hurry and the **Nubarrón** (the storm cloud), which drops exams from
above. Three powers help (shield, rocket and slow motion) and there are bolts to
collect; three lives, or five in **🐢 modo tortuga** (turtle mode), which is
slower. While nobody plays, the start screen plays by itself. The board's lights
follow the game: green while running, yellow with a power, red on a crash.

- **Three worlds:** the countryside 🌵, the farm 🐔 and the moon 🌙, where jumps
  go higher. Each has its own obstacles, and winning one unlocks the next.
- **The finale, in phases.** At 800 m the **Súper Cosechadora** (the super
  harvester) arrives: first it throws hay bales, then it asks for three jumps in
  a row and at the end only the rocket gets over it. On winning, one to three
  stars depending on the bolts collected.
- **Two players**, on a split screen: player 1 jumps with the button (or the A
  key) and player 2 with claps (or L). Whoever gets furthest wins.
- **Class records:** whoever makes the top five enters an alias (never the real
  name), and the board keeps them in its flash memory: they show on any tablet
  and survive unplugging.
- **To collect:** the bolts from every game unlock **Chispa colours**, and there
  are **nine stickers** to win.
- **Programmable:** with «⚡ cuando…» blocks, for example making the green light
  turn on at each jump and the red one beep at each crash.

<p>
<img src="docs/img/juego-inicio.png" width="420" alt="The start: how many players, what speed and which world; here, the moon">
<img src="docs/img/juego.png" width="420" alt="At night, with the rocket: Chispa flies between bolts">
</p>
<p>
<img src="docs/img/juego-cosechadora.png" width="420" alt="The finale, in its third phase: «¡Ahora! ¡Salta con el cohete!»">
<img src="docs/img/juego-victoria.png" width="420" alt="«¡Has saltado la Súper Cosechadora!»: one star (the next one at 10 bolts), go to the farm and enter the class records">
</p>
<p>
<img src="docs/img/juego-fin.png" width="420" alt="Game over: what got you, the metres and the class records, with the alias">
</p>
<p>
<img src="docs/img/juego-dos.png" width="420" alt="Two players: the button player on top, the clap player below">
<img src="docs/img/juego-duo-fin.png" width="420" alt="Two players, at the end: player 1 wins, 414 m against 67">
</p>

![The Jugar tab: what you jump with (with what the board hears and sees), Chispa's colours, the stickers and the records](docs/img/juego-jugar.png)

![Programming the game: the example with two «⚡ cuando…» blocks](docs/img/juego-bloques.png)

**Wiring:** nothing for the button. For the clap, the sound meter's microphone;
for the hand, the detector's sensor.

### 🔌 Building

Each invention comes with its parts list, the **diagram** of the NodeMCU with
its real pins (that invention's parts in colour; the others', in grey), the table
of which leg goes to which pin and the steps, with what you need to know (the
LED's long leg, what the resistor is for). At start-up each light comes on with
its note (C, E, G): if one does not, that LED is the wrong way round.

![«Cómo se conecta» for the traffic light: the diagram and the pin table](docs/img/montar.png)

**Wiring:** whatever each invention says. The full diagram is below
([Wiring](#wiring)).

### 📶 The board's Wi-Fi

The board creates its own Wi-Fi, **Laboratorio-XXXX** (the four letters come from
each board: in a class with several, they do not get mixed up), with no password
or with the one in `config.h`. It is a **captive portal**: on joining, the phone
opens the web app by itself, as on a hotel Wi-Fi; if not, `http://192.168.4.1`
or `http://laboratorio.local`. It can also join the home Wi-Fi (`config.h`); if
it cannot within 15 seconds, it creates its own.

**In class, one board per group.** Its Wi-Fi takes **8 devices** at most (the
chip's limit: the ninth does not get in), and runs more smoothly with 4 to 6.
They all drive the same lights, so each board does one invention at a time. With
more devices, use a router's Wi-Fi (`config.h`): there the limit of 8 goes away,
although the board still answers one request at a time.

**The quietest channel.** At start-up, before creating its Wi-Fi, the board
listens to the networks around for about two seconds and picks channel 1, 6 or
11, whichever is least noisy: a strong network counts more than a distant one,
and one on 3 disturbs both 1 and 6. On a tie (a room with no networks, or several
boards starting at once), each board's serial number decides, so in a class with
several they do not all pile onto the same one. It can be fixed with
`WIFI_AP_CHANNEL` in `config.h`. On the home Wi-Fi the channel is the router's.

**Wiring:** nothing.

### 📱 On a phone

Everything fits a 360 px phone and tablets: the block palette shows one family
at a time and stays on top while scrolling down the program; the diagram scrolls
sideways; the game asks you to turn the phone.

![On a phone: the traffic light, the block editor and the game](docs/img/movil.png)

### What you do not see

- **No libraries:** the firmware only uses what the ESP8266 core brings
  (`ESP8266WebServer`, `DNSServer`, `ESP8266mDNS`): loading it means opening the
  `.ino` and pressing «Subir» (Upload). It compiles with 3.1.2 and with 2.7.4.
- **The web app, inside the firmware:** it is written in `web/` as normal files
  and `tools/build_web.py` compresses it (303 kB → 87 kB) into
  `laboratorio/web_pages.h`, with its ETag (the phone does not download it again
  if it has not changed). Nothing comes from the internet: no fonts, no
  libraries.
- **Claps** are detected on every microphone reading (not every 150 ms): in the
  game, a late jump is a crash.
- **Class records, in flash:** in the "EEPROM" that the ESP8266 core provides (no
  extra libraries). It is only written when someone makes the top five. The
  alias is cleaned on the board (no `<>"&`, 12 letters at most, counting «ñ» and
  emojis properly), and records are cleared with `/api/records?clear=1`.
- **The simulator** (`tools/simulador.py`): the same logic as the firmware, in
  Python, with a fake microphone and sensor. It lets you use the web app without
  a board, and the tests use it.
- **The tests:** 169, with pytest and Chromium: that the firmware, the simulator
  and the web app agree (the commands, the shape of the state, the settings; the
  records' alias is compared by compiling the firmware's), the blocks running
  (the «⚡ cuando…» ones at the same time too), the game with each controller and
  each new idea (two players, worlds, turtle, ducking, records, stickers, the
  phased finale), each invention's games, and that nothing overflows a 360 px
  phone.
- **The API,** to program it from outside ([below](#the-api)).

## Wiring

![The full diagram: the NodeMCU with the lights, the buzzer, the microphone and the sensor](docs/img/esquema.png)

| Part | Leg | NodeMCU pin |
|---|---|---|
| 🔴 Red / 🟡 yellow / 🟢 green LED | long leg (+), each with its 220 Ω resistor | **D5** / **D6** / **D7** |
| The three LEDs | short legs (−) | **GND** |
| 🔊 Passive buzzer (optional), preferably piezoelectric | + / − | **D8** / **GND** |
| 🎤 Microphone (MAX4466, MAX9814, KY-038…) | OUT (or AO) / VCC / GND | **A0** / **3V3** / **GND** |
| 👻 HC-SR04 sensor | VCC / GND / TRIG | **VIN** (5 V) / **GND** / **D1** |
| 👻 HC-SR04 sensor | ECHO, through a 1 kΩ resistor (and a 2 kΩ one from D2 to GND) | **D2** |
| 🔘 Pedestrian and game button | already on the NodeMCU: the **FLASH** button (on a Wemos D1 mini, a push button between D3 and GND) | D3 |

Always **with the board unplugged** when changing wires. Pins are changed in
[`laboratorio/config.h`](laboratorio/config.h); the board's cheat sheet is
[docs/img/nodemcu-pinout.jpg](docs/img/nodemcu-pinout.jpg).

About the buzzer: a **piezoelectric** one goes straight to D8. A coil one (the
magnetic kind) draws more current than a pin gives, and a three-leg module with a
transistor can hold D8 high at start-up, and then the board does not boot.

### Which boards does it run on?

On an **ESP8266** with the NodeMCU's pins. The firmware is small: 396 kB of its
program megabyte (37 %), 32 kB of RAM (40 %; about 4 kB is the Lab's, the rest is
the core's Wi-Fi) and the web app, 87 kB compressed, sent from flash in chunks
without using RAM. At start-up about 49 kB are left for the Wi-Fi and the
connections. The "94 %" of IRAM the compiler reports also counts the 32 kB of
cache: 3.8 kB of real code space is left, almost all of it the core's.

| Board | Works? | What to know |
|---|---|---|
| **NodeMCU v2 or v3** (ESP-12E/F, 4 MB) | Yes, as is | The one in this README. Board in the IDE: «NodeMCU 1.0 (ESP-12E Module)». |
| **Wemos / LOLIN D1 mini** (4 MB) | Yes, the same firmware | No FLASH button: a push button between D3 and GND. Its «5V» pin acts as VIN. Board: «LOLIN(WEMOS) D1 R2 & mini». |
| **Bare ESP-12E/F** | Yes, with its circuit | It needs what the NodeMCU brings: a 3.3 V regulator, resistors on EN, RST, GPIO0 and GPIO15, a USB-serial adapter and a divider on A0 (the chip only reads up to 1 V; without it, the microphone saturates). |
| **Wemos D1 R1** (Arduino Uno shape) | Not without changes | It compiles, but its D1…D8 are other pins: D1 is TX and D8, a boot pin. |
| **ESP-01 / ESP-01S** | No | Only four pins and no analogue one: the lights, the sensor and the microphone do not fit. |

Compiled with ESP8266 core 3.1.2 for the NodeMCU 1.0 and 0.9, the D1 mini, the D1
mini Lite (1 MB) and the D1 mini Pro: the same size on all of them. With any other
board selected in the IDE (the «Generic ESP8266 Module», the ESP8285, the D1
R1…) it stops on purpose with a single error saying which one to choose
(`config.h`): those do not have the D1…D8 names, or have them on other pins.

## Loading the board

1. In the **Arduino IDE**, *Preferences → Additional boards manager URLs*:
   `https://arduino.esp8266.com/stable/package_esp8266com_index.json`. In the
   *Boards manager*, **esp8266** (3.1.2; 2.7.4 also works).
2. Open [`laboratorio/laboratorio.ino`](laboratorio/laboratorio.ino), choose
   **NodeMCU 1.0 (ESP-12E Module)** and its port, and **Upload**. No library is
   needed.
3. The serial monitor (115200) shows the Wi-Fi name and the address.

Or with `arduino-cli`:

```
arduino-cli core install esp8266:esp8266 --additional-urls https://arduino.esp8266.com/stable/package_esp8266com_index.json
arduino-cli compile --fqbn esp8266:esp8266:nodemcuv2 laboratorio
arduino-cli upload --fqbn esp8266:esp8266:nodemcuv2 -p /dev/ttyUSB0 laboratorio
```

## Trying it without a board

```
pip install -r requirements-dev.txt
python tools/simulador.py        # http://localhost:8080: the web app with a fake board
```

With `--quiet`, the sensors do not move by themselves and are moved by hand:
`/sim?sound=80`, `/sim?cm=15`, `/sim?clap=1` (simulator only).

## The API

Everything the web app does, it does with these commands, and any other program
can use them: they answer in JSON and allow CORS. They are GET so they can be
tried by typing them in the browser.

| Command | What it does |
|---|---|
| `/api/state` | Everything the board knows: mode, lights, noise, claps, distance, settings and the board. |
| `/api/input` | Just enough to play: button presses, claps, distance and noise. |
| `/api/mode?set=manual\|auto\|night\|sound\|ghost` | Who drives the lights. |
| `/api/light?color=red\|yellow\|green\|all&on=1\|0` | Turns on or off (without `on`, toggles). Sets manual mode. |
| `/api/beep?hz=880&ms=200` | A beep or a note on the buzzer. |
| `/api/walk` | Like pressing the FLASH button. |
| `/api/settings?soundRed=80&ghostNear=25…` | Changes the named settings. |
| `/api/records` | The ¡Salta, Chispa! class records: the top five. With `clear=1`, clears them. |
| `/api/record?alias=Rayo&m=906&t=0&w=field` | A new record: `t=1` if in turtle mode; `w`, the world (`field`, the countryside; `farm`, the farm; `moon`, the moon). Answers the list and the rank (0 if it does not make it). |
| `/api` | This list. |

```python
import json, urllib.request
placa = "http://192.168.4.1"
urllib.request.urlopen(placa + "/api/light?color=green&on=1")
estado = json.load(urllib.request.urlopen(placa + "/api/state"))
print(estado["sound"]["level"], estado["ghost"]["cm"])
```

## Tests

```
pip install -r requirements-dev.txt
python -m playwright install chromium
pytest
```

Without Playwright, the page and game tests are skipped instead of failing: do
not count them as tested if they were skipped. If you touch `web/`, run
`python tools/build_web.py` first (a test fails if `web_pages.h` is out of date).

**The screenshots in this README** (`docs/img/`) come from the simulator, in
Chromium at 1280 px wide (the phone at 390), as 256-colour PNGs. When something
visible changes, they are redone: `python tools/capturas.py`.

## What is here

```
laboratorio/           the firmware (one IDE tab per part)
├── laboratorio.ino    setup() and loop(): only starts and dispatches
├── config.h           ⚙️ what can be changed: the Wi-Fi and the pins
├── settings.h         the web app's settings (sliders)
├── lights.h           🚦 the lights, their modes, the traffic light and the button
├── sound.h            🎤 the microphone: level, peak and claps
├── ghost.h            👻 the distance sensor
├── buzzer.h           🔊 the buzzer
├── network.h          📶 the Wi-Fi, the captive portal and laboratorio.local
├── channel.h          📻 the quietest channel for its Wi-Fi (no Arduino code)
├── records.h          🏆 the class records, in flash
├── alias.h            ✏️ how a record's alias is cleaned (no Arduino code)
├── web_api.h          🌐 the web app and the API
└── web_pages.h        the compressed web app (generated: do not edit)
web/                   the web app: one page per invention, the game and the shared parts
├── app.css, app.js    styles, Chispa, tabs, challenges, talking to the board
├── bloques.js         the block editor and its runner
├── esquema.js         the «Montar» diagrams
└── juego.js           ¡Salta, Chispa!
tools/
├── build_web.py       web/ → laboratorio/web_pages.h (and --check)
├── simulador.py       the board in Python, to test without one
└── capturas.py        this README's screenshots
tests/                 firmware ↔ simulator ↔ web, the records, the pages and the games in Chromium
docs/                  PLATAFORMA, BLOQUES, NUEVO_INVENTO; docs/img/, the screenshots
.github/workflows/     the tests and the firmware build on every push
```

## Branches

Like the rest of the zlecitool tools, work goes to **`_ztool_dev`**, and
**`_ztool_main`** only gets what the owner merges. `main` only gets what the owner
asks to merge (by pull request). The previous project (the ball-cart automaton,
with ESPAsyncWebServer) is archived in **`main_2024-03-13`**, the date of its last
change.

## CI

`.github/workflows/pruebas.yml`, on every push to `_ztool_dev` or `_ztool_main` and
on every pull request: the tests (pytest with Chromium) and the firmware build for
the NodeMCU with `arduino-cli`. Nothing goes on top of a red run.
