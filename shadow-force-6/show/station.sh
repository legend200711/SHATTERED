#!/bin/sh
# EP=01 OUT=folder ./station.sh   the copy for the station, under 50 MB -> OUT/epNN/station.mp4 (two looks at the film, so it stays as sharp as it can)
D=${OUT:-out}/ep$EP; F=$D/episode$EP.mp4; L=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $F); V=$(python3 -c "print(int(48.5*8e6/$L/1000-66))")
ffmpeg -y -loglevel error -i $F -an -c:v libx264 -preset medium -b:v ${V}k -pass 1 -passlogfile $D/two -f null - && ffmpeg -y -loglevel error -i $F -c:v libx264 -preset medium -b:v ${V}k -pass 2 -passlogfile $D/two -pix_fmt yuv420p -c:a aac -b:a 64k -movflags +faststart -map_metadata 0 $D/station.mp4 && ls -la $D/station.mp4
