/**
 * programs.js — shows the station made itself. They air next to approved uploads.
 *
 * Files live in /programs in this repository and are served by GitHub Pages, which
 * supports the byte ranges video needs. The administrator can take one off the air
 * in Station control, like any upload.
 *
 * The VHS library groups them by series and season, so a new episode only needs its
 * own series, season and episode here. `kids: true` marks a show made for children.
 */
const FILES = "https://legend200711.github.io/SHATTERED/programs/";

export const PROGRAMS = [
  { id: "station-road-to-new-york", series: "Shadow & Chris", season: 1, episode: 1, title: "Road to New York", genre: "Kids show", kids: true, origin: "AI-generated", durationSec: 300, createdAt: "2026-12-30T18:00:00Z", downloadURL: `${FILES}road-to-new-york.mp4` },
  { id: "station-great-texas-hunt", series: "Shadow & Chris", season: 1, episode: 2, title: "The Great Texas Hunt", genre: "Kids show", kids: true, origin: "AI-generated", durationSec: 600, createdAt: "2026-12-30T21:00:00Z", downloadURL: `${FILES}great-texas-hunt.mp4` },
].map(p => ({ ...p, artist: `${p.series} · Season ${p.season}, Episode ${p.episode}`, program: true, mediaType: "video", publicationStatus: "published" }));
