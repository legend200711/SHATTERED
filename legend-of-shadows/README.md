# The Legend of Shadows

The owner's own show for adults: Chris's daily life, played out in real scenes. **There is no narrator.** The story comes from the owner.

**The owner stopped the show after episode 2 and gave its channel, 11, to their horror movie, `../the-man-in-the-woods/`, where the people live on.
Then they brought it back for two episodes, 3 and 4.** Nothing of the show is on the air until they say yes to a finished episode. Make and air nothing else of it without asking.

**It is its own show.** No shared looks, voices, world or music with the others, even where names are the same. It had its own channel, 11, and never belongs on KIDS TV.

- Episode 1, "I'm Okay" (9:09), and episode 2, "3 AM" (8:28): approved by the owner, on the air on December 31, 2026 until the movie took the channel.
  The files are kept. To bring them back, uncomment them in `../programs.js` and give the show a channel in `../tv.js`.
- Episode 3, "The Mirror" (6:37), and episode 4, "My Sister" (6:12): finished on December 31, 2026 and sent to the owner. Not on the air until their yes; they need a channel (11 belongs to the movie).
- Episodes 5 and 6 were finished and 10 to 12 were written before the show was stopped. Not on the air.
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
- `ep2/`, `ep3/`, `ep4/` the files that are different for that episode: copy this folder, then copy `ep2/*` over it (`ep3/` and `ep4/` are not in `main`: they never aired)

Work in a copy outside the repository. `../studio/README.md` explains how to get the voice model.

    npm install && pip install kokoro-onnx scipy pocketsphinx
    python voice.py MODEL_DIR && python music.py
    node render.js shots check.png            # one picture of every scene
    ./make.sh && ./join.sh                    # episode01.mp4, must stay under 50 MB and between 5 and 10 minutes
    python ../battling-through-the-odds/flash.py episode01.mp4     # must list nothing
