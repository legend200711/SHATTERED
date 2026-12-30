# Studio: how Shadow & Chris is made

Everything is drawn and composed in code; there are no outside images, voices or music.
Files without a number are episode 1, files ending in `2` are episode 2.

- `story*.js`: dialogue `[who, start, seconds, text]`, collected items, saved phone numbers
- `draw*.js`: characters, props and scenes; `frame(t)` paints one 960x720 picture
- `music*.py`: soundtrack, sound effects and character voices (numpy, scipy)
- `sheet*.js out.png t1 t2 ...`: contact sheet for checking scenes
- `render*.js from to out.mp4`: renders a stretch of video (24 fps)

Work in a copy outside the repository, or delete `node_modules`, audio and video files afterwards.

    npm install
    python3 music2.py                          # writes audio2.wav
    node render2.js 0 150 q0.mp4               # run four stretches side by side, up to 600
    # join the parts with ffmpeg concat, add audio2.wav as 160k AAC, use -movflags +faststart

## Putting an episode on the air

1. Length must be 300 to 600 seconds (`ffprobe`), under 50 MB (the backup's limit), with no decode errors.
2. `./ticket.sh episode.mp4 the-name` and save its output with the Cloudflare connector as
   `admin/program-ticket.json` in the R2 bucket `shattered-audio`. It works once, for 30 minutes.
3. Upload with the `curl` line in `ticket.sh`, then download it again and compare.
   Then make the second copy, see below.
4. Add the episode to `programs.js` (with `backupURL` if it has a second copy), bump `CACHE` in `sw.js`, copy both to `public/`, test, and push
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
