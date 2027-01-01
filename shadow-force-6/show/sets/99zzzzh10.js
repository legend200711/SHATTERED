// Nobody knows who the evil six are. Each of them has a black helmet of their own, and wears it whenever anybody else is there; only when they are alone (the attic, inside their giant) do we see their faces.
// +suit = helmet on    +suit +face = no helmet    : WHO -face = the helmet closes
module.exports=(reg,K,Q,ACT)=>{const X=K.X,{sin,cos,PI,abs,min,al,mix,oval,pen,fill,clip,glow,box,R,clamp}=K,D=X.dress,INK='#07050c',B='#1c1827',B2='#0f0c17',B3='#352f48',CC=X.C9,T=()=>K.env?.T||0;
const ALONE=new Set(['attic','inhalf']);
const S='M-78-16C-82-82-46-112 0-112C46-112 82-82 78-16C80 22 70 52 50 78L0 106L-50 78C-70 52-80 22-78-16Z',SK='M-88-30L-76-92L-34-114H34L76-92L88-30L84 46L54 92H-54L-84 46Z';
const gl=(d,c,w=5)=>{pen(d,al(c,.16),w*4.4);pen(d,al(c,.4),w*2);pen(d,c,w);pen(d,'#ffffffb0',w*.32)};
const BACK={ // what stands on top of it or behind it
ASHER(c){fill('M-14-100C-6-150 40-188 104-196C84-172 76-140 62-92Z',B3,4,INK);fill('M10-104C22-140 50-166 84-178C68-154 62-128 52-98Z',mix(c,B2,.55))},
SLOANE(c){for(const[y,l]of[[-64,86],[-34,104],[-4,80]])fill(`M58 ${y-14}L${58+l} ${y-40}L66 ${y+16}Z`,B3,4,INK);pen('M70-66L138-98M72-36L154-66M72-6L132-36',al(c,.9),4)},
KNOX(c){for(const q of[-1,1]){fill(`M${q*76}-40L${q*112}-62L${q*118} 30L${q*78} 56Z`,B3,4,INK);pen(`M${q*92}-34L${q*96} 26`,al(c,.9),5)}},
VERA(c){for(const[x,y,s]of[[-46,-104,1],[-8,-118,1.35],[32,-110,1.05]])fill(`M${x-16*s} ${y+18}L${x-5*s} ${y-44*s}L${x+12*s} ${y-56*s}L${x+18*s} ${y+16}Z`,'#7f9cc8',4,INK);pen('M-8-112L-2-178M-46-100L-44-138M34-106L40-156','#eaf3ff',4)},
SILAS(c){fill('M-76 40C-104-20-98-104-34-130C20-146 86-116 96-50C104 0 92 50 74 74L60-60Z','#2c293a',4,INK)},
THORNE(c){for(const[x,y,a,b]of[[-62,-84,-44,-60],[-26,-108,-16,-70],[16,-112,20,-76],[56,-90,50,-54]])fill(`M${x-15} ${y+16}L${x+a} ${y+b}L${x+17} ${y+8}Z`,'#4a4560',4,INK)}};
const helm=(k,o)=>()=>{const c=CC[k],g=K.g,tn=(o.turn||0)*14,talk=clamp(o.e?.talk||0),shut=(o.e?.open??1)<.15,P=k==='KNOX'?SK:S;BACK[k](c);fill(P,B,4,INK);
 clip(P,()=>{fill('M30-130H110V130H-12C48 84 66 40 62-10C60-62 50-96 30-130Z',B2);g.save();g.translate(tn,0);
  // torn on one side, like the page: that side shows its color, very dark
  const tear={ASHER:'M26-130L4-92L30-66L16-44',SLOANE:'M-96-52L-30-74L-44-92L40-122',KNOX:'M-110-70L-56-58L-30-78L12-60L44-80L110-62',VERA:'M-40-120L-22-84L-44-64L-60-46',SILAS:'M6-130C-14-90 16-70-4-46',THORNE:'M60-120L38-88L56-72L34-46'}[k];
  if(k==='ASHER')fill(tear+'L110-44V-130Z',al(mix(c,B2,.62),.9));if(k==='THORNE')fill(tear+'L110-40V-130Z',al(mix(c,B2,.66),.9));if(k==='SLOANE')fill(tear+'L-110-130Z',al(mix(c,B2,.62),.9));
  gl(tear,c,5);
  // the jaw
  if(k==='KNOX'){for(const x of[-34,-11,12,35])box(x-7,44,13,44,B2,3,3,INK)}
  else if(k==='THORNE'){fill('M-54 42L-36 62L-20 44L-2 66L16 44L34 62L54 42L44 84L0 108L-44 84Z',B3,4,INK)}
  else if(k==='SILAS'){pen('M0 46V98',al(c,.35),4)}
  else{fill('M-50 46L0 62L50 46L40 82L0 104L-40 82Z',B3,4,INK);pen('M-22 74L0 81L22 74',al(c,.75+talk*.25),4)}
  g.restore();fill('M-64-44C-58-78-36-98-10-104C-32-84-44-66-50-40Z',al('#fff',.16))});
 pen(P,INK,4);g.save();g.translate(tn,0);
 const a=shut?.25:1,v=(d,w)=>{pen(d,'#05040a',w+15);g.globalAlpha*=a;gl(d,c,w+talk*4);g.globalAlpha/=a};
 if(k==='ASHER')v('M-58-22L-8 2L8 2L58-22',9);
 if(k==='SLOANE'){fill('M-70-10L68-26L58 12L-54 20Z','#05040a',4,B3);v('M-52 4L50-8',6)}
 if(k==='KNOX'){fill('M-70-34H70V14H-70Z','#05040a',5,B3);for(const q of[-1,1])v(`M${q*50}-10H${q*20}`,13)}
 if(k==='VERA')for(const q of[-1,1]){oval(q*33,-4,31,31,'#05040a',0,6,B3);g.save();g.globalAlpha=a;g.lineWidth=5+talk*4;g.strokeStyle=c;g.beginPath();g.arc(q*33,-4,19,0,7);g.stroke();g.restore();pen(`M${q*33-12} 2L${q*33+2}-18`,'#ffffffb0',4);if(!K.tone)glow(q*33,-4,70,c,.4*a)}
 if(k==='SILAS'){oval(-26,-6,20,12,'#05040a',-.15,4,B3);g.save();g.globalAlpha=a;oval(-26,-6,9+talk*3,7+talk*2,c);g.restore();if(!K.tone)glow(-26,-6,70,c,.5*a)}
 if(k==='THORNE')for(const q of[-1,1]){const E=`M${q*12} 12L${q*26}-6L${q*66}-30L${q*52} 8Z`;fill(E,'#05040a',5,B3);g.save();g.globalAlpha=a;fill(`M${q*20} 7L${q*30}-3L${q*56}-20L${q*47} 4Z`,c);g.restore();if(!K.tone)glow(q*36,-4,60,c,.4*a)}
 if(!K.tone)glow(0,0,90,c,.14+talk*.16);g.restore()};X.ehelm=helm;
for(const k in CC){const d0=D[k];D[k]=o=>{d0(o);const f=n=>o.fl&&o.fl(n);if(!f('suit')||f('face')||ALONE.has(K.env?.sc?.name))return;o.helm=1;o.neck='#15121d';o.hat=helm(k,o);o.front=null;o.hairBack=null}}
// the helmet closes: light runs up over the face.  % shut10 d WHO
reg.FX.shut10={front(g,e){const o=e.St[e.a[0]];if(!o)return;const u=e.k/e.d,c=CC[e.a[0]],s=(Q.SCALE[e.a[0]]||.42)/.42;glow(o.x,o.y-(o.up||0)-345*s,210*s,c,.85*sin(u*PI));for(let i=0;i<9;i++){const a=i*.7,r=(1-u)*190+40;pen(`M${o.x+cos(a)*r} ${o.y-345*s+sin(a)*r}l${cos(a)*34} ${sin(a)*34}`,al(c,sin(u*PI)),6)}}};
};
