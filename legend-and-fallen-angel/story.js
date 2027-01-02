// The pilot, from top to bottom. The story is the owner's; this file decides what is said and when.
//   say('L','words','c=L L=grin F=cry')   a line. c: camera (W wide, D both, L Legend, F Fallen Angel)
//                                         L= / F= faces, l= / f= poses; they stay until changed
//   act('name',seconds,'splash@0.5 …','L=…')   something happens, with its sounds
//   0.6                                   a pause
const fs=require('fs');
const say=(w,x,o='')=>({w,x,o}),act=(n,d,fx='',o='')=>({n,d,fx,o});
const EPN=+process.env.EP||1,PILOT=[
['dream','dream',[act('sea',1.6,'sea@0'),say('N','Far out in the middle of the ocean, there is an island.'),act('far',.5),say('N','It has no gold. It has no treasure chest.'),say('N','It has something much better.'),
  act('reveal',4.6,'goo@0 shine@1.2'),say('N','A giant waterfall… made of peanut butter.'),1.4]],
['title','title',[act('op',24,'whoosh@0 plane@0.4 boom@16.2 shine@16.4')]],
['dock','go',[act('in',1.2,'gull@0.3'),say('L','Today is the day! Peanut Butter Island, here I come!','c=L L=star l=cheer'),.2,say('L','But first, I have to pick up my best friend.','c=L L=smile l=hip'),say('L','He lives in Canada!','c=L L=grin l=point'),act('hop',1.1,'boing@0.1 plane@0.7')]],
['map','go',[act('fly',5.2,'plane@0 pop@0.4 pop@4.4')]],
['canada','snow',[act('in',2,'wind@0'),say('F','He said he would be here at noon.','c=F F=flat'),.3,say('F','It is now noon… and one minute.','c=F F=flat'),say('F','I have been abandoned.','c=F F=weep f=drama'),act('moose',1.5,'moose@0.2','c=W F=weep'),
  act('land',2.8,'plane@0 snow@1.5','c=W F=wow f=stand'),say('L','Fallen Angel! My guy!','c=L L=grin l=cheer'),say('F','Legend! You came!','c=F F=happy f=cheer'),act('five',1.2,'clap@0.45','c=D L=happy F=happy l=five f=five'),
  say('F','Wait. Why are you wearing swim goggles?','c=F F=doubt f=think'),say('L','No reason.','c=L L=innocent l=back'),say('F','And why do you have a towel?','c=F F=doubt'),say('L','Safety.','c=L L=innocent'),say('F','Legend… where are we going?','c=F F=worry f=stand'),
  say('L','Peanut Butter Island!','c=L L=star l=cheer'),act('doom',1.6,'doom@0','c=F F=doom f=stand'),say('F','Oh no. No, no, no, no, no.','c=F F=doom f=beg'),say('L','It only takes one day to get there. Hop in!','c=D L=grin l=point F=worry f=stand'),.2]],
['takeoff','go',[act('go',4,'plane@0 snow@0.3 whoosh@1.6')]],
['day','cruise',[.8,say('F','Legend, I am begging you.','c=F F=plead f=beg L=smile l=fly'),say('F','Do not take a bath in the peanut butter!','c=D F=plead'),say('L','A bath? Who said anything about a bath?','c=L L=innocent'),say('F','You packed a rubber duck.','c=F F=flat f=sit'),
  act('duck',1.1,'squeak@0.35','c=L L=innocent l=duck'),say('L','Captain Quack just likes to travel.','c=L L=smile'),say('F','I remember when you put peanut butter all over you on TikTok!','c=F F=upset f=point L=smile l=fly'),say('L','Oh yeah! That was a good one!','c=L L=grin'),say('F','I still can\'t get over it!','c=F F=upset f=drama')]],
['tiktok','tiktok',[act('dance',4.6,'splat@0.5 splat@1.6 splat@2.7 hearts@3.4'),say('F','It was in your hair. It was in your ears.','x=1'),say('F','It was on the ceiling, Legend. The ceiling!','x=2'),act('drip',1.1,'splat@0.6','x=2')]],
['day2','cruise',[say('F','I can\'t get the image out of my head!','c=F F=weep f=head L=smile l=fly'),.4,say('L','So what you are saying is… it was unforgettable.','c=L L=smug'),say('F','That is not what I am saying!','c=D F=rage f=head L=smug'),.4]],
['sunset','warm',[act('card',1.9),say('F','Please don\'t do it.','c=D F=plead f=beg L=smile l=fly'),say('F','Pretty please.','c=F F=plead'),say('F','I made a list. One hundred reasons not to take a bath in peanut butter.','c=F F=flat f=list'),act('unroll',2.6,'unroll@0.1','c=W'),
  say('F','Number one. It is food!','c=F F=upset f=list'),say('F','Number two. See number one!','c=F F=upset'),say('L','What is number three?','c=L L=smile l=fly'),say('F','Number three is just a picture of me crying.','c=F F=weep f=list'),act('pic',1.6,'ding@0.2'),say('L','Aw. You did a great job on the wings.','c=L L=happy'),say('F','Thank you.','c=F F=shy f=sit')]],
['night','night',[act('card',2.2,'wind@0'),say('F','No… not the crunchy kind…','c=F F=sleep f=sit L=smile l=fly'),act('zz',.7),say('L','He is even begging me in his sleep.','c=L L=soft'),.5,say('L','Hey. Thanks for coming with me, buddy.','c=D L=soft'),.6,say('F','Somebody has to hold your towel.','c=F F=sleepsmile'),act('stars',3.2,'shine@0.8','c=W')]],
['morning','reveal',[act('card',1.7,'gull@0.4'),say('L','Fallen Angel, wake up! Look!','c=D L=star l=point F=sleep f=sit'),act('wow',7.5,'boom@0.6 goo@0.8 shine@2'),say('F','It is so beautiful.','c=F F=wow f=sit'),.5,say('F','It is also my worst nightmare.','c=F F=doom')]],
['beach','cruise',[act('land',2.8,'plane@0 splash@1.3','c=W L=smile F=worry'),say('F','Last chance! We can just look at it! Looking is free!','c=F F=plead f=beg L=smile l=stand'),say('L','Do you smell that? Warm. Smooth. Creamy.','c=L L=dreamy l=stand'),say('F','Take a picture! Take a spoon! Just don\'t take a bath!','c=D F=upset f=drama'),
  say('L','Fallen Angel, you are my best friend.','c=L L=soft l=hip'),say('L','And I heard every single word you said.','c=L L=soft'),say('F','Really? So you won\'t do it?','c=F F=plead f=beg'),act('goggles',1.6,'snap@0.8','c=L L=smug l=goggles'),say('L','Hold my towel.','c=L L=smug l=towel g=1'),
  say('F','Legend. Legend, no.','c=F F=doom f=towel g=1'),say('L','Legend, YES!','c=L L=star l=cheer g=1')]],
['jump','jump',[act('run',2.6,'run@0 whoosh@2.2'),act('leap',.6,'whoosh@0'),say('F','NOOOOOOO!',''),say('L','PEANUT BUTTER!',''),act('dive',1.5,'fall@0'),act('splash',3.4,'boom@0.1 splat@0.25 goo@0.5')]],
['quiet','none',[act('bub',1.6,'blub@0.3 blub@1.1','F=worry f=towel'),say('F','Legend?','c=F'),act('bub2',1,'blub@0.4','c=W'),say('F','Legend…?','c=F F=weep'),act('up',1,'pop@0.2 splat@0.3','c=W L=star'),say('L','It is SO MUCH FUN!','c=L L=star')]],
['fun','party',[act('slide',4,'goo@0 whoosh@0.8 splat@3.2'),act('swim',3.6,'squeak@0.8 squeak@2.2'),act('cannon',3.4,'whoosh@0.3 splat@1.5'),act('angel',2.8,'splat@0.5')]],
['end','cruise',[say('L','Look! I made a peanut butter angel!','c=L L=happy F=flat f=towel'),say('F','I am standing right here.','c=F F=flat'),.3,say('F','And now I have two images stuck in my head!','c=F F=weep f=head'),act('drop',2.2,'fall@0.1 plop@0.9','c=F F=doubt f=stand'),act('lick',1.2,'ding@0.8','c=F F=taste'),
  say('F','Hm.','c=F F=taste'),say('L','Well?','c=L L=star'),.5,say('F','It needs jelly.','c=F F=shy'),.5,say('L','You know… I heard about a Jelly Volcano.','c=L L=smug'),say('F','Legend, no.','c=F F=doom'),say('L','Legend, YES!','c=L L=star l=cheer'),say('F','LEGEND, NO!','c=W F=rage f=drama'),.6]],
['credits','title2',[act('roll',13,'shine@0.3 squeak@6.5')]]];
// EP=2 is the second episode, ep02.js, and so on
const S=EPN>1?require(`./ep0${EPN}.js`)(say,act):PILOT,VF=__dirname+(EPN>1?`/voice-ep0${EPN}.json`:'/voice.json');
const V=fs.existsSync(VF)?JSON.parse(fs.readFileSync(VF)):{},r=v=>+v.toFixed(3);
let t=0;const LINES=[],FX=[],SCENES=[];
for(const[id,mood,items]of S){const s={id,mood,a:r(t),B:{},cues:[]},st={c:'W',L:'smile',F:'worry',l:'stand',f:'stand',...(EPN>1?{M:'smile',m:'stand',R:'smile',r:'stand'}:{})};if(!['recap','recap3','dark','title','map','jump'].includes(id))t+=.25;
  // episode 3 is exactly 6 minutes and 7 seconds long: its credits take what is left
  if(EPN===3&&id==='credits'){items[0].d=367-t-.25;if(Math.abs(items[0].d-13)>2.5)console.error('credits would take',items[0].d)}
  for(const i of items){if(typeof i==='number'){t+=i;continue}
    for(const q of i.o.split(' ').filter(Boolean)){const[k,v]=q.split('=');st[k]=v}
    const cue={t:r(t),st:{...st},w:i.w||null,n:i.n||null};s.cues.push(cue);
    if(i.w){const v=V[i.w+'|'+i.x],d=v?v.dur:i.x.length*.062+.35,l={w:i.w,x:i.x,t:r(t),d,m:v?v.mouth:null};LINES.push(l);if(/^[LFMR]+$/.test(st.also||''))for(const w of st.also)LINES.push({...l,w});cue.line=l;t+=d+(id==='jump'?.05:.52)}
    else{s.B[i.n]={a:r(t),b:r(t+i.d)};for(const q of i.fx.split(' ').filter(Boolean)){const[n,o]=q.split('@');FX.push({n,t:r(t+ +o)})}t+=i.d}}
  t+=['jump','title','map','tiktok'].includes(id)?0:.25;s.b=r(t);SCENES.push(s)}
module.exports={LINES,FX,SCENES,LEN:r(t)};
if(require.main===module)console.log(JSON.stringify({len:r(t),lines:LINES.map(({w,x,t,d})=>({w,x,t,d})),fx:FX,scenes:SCENES.map(s=>({id:s.id,mood:s.mood,a:s.a,b:s.b,B:s.B}))}));
