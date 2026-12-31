/**
 * chat.js — the Chat page, where people tell the station what they think of the shows.
 *
 * Everyone can read it; writing needs an account. The Worker keeps the messages and
 * erases each one 5 days after it was written (see "Feedback chat" in worker.js).
 */
import { fetchChat, sendChat, deleteChat } from "./storage-service.js";

const POLL = 12 * 1000;
const KEEP = 5 * 24 * 60 * 60 * 1000;
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/** "4 days", "7 hours": how long a message has left. */
export function timeLeft(at, now) {
  const h = Math.max(0, (at + KEEP - now) / 3600000), n = h >= 24 ? Math.round(h / 24) : Math.floor(h), unit = h >= 24 ? "day" : "hour";
  return n ? `${n} ${unit}${n === 1 ? "" : "s"}` : "less than an hour";
}

function row(m, now, admin) {
  const when = new Date(m.at).toLocaleString([], { weekday: "short", hour: "numeric", minute: "2-digit" });
  return `<article class="chat-msg${m.mine ? " mine" : ""}${m.station ? " station" : ""}">
    <header><b>${esc(m.name)}</b>${m.station ? `<em>STATION</em>` : ""}${m.show ? `<span class="chat-show">${esc(m.show)}</span>` : ""}</header>
    <p>${esc(m.text)}</p>
    <footer><small>${esc(when)} · gone in ${timeLeft(m.at, now)}</small>${m.mine || admin ? `<button class="text-link" data-chat="delete" data-id="${esc(m.id)}">Delete</button>` : ""}${admin && !m.mine ? `<button class="text-link" data-admin="block" data-id="${esc(m.uid)}" data-name="${esc(m.name)}">Block</button>` : ""}</footer>
  </article>`;
}

/** getUser, isAdmin and getShows are read each time, because people sign in and shows come out while the page is open. */
export function createChat({ getUser, isAdmin, getShows, toast }) {
  let messages = null, now = Date.now(), failed = false, open = false, timer = 0, turn = 0, draft = { text: "", show: "" };
  const list = () => document.getElementById("chatList");

  function rows() {
    if (!messages) return `<div class="empty-state">${failed ? "The chat can't be reached right now. It will keep trying." : "Opening the chat…"}</div>`;
    return messages.filter(m => m.at + KEEP > now).map(m => row(m, now, isAdmin())).join("") || `<div class="empty-state"><b>No messages yet.</b>Be the first to say what you think of the shows.</div>`;
  }
  function draw(toEnd) {
    const el = list(); if (!el) return;
    const atEnd = toEnd || el.scrollHeight - el.scrollTop - el.clientHeight < 80;
    const html = rows();
    if (el.dataset.html !== html) { el.innerHTML = html; el.dataset.html = html; }
    if (atEnd) el.scrollTop = el.scrollHeight;
  }
  function take(answer, toEnd) { messages = answer.messages; now = answer.now; failed = false; draw(toEnd); }

  async function load(first) {
    clearTimeout(timer);
    const mine = ++turn;
    try {
      if (!document.hidden) { const answer = await fetchChat(!!getUser()); if (mine === turn) take(answer, first); }
    } catch (err) {
      console.warn("Chat:", err.message);
      if (mine === turn) { failed = true; draw(); }
    }
    if (open && mine === turn) timer = setTimeout(load, POLL);
  }
  document.addEventListener("visibilitychange", () => { if (open && !document.hidden) load(); });
  document.addEventListener("input", e => { if (e.target.closest("#chatForm")) draft = { text: document.getElementById("chatText").value, show: document.getElementById("chatShow").value }; });

  document.addEventListener("submit", async e => {
    if (e.target.id !== "chatForm") return;
    e.preventDefault();
    const button = e.target.querySelector("button"), text = draft.text.trim();
    if (!text) return toast("Write something first.");
    if (button.disabled) return;
    button.disabled = true; ++turn;                 // an older answer must not hide the new message
    try {
      take(await sendChat(text, draft.show), true);
      draft.text = "";
      const box = document.getElementById("chatText"); if (box) box.value = "";
    } catch (err) { toast(err.message); }
    finally { button.disabled = false; if (open) { clearTimeout(timer); timer = setTimeout(load, POLL); } }
  });

  document.addEventListener("click", async e => {
    const b = e.target.closest("[data-chat=delete]"); if (!b) return;
    if (!confirm("Delete this message?")) return;
    b.disabled = true; ++turn;
    try { take(await deleteChat(b.dataset.id)); } catch (err) { b.disabled = false; toast(err.message); }
    if (open) { clearTimeout(timer); timer = setTimeout(load, POLL); }
  });

  return {
    view() {
      const form = getUser()
        ? `<form id="chatForm" class="chat-form"><div class="field"><label for="chatShow">What is it about?</label><select id="chatShow"><option value="">The whole station</option>${getShows().map(s => `<option${s === draft.show ? " selected" : ""}>${esc(s)}</option>`).join("")}</select></div><div class="field"><label for="chatText">Your message</label><textarea id="chatText" maxlength="500" placeholder="What did you like? What should happen next?">${esc(draft.text)}</textarea></div><button class="btn primary">Send</button></form>`
        : `<div class="chat-form chat-guest"><p>Everyone can read the chat. To write in it, you need a free account.</p><a href="./login.html" class="btn primary">Sign in or join free</a></div>`;
      return `<div class="eyebrow">TALK TO THE STATION</div><h1 class="page-title">Chat</h1><p class="page-intro">Tell us what you think of the shows. Every message disappears after 5 days.</p><div class="chat-list" id="chatList" role="log" aria-label="Messages" tabindex="0">${rows()}</div>${form}<p class="chat-rules">Everyone can see what you write, and kids read this too. Be kind, and never share your address, school, phone number or passwords.</p>`;
    },
    setOpen(on) {
      open = on; clearTimeout(timer);
      if (on) { draw(true); load(true); } else ++turn;
    },
    reload: () => { if (open) load(); },
  };
}
