#!/bin/sh
# draws the film in four parts side by side and joins them with the sound -> pilot.mp4; EP=2 ./make.sh -> episode02.mp4
L=$(node -p 'Math.ceil(require("./story.js").LEN/4)'); [ "$EP" = 2 ] && { OUT=episode02.mp4; A=audio-ep02.wav; } || { OUT=pilot.mp4; A=audio.wav; }
for i in 0 1 2 3; do node render.js $((i*L)) $((i*L+L)) p$i.mp4 & done; wait
for i in 0 1 2 3; do echo "file 'p$i.mp4'"; done > parts.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i parts.txt -i $A -map 0:v -map 1:a -c:v copy -c:a aac -b:a 160k -movflags +faststart $OUT && rm p?.mp4 parts.txt
