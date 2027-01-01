# SHATTERED

A retro TV station (static site plus a Cloudflare Worker). See README.md.

## Shadow & Chris

- It is a kids show: keep every episode friendly and safe for children.
- Every new episode is 5 to 10 minutes long, never shorter or longer. The one exception is the movie the owner asked for, "Lost in San Antonio" (`studio/movie/`, about 92 minutes).
- The owner is the only creator. Make an episode only after they give permission for that episode; no answer means no episode.
- One or two new episodes a day, never more. `releaseAt` in `programs.js` puts them on the air by itself.
- Send each finished episode to the owner. Upload it and merge it into `main` only after they say yes to that episode.
- The movie stays hidden (`needsApproval` in `programs.js`) until the owner presses Release in Station control. Never release it for them.
- The story comes from the owner. If they gave no idea, ask; make one up only if they say to.
- The 30-second commercials for the show (`studio/ads/`, `ADS` in `programs.js`) air on every channel; the show itself does not.
- Number them in order (season, episode) in `programs.js` with `kids: true`. They air only on channel 7, KIDS TV.
- Phone numbers shown must be made up (555-01xx), and card creatures must be original drawings.
- Season 1: episodes 1 and 2 are out, and the owner approved 3 to 12 (the four-week trip to Canada, `studio/trip/`), which come on by themselves from December 31, 2026 to January 7, 2027. The tools and upload steps are in `studio/README.md`; the files live in Cloudflare R2, with a second copy in Supabase, not in this repository.
- Season 2 (the 50 states road trip, `studio/season2/`) comes after the movie. The owner approved the story's start and ending; it is writing only until they say to make an episode.
