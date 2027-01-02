/**
 * tv.js — the SHATTERED television set.
 *
 * Owns everything about playback:
 *   - a wooden TV with channels 2–17, drawn on a canvas "picture tube"
 *   - live broadcast channels: videos run on a clock-based schedule, so anyone
 *     tuned to the same channel joins the same video at the same point
 *   - a VCR: any video can be inserted as a VHS tape and played, paused,
 *     rewound and fast-forwarded on demand
 *   - a DVD player: one disc per season plays every episode in order
 *
 * app.js owns the data (Firestore) and passes getters in; tv.js never writes.
 */

const W = 640, H = 480;
const GAP = 8;             // seconds of station break between songs
const SPOT = 30;           // seconds one commercial gets; every commercial is this long
const QUIET = 90;          // on a channel with nothing else to show: seconds between commercials
const FONT = "VT323, 'Courier New', monospace";
const DUR_KEY = "shattered-tv-durations";
const PREF_KEY = "shattered-tv-prefs";
const DVD_KEY = "shattered-dvd";       // where each disc was stopped: { [disc]: { id, at } }
const SILENT_WAV = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=";

export const isVideo = t => t?.mediaType === "video";
/** Line-ups shared by the TV channels (videos) and the boombox's radio stations (songs). */
export const LINEUPS = {
  all: list => list,
  newest: list => [...list].sort((a, b) => stamp(b) - stamp(a)).slice(0, 10),
  ai: list => list.filter(t => /^AI-/i.test(t.origin || "")),
  human: list => list.filter(t => /^Human/i.test(t.origin || "")),
};

export const CHANNELS = [
  { n: 2,  name: "TV GUIDE",        kind: "guide" },
  { n: 3,  name: "SHATTERED TV",    kind: "music", pick: LINEUPS.all },
  { n: 4,  name: "FRESH TAPES",     kind: "music", pick: LINEUPS.newest },
  { n: 5,  name: "A.I. AFTER DARK", kind: "music", pick: LINEUPS.ai },
  { n: 6,  name: "HUMAN TOUCH",     kind: "music", pick: LINEUPS.human },
  { n: 7,  name: "KIDS TV",         kind: "music", pick: LINEUPS.all, kids: true },
  { n: 8,  name: "BATTLING THROUGH THE ODDS", kind: "music", pick: LINEUPS.all, series: "Battling Through the Odds", slogan: "Stay legendary!", empty: "The first episode is coming soon!" },
  { n: 9,  name: "MUSIC VIDEOS",    kind: "music", pick: LINEUPS.all, empty: "No videos yet. Submit the first one!" },
  { n: 10, name: "LEGEND & FALLEN ANGEL", kind: "music", pick: LINEUPS.all, series: "Legend & Fallen Angel", slogan: "Legend, no! Legend, YES!", empty: "The next adventure is coming soon!" },
  { n: 11, name: "THE MAN IN THE WOODS", kind: "music", pick: LINEUPS.all, series: "The Man in the Woods", slogan: "Don't knock back.", empty: "The movie is coming soon." },
  { n: 12, name: "THE LEGEND OF SHADOWS", kind: "music", pick: LINEUPS.all, series: "The Legend of Shadows", slogan: "Nobody fights alone.", empty: "Back soon." },
  { n: 13, name: "CHANNEL 13", kind: "music", pick: LINEUPS.all, series: "Channel 13", slogan: "It's 2:00 AM. Stay legendary.", empty: "The next night is coming soon." },
  { n: 14, name: "TEST PATTERN",    kind: "bars" },
  { n: 15, name: "SHADOW FORCE 6", kind: "music", pick: LINEUPS.all, series: "Shadow Force 6", slogan: "Shadows, rise!", empty: "The next episode is coming soon." },
  { n: 16, name: "WHAT'S HAPPENING, CHRIS?", kind: "music", pick: LINEUPS.all, series: "What's Happening, Chris?", slogan: "We were going out to eat.", empty: "The first episode is coming soon!" },
  { n: 17, name: "NEVER ALONE IN OUR SHADOWS", kind: "music", pick: LINEUPS.all, series: "Never Alone in Our Shadows", slogan: "We summon the ancient powers!", empty: "The first episode is coming soon!" },
];

const LAST = CHANNELS.at(-1).n;

/** Which videos belong together: a series with its own channel airs only there, kids shows only on KIDS TV, the rest everywhere else. */
const ownSeries = new Set(CHANNELS.map(c => c.series).filter(Boolean));
export const block = t => ownSeries.has(t.series) ? t.series : t.kids ? "kids" : "";

/** One disc per season, episodes in order. A film of a series gets its own disc. Only shows that are out are in `tracks`. */
export const discKey = t => `${t.series}|${t.season || "movie"}`;
export function discsOf(tracks) {
  const discs = new Map();
  for (const t of tracks) if (t.series && isVideo(t)) {
    const key = discKey(t);
    if (!discs.has(key)) discs.set(key, { key, series: t.series, season: t.season || 0, part: t.season ? `Season ${t.season}` : "The Movie", kids: !!t.kids, adult: !!t.adult, episodes: [] });
    discs.get(key).episodes.push(t);
  }
  for (const d of discs.values()) d.episodes.sort((a, b) => (a.episode || 0) - (b.episode || 0));
  return [...discs.values()];
}

// ── Small helpers ────────────────────────────────────────────────────────────
function stamp(t) {
  const c = t.createdAt;
  if (!c) return 0;
  return c.seconds ? c.seconds * 1000 : (Date.parse(c) || Number(c) || 0);
}
function hash(s) { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }
function esc(v) { return String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function pad(n) { return String(Math.floor(n)).padStart(2, "0"); }
function counter(s) { s = Math.max(0, s || 0); return `${Math.floor(s / 3600)}:${pad(s / 60 % 60)}:${pad(s % 60)}`; }
function readStore(key) { try { return JSON.parse(localStorage.getItem(key)) || {}; } catch { return {}; } }
function writeStore(key, v) { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* storage full or blocked */ } }

/**
 * What is on air at a given moment.
 * items: [{ track, dur }] in a stable order. seconds: time since UTC midnight.
 * Returns { track, at, left, next } during a song, { bumper, next } in a
 * station break, or null when there is nothing to broadcast.
 * ads: commercials. One runs after every show, in turn, as { track, at, left, next, ad: true }.
 */
export function scheduleAt(items, seconds, offset = 0, ads = []) {
  const spot = (n, at, next) => ({ track: ads[n % ads.length], at, left: SPOT - at, next, ad: true }), pause = ads.length ? SPOT : 0;
  if (!items.length) {
    const at = (seconds + offset) % (SPOT + QUIET);
    return pause && at < SPOT ? spot(Math.floor((seconds + offset) / (SPOT + QUIET)), at) : null;
  }
  const total = items.reduce((s, i) => s + i.dur + pause + GAP, 0), round = Math.floor((seconds + offset) / total);
  let p = (seconds + offset) % total;
  for (let i = 0; i < items.length; i++) {
    const { track, dur } = items[i], next = items[(i + 1) % items.length].track;
    if (p < dur) return { track, at: p, left: dur - p, next };
    p -= dur;
    if (p < pause) return spot(round * items.length + i, p, next);
    p -= pause;
    if (p < GAP) return { bumper: true, next };
    p -= GAP;
  }
  return null;
}

const stationDate = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Chicago", year: "numeric", month: "2-digit", day: "2-digit" });
/** Today's commercials: one for each show, and another one every day. The day starts at midnight in San Antonio. */
export function adsToday(ads, now = Date.now()) {
  const shows = new Map();
  for (const a of ads) shows.set(a.series, [...(shows.get(a.series) || []), a]);
  const day = Math.round(Date.parse(stationDate.format(now)) / 86400000);
  return [...shows.values()].map(list => list[day % list.length]);
}

/** Read the length of a playable URL in whole seconds; null if unreadable. */
export function probeDuration(src, video = false, timeout = 12000) {
  return new Promise(resolve => {
    const a = document.createElement(video ? "video" : "audio");
    const done = v => { clearTimeout(timer); a.onloadedmetadata = a.onerror = null; a.removeAttribute("src"); a.load(); resolve(v); };
    const timer = setTimeout(() => done(null), timeout);
    a.preload = "metadata";
    a.onloadedmetadata = () => done(Number.isFinite(a.duration) && a.duration >= 1 ? Math.round(a.duration) : null);
    a.onerror = () => done(null);
    a.src = src;
  });
}

/** Can this browser actually show the picture? Returns { width, durationSec } or null. */
export function probeVideo(src, timeout = 20000) {
  return new Promise(resolve => {
    const v = document.createElement("video");
    const done = r => { clearTimeout(timer); v.onloadeddata = v.onerror = null; v.removeAttribute("src"); v.load(); resolve(r); };
    const timer = setTimeout(() => done(null), timeout);
    v.muted = true; v.playsInline = true; v.preload = "auto";
    v.onloadeddata = () => done(v.videoWidth ? { width: v.videoWidth, durationSec: Number.isFinite(v.duration) && v.duration >= 1 ? Math.round(v.duration) : null } : null);
    v.onerror = () => done(null);
    v.src = src;
    v.play().catch(() => {});       // iPhones only decode a frame once playback is requested
  });
}

/**
 * Fly a copy of a tape from where it was picked up into a machine.
 * Calls onDone once when it is in. Returns a function that cancels it.
 */
export function glide({ el, from, target, cx = .5, scale, tilt = 0, isVisible, onDone }) {
  document.body.append(el);
  let over = false;
  const stop = () => { over = true; clearTimeout(timer); el.remove(); };
  const done = () => { if (!over) { stop(); onDone(); } };
  const timer = setTimeout(done, 1500);                        // even if the page can't animate
  const began = performance.now(), w = el.offsetWidth, h = el.offsetHeight;
  const x0 = from.left + from.width / 2, y0 = from.top + from.height / 2, s0 = from.width / w;
  const step = now => {
    if (over) return;
    if (!isVisible()) return done();
    const t = Math.max(0, now - began), go = Math.min(1, t / 800), push = Math.min(1, Math.max(0, (t - 800) / 260));
    const ease = go < .5 ? 4 * go ** 3 : 1 - (2 - 2 * go) ** 3 / 2, lean = Math.max(0, (go - .55) / .45);
    const r = target(), s1 = scale(r, w, h);                   // read each frame: the page may be scrolling
    const x = x0 + (r.left + r.width * cx - x0) * ease, y = y0 + (r.top + r.height / 2 - y0) * ease - Math.sin(Math.PI * ease) * 40;
    el.style.transform = `translate(${x - w / 2}px,${y - h / 2}px) perspective(700px) scale(${(s0 + (s1 - s0) * ease) * (1 - push * .12)}) rotateX(${-lean * tilt}deg)`;
    if (tilt) { el.style.opacity = 1 - push * .85; el.style.filter = `brightness(${1 - push * .5})`; }
    push < 1 ? requestAnimationFrame(step) : done();
  };
  requestAnimationFrame(step);
  step(began);
  return stop;
}

// ── Markup ───────────────────────────────────────────────────────────────────
const btn = (act, label, aria, cls = "") => `<button type="button" class="${cls}" data-tv="${act}" aria-label="${aria}">${label}</button>`;
// Drawn, because many phones and tablets have no letter for the power sign and show an empty box
const POWER = `<svg class="tv-power-sign" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v9M6.5 6.5a8 8 0 1 0 11 0"/></svg>`;
function markup() {
  return `
  <div class="tv-room">
    <div class="tv-stack">
      <div class="tv-antenna" aria-hidden="true"><i></i><i></i><b></b></div>
      <div class="tv-cabinet">
        <div class="tv-bezel">
          <div class="tv-tube" id="tvTube" tabindex="0" role="group" aria-label="Television screen. Use the up and down arrow keys to change channel.">
            <video id="tvVideo" playsinline preload="auto" disablepictureinpicture tabindex="-1" aria-hidden="true"></video>
            <canvas id="tvCanvas" width="${W}" height="${H}" aria-hidden="true"></canvas>
            <div class="tv-glass" aria-hidden="true"></div>
            <button type="button" class="tv-on" data-tv="power"><b>${POWER}</b>Turn on the TV</button>
          </div>
        </div>
        <div class="tv-controls">
          <div class="tv-knob-group">
            <button type="button" class="tv-knob" id="tvChKnob" data-tv="ch-up" aria-label="Turn channel knob"><i></i></button>
            <div class="tv-knob-row">${btn("ch-down", "−", "Channel down")}<span>CHANNEL</span>${btn("ch-up", "+", "Channel up")}</div>
          </div>
          <div class="tv-knob-group">
            <button type="button" class="tv-knob small" id="tvVolKnob" data-tv="mute" aria-label="Mute or unmute"><i></i></button>
            <div class="tv-knob-row">${btn("vol-down", "−", "Volume down")}<span>VOLUME</span>${btn("vol-up", "+", "Volume up")}</div>
          </div>
          <div class="tv-grille" aria-hidden="true"></div>
          <div class="tv-plate" aria-hidden="true">S<span>/</span>HATTERED<small>SOLID STATE COLOR</small></div>
          ${btn("power", "<i></i>POWER", "TV power", "tv-power")}
        </div>
      </div>
      <div class="vcr">
        <div class="vcr-slot" id="vcrSlot"><div class="vcr-tape" id="vcrTape" hidden></div><span>VHS</span></div>
        <div class="vcr-display" id="vcrDisplay" aria-hidden="true"></div>
        <div class="vcr-buttons">
          ${btn("rew", "◀◀", "Rewind")}${btn("play", "▶", "Play tape")}${btn("ff", "▶▶", "Fast forward")}${btn("pause", "❚❚", "Pause tape")}${btn("stop", "■", "Stop tape")}${btn("eject", "⏏", "Eject tape")}
        </div>
      </div>
      <div class="dvd" id="dvdPlayer">
        <div class="dvd-tray"><i class="disc" id="dvdDisc" hidden></i><b id="dvdTitle"></b><span>DVD</span></div>
        <div class="vcr-display" id="dvdDisplay" aria-hidden="true">NO DISC</div>
        <div class="vcr-buttons">
          ${btn("dvd-prev", "|◀", "Previous episode")}${btn("dvd-play", "▶", "Play disc")}${btn("dvd-next", "▶|", "Next episode")}${btn("dvd-pause", "❚❚", "Pause disc")}${btn("dvd-stop", "■", "Stop disc")}${btn("dvd-eject", "⏏", "Eject disc")}
        </div>
        <div class="dvd-eps" id="dvdEps" role="group" aria-label="Episodes on this disc" hidden></div>
      </div>
      <button type="button" class="tv-full-open" data-tv="full">FULL SCREEN</button>
      <p class="tv-status" id="tvStatus" role="status"></p>
    </div>
    <div class="tv-full-bar" role="group" aria-label="Full screen controls">
      ${btn("exit-full", "EXIT", "Leave full screen", "tv-full-exit")}<button type="button" id="tvFullView" data-tv="full-view"></button>
      ${btn("ch-up", "CH +", "Channel up")}${btn("ch-down", "CH −", "Channel down")}
    </div>
    <aside class="remote" aria-label="Remote control">
      <div class="remote-top">${btn("power", POWER, "TV power", "r-power")}${btn("guide", "GUIDE", "Show TV guide")}${btn("input", "INPUT", "Switch between TV, VCR and DVD")}</div>
      <div class="remote-rock">
        <div>${btn("vol-up", "+", "Volume up")}<span>VOL</span>${btn("vol-down", "−", "Volume down")}</div>
        <div>${btn("ch-up", "▲", "Channel up")}<span>CH</span>${btn("ch-down", "▼", "Channel down")}</div>
      </div>
      <div class="remote-pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => btn("d" + d, d, "Digit " + d)).join("")}${btn("mute", "MUTE", "Mute or unmute", "r-small")}${btn("d0", 0, "Digit 0")}${btn("last", "LAST", "Previous channel", "r-small")}</div>
      <div class="remote-brand" aria-hidden="true">SHATTERED</div>
    </aside>
  </div>
  <section class="tape-shelf" id="discShelf" aria-labelledby="discTitle" hidden>
    <div class="section-head"><div><div class="eyebrow">WATCH IT ALL, IN ORDER</div><h2 id="discTitle">DVD box sets</h2></div></div>
    <div class="tape-row" id="discRow"></div>
  </section>
  <section class="tape-shelf" aria-labelledby="shelfTitle">
    <div class="section-head"><div><div class="eyebrow">BE KIND, REWIND</div><h2 id="shelfTitle">Pick a tape</h2></div><button class="text-link" data-page="music">Whole library ↗</button></div>
    <div class="tape-row" id="tapeRow"></div>
  </section>`;
}

// ── The set ──────────────────────────────────────────────────────────────────
export function createTV({ root, audio: songPlayer, getTracks, getAll = getTracks, getAds = () => [], getSeasonSize = () => 0, getLyrics, getPosts, getCollabs, srcOf, toast, onState, onProgress }) {
  root.innerHTML = markup();
  const $ = s => root.querySelector(s);
  const videoPlayer = $("#tvVideo"), players = [songPlayer, videoPlayer];
  let audio = songPlayer;          // whichever player holds the current song or video
  const canvas = $("#tvCanvas"), g = canvas.getContext("2d");
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const prefs = readStore(PREF_KEY);

  let power = false, visible = true;
  let ch = Number(prefs.ch) >= 2 && Number(prefs.ch) <= LAST ? Number(prefs.ch) : 3, lastCh = 2;
  let vol = Number.isFinite(prefs.vol) ? Math.min(10, Math.max(0, prefs.vol)) : 7, muted = false;
  let mode = "tv";                 // "tv" | "vcr" | "dvd"
  let tape = null, deck = "stop";  // deck: stop | play | pause | rew | ff
  let tapePos = 0;
  let disc = null, ep = null, dvd = "stop", dvdPos = 0;   // disc: its key; ep: the episode it is on; dvd: stop | play | pause | end
  let discAll = false;             // put in from the DVD or VHS page, where the administrator also has the shows that are not out yet
  const marks = readStore(DVD_KEY);
  let cur = null, gen = 0;         // track loaded in <audio>, and a token that invalidates stale loads
  let ready = false, warmRun = 0;
  let staticUntil = 0, rollUntil = 0, osdUntil = 0, osd = "", digits = "", digitTimer = 0;
  const durations = readStore(DUR_KEY);
  const bad = new Set();

  const channel = (n = ch) => CHANNELS.find(c => c.n === n) || null;
  const durOf = t => Number(t.durationSec) >= 1 ? Math.round(Number(t.durationSec)) : durations[t.id] || 0;
  const dayClock = () => (Date.now() / 1000) % 86400;

  // ── Schedule ───────────────────────────────────────────────────────────────
  function lineup(c) {
    if (!c.pick) return [];         // the test pattern has no shows
    // Kids shows air on the kids channel and nowhere else, and nothing else airs there; the same goes for a series with its own channel.
    // The movie follows the episodes
    return c.pick(getTracks().filter(t => isVideo(t) && block(t) === block(c)))
      .filter(t => durOf(t) && !bad.has(t.id))
      .sort((a, b) => (a.season || 99) - (b.season || 99) || (a.episode || 0) - (b.episode || 0) || (a.id < b.id ? -1 : 1))
      .map(track => ({ track, dur: durOf(track) }));
  }
  /** Where children watch, only commercials for kids shows run. */
  const adsFor = c => {
    const ads = adsToday(getAds());
    return c.kids || c.series && getTracks().some(t => t.series === c.series && t.kids) ? ads.filter(a => a.kids) : ads;
  };
  const live = c => c?.kind === "music" || c?.kind === "bars";      // channels that follow the clock
  function onAir(c = channel()) {
    const air = live(c) ? scheduleAt(lineup(c), dayClock(), c.n * 97, adsFor(c)) : null;
    // A commercial that won't play here leaves a longer station break, so the shows stay on time
    return air?.ad && bad.has(air.track.id) ? air.next ? { bumper: true, next: air.next } : null : air;
  }

  /** Learn video lengths (needed for the schedule), a few at a time. */
  async function warmUp() {
    const run = ++warmRun;
    const todo = getTracks().filter(t => isVideo(t) && !durOf(t) && srcOf(t));
    const worker = async () => {
      for (let t; (t = todo.shift()) && run === warmRun;) {
        const d = await probeDuration(srcOf(t), isVideo(t));
        if (d) durations[t.id] = d;
      }
    };
    await Promise.all([worker(), worker(), worker(), worker()]);
    if (run !== warmRun) return;
    writeStore(DUR_KEY, durations);
    ready = true;
    tick(); announce();
  }

  // ── Audio ──────────────────────────────────────────────────────────────────
  function applyVolume() { for (const p of players) { p.volume = vol / 10; p.muted = muted || vol === 0; } }
  function silence() {
    gen++; cur = null;
    for (const p of players) { p.pause(); if (p.hasAttribute("src")) { p.removeAttribute("src"); p.load(); } }
  }
  function load(track, startAt, autoplay = true, src = srcOf(track)) {
    if (!src) { toast("Audio is not yet available for streaming. The owner may still be uploading."); return false; }
    const next = isVideo(track) ? videoPlayer : songPlayer;
    if (next !== audio) { silence(); audio = next; }
    const mine = ++gen;
    cur = track;
    audio.src = src;
    applyVolume();
    audio.addEventListener("loadedmetadata", () => {
      if (mine !== gen) return;
      const at = startAt() || 0;
      if (at > 0.5) audio.currentTime = Math.min(at, Math.max(0, (audio.duration || at + 1) - 1));
    }, { once: true });
    if (autoplay) playAudio();
    return true;
  }
  function playAudio() {
    const mine = gen;
    audio.play().catch(err => {
      if (mine !== gen || err.name === "AbortError" || err.name === "NotSupportedError") return; // the error event reports bad media
      console.error("[SHATTERED TV] play() rejected:", err.name, err.message);
      if (mode === "vcr") deck = "pause";
      if (mode === "dvd") dvd = "pause";
      toast("Your browser paused the sound. Press play to continue.");
      announce();
    });
  }
  /** Listen on both players, but only react to the one in use. */
  const listen = (ev, fn) => players.forEach(p => p.addEventListener(ev, () => { if (p === audio) fn(); }));
  /** Station shows have a second copy in another storage: carry on from there. */
  function useBackup() {
    const src = cur?.backupURL;
    if (!src || audio.src === src) return false;
    const at = mode === "dvd" ? audio.currentTime || dvdPos : deck === "play" || deck === "pause" ? audio.currentTime || tapePos : tapePos;
    return load(cur, () => mode === "tv" ? onAir()?.at : at, mode === "tv" || (mode === "dvd" ? dvd : deck) === "play", src);
  }
  // A connection lost mid-show freezes the picture without any error. Ten seconds with nothing arriving counts as lost.
  let frozen = 0;
  const thaw = () => { clearTimeout(frozen); frozen = 0; };
  const watch = () => { thaw(); const mine = gen; frozen = setTimeout(() => { if (mine === gen && !audio.paused && audio.readyState < 3) useBackup(); }, 10000); };
  listen("waiting", watch);
  listen("progress", () => { if (frozen) watch(); });
  ["playing", "timeupdate", "pause", "emptied"].forEach(ev => listen(ev, () => { if (audio.readyState > 2 || audio.paused) thaw(); }));
  listen("error", () => {
    if (!cur || !audio.hasAttribute("src")) return;
    const code = audio.error?.code, failed = cur;
    console.error(`[SHATTERED TV] Audio error for "${failed.title}": code=${code} ${audio.error?.message || ""}`);
    if (useBackup()) return;
    silence();
    if (mode === "tv") { bad.add(failed.id); flash(700); announce(); return; }
    if (mode === "dvd") { dvd = "stop"; toast(`"${failed.title}" could not be played. Check your connection, or skip to another episode.`); announce(); return; }
    deck = "stop";
    toast(code === 4 ? "This tape could not be played. The file may be missing or in a format your browser does not support."
      : code === 2 ? "Network error — check your connection and try again."
      : "Playback could not start. Try the tape again.");
    announce();
  });
  listen("ended", () => {
    if (!cur) return;
    if (mode === "vcr") { tapePos = audio.duration || durOf(tape); deck = "rew"; showOSD("AUTO REWIND"); }
    if (mode === "dvd") return discEnded();
    announce();
  });
  ["play", "pause", "loadedmetadata"].forEach(ev => listen(ev, () => emit()));
  listen("timeupdate", () => { if (mode === "dvd" && dvd === "play" && Math.abs(audio.currentTime - dvdPos) > 5) saveDisc(); });
  addEventListener("pagehide", () => saveDisc());
  ["timeupdate", "loadedmetadata"].forEach(ev => listen(ev, () => onProgress(audio.currentTime, audio.duration)));

  // Sound effects are synthesised, so there is nothing to download.
  let ac = null;
  function sfx(kind) {
    if (muted || !vol) return;
    try {
      ac ||= new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === "suspended") ac.resume();
      const now = ac.currentTime, out = ac.createGain(), level = vol / 10;
      out.connect(ac.destination);
      const len = kind === "hiss" ? 0.6 : 0.09;
      const buf = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const src = ac.createBufferSource(); src.buffer = buf;
      const filter = ac.createBiquadFilter();
      filter.type = kind === "hiss" ? "highpass" : "lowpass"; filter.frequency.value = kind === "hiss" ? 900 : 700;
      src.connect(filter).connect(out);
      out.gain.setValueAtTime((kind === "hiss" ? 0.09 : 0.5) * level, now);
      out.gain.exponentialRampToValueAtTime(0.001, now + len);
      src.start(now);
      if (kind === "clunk") {
        const o = ac.createOscillator(), og = ac.createGain();
        o.frequency.setValueAtTime(120, now); o.frequency.exponentialRampToValueAtTime(45, now + 0.14);
        og.gain.setValueAtTime(0.4 * level, now); og.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        o.connect(og).connect(ac.destination); o.start(now); o.stop(now + 0.17);
      }
    } catch { /* sound effects are optional */ }
  }

  // ── Picture effects ────────────────────────────────────────────────────────
  function flash(ms = 550) { staticUntil = performance.now() + ms; rollUntil = staticUntil + 420; }
  function showOSD(text, ms = 3000) { osd = text; osdUntil = performance.now() + ms; }

  // ── Controls ───────────────────────────────────────────────────────────────
  function powerOn() {
    if (power) return;
    power = true; bad.clear();
    // Unlock both players while we are inside the user's tap.
    for (const p of players) { p.src = SILENT_WAV; p.play().catch(() => {}); }
    sfx("clunk"); warmUp();
  }
  function powerOff() {
    if (!power) return;
    stopFlight();
    if (mode === "vcr") { saveTapePos(); deck = "stop"; }
    leaveDisc();
    power = false; silence(); sfx("clunk"); announce();
  }
  function saveTapePos() { if (tape && cur?.id === tape.id && (deck === "play" || deck === "pause")) tapePos = audio.currentTime || tapePos; }

  function tune(n) {
    stopFlight();
    powerOn();
    if (mode === "vcr") { saveTapePos(); deck = "stop"; }
    leaveDisc(); mode = "tv";
    n = n < 2 ? LAST : n > LAST ? 2 : n;
    if (n !== ch) { lastCh = ch; ch = n; }
    silence(); flash(); sfx("hiss");
    showOSD(`CH ${pad(ch)}${channel() ? "  " + channel().name : ""}`);
    savePrefs(); announce();
  }
  function step(dir) {
    if (mode !== "tv") return tune(ch);
    let n = ch;
    do { n = n + dir; if (n > LAST) n = 2; if (n < 2) n = LAST; } while (!channel(n));
    tune(n);
  }
  function digit(d) {
    powerOn();
    clearTimeout(digitTimer);
    digits += d;
    const go = () => { const n = Number(digits); digits = ""; if (CHANNELS.some(c => c.n === n)) { tune(n); reveal(); } else { showOSD("CH --"); } };
    if (digits.length === 2 || Number(digits) >= 2) return go();
    showOSD(`CH ${digits}-`, 1500);
    digitTimer = setTimeout(go, 1500);
  }
  function setVol(v) { powerOn(); vol = Math.min(10, Math.max(0, v)); muted = false; applyVolume(); showOSD("VOL " + "|".repeat(vol * 2).padEnd(20, "·")); savePrefs(); announce(); }
  /** On phones the remote sits below the set, so bring the picture back into view. */
  function reveal() {
    if (full) return;
    if ($("#tvTube").getBoundingClientRect().top < 60) $(".tv-cabinet").scrollIntoView({ behavior: calm.matches ? "auto" : "smooth", block: "start" });
  }
  function savePrefs() { writeStore(PREF_KEY, { ch, vol, wide }); }

  // ── Full screen ────────────────────────────────────────────────────────────
  // Two views: the whole set, scaled to fit, or only the picture. The page itself goes full screen
  // where the browser can do that; where it can't (iPhone), the TV still covers the whole window.
  let full = false, wide = prefs.wide === true, barTimer = 0;
  const page = document.documentElement, stack = $(".tv-stack");
  const nativeFull = () => document.fullscreenElement || document.webkitFullscreenElement;
  function fitSet() {
    stack.style.transform = "";
    if (!full || wide) return;
    const room = $(".tv-room"), css = getComputedStyle(room);
    const w = room.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight), h = room.clientHeight - parseFloat(css.paddingTop) - parseFloat(css.paddingBottom);
    stack.style.transform = `translate(-50%,-50%) scale(${Math.min(w / stack.offsetWidth, h / stack.offsetHeight)})`;
  }
  /** Over the bare picture the buttons fade away; a tap or a key brings them back. */
  function showBar() {
    root.classList.remove("tv-bar-away"); clearTimeout(barTimer);
    if (full && wide) barTimer = setTimeout(() => root.classList.add("tv-bar-away"), 3500);
  }
  function drawFull() {
    root.classList.toggle("tv-full", full); root.classList.toggle("tv-wide", full && wide);
    page.classList.toggle("tv-full-page", full);
    const b = $("#tvFullView"); b.textContent = wide ? "WHOLE TV" : "PICTURE ONLY"; b.setAttribute("aria-label", wide ? "Show the whole TV" : "Show only the picture");
    fitSet(); showBar();
  }
  function enterFull() {
    if (full) return;
    full = true; drawFull();
    $("#tvTube").focus({ preventScroll: true });
    const ask = page.requestFullscreen || page.webkitRequestFullscreen;
    // The installed app is held upright; in full screen the tablet may be turned on its side
    Promise.resolve(ask?.call(page)).then(() => { if (nativeFull()) return screen.orientation?.lock?.("any"); }).catch(() => {});
  }
  function exitFull() {
    if (!full) return;
    full = false; drawFull();
    if (nativeFull()) Promise.resolve((document.exitFullscreen || document.webkitExitFullscreen).call(document)).catch(() => {});
    $(".tv-full-open").focus({ preventScroll: true });
  }
  for (const ev of ["fullscreenchange", "webkitfullscreenchange"]) document.addEventListener(ev, () => { if (!nativeFull()) exitFull(); });
  document.addEventListener("keydown", e => { if (full) { showBar(); if (e.key === "Escape") exitFull(); } });
  for (const ev of ["pointerdown", "pointermove"]) root.addEventListener(ev, () => { if (full) showBar(); });
  new ResizeObserver(() => { if (full) fitSet(); }).observe($(".tv-room"));
  drawFull();

  /** Put a tape in. Given where it was picked up, it first flies from there into the slot. */
  let flight = null;
  function insert(track, from) {
    if (!srcOf(track)) { toast("Audio is not yet available for streaming. The owner may still be uploading."); return; }
    if (flight?.track.id === track.id && from) return;          // already on its way
    stopFlight();
    powerOn(); leaveDisc();
    if (from && visible && !calm.matches) return fly(track, from);
    land(track);
  }
  function stopFlight() { if (flight) { flight.stop(); $("#vcrSlot").classList.remove("open"); flight = null; } }
  function fly(track, from) {
    const onShelf = [...root.querySelectorAll("[data-tape]")].find(t => t.dataset.tape === track.id);
    if (!onShelf) return land(track);
    saveTapePos(); mode = "vcr"; tape = null; deck = "stop"; tapePos = 0; silence();
    // Keep the player unlocked: the song starts after this tap is over
    const player = isVideo(track) ? videoPlayer : songPlayer;
    player.src = SILENT_WAV; player.play().catch(() => {});
    const el = document.createElement("div");
    el.className = onShelf.className.replace("out", "") + " tape-flying"; el.innerHTML = onShelf.innerHTML; el.setAttribute("aria-hidden", "true");
    $("#vcrSlot").classList.add("open");
    flight = { track, stop: glide({ el, from, target: () => $("#vcrSlot").getBoundingClientRect(), cx: .47, scale: (r, w) => r.width * .86 / w, tilt: 72, isVisible: () => visible, onDone: () => { stopFlight(); land(track); } }) };
    announce();
  }
  function land(track) {
    mode = "vcr"; tape = track; tapePos = 0; deck = "play";
    flash(450); sfx("clunk"); showOSD("PLAY ►");
    load(track, () => 0);
    const el = $("#vcrTape");
    el.classList.remove("in"); void el.offsetWidth; el.classList.add("in");
    announce();
  }
  function deckAction(act) {
    if (flight) return;
    if (!tape) { toast("Pick a tape from the shelf first."); return; }
    powerOn();
    const switched = mode !== "vcr";
    if (switched) { leaveDisc(); mode = "vcr"; silence(); flash(300); }
    if (deck === "play" || deck === "pause") saveTapePos();
    if (act === "play") {
      if (cur?.id === tape.id) { audio.currentTime = tapePos; playAudio(); }
      else load(tape, () => tapePos);
      deck = "play"; showOSD("PLAY ►");
    } else if (act === "pause") {
      if (deck === "pause") return deckAction("play");
      if (deck !== "play") return;
      audio.pause(); deck = "pause"; showOSD("PAUSE ❚❚");
    } else if (act === "stop") {
      audio.pause(); deck = "stop"; showOSD("STOP ■");
    } else {
      if (!durOf(tape) && !audio.duration) { toast("Still loading this tape. Try again in a moment."); return; }
      audio.pause(); deck = act; showOSD(act === "rew" ? "◄◄ REW" : "FF ►►");
    }
    sfx("clunk"); announce();
  }
  function eject() {
    if (flight) return tune(ch);
    if (!tape) { toast("There is no tape in the VCR."); return; }
    tape = null; deck = "stop"; tapePos = 0; sfx("clunk");
    if (mode === "vcr") { mode = "tv"; if (power) tune(ch); }
    announce();
  }
  function toggleInput() {
    powerOn();
    if (mode === "dvd") return tune(ch);
    if (mode === "vcr") { stopFlight(); saveTapePos(); deck = "stop"; mode = "dvd"; silence(); flash(300); showOSD("DVD"); announce(); return; }
    mode = "vcr"; deck = "stop"; silence(); flash(300); showOSD("VIDEO 1"); announce();
  }

  // ── DVD player ─────────────────────────────────────────────────────────────
  const discs = (all = false) => discsOf((all ? getAll : getTracks)());
  const discNow = () => discs(discAll).find(d => d.key === disc) || null;
  /** Remember the episode and the spot, so the disc can carry on later. */
  function saveDisc() {
    if (!disc || !ep || mode !== "dvd" || cur?.id !== ep.id || dvd !== "play" && dvd !== "pause" || audio.src === SILENT_WAV) return;
    dvdPos = audio.currentTime || dvdPos;
    marks[disc] = { id: ep.id, at: Math.floor(dvdPos) }; writeStore(DVD_KEY, marks);
  }
  function leaveDisc() { if (mode !== "dvd") return; saveDisc(); if (dvd !== "end") dvd = "stop"; }
  /** Put a disc in and play everything on it, from the first episode or from where it was stopped. */
  function insertDisc(key, resume = false, all = false) {
    const d = discs(all).find(x => x.key === key); if (!d) return;
    const mark = resume && marks[key], from = mark && d.episodes.find(e => e.id === mark.id);
    stopFlight(); powerOn(); leaveDisc();
    const fresh = disc !== key;
    disc = key; discAll = all; sfx("clunk");
    if (fresh) { const el = $("#dvdDisc"); el.classList.remove("in"); void el.offsetWidth; el.classList.add("in"); }
    playEpisode(from || d.episodes[0], from ? mark.at : 0);
    renderDiscs();
  }
  function playEpisode(track, at = 0) {
    if (!srcOf(track)) { toast("That episode is not available right now."); return; }
    if (mode === "vcr") { stopFlight(); saveTapePos(); deck = "stop"; }
    mode = "dvd"; ep = track; dvdPos = at; dvd = "play";
    showOSD(ep.season ? `EPISODE ${ep.episode} ►` : "PLAY ►");
    load(ep, () => at);
    if (disc) { marks[disc] = { id: ep.id, at: Math.floor(at) }; writeStore(DVD_KEY, marks); }
    announce();
  }
  function discStep(dir) {
    const d = discNow(); if (!d || !ep) { toast("Pick a disc from the DVD shelf first."); return; }
    powerOn();
    const i = d.episodes.findIndex(e => e.id === ep.id), to = d.episodes[i + dir];
    // Like a real player: "previous" first goes back to the start of this episode
    if (dir < 0 && (!to || mode === "dvd" && cur?.id === ep.id && audio.currentTime > 5)) return playEpisode(ep);
    if (!to) { toast("That was the last episode on this disc."); return; }
    playEpisode(to);
  }
  function discEnded() {
    const d = discNow(), i = d ? d.episodes.findIndex(e => e.id === ep?.id) : -1, next = d?.episodes[i + 1];
    if (next) return playEpisode(next);
    delete marks[disc]; writeStore(DVD_KEY, marks);
    dvd = "end"; ep = d?.episodes[0] || null; dvdPos = 0; silence(); renderDiscs(); announce();
  }
  function discAction(act) {
    if (!discNow() || !ep) { toast("Pick a disc from the DVD shelf first."); return; }
    powerOn();
    if (act === "play" || act === "pause" && dvd === "pause" && mode === "dvd") {
      if (mode === "dvd" && dvd === "play") return;
      if (mode === "dvd" && cur?.id === ep.id) { dvd = "play"; showOSD("PLAY ►"); playAudio(); announce(); }
      else playEpisode(ep, dvdPos);
    } else if (mode !== "dvd" || dvd !== "play" && dvd !== "pause") return;
    else if (act === "pause") { audio.pause(); saveDisc(); dvd = "pause"; showOSD("PAUSE ❚❚"); announce(); }
    else { saveDisc(); dvd = "stop"; silence(); renderDiscs(); announce(); }
  }
  function ejectDisc() {
    if (!disc) { toast("There is no disc in the DVD player."); return; }
    leaveDisc(); disc = null; ep = null; dvd = "stop"; dvdPos = 0; sfx("clunk"); renderDiscs();
    if (mode === "dvd") { mode = "tv"; if (power) tune(ch); }
    announce();
  }

  function toggle() {
    if (!power) return tune(ch);
    if (mode === "vcr") return deckAction(deck === "play" ? "pause" : "play");
    if (mode === "dvd") return discAction(dvd === "play" ? "pause" : "play");
    if (cur && !audio.paused) { audio.pause(); showOSD("PAUSE ❚❚"); announce(); }
    else tune(ch);                 // live TV does not wait: rejoin the broadcast
  }
  function skip(dir) {
    if (mode === "dvd" && disc) return discStep(dir);
    if (mode !== "vcr" || !tape) return step(dir);
    const list = (tape.early ? getAll : getTracks)().filter(t => isVideo(t) && block(t) === block(tape)); if (!list.length) return;   // a kids tape is followed by another kids tape
    const i = list.findIndex(t => t.id === tape.id);
    insert(list[(i + dir + list.length) % list.length]);
  }
  function seek(fraction) { if (mode === "vcr" && cur && audio.duration) { tapePos = audio.duration * fraction; audio.currentTime = tapePos; } else if (mode === "dvd" && cur && audio.duration) { audio.currentTime = audio.duration * fraction; saveDisc(); } }

  const actions = {
    power: () => power ? powerOff() : tune(ch),
    "ch-up": () => step(1), "ch-down": () => step(-1),
    "vol-up": () => setVol(vol + 1), "vol-down": () => setVol(vol - 1),
    mute: () => { powerOn(); muted = !muted; applyVolume(); showOSD(muted ? "MUTE" : "SOUND ON"); announce(); },
    guide: () => tune(2), last: () => tune(lastCh), input: toggleInput,
    play: () => deckAction("play"), pause: () => deckAction("pause"), stop: () => deckAction("stop"),
    rew: () => deckAction("rew"), ff: () => deckAction("ff"), eject,
    "dvd-play": () => discAction("play"), "dvd-pause": () => discAction("pause"), "dvd-stop": () => discAction("stop"),
    "dvd-prev": () => discStep(-1), "dvd-next": () => discStep(1), "dvd-eject": ejectDisc,
    full: enterFull, "exit-full": exitFull, "full-view": () => { wide = !wide; savePrefs(); drawFull(); },
  };
  root.addEventListener("click", e => {
    const t = e.target.closest("[data-tape]");
    if (t) {
      const track = getTracks().find(x => x.id === t.dataset.tape);
      if (track) { insert(track, t.getBoundingClientRect()); reveal(); }
      return;
    }
    const box = e.target.closest("[data-disc]");
    if (box) { insertDisc(box.dataset.disc, box.hasAttribute("data-resume")); reveal(); return; }
    const pick = e.target.closest("[data-ep]");
    if (pick) { const track = discNow()?.episodes.find(x => x.id === pick.dataset.ep); if (track) { powerOn(); playEpisode(track); reveal(); } return; }
    const b = e.target.closest("[data-tv]");
    if (b) {
      const a = b.dataset.tv;
      /^d\d$/.test(a) ? digit(a[1]) : actions[a]?.();
      if (power && b.closest(".remote") && ["power", "guide", "last", "input"].includes(a)) reveal();
      return;
    }
    // On the guide, tapping a row tunes to it.
    if (power && mode === "tv" && ch === 2 && e.target.closest("#tvTube")) {
      const r = canvas.getBoundingClientRect(), y = (e.clientY - r.top) / r.height * H;
      const c = CHANNELS[Math.floor((y - GUIDE_TOP) / GUIDE_ROW)];
      if (c && y >= GUIDE_TOP) tune(c.n);
      else if (y >= GUIDE_PROMO && y < GUIDE_PROMO + 40 && getAds().length) tune(7);
    }
  });
  $("#tvTube").addEventListener("keydown", e => {
    if (e.key === "ArrowUp") { e.preventDefault(); step(1); }
    else if (e.key === "ArrowDown") { e.preventDefault(); step(-1); }
    else if (/^\d$/.test(e.key)) digit(e.key);
  });

  // ── Broadcast loop: keeps the live channels on schedule ────────────────────
  function tick() {
    if (!power) return updateDeck();        // the VCR clock runs while the TV is off
    if (mode === "tv" && ready && performance.now() >= staticUntil && live(channel())) {
      if (!(cur && !audio.ended)) {
        const air = onAir();
        if (air?.track && air.left > 2) { load(air.track, () => { const a = onAir(); return a?.track?.id === air.track.id ? a.at : air.at; }); announce(); }
        else if (cur) { silence(); announce(); }
      }
    }
    updateDeck();
  }
  setInterval(tick, 500);

  // ── State out to the page ──────────────────────────────────────────────────
  function describe() {
    if (!power) return { title: "", artist: "" };
    if (mode === "vcr") return tape ? { title: tape.title, artist: `${tape.artist} · VHS` } : { title: "VCR", artist: "Insert a tape" };
    if (mode === "dvd") return disc && ep ? { title: ep.title, artist: `${ep.artist} · DVD` } : { title: "DVD player", artist: "Insert a disc" };
    const c = channel(), label = `CH ${pad(ch)} ${c ? c.name : "No signal"}`;
    return cur && !audio.ended ? { title: cur.title, artist: `${cur.artist} · ${label}` } : { title: label, artist: c?.kind === "music" && lineup(c).length ? "Station break" : "SHATTERED TV" };
  }
  function emit() { onState({ power, mode, playing: power && !!cur && !audio.paused, trackId: cur?.id || null, ...describe() }); }
  let wasDvd = false;
  function announce() {
    const d = describe();
    root.classList.toggle("tv-is-on", power);
    if (root.classList.toggle("tv-dvd", mode === "dvd") !== wasDvd) { wasDvd = !wasDvd; fitSet(); }   // full screen shows only the player in use
    let line = !power ? "The TV is off. Turn it on, or pick a tape."
      : mode === "vcr" ? (flight ? `Loading tape: ${flight.track.title}` : tape ? `VCR ${({ stop: "stopped", play: "playing", pause: "paused", rew: "rewinding", ff: "fast-forwarding" })[deck]}: ${tape.title} by ${tape.artist}` : "VCR selected. Pick a tape from the shelf.")
      : mode === "dvd" ? (!disc || !ep ? "DVD selected. Pick a disc from the DVD shelf." : dvd === "end" ? "The end! That was the last episode on this disc." : `DVD ${({ stop: "stopped", play: "playing", pause: "paused" })[dvd]}: ${ep.title}, ${ep.artist}`)
      : `${d.title} — ${d.artist}`;
    const s = $("#tvStatus"); if (s.textContent !== line) s.textContent = line;
    $("#tvChKnob").style.setProperty("--turn", `${(ch - 2) * 30}deg`);
    $("#tvVolKnob").style.setProperty("--turn", `${muted ? -135 : vol * 27 - 135}deg`);
    const el = $("#vcrTape"); el.hidden = !tape; el.textContent = tape ? tape.title : "";
    markShelf(); markDisc(); updateDeck(); emit();
  }
  /** The tape in the VCR leaves a gap on the shelf. */
  function markShelf() { const id = (flight?.track || tape)?.id; for (const t of root.querySelectorAll("[data-tape]")) t.classList.toggle("out", t.dataset.tape === id); }
  function updateDeck() {
    const d = $("#vcrDisplay"), running = power && mode === "vcr" && tape;
    // No tape running: the time of day, taken from the viewer's own device, so it is right in every time zone
    const html = running ? counter(position()) : new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }).replace(":", "<i>:</i>");
    if (d.dataset.html !== html) d.innerHTML = d.dataset.html = html;
    const on = power && mode === "dvd" && disc && ep;
    $("#dvdDisplay").textContent = !disc ? "NO DISC" : !on || dvd === "stop" || dvd === "end" ? (dvd === "end" ? "THE END" : "STOP") : `${ep.season ? `E${ep.episode} ` : ""}${counter(cur?.id === ep.id ? audio.currentTime : dvdPos).replace(/^0:/, "")}`;
  }
  /** The disc in the player: its name, and a button for every episode on it. */
  function markDisc() {
    const d = discNow(), strip = $("#dvdEps");
    $("#dvdDisc").hidden = !d; $("#dvdTitle").textContent = d ? `${d.series}: ${d.part}` : "";
    strip.hidden = !d || d.episodes.length < 2;
    const html = strip.hidden ? "" : d.episodes.map(e => `<button type="button" data-ep="${esc(e.id)}" aria-label="Play episode ${e.episode}: ${esc(e.title)}" title="${esc(e.title)}"${e.id === ep?.id && dvd !== "end" ? ' aria-current="true"' : ""}>${e.episode}</button>`).join("");
    if (strip.dataset.html !== html) { const focused = strip.contains(document.activeElement) && document.activeElement.dataset.ep; strip.innerHTML = strip.dataset.html = html; if (focused) [...strip.children].find(b => b.dataset.ep === focused)?.focus(); }
    for (const c of root.querySelectorAll(".dvd-case")) c.classList.toggle("in", c.dataset.key === disc);
  }
  function renderDiscs() {
    const cases = discCases();
    $("#discShelf").hidden = !cases;
    $("#discRow").innerHTML = cases;
    markDisc();
  }
  /** One case per disc, for the shelf under the set and the DVD collection page. */
  function discCases(everything = false) {
    return discs(everything).map((d, i) => {
      const early = d.episodes.filter(e => e.early);
      const n = d.episodes.length, all = Math.max(n, getSeasonSize(d.key)), mins = Math.round(d.episodes.reduce((s, e) => s + durOf(e), 0) / 60);
      const count = !d.season ? "The whole movie" : early.length ? `${n} episodes` : all > n ? `${n} of ${all} episodes out so far` : n === 1 ? "1 episode so far" : `${n} episodes`;
      const mark = marks[d.key], at = mark && d.episodes.find(e => e.id === mark.id), going = at && (mark.at > 5 || at !== d.episodes[0]);
      return `<article class="dvd-case c${i % 5}" data-key="${esc(d.key)}"><i class="disc" aria-hidden="true"></i><div><h3>${esc(d.series)}</h3><p><b>${esc(d.part)}</b>${d.kids ? ' <span class="kids">KIDS SHOW</span>' : d.adult ? ' <span class="kids adult">FOR ADULTS</span>' : ""}</p><p>${count}${mins ? ` · ${mins} min` : ""}</p>${early.length ? `<p class="early">ONLY YOU · ${early.map(e => `${e.episode ? `Ep ${e.episode}: ` : ""}${esc(e.early)}`).join("<br>")}</p>` : ""}<button type="button" class="dvd-go" data-disc="${esc(d.key)}" aria-label="Play all of ${esc(d.series)}, ${esc(d.part)}, in order">▶ ${d.season ? "Play all" : "Play"}</button>${going ? `<button type="button" class="dvd-go more" data-disc="${esc(d.key)}" data-resume aria-label="Continue ${esc(d.series)}, ${esc(d.part)}, at ${at.season ? "episode " + at.episode : "the same spot"}">Continue${at.season ? ` Ep ${at.episode}` : ""}</button>` : ""}</div></article>`;
    }).join("");
  }
  const position = () => deck === "play" || deck === "pause" ? (cur ? audio.currentTime : tapePos) : tapePos;

  function renderShelf() {
    const list = getTracks().filter(isVideo);     // songs are on cassette, over at the boombox
    $("#tapeRow").innerHTML = list.length
      ? list.map(t => `<button type="button" class="tape c${hash(t.id) % 5}" data-tape="${esc(t.id)}" aria-label="Play video tape: ${esc(t.title)} by ${esc(t.artist)}${t.kids ? ", kids show" : t.adult ? ", for adults" : ""}"><span class="tape-label"><b>${esc(t.title)}</b><small>${t.season ? `Season ${t.season} · Episode ${t.episode}` : t.series ? "The Movie" : esc(t.artist)}</small></span><span class="tape-window" aria-hidden="true"><i></i><i></i></span><em${t.kids ? ` class="kids">KIDS SHOW` : t.adult ? ` class="kids adult">FOR ADULTS` : ` aria-hidden="true">VHS`}</em></button>`).join("")
      : `<div class="empty-state"><b>No videos on the shelf yet.</b>Approved videos show up here. The songs are on cassette. <button class="text-link" data-page="boombox">Open the boombox ↗</button></div>`;
    markShelf();
  }

  // ── Drawing ────────────────────────────────────────────────────────────────
  const GUIDE_TOP = 73, GUIDE_ROW = 20, GUIDE_PROMO = GUIDE_TOP + CHANNELS.length * GUIDE_ROW + 2;
  const noise = document.createElement("canvas"); noise.width = 160; noise.height = 120;
  const ng = noise.getContext("2d"), nImg = ng.createImageData(160, 120), nPix = new Uint32Array(nImg.data.buffer);
  const low = document.createElement("canvas"); low.width = 64; low.height = 48;
  const lg = low.getContext("2d"), lImg = lg.createImageData(64, 48);

  function text(s, x, y, size = 28, color = "#fff", align = "left", shadow = true) {
    g.font = `${size}px ${FONT}`; g.textAlign = align; g.textBaseline = "top";
    if (shadow) { g.fillStyle = "#000"; g.fillText(s, x + 2, y + 2); }
    g.fillStyle = color; g.fillText(s, x, y);
  }
  function fit(s, size, max) {
    s = String(s ?? ""); g.font = `${size}px ${FONT}`;
    if (g.measureText(s).width <= max) return s;
    while (s && g.measureText(s + "…").width > max) s = s.slice(0, -1);
    return s + "…";
  }
  function wrap(s, size, max) {
    g.font = `${size}px ${FONT}`;
    const out = [];
    for (const para of String(s ?? "").split("\n")) {
      let line = "";
      for (const w of para.split(/\s+/)) {
        const next = line ? line + " " + w : w;
        if (line && g.measureText(next).width > max) { out.push(line); line = w; } else line = next;
      }
      out.push(fit(line, size, max));
    }
    return out;
  }
  function fill(c) { g.fillStyle = c; g.fillRect(0, 0, W, H); }

  function drawStatic() {
    if (!calm.matches || !drawStatic.done) {
      for (let i = 0; i < nPix.length; i++) { const v = Math.random() * 200 | 0; nPix[i] = 0xff000000 | v << 16 | v << 8 | v; }
      ng.putImageData(nImg, 0, 0); drawStatic.done = true;
    }
    g.imageSmoothingEnabled = false; g.drawImage(noise, 0, 0, W, H); g.imageSmoothingEnabled = true;
  }
  function drawBars(a, b) {
    const top = ["#c0c0c0", "#c0c000", "#00c0c0", "#00c000", "#c000c0", "#c00000", "#0000c0"], w = W / 7;
    top.forEach((c, i) => { g.fillStyle = c; g.fillRect(i * w, 0, w + 1, H * .67); });
    ["#0000c0", "#131313", "#c000c0", "#131313", "#00c0c0", "#131313", "#c0c0c0"].forEach((c, i) => { g.fillStyle = c; g.fillRect(i * w, H * .67, w + 1, H * .08); });
    ["#00214c", "#fff", "#32006a", "#131313", "#090909", "#131313", "#1d1d1d"].forEach((c, i) => { g.fillStyle = c; g.fillRect(i * w, H * .75, w + 1, H * .25); });
    if (!a) return;
    g.fillStyle = "#000"; g.fillRect(70, 160, 500, 110);
    text(a, W / 2, 174, 46, "#fff", "center"); text(fit(b, 26, 480), W / 2, 226, 26, "#ffd34d", "center");
  }

  // Five "music videos". Each song always gets the same one.
  const scenes = [
    function sunset(t) {
      const sky = g.createLinearGradient(0, 0, 0, 280); sky.addColorStop(0, "#1b0638"); sky.addColorStop(1, "#ff5a7a");
      fill("#12041f"); g.fillStyle = sky; g.fillRect(0, 0, W, 280);
      g.save(); g.beginPath(); g.arc(W / 2, 230, 110, 0, 7); g.clip();
      const sun = g.createLinearGradient(0, 120, 0, 340); sun.addColorStop(0, "#ffe25a"); sun.addColorStop(1, "#ff3d8b");
      g.fillStyle = sun; g.fillRect(0, 100, W, 240); g.fillStyle = "#8a1d5c";
      for (let i = 0; i < 7; i++) g.fillRect(0, 190 + i * 15 + (t * 6 % 15), W, 2 + i);
      g.restore();
      g.fillStyle = "#14021f"; g.fillRect(0, 280, W, 200); g.strokeStyle = "#ff4fd8"; g.lineWidth = 2; g.beginPath();
      for (let i = -14; i <= 14; i++) { g.moveTo(W / 2 + i * 16, 280); g.lineTo(W / 2 + i * 120, H); }
      for (let i = 0; i < 10; i++) { const p = ((i + t * .8) % 10) / 10, y = 280 + p * p * 200; g.moveTo(0, y); g.lineTo(W, y); }
      g.stroke();
    },
    function plasma(t) {
      const d = lImg.data;
      for (let y = 0, i = 0; y < 48; y++) for (let x = 0; x < 64; x++, i += 4) {
        const v = Math.sin(x / 7 + t) + Math.sin((y + t * 5) / 6) + Math.sin((x + y) / 10 + t * .7) + Math.sin(Math.hypot(x - 32, y - 24) / 5 - t);
        d[i] = 128 + 120 * Math.sin(v * 1.6); d[i + 1] = 70 + 60 * Math.sin(v * 1.6 + 2); d[i + 2] = 130 + 110 * Math.sin(v * 1.6 + 4); d[i + 3] = 255;
      }
      lg.putImageData(lImg, 0, 0); g.drawImage(low, 0, 0, W, H);
    },
    function stars(t) {
      fill("#04040f");
      for (let i = 0; i < 160; i++) {
        const a = (i * 137.5) * Math.PI / 180, z = ((i * .0731 + t * .16) % 1), r = z * z * 460;
        g.fillStyle = i % 5 ? "#dfe8ff" : "#ffb33e"; const s = 1 + z * 5;
        g.fillRect(W / 2 + Math.cos(a + t * .08) * r, H / 2 + Math.sin(a + t * .08) * r, s, s);
      }
    },
    function shards(t) {
      fill("#2a0d12");
      ["#ff7a2f", "#ffd34d", "#2fb9a8", "#e8415a", "#f3e7cf", "#6b4bd8"].forEach((c, i) => {
        g.save(); g.translate(W / 2 + Math.sin(t * .5 + i) * 170, H / 2 + Math.cos(t * .4 + i * 2) * 110); g.rotate(t * .3 + i);
        g.fillStyle = c; g.beginPath(); g.moveTo(-90, 60); g.lineTo(20, -110); g.lineTo(100, 50); g.closePath(); g.fill(); g.restore();
      });
      text("S/", W / 2, 165, 160, "#fff", "center");
    },
    function reels(t) {
      fill("#3b2616"); g.fillStyle = "#e9d8b4"; g.fillRect(90, 90, 460, 270); g.fillStyle = "#d8572a"; g.fillRect(90, 130, 460, 16); g.fillStyle = "#e9a92b"; g.fillRect(90, 146, 460, 16);
      g.fillStyle = "#1c120b"; g.fillRect(170, 190, 300, 110);
      for (const x of [230, 410]) { g.save(); g.translate(x, 245); g.rotate(t * 2); g.fillStyle = "#f3e7cf"; g.beginPath(); g.arc(0, 0, 40, 0, 7); g.fill(); g.fillStyle = "#1c120b"; for (let i = 0; i < 6; i++) { g.rotate(Math.PI / 3); g.fillRect(-5, 16, 10, 18); } g.restore(); }
    },
  ];
  // Last good picture, held on screen while the player seeks or buffers
  const held = document.createElement("canvas"); held.width = W; held.height = H;
  const hg = held.getContext("2d");
  let heldFor = null;
  function drawVideo(track) {
    const v = videoPlayer;
    if (v.readyState >= 2 && v.videoWidth) {
      const k = Math.min(W / v.videoWidth, H / v.videoHeight), w = v.videoWidth * k, h = v.videoHeight * k;
      hg.fillStyle = "#000"; hg.fillRect(0, 0, W, H);
      hg.drawImage(v, (W - w) / 2, (H - h) / 2, w, h);   // letterboxed, like a real set
      heldFor = track.id;
    }
    if (heldFor === track.id) g.drawImage(held, 0, 0);
    else { fill("#000"); text("LOADING…", W / 2, 215, 44, "#7dff8a", "center"); }
  }
  function drawSong(track, t) {
    if (isVideo(track)) drawVideo(track);
    else scenes[hash(track.id) % scenes.length](calm.matches ? 4 : t);
    const left = (durOf(track) || audio.duration || 1e9) - t;
    if (track.ad) return;           // a commercial says its own name
    if (t < 12 || left < 9 || mode === "tv" && performance.now() < osdUntil + 4000) {
      // Station cartoons have captions along the bottom, so their title goes up top (and waits while the volume shows there)
      const y = track.program ? 84 : 366, busy = track.program && performance.now() < osdUntil && !osd.startsWith("CH");
      if (!busy) { text(fit(`"${track.title}"`, 36, 560), 36, y, 36); text(fit(track.artist, 28, 560), 36, y + 34, 28); text(track.program ? track.genre.toUpperCase() : isVideo(track) ? "MUSIC VIDEO" : "SHATTERED MUSIC", 36, y + 62, 24, "#ffd34d"); }
    }
  }
  function drawBreak(air) {
    const n = Math.floor(Date.now() / 1000 / GAP) % 4;
    fill(["#b5451f", "#17605a", "#c98a17", "#3a1f52"][n]);
    ["#f3e7cf", "#e9a92b", "#d8572a"].forEach((c, i) => { g.fillStyle = c; g.fillRect(0, 330 + i * 18, W, 18); });
    if (n % 2 && air?.next) { text("UP NEXT", W / 2, 90, 60, "#ffd34d", "center"); wrap(air.next.title, 44, 560).slice(0, 2).forEach((l, i) => text(l, W / 2, 165 + i * 44, 44, "#fff", "center")); text(fit(air.next.artist, 30, 560), W / 2, 265, 30, "#f3e7cf", "center"); }
    else if (channel()?.series) { wrap(channel().name, 72, 580).slice(0, 2).forEach((l, i) => text(l, W / 2, 80 + i * 72, 72, "#ffd34d", "center")); text(channel().slogan, W / 2, 245, 40, "#fff", "center"); }
    else if (channel()?.kids) { text("KIDS TV", W / 2, 90, 110, "#ffd34d", "center"); text("More fun is on the way!", W / 2, 215, 36, "#fff", "center"); }
    else if (n === 2) { text("GOT A VIDEO?", W / 2, 110, 72, "#fff", "center"); text("Put it on the air. Submit it today.", W / 2, 200, 32, "#fff", "center"); }
    else { text("SHATTERED", W / 2, 90, 96, "#fff", "center"); text("YOUR SOUND. YOUR RULES. YOUR STATION.", W / 2, 200, 32, "#f3e7cf", "center"); }
  }
  function drawGuide() {
    fill("#0b1f8a"); text("SHATTERED TV GUIDE", 24, 18, 42, "#ffd34d");
    text(new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }), W - 24, 22, 36, "#fff", "right");
    g.fillStyle = "#ffd34d"; g.fillRect(24, 68, W - 48, 3);
    // All the stripes first, so none of them covers the letters of the row above
    CHANNELS.forEach((c, i) => { g.fillStyle = i % 2 ? "#1633b0" : "#10279c"; g.fillRect(16, GUIDE_TOP + i * GUIDE_ROW, W - 32, GUIDE_ROW - 3); });
    CHANNELS.forEach((c, i) => {
      const y = GUIDE_TOP + i * GUIDE_ROW;
      text(pad(c.n), 28, y - 1, 26, "#7dff8a"); text(c.name, 78, y + (c.name.length > 18 ? 0 : -1), c.name.length > 24 ? 22 : c.name.length > 18 ? 24 : 26);
      text(fit(listing(c), 24, 285), 324, y, 24, "#cfe0ff");
    });
    const promo = getAds().length > 0;
    if (promo) {
      g.fillStyle = "#6b3bb0"; g.fillRect(16, GUIDE_PROMO, W - 32, 36); g.fillStyle = "#ffd34d"; g.fillRect(16, GUIDE_PROMO, 6, 36); g.fillRect(W - 22, GUIDE_PROMO, 6, 36);
      text("★ NEW CARTOON! SHADOW & CHRIS · TAP FOR CH 07 ★", W / 2, GUIDE_PROMO + 4, 28, "#fff", "center");
    }
    const msg = (promo ? "  ★  KIDS! WATCH SHADOW & CHRIS ON KIDS TV, CHANNEL 7" : "") + "  ★  TAP A CHANNEL TO TUNE IN  ★  VIDEOS PLAY LIVE ON THE CLOCK, SO EVERYONE SEES THE SAME THING  ★  WANT IT NOW? GRAB A TAPE";
    g.font = `26px ${FONT}`; const w = g.measureText(msg).width;
    g.fillStyle = "#d8572a"; g.fillRect(0, 430, W, 34);
    const x = calm.matches ? 0 : -(performance.now() / 14 % w); text(msg, x, 434, 26, "#fff"); text(msg, x + w, 434, 26, "#fff");
  }
  function listing(c) {
    if (c.kind === "guide") return "You are here";
    if (c.kind === "lyrics") return getLyrics().length ? "Words on screen" : "Off air";
    if (c.kind === "board") return getPosts().length + getCollabs().length ? "Community news" : "Off air";
    if (c.kind === "bars") return "Color bars";
    if (!ready) return "Warming up…";
    const a = onAir(c); return !a ? "Off air" : a.bumper || a.ad ? a.next ? `Next: ${a.next.title}` : "Off air" : a.track.title;
  }
  function drawLyrics() {
    const list = getLyrics(); if (!list.length) return drawBars("PLEASE STAND BY", "Lyric Theater returns when lyrics are posted");
    const t = Date.now() / 1000, l = list[Math.floor(t / 45) % list.length], at = t % 45, lines = wrap(l.body, 34, 540).slice(0, 60);
    fill("#1a0b2e"); g.save(); g.beginPath(); g.rect(0, 100, W, 350); g.clip();
    const span = Math.max(0, lines.length * 38 - 300), y = 130 - Math.max(0, Math.min(1, (at - 4) / 36)) * span;
    lines.forEach((s, i) => text(s, W / 2, y + i * 38, 34, "#fff", "center")); g.restore();
    text(fit(l.title, 42, 580), W / 2, 22, 42, "#ffd34d", "center"); text(fit(l.artist, 26, 580), W / 2, 64, 26, "#cbb6ff", "center");
  }
  function drawBoard() {
    const cards = [...getCollabs().map(c => ({ h: `WANTED: ${c.kind || "COLLABORATOR"}`, a: c.creator, b: `${c.title}\n${c.description || ""}` })), ...getPosts().map(p => ({ h: "COMMUNITY POST", a: p.author, b: p.body }))];
    if (!cards.length) return drawBars("PLEASE STAND BY", "No community notices yet");
    const c = cards[Math.floor(Date.now() / 9000) % cards.length];
    fill("#0f5e57"); g.fillStyle = "#0a403b"; g.fillRect(30, 90, W - 60, 340);
    text(fit(c.h, 42, 580), W / 2, 30, 42, "#ffd34d", "center"); wrap(c.b, 32, 520).slice(0, 8).forEach((s, i) => text(s, 56, 108 + i * 35, 32)); text(fit("— " + (c.a || "Unknown"), 28, 520), W - 56, 394, 28, "#7dff8a", "right");
  }
  function drawVCR(dt) {
    if (tape && (deck === "rew" || deck === "ff")) {
      const end = durOf(tape) || audio.duration || 0;
      tapePos += (deck === "rew" ? -1 : 1) * dt * 25;
      if (tapePos <= 0 || tapePos >= end) { tapePos = Math.min(end, Math.max(0, tapePos)); deck = "stop"; sfx("clunk"); showOSD("STOP ■"); announce(); }
    }
    // Scan the picture while a video tape is winding
    if (isVideo(tape) && cur?.id === tape.id && (deck === "rew" || deck === "ff") && !audio.seeking && Math.abs(audio.currentTime - tapePos) > 4) audio.currentTime = tapePos;
    if (!tape || deck === "stop") {
      fill("#1026b8"); if (!tape) text("INSERT TAPE", W / 2, 200, 64, "#fff", "center"); else text("■ STOP", 40, 34, 44);
    } else {
      const pos = position(); drawSong(tape, pos);
      const shuttle = deck === "rew" || deck === "ff", now = performance.now();
      if (!calm.matches) for (let i = 0; i < (shuttle ? 5 : 1); i++) {      // tracking noise
        const y = shuttle ? (now / 3 + i * 100) % H : deck === "pause" ? 300 : H - 14, h = shuttle ? 16 : 12;
        g.drawImage(canvas, 0, y, W, h, 14 + Math.random() * 12, y, W, h); g.globalAlpha = .55;
        g.drawImage(noise, 0, Math.random() * 100, 160, 4, 0, y, W, h); g.globalAlpha = 1;
      }
      text({ play: "PLAY ►", pause: "PAUSE ❚❚", rew: "◄◄ REW", ff: "FF ►►" }[deck], 40, 34, 40);
    }
    text(`SP ${counter(position())}`, W - 40, 34, 40, "#fff", "right");
  }

  function drawDVD(now) {
    if (disc && ep && (dvd === "play" || dvd === "pause")) {
      drawSong(ep, cur?.id === ep.id ? audio.currentTime : dvdPos);
      if (dvd === "pause") text("PAUSE ❚❚", 40, 34, 40); else if (now < osdUntil && !/^(VOL|MUTE|SOUND)/.test(osd)) text(osd, 40, 34, 40);
      return;
    }
    fill("#05060f");
    if (dvd === "end" && disc) {
      const d = discNow(), more = d && getSeasonSize(d.key) > d.episodes.length;
      text("THE END", W / 2, 130, 110, "#ffd34d", "center");
      text(more ? "More episodes are on the way!" : d?.season ? "You watched every episode!" : "Thanks for watching!", W / 2, 260, 34, "#fff", "center");
      return;
    }
    // The idle screen every kid used to watch, waiting for the corner
    const t = calm.matches ? 0 : now / 1000, bounce = (v, max) => { v %= max * 2; return v > max ? max * 2 - v : v; };
    const x = calm.matches ? 230 : bounce(t * 70, W - 180), y = calm.matches ? 170 : bounce(t * 52, H - 150);
    const hue = Math.floor(t * 70 / (W - 180)) + Math.floor(t * 52 / (H - 150));
    text("S/ DVD", x + 90, y, 74, ["#ffd34d", "#7dff8a", "#ff8a4d", "#8fc8ff", "#ff7ab8"][hue % 5], "center");
    text(disc ? "PRESS PLAY" : "PICK A DISC", x + 90, y + 70, 30, "#fff", "center");
  }

  let last = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    if (now - last < 32) return;
    const dt = Math.min(.1, (now - last) / 1000); last = now;
    if (!power) return;
    if (!visible) { if (mode === "vcr" && (deck === "rew" || deck === "ff")) drawVCR(dt); return; }
    if (now < staticUntil) drawStatic();
    else if (mode === "vcr") drawVCR(dt);
    else if (mode === "dvd") drawDVD(now);
    else {
      const c = channel(), air = onAir(c), playing = cur && !audio.ended;
      if (!c) drawStatic();
      else if (c.kind === "guide") drawGuide();
      else if (c.kind === "lyrics") drawLyrics();
      else if (c.kind === "board") drawBoard();
      else if (c.kind === "bars" && !playing) drawBars();
      else if (playing) drawSong(cur, audio.currentTime);
      else if (!ready) { fill("#050505"); text("WARMING UP…", W / 2, 215, 44, "#7dff8a", "center"); }
      else if (air) drawBreak(air);
      else drawBars("OFF THE AIR", c.empty || "No videos on this channel yet");
      if (c && c.kind !== "guide") { g.globalAlpha = .55; text("S/", W - 36, 425, 40, "#fff", "right"); g.globalAlpha = 1; }
    }
    if (now >= staticUntil && now < rollUntil && !calm.matches) {           // picture settles with a vertical roll
      const y = Math.round((rollUntil - now) / 420 * H);
      g.drawImage(canvas, 0, 0, W, H - y, 0, y, W, H - y); g.fillStyle = "#000"; g.fillRect(0, y - 14, W, 14);
    }
    if (now < osdUntil && mode === "tv" && !(ch === 2 && osd.startsWith("CH 02") && now >= staticUntil)) text(osd, 36, 30, 44, "#7dff8a");
    else if (now < osdUntil && /^(VOL|MUTE|SOUND|AUTO|VIDEO)/.test(osd)) text(osd, 36, 90, 40, "#7dff8a");
  }
  requestAnimationFrame(frame);
  document.fonts?.load(`20px VT323`).catch(() => {});

  renderShelf(); renderDiscs(); announce();

  return {
    insert, insertDisc, discCases, reveal, toggle, skip, seek, powerOff,
    isTape: () => mode === "vcr",
    setVisible(v) { if (!v) exitFull(); visible = v; root.hidden = !v; },
    /** Call whenever tracks change. The song on screen is never interrupted. */
    dataChanged() { renderShelf(); renderDiscs(); if (power) warmUp(); },
    removeTrack(id) {
      if (flight?.track.id === id) { stopFlight(); silence(); }
      if (tape?.id === id) { tape = null; deck = "stop"; tapePos = 0; }
      if (ep?.id === id) { ep = discNow()?.episodes[0] || null; dvd = "stop"; dvdPos = 0; if (!ep) disc = null; }
      if (cur?.id === id) silence();
      renderShelf(); renderDiscs(); announce();
    },
  };
}
