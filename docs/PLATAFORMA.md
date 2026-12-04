# The Lab on the platform (proposal)

Today the Lab runs on its own: the board creates its Wi-Fi, serves its web app
and knows nothing about tuisku. This is a **proposal** for how it would join the
zlecitool platform without losing that. The decisions marked "the owner's" are
still to be made; none of this is built.

The core pieces named here are those of its
[CONTRATO.md](https://github.com/Leci37/zlecitool-core/blob/develop/CONTRATO.md)
at 0.19, when this was written; they are all still in the core (checked against
0.36, 2026-12-04).

## 1. What is gained

| Today (board only) | With the platform |
|---|---|
| Block programs and challenges, in each tablet's browser | In the account: carried on from another tablet or from home |
| Each board, an island | «Mis placas»: the class's boards, whether they are on, their version, their sensors |
| The ¡Salta, Chispa! class records, the top five, in each board's flash | The school's, from all its boards |
| Programming is dragging blocks | Also **«Programa con una frase»**: the AI proposes the blocks and the child understands and changes them |
| Spanish only | The platform's languages (with Basque, Catalan and Galician) |
| The wiring sheets, on screen | Also as PDF to print and hand out in class |

## 2. What does not change: the board still stands alone

The firmware, its Wi-Fi, its captive portal, its web app and its API stay the
same: **the board works without internet**, in a classroom without Wi-Fi or at a
camp. The platform is an extra for when there is a network. A board without a
token (below) is exactly today's.

## 3. A new tool: `lab`

From the template, like all of them: `zlecitool-lab`, slug `lab`, working on
`_ztool_dev`.

- **Public or business?** (the owner's). The proposal: **business**
  (`rename_tool.py --business`), with the **school as the company**: its
  teachers are its people (owner, admins, members), its boards and tablets, its
  devices, and the AI is paid from the school's balance. Families could come
  later as a public tool, or through the open door (`"door": "open"`, 0.19) to
  look around without a school.
- **Screens:** «Mis placas», «Programas de la clase» (the block editor, the same
  `bloques.js`), «Retos» and «Programa con una frase».
- **What lives in the tool:** its tables `lab_board`, `lab_program`,
  `lab_challenge`, with `org_id` (the school's) and filtered by
  `current_org().id`; its prompts; its copy of `web/` for the editor.

## 4. Boards as core devices (0.18)

The core already has exactly this: **devices** that are not people.

- **Sign-up:** the school's admin adds it in «Empresa» (or
  `flask zt org device <school> "Placa 1" --token --tool lab`) and gets an
  **API token** `ztk_…`, shown once.
- **On the board:** the token goes in `config.h`, like the Wi-Fi. The board calls
  the tool over HTTPS with `Authorization: Bearer ztk_…` (no CSRF token: no
  cookies) on `@device(api=True)` views:
  - `POST /lab/api/latido`: every minute, its version, its mode and its sensors
    (for «Mis placas»);
  - `GET /lab/api/programa`: the program the teacher has sent it, if any.
- **Never a person's password on the board** (CONTRATO, "what is not done"):
  that is what the token is for, revoked from «Empresa».
- **The class tablet,** a browser **paired** with its code (`/zt/pair`): it opens
  the class screen (`@device(home=True)`) without any child typing a password.

**No new libraries in the firmware:** HTTPS with `WiFiClientSecure` (BearSSL),
which comes with the ESP8266 core. Three things need care, each with its
simulator test first:

- **memory**: the compiler leaves about 50 kB free and the Wi-Fi and the server
  take part of it; BearSSL fits with small buffers (`setBufferSizes(512, 512)`),
  and the connection is opened, used and closed;
- **the certificate**: no `setInsecure()`; the domain's root certificate in flash
  (`setTrustAnchors`) and the time from NTP (`configTime`), which certificate
  validation needs;
- **without a network, nothing stops**: if the platform does not answer, the
  board carries on and tries again later.

## 5. Children have no account

They are minors: in Spain, below 14, processing their data needs the consent of
their parents or guardians (GDPR and LOPDGDD). The proposal is not to need it:
**accounts belong to the teachers** (and, if they come, to families); children use
the paired tablets and the boards, and their programs are "the class's" or carry
an alias, with no name or email. The owner decides, and someone who knows the law
reviews it, like the core's legal pages. Since 0.27 the core also has people
without an email address (a card with a QR or a code, `/zt/card`), worth weighing
here before deciding.

## 6. «Programa con una frase»: the AI

«Haz que el semáforo parpadee en amarillo hasta que alguien pulse el botón» → the
AI writes the program in the blocks' JSON, and the editor shows it as blocks: it
is read, understood, changed and run (it never runs by itself).

- A versioned prompt, `lab/prompts/programa.v1.md`, with its **schema**
  (`programa.v1.schema.json`, 0.12): only the block types that exist
  (`light_on`, `wait`, `repeat`…), with their parameters and limits. That way the
  answer always has a shape the editor can draw.
- Its sample answer for the fake AI (`programa.v1.example.json`): tests cost
  nothing.
- In a job (`jobs.submit`) that charges with `charge("programa")` when it ends
  well; the price, in `tool.json`.
- And below it, «¿Te ha servido?» (`zt_feedback`): the quality of each prompt
  version, in the panel.

The worst the AI can ask for is turning on a light or beeping: the board only
understands its own commands.

## 7. What the core provides and what it does not

| Needed | Core piece | |
|---|---|---|
| Teachers' accounts, shared session | accounts (0.2) | ✅ |
| The school, its people and their roles | companies and invitations (0.16) | ✅ |
| The school's balance for the AI | company balance (0.17) | ✅ |
| Boards, with their API token | devices, `@device(api=True)` (0.18) | ✅ |
| Class tablets | paired browser, `@device(home=True)` (0.18) | ✅ |
| Languages, with Basque, Catalan and Galician | `"languages"` (0.18) | ✅ |
| AI with a guaranteed answer shape | prompts with a schema (0.12) | ✅ |
| Wiring sheets as PDF | hybrid PDF (0.4) | ✅ |
| The welcome tutorial | `"tour"` (0.13) | ✅ |
| The board's client (C++, HTTPS with the token) | — | Goes in this repo: the core is Python |

Nothing needs to be asked of the core to start.

## 8. Steps

1. **The owner's:** public or business, the name and slug (`lab`), and minors
   (section 5).
2. ~~List it in the core as an upcoming tool~~: done (the core's README and
   `docs/familia/HERRAMIENTAS.md` list it, slug `lab` proposed).
3. **This repo:** the token in `config.h`, the HTTPS client (heartbeat and
   program) with its simulator test, and everything unchanged without a token.
4. **`zlecitool-lab`** from the template: «Mis placas», «Programas de la clase»,
   the challenges, `check_tool` green.
5. The AI: the prompt, its schema, its sample and its price.
6. Try it with a real school, with the boards and the class tablets.
