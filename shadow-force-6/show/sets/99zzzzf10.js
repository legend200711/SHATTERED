// Episode 10, "Midnight": the Torn (soldiers out of folded black paper, 8 to 10 at a time), the Midnight Sword, the Midnight Giant, the stone bridge in the rain, the old train station.
module.exports=(reg,K,Q,ACT)=>{const X=K.X,{W:WW,H:HH,sin,cos,PI,min,max,abs,lerp,clamp,ease,mix,al,lit,drk,lin,rad,box,oval,pen,fill,at,clip,glow,text,R}=K,INK='#08060d',FX=reg.FX,I=reg.INS,D=X.dress,L=Q.A.LOOK,H=Q.A.HAIR,T=()=>K.env?.T||0,num=e=>e.a.map(Number),LN=X.LN9,gl=X.gline;
// ── THE TORN. Nobody is in there: folded paper, white where it was ripped
const P0='#0c0a12',P1='#15121d',P2='#241f31',P3='#060509',W='#e9e4f4';
const rip=(x0,y0,x1,y1,n,a,k)=>{let d='';for(let i=1;i<=n;i++){const u=i/n,j=(i%2?1:-1)*a*(.5+R(i*7+k)*.9);const nx=-(y1-y0),ny=x1-x0,l=Math.hypot(nx,ny)||1;d+=`L${lerp(x0,x1,u)+(i<n?nx/l*j:0)} ${lerp(y0,y1,u)+(i<n?ny/l*j:0)}`}return d};
const edge=(x0,y0,x1,y1,n,a,k)=>{const d=`M${x0} ${y0}`+rip(x0,y0,x1,y1,n,a,k);pen(d,'#8d86a3',8);pen(d,W,4.5)};
const facet=(pts,c)=>fill('M'+pts.map(p=>p.join(' ')).join('L')+'Z',c,2.6,INK);
const torn=i=>o=>{const k=i*13,big=i>=8;o.wear='sweater';o.collar=0;o.helm=1;o.hairBack=null;o.topc={c:P0,d:P3,e:P1};o.sleeve=P0;o.cuff=P0;o.pants=P0;o.shoe=P1;o.neck=P3;o.glove={skin:P1,shade:P3};o.noShadow=0;
 o.hat=()=>{const c=i%3; // a folded mask; each one is creased a little differently
  facet([[-60,-36],[-84,-96],[-30,-78]],P1);facet([[60,-36],[c===1?104:78,c===1?-128:-88],[26,-80]],P2);
  facet([[-72,-30],[-30,-86],[6,-106],[2,10],[-14,108],[-58,48]],P1);facet([[6,-106],[44,-82],[74,-26],[56,52],[-14,108],[2,10]],P2);
  facet([[2,10],[-72,-30],[-58,48],[-14,108]],P0);facet([[6,-106],[44,-82],[2,10]],'#322b44');
  const e=`M-58-6L-16 8L-8-1L14 8L58-12L50 8L16 24L2 15L-16 25L-50 12Z`;X.untone(()=>{glow(0,8,120,'#a98aff',.6);fill(e,'#f6f2ff',2.4,'#8d86a3')});
  edge(44,-82,74,-26,5,7,k);edge(-58,48,-14,108,5,7,k+3)};
 o.chest=()=>{facet([[-116,18],[-30,-24],[8,60],[-12,330],[-98,318]],P1);facet([[116,18],[30,-24],[8,60],[-12,330],[104,316]],P0);facet([[-30,-24],[30,-24],[8,60]],P3);facet([[8,60],[116,18],[70,160]],P2);facet([[8,60],[-12,330],[-64,190]],P0);
  facet([[-70,-6],[-206,-44],[-186,62],[-112,76]],P2);facet([[70,-6],[214,-30],[176,70],[112,76]],P1);edge(-206,-44,-186,62,5,9,k+5);edge(214,-30,176,70,5,9,k+8);
  facet([[-104,296],[104,292],[112,372],[40,350],[10,396],[-40,348],[-104,378]],P1);edge(112,372,40,350,5,7,k);edge(40,350,10,396,4,7,k+1);edge(10,396,-40,348,4,7,k+2);edge(-40,348,-104,378,5,7,k+4);
  if(big){facet([[-60,-10],[-240,-120],[-196,-20]],P1);facet([[60,-10],[246,-112],[196,-16]],P2)}};
 o.armFx=(a,j,e)=>{const dx=e[0]-j[0],dy=e[1]-j[1],l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,q=(u,v)=>[j[0]+dx*u+nx*v,j[1]+dy*u+ny*v];facet([q(-.12,-34),q(.05,40),q(.92,22),q(.92,-26)],P1);facet([q(-.12,-34),q(.4,2),q(.92,-26)],P2);const s=q(.1,40),t=q(.9,58);facet([q(.05,38),t,q(.92,22)],P2);edge(s[0],s[1],t[0],t[1],6,7,k)};
 o.legFx=(h,kn,e)=>{const dx=e[0]-kn[0],dy=e[1]-kn[1],q=(u,v)=>[kn[0]+dx*u+v,kn[1]+dy*u];facet([q(-.2,-46),q(-.1,48),q(.94,32),q(.94,-34)],P1);facet([q(-.2,-46),q(.35,4),q(.94,-34)],P2);edge(...q(.94,-34),...q(.94,34),5,7,k)};
 if(o.fl&&o.fl('blade'))o.rItem={draw:()=>X.upright(()=>X.pblade(),.25),behind:0}};
X.pblade=()=>{facet([[-16,24],[-30,-120],[8,-300],[10,24]],P2);facet([[10,24],[8,-300],[34,-110],[18,24]],P1);edge(-16,24,-30,-120,6,7,1);edge(-30,-120,8,-300,7,7,2);facet([[-34,20],[36,16],[28,42],[-26,44]],P0)};
X.TORN=[];for(let i=0;i<10;i++){const n='TORN'+i;X.TORN.push(n);L[n]={...L.MATEO,w:i>=8?1.25:.94+.06*(i%3),like:0};H[n]=H.MATEO;Q.SCALE[n]=i>=8?.5:.4+.012*(i%4);D[n]=torn(i)}
// how one comes: a scrap falls, lands, and unfolds.   +unfold    and how it goes: into scraps.  +scraps
const p0=X.person;X.person=(g,o,env,p)=>{if(!/^TORN/.test(o.who)||!p0)return p0&&p0(g,o,env,p);const u=o.fl('unfold')?X.ramp1(o,'unfold',.7):1,v=o.fl('scraps')?X.ramp1(o,'scraps',.9):0;if(v>=1)return;
  if(u<1){g.save();g.translate(o.x,o.y);const a=u<.5?u*2:1,b=u<.5?.08:lerp(.08,1,ease(u,.5,1));g.transform(a*(u<.5?1:1),0,(1-u)*.5,b,0,0);g.translate(-o.x,-o.y);p0(g,o,env,p);g.restore();return}
  if(v>0){g.save();g.globalAlpha=1-v;p0(g,o,env,p);g.restore();for(let i=0;i<22;i++){const a=R(i)*6.3,r=v*(120+R(i+3)*260),x=o.x+cos(a)*r,y=o.y-250+sin(a)*r*.8+v*v*260;at(x,y,()=>{facet([[-15,-9],[4,-16],[16,2],[-3,13]],i%2?P1:P2);pen('M4-16L16 2',W,3.4)},(1-v*.4)*(.7+R(i+5)),v*9*(R(i)-.5))}return}
  p0(g,o,env,p)};
// scraps of black paper falling, like snow.  % pscraps d [n]
FX.pscraps={front(g,e){const n=+e.a[0]||26;for(let i=0;i<n;i++){const u=(e.T*(.1+R(i)*.08)+R(i+5))%1,x=R(i+9)*WW*1.1+sin(e.T*1.3+i)*40-40,y=u*(HH+80)-40;g.save();g.setTransform(WW/960*1,0,0,1,0,0);at(x,y,()=>{facet([[-9,-5],[3,-10],[10,2],[-2,8]],i%2?P1:P2);pen('M3-10L10 2',W,2)},.7+R(i+2)*.9,e.T*(R(i)-.5)*3+i);g.restore()}}};
// ── THE MIDNIGHT SWORD: nothing is missing anymore
X.midsword=()=>{const B='M-34 20C-60-120-70-300-44-440L-62-470L-30-500C-20-600 6-680 40-760C54-660 56-590 50-520L80-486L54-452C72-300 62-120 38 20Z';X.untone(()=>glow(0,-380,330,'#7a4aff',.16));fill(B,'#0d0a16',9,'#8a5cff');clip(B,()=>{fill('M4-800V40H90V-800Z','#1d182c');X.untone(()=>LN.forEach((c,i)=>gl(`M${-26+i*10} 20C${-50+i*19}-160 ${-46+i*17}-380 ${-16+i*7}-520Q${4+i*6}-640 38-750`,c,2.2)))});fill('M-112-4L-64 24L-18 8H22L68 24L116-4L86 48H-82Z','#221c34',7,INK);box(-19,44,40,128,'#16121f',8,6,INK);for(let i=0;i<4;i++)pen(`M-17 ${62+i*27}L19 ${74+i*27}`,'#4a4068',6);oval(1,184,26,26,'#221c34',0,7,INK);oval(1,22,27,27,'#05040a',0,6,'#b79aff')};
// ── THE MIDNIGHT GIANT: whole
L.MGIANT={...L.MATEO,w:1.42,like:0};H.MGIANT=H.MATEO;
const MID={c:'#14101f',d:'#07050d',h:'#201a31',ink:'#030208',
 face(){for(const q of[-1,1]){const w=`M${q*10} 12L${q*26}-8L${q*68}-30L${q*58} 6L${q*30} 22Z`;glow(q*38,0,84,'#a98aff',.75);fill(w,'#f3edff')}for(let i=0;i<5;i++){const x=(i-2)*34,h=[54,78,112,78,54][i];fill(`M${x-17} -92L${x+(i-2)*9} ${-92-h}L${x+17} -92Z`,'#201a31',5,'#8a5cff')}},
 chest(){for(const q of[-1,1])for(let i=0;i<3;i++)fill(`M${q*(96+i*36)} ${-14+i*8}L${q*(150+i*46)} ${-112+i*36}L${q*(146+i*34)} ${16+i*10}Z`,'#2a2340',5,'#030208');oval(0,160,54,54,'#030208',0,9,'#8a5cff');LN.forEach((c,i)=>{const a=i*PI/3+PI/6;gl(`M${cos(a)*58} ${160+sin(a)*58}Q${cos(a+.5)*100} ${160+sin(a+.5)*96} ${cos(a+.25)*142} ${160+sin(a+.25)*128}`,c,6)})},
 arm(a,j,e){gl(`M${a[0]} ${a[1]+56}L${lerp(a[0],j[0],.5)+18} ${lerp(a[1],j[1],.5)}L${j[0]} ${j[1]}L${e[0]} ${e[1]-20}`,'#8a5cff',5)},leg(h,k,e){gl(`M${h[0]} ${h[1]+80}L${k[0]} ${k[1]}L${e[0]} ${e[1]-10}`,'#8a5cff',5)}};
D.MGIANT=o=>X.gdress(o,MID);
// the seam, where the torn edge used to be: sewn shut in six colours
X.mseam=q=>{q.globalCompositeOperation='source-atop';const P=new K.Path2D(X.TL9);q.save();q.beginPath();q.rect(-600,-790,1200,1500);q.clip();q.lineWidth=16;q.strokeStyle='#3a2f5c';q.stroke(P);q.restore();for(let i=7;i<34;i++){const y=-1000+i*32,x=[54,4,70,24,50,-12,76][i%7]*.7+6;q.lineWidth=6;q.strokeStyle=LN[i%6];q.globalAlpha=.9;q.beginPath();q.moveTo(x-17,y-7);q.lineTo(x+17,y+7);q.stroke()}q.globalAlpha=1;q.globalCompositeOperation='source-over'};
// ── THE OLD STONE BRIDGE, at night, in the rain
const NL={night:{tint:[0,'#1c2460',.2],key:[1,'#d8e2ff',.24],rim:[1,'#dfe8ff',1],shade:.2},eve:{tint:[0,'#5a3a78',.16],key:[1,'#ffc08a',.24],rim:[1,'#ffd8a8',1],shade:.18}};
reg.SETS.bridge={bounds:[-1700,-1400,1700,484],res:1,lights:NL,wide:[0,-360,.72],still(g){g.fillStyle=lin(0,-1400,0,0,'#0b0d28','#1b2250','#34407a');g.fillRect(-1700,-1400,3400,1884);for(let i=0;i<9;i++)oval(-1500+i*380,-1120+R(i)*260,330,90,al('#2a3262',.6));for(let k=0;k<2;k++){let d='M-1700-120';for(let i=0;i<=17;i++)d+=`L${-1700+i*200} ${-150-k*-60-R(i+k*20)*150}`;fill(d+'V200H-1700Z',k?'#151a3c':'#1e254f',0)}
  for(let i=0;i<16;i++){const x=-420+i*62,h=50+R(i)*60;box(x,-110-h,54,h+40,k9(i),0,3,'#0c0e26');fill(`M${x-6} ${-110-h}l33-32l33 32Z`,'#171a40',3,'#0c0e26');box(x+14,-96-h+20,11,14,'#ffd98a');glow(x+20,-90-h+20,30,'#ffc060',.5)}
  // the two towers and the arches
  for(const q of[-1,1]){const x=q*1180;box(x-150,-900,300,960,'#4d5278',4,6,INK);for(let j=0;j<13;j++)for(let i=0;i<4;i++)box(x-146+i*76-(j%2)*30,-890+j*72,70,66,mix('#565c86','#434868',R(i*5+j*3)),6,2.4,al('#1a1c38',.8));for(let i=0;i<4;i++)box(x-166+i*88,-960,62,78,'#565c86',4,5,INK);fill(`M${x-54} -400V-520Q${x} -610 ${x+54} -520V-400Z`,'#14162e',5,INK)}
  box(-1700,-190,3400,210,'#50567e',0,6,INK);for(let j=0;j<2;j++)for(let i=0;i<32;i++)box(-1700+i*110-(j%2)*50,-182+j*96,104,90,mix('#5a6088','#464b70',R(i*3+j)),7,2.4,al('#1a1c38',.8));box(-1700,-222,3400,42,'#6a7098',6,5,INK);
  g.fillStyle=lin(0,10,0,484,'#4a5074','#23263f');g.fillRect(-1700,14,3400,470);for(let r=0;r<6;r++)for(let i=0;i<26;i++){const y=22+r*r*13+r*16,h=24+r*13,w=128+r*16;box(-1750+i*w-(r%2)*50,y,w-8,h,mix('#525880','#3b4064',R(i*7+r)),10,2.4,al('#171930',.8))}},
 live(g,e){for(const x of[-560,0,560]){pen(`M${x} -210V-560`,INK,20);pen(`M${x} -210V-560`,'#3a3f60',11);box(x-30,-640,60,84,'#ffdf98',10,6,INK);glow(x,-600,300,'#ffc870',.4+.04*sin(e.T*4+x));glow(x,120,360,'#ffc870',.14)}},front(g,e){}};
function k9(i){return['#232a56','#2a2f60','#20264e'][i%3]}
FX.rain10={front(g,e){const k=+(e.a[0]||1);g.save();g.setTransform(1,0,0,1,0,0);const sw=g.canvas.width/960;g.scale(sw,sw);for(let i=0;i<120*k;i++){const s=.6+R(i)*.8,u=(e.T*(1.5+s)+R(i+4))%1,x=R(i+8)*1080-60+u*-70,y=u*820-60;pen(`M${x} ${y}l${-7*s} ${44*s}`,al('#c4d4ff',.2+.3*s*.5),1.6+s)}g.restore()}};
// ── THE OLD TRAIN STATION
reg.SETS.station={bounds:[-1700,-1300,1700,484],res:1,lights:NL,wide:[0,-360,.72],still(g,n){const E=n==='eve';g.fillStyle=E?lin(0,-1300,0,-60,'#3a2a6a','#a04c7e','#f0a070'):lin(0,-1300,0,-60,'#0c0e2c','#1e2458','#3c4484');g.fillRect(-1700,-1300,3400,1784);let d='M-1700-90';for(let i=0;i<=17;i++)d+=`L${-1700+i*200} ${-90-R(i+3)*60}`;fill(d+'V200H-1700Z',E?'#4a2f62':'#1a2050',0);
  // the station house
  box(-900,-560,1000,600,E?'#8a5148':'#4c3a58',0,6,INK);for(let j=0;j<12;j++)for(let i=0;i<14;i++)if(R(i*5+j*11)>.5)box(-896+i*72-(j%2)*30,-552+j*50,64,42,al(E?'#a0645a':'#5a4666',.8),4,2,al('#2a1a2c',.5));fill('M-1010-540L-880-740H80L210-540Z',E?'#4a3350':'#2c2648',6,INK);for(let i=0;i<9;i++)pen(`M${-870+i*118} -734L${-980+i*145} -546`,al('#140e22',.6),5);
  for(const x of[-800,-560,-120]){box(x,-420,150,230,'#1a1830',6,6,INK);pen(`M${x+75} -420V-190M${x} -305H${x+150}`,INK,7);fill(`M${x+20} -400L${x+80} -330L${x+44} -250L${x+12} -290Z`,al('#8fa0d8',.3))}box(-340,-420,160,460,'#3a2634',6,6,INK);pen('M-340-190L-180-250M-340-250L-180-190','#7a5a44',20);
  box(-620,-690,440,96,'#e8dcc0',8,6,INK);text('LANTERN FALLS',-400,-628,46,'#3a2634',{f:'RU'});
  // the roof over the platform
  for(const x of[300,760,1220]){box(x-16,-560,32,600,'#3a3f52',0,5,INK);pen(`M${x-90} -560Q${x} -470 ${x} -430M${x+90} -560Q${x} -470 ${x} -430`,'#3a3f52',14)}fill('M170-600L230-680H1560L1620-600Z',E?'#5a3c54':'#33304c',6,INK);
  // platform, then the tracks
  box(-1700,30,3400,74,'#7c7488',0,6,INK);box(-1700,30,3400,22,'#d8b040',0,4,INK);g.fillStyle=lin(0,104,0,484,'#4a4450','#26222e');g.fillRect(-1700,104,3400,380);for(let i=0;i<320;i++)oval(-1700+R(i)*3400,120+R(i+50)*360,8+R(i+3)*10,6+R(i+4)*6,mix('#5c5664','#3a3540',R(i+8)),0,2,al('#1a1620',.6));for(const[y,s]of[[170,.8],[340,1.15]]){for(let i=0;i<32;i++)box(-1700+i*110,y-8*s,64*s,74*s,'#5a4034',4,4,INK);for(const k of[2,48]){pen(`M-1700 ${y+k*s}H1700`,INK,17*s);pen(`M-1700 ${y+k*s-2}H1700`,'#a4a9ba',8*s)}}},
 live(g,e){const a=.75+.25*(sin(e.T*17)>.2?1:.3)*(sin(e.T*2.3)>-.4?1:.4);at(530,-500,()=>{pen('M0-60V-20',INK,9);fill('M-54 6L-30-26H30L54 6Z','#3a3f52',5,INK);glow(0,10,330,'#ffe0a0',.5*a)});
  // the clock, stopped
  at(990,-490,()=>{box(-8,-80,16,40,'#3a3f52',0,4,INK);oval(0,0,54,54,'#e8dcc0',0,7,INK);pen('M0 0V-36M0 0L24 14',INK,7)})},front(g,e){}};
// six dark handles on the table, far away from each other.   #dark6
I.dark6=(g,e)=>{const q=e.it;g.fillStyle=lin(0,0,0,720,'#141230','#07060f');g.fillRect(0,0,960,720);g.save();g.beginPath();g.ellipse(480,420,620,330,0,0,7);g.clip();g.fillStyle=rad(430,330,560,'#4a4468','#2a2644','#15132a');g.fillRect(-200,0,1400,800);for(let i=0;i<9;i++)pen(`M${-100+i*20} ${150+i*64}Q480 ${120+i*66} 1060 ${160+i*64}`,al('#0e0c20',.35),5);g.restore();const el=new K.Path2D();el.ellipse(480,420,620,330,0,0,7);pen(el,'#5c5680',8);['MATEO','ZOE','MALIK','NAOMI','ELI','ROWAN'].forEach((n,i)=>{const r=n==='ZOE'?ease(q,2.4,3.6):0,x=[190,390+r*58,640,800,300,610][i],y=[330,250+r*20,260,420,540,560][i];at(x,y,()=>{K.setTone&&0;clip('M-300-64H300V300H-300Z',()=>X.sword(n,{u:.001}))},.95,[.7,-1.1+r*2.2,2.3,.2,-2.4,1.5][i]);});fill('M0 0H960V720H0Z',al('#0a0a24',.45));glow(480,-60,560,'#8f9cff',.16)};
// the pink glove on the sidewalk.   #glove10
I.glove10=(g,e)=>{g.fillStyle=lin(0,0,0,720,'#2a2c52','#191a36');g.fillRect(0,0,960,720);for(let r=0;r<5;r++)for(let i=0;i<5;i++)box(-80+i*230-(r%2)*110,-20+r*156,222,148,mix('#3a3d68','#2c2e54',R(i*3+r)),8,4,'#12132a');glow(560,260,460,'#ffcf80',.3);at(480,400,()=>{const P='M-70 150C-84 60-92-10-96-60C-98-104-58-106-54-64L-46-20L-50-130C-50-170-10-170-8-130L-2-30L8-142C12-180 52-176 50-138L44-24L66-106C76-142 112-130 104-94C98-40 92 10 84 50C110 20 150 0 168 26C176 50 120 96 84 130L72 156Z';at(12,16,()=>fill(P,al('#06061a',.45)));fill(P,'#ff6fb5',7,'#3a1230');clip(P,()=>{fill('M-120 200C-60 60-70-40-90-120H-140V200Z',al('#c23c86',.6));pen('M-40-10Q0 10 40-14M-44 60Q20 86 80 46',al('#a82c70',.6),6)});box(-78,140,158,52,'#ffe0f0',14,7,'#3a1230');for(let i=0;i<7;i++)pen(`M${-60+i*20} 148V184`,al('#d88ab4',.8),5)},1.25,.35)};
};
