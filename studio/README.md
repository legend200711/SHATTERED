# Studio: how Shadow & Chris is made

Everything is drawn and composed in code; there are no outside images or music. The spoken
voices come from Kokoro, a free open-source voice model (Apache 2.0) that runs offline.
Files without a number are episode 1, files ending in `2` are episode 2.
Episodes 3 to 12, the four-week trip to Canada, are in `trip/` and work differently, see below.

- `story*.js`: dialogue `[who, start, seconds, text]`, collected items, saved phone numbers
- `draw*.js`: characters, props and scenes; `frame(t)` paints one 960x720 picture
- `voice.py`: who has which voice (`CAST`), and the spoken lines; `voice*.json` holds their timing
  and mouth movement, which `draw*.js` and `music*.py` read
- `music*.py`: soundtrack and sound effects, mixed with the voices (numpy, scipy)
- `sheet*.js out.png t1 t2 ...`: contact sheet for checking scenes
- `render*.js from to out.mp4`: renders a stretch of video (24 fps)

Work in a copy outside the repository, or delete `node_modules`, audio and video files afterwards.

    npm install
    python voice.py 2 MODEL_DIR                # writes voice2.wav and voice2.json, about 2 minutes
    python3 music2.py                          # writes audio2.wav
    node render2.js 0 150 q0.mp4               # run four stretches side by side, up to 600
    # join the parts with ffmpeg concat, add audio2.wav as 160k AAC, use -movflags +faststart

The voice model comes from two npm packages, unpacked with `npm pack --ignore-scripts`:

    pip install kokoro-onnx scipy              # in a virtual environment
    cat kokoro-q8-shards/package/kokoro-q8.part?.bin > MODEL_DIR/kokoro.onnx
    # sha256 fbae9257e1e05ffc727e951ef9b9c98418e6d79f1c9b6b13bd59f5c9028a1478
    # voices.npz: each kokoro-js/package/voices/NAME.bin as float32, shaped (510, 1, 256), under NAME

Keep the voice a character already has. Check the lines with a speech recogniser (pocketsphinx),
also in the finished mix. The cow has no voice: its moo is a sound effect.

## Episodes 3 to 12: `trip/`

One small text file per episode, `trip/epNN.txt`, holds the whole story: places, who stands where, lines,
gags, souvenirs. The top of `trip/story.js` explains how to write one. Lines space themselves out, so the
length follows from the text.

- `trip/story.js N`: prints what happens when, and the length (`len`)
- `trip/draw.js`: borrows episode 2's characters from `draw2.js`; `props.js` has the new characters and things,
  `sets.js` the places, `gags.js` the acting and everything that happens
- `trip/music.py N`: each scene's mood picks its music, each event's sound word its effect

      python voice.py 3 MODEL_DIR                          # voice3.wav, voice3.json
      python trip/music.py 3                               # audio3.wav
      EP=3 node trip/render.js sheet check.png 5 20 60     # look at a few moments first
      EP=3 node -e "console.log(require('./trip/draw.js').check())"   # speakers missing from a scene
      EP=3 node trip/render.js 0 110 q0.mp4                # draw it in parts, then join as above

## The commercials: `ads/`

`ads/ad1.txt` to `ad3.txt` are 30-second commercials for the show, made like a trip episode with the numbers 31 to 33.
`V:` is the announcer, `AD` gives the title, and `ads/look.js` has the end card, the studio and the props. Every one
comes out at exactly 30 seconds; the script stops with an error if the words don't fit. Upload one like an episode
and add it to `ADS` in `programs.js`: it then takes its turn in the breaks on every channel.

## The movie: `movie/`

"Lost in San Antonio" continues after episode 12. It is made like a trip episode, in nine chapters: `movie/mv1.txt` to
`mv9.txt`, numbered 21 to 29 for the tools (`python voice.py 21 MODEL_DIR`, `EP=21 node trip/render.js ...`).
`movie/places.js` has the new friends and places, `movie/action.js` the close-ups, props and big moments.
Join the nine finished chapters with ffmpeg concat (`-c copy -movflags +faststart`).

It is too big for one upload. Cut it into equal pieces and upload each like an episode, then put them together:

    split -b 95000000 -d --additional-suffix=.mp4 -a 1 --numeric-suffixes=1 movie.mp4 lost-in-san-antonio-
    ./ticket.sh lost-in-san-antonio-1.mp4 lost-in-san-antonio-1      # and so on for every piece
    ./ticket.sh movie.mp4 lost-in-san-antonio 5                      # last: 5 is the number of pieces
    curl -X PUT -H "X-Ticket: $(cat ticket.txt)" https://shattered-pwa.nthntjrn.workers.dev/api/program/lost-in-san-antonio

`HELD` in `worker.js` locks its file until it is released; "Watch it first" gets the owner a four-hour pass.
`needsApproval: true` in `programs.js` keeps it hidden, also when the station list can't be loaded, until the owner
presses Release in Station control. It is over the limit per file in Supabase; its second copy is in Neon, see below.

## Putting an episode on the air

1. Length must be 300 to 600 seconds (`ffprobe`), under 50 MB (the backup's limit), with no decode errors.
2. `./ticket.sh episode.mp4 the-name` and save its output with the Cloudflare connector as
   `admin/program-ticket.json` in the R2 bucket `shattered-audio`. It works once, for 30 minutes.
3. Upload with the `curl` line in `ticket.sh`, then download it again and compare.
   Then make the second copy, see below.
4. Add the episode to `programs.js` (with `backupURL` if it has a second copy, and `releaseAt` to let it come on by itself later; at most two a day), bump `CACHE` in `sw.js`, copy both to `public/`, test, and push
   to the working branch. It airs only after the owner says yes and it is merged into `main`.

An uploaded file is not listed anywhere until step 4 is merged, and it can never be overwritten:
give a corrected version a new name.

## Second copy in Supabase

The TV plays an episode's `backupURL` only when the Cloudflare copy fails or stops arriving for
ten seconds. The files are in the public bucket `programs` of the Supabase project
`shattered-backup` (`ttslrlrdsyxfjgqhruue`). The function `backup-episode`
(`supabase/backup-episode.ts`) copies one episode there from Cloudflare. Start it through the
Supabase connector with `execute_sql`, using the project's public "anon" key:

    select net.http_post(
      url := 'https://ttslrlrdsyxfjgqhruue.supabase.co/functions/v1/backup-episode',
      body := '{"name":"the-name"}'::jsonb,
      headers := '{"Content-Type":"application/json","Authorization":"Bearer ANON_KEY"}'::jsonb,
      timeout_milliseconds := 120000);
    -- a few seconds later: the size and sha256 must match the finished film
    select status_code, content from net._http_response order by id desc limit 1;

The plan is free: 1 GB in all and 50 MB a file. Check the space used each time:
`select sum((metadata->>'size')::bigint) from storage.objects where bucket_id = 'programs';`
From 800 MB on, tell the owner. When it is full, leave out `backupURL` for new episodes and ask
the owner what to do. Never move to a paid plan or remove old copies without their yes.

## Third copy in Google Drive

The owner wants all three storages used: Cloudflare R2 plays the shows, Supabase is the backup the TV falls back on, Google Drive
is a private archive. The website never plays from Drive.

`drive/Code.gs` is a Google Apps Script that lives in the owner's own Google account. It needs the service "Google Drive API";
run `start` once to turn it on. Every hour it reads `programs.js` and `/api/station` from the live site and copies what is new
into the folder "SHATTERED storage", also the movie, which Supabase can't hold. It never deletes. So nothing extra is needed for a
new episode: it is copied after step 4 above is merged. After a change to `Code.gs` the owner has to paste it in again.

## Fourth copy in Cloudinary

The owner's free Cloudinary account (cloud `mcecwwuz`) has every show and commercial except the movie: 100 MB a file is the limit.
Copy a new one with the Cloudinary connector, `upload-asset`: `resource_type` video, `file` the show's address on the station
(`/api/media/video%2Fprograms%2Fthe-name.mp4`), `public_id` `shattered/the-name`, `asset_folder` shattered, `overwrite` false.
The `etag` in the answer is the file's md5 and must match the finished film.

The TV uses these copies only for files that have none in Supabase. Supabase is full (987 MB on December 31, 2026), so a new file's `backupURL` is made with `cloudinary()` in `programs.js`:

    https://res.cloudinary.com/mcecwwuz/video/upload/fl_original/shattered/the-name.mp4

Keep `fl_original`: without it Cloudinary shrinks the video, and the first viewer can't skip into it. The plan has 25 credits a month,
one for each GB stored or watched; look with `get-usage-details`. Never move to a paid plan without the owner's yes.

`supabase/copy-episode.ts` can copy to Backblaze B2 or Tigris, but the owner passed on those: it has no keys and does nothing.

## Second copy of the movie in Neon

The owner's free Neon account has the project "SHATTERED storage" (`cool-violet-81126299`, branch `br-jolly-king-bn5aarap`) with the
bucket `shattered`: the movie and one commercial. Keep it private, because the movie is hidden until the owner releases it. The TV
doesn't play from it. The plan has 5 GB, and one file can be up to 5 GiB. Never move to a paid plan without the owner's yes.

To add a file, get a link with the Neon connector (`presign_storage_object`, `operation` upload, `content_type` video/mp4) and send it:

    curl -X PUT -H "Content-Type: video/mp4" -T movie.mp4 "THE_LINK"

No keys are needed. Then get a download link, download it again and compare the sha256. The movie's starts with `412cdbb9`.

## Copies in Dropbox

The owner has 2,000 GB in Dropbox. The folder "SHATTERED storage" has every show, commercial and the movie. It is private, and the TV
doesn't play from it. The Dropbox connector can't take video files, so they go in through the owner's file request "SHATTERED storage":
get its address with the connector (`list_file_requests`; never write it down in this repository, because anyone with it can add files),
then run `REQUEST_URL=... node dropbox/upload.js 500 the-name.mp4 ...`. It needs the hosts `www.dropbox.com`, `cfl.dropboxstatic.com`
and `dl-web.dropbox.com`. Dropbox puts "SHATTERED station - " in front of each name. Check with the connector's `download_link`: its
`content_hash` is the sha256 of the sha256 sums of every 4 MB piece. If the request is closed, ask the owner before making a new one.
