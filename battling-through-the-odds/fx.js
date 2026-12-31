// Camera, impacts, smoke, teleports, beams, and brawls (who hits whom, when).
const M=require('./rig.js');const{W,H,P,R,INK,shape,clip,ell,line,at,glow,text,fig,POSE,flame,zap,bolt,run,walk,shamble,sin,cos,min,max,abs,floor}=M;
const cl=(v,a=0,b=1)=>min(b,max(a,v)),lp=(a,b,v)=>a+(b-a)*v,ez=v=>v*v*(3-2*v),out=v=>1-(1-v)**3;const seg=(u,a,b)=>cl((u-a)/(b-a));
const cam=(cx,cy,z,f,sh=0,t=0,r=0)=>{const g=M.g;g.save();const q=floor(t*24);g.translate(480+(R(q)-.5)*sh,360+(R(q+7)-.5)*sh);g.rotate(r);g.scale(z,z);g.translate(-cx,-cy);f();g.restore()};
const fill=(c,a=1)=>{const g=M.g;g.save();g.globalAlpha=a;g.fillStyle=c;g.fillRect(-20,-20,W+40,H+40);g.restore()};
const grad=(...c)=>{const g=M.g,q=g.createLinearGradient(0,0,0,H);c.forEach((k,i)=>q.addColorStop(i/(c.length-1),k));g.fillStyle=q;g.fillRect(-20,-20,W+40,H+40)};
const rays=(x,y,t,c='#ffffff',n=60,r0=300,a=.5)=>{const f=floor(t*8),g=M.g;g.save();g.globalAlpha=a*.7;for(let i=0;i<n;i++){const k=R(i+f*3)*P*2,b=k+.008+R(i+50+f)*.022,q=r0*(.8+R(i+f)*.6);shape([[x+cos(k)*q,y+sin(k)*q*.8],[x+cos(k)*1300,y+sin(k)*1300],[x+cos(b)*1300,y+sin(b)*1300]],c,0)}g.restore()};
const dash=(t,c='#ffffff',a=.5,dir=1)=>{const g=M.g;g.save();g.globalAlpha=a;for(let i=0;i<34;i++){const w=140+R(i)*420,x=W+300-((t*(2400+R(i+3)*1800)+R(i+9)*1900)%(W+900));g.fillStyle=c;g.fillRect(dir>0?x-200:W-x,R(i+21)*H,w,1+R(i+5)*5)}g.restore()};
const word=(s,x,y,u,c='#ffe23d',z=80,r=-.1)=>{if(u<0||u>.75)return;const k=u<.12?lp(1.7,1,u/.12):1+u*.06,g=M.g;g.save();g.globalAlpha=1-seg(u,.55,.75);at(x,y,k,()=>text(s,0,0,z,c,{ink:z*.24}),r);g.restore()};
const burst=(x,y,u,c='#ffe23d',s=1)=>{if(u<0||u>.3)return;const k=out(u/.3),n=9,p=[];for(let i=0;i<n*2;i++){const a=i/n*P+.3,q=(i%2?34:92+R(i)*50)*s*(.5+k*.6)*(1-seg(u,.18,.3)*.7);p.push([x+cos(a)*q,y+sin(a)*q])}glow(x,y,170*s,c,.8*(1-k));if(u<.24){shape(p,c,3);shape(p.map(q=>[x+(q[0]-x)*.55,y+(q[1]-y)*.55]),'#fff',0)}for(let i=0;i<8;i++){const a=R(i+x)*P*2,q=(60+k*130)*s;line([[x+cos(a)*q,y+sin(a)*q],[x+cos(a)*(q+34*(1-k)),y+sin(a)*(q+34*(1-k))]],5*(1-k)+1,'#fff')}};
const poof=(x,y,u,c=['#d8ffd0','#9be08a'],s=1)=>{if(u<0||u>.8)return;const k=out(u/.8),g=M.g;g.save();g.globalAlpha=1-seg(u,.35,.8);ell(x,y-k*26,(30+k*50)*s,(28+k*44)*s,c[1]);for(const j of[0,1])for(let i=0;i<9;i++){const a=i/9*P*2+.4,q=(22+k*70)*s;ell(x+cos(a)*q,y+sin(a)*q*.8-k*26,(38*(1-k*.45))*s*(j?.8:1),(36*(1-k*.45))*s*(j?.8:1),j?c[0]:c[1],0,j?0:3)}for(let i=0;i<6;i++){const a=R(i+3)*P*2,q=(40+k*150)*s;star(x+cos(a)*q,y+sin(a)*q-k*30,10*s,'#fff6b0')}g.restore()};
const star=(x,y,r,c,ink=0)=>{const p=[];for(let i=0;i<10;i++){const a=i*P/5-P/2,q=i%2?r*.45:r;p.push([x+cos(a)*q,y+sin(a)*q])}shape(p,c,ink)};
// teleport: squashes into a column of light. v 0 = here, 1 = gone
const tele=(x,y,s,v,c,f)=>{if(v<=0)return f([1,1]);if(v<1){f([max(.03,1-v*1.02),1+v*.35])}const a=sin(P*cl(v));glow(x,y-130*s,190*s,c,a);shape([[x-26*s*a,y+6],[x-9*s*a,y-420*s],[x+9*s*a,y-420*s],[x+26*s*a,y+6]],'#ffffff',0);for(let i=0;i<10;i++)ell(x+(R(i)-.5)*130*s,y-R(i+4)*270*s-v*40,4*a,4*a,c)};
const ring=(x,y,u,c,s=1)=>{if(u<0||u>.5)return;const k=out(u/.5),g=M.g;g.save();g.globalAlpha=1-k;g.strokeStyle=c;g.lineWidth=16*(1-k)+1;g.beginPath();g.ellipse(x,y,220*k*s,60*k*s,0,0,P*2);g.stroke();g.restore()};
const beam=(x,y,x2,y2,w,cs,t)=>{const a=Math.atan2(y2-y,x2-x),l=Math.hypot(x2-x,y2-y);at(x,y,1,()=>{const g=M.g;cs.forEach((c,j)=>{const q=w*(1-j*.27),p=[[0,-q*.35]];for(let i=1;i<14;i++)p.push([i/14*l,-q*(.5+.12*sin(i*1.7-t*38+j*2)+.05*sin(i*4+t*60))]);p.push([l,-q*.55],[l+q*.4,0],[l,q*.55]);for(let i=13;i>0;i--)p.push([i/14*l,q*(.5+.12*sin(i*1.9-t*41+j)+.05*sin(i*5+t*55))]);p.push([0,q*.35]);shape(p,c,0)})},a);glow(x,y,w*1.5,cs[0].slice(0,7),.5);glow(x2,y2,w*1.9,cs[0].slice(0,7),.5);glow(x2,y2,w*.9,'#ffffff',.7)};
const aura=(x,y,s,t,c,c2)=>{glow(x,y-140*s,290*s,c,.55);const g=M.g;g.save();g.globalAlpha=.55;for(const[k,q]of[[1,c],[.72,c2]]){const p=[[x-80*s*k,y]];for(let i=0;i<9;i++){const v=i/8,h=(120+230*sin(P*v)+34*sin(t*13+i*2.3))*s*k;p.push([x+(v-.5)*190*s*k+sin(t*9+i)*8,y-h]);if(i<8)p.push([x+(v-.44)*185*s*k,y-h*.72])}p.push([x+80*s*k,y]);shape(p,q,0)}g.restore()};
const lerpP=(a,b,f)=>a.map((v,i)=>lp(v,b[i],f));
const pose=(p,u)=>p==='run'?run(u*15):p==='walk'?walk(u*8):p==='shamble'?shamble(u*6):Array.isArray(p)?p:POSE[p];
// keys: [time, pose, x, height, rotation, flip]
const tr=(u,K)=>{let i=0;while(i<K.length-1&&u>=K[i+1][0])i++;const a=K[i],b=K[min(i+1,K.length-1)],w=b[0]-a[0],f=w>0?cl((u-a[0])/w):0,q=out(f);return{p:lerpP(pose(a[1],u),pose(b[1],u),q),x:lp(a[2],b[2],q),y:max(0,lp(a[3]||0,b[3]||0,f)),rot:lp(a[4]||0,b[4]||0,f),flip:f>.5&&i<K.length-1?b[5]:a[5]}};
const actor=(n,u,K,gy,s,t,o={})=>{const q=tr(u,K);fig(n,q.x,gy,s,{p:q.p,y:q.y/s,rot:q.rot,flip:q.flip,t,...o});return q};
const TINT=[{},{top:'#4a7fb0',top2:'#2f5a85',skin:'#a6d86a',skin2:'#74a548',hair:'#7a3a2a'},{top:'#8a5ab0',top2:'#633b85',skin:'#7cc98f',skin2:'#4f9668',hair:'#2f2a2a'},{top:'#d8a03a',top2:'#a87420',hair:'#6a6a7a'}];
const PF={ZOMBIE:['#d8ffd0','#8fd97a'],NINJA:['#e8d8f0','#8a5a90']};
// a minion that walks in from dx away, gets hit at time h at x, flies off in direction dir and goes poof
const foe=(kind,i,u,h,x,dir,gy,s,t,o={})=>{const v=u-h;if(v<0){const go=o.go??1.6,fx=x+dir*(o.dx??420)*cl(-v/go);const far=-v/go>1.05;if(far&&!o.wait)return;const jump=kind==='NINJA'&&-v<go?abs(sin((-v)*5))*40:0;fig(kind,fx,gy,s,{p:kind==='NINJA'?(-v<.35?'wind':'run'==='x'?0:run(u*15+i)):shamble(u*6+i*2),flip:dir>0,t:t+i,y:jump,c:kind==='ZOMBIE'?TINT[i%4]:{},e:{m:.3+.3*sin(t*9+i)}});return}
 const X=x+dir*(60+v*560),Y=v*560-v*v*800;if(v<.6)fig(kind,X,gy,s,{p:lerpP(POSE.hurt,POSE.cheer,cl(v*3)),flip:dir>0,t:t+i,y:max(0,Y),rot:(dir>0?-1:-1)*v*7,c:kind==='ZOMBIE'?TINT[i%4]:{}});poof(x+dir*(60+.6*560),gy-90*s-60,v-.55,PF[kind],s*1.1)};
const WORDS=['POW!','BAM!','WHAM!','KA-POW!','BOOM!','ZAP!','THWACK!','BONK!'];
const FARM={flame:1,zap:1};
// hits: [time,x,dir,move,kind]. The hero runs, jumps or teleports from one to the next.
const brawl=(n,u,t,hits,o={})=>{const gy=o.gy||640,s=o.s||.95,C=n==='CHRIS'?'#ff8a2a':'#7ddcff';const K=[[-1,'guard',o.x0??480,0,0,hits[0][2]<0]];
 hits.forEach((h,i)=>{const[T,x,d,mv]=h,far=FARM[mv],X=x-d*(far?300:mv==='fly'?96:84),fl=d<0,pre=i?hits[i-1]:null;const S=mv==='flame'||mv==='zap'?'thrust':mv==='fly'?'fly':mv;
  if(mv==='fly')K.push([T-.42,'land',X-d*190,0,0,fl],[T-.2,'jump',X-d*90,95,0,fl],[T,S,X,80,0,fl],[T+.28,'land',X+d*24,0,0,fl]);
  else if(mv==='spin')K.push([T-.45,'land',X-d*140,0,0,fl],[T-.22,'tuck',X-d*60,120,-P*d*0+(-P),fl],[T-.04,'tuck',X-d*16,40,-P*2,fl],[T,'kick',X,0,0,fl],[T+.22,'kick',X,0,0,fl]);
  else K.push([T-.24,far?'power':mv==='cut'?'over':'wind',X-d*(far?0:26),0,0,fl],[T-(far?.12:0),S,X,mv==='upper'?46:0,0,fl],[T+.2,S,X,mv==='upper'?60:0,0,fl])});
 K.push([hits[hits.length-1][0]+.6,'guard',K[K.length-1][2],0,0,hits[hits.length-1][2]<0]);K.sort((a,b)=>a[0]-b[0]);
 // between hits: run if far, or blink away with teleport
 let v=0;const q=tr(u,K);if(o.tp)for(let i=0;i<hits.length;i++){const T=hits[i][0]-(hits[i][3]==='fly'||hits[i][3]==='spin'?.5:.32);if(u>T-.16&&u<T+.12)v=1-abs((u-T+.02)/.15);}
 const rn=!o.tp&&K.findIndex(a=>a[0]>u);let p=q.p;if(rn>0&&rn<K.length&&abs(K[rn][2]-K[rn-1][2])>150&&!q.y)p=run(u*17);
 hits.forEach((h,i)=>foe(h[4]||'ZOMBIE',i+(o.seed||0),u,h[0],h[1],h[2],gy+((i%2)*10-5),s*(.92+R(i+9)*.12),t,o));
 tele(q.x,gy,s,cl(v),C,k=>{M.g.save();if(k[0]<1){M.g.translate(q.x,gy);M.g.scale(...k);M.g.translate(-q.x,-gy)}fig(n,q.x,gy,s,{p,y:q.y/s,rot:q.rot,flip:q.flip,t,e:{angry:1,grit:sin(t*2)>0},fx:o.fx?o.fx:o.nofx?0:n==='CHRIS'?(x,y)=>flame(x,y,.42,t):(x,y)=>zap(x,y,.42,t)});M.g.restore()});
 hits.forEach((h,i)=>{const w=u-h[0],x=h[1]+h[2]*6,y=gy-150*s,X=h[1]-h[2]*230;if(h[3]==='flame'&&w>-.12&&w<.12)beam(X,gy-178*s,x,gy-160*s,52,['#ff4a12','#ff9a1f','#fff0a0'],t);if(h[3]==='zap'&&w>-.1&&w<.16)for(let j=0;j<3;j++)bolt(X,gy-178*s,x,gy-150*s,4,floor(t*12)*3+j*31);burst(x,y,w,h[3]==='zap'||n==='MARIA'?'#8fe8ff':'#ffb52e',.95);if(i%2===0||o.words)word(WORDS[(i*3+(o.seed||0))%8],x+h[2]*20,y-110,w,n==='MARIA'?'#9beaff':'#ffe23d',62,h[2]*-.1)});return q};
const shakeOf=(u,hits,a=16)=>{let s=0;for(const h of hits){const v=u-h[0];if(v>=0&&v<.2)s=a*(1-v/.2)}return s};
const hitFx=hits=>hits.map(h=>`${h[3]==='zap'?'zap':h[3]==='flame'?'fire':'hit'}@${h[0].toFixed(2)} whoosh@${(h[0]-.25).toFixed(2)} poof@${(h[0]+.55).toFixed(2)}`).join(' ');
module.exports={...M,get g(){return M.g},cl,lp,ez,out,seg,cam,fill,grad,rays,dash,word,burst,poof,star,tele,ring,beam,aura,lerpP,pose,tr,actor,foe,brawl,shakeOf,hitFx,TINT};
