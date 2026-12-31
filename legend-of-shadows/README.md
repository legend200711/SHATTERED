# The Legend of Shadows

The owner's own show for adults: Chris's daily life, played out in real scenes. **There is no narrator.** Season 1 is planned as 12 episodes
of about 10 minutes, then a movie. The story comes from the owner; the script of an episode is approved before anything is drawn.

**It is its own show.** No shared looks, voices, world or music with the others, even where names are the same. It airs only on channel 11, never on KIDS TV.

- Episode 1, "I'm Okay" (9:09): approved by the owner and on the air on channel 11.
- Episode 2, "3 AM" (8:28): approved by the owner and on the air on channel 11.
- Episode 3, "The Mirror" (6:37): script approved, finished, waiting for the owner's yes. Not on the air.
- Scripts approved and next to be made: 4 "My Sister", 5 "Read, Not Answered", 6 "Green Heart", 10 "The First Song", 11 "Somebody Heard It",
  12 "Still Fighting". 7 "Heartbreak" and 8 "The Body Too" have no script yet: they need the owner's own details. The old idea for 9 was dropped: the owner wants nothing about losing a friend, so 9 needs a new idea from them.
- An earlier film with the same people, "Still Here", was turned down for its story. Never air it. It is in the git history.

Rules: never show or describe self-harm, or how someone died, and leave out losing a friend. No instant cure. Every episode has light moments too, starts with a heads-up card and
ends with 988 (call or text, US), a real number on purpose. Real people get made-up names unless they said yes. What the owner marks "not for TV"
stays out of the script and out of this repository.
The songs the owner has published stay out of the show (their choice); it only uses music written for it. Every episode keeps the style of the first two.
Dark blue storms are depression, his shadow is what he can't explain, green hearts are the people beside him, music is his voice.

Everything is drawn and composed in code. Font: Lora (Open Font License). Voices: Kokoro (Apache 2.0), blended for this show.

- `story.js` what is said and when; `art.js` the people; `places.js` the places; `film.js` the scenes
- `voice.py` voices, `music.py` music, sounds and the mix; `looks.js` the look sheets of Chris and Maria
- `hear.py`, `hearmix.py` can a speech recogniser follow the lines, alone and in the mix?
- `ep2/`, `ep3/` the files that are different for that episode: copy this folder, then copy for example `ep3/*` over it

Work in a copy outside the repository. `../studio/README.md` explains how to get the voice model.

    npm install && pip install kokoro-onnx scipy pocketsphinx
    python voice.py MODEL_DIR && python music.py
    node render.js shots check.png            # one picture of every scene
    ./make.sh && ./join.sh                    # episode01.mp4, must stay under 50 MB and between 5 and 10 minutes
    python ../battling-through-the-odds/flash.py episode01.mp4     # must list nothing
