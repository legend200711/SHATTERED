#!/bin/sh
# EP=07 OUT=folder ./tail.sh FRAME KEEP   keeps the first KEEP finished parts (FRAME frames), draws the rest again in 4 pieces, joins, adds the sound
D=$OUT/ep$EP; L=$(node -e "console.log(require('./stage.js').load().len)" | tail -1); rm -f $D/bad $D/t*.mp4
seq 0 3 | xargs -P 4 -I{} sh -c "node render.js \$(python3 -c 'a=$1;b=round($L*24);print((a+(b-a)*{}//4)/24,(a+(b-a)*({}+1)//4)/24)') $D/t{}.mp4 || echo {} >> $D/bad"
[ -f $D/bad ] && { echo STOPPED; exit 1; }
(i=0; while [ $i -lt $2 ]; do echo "file 'p$i.mp4'"; i=$((i+1)); done; for i in 0 1 2 3; do echo "file 't$i.mp4'"; done) > $D/parts.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i $D/parts.txt -i $D/audio.wav -af "aresample=176400,alimiter=limit=0.79:level=false,aresample=44100" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 128k -movflags +faststart -metadata title="$(cat $D/title)" $D/episode$EP.mp4 && echo RENDERED
