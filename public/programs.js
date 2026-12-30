/**
 * programs.js — shows the station made itself. They air next to approved uploads.
 *
 * Files live in the station's Cloudflare storage as video/programs/<name>.mp4 (see
 * studio/README.md for adding one). The administrator can take one off the air
 * in Station control, like any upload.
 *
 * The VHS library groups them by series and season, so a new episode only needs its
 * own series, season and episode here. `kids: true` marks a show made for children.
 */
import { mediaUrl } from "./storage-service.js";
const episode = name => mediaUrl(`video/programs/${name}.mp4`);
// Second copy in Supabase, played only when the first one can't be. Leave it out if there is none.
const backup = name => `https://ttslrlrdsyxfjgqhruue.supabase.co/storage/v1/object/public/programs/${name}.mp4`;

export const PROGRAMS = [
  { id: "station-road-to-new-york", series: "Shadow & Chris", season: 1, episode: 1, title: "Road to New York", genre: "Kids show", kids: true, origin: "AI-generated", durationSec: 300, createdAt: "2026-12-30T18:00:00Z", downloadURL: episode("road-to-new-york-voices"), backupURL: backup("road-to-new-york-voices") },
  { id: "station-great-texas-hunt", series: "Shadow & Chris", season: 1, episode: 2, title: "The Great Texas Hunt", genre: "Kids show", kids: true, origin: "AI-generated", durationSec: 600, createdAt: "2026-12-30T21:00:00Z", downloadURL: episode("great-texas-hunt-voices"), backupURL: backup("great-texas-hunt-voices") },
].map(p => ({ ...p, artist: `${p.series} · Season ${p.season}, Episode ${p.episode}`, program: true, mediaType: "video", publicationStatus: "published" }));
