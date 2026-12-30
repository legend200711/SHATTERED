/**
 * boombox.js — the boombox on its own page.
 *
 *   - CASSETTE and 8-TRACK: any song on demand, on the tape of your choice
 *   - RADIO: the live music stations. They run on the clock, like the
 *     TV channels, so everyone tuned in hears the same song at the same point
 *
 * It has its own audio player. app.js makes sure only one machine plays at a time.
 */
import { LINEUPS, isVideo, scheduleAt, probeDuration, glide } from "./tv.js";

const PREF_KEY = "shattered-boombox", DUR_KEY = "shattered-tv-durations";
const SILENT_WAV = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=";
const STATIONS = [
  { mhz: 89.3, ch: 3, name: "SHATTERED FM", pick: LINEUPS.all },
  { mhz: 94.7, ch: 4, name: "FRESH TAPES", pick: LINEUPS.newest },
  { mhz: 99.5, ch: 5, name: "A.I. AFTER DARK", pick: LINEUPS.ai },
  { mhz: 105.1, ch: 6, name: "HUMAN TOUCH", pick: LINEUPS.human },
];
const LO = 87, HI = 109;

const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const hash = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const clock = s => `${Math.floor(Math.max(0, s || 0) / 60)}:${String(Math.floor(Math.max(0, s || 0) % 60)).padStart(2, "0")}`;
const read = key => { try { return JSON.parse(localStorage.getItem(key)) || {}; } catch { return {}; } };
const write = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* storage full or blocked */ } };

const key = (act, face, label) => `<button type="button" data-boom="${act}" aria-label="${label}"><b aria-hidden="true">${face}</b><small aria-hidden="true">${act === "prog" ? "PROGRAM" : act.toUpperCase()}</small></button>`;
const KEYS = {
  cassette: key("rew", "◀◀", "Rewind") + key("play", "▶", "Play tape") + key("ff", "▶▶", "Fast forward") + key("pause", "❚❚", "Pause") + key("stop", "■", "Stop") + key("eject", "⏏", "Eject tape"),
  // Real 8-tracks can't rewind: the tape is one endless loop with four programs
  eight: key("play", "▶", "Play tape") + key("prog", "1·2·3·4", "Next program") + key("ff", "▶▶", "Fast forward") + key("pause", "❚❚", "Pause") + key("eject", "⏏", "Eject tape"),
  radio: STATIONS.map((s, i) => `<button type="button" data-boom="st${i}" aria-label="${s.name}, ${s.mhz} FM"><b aria-hidden="true">${s.mhz}</b><small aria-hidden="true">${s.name}</small></button>`).join(""),
};
const speaker = side => `<div class="boom-speaker" aria-hidden="true"><i class="cone" data-cone="${side}"></i><i class="tweeter"></i></div>`;
const face = (t, format) => `<span class="cas-label"><b>${esc(t.title)}</b><small>${esc(t.artist)}</small></span>${format === "eight" ? `<em aria-hidden="true">8·TRACK</em>` : `<span class="cas-window" aria-hidden="true"><i></i><u></u><i></i></span><em aria-hidden="true">C-90</em>`}`;

function markup() {
  return `
  <div class="eyebrow">CASSETTES · 8-TRACKS · RADIO</div><h1 class="page-title">Boombox</h1>
  <div class="boom">
    <div class="boom-handle" aria-hidden="true"></div>
    <div class="boom-body">
      <div class="boom-tuner">
        <div class="boom-dial" id="boomDial" aria-hidden="true"><span>FM</span>${[88, 92, 96, 100, 104, 108].map(f => `<i style="left:${(f - LO) / (HI - LO) * 100}%">${f}</i>`).join("")}<b id="boomNeedle"></b></div>
        <div class="boom-vu" aria-hidden="true">${["L", "R"].map(s => `<div data-vu="${s}"><span>${s}</span>${"<i></i>".repeat(12)}</div>`).join("")}</div>
      </div>
      <div class="boom-mid">
        ${speaker("L")}
        <div class="boom-center">
          <div class="boom-display"><b id="boomLine1"></b><span id="boomLine2"></span><time id="boomTime"></time></div>
          <div class="boom-deck" id="boomDeck"><div class="boom-in" id="boomIn"></div><div class="boom-door" aria-hidden="true"></div></div>
          <div class="boom-switch" role="group" aria-label="Choose what to play">${[["cassette", "CASSETTE"], ["eight", "8-TRACK"], ["radio", "RADIO"]].map(([v, l]) => `<button type="button" data-source="${v}">${l}</button>`).join("")}</div>
        </div>
        ${speaker("R")}
      </div>
      <div class="boom-controls">
        <div class="boom-keys" id="boomKeys"></div>
        <div class="boom-knobs">
          <div><button type="button" data-boom="vol-down" aria-label="Boombox volume down">−</button><span>VOL <b id="boomVol"></b></span><button type="button" data-boom="vol-up" aria-label="Boombox volume up">+</button></div>
          <div><button type="button" data-boom="tune-down" aria-label="Previous station">◀</button><span>TUNE</span><button type="button" data-boom="tune-up" aria-label="Next station">▶</button></div>
          <button type="button" class="boom-power" data-boom="power" aria-label="Boombox power"><i aria-hidden="true"></i>POWER</button>
        </div>
      </div>
    </div>
  </div>
  <p class="tv-status" id="boomStatus" role="status"></p>
  <section aria-labelledby="boomShelfTitle">
    <div class="section-head"><div><div class="eyebrow">PRESS PLAY</div><h2 id="boomShelfTitle"></h2></div></div>
    <div class="cas-row" id="casRow"></div>
  </section>`;
}

export function createBoombox({ root, audio, getTracks, srcOf, toast, onState, onProgress }) {
  root.innerHTML = markup();
  const $ = s => root.querySelector(s), $$ = s => [...root.querySelectorAll(s)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const prefs = read(PREF_KEY), durations = read(DUR_KEY), bad = new Set();

  let power = false, visible = false;
  let source = KEYS[prefs.source] ? prefs.source : "cassette";
  let vol = Number.isFinite(prefs.vol) ? Math.min(10, Math.max(0, prefs.vol)) : 7;
  let station = STATIONS[prefs.station] ? prefs.station : 0, tuning = 0;
  let tape = null, deck = "stop", pos = 0;      // deck: stop | play | pause | rew | ff
  let cur = null, gen = 0, flight = null, warming = false;

  const list = () => getTracks().filter(t => !isVideo(t));
  const durOf = t => Number(t?.durationSec) >= 1 ? Math.round(Number(t.durationSec)) : durations[t?.id] || 0;
  const save = () => write(PREF_KEY, { source, vol, station });

  // ── Sound ──────────────────────────────────────────────────────────────────
  function silence() { gen++; cur = null; audio.pause(); if (audio.hasAttribute("src")) { audio.removeAttribute("src"); audio.load(); } }
  function unlock() { audio.src = SILENT_WAV; audio.play().catch(() => {}); }   // inside a tap, so later songs may start by themselves
  function play() {
    const mine = gen;
    audio.play().catch(err => {
      if (mine !== gen || err.name === "AbortError" || err.name === "NotSupportedError") return;
      if (source !== "radio") deck = "pause";
      toast("Your browser paused the sound. Press play to continue.");
      show();
    });
  }
  function load(track, startAt) {
    const mine = ++gen;
    cur = track; audio.src = srcOf(track); audio.volume = vol / 10; audio.muted = !vol;
    audio.addEventListener("loadedmetadata", () => {
      if (mine !== gen) return;
      const at = startAt() || 0;
      if (at > .5) audio.currentTime = Math.min(at, Math.max(0, (audio.duration || at + 1) - 1));
    }, { once: true });
    play();
  }
  audio.addEventListener("error", () => {
    if (!cur || !audio.hasAttribute("src")) return;
    const failed = cur;
    console.error(`[SHATTERED BOOMBOX] Audio error for "${failed.title}": code=${audio.error?.code}`);
    silence();
    if (source === "radio") bad.add(failed.id);
    else { deck = "stop"; toast("This tape could not be played. Check your connection, or try another one."); }
    show();
  });
  audio.addEventListener("ended", () => {
    if (!cur) return;
    if (source === "eight") { pos = 0; audio.currentTime = 0; play(); }        // endless loop
    else if (source === "cassette") { pos = audio.duration || durOf(tape); deck = "rew"; }
    show();
  });
  ["play", "pause", "loadedmetadata"].forEach(ev => audio.addEventListener(ev, () => show()));
  ["timeupdate", "loadedmetadata"].forEach(ev => audio.addEventListener(ev, () => { if (cur) onProgress(audio.currentTime, audio.duration); }));

  let ac = null;
  function sfx(kind) {     // synthesised: "click", "chunk" (8-track) and "hiss"
    if (!vol) return;
    try {
      ac ||= new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === "suspended") ac.resume();
      const hit = (at, len, freq, loud, type = "lowpass") => {
        const t = ac.currentTime + at, buf = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
        src.buffer = buf; f.type = type; f.frequency.value = freq;
        g.gain.setValueAtTime(loud * vol / 10, t); g.gain.exponentialRampToValueAtTime(.001, t + len);
        src.connect(f).connect(g).connect(ac.destination); src.start(t);
      };
      if (kind === "hiss") hit(0, .7, 1100, .1, "highpass");
      else if (kind === "chunk") { hit(0, .07, 500, .5); hit(.11, .16, 260, .9); }
      else hit(0, .05, 1600, .4);
    } catch { /* sound effects are optional */ }
  }

  // ── Radio ──────────────────────────────────────────────────────────────────
  const onAir = () => {
    const s = STATIONS[station];
    const items = s.pick(list()).filter(t => durOf(t) && srcOf(t) && !bad.has(t.id)).sort((a, b) => (a.id < b.id ? -1 : 1)).map(track => ({ track, dur: durOf(track) }));
    return scheduleAt(items, (Date.now() / 1000) % 86400, s.ch * 97);
  };
  async function learnLengths() {
    if (warming) return;
    warming = true;
    for (const t of list()) if (!durOf(t) && srcOf(t)) { const d = await probeDuration(srcOf(t)); if (d) { durations[t.id] = d; write(DUR_KEY, { ...read(DUR_KEY), [t.id]: d }); } }
    warming = false; tick(); show();
  }
  function tick() {
    if (!power || source !== "radio" || tuning) return;
    const air = onAir();
    if (!air?.track) { if (cur) { silence(); show(); } }
    else if (cur?.id !== air.track.id) { load(air.track, () => { const now = onAir(); return now?.track?.id === air.track.id ? now.at : air.at; }); show(); }
  }
  setInterval(tick, 500);
  function tune(i) {
    stopFlight(); keepPos();
    if (source !== "radio") { source = "radio"; tape = null; deck = "stop"; pos = 0; dressUp(); }
    station = (i + STATIONS.length) % STATIONS.length;
    power = true; silence(); unlock(); sfx("hiss"); save();
    clearTimeout(tuning);
    tuning = setTimeout(() => { tuning = 0; silence(); tick(); show(); }, 600);
    learnLengths(); show();
  }

  // ── Tapes ──────────────────────────────────────────────────────────────────
  function keepPos() { if (tape && cur?.id === tape.id && (deck === "play" || deck === "pause")) pos = audio.currentTime || pos; }
  function stopFlight() { if (flight) { flight.stop(); flight = null; $("#boomDeck").classList.remove("open"); } }
  function insert(track, from) {
    if (!srcOf(track)) return toast("That song is not available yet. Try again in a moment.");
    if (from && flight?.track.id === track.id) return;            // already on its way
    stopFlight(); clearTimeout(tuning); tuning = 0;
    if (source === "radio") { source = "cassette"; save(); dressUp(); }
    power = true; tape = null; deck = "stop"; pos = 0; silence();
    const onShelf = $$("[data-cas]").find(b => b.dataset.cas === track.id);
    const land = () => {
      stopFlight(); tape = track; deck = "play"; sfx(source === "eight" ? "chunk" : "click"); load(track, () => 0); show();
    };
    if (!from || !visible || calm.matches || !onShelf) return land();
    unlock();
    const el = document.createElement("div");
    el.className = `${onShelf.className.replace("out", "")} cas-flying`; el.innerHTML = onShelf.innerHTML; el.setAttribute("aria-hidden", "true");
    $("#boomDeck").classList.add("open");
    flight = { track, stop: glide({ el, from, target: () => $("#boomIn").getBoundingClientRect(), scale: (r, w, h) => Math.min(r.width / w, r.height / h) / .88, isVisible: () => visible, onDone: land }) };
    show(); reveal();
  }
  function reveal() { const b = $(".boom").getBoundingClientRect(); if (b.top < 60) $(".boom").scrollIntoView({ behavior: calm.matches ? "auto" : "smooth", block: "start" }); }
  function press(act) {
    if (flight) return act === "eject" || act === "stop" ? (stopFlight(), silence(), show()) : undefined;
    if (!tape) return toast(source === "eight" ? "Pick an 8-track below first." : "Pick a cassette below first.");
    power = true; keepPos(); sfx(act === "prog" ? "chunk" : "click");
    if (act === "play" || (act === "pause" && deck === "pause")) {
      if (cur?.id === tape.id) { audio.currentTime = pos; play(); } else load(tape, () => pos);
      deck = "play";
    } else if (act === "pause") { if (deck === "play") { audio.pause(); deck = "pause"; } }
    else if (act === "stop") { audio.pause(); deck = "stop"; }
    else if (act === "eject") { silence(); tape = null; deck = "stop"; pos = 0; }
    else {
      const end = durOf(tape) || audio.duration || 0;
      if (!end) return toast("Still loading this tape. Try again in a moment.");
      if (act === "prog") { pos = (Math.floor(pos / end * 4 + .01) + 1) % 4 * end / 4; if (cur?.id === tape.id) { audio.currentTime = pos; play(); } else load(tape, () => pos); deck = "play"; }
      else { audio.pause(); deck = act; }
    }
    show();
  }
  function setSource(next) {
    if (next === source) { if (next === "radio" && !power) tune(station); return; }
    if (next === "radio") return tune(station);
    stopFlight(); clearTimeout(tuning); tuning = 0; silence();
    source = next; tape = null; deck = "stop"; pos = 0; sfx("click"); save(); dressUp(); show();
  }
  function setVol(v) { vol = Math.min(10, Math.max(0, v)); audio.volume = vol / 10; audio.muted = !vol; save(); show(); }
  function powerOff() { if (!power) return; stopFlight(); clearTimeout(tuning); tuning = 0; keepPos(); power = false; deck = "stop"; silence(); show(); }
  function skip(dir) {
    if (source === "radio") return tune(station + dir);
    const all = list(); if (!all.length) return;
    const i = all.findIndex(t => t.id === tape?.id);
    insert(all[(i + dir + all.length) % all.length]);
  }
  function toggle() {
    if (source === "radio") return power ? powerOff() : tune(station);     // radio does not wait
    press(deck === "play" ? "pause" : "play");
  }
  function seek(f) { if (tape && cur && audio.duration) { pos = audio.duration * f; audio.currentTime = pos; } }

  root.addEventListener("click", e => {
    const c = e.target.closest("[data-cas]");
    if (c) { const t = list().find(x => x.id === c.dataset.cas); if (t) insert(t, c.getBoundingClientRect()); return; }
    const s = e.target.closest("button[data-source]"); if (s) return setSource(s.dataset.source);
    const act = e.target.closest("[data-boom]")?.dataset.boom; if (!act) return;
    if (/^st\d$/.test(act)) tune(Number(act[2]));
    else if (act === "power") power ? powerOff() : source === "radio" ? tune(station) : tape ? press("play") : (power = true, sfx("click"), show());
    else if (act.startsWith("vol")) setVol(vol + (act === "vol-up" ? 1 : -1));
    else if (act.startsWith("tune")) tune(source === "radio" ? station + (act === "tune-up" ? 1 : -1) : station);
    else press(act);
  });

  // ── What you see ───────────────────────────────────────────────────────────
  function dressUp() {      // things that only change with the source
    root.dataset.source = source;
    $("#boomKeys").innerHTML = KEYS[source];
    $$("[data-source]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.source === source)));
    shelf();
  }
  function shelf() {
    const all = list(), eight = source === "eight";
    $("#boomShelfTitle").textContent = eight ? "Pick an 8-track" : "Pick a cassette";
    $("#casRow").innerHTML = all.map(t => `<button type="button" class="cas ${eight ? "eight" : ""} c${hash(t.id) % 5}" data-cas="${esc(t.id)}" aria-label="Play ${eight ? "8-track" : "cassette"}: ${esc(t.title)} by ${esc(t.artist)}">${face(t, source)}</button>`).join("")
      || `<div class="empty-state"><b>No songs yet.</b>Approved songs show up here.</div>`;
    mark();
  }
  function mark() { const id = (flight?.track || tape)?.id; $$("[data-cas]").forEach(b => b.classList.toggle("out", b.dataset.cas === id)); }
  function describe() {
    if (!power) return ["", ""];
    if (source === "radio") {
      const s = STATIONS[station];
      return tuning ? ["· · ·", `${s.mhz} FM`] : cur ? [cur.title, `${cur.artist} · ${s.mhz} ${s.name}`] : [s.name, warming ? "Finding the signal…" : onAir() ? "Station break" : "Nothing on this station yet"];
    }
    if (flight) return [flight.track.title, "Loading tape…"];
    return tape ? [tape.title, tape.artist] : [source === "eight" ? "NO CARTRIDGE" : "NO TAPE", "Pick one below"];
  }
  function show() {
    const [a, b] = describe(), playing = power && !!cur && !audio.paused;
    root.classList.toggle("is-on", power); root.classList.toggle("is-playing", playing);
    root.dataset.deck = deck;
    $("#boomLine1").textContent = a; $("#boomLine2").textContent = b; $("#boomVol").textContent = vol;
    $("#boomNeedle").style.left = `${(STATIONS[station].mhz - LO) / (HI - LO) * 100}%`;
    $$("[data-boom^=st]").forEach(k => k.dataset.boom !== "stop" && k.setAttribute("aria-pressed", String(power && k.dataset.boom === `st${station}`)));
    const inside = $("#boomIn"), want = tape ? `${source}:${tape.id}` : "";
    if (inside.dataset.has !== want) { inside.dataset.has = want; inside.innerHTML = tape ? `<div class="cas ${source === "eight" ? "eight" : ""} c${hash(tape.id) % 5}">${face(tape, source)}</div>` : ""; }
    const line = !power ? "The boombox is off. Pick a tape, or turn on the radio." : source === "radio" ? `Radio: ${a}, ${b}` : tape ? `${{ stop: "Stopped", play: "Playing", pause: "Paused", rew: "Rewinding", ff: "Fast-forwarding" }[deck]}: ${a} by ${b}` : `${b === "Loading tape…" ? `Loading: ${a}` : "Pick a tape below."}`;
    const s = $("#boomStatus"); if (s.textContent !== line) s.textContent = line;
    mark(); drawTime();
    onState({ power, mode: source === "radio" ? "radio" : "vcr", playing, trackId: cur?.id || null, title: a, artist: b });
  }
  const at = () => deck === "play" || deck === "pause" ? (cur ? audio.currentTime : pos) : pos;
  function drawTime() {
    const end = durOf(tape) || (cur && audio.duration) || 0;
    $("#boomTime").textContent = !power ? "" : source === "radio" ? `${STATIONS[station].mhz}` : !tape ? "-:--" : source === "eight" ? `PROG ${Math.min(4, Math.floor(at() / (end || 1e9) * 4 + .01) + 1)}  ${clock(at())}` : clock(at());
  }
  let last = 0; const lights = $$("[data-vu]").map(r => [...r.querySelectorAll("i")]), cones = $$("[data-cone]"); const level = [0, 0];
  function frame(now) {
    requestAnimationFrame(frame);
    if (now - last < 50) return;
    const dt = Math.min(.2, (now - last) / 1000); last = now;
    if (tape && (deck === "rew" || deck === "ff")) {
      const end = durOf(tape) || audio.duration || 0;
      pos += (deck === "rew" ? -1 : 1) * dt * 25;
      if (source === "eight" && pos >= end) pos -= end;           // round and round
      if (pos <= 0 || pos >= end) { pos = Math.min(end, Math.max(0, pos)); deck = "stop"; sfx("click"); show(); }
    }
    if (!visible) return;
    drawTime();
    const on = power && cur && !audio.paused && vol && !calm.matches, beat = Math.max(0, Math.sin(audio.currentTime * Math.PI * 2)) ** 6;
    level.forEach((v, i) => {       // a light show, not a measurement
      const goal = on ? .35 + beat * .4 + Math.random() * .25 : 0;
      level[i] = v + (goal - v) * (goal > v ? .6 : .25);
      lights[i].forEach((l, n) => l.classList.toggle("lit", n < Math.round(level[i] * 12)));
      cones[i].style.transform = `scale(${1 + level[i] * .05})`;
    });
  }
  requestAnimationFrame(frame);
  dressUp(); show();

  return {
    insert, toggle, skip, seek, powerOff,
    isTape: () => source !== "radio",
    setVisible(v) { visible = v; root.hidden = !v; },
    dataChanged() { shelf(); if (power && source === "radio") learnLengths(); },
    removeTrack(id) {
      if (flight?.track.id === id) { stopFlight(); silence(); }
      if (tape?.id === id) { tape = null; deck = "stop"; pos = 0; }
      if (cur?.id === id) silence();
      shelf(); show();
    },
  };
}
