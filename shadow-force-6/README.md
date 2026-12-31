# Shadow Force 6

The owner's team-of-heroes show. `pilot-script.md` is the approved script of the pilot, "Do Not Open": change no spoken words without asking.

**The look:** people drawn like the ones in Channel 13 (real proportions, real faces, soft shading). The owner asked for this and turned down
flat shapes. The people themselves are this show's own; nobody from Channel 13 appears here.

- `cast.jpg` everybody in one picture (its dark armor is the old version)
- `suits.jpg` the hero suits: bright full-color suits with visor helmets, gloves, boots and a belt, as the owner asked
- `show/face.js` faces and hair, `show/sets/10people.js` clothes, hats and the hero suits, `show/rig.js` bodies
- `show/stage.js`, `act.js`, `kit.js`, `render.js` turn a script into moving pictures. They come from Channel 13 (branch `claude/focused-babbage-tyy6fq`,
  `channel-13/README.md` explains the script format)
- `show/places.js`, `things.js`, `core.js` the town, school, pizza place, cabin, woods, Onyx the cat and Lord Hollow, with softer shading (not checked as pictures yet)
- To see the cast: in `show/`, `npm install`, then `node trypeople.js sheet` or `suits` (writes `p_sheet.png`, `p_suits.png`)

Still to do: places, voices, music and the theme song, the scenes, the finished film. Work in a copy outside the repository.
