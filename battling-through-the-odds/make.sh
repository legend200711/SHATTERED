#!/bin/sh
# ./make.sh 1  draws the episode in four parts side by side and joins them with the sound -> episodeNN.mp4
E=$1; N=$(printf %02d $E)
for i in 0 1 2 3; do node render.js $E $((i*150)) $((i*150+150)) part$i.mp4 ${2:-25} & done; wait
for i in 0 1 2 3; do echo "file 'part$i.mp4'"; done > parts.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i parts.txt -i audio$N.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 160k -movflags +faststart -shortest episode$N.mp4 && rm part?.mp4 parts.txt
[ -n "$DRAFT" ] && exit
# the station takes at most 50 MB: a second, smaller encode
O="-c:v libx264 -preset medium -b:v 490k -maxrate 1500k -bufsize 3000k -pix_fmt yuv420p -g 48"
ffmpeg -y -v error -i episode$N.mp4 -an $O -pass 1 -f mp4 /dev/null && ffmpeg -y -v error -i episode$N.mp4 -i audio$N.wav -map 0:v -map 1:a $O -pass 2 -c:a aac -b:a 128k -movflags +faststart -shortest episode$N-air.mp4
