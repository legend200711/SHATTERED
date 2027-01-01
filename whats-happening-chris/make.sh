#!/bin/sh
# draws the film in four parts side by side and joins them with the sound -> pilot.mp4
L=$(node -p "Math.ceil(require('./story.js').LEN/4)")
for i in 0 1 2 3; do node render.js $((i*L)) $((i*L+L)) p$i.mp4 & done; wait
for i in 0 1 2 3; do echo "file 'p$i.mp4'"; done > parts.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i parts.txt -i mix.wav -map 0:v -map 1:a -af loudnorm=I=-15.5:TP=-2:LRA=11,aresample=44100,alimiter=limit=0.79:level=disabled -ar 44100 -c:v copy -c:a aac -b:a 160k -shortest -movflags +faststart pilot.mp4 && echo made
