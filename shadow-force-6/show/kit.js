// Small tools for drawing: math, color, light, text. Everything in this show is drawn in code.
const {createCanvas,GlobalFonts,Path2D}=require('@napi-rs/canvas'),path=require('path');
const W=960,H=720;
for(const [n,f]of Object.entries({RU:'russo-one-latin-400-normal',FR:'fredoka-latin-600-normal'}))GlobalFonts.registerFromPath(path.join(__dirname,'fonts',f+'.woff2'),n);const T=c=>K.tone&&typeof c==='string'?K.tone(c):c;
const {sin,cos,PI,min,max,abs,floor,hypot,atan2,sqrt}=Math;
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,sm=t=>(t=clamp(t))*t*(3-2*t),seg=(t,a,b)=>clamp((t-a)/(b-a)),ease=(t,a,b)=>sm(seg(t,a,b));
const back=t=>{t=clamp(t);const c=1.4;return 1+(c+1)*(t-1)**3+c*(t-1)**2};              // goes a little too far, then settles
const R=i=>{const v=sin(i*127.1+11.7)*43758.5453;return v-floor(v)};                      // always the same "random" number for the same i
const wob=(t,s=0)=>(sin(t*1.7+s*5.1)+sin(t*2.9+s*3.3)*.6+sin(t*4.7+s*1.9)*.3)/1.9;         // slow, soft wobble, -1..1
let g=null;const K={W,H,Path2D,createCanvas,use(c){K.g=g=c;for(const k of K.hooks)k(c)},hooks:[],get ctx(){return g}};
const rgb=c=>{c=c.replace('#','');if(c.length<6)c=[...c].map(x=>x+x).join('');return[0,2,4,6].map(i=>c.length>i?parseInt(c.slice(i,i+2),16):255)};
const hex=a=>'#'+a.map(v=>clamp(Math.round(v),0,255).toString(16).padStart(2,'0')).join('');
const mix=(a,b,t)=>{const p=rgb(a),q=rgb(b);return hex(p.map((v,i)=>lerp(v,q[i],t)))};
const al=(c,a)=>(c.length===4?'#'+c[1]+c[1]+c[2]+c[2]+c[3]+c[3]:c.slice(0,7))+Math.round(clamp(a)*255).toString(16).padStart(2,'0');
const lit=(c,t)=>mix(c,'#ffffff',t),drk=(c,t)=>mix(c,'#0a0c1c',t);
const lin=(x0,y0,x1,y1,...q)=>{const l=g.createLinearGradient(x0,y0,x1,y1);q.forEach((k,i)=>Array.isArray(k)?l.addColorStop(k[0],k[1]):l.addColorStop(q.length<2?0:i/(q.length-1),k));return l};
const rad=(x,y,r,...q)=>{const l=g.createRadialGradient(x,y,0,x,y,r);q.forEach((k,i)=>Array.isArray(k)?l.addColorStop(k[0],k[1]):l.addColorStop(i/(q.length-1),k));return l};
const box=(x,y,w,h,c,r=0,ink=0,ic='#120d1c')=>{g.beginPath();r?g.roundRect(x,y,w,h,r):g.rect(x,y,w,h);if(c){g.fillStyle=T(c);g.fill()}if(ink){g.lineWidth=ink;g.strokeStyle=T(ic);g.stroke()}};
const poly=(p,c,ink=0,ic='#120d1c',close=1)=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));if(close)g.closePath();if(c){g.fillStyle=T(c);g.fill()}if(ink){g.lineWidth=ink;g.lineJoin=g.lineCap='round';g.strokeStyle=T(ic);g.stroke()}};
const oval=(x,y,a,b,c,r=0,ink=0,ic='#120d1c')=>{g.beginPath();g.ellipse(x,y,max(0,a),max(0,b),r,0,7);if(c){g.fillStyle=T(c);g.fill()}if(ink){g.lineWidth=ink;g.strokeStyle=T(ic);g.stroke()}};
const pen=(d,c,w=3,cap='round')=>{g.lineWidth=w;g.lineCap=cap;g.lineJoin='round';g.strokeStyle=T(c);g.stroke(typeof d==='string'?new Path2D(d):d)};
const fill=(d,c,ink=0,ic='#120d1c')=>{const p=typeof d==='string'?new Path2D(d):d;g.fillStyle=T(c);g.fill(p);if(ink){g.lineWidth=ink;g.lineJoin=g.lineCap='round';g.strokeStyle=T(ic);g.stroke(p)}};
const at=(x,y,f,s=1,r=0,sy)=>{g.save();g.translate(x,y);if(r)g.rotate(r);if(s!==1||sy)g.scale(s,sy??s);f();g.restore()};
const clip=(d,f)=>{g.save();g.clip(typeof d==='string'?new Path2D(d):d);f();g.restore()};
const clipBox=(x,y,w,h,f,r=0)=>{g.save();g.beginPath();r?g.roundRect(x,y,w,h,r):g.rect(x,y,w,h);g.clip();f();g.restore()};
const glow=(x,y,r,c,a=1,sy=1,op='lighter')=>{if(a<=0||r<=0||K.flat)return;g.save();g.globalCompositeOperation=op;g.globalAlpha*=clamp(a);g.translate(x,y);g.scale(1,sy);g.fillStyle=rad(0,0,r,al(c,1),[.35,al(c,.38)],al(c,0));g.fillRect(-r,-r,r*2,r*2);g.restore()};
const alpha=(a,f)=>{if(a<=0)return;g.save();g.globalAlpha*=min(1,a);f();g.restore()};
const op=(o,f)=>{g.save();g.globalCompositeOperation=o;f();g.restore()};
const text=(s,x,y,z,c='#fff',o={})=>{g.save();g.font=`${z}px ${o.f||'RU'}`;g.textAlign=o.a||'center';g.textBaseline=o.b||'alphabetic';if(o.max)while(g.measureText(s).width>o.max&&z>6)g.font=`${z*=.97}px ${o.f||'RU'}`;
 if(o.sp){const w=[...s].reduce((q,k)=>q+g.measureText(k).width+o.sp,-o.sp);let q=x-(o.a==='left'?0:o.a==='right'?w:w/2);g.textAlign='left';for(const k of s){if(o.ink){g.lineWidth=o.ink;g.lineJoin='round';g.strokeStyle=o.ic||'#120d1c';g.strokeText(k,q,y)}g.fillStyle=c;g.fillText(k,q,y);q+=g.measureText(k).width+o.sp}g.restore();return w}
 if(o.ink){g.lineWidth=o.ink;g.lineJoin='round';g.strokeStyle=o.ic||'#120d1c';g.strokeText(s,x,y)}g.fillStyle=c;g.fillText(s,x,y);const w=g.measureText(s).width;g.restore();return w};
const width=(s,z,f='RU')=>{g.save();g.font=`${z}px ${f}`;const w=g.measureText(s).width;g.restore();return w};
// a neon tube: d = path, on 0..1
const neon=(d,c,w=6,on=1)=>{const p=typeof d==='string'?new Path2D(d):d;pen(p,drk(c,.62),w);if(on<=0)return;g.save();g.globalAlpha*=on;g.globalCompositeOperation='lighter';pen(p,al(c,.10),w*7);pen(p,al(c,.18),w*3.6);pen(p,al(c,.4),w*1.9);g.globalCompositeOperation='source-over';pen(p,lit(c,.55),w*.8);g.restore()};
// a limb: a soft tube through three points with its own width at each
const tube=(a,b,c,w0,w1,w2,k=.7)=>{const pts=[],q0=[lerp(a[0],b[0],k),lerp(a[1],b[1],k)],q1=[lerp(c[0],b[0],k),lerp(c[1],b[1],k)];const N=7;
 for(let i=0;i<=3;i++){const t=i/4;pts.push([lerp(a[0],q0[0],t),lerp(a[1],q0[1],t),lerp(w0,w1,t*k)])}
 for(let i=0;i<=N;i++){const t=i/N,u=1-t;pts.push([u*u*q0[0]+2*u*t*b[0]+t*t*q1[0],u*u*q0[1]+2*u*t*b[1]+t*t*q1[1],lerp(lerp(w0,w1,k),lerp(w2,w1,k),t)])}
 for(let i=1;i<=4;i++){const t=i/4;pts.push([lerp(q1[0],c[0],t),lerp(q1[1],c[1],t),lerp(lerp(w2,w1,k),w2,t)])}
 const L=[],Q=[];pts.forEach((p,i)=>{const m=pts[max(0,i-1)],n=pts[min(pts.length-1,i+1)],d=hypot(n[0]-m[0],n[1]-m[1])||1,nx=-(n[1]-m[1])/d,ny=(n[0]-m[0])/d;L.push([p[0]+nx*p[2]/2,p[1]+ny*p[2]/2]);Q.push([p[0]-nx*p[2]/2,p[1]-ny*p[2]/2])});
 const P=new Path2D(),A0=atan2(L[0][1]-a[1],L[0][0]-a[0]);for(let i=0;i<=5;i++){const q=A0+PI*(1-i/5);P[i?'lineTo':'moveTo'](a[0]+cos(q)*w0/2,a[1]+sin(q)*w0/2)}L.forEach(p=>P.lineTo(p[0],p[1]));Q.reverse().forEach(p=>P.lineTo(p[0],p[1]));P.closePath();P.mid=pts;return P};
// two bones: where is the elbow / knee? s says to which side it bends
const joint=(ax,ay,bx,by,l1,l2,s)=>{let dx=bx-ax,dy=by-ay,d=hypot(dx,dy)||.01;const m=(l1+l2)*.999;if(d>m){bx=ax+dx/d*m;by=ay+dy/d*m;dx=bx-ax;dy=by-ay;d=m}const e=min(max(d,abs(l1-l2)+.01),m),a=(l1*l1-l2*l2+e*e)/(2*e),h=sqrt(max(0,l1*l1-a*a));return{j:[ax+dx/d*a-dy/d*h*s,ay+dy/d*a+dx/d*h*s],e:[bx,by]}};
// noise tiles for film grain and static
const grain=(()=>{let T=null;return()=>{if(T)return T;T=[];for(let k=0;k<4;k++){const c=createCanvas(240,180),x=c.getContext('2d'),d=x.createImageData(240,180);for(let i=0;i<240*180;i++){const v=R(i*1.31+k*977)*255;d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=v;d.data[i*4+3]=255}x.putImageData(d,0,0);T.push(c)}return T}})();
const LAY={};const layer=(n,w=W,h=H,keep=0)=>{const l=LAY[n]&&LAY[n].width===w&&LAY[n].height===h?LAY[n]:(LAY[n]=createCanvas(w,h));const x=l.getContext('2d');if(!keep){x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.clearRect(0,0,w,h)}return{c:l,x}};
// draw f on its own sheet, then hand it back as a picture
const sheet=(n,f,w=W,h=H)=>{const{c,x}=layer(n,w,h),o=g;K.use(x);x.save();f(x);x.restore();if(o)K.use(o);return c};
K.setTone=f=>{K.tone=f;K.flat=f?1:0;require('./face.js').tone=f};
module.exports=Object.assign(K,{sin,cos,PI,min,max,abs,floor,hypot,atan2,sqrt,clamp,lerp,sm,seg,ease,back,R,wob,rgb,hex,mix,al,lit,drk,lin,rad,box,poly,oval,pen,fill,at,clip,clipBox,glow,alpha,op,text,width,neon,tube,joint,grain,layer,sheet});
