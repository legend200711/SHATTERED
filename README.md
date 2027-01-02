# SHATTERED — Retro Music Television (v2.0.0)

An original, mobile-first music community PWA. Independent musicians and AI music creators can share and promote music without discrimination based on how it was created.

**No account is required to browse and listen.** Visitors can discover, search, and play published tracks without signing in. An account is only needed to upload music, manage an artist profile, or participate in community features.

---

## The TV (v2.0.0)

The home page is a wooden television with a VCR and a remote. All playback goes through it.

| Channel | What's on |
|---|---|
| 2 | TV guide (tap a row to tune in) |
| 3 | SHATTERED TV — every video |
| 4 | FRESH TAPES — the 10 newest |
| 5 | A.I. AFTER DARK — AI-assisted and AI-generated videos |
| 6 | HUMAN TOUCH — human-made videos |
| 7 | KIDS TV — only shows marked `kids: true` in `programs.js`; they air on no other channel |
| 8 | BATTLING THROUGH THE ODDS — only that series; it airs on no other channel |
| 9 | MUSIC VIDEOS — every video, at a different point in the loop |
| 10 | LEGEND & FALLEN ANGEL — only that series; it airs on no other channel |
| 11 | THE MAN IN THE WOODS — only the horror movie, not for kids (`adult: true`); it airs on no other channel |
| 12 | THE LEGEND OF SHADOWS — only that series, for adults (`adult: true`); it airs on no other channel |
| 13 | CHANNEL 13 — only that series; it airs on no other channel |
| 14 | Test pattern |
| 15 | SHADOW FORCE 6 — only that series; it airs on no other channel |
| 16 | WHAT'S HAPPENING, CHRIS? — only that series; it airs on no other channel |
| 17 | NEVER ALONE IN OUR SHADOWS — only that series; it airs on no other channel |

- After every show, on every channel, one 30-second commercial from `ADS` in `programs.js` plays (each show runs a different one every day, changing at midnight in San Antonio, and the shows take turns: `adsToday` in `tv.js`), then an 8-second station break. A channel with nothing to show, and the test pattern, get one every two minutes. The TV guide has a line for the show.
- The TV airs only videos; songs air on the four radio stations of the boombox. Both follow the clock (UTC day), so viewers join at about the same point. New uploads store `durationSec`; older tracks are measured in the browser.
- Videos are `tracks` documents with `mediaType: "video"`. They upload in 10 MB chunks through `/api/video/*` in `worker.js` (max 500 MB), so the Worker must be deployed for video uploads to work.
- Visitors see the TV, the boombox, the VHS library, the DVD collection and the chat. Members can submit songs and videos, and nothing airs until the administrator approves it (enforced by the list in `admin/station.json` in R2).
- The administrator gets a **Station control** page (take uploads off the air, delete them, block creators). It is unlocked by the Worker secret `ADMIN_EMAIL` (`wrangler secret put ADMIN_EMAIL`), and that account's email must be verified.
- The administrator can turn on phone alerts for new submissions in Station control (Web Push, signed with the Worker secret `VAPID_KEY`).
- The DVD player has one disc per season (`discsOf` in `tv.js`) that plays every episode in order without commercials. Only episodes that are out are on it; new ones join by themselves. The place where a disc was stopped is kept on the viewer's device. Everyone has a page with every disc, the DVD collection (`dvdsView` in `app.js`).
- The administrator gets station shows early: one with a `releaseAt` still ahead, or that waits for Release, is already on their VHS and DVD pages, marked "ONLY YOU". The channels, the home page and everybody else get it on its release date. Until then the Worker locks its file (it reads the times from the published `programs.js`) and gives only the administrator a pass.
- Videos can be played on demand as VHS tapes in the VCR. Songs are on cassette and 8-track at the boombox, not on VHS.
- FULL SCREEN, under the set, fills the display with the whole TV or, with PICTURE ONLY, just the picture. On iPhones, which don't allow real full screen for a page, it fills the browser window.
- `tv.js` / `tv.css` hold the TV, `retro.css` the site-wide theme. Channels are defined at the top of `tv.js`.
- `programs.js` lists the shows the station made itself; the files are in R2 under `video/programs/`, stored through `PUT /api/program/:name` with a one-time ticket. A show with `needsApproval: true` stays hidden until the administrator presses Release in Station control.
- `chat.js` / `chat.css` hold the Chat page: everyone can read it, members can write, and each message is erased 5 days after it was written. The messages are in `admin/chat.json` in R2, kept by `/api/chat` in `worker.js`; old ones are erased from storage whenever someone opens the site. No links, email addresses or phone numbers. The administrator can delete any message and block its writer.
- `boombox.js` / `boombox.css` hold the boombox page: cassettes, 8-tracks and the radio stations. Only one machine plays at a time (`machineState` in `app.js`).
- The site is served from both the repository root and `public/`; keep the two copies identical.

---

## What's new in v1.2.0

- **Public listening** — anyone can visit SHATTERED and play published tracks without creating an account or logging in
- **Visible music player** — play/pause, track title, artist name, and playback progress are always visible when a track is playing
- **Public music library** — the discover page, music library, lyrics, collab hub, and community feed are fully accessible without authentication
- **Smart auth gating** — identity-requiring features (upload, profile, messaging, commenting) show a clear modal explaining why an account is needed, with a direct link to sign in. No hard redirect, no login wall
- **Inline sign-in prompts** — gated pages show a friendly "sign in or create account" panel instead of a blank page
- **Guest header** — unauthenticated visitors see "Sign in" and "Join free" buttons in the topbar instead of the profile avatar
- **Public Firestore rules** — tracks, lyrics, collabs, posts, and user profiles are readable by unauthenticated requests; writes still require authentication and ownership
- **Public Storage rules** — published audio files and profile photos are readable without authentication; writes are still owner-gated
- **Sidebar sign-in CTA** — guests see a prompt inviting them to create an account in the sidebar
- **Post-sign-out redirect** — signing out now returns to the homepage (public mode) rather than login.html

### Earlier additions (v1.1.0)

- Firebase Authentication — email/password, Google sign-in, password reset
- Persistent sessions — `browserLocalPersistence`
- Firestore user profiles created on first sign-in
- Firebase Storage audio uploads with progress indicator
- Firestore real-time listeners for tracks, lyrics, collabs, and posts
- Ownership controls on delete (client + Firestore Security Rules)
- Profile dropdown with account name, email, quick links, and sign-out

---

## Quick start (local development)

Service workers and installability require HTTPS or `localhost`. Do not open `index.html` from a `file://` URL.

```bash
python -m http.server 8080
# Open http://localhost:8080
# Public browsing works immediately (no login needed).
# Open http://localhost:8080/login.html to create an artist account.
```

Or use any static HTTPS host (see [DEPLOYMENT.md](./DEPLOYMENT.md)).

---

## Firebase setup (required before uploads work)

### 1. Create a Firebase project

1. Go to [Firebase Console](https://console.firebase.google.com/) and create a project named **SHATTERED** (or use an existing one).
2. Register a **Web app** inside the project.

### 2. Copy your config

Open `firebase-config.js` and replace the placeholder values with your project's config:

```js
export const firebaseConfig = {
  apiKey:            "YOUR_API_KEY",
  authDomain:        "your-project.firebaseapp.com",
  projectId:         "your-project",
  storageBucket:     "your-project.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId:             "YOUR_APP_ID",
};
```

> These are **client-side** identifiers. They are safe to include in frontend code. **Never** add service-account keys or admin credentials to frontend files.

### 3. Enable Authentication

Firebase Console → Build → Authentication → Get started

Enable:
- **Email/Password** (required)
- **Google** (optional but recommended)

### 4. Add authorized domains

Firebase Console → Authentication → Settings → Authorized domains

Add:
- `localhost`
- Your deployment domain (e.g. `shattered.pages.dev` or `legend200711.github.io`)
- Any custom domain you configure

### 5. Create the Firestore database

Firebase Console → Build → Firestore Database → Create database

- Choose **production mode** (the project ships with security rules)
- Select a region close to your users

Deploy security rules from the project root:

```bash
npm install -g firebase-tools
firebase login
firebase deploy --only firestore:rules,firestore:indexes
```

Or copy the rules manually from `firestore.rules` into the Firebase Console rules editor.

**Key rule changes in v1.2.0:** Public (unauthenticated) reads are now allowed on `tracks` (published only), `lyrics`, `collabs`, `posts`, and `users`. Writes still require authentication and ownership.

### 6. Enable Firebase Storage

Firebase Console → Build → Storage → Get started

Deploy storage rules:

```bash
firebase deploy --only storage
```

Or copy `storage.rules` into the Storage rules editor.

**Key rule changes in v1.2.0:** `allow read: if true` on `audio/` and `profilePhotos/` paths so public visitors can stream tracks without signing in.

### 7. Verify your setup

#### Public visitor test (signed-out browser)
1. Open a private/incognito window and navigate to `http://localhost:8080`
2. You should see the SHATTERED homepage and music library without any login prompt
3. If any tracks have been uploaded, click ▶ on a track — it should play immediately
4. Clicking "Upload music", "My profile", or "Messages" should show an "Account needed" modal, not a login redirect

#### Artist upload test
1. Sign in at `/login.html` with a test account
2. Upload a track — you should see the progress bar reach 100% and be redirected to the music library
3. Open a second private/incognito window (signed out) and navigate to the music library
4. The uploaded track should appear and play without sign-in

---

## Security model

| Action | Unauthenticated visitor | Authenticated user |
|---|---|---|
| Browse music library | ✅ | ✅ |
| Play published tracks | ✅ | ✅ |
| Read lyrics / collabs / feed | ✅ | ✅ |
| View artist profiles | ✅ | ✅ |
| Upload music | ❌ → auth gate | ✅ (own content only) |
| Publish lyrics / collab calls | ❌ → auth gate | ✅ (own content only) |
| Post to community feed | ❌ → auth gate | ✅ |
| Delete own content | ❌ → auth gate | ✅ (own content only) |
| Edit / delete other people's content | ❌ | ❌ (enforced by Security Rules) |
| Read private messages | ❌ | ✅ (participants only) |
| Read draft / private tracks | ❌ | ✅ (owner only) |
| Firestore / Storage writes | ❌ (never) | ✅ (own data, gated by rules) |

---

## Project structure

```
├── index.html          Main application shell (public access, no login wall)
├── login.html          Authentication screen (for artists creating accounts)
├── app.js              Main application — ES module, public + gated modes
├── login.js            Firebase Auth logic for login.html
├── auth-guard.js       Auth state resolver — resolves null for guests
├── firestore-service.js Firestore read/write operations
├── storage-service.js  Firebase Storage audio upload
├── firebase-config.js  Shared Firebase client config (edit this)
├── styles.css          Main application styles
├── login.css           Authentication screen styles
├── sw.js               Service worker (PWA offline cache, v3)
├── manifest.webmanifest PWA install manifest
├── firestore.rules     Firestore Security Rules (public read for published content)
├── storage.rules       Firebase Storage Security Rules (public audio read)
├── firestore.indexes.json Composite index definitions
├── firebase.json       Firebase project config (hosting, rules)
├── .firebaserc         Firebase project alias
├── worker.js           Cloudflare Worker passthrough (for wrangler)
├── wrangler.jsonc      Cloudflare Pages / Worker config
├── DEPLOYMENT.md       Cloudflare Pages deployment guide
└── TEST-REPORT.md      Test coverage report
```

---

## Implemented features

- **Public access** — browse, search, and play published music without an account
- **Music player** — always-visible play/pause, track info, artist name, progress bar
- Installable PWA manifest, SVG icon, service worker (v3)
- Firebase Authentication: email/password, Google sign-in, password reset
- Persistent sessions (survives page refresh)
- Smart auth gate: explains per-feature why an account is needed — no blanket login wall
- Firestore user profiles created on first sign-in
- Profile dropdown: name, email, navigate to profile, sign out
- Firestore real-time listeners for tracks, lyrics, collabs, and posts
- Firebase Storage audio uploads with progress bar
- Playback via local blob (uploader's device) or download URL (all users including guests)
- Ownership checks on delete (client + server rules)
- Creator method disclosure on every track
- Lyrics publishing and deletion (owner only)
- Collaboration hub publishing and deletion (owner only)
- Community feed with likes and deletion (owner only)
- Local message drafts (IndexedDB, requires account)
- Local notifications
- Track and creator search
- Profile editing (synced to Firestore)
- Text data export

## Known limitations / planned work

- **Private messaging** is not yet real-time multi-user. Local drafts are saved to IndexedDB only. Full DM requires Firestore conversation membership rules (schema is present in `firestore.rules`).
- **Video upload** is planned. Storage and streaming delivery infrastructure is needed before public launch.
- **Push notifications** require a Cloud Functions backend and FCM setup.
- **Moderation tools** (reporting, takedowns, spam prevention) are not yet implemented.
- **Email verification** is not yet enforced. Add `sendEmailVerification` and check `user.emailVerified` before granting full access.
- **Account deletion** requires a Cloud Function to delete Storage files, Firestore documents, and the Auth record in one atomic operation.
- **Favorites / following** — saving favorite tracks or following artists requires an account (not yet built).

## SHATTERED creator policy direction

Welcome human-made, AI-assisted, AI-generated, and hybrid music under consistent rules. Require uploaders to have permission to share their files, respect other creators' rights, credit contributors, and avoid impersonation or deceptive claims. The platform does not generate fake-singer lip-sync videos that pretend a fictional person is actually singing; creators may upload finished music videos and AI visuals once video support is implemented.
