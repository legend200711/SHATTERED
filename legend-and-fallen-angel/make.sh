#!/bin/sh
# draws the film in four parts side by side and joins them with the sound -> pilot.mp4
for i in 0 1 2 3; do node render.js $((i*76)) $((i*76+76)) p$i.mp4 & done; wait
for i in 0 1 2 3; do echo "file 'p$i.mp4'"; done > parts.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i parts.txt -i audio.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 160k -movflags +faststart pilot.mp4 && rm p?.mp4 parts.txt
