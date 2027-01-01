const A=require('../art.js'),PL=require('../places.js'),{SC,lines,LEN,V}=require('./story.js'),{P,L,E,R,T,at,limb,person,PROP,K,cl,mix}=A;
const W=960,H=720,Z=4/3,{sin,cos,abs,min,max,PI,floor}=Math;
const cv=A.createCanvas(W*Z,H*Z),g=cv.getContext('2d');
const setup=c=>{c.lineCap=c.lineJoin='round'};setup(g);
// places are kept as pictures
const BG={},BX={room0:[-560,1960],room1:[-560,1960],room2:[-560,1960],kitchen:[-220,1400],kitchen1:[-220,1400],morning:[-100,1160],toys:[-560,2160],home:[-220,1500],night:[-220,1500],store:[-220,1400],check:[-220,1400],ext:[-100,1160],shop:[-100,1160],shop2:[-100,1160],counter:[500,760]};
function bg(id){if(!BG[id]){const[x,w]=BX[id],c=A.createCanvas(w*1.9,900*1.9),q=c.getContext('2d');setup(q);q.scale(1.9,1.9);q.translate(-x,90);A.use(q);PL[id]();A.use(g);BG[id]=c}const[x,w]=BX[id];g.drawImage(BG[id],x,-90,w,900)}
const ease=q=>q<=0?0:q>=1?1:1+2.2*(q-1)**3+1.2*(q-1)**2,smooth=q=>{q=cl(q);return q*q*(3-2*q)};
const val=(v,t)=>typeof v==='function'?v(t):v;
function state(s,q,t){const u=t-q.t,k=q.lin?cl(u/q.mv):q.mv>1?smooth(u/q.mv):ease(u/q.mv),out={};
 for(const w in q.st){const n=q.st[w],p=q.prev[w]||n;if(w==='cam'){const e=smooth(u/max(q.mv,.45)),c=q.prev.cam||n;out.cam=n.map((v,i)=>mix(c[i],v,e));continue}
  const o={};for(const a in n){const b=val(n[a],u);if(typeof n[a]==='function'){o[a]=b;continue}let c=p[a];if(typeof c==='function')c=undefined;
   if(typeof b==='number')o[a]=typeof c==='number'?mix(c,b,k):b;else if(Array.isArray(b)&&typeof b[0]==='number'){const c0=c||(a==='L'?[-130,448,0]:a==='R'?[130,448,0]:a==='look'?[0,0]:b);o[a]=b.map((v,i)=>i===3?v:mix(c0[i]||0,v,k))}else o[a]=b}
  o.op=0;if(n.walk){const mv=typeof p.x==='number'&&typeof n.x==='number'&&p.x!==n.x;if(q.rev||mv||typeof n.x==='function'||s.id==='chase'){if(mv&&u>q.mv)delete o.walk;else o.walk=q.rev?-t*9:t*(s.id==='chase'?15:mv&&abs(n.x-p.x)/q.mv>420?15:10);if(mv&&!q.rev)o.dir=n.x<p.x?-1:1}else delete o.walk}out[w]=o}
 for(const w in out)if(w!=='cam'&&out[w].mo)out[w].op=out[w].mo;
 if(q.line){const[w,x]=q.line,v=V[w+'|'+x],i=floor((t-q.t-.12)*24);if(v&&i>=0&&i<v.mouth.length&&out[w]){const m=v.mouth;out[w].op=((m[i]||0)*.7+(m[i-1]||0)*.3)/9*.95;if(out[w].m==='bubble')out[w].m='flat'}}
 return out}
const ORDER=['Z','B','O','Q','P','M','J','C'];
const people=(st,t,skip=[])=>{for(const w of ORDER.filter(w=>st[w]&&!skip.includes(w)).sort((a,b)=>st[a].y-st[b].y))if(st[w].x!=null)person(w,st[w],t)};
const star=(x,y,r,c)=>P(Array.from({length:16},(_,i)=>{const a=i/16*2*PI,q=i%2?r*.62:r;return(i?'L':'M')+(x+cos(a)*q).toFixed(0)+','+(y+sin(a)*q).toFixed(0)}).join('')+'Z',c,6);
const pow=(t,at0,x,y,s,c='#ffc93c')=>{const u=t-at0;if(u>0&&u<.45){const k=ease(u/.15);g.save();g.translate(x,y);g.scale(k,k);g.rotate(-.12);star(0,0,74,c);T(s,0,2,46,'#fff',9);g.restore()}};
const rays=(t,a,b,cx=480,cy=360)=>{g.fillStyle=a;g.fillRect(-200,-200,1400,1200);g.fillStyle=b;for(let i=0;i<12;i++){const q=i/12*2*PI+t*.12;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+cos(q)*1100,cy+sin(q)*1100);g.lineTo(cx+cos(q+.26)*1100,cy+sin(q+.26)*1100);g.fill()}};
function title(s,t){const u=t-s.a,lg=s.B.logo.a-s.a,ep=s.B.ep.a-s.a;const d={y:740,s:.68,eyes:'open',brow:'flat',m:'smile',op:0};
 if(u<lg){const i=min(2,floor(u/.7)),q=u-i*.7,who='CMJ'[i],c=[['#37c2b1','#4fd0c0'],['#8a4fc0','#9c63d0'],['#ffc93c','#ffd765']][i];rays(t,...c);const sl=(1-ease(q/.22))*700*(i%2?-1:1);person(who,{...d,s:.86,y:880-(who==='J'?-50:0),x:350+sl,...({C:{L:[-176,120,-.12],hl:'peace',m:'smirk',tilt:-.07},M:{R:[170,200,.1],hr:'open',L:[-90,420],brow:'odd',eyes:'side'},J:{hold:'pad',m:'grin',eyes:'happy'}})[who]},t);at(680,330,-.08,ease((q-.08)/.2),()=>T(['CHRIS','MARIA','JOHN'][i],0,0,150,'#fff',24));return}
 const v=u-lg;rays(t,'#ff8552','#ff9a6c');for(const[w,x,o]of[['M',190,{eyes:'happy',m:'grin',R:[160,110],hr:'open',turn:.3}],['J',770,{eyes:'happy',m:'grin',pl:'duck',L:[-130,250],sq:v>1.7&&v<2.1?1:0,turn:-.3}],['C',480,{L:[-176,120,-.12],hl:'peace',m:'smirk',tilt:-.07}]])person(w,{...d,s:.6,x,y:745+(1-ease(v/.35))*500+(w==='C'?0:0),...o},t);
 const k=ease(v/.25);g.save();g.translate(480,132);g.scale(mix(3,1,k),mix(3,1,k));g.rotate(-.035);P('M-400,-96 L404,-110 L420,86 L-414,100Z',K,0);P('M-388,-88 L392,-100 L406,76 L-402,90Z','#37c2b1',6);T("WHAT'S HAPPENING,",0,-40,92,'#fff',17);T('CHRIS?',0,46,104,'#ffc93c',18);g.restore();
 if(u>ep){const y=mix(820,668,ease((u-ep)/.3));R(290,y-38,380,76,'#fff',7,16);T('“Game Day”',480,y+1,44,K,0,'Hand')}}

// ── things lying around ──
const JUNK=[()=>PROP.box1(),()=>PROP.slice(),()=>PROP.sock(0,0,'#37c2b1'),()=>PROP.cup(),()=>PROP.sock(0,0,'#e0589a'),()=>PROP.cushion(),()=>PROP.cart(),()=>PROP.coil(),()=>PROP.slice(),()=>PROP.pad(),()=>PROP.box1(),()=>PROP.bear()];
const rn=i=>{const v=sin(i*127.1+3.7)*43758.5;return v-floor(v)};
const wire=(d,c)=>{L(d,K,13);L(d,c,6)};
function wires(k){const w=[['M380,690 C260,560 700,780 860,640 S1120,720 1300,640','#8a4fc0'],['M420,700 C640,560 200,600 60,700 S-240,620 -400,700','#37c2b1'],['M560,690 C700,520 300,520 320,640 S720,760 900,700','#ffc93c'],['M200,700 C120,560 380,560 420,680 S760,640 700,560','#e0483e'],['M-380,650 C-200,760 0,600 160,690','#ff8552']];w.slice(0,Math.ceil(k*5)).forEach(q=>wire(...q))}
function messBack(k,np){if(np){if(k>.3)at(880,590,.1,.9,()=>PROP.cushion());if(k>.6){at(852,182,.2,.8,()=>PROP.sock(0,0,'#e0589a'));at(655,105,-.3,.6,()=>PROP.sock());at(1180,590,-.2,1,()=>PROP.bear());at(-20,590,.2,.9,()=>PROP.cushion())}return}if(k>.3){at(-20,590,.1,.8,()=>PROP.box1());at(880,580,-.15,.8,()=>PROP.box1());at(880,522,.1,.8,()=>PROP.box1())}
 if(k>.6){at(290,190,.5,.6,()=>PROP.slice());L('M290,226 v30','#d8432f',7);at(852,182,.2,.8,()=>PROP.sock(0,0,'#e0589a'));at(655,105,-.3,.6,()=>PROP.sock());at(1020,576,.2,.9,()=>PROP.cushion());at(-210,560,-.2,.9,()=>PROP.box1());at(-205,500,.15,.9,()=>PROP.box1());at(-40,470,.3,.6,()=>PROP.slice());at(1200,580,.1,1,()=>PROP.box1());at(1210,516,-.1,1,()=>PROP.box1());at(1190,452,.16,1,()=>PROP.box1());at(-400,590,0,.9,()=>PROP.bear())}}
function messFront(k,np){const skip=0;const n=Math.round(k*26);for(let i=0;i<n;i++){const x=-420+((i*367)%1700),y=668+(i*53)%44;if(skip&&x>skip[0]&&x<skip[1])continue;at(x,y,(rn(i)-.5)*1.6,.62+rn(i+9)*.2,JUNK[np&&[0,1,8,10].includes(i%12)?[2,6,4,9][i%4]:i%JUNK.length])}}
const systems=()=>{at(330,690,0,.7,()=>PROP.sys1());at(490,694,0,.7,()=>PROP.sys2());at(650,690,0,.7,()=>PROP.sys3())};
function heap(cx,base,w,h,n,seed=1){const a=[];for(let i=0;i<n;i++){const u=rn(i*3+seed)*2-1,hh=h*(1-u*u)*rn(i*7+seed+1);a.push([cx+u*w/2,base-hh,(rn(i+seed*5)-.5)*2.4,.75+rn(i+40)*.3,JUNK[(i*5+seed)%JUNK.length]])}a.sort((p,q)=>p[1]-q[1]).forEach(p=>at(...p))}
const openDoor=sky=>{R(930,150,180,412,sky,8,6);P('M930,150 L880,120 V590 L930,562Z','#b9352c',8)};
const window2=(st,t)=>{};
function small(h,m,late){at(868,84,late?sin(h*50)*0:0,.92,()=>{R(-84,-46,168,92,'#2b2b38',8,14);T(`${h}:${String(m).padStart(2,'0')}`,0,4,68,late?'#ff6a5c':'#9af0c0',0)})}
function zzz(x,y,t){for(let i=0;i<3;i++){const v=(t*.4+i/3)%1;g.globalAlpha=1-v;T('Z',x+v*60+sin(t*2+i)*8,y-v*130,26+v*44,'#fff',9);g.globalAlpha=1}}
// ── inside the games: everything is made of 5-unit squares ──
const U=5,px=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x/U)*U,Math.round(y/U)*U,Math.round(w/U)*U,Math.round(h/U)*U)};
const SPR={C:['..H.HH.HH.H.','.HHHHHHHHHH.','.HHHHHHHHHH.','.HSSSSSSSSH.','..SWKSSWKS..','..SSSSSSSS..','..SHHHHHHS..','..SHHRRHHS..','...HHHHHH...','.BBBBBBBBBB.','SBBBBBBBBBBS','S.BBBBBBBB.S','..BBBBBBBB..'],J:['.....WW.....','..OOOOOOOO..','.OOOOOOOOOO.','.OOOOOOOOOO.','.HSSSSSSSSH.','.HKWKKKKWKH.','..SSSSSSSS..','..SSRRRRSS..','...SSSSSS...','.GGGYYYYGGG.','SGGGYYYYGGGS','S.GGYYYYGG.S','..GGYYYYGG..'],M:['...HHHHHH...','..HHHHHHHH..','.HHHHHSSSHH.','.HHSSSSSSHH.','.HSWKSSWKSH.','.HSSSSSSSSH.','.HSSRRRRSSH.','.HHSSSSSSHH.','.HH.SSSS.HH.','..BBBYYBBB..','.SBBBYYBBBS.','.S.BBBBBB.S.','...BBBBBB...']},PAL={C:{H:'#1f1a24',S:'#d99a6c',B:'#2f5fb3',P:'#3c5a86'},J:{H:'#b5622c',S:'#f3c6a2',O:'#ff7a3c',G:'#3aa06a',Y:'#ffd34d',P:'#7a6a4c'},M:{H:'#3a2019',S:'#dfa679',B:'#8a4fc0',Y:'#ffd34d',P:'#2f3040'}};
function spr(w,x,y,s,f=0,flip){const q=s*U;x=Math.round(x/U)*U;y=Math.round(y/U)*U;const p=PAL[w],r=(a,b,c)=>{g.fillStyle=c;g.fillRect(x+(flip?11-a:a)*q-6*q,y+(b-15)*q,q+.5,q+.5)};SPR[w].forEach((row,b)=>[...row].forEach((ch,a)=>{if(ch!=='.')r(a,b,p[ch]||{W:'#fff',K:'#1d1726',R:'#b64a4a'}[ch])}));const A=f%2?[3,4,8,9]:[4,5,6,7];if(f<0){for(const a of[2,3,8,9])r(a,13,p.P)}else for(const a of A){r(a,13,p.P);r(a,14,a<6?'#fff':'#fff')}}
function duckp(x,y,s,f){const q=s*U;x=Math.round(x/U)*U;y=Math.round(y/U)*U;const m=['..YYY....','.YKYY....','OYYYY...Y','.YYYYYYYY','..YYYYYY.',f?'...O..O..':'..O..O...'];m.forEach((r,b)=>[...r].forEach((c,a)=>{if(c!=='.'){g.fillStyle={Y:'#ffd21f',K:'#1d1726',O:'#ff7a3c'}[c];g.fillRect(x+a*q-4*q,y+(b-6)*q,q+.5,q+.5)}}))}
function snail(x,y,f){px(x-70,y-16,150,16,'#f0c987');px(x+60,y-46,20,34,'#f0c987');px(x+58,y-62,6,18,'#f0c987');px(x+74,y-62,6,18,'#f0c987');for(const[a,c]of[[46,'#e0589a'],[32,'#ff9ccb'],[18,'#e0589a'],[8,'#fff']])px(x-20-a,y-20-a*1.3,a*2,a*1.3,c);px(x-76-f*5,y-6,16,6,'#ffe3b0')}
function tvset(fn,t,names){g.fillStyle='#1b1626';g.fillRect(-20,-20,1000,780);R(18,14,924,660,'#3a3348',9,34);g.save();g.beginPath();g.roundRect(56,48,848,584,22);g.clip();fn();g.fillStyle='rgba(0,0,0,.13)';for(let y=48;y<632;y+=10)g.fillRect(56,y,848,4);g.restore();R(56,48,848,584,null,9,22);T(names||'P1 CHRIS        P2 JOHN',480,654,26,'#9af0c0',0);E(890,654,7,7,'#e0483e',0)}
const big=(s,y,z,c='#ffc93c')=>{g.save();T(s,480,y,z,c,z*.2);g.restore()};
function race(u,t){for(const[i,w]of['C','J'].entries()){const y0=48+i*292,c=i?'#ffb27a':'#8fd6ff';px(56,y0,848,292,c);for(let k=0;k<6;k++)px(((k*190-u*40)%1140+1140)%1140-60,y0+110-(k%3)*22,150,90,i?'#d97a5a':'#6fc0a0');px(56,y0+180,848,112,'#7bbf6a');px(56,y0+210,848,60,'#57526b');for(let k=0;k<8;k++)px(((k*140-u*40)%1120+1120)%1120-40,y0+236,60,8,'#fff');
  const x=(i?330:300)+u*(i?16:18)+sin(t*3+i)*6;snail(x,y0+262,floor(u*3)%2);spr(w,x-22,y0+222,1.05,-1);for(let k=0;k<4;k++)px(x-180-((u*600+k*70)%240),y0+130+k*28,70,5,'#fff');T('SPEED: 1',150,y0+30,30,'#fff',7);const fx=640;for(let a=0;a<2;a++)for(let b=0;b<12;b++)px(fx+a*14,y0+182+b*8,14,8,(a+b)%2?'#fff':'#1d1726')}px(56,336,848,9,'#1d1726');
 if(u<1.5)big('SNAIL RACERS',160,104);else if(u>4.1)big('FASTER!!!',330,110,'#ff6a5c')}
function jump(u,t){px(56,48,848,584,'#7fd0ff');const sc=u*150;for(let k=0;k<7;k++){const x=((k*230-sc*.3)%1610+1610)%1610-150;px(x,120+(k%3)*40,110,26,'#fff');px(x+26,100+(k%3)*40,54,22,'#fff')}for(let k=0;k<7;k++){const x=((k*240-sc*.5)%1680+1680)%1680-200;px(x,430,170,110,'#5fc08a');px(x+30,390,110,50,'#5fc08a')}
 px(56,530,848,102,'#a85a30');for(let k=0;k<26;k++){const x=((k*60-sc)%1560+1560)%1560-120;px(x,530,56,52,'#c9733f');px(x,530,56,12,'#4fae5a');px(x,584,56,50,'#a85a30')}
 const hop=(a)=>{const v=((u-a)%1+1)%1;return u>.6?sin(min(1,v/.7)*PI)*150:0};
 for(let k=0;k<7;k++){const x=520+k*150-((u-.7)*150);if(x>-60&&x<960&&k%2){px(x-26,330,52,52,'#ffc93c');px(x-20,336,40,40,'#ffdf80');T('?',x,358,40,'#a85a30',0)}if(k%2===0){const got=x<340;if(!got){px(x-10,380,20,30,'#fff3a8');px(x-5,385,10,20,'#ffc93c')}}}
 for(let k=0;k<5;k++){const x=700+k*300-u*230;if(x>40&&x<940)duckp(x,530,1.3,floor(t*6)%2)}
 spr('C',330,530-hop(.7),1.35,hop(.7)>4?-1:floor(t*8));spr('J',200,530-hop(1),1.35,hop(1)>4?-1:floor(t*8)+1);T('COINS '+min(99,floor(u*13)),790,84,34,'#fff',8);if(u<1.5)big('DUCK JUMP',240,120);
 if(u>5.7){const x=mix(1050,640,ease((u-5.7)/.5));duckp(x,530,5.4,0);big('BIG DUCK!',200,100,'#ff6a5c')}}
function fight(u,t){px(56,48,848,584,'#8a4fc0');for(let k=0;k<9;k++)px(56+k*96,48,48,584,'#9659cc');px(150,300,660,40,'#fff3c9');for(let k=0;k<5;k++){px(170+k*135,180,70,120,['#e0483e','#37c2b1','#ffc93c','#ff8552','#e0589a'][k]);px(184+k*135,200,42,36,'#fff')}px(56,520,848,112,'#d98b4a');for(let k=0;k<9;k++)px(56+k*100,520,90,10,'#e8a56a');
 const hits=[.9,1.8,2.7,3.6],n=hits.filter(h=>u>h).length,last=hits.filter(h=>u>h).pop(),r=last!=null?u-last:9,who=n%2;const A=max(0,1-[0,0,.34,.34,.68][n]-(n>3?.0:0)),B=max(0,1-[0,.34,.34,.68,.68][n]);
 px(86,80,330,30,'#3a3348');px(86,80,330*A,30,'#37e0a0');px(544,80,330,30,'#3a3348');px(874-330*B,80,330*B,30,'#37e0a0');T('CHRIS',150,134,34,'#fff',8);T('JOHN',820,134,34,'#fff',8);T('VS',480,96,44,'#ffc93c',9);
 const end=u>4.4;const cx=340+(r<.3&&who?60:0)+sin(t*5)*8,jx=620-(r<.3&&!who?60:0)-sin(t*5+1)*8,cy=540-(end?0:abs(sin(t*6))*16),jy=540-(end?0:abs(sin(t*6+1))*16);
 if(r<.3&&!who)spr('C',cx-30,cy,2.1,-1);else spr('C',cx,cy,2.1,0);spr('J',jx+(r<.3&&who?30:0),jy,2.1,0,true);
 const sp=(x,y,d,c)=>{px(x,y,70*1,12,'#dfe3ea');px(x+(d>0?60:-20),y-10,32,32,'#dfe3ea');px(x+(d>0?68:-12),y-2,16,16,c)};sp(cx+44+(r<.2&&who?40:0),cy-90,1,'#fff');sp(jx-114-(r<.2&&!who?40:0),jy-90,-1,'#fff');
 if(r<.4)for(let k=0;k<7;k++){const a=k*.9,d=r*340;px((who?640:330)+cos(a)*d,400+sin(a)*d*.7,20,20,['#ffc93c','#ff8552','#e0589a'][k%3])}
 if(u<.85)big('CEREAL FIGHT!',300,110);if(end){big("IT'S A TIE!",250,110,'#ffc93c');T('BOTH PLAYERS ARE HUNGRY',480,350,44,'#fff',9)}}
function win(u,t){px(56,48,848,584,'#2f2a5a');for(let k=0;k<40;k++)px(56+rn(k)*840,48+((rn(k+50)*584+u*120)%584),10,10,['#ffc93c','#37c2b1','#e0589a','#ff8552'][k%4]);
 px(390,420,180,212,'#ffc93c');px(210,500,180,132,'#cfd3dc');px(570,500,180,132,'#cfd3dc');T('1',480,500,90,'#fff',12);T('2',300,570,70,'#fff',10);T('2',660,570,70,'#fff',10);
 spr('M',480,420-abs(sin(t*7))*24,2.1,abs(sin(t*7))>.3?-1:0);px(440,246-abs(sin(t*7))*24,80,14,'#ffc93c');for(const a of[440,472,504])px(a,230-abs(sin(t*7))*24,16,18,'#ffc93c');spr('C',300,500,1.5,0);spr('J',660,500,1.5,0);
 if(u>.7)big('MARIA WINS!',130,104);if(u>1.5){T('MARIA 99',190,260,46,'#37e0a0',9);T('CHRIS 0',190,320,46,'#fff',9);T('JOHN 0',770,290,46,'#fff',9)}}
function clock(h,t,spin){g.fillStyle=spin?'#6a5acd':'#3b2f63';g.fillRect(-20,-20,1000,780);g.fillStyle=spin?'#7768d8':'#463a72';for(let i=0;i<12;i++){const q=i/12*2*PI+t*.1;g.beginPath();g.moveTo(480,360);g.lineTo(480+cos(q)*900,360+sin(q)*900);g.lineTo(480+cos(q+.26)*900,360+sin(q+.26)*900);g.fill()}
 for(const s of[-1,1]){E(480+s*120,140,56,50,'#e0483e',9);limb([[480+s*130,560],[480+s*180,640]],22,'#e0483e')}E(480,360,250,250,'#e0483e',10);E(480,360,210,210,'#fff8ec',8);for(let i=1;i<13;i++)T(String(i),480+sin(i*PI/6)*166,362-cos(i*PI/6)*166,52,K,0);
 const H=h*PI/6,M=h*2*PI;limb([[480,360],[480+sin(H)*95,360-cos(H)*95]],15,'#2b2b38');limb([[480,360],[480+sin(M)*150,360-cos(M)*150]],9,'#2b2b38');E(480,360,16,16,'#e0483e',6)}
function drive(st,t){PL.sky('#4b418f','#ff9f6e');for(let i=0;i<5;i++){const u=((i/5+t*.16)%1),s=u*u,x=s*560;for(const q of[-1,1])P(`M${480+q*(80+x)},${300-s*260} h${q*(50+s*130)} V${330+s*120} h${-q*(50+s*130)}Z`,['#7a5aa8','#9a5a8e','#5e62ac'][i%3],0)}
 g.save();g.translate(0,sin(t*19)*1.8);P('M70,470 L150,96 Q160,70 196,70 L764,70 Q800,70 810,96 L890,470Z','#2c2638',0);R(200,330,170,170,'#5d5478',7,26);R(590,330,170,170,'#5d5478',7,26);people(st,t);
 g.strokeStyle=K;g.lineWidth=20;g.beginPath();g.ellipse(672,505,86,74,0,PI,2*PI);g.stroke();g.strokeStyle='#8f9bb0';g.lineWidth=8;g.stroke();
 L('M70,480 L150,96 Q160,70 196,70 L764,70 Q800,70 810,96 L890,480',K,44);L('M70,480 L150,96 Q160,70 196,70 L764,70 Q800,70 810,96 L890,480','#37c2b1',30);R(430,86,100,34,'#8f9bb0',6,12);at(480,120,sin(t*3)*.15,1,()=>{L('M0,0 V34',K,4);at(0,44,0,.32,()=>crown())});
 P('M20,740 L36,520 Q44,470 110,466 H850 Q916,470 924,520 L940,740Z','#37c2b1',9);L('M150,500 Q480,470 810,500','#2b9a8d',7);for(const x of[150,810]){E(x,610,66,54,'#fff',9);E(x,610,42,34,'#fff3a8',5)}R(330,590,300,76,'#2b2b38',8,16);for(let i=0;i<7;i++)L(`M${360+i*40},600 v56`,'#8f9bb0',6);g.restore()}
const crown=A.crown;
const notes=(t,x0,y0)=>{for(let i=0;i<5;i++){const v=(t*.5+i/5)%1,x=x0+sin(i*2.1)*110+sin(t*2+i)*18,y=y0-v*220;g.globalAlpha=1-v;for(const[c,w]of[[K,10],['#fff',5]])L(`M${x},${y} v-38 l20,-6 v34`,c,w);E(x-7,y,9,7,'#fff',4);E(x+13,y-10,9,7,'#fff',4);g.globalAlpha=1}};
function end(s,t){const u=t-s.a,c=s.B.cr.a-s.a;rays(t,'#2f5fb3','#3a6cc4');if(u<c){const k=ease(u/.25);g.save();g.translate(480,330);g.scale(mix(3,1,k),mix(3,1,k));g.rotate(-.05);T('THE END',0,0,190,'#ffc93c',26);g.restore();at(480,530,sin(t*5)*.1,1.3,()=>PROP.pad());return}
 const v=u-c,l=[["WHAT'S HAPPENING, CHRIS?",50,'#ffc93c'],['Episode 2: Game Day',44],['Created by Chris',40],['Starring Chris, Maria and John',38],['with the pizza guy, a hula hoop and a duck',34],['Everything is drawn in code.',30],['The voices and music are made by computer.',30],['All the games are made up. Nobody can play them but us.',31,'#8ff0e4']];l.forEach(([x,z,q],i)=>{const e=ease((v-.25*i)/.3);if(v>.25*i)T(x,480,72+i*52+(1-e)*30,z,q||'#fff',i?6:12,i?'Hand':'Bang')});
 px(-10,660,980,80,'#4fae5a');px(-10,660,980,12,'#7bd07a');if(v>3){const x=-60+(v-3)*135,j=a=>{const q=(v-a)/.7;return q>0&&q<1?sin(q*PI)*70:0};duckp(x+190,662,2,floor(t*7)%2);spr('M',x+40,662-j(4),1.1,floor(t*8));spr('C',x-50,662-j(5.5),1.1,floor(t*8)+1);spr('J',x-140,662-j(7),1.1,floor(t*8))}}
// what the front room looks like in each scene: how messy it is
const MESS={plug:.25,blow:.3,lean:.35,side:.35,box:.45,dance:.5,toss:.7,pizza:.75,eat:.8,fort:.9,doze:1,wake:1,circle:.9,vac:.6,sweep:.45,closet:.1};

function paint(t){t=min(t,LEN-.01);const s=SC.find(s=>t<s.b)||SC[SC.length-1],q=s.cues.find(q=>t<q.e)||s.cues[s.cues.length-1],u=t-s.a,uq=t-q.t,id=s.id;A.use(g);g.setTransform(Z,0,0,Z,0,0);g.globalAlpha=1;g.fillStyle='#000';g.fillRect(0,0,W,H);
 const st=state(s,q,t);let[cx,cy,z]=st.cam;const hh=H/2/z;cy=cl(cy,hh-60,H-hh+14);if(s.bg.startsWith('room'))cx=cl(cx,-555+W/2/z,1395-W/2/z);
 if(q.id==='ava'&&uq<1.6){const k=1.6-uq;cx+=sin(t*80)*9*k;cy+=cos(t*70)*4*k}if(q.id==='aah')cx+=sin(t*70)*4;if(q.id==='bonk'&&uq<.3)cx+=sin(t*90)*7;
 g.save();g.translate(W/2,H/2);g.scale(z,z);g.translate(-cx,-cy);
 const b=s.bg;
 if(b==='title')title(s,t);else if(b==='end')end(s,t);else if(b==='clock'){if(id==='spin')clock(12+5.6*smooth(u/3.6),t,1);else{clock(17+50/60,t,0)}}
 else if(b==='tv')tvset(()=>({race,jump,fight,win})[id](u,t),t,id==='win'?'P1 CHRIS    P2 JOHN    P3 MARIA':0);
 else if(b==='car'){drive(st,t);if(id!=='d3')notes(t,560,250)}
 else if(b==='morning'){bg(b);for(let i=0;i<2;i++){const x=200+u*90+i*80,y=150-i*30+sin(t*5+i)*8;L(`M${x-18},${y-8} q10,-10 18,4 q8,-14 18,-4`,K,6)}}
 else if(b.startsWith('kitchen')){bg(b);
  if(id==='kit'){const call=u>s.cues[2].t-s.a&&t<s.cues[7].t;const J=st.J;delete st.J;people(st,t);PL.table();
   const bowl=(x,c)=>{P(`M${x-52},508 H${x+52} Q${x+44},560 ${x},560 Q${x-44},560 ${x-52},508Z`,c,7);E(x,508,52,12,'#fff',6);for(let i=0;i<4;i++)E(x-28+i*18,506+(i%2)*3,7,4,null,4)};bowl(392,'#37c2b1');bowl(700,'#8a4fc0');R(478,390,96,150,'#e0483e',7,5);P('M478,420 h96 v44 h-96Z','#ffc93c',0);T('HAPPY',526,432,26,'#fff',6);T('HOOPS',526,456,26,'#fff',6);E(526,504,24,20,'#ffb25e',6);E(526,504,9,7,'#e0483e',5);R(478,390,96,150,null,7,5);R(590,470,44,70,'#fff',6,6);T('MILK',612,508,18,'#2f5fb3',0);
   const ph=q.id==='ring'?uq:-1;if(t<s.cues[2].t){at(430+20,0,0,1,()=>{});at(450,548,ph>0&&ph%1<.65?sin(t*70)*.14:0,.5,()=>{g.rotate(1.3);PROP.phone()});if(ph>0&&ph%1<.65)for(const a of[-1,1])L(`M${450+a*44},526 q${a*14},18 0,36`,'#e0483e',7)}
   if(call){g.restore();g.save();const k=min(ease((t-s.cues[2].t)/.35),ease((s.cues[7].t-t)/.3)),x=mix(1000,560,k);g.beginPath();g.moveTo(x+60,-10);g.lineTo(980,-10);g.lineTo(980,740);g.lineTo(x-60,740);g.closePath();g.save();g.clip();g.save();g.translate(x-300,0);bg('morning');g.restore();
     // John is already standing in front of the house: look at the mailbox
     g.save();g.translate(x-20,20);R(28,520,54,40,'#fff',6,10);L('M56,560 V700',K,9);T('CHRIS',56,541,22,K,0);g.restore();person('J',{...J,x:x+215,y:815,s:.72,pose:'bust',turn:-.3,L:[-112,150,.1,1],pl:'phone',R:[170,420],bag:0},t);g.restore();L(`M${x+60},-10 L${x-60},740`,K,22);L(`M${x+60},-10 L${x-60},740`,'#ffc93c',10)}
  }else{const n=q.id==='b'?9:floor(3+uq*1.5);people(st,t);g.save();g.translate(0,-10);P('M60,540 H900 V760 H60Z','#37a08a',8);P('M40,510 H920 V548 H40Z','#fff',8);g.restore();
   const lean=q.id==='b'?sin(t*8)*.05*min(1,uq*3)+uq*.03:0;at(240,504,lean,1,()=>{for(let i=0;i<n;i++)at(sin(i*2.3)*8,-i*17,0,[1.15,.32],()=>PROP.plate())});at(720,500,0,1,()=>{for(let i=0;i<7;i++)at(sin(i*1.7)*10,-i*16,0,[1.15,.32],()=>{E(0,0,50,50,'#fff',6);E(14,-4,18,16,'#d8432f',0);E(-20,8,9,8,'#ffc93c',0)})});
   at(480+70*.58,470,0,1,()=>{E(0,0,46,46,'#fff',6);E(0,0,28,28,'#e9f6f8',4)});people({J:{...st.J}},t,[]) ;if(0);for(let i=0;i<14;i++){const x=380+(i*59)%230,y=505-(i%3)*12+sin(t*3+i)*4,r=12+(i*7)%16;E(x,y,r,r,'#ffffffdd',4)}for(let i=0;i<9;i++){const v=(t*.35+i/9)%1;g.globalAlpha=1-v;E(400+(i*73)%190+sin(t*2+i)*14,480-v*330,9+i%4*4,9+i%4*4,'#ffffff55',4);g.globalAlpha=1}
   g.save();g.translate(0,-10);P('M60,548 H900 V760 H60Z','#37a08a',8);P('M40,518 H920 V550 H40Z','#fff',8);g.restore()}}
 else{bg(b);const k=MESS[id]||0;
  const dayDoor=b==='room0'?'#8fd6ff':'#4b418f';if(id==='leave'&&(q.id==='bye'&&uq>.9||q.id==='john'||q.line)||id==='pizza'&&t>=s.B.open.a||id==='six'&&q.id==='door')openDoor(dayDoor);
  const np=t<SC.find(x=>x.id==='eat').a;if(k)messBack(id==='closet'?0:k,np);
  if(id==='six'||id==='closet'){const open=id==='closet'&&q.id==='push'||id==='six'&&t>=s.B.ava.a;if(open){R(-300,150,180,412,'#2b1d1a',8,4);if(id==='closet')heap(-210,560,150,120+uq*50,8+floor(uq*4),4);P('M-300,150 L-346,120 V590 L-300,562Z','#a06a48',8)}
   else if(id==='closet'||['crk','hand'].includes(q.id)||q.line){const bu=(id==='closet'?8+max(0,sin(t*11))*12:10+abs(sin(t*9))*12);P(`M-300,150 H-120 Q${-120+bu},356 -120,562 H-300 Q${-300-bu},356 -300,150Z`,'#8a5a3c',8);P(`M-278,174 H-142 Q${-142+bu},250 -142,334 H-278Z M-278,354 H-142 Q${-142+bu},440 -142,538 H-278Z`,'#a06a48',5);E(-142+bu*.6,362,11,11,'#ffc93c',6);at(-112+bu*.3,548,1.2,.4,()=>PROP.sock(0,0,'#e0589a'))}}
  if(id==='fort'){/* a blanket fort */
   P('M120,660 L210,300 Q490,210 770,300 L860,660 L700,690 L640,470 Q490,400 340,470 L280,690Z','#8a4fc0',9);g.save();g.beginPath();g.moveTo(330,700);g.lineTo(350,480);g.quadraticCurveTo(490,405,630,480);g.lineTo(650,700);g.closePath();g.fillStyle='#2c2238';g.fill();const r=g.createRadialGradient(490,700,20,490,680,260);r.addColorStop(0,'#9ad9ffcc');r.addColorStop(1,'#9ad9ff00');g.fillStyle=r;g.fill();g.restore();
   g.save();g.beginPath();g.rect(300,200,380,520);g.clip();for(const w of['C','J']){const o=st[w];o.s=.44;o.y=w==='C'?835:850;o.x=w==='C'?565:420;o.hat=null}people(st,t);g.restore();
   P('M120,660 L210,300 Q490,210 770,300 L860,660 L700,700 L640,480 Q490,410 340,480 L280,700Z','#8a4fc0',9);for(const[x,y]of[[230,420],[300,350],[420,310],[560,310],[680,350],[750,430],[200,560],[780,570]])star(x,y,20,'#ffc93c');for(const[x,y]of[[215,300],[765,300]])at(x,y,0,.8,()=>PROP.cushion())}
  else if(id==='beat'||id==='lean'||id==='side'||id==='eat'||id==='doze'||id==='last'){people(st,t)}
  else if(id==='toss'){people(st,t,['C']);if(st.C)person('C',st.C,t);const n=max(0,floor((u-.9)/.48)+1);for(let i=0;i<min(9,n);i++)at(500+(rn(i)-.5)*190,600-i*25,(rn(i+4)-.5)*1.2,1.05,()=>JUNK[[5,2,11,5,4,5,2,5,11][i]]())}
  else if(id==='leave'){if(st.J&&st.J.bag){const o=st.J;at(o.x-10,o.y-240,0,1.05,()=>PROP.bag())}people(st,t)}
  else if(id==='closet'){if(q.id==='push'){people(st,t);heap(st.C.x-190,668,300,210,38,2)}else people(st,t)}
  else if(id==='circle'){const c=st.C,j=st.J;if(q.id==='a'){c.dir=sin(u*2.2)>0?1:-1;j.dir=-c.dir;c.turn=c.dir*.7;j.turn=j.dir*.7;c.walk=t*15;j.walk=t*15+1}people(st,t)}
  else if(id==='sweep'){people(st,t);const x=st.C.x-160;for(let i=0;i<14;i++)at(x-rn(i)*190,690-abs(sin(t*7+i*1.3))*(30+i*7),t*3+i,.6,JUNK[i%JUNK.length])}
  else if(id==='vac'){if(q.id==='sock'){const e=cl(uq/1.9),x=mix(40,st.C.x-172*.6+10,e*e);if(e<1)at(x,690,sin(t*20)*.3,.8*(1-max(0,e-.85)*5),()=>PROP.sock(0,0,'#e0589a'))}
    if(q.id==='cur'){const nx=st.C.x-105,ny=650,e=smooth(uq/.7),f=sin(t*16)*6;P('M190,74 h62 v220 h-52Z','#ffb25e',0);R(190,90,40,180,'#ffb25e',0,0);P(`M190,76 H250 Q${mix(240,210,e)},${mix(180,300,e)} ${mix(250,nx+22,e)+f},${mix(286,ny,e)} L${mix(200,nx-22,e)+f},${mix(286,ny,e)} Q${mix(196,150,e)},${mix(180,320,e)} 190,76Z`,'#37a5c2',7);L(`M215,80 Q${mix(215,178,e)},300 ${mix(222,nx,e)+f},${mix(280,ny,e)}`,'#2a86a0',6)}people(st,t)}
  else if(id==='six'&&q.id==='ava'){const e=min(1,uq/.5);g.globalAlpha=1;people(st,t,['M']);const M=st.M;M.y=655+smooth(uq/1.6)*265;person('M',M,t);heap(mix(-180,90,smooth(uq/1.2)),712,mix(150,620,smooth(uq/1.2)),mix(330,300,e),90,3);for(let i=0;i<22;i++){const v=(uq-i*.07)/.75;if(v>0&&v<1)at(-200+v*(200+rn(i)*420),300+rn(i+3)*160-sin(v*PI)*(150*rn(i+5)+40)+v*260,v*7+i,.9,JUNK[i%JUNK.length])}}
  else if(id==='six'&&t>=s.B.head.a){const C=st.C,J=st.J;heap(90,690,640,230,60,8);person('J',J,t);person('C',C,t);person('M',{...st.M,y:800,x:90},t);heap(90,716,620,170,70,3)}
  else people(st,t);
  if(id==='wake'||id==='doze'){const o=q.id==='z'?smooth((uq-2.4)/2.5):1;if(id==='doze'&&q.id!=='z'||o<1||id==='doze'){at(700,mix(150,400,id==='doze'?(q.id==='z'?o:0):1),.3,.75,()=>PROP.slice());if(q.id==='z'&&o>0)L(`M700,150 V${mix(150,370,o)}`,'#d8432f',8)}}
  if(id==='doze'&&q.id==='z'){zzz(660,300,t);zzz(430,250,t+.9)}
  if(k&&id!=='fort'){if(['lean','side','eat','doze','wake','pizza','box','plug'].includes(id))wires(id==='plug'?(q.id==='wires'?.4+cl(uq/2)*.6:0):1);if(!['circle','vac','sweep','closet'].includes(id)&&!(id==='plug'))systems();else if(id==='plug'){const n=['one','two','three','wires'].indexOf(q.id);[()=>at(330,690,0,.7,()=>PROP.sys1()),()=>at(490,694,0,.7,()=>PROP.sys2()),()=>at(650,690,0,.7,()=>PROP.sys3())].slice(0,n).forEach(f=>f())}
   if(!['plug','blow','lean','side'].includes(id))messFront(id==='closet'?0:k,np)}
  if(id==='beat'||id==='night'||id==='last')systems();
  if(id==='plug'&&q.id==='wires'){const e=cl(uq/2);for(const[w,c]of[['C','#37c2b1'],['J','#e0483e']]){const o=st[w];if(!o)continue;for(let i=0;i<floor(e*5);i++){const y=o.y-150-i*52,d=`M${o.x-95},${y} q95,${46+sin(t*7+i)*8} 190,-8`;wire(d,i%2?c:'#ffc93c')}}if(uq>2.8)pow(uq,2.8,490,200,'ZAP!','#ffc93c')}
  if(id==='blow'&&q.id!=='in'){const v=q.id==='puff'?uq:uq+1.6;for(let i=0;i<26;i++){const a=v-i*.03;if(a>0&&a<1.9){const x=470+min(1,a*2.2)*(90+rn(i)*120)+rn(i+2)*40,y=330+ (rn(i+7)-.5)*170-a*20;g.globalAlpha=cl(1.9-a)*.95;E(x,y,24+a*26,22+a*22,i%2?'#d8d1c6':'#c4bcae',5);g.globalAlpha=1}}if(q.id==='dusty'&&uq>.9&&uq<1.4)E(640+ (uq-.9)*120,340,18,15,'#d8d1c6',5)}
    if(id==='box'&&q.id==='hit')pow(uq,.1,480,250,'WHAP!','#e0483e');
  if(id==='eat'&&q.id==='b'){for(const[a,x0,x1,y1]of[[.2,1000,655,300],[1.1,-60,840,230]]){const v=(uq-a)/.6;if(v>0&&v<1)at(mix(x0,x1,v),mix(420,y1,v)-sin(v*PI)*160,v*9,.8,()=>PROP.slice())}if(uq>.8&&uq<2.4)at(655+(st.C.x-610),262,.3,.7,()=>PROP.slice());if(uq>1.7)at(852,210,.4,.75,()=>PROP.slice())}
  if(id==='dance'){for(let i=0;i<9;i++){const v=u-.683-i*.683;if(v>-1.6&&v<.25){const col=(i*5)%4,x=490+(col-1.5)*92,y=120-Math.min(0,v)*320;at(x,y,[-PI/2,PI,0,PI/2][col],v>0?1+v*2:1,()=>{g.globalAlpha=v>0?1-v*4:1;P('M0,-36 L34,4 L14,4 L14,34 L-14,34 L-14,4 L-34,4Z',['#e0589a','#37c2b1','#ffc93c','#8ad05a'][col],7);g.globalAlpha=1})}if(v>0&&v<.5)at(490,210,-.08,ease(v/.12),()=>T(['GOOD!','WOW!','YEAH!','OOPS!'][i===6?3:i%3],0,0,62,i===6?'#ff6a5c':'#ffc93c',12))}}
  if(id==='toss')for(let i=0;i<9;i++){const v=(u-.3-i*.48)/.6;if(v>0&&v<1)at(mix(900,500,v),mix(430,430,v)-sin(v*PI)*240,v*8,.95,()=>JUNK[[5,2,11,5,4,5,2,5,11][i]]());}
  if(id==='circle'&&q.id==='bonk')pow(uq,.05,490,230,'BONK!','#e0483e');
  if(q.id==='aah')for(const[x,r]of[[400,-.15],[610,.12]])at(x,92,r+sin(t*40)*.03,ease(uq/.2),()=>T('AAAAAH!',0,0,64,'#ff6a5c',13));
  if(id==='last'&&t>=s.B.drop.a){const a=t-s.B.drop.a,f=min(1,(a/.45)**2),y=a<.45?mix(500,655,f):655-abs(sin((a-.45)*9))*26*Math.exp(-(a-.45)*4),w=sin(a*16)*.1*Math.exp(-a*2);at(270,y,w,1,()=>{for(const[c,lw,d]of[[K,17,[]],['#e0589a',10,[]],['#fff',10,[16,37]]]){g.strokeStyle=c;g.lineWidth=lw;g.setLineDash(d);g.beginPath();g.ellipse(0,0,150,31,0,a<.45?0:0,a<.45?PI:2*PI);g.stroke()}g.setLineDash([])});if(a>.45&&a<1.3)at(430,600,-.1,ease((a-.45)/.15),()=>T('CLINK',0,0,50,'#fff',11))}
  const sq=id==='last'&&q.id==='sq'?[300,140]:null;if(sq&&uq<1.1){at(sq[0]+230,300-uq*20,-.1,ease(uq/.15),()=>T('SQUEAK!',0,0,56,'#ffc93c',12))}
 }
 g.restore();
 if(id==='circle')small(5,51,1);if(id==='vac')small(5,52,1);if(id==='toss')small(5,53,1);if(id==='dish')small(5,54,1);if(id==='sweep')small(5,56,1);if(id==='closet')small(5,q.id==='push'?58:59,1);if(id==='d3')small(5,59,1);if(id==='six'&&t<s.B.door.b)small(6,0,0);
 const WP=['dance','kit','leave','title','plug','pizza','eat','fort','wake','circle','six','night','end','race','jump','fight'],i=SC.indexOf(s),nx=SC[i+1],din=u,dout=s.b-t;const wp=k=>{for(let j=0;j<3;j++){const x=mix(-1500,1100,cl(k));P(`M${x+j*90},-10 L${x+j*90+1300-j*180+120},-10 L${x+j*90+1300-j*180},730 L${x+j*90-120},730Z`,['#e0483e','#ffc93c','#37c2b1'][j],0)}};
 if(nx&&WP.includes(nx.id)&&dout<.22)wp(.5*(1-dout/.22));if(WP.includes(id)&&din<.22)wp(.5+.5*din/.22);
 if(t<.5){g.fillStyle=`rgba(0,0,0,${1-t/.5})`;g.fillRect(0,0,W,H)}if(t>LEN-.6){g.fillStyle=`rgba(0,0,0,${cl(1-(LEN-t)/.6)})`;g.fillRect(0,0,W,H)}
 return cv}
module.exports={paint,LEN,SCENES:SC};
