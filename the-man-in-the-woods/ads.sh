#!/bin/sh
# ./ads.sh 1   draws a trailer and adds its sound (admusic.py) -> c1/ad1.mp4, exactly 30 seconds
export AD=$1 EP=1; node render.js 0 30 c1/v$AD.mp4 && ffmpeg -y -v error -i c1/v$AD.mp4 -i c1/ad$AD.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 160k -movflags +faststart -t 30 c1/ad$AD.mp4 && rm c1/v$AD.mp4
