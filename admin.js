/**
 * admin.js — the "Station control" page.
 *
 * Only draws the page. Whether someone is an administrator is decided by the
 * Worker (ADMIN_EMAIL secret + a verified email), never by the browser.
 */
import { isReleased } from "./programs.js";

const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const size = b => b >= 1e9 ? `${(b / 1e9).toFixed(1)} GB` : `${Math.round(b / 1e6)} MB`;

function uploadRow(t, station) {
  const hidden = station.tracks[t.id] === "hidden", blocked = !!station.blocked[t.ownerUid];
  const shown = station.approved[t.id] || t;   // the name viewers see
  const pending = !station.approved[t.id] && !hidden && !blocked;
  const state = pending ? "Waiting for your OK" : hidden ? "Off the air" : blocked ? "Creator blocked" : "On the air";
  return `<article class="admin-row">
    <div class="admin-info"><b>${esc(shown.title)}</b><small>${esc(shown.artist)} · ${t.mediaType === "video" ? "Video" : "Song"} · <span class="${pending ? "wait" : hidden || blocked ? "off" : "on"}">${state}</span></small></div>
    <div class="admin-actions">
      <button class="btn outline btn-sm" data-admin="play" data-id="${esc(t.id)}">Play</button>
      ${pending || hidden || !station.approved[t.id] ? `<button class="btn primary btn-sm" data-admin="approve" data-id="${esc(t.id)}">${pending ? "Approve" : "Put back on"}</button>` : ""}
      ${hidden ? "" : `<button class="btn outline btn-sm" data-admin="${pending ? "decline" : "hide"}" data-id="${esc(t.id)}">${pending ? "Decline" : "Take off air"}</button>`}
      <button class="btn btn-sm admin-danger" data-admin="delete" data-id="${esc(t.id)}">Delete forever</button>
    </div></article>`;
}

/** Shows made by the station itself (programs.js). They can be taken off the air, not deleted.
 *  One that needs approval stays hidden until the administrator presses Release. */
function programRow(p, station) {
  const off = !!station.tracks[p.id];
  if (!off && p.needsApproval && !station.released?.[p.id]) return `<article class="admin-row"><div class="admin-info"><b>${esc(p.title)}</b><small>${esc(p.artist)} · <span class="wait">${isReleased(p) ? "Sneak peek until midnight, then hidden until you release it" : "Hidden until you release it"}</span></small></div><div class="admin-actions"><button class="btn outline btn-sm" data-admin="play" data-id="${esc(p.id)}">Watch it first</button><button class="btn primary btn-sm" data-admin="release" data-id="${esc(p.id)}">Release</button></div></article>`;
  const soon = !off && !isReleased(p, Object.keys(station.released || {}));
  const when = soon && new Date(p.releaseAt).toLocaleString([], { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  return `<article class="admin-row"><div class="admin-info"><b>${esc(p.title)}</b><small>${esc(p.artist)} · <span class="${off || soon ? "off" : "on"}">${off ? "Off the air" : soon ? `Comes on ${esc(when)}` : "On the air"}</span></small></div><div class="admin-actions"><button class="btn outline btn-sm" data-admin="play" data-id="${esc(p.id)}">Play</button><button class="btn ${off ? "primary" : "outline"} btn-sm" data-admin="${off ? "show" : "hide"}" data-id="${esc(p.id)}">${off ? "Put back on" : "Take off air"}</button></div></article>`;
}

/** Rows for the uploads list, filtered by the search box. */
export function adminUploads(tracks, station, query = "") {
  const q = query.trim().toLowerCase();
  const list = tracks.filter(t => (station.approved[t.id] || station.tracks[t.id] || station.blocked[t.ownerUid]) && station.tracks[t.id] !== "deleted" && (!q || `${t.title} ${t.artist}`.toLowerCase().includes(q)));
  return list.map(t => uploadRow(t, station)).join("") || `<div class="empty-state">${q ? "Nothing matches that search." : "Nothing has been uploaded yet."}</div>`;
}

const ALERTS = {
  off: ["Get an alert on this device when someone submits something, even when the app is closed.", [["alerts-on", "Turn on alerts"]]],
  on: ["Alerts are on for this device.", [["alerts-test", "Send a test"], ["alerts-off", "Turn off"]]],
  blocked: ["Notifications are blocked for this app. Allow them in your device's settings, then come back here.", []],
  install: ["To get alerts on an iPhone or iPad, add this app to your Home Screen first: tap Share, then Add to Home Screen. Open it from the new icon and come back to this page.", []],
  unsupported: ["This browser can't receive alerts. Try Chrome on Android or a computer, or the Home Screen app on an iPhone.", []],
};
function alertsPanel(state) {
  const [text, buttons] = ALERTS[state] || ALERTS.off;
  return `<div class="admin-row" id="adminAlerts"><div class="admin-info"><b>Phone alerts</b><small>${text}</small></div><div class="admin-actions">${buttons.map(([act, label]) => `<button class="btn ${act === "alerts-on" ? "primary" : "outline"} btn-sm" data-admin="${act}">${label}</button>`).join("")}</div></div>`;
}

export function adminView({ admin, tracks, programs = [], ads = [], myUid, query, alerts }) {
  const head = `<div class="eyebrow">ADMINISTRATORS ONLY</div><h1 class="page-title">Station control</h1>`;
  if (admin?.verifyEmail) {
    return `${head}<div class="panel"><h2>Verify your email to unlock this page</h2><p class="page-intro">This keeps anyone else from signing up with your address and taking over the station. We'll email you a link. Open it, then come back here.</p><div class="hero-buttons"><button class="btn primary" data-admin="verify">Email me the link</button><button class="btn outline" data-admin="recheck">I've opened the link</button></div></div>`;
  }
  if (!admin?.admin) return `${head}<div class="empty-state"><b>This page is for the station's administrator.</b></div>`;

  const { station } = admin;
  const live = tracks.filter(t => station.tracks[t.id] !== "deleted");
  const creators = new Map();
  for (const t of live) {
    const c = creators.get(t.ownerUid) || { name: t.artistDisplayName || t.artist, count: 0 };
    c.count++; creators.set(t.ownerUid, c);
  }
  for (const [uid, name] of Object.entries(station.blocked)) if (!creators.has(uid)) creators.set(uid, { name, count: 0 });
  const offAir = live.filter(t => station.tracks[t.id] || station.blocked[t.ownerUid]).length;
  const waiting = live.filter(t => !station.approved[t.id] && !station.tracks[t.id] && !station.blocked[t.ownerUid]);

  return `${head}<p class="page-intro">New submissions wait here until you approve them. Taking something off the air hides it from everyone and can be undone. Deleting is permanent.</p>
  <div class="stats-strip"><div><b>${live.length - offAir - waiting.length}</b><span>ON THE AIR</span></div><div><b>${offAir}</b><span>OFF THE AIR</span></div><div><b>${creators.size}</b><span>CREATORS</span></div><div><b>${size(admin.storageBytes)}</b><span>STORAGE USED</span></div></div>
  ${admin.alerts?.key ? alertsPanel(alerts) : ""}
  <div class="section-head"><h2>Waiting for your OK (${waiting.length})</h2><button class="text-link" data-admin="refresh">Refresh</button></div>
  <div class="admin-list" id="adminWaiting">${waiting.map(t => uploadRow(t, station)).join("") || `<div class="empty-state">You're all caught up.</div>`}</div>
  <div class="section-head"><h2>Everything else</h2></div>
  <div class="field"><label for="adminSearch">Search uploads</label><input id="adminSearch" type="search" value="${esc(query)}" placeholder="Title or artist" autocomplete="off"></div>
  <div class="admin-list" id="adminUploads">${adminUploads(tracks, station, query)}</div>
  ${programs.length ? `<div class="section-head"><h2>Station programs</h2></div><div class="admin-list" id="adminPrograms">${programs.map(p => programRow(p, station)).join("")}</div>` : ""}
  ${ads.length ? `<div class="section-head"><h2>Commercials</h2></div><p class="page-intro">They take turns after the shows, on every channel.</p><div class="admin-list" id="adminAds">${ads.map(a => programRow(a, station)).join("")}</div>` : ""}
  <div class="section-head"><h2>Creators</h2></div>
  <div class="admin-list">${[...creators].map(([uid, c]) => {
    const blocked = !!station.blocked[uid];
    return `<article class="admin-row"><div class="admin-info"><b>${esc(c.name || "Unknown")}</b><small>${c.count} upload${c.count === 1 ? "" : "s"}${uid === myUid ? " · You" : ""}${blocked ? ' · <span class="off">Blocked</span>' : ""}</small></div><div class="admin-actions">${uid === myUid ? "" : `<button class="btn btn-sm ${blocked ? "outline" : "admin-danger"}" data-admin="${blocked ? "unblock" : "block"}" data-id="${esc(uid)}" data-name="${esc(c.name)}">${blocked ? "Unblock" : "Block creator"}</button>`}</div></article>`;
  }).join("") || `<div class="empty-state">No creators yet.</div>`}</div>`;
}
