#!/bin/sh
# EP=01 ./make.sh [fast]   draws the episode in four parts side by side, joins them, adds the sound -> OUT/epNN/episodeNN.mp4
# a part that stopped early stops everything here, so a broken picture can never slip through
# (it draws from a copy, so the files here can be changed while it works)
D=$(cd ${OUT:-out} && pwd)/ep$EP; export OUT=$(dirname $D); rm -rf $D/src; mkdir $D/src; cp -r *.js cast.json fonts sets ep $D/src/; ln -s "$(readlink -f node_modules)" $D/src/node_modules; cd $D/src; P=$(node render.js json | python3 -c "import json,sys;d=json.load(sys.stdin);print(d['len']/12);open('$D/title','w').write('Shadow Force 6: '+d['title'])"); rm -f $D/bad $D/p*.mp4
[ -s $D/title ] || { echo "STOPPED: the script does not load"; exit 1; }
if [ -n "$1" ]; then export PRE=veryfast; fi
seq 0 11 | xargs -P 4 -I{} sh -c "node render.js \$(python3 -c 'print(round({}*$P*24)/24,round(({}+1)*$P*24)/24)') $D/p{}.mp4 || echo part {} >> $D/bad"
[ -f $D/bad ] && { echo "STOPPED: $(cat $D/bad)"; exit 1; }
for i in $(seq 0 11); do echo "file 'p$i.mp4'"; done > $D/parts.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i $D/parts.txt -i $D/audio.wav -af "${GAIN:+volume=${GAIN}dB,}aresample=176400,alimiter=limit=0.79:level=false,aresample=44100" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 128k -movflags +faststart -metadata title="$(cat $D/title)" $D/episode$EP.mp4 && echo RENDERED && ls -la $D/episode$EP.mp4
