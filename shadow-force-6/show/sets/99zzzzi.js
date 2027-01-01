// The other school, across the river: Riverside High. A cool, modern building with big windows; you can see Lantern Falls on the far bank. Nobody there knows who the six new students are.
module.exports=(reg,K,Q,ACT)=>{const X=K.X,{sin,cos,PI,al,mix,lin,rad,box,oval,pen,fill,at,clip,glow,text,R}=K,INK='#1d1322',L=Q.A.LOOK,H=Q.A.HAIR,D=X.dress,G=(t,k,r,s)=>({tint:t,key:k,rim:r,shade:s});
reg.FX.cool10={over(g,e){g.save();g.globalCompositeOperation="multiply";g.fillStyle="#b4ccec";g.fillRect(0,0,K.W,K.H);g.restore()}};
// ── people there
L.TEACHR={...L.MAN2,skin:'#8a5a3e',shade:'#63402c',lip:'#6e3a34',hair:'#3a3438',hair2:'#77707a',brow:'#3a3438',iris:'#3a2a1c',iris2:'#8a6a44',top:'#5a6a86',top2:'#3c4860',top3:'#7a8aa6',tee:'#f0ead8',pants:'#3a3a48',shoe:'#2a2028'};H.TEACHR=H.MAN2||H.MAN;
L.RGIRL={...L.ZOE,skin:'#c98d62',shade:'#9a6642',hair:'#2c1a2a',hair2:'#6a4060',iris:'#4a3020',iris2:'#a07848',top:'#3fa8a0',top2:'#2a7a78',top3:'#6cc8c0',tee:'#fff4d8',pants:'#4a5a8a',shoe:'#f0f0f4',trim:'#2a7a78'};H.RGIRL=H.LADY2||H.MARIA||H.VERA;
L.RBOY={...L.BOY,kid:1,skin:'#f0caa8',shade:'#c89a7a',hair:'#c89a4a',hair2:'#f0cc80',brow:'#9a7030',iris:'#2a5a7a',iris2:'#80b8d8',top:'#e0813c',top2:'#b05a22',top3:'#f0a468',pants:'#3a4a6a',shoe:'#2a2a34'};H.RBOY=H.BOY;
Object.assign(Q.SCALE,{TEACHR:.44,RGIRL:.405,RBOY:.41});for(const k of['TEACHR','RGIRL','RBOY'])D[k]=D[k]||(o=>{o.wear='sweater'});
D.TEACHR=o=>{o.wear='coat';o.chest=()=>{fill('M-10-20L10-20L16 120L0 150L-16 120Z','#c8503c',3,INK)};o.hat=()=>{for(const q of[-1,1]){K.g.save();K.g.lineWidth=5;K.g.strokeStyle='#22202c';K.g.beginPath();K.g.arc(q*33,2,24,0,7);K.g.stroke();K.g.restore()}pen('M-9 0H9','#22202c',5)}};
// ── the view: river, bridge, and the other town
const view=(x0,x1,y0,y1)=>{const w=x1-x0,h=y1-y0,g=K.g;g.fillStyle=lin(0,y0,0,y1,'#8fc0dc','#dcecf0');g.fillRect(x0,y0,w,h);fill(`M${x0} ${y0+h*.5}Q${x0+w*.3} ${y0+h*.28} ${x0+w*.55} ${y0+h*.46}T${x1} ${y0+h*.4}V${y1}H${x0}Z`,'#7fa890',3,'#4f7a6a');for(let i=0;i<9;i++){const x=x0+w*(.1+i*.09),b=y0+h*.58,q=h*(.07+R(i)*.05);box(x,b-q,w*.055,q+4,['#d9a874','#c08a9a','#9fbcae'][i%3],0,2.4,INK);fill(`M${x-3} ${b-q}l${w*.0275+3} ${-h*.05}l${w*.0275+3} ${h*.05}Z`,'#8a4a4a',2.4,INK)}g.fillStyle=lin(0,y0+h*.58,0,y1,'#6aa8c8','#3f7fa4');g.fillRect(x0,y0+h*.58,w,h*.42);for(let i=0;i<14;i++)pen(`M${x0+w*R(i)} ${y0+h*(.63+R(i+5)*.34)}h${w*.07}`,al('#fff',.5),3.4)};
const LT=[G([0,'#7fb0e0',.14],[1,'#e8f4ff',.14],[1,'#ffffff',.5],.1)];
const cls=typeof reg.SETS.class==='function'?reg.SETS.class([]):reg.SETS.class;
reg.SETS.rclass={bounds:[-1300,-1100,1300,420],res:1,wide:[-20,-330,.82],lights:{room:LT[0]},still(g){g.fillStyle=lin(0,-1100,0,0,'#c4d4e4','#dfe8ee');g.fillRect(-1300,-1100,2600,1120);box(-1300,-150,2600,160,'#8fa6bc',0,4,'#5a7088');
  for(const x of[-1010,-500,10,520]){box(x-16,-820,452,520,'#f4f6f8',5,5,INK);g.save();g.beginPath();g.rect(x,-804,420,488);g.clip();view(x-(x+1010),x-(x+1010)+2400,-804,-316);g.restore();pen(`M${x+210} -804V-316M${x} -600H${x+420}`,'#f4f6f8',12)}
  box(-200,-1010,420,120,'#2b4a78',10,5,INK);text('RIVERSIDE HIGH',10,-938,40,'#fff',{f:'RU'});
  g.fillStyle=lin(0,0,0,420,'#9aa6b4','#7c8896');g.fillRect(-1300,8,2600,420);for(let i=0;i<14;i++)pen(`M${-1300+i*200} 8L${-1500+i*232} 420`,'#8a96a4',3)},
 live(g,e){},front(g,e){const t=K.tone;K.setTone(c=>mix(t?t(c):c,'#7f9cc0',.38));const v=e.v;cls.front(g,{...e,v:(k,d)=>k==='book'?0:v(k,d)});K.setTone(t)}};
reg.SETS.rschool={bounds:[-1700,-1400,1700,520],res:.9,wide:[0,-420,.62],lights:{day:G([0,'#8fb8e0',.1],[1,'#fff8e8',.16],[1,'#ffffff',.7],.1)},still(g){g.fillStyle=lin(0,-1400,0,0,'#6fa8d0','#d4e8ee');g.fillRect(-1700,-1400,3400,1420);for(const[x,y]of[[-1000,-1050],[300,-1200],[1100,-980]])for(let i=0;i<5;i++)glow(x+i*70,y+sin(i*2)*20,110,'#fff',.5,.5,'source-over');
  g.save();g.beginPath();g.rect(-1700,-470,3400,490);g.clip();view(-1700,1700,-560,120);g.restore();
  for(const x of[-1500,-1180]){pen(`M${x} -60V-330`,'#5a6478',22)}pen('M-1700-150H-900','#5a6478',20);pen('M-1700-330Q-1500-170-1340-330Q-1180-170-1000-150','#5a6478',9);
  box(-620,-900,1560,910,'#a8b8c8',6,7,INK);box(-620,-900,1560,70,'#2b4a78',6,7,INK);for(let r=0;r<2;r++)for(let i=0;i<6;i++){const x=-570+i*250;if(r&&(i===2||i===3))continue;box(x,-780+r*330,200,230,'#3a5a7a',4,6,INK);fill(`M${x+10} ${-560+r*330}L${x+90} ${-770+r*330}H${x+150}L${x+60} ${-560+r*330}Z`,al('#cfe6f4',.45))}
  box(-90,-480,500,490,'#dfe6ec',4,6,INK);box(-50,-400,200,400,'#3a5a7a',3,6,INK);box(170,-400,200,400,'#3a5a7a',3,6,INK);box(-130,-540,580,70,'#2b4a78',8,6,INK);text('RIVERSIDE HIGH',160,-490,44,'#fff',{f:'RU'});
  g.fillStyle=lin(0,0,0,520,'#a4b0b4','#8a969c');g.fillRect(-1700,8,3400,520);for(let i=0;i<3;i++)box(-190-i*50,0+i*34,700+i*100,38,i%2?'#c4ced4':'#d4dce0',3,5,INK);
  box(-250,-104,330,30,'#eef2f6',6,5,INK);for(const x of[-225,20])box(x,-76,36,150,'#aebac4',3,5,INK);
  for(const x of[-880,1160]){box(x-16,-230,32,240,'#7a5a44',0,5,INK);for(const[a,b,r]of[[0,-330,130],[-80,-250,90],[85,-260,95]])oval(x+a,b,r,r*.9,'#6aa06a',0,5,'#2f5a44')}},live(g,e){},front(g,e){}};
};
