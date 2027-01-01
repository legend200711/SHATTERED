// The 30-second commercials: real scenes from the episodes, cut together, and an end card with the channel.
// The tools treat them as episodes 41, 42 and 43: python voice.py 41 MODEL_DIR, python music.py 41, ./ads.sh 41
// A clip is [episode, from, to, music]. Characters only say what they say in the episodes; only the announcer's line is new.
const fs=require('fs');const LEN=30;
const ADS={
41:{title:'Team of Five',say:'Five friends. One team! Battling Through the Odds, on Channel Eight!',big:'FIVE FRIENDS. ONE TEAM!',clips:[
 [3,75.2,78.35,'spirit'],[3,78.65,80.7,'spirit'],[3,173.3,175.5,'transform'],[3,179.5,181.8,'transform'],[3,185.9,188.3,'transform'],[3,466.35,468.15,'transform'],[3,474.2,477.2,'transform'],[3,481.7,483.9,'transform'],[3,511.4,516.5,'transform']]},
42:{title:'Time to Transform',say:'Call your spirit animal! Battling Through the Odds, on Channel Eight!',big:'CALL YOUR SPIRIT ANIMAL!',clips:[
 [1,180.55,182.2,'tension'],[1,196.15,201,'tension'],[1,205.9,208.1,'transform'],[1,215.5,217.4,'transform'],[2,311.35,313.4,'transform'],[2,319.3,321.4,'transform'],[2,323,325.1,'transform'],[2,330.3,332.1,'transform'],[2,335.7,338.5,'transform'],[1,566.1,568.4,'transform']]},
43:{title:'The Big Bosses',say:'Every episode, a bigger boss! Battling Through the Odds, on Channel Eight!',big:'EVERY EPISODE, A BIGGER BOSS!',clips:[
 [1,370.1,372.75,'boss'],[1,380.55,382.5,'boss'],[2,231.3,234.15,'boss'],[2,472.9,475.6,'boss'],[3,332.15,336.05,'boss'],[3,336.4,338.25,'boss'],[1,501,505.2,'boss'],[1,518.8,520.65,'light'],[1,520.85,523.45,'light']]}};
module.exports=n=>{const story=require('./story.js'),D=require('./direct.js'),{logo}=require('./opening.js'),T=require('./team.js'),A=ADS[n],E={},f=`${__dirname}/voice${n}.json`,V=fs.existsSync(f)?JSON.parse(fs.readFileSync(f)):{};
 let t=0;const LINES=[],FX=[],SHOTS=[],CL=[];
 for(const[e,a,b,mood]of A.clips){const s=E[e]??={st:story(e)};s.frame??=D.paint(s.st);const o=t-a;CL.push({e,a,at:t,end:t+b-a});
  for(const l of s.st.LINES)if(l.t>=a-.02&&l.t<b){if(l.t+l.d>b+.02)throw Error(`"${l.x}" is cut off: it ends at ${(l.t+l.d).toFixed(2)}`);LINES.push({...l,t:+(l.t+o).toFixed(3)})}
  for(const q of s.st.FX)if(q.t>=a&&q.t<b-.15)FX.push({n:q.n,t:+(q.t+o).toFixed(3)});
  SHOTS.push({n:`e${e}-${a}`,mood,a:t,b:t+b-a,B:{},lines:[]});t+=b-a}
 const a=t,v=V['NARRATOR|'+A.say],d=v?v.dur:4.6;if(a+.35+d>LEN-.25)throw Error(`no room for the end card: the scenes take ${a.toFixed(2)} s and the announcer ${d} s`);
 LINES.push({who:'NARRATOR',t:+(a+.35).toFixed(3),d,x:A.say});FX.push({n:'bigboom',t:a+.02});SHOTS.push({n:'card',mood:'end',a,b:LEN,B:{},lines:[]});
 const card=u=>{const t=u+20,g=T.g;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';T.grad('#0b1040','#7a2a8a','#ff7a3a');T.rays(480,330,t,'#fff',50,320,.3);const z=1+.5*Math.max(0,1-u/.3)**2;
  logo(480,150,.86*z+Math.sin(t*2)*.01,t);
  [4,0,1,2,3].forEach(i=>{const n=T.TEAM[i];T.fig(n,[330,630,180,780,480][i],620,SZ[n],{t:t+i,flip:[0,1,0,1,0][i],p:'cheer',e:{happy:1,m:.4}})});   // Marcus first, so his scarf stays behind Chris
  T.text(A.big,480,300,A.big.length>24?56:64,'#ffe23d',{ink:14});const q=Math.min(1,Math.max(0,(u-.5)/.25));if(q)T.text('CHANNEL 8',480,672,92*(1.5-.5*q),'#fff',{ink:20});if(u<.16)T.fill('#fff',1-u/.16);return T.C};
 const SZ=T.SZ;
 const frame=t=>{const c=CL.find(c=>t<c.end-1e-6);if(!c)return card(t-a);return E[c.e].frame(c.a+t-c.at)};
 return{ep:n,title:A.title,LINES,FX,SHOTS,LEN,frame}};
