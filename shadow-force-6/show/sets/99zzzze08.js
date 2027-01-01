// The six new teenagers have suits of their own: black, torn on one side like the page, nothing in them copied from the heroes' suits. Nobody of the six ever wears a hero's helmet, only the bright disguise in episode 8 does.
module.exports=(reg,K,Q,ACT)=>{const X=K.X,{sin,cos,PI,al,mix,box,oval,pen,fill,at,clip,glow}=K,INK='#0c0912',D=X.dress,L=Q.A.LOOK,T=()=>K.env?.T||0;
const CC=X.C9={ASHER:'#ff4a3c',SLOANE:'#ff5cb4',KNOX:'#ffbf2a',VERA:'#4a9cff',SILAS:'#d9d6f2',THORNE:'#45d97e'};
const gl=(d,c,w=5)=>{pen(d,al(c,.16),w*4.4);pen(d,al(c,.4),w*2);pen(d,c,w);pen(d,'#ffffffb0',w*.32)};
// the tear: each one's own line across the chest
const TR={ASHER:'M84-20L40 46L62 70L10 130L34 158L-30 222L-8 246L-70 336',SLOANE:'M70-20L-22 150H30L-64 340',KNOX:'M-120 90L-60 120L-34 92L20 128L52 96L120 124',VERA:'M4-30L-26 60L22 110L-18 190L16 250L-6 336',SILAS:'M-96 40Q-20 70 20 130T96 250',THORNE:'M88-20Q20 60 46 120T-20 220T-60 336'};
const plate=(q,c,n,sp)=>{for(let i=n-1;i>=0;i--){const y=i*30;fill(`M${q*52} ${-26+y}C${q*96} ${-54+y} ${q*150} ${-40+y} ${q*(168-i*6)} ${14+y}L${q*(150-i*5)} ${44+y}C${q*128} ${20+y} ${q*96} ${14+y} ${q*60} ${22+y}Z`,i?'#1f1b2b':'#2d283d',4,INK);pen(`M${q*(150-i*5)} ${42+y}C${q*128} ${18+y} ${q*96} ${12+y} ${q*62} ${20+y}`,al(c,.85),3)}if(sp)for(let i=0;i<3;i++)fill(`M${q*(84+i*28)} ${-36+i*9}l${q*6}-44l${q*20} 54Z`,'#4a4560',3.4,INK)};
const suit=(k,o)=>{const c=CC[k];o.wear='sweater';o.collar=0;o.topc={c:'#1d1928',d:'#110e19',e:'#332d44'};o.sleeve='#1d1928';o.cuff='#2d283d';o.pants='#16131f';o.shoe='#2a2538';o.glove={skin:'#2d283d',shade:'#171320'};o.helm=0;o.hairBack=null;
 o.chest=(sw,wa,he)=>{const body=`M-36-24C-56 0 ${-sw+32} 4 ${-sw+2} 40C${-sw-3} 110 ${-wa-3} 210 ${-wa} 296L${-he+2} 340H${he-2}L${wa} 296C${wa+3} 210 ${sw+3} 110 ${sw-2} 40C${sw-32} 4 56 0 36-24Z`;clip(body,()=>{
   // the torn half shows its colour, very dark
   if(k!=='KNOX'&&k!=='SILAS')fill(TR[k]+'H190V-60Z',al(mix(c,'#0c0912',.66),.9));
   if(k==='SILAS')fill(TR[k]+'V400H-200V40Z',al('#3a384c',.9));if(k==='KNOX')fill(TR[k]+'V-60H-120Z','#2e2838');
   gl(TR[k],c,k==='KNOX'?7:5)});
  if(k==='KNOX'){plate(-1,c,2);plate(1,c,2);for(const q of[-1,1])box(q*58-26,170,52,70,'#2d283d',8,4,INK)}
  else if(k==='SLOANE')plate(1,c,1);else if(k==='THORNE')plate(-1,c,2,1);else if(k==='ASHER')plate(-1,c,3);else if(k==='VERA'){plate(1,c,1);for(const[x,y,r]of[[-58,96,30],[-76,158,22],[-40,160,18]]){fill([0,1,2,3,4,5].map(i=>(i?'L':'M')+(x+r*cos(i*PI/3))+' '+(y+r*sin(i*PI/3))).join('')+'Z','#7f9cc8',3.4,INK);pen(`M${x-r*.4} ${y+r*.3}L${x+r*.3} ${y-r*.5}`,'#eaf3ff',4)}}
  else{fill('M-92-34Q0 26 92-34L104 26Q60 84 0 78Q-60 84-104 26Z','#3a374c',4,INK);pen('M-94 16Q-50 62 0 58Q50 62 94 16',al(c,.7),3);fill('M52 50L84 190L58 176L40 196L26 64Z','#3a374c',4,INK)}
  // a stand-up collar with one high side, a belt with half a ring
  if(k!=='SILAS'){fill('M-56-22L-66-72L-30-50L0-12L30-46L46-58L54-22Q0 26-56-22Z','#2d283d',4,INK);pen('M-64-66L-30-46L0-6',c,3.4)}
  box(-104,286,208,24,'#0e0b15',5,4,INK);K.g.save();K.g.lineWidth=7;K.g.strokeStyle=c;K.g.beginPath();K.g.arc(0,298,19,PI*.5,PI*1.62);K.g.stroke();K.g.restore()};
 o.armFx=(a,j,e)=>{const u=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];for(const t of k==='KNOX'?[.35,.55,.75]:[.5,.68]){const p=u(j,e,t);pen(`M${p[0]-22} ${p[1]-5}l44 10`,al(c,.9),k==='KNOX'?7:4)}};
 o.legFx=(h,kn,e)=>{if(h[0]>0===(k!=='SLOANE'))gl(`M${h[0]} ${h[1]+70}L${kn[0]-10} ${kn[1]-30}L${kn[0]+10} ${kn[1]}L${e[0]-2} ${e[1]-24}`,c,3.4);pen(`M${e[0]-26} ${e[1]-34}h52`,al(c,.9),5)}};
for(const k in CC){const d0=D[k];D[k]=o=>{if(!(o.fl&&o.fl('suit')))return d0(o);const q={fl:()=>0};d0(q);o.hat=q.hat;if(k==='VERA')o.front=q.front;suit(k,o)}}

// ── THE DISGUISE. +bright: one of the six in a hero's colours, helmet and all · +melt: it runs off like paint in the rain (2.6 s), and there's the face
const OF={ASHER:'MATEO',SLOANE:'ZOE',KNOX:'MALIK',VERA:'NAOMI',SILAS:'ELI',THORNE:'ROWAN'},{lerp,min,max,clamp,R}=K,COL=X.COL,FX=reg.FX,num=e=>e.a.map(Number);
const p0=X.person;X.person=(g,o,env,p)=>{const n=OF[o.who];if(!n)return p0(g,o,env,p);
 if(o.fl('faint')){const t=env.T,a=.42+.14*sin(t*1.7+o.x);const l=K.layer('faint',g.canvas.width,g.canvas.height);l.x.setTransform(g.getTransform());K.use(l.x);p0(l.x,o,env,p);K.use(g);g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=a;g.drawImage(l.c,0,0);g.restore();return}
 if(!o.fl('bright'))return p0(g,o,env,p);
 const has=o.a.flag.some(q=>q.k==='melt'&&q.t<=env.T),u=has?X.ramp1(o,'melt',2.6):0,hero=()=>{const q={...o,who:'E_'+n,e:{...o.e},_bright:1};q.fl=f=>f==='suit'||f==='melt'?0:o.fl(f);p0(g,q,env,p)};
 if(u<.001)return hero();const c=COL[n==='ROWAN'?'GREEN':n]||COL[n];
 if(u<.999){const k=o.s/.42,top=o.y-(o.up||0)-340*k,y=lerp(top,o.y+30,u),w=230*k,P=[];for(let i=0;i<=16;i++)P.push([o.x-w+i*w/8,y+(R(i*3+o.who.length)-.3)*60*k*sin(u*PI)]);const E=P.map(q=>q.join(' ')),part=(d,f)=>{g.save();g.beginPath();g.clip(new K.Path2D(d));f();g.restore()};
  part(`M${o.x-w} ${y-2200}H${o.x+w}L${[...E].reverse().join('L')}Z`,()=>p0(g,o,env,p));part(`M${E.join('L')}L${o.x+w} ${o.y+300}H${o.x-w}Z`,hero);
  oval(o.x,o.y+6,80*k*u+20,15*k*u+4,al(c,.85),0,3,INK);for(let i=0;i<9;i++){const v=(T()*1.3+R(i))%1,x=o.x+(R(i+5)-.5)*110*k,Y=lerp(y,o.y,v*v);fill(`M${x} ${Y-15}C${x+9} ${Y-2} ${x+9} ${Y+9} ${x} ${Y+9}C${x-9} ${Y+9} ${x-9} ${Y-2} ${x} ${Y-15}Z`,c,2.5,INK)}return}
 const v=min(1,(X.since(o,'melt')-2.6)/2.5);if(v<1)oval(o.x,o.y+6,100*(1-v*.5),19*(1-v*.5),al(c,.85*(1-v)));p0(g,o,env,p)};
// ── THEIR POWERS. Asher's cold fire: % cfire d x y s   (blue-white, and frost creeps out from under it)
const flame=(x,y,s,seed)=>{const t=T();glow(x,y-60*s,170*s,'#8fd0ff',.5);for(const[c,k,w]of[['#3a6ad8',1,34],['#8fd8ff',.74,25],['#f2fbff',.46,15]])for(let i=-2;i<3;i++){const h=(110-abs2(i)*22)*k*s*(1+.22*sin(t*9+i*2+seed)),X0=x+i*17*s*(k*.5+.5),sw=sin(t*6+i+seed)*12*s;fill(`M${X0-w*s*.7} ${y}C${X0-w*s} ${y-h*.4} ${X0-6*s+sw} ${y-h*.6} ${X0+sw} ${y-h}C${X0+10*s+sw} ${y-h*.55} ${X0+w*s} ${y-h*.4} ${X0+w*s*.7} ${y}Q${X0} ${y+16*s} ${X0-w*s*.7} ${y}Z`,al(c,.9))}for(let i=0;i<6;i++){const v=(t*.5+R(i+seed))%1;oval(x+(R(i+9)-.5)*120*s,y-v*190*s,3.5*s,3.5*s,al('#eaf8ff',1-v))}},abs2=Math.abs;
FX.cfire={front(g,e){const[x,y,s=1]=num(e);flame(x,y,s*clamp(e.k*3),1)}};
// frost runs over the stones.  % frost9 d x y w
FX.frost9={back(g,e){const[x,y,w=300]=num(e),u=clamp(e.k/1.4);K.g.save();K.g.globalAlpha=.85;for(let i=0;i<22;i++){const a=i*.2856,r=w*u*(.5+R(i)*.5),x1=x+cos(a)*r,y1=y+sin(a)*r*.22;pen(`M${x} ${y}L${x1} ${y1}`,'#cfeaff',5);for(const k of[.45,.7]){const mx=lerp(x,x1,k),my=lerp(y,y1,k);pen(`M${mx} ${my}l${cos(a+.7)*r*.22} ${sin(a+.7)*r*.06}M${mx} ${my}l${cos(a-.7)*r*.22} ${sin(a-.7)*r*.06}`,'#e8f6ff',3.4)}}K.g.restore()}};
// Vera's mirror wall: tall panes of glass that throw everything back.  % mirror9 d x y h [flash]
FX.mirror9={mid(g,e){const[x,y,h=330]=num(e),u=clamp(e.k*2.6),f=+(e.a[3]||0);glow(x,y-h*.5,h*.7,'#6fa8ff',.3);for(let i=-1;i<2;i++){const w=74,hh=(h-abs2(i)*60)*u,X0=x+i*(w+4),D=`M${X0-w/2} ${y}L${X0-w/2} ${y-hh+26}L${X0} ${y-hh}L${X0+w/2} ${y-hh+26}L${X0+w/2} ${y}Z`;fill(D,al('#9cc4f4',.62),5,'#22305a');clip(D,()=>{const s=((T()*.25+i*.2)%1)*2-.5;fill(`M${X0-60+s*120} ${y}L${X0+s*120} ${y-hh}h34L${X0-26+s*120} ${y}Z`,'#ffffff90');pen(`M${X0-26} ${y-20}L${X0+20} ${y-hh+50}`,'#eaf4ff',4)})}if(f&&e.k<.5)glow(x,y-h*.55,260*(1-e.k*2),'#fff',.9)}};
// Thorne's hedge, all thorns.  % thorn9 d x y w h
FX.thorn9={mid(g,e){const[x,y,w=260,h=240]=num(e),u=K.ease?K.ease(e.k,0,.7):clamp(e.k*1.5);for(let j=0;j<7;j++){const X0=x+(j-3)*w/6,q=j%2?1:-1,hh=h*u*(.75+R(j+3)*.4),P=i=>[X0+q*sin(i*.9+j)*34,y-hh*i/8];let d='M'+P(0);for(let i=1;i<=8;i++)d+='L'+P(i);pen(d,INK,20);pen(d,j%2?'#1f5a3a':'#2b7048',12);for(let i=1;i<=8;i++){const[a,b]=P(i),s=i%2?1:-1;fill(`M${a} ${b-9}l${s*30}-9l${-s*30} 26Z`,'#c8d4c4',3,INK)}}}};

for(const k in OF){const d1=D[k];D[k]=o=>{d1(o);if(o.fl&&o.fl('half'))o.rItem={draw:()=>X.upright(()=>at(0,0,()=>X.hsword(OF[k]),.9,.2)),behind:0}}}
// three arrows of light fly in, stick in the thorns, and go out.  % darts9 d x y
FX.darts9={front(g,e){const[x,y]=num(e);for(let i=0;i<3;i++){const t=e.k-i*.15;if(t<.05)continue;const u=clamp(t/.3),X0=lerp(x-620,x+i*34,u),Y=y+(i-1)*62,a=1-clamp((t-1.2)/.8);if(a<=0)continue;g.save();g.globalAlpha=a;glow(X0,Y,90,'#4dff8e',.5);pen(`M${X0-60} ${Y}H${X0+46}`,INK,15);pen(`M${X0-60} ${Y}H${X0+46}`,'#4dff8e',8);g.restore();if(t>.3&&t<.5)glow(X0+40,Y,130*(1-(t-.3)/.2),'#fff',.9)}}};
};
