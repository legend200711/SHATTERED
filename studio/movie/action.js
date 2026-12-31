// ═════ the movie: camera, and everything that happens ═════
Object.assign(COL,{RAY:'#8fd3f2',BIBI:'#e8b8a0',LUPE:'#ff9ac0',RADIO:'#9fe8c8'});
// Every third line or so is a close-up of whoever talks; the rest slowly drifts in.
const camera=(t,u,sc)=>{if(['mtitle','chapter','credits','fadeout','phones','road','motel','homephone','phonesplit','map','zoo','boots','adend'].includes(sc.set)||sc.set==='bridge'&&sc.opt==='bats'&&sc.mood==='wonder')return;const busy=EV.some(e=>SCENES[e.s]===sc&&t>=e.t&&t<e.t+e.d)||CALLS.some(c=>t>=c[1]&&t<c[1]+6.6);
 let z=1+.05*seg(u,0,40),fx=480,fy=390;const l=said(t),i=l?LINES.indexOf(l):0,a=l&&sc.all.find(q=>q.n===l[0]);if(a&&!busy&&(i%3===1||sc.mood==='sad'&&i%2)){const p=place(a,t,sc);if(!p.walk||sc.set==='parade'){z=1.5+.05*seg(t,l[1],l[1]+l[2]);fx=p.x;fy=a.y-(a.n==='SALEM'?60:a.n==='POLO'?70:a.n==='BIBI'?40:150)*a.s+30}}
 fx=max(480/z,min(W-480/z,fx));fy=max(360/z,min(H-360/z,fy));g.translate(480,360);g.scale(z,z);g.translate(-fx,-fy)};
const pot=()=>{poly([[-46,-22],[46,-22],[32,40],[-32,40]],'#c2453c');rr(-52,-34,104,18,5,'#d85a4a');for(let i=0;i<5;i++)circ(-34+i*17,-48-(i%2)*12,13,['#ff8fae','#ffd34d','#fff'][i%3])};
const sign2=(all)=>{line([[-60,-90],[0,-130],[60,-90]],5,'#5a3416');rr(-140,-92,280,190,12,'#7a4b2a');rr(-130,-82,260,170,8,'#e8c79a');text('GONE',0,-52,50,'#3a1d0c');text('BOATING!',0,-8,50,'#3a1d0c');text('BACK AT SUPPER TIME',0,56,29,'#c2263c')};
const SHOW={
towerpic(){paper(220,170,'#8fd3f2');at(0,80,.28,()=>towerA(0,0,'#fff'));circ(-70,-50,16,'#ffd34d')},
note(t){paper(250,200);['Dear Chris and Maria,','we are staying 2 more','weeks. Do not worry.'].forEach((l,i)=>text(l,-112,-66+i*34,25,'#3a2417','left'));text('Love, Shadow',-112,46,27,'#6b3bb0','left');paw(80,70,1.1,-.3)},
texascake(t){ell(0,40,120,24,'#fff');for(let i=0;i<3;i++)at(0,-i*9,1,()=>poly([[-26,-60],[8,-60],[8,-30],[60,-22],[66,14],[30,34],[18,62],[-6,40],[-26,14],[-44,22],[-70,-8],[-26,-8]],i===2?'#e8ad5a':'#c9822a'));rr(-16,-40,26,16,3,'#ffe98a')},
lumps(t){lump(-70,0,1,'#c2263c');lump(100,8,.62,'#2b8a80',1)},
homenum(){paper(230,130);text('OUR HOUSE',0,-34,38,'#c2263c');text('555-0163',0,20,60,'#1b1030')},
pillows(){rr(-150,-110,150,104,28,'#fff');for(const d of[-1,1])poly([[-75+d*42,-86],[-75+d*14,-70],[-75+d*38,-62]],'#6b3bb0');line([[-100,-40],[-75,-28],[-50,-40]],5,'#6b3bb0');rr(24,-84,110,78,14,'#e0c08a');text('TORTILLAS',79,-40,22,'#7a4b2a');for(const d of[-1,1])poly([[79+d*40,-80],[79+d*34,-112],[79+d*12,-82]],'#7a4b2a')},
sign(){sign2(0);at(6,62,1,()=>pot())},sign2(){sign2(1)},
poster(){posterArt(1)},poster2(){posterArt(2)},poster3(){posterArt(3)},
glass(){line([[34,34],[90,90]],18,'#7a4b2a');line([[44,44],[66,66]],22,'#c9ced1');circ(0,0,54,'#5a3416');circ(0,0,44,'#cdefff');ell(-14,-16,12,18,'#fff',.6)},
paws(){rr(-190,-84,380,160,16,'#d9b88a');for(let i=0;i<5;i++)paw(-150+i*72,30+(i%2)*16,1,1.4);for(let i=0;i<4;i++)bigfoot2(-120+i*84,-26-(i%2)*20,1,1.4)},
ticket(){at(0,0,1,()=>{rr(-130,-60,260,120,10,'#ffd34d');rr(-118,-48,236,96,6,'#fff4d6');text('RIVER BOAT RIDE',0,-22,36,'#c2263c');text('1 BEAR SIZE + 1 CAT SIZE',0,20,22,'#3a1d0c')},-.08)},
shades(){glow(0,0,120,'#ffd34d',.5);shadesOn(0,0,2.8);line([[-66,-8],[-80,-22]],7,'#111');line([[66,-8],[80,-22]],7,'#111')},
sketch(t){paper(230,250);at(-44,96,.68,()=>hero('S',0,0,1,{t:1,armL:1.7,foreL:3.1,armR:1.7,foreR:3.1}));at(66,96,1.05,()=>{cat(0,0,1,1,{});ell(0,-88,40,8,'#e0b04a');poly([[-16,-88],[16,-88],[0,-116]],'#e0b04a')});text('THE MARKET',0,-104,30,'#c2263c')},
raspa(){poly([[-46,0],[46,0],[26,90],[-26,90]],'#fff');for(let i=0;i<5;i++)rect(-40+i*18,4,8,80-abs(i-2)*4,'#ff5fc0');['#ff5a4d','#ffb33e','#ffe14d','#63d471','#4db8ff'].forEach((c,i)=>{g.save();g.beginPath();g.rect(-60+i*24,-80,25,84);g.clip();circ(0,0,56,c);g.restore()});for(let i=0;i<12;i++)circ(-40+R(i)*80,-40+R(i+2)*34,2.5,'#c2263c');line([[30,-40],[56,-96]],7,'#fff')},
scope(){rr(-90,-46,180,92,26,'#1f3f8a');for(const d of[-1,1]){circ(d*46,0,40,'#111');circ(d*46,0,30,'#8fd3f2');ell(d*46-8,-9,7,11,'#fff')}},
button(){glow(0,0,110,'#ffd34d',.6);circ(0,0,46,'#2b8a80');circ(0,0,36,'#38b0a4');for(const[x,y]of[[-10,-10],[10,-10],[-10,10],[10,10]])circ(x,y,5,'#0d3a36')},
flowers(){for(let i=0;i<7;i++){const x=(i-3)*17,y=-40-abs(3-i)*-8;line([[0,70],[x,y]],5,'#3f8a4a');circ(x,y,16,['#ff5f8a','#ffd34d','#fff','#a06bff'][i%4]);circ(x,y,6,'#ffb33e')}poly([[-34,14],[34,14],[12,84],[-12,84]],'#e8c79a')},
sorry(){paper(230,170,'#ffd9e6');text('SORREE',0,-34,72,'#c2263c');text('I REALLY MEAN IT',0,22,30,'#6b3bb0');text('♥',0,58,34,'#ff5f8a')},
taco(){for(let i=0;i<9;i++)circ(-56+i*14,-34-sin(i/8*P)*22,13,i%3?'#63c050':'#e0483c');for(let i=0;i<7;i++)rect(-50+i*16,-52-(i%2)*8,12,6,'#ffe48a');g.fillStyle='#e8a94a';g.beginPath();g.ellipse(0,0,92,62,0,P*1.08,P*1.92);g.quadraticCurveTo(70,46,0,44);g.quadraticCurveTo(-70,46,-86,-20);g.fill();for(let i=0;i<7;i++)ell(-56+i*19,8+(i%3)*10,11,8,'#f4c878')},
keyring(){g.strokeStyle='#c9ced1';g.lineWidth=8;g.beginPath();g.arc(0,-60,20,0,7);g.stroke();line([[0,-40],[0,50]],13,'#ffd34d');line([[0,50],[24,50]],11,'#ffd34d');line([[0,28],[18,28]],11,'#ffd34d');at(-52,6,1,()=>{poly([[-34,-8],[34,-8],[24,20],[-24,20]],'#c2263c');line([[0,-8],[0,-40]],4,'#fff');poly([[2,-40],[2,-12],[26,-12]],'#fff4d6')},.15)}};
const wrapWord=(x,z)=>{g.font=z+'px VT';const w=x.split(' '),L=[''];for(const q of w)if(g.measureText(L.at(-1)+' '+q).width>820&&L.at(-1))L.push(q);else L[L.length-1]+=(L.at(-1)?' ':'')+q;return L};
const batSwarm=(v,t,n=430)=>{for(let i=0;i<n;i++){const q=v*.21-R(i)*1.05;if(q<0)continue;const k=mod(q,1.05),x=lp(480+(R(i+2)-.5)*560,-80+R(i+9)*300+k*k*900,k),y=lp(430,-60+R(i+4)*230,ez(min(1,k*1.25)))+sin(k*9+i)*26,s=.16+k*.2+R(i+7)*.1,f=sin(t*17+i)*24;at(x,y,s,()=>poly([[0,-8],[-26,-24-f],[-60,-6-f],[-36,2],[-14,8],[0,24],[14,8],[36,2],[60,-6-f],[26,-24-f]],'#1a0f2a'))}};
const duo=(x,y,s,t,o={})=>{kid('S',x,y,s,t,{bob:0,...o});cat(x+80*s,y,s*1.05,t,{});if(o.cool)shadesOn(x+80*s,y-68*s*1.05,s)};
Object.assign(OVER,{CHRIS(x,y,s,t,o,sc){if(ev('bootwave')>=0||ev('splashfall')>=.6&&ev('splashfall')<3||ev('bighug')>=0&&ev('bighug')<6)return 1},SALEM(x,y,s,t,o,sc){if(ev('snap')>=0&&0)return 1}});
const oldS=OVER.SHADOW;OVER.SHADOW=(x,y,s,t,o,sc)=>{if(ev('bootwave')>=0||ev('bighug')>=0&&ev('bighug')<6)return 1;return EP<20&&oldS(x,y,s,t,o,sc)};const oldT=OVER.TIMBER;OVER.TIMBER=(x,y,s,t,o,sc)=>{if(sc.set==='rayhouse'&&EP===29)return 1};
Object.assign(GAG,{
signdrop(v,d,t){rr(620,520,0,0,0,'#0000');at(535,300,.42,()=>SHOW[v<1.2?'sign':'sign2'](t));const k=ez(seg(v,.8,1.4));at(560+k*70,350+k*190,.7,()=>pot(),k*1.5)},
word(v,d,t,e){if(v>=d)return;const k=ez(min(seg(v,0,.18),1-seg(v,d-.2,d))),q=e.x;let z=q.length<9?130:q.length<18?100:74;const L=wrapWord(q,z);L.forEach((l,i)=>at(480,300+(i-(L.length-1)/2)*z*.9,k||.01,()=>{for(const[a,b]of[[-6,0],[6,0],[0,-6],[0,6],[7,8]])text(l,a,b,z,'#1b0d3a');text(l,0,0,z,'#ffd34d')},sin(t*3)*.02))},
show(v,d,t,e){if(v>=d)return;const flat=e.p==='lumps'||e.p==='pillows',k=pop(v,d,.3);if(!flat)glow(e.x,e.y,190*e.k,'#fff3b0',.55*k);if(flat&&ev('unveil')>=1.4&&e.p==='lumps')return;at(e.x,e.y,(flat?1:k||.01)*e.k,()=>SHOW[e.p](t),flat?0:sin(t*2)*.03)},
snap(v,d,t,e){if(v<d)polaroid(v,e.x)},
radio(v,d,t){if(v<d)for(let i=0;i<9;i++)text(['♪','♫'][i%2],mod(R(i)*W+t*60,W),330-sin(t*3+i)*60-R(i+4)*160,56,FIN[i%4])},
stick(v,d,t){const k=ez(seg(v,0,.8));at(lp(560,672,k),lp(480,520,k),.34,()=>SHOW.note(t),lp(0,.1,k))},
carry(v,d,t){if(v<d){lump(250,520+sin(t*9)*3,.42,'#2b8a80',1);lump(380,520+sin(t*9+1)*3,.55,'#c2263c')}},
unveil(v,d,t){if(v<1.6){const k=ez(seg(v,.6,1.5));at(170+k*160,600-k*420,1.2+k,()=>{poly([[-150,-60],[0,-110+sin(t*9)*12],[150,-60],[130,40],[-130,40]],'#c2263c')},k*1.2)}},
breathe(v,d){if(v<d){const k=.5+.5*sin(v/d*P*2-P/2);circ(480,230,50+k*60,'#cdefffaa');text(v<d/2?'IN...':'OUT...',480,232,50,'#1f3f8a')}},
posters(){},
boatpass(){},boatpass2(){},bats(){},
boatpass_(v,d,t){if(v<d){const x=lp(1120,-200,v/d);at(x,502,1.3,()=>{duo(-40,-6,.62,t,{cool:1,armR:2.5+sin(t*6)*.3,foreR:2.8});poly([[-140,-24],[140,-24],[112,34],[-112,34]],'#2b8a80');rect(-136,-24,272,8,'#ffd34d')})}},
boatpass2_(v,d,t){if(v<d){const x=lp(-200,1120,v/d);at(x,502,1.3,()=>{timber(70,0,.42,t,{});polo(20,0,.5,t);kid('C',-80,0,.62,t,{look:-.8,armL:2.4,foreL:2.8});ch('MARIA',-30,0,.6,{t,look:-.7});poly([[-140,-24],[140,-24],[112,34],[-112,34]],'#c2263c');rect(-136,-24,272,8,'#ffd34d')})}},
pinata(v,d,t){const b=ev('candy')>=0;if(!b)at(200,0,1,()=>horse(0,270+sin(v*3)*20,1,t*2));if(!b&&v<d)line([[250,420],[250+cos(v*5)*110,400+sin(v*5)*110]],14,'#7a4b2a')},
candy(v,d,t){for(let i=0;i<60;i++){const q=min(1,v*.9-R(i)*.4);if(q<0)continue;const x=200+(R(i+3)-.4)*900*q,y=min(600+R(i+8)*95,250-240*q+720*q*q+R(i+6)*60);rr(x-9,y-6,18,12,5,FIN[i%4]);poly([[x-9,y],[x-18,y-7],[x-18,y+7]],FIN[i%4]);poly([[x+9,y],[x+18,y-7],[x+18,y+7]],FIN[i%4])}},
peek(v,d,t){if(v<999&&ev('word')<0){const k=ez(seg(v,0,.5));rect(0,-40,W,H+80,'#0a0612');at(480,330,k||.01,()=>{g.save();g.beginPath();g.arc(-170,0,250,0,P*2);g.closePath();g.moveTo(420,0);g.arc(170,0,250,0,P*2);g.clip();at(-480,-330,1,()=>{sky(...SKY.day);city(0,520,'#a8bccc',150,80,180,t,'#fff',80)});rect(-480,110,W,300,'#a86a5a');rect(-480,100,W,14,'#c98a7a');at(-130,190,1,()=>{line([[0,0],[0,-150]],5,'#fff');poly([[-70,-140],[70,-140],[0,-185]],'#ff5fc0')});kid('S',20,200,.95,t,{...boogie(t,1),bob:-abs(sin(t*P*2))*9,kick:sin(t*P*2)*.3});cat(140,200-abs(sin(t*P*2))*14,1.1,t,{});g.restore()})}},
bigshadow(v,d,t){const n=170;for(let i=0;i<n;i++){const q=v*.09+i/n,k=mod(q,1);g.globalAlpha=.5*min(1,v);ell(200+k*640+sin(v+i)*24,360-sin(k*P)*150+sin(i*2+v*2)*28,15,8,'#1a0f2a')}g.globalAlpha=1},
lightsout(v,d,t){if(ev('lightson')>=0)return;const k=min(1,v*4);g.globalAlpha=.93*k;rect(-40,-40,W+80,H+80,'#04040c');g.globalAlpha=1;for(const a of SCN.all){const p=place(a,t,SCN),h=a.n==='SALEM'?68:a.n==='MAPLE'?296:a.n==='BEAU'?110:196;if(mod(t+a.x,3)>.15)for(const e of[-1,1]){ell(p.x+e*11*a.s,a.y-h*a.s,7,9,a.n==='SHADOW'?'#d0a6ff':a.n==='SALEM'?'#f2d64b':'#fff');if(a.n!=='SHADOW')circ(p.x+e*11*a.s,a.y-h*a.s,3,'#111')}}if(EP===24)for(const e of[-1,1])poly([[92+e*20,430],[92+e*5,442],[92+e*17,448]],'#d0a6ff')},
lightson(v,d,t){if(v<.5){g.globalAlpha=1-v*2;rect(-40,-40,W+80,H+80,'#fff');g.globalAlpha=1}if(EP===24&&v<2)kid('S',lp(90,-200,ez(v/1.4)),600,.8,t,{walk:t*14,look:-.8})},
bootcat(v,d,t){if(v<999){const k=ez(seg(v,0,.6));at(480,230,k||.01,()=>{circ(0,0,190,'#5a3416');circ(0,0,176,'#2a1a10');kitten(0,52,2.9,t);for(const[x,s]of[[-110,.8],[-62,.9],[66,.9],[114,.8],[0,.7]])kitten(x,110-(x===0?-16:0),s,t+x)})}},
munch(v,d,t){},tongue(v,d){},
holdbreath(v,d,t){if(v<d){ell(338,560,24+sin(v/d*P)*14,20+sin(v/d*P)*14,'#e6dccb');text(['1...','2...','3...','4...'][min(3,floor(v))],330,330,70,'#ffd34d')}},
oneleg(v,d,t){if(v<d)text('WOBBLE...',420,330,60,'#ffd34d')},
flamingo(v,d,t){if(v<2.6)glow(905,440,130,'#ffd34d',.6)},
tunnel(v,d,t){if(v<d){const k=min(seg(v,0,.6),1-seg(v,d-.6,d));g.globalAlpha=k;rect(-40,-40,W+80,H+80,'#07060e');g.globalAlpha=k;for(const a of SCN.all)for(const e of[-1,1]){ell(place(a,t,SCN).x+e*10,a.y-196*a.s,7,9,'#fff');circ(place(a,t,SCN).x+e*10,a.y-196*a.s,3,'#111')}for(let i=0;i<5;i++)circ(mod(i*240-t*500,1200)-100,200,10,'#ffd34d');g.globalAlpha=1}},
splashfall(v,d,t){burst(560,520,v-.4>0?v-.4:9,40,['#dff6ff','#9fdcf0']);if(v>1.2&&v<3)goldfish(560,470-sin(seg(v,1.2,2.4)*P)*130,1.2,'#ff8a3d',t)},
hug2(v,d,t){for(let i=0;i<6;i++)text('♥',360+i*26+sin(t*2+i)*10,380-mod(t*50+i*40,180),40,'#ff5f8a')},
march(v,d,t){for(const a of SCN.all)if(KID(a.n)||a.n==='TIMBER'){const x=a.x+30*a.s,y=a.y-90*a.s,b=sin(t*2+a.x)*40;g.globalAlpha=.16;poly([[x,y],[x+340,y-90+b],[x+340,y+40+b]],'#fff3b0');g.globalAlpha=1;rr(x-6,y-6,26,12,4,'#333')}},

bighug(v,d,t){if(v<d){const w=sin(v*3)*.05;at(410,642,1,()=>{kid('C',-26,0,1,t,{armR:1.5,foreR:2,look:.6,up:1});kid('S',30,0,1,t,{armL:1.5,foreL:2,look:-.6,up:1})},w);for(let i=0;i<14;i++)text('♥',240+R(i)*340,520-mod(t*70+i*50,360),30+R(i+2)*30,i%2?'#ff5f8a':'#ffd34d');g.globalAlpha=1}},
cactusnote(v,d,t){const k=ez(seg(v,0,1));glow(lp(850,480,k),lp(540,235,k),240*k,'#ffd34d',.6);at(lp(850,480,k),lp(540,235,k),lp(.3,1.2,k),()=>SHOW.note(t),sin(t*2)*.03)},
rewind(v,d,t){if(v<d){g.globalAlpha=.55;rect(-40,-40,W+80,H+80,'#1a1a3a');g.globalAlpha=1;for(let i=0;i<9;i++){const y=mod(i*97-t*600,H);rect(-40,y,W+80,8+R(i+floor(t*12))*30,'#ffffff33')}text('◄◄ REWIND',480,300,110,'#fff');text('SP  -10 DAYS',480,390,50,'#7dff8a')}},
sparkle(v,d,t){if(v<d)for(let i=0;i<12;i++)text('★',300+cos(i+t*2)*(90+i*6),460+sin(i*2+t*2)*110,34,FIN[i%4])},
bootwave(){},
kittens(v,d,t){for(let i=0;i<5;i++)kitten(490+i*62+sin(t*3+i)*8,650-abs(sin(t*5+i))*14,.85,t+i)},
tacocontest(v,d,t){const n=min(22,floor(v*2.7));for(let i=0;i<22-n;i++)at(640+(i%6)*46,548-floor(i/6)*24,.26,()=>SHOW.taco());rr(300,190,360,80,14,'#15151c');text('TIMBER: '+n,480,232,68,'#7dff8a')},
feedfish(v,d,t){for(let i=0;i<14;i++){const q=mod(t*.8+R(i),1);circ(300+R(i+2)*120,lp(520,560,q)-sin(q*P)*70,4,'#e0b04a')}for(let i=0;i<3;i++)goldfish(320+i*60,512-abs(sin(t*3+i))*40,.9,'#ff8a3d',t)},
bibifly(v,d,t){if(v>1)for(let i=0;i<10;i++)text('★',640+cos(i+t)*120,300+sin(i*2+t)*100,30,FIN[i%4])},
poke(v,d,t){if(v<d)line([[600,520],[lp(560,330,ez(seg(v,0,1))),540]],16,'#1f7fa8')},
salemmap(v,d,t){const k=pop(v,99,.4);at(600,300,k,()=>{paper(300,210,'#1b2a6b');circ(40,0,62,'#f4efd8');for(const[x,y,r]of[[20,-20,12],[60,14,16],[34,30,8]])circ(x,y,r,'#d9d2b4');line([[-120,70],[-60,20],[-20,-10]],4,'#ffd34d');text('MEOW HERE',-60,-72,28,'#ffd34d')},-.05)},
timberboat(v,d,t){const k=ez(seg(v,0,1));at(150,540,1,()=>{timber(0,-6+(1-k)*200,.62,t,{wave:1});poly([[-130,-50],[130,-50],[106,10],[-106,10]],'#c2263c');rect(-126,-50,252,8,'#ffd34d')})}});
