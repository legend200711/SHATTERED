// The owner's characters, kept for new shows: thin soft lines, quiet colors. README.md says who is who, cast.jpg shows them.
// person('DEE', x, y, scale, {e:{open,look,brow,smile,talk,laugh,grin,tired,tear}, tilt, nod, arms, sit, ...}); use(ctx) comes first.
// Origin = middle of the face. A head is about 190 tall and a whole person about 1330, so a close-up is just a bigger scale.
const {Path2D,createCanvas}=require('@napi-rs/canvas');
const OFF=createCanvas(960,720),og=OFF.getContext('2d');
let g;const use=c=>{g=c};const {sin,PI,min,max}=Math;
const INK='#3b2530';
const P=d=>new Path2D(d);
const draw=(d,fill,ink=3,col=INK)=>{const p=P(d);if(fill){g.fillStyle=fill;g.fill(p)}if(ink){g.lineJoin=g.lineCap='round';g.lineWidth=ink;g.strokeStyle=col;g.stroke(p)}};
const inside=(d,f)=>{g.save();g.clip(P(d));f();g.restore()};
const line=(d,w=3,c=INK)=>draw(d,0,w,c);
const ell=(x,y,a,b,c,r=0)=>{g.beginPath();g.ellipse(x,y,a,b,r,0,PI*2);g.fillStyle=c;g.fill()};
const soft=(x,y,r,c,a=1,sy=1)=>{g.save();g.translate(x,y);g.scale(1,sy);const q=g.createRadialGradient(0,0,0,0,0,r);q.addColorStop(0,c);q.addColorStop(1,c.slice(0,7)+'00');g.globalAlpha*=a;g.fillStyle=q;g.fillRect(-r,-r,r*2,r*2);g.restore()};
const both=f=>{f(1);g.save();g.scale(-1,1);f(-1);g.restore()};

const LOOK={
 CHRIS:{skin:'#c98f68',shade:'#a56a4c',lip:'#8f4f42',hair:'#2a1d1f',hair2:'#4d3836',iris:'#5a3a26',iris2:'#9a6a40',top:'#5f7068',top2:'#46544f',top3:'#73857b',pants:'#3b4256',pants2:'#2b3042',shoe:'#d9d2c4',jaw:1},
 MARIA:{skin:'#cf966e',shade:'#ad7152',lip:'#a5524c',hair:'#4a2c25',hair2:'#7b4d3b',iris:'#4b3a22',iris2:'#8f7440',top:'#b9674a',top2:'#934b38',top3:'#cb7d5e',pants:'#46424f',pants2:'#322f3b',shoe:'#5d3f33',jaw:0}};

Object.assign(LOOK,{
 COWORKER:{base:'CHRIS',skin:'#8a5a3e',shade:'#6b4230',lip:'#5d332b',hair:'#17110f',hair2:'#2f2522',iris:'#3a2418',iris2:'#6d4730',top:'#5a6f94',top2:'#435474',top3:'#6b80a5',pants:'#3a3a44',pants2:'#2a2a33',shoe:'#444',clean:1},
 DOCTOR:{base:'MARIA',skin:'#e0b493',shade:'#bd8c6c',lip:'#a0605a',hair:'#8d8a92',hair2:'#b9b6bd',iris:'#3c5568',iris2:'#7fa0b0',top:'#eef0ee',top2:'#c6cdd0',top3:'#f8f9f7',pants:'#3f4656',pants2:'#2f3543',shoe:'#333',knit:'#6f8fa6',knit2:'#557389',glasses:1,noscarf:1}});
const FACE={CHRIS:'M-70-20C-71 18-70 44-60 64C-46 86-24 102 0 102C24 102 46 86 60 64C70 44 71 18 70-20C68-74 38-98 0-98C-38-98-68-74-70-20Z',
 MARIA:'M-66-20C-68 18-62 42-46 64C-32 82-14 95 0 95C14 95 32 82 46 64C62 42 68 18 66-20C64-72 36-96 0-96C-36-96-64-72-66-20Z'};

// e: open 0..1 (eyelids), look [-1..1, -1..1], brow -1 worried .. 1 lifted, smile -1..1, talk 0..1, tired 0..1, tear, turn -1..1
// also: mad 0..1 (brows pulled down in the middle), pup (size of the dark of the eye, 1 = normal), mouth (a function that draws its own mouth: mouth(68, ell, line, draw, inside))
function face(who,e={}){const c=LOOK[who],B=c.base||who,m=B==='MARIA',F=FACE[B],open=e.open??.8,lk=e.look||[0,0],tn=(e.turn||0)*13,br=e.brow||0,sm=e.smile||0,tk=e.talk||0,la=e.laugh||0,gr=e.grin||0,up=e.up||0;
 both(()=>{draw('M-64-6C-82-16-86 8-78 24C-74 36-66 38-62 32Z',c.shade,2.6)});
 draw(F,c.skin,3);
 inside(F,()=>{g.fillStyle=c.shade+'88';g.fill(P('M80-90L80 110L-6 110C34 92 52 58 56 22C58-6 56-30 50-60Z'));g.fillStyle=c.shade+'77';g.fill(P('M-80-100L80-100L80-24C40-46-30-46-80-20Z'));
  if(!m&&!c.clean){const J='M-80 18C-62 30-54 50-36 58C-22 54-10 53 0 53C10 53 22 54 36 58C54 50 62 30 80 18L80 120L-80 120Z';g.fillStyle='#4a343033';g.fill(P(J));inside(J,()=>{for(let i=0;i<230;i++){const a=sin(i*12.9)*43758.5,b=sin(i*78.2)*12543.1,x=(a-Math.floor(a))*150-75,y=22+(b-Math.floor(b))*82;if(Math.abs(x)<20&&y>58&&y<80)continue;line(`M${x} ${y}l${x*.02} 3.4`,1.3,'#33232477')}})}
  soft(-40+tn,42,28,'#d8604e',m?.3:.13);soft(42+tn,42,28,'#d8604e',m?.3:.13)});
 if(e.full||e.puff){const q=min(1,e.full||e.puff);draw(m?`M-60 26C${-64-16*q} 36 ${-62-16*q} 74 -34 82`:`M-64 26C${-68-16*q} 36 ${-66-16*q} 78 -40 88`,c.skin,2.8);soft(-54,54,18,'#d8604e',.3)}
 if(up>.02)inside(F,()=>{g.globalAlpha=min(1,up);g.fillStyle=c.shade+'aa';g.fill(P(`M-80 40C-58 78-34 ${m?82:88} 0 ${m?82:88}C34 ${m?82:88} 58 78 80 40L80 120L-80 120Z`));line(`M-34 ${m?78:83}Q0 ${m?88:95} 34 ${m?78:83}`,2.2,'#7a463888')}); // head back: under the chin
 g.save();g.translate(tn,-up*13);
 for(const s of[-1,1]){g.save();g.translate(s*(m?31:32)-tn*.12*s,8);g.scale(s,1);
  const w=m?21:20,h=(m?19:16)*open,lid=-h*.9;
  if(e.tired){soft(0,17,23,'#5a3550',.62*e.tired,.42);line(`M${-w+5} 17Q0 ${23} ${w-4} 15`,1.8,'#6d3f48aa')}
  if(open<.12){const hp=sm>.4||la>.3;line(`M${-w} ${hp?6:4}Q0 ${hp?-9-la*3:12} ${w} ${hp?5:2}`,4.4+la*.6);if(la>.3){line(`M${w+4} ${2}l8 -5M${w+5} 8l8 1`,1.8,'#6d3f48aa');line(`M${-w+2} 21Q2 ${13} ${w+4} 21`,2.2,c.shade)}}
  else{const E=`M${-w} 5Q${-w*.45} ${lid} ${w*.25} ${lid}Q${w*.85} ${lid*.8} ${w+1} 0Q${w*.5} ${h*.62+3} 0 ${h*.62+4}Q${-w*.7} ${h*.5+4} ${-w} 5Z`;
   draw(E,'#f7f0ea',0);inside(E,()=>{const x=lk[0]*8*s,y=-1+lk[1]*5;const q=g.createLinearGradient(0,y-13,0,y+13);q.addColorStop(0,'#22140f');q.addColorStop(.5,c.iris);q.addColorStop(1,c.iris2);const pu=e.pup??1;ell(x,y,11.5*pu,13.5*pu,q);ell(x,y,5*pu,6*pu,'#150c0c');ell(x-4*s,y-5,3.3,3.8,'#fff');ell(x+4*s,y+5,1.7,1.8,'#ffffffaa');g.fillStyle='#4a2a3a55';g.fillRect(-40,lid-4,80,7)});
   line(`M${-w} 5Q${-w*.45} ${lid} ${w*.25} ${lid}Q${w*.85} ${lid*.8} ${w+(m?5:2)} ${m?-3:0}`,m?4.8:4);line(`M${-w*.4} ${h*.62+4}Q${w*.3} ${h*.62+5} ${w*.75} ${h*.4+2}`,1.6);
   line(`M${-w*.6} ${lid-5}Q${w*.2} ${lid-9} ${w*.9} ${lid-1}`,1.6,'#6d3f4899')}
  const by=-29-br*3+(1-open)*3,inn=by+(br<0?br*8:2)+(e.mad||0)*13,out=by+(br<0?-br*3:1)-(e.mad||0)*3;
  draw(`M-22 ${inn+3}Q-2 ${by-9} 25 ${out+1}Q0 ${by-(m?4:2)} -21 ${inn+(m?7:9)}Z`,c.hair,1,c.hair);
  if(e.tear){g.globalAlpha=e.tear;line(`M4 ${h*.62+8}Q9 34 5 ${46}`,3.4,'#e8f6ff');ell(5,49,3.6,5,'#e8f6ff');g.globalAlpha=1}
  g.restore()}
 line(`M${4+tn*.3} 24Q${11+tn*.4} 37 ${8+tn*.3} 42Q3 47 -5 44`,2.4,'#7a4638');
 const my=68;
 if(e.mouth)e.mouth(my,ell,line,draw,inside);
 else if(la>.04){const w=(m?18:19)+8*la,o=8+(m?21:24)*la,t=my-6-4*la,M=`M${-w} ${t}Q0 ${t+10} ${w} ${t}C${w+2} ${t+o*.8} ${w*.6} ${t+o+5} 0 ${t+o+5}C${-w*.6} ${t+o+5} ${-w-2} ${t+o*.8} ${-w} ${t}Z`; // a real laugh
  draw(M,'#54202a',3);inside(M,()=>{ell(0,t+o+7,w*.66,4+o*.42,'#d0706a');if(e.full){for(const[x,y,q]of[[-9,.5,.3],[4,.62,-.4],[13,.44,.8],[-1,.36,.1]]){g.save();g.translate(x,t+4+o*y);g.rotate(q);g.fillStyle='#ecc760';g.strokeStyle='#a9802c';g.lineWidth=1.4;g.beginPath();g.roundRect(-8,-4,16,8,2);g.fill();g.stroke();g.restore()}}g.fillStyle='#fbf5ee';g.fill(P(`M${-w-4} ${t-8}L${w+4} ${t-8}L${w+4} ${t}Q0 ${t+21+7*la} ${-w-4} ${t}Z`))});draw(M,0,3);
  for(const s of[-1,1]){line(`M${s*(w+3)} ${t-11}Q${s*(w+12)} ${t+1} ${s*(w+7)} ${t+15}`,2.2,c.shade);line(`M${s*(w-1)} ${t-3}q${s*4} -1 ${s*5} -5`,2.6,'#5d2f30')}
  }
 else if(gr>.04){const w=22+4*gr,t=my-4-3*gr,M=`M${-w} ${t}Q0 ${t+9} ${w} ${t}C${w*.84} ${t+9+6*gr} ${w*.45} ${t+11+9*gr} 0 ${t+11+9*gr}C${-w*.45} ${t+11+9*gr} ${-w*.84} ${t+9+6*gr} ${-w} ${t}Z`; // the smile for a picture
  draw(M,'#fbf5ee',2.6);inside(M,()=>{for(let i=-3;i<4;i++)line(`M${i*7} ${t}V${t+30}`,1,'#c9b8b255')});draw(M,0,2.6);for(const s of[-1,1]){line(`M${s*(w-1)} ${t-2}q${s*4} -1 ${s*5} -4`,2.6,'#5d2f30');line(`M${s*(w+4)} ${t-9}Q${s*(w+11)} ${t} ${s*(w+6)} ${t+11}`,1.8,c.shade)}}
 else if(tk>.08){const o=6+tk*13,cw=15+max(0,sm)*3,cy=my-1-sm*3.4,M=`M${-cw} ${cy}Q0 ${my-5+sm*2} ${cw} ${cy}Q${cw*.8} ${my+o} 0 ${my+o}Q${-cw*.8} ${my+o} ${-cw} ${cy}Z`;draw(M,'#5b2029',2.4);inside(M,()=>{g.fillStyle='#f5ece6';g.fillRect(-14,my-8,28,9+max(0,sm)*2);ell(0,my+o+2,10,6,'#c9685f')})}
 else{line(`M-18 ${my-sm*4}Q0 ${my+sm*8} 18 ${my-sm*4}`,3,'#5d2f30');line(`M-7 ${my+9+sm*2}Q0 ${my+12+sm*2} 8 ${my+9+sm*2}`,2,c.lip+'99')}
 if(c.glasses){both(()=>{g.lineWidth=3.4;g.strokeStyle='#4a4550';g.beginPath();g.roundRect(8,-14,50,42,16);g.stroke()});line('M-8 0Q0 -5 8 0',3.4,'#4a4550')}
 g.restore()}

const HAIR={
 CHRIS:{back:'M-76 30C-92-10-94-70-62-104C-30-134 40-134 68-102C96-68 90-4 76 32Z',
  // loose waves that fall over the forehead
  front:'M-74 22C-88 0-92-40-82-70C-86-92-62-116-40-118C-22-138 20-138 38-122C66-120 88-92 84-66C94-38 86 0 74 22C72 4 70-12 62-30C60-14 54-8 44-2C48-18 46-32 38-46C34-24 20-8 2-2C12-18 12-34 6-48C-4-26-22-12-40-8C-30-22-30-34-32-44C-44-34-62-20-66-6C-70 4-72 12-74 22Z',
  shine:['M-66-60C-40-98 10-104 52-84','M-54-78C-30-104-6-110 20-108','M10-52C22-66 26-84 18-100','M-34-50C-24-66-20-84-24-102','M50-40C58-56 56-76 46-92']},
 MARIA:{back:'M-60-90C-104-70-100 0-96 50C-114 84-98 128-106 160C-84 186-52 170-40 150L40 150C52 172 88 184 106 158C96 128 114 84 96 50C100 0 104-70 60-90Z',
  // side parting, chin-length waves over the shoulders
  front:'M26-112C-10-134-74-114-86-58C-96-16-84 14-92 48C-104 78-88 104-96 134C-80 122-64 100-66 74C-74 48-62 26-60 2C-56-30-20-52 26-90C40-60 58-40 62-4C64 24 74 46 68 74C66 100 82 122 96 132C90 104 104 78 92 48C86 14 96-16 86-58C78-98 52-114 26-112Z',
  shine:['M-74-52C-62-84-28-104 10-102','M-76 0C-82 28-86 52-84 82','M40-92C62-80 74-54 76-26','M80 10C80 34 86 56 84 84','M-66-30C-56-56-30-74-4-82']}};
HAIR.COWORKER={back:'M-72 10C-84-40-74-112 0-116C74-112 84-40 72 10Z',front:'M-72 6C-84-46-70-112 0-116C70-112 84-46 72 6C70-20 64-44 50-58C20-68-20-68-50-58C-64-44-70-20-72 6Z',shine:['M-56-66C-36-92 0-100 34-92']};
Object.assign(LOOK,{
 SAM:{...LOOK.MARIA,base:'MARIA',skin:'#7d5038',shade:'#603a29',hair:'#17110f',hair2:'#3a2c28',iris:'#33211a',iris2:'#6b4632',knit:'#8a6a9a',knit2:'#6b5078'},
 ELDER:{...LOOK.COWORKER,clean:0,skin:'#d9a680',shade:'#b57f5c',hair:'#b9b6b2',hair2:'#dddad5',top:'#8a5a50',top2:'#6b443d',top3:'#a06c60'}});
Object.assign(LOOK,{
 DEE:{...LOOK.MARIA,base:'MARIA',skin:'#6f4630',shade:'#55331f',lip:'#7d3f3a',hair:'#1a1112',hair2:'#3b2a2a',iris:'#2f1d14',iris2:'#6a4630',knit:'#d9a13f',knit2:'#b5822b'},
 MARCUS:{...LOOK.COWORKER,clean:0,skin:'#b9825c',shade:'#966343',hair:'#231917',hair2:'#4a3833',top:'#7a4a4a',top2:'#5c3636',top3:'#94605f'},
 JOY:{...LOOK.MARIA,base:'MARIA',skin:'#ecc6a6',shade:'#c99d7c',lip:'#a8625c',hair:'#9a5a34',hair2:'#c98a5c',iris:'#4a6a5a',iris2:'#8fb09a',knit:'#7f8fae',knit2:'#63728f'}});
const HAIRS=()=>{HAIR.DEE=HAIR.DOCTOR;HAIR.MARCUS=HAIR.COWORKER;HAIR.JOY=HAIR.MARIA;HAIR.SAM=HAIR.MARIA;HAIR.ELDER=HAIR.COWORKER};
HAIR.DOCTOR={back:'M-40-96C-46-146 46-146 40-96C84-70 84-10 72 30L-72 30C-84-10-84-70-40-96Z',front:'M-72 26C-88-20-82-90-20-110C40-122 86-80 74 26C72-10 62-46 30-70C0-50-50-50-64-14C-70 0-70 14-72 26Z',shine:['M-66-46C-50-84-20-98 16-98','M40-84C58-70 66-50 68-26','M-20-104C0-108 20-106 34-98']};
HAIRS();
// Everybody by name: use these. JOY, ELDER and DOCTOR are the old names of Jo, Walt and Ms. Bell; scenes copied from the first shows still work.
const name=(k,from,o={},hair=from)=>{LOOK[k]={...LOOK[from],base:LOOK[from].base||from,...o};HAIR[k]=HAIR[hair]};
name('JO','JOY');name('WALT','ELDER');name('BELL','DOCTOR');
name('MOM','DOCTOR',{glasses:0,skin:'#cf966e',shade:'#ad7152',hair:'#4f3430',hair2:'#7d5a50',knit:'#a8685a',knit2:'#854e42',iris:'#4b3a22',iris2:'#8f7440'});
name('DAD','CHRIS',{hair:'#5a5254',hair2:'#8a8284',top:'#4c5a70',top2:'#384458',top3:'#62718a',skin:'#c08762',shade:'#9b6446'},'COWORKER');
name('TEEN_CHRIS','CHRIS',{clean:1,top:'#7a4f3a',top2:'#5c3a2a',top3:'#94664d'});
name('TEEN_MARIA','MARIA',{knit:'#8fa3b8',knit2:'#6f8399'});
name('TEEN_MARCUS','MARCUS',{clean:1,top:'#6b7a45',top2:'#515d33',top3:'#84945a'});
name('TEEN_DEE','DEE');name('TEEN_SAM','SAM');
// drawn, but never on TV
name('SOL','COWORKER',{skin:'#c08a66',shade:'#9a6749',hair:'#2b1c2e',hair2:'#3fa39a',top:'#b5893a',top2:'#8c682a',top3:'#c99d52'},'CHRIS');
name('NEIGHBOR','DOCTOR',{skin:'#b98262',shade:'#93624a',lip:'#8a4a42',hair:'#a29ca8',hair2:'#d2cdd6',iris:'#4b3a22',iris2:'#8f7440',top:'#75628f',top2:'#5a4a70',top3:'#8a78a4',knit:'#d9c7a0',knit2:'#bca983',noscarf:0});
const hairFront=(who,up=0)=>{const h=HAIR[who],c=LOOK[who];g.save();if(up)g.transform(1,0,0,1-.05*up,0,-up*12);draw(h.front,c.hair,2.4,'#1d1214');inside(h.front,()=>h.shine.forEach((d,i)=>line(d,i<1?9:5,c.hair2+(i<1?'aa':'88'))));g.restore()};

// a sleeve through shoulder, elbow, wrist, and a hand. A=[elbow x,y, wrist x,y, hand angle, fingers 0 open..1 closed]
function arm(sx,sy,A,c,w){const[ex,ey,hx,hy,ha=0,cl=.5]=A;g.save();g.translate(hx,hy);g.rotate(ha);
 draw('M-15-8C-22 14-24 30-18 44C-10 56 10 56 18 44C25 28 20 10 14-8Z',c.skin,2.6);draw('M14 4C28 10 32 24 24 36C18 38 14 30 13 22Z',c.skin,2.4);if(cl>1.5){for(const q of[-3,6])line(`M${q} 34L${q+1} 48`,2,c.shade);draw('M-15 34C-18 52-17 74-14 84C-11 91-3 91-1 84C1 72 2 52 1 36Z',c.skin,2.4)}else if(cl<.5)for(const[q,l]of[[-14,66],[-5,72],[5,71],[13,64]])draw(`M${q-5} 40L${q-4} ${l}Q${q} ${l+7} ${q+4} ${l}L${q+5} 40Z`,c.skin,2.2);else for(const q of[-8,1,10])line(`M${q} 34L${q+1} 50`,2,c.shade);g.restore();
 const path=k=>{g.beginPath();g.moveTo(sx,sy);const mx=ex,my=ey;g.quadraticCurveTo((sx+mx)/2+(mx-sx)*.18,(sy+my)/2-4,mx,my);g.lineTo(hx,hy);g.lineCap=g.lineJoin='round';g.lineWidth=k;};
 path(w+6);g.strokeStyle=INK;g.stroke();path(w);g.strokeStyle=c.sl||c.top;g.stroke();g.save();g.globalAlpha=.5;g.translate(w*.2,4);path(w*.42);g.strokeStyle=c.sl2||c.top2;g.stroke();g.restore();
 const a=Math.atan2(hy-ey,hx-ex);g.save();g.translate(hx,hy);g.rotate(a-PI/2);draw(`M${-w*.44}-6Q0 4 ${w*.44}-6L${w*.4} 12Q0 20 ${-w*.4} 12Z`,c.sl||c.top3,2.6);g.restore()}
// knees up, seen from the front. k = height of the knees, f = of the feet, sp = how far apart
function sitLegs(c,k,f,sp=92){both(s=>{const D=`M${sp-56} ${k+30}C${sp-54} ${k-52} ${sp+50} ${k-56} ${sp+58} ${k+20}C${sp+54} ${k+110} ${sp+42} ${f-90} ${sp+36} ${f-34}L${sp-36} ${f-34}C${sp-40} ${f-100} ${sp-52} ${k+110} ${sp-56} ${k+30}Z`;
 draw(`M${sp-40} ${f-44}L${sp+38} ${f-44}C${sp+52} ${f-20} ${sp+54} ${f+4} ${sp+48} ${f+10}L${sp-50} ${f+10}C${sp-54} ${f-8} ${sp-46} ${f-30} ${sp-40} ${f-44}Z`,c.shoe,3);
 draw(D,c.pants,3);inside(D,()=>{g.fillStyle=c.pants2;g.fill(P(`M${sp+(s>0?18:-60)} ${k-60}L${sp+(s>0?80:-26)} ${k-60}L${sp+(s>0?80:-20)} ${f}L${sp+(s>0?14:-60)} ${f}Z`));line(`M${sp-34} ${k+4}Q${sp} ${k+22} ${sp+36} ${k}`,3,c.pants2)})})}
function bodyChris(o){const c=LOOK[o.who||'CHRIS'],b=o.breath||0;
 // legs and shoes
 const L='M-112 600L-104 800C-104 930-98 1040-92 1180L-24 1180C-18 1040-10 880-2 740L2 740C10 880 18 1040 24 1180L92 1180C98 1040 104 930 104 800L112 600Z';
 if(!o.sit){draw(L,c.pants,3);inside(L,()=>{g.fillStyle=c.pants2;g.fill(P('M0 740L-22 1180L-40 1180L-16 720Z'));g.fillRect(68,600,60,600);line('M-92 850Q-60 862-34 846',3,c.pants2);line('M30 852Q60 866 90 848',3,c.pants2);line('M-90 1130Q-60 1144-26 1128',3,c.pants2);line('M26 1134Q60 1146 90 1130',3,c.pants2)});
 both(()=>{draw('M-96 1172L-24 1172C-20 1196-20 1216-24 1230L-122 1230C-126 1204-108 1190-96 1172Z',c.shoe,3);line('M-122 1220L-24 1220',5,'#8d8577');line('M-88 1186L-62 1192M-94 1196L-66 1202',2.6,'#8d8577')})}
 // neck
 const N='M-36 60L-38 150Q0 190 38 150L36 60Z';draw(N,c.skin,2.6);inside(N,()=>{g.fillStyle=c.shade;g.fill(P('M-60 60L60 60L60 124Q0 136-60 100Z'))});if(o.dark>0){g.save();g.globalAlpha*=min(1,o.dark);draw(N,DARK,4,DARK);g.restore()}
 // torso, then the sleeves that go into the front pocket
 const T=`M-60 128C-110 146-164 158-176 ${206-b}C-172 330-140 480-134 640Q0 668 134 640C140 480 172 330 176 ${206-b}C164 158 110 146 60 128Q0 204-60 128Z`;
 draw(T,c.top,3);inside(T,()=>{g.fillStyle=c.top2;g.fill(P('M190 120L190 700L74 700C104 520 112 340 104 180Z'));line('M-60 330Q-40 350-52 400',3,c.top2);line('M-30 612Q10 624 60 610',3,c.top2)});
 line('M-134 612Q0 642 134 612',2.6);
 const K='M-74 462L74 462L112 598L-112 598Z';draw(K,c.top3,2.6);
 both(s=>{if(o.arms&&o.arms[s>0?0:1])return;const S=`M-150 168C-192 188-194 260-197 340C-199 420-190 480-162 520C-140 546-104 560-82 552C-70 540-78 500-92 480C-116 462-128 420-132 370C-130 320-126 270-124 230Z`;draw(S,s>0?c.top:c.top2,3);line('M-190 400Q-168 410-140 396',2.6,c.top2);line('M-168 486Q-150 478-128 440',2.6,c.top2)});
 // hood, cords, headphones
 draw('M-64 122C-104 136-112 178-86 196C-52 214-22 214 0 208C22 214 52 214 86 196C112 178 104 136 64 122C58 158 30 180 0 180C-30 180-58 158-64 122Z',c.top3,3);
 line('M-26 206C-30 250-24 280-28 316',4,'#d9d2c4');line('M26 206C30 246 24 270 27 298',4,'#d9d2c4');
 if(o.hp!==0&&c===LOOK.CHRIS){line('M-66 150C-60 206 60 206 66 150',9,'#2a2830');both(()=>{draw('M-86 120C-102 124-102 172-86 178L-62 174C-54 156-54 138-62 122Z','#34313c',2.6);line('M-84 134L-84 166',5,'#c79a5b')})}
 if(o.sit)sitLegs(c,...o.sit);
 if(o.belt)o.belt();
 if(o.arms)[-1,1].forEach((s,i)=>o.arms[i]&&arm(s*142,204-b,o.arms[i],c,72));
}
function bodyMaria(o){const c=LOOK[o.who||'MARIA'],b=o.breath||0,coat=o.coat!==0,K=c.knit||'#e9dcc6',K2=c.knit2||'#cdb99f';
 const L='M-96 640C-104 800-84 960-78 1150L-20 1150C-14 1000-8 860-2 740L2 740C8 860 14 1000 20 1150L78 1150C84 960 104 800 96 640Z';if(!o.sit){draw(L,c.pants,3);inside(L,()=>{g.fillStyle=c.pants2;g.fill(P('M0 740L-18 1150L-32 1150L-14 720Z'));g.fillRect(56,600,60,600)});
 both(()=>{draw('M-86 1050L-16 1050C-14 1110-16 1170-20 1216L-104 1216C-108 1194-92 1176-84 1160Z',c.shoe,3);line('M-104 1208L-20 1208',5,'#2f211c');line('M-84 1074L-18 1074',3,'#3f2a22')})}
 const N='M-27 60L-29 150Q0 180 29 150L27 60Z';draw(N,c.skin,2.6);inside(N,()=>{g.fillStyle=c.shade;g.fill(P('M-60 60L60 60L60 120Q0 132-60 100Z'))});
 const S='M-60 150C-100 170-104 400-92 520C-100 600-104 650-102 690L102 690C104 650 100 600 92 520C104 400 100 170 60 150Z';draw(coat?S:'M-60 146C-104 160-130 172-136 214C-120 330-112 420-112 520C-116 600-118 640-116 690L116 690C118 640 116 600 112 520C112 420 120 330 136 214C130 172 104 160 60 146Q0 196-60 146Z',K,3);inside(S,()=>{g.fillStyle=K2;g.fill(P('M110 150L110 700L30 700C54 540 50 330 36 190Z'));for(let x=-80;x<100;x+=20)line(`M${x} 640L${x} 690`,2,'#bba68b')});
 if(!coat&&!o.noarm)both(s=>{if(o.arms&&o.arms[s>0?0:1])return;const R='M-112 176C-152 194-156 280-160 350C-164 430-160 520-150 588C-142 606-112 606-104 590C-102 520-100 440-98 380C-96 320-94 270-96 230Z';draw(R,s>0?K:K2,3);line('M-152 420Q-128 430-104 416',2.6,'#bba68b')});
 // long open coat, hands in the pockets
 g.save();if(o.sit){g.beginPath();g.rect(-400,-200,800,200+o.sit[1]-4);g.clip()}
 if(coat)both(s=>{const A=`M-44 140C-100 160-140 172-148 ${222-b}C-160 400-150 620-172 900C-130 926-90 930-62 920C-56 700-50 420-52 260Z`;draw(A,c.top,3);inside(A,()=>{if(s<0){g.fillStyle=c.top2+'99';g.fillRect(-240,100,400,900)}g.fillStyle=c.top2;g.fill(P('M-80 300C-72 500-84 720-92 940L-40 940L-40 300Z'))});
  if(!(o.arms&&o.arms[s>0?0:1])){const R=`M-134 184C-172 204-174 280-178 350C-182 430-176 500-150 560C-136 580-104 578-96 562C-100 500-112 440-112 380C-108 320-106 270-108 230Z`;draw(R,s>0?c.top:c.top2,3);line('M-168 420Q-142 432-114 416',2.6,c.top2);line('M-156 560C-140 592-104 592-88 566',4,INK)}
  draw('M-40 132C-74 146-96 178-94 214L-66 238L-74 262L-50 330C-46 270-40 210-22 168Z',c.top3,2.8);[[-60,430],[-62,530]].forEach(q=>s<0&&ell(q[0]-4,q[1],7,7,'#5d3227'))});
 g.restore();
 // knitted scarf
 if(o.sit)sitLegs({...c,shoe:'#5d3f33'},...o.sit);
 const sc=coat&&!c.noscarf;if(!sc)draw('M-44 134Q0 184 44 134L52 150Q0 206-52 150Z',K,2.6);
 if(o.belt)o.belt();
 if(o.arms)[-1,1].forEach((s,i)=>o.arms[i]&&arm(s*116,214-b,o.arms[i],coat?c:{...c,sl:K,sl2:K2},coat?64:58));
 if(!sc)return;
 draw('M-50 116C-72 132-70 176-46 188C-16 202 20 202 46 188C70 176 72 132 50 116C30 142-30 142-50 116Z','#7f9a97',3);line('M-54 142Q0 178 54 142',2.6,'#5d7674');line('M-50 166Q0 194 50 164',2.6,'#5d7674');draw('M8 184C4 230 10 280 4 330L50 334C54 280 52 230 44 180Z','#7f9a97',3);for(let i=0;i<5;i++)line(`M${9+i*9} 332L${8+i*9} 348`,3,'#7f9a97');line('M8 300L50 302M8 286L51 288',4,'#dfe6df')}

const DARK='#10183a';
const headDark=(who,q)=>{const c=LOOK[who],F=FACE[c.base||who],G=g,T=G.getTransform();og.setTransform(1,0,0,1,0,0);og.clearRect(0,0,960,720);og.setTransform(T);og.fillStyle=og.strokeStyle=DARK;og.lineWidth=5;og.lineJoin='round';const E='M-64-6C-82-16-86 8-78 24C-74 36-66 38-62 32Z';for(const d of[HAIR[who].back,F,HAIR[who].front,E]){og.fill(P(d));og.stroke(P(d))}og.scale(-1,1);og.fill(P(E));og.stroke(P(E));G.save();G.setTransform(1,0,0,1,0,0);G.globalAlpha*=q;G.shadowColor=DARK;G.shadowBlur=12*q;G.drawImage(OFF,0,0);G.restore()};
// o: e face, tilt, nod, arms [left,right], sit [knees,feet,apart], coat 1/0 (only Maria wears hers unless asked), hp 0 = no headphones / 'on' = on the ears, wet 0..1, wild hair 0..1, dark 0..1
function person(who,x,y,s,o={}){if(who==='BOY')return boy(x,y,s,o);o={coat:who==='MARIA'?1:0,...o};g.save();g.translate(x,y);g.scale((o.flip?-1:1)*s,s);const c=LOOK[who],m=(c.base||who)==='MARIA';
 g.save();g.translate(0,58);g.rotate((o.tilt||0)*.8);g.translate(0,-58+(o.nod||0)*8);if(m)draw(HAIR[who].back,who==='MARIA'?'#382019':c.hair,2.4,'#1d1214');else draw(HAIR[who].back,'#1f1416',0);g.restore();
 g.save();g.translate(0,m?-16:-20);(m?bodyMaria:bodyChris)({...o,who,hp:o.hp==='on'?0:o.hp});g.restore();
 g.save();g.translate(0,58);g.rotate(o.tilt||0);g.translate(0,-58+(o.nod||0)*8);face(who,o.e);hairFront(who,o.e?.up||0);
 if(o.wild){const c=LOOK[who];for(const[x,y,r,l,w]of[[-50,-84,-.95,20,34],[-14,-106,-.5,24,30],[34,-100,.75,26,34],[-82,-20,-1.75,16,40],[84,-30,1.6,18,38],[92,84,1.9,18,34]]){g.save();g.translate(x,y);g.rotate(r);draw(`M${-w/2} 14Q${-w*.45} ${-l*.9} ${w*.3} ${-l}Q${w*.22} ${-l*.3} ${w/2} 14`,c.hair,2.4,'#1d1214');line(`M${-w*.1} 8Q${-w*.12} ${-l*.4} ${w*.12} ${-l*.75}`,3,c.hair2+'aa');g.restore()}line('M-20-92Q10-60 30-28M-14-96Q-30-60-44-40',4.5,c.hair)}
 if(o.wet){g.globalAlpha=o.wet;for(let i=0;i<9;i++){const a=sin(i*37)*70,q=((i*.37+(o.t||0)*.12)%1);line(`M${a} ${-70+q*150}l0 9`,3.4,'#dcebf6cc')}line('M-34-66C-40-30-44-10-40 12M20-84C44-50 50-30 52-4',5,c.hair);g.globalAlpha=1}
 if(o.dark>0)headDark(who,min(1,o.dark));
 if(o.hp==='on'){line('M-80 0C-96-150 96-150 80 0',11,'#2a2830');both(()=>{draw('M-92-24C-108-20-108 36-92 40L-70 36C-64 20-64-4-70-20Z','#34313c',2.6);line('M-90-8L-90 24',5,'#c79a5b')})}
 g.restore();if(o.over)o.over();g.restore()}
// the Static: gray TV noise that follows him. No face, no body; soft edges, slow (safe for photosensitive viewers)
function staticCloud(x,y,r,t=0,a=1){const R=i=>{const v=sin(i*127.1+11.7)*43758.5453;return v-Math.floor(v)};g.save();g.globalAlpha=a;for(let i=0;i<9;i++)soft(x+sin(i*2.1+t*.3)*r*.5,y+sin(i*1.3+t*.2)*r*.5,r*.7,'#1d2130',.42);for(let i=0;i<r*9;i++){const q=R(i)*PI*2,d=Math.sqrt(-Math.log(1-R(i+.5)*.98))*r*.52,px=x+Math.cos(q+t*.05)*d,py=y+sin(q+t*.05)*d;g.globalAlpha=a*(.12+R(i+.2)*.5)*Math.max(0,1-d/(r*1.25));g.fillStyle=R(i+.7)>.5?'#cfd6e4':'#707a90';g.fillRect(px,py,3+R(i+.3)*12,2.6)}g.restore()}
// Chris as a small boy: a big head on a small body. person('BOY', ...) draws him too
function boy(x,y,s,o={}){const c=LOOK.TEEN_CHRIS;g.save();g.translate(x,y);g.scale(s,s);g.save();g.scale(.8,.8);draw(HAIR.CHRIS.back,'#1f1416',0);g.restore();
 g.save();g.beginPath();g.rect(-400,62,800,1400);g.clip();g.translate(0,18);person('TEEN_CHRIS',0,0,.52,{hp:0,...o});g.restore();
 g.save();g.scale(.8,.8);g.rotate(o.tilt||0);face('TEEN_CHRIS',{smile:0,open:.95,...o.e});draw(HAIR.CHRIS.front,c.hair,2.4,'#1d1214');g.restore();g.restore()}
const rect=(x,y,w,h,c,r=0,ink=0)=>{g.beginPath();g.roundRect(x,y,w,h,r);if(c){g.fillStyle=c;g.fill()}if(ink){g.lineWidth=ink;g.strokeStyle=INK;g.stroke()}};
// His two cats (no names yet). p: 'sit' | 'sleep' | 'scared'; o: orange 1, look [x,y], f 1 = the other way round, bl 1 = eyes shut, hiss 1, t seconds
const cat=(x,y,s,p='sit',o={})=>{const t=o.t||0,lk=o.look||[0,0],[c,c2]=o.orange?['#c58a4e','#dba66a']:['#4a4650','#6a6672'];g.save();g.translate(x,y);g.scale((o.f?-1:1)*s,s);const E='#b9d86a';if(p==='sleep'){const b=sin(t*1.2+x)*2;draw(`M-110 40C-120-20-60 ${-50-b} 10 ${-46-b}C80 ${-44-b} 120-10 112 40Z`,c,3.4);line('M104 30Q140 44 60 46Q0 50-40 42',16,INK);line('M104 30Q140 44 60 46Q0 50-40 42',11,c2);g.translate(-70,16);draw('M-40 18C-44-26 44-26 40 18C30 34-30 34-40 18Z',c,3.2);draw('M-36-6L-34-36L-10-18ZM36-6L34-36L10-18Z',c,3);line('M-22 6q8 6 16 0M8 6q8 6 16 0',3);line('M-4 14h8',3)}else{const f=p==='scared',h=f?sin(t*22)*1.2:0,b=sin(t*1.3+x)*1.5;line(`M70 60Q${f?150:128} ${f?20:70} ${f?120:104} ${f?-70:0}`,f?26:18,INK);line(`M70 60Q${f?150:128} ${f?20:70} ${f?120:104} ${f?-70:0}`,f?20:12,c);if(f){for(let i=0;i<9;i++)line(`M${-52+i*14} ${-28-sin(i/8*PI)*34}l${-4+i} -20`,5,c)}draw(`M-70 90C-84 20-60 ${-50-b} 0 ${-52-b}C60 ${-50-b} 84 20 70 90Z`,c,3.4);rect(-40,70,26,24,c2,9,3);rect(14,70,26,24,c2,9,3);g.translate(h,-66);draw('M-52 6C-56-54 56-54 52 6C46 44-46 44-52 6Z',c,3.4);if(f)draw('M-46-18L-86-30L-34-38ZM46-18L86-30L34-38Z',c,3.2);else draw('M-48-14L-46-66L-12-38ZM48-14L46-66L12-38Z',c,3.2);const op=o.bl?.1:1;for(const d of[-1,1]){ell(d*22,-2,14,13*op,E);if(op>.5)ell(d*22+lk[0]*6,-2+lk[1]*5,f?7:4,f?8:10,'#141414')}draw('M-5 12L5 12L0 18Z','#c98a8a',1.6);if(o.hiss)draw('M-14 22Q0 18 14 22Q10 40 0 40Q-10 40-14 22Z','#5b2029',2.6),draw('M-9 23l3 8l3-8M3 23l3 8l3-8','#fff',1);else line('M-10 22Q-4 26 0 20Q4 26 10 22',2.6);line('M-30 14L-66 8M-30 18L-66 20M30 14L66 8M30 18L66 20',1.8,'#d9d6dc')}g.restore()};
// The man in the woods: very tall, very thin, and he never moves. y is where his feet are. Not for kids shows
const man=(x,y,s,a=1,c='#090b12')=>{if(a<=0)return;g.save();g.translate(x,y);g.scale(s,s);for(const[k,q]of[[1.05,.25],[1.02,.4],[1,1]]){g.save();g.translate(0,-400);g.scale(k*1,k===1?1:1.01);g.translate(0,400);g.globalAlpha*=a*q;g.fillStyle=c;g.beginPath();g.ellipse(0,-742,34,50,0,0,7);g.fill();g.beginPath();g.moveTo(-14,-715);g.lineTo(-16,-672);g.bezierCurveTo(-60,-660,-78,-640,-82,-590);g.bezierCurveTo(-92,-470,-98,-380,-96,-262);g.lineTo(-104,-170);g.lineTo(-94,-150);g.lineTo(-88,-180);g.lineTo(-82,-148);g.lineTo(-76,-182);g.lineTo(-72,-262);g.lineTo(-58,-520);g.lineTo(-54,-380);g.lineTo(-62,0);g.lineTo(-16,0);g.lineTo(0,-330);g.lineTo(16,0);g.lineTo(62,0);g.lineTo(54,-380);g.lineTo(58,-520);g.lineTo(72,-262);g.lineTo(76,-182);g.lineTo(82,-148);g.lineTo(88,-180);g.lineTo(94,-150);g.lineTo(104,-170);g.lineTo(96,-262);g.bezierCurveTo(98,-380,92,-470,82,-590);g.bezierCurveTo(78,-640,60,-660,16,-672);g.lineTo(14,-715);g.closePath();g.fill();g.restore()}g.restore()};
module.exports={HAIR,use,person,boy,cat,man,face,soft,draw,line,ell,inside,arm,sitLegs,staticCloud,LOOK,INK};
