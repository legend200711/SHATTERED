# Legend & Fallen Angel: Journey to Peanut Butter

The owner's own anime: the pilot, 5 minutes. The story is the owner's; about a tenth was added (the duck, the moose, the list, the jelly ending).
Legend and Fallen Angel are guys. Legend loves peanut butter; Fallen Angel begs him not to take a bath in it.

**It is its own show.** It shares no looks, voices, world or music with Shadow & Chris or Battling Through the Odds.
It is safe for kids: Legend jumps in with his clothes on, and the end card reminds viewers about peanut allergies.
It airs only on its own channel, 10 (the owner's choice). The pilot is approved and on the air. A new episode goes on the air only after the owner says yes to it.

Everything is drawn and composed in code. Fonts: Titan One and Baloo 2 (Open Font License). Voices: Kokoro (Apache 2.0), blended for this show.

- `story.js` what is said and when, faces, poses, camera; `art.js` the heroes and their things; `film.js` places and scenes
- `voice.py` voices, `music.py` music, sounds and the mix, `hear.py` checks the lines with a speech recogniser

Work in a copy outside the repository. `../studio/README.md` explains how to get the voice model.

    npm install
    pip install kokoro-onnx scipy pocketsphinx
    python voice.py MODEL_DIR && python music.py
    node render.js scene beach check.png      # look at a scene first
    ./make.sh                                 # pilot.mp4, must stay under 50 MB and between 5 and 10 minutes

The commercials are `ads.js`: real scenes from the pilot and an end card, exactly 30 seconds, numbers 1 to 3. Nobody says anything new
in them except the announcer. They are on the air as `ad-legend-...`.

    AD=1 python voice.py MODEL_DIR && AD=1 python music.py && ./ads.sh 1      # ad1.mp4

Episode 2, "Jelly Volcano", and episode 3, "6 7 Island", are approved and on the air since the evening of January 1, 2027. Same looks, voices and music. The story is in
`ep02-script.md` (approved), its timing in `ep02.js`, the new places, the jelly and Monkey Lips in `film02.js`. `EP=2` picks it:

    EP=2 python voice.py MODEL_DIR && EP=2 python music.py && EP=2 ./make.sh      # episode02.mp4

Episode 3, "6 7 Island": script `ep03-script.md` (approved), timing `ep03.js`, new places, the milk and King Rob `film03.js`, the same commands with `EP=3`
(-> `episode03.mp4`). It is exactly 367 seconds (6:07) long: the credits take what is left (`story.js`). Encode it again with `-crf 24 -tune animation` to stay under 50 MB.
