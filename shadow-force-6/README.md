# Shadow Force 6

The owner's team-of-heroes show. `pilot-script.md` is the approved script of the pilot, "Do Not Open": change no spoken words without asking.

**The look:** people drawn like the ones in Channel 13 (real proportions, real faces, soft shading). The owner asked for this and turned down
flat shapes. The people themselves are this show's own; nobody from Channel 13 appears here.

- `cast.jpg` everybody in one picture (its dark armor is the old version)
- `suits.jpg` the hero suits: bright full-color suits with visor helmets, gloves, boots and a belt, as the owner asked
- `show/face.js` faces and hair, `show/sets/10people.js` clothes, hats and the hero suits, `show/rig.js` bodies
- `show/ep/01.txt` the whole pilot as stage directions, `ep/intro.txt` the opening. `show/stage.js`, `act.js`, `kit.js`, `render.js` turn them into
  moving pictures. They come from Channel 13 (branch `claude/focused-babbage-tyy6fq`, `channel-13/README.md` explains the script format)
- `show/sets/` places, Onyx, Lord Hollow, effects and close-ups; `places.js`, `things.js`, `core.js` the drawings they use
- `voice.py` speaks every line (`cast.json`: who sounds how), `sing.py` sings the opening, `band.py` all music, `sounds.py` all sounds, `mix.py` puts them together
- Checks: `words.py` (every spoken word is the script's), `clear.py` (can everybody be understood), `tune.py` (are the notes right), `one.js`/`shots.js` stills
- `make.sh` makes the film, `station.sh` the copy under 50 MB for the station

Work in a copy outside the repository. `EP=01 OUT=folder` goes in front of every command; the voice model (`kokoro.onnx`, `voices.npz`) is not in here.
The pilot is approved and on the air on channel 15.

Episode 2, "The Night Before Halloween": script in `ep02-script.md`, stage directions in `show/ep/02.txt`, its places, people and dragon in `show/sets/70ep02.js` and `75ep02b.js`. Approved and on the air on channel 15.

Episode 3, the Halloween special "The Mask Maker": script in `ep03-script.md`, stage directions in `show/ep/03.txt`, its costumes, places and monster in `show/sets/80ep03.js` and `85ep03b.js`. Approved; comes on by itself on channel 15 on January 1, 2027 at 6:00 AM Central.
