# Still Here

The owner's anime for grown-ups and teens, about 10 minutes. Chris talks us through his everyday life with anxiety, depression,
paranoia and bipolar disorder, and his sister Maria shows up for him. The story is the owner's.

**It is its own show.** No shared looks, voices, world or music with the others, even where names are the same. Not for KIDS TV:
it gets its own channel, with a heads-up card first. Status: script and looks approved; the finished episode (9:50) waits for the owner's yes. It goes on the air
only after the owner says yes to the finished episode.

Rules: never show or describe self-harm, or how the friend died. No instant cure: he gets help and people stay. The end card shows
988 (call or text, US), a real number on purpose. The Static is slow and soft: safe for photosensitive viewers.

Everything is drawn and composed in code. Font: Lora (Open Font License). Voices: Kokoro (Apache 2.0), blended for this show.

- `story.js` what is said and when; `art.js` the people and the Static; `places.js` the places; `film.js` the scenes
- `voice.py` voices, `music.py` piano, strings, sounds and the mix; `looks.js` the look sheets
- `hear.py`, `hearmix.py` can a speech recogniser follow the lines, alone and in the mix?

Work in a copy outside the repository. `../studio/README.md` explains how to get the voice model.

    npm install && pip install kokoro-onnx scipy pocketsphinx
    python voice.py MODEL_DIR && python music.py
    node render.js shots check.png            # one picture of every scene
    ./make.sh && ./join.sh                    # still-here.mp4, must stay under 50 MB and between 5 and 10 minutes
    python ../battling-through-the-odds/flash.py still-here.mp4     # must list nothing

## Script (approved)

Soft classical music, piano and a few strings, under Chris's voice all the way through.

**0:00 Heads-up card.** "This story talks about depression, thoughts of suicide and losing a friend. Watch with someone you trust."

**0:20 3:07 AM.** One slow piano. Gray static creeps up the walls.
CHRIS (voice): It's 3:07. I know because I've checked eleven times. My body's exhausted. My head never got the message.

**1:10 Morning.** Edge of the bed, brushing teeth, a sink of dishes.
CHRIS (voice): People think the hard part is something big. Some days it's the dishes. Some days it's standing up.

**2:00 The bus and work.** Strings join, quick and nervous.
CHRIS (voice): Anxiety is running late for something that isn't there. Paranoia is two people laughing, and I'm sure it's about me. I know it probably isn't. Knowing doesn't turn it off.
COWORKER: You good?
CHRIS: Yeah. Just tired.
CHRIS (voice): I say that a lot.

**3:00 The high and the drop.** The music swells, then falls to one note.
CHRIS (voice): With bipolar, some weeks I'm lightning. No sleep, ten songs, a hundred plans. Then it drops, and I can't answer a text.

**3:50 The empty chair.** A friend's jacket on a studio chair.
CHRIS (voice): I lost a friend to this fight. I still save the seat. I'd give anything for one more ordinary day.

**4:40 The lowest night.** Rain. The piano almost stops.
CHRIS (voice): Tonight I'm tired in a way sleep won't fix. I feel like giving up.
His phone lights up: Maria. He almost lets it ring out.

**5:20 The call.**
MARIA: You went quiet on me.
CHRIS: I'm not okay.
MARIA: Are you thinking about ending your life?
CHRIS: ...Sometimes. I just want it to stop hurting.
MARIA: Thank you for telling me. Stay on the phone. I'm coming.
She comes in soaked from the rain and sits on the floor beside him. The piano stops. Only rain.
MARIA: Don't give up. I love you, bro.
He leans his head on her shoulder. One soft piano note, then another. They call 988 together.

**6:50 Getting help.** A doctor's office, Maria in the waiting room. The piano warms.
CHRIS (voice): The doctor said it's an illness, not a weakness. Nobody had ever said it to me like that.

**7:40 The microphone.** He speaks over the piano.
CHRIS: If you're up at three in the morning too, I made this for you. I carried it alone till I couldn't. Then somebody sat on the floor with me. You don't have to win tonight. Just open the door.
Messages arrive: "I played this and called my brother."

**8:50 An ordinary day.** Same sink. Maria washes, he dries, they laugh.
CHRIS (voice): It's not gone. Some days it's loud. But I did the dishes. And when it gets loud, I hear her louder: don't give up, I love you, bro. And I'm still here.
Night. He finally sleeps.

**9:35 End card.** "For the friends we miss. If you're struggling, call or text 988 (US), any time. You are not alone."
