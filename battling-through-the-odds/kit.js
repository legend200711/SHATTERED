// Small helpers shared by the episodes with the team of five (from episode 4 on).
const D=require('./direct.js');const{shot,talk,place,truck,fig,cam,fill,grad,rays,dash,text,glow,shape,line,ell,aura,poof,burst,tele,star,beam,bolt,brawl,shakeOf,tr,POSE,lerpP,run,walk,shamble,HEAD,L,clip,sin,cos,P,R,cl,lp,ez,out,max,min,abs,floor,at,hitFx,word,TINT,slash,TEAM,SZ,ANI,PC,HAND,sw,spin,wave,wall,beast,spiritFace,link,scorpion,blink,rockAt,INK}=D;
const g0=f=>{D.g.save();f();D.g.restore()},by=n=>(cx,cy,k)=>place(n,k.t,cx,cy);
const NEW=['DIEGO','JADE','MARCUS'];const PN=['#e8d8f0','#8a5a90'];const SAND=['#fff0c0','#e0b060'];
const man=(n,x,o={})=>({n,x,s:SZ[n],civ:1,...o}),gi=(n,x,o={})=>({n,x,s:SZ[n],p:'ready',still:1,e:{angry:1},fx:sw(n),...o});
const MS=(a,b,o={})=>[{n:'SHADOW',x:a,s:1.02,flip:1,...o.S},{n:'SALEM',x:b,s:.97,flip:1,...o.X}];
const five=(X,o)=>TEAM.map((n,i)=>man(n,X[i],o?.[n]));
const COLS={CHRIS:['#2a0a08','#e05a1a','#ffe23d'],MARIA:['#120a50','#7a5aff','#c8f4ff'],DIEGO:['#04281c','#2aa060','#e0ffe8'],JADE:['#081a4a','#2a7ae0','#d0f0ff'],MARCUS:['#3a1a06','#d08a2a','#fff0c0']};
const stage=(t,n)=>{const c=COLS[n];grad(c[0],c[1]);rays(480,360,t,c[2],46,230,.4)};
const AU={CHRIS:['#ff6a1f','#ffd21f'],MARIA:['#5a6aff','#c8f4ff'],DIEGO:['#2ac060','#d0ffd8'],JADE:['#2f7aff','#a8e8ff'],MARCUS:['#e0901a','#ffe9a0']};
const au=(n,x,y,s,t)=>aura(x,y,s,t,...AU[n]);
const dunes=(h,t)=>{if(h<=0)return;if(h>40){D.g.fillStyle='#e0b060';D.g.fillRect(-480,716,1920,300)}for(const[x,w,k]of[[-120,300,1],[250,340,.7],[620,380,.9],[1050,340,1.1]])shape([[x-w,1000],[x-w,720],[x-w*.5,660-h*k*.5,x,640-h*k],[x+w*.5,660-h*k*.5,x+w,720],[x+w,1000]],'#e0b060',0);for(let i=0;i<20;i++){const u=(t*.5+R(i))%1;ell(1200-u*1500,300+R(i+4)*350+sin(t*3+i)*12,5,2.4,'#f0cc88')}};
const city=(h=60)=>(cx,cy,k)=>{place('streetX',k.t,cx,cy);dunes(h,k.t)};
const stone=(x,y,s,t)=>{glow(x,y,190*s,'#8fd0ff',.8);glow(x,y,90*s,'#ffd27a',.9);for(let i=0;i<8;i++){const a=t*.8+i*P/4;line([[x+cos(a)*56*s,y+sin(a)*56*s],[x+cos(a)*(90+sin(t*6+i)*16)*s,y+sin(a)*(90+sin(t*6+i)*16)*s]],4*s,'#fff')}shape([[x,y-46*s],[x+30*s,y-10*s],[x+18*s,y+40*s],[x-18*s,y+40*s],[x-30*s,y-10*s]],'#e8f8ff',3);shape([[x,y-46*s],[x,y+40*s],[x-18*s,y+40*s],[x-30*s,y-10*s]],'#ffb05a',0)};
const night=(cx,cy,k)=>{place('camp',k.t,cx,cy);fill('#0a1040',.58);for(let i=0;i<14;i++)glow(80+R(i)*820+sin(k.t+i)*20,330+R(i+4)*250,12,'#c8ff7a',.4+.4*sin(k.t*3+i))};
const taxi=(x,y,s,t)=>at(x,y,s,()=>{ell(0,4,150,10,'#0004');shape([[-150,-30],[-146,-78],[-86,-84],[-56,-128],[52,-128],[88,-84],[146,-76],[150,-30]],'#ffd21f',4);shape([[-74,-86],[-50,-118],[-6,-118],[-6,-86]],'#cfeeff',3);shape([[6,-86],[6,-118],[46,-118],[72,-86]],'#cfeeff',3);for(let i=0;i<14;i++)if(i%2)shape([[-140+i*20,-70],[-120+i*20,-70],[-120+i*20,-58],[-140+i*20,-58]],'#1a1020',0);for(const w of[-88,88]){ell(w,-24,28,28,'#201a28',0,3);ell(w,-24,12,12,'#c9ccd8')}});
const cutFx=H=>hitFx(H).replace(/hit@/g,'slash@'),cuts=(H,u,c,s=1)=>H.forEach((h,i)=>h[3]==='cut'&&slash(h[1]-h[2]*30,470,u-h[0]+.05,c,h[2],s,i%2?.5:-.3));
const BELT={DIEGO:['GREEN BELT!','#8dffae'],JADE:['PURPLE BELT!','#d49aff'],MARCUS:['RED BELT!','#ff8a8a']};
const PX=[340,630,190,775,485],pose5=(k,t,p0,f=0)=>{const S=[['MARCUS',480,640,1.32],['DIEGO',190,672,1.24],['JADE',780,672,1.2],['CHRIS',345,706,1.36],['MARIA',622,706,1.32]];S.forEach(([n,x,y,s])=>{const d=x<480?-1:1;au(n,x,y+16,s*.72,t);fig(n,x+(1-p0)*d*500*(n==='MARCUS'?0:1),y+(n==='MARCUS'?(1-p0)*400:0),s,{t,flip:d<0&&n!=='MARCUS'||n==='CHRIS',p:f||'ready',e:{angry:1,m:k.m(n)||.2},fx:sw(n,1.05)})})};
const faces5=(t,y,s)=>TEAM.forEach((n,i)=>spiritFace(ANI[n],[290,670,110,850,480][i],y+[26,26,60,60,0][i],s,t+i));
function lk(n,t,ring){return(x,y)=>link(x+10,y-10,.32,n,t,{ring})}
module.exports={...D,get g(){return D.g},g0,by,NEW,PN,SAND,man,gi,MS,five,COLS,stage,AU,au,dunes,city,stone,night,cutFx,cuts,BELT,pose5,faces5,lk};
