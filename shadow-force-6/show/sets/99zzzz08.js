// Episode 8: the Other Six in stolen bright colors that run off at sunset, no shadow under them, the tower of window lanterns, the Let-Down Hollows at their dark windows, the six broken half swords, and what gets up behind the hills.
module.exports=(reg,K,Q,ACT)=>{const X=K.X,{W:WW,H:HH,sin,cos,PI,min,max,abs,lerp,clamp,ease,back,mix,al,lit,drk,lin,rad,box,poly,oval,pen,fill,at,clip,glow,text,R}=K,INK='#1d1322',COL=X.COL,FX=reg.FX,I=reg.INS,D=X.dress,T=()=>K.env?.T||0,num=e=>e.a.map(Number);
const SIX=['MATEO','ZOE','MALIK','NAOMI','ELI','ROWAN'],hero=n=>n==='ROWAN'?'GREEN':n,isE=k=>/^E_/.test(k);
const bg=(a,b)=>{K.g.fillStyle=lin(0,0,0,HH,a,b);K.g.fillRect(0,0,WW,HH)};
// ── +bright: the Other Six in the colors of the heroes · +melt: the color runs off like paint in the rain (2.6 s), and they're black again
for(const n of SIX){const k='E_'+n,d0=D[k];D[k]=o=>o._bright?X.arm(o,hero(n)):d0(o)}
const p0=X.person;X.person=(g,o,env,p)=>{
 if(isE(o.who)&&o.fl('bright')){const has=o.a.flag.some(q=>q.k==='melt'&&q.t<=env.T),u=has?X.ramp1(o,'melt',2.6):0;
  if(u<.001){o._bright=1;return p0(g,o,env,p)}
  if(u<.999){const k=o.s/.42,top=o.y-(o.up||0)-310*k,y=lerp(top,o.y+30,u),c=COL[o.who],w=230*k,P=[];for(let i=0;i<=16;i++)P.push([o.x-w+i*w/8,y+(R(i*3+o.who.length)-.3)*60*k*sin(u*PI)]);const edge=P.map(q=>q.join(' '));
   const part=(d,b)=>{g.save();g.beginPath();g.clip(new K.Path2D(d));const q={...o,_bright:b};p0(g,q,env,p);g.restore()};
   part(`M${o.x-w} ${y-2200}H${o.x+w}L${[...edge].reverse().join('L')}Z`,0);part(`M${edge.join('L')}L${o.x+w} ${o.y+300}H${o.x-w}Z`,1);
   oval(o.x,o.y+6,80*k*u+20,15*k*u+4,al(c,.85),0,3,INK);
   for(let i=0;i<9;i++){const v=(T()*1.3+R(i))%1,x=o.x+(R(i+5)-.5)*110*k,Y=lerp(y,o.y,v*v);fill(`M${x} ${Y-15}C${x+9} ${Y-2} ${x+9} ${Y+9} ${x} ${Y+9}C${x-9} ${Y+9} ${x-9} ${Y-2} ${x} ${Y-15}Z`,c,2.5,INK)}return}
  const v=min(1,(X.since(o,'melt')-2.6)/2.5);oval(o.x,o.y+6,100*(1-v*.5),19*(1-v*.5),al(COL[o.who],.85*(1-v)))}
 if(o.fl('inwin'))return inwin(g,o,env,p);
 p0(g,o,env,p)};
const c0=X.cast;X.cast=(g,o,env)=>isE(o.who)?0:c0(g,o,env);
const pre0=X.pre;X.pre=(St,env)=>{pre0&&pre0(St,env);for(const o of Object.values(St))if(isE(o.who)||o.fl('inwin'))o.noShadow=1};
// ── A WINDOW LANTERN of Lantern Falls: y = its bottom. u = how bright
const LC=['#c8483e','#3f7fb8','#d8922e','#4f9a5a','#8a5ab8','#c86a98','#5a8a96','#b8623a'];
X.wlan=(x,y,s=1,u=1,i=0)=>at(x,y,()=>{const c=LC[i%8],f=u*(.86+.14*sin(T()*9+i*2.3));if(u>.02&&!K.tone)glow(0,-52,150,'#ffb84a',.55*f);pen('M-22-112C-26-152 26-152 22-112',INK,9);pen('M-22-112C-26-152 26-152 22-112','#8a7a72',4);
 fill('M-34-22L-27-88H27L34-22Z',u>.02?mix('#2c3050','#ffe39a',f):'#272b46',5,INK);if(u>.02)at(0,-26,()=>{fill('M0-46C16-26 17-8 0-4C-17-8-16-26 0-46Z','#ff9a2e');fill('M0-30C8-18 8-8 0-5C-8-8-8-18 0-30Z','#fff3b0')},.8+.2*f);else{box(-5,-36,10,14,'#d8ccb8',2);pen('M0-36v-7','#3a2a2c',3)}
 pen('M0-88V-22',al(c,.9),5);pen('M-28-54H28',al(c,.9),5);fill('M-42-86C-36-98-16-100 0-120C16-100 36-98 42-86Z',c,5,INK);pen('M-26-91C-16-94-6-102 0-108',lit(c,.4),4);box(-40,-24,80,22,c,6,5,INK);pen('M-32-17H30',lit(c,.35),4)},s);
// ── THE TOWER OF LANTERNS. % tower on x y s   ! lit 1 | 0 (blown out from the bottom to the top, 2.4 s)
const tower=(g,e,x,y,s=1)=>{const on=+e.v('tlit',1),q=e.since('tlit'),N=9,left=+e.v('tleft',1);at(x,y,()=>{let k=0;if(on)glow(0,-430,900,'#ffae45',.5);oval(0,6,420,34,al('#0a0618',.4));
 for(let r=0;r<N;r++){const n=N-r,Y=-r*104;if(r)box(-n*43-34,Y-6,n*86+68,13,'#8a5f3e',4,4.5,INK);for(let i=0;i<n;i++,k++){if(R(k+40)>left)continue;const u=on?1:1-clamp((q-r*.26-R(k)*.14)/.22);X.wlan((i-(n-1)/2)*86+(R(k)-.5)*9,Y,.9,u,Math.floor(R(k+11)*8));if(!on&&u<=0&&q-r*.26<2.6){const v=(q-r*.26)/2.6;oval((i-(n-1)/2)*86+sin(v*7+k)*12,Y-120-v*130,8+v*16,8+v*16,al('#aab4d8',.35*(1-v)))}}}
 },s)};
FX.tower={back(g,e){const[x,y,s]=num(e);tower(g,e,x,y,s||1)}};
// the cart they're stacked on
FX.lcart={mid(g,e){const[x,y,n=14]=num(e);at(x,y,()=>{oval(0,8,190,18,al('#0a0618',.35));let k=0;for(let r=0;r<4;r++){const m=5-r;for(let i=0;i<m&&k<n;i++,k++)X.wlan((i-(m-1)/2)*66,-96-r*84,.72,1,k*3+1)}box(-176,-100,352,46,'#9a5a3c',8,6,INK);for(let i=1;i<5;i++)pen(`M${-176+i*70}-98v42`,'#6a3a2a',4);pen('M176-88L262-150',INK,15);pen('M176-88L262-150','#b8774e',8);for(const q of[-110,110]){oval(q,-34,42,42,'#5a3426',0,6,INK);oval(q,-34,28,28,'#b8774e',0,4,INK);for(let i=0;i<4;i++)pen(`M${q+cos(i*PI/4)*28} ${-34+sin(i*PI/4)*28}L${q-cos(i*PI/4)*28} ${-34-sin(i*PI/4)*28}`,'#5a3426',4);oval(q,-34,8,8,'#ffd76a',0,3,INK)}},1)}};
// carried
reg.FX.wlanh={item:()=>X.upright(()=>X.wlan(0,262,1.8,K.env.o.fl('lout')?0:1,K.env.o.fl('blue')?1:(K.env.o.who.length*3+4)%8))};
// a cold breath from six mouths. % blow 1.6 x y
FX.blow={front(g,e){const[x,y]=num(e),u=min(1,e.k*3,(e.d-e.k)*3);g.save();g.globalAlpha=u*.7;for(const o of Object.values(e.St)){if(!isE(o.who)&&!/^(ASHER|SLOANE|KNOX|VERA|SILAS|THORNE)$/.test(o.who))continue;const[hx,hy]=Q.headAt(o);for(let i=0;i<7;i++){const v=(e.T*1.5+i/7+R(i))%1,a=lerp(hx,x,v),b=lerp(hy+14,y-(i-3)*60,v)+sin(v*9+i)*12;pen(`M${a} ${b}q${(x-hx)*.06} ${-10+i*3} ${(x-hx)*.13} 0`,al('#d8e6ff',.8*(1-v*.6)),5)}}g.restore()}};
// ── AT THE WINDOW: a house at night. The one with +inwin stands inside, behind the glass.  ! wl 0 none | 1 dark | 2 lit
const WN={x:230,y:-430,w:390,h:420},G=(t,k,r,s)=>({tint:t,key:k,rim:r,shade:s});
const inwin=(g,o,env,p)=>{const{x,y,w,h}=WN;g.save();g.beginPath();g.rect(x-w/2,y-h/2,w,h);g.clip();p0(g,o,env,p);const l=+env.v('wl',0)===2?ease(env.since('wl'),0,1.4):0;if(!l){g.fillStyle=al('#0c1236',.3);g.fillRect(x-w/2,y-h/2,w,h)}else glow(x-90,y+150,420,'#ffb84a',.5*l);fill(`M${x-w/2+20} ${y-h/2}H${x-20}L${x-w/2+20} ${y+30}Z`,al('#a8bcff',.16));g.restore();pen(`M${x} ${y-h/2}V${y+h/2}M${x-w/2} ${y-50}H${x+w/2}`,INK,20);pen(`M${x} ${y-h/2}V${y+h/2}M${x-w/2} ${y-50}H${x+w/2}`,'#e8dcc8',11)};
reg.SETS.hwin={bounds:[-1100,-1100,1100,330],res:1,lights:{night:G([0,'#1c2a5c',.24],[1,'#b8c8ff',.16],[1,'#b4c6ff',.8],.2)},wide:[40,-350,.86],
 still(g){const{x,y,w,h}=WN;box(-1100,-1100,2200,1090,'#3f5578');for(let i=0;i<22;i++){const Y=-1080+i*50;pen(`M-1100 ${Y}H1100`,'#2c3c5c',5);pen(`M-1100 ${Y+6}H1100`,al('#6a84ac',.45),3)}g.fillStyle=lin(0,-20,0,330,'#4a5478','#262a48');g.fillRect(-1100,-20,2200,350);box(-1100,-46,2200,34,'#59688c',0,6,INK);for(let i=0;i<9;i++)pen(`M${-1100+i*270}-12L${-1240+i*310} 330`,'#333a5c',5);pen('M-1100 110H1100','#333a5c',5);
  box(x-w/2-34,y-h/2-34,w+68,h+68,'#e8dcc8',8,8,INK);box(x-w/2,y-h/2,w,h,'#0c1028',3,6,INK);g.fillStyle=rad(x+60,y,300,'#1c2450','#0a0e24');g.fillRect(x-w/2+3,y-h/2+3,w-6,h-6);box(x+60,y-130,90,120,'#232b58',4,4,'#0a0c20');box(x-170,y+60,120,150,'#1a2148',4,4,'#0a0c20');
  for(const q of[-1,1]){box(x+q*(w/2+92)-46,y-h/2-20,92,h+40,'#8a4a52',5,7,INK);for(let i=0;i<9;i++)pen(`M${x+q*(w/2+92)-34} ${y-h/2+12+i*48}h68`,'#6a343e',6)}fill(`M${x-w/2-60} ${y-h/2-34}H${x+w/2+60}L${x+w/2+20} ${y-h/2-80}H${x-w/2-20}Z`,'#59688c',7,INK);
  for(let i=0;i<7;i++){const X0=-1000+i*120;oval(X0,-50-R(i)*30,90,70,i%2?'#1f3a44':'#264852',0,5,INK)}
  box(-560,-700,250,660,'#7a3e36',8,8,INK);for(const v of[-650,-360])box(-525,v,180,240,null,5,5,'#552822');oval(-345,-350,13,13,'#ffd76a',0,5,INK);box(-610,-40,350,40,'#6a7494',5,6,INK);oval(-435,-760,20,20,'#333',0,5,INK);pen('M-300-420h44v60h-44z','#c8a06a',6)},
 live(g,e){const{x,y,w,h}=WN;const l=+e.v('wl',0);if(l===2)glow(x-90,y+h/2-50,520*ease(e.since('wl'),0,1.4),'#ffb84a',.5)},
 front(g,e){const{x,y,w,h}=WN},};
// the sill and its lantern stand between the glass and the street
FX.sill={mid(g,e){const{x,y,w,h}=WN,l=+e.v('wl',0);box(x-w/2-60,y+h/2+12,w+120,34,'#e8dcc8',6,7,INK);if(l)X.wlan(x-100,y+h/2+14,1,l===2?ease(e.since('wl'),0,.7):0,1)}};
// the street with every window lit, for the end:  a row of small windows far away
FX.match={front(g,e){const[x,y]=num(e);pen(`M${x} ${y}l-30 26`,INK,9);pen(`M${x} ${y}l-30 26`,'#e8c890',5);glow(x,y-12,90,'#ffb84a',.9);at(x,y,()=>fill('M0-34C12-18 12-4 0 0C-12-4-12-18 0-34Z','#ff9a2e',3,INK))}};
// ── THE HALF SWORDS: black, broken in the middle
const JAG='M-400-236L-60-236L-24-276L2-226L22-288L44-240L74-262L400-236V300H-400Z';
X.hsword=n=>{const k=hero(n),c=n==='ELI'?'#dcd6ff':COL[k];clip(JAG,()=>{const T0=K.tone;if(!T0)K.setTone(X.etone(n));X.sword(n);if(!T0)K.setTone(null);if(!K.tone)pen('M0-46C-6-130-14-190-8-240',al(c,.55),4);pen(X.blade,mix(c,'#1a1226',.45),4)});if(!K.tone){pen('M-27-262L2-226L22-288L48-238',INK,10);X.eedge('M-27-262L2-226L22-288L48-238',c,4);for(let i=0;i<4;i++){const v=(T()*.5+i/4)%1;poly?.([[10+sin(i*9)*30,-290-v*120],[20+sin(i*9)*30,-300-v*120],[14+sin(i*9)*30,-278-v*120]],al(c,.8*(1-v)))}}};
for(const n of SIX){const d1=D['E_'+n];D['E_'+n]=o=>{d1(o);if(o.fl&&o.fl('half'))o.rItem={draw:()=>X.upright(()=>at(0,0,()=>X.hsword(n),.9,.2)),behind:0}}}
// Lord Hollow's half of the page: six broken swords, drawn in black.  #hpage · #hpage pull (they come out) · #clack (they jerk together)
I.hpage=(g,e)=>{const q=e.it,pull=e.a[0]==='pull'?ease(q,.3,1.8):0;bg('#1c1538','#0a0718');glow(480,360,620,'#5a4ac8',.35);at(480,360,()=>{const P='M-330-300L330-292L338 286L-318 300L-334 232L-304 190L-340 130L-310 76L-344 20L-312-40L-342-96L-308-150L-338-210L-312-252Z';fill(P,'#b8a482',8,INK);clip(P,()=>{g.fillStyle=rad(40,0,460,al('#e8d8b0',.5),al('#3a2440',.65));g.fillRect(-400,-320,800,640);for(let i=0;i<30;i++)pen(`M${-300+R(i)*560} ${-280+R(i+9)*560}q20 ${R(i)*14-7} 50 0`,al('#6a5238',.25),3)});
  SIX.forEach((n,i)=>{const x=-250+i*102,w=sin(e.T*40+i)*2*(pull>0&&pull<.9);if(pull<1)at(x+w,150,()=>{K.g.globalAlpha=1-pull*.7;clip(JAG,()=>{K.setTone(c=>'#1a1020');X.sword(n);K.setTone(null)});pen('M-27-262L2-226L22-288L48-238','#1a1020',8);K.g.globalAlpha=1},.78);if(pull>0)at(x+w,150-pull*90,()=>X.hsword(n),.78+.12*pull)})},1,-.03)};
I.clack=(g,e)=>{const q=e.it;bg('#241a4a','#08050f');const sh=q>1.5&&q<2?sin(q*90)*9:0;g.save();g.translate(sh,0);SIX.forEach((n,i)=>{const t0=.3+i*.2,u=back(clamp((q-t0)/.28)),a1=i*PI/3+.35,r=lerp(560,62,u);at(480+cos(a1-PI/2)*r,370+sin(a1-PI/2)*r,()=>X.hsword(n),.86,lerp(a1+1.4,a1,u));if(q>t0+.2&&q<t0+.45)glow(480,370,420,'#fff',.5)});if(q>1.5){glow(480,370,300,'#8a6aff',.6+.2*sin(q*9));oval(480,370,54,54,'#05030c',0,7,'#cfc4ff')}g.restore()};
// ── BEHIND THE HILLS. Something gets up. We thought it was a mountain.
I.mount=(g,e)=>{const q=e.it,u=ease(q,.8,4.4),sh=sin(q*31)*3*(u>0&&u<1);bg('#151a48','#5a4a8c');for(let i=0;i<110;i++)oval(R(i)*960,R(i+60)*480,1+R(i+3)*1.8,1+R(i+3)*1.8,al('#e8ecff',.5+.4*sin(e.T*2+i)));oval(800,120,46,46,'#f4efd8');glow(800,120,170,'#f4efd8',.35);
 for(let i=0;i<3;i++)fill(`M${-60+i*360} 560L${120+i*360} ${300+i%2*50}L${330+i*360} 560Z`,'#2c2c62',5,'#1a1a44');
 at(470+sh,lerp(330,0,u),()=>{const P='M-430 640C-420 470-400 400-330 372L-300 318L-262 352C-210 320-170 318-130 322L-150 268L-126 232L-118 176L-84 190L-66 128L-30 150L2 84L34 138L58 120L84 176L122 196L128 246L154 276L138 322C190 316 240 326 276 360L324 300L344 380C400 420 420 500 430 640Z';glow(0,300,620,'#6a5ae8',.3*u);fill(P,'#14122e',8,'#3c3a78');clip(P,()=>{for(const[a,b]of[[-360,420],[-250,390],[-180,450],[240,430],[330,450],[20,400],[-60,470],[130,480]])fill(`M${a-18} ${b}L${a} ${b-60}L${a+18} ${b}Z`,'#24244c');pen('M-130 322Q0 380 138 322','#26244e',7);pen('M-250 360L-210 640M260 372L216 640','#26244e',6)});
  const o=ease(q,3.6,4.6);if(o>0)for(const s of[-1,1]){fill(`M${s*14+4} ${262}L${s*72+4} ${240}L${s*64+4} ${240+22*o}Z`,'#d8ceff');glow(s*44+4,250,90,'#a88aff',.9*o)}
  for(let i=0;i<26;i++){const v=(q*.6+R(i))%1;if(u>.05&&u<1)oval(-380+R(i+4)*760,360+R(i+8)*100+v*220,4+R(i)*7,4+R(i)*7,'#2c2a58')}});
 fill('M-20 560C140 480 300 500 470 540S820 480 980 540V730H-20Z','#1f2350',6,'#12143a');for(let i=0;i<46;i++){const x=40+R(i)*880,y=590+R(i+20)*100,w=20+R(i+2)*14;fill(`M${x-w} ${y}V${y-20}L${x} ${y-42}L${x+w} ${y-20}V${y}Z`,'#171a40',3,INK);box(x-6,y-18,12,12,'#ffcf6a');glow(x,y-12,30,'#ffb84a',.6)}};
// ── THE CUCKOO with frost around his beak
I.cuckfrost=(g,e)=>{const q=e.it,u=ease(q,.5,1.3);bg('#8a3040','#54203a');for(let i=0;i<8;i++)box(i*136-20,-10,118,300,'#5a3052',10,6,INK);X.timek(420,1560,1.05,{day:1,peek:1,ctalk:q<.55,cscared:q>.5});const bx=420+1.05*(56+100*1.05),by=1560+1.05*(-1182-46*1.05);if(u>0){glow(bx,by,130*u,'#bfe4ff',.5);for(let i=0;i<14;i++){const a=i*PI/7,r=(20+R(i)*11)*u;at(bx+cos(a)*15*u,by+sin(a)*26*u,()=>fill(`M-9 0L0 ${-r}L9 0L0 12Z`,i%2?'#e8f8ff':'#b4dcff',3.5,'#4a6a9c'),1,a+PI/2)}oval(bx,by,12*u,25*u,null,0,10,'#dff4ff');for(let i=0;i<12;i++){const v=(q*.4+R(i))%1;oval(bx+(R(i+2)-.5)*220,by-80+v*220,4,4,al('#fff',1-v))}}};
};
