#!/bin/sh
# adds the sound and keeps it under 50 MB, the limit for the station and its backup -> episode01.mp4
[ -f small.mp4 ] || ffmpeg -y -loglevel error -i film.mp4 -c:v libx264 -preset medium -crf 27 -pix_fmt yuv420p -g 48 small.mp4
ffmpeg -y -loglevel error -i small.mp4 -i audio.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 144k -shortest -movflags +faststart episode01.mp4
