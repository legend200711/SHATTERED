/**
 * worker.js — SHATTERED Cloudflare Worker
 *
 * Handles:
 *   POST /api/upload           — authenticated audio upload → R2
 *   POST /api/video/start      — authenticated: begin a chunked video upload
 *   PUT  /api/video/part       — authenticated: store one chunk
 *   POST /api/video/finish     — authenticated: assemble the chunks
 *   POST /api/video/abort      — authenticated: throw the chunks away
 *   GET  /api/station          — public: which uploads are approved, and what is off the air
 *   GET  /api/admin/me         — is the caller the administrator? (+ station overview)
 *   POST /api/admin/action     — administrator only: hide/show/release/preview/delete/block/unblock
 *   GET  /api/chat             — public: the feedback chat, last 5 days
 *   POST /api/chat             — authenticated: write a message
 *   DELETE /api/chat/:id       — remove a message (its writer or the administrator)
 *   DELETE /api/track/:trackId — authenticated full track delete: R2 + Firestore
 *   DELETE /api/media/:key     — authenticated R2-only delete (owner only)
 *   GET  /api/media/:key       — public audio streaming with Range support
 *   PUT  /api/program/:name    — store a station-made episode (one-time ticket)
 *   *                          — static asset passthrough (Cloudflare Pages assets)
 *
 * Required Worker bindings (set in wrangler.jsonc + Cloudflare dashboard):
 *   env.BUCKET               — R2 bucket binding (name: BUCKET)
 *   env.FIREBASE_PROJECT_ID  — secret: your Firebase projectId (e.g. remix-studio-4bf8a)
 *   env.VAPID_KEY            — secret: P-256 private key (JWK) that signs phone alerts
 *   env.ADMIN_EMAIL          — secret: the administrator's account email
 *
 * All R2 credentials stay server-side — never exposed to the browser.
 * Firebase Auth is used for identity: the browser sends its Firebase ID token
 * in the Authorization header; this Worker verifies it server-side.
 */

/* ── Constants ────────────────────────────────────────────────────────────── */
const MAX_AUDIO_BYTES = 80 * 1024 * 1024; // 80 MB

const ALLOWED_AUDIO_MIME = new Set([
  "audio/mpeg", "audio/mp3", "audio/wav", "audio/x-wav",
  "audio/ogg", "audio/flac", "audio/x-flac",
  "audio/mp4", "audio/x-m4a", "audio/aac", "audio/webm",
]);

const MAX_VIDEO_BYTES = 500 * 1024 * 1024; // 500 MB
const VIDEO_PART_BYTES = 10 * 1024 * 1024; // R2 needs equal parts of at least 5 MB
const VIDEO_TYPES = { mp4: "video/mp4", webm: "video/webm", mov: "video/quicktime" };

/* ── CORS headers ─────────────────────────────────────────────────────────── */
function corsHeaders(origin) {
  const allowed = [
    "https://shattered.pages.dev",
    "https://shattered-pwa.pages.dev",
    "https://legend200711.github.io",
    "http://localhost:5000",
    "http://localhost:8080",
    "http://localhost",
  ];
  const ao = allowed.includes(origin) ? origin : allowed[0];
  return {
    "Access-Control-Allow-Origin":  ao,
    "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Track-Id, X-Owner-Uid, X-Content-Type",
    "Access-Control-Max-Age":       "86400",
  };
}

function cors(response, origin) {
  const r = new Response(response.body, response);
  const h = corsHeaders(origin);
  Object.entries(h).forEach(([k, v]) => r.headers.set(k, v));
  return r;
}

function json(data, status = 200, origin = "") {
  const r = new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", ...corsHeaders(origin) },
  });
  return r;
}

/* ── Firebase ID token verification ──────────────────────────────────────── */
/**
 * Verify a Firebase ID token without the Admin SDK.
 * Uses Firebase's public certificate endpoint to fetch RSA public keys,
 * then validates the JWT signature, expiry, audience, and issuer.
 *
 * Returns the decoded payload (including uid = payload.sub) or throws.
 */
async function verifyFirebaseToken(idToken, projectId) {
  // 1. Decode header + payload (no verification yet)
  const parts = idToken.split(".");
  if (parts.length !== 3) throw new Error("Malformed token");

  function b64url(s) {
    return atob(s.replace(/-/g, "+").replace(/_/g, "/").padEnd(s.length + (4 - s.length % 4) % 4, "="));
  }

  const header  = JSON.parse(b64url(parts[0]));
  const payload = JSON.parse(b64url(parts[1]));

  // 2. Basic claims validation
  const now = Math.floor(Date.now() / 1000);
  if (payload.exp < now)       throw new Error("Token expired");
  if (payload.iat > now + 60)  throw new Error("Token issued in the future");
  if (payload.aud !== projectId) throw new Error("Token audience mismatch");
  if (payload.iss !== `https://securetoken.google.com/${projectId}`) throw new Error("Token issuer mismatch");
  if (!payload.sub)            throw new Error("Token missing subject");

  // 3. Fetch Firebase public signing keys (JWK format — directly importable by Web Crypto)
  // Using the JWKS endpoint instead of the X.509 PEM endpoint because
  // crypto.subtle.importKey("spki") expects a raw SubjectPublicKeyInfo blob,
  // not a full X.509 certificate. The JWKS endpoint returns JWK objects that
  // crypto.subtle.importKey("jwk") can consume directly without any ASN.1 parsing.
  const jwksUrl = "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";
  const jwksResp = await fetch(jwksUrl);
  if (!jwksResp.ok) throw new Error("Could not fetch Firebase public keys");
  const jwks = await jwksResp.json();

  const jwk = (jwks.keys || []).find(k => k.kid === header.kid);
  if (!jwk) throw new Error("Unknown signing key kid: " + header.kid);

  // 4. Import the RSA public key from JWK
  const publicKey = await crypto.subtle.importKey(
    "jwk",
    jwk,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["verify"]
  );

  // 5. Verify signature
  // b64url() already decodes the base64url to raw bytes (as a Latin-1 string via atob).
  // Do NOT call atob() again on the result — that would double-decode the signature bytes
  // and produce garbage, causing crypto.subtle.verify to always return false.
  const signingInput = `${parts[0]}.${parts[1]}`;
  const sigBytes     = Uint8Array.from(b64url(parts[2]), c => c.charCodeAt(0));
  const dataBytes    = new TextEncoder().encode(signingInput);

  const valid = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", publicKey, sigBytes, dataBytes);
  if (!valid) throw new Error("Invalid token signature");

  return payload; // payload.sub is the Firebase UID
}

/* ── Auth middleware ──────────────────────────────────────────────────────── */
async function requireAuth(request, env) {
  const auth = request.headers.get("Authorization") || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : null;
  if (!token) throw Object.assign(new Error("Missing Authorization header"), { status: 401 });

  const projectId = env.FIREBASE_PROJECT_ID;
  if (!projectId) throw Object.assign(new Error("FIREBASE_PROJECT_ID secret not configured"), { status: 500 });

  try {
    const payload = await verifyFirebaseToken(token, projectId);
    return payload; // { sub: uid, email, ... }
  } catch (err) {
    throw Object.assign(new Error("Unauthorized: " + err.message), { status: 401 });
  }
}

/* ── Website ──────────────────────────────────────────────────────────────── */
/**
 * This address shows the same website that GitHub Pages publishes from `main`,
 * so one merge updates both addresses. Needs assets.run_worker_first.
 */
const SITE = "https://legend200711.github.io/SHATTERED";

async function handleSite(request, url) {
  if (request.method !== "GET" && request.method !== "HEAD") return new Response("Method not allowed", { status: 405 });
  let page;
  try {
    page = await fetch(SITE + url.pathname, { method: request.method, cache: "no-store" });
  } catch (err) {
    console.error("Website fetch error:", err);
  }
  // Never pass on an error page as if it were a site file: devices would save it
  if (!page || page.status >= 500) return new Response("The station is briefly off the air. Try again in a minute.", { status: 502 });
  return new Response(page.body, {
    status: page.status,
    headers: { "Content-Type": page.headers.get("Content-Type") || "application/octet-stream", "Cache-Control": "no-cache" },
  });
}

/* ── Station control (administrator) ──────────────────────────────────────── */
/**
 * Moderation state lives in one JSON file in R2:
 *   { approved: { [trackId]: { path, title, artist } }, tracks: { [trackId]: "hidden" | "deleted" }, blocked: { [uid]: name }, released: { [programId]: true } }
 * Nothing airs until it is approved. The approved file and name are copied here
 * because creators can still edit their own database record afterwards.
 * `released` holds the station's own shows that wait for the administrator (needsApproval in programs.js).
 */
const STATION_KEY = "admin/station.json";

async function readStation(env) {
  const object = await env.BUCKET.get(STATION_KEY);
  const saved = object ? await object.json() : {};
  return { station: { tracks: saved.tracks || {}, blocked: saved.blocked || {}, approved: saved.approved || {}, released: saved.released || {} }, etag: object?.etag };
}

/** Apply a change, retrying if another change was saved at the same moment. */
async function updateStation(env, change) {
  for (let i = 0; i < 5; i++) {
    const { station, etag } = await readStation(env);
    change(station);
    const saved = await env.BUCKET.put(STATION_KEY, JSON.stringify(station), {
      httpMetadata: { contentType: "application/json" },
      onlyIf: new Headers(etag ? { "If-Match": `"${etag}"` } : { "If-None-Match": "*" }),
    });
    if (saved) return station;
  }
  throw new Error("The station list is busy. Try again.");
}

/** An approved file can't be swapped for another one. */
async function isApprovedFile(env, key) {
  return Object.values((await readStation(env)).station.approved).some(a => a.path === key);
}

async function isBlocked(env, uid) {
  return Object.hasOwn((await readStation(env)).station.blocked, uid);
}

/** Email accounts can be created with someone else's address, so it must be verified. */
function adminStatus(payload, env) {
  const wanted = (env.ADMIN_EMAIL || "").trim().toLowerCase();
  const match = !!wanted && (payload.email || "").trim().toLowerCase() === wanted;
  return { admin: match && payload.email_verified === true, verifyEmail: match && payload.email_verified !== true };
}

async function handleStation(env, origin) {
  const { station } = await readStation(env);
  const res = json({ removed: Object.keys(station.tracks), blocked: Object.keys(station.blocked), approved: station.approved, released: Object.keys(station.released) }, 200, origin);
  res.headers.set("Cache-Control", "no-cache");
  return res;
}

async function handleAdmin(request, env, origin, action) {
  let caller;
  try {
    caller = await requireAuth(request, env);
  } catch (err) {
    return json({ error: err.message }, err.status || 401, origin);
  }
  const status = adminStatus(caller, env);

  try {
    if (action === "me") {
      if (!status.admin) return json(status, 200, origin);
      let storageBytes = 0, cursor;
      do {
        const page = await env.BUCKET.list({ cursor });
        for (const o of page.objects) storageBytes += o.size;
        cursor = page.truncated ? page.cursor : undefined;
      } while (cursor);
      return json({ ...status, storageBytes, station: (await readStation(env)).station, alerts: { key: alertKey(env), endpoints: await readAlerts(env) } }, 200, origin);
    }

    if (!status.admin) return json({ error: "Only the administrator can do this" }, 403, origin);
    let body;
    try { body = (await request.json()) || {}; } catch (_) { return json({ error: "Invalid request" }, 400, origin); }
    const { id } = body;
    if (typeof id !== "string" || !/^[\w-]{1,128}$/.test(id) || id === "__proto__") return json({ error: "Invalid ID" }, 400, origin);

    if (body.action === "preview") {
      if (!Object.hasOwn(HELD, id) && !(await upcoming()).some(s => s.id === id)) return json({ error: "That show is not locked" }, 400, origin);
      return json({ pass: await previewPass(env, id, Date.now() + PASS_MS) }, 200, origin);
    }

    let station;
    if (body.action === "approve") {
      const resp = await fetch(`https://firestore.googleapis.com/v1/projects/${env.FIREBASE_PROJECT_ID}/databases/(default)/documents/tracks/${encodeURIComponent(id)}`, { headers: { Authorization: request.headers.get("Authorization") } });
      if (!resp.ok) return json({ error: "Could not look up that upload. Try again." }, 502, origin);
      const fields = (await resp.json()).fields || {}, text = k => fields[k]?.stringValue || "";
      const path = text("storagePath");
      if (!ownsKey(path, text("ownerUid")) || !(await env.BUCKET.head(path))) return json({ error: "The file for that upload is missing." }, 400, origin);
      station = await updateStation(env, s => {
        if (s.tracks[id] === "deleted") return;
        delete s.tracks[id];
        s.approved[id] = { path, title: text("title").slice(0, 100), artist: text("artist").slice(0, 80) };
      });
    } else if (body.action === "hide") station = await updateStation(env, s => { s.tracks[id] ||= "hidden"; });
    else if (body.action === "show") station = await updateStation(env, s => { if (s.tracks[id] === "hidden") delete s.tracks[id]; });
    else if (body.action === "release") {
      if (!id.startsWith("station-")) return json({ error: "Only the station's own shows can be released" }, 400, origin);
      station = await updateStation(env, s => { s.released[id] = true; if (s.tracks[id] === "hidden") delete s.tracks[id]; });
    } else if (body.action === "block") {
      if (id === caller.sub) return json({ error: "You can't block yourself" }, 400, origin);
      station = await updateStation(env, s => { s.blocked[id] = String(body.name || "").slice(0, 80); });
    } else if (body.action === "unblock") station = await updateStation(env, s => { delete s.blocked[id]; });
    else if (body.action === "delete") {
      const docUrl = `https://firestore.googleapis.com/v1/projects/${env.FIREBASE_PROJECT_ID}/databases/(default)/documents/tracks/${encodeURIComponent(id)}`;
      const auth = { Authorization: request.headers.get("Authorization") };
      const resp = await fetch(docUrl, { headers: auth });
      if (!resp.ok && resp.status !== 404 && resp.status !== 403) return json({ error: "Could not look up that upload. Try again." }, 502, origin);
      const fields = resp.ok ? (await resp.json()).fields || {} : {};
      const owner = fields.ownerUid?.stringValue || "", path = fields.storagePath?.stringValue || "";
      if (owner && ownsKey(path, owner)) await env.BUCKET.delete(path);
      station = await updateStation(env, s => { s.tracks[id] = "deleted"; delete s.approved[id]; });
      // Database rules only let the owner remove the record; for anyone else's it stays, hidden for good
      if (owner === caller.sub) await fetch(docUrl, { method: "DELETE", headers: auth });
    } else return json({ error: "Unknown action" }, 400, origin);
    return json({ station }, 200, origin);
  } catch (err) {
    console.error("Station control error:", err);
    return json({ error: err.message }, 502, origin);
  }
}

/* ── Phone alerts for the administrator (Web Push) ────────────────────────── */
/**
 * Devices that asked for alerts: { endpoints: [url] } in R2. Messages carry no
 * content (sw.js holds the wording), so they need signing but not encryption.
 */
const ALERTS_KEY = "admin/alerts.json";
const b64u = data => btoa(String.fromCharCode(...new Uint8Array(data))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

async function readAlerts(env) {
  const object = await env.BUCKET.get(ALERTS_KEY);
  return object ? (await object.json()).endpoints || [] : [];
}
const saveAlerts = (env, endpoints) => env.BUCKET.put(ALERTS_KEY, JSON.stringify({ endpoints }), { httpMetadata: { contentType: "application/json" } });

/** The public half of the signing key, in the form browsers expect. */
function alertKey(env) {
  if (!env.VAPID_KEY) return null;
  const { x, y } = JSON.parse(env.VAPID_KEY);
  const raw = s => atob(s.replace(/-/g, "+").replace(/_/g, "/"));
  return b64u(Uint8Array.from("\x04" + raw(x) + raw(y), c => c.charCodeAt(0)));
}

/** Alert every registered device. Returns how many push services accepted it. */
async function sendAlerts(env) {
  const endpoints = env.VAPID_KEY ? await readAlerts(env) : [];
  if (!endpoints.length) return 0;
  const { kty, crv, x, y, d } = JSON.parse(env.VAPID_KEY);
  const key = await crypto.subtle.importKey("jwk", { kty, crv, x, y, d }, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const text = o => b64u(new TextEncoder().encode(JSON.stringify(o)));
  const gone = [];
  let sent = 0;
  await Promise.all(endpoints.map(async endpoint => {
    try {
      const unsigned = `${text({ typ: "JWT", alg: "ES256" })}.${text({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: SITE })}`;
      const signature = b64u(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, new TextEncoder().encode(unsigned)));
      const resp = await fetch(endpoint, { method: "POST", headers: { TTL: "259200", Urgency: "high", Authorization: `vapid t=${unsigned}.${signature}, k=${alertKey(env)}` } });
      if (resp.ok) sent++;
      else if (resp.status === 404 || resp.status === 410) gone.push(endpoint);
      else console.error("Alert refused:", resp.status, (await resp.text()).slice(0, 200));
    } catch (err) {
      console.error("Alert error:", err);
    }
  }));
  if (gone.length) await saveAlerts(env, (await readAlerts(env)).filter(e => !gone.includes(e)));
  return sent;
}

/** Tell the administrator about a finished upload, without delaying or failing it. */
function alertSubmission(env, ctx, uploader) {
  if (!adminStatus(uploader, env).admin) ctx.waitUntil(sendAlerts(env).catch(err => console.error("Alert error:", err)));
}

async function handleAlerts(request, env, origin) {
  let caller;
  try {
    caller = await requireAuth(request, env);
  } catch (err) {
    return json({ error: err.message }, err.status || 401, origin);
  }
  if (!adminStatus(caller, env).admin) return json({ error: "Only the administrator can do this" }, 403, origin);
  try {
    const { action, endpoint } = (await request.json()) || {};
    if (action === "test") return json({ sent: await sendAlerts(env) }, 200, origin);
    if (typeof endpoint !== "string" || endpoint.length > 2000 || !endpoint.startsWith("https://")) return json({ error: "Invalid device" }, 400, origin);
    const others = (await readAlerts(env)).filter(e => e !== endpoint);
    const endpoints = action === "on" ? [...others, endpoint].slice(-20) : others;
    await saveAlerts(env, endpoints);
    return json({ endpoints }, 200, origin);
  } catch (err) {
    console.error("Alerts error:", err);
    return json({ error: "Alerts could not be changed. Try again." }, 502, origin);
  }
}

/* ── Feedback chat ────────────────────────────────────────────────────────── */
/**
 * One JSON file in R2: { messages: [{ id, uid, name, station, show, text, at }] }, oldest first.
 * A message is gone 5 days after it was written: it is never sent out after that, and
 * it is erased from storage the next time anyone opens the site (sweepChat). Children use this site, so
 * messages can't hold links, email addresses or phone numbers.
 */
const CHAT_KEY = "admin/chat.json";
const CHAT_MS = 5 * 24 * 60 * 60 * 1000;
const CHAT_MAX = 500, CHAT_TEXT = 500, CHAT_WAIT = 10 * 1000, CHAT_DAY = 40;
const PRIVATE_INFO = /https?:|www\.|\S@\S+\.\S|\b[\w-]+\.(com|net|org|io|gg|tv|dev|xyz)\b|(\d[\s().-]*){7,}/i;

async function readChat(env) {
  const object = await env.BUCKET.get(CHAT_KEY);
  const saved = object ? (await object.json()).messages || [] : [];
  const messages = saved.filter(m => m.at > Date.now() - CHAT_MS);
  return { messages, etag: object?.etag, expired: saved.length - messages.length };
}

/** `change` gets the messages and returns the new list. Retries if someone else wrote at the same moment. */
async function updateChat(env, change) {
  for (let i = 0; i < 6; i++) {
    if (i) await new Promise(r => setTimeout(r, 150 * i + Math.random() * 200));
    const { messages, etag } = await readChat(env);
    const next = change(messages).slice(-CHAT_MAX);
    const saved = await env.BUCKET.put(CHAT_KEY, JSON.stringify({ messages: next }), {
      httpMetadata: { contentType: "application/json" },
      onlyIf: new Headers(etag ? { "If-Match": `"${etag}"` } : { "If-None-Match": "*" }),
    });
    if (saved) return next;
  }
  throw Object.assign(new Error("The chat is busy. Try again."), { status: 503 });
}

async function handleChat(request, env, origin, method, id) {
  const fail = (message, status) => { throw Object.assign(new Error(message), { status }); };
  try {
    const caller = method !== "GET" || request.headers.get("Authorization") ? await requireAuth(request, env) : null;
    const isAdmin = !!caller && adminStatus(caller, env).admin;
    const { blocked } = (await readStation(env)).station;
    let messages;
    if (method === "GET") ({ messages } = await readChat(env));
    else if (method === "DELETE") {
      messages = await updateChat(env, list => {
        const m = list.find(x => x.id === id);
        if (m && !isAdmin && m.uid !== caller.sub) fail("You can only delete your own messages.", 403);
        return list.filter(x => x !== m);
      });
    } else {
      if (Object.hasOwn(blocked, caller.sub)) fail("Chat is turned off for this account.", 403);
      let body;
      try { body = (await request.json()) || {}; } catch (_) { fail("Invalid request", 400); }
      const clean = (v, max) => (typeof v === "string" ? v : "").replace(/[\u0000-\u0009\u000b-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, "").replace(/\n{3,}/g, "\n\n").trim().slice(0, max);
      if (typeof body.text === "string" && body.text.trim().length > CHAT_TEXT) fail(`Keep it under ${CHAT_TEXT} letters.`, 400);
      const text = clean(body.text, CHAT_TEXT), name = clean(caller.name, 60);
      if (!text) fail("Write something first.", 400);
      if (!isAdmin && PRIVATE_INFO.test(text)) fail("To keep everyone safe, messages can't have links, email addresses or phone numbers.", 400);
      messages = await updateChat(env, list => {
        const mine = list.filter(m => m.uid === caller.sub), now = Date.now();
        if (!isAdmin && mine.some(m => m.at > now - CHAT_WAIT)) fail("Wait a few seconds before you send another one.", 429);
        if (!isAdmin && mine.filter(m => m.at > now - 86400000).length >= CHAT_DAY) fail("That's a lot of messages for one day. Come back tomorrow!", 429);
        return [...list, { id: crypto.randomUUID(), uid: caller.sub, name: name && !PRIVATE_INFO.test(name) ? name : "Viewer", station: isAdmin, show: clean(body.show, 60), text, at: now }];
      });
    }
    // Account IDs go only to the administrator, who needs them to block someone
    const out = messages.filter(m => !Object.hasOwn(blocked, m.uid)).map(({ uid, ...m }) => ({ ...m, mine: uid === caller?.sub, ...(isAdmin ? { uid } : {}) }));
    return noStore(json({ messages: out, now: Date.now() }, 200, origin));
  } catch (err) {
    if (!err.status) console.error("Chat error:", err);
    return noStore(json({ error: err.status ? err.message : "The chat is not working right now. Try again." }, err.status || 502, origin));
  }
}

/** Erase what is older than 5 days. Runs whenever someone opens the site, not only the chat. */
async function sweepChat(env) {
  if ((await readChat(env)).expired) await updateChat(env, list => list);
}

/* ── R2 key helpers ───────────────────────────────────────────────────────── */
function audioKey(ownerUid, trackId, ext) {
  return `audio/${ownerUid}/${trackId}.${ext}`;
}

/* ── POST /api/upload ─────────────────────────────────────────────────────── */
async function handleUpload(request, env, origin, ctx) {
  // 1. Auth
  let payload;
  try {
    payload = await requireAuth(request, env);
  } catch (err) {
    return json({ error: err.message }, err.status || 401, origin);
  }
  const ownerUid = payload.sub;

  if (await isBlocked(env, ownerUid)) return json({ error: "Uploads are turned off for this account." }, 403, origin);

  // 2. Parse multipart form
  let formData;
  try {
    formData = await request.formData();
  } catch (_) {
    return json({ error: "Invalid multipart body" }, 400, origin);
  }

  const file    = formData.get("audio");
  const trackId = formData.get("trackId");

  if (!file || typeof file === "string") {
    return json({ error: "No audio file in upload" }, 400, origin);
  }
  if (!trackId) {
    return json({ error: "Missing trackId field" }, 400, origin);
  }

  // 3. Validate
  if (file.size > MAX_AUDIO_BYTES) {
    const mb = (file.size / 1024 / 1024).toFixed(1);
    return json({ error: `File is ${mb} MB — maximum is 80 MB.` }, 413, origin);
  }

  const contentType = file.type || "audio/mpeg";
  // Normalise: strip parameters like "; codecs=..."
  const mimeBase = contentType.split(";")[0].trim().toLowerCase();
  if (!ALLOWED_AUDIO_MIME.has(mimeBase)) {
    return json({ error: `File type "${mimeBase}" is not supported. Use MP3, WAV, OGG, FLAC, or M4A.` }, 415, origin);
  }

  // 4. Derive storage key
  const ext = (file.name || "track").split(".").pop().toLowerCase() || "mp3";
  const key = audioKey(ownerUid, trackId, ext);
  if (await isApprovedFile(env, key)) return json({ error: "That upload is already on the station." }, 409, origin);

  // 5. Upload to R2
  try {
    const arrayBuffer = await file.arrayBuffer();
    await env.BUCKET.put(key, arrayBuffer, {
      httpMetadata: { contentType: mimeBase },
      customMetadata: {
        ownerUid,
        trackId,
        originalName: file.name || "",
      },
    });
  } catch (err) {
    console.error("R2 put error:", err);
    return json({ error: "Storage error: " + err.message }, 502, origin);
  }

  // 6. Build public URL
  // If BUCKET_PUBLIC_DOMAIN is set (e.g. pub-xxx.r2.dev or custom domain),
  // construct a direct URL. Otherwise use the /api/media/ proxy.
  let url;
  if (env.BUCKET_PUBLIC_DOMAIN) {
    url = `https://${env.BUCKET_PUBLIC_DOMAIN}/${key}`;
  } else {
    // Fallback: serve via this Worker's own /api/media/ endpoint
    const workerBase = new URL(request.url).origin;
    url = `${workerBase}/api/media/${encodeURIComponent(key)}`;
  }

  alertSubmission(env, ctx, payload);
  return json({ url, storagePath: key }, 200, origin);
}

/* ── /api/video/* — chunked video upload ─────────────────────────────────── */
/**
 * Videos are too large for one request, so the browser sends equal chunks into
 * an R2 multipart upload. The storage key is always rebuilt from the verified
 * token's UID, so a caller can only ever touch their own files. Uploads that
 * are never finished are discarded by R2 after 7 days.
 */
async function handleVideo(request, env, origin, action, url, ctx) {
  let uploader;
  try {
    uploader = await requireAuth(request, env);
  } catch (err) {
    return json({ error: err.message }, err.status || 401, origin);
  }

  const ownerUid = uploader.sub;
  let body = {};
  if (action === "part") {
    body = Object.fromEntries(url.searchParams);
  } else {
    try { body = (await request.json()) || {}; } catch (_) { return json({ error: "Invalid request" }, 400, origin); }
  }
  const { trackId, ext, uploadId } = body;
  if (!/^[\w-]{6,64}$/.test(trackId || "")) return json({ error: "Invalid track ID" }, 400, origin);
  if (!Object.hasOwn(VIDEO_TYPES, ext || "")) return json({ error: "Video type not supported. Use MP4, WebM or MOV." }, 415, origin);
  const key = `video/${ownerUid}/${trackId}.${ext}`;

  try {
    if ((action === "start" || action === "finish") && await isApprovedFile(env, key)) return json({ error: "That upload is already on the station." }, 409, origin);
    if (action === "start") {
      const size = Number(body.size);
      if (!(size > 0)) return json({ error: "Missing file size" }, 400, origin);
      if (await isBlocked(env, ownerUid)) return json({ error: "Uploads are turned off for this account." }, 403, origin);
      if (size > MAX_VIDEO_BYTES) return json({ error: "Video is too large. Maximum is 500 MB." }, 413, origin);
      const up = await env.BUCKET.createMultipartUpload(key, {
        httpMetadata: { contentType: VIDEO_TYPES[ext] },
        customMetadata: { ownerUid, trackId },
      });
      return json({ uploadId: up.uploadId, partSize: VIDEO_PART_BYTES }, 200, origin);
    }

    if (!uploadId) return json({ error: "Missing upload ID" }, 400, origin);
    const up = env.BUCKET.resumeMultipartUpload(key, uploadId);

    if (action === "part") {
      const n = Number(body.n), length = Number(request.headers.get("Content-Length"));
      if (!Number.isInteger(n) || n < 1 || n > Math.ceil(MAX_VIDEO_BYTES / VIDEO_PART_BYTES)) return json({ error: "Invalid chunk number" }, 400, origin);
      if (!(length > 0) || length > VIDEO_PART_BYTES) return json({ error: "Invalid chunk size" }, 413, origin);
      const part = await up.uploadPart(n, request.body);
      return json({ partNumber: part.partNumber, etag: part.etag }, 200, origin);
    }
    if (action === "finish") {
      if (!Array.isArray(body.parts) || !body.parts.length) return json({ error: "Missing chunks" }, 400, origin);
      await up.complete(body.parts.map(p => ({ partNumber: Number(p.partNumber), etag: String(p.etag) })));
      alertSubmission(env, ctx, uploader);
      const base = env.BUCKET_PUBLIC_DOMAIN ? `https://${env.BUCKET_PUBLIC_DOMAIN}/${key}` : `${url.origin}/api/media/${encodeURIComponent(key)}`;
      return json({ url: base, storagePath: key }, 200, origin);
    }
    if (action === "abort") {
      await up.abort();
      return json({ aborted: true }, 200, origin);
    }
    return json({ error: "Not found" }, 404, origin);
  } catch (err) {
    console.error(`Video ${action} error:`, err);
    return json({ error: "Storage error: " + err.message }, 502, origin);
  }
}

/** True when a stored file belongs to this user (audio/{uid}/… or video/{uid}/…). */
function ownsKey(key, uid) {
  return key.startsWith(`audio/${uid}/`) || key.startsWith(`video/${uid}/`);
}

/* ── DELETE /api/track/:trackId ────────────────────────────────────────────── */
/**
 * Full track deletion: verifies auth, looks up the track in Firestore to
 * confirm ownership, deletes the R2 audio object, then deletes the Firestore
 * document. Ownership is established from the server-stored ownerUid — the
 * client never supplies the UID used for the ownership check.
 *
 * On partial failure the remaining step is still attempted so the caller can
 * retry. A 207 partial-success response is returned if only one step failed.
 */
async function handleDeleteTrack(request, env, origin, trackId) {
  // 1. Auth — derive caller UID from verified token
  let payload;
  try {
    payload = await requireAuth(request, env);
  } catch (err) {
    return json({ error: err.message }, err.status || 401, origin);
  }
  const callerUid = payload.sub;

  // Validate trackId — must be non-empty, no slashes
  if (!trackId || /[\/\x00]/.test(trackId)) {
    return json({ error: "Invalid track ID" }, 400, origin);
  }

  const projectId = env.FIREBASE_PROJECT_ID;
  if (!projectId) {
    return json({ error: "FIREBASE_PROJECT_ID not configured" }, 500, origin);
  }

  // 2. Fetch the track document from Firestore via REST (no Admin SDK needed)
  //    This is the only source of truth for ownership — we never trust a UID
  //    supplied by the client.
  const fsBase = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents`;

  // We need an access token for Firestore. Re-use the verified Firebase ID token
  // as a bearer credential for the Firestore REST API (it works for user-owned docs).
  const authHeader = request.headers.get("Authorization") || "";
  const idToken    = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;

  let trackDoc;
  try {
    const resp = await fetch(`${fsBase}/tracks/${encodeURIComponent(trackId)}`, {
      headers: { Authorization: `Bearer ${idToken}` },
    });
    if (resp.status === 404) {
      return json({ error: "Track not found" }, 404, origin);
    }
    // Firestore returns 403 when a document does not exist AND the security rule
    // denies unauthenticated/unowned reads (non-published doc with no data →
    // rule evaluation sees no resource.data and denies). Treat this as 404
    // because the caller is already authenticated; if the doc existed and was
    // owned by the caller they would have read access.
    if (resp.status === 403) {
      return json({ error: "Track not found" }, 404, origin);
    }
    if (!resp.ok) {
      const body = await resp.text();
      return json({ error: `Firestore read error (${resp.status}): ${body.slice(0, 200)}` }, 502, origin);
    }
    trackDoc = await resp.json();
  } catch (err) {
    return json({ error: "Could not reach Firestore: " + err.message }, 502, origin);
  }

  // 3. Ownership check — compare server-stored ownerUid with verified caller UID
  const storedOwnerUid = trackDoc.fields?.ownerUid?.stringValue || "";
  if (!storedOwnerUid || storedOwnerUid !== callerUid) {
    return json({ error: "Forbidden: you do not own this track" }, 403, origin);
  }

  // 4. Delete R2 audio object
  const storagePath = trackDoc.fields?.storagePath?.stringValue || "";
  let r2Deleted   = false;
  let r2Error     = null;

  if (storagePath && !ownsKey(storagePath, callerUid)) {
    // storagePath is written by the client, so never delete outside the caller's folder
    r2Error = "File is not in your storage folder";
  } else if (storagePath) {
    try {
      await env.BUCKET.delete(storagePath);
      r2Deleted = true;
    } catch (err) {
      r2Error = err.message;
      console.error("R2 delete error for", storagePath, err);
    }
  } else {
    // No storagePath recorded — nothing to delete from R2, treat as ok
    r2Deleted = true;
  }

  // 5. Delete Firestore document
  let fsDeleted = false;
  let fsError   = null;

  try {
    const delResp = await fetch(`${fsBase}/tracks/${encodeURIComponent(trackId)}`, {
      method:  "DELETE",
      headers: { Authorization: `Bearer ${idToken}` },
    });
    if (delResp.ok) {
      fsDeleted = true;
    } else {
      const body = await delResp.text();
      fsError = `Firestore delete (${delResp.status}): ${body.slice(0, 200)}`;
    }
  } catch (err) {
    fsError = err.message;
    console.error("Firestore delete error for track", trackId, err);
  }

  // 6. Also remove from local IndexedDB is client-side only — nothing to do here.
  //    The Firestore listener in the frontend will fire automatically once the
  //    document is deleted, removing the track from the live feed.

  if (r2Deleted && fsDeleted) {
    return json({ deleted: true, trackId }, 200, origin);
  }

  // Partial failure: report what succeeded and what didn't
  return json({
    deleted:    false,
    partial:    true,
    trackId,
    r2Deleted,
    fsDeleted,
    r2Error,
    fsError,
  }, 207, origin);
}

/* ── DELETE /api/media/:key ───────────────────────────────────────────────── */
async function handleDelete(request, env, origin, key) {
  // Auth
  let payload;
  try {
    payload = await requireAuth(request, env);
  } catch (err) {
    return json({ error: err.message }, err.status || 401, origin);
  }

  // Ownership check: the file must be in the caller's own folder
  const ownerUid = payload.sub;
  if (!ownsKey(key, ownerUid)) {
    return json({ error: "Forbidden: you do not own this file" }, 403, origin);
  }

  try {
    await env.BUCKET.delete(key);
    return json({ deleted: true }, 200, origin);
  } catch (err) {
    return json({ error: "Delete error: " + err.message }, 502, origin);
  }
}

/* ── Shows that wait for the administrator ────────────────────────────────── */
/**
 * The file of a show with needsApproval in programs.js is locked until it is released:
 * { [programId]: file name in video/programs/ }. Add new ones here too.
 * A show with a releaseAt is locked by itself until that time; the times come from the published programs.js.
 * "Watch it first" and the administrator's VHS and DVD pages ask for a pass that opens one for four hours.
 */
const HELD = { "station-lost-in-san-antonio": "lost-in-san-antonio" };
const PASS_MS = 4 * 60 * 60 * 1000;

const heldShow = key => Object.keys(HELD).find(id => new RegExp(`^video/programs/${HELD[id]}(-\\d+)?\\.mp4$`).test(key));

/** Shows with a release time still ahead: { [programId]: file name }. */
let schedule = { at: 0, shows: [] };
async function upcoming() {
  if (Date.now() - schedule.at > 60 * 1000) {
    try {
      const res = await fetch(`${SITE}/programs.js`, { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const shows = [...(await res.text()).matchAll(/\{ id: "([\w-]+)"[^\n]*?releaseAt: "([^"]+)"[^\n]*?episode\("([\w-]+)"\)/g)].map(([, id, time, name]) => ({ id, name, time: Date.parse(time) }));
      schedule = { at: Date.now(), shows };
    } catch (err) {
      console.error("Release times:", err);      // keep the last ones; shows that are out must go on playing
      schedule.at = Date.now() - 45 * 1000;
    }
  }
  // Five minutes early, for viewers whose clock runs ahead
  return schedule.shows.filter(s => s.time > Date.now() + 5 * 60 * 1000);
}

async function previewPass(env, id, expires) {
  if (!env.VAPID_KEY) throw new Error("Previews are not set up");
  const text = s => new TextEncoder().encode(s);
  const secret = await crypto.subtle.importKey("raw", text(env.VAPID_KEY), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mark = new Uint8Array(await crypto.subtle.sign("HMAC", secret, text(`preview:${id}:${expires}`)));
  return `${expires}.${[...mark].map(b => b.toString(16).padStart(2, "0")).join("")}`;
}

function noStore(res) {
  res.headers.set("Cache-Control", "no-store");
  return res;
}

async function passFits(env, id, pass) {
  const expires = Number((pass || "").split(".")[0]);
  return expires > Date.now() && pass === await previewPass(env, id, expires);
}

/* ── GET /api/media/:key ─────────────────────────────────────────────────── */
/**
 * Proxy audio from R2 with full HTTP Range support so browsers can seek.
 * All files in the bucket are considered public once they are published —
 * the Worker serves them without auth, matching the "public listening"
 * requirement. Unpublished tracks should not have their key advertised in
 * the frontend at all (Firestore only returns published track URLs).
 *
 * R2's env.BUCKET.get(key, { range }) requires either an R2Range object
 * { offset, length } or a Headers object. Passing the raw "Range: bytes=…"
 * string throws internally and produces a 502. We pass request.headers
 * directly so the R2 runtime parses the Range header itself.
 */
async function handleMedia(request, env, origin, key, pass) {
  // Only songs and videos are public; the station file is not
  if (!/^(audio|video)\//.test(key)) return json({ error: "Not found" }, 404, origin);

  const held = heldShow(key);
  let locked = false;
  const soon = !held && key.startsWith("video/programs/") && (await upcoming()).find(s => key === `video/programs/${s.name}.mp4`);
  if (soon) {
    locked = true;
    if (!await passFits(env, soon.id, pass)) return noStore(json({ error: "This show is not out yet." }, 403, origin));
  }
  if (held) {
    try {
      locked = !(await readStation(env)).station.released[held];
      if (locked && !await passFits(env, held, pass)) return noStore(json({ error: "This show is not out yet." }, 403, origin));
    } catch (err) {
      console.error("Lock check error:", err);
      return noStore(json({ error: "This show can't be opened right now." }, 502, origin));
    }
  }

  const rangeHeader = request.headers.get("Range");

  let object;
  try {
    if (rangeHeader) {
      // Pass the full Headers object — R2 parses the Range header itself.
      // Do NOT pass the raw string; that throws an internal R2 error.
      object = await env.BUCKET.get(key, { range: request.headers });
    } else {
      object = await env.BUCKET.get(key);
    }
  } catch (err) {
    console.error("R2 get error for key", key, err);
    return json({ error: "Storage error: " + err.message }, 502, origin);
  }

  if (!object) {
    return json({ error: "Not found" }, 404, origin);
  }

  // Determine status and Content-Range.
  // When we pass request.headers to R2 and no Range header was present,
  // R2 may still populate object.range with the full range. We only
  // send 206 + Content-Range when the client actually sent a Range header.
  const clientWantsRange = !!rangeHeader;
  const responded206 = clientWantsRange && !!object.range;
  const status = responded206 ? 206 : 200;

  const headers = new Headers({
    "Content-Type":  object.httpMetadata?.contentType || "audio/mpeg",
    "Accept-Ranges": "bytes",
    "Cache-Control": locked ? "no-store" : "public, max-age=31536000, immutable",
    ...corsHeaders(origin),
  });

  if (responded206) {
    const { offset, length } = object.range;
    const total = object.size;
    headers.set("Content-Range", `bytes ${offset}-${offset + length - 1}/${total}`);
    headers.set("Content-Length", String(length));
  } else {
    headers.set("Content-Length", String(object.size));
  }

  return new Response(object.body, { status, headers });
}

/* ── PUT /api/program/:name (station-made episodes) ─────────────────────── */
/**
 * Stores an episode as video/programs/<name>.mp4. It needs a one-time ticket,
 * admin/program-ticket.json, which only someone with access to the Cloudflare
 * account can write: { token (SHA-256), name, size, sha256, expires (ms) }.
 * A ticket fits one exact file, and an existing episode is never replaced.
 *
 * A film too big for one request goes up in pieces <name>-1, <name>-2, … (all the
 * same size except the last). A ticket with `join: <number of pieces>` and an empty
 * request then puts them together and removes the pieces; `size` is the whole film's.
 */
async function joinProgram(env, ticket, key) {
  const piece = i => `video/programs/${ticket.name}-${i}.mp4`, keys = Array.from({ length: ticket.join }, (_, i) => piece(i + 1));
  const heads = await Promise.all(keys.map(k => env.BUCKET.head(k)));
  if (heads.some(h => !h) || heads.reduce((n, h) => n + h.size, 0) !== ticket.size) throw new Error("The pieces are missing or not the size on the ticket.");
  const up = await env.BUCKET.createMultipartUpload(key, { httpMetadata: { contentType: "video/mp4" } });
  try {
    const parts = [];
    for (let i = 0; i < keys.length; i++) parts.push(await up.uploadPart(i + 1, (await env.BUCKET.get(keys[i])).body));
    await up.complete(parts);
  } catch (err) {
    await up.abort().catch(() => {});
    throw err;
  }
  await env.BUCKET.delete(keys);
}

async function handleProgram(request, env, name) {
  const say = (data, status) => Response.json(data, { status });
  const spot = "admin/program-ticket.json", saved = await env.BUCKET.get(spot), ticket = saved ? await saved.json() : null;
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(request.headers.get("X-Ticket") || "")));
  const token = [...digest].map(b => b.toString(16).padStart(2, "0")).join("");
  if (!ticket || token !== ticket.token || name !== ticket.name || !(Date.now() < ticket.expires)) return say({ error: "No valid ticket for this file." }, 403);
  const pieces = Number.isInteger(ticket.join) && ticket.join > 1 && ticket.join <= 20;
  if (!pieces && Number(request.headers.get("Content-Length")) !== ticket.size) return say({ error: "The file is not the size on the ticket." }, 400);
  const key = `video/programs/${name}.mp4`;
  if (await env.BUCKET.head(key)) return say({ error: "That episode is already stored." }, 409);
  try {
    if (pieces) await joinProgram(env, ticket, key);
    else await env.BUCKET.put(key, request.body, { sha256: ticket.sha256, httpMetadata: { contentType: "video/mp4" } });
  } catch (err) {
    return say({ error: "Storage error: " + err.message }, 502);
  }
  await env.BUCKET.delete(spot);
  return say({ stored: key }, 200);
}

/* ── Main fetch handler ───────────────────────────────────────────────────── */
export default {
  async fetch(request, env, ctx) {
    const url    = new URL(request.url);
    const path   = url.pathname;
    const origin = request.headers.get("Origin") || "";
    const method = request.method.toUpperCase();

    // Preflight
    if (method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }

    // API routes
    if (path === "/api/upload" && method === "POST") {
      return handleUpload(request, env, origin, ctx);
    }

    const video = /^\/api\/video\/(start|part|finish|abort)$/.exec(path);
    if (video && method === (video[1] === "part" ? "PUT" : "POST")) {
      return handleVideo(request, env, origin, video[1], url, ctx);
    }

    if (path === "/api/station" && method === "GET") {
      ctx.waitUntil(sweepChat(env).catch(err => console.error("Chat sweep error:", err)));
      return handleStation(env, origin);
    }
    if (path === "/api/admin/me" && method === "GET") return handleAdmin(request, env, origin, "me");
    if (path === "/api/admin/alerts" && method === "POST") return handleAlerts(request, env, origin);
    if (path === "/api/admin/action" && method === "POST") return handleAdmin(request, env, origin, "action");

    if (path === "/api/chat" && (method === "GET" || method === "POST")) return handleChat(request, env, origin, method);
    const message = /^\/api\/chat\/([\w-]{1,64})$/.exec(path);
    if (message && method === "DELETE") return handleChat(request, env, origin, method, message[1]);

    const program = /^\/api\/program\/([a-z0-9-]{1,80})$/.exec(path);
    if (program && method === "PUT") return handleProgram(request, env, program[1]);

    // Full track delete (R2 + Firestore): DELETE /api/track/:trackId
    if (path.startsWith("/api/track/") && method === "DELETE") {
      const trackId = decodeURIComponent(path.slice("/api/track/".length));
      return handleDeleteTrack(request, env, origin, trackId);
    }

    if (path.startsWith("/api/media/") && method === "DELETE") {
      const key = decodeURIComponent(path.slice("/api/media/".length));
      return handleDelete(request, env, origin, key);
    }

    if (path.startsWith("/api/media/") && method === "GET") {
      const key = decodeURIComponent(path.slice("/api/media/".length));
      return handleMedia(request, env, origin, key, url.searchParams.get("pass"));
    }

    // Static assets (Cloudflare Pages / Worker Assets)
    return handleSite(request, url);
  },
};
