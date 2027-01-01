/**
 * programs.js — shows the station made itself. They air next to approved uploads.
 *
 * Files live in the station's Cloudflare storage as video/programs/<name>.mp4 (see
 * studio/README.md for adding one). The administrator can take one off the air
 * in Station control, like any upload.
 *
 * The VHS library groups them by series and season, so a new episode only needs its
 * own series, season and episode here. With a `releaseAt` time it stays hidden until then
 * and comes on by itself: at most two new episodes a day. `kids: true` marks a show made for children, `adult: true` one for adults.
 * `needsApproval: true` keeps a show hidden until the owner presses Release in Station control. List its file under HELD in worker.js too, which locks it until then.
 */
import { mediaUrl } from "./storage-service.js";
const episode = name => mediaUrl(`video/programs/${name}.mp4`);
// Second copy in Supabase, played only when the first one can't be. Leave it out if there is none.
const backup = name => `https://ttslrlrdsyxfjgqhruue.supabase.co/storage/v1/object/public/programs/${name}.mp4`;
// Second copy in Cloudinary, since Supabase is full. `fl_original` keeps the video as it is
const cloudinary = name => `https://res.cloudinary.com/mcecwwuz/video/upload/fl_original/shattered/${name}.mp4`;

export const PROGRAMS = [
  { id: "station-road-to-new-york", series: "Shadow & Chris", season: 1, episode: 1, title: "Road to New York", genre: "Kids show", kids: true, origin: "AI-generated", durationSec: 300, createdAt: "2026-12-30T18:00:00Z", downloadURL: episode("road-to-new-york-voices"), backupURL: backup("road-to-new-york-voices") },
  { id: "station-great-texas-hunt", series: "Shadow & Chris", season: 1, episode: 2, title: "The Great Texas Hunt", genre: "Kids show", kids: true, origin: "AI-generated", durationSec: 600, createdAt: "2026-12-30T21:00:00Z", downloadURL: episode("great-texas-hunt-voices"), backupURL: backup("great-texas-hunt-voices") },
  // The four-week trip to Canada. 22:00Z is 4 PM and 16:00Z is 10 AM in San Antonio (winter time).
  { id: "station-a-letter-from-canada", series: "Shadow & Chris", season: 1, episode: 3, title: "A Letter from Canada", genre: "Kids show", kids: true, origin: "AI-generated", durationSec: 330, releaseAt: "2026-12-31T18:30:00Z", downloadURL: episode("a-letter-from-canada"), backupURL: backup("a-letter-from-canada") },
  { id: "station-waffles-in-memphis", series: "Shadow & Chris", season: 1, episode: 4, title: "Waffles in Memphis", genre: "Kids show", kids: true, origin: "AI-generated", durationSec: 326, releaseAt: "2026-12-31T18:30:00Z", downloadURL: episode("waffles-in-memphis"), backupURL: backup("waffles-in-memphis") },
  { id: "station-the-giant-arch", series: "Shadow & Chris", season: 1, episode: 5, title: "The Giant Arch", genre: "Kids show", kids: true, origin: "AI-generated", durationSec: 305, releaseAt: "2026-12-31T18:30:00Z", downloadURL: episode("the-giant-arch"), backupURL: backup("the-giant-arch") },
  { id: "station-pizza-in-chicago", series: "Shadow & Chris", season: 1, episode: 6, title: "Pizza in Chicago", genre: "Kids show", kids: true, origin: "AI-generated", durationSec: 315, releaseAt: "2026-12-31T18:30:00Z", downloadURL: episode("pizza-in-chicago"), backupURL: backup("pizza-in-chicago") },
  { id: "station-the-big-splash", series: "Shadow & Chris", season: 1, episode: 7, title: "The Big Splash", genre: "Kids show", kids: true, origin: "AI-generated", durationSec: 304, releaseAt: "2026-12-31T18:30:00Z", downloadURL: episode("the-big-splash"), backupURL: backup("the-big-splash") },
  { id: "station-the-moose-and-the-cabin", series: "Shadow & Chris", season: 1, episode: 8, title: "The Moose and the Cabin", genre: "Kids show", kids: true, origin: "AI-generated", durationSec: 309, releaseAt: "2026-12-31T18:30:00Z", downloadURL: episode("the-moose-and-the-cabin"), backupURL: backup("the-moose-and-the-cabin") },
  { id: "station-the-great-canoe-race", series: "Shadow & Chris", season: 1, episode: 9, title: "The Great Canoe Race", genre: "Kids show", kids: true, origin: "AI-generated", durationSec: 328, releaseAt: "2026-12-31T18:30:00Z", downloadURL: episode("the-great-canoe-race"), backupURL: backup("the-great-canoe-race") },
  { id: "station-canada-day", series: "Shadow & Chris", season: 1, episode: 10, title: "Canada Day", genre: "Kids show", kids: true, origin: "AI-generated", durationSec: 318, releaseAt: "2026-12-31T18:30:00Z", downloadURL: episode("canada-day"), backupURL: backup("canada-day") },
  { id: "station-the-big-concert", series: "Shadow & Chris", season: 1, episode: 11, title: "The Big Concert", genre: "Kids show", kids: true, origin: "AI-generated", durationSec: 349, releaseAt: "2026-12-31T18:30:00Z", downloadURL: episode("the-big-concert"), backupURL: backup("the-big-concert") },
  { id: "station-marias-surprise", series: "Shadow & Chris", season: 1, episode: 12, title: "Maria's Surprise", genre: "Kids show", kids: true, origin: "AI-generated", durationSec: 385, releaseAt: "2026-12-31T18:30:00Z", downloadURL: episode("marias-surprise"), backupURL: backup("marias-surprise") },
  // Battling Through the Odds has its own channel, 8 (see CHANNELS in tv.js). 16:00Z is 10 AM in San Antonio
  { id: "station-the-dragon-wakes-up", series: "Battling Through the Odds", season: 1, episode: 1, title: "The Dragon Wakes Up", genre: "Action anime", kids: true, origin: "AI-generated", durationSec: 599, releaseAt: "2026-12-31T16:00:00Z", downloadURL: episode("the-dragon-wakes-up"), backupURL: backup("the-dragon-wakes-up") },
  { id: "station-the-spirit-animals", series: "Battling Through the Odds", season: 1, episode: 2, title: "The Spirit Animals", genre: "Action anime", kids: true, origin: "AI-generated", durationSec: 595, releaseAt: "2026-12-31T18:30:00Z", downloadURL: episode("the-spirit-animals"), backupURL: backup("the-spirit-animals") },
  { id: "station-team-of-five", series: "Battling Through the Odds", season: 1, episode: 3, title: "Team of Five", genre: "Action anime", kids: true, origin: "AI-generated", durationSec: 595, releaseAt: "2026-12-31T18:30:00Z", downloadURL: episode("team-of-five"), backupURL: backup("team-of-five") },
  { id: "station-stronger-together", series: "Battling Through the Odds", season: 1, episode: 4, title: "Stronger Together", genre: "Action anime", kids: true, origin: "AI-generated", durationSec: 588, createdAt: "2027-01-01T05:31:00Z", downloadURL: episode("stronger-together-2"), backupURL: cloudinary("stronger-together-2") },
  { id: "station-night-fang", series: "Battling Through the Odds", season: 1, episode: 5, title: "Night Fang", genre: "Action anime", kids: true, origin: "AI-generated", durationSec: 592, releaseAt: "2027-01-02T12:00:00Z", downloadURL: episode("night-fang") },
  // Legend & Fallen Angel has its own channel, 10
  { id: "station-journey-to-peanut-butter", series: "Legend & Fallen Angel", season: 1, episode: 1, title: "Journey to Peanut Butter", genre: "Comedy anime", kids: true, origin: "AI-generated", durationSec: 301, createdAt: "2026-12-31T02:40:00Z", downloadURL: episode("journey-to-peanut-butter"), backupURL: backup("journey-to-peanut-butter") },
  // The Man in the Woods is a horror movie, not for kids: never `kids`. It has its own channel, 11
  { id: "station-the-man-in-the-woods", series: "The Man in the Woods", title: "The Man in the Woods", genre: "Horror movie", adult: true, origin: "AI-generated", durationSec: 1324, createdAt: "2026-12-31T09:30:00Z", downloadURL: episode("the-man-in-the-woods"), backupURL: backup("the-man-in-the-woods") },
  // The Legend of Shadows is for adults: never `kids`. It has its own channel, 12.
  // Episode 1 airs in its second version (the owner's choice). Never air the first one, "legend-of-shadows-im-okay"
  { id: "station-legend-of-shadows-im-okay", series: "The Legend of Shadows", season: 1, episode: 1, title: "I'm Okay", genre: "Drama for adults", adult: true, origin: "AI-generated", durationSec: 522, createdAt: "2026-12-31T04:05:00Z", downloadURL: episode("legend-of-shadows-im-okay-2"), backupURL: backup("legend-of-shadows-im-okay-2") },
  { id: "station-legend-of-shadows-3-am", series: "The Legend of Shadows", season: 1, episode: 2, title: "3 AM", genre: "Drama for adults", adult: true, origin: "AI-generated", durationSec: 508, createdAt: "2026-12-31T04:36:00Z", downloadURL: episode("legend-of-shadows-3-am"), backupURL: backup("legend-of-shadows-3-am") },
  { id: "station-legend-of-shadows-the-mirror", series: "The Legend of Shadows", season: 1, episode: 3, title: "The Mirror", genre: "Drama for adults", adult: true, origin: "AI-generated", durationSec: 397, createdAt: "2026-12-31T14:20:00Z", downloadURL: episode("legend-of-shadows-the-mirror"), backupURL: backup("legend-of-shadows-the-mirror") },
  { id: "station-legend-of-shadows-my-sister", series: "The Legend of Shadows", season: 1, episode: 4, title: "My Sister", genre: "Drama for adults", adult: true, origin: "AI-generated", durationSec: 372, createdAt: "2026-12-31T14:21:00Z", downloadURL: episode("legend-of-shadows-my-sister"), backupURL: backup("legend-of-shadows-my-sister") },
  { id: "station-legend-of-shadows-read-not-answered", series: "The Legend of Shadows", season: 1, episode: 5, title: "Read, Not Answered", genre: "Drama for adults", adult: true, origin: "AI-generated", durationSec: 392, createdAt: "2027-01-01T02:33:00Z", downloadURL: episode("legend-of-shadows-read-not-answered"), backupURL: cloudinary("legend-of-shadows-read-not-answered") },
  { id: "station-legend-of-shadows-green-heart", series: "The Legend of Shadows", season: 1, episode: 6, title: "Green Heart", genre: "Drama for adults", adult: true, origin: "AI-generated", durationSec: 350, createdAt: "2027-01-01T02:34:00Z", downloadURL: episode("legend-of-shadows-green-heart"), backupURL: cloudinary("legend-of-shadows-green-heart") },
  // Channel 13 has its own channel, 13. It is a spooky comedy about six friends, not a KIDS TV show
  { id: "station-channel-13-free-tv-station", series: "Channel 13", season: 1, episode: 1, title: "Free TV Station", genre: "Spooky comedy", origin: "AI-generated", durationSec: 595, createdAt: "2026-12-31T16:25:00Z", downloadURL: episode("channel-13-free-tv-station"), backupURL: backup("channel-13-free-tv-station") },
  { id: "station-channel-13-is-it-a-sandwich", series: "Channel 13", season: 1, episode: 2, title: "Is It a Sandwich?", genre: "Spooky comedy", origin: "AI-generated", durationSec: 594, createdAt: "2026-12-31T16:27:00Z", downloadURL: episode("channel-13-is-it-a-sandwich"), backupURL: backup("channel-13-is-it-a-sandwich") },
  { id: "station-channel-13-the-ninjas-work-for-me", series: "Channel 13", season: 1, episode: 3, title: "The Ninjas Work for Me", genre: "Spooky comedy", origin: "AI-generated", durationSec: 593, createdAt: "2026-12-31T16:46:00Z", downloadURL: episode("channel-13-the-ninjas-work-for-me"), backupURL: backup("channel-13-the-ninjas-work-for-me") },
  { id: "station-channel-13-thirty-five-levels", series: "Channel 13", season: 1, episode: 4, title: "Thirty-Five Levels", genre: "Spooky comedy", origin: "AI-generated", durationSec: 593, createdAt: "2026-12-31T18:38:00Z", downloadURL: episode("channel-13-thirty-five-levels"), backupURL: backup("channel-13-thirty-five-levels") },
  { id: "station-channel-13-three-knocks", series: "Channel 13", season: 1, episode: 5, title: "Three Knocks", genre: "Spooky comedy", origin: "AI-generated", durationSec: 593, createdAt: "2026-12-31T18:39:00Z", downloadURL: episode("channel-13-three-knocks"), backupURL: backup("channel-13-three-knocks") },
  { id: "station-channel-13-save-my-number", series: "Channel 13", season: 1, episode: 6, title: "Save My Number", genre: "Spooky comedy", origin: "AI-generated", durationSec: 594, createdAt: "2026-12-31T18:44:00Z", downloadURL: episode("channel-13-save-my-number"), backupURL: backup("channel-13-save-my-number") },
  { id: "station-channel-13-six-chairs", series: "Channel 13", season: 1, episode: 7, title: "Six Chairs", genre: "Spooky comedy", origin: "AI-generated", durationSec: 595, createdAt: "2026-12-31T18:49:00Z", downloadURL: episode("channel-13-six-chairs") },
  { id: "station-channel-13-up-too-late", series: "Channel 13", season: 1, episode: 8, title: "Up Too Late", genre: "Spooky comedy", origin: "AI-generated", durationSec: 586, createdAt: "2026-12-31T19:04:00Z", downloadURL: episode("channel-13-up-too-late") },
  { id: "station-channel-13-please-stand-by", series: "Channel 13", season: 1, episode: 9, title: "Please Stand By", genre: "Spooky comedy", origin: "AI-generated", durationSec: 587, createdAt: "2026-12-31T19:04:00Z", downloadURL: episode("channel-13-please-stand-by") },
  { id: "station-channel-13-stay", series: "Channel 13", season: 1, episode: 10, title: "Stay", genre: "Spooky comedy", origin: "AI-generated", durationSec: 589, createdAt: "2026-12-31T19:09:00Z", downloadURL: episode("channel-13-stay") },
  // Shadow Force 6 has its own channel, 15, and airs nowhere else. No second copy: Supabase is full
  { id: "station-shadow-force-6-do-not-open", series: "Shadow Force 6", season: 1, episode: 1, title: "Do Not Open", genre: "Superhero team", origin: "AI-generated", durationSec: 1619, createdAt: "2026-12-31T20:25:00Z", downloadURL: episode("shadow-force-6-do-not-open") },
  { id: "station-shadow-force-6-the-night-before-halloween", series: "Shadow Force 6", season: 1, episode: 2, title: "The Night Before Halloween", genre: "Superhero team", origin: "AI-generated", durationSec: 1497, createdAt: "2026-12-31T22:08:00Z", downloadURL: episode("shadow-force-6-the-night-before-halloween") },
  { id: "station-shadow-force-6-the-mask-maker", series: "Shadow Force 6", season: 1, episode: 3, title: "The Mask Maker", genre: "Superhero team", origin: "AI-generated", durationSec: 1560, createdAt: "2027-01-01T02:56:00Z", downloadURL: episode("shadow-force-6-the-mask-maker") },
  { id: "station-shadow-force-6-the-one-who-stands-alone", series: "Shadow Force 6", season: 1, episode: 4, title: "The One Who Stands Alone", genre: "Superhero team", origin: "AI-generated", durationSec: 1419, createdAt: "2027-01-01T02:57:00Z", downloadURL: episode("shadow-force-6-the-one-who-stands-alone") },
  { id: "station-shadow-force-6-picture-day", series: "Shadow Force 6", season: 1, episode: 5, title: "Picture Day", genre: "Superhero team", origin: "AI-generated", durationSec: 1254, createdAt: "2027-01-01T05:31:00Z", downloadURL: episode("shadow-force-6-picture-day") },
  { id: "station-shadow-force-6-the-seat-at-the-end", series: "Shadow Force 6", season: 1, episode: 6, title: "The Seat at the End", genre: "Superhero team", origin: "AI-generated", durationSec: 1243, releaseAt: "2027-01-01T12:00:00Z", downloadURL: episode("shadow-force-6-the-seat-at-the-end") },
  { id: "station-shadow-force-6-plan-b", series: "Shadow Force 6", season: 1, episode: 7, title: "Plan B", genre: "Superhero team", origin: "AI-generated", durationSec: 1168, releaseAt: "2027-01-02T12:00:00Z", downloadURL: episode("shadow-force-6-plan-b-3") },
  // Shadow Force 6, episodes 8 to 10: held by the owner on January 1, 2027, until the versions with the masked evil six are approved. Never air the old files (plan-b, plan-b-2, hello, hello-2, too-heavy, too-heavy-2, midnight).
  // What's Happening, Chris? has its own channel, 16. A comedy for the whole family, not a KIDS TV show
  { id: "station-whats-happening-chris-going-out-to-eat", series: "What's Happening, Chris?", season: 1, episode: 1, title: "We Were Going Out to Eat", genre: "Comedy", origin: "AI-generated", durationSec: 300, releaseAt: "2027-01-03T12:00:00Z", downloadURL: episode("whats-happening-chris-going-out-to-eat") },
  // The movie: it continues after episode 12, and only the owner decides when it comes out
  { id: "station-lost-in-san-antonio", series: "Shadow & Chris", title: "Lost in San Antonio", genre: "Kids movie", kids: true, needsApproval: true, origin: "AI-generated", durationSec: 5536, createdAt: "2026-12-30T23:00:00Z", downloadURL: episode("lost-in-san-antonio") },
].map(p => ({ createdAt: p.releaseAt, ...p, artist: p.season ? `${p.series} · Season ${p.season}, Episode ${p.episode}` : `${p.series} · The Movie`, program: true, mediaType: "video", publicationStatus: "published" }));

/**
 * Commercials. One plays after every show on every channel, taking turns, and the TV guide has a line for the show.
 * They are never tapes and never in the library. Each is exactly 30 seconds (SPOT in tv.js).
 * The administrator can take one off the air in Station control.
 */
export const ADS = [
  { id: "station-ad-road-trip-time", series: "Shadow & Chris", title: "Road Trip Time", downloadURL: episode("ad-road-trip-time"), backupURL: backup("ad-road-trip-time") },
  { id: "station-ad-are-we-there-yet", series: "Shadow & Chris", title: "Are We There Yet?", downloadURL: episode("ad-are-we-there-yet"), backupURL: backup("ad-are-we-there-yet") },
  { id: "station-ad-sandwich-pillow", series: "Shadow & Chris", title: "The Sandwich Pillow", downloadURL: episode("ad-sandwich-pillow"), backupURL: backup("ad-sandwich-pillow") },
  { id: "station-ad-battling-team-of-five", series: "Battling Through the Odds", title: "Team of Five", downloadURL: episode("ad-battling-team-of-five"), backupURL: cloudinary("ad-battling-team-of-five") },
  { id: "station-ad-battling-time-to-transform", series: "Battling Through the Odds", title: "Time to Transform", downloadURL: episode("ad-battling-time-to-transform"), backupURL: cloudinary("ad-battling-time-to-transform") },
  { id: "station-ad-battling-the-big-bosses", series: "Battling Through the Odds", title: "The Big Bosses", downloadURL: episode("ad-battling-the-big-bosses"), backupURL: cloudinary("ad-battling-the-big-bosses") },
  { id: "station-ad-legend-meet-the-guys", series: "Legend & Fallen Angel", title: "Meet the Guys", downloadURL: episode("ad-legend-meet-the-guys"), backupURL: cloudinary("ad-legend-meet-the-guys") },
  { id: "station-ad-legend-who-wants-peanut-butter", series: "Legend & Fallen Angel", title: "Who Wants Peanut Butter?", downloadURL: episode("ad-legend-who-wants-peanut-butter"), backupURL: cloudinary("ad-legend-who-wants-peanut-butter") },
  { id: "station-ad-legend-one-hundred-reasons", series: "Legend & Fallen Angel", title: "One Hundred Reasons", downloadURL: episode("ad-legend-one-hundred-reasons"), backupURL: cloudinary("ad-legend-one-hundred-reasons") },
  { id: "station-ad-woods-stay-away-from-the-woods", series: "The Man in the Woods", kids: false, title: "Stay Away from the Woods", downloadURL: episode("ad-woods-stay-away-from-the-woods"), backupURL: cloudinary("ad-woods-stay-away-from-the-woods") },
  { id: "station-ad-woods-dont-knock-back", series: "The Man in the Woods", kids: false, title: "Don't Knock Back", downloadURL: episode("ad-woods-dont-knock-back"), backupURL: cloudinary("ad-woods-dont-knock-back") },
  { id: "station-ad-woods-dont-let-it-see-you", series: "The Man in the Woods", kids: false, title: "Don't Let It See You", downloadURL: episode("ad-woods-dont-let-it-see-you"), backupURL: cloudinary("ad-woods-dont-let-it-see-you") },
].map(a => ({ kids: true, ...a, artist: `${a.series} commercial`, genre: "Commercial", ad: true, program: true, durationSec: 30, mediaType: "video", publicationStatus: "published" }));

/** Has its release time come, and has the owner released it if it needs that? `released` is the station's list of released ids. */
export const isReleased = (p, released = []) => (!p.needsApproval || released.includes(p.id)) && (!p.releaseAt || Date.parse(p.releaseAt) <= Date.now());
