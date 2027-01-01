// The people and things of the show, drawn with thick comic outlines. Units: a person's feet are at 0,0 and they are about 870 tall.
const {createCanvas,GlobalFonts,Path2D}=require('@napi-rs/canvas');GlobalFonts.registerFromPath(__dirname+'/bangers.woff2','Bang');GlobalFonts.registerFromPath(__dirname+'/hand.woff2','Hand');
const K='#1d1726';let g;const use=c=>{g=c};const memo=new Map(),path=d=>{let p=memo.get(d);if(!p){p=new Path2D(d);if(memo.size<6000)memo.set(d,p)}return p};
const P=(d,f,s=6,r)=>{const p=path(d);if(f){g.fillStyle=f;g.fill(p,r||'nonzero')}if(s){g.strokeStyle=K;g.lineWidth=s;g.stroke(p)}};
const L=(d,c=K,w=5)=>{g.strokeStyle=c;g.lineWidth=w;g.stroke(path(d))};
const limb=(pts,w,c)=>{for(const[k,q]of[[K,w+12],[c,w]]){g.strokeStyle=k;g.lineWidth=q;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke()}};
const E=(x,y,rx,ry,f,s=6,a=0)=>{g.beginPath();g.ellipse(x,y,rx,ry,a,0,7);if(f){g.fillStyle=f;g.fill()}if(s){g.strokeStyle=K;g.lineWidth=s;g.stroke()}};
const R=(x,y,w,h,f,s=6,r=8)=>{g.beginPath();g.roundRect(x,y,w,h,r);if(f){g.fillStyle=f;g.fill()}if(s){g.strokeStyle=K;g.lineWidth=s;g.stroke()}};
const at=(x,y,a,s,f)=>{g.save();g.translate(x,y);g.rotate(a);if(Array.isArray(s))g.scale(s[0],s[1]);else g.scale(s,s);f();g.restore()};
const T=(t,x,y,s,c='#fff',o=8,font='Bang',al='center')=>{g.font=`${s}px ${font}`;g.textAlign=al;g.textBaseline='middle';g.lineJoin='round';if(o){g.strokeStyle=K;g.lineWidth=o;g.strokeText(t,x,y)}g.fillStyle=c;g.fillText(t,x,y)};
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,q)=>a+(b-a)*q;

// ── who is who ──
const WHO={
C:{sk:'#d99a6c',sh:'#bd7c52',lid:'#c98a5e',hr:'#1f1a24',lip:'#b65f58',sleepy:1,bw:1,leg:0,shirt:'#2f5fb3',dk:'#234a8f',pant:'#3c5a86',shoe:'#f2efe6',trim:'#e0483e'},
M:{sk:'#dfa679',sh:'#c1845a',lid:'#c9748c',hr:'#3a2019',lip:'#c2425a',girl:1,hw:.92,bw:.76,leg:-34,shirt:'#8a4fc0',dk:'#683796',pant:'#2f3040',shoe:'#22202c',trim:'#8a4fc0'},
J:{sk:'#f3c6a2',sh:'#d79c78',lid:'#e0ac88',hr:'#b5622c',lip:'#b86a5e',hw:.88,bw:.7,leg:92,shirt:'#ffd34d',dk:'#dba82a',pant:'#7a6a4c',shoe:'#3aa06a',trim:'#fff',hood:'#3aa06a',hdk:'#2b7c51'},
P:{sk:'#e9b893',sh:'#c98f6b',lid:'#d9a27d',hr:'#8d8d95',lip:'#a8655c',hw:.98,bw:.92,leg:20,shirt:'#f4f4f4',dk:'#cfd3dc',pant:'#3a3f52',shoe:'#3b2a22',trim:'#3b2a22',vest:'#c8332f',vdk:'#982421'},
B:{sk:'#8d5a3c',sh:'#714428',lid:'#7f4f33',hr:'#17120f',lip:'#7a3b34',bw:.66,leg:-60,shirt:'#ff8552',dk:'#d9633a',pant:'#3566a8',shoe:'#fff',trim:'#37c2b1'},
O:{sk:'#8d5a3c',sh:'#714428',lid:'#9a5a68',hr:'#17120f',lip:'#a83c48',girl:1,hw:.9,bw:.76,leg:10,shirt:'#37a5c2',dk:'#257c94',pant:'#e8ddc8',shoe:'#a8485a',trim:'#a8485a'},
Q:{sk:'#f0c39c',sh:'#d2996f',lid:'#7cc4b4',hr:'#2b2f63',lip:'#a84a6a',girl:1,hw:.9,bw:.72,leg:0,shirt:'#fff',dk:'#d5d8e2',pant:'#2f3040',shoe:'#222',trim:'#fff',apron:'#c8332f'},
Z:{sk:'#c68a5e',sh:'#a66f46',lid:'#b67b52',hr:'#2a1a16',lip:'#9a544a',hw:.9,bw:.68,leg:52,shirt:'#ffc93c',dk:'#dba12a',pant:'#4a3a5e',shoe:'#e0483e',trim:'#fff',stripe:1},
W:{as:'Q',sk:'#a9714a',sh:'#8a5636',lid:'#c78ad0',hr:'#6a2f7a',lip:'#a84a6a',girl:1,hw:.9,bw:.72,leg:10,shirt:'#37c2b1',dk:'#2b9a8d',pant:'#3a3f6a',shoe:'#fff',trim:'#e0589a',apron:'#8a4fc0',ears:1},
G:{sk:'#b97f58',sh:'#99623f',lid:'#a9704b',hr:'#5b4a44',lip:'#8a4a42',sleepy:1,bw:1.04,leg:40,shirt:'#8fb4d9',dk:'#6b93bd',pant:'#2b3350',shoe:'#1f1f28',trim:'#1f1f28',badge:1},
S1:{as:'O',sk:'#f0c39c',sh:'#d2996f',lid:'#d9a27d',hr:'#8a3f22',lip:'#b6505a',girl:1,hw:.9,bw:.74,leg:0,shirt:'#4fae5a',dk:'#3a8a46',pant:'#3a4a7a',shoe:'#fff',trim:'#e0483e'},
S2:{as:'B',sk:'#c98d63',sh:'#a86f48',lid:'#b67b52',hr:'#2a2230',lip:'#8a4a42',hw:.94,bw:.9,leg:30,shirt:'#b8bfd0',dk:'#98a0b5',pant:'#5a4a3a',shoe:'#3b2a22',trim:'#3b2a22'},
S3:{as:'M',sk:'#8d5a3c',sh:'#714428',lid:'#9a5a68',hr:'#1d1720',lip:'#a83c48',girl:1,hw:.9,bw:.76,leg:20,shirt:'#ff8552',dk:'#d9633a',pant:'#efe6d2',shoe:'#8a4fc0',trim:'#8a4fc0'},
S4:{as:'P',sk:'#f3c6a2',sh:'#d79c78',lid:'#e0ac88',hr:'#c9c9d2',lip:'#a8655c',hw:.96,bw:.86,leg:0,shirt:'#e0c05a',dk:'#bb9c3c',pant:'#5a6a7a',shoe:'#4a3a2a',trim:'#4a3a2a'}};

function eye(w,x,m,lx,ly,bl){const c=WHO[w];if(bl)m=m==='happy'?m:'shut';
 if(m==='happy')return L(`M${x-22},2 Q${x},-26 ${x+22},2`,K,8);
 if(m==='shut')return L(`M${x-24},2 Q${x},14 ${x+24},2`,K,7);
 const wide=m==='wide',rx=wide?26:c.sleepy?26:21,ry=wide?30:c.sleepy?20:24;
 g.save();g.beginPath();g.ellipse(x,-4,rx,ry,0,0,7);g.fillStyle='#fff';g.fill();g.clip();
 E(x+lx*11,-3+ly*10,wide?9:11.5,wide?9:12.5,'#2b1a12',0);E(x+lx*11+4,-7+ly*10,3.4,3.4,'#fff',0);
 const lid=wide?0:m==='mad'?.34:m==='side'?.52:c.sleepy?.5:.12;if(lid){g.fillStyle=c.lid;g.fillRect(x-30,-36,60,(ry*2)*lid+ (36-ry)-4)}g.restore();
 const ty=-4-ry+ry*2*lid;E(x,-4,rx,ry,null,5);if(lid)L(`M${x-rx},${Math.min(-4,ty)+1} Q${x},${ty-3} ${x+rx},${Math.min(-4,ty)+1}`,K,7);
 if(c.girl){const s=x<0?-1:1;L(`M${x+s*rx},-8 l${s*11},-9 M${x+s*(rx-5)},-17 l${s*8},-11`,K,5)}
 if(c.sleepy||w==='P')L(`M${x-20},24 q20,10 40,0`,c.sh,4)}
function mouth(w,m,o){const c=WHO[w],y=66;
 if(o>.1){const wd=(m==='grin'?36:m==='yell'?32:26)-o*3,h=8+o*(m==='yell'?52:34),u=m==='grin'?-6:0;P(`M${-wd},${y+u} Q0,${y-6} ${wd},${y+u} Q${wd+2},${y+h} 0,${y+h+2} Q${-wd-2},${y+h} ${-wd},${y+u}Z`,'#6d1f2b',5);
  g.save();g.clip(path(`M${-wd},${y+u} Q0,${y-6} ${wd},${y+u} Q${wd+2},${y+h} 0,${y+h+2} Q${-wd-2},${y+h} ${-wd},${y+u}Z`));g.fillStyle='#fff';g.fillRect(-wd+4,y-8,wd*2-8,11+o*4);E(0,y+h,wd*.6,h*.28,'#d9636b',0);g.restore();return}
 if(m==='grin'){P(`M-38,58 Q0,70 38,58 Q32,92 0,94 Q-32,92 -38,58Z`,'#fff',5);L('M-33,76 Q0,86 33,76',K,2.5);return}
 if(m==='smirk'){L('M-26,68 Q6,76 33,54',K,7);return}
 if(m==='frown'){L('M-26,78 Q0,58 26,78',K,7);return}
 if(m==='o'){E(0,74,11,13,'#6d1f2b',5);return}
 if(m==='smile'){L('M-30,62 Q0,86 30,62',K,7);return}
 if(m==='bubble'){return}
 if(m==='wavy'){L('M-28,72 q9,-10 18,0 t18,0 t18,0',K,6);return}
 L('M-22,70 L22,70',K,7)}
const BROW={flat:[[-78,-46,-18,-48]],up:[[-78,-60,-18,-62]],sad:[[-78,-44,-18,-62]],mad:[[-78,-58,-16,-36]],odd:[[-78,-42,-18,-40],[18,-64,78,-58]]};
function brows(c,m){const b=BROW[m]||BROW.flat,l=b[0],r=b[1]||[-l[2],l[3],-l[0],l[1]],w=c.girl?9:c===WHO.C?17:12;for(const[a,b2,d,e]of[l,r])L(`M${a},${b2} Q${(a+d)/2},${Math.min(b2,e)-12} ${d},${e}`,c.hr,w)}

function hairBack(w,sw){const c=WHO[w];w=c.as||w;
 if(w==='M'){P(`M-104,-60 C-170,-20 -150,70 -${168-sw},130 C-${186-sw},190 -130,230 -84,206 C-40,226 40,226 84,206 C130,230 ${186+sw},190 ${168+sw},130 C150,70 170,-20 104,-60Z`,c.hr,7);L(`M-132,60 q-14,50 ${-10+sw},96 M132,60 q14,50 ${10+sw},96`,'#5c382c',6)}
 if(w==='O'){E(0,-40,142,132,c.hr,7)}
 if(w==='Q'){E(0,-156,46,42,c.hr,7);L('M-22,-166 q22,-20 44,0','#5a61b0',6)}}
const cap1=(y,c,b,s=1)=>at(0,y,0,s,()=>{P('M-132,0 Q0,-36 132,0 Q0,30 -132,0Z',c,7);P('M-78,-8 Q-84,-84 0,-88 Q84,-84 78,-8 Q0,12 -78,-8Z',c,7);P('M-80,-26 Q0,-2 80,-26 L79,-8 Q0,14 -79,-8Z',b,5)});
const HATS={cow(){P('M-210,-96 Q-190,-50 0,-52 Q190,-50 210,-96 Q120,-84 92,-88 L70,-190 Q36,-214 0,-188 Q-36,-214 -70,-190 L-92,-88 Q-120,-84 -210,-96Z','#a8683a',8);P('M-90,-100 Q0,-74 90,-100 L86,-122 Q0,-98 -86,-122Z','#e0483e',5)},
 sun(){P('M-230,-60 Q0,-130 230,-60 Q0,-10 -230,-60Z','#ffe9a8',8);P('M-96,-76 Q-90,-180 0,-182 Q90,-180 96,-76 Q0,-52 -96,-76Z','#ffe9a8',8);P('M-98,-96 Q0,-70 98,-96 L96,-76 Q0,-50 -97,-76Z','#e0589a',5);at(74,-92,0,1,()=>{for(let i=0;i<6;i++)E(Math.cos(i*1.05)*19,Math.sin(i*1.05)*19,12,12,'#fff',4);E(0,0,11,11,'#ffc93c',4)})},
 tiny(){at(0,-30,.12,1.25,()=>{P('M-44,-122 Q0,-110 44,-122 L44,-134 H26 L22,-186 H-22 L-26,-134 H-44Z','#8a4fc0',6);P('M-25,-138 H25 L24,-150 H-24Z','#ffc93c',4)})},
 fruit(){P('M-150,-76 Q0,-120 150,-76 Q0,-36 -150,-76Z','#37a08a',8);for(const[x,y,c,r]of[[-70,-110,'#e0483e',34],[64,-112,'#ff8552',34],[0,-116,'#8ad05a',36],[-34,-152,'#8a4fc0',26],[30,-156,'#ffc93c',26]])E(x,y,r,r,c,6);P('M-4,-178 Q60,-250 84,-200 Q50,-206 16,-164Z','#ffe08a',6)},
 duck(t){at(6,-142,Math.sin(t*5)*.08,1.7,()=>PROP.duck(0,Math.abs(Math.sin(t*5))>.9?.6:0))},
 stack(t){const w=Math.sin(t*3.2);for(const[i,c,b]of[[0,'#e0483e','#ffc93c'],[1,'#37c2b1','#8a4fc0'],[2,'#ffc93c','#e0483e'],[3,'#8a4fc0','#37c2b1'],[4,'#ff8552','#fff']])at(w*i*i*3,0,0,1,()=>cap1(-72-i*58,c,b,1-i*.07))}};
function hairFront(w){const c=WHO[w];w=c.as||w;
 if(w==='G'){for(const s of[-1,1])P(`M${s*112},24 C${s*128},-10 ${s*124},-44 ${s*106},-60 L${s*92},-50 C${s*98},-20 ${s*98},0 ${s*98},24Z`,c.hr);P('M-120,-66 C-150,-170 150,-170 120,-66 C60,-88 -60,-88 -120,-66Z','#2b3350');P('M-112,-62 C-60,-88 60,-88 112,-62 C96,-36 -96,-36 -112,-62Z','#1f2538');P('M0,-136 L12,-116 L34,-116 L18,-102 L24,-82 L0,-94 L-24,-82 L-18,-102 L-34,-116 L-12,-116Z','#ffc93c',5)}
 if(c.ears){L('M-40,-128 Q-60,-190 -74,-206 M40,-128 Q60,-190 74,-206',K,7);at(-76,-214,.3,1,()=>{E(0,0,20,20,'#ffc93c',6);E(0,0,34,9,null,6)});E(76,-214,20,20,'#37c2b1',6)}
 if(w==='C'){P('M-112,2 C-122,-30 -124,-62 -112,-86 L-130,-96 L-106,-108 L-116,-134 L-84,-128 L-86,-160 L-56,-140 L-44,-180 L-22,-148 L4,-192 L16,-150 L46,-176 L50,-138 L84,-154 L80,-122 L114,-128 L102,-100 L128,-90 L112,-74 C122,-50 120,-24 112,2 L98,-24 C100,-46 96,-60 88,-74 L72,-62 L62,-84 L40,-68 L26,-90 L4,-70 L-14,-90 L-34,-68 L-54,-86 L-68,-64 L-86,-76 C-96,-60 -100,-44 -98,-24Z',c.hr);L('M-66,-118 L-50,-132 M-18,-122 L-6,-142 M36,-120 L44,-136','#43384f',6)}
 if(w==='M'){P('M-112,30 C-136,-60 -100,-150 0,-152 C100,-150 136,-60 112,30 C106,-10 98,-40 70,-62 C30,-60 -14,-74 -36,-98 C-46,-66 -92,-50 -112,30Z',c.hr);L('M-30,-110 C0,-84 40,-76 76,-76 M-60,-112 C-80,-92 -94,-70 -100,-44','#5c382c',6);E(-116,64,15,15,null,11);g.strokeStyle='#ffd34d';g.lineWidth=5;g.stroke();E(116,64,15,15,null,11);g.strokeStyle='#ffd34d';g.lineWidth=5;g.stroke()}
 if(w==='J'){for(const[x,y,r]of[[-104,-30,20],[-108,2,17],[104,-30,20],[108,2,17],[-78,-62,20],[-46,-70,19],[-12,-72,20],[24,-72,19],[56,-68,19],[84,-58,18]])E(x,y,r,r*.9,c.hr,5);P('M-112,-62 C-118,-176 118,-176 112,-62 C60,-84 -60,-84 -112,-62Z','#ff7a3c');P('M-118,-54 C-60,-80 60,-80 118,-54 L114,-88 C60,-112 -60,-112 -114,-88Z','#e0592a');E(0,-160,20,18,'#fff',6);L('M-40,-116 v-26 M0,-120 v-24 M40,-116 v-26','#e0592a',6)}
 if(w==='P'){P('M-112,20 C-126,-10 -124,-44 -104,-66 C-98,-30 -98,-6 -100,20Z',c.hr);P('M112,20 C126,-10 124,-44 104,-66 C98,-30 98,-6 100,20Z',c.hr);L('M-30,-112 q16,-10 34,-6','#fff',7);L('M-8,-126 q-12,-24 8,-30 M8,-126 q14,-20 30,-14',c.hr,6)}
 if(w==='B'){P('M-110,-4 C-124,-130 -60,-156 0,-154 C60,-156 124,-130 110,-4 C100,-50 70,-70 0,-70 C-70,-70 -100,-50 -110,-4Z',c.hr);for(let i=0;i<9;i++)L(`M${-88+i*20},${-96-Math.sin(i/8*3.14)*26} q8,-12 14,0`,'#43342c',5)}
 if(w==='Z'){for(const s of[-1,1])P(`M${s*112},24 C${s*128},-10 ${s*124},-44 ${s*106},-60 L${s*92},-50 C${s*98},-20 ${s*98},0 ${s*98},24Z`,c.hr);P('M-112,-56 C-122,-168 122,-168 112,-56 C60,-78 -60,-78 -112,-56Z','#e0483e');P('M-118,-50 C-60,-86 60,-86 118,-50 C150,-40 150,-26 112,-30 C60,-52 -60,-52 -112,-30 C-150,-26 -150,-40 -118,-50Z','#b9352c');P('M-28,-128 L28,-128 L0,-82Z','#ffc93c',5);E(-7,-118,5,5,'#e0483e',0);E(8,-112,5,5,'#e0483e',0)}
 if(w==='O'){P('M-108,10 C-124,-110 -60,-142 0,-142 C60,-142 124,-110 108,10 C100,-40 70,-66 0,-72 C-70,-66 -100,-40 -108,10Z',c.hr);P('M-112,-62 C-60,-104 60,-104 112,-62 L116,-88 C60,-132 -60,-132 -116,-88Z','#ffd34d')}
 if(w==='Q'){P('M-110,20 C-128,-90 -80,-144 0,-144 C80,-144 128,-90 110,20 C104,-30 90,-66 40,-80 C10,-50 -60,-46 -84,-50 C-100,-30 -106,-6 -110,20Z',c.hr);P('M40,-80 C70,-120 60,-136 30,-142 C50,-110 30,-90 6,-64Z','#e0589a',5)}}
function face(w,o,t){const c=WHO[w],yl=o.op*14,tu=(o.turn||0)*24,b=!o.nob&&((t*1+w.charCodeAt(0)*.73)%3.7)<.13;
 P('M-106,-8 q-24,-12 -22,16 q4,30 26,24Z',c.sk);P('M106,-8 q24,-12 22,16 q-4,30 -26,24Z',c.sk);
 const hd=`M-106,-50 C-104,-130 104,-130 106,-50 C114,10 116,60 92,${98+yl|0} C66,${134+yl|0} 30,${142+yl|0} 0,${142+yl|0} C-30,${142+yl|0} -66,${134+yl|0} -92,${98+yl|0} C-116,60 -114,10 -106,-50Z`;P(hd,c.sk,7);
 g.save();g.clip(path(hd));g.globalAlpha=.5;P('M74,-110 C104,-20 104,60 50,160 L140,160 L140,-110Z',c.sh,0);g.globalAlpha=1;
 if(w==='C'){g.globalAlpha=.28;P(`M-112,36 C-98,80 -74,96 -56,${100+yl|0} L56,${100+yl|0} C74,96 98,80 112,36 L112,170 L-112,170Z`,c.hr,0);g.globalAlpha=1}
 if(w==='J'||w==='B')for(const s of[-1,1])for(const[x,y]of[[46,34],[62,40],[54,47]])E(s*x+tu,y,3.6,3.6,c.sh,0);
 if(c.girl||w==='B'){g.globalAlpha=.35;E(-62+tu,42,20,12,'#e0505a',0);E(62+tu,42,20,12,'#e0505a',0);g.globalAlpha=1}
 if(o.dust){g.globalAlpha=.78*o.dust;g.fillStyle='#cfc8bd';g.fillRect(-140,-140,280,300);g.globalAlpha=1}
 g.restore();g.save();g.translate(tu,0);
 if(w==='C')P(`M-10,40 C-34,36 -56,52 -58,84 C-60,${112+yl|0} -38,${140+yl|0} 0,${143+yl|0} C38,${140+yl|0} 60,${112+yl|0} 58,84 C56,52 34,36 10,40 L0,46Z M0,52 C22,46 42,56 42,78 C42,${100+yl|0} 24,${104+yl|0} 0,${104+yl|0} C-24,${104+yl|0} -42,${100+yl|0} -42,78 C-42,56 -22,46 0,52Z`,c.hr,4,'evenodd');
 mouth(w,o.m,o.op);
 if(w==='Z')L('M-30,50 Q-14,44 0,50 Q14,44 30,50',c.hr,7);
 if(w==='P')P('M0,44 C-20,34 -58,44 -62,74 C-40,62 -20,70 0,62 C20,70 40,62 62,74 C58,44 20,34 0,44Z',c.hr,5);
 if(c.girl||w==='B')L('M-10,30 Q0,40 10,30',K,5);else{P('M-12,0 C-16,14 -30,22 -25,34 C-20,42 -10,38 0,40 C10,38 20,42 25,34 C30,22 16,14 12,0',c.sk,0);L('M-25,24 C-32,36 -18,42 -10,37 M25,24 C32,36 18,42 10,37 M-8,39 Q0,44 8,39',K,5)}
 const lx=(o.look||[0,0])[0],ly=(o.look||[0,0])[1];eye(w,-46,o.eyes,lx,ly,b);eye(w,46,o.eyes,lx,ly,b);
 if(w==='J'){for(const x of[-46,46]){E(x,-2,37,35,'#ffffff22',0);E(x,-2,37,35,null,7)}L('M-10,-6 Q0,-14 10,-6 M-83,-6 L-104,-12 M83,-6 L104,-12',K,7)}
 brows(c,o.brow);g.restore()}
function crown(s=1){at(0,-132,0,s,()=>{P('M-76,20 L-90,-58 L-46,-20 L0,-82 L46,-20 L90,-58 L76,20 Q0,40 -76,20Z','#ffc93c',7);E(0,-2,11,13,'#e0483e',4);E(-44,2,8,9,'#37c2b1',4);E(44,2,8,9,'#37c2b1',4)})}

// ── hands and things ──
const hnd=(c,k,s)=>{ // s: mirror
 if(k==='open'){for(const[a,b]of[[-22,-56],[-7,-66],[9,-64],[24,-52]])limb([[a*.7,-10],[a,b]],15,c.sk);limb([[-20,6],[-46,-16]],16,c.sk);E(0,0,29,29,c.sk);E(0,0,26,26,c.sk,0);L('M-10,6 Q4,-6 16,4',c.sh,4)}
 else if(k==='peace'){limb([[-6,-8],[-16,-98]],23,c.sk);limb([[10,-4],[58,-82]],23,c.sk);P('M-32,-4 C-34,-34 34,-34 34,0 C36,36 -30,40 -32,-4Z',c.sk);limb([[28,10],[16,26]],15,c.sk);limb([[-22,18],[10,4]],16,c.sk)}
 else if(k==='point'){limb([[0,-8],[0,-84]],20,c.sk);E(0,0,31,31,c.sk);L('M-12,8 q3,12 12,12 M2,6 q3,12 12,10',K,4)}
 else{E(0,0,31,31,c.sk);L('M-12,8 q3,12 12,12 M2,6 q3,12 12,10',K,4)}};
const PROP={
 duck(a=0,sq=0){g.scale(1+sq*.25,1-sq*.3);P('M-60,10 C-66,60 62,60 64,8 C66,-10 50,-14 38,-4 C20,10 -20,10 -30,-6 C-40,-20 -56,-14 -60,10Z','#ffd21f',7);E(-24,-34,34,32,'#ffd21f',7);P('M-52,-34 L-84,-26 L-52,-16Z','#ff7a3c',6);E(-34,-42,6,8,K,0);L('M4,20 q20,14 38,-4','#d9a512',6)},
 sword(a,_,c='#37c2b1'){P('M-17,-50 L-17,-262 Q0,-292 17,-262 L17,-50Z',c,7);L('M-5,-70 L-5,-250','#ffffff88',6);R(-46,-54,92,22,'#ffc93c',7,10);R(-12,-34,24,58,'#7a4a2c',6,8)},
 gum(){R(-34,-20,68,34,'#e0589a',6,6);T('GUM',0,-2,24,'#fff',0)},
 wand(){limb([[0,10],[0,-90]],8,'#8a4fc0');E(0,-118,28,28,null,16);E(0,-118,28,28,null,0);g.strokeStyle='#8a4fc0';g.lineWidth=8;g.stroke()},
 bear(){for(const s of[-1,1]){E(s*34,-86,18,18,'#b5793f');E(s*48,10,18,26,'#b5793f',6,s*.5);E(s*26,46,22,18,'#b5793f')}E(0,6,46,48,'#b5793f');E(0,12,26,28,'#e6c08c',0);E(0,-58,44,40,'#b5793f');E(0,-46,20,15,'#e6c08c',0);E(-16,-66,5,6,K,0);E(16,-66,5,6,K,0);E(0,-52,7,5,K,0)},
 broom(){limb([[0,120],[0,-210]],12,'#c99a5b');P('M-44,190 L-30,112 L30,112 L44,190Z','#ffc93c',6);L('M-16,126 L-22,184 M0,126 L0,186 M16,126 L22,184','#c8901e',5)},
 ball(){E(0,0,44,44,'#e0483e',7);P('M-44,-4 Q0,-30 44,-4 L44,8 Q0,-14 -44,8Z','#fff',0);E(0,0,44,44,null,7);L('M-22,-26 q10,-8 20,-9','#ffffffaa',6)},
 tamb(){E(0,-50,46,46,'#ffc93c',7);E(0,-50,30,30,'#fff',5);for(let i=0;i<6;i++)E(Math.cos(i*1.05)*38,-50+Math.sin(i*1.05)*38,7,7,'#dfe3ea',3)},
 pad(a,_,c='#cfd3dc'){P('M-62,-20 Q-66,-34 -40,-34 L40,-34 Q66,-34 62,-20 L72,22 Q70,46 46,36 L28,14 L-28,14 L-46,36 Q-70,46 -72,22Z',c,7);L('M-36,-22 v20 M-46,-12 h20',K,8);E(30,-18,6,6,'#e0483e',0);E(44,-8,6,6,'#37c2b1',0);L('M0,-34 C0,-60 20,-50 14,-80',K,0)},
 phone(){R(-22,-70,44,92,'#2b2b38',6,9);R(-15,-60,30,64,'#9ad9ff',0,4);E(0,13,5,5,'#fff',0)},
 spoon(){limb([[0,10],[0,-58]],7,'#dfe3ea');E(0,-76,15,22,'#dfe3ea',5)},
 slice(){P('M-46,-44 L46,-44 L0,56Z','#ffd25a',7);P('M-54,-58 Q0,-76 54,-58 L48,-38 Q0,-54 -48,-38Z','#d99a4a',6);for(const[x,y]of[[-16,-22],[16,-18],[0,14]])E(x,y,10,10,'#d8432f',4)},
 boxes(){for(let i=0;i<5;i++)at((i%2?8:-6),60-i*42,0,1,()=>{R(-118,-20,236,40,'#f3e2c2',7,4);P('M-60,-14 h120 v28 h-120Z',i%2?'#37c2b1':'#e0483e',0);T('PIZZA!',0,2,28,'#fff',0)})},
 box1(){P('M-96,-10 L96,-10 L110,26 L-110,26Z','#f3e2c2',7);P('M-96,-10 L-80,-74 L112,-74 L96,-10Z','#e8d2a8',7);T('PIZZA!',8,-42,30,'#e0483e',0)},
 sock(_,__,c='#37c2b1'){P('M-20,-46 L18,-46 L18,4 Q50,8 50,26 Q48,42 24,40 L-8,38 Q-24,36 -22,14Z',c,6);L('M-20,-32 H18 M-20,-20 H18','#fff',6)},
 cup(){P('M-26,-46 L26,-46 L18,34 L-18,34Z','#e0483e',6);L('M-22,-20 H22','#fff',8);P('M-32,-58 h64 v14 h-64Z','#fff',5);L('M4,-58 L16,-92',K,7)},
 cart(){R(-40,-46,80,84,'#8f9bb0',7,7);R(-28,-34,56,42,'#ffc93c',5,4);at(0,-10,0,.32,()=>PROP.duck());L('M-24,22 h48',K,5)},
 cushion(){P('M-66,-50 Q0,-36 66,-50 Q52,0 66,50 Q0,36 -66,50 Q-52,0 -66,-50Z','#ffc93c',7)},
 sys1(){R(-86,-26,172,58,'#cfd3dc',7,8);R(-50,-40,100,20,'#8f9bb0',6,4);R(-64,4,26,14,'#e0483e',5,4);E(40,12,9,9,'#37c2b1',5);E(64,12,9,9,'#37c2b1',5)},
 sys2(){P('M-90,32 L-76,-22 L76,-22 L90,32Z','#4a3a6a',7);E(0,-4,26,14,'#2b2440',5);E(-56,16,7,7,'#e0483e',4);E(56,16,7,7,'#ffc93c',4)},
 sys3(){R(-70,-34,140,70,'#2b2b38',7,10);R(-46,-24,92,50,'#9ad9ff',5,4);R(-88,-34,26,70,'#ff8552',6,10);R(62,-34,26,70,'#37c2b1',6,10)},
 coil(){for(let i=0;i<4;i++)E(i*9-12,i*-7,46,24,null,i%2?8:12)},
 plate(){E(0,0,50,50,'#fff',6);E(0,0,30,30,'#e9f6f8',4)},
 mug(){R(-26,-30,52,56,'#37c2b1',6,8);E(32,-4,14,16,null,8)},
 vac(){limb([[10,10],[-150,250]],14,'#8f9bb0');P('M-214,246 L-110,246 L-100,280 L-232,280Z','#e0483e',7);P('M-20,40 Q30,10 70,50 L40,130 Q0,140 -36,110Z','#e0483e',7);E(14,76,16,16,'#ffc93c',5)},
 bag(){P('M-120,150 C-190,40 -130,-120 0,-124 C130,-120 190,40 120,150 Q0,178 -120,150Z','#3c5a86',8);P('M-50,-116 Q0,-170 50,-116 L36,-100 L-36,-100Z','#2c4566',7);for(const[x,y,a]of[[-70,-96,-.5],[40,-120,.3]])at(x,y,a,.6,()=>PROP.pad());L('M-60,-20 C-90,40 -60,110 -20,130 M70,0 C80,60 60,110 30,128','#2c4566',8);R(-44,10,88,60,'#ffc93c',6,6);T('GAMES',0,42,32,'#fff',6)},
 bball(){E(0,0,50,50,'#f08a34',7);L('M-50,0 H50 M0,-50 V50 M-34,-36 Q-8,0 -34,36 M34,-36 Q8,0 34,36',K,5);L('M-26,-32 q8,-8 18,-9','#ffffff99',6)},
 smooth(a,_,c='#ff9ccb'){P('M-30,-50 L30,-50 L22,44 L-22,44Z',c,6);P('M-36,-54 A36,32 0 0 1 36,-54Z','#ffffffcc',6);L('M4,-62 L18,-116',K,13);L('M4,-62 L18,-116','#37c2b1',6)},
 tcup(a,_,up){if(up){at(0,-44,0,1.25,()=>PROP.tcup());return}P('M-30,-26 H30 Q28,18 0,20 Q-28,18 -30,-26Z','#fff',6);E(38,-8,12,13,null,6);E(0,-2,8,8,'#e0589a',0);P('M-38,22 H38 L28,32 H-28Z','#fff',5)},
 tpot(){E(0,0,62,50,'#8fd6ff',7);P('M-58,-6 Q-100,-10 -108,-46 L-92,-50 Q-84,-26 -52,-26Z','#8fd6ff',6);E(74,-2,26,26,null,9);E(0,-50,12,12,'#e0589a',6);L('M-36,-38 Q0,-52 36,-38',K,6);E(0,6,14,14,'#e0589a',0)},
 glue(){R(-20,-50,40,70,'#fff',6,8);P('M-12,-50 L-5,-78 H5 L12,-50Z','#ff7a3c',6);T('GLUE',0,-14,18,'#2f5fb3',0)},
 wallet(){R(-54,-32,108,70,'#7a4a2c',7,8);L('M-46,-24 H46 M-46,30 H46','#a8683a',4);R(30,-10,34,26,'#8f5a34',6,6);E(44,3,5,5,'#ffc93c',0)},
 egg(){P('M-44,6 Q-50,-16 -20,-20 Q6,-34 30,-18 Q56,-8 42,12 Q20,28 -10,22 Q-36,26 -44,6Z','#fff',5);E(0,-4,16,13,'#ffb52e',4)},
 cduck(a,_,nh){const q='#cfefff';P('M-96,0 L-104,-44 L-60,-20 L-10,-26 L44,-50 L84,-26 L104,-66 L98,20 L60,66 L-40,70 L-84,42Z',q,7);L('M-60,-20 L-40,70 M-10,-26 L10,68 M44,-50 L60,66 M-96,0 L98,20 M-84,42 L44,-50','#7cc4ea',4);P('M-60,-16 L-10,-22 L-30,40Z M44,-46 L82,-22 L40,10Z','#ffffffaa',0);P('M-96,0 L-104,-44 L-60,-20 L-10,-26 L44,-50 L84,-26 L104,-66 L98,20 L60,66 L-40,70 L-84,42Z',null,7);if(!nh)at(-52,-76,0,1,()=>PROP.chead())},
 dbox(){P('M-100,-30 L100,-30 L90,70 L-90,70Z','#d9a868',7);at(30,-44,-.3,.8,()=>PROP.chead());P('M-60,-34 L-40,-70 L-10,-40Z M-84,-32 L-76,-58 L-56,-34Z','#cfefff',5);P('M-100,-30 L100,-30 L90,70 L-90,70Z','#d9a868',7);L('M-100,-30 L-124,8 M100,-30 L124,8',K,7);T('OOPS',0,24,38,'#8a5a2c',0)},
 chead(){P('M-46,-12 L-26,-50 L18,-54 L44,-22 L40,20 L10,46 L-28,36Z','#dcf5ff',7);P('M-44,-10 L-90,4 L-38,22Z','#ffd99a',6);L('M-26,-50 L10,46 M18,-54 L-28,36 M-46,-12 L40,20','#7cc4ea',4);P('M-24,-46 L16,-50 L0,-10Z','#ffffffaa',0);E(-12,-14,7,9,K,0);P('M-46,-12 L-26,-50 L18,-54 L44,-22 L40,20 L10,46 L-28,36Z',null,7)},
 remote(){R(-14,-44,28,70,'#2b2b38',5,8);for(let i=0;i<3;i++)E(0,-30+i*16,5,5,['#e0483e','#fff','#37c2b1'][i],0)},
};
const ik=(sx,sy,hx,hy,l1,l2,s,bw)=>{let dx=hx-sx,dy=hy-sy,d=Math.hypot(dx,dy)||1,m=l1+l2-2;if(d>m){hx=sx+dx*m/d;hy=sy+dy*m/d;dx=hx-sx;dy=hy-sy;d=m}const a=Math.acos(cl((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1)),b=Math.atan2(dy,dx);let e1=[sx+Math.cos(b+a)*l1,sy+Math.sin(b+a)*l1],e2=[sx+Math.cos(b-a)*l1,sy+Math.sin(b-a)*l1];const e=(s==='d'||s!=='u'&&hy<236&&Math.abs(hx)<135*bw)?(e1[1]>e2[1]?e1:e2):(s>0?(e1[0]>e2[0]):(e1[0]<e2[0]))?e1:e2;return[e,[hx,hy]]};
function hoop(back,w,t,sp,y=400,rx=250){const a=sp?Math.sin(t*9)*.13:.05,dx=sp?Math.cos(t*9)*34:0;g.save();g.translate(dx,y);g.rotate(a);for(const[k,q]of[[K,28],['#e0589a',16]]){g.strokeStyle=k;g.lineWidth=q;g.beginPath();g.ellipse(0,0,rx,52,0,back?Math.PI:0,back?Math.PI*2:Math.PI);g.stroke()}g.strokeStyle='#fff';g.lineWidth=16;g.setLineDash([26,62]);g.lineDashOffset=sp?-t*500:0;g.beginPath();g.ellipse(0,0,rx,52,0,back?Math.PI:0,back?Math.PI*2:Math.PI);g.lineCap='butt';g.stroke();g.setLineDash([]);g.lineCap='round';g.restore()}

function slicehat(){at(6,-142,.25,1.15,()=>PROP.slice())}
/** One person. o: x,y (feet), s, pose stand|sit|bust, walk (leg phase or null), L/R hand [x,y,turn], hl/hr hand shape, pl/pr thing held, eyes, brow, m, op, turn, look, tilt, lean, hat, hoop */
function person(w,o,t){if(o.hold){const j=o.hold==='pad'||o.hold[0]==='pad'?Math.sin(t*17+w.charCodeAt(0))*3:0,q=o.hold==='boxes'?104:58;o={...o,L:o.L||[-q,404+j,0,1],R:o.R||[q,404-j,0,1]}}const c=WHO[w],b=c.bw,sit=o.pose==='sit',H=676+c.leg,bust=o.pose==='bust',ph=o.walk,bob=ph!=null?-Math.abs(Math.sin(ph))*16:Math.sin(t*2.1+w.charCodeAt(0))*2.5;
 g.save();g.translate(o.x,o.y);g.scale(o.s||.6,o.s||.6);
 if(!bust&&!sit&&!o.nosh){g.globalAlpha=.2;E(0,2,175*b+20,16,'#000',0);g.globalAlpha=1}
 g.translate(0,-H+(sit?50+c.leg*.8:0)+(o.hop||0));
 const foot=sit?H-50-c.leg*.8:H;
 // legs
 if(!bust){const hx=54*b,legs=[-1,1].map(s=>{if(sit)return[[s*(hx+4),474],[s*(hx+26),512],[s*(hx+24),foot-52]];const q=ph!=null?Math.sin(ph+(s>0?Math.PI:0)):0,u=ph!=null?Math.max(0,Math.cos(ph+(s>0?Math.PI:0))):0;const fx=s*(hx+14)*(ph!=null?.5:1)+q*74*(o.dir||1),fy=foot-52-u*46;return[[s*hx*.9,478],[(s*hx+fx)/2+u*20*(o.dir||1),(478+fy)/2],[fx,fy]]});
  for(const[i,l]of legs.entries()){limb(l,78*Math.min(1,b+.12),c.pant);at(l[2][0],l[2][1]+52,0,1,()=>{const d=ph!=null?(o.dir||1):(i?1:-1);g.scale(d,1);P('M-44,-42 L34,-42 Q84,-34 84,-8 Q84,0 74,0 L-44,0 Q-50,0 -50,-10Z',c.shoe,7);L('M-46,-9 L80,-9',c.trim,7)})}
  P(`M${-108*b},450 L${-106*b},500 Q0,${sit?520:536} ${106*b},500 L${108*b},450Z`,c.pant,7)}
 g.translate(0,bob);g.save();g.translate(0,480);g.rotate((o.lean||0));g.translate(0,-480);
 const sx=118*b,arms=['L','R'].map((q,i)=>{const s=i?1:-1,h=o[q]||[s*(168*b+6),448,0];const sw=ph!=null&&!o[q]?Math.sin(ph+(i?0:Math.PI))*52*(o.dir||1):0;const[e,f]=ik(s*sx,236,h[0]+sw,h[1]-Math.abs(sw)*.3,118,118,o['e'+q]||s,b);return{s,e,f,a:h[2]||0,front:h[3]!=null?h[3]:Math.abs(h[0])<135*b+14,k:o['h'+q.toLowerCase()],p:o['p'+q.toLowerCase()],sh:[s*sx,236]}});
 const arm=a=>{const slc=c.hood||c.shirt;limb([a.sh,a.e,a.f],42,c.sk);if(c.hood||c===WHO.P)limb([a.sh,a.e,[mix(a.e[0],a.f[0],.72),mix(a.e[1],a.f[1],.72)]],58,slc);else limb([a.sh,[mix(a.sh[0],a.e[0],.62),mix(a.sh[1],a.e[1],.62)]],60,slc);
  at(a.f[0],a.f[1],a.a,[1,1],()=>{if(a.p){const[n,ang=0,ex]=Array.isArray(a.p)?a.p:[a.p];n&&at(0,0,ang,1,()=>PROP[n](0,o.sq||0,ex))}g.scale(a.s>0?-1:1,1);hnd(c,a.k)})};
 if(o.hoop)hoop(true,w,t,o.hoop===1,o.hy);
 if(w==='J')P('M-96,176 C-110,120 110,120 96,176 L80,230 L-80,230Z',c.hdk,7);
 g.save();g.translate((o.turn||0)*6,20);g.translate(0,110);g.rotate((o.tilt||0));g.translate(0,-110);const hw=c.hw||1;g.scale(hw,hw);hairBack(w,Math.sin(t*3)*3+(o.lean||0)*-60);g.restore();
 arms.filter(a=>!a.front).forEach(arm);
 P('M-44,120 L-44,190 L44,190 L44,120Z',c.sh);
 const X=v=>(v*b).toFixed(1),bd=`M${X(-52)},168 C${X(-110)},174 ${X(-142)},196 ${X(-150)},250 C${X(-158)},330 ${X(-150)},430 ${X(-136)},490 Q0,520 ${X(136)},490 C${X(150)},430 ${X(158)},330 ${X(150)},250 C${X(142)},196 ${X(110)},174 ${X(52)},168 Q0,214 ${X(-52)},168Z`;P(bd,c.shirt,7);
 g.save();g.clip(path(bd));g.globalAlpha=.55;P(`M${X(100)},160 C${X(112)},300 ${X(110)},420 ${X(66)},520 L${X(190)},520 L${X(190)},160Z`,c.dk,0);g.globalAlpha=1;
 if(c.hood){for(const s of[-1,1]){P(`M${X(s*46)},150 C${X(s*40)},300 ${X(s*52)},420 ${X(s*56)},530 L${X(s*200)},530 L${X(s*200)},150Z`,c.hood,6)}L(`M${X(-44)},190 v70 M${X(44)},190 v62`,'#fff',7)}
 if(c.vest){for(const s of[-1,1])P(`M${X(s*60)},150 C${X(s*40)},230 ${X(s*10)},300 ${X(s*6)},330 L${X(s*6)},530 L${X(s*200)},530 L${X(s*200)},150Z`,c.vest,6);P('M-14,190 L14,190 L8,214 L20,320 L0,344 L-20,320 L-8,214Z','#2b3a73',5);R(X(44)*1,268,74,34,'#fff',5,5);T('PHIL',+X(44)+37,286,25,K,0)}
 if(w==='M'){L(`M${X(-44)},178 L-6,330 L${X(44)},178`,'#ffd34d',9);R(-34,322,58,72,'#fff',5,7);E(-5,346,11,12,c.sk,0);L('M-22,370 h34 M-22,381 h24','#8a8f9c',5)}
 if(c.apron){P(`M${X(-70)},236 L${X(70)},236 L${X(120)},530 L${X(-120)},530Z`,c.apron,6);R(-50,262,62,26,'#fff',4,5);T('HI!',-19,276,22,K,0)}
 if(c.stripe){for(let i=0;i<5;i++){g.fillStyle='#e0483e';g.fillRect(-170,210+i*64,340,26)}R(14,262,66,30,'#fff',5,5);T('YUM',47,279,23,K,0)}
 if(w==='B'){T('7',0,330,110,'#fff',9)}
 g.restore();if(c.badge){P('M-16,200 L16,200 L10,226 L24,360 L0,386 L-24,360 L-10,226Z','#2b3350',5);at(X(74)*1,290,0,.9,()=>P('M0,-34 L30,-20 Q30,24 0,40 Q-30,24 -30,-20Z','#ffc93c',6));R(X(-104)*1,270,62,24,'#fff',4,4);T('GARY',+X(-104)+31,283,19,K,0);g.fillStyle='#1f2538';g.fillRect(-(X(122)-0),470,X(122)*2,34)}
 P(bd,null,7);L(`M${X(-52)},168 Q0,214 ${X(52)},168`,c.dk,10);if(w==='P')P('M-44,164 L0,196 L-34,214Z M44,164 L0,196 L34,214Z','#fff',5);
 if(c.apron)L(`M${X(-70)},236 L${X(-50)},172 M${X(70)},236 L${X(50)},172`,c.apron,10);
 const hoopF=()=>{if(o.hoop)hoop(false,w,t,o.hoop===1,o.hy)};
 g.save();g.translate((o.turn||0)*6,20);g.translate(0,110);g.rotate((o.tilt||0));g.translate(0,-110);g.scale(hw,hw);face(w,o,t);hairFront(w);if(o.hat==='crown')crown();if(o.hat==='slice')slicehat();if(HATS[o.hat])HATS[o.hat](t);if(o.m==='bubble'&&o.bub){const r=o.bub*46;E((o.turn||0)*24,72,r,r,'#ff9ccbdd',5);L(`M${-r*.4},${72-r*.4} q${r*.2},${-r*.25} ${r*.45},${-r*.25}`,'#fff',5)}g.restore();
 hoopF();if(o.hold){const[n,ang=0,ex]=Array.isArray(o.hold)?o.hold:[o.hold];at(0,n==='boxes'?330:400,ang,1,()=>PROP[n](0,0,ex))}arms.filter(a=>a.front).forEach(arm);g.restore();g.restore()}
module.exports={createCanvas,use,P,L,E,R,T,at,limb,person,PROP,WHO,K,cl,mix,crown,G:()=>g};
