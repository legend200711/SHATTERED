// The control room: monitors, buttons, Dot, the blue flame and the ten lamps.
module.exports=(reg,K,Q,ACT)=>{const {W,H,sin,cos,PI,min,max,abs,clamp,lerp,sm,R,wob,mix,al,lit,drk,lin,box,poly,oval,pen,fill,at,clip,clipBox,glow,alpha,text,X}=K,INK='#120d1c';
const C={work:{w:'#44405f',w2:'#2c2a48',f:'#3a3550',f2:'#1b1930',d:'#5a4a52'},two:{w:'#17285a',w2:'#0c1738',f:'#122450',f2:'#070d24',d:'#2a3a68'},dark:{w:'#1b2140',w2:'#101428',f:'#141831',f2:'#0b0e20',d:'#2a2d48'}};
const still=(g,n)=>{const c=C[n]||C.work;g.fillStyle=lin(0,-700,0,-70,c.w2,c.w);g.fillRect(-760,-700,1520,640);for(let i=0;i<32;i++)pen(`M${-760+i*48} -700V-70`,al(c.w2,.6),3);
 for(let i=0;i<4;i++)pen(`M-760 ${-684+i*13}H760`,['#7a5a4a','#4a6a7a','#6a5a7a','#5a7a6a'][i]+'aa',6);
 g.fillStyle=lin(0,-72,0,130,c.f,c.f2);g.fillRect(-760,-72,1520,210);box(-760,-84,1520,14,drk(c.w2,.3),0,3,INK);
 // racks with blinking things at both sides
 for(const x of[-740,-600]){box(x,-560,124,490,drk(c.w,.35),6,4,INK);for(let i=0;i<9;i++){box(x+10,-546+i*53,104,44,mix('#39405e',c.w2,.4),4,3,INK);for(let k=0;k<4;k++)oval(x+26+k*16,-524+i*53,4,4,drk('#7a8098',.4));pen(`M${x+90} ${-536+i*53}v24`,INK,3)}}
 // the wall of monitors: frames
 box(-440,-600,560,316,drk(c.w,.45),12,5,INK);
 // shelf with the flame and the lamps
 box(170,-452,420,14,'#7a5a44',3,4,INK);for(const x of[190,560])pen(`M${x} -438L${x} -412L${x+(x<300?22:-22)} -438`,'#5a4032',6);
 // log and papers on the wall
 box(600,-540,120,160,'#c9a878',4,4,INK);for(let i=0;i<5;i++)box(610+(i%2)*52,-530+Math.floor(i/2)*48,46,40,['#f6efdc','#ffe27a','#bfe0ee','#f4c4c0','#f6efdc'][i],1,2,INK);
 // mug tree, plant that nobody watered
 box(630,-126,80,56,'#8a4a3a',6,4,INK);for(let i=0;i<7;i++)pen(`M670 -126Q${640+i*10} -200 ${620+i*17} ${-190+abs(3-i)*16}`,mix('#6a7a4a',c.w2,.35),5)};
const mon=(x,y,w,h,k,g,e)=>{box(x-7,y-7,w+14,h+14,'#191b2c',7,3,INK);clipBox(x,y,w,h,()=>{const m=['snow','bars','lot','studio','card','snow','woods','studio2','bars'][k];if(m==='card'){if(e.v('mon','')==='card')X.card(x,y,w,h,e.T,e.num('card',0));else{g.fillStyle='#10182c';g.fillRect(x,y,w,h)}}else if(m==='bars')X.bars(x,y,w,h);else if(m==='snow')X.snow(x,y,w,h,e.T+k,.8);
 else if(m==='lot'||m==='woods'){g.fillStyle=lin(0,y,0,y+h,'#0c1a30','#26425e');g.fillRect(x,y,w,h);g.fillStyle='#0a1420';for(let i=0;i<14;i++){const q=x+i*w/13;poly([[q-10,y+h*.75],[q,y+h*(.2+R(i+k)*.25)],[q+10,y+h*.75]],'#0a1420')}g.fillStyle='#1b2c40';g.fillRect(x,y+h*.72,w,h*.3);if(k===2)box(x+w*.1,y+h*.62,w*.24,h*.17,'#40566e',3)}
 else{const two=e.lw('two');g.fillStyle=lin(0,y,0,y+h,two>.5?'#16408a':'#6a5a7a',two>.5?'#0a1a40':'#2f2a44');g.fillRect(x,y,w,h);g.fillStyle=two>.5?'#4a90e8':'#c9b0b8';g.fillRect(x+w*.28,y+h*.14,w*.44,h*.62);if(two>.5&&k===3)at(x+w*(.5+wob(e.T*.5)*.1),y+h*.86,()=>X.wolf({t:e.T,flat:1}),.13)}
 g.fillStyle='#02030a2a';for(let i=0;i<h;i+=3)g.fillRect(x,y+i,w,1);g.fillStyle=lin(x,y,x+w,y+h,[0,'#ffffff30'],[.35,'#ffffff00']);g.fillRect(x,y,w,h)},5)};
X.dot=(x,y,s,e,v,mood)=>at(x,y,()=>{const g=K.g;box(-120,-92,240,176,'#cbbfa2',14,5,INK);box(-100,-74,200,118,'#0b1c18',18,5,INK);const on=e.num('dot',0);if(on){const c='#5dffa0',a=v,T=e.T;glow(0,-16,130,c,.35+a*.3);if(on===2){const tilt=sin(T*1.4)*.2;at(0,-16,()=>{oval(0,0,22+a*8,22-a*4,c);pen('M-58 -34Q-40 -48 -22 -34M22 -34Q40 -48 58 -34',c,5);pen(`M-40 34Q0 ${20-a*16} 40 34`,c,4);const k=(T*.8)%1;oval(44,-6+k*40,4,7,al('#9fd8ff',1-k))},1,tilt)}
  else if(on===3){at(0,-20,()=>{oval(0,8,24+a*8,24+a*6,c);fill('M-62 -10Q0 6 62 -10Q40 -22 30 -22L22 -50Q0 -40 -22 -50L-30 -22Q-40 -22 -62 -10Z',c,3,'#0b1c18');pen('M-26 -20Q0 -12 26 -20','#0b1c18',4)},1,wob(T*.6)*.1)}
  else if(on===4){const j=abs(sin(T*7))*(6+a*22);at(0,-10-j,()=>{oval(0,0,24,24,c);pen('M-24 0H24M0 -24V24M-17 -17Q-6 0 -17 17M17 -17Q6 0 17 17','#0b1c18',3)},1,T*2);text(['GO!','WOW!','YES!'][Math.floor(T*1.3)%3],62,30,24,c,{f:'BG'})}
  else if(X.moods&&X.moods[on])X.moods[on](T,a,c);
  else{oval(0,-16,20+a*12,20+a*12,c);oval(-6,-23,6,6,'#dfffee');for(let i=-5;i<=5;i++)if(i){const h=6+a*30*R(i*3+Math.floor(T*14));box(i*15-3+(i>0?12:-12),-16-h/2,6,h,al(c,.7),3)}}
  g.fillStyle='#02060522';for(let i=0;i<118;i+=4)g.fillRect(-100,-74+i,200,1.6)}for(let i=0;i<12;i++)box(-104+i*17.6,56,13,17,i===e.num('dot',0)-1?'#ffe27a':['#e2714a','#6fa8ea','#d4525c','#5fb88a'][i%4],3,2.4,INK);text('D.O.T.',84,-78,13,'#5a4a3a',{f:'BG'})},s);
const voice=e=>e.spk&&/^DOT/.test(e.spk.who)?(()=>{const m=e.spk.mouth,i=Math.floor((e.T-e.spk.t)*24);return m?(m[i]||0)/9:abs(sin(e.T*16))})():0;
const live=(g,e)=>{const {T}=e,two=e.lw('two');let k=0;for(let j=0;j<3;j++)for(let i=0;i<4;i++){if(i===3&&j===0)continue;mon(-424+i*136,-584+j*100,122,84,k++%9,g,e)}text('MASTER',45,-552,22,'#8fdcff',{f:'VT'});text(e.v('clock','12:52'),45,-520,38,'#ffb04a',{f:'VT'});glow(-160,-440,460,two>.5?'#3f8dff':'#8fb4e0',.18);
 for(const x of[-740,-600])for(let i=0;i<9;i++)for(let q=0;q<4;q++)if(sin(T*(1+R(i*4+q+x)*5)+q*2+i)>.2)oval(x+26+q*16,-524+i*53,4,4,['#5dffa0','#ffb04a','#ff5a52','#6fd0ff'][(i+q)%4]);
 // the flame that has to stay lit, in its glass
 X.flame(222,-462,.62,T,two>.5?1.7:1);pen('M196 -452V-548Q222 -564 248 -548V-452',al('#cfe6ff',.45),4);box(192,-462,60,10,'#8a7a5a',3,3,INK);X.lamps(286,-460,.92,e.num('lamps',e.out.night-1),T);if(e.v('lamps','')!==''&&e.since('lamps')<1.2&&e.num('lamps',0)>0){const q=286+(e.num('lamps',1)-1)*31.3;glow(q,-476,220*(1-e.since('lamps')/1.2),'#8fdcff',.9)}
 X.dot(420,-600,.62,e,voice(e))};
const front=(g,e)=>{const c=C[e.light]||C.work;// the desk Sam sits at
 const y=-168;poly([[-560,y+30],[180,y+30],[196,y+60],[-576,y+60]],drk(c.d,.3),4,INK);poly([[-520,y-8],[140,y-8],[180,y+32],[-560,y+32]],lit(c.d,.06),4,INK);box(-556,y+58,732,150,drk(c.d,.42),0,4,INK);for(let i=0;i<4;i++)box(-540+i*180,y+72,164,120,drk(c.d,.5),5,3,INK);
 for(let i=0;i<34;i++){const x=-500+i*18.4,on=sin(e.T*(1+R(i)*3)+i)>.1;box(x,y+2+((i%2)*10),11,7,on?['#ff6a5a','#5dffa0','#ffd04a','#6fd0ff'][i%4]:'#3a3448',2,1.6,INK)}for(let i=0;i<6;i++){pen(`M${-130+i*40} ${y+22}v-26`,'#22202f',5);box(-138+i*40,y-8+R(i)*12,16,10,'#e8e2d6',2,2,INK)}
 box(150,y-44,34,40,'#e8e2d6',5,3,INK);pen(`M184 ${y-36}q18 2 0 24`,'#e8e2d6',6);text('13',167,y-16,16,'#26345f',{f:'BG'})};
reg.SETS.control={bounds:[-760,-700,760,130],wide:[-20,-285,.86],still,live,front,res:1.6,spots:{dot:[420,-600,3.6],lamps:[390,-500,2.3],mons:[-160,-440,1.5]},
 ins:{dot(g,e){const c=e.lw('two')>.5?'#0c1738':'#2c2a48';g.fillStyle=lin(0,0,0,H,drk(c,.2),c);g.fillRect(0,0,W,H);for(let i=0;i<20;i++)pen(`M${i*50} 0V720`,al('#05060f',.25),4);X.dot(W/2,H/2+10,3.3*(1+e.it*.006),e,voice(e))},
  monwolf(g,e){g.fillStyle=lin(0,0,0,H,'#16408a','#071230');g.fillRect(0,0,W,H);const k=e.lw('work'),s=lerp(.95,1.75,k);g.fillStyle=mix('#3f7fe0','#fff3d6',k);g.beginPath();g.ellipse(W/2,360,430,330,0,0,7);g.fill();glow(W/2,300,520,mix('#2f7dff','#fff0c0',k),.5);at(W/2,650,()=>X.wolf({t:e.T,flat:k>.3,growl:1}),s*1.1);K.X.crt(g,e,'CAM 1  STUDIO A')},
  mongus(g,e){g.fillStyle=lin(0,0,0,H,'#1a2e48','#5a86a0');g.fillRect(0,0,W,H);X.pines(-20,W+20,430,330,'#142a3e',3,46);X.pines(-20,W+20,452,250,'#0c1c2c',8,52);g.fillStyle=lin(0,450,0,H,'#4a6a80','#24384a');g.fillRect(0,450,W,300);for(let i=0;i<6;i++)poly([[90+i*150,560],[100+i*150,560],[60+i*178,720],[40+i*178,720]],'#4a6478');at(230,640,()=>{box(-120,-110,210,84,'#3c5468',14,4,'#0a121c');box(90,-76,44,50,'#3c5468',8,4,'#0a121c');for(const x of[-70,80])oval(x,-22,24,24,'#0a121c')});if(+e.a[0])X.gus(690,472,.5,e.T,{c:'#02040a'});g.save();g.globalCompositeOperation='lighter';g.fillStyle='#1c4a44';g.globalAlpha=.6;g.fillRect(0,0,W,H);g.restore();K.X.crt(g,e,'CAM 4  PARKING LOT')}},
 lights:{work:{tint:[0,'#5a4a70',.10],key:[-1,'#9fc8ff',.2],rim:[-1,'#bfe0ff',.6],shade:.16},two:{tint:[0,'#12307a',.32],key:[-1,'#4fa8ff',.32],rim:[-1,'#8fe0ff',.95],shade:.25},dark:{tint:[0,'#131b45',.45],key:[-1,'#8fb4ff',.24],rim:[-1,'#9fc4ff',.85],shade:.3}}};
// seen on a security camera
X.crt=(g,e,label)=>{g.save();g.globalAlpha=.10;g.drawImage(K.grain()[Math.floor(e.T*12)%4],0,0,W,H);g.globalAlpha=.2;g.fillStyle='#02060a';for(let y=0;y<H;y+=5)g.fillRect(0,y,W,2);const b=((e.T*.2)%1.2-.1)*H;g.globalAlpha=.07;g.fillStyle='#fff';g.fillRect(0,b,W,60);g.restore();text(label,40,64,40,'#c8ffe4',{f:'VT',a:'left'});text(e.v('clock','1:12')+' AM',W-40,64,40,'#c8ffe4',{f:'VT',a:'right'});if(e.T%1<.6)oval(W-60,98,10,10,'#ff4a50')};
};
