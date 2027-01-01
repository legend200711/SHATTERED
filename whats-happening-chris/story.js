// "We Were Going Out to Eat", the pilot. The owner approved the script: the spoken words below are exactly theirs to change, nobody else's.
// C Chris, M Maria, J John, P Mr. Phil, B the boy, O his mom, Q the cashier.
const fs=require('fs'),VF=__dirname+'/voice.json',V=fs.existsSync(VF)?JSON.parse(fs.readFileSync(VF)):{};
const c=(id,d,ch={},o={})=>({id,d,ch,...o}),l=(w,x,gap,ch={},o={})=>({line:[w,x],gap,ch,...o});
const sin=Math.sin,cos=Math.cos,ab=Math.abs;
const N={eyes:'open',brow:'flat',m:'flat'},CS={eyes:'open',brow:'flat',m:'smirk'};
const PEACE={L:[-176,120,-.12],hl:'peace',m:'smirk',tilt:-.07},REST={L:null,R:null,hl:null,hr:null,tilt:0,lean:0};
const yay={L:t=>[-190,90+sin(t*16)*22,-.2],R:t=>[190,90+cos(t*16)*22,.2],hl:'open',hr:'open',m:'grin',eyes:'happy',brow:'up'};
const scenes=[
['ext','ext','evening',{cam:[480,360,1]},[c('',4.2,{cam:[480,340,1.12]},{mv:4.2,fx:[['crick',.2]]})]],
['home','home','chill',{cam:[500,360,1.02],C:{x:590,y:650,pose:'sit',...CS,L:[-60,470],R:[150,430]},J:{x:390,y:650,pose:'sit',...N,L:[-120,440],R:[50,470]}},[
 c('stare',3,{C:{turn:0},J:{turn:0}}),
 l('J',"You ever think about how we're adults?",.9,{J:{brow:'odd',look:[.6,-.3]},cam:[480,380,1.3]}),
 l('C',"I try not to.",1.7,{C:{turn:-.3}}),
 c('door',1.9,{cam:[700,360,1],M:{x:1000,y:650,eyes:'side',brow:'sad',m:'frown',lean:.06,walk:1},C:{turn:.7},J:{turn:.7}},{fx:[['door',0]],mv:.5}),
 l('C',"What's happening?",.5,{C:{...PEACE,turn:.4}}),
 l('M',"I worked nine hours. Food is what's happening.",.7,{M:{brow:'mad',R:[120,330],hr:'open'},cam:[760,370,1.12]}),
 l('J',"You want to go out to eat?",.5,{J:{brow:'up',m:'grin',R:[150,240],hr:'point',turn:.6},C:{...REST,turn:-.5},M:{R:null,hr:null,brow:'up',eyes:'wide',m:'o'},cam:[700,370,1]}),
 l('C',"Yeah, let's go!",.25,{C:{...yay,pose:'stand',turn:.2},J:{turn:.3}},{fx:[['boing',0]]}),
 c('run',1.7,{C:{x:1450,walk:1,L:null,R:null},J:{x:1300,walk:1,pose:'stand',R:null,hr:null,eyes:'happy'},M:{x:1560,walk:1,m:'grin',eyes:'happy',lean:0}},{mv:1.7,fx:[['run',0],['door',1.3]]})]],
['title','title','title',{cam:[480,360,1]},[c('a',2.1,{},{fx:[['whoosh',0],['whoosh',.7],['whoosh',1.4]]}),c('logo',3.6,{},{fx:[['slam',0],['squeak',1.7]]}),c('ep',2.9,{},{fx:[['pop',0]]})]],
['drive','street','drive',{cam:[480,360,1]},[c('',3.8,{},{fx:[['car',0],['honk',1.5]]})]],
['car','car','drive',{cam:[480,360,1],J:{x:292,y:690,pose:'bust',s:.62,...N,m:'smile'},M:{x:480,y:560,pose:'bust',s:.46,...N},C:{x:672,y:668,pose:'bust',s:.62,...CS,L:[-50,330],R:[70,330],wheel:1}},[
 c('',1.2,{}),
 l('M',"Where are we eating?",.35,{M:{brow:'up'},C:{turn:-.15},J:{turn:.3}}),
 l('C',"I don't care. You pick.",.35,{C:{turn:-.2}}),
 l('M',"Tacos.",.3,{M:{eyes:'happy',m:'grin'}}),
 l('J',"Not tacos.",.5,{J:{eyes:'side',turn:.1},M:{eyes:'open',m:'flat'}}),
 l('M',"You said you didn't care!",.3,{M:{brow:'mad',eyes:'wide',m:'frown',turn:-.5},cam:[480,320,1.2]}),
 l('J',"Chris said that.",1,{J:{turn:.5,brow:'odd',R:[120,260],hr:'point'}}),
 c('grin',1.5,{C:{m:'grin',eyes:'happy',turn:0},M:{turn:.6,eyes:'side'},J:{turn:.5},cam:[610,330,1.35]},{fx:[['ding',.3]]})]],
['pass','street','drive',{cam:[480,360,1]},[c('',5,{},{fx:[['car',0],['sad',2.9]]})]],
['shop','shop','drive',{cam:[480,360,1]},[c('',3.4,{cam:[480,350,1.1]},{mv:3.4,fx:[['car',0]]})]],
['store','store','muzak',{cam:[480,360,1],C:{x:480,y:660,...CS},M:{x:300,y:660,...N},J:{x:670,y:660,...N,m:'smile'}},[
 c('still',2.6,{C:{turn:0},M:{turn:0},J:{turn:0}},{fx:[['bell',0]]}),
 l('M',"How did we get here?",.8,{M:{turn:.3,brow:'sad',eyes:'wide'},cam:[440,350,1.15]}),
 l('C',"John needed gum.",1,{C:{turn:-.3}}),
 c('j',1.3,{J:{R:[190,150,.1],hr:'open',m:'grin',turn:-.2},C:{turn:.5},M:{turn:.6,eyes:'side',brow:'flat'}})]],
['aisle','toys','muzak',{cam:[480,360,1],M:{x:-420,y:660,...N,walk:1},J:{x:-260,y:660,...N,m:'smile',walk:1},C:{x:-110,y:660,...CS,walk:1}},[
 c('pass',3.4,{M:{x:1060,turn:.9},J:{x:1220,turn:.9},C:{x:1370,turn:.9}},{mv:3.4,lin:1,fx:[['steps',0]]}),
 c('gone',1.1,{},{fx:[['stop',.1]]}),
 c('back',3,{M:{x:250,turn:.5,eyes:'wide'},J:{x:480,turn:.5,eyes:'wide',m:'o'},C:{x:710,turn:.5,eyes:'wide',brow:'up'}},{mv:2.8,lin:1,rev:1,fx:[['rev',0]]}),
 c('see',1.7,{M:{turn:0,walk:null,look:[0,-.7]},J:{turn:0,walk:null,look:[0,-.7]},C:{turn:0,walk:null,look:[0,-.7]}},{fx:[['shine',.1]]}),
 l('M',"No. We're getting gum, and we're leaving.",.4,{M:{brow:'mad',eyes:'open',look:[0,0],R:[120,210,.1],hr:'point'},C:{look:[0,0],eyes:'open',m:'frown',brow:'sad'},J:{look:[0,0],eyes:'open',m:'frown',brow:'sad'},cam:[420,350,1.12]}),
 c('duck',1.5,{J:{pr:'duck',R:[40,300],turn:-.3,eyes:'side',m:'smirk',brow:'flat'},M:{R:null,hr:null}}),
 c('squeak',1.5,{J:{sq:t=>ab(sin(t*9))*(t<.7?1:0)},M:{eyes:'wide',m:'o',brow:'up'}},{fx:[['squeak',.05]]}),
 c('want',1.5,{M:{eyes:'side',m:'wavy',turn:.7,look:[.6,.5]},cam:[370,330,1.5]}),
 l('M',"...Give me that.",.5,{M:{R:[170,240,.2],hr:'open',turn:.6,eyes:'open',m:'smile'},J:{sq:0}})]],
['sword','toys','play',{cam:[480,360,1.1],C:{x:270,y:660,eyes:'wide',brow:'mad',m:'grin',turn:.8,pr:['sword',.2,'#37c2b1'],R:t=>[150+sin(t*7)*40,180+cos(t*7)*70,.9+sin(t*7)*.7,1],L:[-170,330]},J:{x:690,y:660,eyes:'wide',brow:'mad',m:'grin',turn:-.8,pl:['sword',-.2,'#ff8552'],L:t=>[-150+sin(t*7)*40,190-cos(t*7)*70,-.9+sin(t*7)*.7,1],R:[170,330]}},[
 c('f',8.2,{C:{walk:1,x:t=>290+sin(t*2.2)*46,dir:1},J:{walk:1,x:t=>670+sin(t*2.2)*46,dir:-1}},{fx:[['bonk',.45],['bonk',1.35],['bonk',2.25],['bonk',3.1],['bonk',4],['bonk',4.9],['bonk',5.8],['bonk',6.7],['bonk',7.5]]}),
 c('hit',2.2,{C:{walk:null,x:300,R:[90,-40,.5,1],eyes:'shut',m:'wavy'},J:{walk:null,x:640,L:t=>[-250,40+sin(t*3)*6,-1.5,1],m:'grin',eyes:'happy',brow:'up'},cam:[440,300,1.35]},{fx:[['bonk',.1],['boing',.15]],mv:.15})]],
['trike','toys','play',{cam:[480,360,1],J:{x:-200,y:640,eyes:'happy',brow:'up',m:'grin',turn:.7,pose:'sit',L:[90,330,0,1],R:[150,330,0,1]},C:{x:720,y:660,...CS,turn:-.3,L:[-176,120,-.12],hl:'peace'}},[
 c('roll',3.1,{J:{x:430},C:{eyes:'wide',m:'o',brow:'up',L:null,hl:null}},{mv:3.1,lin:1,fx:[['trike',0]]}),
 c('by',2.4,{J:{x:1250},C:{hop:t=>-ab(sin(Math.min(1,t/1.1)*3.14))*210,x:700,...yay,eyes:'wide',m:'yell'}},{mv:2.4,lin:1,fx:[['boing',.1],['bell2',.5],['crash',2]]}),
 c('ouch',1.1,{C:{L:null,R:[60,80,0],hr:'open',eyes:'shut',m:'wavy',hop:0}})]],
['queen','toys','royal',{cam:[480,360,1],M:{x:480,y:560,pose:'sit',eyes:'side',brow:'odd',m:'smirk',hat:'crown',pr:'wand',R:[170,210,.1],L:[-110,440],s:.58},C:{x:230,y:665,...CS,s:.55,turn:.6},J:{x:735,y:665,...N,s:.55,turn:-.6}},[
 c('a',2.2,{cam:[480,350,1.15]},{mv:2,fx:[['fan',0]]}),
 c('bow',2.6,{C:{lean:.5,eyes:'shut',L:[40,360,0,1]},J:{lean:-.5,eyes:'shut',R:[-40,360,0,1]}},{mv:.6}),
 c('wand',2.4,{M:{R:t=>[120+sin(t*6)*60,150,sin(t*6)*.5],eyes:'happy',m:'grin'},C:{lean:0},J:{lean:0,eyes:'happy',m:'grin'}},{fx:[['shine',.1],['shine',1]]})]],
['bubbles','toys','play',{cam:[480,360,1.15],C:{x:330,y:660,eyes:'side',m:'o',turn:.5,pr:['wand',.3],R:[90,190,.5,1]},M:{x:600,y:660,eyes:'happy',m:'grin',brow:'up',hat:'crown',L:t=>[-170,110+sin(t*8)*30],R:t=>[170,110+cos(t*8)*30],hl:'open',hr:'open',hop:t=>-ab(sin(t*6))*40}},[c('',7.4,{},{fx:[['pop',6.4],['pop',1.2],['pop',2.1],['pop',2.6],['pop',3.5],['pop',4.3],['pop',4.9]]})]],
['bears','toys','play',{cam:[480,360,1.1]},[c('pile',3,{}),c('up',6.2,{},{fx:[['pop',0],['pop',.6],['pop',1.2],['squeak',2.4]]})]],
['band','toys','band',{cam:[480,360,1.05],C:{x:480,y:600,pose:'sit',...CS,eyes:'shut',L:t=>[-80,400+ab(sin(t*9.2))*-90,0,1],R:t=>[80,400+ab(cos(t*9.2))*-90,0,1],tilt:t=>sin(t*9.2)*.09,drum:1},J:{x:215,y:660,eyes:'happy',m:'grin',brow:'up',L:t=>[-60+sin(t*9)*40,380,0,1],R:t=>[70+cos(t*9)*40,380,0,1],lean:t=>sin(t*4.6)*.07,keys:1},M:{x:750,y:660,eyes:'happy',m:'grin',hat:'crown',R:t=>[170,120+ab(sin(t*9.2))*60,.2],L:[-110,420],hop:t=>-ab(sin(t*4.6))*26,lean:t=>sin(t*4.6)*.08,pr:'tamb'}},[
 c('a',4.6,{}),c('b',5.46,{cam:[480,340,1.45]},{mv:4}),c('bow',1.9,{cam:[480,360,1.05],C:{drum:1,L:[-170,90],R:[170,90],hl:'open',hr:'open',eyes:'happy',m:'grin',tilt:0},J:{L:null,R:[190,80],hr:'open',lean:0},M:{hop:0,lean:0}},{fx:[['slam',0]]})]],
['lava','toys','play',{cam:[480,360,1],M:{x:180,y:590,...N,eyes:'wide',hat:'crown',turn:.6,L:[-180,250],R:[180,250],hl:'open',hr:'open'},C:{x:-120,y:590,...CS},J:{x:-300,y:590,...N}},[
 c('m',3.4,{M:{x:t=>180+Math.min(3,Math.floor(t/.85)+Math.min(1,(t%.85)/.4))*190,hop:t=>-sin(Math.min(1,(t%.85)/.4)*3.14)*90}},{fx:[['boing',0],['boing',.85],['boing',1.7],['boing',2.55]]}),
 c('c',3.4,{M:{x:1200},C:{x:t=>-10+Math.min(3,Math.floor(t/.85)+Math.min(1,(t%.85)/.4))*190,hop:t=>-sin(Math.min(1,(t%.85)/.4)*3.14)*90,eyes:'wide',brow:'up',turn:.6,L:[-180,250],R:[180,250],hl:'open',hr:'open',m:'o'}},{mv:.05,fx:[['boing',0],['boing',.85],['boing',1.7],['boing',2.55]]}),
 c('w',2.1,{C:{x:560,hop:0,L:t=>[-180,200+sin(t*14)*70],R:t=>[180,200-sin(t*14)*70],lean:t=>sin(t*9)*.22,m:'wavy'}},{mv:.05,fx:[['creak',.1]]}),
 c('j',2.6,{J:{x:t=>-160+t*330,y:660,walk:1,eyes:'side',m:'smile',turn:.3},C:{lean:0,turn:-.5,eyes:'side',brow:'odd',m:'flat',L:null,R:null}},{mv:.05,fx:[['steps',0]]})]],
['cart','toys','play',{cam:[480,360,1],cart:{x:-420},C:{x:-470,y:590,s:.5,...yay,m:'yell',turn:.5},M:{x:-330,y:600,s:.5,eyes:'happy',brow:'up',m:'grin',hat:'crown',turn:.7,R:[150,120,.9],hr:'point'},J:{x:-690,y:660,eyes:'happy',m:'grin',turn:.8,walk:1,L:[40,300,0,1],R:[185,310,0,1],lean:.12}},[
 c('go',3.2,{cart:{x:1500},C:{x:1450},M:{x:1590},J:{x:1230}},{mv:3.2,lin:1,fx:[['trike',0],['run',0]]}),
 c('back',3.2,{cart:{x:t=>1500-t*640},C:{x:t=>1570-t*640},M:{x:t=>1430-t*640},J:{x:t=>1790-t*640,dir:-1}},{mv:.05,fx:[['trike',0],['run',0]]}),
 c('crash',1.7,{},{fx:[['crash',.1],['squeak',.9]]})]],
['robot','toys','robot',{cam:[480,360,1.05],C:{x:480,y:660,eyes:'wide',brow:'flat',m:'flat',L:t=>[-190,(Math.floor(t*2)%2)?110:420],R:t=>[190,(Math.floor(t*2)%2)?420:110],hl:'open',hr:'open',turn:t=>[-.8,0,.8,0][Math.floor(t*2)%4]},J:{x:240,y:660,eyes:'wide',m:'flat',L:t=>[-190,(Math.floor(t*2)%2)?420:110],R:t=>[190,(Math.floor(t*2)%2)?420:110],lean:t=>[-.12,0,.12,0][Math.floor(t*2)%4]},M:{x:720,y:660,eyes:'wide',m:'flat',hat:'crown',L:t=>[-170,(Math.floor(t*2)%2)?110:110+300],R:t=>[170,(Math.floor(t*2)%2)?110:410],tilt:t=>[-.16,0,.16,0][Math.floor(t*2)%4]}},[c('',7.2,{}),c('fall',1.6,{C:{eyes:'happy',m:'grin',...REST,lean:.1,turn:0},J:{eyes:'happy',m:'grin',L:null,R:null,lean:.1},M:{eyes:'happy',m:'grin',L:null,R:null,tilt:0}},{fx:[['stop',0]]})]],
['hoop','toys','play',{cam:[480,360,1.15],C:{x:480,y:665,eyes:'happy',brow:'up',m:'grin',hoop:1,L:t=>[-180,130+sin(t*9)*14],R:t=>[180,130+cos(t*9)*14],hl:'open',hr:'open',lean:t=>sin(t*9)*.07}},[
 c('spin',4,{},{fx:[['hula',0]]}),
 c('stuck',1.5,{C:{hoop:2,lean:0,eyes:'wide',m:'o',L:[-150,420],R:[150,420]}},{fx:[['stop',0]]}),
 c('pull',2.9,{C:{L:t=>[-165,390+sin(t*13)*16,0,1],R:t=>[165,390+sin(t*13)*16,0,1],eyes:'shut',brow:'mad',m:'wavy',hop:t=>-ab(sin(t*8))*26}},{fx:[['creak',0],['creak',.9],['creak',1.8]]}),
 c('ok',1.4,{C:{...PEACE,R:null,hr:null,eyes:'open',brow:'flat',hop:0}},{fx:[['ding',.1]]})]],
['chase','toys','play',{cam:[480,360,1],M:{x:760,y:660,eyes:'happy',m:'grin',brow:'up',turn:.6,walk:1,hat:'crown',L:null},C:{x:480,y:660,eyes:'happy',m:'grin',brow:'up',turn:.8,walk:1,hoop:2},J:{x:200,y:660,eyes:'happy',m:'grin',turn:.8,walk:1,pr:['sword',.5,'#ff8552'],R:t=>[160,160+sin(t*9)*40,.3+sin(t*9)*.3]}},[c('',10.4,{M:{hop:t=>-ab(sin(t*5))*30},C:{hop:t=>-ab(sin(t*5+1))*26}},{fx:[['run',0],['run',2.2],['run',4.2],['run',6.4],['run',8.4],['squeak',3]]})]],
['kid','toys','play2',{cam:[480,420,1.2],B:{x:370,y:670,s:.42,eyes:'wide',brow:'up',m:'o',turn:.6},O:{x:590,y:670,s:.58,...N,m:'smile',turn:.7}},[
 c('look',2.4,{},{fx:[['run',.1]]}),
 l('B',"Mom, can I play with those kids?",.9,{B:{turn:.3,look:[.3,-.6],R:[170,230,.9],hr:'point',m:'smile'},O:{turn:-.3,look:[-.2,.4]}}),
 l('O',"Honey, those aren't kids.",1.5,{O:{turn:-.1,eyes:'side',brow:'odd',m:'flat'},B:{R:null,hr:null}},{fx:[['bonk',1.5]]})]],
['caught','toys','none',{cam:[480,360,1],C:{x:420,y:660,eyes:'happy',m:'grin',brow:'up',hoop:2,turn:.4},M:{x:200,y:660,eyes:'happy',m:'grin',brow:'up',hat:'crown',turn:.4},J:{x:620,y:660,eyes:'happy',m:'grin',turn:.5,pl:'duck',L:[-20,330]},P:{x:1260,y:660,eyes:'mad',brow:'mad',m:'frown',turn:-.6,L:[-96,420],R:[96,420]}},[
 c('ball',2.2,{cam:[880,520,1.3]},{mv:2,fx:[['roll',0]]}),
 c('shoe',1.5,{cam:[1215,620,2.5]},{mv:.8,fx:[['bump',.75]]}),
 c('tilt',1.9,{cam:[1260,330,1.5]},{mv:1.6,fx:[['dun',.7]]}),
 c('freeze',1.5,{cam:[530,360,1],C:{eyes:'wide',m:'flat',turn:.7},M:{eyes:'wide',m:'flat',turn:.7},J:{eyes:'wide',m:'flat',turn:.7},P:{x:850}},{cut:1,fx:[['stop',0]]}),
 l('C',"What's happening?",.7,{C:{L:[-60,120,.2],hl:'open',m:'o',eyes:'side',turn:-.3,tilt:-.06}}),
 l('P',"How old are you?",.8,{cam:[700,350,1.12],C:{...REST,turn:.7,eyes:'wide',m:'frown'},M:{turn:.7},J:{turn:.7}}),
 l('J',"Is that a trick question?",.8,{J:{brow:'sad',turn:.6}}),
 l('P',"You need to act like adults.",.6,{P:{R:null,L:[-170,230,-.9],hl:'point'},J:{m:'frown'}}),
 l('M',"We are very sorry, sir.",1.1,{M:{eyes:'shut',brow:'sad',m:'frown',L:[-30,360,0,1],R:[30,360,0,1],turn:.3},P:{L:[-96,420],hl:null,R:[96,420]},cam:[330,330,1.25]}),
 c('sq',1.5,{cam:[530,360,1],J:{sq:t=>ab(sin(t*9))*(t<.7?1:0),eyes:'wide',turn:0},C:{turn:.7},M:{turn:.8,eyes:'wide'},P:{turn:-.7}},{fx:[['squeak',.05]]}),
 c('all',1.5,{J:{look:t=>[sin(t*4)*.9,0]},cam:[620,300,1.55]}),
 l('J',"That was my shoe.",1.5,{J:{look:[0,0],m:'smile',sq:0}})]],
['clean','toys','sneaky',{cam:[480,360,1],M:{x:220,y:660,eyes:'side',brow:'sad',m:'frown',hat:'crown',pr:'broom',R:t=>[70+sin(t*6)*40,330,.15+sin(t*6)*.15,1],L:t=>[-20+sin(t*6)*40,390,0,1]},J:{x:740,y:660,...N,m:'frown',brow:'sad',turn:.2},C:{x:480,y:660,eyes:'side',m:'frown',brow:'sad',hoop:2}},[
 c('toss',4.6,{J:{R:t=>[150,60+ab(sin(t*3.4))*260,0],hr:'open',turn:.3,look:[.3,-.6]},C:{L:t=>[-165,390+sin(t*9)*14,0,1],R:t=>[165,390+sin(t*9)*14,0,1],lean:t=>sin(t*9)*.05}},{fx:[['toss',.45],['toss',1.4],['toss',2.3],['toss',3.2],['toss',4.1]]}),
 c('help',3.8,{M:{x:330,pr:null,R:[190,400,0,1],L:[40,410,0,1],lean:-.18,turn:.7,eyes:'shut',m:'wavy'},J:{x:640,L:[-190,400,0,1],R:[-40,410,0,1],lean:.18,turn:-.7,eyes:'shut',m:'wavy',hr:null},C:{L:[-90,90],R:[90,90],hl:'open',hr:'open',eyes:'wide',m:'yell',lean:t=>sin(t*15)*.08}},{fx:[['creak',.2],['creak',1.2],['creak',2.2]]}),
 c('flop',2.2,{M:{x:200,R:null,L:null,lean:0,eyes:'open',m:'frown',hop:0},J:{x:770,R:null,L:null,lean:0,eyes:'open',m:'frown'},C:{...REST,eyes:'side',m:'flat'}},{fx:[['boing',0],['bump',.4]]}),
 c('duck',4.2,{M:{turn:.6},C:{turn:.6},J:{x:740,pr:'duck',R:t=>{const k=Math.max(0,Math.min(1,(t-1.7)/.35));return[130-90*k,60+250*k,0]},turn:t=>t<1.5?.5:-.1,eyes:'side',sq:t=>t>2.3&&t<2.8?1:0},cam:[650,330,1.25]},{fx:[['bump',.55],['pop',1.6],['squeak',2.3]]})]],
['check','check','muzak',{cam:[480,360,1],Q:{x:760,y:640,eyes:'side',m:'bubble',bub:t=>.2+.8*ab(sin(t*1.1)),turn:-.5,s:.58},C:{x:410,y:672,...CS,hoop:2,turn:.6},M:{x:235,y:672,...N,hat:'crown',turn:.6},J:{x:80,y:672,...N,m:'smile',turn:.6,pr:'duck',R:[30,320]}},[
 c('',1.8,{},{fx:[['beep',.5],['beep',1.1],['pop',1.6]]}),
 l('Q',"One duck, one crown, one hula hoop?",.8,{Q:{m:'flat'},cam:[540,350,1.1]}),
 l('C',"It's part of me now.",1.2,{C:{R:[150,390,0,1],turn:.3,m:'smirk'},cam:[470,340,1.2]}),
 c('beep',1.5,{Q:{m:'bubble'},cam:[540,350,1.1]},{fx:[['beep',.3],['ching',.8]]})]],
['park','shop2','sneaky',{cam:[480,380,1.1],M:{x:250,y:664,pose:'bust',s:.34,...N,hat:'crown',turn:.6},J:{x:445,y:690,pose:'bust',s:.34,eyes:'happy',m:'smile',turn:.5},C:{x:870,y:690,s:.55,...CS,hoop:2,turn:-.5}},[
 c('a',1.9,{C:{x:640}},{mv:1.1,fx:[['steps',0],['bump',1.1]]}),
 c('b',1.8,{C:{x:790}},{mv:.7}),c('c',1.5,{C:{x:636,lean:-.15}},{mv:.25,fx:[['bump',.25],['creak',.4]]}),
 c('d',2.6,{C:{lean:t=>-.1+sin(t*14)*.1,x:t=>640+sin(t*14)*8,eyes:'shut',m:'wavy'},M:{eyes:'shut',brow:'sad'},J:{eyes:'wide',m:'o'}},{fx:[['creak',.1],['creak',1]]})]],
['roof','street','drive',{cam:[480,360,1]},[c('',3.8,{},{fx:[['car',0],['honk',1.6]]})]],
['phil','toys','sneaky',{cam:[480,360,1.05],P:{x:480,y:660,eyes:'mad',brow:'mad',m:'frown',L:[-96,420],R:[96,420],turn:0}},[
 c('l',1.3,{P:{turn:-.9,look:[-.8,0]}}),c('r',1.3,{P:{turn:.9,look:[.8,0]}}),
 c('take',1.6,{P:{turn:0,look:[0,0],pr:['sword',.25,'#e0589a'],R:[150,250,.1],brow:'up',eyes:'open',m:'flat'}},{fx:[['pop',.1]]}),
 c('swish',5.6,{P:{eyes:'happy',brow:'up',m:'grin',R:t=>[120+sin(t*7)*80,170+cos(t*7)*50,sin(t*7)*1.1,1],L:[-180,300],hl:'open',hop:t=>-ab(sin(t*7))*30},cam:[480,330,1.2]},{fx:[['whoosh',.1],['whoosh',.55],['whoosh',1],['whoosh',1.9],['whoosh',2.4]]})]],
['night','night','late',{cam:[490,360,1],C:{x:490,y:650,pose:'sit',...CS,m:'flat',hoop:3,L:[-165,430],R:[165,430],turn:0},M:{x:300,y:650,pose:'sit',...N,hat:'crown',L:[-60,450],R:[60,450],turn:0},J:{x:685,y:650,pose:'sit',...N,pl:'duck',L:[-10,370],turn:0}},[
 c('quiet',3.6,{cam:[490,370,1.12]},{mv:2.6,fx:[['crick',0]]}),
 c('g1',1.1,{M:{look:[0,.9],brow:'sad'}},{fx:[['growl',0]]}),c('g2',1.1,{J:{look:[0,.9],brow:'sad'}},{fx:[['growl2',0]]}),c('g3',1.9,{C:{look:[0,.9],brow:'sad'}},{fx:[['growl3',0]]}),
 l('M',"We never ate.",1,{M:{look:[0,0],turn:.1},C:{look:[0,0]},J:{look:[0,0]}}),
 l('J',"I forgot the gum.",1.4,{J:{turn:-.1}}),
 l('C',"What's happening?",.9,{C:{turn:0,...PEACE,brow:'flat'},M:{turn:0},J:{turn:0},cam:[490,330,1.6]},{lens:1}),
 c('sq',1.3,{J:{sq:t=>ab(sin(t*9))*(t<.7?1:0)}},{fx:[['squeak',.05]]})]],
['end','end','end',{cam:[480,360,1]},[c('the',3,{},{fx:[['slam',0]]}),c('cr',13,{},{fx:[['trike',3],['bell2',4.6]]})]]];

let t=0;const lines=[],fx=[],out=[];const num=v=>typeof v==='number';
for(const[id,bg,mood,init,cues]of scenes){const a=t,cs=[];let st=init;const B={};
 for(const q of cues){let d=q.d;if(q.line){const[w,x]=q.line,v=V[w+'|'+x]||{dur:.35+x.length*.062};lines.push({t:t+.12,w,x,dur:v.dur});d=.12+v.dur+q.gap+.15}
  const ns={};for(const k of new Set([...Object.keys(st),...Object.keys(q.ch)]))ns[k]=k==='cam'?(q.ch.cam||st.cam):{...(st[k]||{}),...(q.ch[k]||{})};
  // everyone looks at whoever talks, unless the script says where to look
  if(q.line){const sp=ns[q.line[0]];for(const k in ns)if(k!=='cam'&&k!==q.line[0]&&!(q.ch[k]&&'turn'in q.ch[k])&&num(ns[k].x)&&num(sp.x))ns[k].turn=ns[k].x<sp.x?.6:-.6}
  for(const k in ns)if(k!=='cam')for(const p in ns[k])if(ns[k][p]===null)delete ns[k][p];
  for(const[n,o]of q.fx||[])fx.push({n,t:t+o});cs.push({id:q.id||'',t,e:t+d,line:q.line,st:ns,prev:q.cut?ns:st,mv:q.mv||.3,lin:q.lin,rev:q.rev});if(q.id)B[q.id]={a:t,b:t+d};st=ns;t+=d}
 out.push({id,bg,mood,a,b:t,cues:cs,B})}
module.exports={SC:out,lines,fx,LEN:t,V};
if(require.main===module)console.log(JSON.stringify({len:t,lines,fx,scenes:out.map(({id,mood,a,b,B})=>({id,mood,a,b,B}))}));
