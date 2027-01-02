# SHATTERED

A retro TV station (static site plus a Cloudflare Worker). See README.md.

## Release schedule (the owner's choice, December 31, 2026)

- Everything that was out on December 31, 2026 stays on the air, with all its episodes. Don't take any of it back.
- Late on December 31, 2026 the owner had everything finished released before midnight, "the last time": from then on the 6:00 AM schedule holds.
- Every new episode from January 1, 2027 on goes on the schedule: after the owner's yes it comes on by itself at 6:00 AM Central (`releaseAt` in `programs.js`), on the next free day, at most two a day.
- "Lost in San Antonio" stays locked until the owner presses Release. Never release it for them.
- The owner sees every finished show early, on their own VHS and DVD pages only (their wish); everyone else gets it on its release date. That works by itself for anything in `programs.js` with `releaseAt` or `needsApproval`. Leave `backupURL` out until it is out: that copy has no lock.

## Shadow & Chris

- It is a kids show: keep every episode friendly and safe for children.
- Every new episode is 5 to 10 minutes long, never shorter or longer. The one exception is the movie the owner asked for, "Lost in San Antonio" (`studio/movie/`, about 92 minutes).
- The owner is the only creator. Make an episode only after they give permission for that episode; no answer means no episode.
- One or two new episodes a day, never more. `releaseAt` in `programs.js` puts them on the air by itself.
- Send each finished episode to the owner. Upload it and merge it into `main` only after they say yes to that episode.
- The movie stays hidden (`needsApproval` in `programs.js`) until the owner presses Release in Station control. Never release it for them.
- The story comes from the owner. If they gave no idea, ask; make one up only if they say to.
- The 30-second commercials for the show (`studio/ads/`, `ADS` in `programs.js`) air on every channel, also 11 and 12 (the owner's choice); the show itself does not.
- Commercials for every show and movie (the owner's wish): three each, 30 seconds, cut from the real episodes, and each day another one. On 7, 8 and 10 only commercials for kids shows. Send each set to the owner; it airs only after their yes. On the air: Shadow & Chris, Battling Through the Odds, Legend & Fallen Angel and The Man in the Woods (`kids: false`, so never on 7, 8 or 10). Keep the ones for "Lost in San Antonio" off the air until the owner releases it or says to tease it.
- Number them in order (season, episode) in `programs.js` with `kids: true`. They air only on channel 7, KIDS TV.
- Phone numbers shown must be made up (555-01xx), and card creatures must be original drawings.
- Season 1: episodes 1 and 2 are out, and the owner approved 3 to 12 (the four-week trip to Canada, `studio/trip/`), which all come on by themselves on December 31, 2026 at 12:30 PM Central (the owner's New Year's Eve marathon, a one-time exception to the limit of two new episodes a day). The tools and upload steps are in `studio/README.md`; the files live in Cloudflare R2, with a second copy in Supabase and a third in the owner's Google Drive (`studio/drive/`), not in this repository.

## Battling Through the Odds

- The owner's action anime, in `battling-through-the-odds/`. It has nothing to do with Shadow & Chris: never share looks, voices, world or music.
- Chris has flames and a blue belt, Maria has lightning and a yellow belt, both teleport; mentors Shadow and Salem; minions are zombies and evil ninjas; a new animal boss each episode. The opening plays before every episode, they transform into ninja uniforms every time, and battles end with "Stay legendary!"
- From episode 2 on they transform by calling their spirit animals (Chris: a wolf, Maria: a black cat) and fight with samurai swords. The swords never hurt anyone: they only break dark magic (minions go "poof").
- From episode 3 on they are a team of five: Diego (tiger, wind, green belt), Jade (snake, water, purple belt) and Marcus (lion, earth, red belt) teleport too. Jade invented the Legend Links, devices like cell phones; Shadow and Salem need none, they talk through the Links with their minds.
- Episode 4, "Stronger Together": Lord Scorch (dragon) and King Sting (scorpion) come back with the Crow People and join into Scorpodrake; the five join their spirit animals into the Legend Beast. Approved and on the air since the late evening of December 31, 2026 (see the release schedule).
- Episode 4 airs in its second version since January 1, 2027 (the owner's choice); don't air the first one again. In it the Crow People are mean and serious, never joking; zombies and ninjas fight along with them; Lord Scorch, King Sting and Scorpodrake look evil; the five animals join one by one (heart, claws, shield, courage, lightning). Keep them that way in later episodes.
- Episode 5, "Night Fang" (approved; comes on by itself on January 2, 2027 at 6:00 AM Central; no `backupURL` yet, because Supabase is full and Cloudinary was at 24.09 of 25 credits): the crow leader makes a ninja out of the last dark feather, Night Fang, who beats all five. The owner's plan (`battling-through-the-odds/season-notes.md`): the heroes lose for at least four episodes; he is a close friend who disappeared a year ago, also named Chris, but everybody calls him Anthony (his look is in `anthony.js`); breaking his sword is not enough, the crow leader must be beaten too; he joins the team in the season finale (15 minutes). He never speaks, wears black and silver (never green), and nobody says or shows who he is before episode 6, where the heroes find out (the owner's choice); the crow leader erased his mind after episode 5, so he doesn't remember them.
- Episode 6, "Behind the Mask" (approved; comes on by itself on January 6, 2027 at 6:00 AM Central; no `backupURL` yet): the mask comes off and it is Anthony, but he doesn't know them. His memories are little lights in the crow leader's cage. His eyes are purple under the spell and brown when he is free; the mask stays off from now on. Make episodes 9 and 10 only when the owner asks for each.
- Episode 7, "Do You Remember?" (approved; comes on by itself on January 7, 2027 at 6:00 AM Central; no `backupURL` yet): the five bring Anthony tacos, his joke, his song and his skateboard instead of swords; it almost works. His five animals are forced into the Fang Beast (`fangbeast.js`), which beats the Legend Beast; the spirit animals are only sleeping. He secretly takes one taco of six. All the chains hang on his sword.
- Episode 8, "Break the Sword" (approved; comes on by itself on January 8, 2027 at 6:00 AM Central; no `backupURL` yet): each time Anthony fought the spell his sword cracked; at five cracks the five break it together. His five animals are free and go home, but his eyes stay purple, the crow leader still has his memories and takes him to the black tower, where it makes a bigger sword. Episode 9, "Bring Him Home", starts there.
- It airs only on its own channel, 8 (the owner's choice), not on KIDS TV. Episodes 1 to 3 are approved: 1 is on the air, and 2 and 3 come on by themselves on December 31, 2026 at 12:30 PM Central, in the same marathon.
- 30 episodes in three seasons of 10 (the owner's choice, January 1, 2027): Season 1 is episodes 1 to 10 and ends with the 15-minute finale, then Season 2 and Season 3 have 10 each. Episodes are 10 minutes. The same rules apply: safe for kids, one episode at a time after the owner's yes, and on the air only after they say yes to that finished episode.

## Legend & Fallen Angel

- The owner's comedy anime, in `legend-and-fallen-angel/`. It is its own show: never share looks, voices, world or music with the others. Legend and Fallen Angel are guys.
- The story is the owner's; add only about 10% to it. Safe for kids: Legend keeps his clothes on in the peanut butter.
- It airs only on its own channel, 10 (the owner's choice), not on KIDS TV. The pilot, "Journey to Peanut Butter", is approved and on the air. Episode 2, "Jelly Volcano" (5 minutes), is approved and on the air since the evening of January 1, 2027 (the owner asked for episodes 2 and 3 right away, an exception to the 6:00 AM schedule; no `backupURL` yet): Monkey Lips, literally a monkey with big lips, has the bread, and Fallen Angel falls into the jelly volcano. It ends with a tease for a Milk Ocean. Episode 3, "6 7 Island" (exactly 6:07), is approved and on the air since the same evening (no `backupURL` yet): King Rob, the 6 7 King, a human with a crown that says 67, keeps the ocean of milk and loves to say "6 7" (spoken "six seven"); it ends by asking whether this is the last of the adventures, which only the owner decides. A new episode is made and aired only after the owner's yes.

## The Legend of Shadows

- The owner's show about their own life with depression, in `legend-of-shadows/`. For adults: never `kids: true`, never on KIDS TV, and the kids rules above don't apply to its story. It is its own show: never share looks, voices, world or music with the others.
- Daily life in real scenes, never narrated. The story is the owner's: ask, don't guess, and keep what they mark "not for TV" out of the script and this repository.
- The owner approves the script first, then the finished episode; only then does it air. 5 to 10 minutes. Starts with a heads-up card, ends with 988. Never show self-harm or how someone died.
- Leave out losing a friend: no lost friend, voicemail from one, empty seat or grief in any episode (the owner's choice).
- Keep every episode in the style of the first two, "I'm Okay" and "3 AM", and leave the owner's published songs out (their choice).
- The owner stopped this show on December 31, 2026 and brought it back the same day: episodes 1 to 4 are approved and on the air, only on its own channel, 12 (11 belongs to The Man in the Woods). Episode 1 airs in its second version, without losing a friend; never air the first one. Episodes 5, "Read, Not Answered", and 6, "Green Heart", are approved and on the air since the evening of December 31, 2026 (the owner asked for that night, an exception to the 6:00 AM schedule). They are the last ones (the owner's choice): make no episode after 6, and no movie, without the owner asking.

## Channel 13

- A spooky comedy with the characters from `characters/`: six friends get a free old TV station, and at 2:00 AM what is on the air comes out. The owner gave full power for one season of 10 episodes of 10 minutes, made from their ideas. It is its own show, never narrated, with no lost friend.
- The owner asked for the intro first and approved it: it opens every episode.
- It airs only on its own channel, 13 (the owner's choice; the test pattern moved to 14), not on KIDS TV. Episodes 1 to 10 ("Free TV Station", "Is It a Sandwich?", "The Ninjas Work for Me", "Thirty-Five Levels", "Three Knocks", "Save My Number", "Six Chairs", "Up Too Late", "Please Stand By", "Stay") are approved and on the air. The season is complete. Make no new episode or season without the owner asking; a new one airs only after their yes to it.

## Shadow Force 6

- The owner's team-of-heroes show, in `shadow-force-6/`. Always write the full name with the 6. It must not use anything from Power Rangers (name, suits, coins, morphers, robots, catchphrases), and it is its own show: never share people, voices, world or music with the others. No ninjas, except the evil copies in episode 3 (the owner's wish), which must not look like those of Battling Through the Odds.
- Five teenagers: Mateo (red, shadow fire), Zoe (pink, speed), Malik (yellow, strength), Naomi (blue, shields), Eli (black, walks through shadows). A sixth, a boy in green, first shows up in episode 3, fights alone, and joins when they learn who he is in episode 6 or 7, not before (the owner's choice); he is never evil, and the owner decides who he is. The owner's plan for the next episodes is in `shadow-force-6/season-notes.md`. Sensei Hoshi and his black cat Onyx guide them. They wear Shadow Bands and call "Shadows, rise!"
- The villain is Benny, the pizza place owner, who doesn't know Lord Hollow lives inside him. The heroes don't know either. The zombies (Hollows) are townspeople under a spell: they are never hurt, and always set free.
- Every episode has the intro and ends at Starlight Slice, the pizza place. The owner takes it one episode at a time; episodes are about 30 minutes. Season 1 ends with episode 10, the finale, 20 to 30 minutes, where the heroes lose and retreat; season 2 is the last one, with 20 episodes (the owner's choice).
- The people must look real, drawn like the characters of Channel 13 (the owner's choice; no flat shapes), but they are this show's own people.
- When they transform they wear bright full-color hero suits in the style of animated ranger teams (the owner's wish): visor helmet, gloves, boots, belt. The designs are our own, with the eclipse as the team's sign.
- The evil six (Asher, Sloane, Knox, Vera, Silas, Thorne) are six new teenagers with their own faces, black suits, voices and powers, never clones of the heroes (the owner's wish). Only from the morning to the sunset of episode 8 do they wear the heroes' colors and helmets, as a disguise. Nobody knows who they are (the owner's wish of January 1, 2027): they wear their own black helmets whenever anybody else is there, go to Riverside High, another school across the river, and meet the heroes only in battle, never as friends; only the viewers see their faces, when the six are alone. They transform on screen, and the heroes keep their helmets on in battles.
- It airs only on its own channel, 15 (the owner's choice; the test pattern stays on 14), not on KIDS TV. The pilot, "Do Not Open" (27 minutes), and episode 2, "The Night Before Halloween" (25 minutes), are approved and on the air. Episode 3, the Halloween special "The Mask Maker" (26 minutes), and episode 4, "The One Who Stands Alone" (24 minutes), are approved and on the air since the evening of December 31, 2026 (the owner wanted everything out before midnight, an exception to the 6:00 AM schedule). Episode 5, "Picture Day" (21 minutes), is approved and on the air since the late evening of December 31, 2026. Episode 6, "The Seat at the End" (21 minutes; Rowan Reed is found out as the green hero and joins), is approved and comes on by itself on January 1, 2027 at 6:00 AM Central. The new version of episode 7, "Plan B" (19 minutes), is approved and comes on by itself on January 2, 2027 at 6:00 AM Central. The new versions of episodes 8, "Hello" (19 minutes), 9, "Too Heavy" (18 minutes), and 10, "Midnight" (22 minutes), are approved, too, and come on by themselves on January 3, 4 and 5, 2027 at 6:00 AM Central. Never air the old files (`plan-b`, `plan-b-2`, `hello`, `hello-2`, `too-heavy`, `too-heavy-2`, `midnight`). Episode 10 is the season 1 finale; season 2 starts exactly where it ends. Make and air each next episode only after the owner's yes.

## What's Happening, Chris?

- The owner's comedy with themselves as the main character, in `whats-happening-chris/`: Chris, their sister Maria and their friend John start with everyday things that turn into crazy adventures. Never serious trouble, only people telling them to act like adults. Catchphrase: "What's happening?" It is its own show: never share looks, voices, world or music with the others, and this Chris is not the Chris of any other show.
- They are drawn cartoons. The owner's photos are private: never in this repository or on the website. The real first names are fine (the owner said yes).
- For the whole family. The owner approves the script first, then the finished episode; only then does it air, on the release schedule.
- It airs only on its own channel, 16 (the owner's choice), not on KIDS TV. The pilot, "We Were Going Out to Eat" (5 minutes), is approved and comes on by itself on January 3, 2027 at 6:00 AM Central. Episode 2, "Game Day" (5 minutes), is approved and comes on by itself on January 4, 2027 at 6:00 AM Central. Episode 3, "Laid-Back Day" (10 minutes), is approved and comes on by itself on January 5, 2027 at 6:00 AM Central. The games in it are our own made-up ones: never use real game names, characters or consoles. Make no new episode without the owner's yes.

## Shadows of Legends

- The owner's team-of-heroes show, for teenagers and adults: never `kids: true`, never on KIDS TV. It is its own show: nothing from Power Rangers, and never share people, looks, voices, world or music with the others. Don't mix it up with The Legend of Shadows or Shadow Force 6.
- Legend (green) leads and is the only human on the team; Roxy (pink, strong), Danny (yellow, energetic), Tasha (blue, athletic) and Victor (black, smart) are aliens from different worlds. Shadow, an alien, is their mentor, in a cave lit by dragonflies. The villain is Lord Exotic (dragon, scorpion and alligator), his minions are ninja crows. They call "We summon the ancient powers!" and wear helmets when transformed. On this Earth aliens and humans get along.
- "Make it feel like a real TV show" (the owner's wish): every episode opens with the titles that show the characters' names, and has over-the-shoulder shots, looks at the people listening, and end credits. Whoever walks toward something is seen from behind, and people walk the way they face and knock facing the door, never backwards.
- The look is painted and realistic (the owner's "Keep this look"), a little more animated since the second version of episode 1: dark outlines, brighter colors, thicker legs. The code and drawings are not in this repository, because it is public and the owner hasn't said yes to that: ask them for shadows-of-legends-1-code.zip. Their photos stay private: never here, never on the website.
- The owner approves the script first, then the finished episode; only then does it air, on the release schedule.
- The owner had channel 17 and episode 1, "Stop Running", taken off the station on January 2, 2027, before it aired. The show has no channel now. Don't put it back, and make or air nothing of it without the owner asking. The two finished files are kept private in R2 under `admin/retired/`.

## Never Alone in Our Shadows

- The owner's team-of-heroes show with mental health as its theme, for young adults and adults: never `kids: true`, never on KIDS TV. It is its own show: nothing from Power Rangers, and never share voices, world or music with the others. Don't mix it up with Shadows of Legends, The Legend of Shadows or Shadow Force 6.
- Five strangers in their 20s, all human, in dragonfly uniforms. Each battles a demon of their own, a voice that lies to them: Legend (green, leader; depression and shame), Elena (pink; trust), Nia (yellow; anxiety), Claire (blue; perfectionism), Dominic (black; loneliness). They look like people from The Legend of Shadows (the owner's wish). Shadow, an alien, is their mentor, in a cave full of dragonflies. They call "We summon the ancient powers!"
- The villain is Lord Exotic (dragon, scorpion and alligator) with crow minions. He took six people in their 20s and put them under a spell ("nobody cared about you, you won't be missed"): Adrian (red, the leader, a man), Paige (pink), Mason (yellow), Theo (blue), Kira (black), Simone (purple). The evil team never appears in costume before episode 4 (the owner's choice).
- Never show self-harm, and nobody is cured by a superpower. Every episode ends with the 988 card.
- Like a real TV show: titles with the names, over-the-shoulder shots, end credits. Whoever walks toward something is seen from behind, and people walk the way they face, never backwards.
- The code and drawings are not in this repository, because it is public and the owner hasn't said yes to that: ask them for never-alone-in-our-shadows-1-code.zip.
- The owner approves the script first, then the finished episode; only then does it air, on the release schedule. Make no new episode without the owner's yes.
- It airs only on its own channel, 17 (the owner's choice). Episode 1, "The Strangers" (18 minutes), is approved and comes on by itself on January 6, 2027 at 6:00 AM Central (no `backupURL` yet).

## The Man in the Woods

- The owner's horror movie, in `the-man-in-the-woods/`, 22 minutes: one story made of three of theirs, with the people from The Legend of Shadows. It is its own story: no mental-health theme, no heads-up card, no 988, no other show's title.
- Not for kids: never `kids: true`, never on KIDS TV. Scary, but no blood, nobody dies on screen, and never show what happened to anybody.
- The script is approved word for word: change or add no spoken words without asking.
- It is approved and on the air, only on its own channel, 11 (the owner's choice, in place of The Legend of Shadows).
