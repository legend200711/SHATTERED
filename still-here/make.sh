#!/bin/sh
# draws the film in four parts side by side -> film.mp4 (no sound); then ./join.sh adds audio.wav -> still-here.mp4
for i in 0 1 2 3; do node render.js $((i*150)) $((i*150+150)) p$i.mp4 & done; wait
for i in 0 1 2 3; do echo "file 'p$i.mp4'"; done > parts.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i parts.txt -c copy film.mp4 && rm p?.mp4 parts.txt
