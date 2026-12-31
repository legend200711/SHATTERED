// The opening of the show: name plates, the peanut butter behind Marcus, and the big title with everybody in it. Its script is ep/intro.txt
module.exports=(reg,K,Q,ACT)=>{const {W,H,sin,cos,PI,max,min,abs,R,clamp,lerp,sm,back,wob,al,lit,drk,mix,lin,box,poly,oval,pen,fill,at,glow,alpha,clip,clipBox,text,X}=K,INK='#0d0b18',FX=reg.FX,INS=reg.INS,PUP=reg.PUP;
// % tag on NAME JOB colour side
FX.tag={hud(g,e){const[k,job,c,sd]=e.a,s=sd==='l'?-1:1,u=back(clamp(e.k*4.5)),x=W/2+s*lerp(760,225,u),y=585;at(x,y,()=>{box(-222,-78,444,112,'#0b1026f0',14,6,c);text(k,0,6,84,'#fff',{f:'BG',max:400});box(-196,42,392,48,c,9,4,INK);text(job.replace(/_/g,' '),0,76,31,'#12142a',{f:'RT',max:370})},1,.03*s)}};
FX.pbfall={back(g,e){const x=+e.a[0],t=e.T,C=['#d9984a','#c98538','#e6ac60'];for(let i=0;i<8;i++){g.fillStyle=C[i%3];g.beginPath();const q=x-120+i*30;g.moveTo(q,-640);for(let y=-640;y<=0;y+=30)g.lineTo(q+sin(y*.02+t*4+i)*7,y);for(let y=0;y>=-640;y-=30)g.lineTo(q+40+sin(y*.02+t*4+i+1)*7,y);g.fill()}for(let i=0;i<22;i++){const y=-640+((t*420*(1+R(i)*.4)+R(i*3)*640)%640);pen(`M${x-110+R(i*5)*230} ${y}v${40+R(i)*30}`,al('#ffe6b4',.6),6)}},front(g,e){const x=+e.a[0],t=e.T;for(let i=0;i<13;i++)oval(x-190+i*32,-6+wob(t*5,i)*8,40,30+wob(t*4,i+5)*6,['#d9984a','#e6ac60'][i%2],0,4,'#8a5626');for(let i=0;i<10;i++){const u=(t*1.6+R(i))%1;oval(x+(R(i*3)-.5)*340*u,-20-sin(u*PI)*130,9,9,'#d9984a',0,3,'#8a5626')}}};
const crew=[['SAM','cheeks','scared'],['MARCUS','cheer','laugh'],['DEE','cross','smug'],['CHRIS','thumb','grin'],['MARIA','open','grin'],['JO','hug','happy']];
const pup=(g,e,k,x,y,s,d)=>{const p=PUP[k];if(!p)return;const pos={t0:-1,t1:-1,x0:x,x1:x,z0:0,z1:0};K.g.save();try{p.draw(K.g,{who:k,x,y,s:(p.s||1)*s,dir:d,dir0:d,turn:d,breath:0,up:0,a:{k,pos:[pos],pose:[{t:-1,p:'idle'}],face:[{t:-1,f:'happy'}],flag:[],look:[],item:[],jump:[],mood:'happy'},fl:()=>undefined,e:{...ACT.FACE.happy},legs:{}},e)}finally{K.g.restore()}};
INS.title=(g,e)=>{const t=e.it,B=60/126*4,bar=t/B,k=back(clamp(t*2.6)),hit=max(0,1-t*1.6);g.fillStyle=lin(0,0,0,H,'#050a22','#1b4fb0');g.fillRect(0,0,W,H);
 at(W/2,250,()=>{for(let i=0;i<14;i++){g.fillStyle=al(i%2?'#3f7ff0':'#16357c',.5);g.beginPath();g.moveTo(0,0);const a=i/14*6.283+t*.16;g.arc(0,0,1100,a,a+.24);g.fill()}});for(let i=0;i<60;i++){const u=(t*.28+R(i))%1;oval(R(i*3)*W,H-u*H,2.5+R(i)*3,2.5+R(i)*3,al('#bfeaff',1-u))}
 // the creatures, behind everybody, in blue light
 const up=sm(clamp((t-.25)/.6));X.pines(-20,W+20,760,250,'#081638',3,54);
 at(0,(1-up)*300,()=>{const b=n=>sin(t*6.6+n)*4;pup(g,e,'DRAGON',835,650+b(1),.62,-1);pup(g,e,'WOLF',95,545+b(2),.72,1);pup(g,e,'THING',480,560+b(4),.5,1)});
 at(W/2,232,()=>{text('CHANNEL',0,-96,112,'#fff3da',{f:'BG',ink:22,max:780});text('13',0,150,300,'#7fdcff',{f:'BG',ink:28});text('13',0,150,300,'#7fdcff',{f:'BG'});glow(0,40,380,'#6fd0ff',.3+hit*.5)},k*(1+sin(t*6.6)*.008));
 // the six of them
 crew.forEach(([w,p,f],i)=>{const u=back(clamp((t-.12-i*.07)*3)),f0=Q.fem(w),o=ACT.pose(f0,ACT.POSE.idle,ACT.POSE[p],1),x=92+i*155;(X.dress?.[w]||(()=>0))(o);Q.human({...o,who:w,jacket:1,x,y:H+190-(sin(t*6.6+i*1.1)>0?sin(t*6.6+i*1.1)*9:0)+(1-u)*560,s:.47,e:{...ACT.face(ACT.FACE.plain,ACT.FACE[f],1),look:[0,0]},turn:0,breath:sin(t*2+i),hp:undefined})});
 if(bar>1.6)alpha(clamp((bar-1.6)*3),()=>{const s=e.out.night?`NIGHT ${e.out.night}: ${e.out.title.toUpperCase()}`:'';if(s){box(W/2-330,640,660,60,'#0b1026ee',14,5,'#ffd58a');text(s,W/2,682,38,'#ffd58a',{f:'RT',max:620})}});
 if(bar>3.75){g.fillStyle=al('#04050c',clamp((bar-3.75)/.4));g.fillRect(0,0,W,H)}
 g.save();g.globalAlpha=.07;g.fillStyle='#02030a';for(let y=0;y<H;y+=5)g.fillRect(0,y,W,2);g.restore()};
};
