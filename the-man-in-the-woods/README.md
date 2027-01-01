# The Man in the Woods

The owner's horror movie (22:04). One story from beginning to end, made of three stories they wrote: "The Man in the Woods",
"At 2:00 A.M., the Shadows Come Alive" and "Never Look Under the Bed After Midnight".

**Approved by the owner and on the air, only on its own channel, 11** (the owner's choice, in place of The Legend of Shadows).

It uses the people from The Legend of Shadows (as children, as teenagers and grown up), but it is its own story: no mental-health theme,
no heads-up card, no other show's title. Maria is a friend here, not a sister. The people are kept for new shows in `../characters/`.

Rules: **not for kids.** Never `kids: true`, never on KIDS TV. Scary, but no blood, nobody dies on screen, and we never see what happened to
anybody. The spoken words are the approved script, word for word. The only voices that are not in it call "Sam!" and "Dee!" from far away
while they search the woods. Chris tells the story himself, only where the script says so.

Everything is drawn and composed in code. Font: Lora (Open Font License). Voices: Kokoro (Apache 2.0), blended for these characters.

- `s1.js` every shot and every line, in order; `story.js` works out when each one happens
- `art.js` the people; `p0.js` to `p3.js` the places and things; `d1.js`, `d2.js`, `d3.js` the scenes 1-8, 9-15 and 16-19; `pz.js` title cards and captions
- `build.sh` puts them together as `film.js`
- `voice.py` voices; `m1.py` the music and sounds of this movie; `music.py` the instruments and the mix; `kn.json` when the knocks come
- Checks: `scan.js` broken pictures, `try.js` a few pictures of any shot, `picks.sh` four pictures of every shot, `hearmix.py` can the words be followed under the music?

Work in a copy outside the repository. `places.js`, `lora.woff2`, `lora-italic.woff2` and `package.json` are the ones in `../legend-of-shadows/`,
`flash.py` is in `../battling-through-the-odds/`. `../studio/README.md` explains how to get the voice model.

    cp ../legend-of-shadows/{places.js,lora.woff2,lora-italic.woff2,package.json} ../battling-through-the-odds/flash.py .
    npm install && pip install kokoro-onnx scipy pocketsphinx && mkdir -p c1 && echo '{}' > c1/voice.json
    export EP=1
    python voice.py MODEL_DIR && python music.py       # needs about 9 GB of memory
    ./build.sh && ./make.sh                            # c1/movie.mp4, must stay under 50 MB
    python flash.py c1/movie.mp4                       # must list nothing

## The trailers

Three, 30 seconds each, made of real shots of the movie: 1 "Stay Away from the Woods", 2 "Don't Knock Back", 3 "Don't Let It See You".
No announcer: every spoken word is from the approved script. Never on the kids channels (`kids: false` in `ADS` in `programs.js`).
They are approved and on the air as `ad-woods-...`.

- `ads.js` the shots of each trailer; the last card is `adCard` in `pz.js`; `admusic.py` the sound; `adhear.py` can the words be followed?
- After `voice.py`, save the voices and sounds of the movie without its music: in a copy of `music.py`, before the line `mix=(music+fx*...`, add
  `np.save('c1/stem.npy',((fx*(.45+.55*duck[:,None])+vr*1.12)[:N]*1.45).astype(np.float32))`, and run it
- `AD=1 python admusic.py && ./ads.sh 1` makes `c1/ad1.mp4`; then check it with `flash.py` and `AD=1 python adhear.py`
