// The 30-second commercials: real scenes from the pilot, cut together, and an end card with the channel. AD=1 to 3 picks one:
//   AD=1 python voice.py MODEL_DIR && AD=1 python music.py && AD=1 node render.js 0 30 v1.mp4
// A clip is [from, to, music]. Legend and Fallen Angel only say what they say in the pilot; only the announcer's line is new.
const fs=require('fs'),LEN=30;
const ADS={
1:{title:'Meet the Guys',big:'TWO BEST FRIENDS. ONE RUBBER DUCK.',say:'Two best friends. One rubber duck. Legend and Fallen Angel, on Channel Ten!',
 clips:[[74.15,79,'go'],[79,85.65,'go'],[109.35,114.3,'go'],[178.55,183.5,'go'],[257.3,259.35,'party']]},
2:{title:'Who Wants Peanut Butter?',big:'WHO WANTS PEANUT BUTTER?',say:'Who wants peanut butter? Legend and Fallen Angel, on Channel Ten!',
 clips:[[14.7,19.25,'cruise'],[87.9,89.55,'cruise'],[91.15,93.3,'cruise'],[210.1,212.3,'cruise'],[224.3,229,'cruise'],[232.1,239.5,'party'],[247.5,248.75,'party']]},
3:{title:'One Hundred Reasons',big:'ONE HUNDRED REASONS. ZERO LISTENING.',say:'One hundred reasons. Zero listening! Legend and Fallen Angel, on Channel Ten!',
 clips:[[102.3,106.95,'cruise'],[148.9,153.5,'cruise'],[153.8,155.9,'cruise'],[156.25,158.25,'cruise'],[160.75,166.7,'cruise'],[282.2,286.5,'party']]}};
const build=n=>{const M=ADS[n],F=require('./film.js'),ST=require('./story.js'),f=`${__dirname}/voice${n}.json`,V=fs.existsSync(f)?JSON.parse(fs.readFileSync(f)):{},r=v=>+v.toFixed(3);
 let t=0;const LINES=[],FX=[],SCENES=[];
 for(const[a,b,mood]of M.clips){const o=t-a;
  for(const l of ST.LINES)if(l.t>=a-.02&&l.t<b){if(l.t+l.d>b+.02)throw Error(`"${l.x}" is cut off: it ends at ${r(l.t+l.d)}`);LINES.push({...l,t:r(l.t+o)})}
  for(const q of ST.FX)if(q.t>=a&&q.t<b-.15)FX.push({n:q.n,t:r(q.t+o)});
  SCENES.push({id:'clip'+a,mood,from:a,a:r(t),b:r(t+b-a),B:{}});t+=b-a}
 const a=r(t),v=V['N|'+M.say],d=v?v.dur:5;if(a+.4+d>LEN-.2)throw Error(`no room: the scenes take ${a} s and the announcer ${d} s`);
 LINES.push({w:'N',x:M.say,t:r(a+.4),d});FX.push({n:'boom',t:r(a+.05)},{n:'shine',t:r(a+.5)},{n:'squeak',t:r(LEN-.9)});SCENES.push({id:'card',mood:'title2',a,b:LEN,B:{}});
 return{LINES,FX,SCENES,LEN,paint:t=>{const s=SCENES.find(s=>t<s.b-1e-6)||SCENES.at(-1);return s.id==='card'?F.endCard(t-s.a,M.big):F.paint(s.from+t-s.a)}}};
module.exports=build;
if(require.main===module){const A=build(+process.env.AD);console.log(JSON.stringify({len:LEN,lines:A.LINES.map(({w,x,t,d})=>({w,x,t,d})),fx:A.FX,scenes:A.SCENES}))}
