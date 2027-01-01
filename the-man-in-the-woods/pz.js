// ── the cards, the captions, and how one picture turns into the next
Object.assign(D,{
card(k){fill('#0b0e16');soft(480,340,520,'#26304a',.6);const a=i=>ez((k.u-.5-i*.7)/1);al(a(0),()=>text('The Man in the Woods',480,300,56,'#f2ead8'));al(a(1),()=>text('A horror movie by Legend.',480,362,32,'#c9b98f',{i:1}));al(a(2),()=>text('Not for kids.',480,430,28,'#9aa3b8'))},
title(k){cam(480,360,1+k.q*.09,()=>{woods(k,'night',{mid(){man(592,612,.62,.9*ez((k.u-4.4)/2))}});weeds(k,-140,1100,740,120,'#060912',70)});mul('#8f9cc8',.35);const a=ez((k.u-1)/1.6);al(a,()=>{text('The Man in the Woods',480,262,82,'#f2ead8',{ink:'#05070ecc',w:12});text('by Legend',480,322,34,'#c9b98f',{i:1,ink:'#05070ecc',w:8})})},
end(k){fill('#07090f');soft(480,340,480,'#1c2438',.6);const a=i=>ez((k.u-1-i*1.4)/1.2);al(a(0),()=>text('THE END',480,340,72,'#f2ead8'));al(a(1),()=>text('A movie by Legend.',480,404,32,'#c9b98f',{i:1}))}});
const wrap=(s,z,i)=>{g.font=`${z}px ${i?'LI':'LR'}`;if(g.measureText(s).width<820)return[s];const w=s.split(' ');let b=[1e9];for(let n=1;n<w.length;n++){const q=[w.slice(0,n).join(' '),w.slice(n).join(' ')],m=max(...q.map(x=>g.measureText(x).width));if(m<b[0])b=[m,q]}return b[1]};
const C1=createCanvas(W,H),C2=createCanvas(W,H);let held=-1;
const kit=(s,t)=>{const u=t-s.a;return{lines:s.L,L:i=>s.L[i],saying:w=>s.L.some(l=>l.who===w&&t>=l.t&&t<l.t+l.dur),t,u,len:s.b-s.a,q:cl(u/(s.b-s.a)),on:i=>s.L[i]?t-s.L[i].t:-99,off:i=>s.L[i]?t-s.L[i].t-s.L[i].dur:-99,m:w=>{for(const l of s.L)if(l.who===w&&t>=l.t&&t<l.t+l.dur){const f=(t-l.t)*24,i=floor(f),a=l.mouth[i]||0,b=l.mouth[i+1]||0;return(a+(b-a)*(f-i))/9*.75}return 0}}};
const shot=(c,i,t)=>{g=c.getContext('2d');L.use(g);g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.fillStyle='#000';g.fillRect(0,0,W,H);g.save();if(!D[SHOTS[i].id])throw Error('no scene '+SHOTS[i].id);D[SHOTS[i].id](kit(SHOTS[i],t));g.restore()};
function paint(t){let i=SHOTS.findIndex(s=>t<s.b);if(i<0)i=SHOTS.length-1;const s=SHOTS[i],p=SHOTS[i-1],u=t-s.a,cut=p&&p.mood===s.mood,X=/_$|quiet|title/.test(s.mood)?.5:.12;
 if(cut&&u<X&&held!==i){shot(C2,i-1,p.b-.02);held=i}
 shot(C1,i,t);if(cut&&u<X)al(1-ez(u/X),()=>g.drawImage(C2,0,0));
 if(!cut&&u<.9)fill('#0c0f1a',1-ez(u/.9));const n=SHOTS[i+1],e=s.b-t;if((!n||n.mood!==s.mood)&&e<.9)fill('#0c0f1a',1-ez(e/.9));
 for(const l of s.L)if(t>=l.t-.05&&t<l.t+l.dur+.7){const v=l.who==='V',w=wrap(l.x,33,v),a=min(cl((t-l.t+.05)/.2),cl((l.t+l.dur+.7-t)/.3));const nx=s.L[s.L.indexOf(l)+1];if(nx&&t>=nx.t-.05)continue;al(a,()=>{const y=662-(w.length-1)*42;const q=g.createLinearGradient(0,y-90,0,H);q.addColorStop(0,'#0c0f1a00');q.addColorStop(1,'#0c0f1acc');g.fillStyle=q;g.fillRect(0,y-90,W,H-y+90);w.forEach((x,j)=>text(x,480,y+j*42,33,{V:'#e9e2cf',A:'#fff',U:'#c9d6e8',Q:'#c9d6e8',H:'#fff',T:'#b9c4b0',G:'#ffd9b8',O:'#ffc9b0',F:'#c5d2ea',I:'#ffe9a8',M:'#bfe0f0',D:'#ffe08a',K:'#d3e3a4',J:'#cfe0f2',B:'#d5e8d4',R:'#d8d0f0',W:'#e9d6bf',N:'#e2cdf0',L:'#bfeae0',X:'#ffe9a8'}[l.who]||'#fff',{ink:'#0c0f1add',w:7,i:v}))})}
 return C1}
// the last card of a trailer, see ads.js
const adCard=(u,big)=>{const c=C1;g=c.getContext('2d');L.use(g);g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';fill('#000');g.save();const k={t:u+20,u,q:cl(u/7),lines:[],on:()=>-99,off:()=>-99,m:()=>0,saying:()=>false};
 cam(480,360,1+k.q*.07,()=>{woods(k,'night',{mid(){man(592,612,.62,.95*ez((u-1.2)/2))}});weeds(k,-140,1100,740,120,'#060912',70)});mul('#8f9cc8',.35);
 const a=i=>ez((u-.15-i*.55)/.6),o={ink:'#05070ecc',w:12};al(a(0),()=>{text('The Man in the Woods',480,200,82,'#f2ead8',o);text('by Legend',480,252,34,'#c9b98f',{...o,i:1,w:8})});al(a(1),()=>text(big,480,372,46,'#f2ead8',{...o,i:1}));al(a(2),()=>text('CHANNEL 11',480,520,92,'#fff',o));al(a(3),()=>text('Not for kids.',480,600,34,'#c5cde0',{...o,w:8}));g.restore();if(u<.25)fill('#000',1-u/.25);return c};
module.exports={adCard,paint,LEN,SHOTS};
