// Reads ep03.txt … ep12.txt, or the movie's chapters ../movie/mv1.txt … mv9.txt as numbers 21 to 29, or the 30-second commercials ../ads/ad1.txt … as 31 and up, and works out when everything happens.
// @set option | NAME x[,y[,size]] … | mood     a scene (cast before "/" stands in front, after it behind)
// C: words          a line (letters below)      *name 2 sound   something happens for 2 seconds
// >C 400            C walks to x=400            ~C dance 3      C does something for 3 seconds
// +item|TITLE|from  a souvenir                  #DOT 555-0131   a friend's (made-up) number is saved
// only in the movie:   CHAPTER name       !WORDS 2 sound   big words on the screen     =prop x,y,size 4 sound   shows a prop
// &caption|5   a snapshot               %lost            from here on Shadow and Salem are not on the bus
const fs=require('fs');
const WHO={C:'CHRIS',S:'SHADOW',M:'MARIA',X:'SALEM',K:'CACTUS',R:'ROSA',T:'TIMBER',A:'ACE',P:'POLO',D:'DOT',G:'PIDGE',L:'MAPLE',B:'BEAU',O:'MO',U:'GUS',J:'GATOR',Z:'ALIEN',N:'GRANNY',E:'EVERYONE',Y:'RAY',I:'BIBI',F:'LUPE',H:'RADIO',V:'ANNOUNCER'};
const BUS='TIMBER 96,520,.62 ROSA 250,470,.78 ACE 425,470,.78 POLO 590,404,.72 SHADOW 175,600,.98 CHRIS 385,600,.98 CACTUS 570,604,.88 SALEM 714,600,1.05 MARIA 850,596,1';
const cast=(s,back)=>[...s.matchAll(/([A-Z]+) (-?\d+)(?:,(\d+))?(?:,([\d.]+))?/g)].map(m=>{const n=m[1],small=n==='SALEM'||n==='POLO';return{n,x:+m[2],y:+(m[3]||(small?614:back?600:642)),s:+(m[4]||(n==='SALEM'?1:n==='POLO'?.72:n==='CACTUS'?.72:back?.76:.98)),back}});
module.exports=ep=>{const T=fs.readFileSync(ep>30?`${__dirname}/../ads/ad${ep-30}.txt`:ep>20?`${__dirname}/../movie/mv${ep-20}.txt`:`${__dirname}/ep${String(ep).padStart(2,'0')}.txt`,'utf8').split('\n').filter(l=>l.trim()&&!l.startsWith('//'));
 const LINES=[],GETS=[],CALLS=[],SCENES=[],EV=[];let title='',next='',t=0,sc=null,lost=false;const MV=ep>20,AD=ep>30,GAP=AD?.16:MV?.62:.38,HOLD={mtitle:15,credits:78,chapter:6,fadeout:1.5};const r2=v=>+v.toFixed(2);
 const open=(set,opt,who,mood)=>{if(sc)sc.b=t;SCENES.push(sc={set,opt,cast:who,mood,a:t,moves:[],poses:[],...(MV?{lost}:{})})};
 for(const l of T){let m;
  if(m=/^TITLE (.*)/.exec(l)){title=m[1];open('title','',[],'title');t+=9.5}
  else if(m=/^AD (.*)/.exec(l))title=m[1];
  else if(m=/^CHAPTER (.*)/.exec(l)){title=m[1];open('chapter','',[],'chapter');t+=6}
  else if(l==='%lost')lost=true;
  else if(m=/^!(.+?) ([\d.]+) ?(\w*)$/.exec(l)){EV.push({n:'word',x:m[1],t:r2(t),d:+m[2],fx:m[3],s:SCENES.length-1});t+=+m[2]+.2}
  else if(m=/^=(\w+) (-?\d+),(-?\d+),([\d.]+) ([\d.]+) ?(\w*)$/.exec(l)){EV.push({n:'show',p:m[1],x:+m[2],y:+m[3],k:+m[4],t:r2(t),d:+m[5],fx:m[6],s:SCENES.length-1});t+=.8}
  else if(m=/^&(.*)\|([\d.]+)$/.exec(l)){EV.push({n:'snap',x:m[1],t:r2(t),d:+m[2],fx:'camera',s:SCENES.length-1});t+=+m[2]}
  else if(m=/^NEXT (.*)/.exec(l))next=m[1];
  else if(m=/^@(\w+) ?([^|]*)(?:\|([^|]*))?(?:\|(.*))?$/.exec(l)){if(sc&&sc.set!=='title'&&sc.set!=='map')t+=AD?.12:.6;const p=(m[3]||'').trim().replace('BUS',BUS),[f,b]=p.split('/');open(m[1],m[2].trim(),[...cast(b||'',true),...cast(f,false)],(m[4]||'happy').trim());t+=AD?.35:HOLD[m[1]]||(m[1]==='map'?6:/^(road|motel)$/.test(m[1])?1.6:MV?1.5:1.1)}
  else if(m=/^([A-Z]): (.*)/.exec(l)){const d=AD?Math.max(1,m[2].length*.055+.55):Math.max(1.5,m[2].length*.062+.95);LINES.push([WHO[m[1]],r2(t),r2(d),m[2]]);t+=d+GAP}
  else if(m=/^\*(\w+) ([\d.]+) ?(\w*)/.exec(l)){EV.push({n:m[1],t:r2(t),d:+m[2],fx:m[3],s:SCENES.length-1});t+=+m[2]}
  else if(m=/^>([A-Z]) (-?\d+)/.exec(l))sc.moves.push({n:WHO[m[1]],t:r2(t),x:+m[2]});
  else if(m=/^~([A-Z]) (\w+) ([\d.]+)/.exec(l))sc.poses.push({n:WHO[m[1]],t:r2(t),p:m[2],d:+m[3]});
  else if(m=/^\+(\w+)\|(.*)\|(.*)/.exec(l)){GETS.push([m[1],r2(t),m[2],m[3]]);t+=3.6}
  else if(m=/^#(\w+) (555-01\d\d)$/.exec(l)){CALLS.push([m[1],r2(t),m[2]]);t+=6.6}
  else throw Error(`ep${ep}: can't read "${l}"`)}
 if(!MV){t+=.6;open('end','',[],'end');t+=9}if(AD){if(t>29.4)throw Error(`ad${ep-30} is ${t.toFixed(1)} s, it must fit in 30`);t=30}const LEN=Math.ceil(t);sc.b=LEN;SCENES.forEach(s=>{s.a=r2(s.a);s.b=r2(s.b)});
 return{ep,title,next,LINES,GETS,CALLS,SCENES,EV,LEN}};
module.exports.cast=cast;
if(require.main===module){const s=module.exports(+process.argv[2]);console.log(JSON.stringify({...s,lines:s.LINES,gets:s.GETS,calls:s.CALLS,len:s.LEN}))}
