# The characters

The owner likes these people and keeps them for new shows. They come from The Legend of Shadows and The Man in the Woods.
`cast.jpg` shows everybody.

## Rules

- They wait here until the owner has an idea. Use them only in a show the owner asks for, with the owner's story and their yes.
- A new show is its own story. The theme, the storms, the green hearts and the 988 card of The Legend of Shadows stay there.
- Who is family, a friend, a child or a grown-up is up to each story: Maria is Chris's sister in The Legend of Shadows and a friend in the movie.
- Faces, hair and voices stay as they are. Clothes can change.
- They are not the Chris and Maria of Shadow & Chris or Battling Through the Odds, who only have the same names. Never mix them.
- In a show for kids the kids rules count for them too, and the man in the woods stays out of it.
- Left out on purpose: the lost friend ("R" in the old voice files).

## Who is who

| Name | in the code | Looks | How they are |
|---|---|---|---|
| Chris | `CHRIS` | dark hair over the forehead, stubble, green hoodie, headphones around his neck | makes music, quiet, dry jokes: "So you were listening!" |
| Maria | `MARIA` | long brown hair, rust-red coat, blue-green scarf | loud, funny, always shows up: "Are you showering or moving in?" |
| Dee | `DEE` | black hair in a bun, yellow sweater | starts silly arguments ("Is cereal a soup?"), then checks on everybody. Has a nephew who turns seven |
| Marcus | `MARCUS` | short hair, stubble, dark red hoodie | the joker, mostly about food: "I said I wanted a sandwich." |
| Jo | `JO` | long red-brown hair, green eyes, blue sweater | soft voice, honest: "You don't have to be funny." |
| Sam | `SAM` | long black hair, purple sweater | sleepy and jumpy: "It is not me!" |
| Walt | `WALT` | short gray hair, stubble, brown-red hoodie | the oldest, calm. Has a voice, but has not said a word on TV yet |
| Ms. Bell | `BELL` | gray bun, glasses, blue sweater | a counselor, patient, short questions: "Start with five." |
| Mom, Dad | `MOM`, `DAD` | brown bun and red sweater; gray hair and blue hoodie | Chris's parents in the movie, careful, keep things to themselves |
| Chris as a boy | `BOY` | big head, brown hoodie | curious: "What man?" |
| the five as teenagers | `TEEN_CHRIS`, `TEEN_MARIA`, `TEEN_DEE`, `TEEN_MARCUS`, `TEEN_SAM` | no stubble, other sweaters | the same people, voices a little higher |
| the two cats | `cat()` | one gray, one orange | Chris's cats in the movie, no names yet |
| the man in the woods | `man()` | very tall, very thin, black | never moves, never speaks |

Also drawn: `COWORKER` (the man who waves in "3 AM", no voice), and two who were never on TV: `NEIGHBOR` (no voice) and `SOL`, a young person with a voice.

## Files

- `art.js` the drawings, the newest version. It can take the place of the `art.js` of any episode; old scenes look the same with it.
- `voices.json` everybody's voice; `voice.py` speaks a line with it, exactly as on TV
- `cast.js` draws the picture of everybody

Work in a copy outside the repository. `../studio/README.md` explains how to get the voice model.

    cp -r ../characters ../legend-of-shadows COPY && cd COPY/characters
    npm install && pip install kokoro-onnx scipy
    node cast.js cast.png                                          # everybody in one picture
    python voice.py MODEL_DIR out.wav DEE "Hey! How are you doing?"

For a new show, start from the newest episode (`legend-of-shadows/`, with `ep4/*` copied over it), put this `art.js` in and take the
voices from `voices.json`.
