// Drawing tools for places and things: every shape gets soft shading and a thin line, to match the people.
// Old measurements: a teenager is 300 tall, feet at y 640, x from -240 to 1200. world(f) puts them on the stage.
const KT=require('./kit.js'),{createCanvas}=KT;
const W=960,H=720,C=createCanvas(W,H),P=Math.PI,{sin,cos,abs,min,max,floor,hypot,atan2}=Math;
const X={g:C.getContext('2d'),ink:1.3,sil:null,amb:null,ambk:0,rim:'#fff4d0',rimk:.55,gray:0};      // sil: everything in one colour; amb: light of the place; gray: shadow stolen
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,lp=(a,b,u)=>a+(b-a)*u,ez=u=>{u=cl(u);return u*u*(3-2*u)},eo=u=>1-(1-cl(u))**3,back=u=>{u=cl(u)-1;return 1+2.7*u*u*u+1.7*u*u},seg=(t,a,b)=>cl((t-a)/(b-a));
const R=i=>{const v=sin(i*127.1+31.7)*43758.5453;return v-floor(v)};
const hx=c=>{if(c.length<6)c='#'+[...c.slice(1)].map(q=>q+q).join('');return[1,3,5].map(i=>parseInt(c.slice(i,i+2),16))},th=v=>'#'+v.map(q=>cl(Math.round(q),0,255).toString(16).padStart(2,'0')).join('');
const M1=new Map(),mix=(a,b,u)=>{const k=a+b+u.toFixed(2);let v=M1.get(k);if(!v){const p=hx(a),q=hx(b);v=th(p.map((x,i)=>x+(q[i]-x)*u));M1.set(k,v)}return v};
const M2=new Map(),col=c=>{if(X.sil)return X.sil;if(!X.amb&&!X.gray)return c;const k=c+X.amb+X.ambk+(X.gray*20|0);let v=M2.get(k);if(!v){v=c;if(X.gray){const p=hx(c),l=p[0]*.3+p[1]*.59+p[2]*.11;v=mix(v,th([l*.62+34,l*.68+42,l*.74+62]),(X.gray*20|0)/20)}if(X.amb)v=mix(v,mix(X.amb,v,.25),X.ambk);M2.set(k,v)}return v};
const SOFT=new Set(),dk=(c,u=.3)=>{const v=mix(c,'#1c1440',u);SOFT.add(v);return v},lt=(c,u=.3)=>{const v=mix(c,'#fff6e0',u);SOFT.add(v);return v};
const tr=pts=>{const g=X.g;g.beginPath();pts.forEach((c,i)=>i===0?g.moveTo(c[0],c[1]):c.length===2?g.lineTo(c[0],c[1]):c.length===4?g.quadraticCurveTo(...c):g.bezierCurveTo(...c));g.closePath()};
// soft shading from the top left to the bottom right, and a thin line in a dark shade of the same colour
const paintP=(c,x0,y0,x1,y1)=>{const g=X.g,v=col(c),w=x1-x0,h=y1-y0;if(!X.sil&&X.ink&&!SOFT.has(c)&&w+h>26&&v.length>=7){const q=g.createLinearGradient(x0,y0,x0+w*.35,y1);q.addColorStop(0,mix(v,'#fff3dc',.13));q.addColorStop(.5,v);q.addColorStop(1,mix(v,'#120c30',.2));g.fillStyle=q}else g.fillStyle=v;g.fill();if(!X.sil&&X.ink&&!SOFT.has(c)&&w+h>12&&g.globalAlpha>.92){g.lineWidth=X.ink;g.lineJoin='round';g.strokeStyle=mix(v,'#140c26',.68);g.stroke()}};
const S=(pts,c)=>{tr(pts);let a=1e9,b=1e9,d=-1e9,e=-1e9;for(const p of pts){const n=p.length;for(let i=0;i<n;i+=2){a=min(a,p[i]);d=max(d,p[i]);b=min(b,p[i+1]);e=max(e,p[i+1])}}paintP(c,a,b,d,e)};
const clip=(pts,f)=>{if(X.sil)return;X.g.save();tr(pts);X.g.clip();f();X.g.restore()};
const E=(x,y,a,b,c,r=0)=>{const g=X.g;g.beginPath();g.ellipse(x,y,abs(a),abs(b),r,0,P*2);paintP(c,x-abs(a),y-abs(b),x+abs(a),y+abs(b))};
const Ln=(p,w,c)=>{const g=X.g;g.strokeStyle=col(c);g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();p.forEach((q,i)=>i?(q.length===4?g.quadraticCurveTo(...q):q.length===6?g.bezierCurveTo(...q):g.lineTo(...q)):g.moveTo(...q));g.stroke()};
const rr=(x,y,w,h,r,c)=>{const g=X.g;if(w<0){x+=w;w=-w}if(h<0){y+=h;h=-h}g.beginPath();g.roundRect(x,y,w,h,min(r,w/2,h/2));paintP(c,x,y,x+w,y+h)};
const at=(x,y,s,f,r=0)=>{const g=X.g;g.save();g.translate(x,y);if(r)g.rotate(r);Array.isArray(s)?g.scale(...s):g.scale(s,s);f();g.restore()};
const al=(a,f)=>{if(a<=0)return;const g=X.g,o=g.globalAlpha;g.globalAlpha=o*cl(a);f();g.globalAlpha=o};
const add=f=>{const g=X.g,o=g.globalCompositeOperation;g.globalCompositeOperation='lighter';f();g.globalCompositeOperation=o};
const rgba=(c,a)=>{const v=hx(c);return`rgba(${v[0]},${v[1]},${v[2]},${a})`};
const GL=new Map(),glow=(x,y,r,c,a=.6)=>{if(X.sil||a<=0||r<=0)return;let s=GL.get(c);if(!s){s=createCanvas(128,128);const h=s.getContext('2d'),q=h.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,rgba(c,1));q.addColorStop(.35,rgba(c,.38));q.addColorStop(.7,rgba(c,.08));q.addColorStop(1,rgba(c,0));h.fillStyle=q;h.fillRect(0,0,128,128);GL.set(c,s)}add(()=>al(a,()=>X.g.drawImage(s,x-r,y-r,r*2,r*2)))};
const hull=(a,b,wa,wb)=>{const g=X.g,d=atan2(b[1]-a[1],b[0]-a[0]);g.beginPath();g.arc(a[0],a[1],wa,d+P/2,d-P/2);g.arc(b[0],b[1],wb,d-P/2,d+P/2);g.closePath();g.fill();if(!X.sil&&X.ink&&X.lk){g.lineWidth=X.ink;g.strokeStyle=X.lk;g.stroke()}};
const limb=(a,b,wa,wb,c,o={})=>{const g=X.g;g.fillStyle=col(o.sh||dk(c));hull(a,b,wa,wb);if(X.sil)return;g.fillStyle=col(c);hull([a[0]+wa*.22,a[1]-wa*.12],[b[0]+wb*.22,b[1]-wb*.12],wa*.76,wb*.76)};
const fill=(c,a=1)=>{const g=X.g;g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=a;g.fillStyle=c;g.fillRect(0,0,W,H);g.restore()};
const text=(s,x,y,z,c,o={})=>{const g=X.g;g.font=z+'px '+(o.f||'FR');g.textAlign=o.a||'center';g.textBaseline='middle';if(o.ink){g.lineJoin='round';g.lineWidth=o.ink;g.strokeStyle=o.edge||'#120a24';g.strokeText(s,x,y)}g.fillStyle=c;g.fillText(s,x,y)};
const cam=(cx,cy,z,f,sh=0,t=0)=>{const g=X.g;g.save();g.translate(480+sin(t*61)*sh,360+cos(t*53)*sh);g.scale(z,z);g.translate(-cx,-cy);f();g.restore()};
// a painted place, kept as a picture: x from -240 to 1200, y from -180 to 900
const plate=(k,f)=>f();
const grad=(x,y,w,h,...s)=>{const g=X.g,q=g.createLinearGradient(0,y,0,y+h);s.forEach((c,i)=>q.addColorStop(i/(s.length-1),c));g.fillStyle=q;g.fillRect(x,y,w,h)};
const amb=(c,k,rim,rimk,f)=>{const o={amb:X.amb,ambk:X.ambk,rim:X.rim,rimk:X.rimk};Object.assign(X,{amb:c,ambk:k,rim,rimk});f();Object.assign(X,o)};
const sil=(c,f)=>{const o=X.sil;X.sil=c;f();X.sil=o};
// the people, in the old measurements
const fig=(n,x,y,s,o={})=>{const Q=require('./rig.js'),A=require('./act.js'),k=KT,p=A.POSE[o.p]||A.POSE.idle,q={...A.pose(Q.fem(n),p,p,1),who:n,x,y,s:(Q.SCALE[n]||.42)*.5376*s,e:{...(A.FACE[o.e]||A.FACE.plain)},fl:k=>o.awake&&k==='awake'?1:0,...o.x};if(o.gray)q.e.moon=1;const t=k.tone;if(o.gray)k.setTone(k.X.grayTone(1));k.X.dress[n]&&k.X.dress[n](q);if(o.stars)q.e.stars=1;Q.human(q);if(o.gray)k.setTone(t)};
const cast=()=>{},world=f=>{const g=X.g;g.save();g.scale(1.86,1.86);g.translate(-480,-640);f();g.restore()};
KT.hooks.push(c=>{X.g=c});
module.exports={fig,cast,world,L:{},hex:(x,y,r,c,a=1,f)=>{const p=[];for(let i=0;i<6;i++)p.push([x+cos(i*P/3+.52)*r,y+sin(i*P/3+.52)*r]);al(a,()=>{const o=X.ink;X.ink=0;f?S(p,c):Ln([...p,p[0]],2.4,c);X.ink=o})},seam:(p,w,c)=>Ln(p,w,c),X,C,W,H,P,sin,cos,abs,min,max,floor,hypot,atan2,cl,lp,ez,eo,back,seg,R,mix,col,dk,lt,S,clip,E,Ln,rr,at,al,add,rgba,glow,limb,hull,fill,text,cam,plate,grad,amb,sil,createCanvas,hx};
