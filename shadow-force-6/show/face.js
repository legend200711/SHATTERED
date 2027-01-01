// The faces and hair of Shadow Force 6, drawn the way the owner likes in Channel 13: real proportions, thin soft lines, quiet shading.
// The people are this show's own.
const {Path2D}=require('@napi-rs/canvas');let g;const use=c=>{g=c};const Tn=c=>module.exports.tone?module.exports.tone(c):c;const {sin,PI,min,max}=Math;
const INK='#3b2530';
const P=d=>new Path2D(d);
const draw=(d,fill,ink=3,col=INK)=>{const p=P(d);if(fill){g.fillStyle=Tn(fill);g.fill(p)}if(ink){g.lineJoin=g.lineCap='round';g.lineWidth=ink;g.strokeStyle=Tn(col);g.stroke(p)}};
const inside=(d,f)=>{g.save();g.clip(P(d));f();g.restore()};
const line=(d,w=3,c=INK)=>draw(d,0,w,c);
const ell=(x,y,a,b,c,r=0)=>{g.beginPath();g.ellipse(x,y,a,b,r,0,PI*2);g.fillStyle=Tn(c);g.fill()};
const soft=(x,y,r,c,a=1,sy=1)=>{g.save();g.translate(x,y);g.scale(1,sy);const q=g.createRadialGradient(0,0,0,0,0,r);c=Tn(c);q.addColorStop(0,c);q.addColorStop(1,c.slice(0,7)+'00');g.globalAlpha*=a;g.fillStyle=q;g.fillRect(-r,-r,r*2,r*2);g.restore()};
const both=f=>{f(1);g.save();g.scale(-1,1);f(-1);g.restore()};


const LOOK={
 MATEO:{skin:'#c68a60',shade:'#9f6646',lip:'#8f4f42',hair:'#35211b',hair2:'#6e4634',iris:'#5a3216',iris2:'#a86a34',top:'#c8343a',top2:'#8f2229',top3:'#de5450',pants:'#3f5480',shoe:'#efe8da',line:'#7a4430'},
 ZOE:{base:'MARIA',skin:'#ecc3a0',shade:'#c79673',lip:'#b85f66',hair:'#221a2c',hair2:'#4d3d63',iris:'#3a2430',iris2:'#7d5560',top:'#ef6aa8',top2:'#b8467c',top3:'#ff94c4',knit:'#f6eee2',knit2:'#d2c4b4',pants:'#3f3752',shoe:'#7fe0d4',eh:.88,et:-.05,face:'M-66-20C-70 18-64 44-46 66C-32 83-14 91 0 91C14 91 32 83 46 66C64 44 70 18 66-20C64-72 36-96 0-96C-36-96-64-72-66-20Z',nose:.75,line:'#a8705a'},
 MALIK:{skin:'#74482f',shade:'#54311f',lip:'#5d2f2a',hair:'#17100f',hair2:'#3a2b27',iris:'#2f1b11',iris2:'#6b452d',top:'#e9a823',top2:'#ad7614',top3:'#f7c75c',pants:'#45434f',shoe:'#f4f1ea',nose:1.35,line:'#3f2215',w:1.2,face:'M-76-20C-78 20-76 50-66 70C-50 90-26 102 0 102C26 102 50 90 66 70C76 50 78 20 76-20C74-74 40-98 0-98C-40-98-74-74-76-20Z',gap:34,bw:3},
 NAOMI:{base:'MARIA',skin:'#94603e',shade:'#6f4429',lip:'#7d3f3c',hair:'#1f1416',hair2:'#4a3432',iris:'#33200f',iris2:'#7a5430',top:'#3f7fd8',top2:'#2a589e',top3:'#6aa2ea',knit:'#efe6d4',knit2:'#cbbda4',pants:'#3f7fd8',shoe:'#e2ad3c',glasses:'#2a5fc0',nose:1.1,line:'#53301c'},
 ELI:{skin:'#e6c9b4',shade:'#b9998a',lip:'#a06a68',hair:'#14121c',hair2:'#3b3a55',iris:'#3b5a6c',iris2:'#8fb6c4',top:'#23222e',top2:'#15141d',top3:'#3a3949',pants:'#2f2e3b',shoe:'#4a4956',nose:.9,line:'#96705f',w:.93,face:'M-66-20C-68 18-66 42-54 64C-40 86-22 102 0 102C22 102 40 86 54 64C66 42 68 18 66-20C64-74 38-98 0-98C-38-98-64-74-66-20Z'},
 IMANI:{base:'MARIA',skin:'#7d5036',shade:'#5b3823',lip:'#7a3f3a',hair:'#17100f',hair2:'#3a2b27',iris:'#2f1b11',iris2:'#7a5030',knit:'#8a68cc',knit2:'#66499f',pants:'#e6c88e',shoe:'#e2574c',eh:1.12,ew:1.08,nose:.9,line:'#40241a',kid:1.5,face:'M-70-20C-74 22-68 50-48 70C-32 84-14 90 0 90C14 90 32 84 48 70C68 50 74 22 70-20C66-72 36-96 0-96C-36-96-66-72-70-20Z'},
 SENSEI:{skin:'#d8a679',shade:'#a97a54',lip:'#96604c',hair:'#eeeaf0',hair2:'#ffffff',brow:'#f2eef4',bw:6,iris:'#3a322c',iris2:'#7d7060',top:'#54655a',top2:'#374439',top3:'#71836f',pants:'#4a4a42',shoe:'#8a6238',old:1,nose:1.2,eh:.8,line:'#8a5a3e',w:.94},
 BENNY:{skin:'#e3ac84',shade:'#b57e5a',lip:'#9c554a',hair:'#8d827c',hair2:'#bdb4ae',brow:'#6d625e',bw:4,iris:'#3f5a3e',iris2:'#86a878',top:'#f1ece0',top2:'#c9c0b0',top3:'#ffffff',pants:'#4f4347',shoe:'#33292d',stub:'#5a4a48',nose:1.55,line:'#94593f',w:1.3,face:'M-78-16C-84 26-84 58-70 80C-52 104-26 112 0 112C26 112 52 104 70 80C84 58 84 26 78-16C74-74 42-98 0-98C-42-98-74-74-78-16Z',gap:33},
 PRYCE:{base:'MARIA',skin:'#d8a786',shade:'#ad7c60',lip:'#a03f4a',hair:'#b6b1bf',hair2:'#e6e2ec',brow:'#7d7786',iris:'#2f5a48',iris2:'#80b098',knit:'#f0e6d2',knit2:'#cabda2',top:'#38705a',top2:'#245040',top3:'#578e76',pants:'#4b3d48',shoe:'#3a2c38',glasses:'#a8283f',cat:1,old:1,eh:.9,line:'#8f5f4a'},
 MAIL:{skin:'#d09672',shade:'#a56e50',lip:'#8f4f42',hair:'#5b3825',hair2:'#8a5c40',iris:'#33526a',iris2:'#7fa6bc',top:'#4a70a8',top2:'#33507c',top3:'#6a8cc0',pants:'#2f4668',shoe:'#26242c',stub:'#5a4038',nose:1.2},
 GUARD:{skin:'#80543a',shade:'#5e3b28',lip:'#5d332b',hair:'#2a2024',hair2:'#54484c',iris:'#33211a',iris2:'#6b4632',top:'#e87b24',top2:'#ae5614',top3:'#f79a50',pants:'#38405a',shoe:'#26242c',nose:1.35,line:'#4a2a1a',w:1.08},
 LIBR:{base:'MARIA',skin:'#eec6a4',shade:'#c99a78',lip:'#a8525c',hair:'#94462a',hair2:'#c87a50',iris:'#33604e',iris2:'#86b8a0',knit:'#f1e4d0',knit2:'#ccb99c',top:'#724a86',top2:'#50325f',top3:'#9268a6',pants:'#463a50',shoe:'#3a2c38',glasses:'#6a4a34',freck:1},
 TUBA:{skin:'#e2ac86',shade:'#b88060',lip:'#96564a',hair:'#75502f',hair2:'#a87c50',iris:'#2f4a74',iris2:'#7a9cc8',top:'#a82834',top2:'#741822',top3:'#c64a52',pants:'#ece4d4',shoe:'#211e26',nose:1.3,w:1.14},
 BAND1:{base:'MARIA',skin:'#8c5a3c',shade:'#684028',lip:'#7d3f3a',hair:'#1c1416',hair2:'#453636',iris:'#2f1d14',iris2:'#6a4630',knit:'#a82834',knit2:'#741822',top:'#a82834',top2:'#741822',top3:'#c64a52',pants:'#ece4d4',shoe:'#211e26',line:'#4f2e1c'},
 BAND2:{skin:'#efc9a8',shade:'#c79c7c',lip:'#a8605a',hair:'#c2913c',hair2:'#ecc678',brow:'#96702c',iris:'#2f6078',iris2:'#80b4cc',top:'#a82834',top2:'#741822',top3:'#c64a52',pants:'#ece4d4',shoe:'#211e26'},
 BOY:{skin:'#d9a27a',shade:'#ae7757',lip:'#96564a',hair:'#55321e',hair2:'#8a5a3a',iris:'#33553a',iris2:'#80a87a',top:'#3f9c74',top2:'#2a6c50',top3:'#68bc96',pants:'#5a6a8c',shoe:'#e2574c',eh:1.12,nose:.8,freck:1,kid:1.5},
 KID:{base:'MARIA',skin:'#efc8a6',shade:'#c99a78',lip:'#a8625c',hair:'#a85a2c',hair2:'#d8905a',iris:'#33604e',iris2:'#86b8a0',knit:'#e8843c',knit2:'#b05c22',pants:'#54547c',shoe:'#fff',eh:1.12,nose:.8,kid:1.5,freck:1},
 MAN:{skin:'#b27750',shade:'#8a573a',lip:'#7a4438',hair:'#2f2220',hair2:'#5c4844',iris:'#3a2418',iris2:'#7a5436',top:'#5a7a8a',top2:'#3f5866',top3:'#7c9cac',pants:'#453f36',shoe:'#33292a',stub:'#33251f',nose:1.2},
 LADY:{base:'MARIA',skin:'#e4b08c',shade:'#ba8362',lip:'#a8424c',hair:'#43262f',hair2:'#7a4c58',iris:'#33503f',iris2:'#80a890',knit:'#d0784a',knit2:'#9c5530',pants:'#5f465a',shoe:'#3a2c38'},
 FOUNDER:{skin:'#b98d50',shade:'#87602e',lip:'#7a5426',hair:'#8f6a34',hair2:'#d8ac68',brow:'#7d5a2a',bw:7,iris:'#a87c40',iris2:'#c89c5c',top:'#a87c40',top2:'#77532a',top3:'#c89c5c',pants:'#96703a',shoe:'#77532a',nose:1.4,line:'#6a4820',w:1.08}};
const FACE={M_:0,CHRIS:'M-70-20C-71 18-70 44-60 64C-46 86-24 102 0 102C24 102 46 86 60 64C70 44 71 18 70-20C68-74 38-98 0-98C-38-98-68-74-70-20Z',
 MARIA:'M-66-20C-68 18-62 42-46 64C-32 82-14 95 0 95C14 95 32 82 46 64C62 42 68 18 66-20C64-72 36-96 0-96C-36-96-64-72-66-20Z'};

// e: open 0..1 (eyelids), look [-1..1, -1..1], brow -1 worried .. 1 lifted, smile -1..1, talk 0..1, tired 0..1, tear, turn -1..1
// also: mad 0..1 (brows pulled down in the middle), pup (size of the dark of the eye, 1 = normal), mouth (a function that draws its own mouth: mouth(68, ell, line, draw, inside))
function face(who,e={}){const c=LOOK[who],B=c.base||'CHRIS',m=B==='MARIA',F=c.face||FACE[B],open=e.open??.8,lk=e.look||[0,0],tn=(e.turn||0)*13,br=e.brow||0,sm=e.smile||0,tk=e.talk||0,la=e.laugh||0,gr=e.grin||0,up=e.up||0;
 both(()=>{draw('M-64-6C-82-16-86 8-78 24C-74 36-66 38-62 32Z',c.shade,2.6)});
 draw(F,c.skin,3);
 inside(F,()=>{g.fillStyle=Tn(c.shade+'88');g.fill(P('M80-90L80 110L-6 110C34 92 52 58 56 22C58-6 56-30 50-60Z'));g.fillStyle=Tn(c.shade+'77');g.fill(P('M-80-100L80-100L80-24C40-46-30-46-80-20Z'));
  if(c.stub){const J='M-80 18C-62 30-54 50-36 58C-22 54-10 53 0 53C10 53 22 54 36 58C54 50 62 30 80 18L80 120L-80 120Z';g.fillStyle=Tn((c.stub+'33'));g.fill(P(J));inside(J,()=>{for(let i=0;i<230;i++){const a=sin(i*12.9)*43758.5,b=sin(i*78.2)*12543.1,x=(a-Math.floor(a))*150-75,y=22+(b-Math.floor(b))*82;if(Math.abs(x)<20&&y>58&&y<80)continue;line(`M${x} ${y}l${x*.02} 3.4`,1.3,(c.stub+'88'))}})}
  soft(-40+tn,42,28,'#d8604e',m?.3:.13);soft(42+tn,42,28,'#d8604e',m?.3:.13)});
 if(e.full||e.puff){const q=min(1,e.full||e.puff);draw(m?`M-60 26C${-64-16*q} 36 ${-62-16*q} 74 -34 82`:`M-64 26C${-68-16*q} 36 ${-66-16*q} 78 -40 88`,c.skin,2.8);soft(-54,54,18,'#d8604e',.3)}
 if(up>.02)inside(F,()=>{g.globalAlpha=min(1,up);g.fillStyle=Tn(c.shade+'aa');g.fill(P(`M-80 40C-58 78-34 ${m?82:88} 0 ${m?82:88}C34 ${m?82:88} 58 78 80 40L80 120L-80 120Z`));line(`M-34 ${m?78:83}Q0 ${m?88:95} 34 ${m?78:83}`,2.2,'#7a463888')}); // head back: under the chin
 g.save();g.translate(tn,-up*13);
 for(const s of[-1,1]){g.save();g.translate(s*(c.gap||(m?31:32))-tn*.12*s,8);g.scale(s,1);if(c.et)g.rotate(c.et);
  const w=(m?21:20)*(c.ew||1),h=(m?19:16)*open*(c.eh||1),lid=-h*.9;
  if(e.moon){ell(0,0,w*.98,17,'#8fa3d8');ell(0,-1,w*.86,14.5,'#f4f8ff');ell(-4*s,1,w*.5,9,'#ffffff');line(`M${-w} 2Q0 -24 ${w} -1`,4);g.restore();continue}
  if(e.stars){ell(0,0,w,15,'#0a0826');for(let i=0;i<7;i++)ell(sin(i*4.1)*w*.7,sin(i*2.3)*10,1.8,1.8,'#eaf0ff');line(`M${-w} 2Q0 -20 ${w} -1`,5);g.restore();continue}
  if(e.tired){soft(0,17,23,'#5a3550',.62*e.tired,.42);line(`M${-w+5} 17Q0 ${23} ${w-4} 15`,1.8,'#6d3f48aa')}
  if(open<.12){const hp=sm>.4||la>.3;line(`M${-w} ${hp?6:4}Q0 ${hp?-9-la*3:12} ${w} ${hp?5:2}`,4.4+la*.6);if(la>.3){line(`M${w+4} ${2}l8 -5M${w+5} 8l8 1`,1.8,'#6d3f48aa');line(`M${-w+2} 21Q2 ${13} ${w+4} 21`,2.2,c.shade)}}
  else{const E=`M${-w} 5Q${-w*.45} ${lid} ${w*.25} ${lid}Q${w*.85} ${lid*.8} ${w+1} 0Q${w*.5} ${h*.62+3} 0 ${h*.62+4}Q${-w*.7} ${h*.5+4} ${-w} 5Z`;
   draw(E,'#f7f0ea',0);inside(E,()=>{const x=lk[0]*8*s,y=-1+lk[1]*5;const q=g.createLinearGradient(0,y-13,0,y+13);q.addColorStop(0,'#22140f');q.addColorStop(.5,c.iris);q.addColorStop(1,c.iris2);const pu=e.pup??1;ell(x,y,11.5*pu,13.5*pu,module.exports.tone?c.iris:q);ell(x,y,5*pu,6*pu,'#150c0c');ell(x-4*s,y-5,3.3,3.8,'#fff');ell(x+4*s,y+5,1.7,1.8,'#ffffffaa');g.fillStyle=Tn('#4a2a3a55');g.fillRect(-40,lid-4,80,7)});
   line(`M${-w} 5Q${-w*.45} ${lid} ${w*.25} ${lid}Q${w*.85} ${lid*.8} ${w+(m?5:2)} ${m?-3:0}`,m?4.8:4);line(`M${-w*.4} ${h*.62+4}Q${w*.3} ${h*.62+5} ${w*.75} ${h*.4+2}`,1.6);
   line(`M${-w*.6} ${lid-5}Q${w*.2} ${lid-9} ${w*.9} ${lid-1}`,1.6,'#6d3f4899')}
  const by=-29-br*3+(1-open)*3,inn=by+(br<0?br*8:2)+(e.mad||0)*13,out=by+(br<0?-br*3:1)-(e.mad||0)*3;
  draw(`M-22 ${inn+3}Q-2 ${by-9} 25 ${out+1}Q0 ${by-(m?4:2)} -21 ${inn+(m?7:9)}Z`,c.brow||c.hair,c.bw||1,c.brow||c.hair);
  if(e.tear){g.globalAlpha=e.tear;line(`M4 ${h*.62+8}Q9 34 5 ${46}`,3.4,'#e8f6ff');ell(5,49,3.6,5,'#e8f6ff');g.globalAlpha=1}
  g.restore()}
 const nz=c.nose||1;line(`M${4+tn*.3} ${26-nz*4}Q${7+4*nz+tn*.4} 37 ${8*nz+tn*.3} 42Q3 ${46+nz} ${-5*nz} 44`,2.4,c.line||'#7a4638');if(nz>1.1)line(`M${-9*nz} 38Q${-12*nz} 44 ${-6*nz} 45`,2,c.line||'#7a4638');if(c.freck)for(const[x,y]of[[-40,30],[-33,36],[-46,38],[36,31],[44,37],[31,38]])ell(x,y,1.7,1.7,c.shade);if(c.old){for(const s of[-1,1]){line(`M${s*18} 46Q${s*30} 56 ${s*27} 70`,2.2,c.shade);line(`M${s*52} 6l${s*9} -5M${s*53} 13l${s*9} 2`,1.8,c.shade);line(`M${s*22} 27Q${s*36} 34 ${s*48} 26`,2,c.shade)}line('M-30 -58Q0 -64 30 -58M-24 -70Q0 -75 24 -70',2,c.shade)}
 const my=68;
 if(e.mouth)e.mouth(my,ell,line,draw,inside);
 else if(la>.04){const w=(m?18:19)+8*la,o=8+(m?21:24)*la,t=my-6-4*la,M=`M${-w} ${t}Q0 ${t+10} ${w} ${t}C${w+2} ${t+o*.8} ${w*.6} ${t+o+5} 0 ${t+o+5}C${-w*.6} ${t+o+5} ${-w-2} ${t+o*.8} ${-w} ${t}Z`; // a real laugh
  draw(M,'#54202a',3);inside(M,()=>{ell(0,t+o+7,w*.66,4+o*.42,'#d0706a');if(e.full){for(const[x,y,q]of[[-9,.5,.3],[4,.62,-.4],[13,.44,.8],[-1,.36,.1]]){g.save();g.translate(x,t+4+o*y);g.rotate(q);g.fillStyle=Tn('#ecc760');g.strokeStyle=Tn('#a9802c');g.lineWidth=1.4;g.beginPath();g.roundRect(-8,-4,16,8,2);g.fill();g.stroke();g.restore()}}g.fillStyle=Tn('#fbf5ee');g.fill(P(`M${-w-4} ${t-8}L${w+4} ${t-8}L${w+4} ${t}Q0 ${t+21+7*la} ${-w-4} ${t}Z`))});draw(M,0,3);
  for(const s of[-1,1]){line(`M${s*(w+3)} ${t-11}Q${s*(w+12)} ${t+1} ${s*(w+7)} ${t+15}`,2.2,c.shade);line(`M${s*(w-1)} ${t-3}q${s*4} -1 ${s*5} -5`,2.6,'#5d2f30')}
  }
 else if(gr>.04){const w=22+4*gr,t=my-4-3*gr,M=`M${-w} ${t}Q0 ${t+9} ${w} ${t}C${w*.84} ${t+9+6*gr} ${w*.45} ${t+11+9*gr} 0 ${t+11+9*gr}C${-w*.45} ${t+11+9*gr} ${-w*.84} ${t+9+6*gr} ${-w} ${t}Z`; // the smile for a picture
  draw(M,'#fbf5ee',2.6);inside(M,()=>{for(let i=-3;i<4;i++)line(`M${i*7} ${t}V${t+30}`,1,'#c9b8b255')});draw(M,0,2.6);for(const s of[-1,1]){line(`M${s*(w-1)} ${t-2}q${s*4} -1 ${s*5} -4`,2.6,'#5d2f30');line(`M${s*(w+4)} ${t-9}Q${s*(w+11)} ${t} ${s*(w+6)} ${t+11}`,1.8,c.shade)}}
 else if(tk>.08){const o=6+tk*13,cw=15+max(0,sm)*3,cy=my-1-sm*3.4,M=`M${-cw} ${cy}Q0 ${my-5+sm*2} ${cw} ${cy}Q${cw*.8} ${my+o} 0 ${my+o}Q${-cw*.8} ${my+o} ${-cw} ${cy}Z`;draw(M,'#5b2029',2.4);inside(M,()=>{g.fillStyle=Tn('#f5ece6');g.fillRect(-14,my-8,28,9+max(0,sm)*2);ell(0,my+o+2,10,6,'#c9685f')})}
 else{line(`M-18 ${my-sm*4}Q0 ${my+sm*8} 18 ${my-sm*4}`,3,'#5d2f30');line(`M-7 ${my+9+sm*2}Q0 ${my+12+sm*2} 8 ${my+9+sm*2}`,2,c.lip+'99')}
 if(c.glasses){const G=c.glasses;both(()=>{g.beginPath();if(c.cat){g.moveTo(8,4);g.quadraticCurveTo(12,-12,34,-13);g.quadraticCurveTo(52,-14,66,-24);g.quadraticCurveTo(66,24,36,27);g.quadraticCurveTo(10,28,8,4)}else g.ellipse(33,8,27,26,0,0,7);g.fillStyle=Tn('#cfe8ff22');g.fill();g.lineWidth=4.6;g.strokeStyle=Tn(G);g.stroke();g.beginPath();g.moveTo(18,18);g.lineTo(32,-6);g.lineWidth=3;g.strokeStyle='#ffffff44';g.stroke()});line('M-8 2Q0 -4 8 2',4.6,G)}if(c.over)c.over(tn,e)
 g.restore()}


const X0='M-72 6C-84-46-70-112 0-116C70-112 84-46 72 6C70-20 64-44 50-58C20-68-20-68-50-58C-64-44-70-20-72 6Z';
const HAIR={
 // thick, pushed up and never combed
 MATEO:{back:'M-74 20C-90-20-88-90-40-112C10-128 70-116 80-70C90-30 84 0 74 20Z',front:'M-74 14C-90-10-94-46-84-66C-100-74-98-96-82-98C-84-120-60-136-42-126C-34-150-6-154 6-136C22-156 52-150 54-130C76-134 92-114 84-96C100-84 96-56 84-44C88-20 82 2 74 14C72-6 70-24 62-38C52-48 44-60 40-70C30-58 14-50-4-50C2-58 6-64 6-72C-10-56-34-48-54-46C-66-32-72-8-74 14Z',shine:['M-66-84C-40-112-6-122 30-116','M-40-108C-20-96-2-98 14-112','M20-128C40-120 56-108 62-88','M-74-60C-60-74-44-80-28-82','M44-92C60-84 72-70 74-52']},
 // a short bob under the beanie, pink at the ends
 ZOE:{back:'M-60-60C-98-40-96 30-92 62C-80 82-50 80-44 66L44 66C50 80 80 82 92 62C96 30 98-40 60-60Z',front:'M-70-40C-90-14-94 34-88 66C-76 74-62 70-58 60C-66 30-64 0-56-26C-40-40-20-46-2-48C6-36 26-24 58-24C66 0 66 32 58 60C62 70 76 74 88 66C94 34 90-14 70-40C40-60-40-60-70-40Z',shine:['M-78-10C-82 10-82 26-80 40','M78-10C82 10 82 26 80 40']},
 // short twists on top, clean sides
 MALIK:{back:'M-78 0C-88-44-74-112 0-116C74-112 88-44 78 0Z',front:'M-78 0C-86-30-84-58-74-72C-82-90-72-104-58-104C-58-122-38-128-26-120C-18-134 4-134 12-122C24-134 46-128 48-114C64-116 76-104 72-88C86-80 86-40 78 0C76-24 70-46 58-58C22-70-22-70-58-58C-70-46-76-24-78 0Z',shine:['M-58-84C-50-94-42-98-34-98','M-18-104C-8-110 2-110 10-106','M30-104C40-102 50-96 56-88','M-40-76C-20-82 0-84 18-82']},
 // long braids tied back, two in front, gold beads
 NAOMI:{back:'M-54-90C-108-70-96 10-98 60C-106 110-92 170-96 214C-84 224-70 222-66 212C-58 160-50 110-44 80L44 80C50 110 58 160 66 212C70 222 84 224 96 214C92 170 106 110 98 60C96 10 108-70 54-90Z',front:'M-70 26C-90-14-88-84-34-110C10-126 70-108 80-60C88-30 82 4 70 26C74-6 66-40 44-62C24-76 4-82-6-94C-14-76-40-66-54-48C-66-26-70 0-70 26Z',shine:['M-10-100C-30-92-54-74-68-44','M-18-106C-44-98-66-76-78-40','M4-104C26-96 52-78 68-44','M12-110C40-102 64-80 78-40','M-6-118L-6-94']},
 // straight and black, over one eye
 ELI:{back:'M-76 48C-94 0-92-80-52-108C-20-130 40-128 66-100C94-70 92 0 76 48Z',front:'M-74 46C-92 8-96-50-78-82C-58-116-20-126 14-122C56-120 86-90 86-48C92-10 86 26 76 48C74 20 72-4 62-26C60-12 56-4 50 4C50-14 46-30 38-42C34-20 26 0 12 14C14-4 12-20 6-34C-4-6-22 20-44 30C-38 14-38 2-40-10C-50 6-58 14-62 20C-68 30-72 38-74 46Z',shine:['M-60-70C-40-104 4-112 44-98','M-70-44C-56-76-30-94 0-100','M18-104C34-84 40-64 40-48','M-24-92C-38-66-44-40-44-16','M50-88C66-70 74-46 74-20']},
 IMANI:{back:'M-74 0C-84-50-60-104 0-108C60-104 84-50 74 0Z',front:'M-72 10C-84-30-78-90-24-104C-8-108 8-108 24-104C78-90 84-30 72 10C70-20 62-48 40-62C20-70 6-74 0-84C-6-74-20-70-40-62C-62-48-70-20-72 10Z',shine:['M0-104L0-84','M-14-100C-40-90-58-70-66-40','M14-100C40-90 58-70 66-40'],puffs:1},
 SENSEI:{back:'M-76 30C-92 10-90-30-76-44L76-44C90-30 92 10 76 30Z',front:'M-70-26C-88-22-94 6-84 34C-78 40-72 34-70 24C-68 6-66-10-62-24ZM70-26C88-22 94 6 84 34C78 40 72 34 70 24C68 6 66-10 62-24Z',shine:[]},
 BENNY:{back:'M-82 26C-104 6-100-44-78-56L78-56C100-44 104 6 82 26Z',front:'M-76-50C-100-46-106-14-96 4C-100 18-88 30-78 24C-70 14-72-10-68-34ZM76-50C100-46 106-14 96 4C100 18 88 30 78 24C70 14 72-10 68-34Z',shine:['M-90-24C-92-14-90-4-86 4','M90-24C92-14 90-4 86 4']},
 PRYCE:{back:'M-60-84C-100-60-98 10-88 58C-76 76-50 72-44 58L44 58C50 72 76 76 88 58C98 10 100-60 60-84Z',front:'M34-104C-10-130-76-110-86-54C-94-10-92 30-86 60C-76 70-62 64-58 52C-64 24-62-2-54-28C-20-40 14-60 34-88C48-62 58-32 60-2C62 20 60 40 58 52C62 64 76 70 86 60C92 30 94-10 86-54C80-90 58-108 34-104Z',shine:['M-72-50C-60-84-24-106 14-104','M-78-10C-80 14-78 34-74 48','M46-92C64-76 74-50 76-20','M-62-34C-44-62-14-84 18-92']},
 SHORT:{back:X0.slice(0,X0.indexOf('C70-20'))+'Z',front:X0,shine:['M-56-66C-36-92 0-100 34-92']},
 SWEEP:{back:'M-74 10C-86-40-74-112 0-118C74-112 86-40 74 10Z',front:'M-74 14C-88-34-80-100-26-118C20-134 80-112 84-56C86-30 82-6 74 14C72-10 66-34 54-52C30-40-6-44-26-64C-44-56-60-34-66-14C-70-4-72 4-74 14Z',shine:['M-60-70C-36-104 10-114 48-96','M-20-74C6-62 34-64 56-76']},
 LONG:{back:'M-60-90C-104-70-100 0-94 60C-104 90-90 120-80 134C-64 140-50 124-44 104L44 104C50 124 64 140 80 134C90 120 104 90 94 60C100 0 104-70 60-90Z',front:'M20-110C-14-130-76-108-86-52C-94-8-90 40-90 88C-80 98-66 90-62 74C-68 40-64 6-56-20C-30-40 2-62 20-86C40-62 56-32 58-4C62 26 66 52 62 74C66 90 80 98 90 88C90 40 94-8 86-52C78-96 50-114 20-110Z',shine:['M-72-50C-60-84-26-104 8-102','M-78 0C-82 28-82 50-80 72','M42-90C62-74 74-50 76-20','M80 14C82 34 84 54 82 72']}};
for(const[k,h]of Object.entries({MAIL:'SHORT',GUARD:'SHORT',LIBR:'LONG',TUBA:'SWEEP',BAND1:'LONG',BAND2:'SWEEP',BOY:'SWEEP',KID:'LONG',MAN:'SHORT',LADY:'LONG',FOUNDER:'SHORT'}))HAIR[k]=HAIR[h];
module.exports={LOOK,HAIR,face,use,draw,line,ell,soft,inside,tone:null};
