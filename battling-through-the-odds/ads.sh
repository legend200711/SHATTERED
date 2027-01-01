#!/bin/sh
# ./ads.sh 41  draws a commercial and joins it with the sound -> ad41.mp4, exactly 30 seconds
N=$1; node render.js $N 0 30 v$N.mp4 18 && ffmpeg -y -v error -i v$N.mp4 -i audio$N.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 160k -movflags +faststart -t 30 ad$N.mp4 && rm v$N.mp4
