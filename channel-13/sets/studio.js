// Studio A: the big room where the shows happen. Lights: dark (moon through the high windows), work, air, two (2:00 AM), dawn.
module.exports=(reg,K,Q,ACT)=>{const {W,H,sin,cos,PI,min,max,abs,clamp,lerp,sm,ease,R,wob,mix,al,lit,drk,lin,rad,box,poly,oval,pen,fill,at,clip,clipBox,glow,alpha,text,neon,X}=K,INK='#120d1c',FL=-74;
const C={dark:{w:'#1b2140',w2:'#141832',cy:'#2c355c',cy2:'#1d2446',f:'#141831',f2:'#0b0e20',cu:'#4a1f36',pipe:'#2c3252'},work:{w:'#4d4a6b',w2:'#383655',cy:'#b9b0bd',cy2:'#8d84a0',f:'#3c3856',f2:'#211f38',cu:'#a3303f',pipe:'#6d6f8c'},
 air:{w:'#2b2748',w2:'#1c1a35',cy:'#ffb27a',cy2:'#c2527a',f:'#3a2a4c',f2:'#17132a',cu:'#b52f42',pipe:'#5a5678'},two:{w:'#17254e',w2:'#0e1838',cy:'#3f7fe0',cy2:'#1c3a86',f:'#142552',f2:'#080f28',cu:'#3d2a63',pipe:'#33508c'},dawn:{w:'#6b5a74',w2:'#4d4263',cy:'#ffd3a0',cy2:'#e08f7a',f:'#5a4460',f2:'#2c2240',cu:'#b04a50',pipe:'#9a7f8c'}};
const still=(g,n)=>{const c=C[n]||C.work;
 g.fillStyle=lin(0,-780,0,FL,c.w2,c.w);g.fillRect(-1300,-780,2600,780+FL);
 // soft panels on the wall
 for(let i=0;i<20;i++){const x=-1300+i*130;for(let j=0;j<4;j++){const y=-560+j*122;g.fillStyle=lin(x,y,x+130,y+122,al(lit(c.w,.09),.55),al(c.w2,.7));g.beginPath();g.roundRect(x+4,y+4,122,114,10);g.fill();g.strokeStyle=al(c.w2,.9);g.lineWidth=2;g.stroke()}}
 g.fillStyle=al(c.w2,.9);g.fillRect(-1300,-576,2600,10);
 // high windows with the moon in them
 for(const x of[-1180,-960]){box(x,-742,150,120,n==='dark'?'#6f8fd0':n==='two'?'#4f86e0':n==='dawn'?'#ffd9a8':'#3d4a78',4,4,INK);for(let k=1;k<4;k++)pen(`M${x+k*37.5} -742L${x+k*37.5} -622`,INK,3);pen(`M${x} -682L${x+150} -682`,INK,3)}
 // the old sign of a show nobody remembers
 at(-960,-430,()=>{box(-190,-92,380,176,drk('#8a3a3a',n==='work'||n==='air'?.05:.45),14,4,INK);box(-178,-80,356,152,drk('#5a2430',n==='work'?.1:.4),10);for(let i=0;i<26;i++){const a=i/26,p=a<.32?[-184+368*a/.32,-86]:a<.5?[184,-86+164*(a-.32)/.18]:a<.82?[184-368*(a-.5)/.32,78]:[-184,78-164*(a-.82)/.18];oval(p[0],p[1],5,5,R(i)>.4?'#caa45c':'#5a4a3a',0,1.5,INK)}},1,-.03);
 // door to the hall and the control room window
 box(700,-430,190,430+FL,drk(c.w2,.25),6,5,INK);for(const q of[0,1]){box(708+q*90,-422,84,422+FL,mix(c.w,'#7a4a44',.45),4,3,INK);oval(750+q*90,-330,22,22,n==='work'?'#ffe9b8':'#5b77b8',0,4,INK);box(708+(q?6:66)+q*84+(q?-10:0),-240,9,44,'#c7b48a',3,2,INK)}
 box(960,-560,300,170,'#0a0f20',8,6,INK);g.fillStyle=lin(960,-560,1260,-390,'#17406a','#0f2445');g.fillRect(968,-552,284,154);for(let i=0;i<6;i++)for(let j=0;j<2;j++)box(985+i*43,-536+j*36,36,28,['#4a90d0','#2d6aa8','#63b3e6','#265488'][(i*3+j)%4],4,2,INK);box(968,-452,284,54,'#1a2038',0,2,INK);
 box(1000,-300,220,226,mix(c.w2,'#5b4636',.5),6,4,INK);for(let i=0;i<3;i++){pen(`M1000 ${-240+i*62}L1220 ${-240+i*62}`,INK,4);for(let k=0;k<9;k++){const h=30+R(i*9+k)*16;box(1008+k*23,-244+i*62-h,17,h,['#8d4a3f','#4b6b8a','#b99a55','#5d5a7d','#3f7a6a'][Math.floor(R(i*7+k*3)*5)],2,1.6,INK)}}
 // floor
 g.fillStyle=lin(0,FL,0,130,c.f,c.f2);g.fillRect(-1300,FL,2600,220);g.strokeStyle=al(lit(c.f,.18),.25);g.lineWidth=2;for(let i=-20;i<=20;i++){g.beginPath();g.moveTo(i*64,FL);g.lineTo(i*130,130);g.stroke()}for(const y of[-52,-20,30,92]){g.beginPath();g.moveTo(-1300,y);g.lineTo(1300,y);g.stroke()}
 // the white wall where the shows are, round at the bottom
 g.fillStyle=lin(0,-600,0,FL+30,[0,c.cy2],[.75,c.cy],[1,lit(c.cy,.12)]);g.beginPath();g.moveTo(-430,-600);g.lineTo(430,-600);g.lineTo(430,FL-20);g.quadraticCurveTo(440,FL+30,476,FL+38);g.lineTo(-476,FL+38);g.quadraticCurveTo(-440,FL+30,-430,FL-20);g.closePath();g.fill();
 const s=lin(-430,0,430,0,[0,al('#0a0c1c',.45)],[.2,al('#0a0c1c',0)],[.8,al('#0a0c1c',0)],[1,al('#0a0c1c',.45)]);g.fillStyle=s;g.fillRect(-430,-600,860,526);
 for(const[x,c1]of[[-150,'#e8c04a'],[130,'#d4525c'],[-20,'#6fd0a0']]){at(x,FL+58,()=>{box(-13,-3,26,5,c1);box(-3,-6,5,11,c1)})}
 // curtains, pipes, lamps
 X.curtain(-600,-640,186,640+FL+8,c.cu,6);X.curtain(414,-640,186,640+FL+8,c.cu,6);
 g.fillStyle=drk(c.cu,.35);for(let i=0;i<12;i++){g.beginPath();g.ellipse(-550+i*100,-622,56,46,0,0,PI);g.fill()}g.fillStyle=lit(drk(c.cu,.25),.05);g.fillRect(-604,-666,1208,48);g.strokeStyle='#d6a650';g.lineWidth=4;g.beginPath();g.moveTo(-604,-618);g.lineTo(604,-618);g.stroke();
 for(const y of[-726,-694])pen(`M-1300 ${y}L1300 ${y}`,c.pipe,9,'butt');for(let i=0;i<9;i++)pen(`M${-1040+i*260} -780L${-1040+i*260} -690`,c.pipe,7);
 pen('M-700 -30C-620 20 -560 -10 -500 34S-380 60 -300 40M560 60C640 20 720 70 800 30S980 44 1100 10',al(INK,.75),6)};
const lampX=[-380,-190,0,190,380];
const live=(g,e)=>{const {t,T}=e,air=e.lw('air'),work=e.lw('work'),two=e.lw('two'),dark=e.lw('dark');
 // the sign: only TOO LATE still works
 at(-960,-430,()=>{const on=e.num('sign',0),b=(on?1:0)*(.85+.15*sin(T*3));const up=e.num('signup',0);text('UP',-100,-22,62,mix('#5a3a34','#ffe2a0',up),{f:'BG'});text('TOO',58,-22,62,mix('#5a3a34','#ffd58a',b),{f:'BG'});text('LATE',0,52,70,mix('#5a3a34','#ffd58a',b),{f:'BG'});if(b)glow(10,0,280,'#ff9a4a',.35*b,.6)},1,-.03);
 // lamps on the pipes
 for(const x of lampX){const on=max(air,e.num('spot',0)),c=two>.5?'#7fc0ff':'#ffd9a0';at(x,-690,()=>{pen('M0 0L0 26',INK,5);box(-24,22,48,50,'#262a3e',9,3,INK);poly([[-24,70],[24,70],[34,92],[-34,92]],'#1d2032',3,INK);oval(0,84,22,7,mix('#3b3f58',lit(c,.6),max(on,two*.4)))});if(on>0){X.beam(x,-600,22,x*.72,FL+30,150,c,.17*on);glow(x,-604,70,c,.8*on)}}
 if(work>0)for(const x of[-820,820]){box(x-140,-716,280,14,'#fff3d6',5);glow(x,-706,320,'#ffe6b0',.35*work,.5)}
 if(dark>.01)for(const x of[-1105,-885]){X.beam(x,-690,60,x+420,60,150,'#8fb4ff',.15*dark)}
 if(two>.01){glow(0,-330,760,'#2f7dff',.34*two*(.92+wob(T*2)*.08),.8);X.dust(T,-900,-640,900,20,46,'#9fd4ff',.6*two)}else if(dark>.01||work>.01)X.dust(T,-900,-640,900,20,26,'#dfe6ff',.32);
 X.onair(795,-486,.9,e.num('onair',0));X.clock(1100,-640,.62,e.v('clock','1:12'),e.since('clock'));
 // the TV on the cart: what is on the air
 const m=e.v('mon','off');at(-640,0,()=>{for(const q of[-52,52])pen(`M${q} -196L${q} -30`,'#4a5068',7);box(-74,-120,148,9,'#5d6480',3,2.4,INK);box(-74,-38,148,9,'#5d6480',3,2.4,INK);for(const q of[-56,56])oval(q,-22,9,9,'#20222f',0,3,'#7a819a');box(-50,-150,74,28,'#2b2d3d',4,2.4,INK);
  X.tv(-68,-316,136,102,(x,y,w,h)=>{if(m==='card')X.card(x-2,y-2,w+4,h+4,T,e.num('card',0));else if(m==='snow')X.snow(x,y,w,h,T);else if(m==='bars')X.bars(x,y,w,h);else if(m==='air'){K.g.fillStyle=lin(0,y,0,y+h,'#6a3a8a','#ffb27a');K.g.fillRect(x,y,w,h);for(const o of Object.values(e.St))if(o.vis&&abs(o.x)<430){const q=x+w/2+o.x*.16;oval(q,y+h*.52,7,9,'#2a1d2f');box(q-9,y+h*.62,18,40,'#2a1d2f',6)}}else if(reg.FX[m]?.mon)reg.FX[m].mon(x,y,w,h,e)},{off:m==='off',c:'#4a4d63',glow:.28})})};
// the two old cameras in front
const camera=(x,y,s,n,t,on)=>at(x,y,()=>{pen('M0 -150L0 -20M0 -30L-64 0M0 -30L64 0M0 -30L0 6','#141627',17);oval(0,-26,30,12,'#1f2236');box(-16,-196,32,60,'#262a40',6,3,INK);box(-66,-300,150,108,'#3a3f5c',12,4,INK);box(-58,-292,134,24,'#4b5174',7);box(80,-280,60,62,'#22263a',9,4,INK);box(136,-272,18,46,'#5f88b8',5,3,INK);box(-104,-276,42,56,'#22263a',7,3.4,INK);pen('M-70 -206L-128 -176','#20243a',10);box(-20,-332,52,30,'#2c3048',7,3,INK);oval(66,-314,8,8,on?'#ff4a50':'#5a2a30',0,2.4,INK);if(on)glow(66,-314,50,'#ff4a50',.8);text(n,6,-222,52,'#e8edf8',{f:'BG'})},s);
reg.FX.cams={front(g,e){camera(-430,150,1.1,'1',e.T,e.num('onair',0));at(0,0,()=>camera(-470,150,1.1,'2',e.T,0),1,0);},mid(){}};
reg.FX.cam1={mid(g,e){const x=+(e.a[0]||-300),z=+(e.a[1]||0);camera(x,-z,.78,'1',e.T,e.num('onair',0))}};
reg.FX.cam2={mid(g,e){const x=+(e.a[0]||300),z=+(e.a[1]||0);at(x,-z,()=>camera(0,0,1,'2',e.T,0),.78,0,.78)}};
K.X.camera=camera;
reg.SETS.studio={bounds:[-1300,-780,1300,130],wide:[0,-264,1],still,live,shine:.16,res:1.5,spots:{stand:[330,-300,2.1],sign:[-960,-430,1.7],clock:[1100,-600,2],door:[795,-250,1.7],monitor:[-640,-270,3.4],cyc:[0,-300,1.1],left:[-640,-262,1.05],right:[700,-262,1.05],high:[0,-400,.8],far:[0,-325,.79]},
 lights:{hold:{tint:[0,'#c8a878',.12],key:[-1,'#fff0c8',.26],rim:[-1,'#fff4d8',.8],shade:.22},dark:{tint:[0,'#131b45',.46],key:[-1,'#8fb4ff',.24],rim:[-1,'#9fc4ff',.85],shade:.35},work:{tint:[0,'#5a4a70',.10],key:[1,'#ffe2b0',.16],rim:[1,'#ffe9c8',.45],shade:.14},air:{tint:[0,'#4a2050',.10],key:[1,'#ffc98a',.26],rim:[-1,'#ff9ab0',.7],shade:.2},two:{tint:[0,'#12307a',.34],key:[1,'#4fa8ff',.3],rim:[1,'#8fe0ff',.95],shade:.28},dawn:{tint:[0,'#a05a50',.12],key:[-1,'#ffd0a0',.34],rim:[-1,'#ffe2b8',.9],shade:.12}}};
};
