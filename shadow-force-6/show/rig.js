// The people of ../characters with a body that can act: walk, run, sit, point, fall. Faces and hair stay as they are; the clothes are this show's.
// human({who,x,y,s, lh,rh hands, e face, ...}) draws one person at one moment. (x,y) = between the feet, on the floor. Head about 900 above that, times s.
const K=require('./kit.js'),A=require('./face.js');K.hooks.push(A.use);
const {sin,cos,PI,min,max,abs,hypot,atan2,clamp,lerp,al,lit,drk,mix,lin,rad,box,oval,pen,fill,at,clip,text,tube,joint,glow,Path2D}=K,L=A.LOOK,INK='#1d1322';
const NAVY='#26345f',TRIM={MATEO:'#ff4a3e',ZOE:'#ff6cb4',MALIK:'#ffc93a',NAOMI:'#4aa4ff',ELI:'#e2dcff'};
const more=(k,from,o)=>{L[k]={...L[from],base:L[from].base||from,...o};A.HAIR[k]=A.HAIR[from]};
const fem=w=>(L[w].base||w)==='MARIA';
// what everybody wears when nobody says anything else
const WEAR={MATEO:'hood',ZOE:'jacket',MALIK:'jacket',NAOMI:'sweater',ELI:'coat',IMANI:'sweater',SENSEI:'sweater',BENNY:'sweater',PRYCE:'coat',LIBR:'coat',FOUNDER:'coat',MAN:'hood',LADY:'sweater',KID:'sweater',BOY:'hood'};const SCALE={IMANI:.265,BOY:.255,KID:.262,SENSEI:.375,BENNY:.415,PRYCE:.415,ZOE:.39,NAOMI:.395,MALIK:.43,MATEO:.41,ELI:.41};
const TOP=w=>{const c=L[w];if(c.tee)return{c:c.tee,d:drk(c.tee,.22),e:lit(c.tee,.2)};return fem(w)?{c:c.knit||'#e9dcc6',d:c.knit2||'#cdb99f',e:lit(c.knit||'#e9dcc6',.16)}:{c:c.top,d:c.top2,e:c.top3}};
const shoeCol={};
const LEG=186,ANK=38,NECK=330,HEAD=148,HIP=2*LEG+ANK-3;                                     // lengths
const hand=(x,y,a,cl,c,s=1,fl=1)=>at(x,y,()=>{const D=(d,f=c.skin,w=2.6)=>fill(d,f,w,INK);
 if(cl===3){D('M-13-8C-20 12-22 26-18 40C-12 52 10 52 17 40C24 26 20 10 13-8Z');D('M13 6C26-6 26-34 20-44C14-50 6-46 7-36C9-20 4-6-4 2Z')}                       // thumb up
 else if(cl===2){D('M-15-8C-21 12-23 28-17 42C-10 54 10 54 17 42C24 28 20 10 14-8Z');D('M-13 32C-16 52-15 74-12 86C-9 93-1 93 1 86C3 72 4 52 3 34Z');for(const q of[-1,8])pen(`M${q+3} 34L${q+4} 48`,c.shade,2);D('M14 4C26 10 28 22 18 32C10 34 6 26 8 16Z',c.skin,2.2)}  // pointing
 else if(cl===4){for(const[q,l,r]of[[-16,58,-.34],[-6,70,-.1],[5,70,.12],[15,60,.34]])at(q,32,()=>D(`M-6 -4L-5 ${l-34}Q0 ${l-26} 5 ${l-34}L6 -4Z`,c.skin,2.2),1,-r);D('M-16-8C-24 14-26 28-20 44C-10 54 10 54 20 44C26 28 22 10 15-8Z');D('M14 6C30 6 42 14 46 24C44 34 34 32 24 28Z',c.skin,2.2)} // open, fingers apart
 else{D('M-15-8C-22 14-24 30-18 44C-10 56 10 56 18 44C25 28 20 10 14-8Z');D('M14 4C28 10 32 24 24 36C18 38 14 30 13 22Z',c.skin,2.4);
  if(cl<.5)for(const[q,l]of[[-14,62],[-5,69],[5,68],[13,60]])D(`M${q-5} 40L${q-4} ${l}Q${q} ${l+7} ${q+4} ${l}L${q+5} 40Z`,c.skin,2.2);else for(const q of[-8,1,10])pen(`M${q} 32L${q+1} 49`,c.shade,2)}},s*fl,a,s);
const wash=(P,x,y,w,h,c)=>clip(P,()=>{K.g.fillStyle=Tn(c);K.g.fillRect(x,y,w,h)});

const Tn=c=>K.tone&&typeof c==='string'?K.tone(c):c;
function human(o){const g=K.g,who=o.who,c0=L[who].top?0:(L[who].top=L[who].knit,L[who].top2=L[who].knit2,L[who].top3=lit(L[who].knit,.2)),c=L[who],f=fem(who),s=o.s||.42,kid=o.kid||c.kid||0,wear=o.wear||WEAR[who]||'sweater',jk=wear==='jacket'?1:0,NV=c.top,wd=c.w||1,arm=o.arm,top=o.topc||TOP(who),trim=c.trim||drk(c.top,.3),tn=o.turn||0,e=o.e||{};
 const sw=(f?104:126)*wd,wa=(f?82:102)*wd,he=(f?92:112)*wd,br=(o.breath||0)*3,leg=o.legs||{};
 g.save();g.translate(o.x,o.y+(o.up?-o.up:0));g.scale(s*(o.sx||1),s*(o.sy||1));if(o.rot){g.translate(0,-HIP);g.rotate(o.rot);g.translate(0,HIP)}
 // hips
 const sit=o.sit||0,ph=sit?sit+34:HIP-(o.crouch||0)*150-(o.dip||0),hx=(o.hx||0);
 const pants=o.pants||c.pants,pants2=drk(pants,.28),shoe=o.shoe||shoeCol[who]||c.shoe||'#ddd';
 const LW=(f?66:74)*(.5+wd*.5);
 const foot=(x,y,d,a=0,w=1)=>at(x,y,()=>{fill('M-25-18L23-18C24 4 38 12 60 20C70 26 71 38 65 40L-29 40C-33 28-29 4-25-18Z',shoe,2.8,INK);fill('M-31 32L67 32Q70 42 62 44L-28 44Q-34 42-31 32Z',lit(shoe,.35),2.2,INK);pen('M8-6L24 2M14-12L30-4',drk(shoe,.35),2.4)},d*w,a,1);
 const drawLeg=i=>{const sd=i?1:-1,F=(i?leg.r:leg.l)||[sd*(f?44:54),0],hipX=hx+sd*(f?34:42),hipY=-ph,ax=F[0],ay=-ANK-(F[1]||0);
  let q;if(sit){const dir=o.sitDir||0,kx=dir?hx+dir*(150+(i?dir*14:-dir*14)):hx+sd*(o.apart||74),ky=hipY+(dir?-6:26),fx=dir?kx+dir*(leg.kick||0)-dir*(o.tuck||0):kx+sd*4+(F[2]||0),fy=-ANK-(o.lift||0);
    const sh=tube([kx,ky],[lerp(kx,fx,.5),lerp(ky,fy,.5)],[fx,fy],LW*.92,LW*.8,LW*.66),th=tube([hipX,hipY],[lerp(hipX,kx,.55),lerp(hipY,ky,.4)-6],[kx,ky],LW*1.16,LW*1.12,LW*.98);
    foot(fx,fy,dir||(o.toe?o.toe:sd),0,dir?1:.72);fill(sh,pants,3,INK);wash(sh,kx-(sd>0?0:LW),ky,LW,400,al(pants2,.55));fill(th,pants,3,INK);clip(th,()=>{K.g.fillStyle=Tn(al(pants2,.5));K.g.fillRect(hipX-200,max(hipY,ky)+LW*.12,400,200)});pen(`M${kx-LW*.34} ${ky+LW*.3}Q${kx} ${ky+LW*.52} ${kx+LW*.34} ${ky+LW*.26}`,pants2,3);if(o.legFx)o.legFx([hipX,hipY],[kx,ky],[fx,fy],LW,sd);return}
  q=joint(hipX,hipY,ax,ay,LEG,LEG,(i?leg.rb:leg.lb)??(o.dir?-o.dir:sd*-1));
  const T=tube([hipX,hipY],q.j,q.e,LW*1.12,LW*.9,LW*.66,.74),fd=(i?leg.rd:leg.ld)||o.dir||sd;foot(q.e[0],q.e[1],fd,(i?leg.ra:leg.la)||0,o.dir||leg.side?1:.78);fill(T,pants,3,INK);
  clip(T,()=>{g.translate(LW*.2,0);pen(new Path2D(`M${hipX+LW*.3} ${hipY}L${q.j[0]+LW*.28} ${q.j[1]}L${q.e[0]+LW*.24} ${q.e[1]}`),al(pants2,.75),LW*.5)});
  pen(`M${q.e[0]-LW*.36} ${q.e[1]-4}Q${q.e[0]} ${q.e[1]+8} ${q.e[0]+LW*.36} ${q.e[1]-4}`,pants2,4);if(o.legFx)o.legFx([hipX,hipY],q.j,q.e,LW,sd)};
 // where the body is: turned around the hips
 const lean=o.lean||0,body=fn=>{g.save();g.translate(hx,-ph);g.rotate(lean);g.translate(0,-NECK+8);fn();g.restore()};
 const slv=o.sleeve?o.sleeve:jk?(c.slv||NV):wear==='coat'?c.top:wear==='work'?'#7d6a58':wear==='shirt'?'#e6e4dc':top.c,slv2=drk(slv,.34),cuff=o.sleeve?(o.cuff||o.sleeve):jk?trim:wear==='coat'?c.top3:wear==='work'?'#6a5848':wear==='shirt'?'#f4f2ea':top.e;
 const U=f?156:166,F2=f?146:154,SW=(f?54:62)*(.45+wd*.55);
 const armOf=i=>{const sd=i?1:-1,H=(i?o.rh:o.lh)||[sd*(sw+20),352],up=(o.shrug||0)*22,sx=sd*(sw-26)-tn*6*sd,sy=46-up-br,b=(i?o.rb:o.lb)??(H[1]<sy-20?sd:-sd),q=joint(sx,sy,H[0],H[1],U,F2,b),fa=atan2(q.e[1]-q.j[1],q.e[0]-q.j[0])-PI/2,cl=(i?o.rf:o.lf)??.6,ha=fa+((i?o.ra:o.la)||0);
  const hd=()=>hand(q.e[0]-sin(fa)*4,q.e[1]+cos(fa)*4,ha,cl,(i?o.gloveR:o.gloveL)||o.glove||c,f?.82:.92,(i?o.rfl:o.lfl)||(sd>0?-1:1)),P=tube([sx,sy],q.j,q.e,SW*1.1,SW*.98,SW*.78,.7);
  const item=i?o.rItem:o.lItem;if(item&&item.behind)at(q.e[0],q.e[1],()=>item.draw(),1,ha);
  {const M=g.getTransform();(K.wr=K.wr||{})[who+(sd>0?'R':'L')]=[M.a*q.e[0]+M.c*q.e[1]+M.e,M.b*q.e[0]+M.d*q.e[1]+M.f]}hd();fill(P,slv,3,INK);clip(P,()=>{const m=P.mid,p=new Path2D();m.forEach((k,j)=>j?p.lineTo(k[0]+SW*.3,k[1]+6):p.moveTo(k[0]+SW*.3,k[1]+6));pen(p,al(slv2,.8),SW*.5);if(jk){const h=new Path2D();m.forEach((k,j)=>j?h.lineTo(k[0]-SW*.22,k[1]-3):h.moveTo(k[0]-SW*.22,k[1]-3));pen(h,al(lit(NV,.42),.5),SW*.12)}
   pen(`M${q.j[0]-sin(fa)*8-cos(fa)*SW*.4} ${q.j[1]+cos(fa)*8-sin(fa)*SW*.4}Q${q.j[0]} ${q.j[1]+4} ${q.j[0]+cos(fa)*SW*.36} ${q.j[1]+sin(fa)*SW*.36}`,slv2,3)});
  at(q.e[0],q.e[1],()=>{box(-SW*.44,-22,SW*.88,24,cuff,8,2.6,INK);for(const k of[-.24,0,.24])pen(`M${k*SW} -17L${k*SW} -3`,drk(cuff,.3),2)},1,fa);
  if(o.band&&sd===(o.bandSide||1))at(q.e[0],q.e[1],()=>{box(-SW*.5,-24,SW,30,'#2c2946',9,3,INK);oval(0,-9,12,12,o.band,0,2.4,INK);oval(-2,-11,5,5,'#ffffff');glow(0,-9,70+(o.bandGlow||0)*120,o.band,.35+(o.bandGlow||0)*.65)},1,fa);
  if(o.armFx)o.armFx([sx,sy],q.j,q.e,SW,sd,fa);
  if(item&&!item.behind)at(q.e[0],q.e[1],()=>item.draw(),1,ha);return q};
 const T=`M-40-22C-58 4 ${-sw+32} 6 ${-sw} 40C${-sw-6} 110 ${-wa-8} 210 ${-wa} 296L${-he} 352Q0 372 ${he} 352L${wa} 296C${wa+8} 210 ${sw+6} 110 ${sw} 40C${sw-32} 6 58 4 40-22Q0 26-40-22Z`,ox=tn*12;
 const backHair=()=>{g.save();g.translate(0,-HEAD);g.translate(0,58);g.rotate((o.tilt||0)*.8-lean*.45);g.translate(tn*3,-58+(o.nod||0)*8);if(kid){g.translate(0,-(kid-1)*70);g.scale(kid,kid)}if(!o.helm)fill(A.HAIR[who].back,drk(c.hair,.25),2.4,'#1d1214');if(o.hairBack)o.hairBack();g.restore()};
 if(o.cape)body(o.cape);body(backHair);
 if((o.lz||0)<0)body(()=>armOf(0));if((o.rz||0)<0)body(()=>armOf(1));
 if(o.behind)body(o.behind);
 if(!o.noLegs){if(!sit||!o.sitDir){drawLeg(0);drawLeg(1)}else{drawLeg(o.sitDir>0?0:1);drawLeg(o.sitDir>0?1:0)}}
 body(()=>{
  // neck
  const N=f?'M-26-104L-29-12Q0 16 29-12L26-104Z':'M-34-104L-37-12Q0 24 37-12L34-104Z';fill(N,o.neck||c.skin,2.6,INK);clip(N,()=>{g.fillStyle=Tn(o.neck||c.shade);g.fillRect(-60,-110,120,64);oval(0,-46,60,16,o.neck||c.shade)});
  const P=new Path2D(T),deep=al(top.d,.9);
  fill(P,wear==='shirt'?'#f1efe6':top.c,3,INK);
  clip(P,()=>{g.fillStyle=Tn(wear==='shirt'?'#d8d6ce':deep);g.fill(new Path2D(`M${sw*.55} 0C${sw*.66} 150 ${wa*.5} 260 ${wa*.42} 380L220 380L220 0Z`));if(!jk&&wear!=='shirt'){for(let x=-he;x<=he;x+=16)pen(`M${x} 334L${x} 360`,al(top.d,.9),2.4);pen(`M${-he-6} 330Q0 350 ${he+6} 330`,al(INK,.5),2)}});
  if(wear==='shirt'){fill('M-40-24L0 28L-30 52L-58-2Z','#ffffff',2.6,INK);fill('M40-24L0 28L30 52L58-2Z','#f3f1ea',2.6,INK);fill('M-11 26L11 26L16 48L26 214L0 246L-26 214L-16 48Z','#9b3f49',2.6,INK);pen('M-16 92L20 74M-20 142L23 122M-23 192L25 172','#d7a24f',5);box(52,120,44,54,'#fdfcf6',5,2.4,INK);box(58,128,32,12,'#6d8fb0',2);pen('M60 150L88 150M60 160L80 160','#9a97a0',3)}
  else if(wear==='diner'){const Ap=`M${-wa*.78} 96Q0 112 ${wa*.78} 96L${he*.92} 356Q0 374 ${-he*.92} 356Z`;pen(`M-44-6L${-wa*.72} 100M44-6L${wa*.72} 100`,'#e9f3f0',13);fill(Ap,'#e9f3f0',2.6,INK);clip(Ap,()=>{g.fillStyle=Tn('#bfd6d2');g.fillRect(wa*.4,80,200,320)});box(-wa*.5,220,wa,70,'#e9f3f0',10,2.4,'#7d9a97');box(18,118,58,24,'#d4525c',6,2.2,INK);text('BELL',47,136,17,'#fff',{f:'RT'})}
  // the jacket, open in the middle, with the 13
  if(jk||wear==='work'||wear==='coat'){const J=jk?NV:wear==='coat'?c.top:'#7d6a58',J2=drk(J,.34),long=c.long??(wear==='coat'&&!jk)?(c.long??150):wear==='work'&&!jk?70:0,op=wear==='coat'&&!jk?30:36;
   for(const sd of[-1,1]){const oi=sd*op+ox,Q=new Path2D(`M${sd*36} -20C${sd*56} 4 ${sd*(sw-32)} 6 ${sd*sw} 40C${sd*(sw+7)} 110 ${sd*(wa+10)} 210 ${sd*(wa+4)} 296L${sd*(he+4)} ${352+long}Q${(sd*he+oi)/2} ${362+long} ${oi+sd*6} ${354+long}C${oi+sd*4} 240 ${oi} 120 ${sd*36} -20Z`);
    fill(Q,J,3,INK);clip(Q,()=>{g.fillStyle=Tn(J2);if(sd>0)g.fill(new Path2D(`M${sw*.62} 0C${sw*.72} 150 ${wa*.72} 260 ${wa*.66} 560L260 560L260 0Z`));else{g.globalAlpha=.55;g.fill(new Path2D(`M${oi} 30C${oi-26} 160 ${oi-22} 260 ${oi-26} 560L${oi+20} 560L${oi+10} 30Z`));g.globalAlpha=1}
     if(jk){pen(`M${sd*(sw-34)} 26C${sd*(sw-20)} 90 ${sd*(wa-16)} 170 ${sd*(wa-20)} 250`,al(lit(NV,.5),.42),9);pen(`M${sd*(sw-54)} 34C${sd*(sw-44)} 80 ${sd*(wa-40)} 120 ${sd*(wa-42)} 180`,al(lit(NV,.5),.22),6);
      g.fillStyle=Tn(trim);g.fillRect(-300,318,600,60);g.fillStyle=drk(NV,.2);g.fillRect(-300,328,600,10);for(let x=-140;x<=140;x+=13)pen(`M${x} 319L${x} 360`,al(INK,.28),2.4);pen(`M-200 317L200 317`,INK,2.4)}
     else for(const y of wear==='coat'?[120,200,280]:[150,240])if(sd<0)oval(oi-16,y,6.5,6.5,drk(J,.6))});
    pen(`M${sd*36} -20C${oi} 120 ${oi+sd*4} 240 ${oi+sd*6} ${352+long}`,jk?'#c9d4ea':drk(J,.5),jk?3.4:3)}
   if(jk){for(const sd of[-1,1])fill(`M${sd*30} -34C${sd*48} -30 ${sd*58} -12 ${sd*56} 8C${sd*50} 26 ${sd*42} 32 ${sd*35} 26C${sd*42} 6 ${sd*38} -18 ${sd*30} -34Z`,trim,2.8,INK)}
   if(wear==='work'&&!jk&&!o.notag){box(48,92,56,30,'#efe9da',5,2.4,INK);text('WALT',76,114,19,'#3b2530',{f:'SE'});box(-92,226,52,58,'#6f5d4c',6,2.6,INK)}}
  // collar, hood, scarf, headphones, as we know them
  if(wear==='hood'){g.save();g.translate(ox*.4,-180);if(!jk)fill('M-64 122C-104 136-112 178-86 196C-52 214-22 214 0 208C22 214 52 214 86 196C112 178 104 136 64 122C58 158 30 180 0 180C-30 180-58 158-64 122Z',top.e,3,INK);else fill('M-46 140C-50 176-30 196 0 198C30 196 50 176 46 140C34 170 16 178 0 178C-16 178-34 170-46 140Z',top.e,2.6,INK);
    pen(jk?'M-18 194C-20 226-18 250-20 282M18 194C20 222 18 240 20 268':'M-26 206C-30 250-24 280-28 316M26 206C30 246 24 270 27 298','#d9d2c4',4);
    if(0&&o.hp!==0&&o.hp!=='on'){if(jk){g.translate(0,26);g.scale(.86,.86)}pen('M-66 150C-60 206 60 206 66 150','#2a2830',9);for(const q of[-1,1])at(0,0,()=>{fill('M-86 120C-102 124-102 172-86 178L-62 174C-54 156-54 138-62 122Z','#34313c',2.6,INK);pen('M-84 134L-84 166','#c79a5b',5)},q,0,1)}g.restore()}
  else if(o.collar!==0&&(wear==='sweater'||wear==='diner'||wear==='coat'))fill('M-42-32Q0 20 42-32L50-14Q0 42-50-14Z',top.c,2.6,INK);
  if(0){g.save();g.translate(0,-176);if(jk){g.translate(0,18);g.scale(.92,.9)}fill('M-50 116C-72 132-70 176-46 188C-16 202 20 202 46 188C70 176 72 132 50 116C30 142-30 142-50 116Z','#7f9a97',3,INK);pen('M-54 142Q0 178 54 142M-50 166Q0 194 50 164','#5d7674',2.6);if(!jk){fill('M8 184C4 230 10 280 4 330L50 334C54 280 52 230 44 180Z','#7f9a97',3,INK);for(let i=0;i<5;i++)pen(`M${9+i*9} 332L${8+i*9} 348`,'#7f9a97',3);pen('M8 300L50 302M8 286L51 288','#dfe6df',4)}g.restore()}
  if(o.apron){const Ap=`M${-wa*.7} 70Q0 86 ${wa*.7} 70L${wa*.98} 200L${he*1.06} 420Q0 446 ${-he*1.06} 420L${-wa*.98} 200Z`;pen(`M-46-8L${-wa*.62} 74M46-8L${wa*.62} 74`,'#f3efe4',11);fill(Ap,'#f3efe4',2.8,INK);clip(Ap,()=>{g.fillStyle=Tn('#d9d2c2');g.fillRect(wa*.45,40,200,420)});box(-54,250,108,84,'#f3efe4',10,2.4,'#a39b88');if(typeof o.apron==='string')text(o.apron,0,150,30,'#d4525c',{f:'PM',max:wa*1.5})}
  if(o.chest)o.chest(sw,wa,he);
 });
 const front=()=>{if((o.lz||0)>=0&&(o.lz||0)<2)body(()=>armOf(0));if((o.rz||0)>=0&&(o.rz||0)<2)body(()=>armOf(1))};
 const headDraw=()=>body(()=>{g.save();g.translate(0,-HEAD+58);g.rotate((o.tilt||0)-lean*.45);g.translate(tn*3,-58+(o.nod||0)*8);if(kid){g.translate(0,-(kid-1)*70);g.scale(kid,kid)}if(!o.helm)A.face(who,{...e,turn:tn});if(o.lampFace)o.lampFace();
   const h=A.HAIR[who],up=e.up||0;g.save();if(up)g.transform(1,0,0,1-.05*up,0,-up*12);g.translate(-tn*3,0);if(!o.helm)fill(h.front,c.hair,2.4,'#1d1214');if(!o.helm)clip(h.front,()=>h.shine.forEach((d,i)=>pen(d,c.hair2+(i<1?'aa':'88'),i<1?9:5)));g.restore();
   if(o.hp==='on'){pen('M-80 0C-96-150 96-150 80 0','#2a2830',11);for(const q of[-1,1])at(0,0,()=>{fill('M-92-24C-108-20-108 36-92 40L-70 36C-64 20-64-4-70-20Z','#34313c',2.6,INK);pen('M-90-8L-90 24','#c79a5b',5)},q,0,1)}
   if(o.headset){pen('M-78 0C-92-146 92-146 78 0','#232733',9);box(-94,-22,26,48,'#232733',11,2.6,INK);pen('M-82 24C-78 62-52 76-30 78','#232733',5);oval(-26,78,9,7,'#3c4254',0,2,INK)}
   if(o.hat)o.hat();if(o.sweat)for(const[x,y,z]of[[66,-40,1],[80,-4,.8]]){fill(`M${x} ${y-16*z}C${x+9*z} ${y} ${x+8*z} ${y+10*z} ${x} ${y+10*z}C${x-8*z} ${y+10*z} ${x-9*z} ${y} ${x} ${y-16*z}Z`,'#a8ddff',2,'#4f86b0')}
   g.restore()});
 headDraw();front();if((o.lz||0)>=2)body(()=>armOf(0));if((o.rz||0)>=2)body(()=>armOf(1));if(o.front)body(o.front);
 g.restore()}
// where the middle of the face is, in the world
const headAt=o=>{const kd=L[o.who]?.kid||0,s=o.s||.42,sit=o.sit||0,ph=sit?sit+34:HIP-(o.crouch||0)*150-(o.dip||0),l=o.lean||0,d=NECK-8+HEAD+(kd?(kd-1)*60:0);let x=(o.hx||0)+sin(l)*d,y=-ph-cos(l)*d;if(o.rot){const yy=y+HIP;const X=x*cos(o.rot)-yy*sin(o.rot),Y=x*sin(o.rot)+yy*cos(o.rot);x=X;y=Y-HIP}return[o.x+x*s,o.y-(o.up||0)+y*s]};
// from the world to the space of the hands (neck = 0,0)
const toBody=(o,wx,wy)=>{const s=o.s||.42,sit=o.sit||0,ph=sit?sit+34:HIP-(o.crouch||0)*150-(o.dip||0),l=-(o.lean||0),x=(wx-o.x)/s-(o.hx||0),y=(wy-o.y+(o.up||0))/s+ph;return[x*cos(l)-y*sin(l),x*sin(l)+y*cos(l)+NECK-8]};
module.exports={human,headAt,toBody,TRIM,NAVY,INK,SCALE,HIP,NECK,HEAD,fem,A,hand,more};
