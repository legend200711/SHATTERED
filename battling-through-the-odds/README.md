# Battling Through the Odds

An action anime made by the owner of SHATTERED: Chris (flames, blue belt) and his sister Maria (lightning, yellow belt) teleport,
know martial arts, and beat zombies, evil ninjas and one big animal boss per episode. Their mentors are Shadow and Salem.
Motto at the end of every battle: "Stay legendary!" Season 1 is planned as 30 episodes of 10 minutes.

It airs on its own channel, 8, and nowhere else. Uploading works as in `../studio/README.md`.

**It has nothing to do with Shadow & Chris** (`../studio/`): no shared looks, voices, world or music, even where names are the same.

Everything is drawn, sung and composed in code. Fonts: Bangers and Lilita One (Open Font License). Voices: Kokoro (Apache 2.0),
blended for this show; `../studio/README.md` explains how to get the model.

- `rig.js` fighters, faces, poses, flames, lightning, dragon; `fx.js` camera, impacts, teleports, `brawl()`; `places.js` places
- `direct.js` runs an episode: talking, captions, cuts; `opening.js` the opening (same every episode) and its song
- `story.js` works out the timing and explains the script format; `ep01.js`, `ep02.js`, `ep03.js`, `ep04.js`, `ep05.js` are the episodes
- `spirits.js` the wolf, the black cat, the samurai swords, Razor the tiger and the grocery things. From episode 2 on use `opening2`
- `team.js` the team of five from episode 3 on: Diego, Jade and Marcus, their powers, the snake, the Legend Links and King Sting the scorpion
- `ep06.js` episode 6, Behind the Mask
- `ep07.js` episode 7, Do You Remember?; `fangbeast.js` the Fang Beast, his five animals forced into one
- `ep08.js` episode 8, Break the Sword
- `anthony.js` the friend under the mask
- `fang.js` Night Fang (mask, sword, dark fire), the shadows of his five animals and the old photo
- `fusion.js` the two giants of episode 4: Scorpodrake (Lord Scorch and King Sting in one body) and the Legend Beast (the five spirit animals in one); `kit.js` shared helpers for episodes with the whole team

Work in a copy outside the repository.

    npm install
    pip install kokoro-onnx scipy pyworld 'setuptools<81' pocketsphinx
    python voice.py 1 MODEL_DIR && python sing.py MODEL_DIR && python music.py 1
    node render.js 1 shots check.png          # one picture of every scene
    python hear.py 1                          # can a speech recogniser follow the lines?
    python mix.py 1                           # is every line louder than the music?
    ./make.sh 1                               # episode01.mp4, and episode01-air.mp4 under 50 MB
    python flash.py episode01.mp4             # must list nothing: safe for photosensitive viewers

The commercials are `ads.js`: real scenes from the episodes and an end card, exactly 30 seconds, numbers 41 to 43. They are on the air as `ad-battling-...`. Nobody says
anything new in them except the announcer. Make one with `python voice.py 41 MODEL_DIR && python music.py 41 && ./ads.sh 41`.

Length must stay between 5 and 10 minutes (`node story.js 1` prints `len`). Beaten minions go "poof"; nobody gets hurt.
