# What's Happening, Chris?

The owner's own comedy. Chris (the owner as a cartoon), their sister Maria and their friend John start with everyday things that
turn into crazy adventures. Never serious trouble: at worst somebody tells them to act like adults. Catchphrase: "What's happening?"

**It is its own show.** It shares no looks, voices, world or music with the others, and this Chris is not the Chris of any other show.
It is made for the whole family. It airs only on its own channel, 16. A new episode is made and aired only after the owner's yes.

The characters are drawn cartoons. The owner's photos are private: never put them in this repository or on the website.

Episode 1, the pilot, "We Were Going Out to Eat": 5 minutes, approved by the owner, on the air from January 3, 2027 at 6:00 AM Central.
Episode 2, "Game Day", in `02-game-day/`: 5 minutes, approved by the owner, on the air from January 4, 2027 at 6:00 AM Central. It uses the people
and places of this folder (`art.js`, `places.js`) and its own story, film, voices and music. All video games in it are made up.
Episode 3, "Laid-Back Day", in `03-laid-back-day/`: 9 minutes 36 seconds, approved by the owner, on the air from January 5, 2027 at 6:00 AM Central. It is
built like episode 2. The mall, its stores and the toys in it are made up.
The scripts are approved word for word: change or add no spoken words without asking.

Everything is drawn and composed in code. Fonts: Bangers and Patrick Hand (Open Font License). Voices: Kokoro (Apache 2.0), blended for this show.

- `story.js` what is said and when, faces, poses, camera; `art.js` the people and their things; `places.js` the places; `film.js` the scenes
- `voice.py` voices, `music.py` music, sounds and the mix, `hear.py` and `hearmix.py` check the lines with a speech recogniser

Work in a copy outside the repository. `../studio/README.md` explains how to get the voice model.

    npm install
    pip install kokoro-onnx scipy pocketsphinx
    python voice.py MODEL_DIR && python music.py
    node render.js scene aisle,sword check.png      # look at a scene first
    ./make.sh                                       # pilot.mp4, must stay under 50 MB and between 5 and 10 minutes
    python ../battling-through-the-odds/flash.py pilot.mp4      # must list nothing
