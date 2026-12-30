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

Then put the file in `programs/`, add it to `programs.js`, bump `CACHE` in `sw.js`,
and copy changed site files to `public/`.
