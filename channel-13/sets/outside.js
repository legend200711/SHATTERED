// Outside: the station, the parking lot, the woods and the tower. Lights: dusk, night, two, dawn, day.
module.exports=(reg,K,Q,ACT)=>{const {W,H,sin,cos,PI,min,max,abs,clamp,lerp,sm,R,wob,mix,al,lit,drk,lin,box,poly,oval,pen,fill,at,clip,clipBox,glow,alpha,text,X}=K,INK='#120d1c';
const C={dusk:{s:['#2b2a5e','#8a4a7c','#f08a5a','#ffcf8a'],t1:'#4a3560',t2:'#2f2548',t3:'#1c1a36',w:'#6a4a5e',wd:'#4b3248',g:'#4a4058',g2:'#262238',st:.25,win:1},night:{s:['#070b22','#101a40','#1d2c5c','#33457c'],t1:'#16204a',t2:'#0f1738',t3:'#0a0f26',w:'#2b3358',wd:'#1b2142',g:'#1c2342',g2:'#0c1024',st:1,win:1},
 two:{s:['#04102e','#0a2660','#15479c','#3a86dc'],t1:'#0f2c66',t2:'#0a1f4c',t3:'#061334',w:'#203a74',wd:'#132552',g:'#17306a',g2:'#081230',st:1,win:0},dawn:{s:['#4a5a98','#a87aa8','#ffab84','#ffe6b4'],t1:'#7a628c',t2:'#544870',t3:'#372f54',w:'#8a6a78',wd:'#634a5e',g:'#6e6078',g2:'#3a3250',st:.1,win:1},day:{s:['#5fb0e8','#8fcdf2','#c4e6f6','#eaf6f2'],t1:'#6fa07a',t2:'#4f8464',t3:'#38684f',w:'#c08a76',wd:'#9a6a5c',g:'#8d8a94',g2:'#6b6878',st:0,win:0}};
const TX=720;
const still=(g,n)=>{const c=C[n]||C.night;g.fillStyle=lin(0,-1250,0,-120,[0,c.s[0]],[.45,c.s[1]],[.82,c.s[2]],[1,c.s[3]]);g.fillRect(-1400,-1250,2800,1400);if(c.st)alpha(c.st,()=>X.stars(g,-1400,-1240,1400,-420,170));
 if(n==='night'||n==='two')X.moon(-900,-960,54);
 if(n==='dusk'||n==='dawn')for(let i=0;i<7;i++){const x=-1300+i*430+R(i)*120,y=-520-R(i*3)*380;for(let j=0;j<4;j++)oval(x+j*60,y+R(i+j)*18,90-j*8,11,al(lit(c.s[2],.25),.28))}
 g.fillStyle=mix(c.t1,c.s[2],.35);g.beginPath();g.moveTo(-1400,-90);for(let i=0;i<=28;i++)g.lineTo(-1400+i*100,-250-sin(i*.6)*46-sin(i*1.7+1)*24);g.lineTo(1400,-90);g.fill();
 X.pines(-1420,1420,-100,300,c.t1,1,50);X.pines(-1420,1420,-84,240,c.t2,5,44);
 // the tower
 const T=c.t3,top=-1130;for(const q of[-1,1])pen(`M${TX+q*92} -84L${TX+q*13} ${top}`,T,11,'butt');for(let i=0;i<13;i++){const u=i/13,v=(i+1)/13,a=lerp(92,13,u),b=lerp(92,13,v),y=lerp(-84,top,u),z=lerp(-84,top,v);pen(`M${TX-a} ${y}L${TX+b} ${z}M${TX+a} ${y}L${TX-b} ${z}M${TX-b} ${z}L${TX+b} ${z}`,T,5)}pen(`M${TX} ${top}L${TX} ${top-70}`,T,7);for(const y of[-860,-700]){oval(TX+34,y,30,40,mix(T,'#8a90b0',.25),0,4,INK);pen(`M${TX+34} ${y}L${TX+62} ${y-8}`,INK,5)}
 // ground
 g.fillStyle=lin(0,-90,0,130,c.g,c.g2);g.fillRect(-1400,-90,2800,240);X.pines(860,1420,-60,330,c.t3,9,60);X.pines(-1420,-1010,-60,310,c.t3,12,60);
 for(let i=0;i<120;i++){const x=-1400+R(i*3)*2800,y=-88+R(i*7)*14;pen(`M${x} ${y}l${(R(i)-.5)*8} ${-8-R(i*2)*14}`,c.t3,3)}
 for(let i=-6;i<7;i++)poly([[i*210,-30],[i*210+10,-30],[i*250+20,60],[i*250,60]],al('#e8e2d0',n==='day'?.5:.2));
 for(let i=0;i<30;i++)oval(-1300+R(i*5)*2600,-60+R(i*9)*180,20+R(i)*50,3+R(i*2)*4,al(c.g2,.5));
 // the fence and a sign by the road
 for(let i=0;i<9;i++)pen(`M${470+i*62} -78L${470+i*62} -150`,mix(T,'#7a7f9a',.2),5);for(const y of[-140,-112])pen(`M470 ${y}L966 ${y}`,mix(T,'#7a7f9a',.2),3);
 // the station
 X.brick(-640,-392,900,316,c.w,c.wd);g.fillStyle=lin(-640,0,260,0,al('#05060f',.28),[.4,al('#05060f',0)],al('#05060f',.18));g.fillRect(-640,-392,900,316);box(-660,-416,940,30,drk(c.w,.3),5,5,INK);box(-640,-90,900,14,drk(c.w,.45),0,3,INK);
 for(const x of[-560,-380]){box(x,-300,130,104,'#141a30',4,6,INK);g.fillStyle=n==='two'?'#1d3f86':c.win?'#1c2748':'#8fb8cc';g.fillRect(x+6,-294,118,92);pen(`M${x+65} -300V-196M${x} -248H${x+130}`,INK,5);for(let k=0;k<11;k++)pen(`M${x+8} ${-288+k*8}L${x+122} ${-288+k*8}`,al('#a9b2cc',.18),2.4)}
 box(-160,-330,250,250,drk(c.wd,.2),6,6,INK);for(const q of[0,1]){box(-150+q*118,-318,112,240,mix('#3f5a86',c.wd,.45),4,4,INK);box(-136+q*118,-300,84,130,n==='two'?'#2a62c0':c.win?'#5a5470':'#9ac0d0',4,4,INK);box(-46+(q?14:-10),-160,8,50,'#c7b48a',3,2,INK)}
 poly([[-190,-344],[120,-344],[140,-316],[-210,-316]],'#a8434a',5,INK);for(let i=0;i<6;i++)poly([[-190+i*52,-344],[-164+i*52,-344],[-166+i*58,-316],[-195+i*58,-316]],'#e8ddc8');pen('M-190 -344L120 -344L140 -316L-210 -316Z',INK,4);
 box(-250,-190,54,110,'#7d8396',6,4,INK);box(-242,-180,38,28,'#cfd6e4',3,2.4,INK);text('NEWS',-223,-160,14,'#2a3048',{f:'BG'});
 for(const[x,w]of[[-520,70],[-400,46]]){box(x,-452,w,38,mix(T,'#7a7f9a',.3),4,4,INK);pen(`M${x+8} -434H${x+w-8}`,INK,3)}
 pen('M150 -414L150 -500M150 -500L120 -540M150 -500L186 -530',mix(T,'#7a7f9a',.3),6);
 // their van
 at(-930,-14,()=>{oval(0,4,190,16,al('#05060f',.4));fill('M-170 -24L-170 -128Q-168 -150 -146 -150L60 -150Q84 -150 98 -128L126 -86L164 -74Q176 -70 176 -54L176 -24Z',mix('#d9785a',c.w,.35),6,INK);fill('M-170 -70L176 -58L176 -24L-170 -24Z',mix('#f2e3c8',c.w,.35),4,INK);for(const[x,w]of[[-150,78],[-58,78]])box(x,-134,w,44,'#27365c',7,4,INK);fill('M34 -134L62 -134Q74 -134 82 -120L102 -90L34 -90Z','#27365c',4,INK);for(const x of[-100,110]){oval(x,-22,34,34,'#191a28',0,5,INK);oval(x,-22,14,14,'#aab2c4',0,3,INK)}box(164,-60,16,16,'#ffe9b0',4,3,INK);pen('M20 -86V-34M-60 -82V-30',INK,3)})};
const live=(g,e)=>{const {T,t}=e,nt=e.lw('night')+e.lw('two')+e.lw('dusk')*.8;
 const s=e.num('neon',e.light==='day'?0:1);at(-420,-470,()=>{},1);
 // the big sign on the roof
 for(const q of[-420,-300,-180,-60])pen(`M${q} -416V-446`,INK,6);box(-452,-560,420,116,'#1c2140',14,5,INK);text('CHANNEL',-300,-478,58,mix('#5a6288','#dff4ff',s*(.8+.2*(sin(T*23)*sin(T*1.7)>.3?0:1))),{f:'MO'});text('13',-96,-470,82,mix('#5a6288','#8fe0ff',s),{f:'BG'});if(s)glow(-240,-502,330,'#4aa8ff',.4*s,.6);
 // the light on the tower
 const b=e.v('blink','')!==''?e.num('blink',1):(T%2.4<.5?1:.08);oval(TX,-1204,11,11,mix('#5a2028','#ff5a52',b),0,3,INK);glow(TX,-1204,170,'#ff4a44',b);
 const on=e.num('inside',nt>.5?1:0);if(on){for(const x of[-560,-380])alpha(.65*on,()=>{g.fillStyle='#ffd28a';g.fillRect(x+6,-294,118,92)});glow(-34,-240,240,'#ffc07a',.5*on);X.beam(-30,-90,90,-30,60,220,'#ffcf90',.22*on)}
 if(e.num('gus',0)){const p=[[1010,-84,.6],[520,-70,.72],[720,-62,.8]][e.num('gus',0)-1]||[1010,-84,.6];X.gus(p[0],p[1],p[2],T)}
 if(e.lw('two')>.01)X.dust(T,-1300,-800,1300,40,60,'#9fd4ff',.7*e.lw('two'));else if(nt>.3)for(let i=0;i<14;i++){const a=max(0,sin(T*1.3+i*2.3));oval(-1200+R(i)*2400+wob(T*.3,i)*40,-130+R(i*3)*120+wob(T*.4,i+9)*20,3,3,al('#ffe88a',a));glow(-1200+R(i)*2400+wob(T*.3,i)*40,-130+R(i*3)*120+wob(T*.4,i+9)*20,20,'#ffe88a',a*.6)}};
// the tall dark man. Only a shape, for a long time
X.gus=(x,y,s,t=0,o={})=>at(x,y,()=>{const c=o.c||'#04050d';oval(0,4,110,14,al('#000000',.4));fill('M-34 0L-40 -260L-66 -470C-74 -560 -40 -586 0 -588C40 -586 74 -560 66 -470L40 -260L34 0L8 0L0 -250L-8 0Z',c);fill(`M-68 -520C-92 -420 -90 -320 -78 -262L-56 -262C-58 -330 -52 -420 -44 -500ZM68 -520C92 -420 90 -320 78 -262L56 -262C58 -330 52 -420 44 -500Z`,c);fill('M-60 -540L-72 -150L72 -150L60 -540Z',c);oval(0,-628,32,42,c);fill('M-66 -646Q0 -662 66 -646L64 -638Q0 -650 -64 -638ZM-34 -648C-38 -700 -24 -712 0 -706C24 -712 38 -700 34 -648Z',c);if(o.eyes)if(o.wave)pen(`M66 -500L118 -560L${128+sin(t*7)*22} -650`,c,24);if(o.eyes)for(const q of[-1,1])glow(q*12,-632,16,'#cfe6ff',.8)},s);
reg.SETS.ext={bounds:[-1400,-1250,1400,130],wide:[0,-330,.78],still,live,res:1.15,spots:{tower:[720,-830,.86],trees:[1010,-260,1.3],van:[-900,-120,1.9],doors:[-34,-240,1.5],roof:[-240,-480,1.5]},
 lights:{dusk:{tint:[0,'#8a3a5a',.14],key:[1,'#ffb070',.34],rim:[1,'#ffd09a',.9],shade:.2},night:{tint:[0,'#131b45',.42],key:[-1,'#8fb4ff',.22],rim:[-1,'#a8c8ff',.85],shade:.3},two:{tint:[0,'#12307a',.36],key:[1,'#4fa8ff',.3],rim:[1,'#8fe0ff',.95],shade:.28},dawn:{tint:[0,'#a05a50',.10],key:[1,'#ffd0a0',.3],rim:[1,'#ffe8c0',.9],shade:.1},day:{tint:[0,'#ffffff',0],key:[1,'#fff3d0',.2],rim:[1,'#ffffff',.55],shade:.06}}};
};
