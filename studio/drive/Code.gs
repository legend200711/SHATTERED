/**
 * SHATTERED storage: keeps a copy of the station's shows, commercials and approved uploads in this Google Drive.
 *
 * It needs "Drive API" under Services. To turn it on: choose "start" at the top, press Run, and allow it.
 * It then looks for new files every hour.
 * To turn it off: run "stop". Everything already copied stays.
 *
 * It only adds files, in its own folder "SHATTERED storage". It never opens, changes or deletes anything else,
 * and it shares nothing: the copies are private to this Google account.
 */
const STATION = "https://shattered-pwa.nthntjrn.workers.dev";
const PIECE = 16 * 1024 * 1024;            // big films go over in pieces (Google wants multiples of 256 KB)
const WORK_MS = 4 * 60 * 1000;             // Google stops a script after 6 minutes; the next run goes on where this one stopped
const KEEP_FREE = 1024 * 1024 * 1024;      // always leave 1 GB of the Drive free

function start() {
  if (typeof Drive === "undefined") throw new Error("One step is missing: press + next to Services on the left, choose Google Drive API, press Add. Then run start again.");
  stop();
  ScriptApp.newTrigger("copyNewFiles").timeBased().everyHours(1).create();
  copyNewFiles();
}

function stop() {
  ScriptApp.getProjectTriggers().forEach(t => { if (t.getHandlerFunction() === "copyNewFiles") ScriptApp.deleteTrigger(t); });
}

function copyNewFiles() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) return console.log("Already copying.");
  try {
    const until = Date.now() + WORK_MS, memo = PropertiesService.getScriptProperties(), files = stationFiles();
    const todo = files.filter(f => !memo.getProperty("done:" + f.path));
    let copied = 0, unfinished = false;
    for (const f of todo) {
      if (Date.now() > until) { unfinished = true; break; }
      try {
        if (copyFile(f, memo, until)) { copied++; console.log("Copied: " + f.folder + " / " + f.name); }
        else { unfinished = true; break; }
      } catch (err) {
        if (err.full) return console.log(err.message);
        console.log("Not copied, will try again next time: " + f.name + " (" + err.message + ")");
      }
    }
    console.log(copied + " new, " + (files.length - todo.length + copied) + " of " + files.length + " files are in this Drive." + (unfinished ? " The rest follows by itself." : ""));
  } finally {
    lock.releaseLock();
  }
}

/** Everything the station has: its own shows and commercials (programs.js), then the uploads the owner approved. */
function stationFiles() {
  const list = [];
  get(STATION + "/programs.js").getContentText().split("\n").forEach(line => {
    const name = (line.match(/downloadURL: episode\("([\w-]+)"\)/) || [])[1];
    if (!name) return;
    const text = k => (line.match(new RegExp("\\b" + k + ': "((?:[^"\\\\]|\\\\.)*)"')) || [])[1] || "", num = k => (line.match(new RegExp("\\b" + k + ": (\\d+)")) || [])[1];
    const number = num("season") ? "S" + num("season") + "E" + ("0" + num("episode")).slice(-2) + " " : "";
    list.push({ path: "video/programs/" + name + ".mp4", folder: text("series") || "Commercials", name: clean(number + (text("title") || name)) + ".mp4" });
  });
  if (!list.length) throw new Error("The station's list of shows could not be read.");
  const approved = JSON.parse(get(STATION + "/api/station").getContentText()).approved || {};
  Object.keys(approved).forEach(id => {
    const a = approved[id];
    list.push({ path: a.path, folder: "Uploads", name: clean((a.artist ? a.artist + " - " : "") + (a.title || id)) + (a.path.match(/\.\w{2,5}$/) || [""])[0] });
  });
  return list;
}
const clean = s => s.replace(/[\\/:*?"<>|]+/g, " ").replace(/\s+/g, " ").trim();

/** Copies one file, piece by piece. Returns false when time ran out: the next run continues it. */
function copyFile(f, memo, until) {
  const url = STATION + "/api/media/" + encodeURIComponent(f.path);
  let going = JSON.parse(memo.getProperty("going") || "null"), at = 0;
  if (going && going.path === f.path) {
    const r = call(going.session, { method: "put", headers: { "Content-Range": "bytes */" + going.size } });
    if (r.getResponseCode() === 308) at = received(r);
    else if (r.getResponseCode() < 300) return finish(f, memo, r, going.size);
    else going = null;
  } else going = null;
  if (!going) {
    const first = get(url, { Range: "bytes=0-0" }), size = Number((header(first, "content-range") || "").split("/")[1]);
    if (!size) throw new Error("the station did not say how big it is");
    roomFor(size);
    const type = header(first, "content-type") || "application/octet-stream";
    const r = call("https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id,size", {
      method: "post", contentType: "application/json", headers: { "X-Upload-Content-Type": type, "X-Upload-Content-Length": String(size) },
      payload: JSON.stringify({ name: f.name, parents: [folder(f.folder, memo)] }),
    });
    if (r.getResponseCode() !== 200) throw new Error("Google Drive said " + r.getResponseCode() + ": " + r.getContentText().slice(0, 200));
    going = { path: f.path, size: size, session: header(r, "location") };
    memo.setProperty("going", JSON.stringify(going));
  }
  while (true) {
    if (Date.now() > until) return false;
    const end = Math.min(at + PIECE, going.size) - 1, bytes = get(url, { Range: "bytes=" + at + "-" + end }).getContent();
    if (bytes.length !== end - at + 1) throw new Error("a piece arrived incomplete");
    const r = call(going.session, { method: "put", contentType: "application/octet-stream", headers: { "Content-Range": "bytes " + at + "-" + end + "/" + going.size }, payload: bytes });
    const code = r.getResponseCode();
    if (code === 200 || code === 201) return finish(f, memo, r, going.size);
    if (code !== 308) throw new Error("Google Drive said " + code);
    at = received(r);
  }
}

function finish(f, memo, r, size) {
  const saved = JSON.parse(r.getContentText());
  memo.deleteProperty("going");
  if (saved.size && Number(saved.size) !== size) throw new Error("the copy has the wrong size");
  memo.setProperty("done:" + f.path, saved.id);
  return true;
}

/** "SHATTERED storage" and one folder inside it for every show. Made again if they were deleted. */
function folder(name, memo) {
  const make = (key, title, parent) => {
    const old = memo.getProperty(key);
    if (old) {
      const r = call("https://www.googleapis.com/drive/v3/files/" + old + "?fields=id,trashed", {});
      if (r.getResponseCode() === 200) { if (!JSON.parse(r.getContentText()).trashed) return old; }
      else if (r.getResponseCode() !== 404) throw new Error("Google Drive said " + r.getResponseCode());
    }
    const r = call("https://www.googleapis.com/drive/v3/files?fields=id", { method: "post", contentType: "application/json", payload: JSON.stringify(Object.assign({ name: title, mimeType: "application/vnd.google-apps.folder" }, parent ? { parents: [parent] } : {})) });
    if (r.getResponseCode() !== 200) throw new Error("Google Drive said " + r.getResponseCode() + ": " + r.getContentText().slice(0, 200));
    const id = JSON.parse(r.getContentText()).id;
    memo.setProperty(key, id);
    return id;
  };
  return make("folder:" + name, name, make("folder", "SHATTERED storage"));
}

function roomFor(size) {
  const q = Drive.About.get({ fields: "storageQuota" }).storageQuota;
  if (q.limit && Number(q.limit) - Number(q.usage) - size < KEEP_FREE) throw Object.assign(new Error("Stopped: this Google Drive is almost full. Nothing was deleted."), { full: true });
}

/** How many bytes Google has so far. */
function received(r) { const m = (header(r, "range") || "").match(/-(\d+)$/); return m ? Number(m[1]) + 1 : 0; }
function header(r, name) { const all = r.getAllHeaders(), k = Object.keys(all).find(x => x.toLowerCase() === name); return k && String(all[k]); }
function get(url, headers) {
  const r = UrlFetchApp.fetch(url, { headers: headers || {}, muteHttpExceptions: true });
  if (r.getResponseCode() >= 300) throw new Error("the station said " + r.getResponseCode());
  return r;
}
function call(url, o) {
  return UrlFetchApp.fetch(url, Object.assign({}, o, { muteHttpExceptions: true, followRedirects: false, headers: Object.assign({ Authorization: "Bearer " + ScriptApp.getOAuthToken() }, o.headers) }));
}
