# CLAUDE.md — Laboratorio de inventos

Firmware for the NodeMCU (ESP8266) and its web app for children: traffic light,
sound meter, ghost detector and the game ¡Salta, Chispa!, with a Scratch-like
block editor. Read the [README](README.md); to grow it,
[docs/NUEVO_INVENTO.md](docs/NUEVO_INVENTO.md); for the zlecitool platform,
[docs/PLATAFORMA.md](docs/PLATAFORMA.md).

## Rules

1. **No external libraries in the firmware.** Only what the ESP8266 core brings
   (`ESP8266WebServer`, `DNSServer`, `ESP8266mDNS`…): loading the board must be
   opening the `.ino` and pressing «Subir» (Upload).
2. **The web app loads nothing from the internet.** The board has none: no CDN,
   no outside fonts. And JavaScript only in files (`<script src>`), never inline
   or with `onclick=`.
3. **`laboratorio/web_pages.h` is not edited by hand.** Edit `web/` and run
   `python tools/build_web.py`; the generated header is committed.
4. **The simulator is the firmware in Python.** What changes in the logic or the
   API (`lights.h`, `sound.h`, `ghost.h`, `records.h`, `alias.h`, `web_api.h`)
   changes in `tools/simulador.py` in the same commit; the tests compare the two.
5. **Every change with its test**, `pytest` green (none skipped: the page tests
   need Playwright and Chromium) and the firmware compiling:
   `arduino-cli compile --fqbn esp8266:esp8266:nodemcuv2 laboratorio`.
6. **No waiting in the loop.** No `delay()` in `loop()`: the board has to serve
   the Wi-Fi; timing is done with `millis()`.
7. **For children.** The web app's texts in Spanish, informal «tú», short and
   saying what to do; big buttons; it must work on a 360 px phone and on old
   tablets (simple JavaScript, no `?.` or `??`).
8. **Language: English** (the owner, 2026-12-04; the core's
   `docs/estandar/LANGUAGE.md`). Documents, the serial monitor and tool output
   (what whoever loads the board or runs the tools reads), and new or edited
   comments, in English; existing comments are translated when the file is
   edited for a real change. What children see (the web app) stays in Spanish
   (rule 7). Code and API names in English. Paths and file names do not change,
   and history (old CHANGELOG entries, `docs/handoff/`) is not rewritten.
   Comments explain **why**, not what.
9. **What is visible, with its screenshot.** The README goes piece by piece, each
   with its own; when something visible changes, `python tools/capturas.py` and
   look at each image before committing it.
10. **Version and CHANGELOG go together:** `LAB_VERSION` in `laboratorio/config.h`
   (and `VERSION` in the simulator) and an entry in `CHANGELOG.md`.

## Branches

Work happens on `_ztool_dev`, like the rest of the zlecitool tools; `_ztool_main`
only gets what the owner merges. `main` is not touched unless the owner asks;
`main_2024-03-13` is the archive of the previous project.

## Commands

```
pip install -r requirements-dev.txt
python -m playwright install chromium
python tools/simulador.py
python tools/build_web.py
pytest
```
