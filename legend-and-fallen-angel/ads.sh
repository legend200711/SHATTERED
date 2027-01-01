#!/bin/sh
# ./ads.sh 1  draws a commercial and joins it with the sound -> ad1.mp4, exactly 30 seconds
export AD=$1; node render.js 0 30 v$AD.mp4 && ffmpeg -y -v error -i v$AD.mp4 -i audio$AD.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 160k -movflags +faststart -t 30 ad$AD.mp4 && rm v$AD.mp4
