/**
 * storage-service.js — R2 audio uploads via the SHATTERED Cloudflare Worker
 *
 * Replaces Firebase Storage. Audio files are uploaded to the Cloudflare Worker
 * at /api/upload, which stores them in an R2 bucket server-side.
 *
 * The browser never touches R2 credentials. Authentication uses the Firebase
 * ID token sent in the Authorization header — the Worker verifies it.
 *
 * Progress is reported via XMLHttpRequest upload.onprogress so the progress
 * bar reflects real transferred bytes, not a simulation.
 */

import { getShatteredAuth } from "./auth-guard.js";
import { workerConfig }     from "./worker-config.js";

/* ── Constants ───────────────────────────────────────────────────────────── */
const MAX_AUDIO_BYTES = 80 * 1024 * 1024; // 80 MB

const ALLOWED_AUDIO_MIME = new Set([
  "audio/mpeg", "audio/mp3", "audio/wav", "audio/x-wav",
  "audio/ogg", "audio/flac", "audio/x-flac",
  "audio/mp4", "audio/x-m4a", "audio/aac", "audio/webm",
]);

const EXT_MIME = {
  mp3:  "audio/mpeg",
  wav:  "audio/wav",
  ogg:  "audio/ogg",
  flac: "audio/flac",
  m4a:  "audio/mp4",
  aac:  "audio/aac",
  webm: "audio/webm",
};

/* ── Validation ──────────────────────────────────────────────────────────── */
export function validateAudioFile(file) {
  if (!file || !file.size) return "Please choose an audio file.";
  if (file.size > MAX_AUDIO_BYTES) {
    const mb = (file.size / 1024 / 1024).toFixed(1);
    return `File is ${mb} MB — maximum is 80 MB. Compress or export at a lower bitrate.`;
  }
  const mime = resolveContentType(file);
  if (!ALLOWED_AUDIO_MIME.has(mime)) {
    return `File type "${file.type || file.name.split(".").pop()}" is not supported. Use MP3, WAV, OGG, FLAC, or M4A.`;
  }
  return null; // valid
}

export function resolveContentType(file) {
  if (file.type && ALLOWED_AUDIO_MIME.has(file.type)) return file.type;
  const ext = (file.name || "").split(".").pop().toLowerCase();
  return EXT_MIME[ext] || file.type || "audio/mpeg";
}

/* ── Video ───────────────────────────────────────────────────────────────── */
const MAX_VIDEO_BYTES = 500 * 1024 * 1024; // 500 MB — keep in step with worker.js
const VIDEO_EXT = { "video/mp4": "mp4", "video/webm": "webm", "video/quicktime": "mov" };

const extOf = file => (file?.name || "").split(".").pop().toLowerCase();

export function isVideoFile(file) {
  if (!file) return false;
  if (file.type) return file.type.startsWith("video/");
  return ["mp4", "mov", "webm"].includes(extOf(file));
}

function videoExt(file) {
  return VIDEO_EXT[file.type] || (["mp4", "mov", "webm"].includes(extOf(file)) ? extOf(file) : null);
}

export function validateVideoFile(file) {
  if (!file || !file.size) return "Please choose a video file.";
  if (!videoExt(file)) return "That video type is not supported. Use MP4, WebM or MOV.";
  if (file.size > MAX_VIDEO_BYTES) {
    return `Video is ${(file.size / 1024 / 1024).toFixed(0)} MB — maximum is 500 MB. Export it at a lower quality and try again.`;
  }
  return null;
}

/* ── Human-readable error translation ───────────────────────────────────── */
export function translateStorageError(err) {
  const code = err?.code || "";
  const status = err?.status || 0;
  if (status === 401 || code === "unauthorized") {
    return "Permission denied. Make sure you are signed in and try again.";
  }
  if (status === 413 || code === "too-large") {
    return err.message || "File is too large. Maximum is 80 MB.";
  }
  if (status === 415 || code === "unsupported-type") {
    return err.message || "File type not supported. Use MP3, WAV, OGG, FLAC, or M4A.";
  }
  if (code === "video-not-enabled") {
    return "Video uploads are not switched on yet. The upload server needs its update deployed.";
  }
  if (code === "upload-cancelled") {
    return "Upload was cancelled.";
  }
  if (code === "upload-stalled") {
    return "Upload stalled — no progress for 30 seconds. Check your connection and try again.";
  }
  if (code === "network-error") {
    return "Network error during upload. Check your internet connection and try again.";
  }
  if (code === "worker-not-configured") {
    return "Upload API is not configured. See SETUP.md to deploy the Cloudflare Worker.";
  }
  return err.message || "Upload error. Please try again.";
}

/* ── Station control ─────────────────────────────────────────────────────── */
async function stationCall(path, { method = "GET", body, token } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body) headers["Content-Type"] = "application/json";
  const resp = await fetch(`${workerConfig.workerBaseUrl}/api/${path}`, { method, headers, body: body && JSON.stringify(body) });
  const data = await resp.json().catch(() => null);
  if (!resp.ok || !data) throw new Error(data?.error || `Server error (HTTP ${resp.status})`);
  return data;
}
/** Address of a stored song or video. */
export const mediaUrl = path => `${workerConfig.workerBaseUrl}/api/media/${encodeURIComponent(path)}`;
/** Public list of uploads and creators the administrator took off the air. */
export const fetchStation = () => stationCall("station");
/** Ask the server whether the signed-in user is the administrator. */
export const fetchAdmin = async (freshLogin = false) => stationCall("admin/me", { token: await getIdToken(freshLogin) });
export const adminAction = async (action, id, name) => stationCall("admin/action", { method: "POST", token: await getIdToken(), body: { action, id, name } });

/** Turn phone alerts on or off for one device, or send a test. */
export const adminAlerts = async (action, endpoint) => stationCall("admin/alerts", { method: "POST", token: await getIdToken(), body: { action, endpoint } });

/** The feedback chat. Reading is open to everyone; writing needs an account. */
export const fetchChat = async signedIn => stationCall("chat", signedIn ? { token: await getIdToken() } : {});
export const sendChat = async (text, show) => stationCall("chat", { method: "POST", token: await getIdToken(), body: { text, show } });
export const deleteChat = async id => stationCall(`chat/${encodeURIComponent(id)}`, { method: "DELETE", token: await getIdToken() });

/* ── Get Firebase ID token ───────────────────────────────────────────────── */
async function getIdToken(fresh = false) {
  const { auth } = await getShatteredAuth();
  if (!auth?.currentUser) {
    const err = new Error("Not signed in");
    err.code = "unauthorized";
    throw err;
  }
  // getIdToken(true) forces a refresh if the token is near expiry
  return auth.currentUser.getIdToken(fresh);
}

/* ── Upload audio file ───────────────────────────────────────────────────── */
/**
 * Upload an audio file to R2 via the Cloudflare Worker API.
 *
 * @param {File}     file       — the audio File object
 * @param {string}   trackId    — the track ID (used as part of the R2 key)
 * @param {string}   ownerUid   — the authenticated user's UID (for server verification)
 * @param {Function} onProgress — called with (percent: 0–100, bytesTransferred, totalBytes)
 *
 * @returns {{ promise: Promise<{url, storagePath}>, cancel: () => void }}
 */
export function uploadAudioFile(file, trackId, ownerUid, onProgress = () => {}) {
  const STALL_MS = 30_000;
  let xhr = null;
  let stallTimer = null;
  let cancelled = false;

  function clearStall() {
    if (stallTimer !== null) { clearTimeout(stallTimer); stallTimer = null; }
  }

  function resetStall(reject) {
    clearStall();
    stallTimer = setTimeout(() => {
      if (xhr) xhr.abort();
      const err = new Error("Upload stalled — no progress for 30 seconds.");
      err.code = "upload-stalled";
      reject(err);
    }, STALL_MS);
  }

  const promise = new Promise(async (resolve, reject) => {
    // Check Worker URL is configured
    const workerBase = workerConfig.workerBaseUrl;
    if (!workerBase || workerBase.includes("YOUR_WORKER")) {
      const err = new Error("Worker URL not configured. See SETUP.md.");
      err.code = "worker-not-configured";
      return reject(err);
    }

    // Get Firebase ID token for server-side auth
    let idToken;
    try {
      idToken = await getIdToken();
    } catch (authErr) {
      authErr.code = authErr.code || "unauthorized";
      return reject(authErr);
    }

    if (cancelled) {
      const err = new Error("Upload was cancelled.");
      err.code = "upload-cancelled";
      return reject(err);
    }

    // Build multipart form
    const form = new FormData();
    form.append("audio",   file);
    form.append("trackId", trackId);

    // Use XHR for real upload progress (fetch() does not expose upload progress)
    xhr = new XMLHttpRequest();
    xhr.open("POST", `${workerBase}/api/upload`, true);
    xhr.setRequestHeader("Authorization", `Bearer ${idToken}`);

    // ── Progress ──────────────────────────────────────────────────────────
    xhr.upload.onprogress = evt => {
      if (evt.lengthComputable && evt.loaded > 0) {
        resetStall(reject);
        const pct = Math.min(100, Math.round((evt.loaded / evt.total) * 100));
        onProgress(pct, evt.loaded, evt.total);
      }
    };

    xhr.upload.onloadstart = () => {
      resetStall(reject);
      onProgress(0, 0, file.size);
    };

    // ── Complete ──────────────────────────────────────────────────────────
    xhr.onload = () => {
      clearStall();
      if (cancelled) {
        const err = new Error("Upload was cancelled.");
        err.code = "upload-cancelled";
        return reject(err);
      }

      let body;
      try {
        body = JSON.parse(xhr.responseText);
      } catch (_) {
        const err = new Error(`Server returned invalid JSON (HTTP ${xhr.status})`);
        err.status = xhr.status;
        return reject(err);
      }

      if (xhr.status === 200 && body.url && body.storagePath) {
        onProgress(100, file.size, file.size);
        return resolve({ url: body.url, storagePath: body.storagePath });
      }

      // Server returned an error body
      const err = new Error(body.error || `Upload failed (HTTP ${xhr.status})`);
      err.status = xhr.status;
      if (xhr.status === 401) err.code = "unauthorized";
      if (xhr.status === 413) err.code = "too-large";
      if (xhr.status === 415) err.code = "unsupported-type";
      reject(err);
    };

    // ── Network error ─────────────────────────────────────────────────────
    xhr.onerror = () => {
      clearStall();
      const err = new Error("Network error during upload.");
      err.code = "network-error";
      reject(err);
    };

    // ── Abort (cancelled by caller) ───────────────────────────────────────
    xhr.onabort = () => {
      clearStall();
      if (!cancelled) {
        // Aborted externally (e.g. by stall timer already handled above)
        const err = new Error("Upload was cancelled.");
        err.code = "upload-cancelled";
        reject(err);
      }
    };

    xhr.send(form);
  });

  return {
    promise,
    cancel: () => {
      cancelled = true;
      clearStall();
      if (xhr && xhr.readyState !== XMLHttpRequest.DONE) {
        xhr.abort();
      }
    },
  };
}

/* ── Upload video file (in chunks) ───────────────────────────────────────── */
/**
 * Same shape as uploadAudioFile: returns { promise, cancel }.
 * The file goes up in equal chunks; each chunk is retried on its own, so one
 * dropped connection does not restart the whole upload.
 */
export function uploadVideoFile(file, trackId, onProgress = () => {}) {
  const STALL_MS = 45_000, TRIES = 4;
  const ext = videoExt(file);
  let cancelled = false, xhr = null, uploadId = null;

  const fail = (code, message, status) => Object.assign(new Error(message), { code, status });
  const base = workerConfig.workerBaseUrl;

  /** One request to the Worker. Uses XHR because fetch() cannot report upload progress. */
  async function send(method, path, body, onBytes) {
    const token = await getIdToken(); // refreshed by Firebase when it is close to expiring
    if (cancelled && !path.startsWith("abort")) throw fail("upload-cancelled", "Upload was cancelled.");
    return new Promise((resolve, reject) => {
      const x = xhr = new XMLHttpRequest();
      let timer, stalled = false;
      const alive = () => { clearTimeout(timer); timer = setTimeout(() => { stalled = true; x.abort(); }, STALL_MS); };
      x.open(method, `${base}/api/video/${path}`);
      x.setRequestHeader("Authorization", `Bearer ${token}`);
      if (!(body instanceof Blob)) { x.setRequestHeader("Content-Type", "application/json"); body = JSON.stringify(body); }
      x.upload.onprogress = e => { alive(); onBytes?.(e.loaded); };
      x.onload = () => {
        clearTimeout(timer);
        let data = null;
        try { data = JSON.parse(x.responseText); } catch (_) { /* not our API */ }
        if (x.status === 200 && data) return resolve(data);
        // An older Worker has no /api/video routes and answers with a web page or a 404/405
        if (!data) return reject(x.status >= 500 ? fail("server", `Server error (HTTP ${x.status})`, x.status) : fail("video-not-enabled", "Video uploads are not enabled", x.status));
        reject(fail({ 401: "unauthorized", 413: "too-large", 415: "unsupported-type" }[x.status] || "server", data.error || `Upload failed (HTTP ${x.status})`, x.status));
      };
      x.onerror = () => { clearTimeout(timer); reject(fail("network-error", "Network error during upload.")); };
      x.onabort = () => { clearTimeout(timer); reject(stalled ? fail("upload-stalled", "Upload stalled.") : fail("upload-cancelled", "Upload was cancelled.")); };
      alive();
      x.send(body);
    });
  }

  async function run() {
    if (!base || base.includes("YOUR_WORKER")) throw fail("worker-not-configured", "Worker URL not configured. See SETUP.md.");
    const start = await send("POST", "start", { trackId, ext, size: file.size });
    uploadId = start.uploadId;
    const parts = [], count = Math.ceil(file.size / start.partSize);
    for (let i = 0; i < count; i++) {
      const from = i * start.partSize, chunk = file.slice(from, from + start.partSize);
      const query = new URLSearchParams({ trackId, ext, uploadId, n: i + 1 });
      for (let attempt = 1; ; attempt++) {
        try {
          // Hold at 99% until the server has put the file together
          parts.push(await send("PUT", `part?${query}`, chunk, sent => onProgress(Math.min(99, Math.floor((from + Math.min(sent, chunk.size)) / file.size * 100)))));
          break;
        } catch (err) {
          const retryable = err.code === "network-error" || err.code === "upload-stalled" || err.status >= 500;
          if (cancelled || !retryable || attempt === TRIES) throw err;
          await new Promise(r => setTimeout(r, 1000 * 2 ** (attempt - 1)));
        }
      }
    }
    const done = await send("POST", "finish", { trackId, ext, uploadId, parts });
    uploadId = null;
    if (cancelled) { deleteAudioFile(done.storagePath); throw fail("upload-cancelled", "Upload was cancelled."); }
    return done;
  }

  const discard = () => { if (uploadId) { const id = uploadId; uploadId = null; send("POST", "abort", { trackId, ext, uploadId: id }).catch(() => {}); } };
  return {
    promise: run().catch(err => { discard(); throw err; }),
    cancel() { cancelled = true; xhr?.abort(); },
  };
}

/* ── Delete full track (R2 + Firestore) via Worker ──────────────────────── */
/**
 * Delete both the R2 audio file AND the Firestore track document in one call.
 * The Worker enforces ownership server-side using the Firebase ID token.
 * Returns { deleted: true } on full success, or { partial: true, ... } on
 * partial success (one step failed). Throws on auth/permission errors.
 */
export async function deleteTrackFromWorker(trackId) {
  const workerBase = workerConfig.workerBaseUrl;
  if (!workerBase || workerBase.includes("YOUR_WORKER")) {
    const err = new Error("Worker URL not configured. See SETUP.md.");
    err.code = "worker-not-configured";
    throw err;
  }

  const idToken = await getIdToken();

  const resp = await fetch(`${workerBase}/api/track/${encodeURIComponent(trackId)}`, {
    method:  "DELETE",
    headers: { Authorization: `Bearer ${idToken}` },
  });

  let body;
  try {
    body = await resp.json();
  } catch (_) {
    const err = new Error(`Server returned invalid JSON (HTTP ${resp.status})`);
    err.status = resp.status;
    throw err;
  }

  if (resp.status === 401 || resp.status === 403) {
    const err = new Error(body.error || "Permission denied");
    err.status = resp.status;
    err.code   = resp.status === 403 ? "forbidden" : "unauthorized";
    throw err;
  }

  if (resp.status === 404) {
    const err = new Error(body.error || "Track not found");
    err.status = 404;
    err.code   = "not-found";
    throw err;
  }

  if (resp.status === 200) return { deleted: true };

  if (resp.status === 207) return { ...body, deleted: false, partial: true };

  const err = new Error(body.error || `Delete failed (HTTP ${resp.status})`);
  err.status = resp.status;
  throw err;
}

/* ── Delete one stored file (audio or video) from R2 ────────────────────────────────────────────────── */
export async function deleteAudioFile(storagePath) {
  if (!storagePath) return;

  const workerBase = workerConfig.workerBaseUrl;
  if (!workerBase || workerBase.includes("YOUR_WORKER")) return;

  let idToken;
  try {
    idToken = await getIdToken();
  } catch (_) {
    return; // Not signed in — can't delete, best-effort only
  }

  try {
    await fetch(`${workerBase}/api/media/${encodeURIComponent(storagePath)}`, {
      method:  "DELETE",
      headers: { Authorization: `Bearer ${idToken}` },
    });
  } catch (_) {
    // Best-effort; caller handles retry if needed
  }
}
