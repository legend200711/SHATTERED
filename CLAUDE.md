# SHATTERED

A retro TV station (static site plus a Cloudflare Worker). See README.md.

## Shadow & Chris

- It is a kids show: keep every episode friendly and safe for children.
- Every new episode is 5 to 10 minutes long, never shorter or longer.
- The owner is the only creator. Make an episode only after they give permission for that episode; no answer means no episode.
- At most one new episode a day, and never air more than two in a day.
- Send each finished episode to the owner. Merge it into `main` only after they say yes to that episode.
- The story comes from the owner. If they gave no idea, ask; make one up only if they say to.
- Number them in order (season, episode) in `programs.js` with `kids: true`. They air only on channel 7, KIDS TV.
- Phone numbers shown must be made up (555-01xx), and card creatures must be original drawings.
- Episodes 1 and 2 of season 1 are out. The tools and upload steps are in `studio/README.md`; the files live in Cloudflare R2, with a second copy in Supabase, not in this repository.
