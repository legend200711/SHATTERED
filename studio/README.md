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

1. Length must be 300 to 600 seconds (`ffprobe`), under 95 MB, with no decode errors.
2. `./ticket.sh episode.mp4 the-name` and save its output with the Cloudflare connector as
   `admin/program-ticket.json` in the R2 bucket `shattered-audio`. It works once, for 30 minutes.
3. Upload with the `curl` line in `ticket.sh`, then download it again and compare.
4. Add the episode to `programs.js`, bump `CACHE` in `sw.js`, copy both to `public/`, test, and push
   to the working branch. It airs only after the owner says yes and it is merged into `main`.

An uploaded file is not listed anywhere until step 4 is merged, and it can never be overwritten:
give a corrected version a new name.
