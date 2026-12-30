/**
 * programs.js — shows the station made itself. They air next to approved uploads.
 *
 * Files live in /programs in this repository and are served by GitHub Pages, which
 * supports the byte ranges video needs. The administrator can take one off the air
 * in Station control, like any upload.
 */
const FILES = "https://legend200711.github.io/SHATTERED/programs/";

export const PROGRAMS = [
  { id: "station-road-to-new-york", title: "Shadow & Chris: Road to New York", artist: "SHATTERED TV", genre: "Cartoon", origin: "AI-generated", durationSec: 300, createdAt: "2026-12-30T18:00:00Z", downloadURL: `${FILES}road-to-new-york.mp4` },
  { id: "station-great-texas-hunt", title: "Shadow & Chris 2: The Great Texas Hunt", artist: "SHATTERED TV", genre: "Cartoon", origin: "AI-generated", durationSec: 600, createdAt: "2026-12-30T21:00:00Z", downloadURL: `${FILES}great-texas-hunt.mp4` },
].map(p => ({ ...p, program: true, mediaType: "video", publicationStatus: "published" }));
