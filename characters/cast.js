// node cast.js OUT.png   the picture of everybody, with names
const {createCanvas,GlobalFonts}=require('@napi-rs/canvas'),fs=require('fs'),path=require('path'),A=require('./art.js'),out=process.argv[2]||'cast.png';
GlobalFonts.registerFromPath(path.join(__dirname,'../legend-of-shadows/lora.woff2'),'LR');
const W=1800,H=2420,c=createCanvas(W,H),g=c.getContext('2d');A.use(g);
const R=i=>{const v=Math.sin(i*127.1+11.7)*43758.5453;return v-Math.floor(v)};
const text=(s,x,y,z,col='#3b2530',room=W)=>{do g.font=`${z--}px LR`;while(g.measureText(s).width>room);g.textAlign='center';g.fillStyle=col;g.fillText(s,x,y)};
const grad=(x,y,w,h,...q)=>{const l=g.createLinearGradient(0,y,0,y+h);q.forEach((k,i)=>l.addColorStop(i/(q.length-1),k));g.fillStyle=l;g.fillRect(x,y,w,h)};
// the wall: warm paper with thin stripes
grad(0,0,W,H,'#efe4d2','#e2d2ba');for(let i=0;i<W;i+=60){g.fillStyle='#ffffff2e';g.fillRect(i,0,30,H)}
// one framed picture; f(x,y,w,h) paints what is in it
const frame=(x,y,w,h,cols,label,f)=>{g.save();g.shadowColor='#3b253066';g.shadowBlur=26;g.shadowOffsetY=12;g.fillStyle='#7d5a45';g.beginPath();g.roundRect(x-15,y-15,w+30,h+30,10);g.fill();g.restore();
 g.lineWidth=3;g.strokeStyle='#4d342a';g.beginPath();g.roundRect(x-15,y-15,w+30,h+30,10);g.stroke();
 g.save();g.beginPath();g.rect(x,y,w,h);g.clip();grad(x,y,w,h,...cols);A.soft(x+w*.24,y+h*.12,w*.7,'#fff6dc',.34);f(x,y,w,h);
 const v=g.createRadialGradient(x+w/2,y+h*.45,Math.min(w,h)*.35,x+w/2,y+h*.5,Math.max(w,h)*.75);v.addColorStop(0,'#2a1a2400');v.addColorStop(1,'#2a1a2455');g.fillStyle=v;g.fillRect(x,y,w,h);g.restore();
 g.lineWidth=3;g.strokeStyle='#4d342a';g.strokeRect(x,y,w,h);text(label,x+w/2,y+h+72,54,undefined,w+24)};
const one=(who,o,z=.47,s=1)=>(x,y,w,h)=>A.person(who,x+w/2,y+h*z,h/330*s,o);
const row=(y,h,n,list)=>{const gap=52,w=(W-2*62-gap*(n-1))/n;let x=62;for(const [span,cols,label,f]of list){const q=w*span+gap*(span-1);frame(x,y,q,h,cols,label,f);x+=q+gap}};

text('The characters',W/2,120,88);
row(180,560,2,[
 [1,['#6f8391','#3f4d60'],'Chris',one('CHRIS',{tilt:.03,e:{open:.8,smile:.75,brow:.1,look:[.35,.05],tired:.35}},.45,.92)],
 [1,['#dcb58f','#a9785f'],'Maria',one('MARIA',{tilt:-.04,e:{open:.92,smile:.85,brow:.25,look:[-.3,0]}},.45,.92)]]);
row(860,340,5,[
 [1,['#c79184','#96604f'],'Dee',one('DEE',{tilt:.05,e:{open:.92,smile:1,brow:.6,grin:1,look:[.2,0]}})],
 [1,['#8296a8','#56687a'],'Marcus',one('MARCUS',{tilt:-.05,e:{open:.05,laugh:.7,smile:1,brow:.6}})],
 [1,['#a8a3b8','#73708a'],'Jo',one('JO',{tilt:.07,e:{open:.8,smile:.45,brow:-.2,look:[-.2,.1]}})],
 [1,['#93a898','#61766a'],'Sam',one('SAM',{tilt:-.06,e:{open:.62,smile:.35,brow:.35,look:[.7,-.1],tired:.5}})],
 [1,['#b9a288','#85705a'],'Walt',one('WALT',{e:{open:.72,smile:.55,brow:0,look:[0,.05]}})]]);
row(1340,380,4,[
 [1,['#a9b9a6','#74876f'],'Ms. Bell',one('BELL',{tilt:.04,e:{open:.85,smile:.55,brow:.1,look:[0,0]}})],
 [1,['#d9bfa0','#a3806a'],'Mom',one('MOM',{tilt:.05,e:{open:.85,smile:.5,brow:-.35,look:[.25,.05]}})],
 [1,['#98a7b5','#5f6e80'],'Dad',one('DAD',{tilt:-.02,e:{open:.78,smile:.1,brow:-.25,look:[-.25,0]}})],
 [1,['#c9d9b0','#84995f'],'Chris as a boy',(x,y,w,h)=>A.person('BOY',x+w/2,y+h*.45,h/330,{tilt:.05,e:{open:1,smile:.6,brow:.6,look:[.3,-.4]}})]]);
const trees=(x,y,w,h,col,n,s)=>{for(let i=0;i<n;i++){const t=x+(i+.2+R(i+s)*.6)*w/n,q=w*(.03+R(i+s+9)*.025);g.fillStyle=col;g.beginPath();g.moveTo(t-q*.8,y+h);g.lineTo(t-q*.45,y);g.lineTo(t+q*.45,y);g.lineTo(t+q*.8,y+h);g.fill()}};
row(1860,400,4,[
 [1.8,['#dfe8bd','#9db27e','#5c6d3f'],'As teenagers',(x,y,w,h)=>{trees(x,y,w,h,'#7d7a5a88',9,1);trees(x,y,w,h,'#4f4334aa',5,30);const E={open:.85,smile:.8,brow:.3,look:[0,0]};
  [['TEEN_SAM',.105,.53,{tilt:.07,e:{...E,open:.7,smile:.35,look:[.8,0]}}],['TEEN_DEE',.295,.44,{tilt:.04,e:{...E,grin:1}}],['TEEN_MARIA',.7,.44,{tilt:.05,e:{...E,smile:.6,look:[-.4,0]}}],['TEEN_MARCUS',.892,.53,{tilt:-.06,e:{...E,open:.05,laugh:.8}}],['TEEN_CHRIS',.497,.5,{hp:0,tilt:-.03,e:{...E,smile:.7}}]].forEach(([k,a,b,o])=>A.person(k,x+w*a,y+h*b,h/470,o))}],
 [.9,['#f0cf9e','#c98f68'],'The two cats',(x,y,w,h)=>{g.fillStyle='#8a5f49';g.fillRect(x,y+h*.62,w,h);g.fillStyle='#6b4636';g.fillRect(x,y+h*.62,w,6);A.cat(x+w*.58,y+h*.42,1.02,'sit',{f:1,look:[-.2,.2]});A.cat(x+w*.47,y+h*.82,1.1,'sleep',{orange:1})}],
 [1.3,['#c07a5e','#6a4a5e','#241d2a'],'The man in the woods',(x,y,w,h)=>{trees(x,y,w,h,'#4f3d5099',9,50);A.man(x+w*.5,y+h*1.02,h/900);for(const[a,q]of[[.1,30],[.27,20],[.74,24],[.92,34]]){const t=x+w*a;g.fillStyle='#1c1722';g.beginPath();g.moveTo(t-q*.9,y+h);g.lineTo(t-q*.5,y);g.lineTo(t+q*.5,y);g.lineTo(t+q*.9,y+h);g.fill()}}]]);
text('from The Legend of Shadows and The Man in the Woods',W/2,H-34,38,'#7d5f55');
fs.writeFileSync(out,c.toBuffer('image/png'));
