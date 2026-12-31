# Shadow Force 6

The owner's team-of-heroes show. `pilot-script.md` is the approved script of the pilot, "Do Not Open": change no spoken words without asking.

**The look:** people drawn like the ones in Channel 13 (real proportions, real faces, soft shading). The owner asked for this and turned down
flat shapes. The people themselves are this show's own; nobody from Channel 13 appears here.

- `cast.jpg` everybody in one picture
- `show/face.js` faces and hair, `show/sets/10people.js` clothes, hats and the shadow armor, `show/rig.js` bodies
- `show/stage.js`, `act.js`, `kit.js`, `render.js` turn a script into moving pictures. They come from Channel 13 (branch `claude/focused-babbage-tyy6fq`,
  `channel-13/README.md` explains the script format)
- `places-draft/` the town, school, pizza place, cabin, woods, Onyx the cat and Lord Hollow, still in the old flat look: to be painted again
- To see the cast: in `show/`, `npm install`, then `node trypeople.js sheet` (writes `p_sheet.png`)

Still to do: places, voices, music and the theme song, the scenes, the finished film. Work in a copy outside the repository.
