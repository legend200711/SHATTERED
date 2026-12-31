# Channel 13

A 10-episode season made from the owner's ideas, with the characters kept in `characters/`. The whole story is in `season.md`.
It is its own show: no look, voice, world or music is shared with the other shows, and there is no narrator.

Episodes 1 and 2 are on the air, on channel 13. Each finished episode goes to the owner first. It is uploaded and put on a channel only after their yes to that episode.

## The intro

The owner asked for an intro before any more episodes, and said yes to this one for all 10. It is 39 seconds: `ep/intro.txt` (what happens),
`sets/intro.js` (name plates and title) and `intro` in `band.py` (music, 20 bars). Every episode gets it from the line `< intro`.
To look at it alone, use episode number 90.

## Making an episode

    EP=02 OUT=/some/folder python3 voice.py MODEL_FOLDER   # the voices (Kokoro, offline)
    EP=02 OUT=/some/folder python3 mix.py                  # voices, sounds and music together
    EP=02 OUT=/some/folder CRF=29 PRE=medium ./make.sh     # the pictures, then the finished file

Look before drawing it all: `node render.js info` (length and places) and `node render.js sheet OUT.png 40 60 80` (pictures at those seconds).
Keep an episode under 10 minutes and its file under 50 MB. `gap` at the top of a script is the pause between lines: it sets the length.

| File | What it is |
| --- | --- |
| `ep/NN.txt`, `ep/NN.js` | the script, and pictures only that episode needs |
| `stage.js` | turns a script into moving pictures |
| `act.js`, `rig.js`, `kit.js` | faces and poses, bodies, drawing tools |
| `sets/` | places, creatures and props |
| `band.py`, `sounds.py`, `mix.py` | music, sounds, the final sound |
| `voice.py`, `cast.json` | who speaks with which voice |

Phone numbers on screen are made up (555-01xx). Nobody gets hurt, there is no blood, and no friend is lost.
