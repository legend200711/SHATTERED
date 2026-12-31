// The places of "Still Here", 960x720. Every place is a function of time; `lit` picks the hour.
const A=require('./art.js');const W=960,H=720,{sin,cos,PI,floor,min,max}=Math;let g;const use=c=>{g=c;A.use(c)};
const R=i=>{const v=sin(i*127.1+11.7)*43758.5453;return v-floor(v)};
const rect=(x,y,w,h,c,r=0,ink=0)=>{g.beginPath();g.roundRect(x,y,w,h,r);if(c){g.fillStyle=c;g.fill()}if(ink){g.lineWidth=ink;g.strokeStyle=A.INK;g.stroke()}};
const grad=(x,y,w,h,...cs)=>{const q=g.createLinearGradient(0,y,0,y+h);cs.forEach((c,i)=>q.addColorStop(i/(cs.length-1),c));g.fillStyle=q;g.fillRect(x,y,w,h)};
const mul=(c,a=1)=>{g.save();g.globalCompositeOperation='multiply';g.globalAlpha=a;g.fillStyle=c;g.fillRect(-200,-200,W+800,H+400);g.restore()};
const fill=(c,a=1)=>{g.save();g.globalAlpha=a;g.fillStyle=c;g.fillRect(-200,-200,W+400,H+400);g.restore()};
const lamp=(x,y,r,c='#ffcf8a',a=.55)=>{g.save();g.globalCompositeOperation='screen';A.soft(x,y,r,c,a);g.restore()};
const text=(s,x,y,z,c='#fff',o={})=>{g.font=`${z}px ${o.i?'LI':'LR'}`;g.textAlign=o.a||'center';g.textBaseline='alphabetic';if(o.ink){g.lineJoin='round';g.lineWidth=o.w||6;g.strokeStyle=o.ink;g.strokeText(s,x,y)}g.fillStyle=c;g.fillText(s,x,y)};
const SKY={night:['#141c36','#2a3558'],late:['#0f1630','#1d2745'],dawn:['#7d8fb0','#e9b48f'],day:['#a9c9dc','#e6eee8'],gray:['#8b96a3','#b9c0c4'],dusk:['#6c5a86','#f0a06e'],clear:['#8fc0de','#fbe7c8']};
const BLD={night:['#1b2442','#222c4d'],late:['#121a33','#18213e'],dawn:['#6b7490','#7f829a'],day:['#8fa9ba','#a3bac6'],gray:['#707a86','#7f8994'],dusk:['#57456c','#6b5278'],clear:['#9db9c8','#b4cad2']};
// skyline between x and x+w; lights = share of lit windows
function city(x,y,w,h,lit,o={}){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();grad(x,y,w,h,...SKY[lit]);const dk=lit==='night'||lit==='late',sh=o.shift||0;
 if(dk)for(let i=0;i<40;i++)A.ell(x+R(i)*w,y+R(i+50)*h*.55,1.2,1.2,'#ffffff88');if(o.sun)lamp(x+w*o.sun[0],y+h*o.sun[1],h*.6,'#ffe2a8',.9);
 for(const L of[0,1]){const n=16,bw=(o.bw||w/9)*(L?1:.8);for(let i=-1;i<n;i++){const id=i+floor(sh*(L?1:.5)/bw),bx=x+i*bw-(sh*(L?1:.5))%bw,bh=h*(.22+R(id*3+L*40)*.38)*(L?.85:1.15);if(bx>x+w||bx+bw<x)continue;rect(bx,y+h-bh,bw-bw*.06,bh+4,BLD[lit][L?0:1]);
  const cs=max(6,bw*.16);for(let r=0;r<bh/(cs*2.1)-1;r++)for(let c=0;c<3;c++){const k=R(id*17+r*5+c*3+L*9),on=k<(o.lights??(dk?.22:0));g.fillStyle=on?(k<.03?'#9fd0ff':'#ffd890'):dk?'#0d142a66':'#ffffff22';g.fillRect(bx+bw*.14+c*bw*.27,y+h-bh+cs+r*cs*2.1,cs,cs*1.25)}}}
 if(o.rain)for(let i=0;i<(o.drops||90);i++){const v=(R(i)+(o.t||0)*(.9+R(i+9)*.5))%1,px=x+R(i+3)*w*1.1-v*w*.05,py=y-40+v*(h+80);A.line(`M${px} ${py}l${-h*.012} ${h*.06}`,1.6,'#cfe0f29a')}
 g.restore()}
const windowAt=(x,y,w,h,lit,o={})=>{city(x,y,w,h,lit,o);rect(x,y,w,h,0,4);g.lineWidth=10;g.strokeStyle=o.frame||'#453a48';g.strokeRect(x,y,w,h);g.beginPath();g.moveTo(x+w/2,y);g.lineTo(x+w/2,y+h);g.moveTo(x,y+h*.5);g.lineTo(x+w,y+h*.5);g.lineWidth=6;g.stroke();rect(x-14,y+h+3,w+28,12,o.frame||'#453a48',3)};
function digital(x,y,s,txt,c='#8fd0ff'){g.save();g.translate(x,y);g.scale(s,s);rect(-70,-34,140,68,'#23232e',12,3);rect(-60,-25,120,50,'#0c1018',6);g.font='38px LR';g.textAlign='center';g.textBaseline='alphabetic';g.fillStyle=c;g.fillText(txt,0,13);g.restore()}
// his room: the bed runs along the wall, the window is on the right
function bedroom(t,lit='night',o={}){const dk=lit==='night'||lit==='late';grad(-100,-100,W+200,760,'#6f7690','#8b8aa0');rect(-100,600,W+200,300,'#5c4a4c');for(let i=0;i<7;i++)A.line(`M-100 ${618+i*18}H1100`,1.4,'#00000022');
 windowAt(560,80,300,250,lit,{t,...o});rect(130,110,120,150,'#4a4f68',4,3);A.line('M160 220Q190 130 220 190',5,'#c79a5b');A.ell(174,222,10,8,'#c79a5b');
 for(let i=0;i<4;i++)rect(286+i*32,150+R(i)*8,26,110-R(i)*8,['#8a5a50','#5f7068','#b08d57','#4e5b7a'][i],3,2);rect(276,260,146,10,'#4a3a3c',2);
 rect(60,400,24,240,'#3f3034',8,3);rect(70,470,640,110,'#4b3c42',10,3);rect(76,440,630,66,'#cfc6c4',22,3);rect(290,434,416,96,'#49577a',22,3);A.line('M320 470Q480 490 690 466',3,'#38446180');rect(96,408,150,54,'#e6dfdc',22,3);
 rect(752,470,120,150,'#4b3c42',6,3);A.line('M762 530H862',3,A.INK);digital(812,440,.72,o.clock||'3:07',o.dim?'#4f6a86':'#8fd0ff')}
function kitchen(t,lit='gray',o={}){const day=lit==='clear';grad(-100,-100,W+200,900,day?'#e9d8b8':'#a3a8ae',day?'#f3e6cc':'#b5b6b6');rect(40,60,250,170,day?'#b98e66':'#80777a',6,3);rect(165,60,2,170,A.INK);rect(150,140,8,30,'#eee',4);rect(174,140,8,30,'#eee',4);
 rect(690,60,220,520,day?'#eef0ea':'#a9b2b8',14,3);A.line('M690 260H910',3);rect(706,180,9,56,'#777',4);rect(706,290,9,90,'#777',4);rect(770,310,70,86,'#fff8e8',2,2);A.line('M782 330h44M782 346h44M782 362h30',3,'#8a93a6');A.ell(805,310,7,7,'#c8553d');
 rect(330,90,240,8,'#7a5a48',2);for(let i=0;i<4;i++)rect(350+i*52,58-R(i)*8,30,34+R(i)*8,['#c8553d','#7f9a97','#e0b45c','#6b7a9c'][i],6,2)}
const plate=(x,y,w,c='#e8e4dc')=>{A.draw(`M${x-w} ${y}Q${x} ${y+20} ${x+w} ${y}L${x+w} ${y-7}Q${x} ${y+7} ${x-w} ${y-7}Z`,c,2.4)};
const mug=(x,y,c)=>{rect(x-20,y-44,40,44,c,6,2.6);g.lineWidth=6;g.strokeStyle=c;g.beginPath();g.arc(x+22,y-22,11,-1.4,1.4);g.stroke()};
function counter(o={}){rect(-100,560,W+200,300,'#7a5f50',0,3);rect(-100,548,W+200,26,'#d8d0c4',4,3);rect(300,556,360,30,'#9aa3a8',10,3);A.line('M480 550V486Q480 452 516 456Q540 460 538 484',12,A.INK);A.line('M480 550V486Q480 452 516 456Q540 460 538 484',8,'#c5ccd0');
 if(o.pile){for(let i=0;i<8;i++)plate(400+R(i)*14-7,556-i*13,70-i*2,i%3?'#e8e4dc':'#c3cdd0');mug(620,552,'#b9674a');mug(664,552,'#7f9a97');mug(640,508,'#e0c98a');rect(236,506,70,46,'#6b6f78',6,3);A.line('M236 516h-54',9,'#3b3b45');for(let i=0;i<4;i++)plate(735,552-i*12,54)}
 if(o.rack){rect(690,500,200,50,0,6,4);for(let i=0;i<5;i++){A.ell(720+i*32,490,13,42,'#3b2530');A.ell(720+i*32,490,10.5,39.5,i%2?'#e8e4dc':'#c3cdd0')}}}
// where he makes music. glow = how alive it is 0..1.3
function studio(t,o={}){const G=o.glow??.6;grad(-100,-100,W+200,900,'#3c3a4e','#57506a');for(let i=0;i<6;i++)for(let j=0;j<3;j++){rect(40+i*56,50+j*56,52,52,(i+j)%2?'#2f2d3e':'#37344a',4);if((i+j)%2)A.line(`M${46+i*56} ${66+j*56}h40m-40 12h40m-40 12h40`,2,'#4a465e')}
 windowAt(640,60,250,200,o.lit||'night',{t,...(o.win||{})});rect(-100,590,W+200,300,'#4a3b40');rect(40,430,400,20,'#8a6650',4,3);rect(60,450,16,160,'#6b4d3e',2,3);rect(404,450,16,160,'#6b4d3e',2,3);
 rect(110,270,220,130,'#20202b',8,3);rect(120,280,200,110,'#141722',4);rect(206,400,28,30,'#20202b');for(let i=0;i<38;i++){const h=(8+R(i)*40)*(.25+G*.75)*(.8+.2*sin(t*2+i));g.fillStyle=G>.2?['#e0a45c','#7fb5b0','#cb7d5e'][i%3]:'#5a6070';g.fillRect(128+i*5,335-h/2,3.2,h)}
 rect(70,412,300,20,'#e9e4dc',3,3);for(let i=0;i<20;i++){A.line(`M${85+i*15} 414V430`,1.5);if(![2,6,9,13,16].includes(i%17))rect(80+i*15,412,8,10,'#20202b')}
 A.line('M400 430V340L372 316',5,'#2a2830');A.draw('M352 300L392 318L374 344L338 322Z','#c79a5b',3);if(G>.1)lamp(364,360,300,'#ffc27a',.5*G)}
// the friend's chair, with the jacket
function chair(x,y,s,o={}){g.save();g.translate(x,y);g.scale(s,s);A.line('M0 150V230M0 230L-60 262M0 230L60 262M0 230V268',9,A.INK);A.line('M0 150V230M0 230L-60 262M0 230L60 262M0 230V268',5,'#5a5866');rect(-78,118,156,36,'#3f4358',16,3);rect(-66,-60,132,160,'#4b5068',24,3);
 if(!o.bare){A.draw('M-74-66C-40-84 40-84 74-66C92-40 98 30 96 96C84 106 66 104 60 96L56 10L52 122C20 130-20 130-52 122L-56 10L-60 96C-66 104-84 106-96 96C-98 30-92-40-74-66Z','#8c4a3f',3);A.draw('M-34-78C-20-56 20-56 34-78C40-66 36-56 28-48C10-38-10-38-28-48C-36-56-40-66-34-78Z','#d9c9a8',2.6);A.line('M0-42V124',3,'#5d2f2a');A.line('M-40 60h26M14 60h26',4,'#5d2f2a');for(let i=0;i<3;i++)A.ell(8,-10+i*36,4,4,'#d9b45c');A.draw('M36-26l9 5 9-5-3 10 7 7-10 1-4 9-4-9-10-1 7-7Z','#e0b45c',2)}
 g.restore()}
// a phone held up to the camera; inside(x,y,w,h) draws the screen
function phone(x,y,s,draw,o={}){g.save();g.translate(x,y);g.rotate(o.r||0);g.scale(s,s);if(o.hand)A.draw('M-60 520C-150 420-190 300-170 180C-160 120-128 130-126 190L-100 330L150 330C170 280 176 250 170 214C196 200 206 240 200 290C206 400 150 470 130 540Z','#c98f68',3);
 rect(-130,-250,260,520,'#17171f',34,4);g.save();g.beginPath();g.roundRect(-118,-236,236,492,24);g.clip();draw();g.restore();rect(-34,-228,68,14,'#17171f',7);
 if(o.hand){A.draw('M108 96C94 74 114 54 138 76L196 180C222 260 214 400 150 540L128 540L132 262L138 170Z','#c98f68',3);for(let i=0;i<3;i++)A.draw(`M-150 ${120+i*58}C-150 ${96+i*58}-96 ${100+i*58}-98 ${122+i*58}C-98 ${142+i*58}-140 ${150+i*58}-150 ${146+i*58}Z`,'#c98f68',2.6)}
 g.restore()}
module.exports={use,W,H,R,rect,grad,mul,fill,lamp,text,city,windowAt,digital,bedroom,kitchen,plate,mug,counter,studio,chair,phone};
