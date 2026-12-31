#!/bin/sh
# picks.sh FILM   four moments of every shot, 12 shots a sheet -> c1/pk01.png ...
SEL=$(EP=1 node -e "console.log(require('./story.js').SHOTS.flatMap(s=>[.1,.4,.65,.9].map(q=>'eq(n,'+Math.round((s.a+(s.b-s.a)*q)*24)+')')).join('+'))" 2>/dev/null)
ffmpeg -y -v error -i $1 -vf "select='$SEL',scale=300:-1,tile=8x6:padding=2" -fps_mode passthrough c1/pk%02d.png
