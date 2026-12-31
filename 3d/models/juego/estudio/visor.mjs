/* The page where the owner looks at the pieces of the game. First the photos, which are there at once; then the live piece
   over the first photo, drawn by the same studio that took them. The marks go to ``decisiones/lab-juego``. */
{
  const GROUPS = [["Chispa y sus tres mundos", ["chispa", "mundo-campo", "mundo-granja", "mundo-luna"]], ["En el campo", ["cactus", "cactus2", "brocoli", "coche", "deberes", "mates"]], ["En la granja", ["cosechadora", "valla", "gallina", "cerdo", "paca", "pacaMini"]], ["En la luna y por el aire", ["roca", "crater", "alien", "nubarron", "examen", "avion"]], ["Poderes, vidas y premios", ["rayo", "escudo", "cohete", "reloj", "corazon", "estrella", "copa"]], ["Las pegatinas", ["peg-deberes", "peg-noche", "peg-cosechadora", "peg-escudos", "peg-rayos", "peg-brocoli", "peg-agachado", "peg-granja", "peg-luna"]]];
  const NAMES = { "chispa": "Chispa", "mundo-campo": "Mundo 1: el campo", "mundo-granja": "Mundo 2: la granja", "mundo-luna": "Mundo 3: la luna", cosechadora: "Súper Cosechadora", cactus: "Cactus", cactus2: "Dos cactus", deberes: "Montón de deberes", brocoli: "Brócoli", mates: "Libro de mates", coche: "Coche", valla: "Valla", gallina: "Gallina con prisa", cerdo: "Cerdo dormilón", paca: "Paca de paja", pacaMini: "Paca pequeña", roca: "Roca lunar", crater: "Cráter", alien: "Marciano", nubarron: "Nubarrón", examen: "Examen sorpresa", avion: "Avión de papel", rayo: "Rayo", escudo: "Escudo", cohete: "Cohete", reloj: "Reloj", corazon: "Corazón", estrella: "Estrella del final", copa: "Copa del récord", "peg-deberes": "10 deberes", "peg-noche": "Noche sin chocar", "peg-cosechadora": "La Cosechadora", "peg-escudos": "3 escudos", "peg-rayos": "50 rayos", "peg-brocoli": "5 brócolis", "peg-agachado": "Agachado", "peg-granja": "La granja", "peg-luna": "La luna" };
  const LABEL = { wave: "Saludar", walk: "Andar", jump: "Saltar", celebrate: "Celebrar", eat: "Comer", sleep: "Dormir", dizzy: "Mareo", hit: "Recibir golpe", attack: "Atacar", defeated: "Caer vencido", turn: "Dar una vuelta", tap: "Tocar", appear: "Aparecer", vanish: "Desaparecer" };
  const MOOD = { happy: "Contento", celebrate: "Estrellas", eating: "Comiendo", asleep: "Dormido", tired: "Cansado", hungry: "Con hambre", dizzy: "Mareado", cuddle: "Mimos" };
  const FILES = ["kit.js", "0_taller.js", "luz.js", "1_gestos.js", "2_cosas.js", "campo.js", "chispa.js", "cielo.js", "cosechadora.js", "granja.js", "luna.js", "mundos.js", "papel.js", "pegatinas.js"], ids = GROUPS.flatMap(g => g[1]);
  const $ = i => document.getElementById(i), quiet = matchMedia("(prefers-reduced-motion: reduce)").matches, small = matchMedia("(pointer: coarse), (max-width: 700px)").matches, btn = (k, v, t, on) => `<button type="button" data-${k}="${v}" aria-pressed="${!!on}">${t}</button>`;
  $("todos").innerHTML = GROUPS.map(([t, list]) => `<section class="g"><h3>${t}</h3><div class="r">` + list.map(i => `<div class="c" id="c-${i}"><button type="button" data-ver="${i}"><img src="fotos/${i}.webp" alt="" loading="lazy" width="640" height="640"><span>${NAMES[i]}</span></button><div class="v" role="group" aria-label="${NAMES[i]}">${btn("v", "vale", "Vale").replace("<button", `<button data-id="${i}"`)}${btn("v", "cambiar", "Cambiar").replace("<button", `<button data-id="${i}"`)}</div></div>`).join("") + "</div></section>").join("");

  /* ---------- the live piece ---------- */
  let K = null, S = null, m = null, d = null, stage = "", yaw = .35, vy = 0, lift = 0, drag = null, clock = 0, last = 0, room = 1.3, near = false, seen = true, dirty = true, turn = 0, busy = false;
  /* How well it is drawn: it goes down by itself where the machine cannot keep up. The worlds weigh much more than a piece alone,
     so each has its own level: a slow world must not leave the pieces blurred afterwards. */
  const LEVELS = [[1, 1], [1, .8], [1, .62], [0, .62], [0, .48]]; const levels = [+small, +small], big = () => +(!!d && d.kind === "scene"); let slow = 0, count = 0, rest = 0;
  const kept = new Map();
  const say = t => { $("aviso").hidden = !t; $("aviso").textContent = t || ""; };
  function get(id, st) { const key = id + "|" + st; let q = kept.get(key); if (q) kept.delete(key); else q = K.make(id, { stage: st }); kept.set(key, q); while (kept.size > (small ? 2 : 4)) { const [k, old] = kept.entries().next().value; kept.delete(k); old.dispose(); } return q; }
  const breath = () => new Promise(r => requestAnimationFrame(() => setTimeout(r, 0)));
  async function show(id, play, st) {
    if (!S) return; const mine = ++turn; d = K.defs[id]; stage = d.stages ? (d.stages.includes(st) ? st : d.stages[0]) : "adulta"; document.querySelectorAll(".c.p").forEach(q => q.classList.remove("p")); $("c-" + id).classList.add("p"); $("nombre").textContent = d.kind === "scene" || !/^peg/.test(id) ? NAMES[id] : "Pegatina: " + NAMES[id]; busy = true; if (!kept.has(id + "|" + stage)) { say("Preparando…"); if (show.id) { $("portada").className = "foto"; $("portada").src = "fotos/" + id + ".webp"; $("portada").hidden = false; $("lienzo").classList.remove("ya"); } } await breath(); await breath(); if (mine !== turn) return;
    m = get(id, stage); m.stop().setMood(d.rest || "happy"); m.tick(clock); size(); S.use(m);
    /* Material by material, giving the page a rest in between. */
    { const l = S.toWarm(); let t = performance.now(); for (let i = 0; i < l.length; i++) { try { S.warm(l[i]); } catch (e) { /* it will be prepared when it is drawn */ } if (performance.now() - t > 60) { say(`Preparando… ${Math.round((i + 1) / l.length * 100)} %`); await breath(); if (mine !== turn) return; t = performance.now(); } } } if (id !== show.id) { yaw = d.kind === "scene" ? .12 : .4; vy = 0; lift = 0; } show.id = id;
    $("movs").innerHTML = m.moves.map(n => btn("mov", n, (d.moves[n] && d.moves[n].label) || LABEL[n] || n)).join(""); $("caras").hidden = !m.moods.length; $("caras").innerHTML = m.moods.map(n => btn("cara", n, MOOD[n] || n, n === (d.rest || "happy"))).join(""); $("etapa").hidden = !d.stages || d.stages.length < 2; $("etapa").innerHTML = (d.stages || []).map(s => `<option${s === stage ? " selected" : ""}>${s}</option>`).join("");
    const h = d.today && d.today.split("/").pop().replace("{stage}", stage).normalize("NFD").replace(/[\u0300-\u036f]/g, ""); $("hoy").hidden = !h; if (h) $("hoy").firstElementChild.src = "hoy/" + h; room = target(); draw(); $("lienzo").classList.add("ya"); $("portada").hidden = true; say(""); busy = false; slow = count = 0; rest = performance.now() + 700; if (play && m.moves.length && !quiet) push(m.moves[0]);
  }
  const target = () => { const wide = d.kind === "scene"; const tight = $("escena").clientWidth < 600 ? .84 : 1; return (wide ? 1.04 : (m && m.now ? 1.56 : 1.3) * tight) * (near ? .56 : 1); };
  function size() { if (!S) return; const e = $("escena"), [q, s] = LEVELS[levels[big()]], k = Math.min(devicePixelRatio || 1, 2) * s, w = e.clientWidth * k, f = Math.min(1, 1900 / w); if (S.quality !== q) { S.quality = q; S.w = 0; } S.size(w * f, e.clientHeight * k * f); dirty = true; }
  function draw() { S.render({ yaw, up: Math.max(-.02, Math.min(1.2, (d.up || .13) + lift)), room, n: 1 }); }
  function push(n) { m.play(n); document.querySelectorAll("[data-mov]").forEach(q => q.setAttribute("aria-pressed", q.dataset.mov === n)); }
  function frame(ms) {
    requestAnimationFrame(frame); const gone = ms - last, dt = Math.min(.05, gone / 1000); last = ms; if (!seen || document.hidden || !m || busy) { count = slow = 0; return; } if (!quiet || m.now) clock += dt; else if (!dirty && drag === null && Math.abs(vy) < 1e-4) return; dirty = false;
    if (drag === null) { yaw += vy; vy *= .92; } else vy *= .6; /* with the finger still, the piece stays still */ const was = m.now; m.tick(clock); if (was && !m.now) document.querySelectorAll("[data-mov]").forEach(q => q.setAttribute("aria-pressed", false)); room += (target() - room) * .09; draw();
    /* Few pictures but very slow ones are enough to know: waiting for 24 of them would take longest where it is most needed. One hiccup alone does not count. */
    if (ms > rest) { slow += Math.min(gone, 400); if (++count >= 24 || (slow > 900 && count > 2)) { const w = big(); if (slow / count > 42 && levels[w] < LEVELS.length - 1) { levels[w] = Math.min(LEVELS.length - 1, levels[w] + (slow / count > 150 ? 2 : 1)); size(); rest = ms + 500; } slow = count = 0; } }
  }
  const load = src => new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.body.append(s); });
  (async () => {
    try {
      window.M3D_INK = 0x2b2140; if (small) window.M3D_FINE = .5; await load("https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"); for (const f of FILES) await load("js/" + f); K = window.m3d; S = new K.shared.Estudio($("lienzo"), { map: small ? 1024 : 2048, ns: small ? 8 : 12 }); size(); await show("chispa", true); requestAnimationFrame(frame);
    } catch (e) { S = null; say("Aquí sólo se ven las fotos"); $("caras").closest(".m").hidden = true; }
    window.visor = { get ready() { return !busy && !!m; }, get level() { return levels[big()]; }, show, get S() { return S; }, get m() { return m; } };
  })();
  document.addEventListener("visibilitychange", () => { rest = performance.now() + 700; slow = count = 0; });
  const cv = $("lienzo"); cv.addEventListener("webglcontextlost", () => { m = null; $("portada").className = "foto"; $("portada").src = "fotos/" + (show.id || "chispa") + ".webp"; $("portada").hidden = false; cv.classList.remove("ya"); say("Recarga la página para moverlo"); }); cv.onpointerdown = e => { drag = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); }; cv.onpointermove = e => { if (!drag) return; vy = (drag[0] - e.clientX) * .0085; yaw += vy; if (e.pointerType !== "touch") { lift += (e.clientY - drag[1]) * .005; lift = Math.max(-.3, Math.min(1.1, lift)); } drag = [e.clientX, e.clientY]; dirty = true; }; cv.onpointerup = cv.onpointercancel = () => { drag = null; };
  cv.onkeydown = e => { const k = { ArrowLeft: [.05, 0], ArrowRight: [-.05, 0], ArrowUp: [0, .08], ArrowDown: [0, -.08] }[e.key]; if (!k) return; vy += k[0]; lift = Math.max(-.3, Math.min(1.1, lift + k[1])); dirty = true; e.preventDefault(); };
  const sizes = new ResizeObserver(size), sight = new IntersectionObserver(e => { seen = e[0].isIntersecting; }); sizes.observe($("escena")); sight.observe($("escena"));

  /* ---------- what the owner says ---------- */
  const KEY = "m3d-lab-juego", OWED = KEY + "-owed", DOC = "decisiones/lab-juego"; let st = { votos: {}, nota: "" }, db = null, ready = false, touched = false, timer = 0;
  /* A mark is not lost: OWED stays in this browser until the database says yes, and the next visit sends it. While something has not
     arrived yet (edits !== sent), what comes from the database never replaces it. */
  let edits = 0, sent = 0;
  const clean = x => { const o = { votos: {}, nota: "" }; for (const i of ids) { const v = x && x.votos && x.votos[i]; if (v === "vale" || v === "cambiar") o.votos[i] = v; } if (x && typeof x.nota === "string") o.nota = x.nota.slice(0, 3000); return o; };
  const paint = () => { document.querySelectorAll(".v button").forEach(b => b.setAttribute("aria-pressed", st.votos[b.dataset.id] === b.dataset.v)); if ($("nota").value !== st.nota) $("nota").value = st.nota; };
  function save() { touched = true; edits++; paint(); try { localStorage.setItem(KEY, JSON.stringify(st)); localStorage.setItem(OWED, "1"); } catch (e) { /* only this browser loses it */ } if (!ready) { $("estado").textContent = db === false ? "Guardado sólo en este navegador" : "Guardando…"; return; } $("estado").textContent = "Guardando…"; clearTimeout(timer); timer = setTimeout(async () => { const mine = edits; try { await db.doc(DOC).set({ ...JSON.parse(JSON.stringify(st)), at: new Date().toISOString() }); if (edits !== mine) return; sent = mine; try { localStorage.removeItem(OWED); } catch (e) { /* it will be sent again, which does no harm */ } $("estado").textContent = "Guardado"; } catch (e) { $("estado").textContent = "Guardado sólo en este navegador"; } }, 500); }
  document.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return; const q = b.dataset;
    if (q.mov) push(q.mov); else if (q.cara) { m.stop().setMood(q.cara); dirty = true; document.querySelectorAll("[data-cara]").forEach(x => x.setAttribute("aria-pressed", x === b)); document.querySelectorAll("[data-mov]").forEach(x => x.setAttribute("aria-pressed", false)); }
    else if (q.ver) { show(q.ver, true); $("escena").scrollIntoView({ behavior: quiet ? "auto" : "smooth" }); } else if (q.v) { if (st.votos[q.id] === q.v) delete st.votos[q.id]; else st.votos[q.id] = q.v; save(); }
    else if (b.id === "cerca") { near = !near; b.setAttribute("aria-pressed", near); dirty = true; if (quiet) room = target(); } else if (b.id === "linea" && S) { S.line = S.line ? 0 : 1.6; b.setAttribute("aria-pressed", !!S.line); dirty = true; }
  });
  $("etapa").onchange = e => show(show.id, false, e.target.value); $("nota").oninput = e => { st.nota = e.target.value; save(); };
  try { st = clean(JSON.parse(localStorage.getItem(KEY))); touched = !!localStorage.getItem(OWED); } catch (e) { /* nothing kept here */ } paint();
  (async () => {
    try { db = window.claude && window.claude.use ? await window.claude.use("db") : false; } catch (e) { db = false; } if (!db) { db = false; return; }
    db.doc(DOC).onSnapshot(s => { if (s.metadata && s.metadata.fromCache && !s.exists) return; const got = s.exists ? clean(s.data()) : null, first = !ready; if (first && !(s.metadata && s.metadata.fromCache)) ready = true; if (first && touched) { if (got) st = { votos: { ...got.votos, ...st.votos }, nota: st.nota || got.nota }; if (ready) save(); return; } if (first && ready && !got && (st.nota || Object.keys(st.votos).length)) { save(); return; } if (got && edits === sent && document.activeElement !== $("nota")) { st = got; paint(); } }, () => { db = false; ready = false; });
  })();
}
