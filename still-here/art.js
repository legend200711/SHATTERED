// Chris and Maria of "Still Here": adults, thin soft lines, quiet colors. Shared by the look sheet and the episode.
// Origin = middle of the face. A head is about 190 tall and a whole person about 1330, so a close-up is just a bigger scale.
const {Path2D}=require('@napi-rs/canvas');
let g;const use=c=>{g=c};const {sin,PI}=Math;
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

const FACE={CHRIS:'M-70-20C-71 18-70 44-60 64C-46 86-24 102 0 102C24 102 46 86 60 64C70 44 71 18 70-20C68-74 38-98 0-98C-38-98-68-74-70-20Z',
 MARIA:'M-66-20C-68 18-62 42-46 64C-32 82-14 95 0 95C14 95 32 82 46 64C62 42 68 18 66-20C64-72 36-96 0-96C-36-96-64-72-66-20Z'};

// e: open 0..1 (eyelids), look [-1..1, -1..1], brow -1 worried .. 1 lifted, smile -1..1, talk 0..1, tired 0..1, tear, turn -1..1
function face(who,e={}){const c=LOOK[who],m=who==='MARIA',F=FACE[who],open=e.open??.8,lk=e.look||[0,0],tn=(e.turn||0)*13,br=e.brow||0,sm=e.smile||0,tk=e.talk||0;
 both(()=>{draw('M-64-6C-82-16-86 8-78 24C-74 36-66 38-62 32Z',c.shade,2.6)});
 draw(F,c.skin,3);
 inside(F,()=>{g.fillStyle=c.shade+'88';g.fill(P('M80-90L80 110L-6 110C34 92 52 58 56 22C58-6 56-30 50-60Z'));g.fillStyle=c.shade+'77';g.fill(P('M-80-100L80-100L80-24C40-46-30-46-80-20Z'));
  if(!m){const J='M-80 18C-62 30-54 50-36 58C-22 54-10 53 0 53C10 53 22 54 36 58C54 50 62 30 80 18L80 120L-80 120Z';g.fillStyle='#4a343033';g.fill(P(J));inside(J,()=>{for(let i=0;i<230;i++){const a=sin(i*12.9)*43758.5,b=sin(i*78.2)*12543.1,x=(a-Math.floor(a))*150-75,y=22+(b-Math.floor(b))*82;if(Math.abs(x)<20&&y>58&&y<80)continue;line(`M${x} ${y}l${x*.02} 3.4`,1.3,'#33232477')}})}
  soft(-40+tn,42,28,'#d8604e',m?.3:.13);soft(42+tn,42,28,'#d8604e',m?.3:.13)});
 g.save();g.translate(tn,0);
 for(const s of[-1,1]){g.save();g.translate(s*(m?31:32)-tn*.12*s,8);g.scale(s,1);
  const w=m?21:20,h=(m?19:16)*open,lid=-h*.9;
  if(e.tired){soft(0,17,23,'#5a3550',.62*e.tired,.42);line(`M${-w+5} 17Q0 ${23} ${w-4} 15`,1.8,'#6d3f48aa')}
  if(open<.12)line(`M${-w} 4Q0 ${sm>.4?-7:12} ${w} 2`,4.4);
  else{const E=`M${-w} 5Q${-w*.45} ${lid} ${w*.25} ${lid}Q${w*.85} ${lid*.8} ${w+1} 0Q${w*.5} ${h*.62+3} 0 ${h*.62+4}Q${-w*.7} ${h*.5+4} ${-w} 5Z`;
   draw(E,'#f7f0ea',0);inside(E,()=>{const x=lk[0]*8*s,y=-1+lk[1]*5;const q=g.createLinearGradient(0,y-13,0,y+13);q.addColorStop(0,'#22140f');q.addColorStop(.5,c.iris);q.addColorStop(1,c.iris2);ell(x,y,11.5,13.5,q);ell(x,y,5,6,'#150c0c');ell(x-4*s,y-5,3.3,3.8,'#fff');ell(x+4*s,y+5,1.7,1.8,'#ffffffaa');g.fillStyle='#4a2a3a55';g.fillRect(-40,lid-4,80,7)});
   line(`M${-w} 5Q${-w*.45} ${lid} ${w*.25} ${lid}Q${w*.85} ${lid*.8} ${w+(m?5:2)} ${m?-3:0}`,m?4.8:4);line(`M${-w*.4} ${h*.62+4}Q${w*.3} ${h*.62+5} ${w*.75} ${h*.4+2}`,1.6);
   line(`M${-w*.6} ${lid-5}Q${w*.2} ${lid-9} ${w*.9} ${lid-1}`,1.6,'#6d3f4899')}
  const by=-29-br*3+(1-open)*3,inn=by+(br<0?br*8:2),out=by+(br<0?-br*3:1);
  draw(`M-22 ${inn+3}Q-2 ${by-9} 25 ${out+1}Q0 ${by-(m?4:2)} -21 ${inn+(m?7:9)}Z`,c.hair,1,c.hair);
  if(e.tear){g.globalAlpha=e.tear;line(`M4 ${h*.62+8}Q9 34 5 ${46}`,3.4,'#e8f6ff');ell(5,49,3.6,5,'#e8f6ff');g.globalAlpha=1}
  g.restore()}
 line(`M${4+tn*.3} 24Q${11+tn*.4} 37 ${8+tn*.3} 42Q3 47 -5 44`,2.4,'#7a4638');
 const my=68;if(tk>.08){const o=6+tk*13,M=`M-15 ${my-1}Q0 ${my-5} 15 ${my-1}Q12 ${my+o} 0 ${my+o}Q-12 ${my+o} -15 ${my-1}Z`;draw(M,'#5b2029',2.4);inside(M,()=>{g.fillStyle='#f5ece6';g.fillRect(-12,my-6,24,7);ell(0,my+o+2,10,6,'#c9685f')})}
 else{line(`M-18 ${my-sm*4}Q0 ${my+sm*8} 18 ${my-sm*4}`,3,'#5d2f30');line(`M-7 ${my+9+sm*2}Q0 ${my+12+sm*2} 8 ${my+9+sm*2}`,2,c.lip+'99')}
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
const hairFront=who=>{const h=HAIR[who],c=LOOK[who];draw(h.front,c.hair,2.4,'#1d1214');inside(h.front,()=>h.shine.forEach((d,i)=>line(d,i<1?9:5,c.hair2+(i<1?'aa':'88'))))};

function bodyChris(o){const c=LOOK.CHRIS,b=o.breath||0;
 // legs and shoes
 const L='M-112 600L-104 800C-104 930-98 1040-92 1180L-24 1180C-18 1040-10 880-2 740L2 740C10 880 18 1040 24 1180L92 1180C98 1040 104 930 104 800L112 600Z';
 draw(L,c.pants,3);inside(L,()=>{g.fillStyle=c.pants2;g.fill(P('M0 740L-22 1180L-40 1180L-16 720Z'));g.fillRect(68,600,60,600);line('M-92 850Q-60 862-34 846',3,c.pants2);line('M30 852Q60 866 90 848',3,c.pants2);line('M-90 1130Q-60 1144-26 1128',3,c.pants2);line('M26 1134Q60 1146 90 1130',3,c.pants2)});
 both(()=>{draw('M-96 1172L-24 1172C-20 1196-20 1216-24 1230L-122 1230C-126 1204-108 1190-96 1172Z',c.shoe,3);line('M-122 1220L-24 1220',5,'#8d8577');line('M-88 1186L-62 1192M-94 1196L-66 1202',2.6,'#8d8577')});
 // neck
 const N='M-36 60L-38 150Q0 190 38 150L36 60Z';draw(N,c.skin,2.6);inside(N,()=>{g.fillStyle=c.shade;g.fill(P('M-60 60L60 60L60 124Q0 136-60 100Z'))});
 // torso, then the sleeves that go into the front pocket
 const T=`M-60 128C-110 146-164 158-176 ${206-b}C-172 330-140 480-134 640Q0 668 134 640C140 480 172 330 176 ${206-b}C164 158 110 146 60 128Q0 204-60 128Z`;
 draw(T,c.top,3);inside(T,()=>{g.fillStyle=c.top2;g.fill(P('M190 120L190 700L74 700C104 520 112 340 104 180Z'));line('M-60 330Q-40 350-52 400',3,c.top2);line('M-30 612Q10 624 60 610',3,c.top2)});
 line('M-134 612Q0 642 134 612',2.6);
 const K='M-74 462L74 462L112 598L-112 598Z';draw(K,c.top3,2.6);
 both(s=>{const S=`M-150 168C-192 188-194 260-197 340C-199 420-190 480-162 520C-140 546-104 560-82 552C-70 540-78 500-92 480C-116 462-128 420-132 370C-130 320-126 270-124 230Z`;draw(S,s>0?c.top:c.top2,3);line('M-190 400Q-168 410-140 396',2.6,c.top2);line('M-168 486Q-150 478-128 440',2.6,c.top2)});
 // hood, cords, headphones
 draw('M-64 122C-104 136-112 178-86 196C-52 214-22 214 0 208C22 214 52 214 86 196C112 178 104 136 64 122C58 158 30 180 0 180C-30 180-58 158-64 122Z',c.top3,3);
 line('M-26 206C-30 250-24 280-28 316',4,'#d9d2c4');line('M26 206C30 246 24 270 27 298',4,'#d9d2c4');
 line('M-66 150C-60 206 60 206 66 150',9,'#2a2830');both(()=>{draw('M-86 120C-102 124-102 172-86 178L-62 174C-54 156-54 138-62 122Z','#34313c',2.6);line('M-84 134L-84 166',5,'#c79a5b')});
}
function bodyMaria(o){const c=LOOK.MARIA,b=o.breath||0;
 const L='M-96 640C-104 800-84 960-78 1150L-20 1150C-14 1000-8 860-2 740L2 740C8 860 14 1000 20 1150L78 1150C84 960 104 800 96 640Z';draw(L,c.pants,3);inside(L,()=>{g.fillStyle=c.pants2;g.fill(P('M0 740L-18 1150L-32 1150L-14 720Z'));g.fillRect(56,600,60,600)});
 both(()=>{draw('M-86 1050L-16 1050C-14 1110-16 1170-20 1216L-104 1216C-108 1194-92 1176-84 1160Z',c.shoe,3);line('M-104 1208L-20 1208',5,'#2f211c');line('M-84 1074L-18 1074',3,'#3f2a22')});
 const N='M-27 60L-29 150Q0 180 29 150L27 60Z';draw(N,c.skin,2.6);inside(N,()=>{g.fillStyle=c.shade;g.fill(P('M-60 60L60 60L60 120Q0 132-60 100Z'))});
 const S='M-60 150C-100 170-104 400-92 520C-100 600-104 650-102 690L102 690C104 650 100 600 92 520C104 400 100 170 60 150Z';draw(S,'#e9dcc6',3);inside(S,()=>{g.fillStyle='#cdb99f';g.fill(P('M110 150L110 700L30 700C54 540 50 330 36 190Z'));for(let x=-80;x<100;x+=20)line(`M${x} 640L${x} 690`,2,'#bba68b')});
 // long open coat, hands in the pockets
 both(s=>{const A=`M-44 140C-100 160-140 172-148 ${222-b}C-160 400-150 620-172 900C-130 926-90 930-62 920C-56 700-50 420-52 260Z`;draw(A,c.top,3);inside(A,()=>{if(s<0){g.fillStyle=c.top2+'99';g.fillRect(-240,100,400,900)}g.fillStyle=c.top2;g.fill(P('M-80 300C-72 500-84 720-92 940L-40 940L-40 300Z'))});
  const R=`M-134 184C-172 204-174 280-178 350C-182 430-176 500-150 560C-136 580-104 578-96 562C-100 500-112 440-112 380C-108 320-106 270-108 230Z`;draw(R,s>0?c.top:c.top2,3);line('M-168 420Q-142 432-114 416',2.6,c.top2);line('M-156 560C-140 592-104 592-88 566',4,INK);
  draw('M-40 132C-74 146-96 178-94 214L-66 238L-74 262L-50 330C-46 270-40 210-22 168Z',c.top3,2.8);[[-60,430],[-62,530]].forEach(q=>s<0&&ell(q[0]-4,q[1],7,7,'#5d3227'))});
 // knitted scarf
 draw('M-50 116C-72 132-70 176-46 188C-16 202 20 202 46 188C70 176 72 132 50 116C30 142-30 142-50 116Z','#7f9a97',3);line('M-54 142Q0 178 54 142',2.6,'#5d7674');line('M-50 166Q0 194 50 164',2.6,'#5d7674');draw('M8 184C4 230 10 280 4 330L50 334C54 280 52 230 44 180Z','#7f9a97',3);for(let i=0;i<5;i++)line(`M${9+i*9} 332L${8+i*9} 348`,3,'#7f9a97');line('M8 300L50 302M8 286L51 288',4,'#dfe6df')}

function person(who,x,y,s,o={}){g.save();g.translate(x,y);g.scale((o.flip?-1:1)*s,s);const c=LOOK[who];
 draw(HAIR[who].back,'#1f1416',0);if(who==='MARIA')draw(HAIR.MARIA.back,'#382019',2.4,'#1d1214');
 g.save();g.translate(0,who==='CHRIS'?-20:-16);(who==='CHRIS'?bodyChris:bodyMaria)(o);g.restore();g.save();g.translate(0,58);g.rotate(o.tilt||0);g.translate(0,-58+(o.nod||0)*8);face(who,o.e);hairFront(who);g.restore();g.restore()}
// the Static: gray TV noise that follows him. No face, no body; soft edges, slow (safe for photosensitive viewers)
function staticCloud(x,y,r,t=0,a=1){const R=i=>{const v=sin(i*127.1+11.7)*43758.5453;return v-Math.floor(v)};g.save();g.globalAlpha=a;for(let i=0;i<9;i++)soft(x+sin(i*2.1+t*.3)*r*.5,y+sin(i*1.3+t*.2)*r*.5,r*.7,'#1d2130',.42);for(let i=0;i<r*9;i++){const q=R(i)*PI*2,d=Math.sqrt(-Math.log(1-R(i+.5)*.98))*r*.52,px=x+Math.cos(q+t*.05)*d,py=y+sin(q+t*.05)*d;g.globalAlpha=a*(.12+R(i+.2)*.5)*Math.max(0,1-d/(r*1.25));g.fillStyle=R(i+.7)>.5?'#cfd6e4':'#707a90';g.fillRect(px,py,3+R(i+.3)*12,2.6)}g.restore()}
module.exports={use,person,face,soft,draw,line,ell,staticCloud,LOOK,INK};
