/**
 * app.js — SHATTERED PWA main application
 *
 * v1.3.0 — Cloudflare R2 storage migration
 *
 * Audio storage: Firebase Storage removed → Cloudflare R2 via Worker API.
 *   - Uploads go to POST /api/upload on the Cloudflare Worker.
 *   - The Worker verifies the Firebase ID token server-side.
 *   - R2 credentials never reach the browser.
 *   - Real XHR upload progress replaces the Firebase SDK's snapshot events.
 *   - Audio is served via /api/media/:key with HTTP Range support for seeking.
 *
 * Everything else is unchanged:
 *   - Firebase Auth for identity (email/password + Google)
 *   - Firestore for track metadata, profiles, lyrics, collabs, posts
 *   - Public music listening without login
 *
 * Public visitors (no account) can:
 *   - Browse the music library and discovery pages
 *   - Play published tracks
 *   - Read lyrics, collab calls, and community posts
 *   - Search for tracks and creators
 *
 * An account is required only for:
 *   - Uploading / publishing music
 *   - Managing an artist profile
 *   - Posting to the community feed
 *   - Publishing lyrics or collab calls
 *   - Deleting own content
 *   - Messaging (future)
 *
 * When a guest tries a gated feature, showAuthGate() explains why
 * and offers a direct link to login.html — no hard redirect.
 */

import {
  getShatteredAuth,
  signOutUser,
  upsertUserProfile,
  watchAuthState,
  requireAuth,
  updateAuthDisplayName,
  sendVerificationEmail,
} from "./auth-guard.js";
import {
  subscribeCollection,
  saveTrackMeta,
  deleteTrack,
  saveLyrics,
  deleteLyrics,
  saveCollab,
  deleteCollab,
  savePost,
  deletePost,
  likePost,
  updateOwnProfile,
  getUserProfile,
  subscribeConversations,
  subscribeMessages,
  createConversation,
  sendMessage,
  editMessage,
  deleteMessage as deleteFirestoreMessage,
  resolveRecipient,
} from "./firestore-service.js";
import {
  validateAudioFile,
  uploadAudioFile,
  isVideoFile,
  validateVideoFile,
  uploadVideoFile,
  mediaUrl,
  fetchStation,
  fetchAdmin,
  adminAction,
  adminAlerts,
  deleteAudioFile,
  deleteTrackFromWorker,
  translateStorageError,
} from "./storage-service.js";
import { createBoombox } from "./boombox.js";
import { PROGRAMS, ADS, isReleased } from "./programs.js";
import { createTV, discKey, isVideo, probeDuration, probeVideo } from "./tv.js";
import { adminView, adminUploads } from "./admin.js";
import { createChat } from "./chat.js";

"use strict";
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const DB_NAME = "shattered-music-v1";
let db, tracks=[], lyrics=[], collabs=[], posts=[], messages=[], notifications=[], currentTrackId=null, objectUrls=new Map(), toastTimer;
let tv = null;            // the television (tv.js)
let chat = null;          // the feedback chat (chat.js)
let boom = null;          // the boombox (boombox.js)
let active = "tv";        // which of the two is playing; only one ever does
let allTracks = [];       // every published upload; `tracks` leaves out what the administrator removed
let station = { removed: [], blocked: [], approved: {}, released: [] };
let admin = null;         // the server's answer about station control, or null
let adminQuery = "";
let early = [];           // station shows that are not out yet: on the administrator's VHS and DVD pages only
const passes = {};        // what opens their locked files: { [id]: { src, until } }
let currentUser = null;   // Firebase Auth user, null for public visitors
let firestoreUnsubscribes = [];
// ── Messaging state ──────────────────────────────────────────────────────────
let conversations = [];    // Firestore conversations the user belongs to
let activeConvId  = null;  // conversation currently open in thread view
let convMessages  = [];    // messages in activeConvId
let convMsgTab    = "live";// "live" | "drafts"
let convUnsub     = null;  // unsubscribe for conversations listener
let msgUnsub      = null;  // unsubscribe for messages listener

/**
 * profileCache — holds the latest saved profile values for the signed-in user.
 * Populated by loadProfileCache() which reads the Firestore users/{uid} document.
 * profileView() reads from here so it always shows the persisted values, not
 * the potentially-stale Firebase Auth user object or localStorage.
 *
 * null = not yet loaded; {} = loaded (may have empty strings for new accounts)
 */
let profileCache = null;

/**
 * uploadState — tracks an active upload so Firestore snapshot callbacks
 * cannot destroy the upload UI by calling setPage().
 *
 * Fields while active:
 *   cancel       {Function}  — cancels the Storage task
 *   trackId      {string}    — the pending track document ID
 *   storagePath  {string|null} — set after Storage upload succeeds; used for
 *                              cleanup if Firestore write then fails
 */
let uploadState = null; // null = no upload in progress
const palettes=["","purple","green","orange"];
const esc = value => String(value ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const time = sec => { if(!Number.isFinite(sec)) return "0:00"; return `${Math.floor(sec/60)}:${String(Math.floor(sec%60)).padStart(2,"0")}`; };
function toast(msg){const el=$("#toast");el.textContent=msg;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),3800);}

// ── IndexedDB (local-only stores for messages/notifications) ────────────────
function openDB(){return new Promise((resolve,reject)=>{const req=indexedDB.open(DB_NAME,1);req.onupgradeneeded=()=>{const d=req.result;["tracks","lyrics","collabs","posts","messages","notifications","profile"].forEach(n=>{if(!d.objectStoreNames.contains(n))d.createObjectStore(n,{keyPath:"id"});});};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}
function all(store){return new Promise((resolve,reject)=>{const r=db.transaction(store).objectStore(store).getAll();r.onsuccess=()=>resolve(r.result||[]);r.onerror=()=>reject(r.error);});}
function put(store,item){return new Promise((resolve,reject)=>{const tx=db.transaction(store,"readwrite");tx.objectStore(store).put(item);tx.oncomplete=()=>resolve(item);tx.onerror=()=>reject(tx.error);});}
function remove(store,id){return new Promise((resolve,reject)=>{const tx=db.transaction(store,"readwrite");tx.objectStore(store).delete(id);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});}
const uid=()=>`${Date.now().toString(36)}-${Math.random().toString(36).slice(2,9)}`;

// ── Profile cache ────────────────────────────────────────────────────────────
/**
 * Load the signed-in user's Firestore profile into profileCache.
 * Falls back gracefully: if Firestore is unavailable the cache is seeded from
 * the Firebase Auth user object and localStorage so the UI still shows something.
 *
 * Calling this again always does a fresh Firestore fetch so the profile page
 * reflects changes made from another device/browser.
 */
async function loadProfileCache() {
  if (!currentUser) { profileCache = null; return; }

  // Seed immediately from Auth + localStorage so profileView() can render
  // without waiting for the network — will be overwritten on success.
  profileCache = {
    displayName: currentUser.displayName || currentUser.email?.split("@")[0] || "Creator",
    bio:         localStorage.getItem(`shattered-bio-${currentUser.uid}`) || "",
  };

  try {
    const remote = await getUserProfile(currentUser.uid);
    if (remote) {
      // Prefer Firestore values; fall back to Auth / localStorage for empty strings
      profileCache.displayName = remote.displayName || profileCache.displayName;
      profileCache.bio         = remote.bio         ?? profileCache.bio;
      // Keep localStorage in sync so the old code path still works as a fallback
      localStorage.setItem(`shattered-bio-${currentUser.uid}`, profileCache.bio);
    }
  } catch (err) {
    // Network / permission error — keep the seed values already set above
    console.warn("Could not load Firestore profile:", err);
  }
}

// ── Auth gate modal ──────────────────────────────────────────────────────────
/**
 * Show a non-blocking modal explaining why the visitor needs an account
 * for this particular feature. Never blocks public listening.
 */
function showAuthGate(featureDescription) {
  // Remove any existing gate modal
  const existing = $("#authGateModal");
  if (existing) existing.remove();

  const overlay = document.createElement("div");
  overlay.id = "authGateModal";
  overlay.className = "auth-gate-overlay";
  overlay.innerHTML = `
    <div class="auth-gate-box" role="dialog" aria-modal="true" aria-labelledby="authGateTitle">
      <div class="auth-gate-icon">S<span>/</span></div>
      <h2 id="authGateTitle">Account needed</h2>
      <p>${esc(featureDescription)}</p>
      <p class="auth-gate-note">Listening to music is always free — no account required.</p>
      <div class="auth-gate-actions">
        <a href="./login.html" class="btn primary">Sign in or create account</a>
        <button class="btn outline" id="authGateDismiss">Continue as guest</button>
      </div>
    </div>`;
  document.body.appendChild(overlay);

  overlay.addEventListener("click", e => {
    if (e.target === overlay || e.target.id === "authGateDismiss") overlay.remove();
  });
  document.addEventListener("keydown", function esc(e){
    if(e.key==="Escape"){overlay.remove();document.removeEventListener("keydown",esc);}
  });

  // Focus the dialog
  const box = overlay.querySelector(".auth-gate-box");
  if (box) box.focus?.();
}

// ── Header: update for auth state ────────────────────────────────────────────
function updateHeader(user, { authSettled = false } = {}) {
  // Only remove the loading state when auth is fully settled — i.e., when we
  // have either a confirmed signed-in user or have heard from watchAuthState
  // (which fires after Firebase has fully resolved any locally-cached session).
  // If we remove it prematurely on the first onAuthStateChanged(null) call,
  // the "Join Free" buttons flash briefly even for signed-in users because
  // the cached session has not been restored yet.
  if (authSettled) {
    document.body.removeAttribute("data-auth-state");
  }

  const guestActions  = $("#guestActions");
  const profileWrap   = $("#profileMenuWrap");
  const sidebarSignin = $("#sidebarSignin");
  if (user) {
    if (guestActions)   guestActions.hidden   = true;
    if (profileWrap)    profileWrap.hidden     = false;
    if (sidebarSignin)  sidebarSignin.hidden   = true;
    updateProfileMenu(user);
  } else {
    if (guestActions)   guestActions.hidden   = false;
    if (profileWrap)    profileWrap.hidden     = true;
    if (sidebarSignin)  sidebarSignin.hidden   = false;
  }

  // Show/hide CREATOR TOOLS section for signed-in users
  $$(".sidebar-creator, .members-only").forEach(el => { el.hidden = !user; });

  // Update mobile drawer auth sections
  updateDrawerAuth(user);
}

function updateDrawerAuth(user) {
  const creatorLabel = $("#drawerCreatorLabel");
  const creatorItems = $("#drawerCreatorItems");
  const signoutSec   = $("#drawerSignoutSection");
  const guestSec     = $("#drawerGuestSection");
  if (creatorLabel) creatorLabel.hidden = !user;
  if (creatorItems) creatorItems.hidden = !user;
  if (signoutSec)   signoutSec.hidden   = !user;
  if (guestSec)     guestSec.hidden     = !!user;
}

/**
 * Update the top-right avatar button and profile dropdown with the user's
 * display name and email.
 *
 * nameOverride — pass this when you already have the correct display name
 *   (e.g. freshly loaded from Firestore via profileCache). When omitted,
 *   falls back to user.displayName from the Firebase Auth object, which may
 *   lag behind Firestore by one page-load cycle.
 */
function updateProfileMenu(user, nameOverride) {
  if (!user) return;
  // Prefer: explicit override → Firestore cache → Auth object → email prefix
  const name  = nameOverride
             || (profileCache && profileCache.displayName)
             || user.displayName
             || user.email?.split("@")[0]
             || "Creator";
  const abbr  = name.slice(0,3).toUpperCase();
  const btn   = $("#profileAvatarBtn");
  if (btn) { btn.textContent = abbr; btn.setAttribute("aria-label", `Account menu — ${name}`); }
  const dName = $("#profileDropdownName");
  const dMail = $("#profileDropdownEmail");
  if (dName) dName.textContent = name;
  if (dMail) dMail.textContent = user.email || "";
}

function bindProfileMenu() {
  const btn      = $("#profileAvatarBtn");
  const dropdown = $("#profileDropdown");
  if (!btn || !dropdown) return;

  btn.addEventListener("click", e => {
    e.stopPropagation();
    const open = !dropdown.hidden;
    dropdown.hidden = open;
    btn.setAttribute("aria-expanded", String(!open));
  });

  document.addEventListener("click", e => {
    if (!dropdown.hidden && !dropdown.contains(e.target) && e.target !== btn) {
      dropdown.hidden = true;
      btn.setAttribute("aria-expanded", "false");
    }
  });

  const signOutBtn = $("#signOutBtn");
  if (signOutBtn) {
    signOutBtn.addEventListener("click", async () => {
      toast("Signing out…");
      await signOutUser();
    });
  }
}

// ── Mobile drawer ─────────────────────────────────────────────────────────────
function bindDrawer() {
  const hamburger = $("#hamburgerBtn");
  const drawer    = $("#mobileDrawer");
  const backdrop  = $("#drawerBackdrop");
  const closeBtn  = $("#drawerClose");
  const drawerSignOut = $("#drawerSignOut");

  if (!hamburger || !drawer) return;

  function openDrawer() {
    drawer.classList.add("open");
    backdrop.classList.add("open");
    drawer.removeAttribute("aria-hidden");
    hamburger.setAttribute("aria-expanded", "true");
    document.body.classList.add("drawer-open");
    // Move focus to the close button for keyboard users
    closeBtn?.focus();
  }

  function closeDrawer() {
    drawer.classList.remove("open");
    backdrop.classList.remove("open");
    drawer.setAttribute("aria-hidden", "true");
    hamburger.setAttribute("aria-expanded", "false");
    document.body.classList.remove("drawer-open");
    hamburger.focus();
  }

  hamburger.addEventListener("click", () => {
    const isOpen = drawer.classList.contains("open");
    if (isOpen) closeDrawer(); else openDrawer();
  });

  closeBtn?.addEventListener("click", closeDrawer);
  backdrop.addEventListener("click", closeDrawer);

  // Escape key closes drawer
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && drawer.classList.contains("open")) {
      closeDrawer();
    }
  });

  // Drawer navigation items: navigate and close
  // stopPropagation so the global [data-page] delegation does not fire a second time.
  drawer.addEventListener("click", e => {
    const item = e.target.closest("[data-drawer-nav]");
    if (item) {
      const page = item.dataset.page;
      if (page) {
        e.stopPropagation();
        closeDrawer();
        setPage(page);
      }
    }
  });

  // Sign out button inside drawer
  if (drawerSignOut) {
    drawerSignOut.addEventListener("click", async () => {
      closeDrawer();
      toast("Signing out…");
      await signOutUser();
    });
  }

  // Trap focus inside drawer when open (Tab/Shift+Tab cycle within drawer)
  drawer.addEventListener("keydown", e => {
    if (e.key !== "Tab") return;
    const focusable = [...drawer.querySelectorAll(
      'button:not([disabled]), a[href], input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )].filter(el => !el.closest('[hidden]'));
    if (!focusable.length) return;
    const first = focusable[0];
    const last  = focusable[focusable.length - 1];
    if (e.shiftKey) {
      if (document.activeElement === first) { e.preventDefault(); last.focus(); }
    } else {
      if (document.activeElement === last)  { e.preventDefault(); first.focus(); }
    }
  });
}

// ── Rendering / state ────────────────────────────────────────────────────────
async function refresh(){
  [messages, notifications] = await Promise.all(["messages","notifications"].map(all));
  updateCounts();
}
function updateCounts(){
  const tc=$("#trackCount");if(tc)tc.textContent=tracks.length;
  const cc=$("#creatorCount");if(cc)cc.textContent=new Set(tracks.map(t=>t.artist)).size;
  const nd=$("#notificationDot");if(nd)nd.style.display=notifications.some(n=>!n.read)?"block":"none";
}
function coverMarkup(t,i=0){return `<div class="cover cassette ${palettes[i%palettes.length]}" aria-hidden="true"><div class="cassette-label">${esc(t.title)}</div><div class="cassette-window"><i></i><i></i></div>${isVideo(t)?'<span class="cassette-badge">VIDEO</span>':""}</div>`;}

function trackCard(t,i=0) {
  const isOwner = currentUser && t.ownerUid === currentUser.uid;
  const ownerMenu = isOwner || admin?.admin
    ? `<div class="track-owner-menu">
         <button class="track-menu-btn" aria-label="Track options" data-track-menu="${esc(t.id)}" aria-expanded="false">⋮</button>
         <div class="track-menu-dropdown" id="tmd-${esc(t.id)}" hidden>
           ${admin?.admin?`<button class="track-menu-item" data-admin="hide" data-id="${esc(t.id)}">Take off air</button>`:""}
           ${t.program?"":isOwner?`<button class="track-menu-item danger" data-delete-track="${esc(t.id)}">🗑 Delete</button>`:`<button class="track-menu-item danger" data-admin="delete" data-id="${esc(t.id)}">🗑 Delete forever</button>`}
         </div>
       </div>`
    : "";
  return `<article class="track-card" id="track-card-${esc(t.id)}">${coverMarkup(t,i)}${ownerMenu}<h3 title="${esc(t.title)}">${esc(t.title)}</h3><p>${esc(t.artist)} · ${esc(t.genre||"Independent")}</p>${t.early?`<p class="early">ONLY YOU · ${esc(t.early)}</p>`:""}<div class="track-meta"><small>${esc(t.origin||"Creator upload")}</small><button class="play-btn" data-play="${esc(t.id)}" aria-label="Play ${esc(t.title)} ${isVideo(t)?"in the VCR":"on the boombox"}">▶</button></div></article>`;
}

function showDeleteTrackConfirm(track, onConfirm) {
  const existing = document.getElementById("deleteTrackModal");
  if (existing) existing.remove();

  const overlay = document.createElement("div");
  overlay.id = "deleteTrackModal";
  overlay.className = "auth-gate-overlay";
  overlay.innerHTML = `
    <div class="auth-gate-box delete-confirm-box" role="dialog" aria-modal="true" aria-labelledby="dtmTitle">
      <div class="auth-gate-icon" style="font-size:32px;margin-bottom:10px">🗑</div>
      <h2 id="dtmTitle" style="margin:0 0 10px">Delete this tape?</h2>
      <p style="margin:0 0 6px"><b>${esc(track.title)}</b> by ${esc(track.artist)}</p>
      <p class="auth-gate-note" style="color:var(--muted)!important;margin-bottom:22px!important">
        This will permanently remove it from SHATTERED, including the
        uploaded file. This action cannot be undone.
      </p>
      <div class="auth-gate-actions" style="flex-direction:row;justify-content:center;gap:12px">
        <button class="btn outline" id="dtmCancel">Cancel</button>
        <button class="btn primary" id="dtmConfirm" style="background:#c03030;border-color:#c03030">Delete</button>
      </div>
      <div id="dtmError" style="color:#ff7070;font-size:12px;margin-top:14px;display:none"></div>
    </div>`;
  document.body.appendChild(overlay);

  function close() { overlay.remove(); }
  document.getElementById("dtmCancel").onclick = close;
  overlay.addEventListener("click", e => { if (e.target === overlay) close(); });
  document.addEventListener("keydown", function esc2(e) {
    if (e.key === "Escape") { close(); document.removeEventListener("keydown", esc2); }
  });

  const confirmBtn = document.getElementById("dtmConfirm");
  confirmBtn.onclick = async () => {
    confirmBtn.disabled = true;
    confirmBtn.textContent = "Deleting…";
    const errEl = document.getElementById("dtmError");
    try {
      await onConfirm();
      close();
    } catch (err) {
      const msg = err?.code === "worker-not-configured"
        ? "Delete service not configured. Contact the site owner."
        : err?.code === "forbidden" || err?.code === "unauthorized"
        ? "Permission denied — make sure you are signed in as the owner."
        : err?.message || "Delete failed. Try again.";
      if (errEl) { errEl.textContent = msg; errEl.style.display = ""; }
      confirmBtn.disabled = false;
      confirmBtn.textContent = "Delete";
    }
  };
}


// ── Upload overlay (survives Firestore-triggered re-renders) ─────────────────
/**
 * Show a full-page upload progress overlay that is attached directly to
 * document.body — NOT inside #main. This means Firestore snapshot callbacks
 * that call setPage() cannot destroy it mid-upload.
 */
function showUploadOverlay({ title, artist }) {
  removeUploadOverlay();
  const div = document.createElement("div");
  div.id = "uploadOverlay";
  div.className = "upload-overlay";
  div.innerHTML = `
    <div class="upload-overlay-box">
      <div class="upload-overlay-brand">S<span>/</span></div>
      <h2 class="upload-overlay-title">Uploading track</h2>
      <p class="upload-overlay-track">${esc(title)} <span class="upload-overlay-sep">·</span> ${esc(artist)}</p>
      <div class="upload-overlay-status" id="uploadStatus">Preparing upload…</div>
      <div class="progress-bar-wrap upload-overlay-bar">
        <div class="progress-bar" id="uploadOverlayBar" style="width:0%"></div>
      </div>
      <div class="upload-overlay-pct" id="uploadOverlayPct">0%</div>
      <div class="upload-overlay-actions">
        <button class="btn outline upload-cancel-btn" id="uploadCancelBtn">✕ Cancel upload</button>
      </div>
      <div class="upload-overlay-error" id="uploadOverlayError" hidden></div>
    </div>`;
  document.body.appendChild(div);
}

function removeUploadOverlay() {
  const el = document.getElementById("uploadOverlay");
  if (el) el.remove();
}

function setUploadStatus(msg) {
  const el = document.getElementById("uploadStatus");
  if (el) el.textContent = msg;
}

function setUploadProgress(pct) {
  const bar = document.getElementById("uploadOverlayBar");
  const lbl = document.getElementById("uploadOverlayPct");
  if (bar) bar.style.width = Math.max(0, Math.min(100, pct)) + "%";
  if (lbl) lbl.textContent = Math.max(0, Math.min(100, pct)) + "%";
}

function showUploadError(msg, onRetry) {
  const errEl = document.getElementById("uploadOverlayError");
  if (errEl) {
    errEl.textContent = msg;
    errEl.hidden = false;
  }
  const statusEl = document.getElementById("uploadStatus");
  if (statusEl) { statusEl.textContent = "Upload failed"; statusEl.classList.add("upload-status-error"); }
  const cancelBtn = document.getElementById("uploadCancelBtn");
  if (cancelBtn) {
    cancelBtn.textContent = "✕ Dismiss";
    if (onRetry) {
      // Add a retry button next to cancel
      const retryBtn = document.createElement("button");
      retryBtn.className = "btn primary";
      retryBtn.textContent = "↺ Retry";
      retryBtn.onclick = () => { removeUploadOverlay(); onRetry(); };
      cancelBtn.parentNode.insertBefore(retryBtn, cancelBtn);
    }
  }
}

const PUBLIC_PAGES=["home","boombox","music","dvds","chat"];   // everything else needs an account
function setPage(page){
  if(!currentUser&&!PUBLIC_PAGES.includes(page))page="home";
  // If an upload is in progress, block navigation to the upload page
  // (Firestore listeners call setPage when they re-render) but allow
  // navigating away from upload to other pages if the user explicitly
  // chooses to leave. The overlay stays visible.
  const main=$("#main");
  $$("[data-page]").forEach(b=>b.classList.toggle("active",b.dataset.page===page));
  // Update drawer active highlights
  $$(".drawer-item[data-page]").forEach(b=>b.classList.toggle("active",b.dataset.page===page));
  const views={home:homeView,boombox:()=>"",music:musicView,dvds:dvdsView,chat:()=>chat.view(),lyrics:lyricsView,collab:collabView,feed:feedView,messages:messagesView,notifications:notificationsView,upload:uploadView,profile:profileView,admin:()=>adminView({admin,tracks:allTracks,programs:PROGRAMS,ads:ADS,myUid:currentUser?.uid,query:adminQuery,alerts:alertState})};

  // Do NOT null profileCache here. Nulling it on every profile navigation
  // caused an infinite re-render loop: setPage("profile") → null cache →
  // profileView() shows "Loading…" → loadProfileCache().then() calls
  // setPage("profile") again → null again → infinite "Loading…".
  // Instead, profileCache is invalidated only when the signed-in user changes
  // (watchAuthState callback). When navigating to the profile page, we render
  // immediately from the existing cache, then refresh from Firestore in the
  // background and patch the displayed values in-place — no spinner, no re-render loop.
  if (page === "profile" && currentUser && profileCache) {
    loadProfileCache().then(() => {
      // Update profile banner and form in-place so the user sees fresh values
      // without a full re-render that would lose any edits in progress.
      const bannerName = document.getElementById("profileBannerName");
      const bannerBio  = document.getElementById("profileBannerBio");
      const nameInput  = document.getElementById("profileNameInput");
      const bioInput   = document.getElementById("profileBioInput");
      if (bannerName && profileCache) bannerName.textContent = profileCache.displayName || "";
      if (bannerBio  && profileCache) bannerBio.textContent  = profileCache.bio         || "";
      if (nameInput  && profileCache) nameInput.value        = profileCache.displayName || "";
      if (bioInput   && profileCache) bioInput.value         = profileCache.bio         || "";
    });
  }

  // When navigating away from messages, close any open conversation thread
  if (page !== "messages" && activeConvId) {
    closeConversation();
  }

  main.innerHTML=(views[page]||homeView)();
  const onTV = !views[page] || page === "home";
  document.body.dataset.view = onTV ? "home" : page;
  tv?.setVisible(onTV);
  boom?.setVisible(page==="boombox");
  chat?.setOpen(page==="chat");
  bindForms();
  // If entering messages page, subscribe to live conversations
  if (page === "messages" && currentUser && !convUnsub) {
    subscribeUserConversations();
  }
  // Scroll messages thread to bottom when opening a thread
  if (page === "messages" && activeConvId) {
    requestAnimationFrame(() => {
      const bubbleList = document.getElementById("msgBubbleList");
      if (bubbleList) bubbleList.scrollTop = bubbleList.scrollHeight;
    });
  }
  main.focus({preventScroll:true});
  window.scrollTo({top:0,behavior:"smooth"});
  const dd = $("#profileDropdown");
  if (dd) { dd.hidden = true; const ab = $("#profileAvatarBtn"); if(ab) ab.setAttribute("aria-expanded","false"); }
}

// ── Station control ───────────────────────────────────────────────────────────
// Only programs.js can make something a kids show or an episode, never an upload
const asApproved=(t,a)=>({...t,program:false,kids:false,adult:false,series:null,title:a.title,artist:a.artist,storagePath:a.path,downloadURL:mediaUrl(a.path),mediaType:a.path.startsWith("video/")?"video":"audio"});
const isPending=t=>!station.approved[t.id]&&!station.removed.includes(t.id)&&!station.blocked.includes(t.ownerUid);
/** Recompute what viewers can see and refresh whatever is showing it. */
function applyTracks(){
  const removed=new Set(station.removed), blocked=new Set(station.blocked);
  // Only approved uploads air, and exactly as they were approved
  const next=allTracks.filter(t=>station.approved[t.id]&&!removed.has(t.id)&&!blocked.has(t.ownerUid)).map(t=>asApproved(t,station.approved[t.id])), ids=new Set(next.map(t=>t.id));
  for(const p of PROGRAMS)if(isReleased(p,station.released)&&!removed.has(p.id)){ next.push(p); ids.add(p.id); }
  const ahead=admin?.admin?PROGRAMS.filter(p=>!isReleased(p,station.released)&&!removed.has(p.id)).map(p=>({...p,early:comesOut(p)})):[];
  ahead.forEach(p=>ids.add(p.id));
  const dropped=[...tracks,...early].filter(t=>!ids.has(t.id));
  tracks=next; early=ahead; getPasses();
  dropped.forEach(t=>{tv.removeTrack(t.id);boom.removeTrack(t.id);});
  updateCounts(); tv.dataChanged(); boom.dataChanged(); redrawLists();
  const waiting=admin?.admin?allTracks.filter(isPending).length:0;
  $$(".admin-count").forEach(el=>{el.textContent=waiting||"";el.hidden=!waiting;});
}
const comesOut=p=>p.needsApproval?"Until you release it":`Comes out ${new Date(p.releaseAt).toLocaleString([],{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"})}`;
/** Files of shows that aren't out yet are locked. The server gives the administrator a pass for four hours; get a new one in time. */
async function getPasses(){
  await Promise.all(early.filter(t=>!(passes[t.id]?.until>Date.now())).map(async t=>{
    passes[t.id]={src:null,until:Date.now()+60*1000};          // asked; try again after a minute if it fails
    try{ passes[t.id]={src:`${t.downloadURL}?pass=${(await adminAction("preview",t.id)).pass}`,until:Date.now()+2*60*60*1000}; }catch(err){ console.warn("No pass for",t.title,err.message); }
  }));
}
/** Everything this person may watch on the VHS and DVD pages. The channels and the home page only use `tracks`. */
const canWatch=()=>[...tracks,...early];
/** Refresh an open list page in place, unless the library is showing search results. */
function redrawLists(){
  const page=document.body.dataset.view;
  const mine=$("#mySubmissions"); if(mine)mine.innerHTML=mySubmissions();
  if(page==="admin"){ if(document.activeElement?.id!=="adminSearch")drawAdmin(); return; }
  const view={music:musicView,dvds:dvdsView}[page];
  if(view&&!$("#globalSearch")?.value.trim())$("#main").innerHTML=view();
}
function drawAdmin(){ $("#main").innerHTML=adminView({admin,tracks:allTracks,programs:PROGRAMS,ads:ADS,myUid:currentUser?.uid,query:adminQuery,alerts:alertState}); }
/** The signed-in member's uploads and what happened to them. */
function mySubmissions(){
  const mine=allTracks.filter(t=>t.ownerUid===currentUser?.uid);
  return mine.map(t=>{
    const live=tracks.some(x=>x.id===t.id);
    const [cls,label]=live?["on","On the air"]:isPending(t)?["wait","Waiting for approval"]:["off","Not on the air"];
    return `<article class="admin-row"><div class="admin-info"><b>${esc(t.title)}</b><small>${esc(t.artist)} · ${isVideo(t)?"Video":"Song"} · <span class="${cls}">${label}</span></small></div><div class="admin-actions"><button class="btn outline btn-sm" data-delete-track="${esc(t.id)}">Delete</button></div></article>`;
  }).join("")||`<div class="empty-state">Nothing yet. What you send will show up here.</div>`;
}
function setStation(next){
  station={removed:[],blocked:[],approved:{},released:[],...next};
  try{localStorage.setItem("shattered-station",JSON.stringify(next));}catch(_){}
  applyTracks();
}
async function loadStation(){
  for(let tries=0;tries<3;tries++){
    if(tries)await new Promise(r=>setTimeout(r,tries*4000));
    try{ return setStation(await fetchStation()); }catch(err){ console.warn("Station list unavailable:",err.message); }
  }
}
async function loadAdmin(freshLogin=false){
  const user=currentUser?.uid; let answer=null;
  for(let tries=0;user&&!answer&&tries<3&&user===currentUser?.uid;tries++){
    if(tries)await new Promise(r=>setTimeout(r,tries*3000));
    try{ answer=await fetchAdmin(freshLogin); }catch(err){ console.warn("Station control unavailable:",err.message); if(freshLogin&&!tries)toast(err.message); }
  }
  if(user!==currentUser?.uid)return;            // signed out or switched account meanwhile
  admin=answer&&(answer.admin||answer.verifyEmail)?answer:null;
  $$(".admin-only").forEach(el=>{el.hidden=!admin;});
  applyTracks();
  refreshAlerts();
  chat?.reload();                               // the administrator can delete and block there
  if(admin?.admin&&new URLSearchParams(location.search).get("page")==="admin"){   // opened from an alert
    history.replaceState(null,"",location.pathname);
    setPage("admin");
  }
}
// ── Phone alerts (administrator) ─────────────────────────────────────────────
let alertState="off";     // off | on | blocked | install | unsupported
const pushDevice=async()=>(await navigator.serviceWorker.ready).pushManager;
async function readAlertState(){
  const iPhone=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
  if(!("serviceWorker" in navigator)||!("PushManager" in window)||!("Notification" in window))return iPhone&&!navigator.standalone?"install":"unsupported";
  if(Notification.permission==="denied")return "blocked";
  if(!await navigator.serviceWorker.getRegistration())return "off";
  const sub=await (await pushDevice()).getSubscription();
  return sub&&admin?.alerts?.endpoints.includes(sub.endpoint)?"on":"off";
}
async function refreshAlerts(){
  if(!admin?.admin)return;
  alertState=await readAlertState().catch(()=>"unsupported");
  redrawLists();
}
async function setAlerts(on){
  const save=async(action,endpoint)=>{ const {endpoints}=await adminAlerts(action,endpoint); if(admin?.alerts)admin.alerts.endpoints=endpoints; };
  try{
    if(on){
      if(await Notification.requestPermission()!=="granted"){ toast("Alerts need your permission. Allow notifications for this app and try again."); return refreshAlerts(); }
      const push=await pushDevice(), key=admin.alerts.key;
      const bytes=Uint8Array.from(atob(key.replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0));
      await (await push.getSubscription())?.unsubscribe();     // an old one may use a different key
      const sub=await push.subscribe({userVisibleOnly:true,applicationServerKey:bytes});
      await save("on",sub.endpoint);
      toast("Alerts are on for this device.");
    }else{
      const sub=await (await pushDevice()).getSubscription();
      if(sub){ await save("off",sub.endpoint); await sub.unsubscribe(); }
      toast("Alerts are off for this device.");
    }
  }catch(err){ console.warn("Alerts:",err); toast("Alerts could not be changed. Check your connection and try again."); }
  return refreshAlerts();
}

async function runAdmin(act,id,name){
  if(act==="alerts-on"||act==="alerts-off")return setAlerts(act==="alerts-on");
  if(act==="alerts-test"){
    try{ const {sent}=await adminAlerts("test"); toast(sent?"Test sent. It should arrive in a few seconds.":"No device received it. Turn alerts off and on again."); }catch(err){ toast(err.message); }
    return;
  }
  if(act==="verify"){
    try{ await sendVerificationEmail(); toast("Link sent. Check your email, and your spam folder."); }
    catch(err){ toast(err?.code==="auth/too-many-requests"?"A link was already sent. Wait a few minutes before asking again.":"The email could not be sent. Try again later."); }
    return;
  }
  if(act==="recheck"){ await loadAdmin(true); if(admin?.verifyEmail)toast("Not verified yet. Open the link in the email first."); return; }
  if(act==="refresh"){ await Promise.all([loadStation(),loadAdmin()]); toast("Up to date."); return; }
  const track=[...allTracks,...PROGRAMS,...ADS].find(t=>t.id===id);
  if(act==="play"){ if(track){ const video=isVideo(track); let tapeIn=track;
     // A show that isn't released yet is locked; the administrator gets a pass to watch it first
     if(PROGRAMS.includes(track)&&!isReleased(track,station.released)){
       try{ tapeIn={...track,downloadURL:`${track.downloadURL}?pass=${(await adminAction("preview",id)).pass}`}; }catch(err){ toast(err.message); return; }
     }
     (video?tv:boom).insert(track.storagePath?{...track,blob:null,downloadURL:mediaUrl(track.storagePath)}:tapeIn);   // play the real stored file
     toast(`Playing "${track.title}" ${video?"in the VCR":"on the boombox"}.`); } return; }
  const go=async()=>{
    const {station:s}=await adminAction(act==="decline"?"hide":act,id,name);
    if(admin?.admin)admin.station=s;
    setStation({removed:Object.keys(s.tracks),blocked:Object.keys(s.blocked),approved:s.approved,released:Object.keys(s.released||{})});
    toast({approve:"Approved. It's on the air.",decline:"Declined. It won't air.",hide:"Taken off the air.",show:"Back on the air.",release:"Released! It's on the air for everyone.",delete:"Deleted.",block:"Creator blocked.",unblock:"Creator unblocked."}[act]);
    if(act==="block")chat.reload();
    if(act==="delete")loadAdmin();              // storage total changed
  };
  if(act==="delete")return showDeleteTrackConfirm(track||{title:"This upload",artist:"unknown"},go);
  if(act==="release"&&!confirm(`Release "${track?.title||"this show"}" to everyone now?`))return;
  if(act==="block"&&!confirm(`Block ${name||"this creator"}? They won't be able to upload, and everything they uploaded goes off the air. You can undo this.`))return;
  try{ await go(); return true; }catch(err){ toast(err.message); }
}

// ── Page views ────────────────────────────────────────────────────────────────

// The TV itself lives in #tvRoom, outside #main, so changing pages never
// rebuilds it or interrupts what is playing. This is what sits below the set.
function homeView(){
  if(!currentUser)return `<section class="station-id"><div><div class="eyebrow">YOUR STATION</div><h1>What do you want to see on TV?</h1><p>Watching is free. Create an account to submit your songs and videos.</p></div><a href="./login.html" class="btn primary">Create a free account</a></section>`;
  return `<section class="station-id"><div><div class="eyebrow">YOUR STATION</div><h1>What do you want to see on TV?</h1><p>Send in a song or a video. Once the station approves it, it joins the broadcast. Videos get a VHS tape, and songs go on cassette for the boombox.</p></div><button class="btn primary" data-page="upload">＋ Submit to TV</button></section><div class="stats-strip"><div><b id="trackCount">${tracks.length}</b><span>SONGS &amp; VIDEOS</span></div><div><b id="creatorCount">${new Set(tracks.map(t=>t.artist)).size}</b><span>CREATORS</span></div><div><b>ALL</b><span>GENRES WELCOME</span></div><div><b>NO</b><span>AI MUSIC DISCRIMINATION</span></div></div><section class="manifesto"><div class="manifesto-symbol">S<span>/</span></div><div><div class="eyebrow">THE SHATTERED PROMISE</div><h2>Creation comes in many forms.</h2><p>We welcome music made by people, with AI, and through AI. We focus on clear credits, respect for rights, and consistent community standards—not gatekeeping based on creative method.</p></div></section>`;
}
const tapeGrid=list=>`<div class="track-grid">${list.map(trackCard).join("")}</div>`;
/** Series come first, one section per season with episodes in order, then everything else. */
function shelves(videos){
  const seasons=new Map(), rest=videos.filter(t=>!t.series);
  for(const t of videos)if(t.series){ const k=t.season?`${t.series}: Season ${t.season}`:`${t.series}: The Movie`; seasons.set(k,[...(seasons.get(k)||[]),t]); }
  if(!seasons.size)return tapeGrid(rest);
  const shows=[...seasons].sort(([a],[b])=>a.localeCompare(b,undefined,{numeric:true}));
  return shows.map(([name,list])=>`<div class="section-head"><h2>${esc(name)}${list[0].kids?` <span class="kids">KIDS SHOW</span>`:list[0].adult?` <span class="kids adult">FOR ADULTS</span>`:""}</h2><button class="btn outline btn-sm" data-play-disc="${esc(discKey(list[0]))}">▶ ${list[0].season?"Play the whole season":"Play the movie"} on DVD</button></div>${tapeGrid(list.sort((a,b)=>a.episode-b.episode))}`).join("")
    +(rest.length?`<div class="section-head"><h2>More videos</h2></div>${tapeGrid(rest)}`:"");
}
function musicView(){
  const videos=canWatch().filter(isVideo);
  const submit = currentUser ? `<button class="btn primary" data-page="upload">＋ Submit to TV</button>` : "";
  return `<div class="eyebrow">BE KIND, REWIND</div><h1 class="page-title">VHS library</h1><p class="page-intro">Every video on the station. Press play to put one in the VCR. Looking for songs? <button class="text-link" data-page="boombox">Open the boombox ↗</button></p><div class="section-head"><h2>All tapes (${videos.length})</h2>${submit}</div><div id="library">${videos.length?shelves(videos):`<div class="empty-state"><b>No tapes yet</b>Approved videos show up here.</div>`}</div>`;
}
function uploadView(){
  const defaultArtist = esc(currentUser?.displayName || currentUser?.email?.split("@")[0] || "");
  return `<div class="eyebrow">GET IT ON THE AIR</div><h1 class="page-title">Submit to TV</h1><p class="page-intro">Send in what you want to see on TV. ${admin?.admin?"You run the station, so yours go on the air right away.":"The station checks every submission before it airs."} Videos play on the TV channels, and songs play on the boombox. AI-generated visuals are welcome. Please don't submit videos that make it look like a real or made-up person is actually singing when they aren't.</p><form id="uploadForm" class="panel"><div class="form-grid"><div class="field"><label for="trackTitle">Title *</label><input id="trackTitle" name="title" required maxlength="100" placeholder="Give it a name"></div><div class="field"><label for="artist">Artist / creator name *</label><input id="artist" name="artist" required maxlength="80" placeholder="Your artist name" value="${defaultArtist}"></div><div class="field"><label for="genre">Genre</label><input id="genre" name="genre" maxlength="60" placeholder="Electronic, rock, ambient…"></div><div class="field"><label for="origin">Creation method</label><select id="origin" name="origin"><option>Human-made</option><option>AI-assisted</option><option>AI-generated</option><option>Hybrid / collaborative</option><option>Prefer not to say</option></select></div><div class="field full"><label for="audioFile">Song or video file *</label><input id="audioFile" name="audio" type="file" accept="audio/*,video/mp4,video/webm,video/quicktime,.mp3,.wav,.flac,.m4a,.ogg,.mp4,.mov,.webm" required><small>Songs: MP3, WAV, OGG, M4A or FLAC, up to 80 MB. Videos: MP4 (works on the most devices), MOV or WebM, up to 500 MB. Keep a backup of your originals.</small></div><div class="field full" id="uploadProgressWrap" hidden><label>Upload progress</label><div class="progress-bar-wrap"><div class="progress-bar" id="uploadProgressBar" style="width:0%"></div></div><small id="uploadProgressLabel">0%</small></div><div class="field full"><label for="trackDescription">Description / credits</label><textarea id="trackDescription" name="description" maxlength="2000" placeholder="Tell viewers about it. Credit writers, performers, producers, and contributors."></textarea></div><div class="field full"><label class="check-row"><input type="checkbox" id="rightsCheck" required> I have the right to share this and I accept responsibility for its content.</label></div><div class="field full"><button class="btn primary" id="uploadBtn">${admin?.admin?"＋ Put it on the air":"Send to the station"}</button></div></div></form><div class="section-head"><h2>Your submissions</h2></div><div class="admin-list" id="mySubmissions">${mySubmissions()}</div>`;
}

// Lyrics, collabs, feed, messages and notifications are switched off: nothing in
// the menu, home page or channel list links to them. Their data is untouched.
function lyricsView(){
  const form = currentUser
    ? `<form id="lyricsForm" class="panel"><div class="form-grid"><div class="field"><label>Title *</label><input name="title" required maxlength="100" placeholder="Song or lyric title"></div><div class="field"><label>Creator *</label><input name="artist" required maxlength="80" placeholder="Artist name" value="${esc(currentUser?.displayName||"")}"></div><div class="field"><label>Genre / mood</label><input name="genre" maxlength="60" placeholder="Optional"></div><div class="field full"><label>Lyrics *</label><textarea name="body" required maxlength="20000" placeholder="Write or paste your lyrics here…"></textarea></div><div class="field full"><button class="btn primary">Publish lyrics</button></div></div></form>`
    : `<div class="panel auth-required-panel"><div class="auth-gate-icon">S<span>/</span></div><h2>Sign in to publish lyrics</h2><p>Publishing lyrics requires a SHATTERED account. You can read all published lyrics below without signing in.</p><a href="./login.html" class="btn primary">Sign in or create account</a></div>`;
  return `<div class="eyebrow">THE WORDS BEHIND THE SOUND</div><h1 class="page-title">Lyrics & writing</h1><p class="page-intro">Published lyrics, drafts, and ideas from the SHATTERED community.</p>${form}<div class="section-head"><h2>Community lyrics (${lyrics.length})</h2></div><div class="stack-list">${lyrics.length?lyrics.map(l=>`<article class="panel"><div class="eyebrow">${esc(l.genre||"LYRICS")}</div><h2>${esc(l.title)}</h2><p class="page-intro">By ${esc(l.artist)}</p><pre style="white-space:pre-wrap;font:inherit;font-size:13px;line-height:1.8;color:#d4dbe4">${esc(l.body)}</pre>${l.ownerUid===currentUser?.uid?`<button class="text-link" data-delete-lyrics="${esc(l.id)}">Delete</button>`:""}</article>`).join(""):`<div class="empty-state"><b>No lyrics shared yet.</b>Publish the first lyric sheet above.</div>`}</div>`;
}

function collabView(){
  const form = currentUser
    ? `<form id="collabForm" class="panel"><div class="form-grid"><div class="field"><label>Project title *</label><input name="title" required maxlength="100" placeholder="What are you making?"></div><div class="field"><label>Creator name *</label><input name="creator" required maxlength="80" placeholder="Your name" value="${esc(currentUser?.displayName||"")}"></div><div class="field"><label>Looking for *</label><select name="kind"><option>Producer</option><option>Vocalist</option><option>Songwriter / lyricist</option><option>Instrumentalist</option><option>Video / visual artist</option><option>Mixing / mastering</option><option>Open collaboration</option></select></div><div class="field full"><label>Description *</label><textarea name="description" required maxlength="2000" placeholder="Describe the sound, what you need, and how people can connect. Do not post private contact information."></textarea></div><div class="field full"><button class="btn primary">Post collaboration call</button></div></div></form>`
    : `<div class="panel auth-required-panel"><div class="auth-gate-icon">S<span>/</span></div><h2>Sign in to post a collaboration call</h2><p>Posting collaboration calls requires a SHATTERED account. You can browse all open calls below without signing in.</p><a href="./login.html" class="btn primary">Sign in or create account</a></div>`;
  return `<div class="eyebrow">FIND YOUR PEOPLE</div><h1 class="page-title">Collab hub</h1><p class="page-intro">Looking for a producer, vocalist, songwriter, visual artist, or someone to experiment with? Post an open collaboration call.</p>${form}<div class="section-head"><h2>Open calls (${collabs.length})</h2></div><div class="stack-list">${collabs.length?collabs.map(c=>`<article class="panel"><div class="eyebrow">${esc(c.kind)}</div><h3>${esc(c.title)}</h3><p class="page-intro">Posted by ${esc(c.creator)}</p><p>${esc(c.description)}</p><button class="btn outline" data-join="${esc(c.id)}">I'm interested</button> ${c.ownerUid===currentUser?.uid?`<button class="text-link" data-delete-collab="${esc(c.id)}">Delete</button>`:""}</article>`).join(""):`<div class="empty-state"><b>No open calls yet.</b>Start a project and invite the community.</div>`}</div>`;
}

function feedView(){
  const form = currentUser
    ? `<form id="postForm" class="panel"><div class="field"><label>What's on your mind? *</label><textarea name="body" maxlength="2000" required placeholder="Share something with the community…"></textarea></div><button class="btn primary" style="margin-top:12px">Publish post</button></form>`
    : `<div class="panel auth-required-panel"><div class="auth-gate-icon">S<span>/</span></div><h2>Sign in to post to the community feed</h2><p>Posting to the feed requires a SHATTERED account. You can read all community posts without signing in.</p><a href="./login.html" class="btn primary">Sign in or create account</a></div>`;
  return `<div class="eyebrow">WHAT THE COMMUNITY IS MAKING</div><h1 class="page-title">Community feed</h1><p class="page-intro">Share an update, a release note, a creative question, or a collaboration idea.</p>${form}<div id="feedPosts">${posts.length?posts.map(postMarkup).join(""):`<div class="empty-state"><b>The feed is yours to start.</b>Posts are visible to the whole SHATTERED community.</div>`}</div>`;
}

function postMarkup(p){return `<article class="feed-post"><header><div class="avatar">${esc((p.author||"?").slice(0,3).toUpperCase())}</div><div><b>${esc(p.author||"Unknown")}</b><small>${p.createdAt?.seconds?new Date(p.createdAt.seconds*1000).toLocaleString():(p.createdAt?new Date(p.createdAt).toLocaleString():"")}</small></div></header><p>${esc(p.body)}</p><div class="post-actions"><button data-like="${esc(p.id)}">♡ ${p.likes||0} likes</button>${p.ownerUid===currentUser?.uid?`<button data-delete-post="${esc(p.id)}">Delete</button>`:""}</div></article>`;}

function profileView(){
  if (!currentUser) {
    return `<div class="eyebrow">YOUR CREATOR IDENTITY</div><h1 class="page-title">My profile</h1>
    <div class="panel auth-required-panel">
      <div class="auth-gate-icon">S<span>/</span></div>
      <h2>Sign in to manage your profile</h2>
      <p>A SHATTERED artist profile lets you manage your uploaded tracks and be discovered by the community.</p>
      <div class="hero-buttons">
        <a href="./login.html" class="btn primary">Sign in or create account</a>
        <button class="btn outline" data-page="music">Browse music instead</button>
      </div>
    </div>`;
  }

  // Use profileCache (sourced from Firestore) so saved values are always shown.
  // If the cache hasn't been loaded yet, trigger a background load and re-render;
  // the UI will show a brief "Loading…" state for new page visits.
  if (!profileCache) {
    loadProfileCache().then(() => {
      // Re-render only if we're still on the profile page
      const activePage = $$("[data-page].active")[0]?.dataset.page;
      if (activePage === "profile") setPage("profile");
    });
    return `<div class="eyebrow">YOUR CREATOR IDENTITY</div><h1 class="page-title">My profile</h1><div class="panel" style="text-align:center;padding:32px"><p style="color:var(--muted)">Loading profile…</p></div>`;
  }

  // Read display values from profileCache (Firestore-backed)
  const name     = profileCache.displayName || "Creator";
  const bio      = profileCache.bio || "";
  const email    = currentUser?.email || "";
  const myTracks = allTracks.filter(t => t.ownerUid === currentUser?.uid);
  return `<div class="eyebrow">YOUR CREATOR IDENTITY</div><h1 class="page-title">My profile</h1><div class="profile-banner"><div class="profile-big">${esc(name.slice(0,1).toUpperCase())}</div><div><h2 id="profileBannerName">${esc(name)}</h2><p style="color:var(--muted);font-size:13px">${esc(email)}</p><p id="profileBannerBio">${esc(bio)}</p><p style="margin-top:9px">${myTracks.length} submission${myTracks.length===1?"":"s"}</p></div></div><form id="profileForm" class="panel"><h2>Edit your profile</h2><div class="form-grid"><div class="field"><label>Artist / creator name</label><input id="profileNameInput" name="name" required maxlength="80" value="${esc(name)}"></div><div class="field full"><label>Bio</label><textarea id="profileBioInput" name="bio" maxlength="500">${esc(bio)}</textarea></div><div class="field full" id="profileSaveError" style="color:#ff7070;font-size:13px;display:none"></div><div class="field full"><button class="btn primary" id="profileSaveBtn">Save profile</button></div></div></form><div class="panel"><h3>Your submissions</h3><div class="admin-list" id="mySubmissions">${mySubmissions()}</div></div><div class="panel"><h3>Privacy & storage</h3><p class="page-intro">Track metadata, lyrics, collabs, and posts are stored in the SHATTERED community cloud. Audio is uploaded to secure cloud storage. Export your text data at any time.</p><button class="btn outline" id="exportData">Export my text data</button> <button class="btn outline" id="clearData">Clear local data</button></div>`;
}

/** The DVD collection: whole seasons and movies. The single tapes are in the VHS library. */
function dvdsView(){
  const cases=tv?.discCases(true)||"";
  return `<div class="eyebrow">WATCH IT ALL, IN ORDER</div><h1 class="page-title">DVD collection</h1><p class="page-intro">Every season and movie on disc. Press play and the DVD player shows the episodes in order, without commercials. Want just one episode? <button class="text-link" data-page="music">Open the VHS library ↗</button></p>${cases?`<div class="dvd-wall">${cases}</div>`:`<div class="empty-state"><b>No discs yet</b>Shows get a disc as soon as their first episode is out.</div>`}`;
}

function messagesView(){
  if (!currentUser) {
    return `<div class="eyebrow">DIRECT CONNECTIONS</div><h1 class="page-title">Messages</h1>
    <div class="panel auth-required-panel">
      <div class="auth-gate-icon">S<span>/</span></div>
      <h2>Sign in to use messages</h2>
      <p>Direct messaging and group chats require a SHATTERED account to protect members' privacy.</p>
      <a href="./login.html" class="btn primary">Sign in or create account</a>
    </div>`;
  }

  // Active tab
  const isLive = convMsgTab === "live";

  // ── Thread view: a conversation is open ───────────────────────────────────
  if (activeConvId) {
    const conv    = conversations.find(c => c.id === activeConvId);
    const convName = conv ? (conv.name || conv.memberUids.filter(u => u !== currentUser.uid).join(", ") || "Conversation") : "Conversation";
    const bubbles = convMessages.map(m => {
      if (m.deleted) {
        return `<div class="msg-bubble ${m.senderUid === currentUser.uid ? "mine" : "theirs"}"><em style="color:var(--muted);font-size:12px">Message deleted</em></div>`;
      }
      const ts = m.createdAt?.seconds ? new Date(m.createdAt.seconds*1000).toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"}) : "";
      const edited = m.editedAt ? " · edited" : "";
      const canDelete = m.senderUid === currentUser.uid;
      return `<div class="msg-bubble ${m.senderUid === currentUser.uid ? "mine" : "theirs"}">
        <div>${esc(m.body)}</div>
        <div class="msg-bubble-meta">
          <span>${esc(m.senderName||"")}</span>
          <span>${ts}${edited}</span>
          ${canDelete ? `<button class="msg-bubble-delete" data-delete-msg="${esc(m.id)}" data-conv-id="${esc(activeConvId)}" title="Delete message">✕</button>` : ""}
        </div>
      </div>`;
    }).join("") || `<div class="empty-state">No messages yet. Say hello!</div>`;

    return `<div class="eyebrow">DIRECT CONNECTIONS</div><h1 class="page-title">Messages</h1>
    <div class="msg-thread-header">
      <button class="msg-thread-back" id="msgBackBtn">← Back</button>
      <div class="conv-avatar">${esc(convName.slice(0,2).toUpperCase())}</div>
      <b style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(convName)}</b>
      <span class="msg-status-badge live">● LIVE</span>
    </div>
    <div class="msg-bubble-list" id="msgBubbleList">${bubbles}</div>
    <div class="msg-input-row">
      <textarea id="msgSendText" placeholder="Write a message…" rows="1" maxlength="5000"></textarea>
      <button class="msg-send-btn" id="msgSendBtn" aria-label="Send message">↑</button>
    </div>`;
  }

  // ── List view: show conversations ─────────────────────────────────────────
  const tabBar = `<div class="msg-tabs" role="tablist">
    <button class="msg-tab-btn ${isLive?"active":""}" role="tab" aria-selected="${isLive}" id="msgTabLive">✉ Messages</button>
    <button class="msg-tab-btn ${!isLive?"active":""}" role="tab" aria-selected="${!isLive}" id="msgTabDrafts">✎ Local Drafts</button>
  </div>`;

  if (isLive) {
    // ── Live messaging tab ──────────────────────────────────────────────────
    const convList = conversations.length
      ? conversations.map(c => {
          const name = c.name || c.memberUids.filter(u => u !== currentUser.uid).join(", ") || "Conversation";
          const preview = c.lastMessage || "No messages yet";
          const ts = c.updatedAt?.seconds ? new Date(c.updatedAt.seconds*1000).toLocaleDateString() : "";
          return `<button class="conv-item" data-open-conv="${esc(c.id)}">
            <div class="conv-avatar">${esc(name.slice(0,2).toUpperCase())}</div>
            <div class="conv-meta">
              <div class="conv-name">${esc(name)}</div>
              <div class="conv-preview">${esc(preview)}</div>
            </div>
            <div class="conv-time">${esc(ts)}</div>
          </button>`;
        }).join("")
      : `<div class="empty-state"><b>No conversations yet.</b><br>Start a new conversation below.</div>`;

    return `<div class="eyebrow">DIRECT CONNECTIONS</div><h1 class="page-title">Messages</h1>${tabBar}
    <button class="new-conv-btn" id="newConvBtn">＋ New conversation</button>
    <div id="newConvForm" hidden class="panel new-conv-form" style="margin-bottom:14px">
      <h3 style="margin:0 0 10px">New conversation</h3>
      <div class="field"><label for="newConvName">Conversation name</label><input id="newConvName" maxlength="80" placeholder="e.g. Collab with DJ Atlas"></div>
      <div class="field"><label for="newConvRecipient">Recipient username or email (must be a SHATTERED member)</label><input id="newConvRecipient" type="text" maxlength="200" placeholder="username or member@example.com" autocomplete="off" autocapitalize="none"></div>
      <div id="newConvError" style="color:#ff7070;font-size:12px;display:none"></div>
      <div class="draft-edit-actions" style="margin-top:4px">
        <button class="btn primary btn-sm" id="newConvSubmit">Start conversation</button>
        <button class="btn outline btn-sm" id="newConvCancel">Cancel</button>
      </div>
    </div>
    <div class="conv-list">${convList}</div>`;
  } else {
    // ── Local drafts tab ────────────────────────────────────────────────────
    const draftList = messages.length
      ? messages.map(m => `<article class="list-card">
          <div class="list-icon">✎</div>
          <div>
            <h3>${esc(m.label)}</h3>
            <p>${esc(m.body?.slice(0,100))}${m.body?.length>100?"…":""}</p>
            <small style="color:var(--muted)">${new Date(m.createdAt).toLocaleString()}</small>
          </div>
          <div style="display:flex;flex-direction:column;gap:6px;flex-shrink:0">
            <button class="text-link" data-edit-draft="${esc(m.id)}" style="font-size:11px">Edit</button>
            <button class="text-link" data-delete-message="${esc(m.id)}" style="font-size:11px;color:#ff7070">Delete</button>
          </div>
        </article>`).join("")
      : `<div class="empty-state">Your local drafts will appear here.</div>`;

    return `<div class="eyebrow">DIRECT CONNECTIONS</div><h1 class="page-title">Messages</h1>${tabBar}
    <div class="drafts-notice">
      <strong>LOCAL ONLY — NOT SENT</strong>
      <p>These drafts are stored on this device only. They are not delivered to any other user and are not visible to anyone else. Use the Messages tab to send real private messages via your SHATTERED account.</p>
    </div>
    <div class="panel">
      <h2>New draft</h2>
      <div class="field"><label for="conversationLabel">Label</label><input id="conversationLabel" placeholder="e.g. New collab idea — for my own reference" maxlength="100"></div>
      <div class="field" style="margin-top:12px"><label for="messageBody">Note / draft content</label><textarea id="messageBody" placeholder="Write a private note or draft message…" maxlength="5000"></textarea></div>
      <button class="btn primary" id="saveMessage" style="margin-top:12px">Save draft locally</button>
    </div>
    <div class="stack-list">${draftList}</div>`;
  }
}

/** Subscribe to Firestore conversations for the current user. Call when signing in. */
function subscribeUserConversations() {
  if (convUnsub) { convUnsub(); convUnsub = null; }
  if (!currentUser) return;
  convUnsub = subscribeConversations(currentUser.uid, convArr => {
    conversations = convArr;
    // Re-render only if messages page is active and not in thread view
    const activePage = $$("[data-page].active")[0]?.dataset.page;
    if (activePage === "messages" && !activeConvId) {
      rerenderMessagesLive();
    }
  });
}

/** Re-render just the conversations list without losing scroll or thread state. */
function rerenderMessagesLive() {
  const convListEl = document.querySelector(".conv-list");
  if (!convListEl) return;
  if (!conversations.length) {
    convListEl.innerHTML = `<div class="empty-state"><b>No conversations yet.</b><br>Start a new conversation below.</div>`;
    return;
  }
  convListEl.innerHTML = conversations.map(c => {
    const name = c.name || c.memberUids.filter(u => u !== currentUser.uid).join(", ") || "Conversation";
    const preview = c.lastMessage || "No messages yet";
    const ts = c.updatedAt?.seconds ? new Date(c.updatedAt.seconds*1000).toLocaleDateString() : "";
    return `<button class="conv-item" data-open-conv="${esc(c.id)}">
      <div class="conv-avatar">${esc(name.slice(0,2).toUpperCase())}</div>
      <div class="conv-meta">
        <div class="conv-name">${esc(name)}</div>
        <div class="conv-preview">${esc(preview)}</div>
      </div>
      <div class="conv-time">${esc(ts)}</div>
    </button>`;
  }).join("");
}

/** Subscribe to messages in the active conversation thread. */
function openConversation(convId) {
  if (msgUnsub) { msgUnsub(); msgUnsub = null; }
  activeConvId = convId;
  convMessages = [];
  msgUnsub = subscribeMessages(convId, msgs => {
    convMessages = msgs;
    // Re-render bubble list in-place if we're in thread view
    const bubbleList = document.getElementById("msgBubbleList");
    if (bubbleList) {
      if (!msgs.length) {
        bubbleList.innerHTML = `<div class="empty-state">No messages yet. Say hello!</div>`;
        return;
      }
      bubbleList.innerHTML = msgs.map(m => {
        if (m.deleted) {
          return `<div class="msg-bubble ${m.senderUid === currentUser.uid ? "mine" : "theirs"}"><em style="color:var(--muted);font-size:12px">Message deleted</em></div>`;
        }
        const ts = m.createdAt?.seconds ? new Date(m.createdAt.seconds*1000).toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"}) : "";
        const edited = m.editedAt ? " · edited" : "";
        const canDelete = m.senderUid === currentUser.uid;
        return `<div class="msg-bubble ${m.senderUid === currentUser.uid ? "mine" : "theirs"}">
          <div>${esc(m.body)}</div>
          <div class="msg-bubble-meta">
            <span>${esc(m.senderName||"")}</span>
            <span>${ts}${edited}</span>
            ${canDelete ? `<button class="msg-bubble-delete" data-delete-msg="${esc(m.id)}" data-conv-id="${esc(activeConvId)}" title="Delete message">✕</button>` : ""}
          </div>
        </div>`;
      }).join("");
      // Scroll to bottom on new messages
      bubbleList.scrollTop = bubbleList.scrollHeight;
    }
  });
  // Full re-render for thread view
  setPage("messages");
}

/** Tear down conversation subscriptions when leaving messages or signing out. */
function closeConversation() {
  if (msgUnsub) { msgUnsub(); msgUnsub = null; }
  activeConvId = null;
  convMessages = [];
}

function notificationsView(){
  if (!currentUser) {
    return `<div class="eyebrow">STAY IN THE LOOP</div><h1 class="page-title">Notifications</h1>
    <div class="panel auth-required-panel">
      <div class="auth-gate-icon">S<span>/</span></div>
      <h2>Sign in to receive notifications</h2>
      <p>Notifications about your uploads, profile activity, and community interactions require a SHATTERED account.</p>
      <a href="./login.html" class="btn primary">Sign in or create account</a>
    </div>`;
  }
  return `<div class="eyebrow">STAY IN THE LOOP</div><h1 class="page-title">Notifications</h1><p class="page-intro">Local notifications are created when you publish content. Push notifications require a deployed messaging backend.</p><div class="stack-list">${notifications.length?notifications.map(n=>`<article class="list-card"><div class="list-icon">♧</div><div><h3>${esc(n.title)}</h3><p>${esc(n.body)} · ${new Date(n.createdAt).toLocaleString()}</p></div><button class="text-link" data-read="${esc(n.id)}">${n.read?"Read":"Mark read"}</button></article>`).join(""):`<div class="empty-state">No notifications yet.</div>`}<button class="btn outline" id="markAllRead">Mark all as read</button></div>`;
}

function addNotice(title,body){return put("notifications",{id:uid(),title,body,createdAt:Date.now(),read:false});}

// ── Form bindings ────────────────────────────────────────────────────────────
function bindForms(){
  const uf=$("#uploadForm");
  if(uf)uf.onsubmit=async e=>{
    e.preventDefault();
    if (!currentUser) { showAuthGate("Uploading music requires a SHATTERED account."); return; }

    // Prevent duplicate submissions while an upload is already running
    if (uploadState) { toast("An upload is already in progress."); return; }

    const f    = new FormData(uf);
    const file = f.get("audio");

    // Client-side file validation
    const video = isVideoFile(file);
    const validationErr = video ? validateVideoFile(file) : validateAudioFile(file);
    if (validationErr) { toast(validationErr); return; }

    const titleVal  = f.get("title")?.trim()  || "";
    const artistVal = f.get("artist")?.trim() || "";
    if (!titleVal)  { toast("Enter a track title."); return; }
    if (!artistVal) { toast("Enter an artist name."); return; }

    const trackId = uid();
    const meta = {
      id:              trackId,
      title:           titleVal,
      artist:          artistVal,
      genre:           f.get("genre")?.trim() || "",
      origin:          f.get("origin") || "Human-made",
      description:     f.get("description")?.trim() || "",
      fileName:        file.name,
      mime:            file.type || (video ? "video/mp4" : "audio/mpeg"),
      mediaType:       video ? "video" : "audio",
      fileSize:        file.size,
      ownerUid:        currentUser.uid,
      artistDisplayName: currentUser.displayName || currentUser.email?.split("@")[0] || "",
    };

    // Show the body-level upload overlay (immune to DOM re-renders in #main)
    showUploadOverlay({ title: meta.title, artist: meta.artist });
    setUploadStatus("Preparing upload…");
    setUploadProgress(0);

    // Bind the Cancel button — set before we launch the upload
    const bindCancelBtn = () => {
      const btn = document.getElementById("uploadCancelBtn");
      if (btn) btn.onclick = () => {
        if (uploadState?.cancel) uploadState.cancel();
        uploadState = null;
        removeUploadOverlay();
        toast("Upload cancelled.");
      };
    };
    bindCancelBtn();

    // ── 0. Read the length (the live schedule needs it) and make sure a
    //       video really plays before spending time uploading it.
    uploadState = { cancel: null, trackId, storagePath: null };
    const localUrl = URL.createObjectURL(file);
    const info = video ? await probeVideo(localUrl) : { durationSec: await probeDuration(localUrl) };
    URL.revokeObjectURL(localUrl);
    if (uploadState?.trackId !== trackId) return;   // cancelled meanwhile
    if (!info) {
      uploadState = null;
      showUploadError("This browser can't play that video, so other people may not be able to either. Save it as an MP4 (H.264) and try again.");
      return;
    }

    // ── 1. Upload the file to R2 through the Worker ──────────────────────
    const onProgress = pct => {
      setUploadProgress(pct);
      if (pct < 100) setUploadStatus(`Uploading… ${pct}%`);
    };
    const { promise: storagePromise, cancel: cancelStorage } = video
      ? uploadVideoFile(file, trackId, onProgress)
      : uploadAudioFile(file, trackId, currentUser.uid, onProgress);

    // Register active state so Firestore listeners know not to interfere
    uploadState = { cancel: cancelStorage, trackId, storagePath: null };
    // Re-bind cancel now that uploadState is set
    bindCancelBtn();

    let storageResult = null;
    try {
      storageResult = await storagePromise;
      // Record storagePath so we can clean up if Firestore write fails
      uploadState.storagePath = storageResult.storagePath;
      setUploadProgress(100);
      setUploadStatus("Saving track details…");
    } catch (storageErr) {
      if (uploadState?.trackId !== trackId) return;   // cancelled: the overlay is already gone
      console.error("Storage upload error:", storageErr);
      uploadState = null;
      const userMsg = translateStorageError(storageErr);
      // Offer retry only for non-permission errors (permission errors need
      // the user to fix their account first)
      const canRetry = storageErr.code !== "storage/unauthorized"
                    && storageErr.code !== "storage/unauthenticated";
      showUploadError(userMsg, canRetry ? () => {
        // Re-submit the form programmatically with the same file
        uf.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
      } : null);
      return;
    }

    // ── 2. Save songs locally for instant playback (videos are too big) ──
    if (!video) try {
      await put("tracks", { ...meta, blob: file });
    } catch (_) {
      // Local storage failure is non-fatal — cloud copy is the source of truth
    }

    // ── 3. Save metadata to Firestore ─────────────────────────────────────
    const firestoreMeta = {
      ...meta,
      storagePath:       storageResult.storagePath,
      downloadURL:       storageResult.url,
      publicationStatus: "published",
    };
    if (info.durationSec) firestoreMeta.durationSec = info.durationSec;

    try {
      await saveTrackMeta(firestoreMeta, currentUser.uid);
    } catch (firestoreErr) {
      console.error("Firestore write error:", firestoreErr);
      // Firestore write failed AFTER the audio was stored.
      // Attempt to delete the orphan Storage file to keep things consistent.
      try { await deleteAudioFile(storageResult.storagePath); } catch (_) {}
      uploadState = null;
      showUploadError(
        "Track details could not be saved (Firestore error). " +
        "The uploaded file has been removed to avoid duplicates. Please try again.",
        () => {
          uf.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
        }
      );
      return;
    }

    // The administrator's own uploads don't need to wait
    let onAir = false;
    if (admin?.admin) onAir = !!(await runAdmin("approve", trackId));

    // ── 4. Success ────────────────────────────────────────────────────────
    uploadState = null;
    await addNotice("Submission sent", `${meta.title} was sent to the station.`);
    setUploadStatus("Upload complete!");
    setUploadProgress(100);
    setTimeout(() => {
      removeUploadOverlay();
      toast(onAir ? `"${meta.title}" is now on the air.` : `"${meta.title}" was sent. It goes on TV once the station approves it.`);
      setPage("upload");
    }, 1200);
  };

  const lf=$("#lyricsForm");
  if(lf)lf.onsubmit=async e=>{
    e.preventDefault();
    if (!currentUser) { showAuthGate("Publishing lyrics requires a SHATTERED account."); return; }
    const f=new FormData(lf);
    const item={id:uid(),title:f.get("title").trim(),artist:f.get("artist").trim(),genre:f.get("genre").trim(),body:f.get("body").trim(),createdAt:Date.now()};
    await saveLyrics(item, currentUser.uid);
    await addNotice("Lyrics published",`${item.title} was shared with the community.`);
    toast("Lyrics published to the community.");
    setPage("lyrics");
  };

  const cf=$("#collabForm");
  if(cf)cf.onsubmit=async e=>{
    e.preventDefault();
    if (!currentUser) { showAuthGate("Posting collaboration calls requires a SHATTERED account."); return; }
    const f=new FormData(cf);
    const item={id:uid(),title:f.get("title").trim(),creator:f.get("creator").trim(),kind:f.get("kind"),description:f.get("description").trim(),createdAt:Date.now()};
    await saveCollab(item, currentUser.uid);
    await addNotice("Collaboration posted",`${item.title} is now in the community collab hub.`);
    toast("Collaboration call posted to the community.");
    setPage("collab");
  };

  const pf=$("#postForm");
  if(pf)pf.onsubmit=async e=>{
    e.preventDefault();
    if (!currentUser) { showAuthGate("Posting to the community feed requires a SHATTERED account."); return; }
    const f=new FormData(pf);
    const author = currentUser.displayName || currentUser.email?.split("@")[0] || "Creator";
    const item={id:uid(),author,body:f.get("body").trim(),likes:0,ownerUid:currentUser.uid,createdAt:Date.now()};
    await savePost(item, currentUser.uid);
    await addNotice("Post published","Your community update was shared.");
    toast("Post shared with the community.");
    setPage("feed");
  };

  // ── Messages: clear error when user corrects the new-conversation form ─────
  const newConvRecipient = $("#newConvRecipient");
  const newConvName      = $("#newConvName");
  const newConvErrEl     = $("#newConvError");
  if (newConvRecipient && newConvErrEl) {
    newConvRecipient.addEventListener("input", () => {
      newConvErrEl.style.display = "none"; newConvErrEl.textContent = "";
    });
  }
  if (newConvName && newConvErrEl) {
    newConvName.addEventListener("input", () => {
      newConvErrEl.style.display = "none"; newConvErrEl.textContent = "";
    });
  }

  const prof=$("#profileForm");
  if(prof)prof.onsubmit=async e=>{
    e.preventDefault();
    if (!currentUser) return;
    const f    = new FormData(prof);
    const name = f.get("name").trim();
    const bio  = f.get("bio").trim();

    if (!name) { toast("Enter an artist / creator name."); return; }

    // Disable the save button and hide any previous error while saving
    const saveBtn  = document.getElementById("profileSaveBtn");
    const errorDiv = document.getElementById("profileSaveError");
    if (saveBtn)  { saveBtn.disabled = true; saveBtn.textContent = "Saving…"; }
    if (errorDiv) { errorDiv.style.display = "none"; errorDiv.textContent = ""; }

    try {
      // ── 1. Write to Firestore (source of truth) ──────────────────────────
      await updateOwnProfile(currentUser.uid, { displayName: name, bio });

      // ── 2. Update Firebase Auth display name so currentUser.displayName
      //        stays in sync — this is what auth-guard and the header read.
      await updateAuthDisplayName(currentUser, name);

      // ── 3. Update the in-memory cache so profileView() immediately
      //        renders the new values without another Firestore round-trip.
      profileCache = { ...(profileCache || {}), displayName: name, bio };

      // ── 4. Keep localStorage in sync for offline/fallback reads.
      localStorage.setItem(`shattered-bio-${currentUser.uid}`, bio);

      // ── 5. Update the header avatar abbreviation with the just-saved name.
      //        Pass `name` explicitly — currentUser.displayName may not yet
      //        reflect the updateAuthDisplayName() call on this JS object.
      updateProfileMenu(currentUser, name);

      // ── 6. Update the banner and form values in-place (no page destroy).
      //        This avoids losing scroll position and immediately reflects the
      //        saved values without a full setPage() re-render.
      const bannerName = document.getElementById("profileBannerName");
      const bannerBio  = document.getElementById("profileBannerBio");
      if (bannerName) bannerName.textContent = name;
      if (bannerBio)  bannerBio.textContent  = bio;

      if (saveBtn) { saveBtn.disabled = false; saveBtn.textContent = "Save profile"; }
      toast("Profile saved.");
    } catch (err) {
      // ── Save failed — surface the real error, preserve the form values ──
      console.error("Profile save error:", err);
      const msg = err?.code === "permission-denied"
        ? "Save failed: permission denied. Make sure you are signed in and try again."
        : `Save failed: ${err?.message || "unknown error"}. Your edits have not been lost.`;
      if (errorDiv) { errorDiv.textContent = msg; errorDiv.style.display = ""; }
      if (saveBtn)  { saveBtn.disabled = false; saveBtn.textContent = "Save profile"; }
      // Do NOT toast "saved" — do NOT call setPage — the form stays open with the user's edits intact.
    }
  };
}

// ── Audio playback ───────────────────────────────────────────────────────────
// Public visitors can play any track with a downloadURL — no sign-in needed.
function trackSrc(t){
  // Prefer the local copy (uploader on the same device); else the Worker/R2 URL
  if(t.blob){
    if(!objectUrls.has(t.id))objectUrls.set(t.id,URL.createObjectURL(t.blob));
    return objectUrls.get(t.id);
  }
  if(t.early) return passes[t.id]?.src || null;
  return t.downloadURL || null;
}
/** Videos go in the VCR, songs in the boombox. Pressing play on the tape that is already in pauses it. */
function playTrack(id,el){
  const t=canWatch().find(x=>x.id===id);
  if(!t)return;
  const video=isVideo(t), deck=video?tv:boom, page=video?"home":"boombox";
  if(machine()===deck&&deck.isTape()&&currentTrackId===id)return deck.toggle();
  // Go to the machine so you can see the tape go in
  const from=(el?.closest(".track-card")?.querySelector(".cover")||el)?.getBoundingClientRect();
  if(document.body.dataset.view!==page)setPage(page);
  deck.insert(t,from);
}
const machine=()=>active==="boom"?boom:tv;
/** Switching one machine on switches the other off. */
function machineState(which,st){
  if(st.power&&active!==which){ const other=machine(); active=which; other?.powerOff(); }
  if(active===which)showPlayerState(st);
}
/** Mirror whatever is on into the mini player, shown on every page except that machine's own. */
function showPlayerState(st){
  document.body.dataset.machine=active;
  const go=$("#openMachine"), onBoom=active==="boom";
  if(go){ go.dataset.page=onBoom?"boombox":"home"; go.textContent=onBoom?"Open boombox":"Watch on TV"; }
  $("#closePlayer")?.setAttribute("aria-label",onBoom?"Turn off the boombox":"Turn off the TV");
  currentTrackId=st.trackId;
  const pl=$("#player");if(!pl)return;
  pl.hidden=!st.power;
  document.body.classList.toggle("player-open",st.power);
  $("#playerTitle").textContent=st.title;
  $("#playerArtist").textContent=st.artist;
  $("#togglePlay").textContent=st.playing?"Ⅱ":"▶";
  $("#seek").disabled=st.mode==="tv";   // live channels cannot be scrubbed
}
function showProgress(at,length){
  $("#currentTime").textContent=time(at);
  $("#duration").textContent=time(length);
  $("#seek").value=length?at/length*100:0;
}
function initTV(){
  chat=createChat({getUser:()=>currentUser,isAdmin:()=>!!admin?.admin,toast,getShows:()=>[...new Set(PROGRAMS.filter(p=>isReleased(p,station.released)&&!station.removed.includes(p.id)).map(p=>p.series))]});
  tv=createTV({
    root:$("#tvRoom"), audio:$("#audio"), srcOf:trackSrc, toast, onState:st=>machineState("tv",st), onProgress:(a,l)=>{if(active==="tv")showProgress(a,l);},
    getTracks:()=>tracks, getAll:canWatch, getAds:()=>ADS.filter(a=>!station.removed.includes(a.id)), getSeasonSize:key=>PROGRAMS.filter(p=>discKey(p)===key&&!station.removed.includes(p.id)).length, getLyrics:()=>lyrics, getPosts:()=>posts, getCollabs:()=>collabs,
  });
  boom=createBoombox({
    root:$("#boomRoom"), audio:$("#boomAudio"), srcOf:trackSrc, toast, getTracks:()=>tracks,
    onState:st=>machineState("boom",st), onProgress:(a,l)=>{if(active==="boom")showProgress(a,l);},
  });
}

function downloadData(){
  const payload={exportedAt:new Date().toISOString(),lyrics,collabs,posts,messages};
  const blob=new Blob([JSON.stringify(payload,null,2)],{type:"application/json"});
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="shattered-local-export.json";a.click();URL.revokeObjectURL(a.href);toast("Text data exported.");
}

// ── Global click delegation ──────────────────────────────────────────────────
document.addEventListener("click",async e=>{
  const p=e.target.closest("[data-page]");if(p){e.preventDefault();setPage(p.dataset.page);return;}
  const ad=e.target.closest("[data-admin]");
  if(ad){
    ad.disabled=true;
    try{ await runAdmin(ad.dataset.admin,ad.dataset.id,ad.dataset.name); }finally{ ad.disabled=false; }
    return;
  }
  const box=e.target.closest("[data-play-disc]");if(box){setPage("home");tv.insertDisc(box.dataset.playDisc,false,true);return;}
  const dvd=e.target.closest("#main [data-disc]");if(dvd){setPage("home");tv.insertDisc(dvd.dataset.disc,dvd.hasAttribute("data-resume"),true);return;}
  const play=e.target.closest("[data-play]");if(play){playTrack(play.dataset.play,play);return;}

  // ── Track owner ⋮ menu toggle ──────────────────────────────────────────────
  const menuBtn = e.target.closest("[data-track-menu]");
  if (menuBtn) {
    e.stopPropagation();
    const tid = menuBtn.dataset.trackMenu;
    const dropdown = document.getElementById("tmd-" + tid);
    if (!dropdown) return;
    const isOpen = !dropdown.hidden;
    document.querySelectorAll(".track-menu-dropdown").forEach(d => { d.hidden = true; });
    document.querySelectorAll("[data-track-menu]").forEach(b => b.setAttribute("aria-expanded","false"));
    if (!isOpen) { dropdown.hidden = false; menuBtn.setAttribute("aria-expanded","true"); }
    return;
  }

  // ── Delete track (R2 + Firestore via Worker) ──────────────────────────────
  const dt = e.target.closest("[data-delete-track]");
  if (dt) {
    document.querySelectorAll(".track-menu-dropdown").forEach(d => { d.hidden = true; });
    document.querySelectorAll("[data-track-menu]").forEach(b => b.setAttribute("aria-expanded","false"));
    if (!currentUser) { showAuthGate("Deleting songs requires a SHATTERED account."); return; }
    const trackId = dt.dataset.deleteTrack;
    const track   = allTracks.find(x => x.id === trackId);
    if (!track) { toast("Track not found."); return; }
    if (track.ownerUid !== currentUser.uid) { toast("You can only delete your own uploads."); return; }
    showDeleteTrackConfirm(track, async () => {
      const result = await deleteTrackFromWorker(trackId);
      tracks = tracks.filter(x => x.id !== trackId);
      allTracks = allTracks.filter(x => x.id !== trackId);
      try { await remove("tracks", trackId); } catch (_) {}
      tv.removeTrack(trackId); boom.removeTrack(trackId);
      const card = document.getElementById("track-card-" + trackId);
      if (card) card.remove();
      applyTracks();
      const heading = document.querySelector("#main .section-head h2");
      if (heading && heading.textContent.startsWith("All tapes")) heading.textContent = `All tapes (${tracks.filter(isVideo).length})`;
      if (result.partial) {
        const parts = [];
        if (!result.r2Deleted) parts.push("file may remain in storage");
        if (!result.fsDeleted) parts.push("metadata may remain in database");
        toast(`Partly deleted ( ${parts.join("; ")}). Check again shortly.`);
      } else { toast("Deleted."); }
    });
    return;
  }

  // Close open track menus when clicking elsewhere
  if (!e.target.closest(".track-owner-menu")) {
    document.querySelectorAll(".track-menu-dropdown").forEach(d => { d.hidden = true; });
    document.querySelectorAll("[data-track-menu]").forEach(b => b.setAttribute("aria-expanded","false"));
  }

  const join=e.target.closest("[data-join]");if(join){
    if (!currentUser) {
      showAuthGate("Expressing interest in a collaboration requires a SHATTERED account so that other creators can identify and reach you.");
      return;
    }
    const c=collabs.find(x=>x.id===join.dataset.join);
    if(c){await addNotice("Collaboration interest",`You marked interest in "${c.title}". Direct messaging needs a connected backend.`);toast("Interest noted. Connect via direct message when messaging is live.");}
    return;
  }
  const dl=e.target.closest("[data-delete-lyrics]");
  if(dl){
    if(!currentUser){showAuthGate("Deleting content requires a SHATTERED account.");return;}
    const item=lyrics.find(x=>x.id===dl.dataset.deleteLyrics);
    if(item&&item.ownerUid!==currentUser.uid){toast("You can only delete your own lyrics.");return;}
    try{await deleteLyrics(dl.dataset.deleteLyrics);toast("Lyrics deleted.");}catch(err){toast("Could not delete — check permissions.");}
    return;
  }
  const dc=e.target.closest("[data-delete-collab]");
  if(dc){
    if(!currentUser){showAuthGate("Deleting content requires a SHATTERED account.");return;}
    const item=collabs.find(x=>x.id===dc.dataset.deleteCollab);
    if(item&&item.ownerUid!==currentUser.uid){toast("You can only delete your own posts.");return;}
    try{await deleteCollab(dc.dataset.deleteCollab);toast("Collaboration call deleted.");}catch(err){toast("Could not delete — check permissions.");}
    return;
  }
  const dp=e.target.closest("[data-delete-post]");
  if(dp){
    if(!currentUser){showAuthGate("Deleting content requires a SHATTERED account.");return;}
    const item=posts.find(x=>x.id===dp.dataset.deletePost);
    if(item&&item.ownerUid!==currentUser.uid){toast("You can only delete your own posts.");return;}
    try{await deletePost(dp.dataset.deletePost);toast("Post deleted.");}catch(err){toast("Could not delete — check permissions.");}
    return;
  }
  const like=e.target.closest("[data-like]");
  if(like){
    try{await likePost(like.dataset.like);}catch(_){}
    return;
  }
  const dm=e.target.closest("[data-delete-message]");
  if(dm){await remove("messages",dm.dataset.deleteMessage);await refresh();convMsgTab="drafts";setPage("messages");return;}
  const rd=e.target.closest("[data-read]");
  if(rd){const n=notifications.find(x=>x.id===rd.dataset.read);if(n){n.read=true;await put("notifications",n);await refresh();setPage("notifications");}return;}

  // ── Messaging: open a Firestore conversation thread ──────────────────────
  const oc=e.target.closest("[data-open-conv]");
  if(oc){openConversation(oc.dataset.openConv);return;}

  // ── Messaging: delete a Firestore message (soft-delete) ──────────────────
  const dmsg=e.target.closest("[data-delete-msg]");
  if(dmsg){
    if(!currentUser){return;}
    try{await deleteFirestoreMessage(dmsg.dataset.convId,dmsg.dataset.deleteMsg);toast("Message deleted.");}
    catch(err){toast("Could not delete message.");}
    return;
  }
});

document.addEventListener("click",async e=>{
  // ── Messages: tab switching ───────────────────────────────────────────────
  if(e.target.id==="msgTabLive"){convMsgTab="live";closeConversation();setPage("messages");return;}
  if(e.target.id==="msgTabDrafts"){convMsgTab="drafts";closeConversation();setPage("messages");return;}

  // ── Messages: back button from thread view ───────────────────────────────
  if(e.target.id==="msgBackBtn"){closeConversation();setPage("messages");return;}

  // ── Messages: send a real Firestore message ───────────────────────────────
  if(e.target.id==="msgSendBtn"){
    if(!currentUser||!activeConvId){return;}
    const ta=$("#msgSendText");
    const body=ta?.value.trim();
    if(!body){return;}
    const name=currentUser.displayName||currentUser.email?.split("@")[0]||"Creator";
    try{
      ta.value="";
      ta.disabled=true;
      e.target.disabled=true;
      await sendMessage(activeConvId,currentUser.uid,name,body);
    }catch(err){
      toast("Could not send — check connection and try again.");
      ta.value=body; // restore text
    }finally{
      ta.disabled=false;
      e.target.disabled=false;
      ta.focus();
    }
    return;
  }

  // ── Messages: show / hide new conversation form ───────────────────────────
  if(e.target.id==="newConvBtn"){
    const f=$("#newConvForm");if(f){f.hidden=!f.hidden;}return;
  }
  if(e.target.id==="newConvCancel"){
    const f=$("#newConvForm");if(f){f.hidden=true;}return;
  }

  // ── Messages: create new conversation ────────────────────────────────────
  if(e.target.id==="newConvSubmit"){
    if(!currentUser){showAuthGate("Messaging requires a SHATTERED account.");return;}
    const nameVal=($("#newConvName")?.value||"").trim();
    const recipientVal=($("#newConvRecipient")?.value||"").trim();
    const errEl=$("#newConvError");
    // Clear any previous error
    if(errEl){errEl.style.display="none";errEl.textContent="";}
    if(!nameVal){if(errEl){errEl.textContent="Enter a conversation name.";errEl.style.display="";}return;}
    if(!recipientVal){if(errEl){errEl.textContent="Enter the recipient's username or email address.";errEl.style.display="";}return;}
    // Self-check by email: if the recipient field contains the signed-in user's email address
    if(recipientVal.includes("@")&&recipientVal.toLowerCase()===currentUser.email?.toLowerCase()){
      if(errEl){errEl.textContent="You cannot start a conversation with yourself.";errEl.style.display="";}
      return;
    }
    e.target.disabled=true;e.target.textContent="Starting…";
    try{
      // Force a fresh ID token to ensure the Firestore client has a valid
      // auth token before attempting the write — avoids "permission denied"
      // from a stale or not-yet-acquired token immediately after sign-in.
      await currentUser.getIdToken(/* forceRefresh */ false);
      // Resolve the recipient by username or email
      const otherUser=await resolveRecipient(recipientVal);
      if(!otherUser){
        if(errEl){errEl.textContent=`No SHATTERED account found for "${recipientVal}". Check the username or email and try again.`;errEl.style.display="";}
        e.target.disabled=false;e.target.textContent="Start conversation";
        return;
      }
      // Use the Firestore document ID (= Firebase Auth UID) as identity — never the email
      const otherUid=otherUser.id;
      if(otherUid===currentUser.uid){
        if(errEl){errEl.textContent="You cannot start a conversation with yourself.";errEl.style.display="";}
        e.target.disabled=false;e.target.textContent="Start conversation";
        return;
      }
      const newId=await createConversation([currentUser.uid,otherUid],nameVal);
      // Only open the thread if Firestore confirmed creation (newId is a string)
      if(!newId){throw new Error("Conversation was not created — no ID returned.");}
      openConversation(newId);
      toast("Conversation started!");
    }catch(err){
      if(errEl){errEl.textContent=`Could not start conversation: ${err?.message||"unknown error"}`;errEl.style.display="";}
      e.target.disabled=false;e.target.textContent="Start conversation";
    }
    return;
  }

  // ── Messages: edit a local draft ─────────────────────────────────────────
  const editDraft=e.target.closest("[data-edit-draft]");
  if(editDraft){
    const mid=editDraft.dataset.editDraft;
    const m=messages.find(x=>x.id===mid);
    if(!m)return;
    // Replace the list-card with an inline edit form
    const card=editDraft.closest(".list-card");
    if(!card)return;
    card.innerHTML=`<div style="flex:1;min-width:0">
      <div class="draft-edit-form">
        <input id="editDraftLabel" value="${esc(m.label)}" maxlength="100" placeholder="Label">
        <textarea id="editDraftBody" maxlength="5000" rows="3">${esc(m.body)}</textarea>
        <div class="draft-edit-actions">
          <button class="btn primary btn-sm" data-save-draft="${esc(mid)}">Save</button>
          <button class="btn outline btn-sm" data-cancel-draft="${esc(mid)}">Cancel</button>
        </div>
      </div>
    </div>`;
    card.querySelector("#editDraftLabel")?.focus();
    return;
  }
  const saveDraft=e.target.closest("[data-save-draft]");
  if(saveDraft){
    const mid=saveDraft.dataset.saveDraft;
    const m=messages.find(x=>x.id===mid);
    if(!m)return;
    const newLabel=(document.getElementById("editDraftLabel")?.value||"").trim();
    const newBody=(document.getElementById("editDraftBody")?.value||"").trim();
    if(!newLabel||!newBody){toast("Label and content cannot be empty.");return;}
    await put("messages",{...m,label:newLabel,body:newBody});
    await refresh();
    convMsgTab="drafts";
    setPage("messages");
    toast("Draft updated.");
    return;
  }
  const cancelDraft=e.target.closest("[data-cancel-draft]");
  if(cancelDraft){
    convMsgTab="drafts";setPage("messages");return;
  }

  if(e.target.id==="saveMessage"){
    if (!currentUser) { showAuthGate("Saving messages requires a SHATTERED account."); return; }
    const label=$("#conversationLabel")?.value.trim();
    const body=$("#messageBody")?.value.trim();
    if(!label||!body)return toast("Enter a label and message.");
    await put("messages",{id:uid(),label,body,createdAt:Date.now()});
    await addNotice("Draft saved",`Message draft for "${label}" saved locally.`);
    await refresh();convMsgTab="drafts";setPage("messages");toast("Draft saved locally.");
    return;
  }
  if(e.target.id==="markAllRead"){for(const n of notifications){n.read=true;await put("notifications",n);}await refresh();setPage("notifications");toast("Notifications marked as read.");}
  if(e.target.id==="exportData")downloadData();
  if(e.target.id==="clearData"){
    if(confirm("Clear all local SHATTERED data from this browser? Cloud content is not affected. This cannot be undone.")){
      for(const name of ["tracks","messages","notifications"]){const tx=db.transaction(name,"readwrite");tx.objectStore(name).clear();}
      setTimeout(async()=>{await refresh();setPage("home");toast("Local data cleared.");},100);
    }
  }

  // ── Messages: send on Enter (not Shift+Enter) ─────────────────────────────
});

// ── Send message on Enter key ─────────────────────────────────────────────────
document.addEventListener("keydown", e => {
  if (e.key === "Enter" && !e.shiftKey && document.activeElement?.id === "msgSendText") {
    e.preventDefault();
    document.getElementById("msgSendBtn")?.click();
  }
});

document.addEventListener("input", e => {
  if (e.target.id !== "adminSearch" || !admin?.admin) return;
  adminQuery = e.target.value;
  $("#adminUploads").innerHTML = adminUploads(allTracks, admin.station, adminQuery);
});

// ── Search ───────────────────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  const gs = $("#globalSearch");
  if (gs) {
    gs.addEventListener("input", e => {
      const q=e.target.value.trim().toLowerCase();
      if(!q){redrawLists();return;}
      setPage("music");
      const filtered=canWatch().filter(t=>[t.title,t.artist,t.genre,t.description,t.origin].join(" ").toLowerCase().includes(q));
      const library=$("#library");
      if(library)library.innerHTML=filtered.length?tapeGrid(filtered):`<div class="empty-state">No tracks match "${esc(q)}".</div>`;
    });
  }
});

// ── Audio player controls ────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  $("#togglePlay")?.addEventListener("click",()=>machine()?.toggle());
  $("#prevTrack")?.addEventListener("click",()=>machine()?.skip(-1));
  $("#nextTrack")?.addEventListener("click",()=>machine()?.skip(1));
  $("#closePlayer")?.addEventListener("click",()=>machine()?.powerOff());
  $("#seek")?.addEventListener("input",e=>machine()?.seek(Number(e.target.value)/100));
});

// ── Boot ─────────────────────────────────────────────────────────────────────
// ── Updates ──────────────────────────────────────────────────────────────────
/** Keep this device on the newest version without interrupting an upload or a tape. */
function keepUpdated(){
  if(!("serviceWorker" in navigator)||location.protocol==="file:")return;
  const sw=navigator.serviceWorker, hadVersion=!!sw.controller, opened=Date.now();
  let waiting=false;
  const busy=()=>!!uploadState||document.body.dataset.view==="upload"||$$("audio,video").some(m=>!m.paused);
  const refresh=()=>{ if(waiting&&!busy())location.reload(); };
  sw.addEventListener("controllerchange",()=>{
    if(!hadVersion||waiting)return;             // first visit: already the newest
    waiting=true;
    if(Date.now()-opened<15000)refresh();       // just opened, nothing to interrupt
    $("#updateBar").hidden=false;
  });
  sw.addEventListener("message",e=>{ if(e.data?.open==="admin"&&admin?.admin&&!uploadState){ loadStation(); setPage("admin"); } });
  $("#updateNow").addEventListener("click",()=>{ if(uploadState)toast("Your upload is still running. Update when it finishes."); else location.reload(); });
  sw.register("./sw.js",{updateViaCache:"none"}).then(reg=>{
    const check=()=>reg.update().catch(()=>{});
    setInterval(check,30*60*1000);
    document.addEventListener("visibilitychange",()=>{ if(document.hidden)refresh(); else check(); });
  }).catch(err=>console.warn("PWA offline cache unavailable",err));
}

// ── Screen stays on ──────────────────────────────────────────────────────────
/** Stop the device from dimming or locking while the app is in front. */
function keepScreenOn(){
  if(!("wakeLock" in navigator))return;
  let lock=null, asking=false;
  const ask=async()=>{
    if(document.hidden||asking||(lock&&!lock.released))return;
    asking=true;
    try{ lock=await navigator.wakeLock.request("screen"); }
    catch(err){ console.warn("Screen may turn off:",err.message); }   // e.g. low battery; the next tap retries
    asking=false;
  };
  ask();
  document.addEventListener("visibilitychange",ask);   // the device drops the lock when you leave the app
  document.addEventListener("click",ask);              // some phones only allow it after a tap
}

async function init(){
  keepScreenOn();
  keepUpdated();   // first, so a problem further down can't leave a device stuck on an old version
  try { station = { ...station, ...JSON.parse(localStorage.getItem("shattered-station")) }; } catch (_) {}
  loadStation();
  initTV();   // the set works even while accounts and data are still loading
  setPage("home");
  if(!("indexedDB" in window)){toast("This browser does not support local storage features.");return;}
  try{
    db = await openDB();

    // Load local-only stores
    [messages, notifications] = await Promise.all(["messages","notifications"].map(all));
    const localTracks = await all("tracks");
    const blobMap = new Map(localTracks.map(t=>[t.id, t.blob]));

    // ── Resolve Firebase auth — public visitors get null user ──────────────
    // getShatteredAuth() resolves once with the current user (or null).
    // We do NOT call watchAuthState here yet — see below.
    let authResult;
    try {
      authResult = await getShatteredAuth();
    } catch (authErr) {
      console.error("Auth resolution error:", authErr);
      authResult = { user: null };
    }
    currentUser = authResult.user;

    // Update header — do NOT clear loading state yet (authSettled=false).
    // We'll clear it after watchAuthState confirms the real auth state.
    // This prevents "Join Free" from briefly appearing for signed-in users
    // while Firebase restores a locally-cached session.
    updateHeader(currentUser, { authSettled: false });
    bindProfileMenu();
    bindDrawer();
    loadAdmin();

    if (currentUser) {
      // Signed-in: upsert Firestore profile (creates if new, updates timestamps)
      await upsertUserProfile(currentUser);
      // Pre-load the profile cache so the profile page renders instantly
      await loadProfileCache();
      // Re-paint the header now that we have the Firestore display name.
      // updateHeader() was called earlier with only the Auth object, which may
      // not yet have the correct displayName if it was saved via the profile
      // form on a previous session. profileCache now has the Firestore value.
      if (profileCache?.displayName) {
        updateProfileMenu(currentUser, profileCache.displayName);
      }
      // Subscribe to user's conversations for real-time messaging
      subscribeUserConversations();
    }

    // ── Subscribe to published Firestore collections (public read) ─────────
    firestoreUnsubscribes.push(
      subscribeCollection("tracks", remoteArr => {
        allTracks = remoteArr
          .filter(t => t.publicationStatus === "published")
          .map(t => ({ ...t, blob: blobMap.get(t.id) || null }));
        applyTracks();
      }),
      subscribeCollection("lyrics",  arr => { lyrics  = arr; }),
      subscribeCollection("collabs", arr => { collabs = arr; }),
      subscribeCollection("posts",   arr => { posts   = arr; })
    );

    setInterval(() => { if (!document.hidden) loadStation(); }, 5 * 60 * 1000);
    // A scheduled episode comes on by itself, also in an app that has been open for days
    let released = PROGRAMS.filter(p => isReleased(p)).length;
    setInterval(() => { getPasses(); const n = PROGRAMS.filter(p => isReleased(p)).length; if (n !== released) { released = n; applyTracks(); } }, 15 * 1000);

    // The first paint happened before we knew who was signed in
    if (currentUser) setPage($$("[data-page].active")[0]?.dataset.page || "home");
    updateCounts(); bindForms();

    // Watch for sign-in / sign-out events AFTER the initial render.
    // watchAuthState fires immediately (Firebase always fires onAuthStateChanged
    // upon subscription). We use this first fire to settle auth state and
    // show/hide the correct nav — even if the user hasn't changed.
    let _authWatchInitialized = false;
    watchAuthState(user => {
      const newUser = user ?? null;

      if (!_authWatchInitialized) {
        _authWatchInitialized = true;
        const sameUid = (newUser?.uid ?? null) === (currentUser?.uid ?? null);
        // On the first watchAuthState fire, always settle the loading state.
        // If the UID matches (or both are null), update the header with the
        // already-resolved currentUser — do not downgrade a signed-in session
        // to null just because this fire happens to be the same state.
        if (sameUid) {
          updateHeader(currentUser, { authSettled: true });
          return;
        }
        // If the first fire has a DIFFERENT user (e.g. session changed between
        // getShatteredAuth and watchAuthState), fall through to update currentUser.
      }

      const prevUid = currentUser?.uid ?? null;
      currentUser = newUser;
      // Clear profileCache when the signed-in user changes (different UID,
      // sign-in, or sign-out) so profileView() fetches fresh data for the
      // new user. Do NOT clear it on same-user refreshes — that caused the
      // "Loading profile…" infinite spinner.
      profileCache = null;
      admin = null; $$(".admin-only").forEach(el => { el.hidden = true; });
      loadAdmin();
      updateHeader(currentUser, { authSettled: true });
      // Subscribe/unsubscribe to Firestore conversations based on auth
      closeConversation();
      subscribeUserConversations();

      // Re-render current page to reflect auth change (sign-in or sign-out).
      // Do NOT navigate away if an upload overlay is active — the user should
      // not lose their upload progress because they signed in from another tab.
      if (!uploadState) {
        const activePage = $$("[data-page].active")[0]?.dataset.page || "home";
        setPage(activePage);
      } else {
        // Auth changed during an active upload. If the user signed out,
        // cancel the in-progress upload to avoid a permission error.
        if (!newUser && prevUid) {
          if (uploadState.cancel) uploadState.cancel();
          uploadState = null;
          removeUploadOverlay();
          toast("You were signed out. Upload cancelled.");
        }
      }
    });

  }catch(e){console.error(e);toast("Could not initialize. Check console for details.");}
}

init();
