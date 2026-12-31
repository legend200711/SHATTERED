// node looks.js OUTDIR   the look sheets: chris.png, maria.png, together.png
const {createCanvas,GlobalFonts}=require('@napi-rs/canvas'),fs=require('fs'),A=require('./art.js'),out=process.argv[2]||'.';
GlobalFonts.registerFromPath(__dirname+'/lora.woff2','LR');
const sheet=(name,W,H,f)=>{const c=createCanvas(W,H),g=c.getContext('2d');A.use(g);f(g,W,H);fs.writeFileSync(`${out}/${name}.png`,c.toBuffer('image/png'))};
const T=(g,s,x,y,z,c='#3b2530',a='left')=>{g.font=`${z}px LR`;g.textAlign=a;g.fillStyle=c;g.fillText(s,x,y)};
const bg=(g,W,H,a,b)=>{const q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,a);q.addColorStop(1,b);g.fillStyle=q;g.fillRect(0,0,W,H)};
const card=(g,x,y,w,h,col,who,o,label)=>{g.save();g.beginPath();g.roundRect(x,y,w,h,18);g.clip();g.fillStyle=col;g.fillRect(x,y,w,h);if(o.st)A.staticCloud(x+w*.5,y+h*.3,w*.55,2,.8);A.person(who,x+w/2,y+h*.47,w/310,o);g.restore();T(g,label,x+w/2,y+h+36,30,'#3b2530','center')};
const one=(name,who,title,note,cols,faces)=>sheet(name,1800,1200,(g,W,H)=>{bg(g,W,H,cols[0],cols[1]);g.fillStyle='#0000001a';g.beginPath();g.ellipse(330,1114,170,18,0,0,7);g.fill();A.person(who,330,232,.73,{e:faces[0][1].e});T(g,title,640,120,84);T(g,note,642,168,32,'#5d4650');
 faces.forEach(([l,o],i)=>card(g,640+(i%3)*372,212+Math.floor(i/3)*478,342,400,o.bg||cols[2],who,o,l))});
one('chris','CHRIS','Chris','He talks us through his everyday life.',['#e9e4dc','#cfd0cc','#b9c3bf'],[
 ['Everyday',{e:{open:.78,tired:.55,smile:.1}}],
 ['"Yeah. Just tired."',{e:{open:.66,tired:.8,smile:.75,brow:-.4}}],
 ['3:07 AM',{bg:'#2b3550',e:{open:.6,tired:1,smile:-.3,brow:-.5,look:[0,-.7]}}],
 ['The Static is loud',{bg:'#59606f',st:1,tilt:.05,nod:1,e:{open:.85,tired:1,smile:-.5,brow:-1.2,look:[.8,.1]}}],
 ['"I\'m not okay."',{bg:'#46546c',tilt:-.05,nod:1,e:{open:.62,tired:1,brow:-1.3,talk:.3,tear:.9,look:[0,.6]}}],
 ['Still here',{bg:'#e3b98a',tilt:.04,e:{open:.05,tired:.3,smile:1,brow:.5}}]]);
one('maria','MARIA','Maria','His sister. She shows up.',['#efe6da','#d9c8b6','#cdb8a3'],[
 ['Everyday',{e:{open:.95,smile:.5,brow:.2}}],
 ['"You went quiet on me."',{e:{open:.9,brow:-.9,talk:.35}}],
 ['Listening',{tilt:.08,e:{open:.8,brow:-.7,smile:.05,look:[-.5,.2]}}],
 ['"I\'m coming."',{bg:'#46546c',e:{open:1,brow:-.5,talk:.5,look:[.4,0]}}],
 ['"I love you, bro."',{bg:'#6d7487',tilt:-.07,e:{open:.75,brow:-.8,smile:.7,tear:.85}}],
 ['Laughing at the sink',{bg:'#e3b98a',tilt:.05,e:{open:.05,smile:1,talk:.75,brow:.7}}]]);
sheet('together',1600,1200,(g,W,H)=>{bg(g,W,H,'#27324c','#59657d');g.save();g.beginPath();g.roundRect(150,90,1300,760,14);g.clip();bg(g,W,900,'#33436a','#8f8fa0');for(let i=0;i<14;i++){const x=150+i*97,h=180+(i*137%230);g.fillStyle='#25304a';g.fillRect(x,850-h,90,h);for(let j=0;j<8;j++)if((i*7+j*5)%4===0){g.fillStyle='#f0c987aa';g.fillRect(x+14+(j%2)*36,870-h+Math.floor(j/2)*50,20,26)}}
 for(let i=0;i<150;i++){const x=(i*211)%1300+150,y=(i*137)%760+90;A.line(`M${x} ${y}l-5 ${26+i%20}`,2,'#c9d8ee66')}g.restore();A.line('M150 90H1450V850H150ZM800 90V850',16,'#1c2336');A.staticCloud(170,160,190,3,.55);A.soft(860,560,760,'#ffce8f',.4);
 A.person('CHRIS',610,560,1.45,{tilt:.12,nod:1,e:{open:.42,tired:.9,brow:-.5,smile:.25,look:[.4,.5]}});A.person('MARIA',1015,545,1.38,{tilt:-.1,e:{open:.8,brow:-.6,smile:.55,look:[-.8,.2]}});
 const q=g.createLinearGradient(0,940,0,H);q.addColorStop(0,'#10162600');q.addColorStop(1,'#101626ee');g.fillStyle=q;g.fillRect(0,940,W,260);T(g,'"Don\'t give up. I love you, bro."',W/2,1140,58,'#fff6e8','center')});
