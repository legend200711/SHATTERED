#!/bin/sh
# EP=1 ./make.sh   draws the movie in four equal parts side by side, joins them and adds the sound -> c1/movie.mp4
# a part that stopped early stops everything here, so a broken picture can never slip through
C=c$EP; P=$(node -e "console.log(Math.ceil(require('./story.js').LEN/4))"); rm -f $C/bad
for i in 0 1 2 3; do (CRF=${CRF:-29} node render.js $((i*P)) $(((i+1)*P)) $C/p$i.mp4 || echo "part $i" >> $C/bad) & done; wait
[ -f $C/bad ] && { echo "STOPPED: $(cat $C/bad)"; exit 1; }
for i in 0 1 2 3; do echo "file 'p$i.mp4'"; done > $C/parts.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i $C/parts.txt -i $C/audio.wav -af "volume=1.6dB,aresample=176400,alimiter=limit=0.79:level=false,aresample=44100" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 96k -movflags +faststart -metadata title="The Man in the Woods" $C/movie.mp4 && echo RENDERED
