const A=require('./art.js'),PL=require('./places.js'),{SC,lines,LEN,V}=require('./story.js'),{P,L,E,R,T,at,limb,person,PROP,K,cl,mix}=A;
const W=960,H=720,Z=4/3,{sin,cos,abs,min,max,PI,floor}=Math;
const cv=A.createCanvas(W*Z,H*Z),g=cv.getContext('2d');
const setup=c=>{c.lineCap=c.lineJoin='round'};setup(g);
// places are kept as pictures
const BG={},BX={toys:[-560,2160],home:[-220,1500],night:[-220,1500],store:[-220,1400],check:[-220,1400],ext:[-100,1160],shop:[-100,1160],shop2:[-100,1160],counter:[500,760]};
function bg(id){if(!BG[id]){const[x,w]=BX[id],c=A.createCanvas(w*1.9,900*1.9),q=c.getContext('2d');setup(q);q.scale(1.9,1.9);q.translate(-x,90);A.use(q);PL[id]();A.use(g);BG[id]=c}const[x,w]=BX[id];g.drawImage(BG[id],x,-90,w,900)}
const ease=q=>q<=0?0:q>=1?1:1+2.2*(q-1)**3+1.2*(q-1)**2,smooth=q=>{q=cl(q);return q*q*(3-2*q)};
const val=(v,t)=>typeof v==='function'?v(t):v;
function state(s,q,t){const u=t-q.t,k=q.lin?cl(u/q.mv):q.mv>1?smooth(u/q.mv):ease(u/q.mv),out={};
 for(const w in q.st){const n=q.st[w],p=q.prev[w]||n;if(w==='cam'){const e=smooth(u/max(q.mv,.45)),c=q.prev.cam||n;out.cam=n.map((v,i)=>mix(c[i],v,e));continue}
  const o={};for(const a in n){const b=val(n[a],u);if(typeof n[a]==='function'){o[a]=b;continue}let c=p[a];if(typeof c==='function')c=undefined;
   if(typeof b==='number')o[a]=typeof c==='number'?mix(c,b,k):b;else if(Array.isArray(b)&&typeof b[0]==='number'){const c0=c||(a==='L'?[-130,448,0]:a==='R'?[130,448,0]:a==='look'?[0,0]:b);o[a]=b.map((v,i)=>i===3?v:mix(c0[i]||0,v,k))}else o[a]=b}
  o.op=0;if(n.walk){const mv=typeof p.x==='number'&&typeof n.x==='number'&&p.x!==n.x;if(q.rev||mv||typeof n.x==='function'||s.id==='chase'){if(mv&&u>q.mv)delete o.walk;else o.walk=q.rev?-t*9:t*(s.id==='chase'?15:mv&&abs(n.x-p.x)/q.mv>420?15:10);if(mv&&!q.rev)o.dir=n.x<p.x?-1:1}else delete o.walk}out[w]=o}
 if(q.line){const[w,x]=q.line,v=V[w+'|'+x],i=floor((t-q.t-.12)*24);if(v&&i>=0&&i<v.mouth.length&&out[w]){const m=v.mouth;out[w].op=((m[i]||0)*.7+(m[i-1]||0)*.3)/9*.95;if(out[w].m==='bubble')out[w].m='flat'}}
 return out}
const ORDER=['B','O','Q','P','M','J','C'];
const people=(st,t,skip=[])=>{for(const w of ORDER.filter(w=>st[w]&&!skip.includes(w)).sort((a,b)=>st[a].y-st[b].y))if(st[w].x!=null)person(w,st[w],t)};
const star=(x,y,r,c)=>P(Array.from({length:16},(_,i)=>{const a=i/16*2*PI,q=i%2?r*.62:r;return(i?'L':'M')+(x+cos(a)*q).toFixed(0)+','+(y+sin(a)*q).toFixed(0)}).join('')+'Z',c,6);
const pow=(t,at0,x,y,s,c='#ffc93c')=>{const u=t-at0;if(u>0&&u<.45){const k=ease(u/.15);g.save();g.translate(x,y);g.scale(k,k);g.rotate(-.12);star(0,0,74,c);T(s,0,2,46,'#fff',9);g.restore()}};
const rays=(t,a,b,cx=480,cy=360)=>{g.fillStyle=a;g.fillRect(-200,-200,1400,1200);g.fillStyle=b;for(let i=0;i<12;i++){const q=i/12*2*PI+t*.12;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+cos(q)*1100,cy+sin(q)*1100);g.lineTo(cx+cos(q+.26)*1100,cy+sin(q+.26)*1100);g.fill()}};
function trike(x,y,t,s=.6){g.save();g.translate(x,y);g.scale(s,s);const wh=(a,b,r,c)=>{E(a,b,r,r,'#333',7);E(a,b,r*.6,r*.6,c,5);for(let i=0;i<4;i++)L(`M${a},${b} L${a+cos(i*PI/2+t*9)*r*.55},${b+sin(i*PI/2+t*9)*r*.55}`,K,4)};wh(-90,-34,34,'#ffc93c');limb([[-80,-60],[40,-80],[90,-170]],18,'#e0483e');limb([[90,-170],[120,-50]],16,'#e0483e');wh(120,-50,50,'#ffc93c');limb([[66,-188],[124,-176]],14,'#37c2b1');for(let i=0;i<3;i++)L(`M66,-188 q-26,${10+i*8} ${-44-sin(t*12+i)*8},${i*12}`,['#e0589a','#37c2b1','#fff'][i],5);R(-110,-106,90,24,'#37c2b1',7,12);g.restore()}
function cart(x,y,front){if(!front){P(`M${x-150},${y-210} L${x+150},${y-210} L${x+120},${y-80} L${x-120},${y-80}Z`,'#8f9bb0',7);return}g.save();P(`M${x-150},${y-190} L${x+150},${y-190} L${x+120},${y-70} L${x-120},${y-70}Z`,'#dfe6f0cc',7);for(let i=1;i<8;i++)L(`M${x-150+i*37},${y-190} L${x-120+i*30},${y-70}`,'#8f9bb0',5);for(const q of[-150,-110])L(`M${x-142},${y+q} H${x+142}`,'#8f9bb0',5);L(`M${x-150},${y-192} H${x+150}`,'#e0483e',14);L(`M${x-110},${y-70} L${x-90},${y-24} H${x+100}`,K,9);E(x-90,y-14,15,15,'#333',6);E(x+96,y-14,15,15,'#333',6);g.restore()}
function carSide(x,y,t,roof){g.save();g.translate(x,y+sin(t*17)*2.5);for(const[w,a,s]of[['C',62,.3],['J',-20,.27],['M',-62,.27]]){person(w,{x:a,y:96,s,pose:'bust',eyes:w==='C'&&!roof?'open':'open',brow:'flat',m:'smile',op:0,turn:.9,L:[-40,400],R:[40,400]},t)}
 P('M-250,40 C-252,-10 -230,-26 -170,-30 L-120,-34 L-76,-118 Q-70,-130 -52,-130 L70,-130 Q90,-130 100,-116 L150,-34 L220,-24 Q256,-16 256,30 L250,62 L-246,62Z M-104,-34 L-10,-34 L-10,-112 L-62,-112Z M8,-34 L126,-34 L82,-106 Q78,-112 68,-112 L8,-112Z','#ff8552',8,'evenodd');L('M0,-34 V60 M-240,20 H250',K,5);R(18,-14,34,10,'#fff',4,5);E(246,6,14,18,'#fff3a8',6);E(-246,4,10,18,'#e0483e',5);for(const q of[-150,156]){E(q,64,46,46,'#2b2b38',8);E(q,64,22,22,'#dfe3ea',6);L(`M${q},64 L${q+cos(t*14)*20},${64+sin(t*14)*20}`,K,5)}
 if(roof){at(0,-16,sin(t*9)*.02,1,()=>{for(const[k,w,d]of[[K,20,[]],['#e0589a',10,[]],['#fff',10,[22,40]]]){g.strokeStyle=k;g.lineWidth=w;g.setLineDash(d);g.beginPath();g.ellipse(0,0,290,46,0,-.12,PI+.12);g.stroke()}g.setLineDash([])})}g.restore()}
function street(t,roof,taco){PL.sky(roof?'#1d2050':'#4b418f',roof?'#4a4a8e':'#ff9f6e');if(roof){E(780,110,44,44,'#fff3c4',0);for(let i=0;i<26;i++)E((i*137)%960,(i*71)%300,2.5,2.5,'#fff',0)}
 const v=t*330;for(let i=-1;i<6;i++){const x=i*260-((v*.35)%260),n=floor(v*.35/260)+i;P(`M${x},470 v-${120+((n*53)%5+5)%5*34} h190 v${120+((n*53)%5+5)%5*34}Z`,roof?'#2b2e66':['#7a5aa8','#9a5a8e','#5e62ac'][((n%3)+3)%3],0);for(let a=0;a<3;a++)PL.fill(x+24+a*54,400,26,34,'#ffe08a')}
 const bx=1250-v*(roof?0:1);if(taco){const q=1700-v;R(q,210,300,270,'#ffd9a0',8,6);P(`M${q-24},220 h348 l-30,-62 h-288Z`,'#4fae5a',8);at(q+150,110,sin(t*5)*.05,1,()=>{P('M-120,40 A120,110 0 0 1 120,40Z','#ffc93c',8);P('M-104,26 q20,-90 104,-92 q90,2 104,92 q-26,-22 -44,-4 q-20,-22 -42,-2 q-22,-22 -44,0 q-20,-20 -40,0 q-18,-16 -38,6Z','#4fae5a',5);T('TACOS',0,16,56,'#fff',10)});R(q+120,360,70,120,'#e0483e',7,4);R(q+30,330,70,60,'#fff3a8',6,4);R(q+210,330,70,60,'#fff3a8',6,4)}
 PL.fill(-50,470,1100,40,roof?'#2f5b4a':'#4b9b62');PL.fill(-50,510,1100,260,'#57526b');for(let i=-1;i<8;i++)PL.fill(i*170-(v%170),628,90,12,'#ffe08a');carSide(480,530,t,roof);
 if(taco&&t>3.5&&t<7.2){const k=ease((t-3.5)/.25);at(540,320,0,k,()=>{P('M-90,-50 h180 q22,0 22,22 v44 q0,22 -22,22 h-120 l-30,34 v-34 h-30 q-22,0 -22,-22 v-44 q0,-22 22,-22Z','#fff',7);at(0,-6,sin(t*6)*.08,.62,()=>{P('M-90,30 A90,84 0 0 1 90,30Z','#ffc93c',9);P('M-78,16 q16,-60 78,-62 q64,2 78,62 q-20,-16 -34,-2 q-22,-18 -44,0 q-22,-18 -44,0 q-16,-12 -34,2Z','#4fae5a',5)})})}}
function carIn(st,t){PL.sky('#4b418f','#ff9f6e');for(let i=0;i<5;i++){const u=((i/5+t*.16)%1),s=u*u,x=s*560;for(const q of[-1,1])P(`M${480+q*(80+x)},${300-s*260} h${q*(50+s*130)} V${330+s*120} h${-q*(50+s*130)}Z`,['#7a5aa8','#9a5a8e','#5e62ac'][i%3],0)}
 g.save();g.translate(0,sin(t*19)*1.8);P('M70,470 L150,96 Q160,70 196,70 L764,70 Q800,70 810,96 L890,470Z','#2c2638',0);R(300,330,120,140,'#4a4262',7,20);R(540,330,120,140,'#4a4262',7,20);people(st,t,['C','J']);R(200,330,170,170,'#5d5478',7,26);R(590,330,170,170,'#5d5478',7,26);people(st,t,['M']);
 g.strokeStyle=K;g.lineWidth=20;g.beginPath();g.ellipse(672,505,86,74,0,PI,2*PI);g.stroke();g.strokeStyle='#8f9bb0';g.lineWidth=8;g.stroke();
 L('M70,480 L150,96 Q160,70 196,70 L764,70 Q800,70 810,96 L890,480',K,44);L('M70,480 L150,96 Q160,70 196,70 L764,70 Q800,70 810,96 L890,480','#ff8552',30);R(430,86,100,34,'#8f9bb0',6,12);at(480,120,sin(t*3)*.15,1,()=>{L('M0,0 V34',K,4);at(0,50,0,.28,()=>PROP.duck())});
 g.globalAlpha=.1;P('M250,90 L400,90 L250,460 L110,460Z M460,90 L510,90 L370,460 L320,460Z','#fff',0);g.globalAlpha=1;
 P('M20,740 L36,520 Q44,470 110,466 H850 Q916,470 924,520 L940,740Z','#ff8552',9);L('M150,500 Q480,470 810,500','#d9633a',7);for(const x of[150,810]){E(x,610,66,54,'#fff',9);E(x,610,42,34,'#fff3a8',5)}R(330,590,300,76,'#2b2b38',8,16);for(let i=0;i<7;i++)L(`M${360+i*40},600 v56`,'#8f9bb0',6);R(400,684,160,44,'#fff',6,6);T('GR8 DAY',480,708,32,'#2f5fb3',0);g.restore()}
function title(s,t){const u=t-s.a,lg=s.B.logo.a-s.a,ep=s.B.ep.a-s.a;const d={y:740,s:.68,eyes:'open',brow:'flat',m:'smile',op:0};
 if(u<lg){const i=min(2,floor(u/.7)),q=u-i*.7,who='CMJ'[i],c=[['#37c2b1','#4fd0c0'],['#8a4fc0','#9c63d0'],['#ffc93c','#ffd765']][i];rays(t,...c);const sl=(1-ease(q/.22))*700*(i%2?-1:1);person(who,{...d,s:.86,y:880-(who==='J'?-50:0),x:350+sl,...({C:{L:[-176,120,-.12],hl:'peace',m:'smirk',tilt:-.07},M:{R:[170,200,.1],hr:'open',L:[-90,420],brow:'odd',eyes:'side'},J:{pr:'duck',R:[140,280],L:[-180,100],hl:'open',m:'grin',eyes:'happy'}})[who]},t);at(680,330,-.08,ease((q-.08)/.2),()=>T(['CHRIS','MARIA','JOHN'][i],0,0,150,'#fff',24));return}
 const v=u-lg;rays(t,'#ff8552','#ff9a6c');for(const[w,x,o]of[['M',190,{eyes:'happy',m:'grin',R:[160,110],hr:'open',turn:.3}],['J',770,{eyes:'happy',m:'grin',pl:'duck',L:[-130,250],sq:v>1.7&&v<2.1?1:0,turn:-.3}],['C',480,{L:[-176,120,-.12],hl:'peace',m:'smirk',tilt:-.07}]])person(w,{...d,s:.6,x,y:745+(1-ease(v/.35))*500+(w==='C'?0:0),...o},t);
 const k=ease(v/.25);g.save();g.translate(480,132);g.scale(mix(3,1,k),mix(3,1,k));g.rotate(-.035);P('M-400,-96 L404,-110 L420,86 L-414,100Z',K,0);P('M-388,-88 L392,-100 L406,76 L-402,90Z','#37c2b1',6);T("WHAT'S HAPPENING,",0,-40,92,'#fff',17);T('CHRIS?',0,46,104,'#ffc93c',18);g.restore();
 if(u>ep){const y=mix(820,668,ease((u-ep)/.3));R(170,y-38,620,76,'#fff',7,16);T('“We Were Going Out to Eat”',480,y+1,44,K,0,'Hand')}}
function end(s,t){const u=t-s.a,c=s.B.cr.a-s.a;rays(t,'#8a4fc0','#9659cc');if(u<c){const k=ease(u/.25);g.save();g.translate(480,340);g.scale(mix(3,1,k),mix(3,1,k));g.rotate(-.05);T('THE END',0,0,190,'#ffc93c',26);g.restore();at(480,520,sin(t*5)*.1,.9,()=>PROP.duck());return}
 const v=u-c,l=[["WHAT'S HAPPENING, CHRIS?",50,'#ffc93c'],['Created by Chris',44],['Starring Chris, Maria and John',38],['with Mr. Phil, the cashier,',34],['a boy, his mom and a duck',34],['Everything is drawn in code.',30],['The voices and music are made by computer.',30],['No toys were hurt. All of them were put back.',32,'#37e0cc']];l.forEach(([x,z,q],i)=>{const e=ease((v-.25*i)/.3);if(v>.25*i)T(x,480,80+i*52+(1-e)*30,z,q||'#fff',i?6:12,i?'Hand':'Bang')});
 if(v>3&&v<8.4){const x=mix(-240,1240,(v-3)/5);trike(x,714,t,.5);person('P',{x:x-10,y:692,s:.34,pose:'sit',eyes:'happy',brow:'up',m:'grin',op:0,turn:.7,L:[80,330,0,1],R:[150,330,0,1],nosh:1},t)}}
const pile=(t,u)=>{const b=[];for(let i=0;i<34;i++)b.push([150+(i*97)%680,690-(floor(i/7))*52+(i%3)*10,(i*37%10-5)*.08,.95+(i%4)*.12]);return b};
function paint(t){t=min(t,LEN-.01);const s=SC.find(s=>t<s.b)||SC[SC.length-1],q=s.cues.find(q=>t<q.e)||s.cues[s.cues.length-1],u=t-s.a,uq=t-q.t;A.use(g);g.setTransform(Z,0,0,Z,0,0);g.globalAlpha=1;g.fillStyle='#000';g.fillRect(0,0,W,H);
 const st=state(s,q,t);let[cx,cy,z]=st.cam;const hw=W/2/z,hh=H/2/z;cy=cl(cy,hh-60,H-hh+14);
 if(s.id==='sword'&&q.id==='hit'&&uq<.35)cx+=sin(t*90)*8;if(s.id==='cart'&&q.id==='crash'&&uq>.1&&uq<.8){cx+=sin(t*80)*14;cy=max(hh,cy+cos(t*70)*6)}
 g.save();g.translate(W/2,H/2);g.scale(z,z);g.translate(-cx,-cy);
 const b=s.bg;
 if(b==='title')title(s,t);else if(b==='end')end(s,t);else if(b==='street')street(s.id==='pass'?u+2.3:u,s.id==='roof',s.id==='pass');else if(b==='car')carIn(st,t);
 else{
  if(s.id==='chase'){const off=(u*560)%1000;g.save();g.translate(-off+500,0);bg('toys');g.restore()}else bg(b);if(s.id==='clean'&&q.id==='duck'&&uq>.5&&uq<1.6)delete st.J.pr;if(s.id==='shop'){g.save();g.translate(mix(-420,330,smooth(u/2.4)),640);g.scale(.85,.85);carSide(0,0,min(u,2.4));g.restore()}
  const id=s.id;
  if(id==='home'&&(q.id==='door'||q.id==='run'&&uq>.9)||id==='home'&&t>s.B.door.a){const open=t<s.B.door.b+.4||q.id==='run';if(open){R(930,150,180,412,'#2f3b78',8,6);P('M930,150 L880,120 V590 L930,562Z','#b9352c',8)}}
  if(id==='ext'){if(u>1){E(332,0,0,0,null,0)}}
  if(id==='lava'){PL.fill(-200,575,1400,200,'#ff6a2b');for(let i=0;i<16;i++){const x=(i*131+t*40)%1200-100,y=590+(i*47)%120;L(`M${x},${y} q18,-12 36,0 t36,0`,'#ffc93c',7)}for(let i=0;i<4;i++){const x=180+i*190;R(x-66,592,132,54,['#37c2b1','#8a4fc0','#ffc93c','#e0589a'][i],8,10);T(['A','B','C','D'][i],x,621,44,'#fff',8)}L('M-200,575 H1200',K,7)}
  if(id==='queen'){const cs=['#e0483e','#37c2b1','#ffc93c','#8a4fc0','#ff8552','#2f5fb3'];for(let r=0;r<4;r++)for(let i=0;i<4-(r>2?1:0);i++)R(480-(4-(r>2?1:0))*40+i*80,610-r*56-(r===3?0:0),80,56,cs[(i+r*2)%6],7,6);P('M300,668 H660 L690,706 H270Z','#e0483e',7);R(372,330,216,120,'#ffc93c',8,24)}
  if(id==='bears'){const k=t<s.B.up.a?0:t-s.B.up.a;const ps=pile();for(const[x,y,a,z2]of ps.slice(14))at(x,y-(k&&k<.2?10:0),a,z2,()=>PROP.bear());[['M',260,0,{hat:'crown',eyes:'happy',m:'grin'}],['C',480,.6,{eyes:'open',m:'smirk'}],['J',700,1.2,{eyes:'happy',m:'grin'}]].forEach(([w,x,d,o])=>{const e=k>d?ease((k-d)/.25):0;if(e>0)person(w,{x,y:mix(1160,866+(w==='J'?50:w==='M'?-20:0)-(k>3.4?abs(sin(t*9+x))*24:0),e),s:.62,pose:'bust',brow:'up',op:0,...o,turn:sin(t*2+x)*.3,...(k>3?{L:[-150,90],R:[150,90],hl:'open',hr:'open'}:{})},t)});for(const[x,y,a,z2]of ps.slice(0,14))at(x,y+10,a,z2,()=>PROP.bear());for(const[x,a]of[[330,.3],[610,-.3]])at(x,640,a,1.1,()=>PROP.bear())}
  if(id==='check'){people(st,t,['C','M','J']);bg('counter');people(st,t,['Q'])}
  else if(id==='park'){const c=st;g.save();g.translate(360,600);g.scale(1.6,1.6);g.translate(-360,-600);// the car, seen from the side, big
    g.restore();for(const w of['M','J'])person(w,st[w],t);g.save();g.translate(330,590);g.scale(1.45,1.45);P('M-250,40 C-252,-10 -230,-26 -170,-30 L-120,-34 L-76,-128 Q-70,-140 -52,-140 L100,-140 Q120,-140 130,-126 L176,-34 L220,-24 Q256,-16 256,30 L250,62 L-246,62Z M-104,-34 L0,-34 L0,-120 L-62,-120Z M18,-34 L150,-34 L112,-116 Q108,-120 98,-120 L18,-120Z','#ff8552',6,'evenodd');L('M10,-34 V60 M-240,20 H160',K,4);P('M160,-32 L216,-22 Q250,-14 250,30 L246,58 L160,58Z','#2c2638',6);E(-246,4,10,18,'#fff3a8',5);for(const q2 of[-150,120]){E(q2,64,44,44,'#2b2b38',7);E(q2,64,21,21,'#dfe3ea',5)}g.restore();person('C',st.C,t)}
  else if(id!=='bears'&&!(id==='cart'&&q.id==='crash')){
   if(id==='trike'&&st.J){st.J.y=640+sin(t*20)*2;st.J.nosh=1;person('J',st.J,t);trike(st.J.x+8,676,t,.8)}
   if(id==='cart'){st.cart.y=690;cart(st.cart.x,690,false);const back=q.id==='back';if(back){st.J.turn=-.8;st.J.L=[-185,310,0,1];st.J.R=[-40,300,0,1];st.J.lean=-.12;st.M.turn=-.7;st.C.turn=-.5}for(const w of['C','M']){st[w].nosh=1;st[w].pose='bust'}people({C:st.C,M:st.M},t);cart(st.cart.x,690,true);people({J:st.J},t)}
   else people(st,t,id==='trike'?['J']:[]);
   if(st.C&&st.C.drum){R(396,486,168,116,'#e0483e',8,10);L('M396,508 H564 M396,584 H564','#ffc93c',8);T('POW',480,548,58,'#fff',9);E(480,486,84,18,'#fff',7)}
   if(st.J&&st.J.keys){at(st.J.x+4,436,.02,1,()=>{R(-96,0,192,46,'#8a4fc0',7,8);for(let i=0;i<8;i++)R(-88+i*22,8,21,30,'#fff',3,3);L('M-60,48 L70,226 M60,48 L-70,226',K,10)})}
   if(id==='lava'&&st.J.x>-100&&st.J.x<1100){at(st.J.x+96,300,0,1,()=>{})}
  }
  if(id==='sword'){for(const o of[.45,1.35,2.25,3.1,4,4.9,5.8,6.7,7.5])pow(u,o,480+sin(o*9)*40,290+cos(o*5)*50,['BONK','WHAP','BOP'][floor(o*3)%3],['#ffc93c','#e0589a','#37c2b1'][floor(o*2)%3]);if(q.id==='hit')pow(uq,.05,300,120,'BONK!','#e0483e')}
  if(id==='trike'&&q.id==='by'&&uq>2&&uq<2.4)pow(uq,2,860,420,'CRASH','#e0483e');
  if(id==='cart'&&q.id==='crash')for(let i=0;i<8;i++){const v=uq-.1-i*.05;if(v>0)at(-60+v*(330+i*90),420-v*(520-i*40)+v*v*620,v*7+i,.8,()=>PROP[i%3?'bear':'ball']())}if(id==='cart'&&q.id==='crash')pow(uq,.1,150,360,'CRASH!','#e0483e');
  if(id==='bubbles')for(let i=0;i<26;i++){const a=i*.28,v=u-a;if(v>0&&v<3.2+i%3*.5){const x=390+v*(60+(i*53)%120)+sin(v*3+i)*16,y=300-v*(40+(i*31)%60)+sin(v*2+i)*12,r=12+(i*17)%26;E(x,y,r*min(1,v*4),r*min(1,v*4),'#ffffff44',4);L(`M${x-r*.5},${y-r*.2} q${r*.1},${-r*.35} ${r*.4},${-r*.4}`,'#fff',4)}}
  if(id==='band'||id==='robot')for(let i=0;i<7;i++){const v=(t*.5+i/7)%1,x=120+i*120+sin(t*2+i)*20,y=420-v*360;g.globalAlpha=1-v;T(id==='band'?'♪':'',x,y,0,'#fff',0);L(`M${x},${y} v-38 l20,-6 v34`,K,10);L(`M${x},${y} v-38 l20,-6 v34`,'#fff',5);E(x-7,y,9,7,'#fff',4);E(x+13,y-10,9,7,'#fff',4);g.globalAlpha=1}
  if(id==='robot'){const c=['#e0483e33','#37c2b133','#8a4fc033'][floor(t*1)%3];PL.fill(-300,-60,1600,900,c)}
  if(id==='hoop'&&q.id==='spin')for(let i=0;i<4;i++)L(`M${300-i*12},${330+i*40} q-16,20 0,40 M${660+i*12},${330+i*40} q16,20 0,40`,'#fff',6);
  if(id==='chase'){for(let i=0;i<7;i++){const x=960-((u*1500+i*210)%1200),y=150+i*64;L(`M${x},${y} h90`,'#ffffffcc',6)}}
  if(id==='kid'&&u<2.2){const x=mix(1100,-500,u/2.2);g.globalAlpha=1;at(0,0,0,1,()=>{for(const[w,d,o]of[['M',0,{hat:'crown'}],['C',190,{hoop:2}],['J',380,{pr:['sword',.5,'#ff8552'],R:[-160,160,-.3]}]])person(w,{x:x+d,y:700,s:.58,eyes:'happy',m:'grin',brow:'up',op:0,turn:-.8,walk:t*15,dir:-1,...o},t)})}
  if(id==='caught'){const B=s.B;if(t<B.freeze.a){const e=smooth((t-s.a)/2.8);const x=mix(700,1128,cl((t-s.a)/2.7));at(x,690,(x-700)/44,1,()=>PROP.ball())}
   if(q.id==='sq')for(const k of['C','M','P']){}}
  if(id==='clean'&&q.id==='toss')for(let i=0;i<5;i++){const v=(uq-(.45+i*.92))/.55;if(v>0&&v<1){const x=mix(840,[300,560,140,900,420][i],v),y=mix(330,[190,300,420,180,300][i],v)-sin(v*PI)*120;at(x,y,v*9,.62,()=>PROP[['bear','ball','bear','ball','bear'][i]]())}}
  if(id==='clean'&&q.id==='duck'&&uq>.5&&uq<2.25){at(832,192,0,.56,()=>PROP.duck());}
  if(id==='clean'&&uq<.0);
  if(id==='night'){const i=['g1','g2','g3'].indexOf(q.id);if(i>=0&&uq<1){const x=[300,685,490][i];for(let k=0;k<3;k++){const r=30+k*20+uq*22;g.globalAlpha=1-uq;L(`M${x-r},${500-k*4} q10,-14 20,0 t20,0`,'#fff',6);L(`M${x+r-40},${500-k*4} q10,-14 20,0 t20,0`,'#fff',6)}g.globalAlpha=1;at(x,440,-.06,ease(uq/.2),()=>T(['grrr','GRRR','GRRRRR!'][i],0,0,[40,56,76][i],'#ffc93c',10))}}
 }
 // the squeak is drawn too
 const sq=(s.id==='aisle'&&q.id==='squeak')?[560,300]:(s.id==='caught'&&q.id==='sq')?[640,360]:(s.id==='clean'&&q.id==='duck'&&uq>2.3)?[760,300]:(s.id==='night'&&q.id==='sq')?[610,390]:null;if(sq){const v=uq-(q.id==='duck'?2.3:0);if(v<1.1)at(sq[0],sq[1]-v*20,-.12,ease(v/.15),()=>T('SQUEAK!',0,0,54,'#ffc93c',12))}
 g.restore();
 // a wipe between scenes: three stripes, like the show's colors
 const din=u,dout=s.b-t;if(!['title','end','sword','trike','queen','bubbles','bears','band','lava','cart','robot','hoop','chase'].includes(s.id)||s.id==='sword'){}
 const WP=['home','title','car','pass','store','aisle','kid','clean','check','phil','night','end'],i=SC.indexOf(s),nx=SC[i+1];const wp=(k)=>{for(let j=0;j<3;j++){const x=mix(-1500,1100,cl(k-j*.0))+j*-0;P(`M${x+j*90},-10 L${x+j*90+1300-j*180+120},-10 L${x+j*90+1300-j*180},730 L${x+j*90-120},730Z`,['#e0483e','#ffc93c','#37c2b1'][j],0)}};
 if(nx&&WP.includes(nx.id)&&dout<.22)wp(.5*(1-dout/.22));if(WP.includes(s.id)&&din<.22)wp(.5+.5*din/.22);
 if(t<.5){g.fillStyle=`rgba(0,0,0,${1-t/.5})`;g.fillRect(0,0,W,H)}if(t>LEN-.6){g.fillStyle=`rgba(0,0,0,${cl(1-(LEN-t)/.6)})`;g.fillRect(0,0,W,H)}
 return cv}
module.exports={paint,LEN,SCENES:SC};
