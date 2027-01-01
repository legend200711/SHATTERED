// "Game Day", episode 2. The story is the owner's and the script is approved: change or add no spoken words without asking.
// C Chris, M Maria, J John, Z the pizza guy.
const fs=require('fs'),VF=__dirname+'/voice.json',V=fs.existsSync(VF)?JSON.parse(fs.readFileSync(VF)):{};
const c=(id,d,ch={},o={})=>({id,d,ch,...o}),l=(w,x,gap,ch={},o={})=>({line:[w,x],gap,ch,...o});
const sin=Math.sin,cos=Math.cos,ab=Math.abs,fl=Math.floor;
const N={eyes:'open',brow:'flat',m:'flat'},CS={eyes:'open',brow:'flat',m:'smirk',hoop:3};
const PEACE={L:[-176,120,-.12],hl:'peace',m:'smirk',tilt:-.07},REST={L:null,R:null,hl:null,hr:null,tilt:0,lean:0};
const sit={pose:'sit',y:650},hot={eyes:'wide',brow:'mad',m:'grin'};
const sp=p=>t=>{const q=(t*.55+p)%1,k=q<.35?q/.35:q<.55?1:q<.85?1-(q-.55)/.3:0;return[96-66*k,440-300*k,-.5-k*.5,1]};
const CC={x:330,y:660,s:.6,pose:'stand',...CS,nosh:1,L:[-130,430]},MM={x:640,y:660,s:.58,...N,nosh:1,L:[-110,440]};
const run={walk:1,eyes:'wide',brow:'sad',m:'yell'};
const scenes=[
['morn','morning','morning',{cam:[480,350,1.12]},[c('',3.2,{cam:[480,360,1]},{mv:3.2,fx:[['bird',.2],['bird',1.5]]})]],
['kit','kitchen','morning',{cam:[485,370,1.05],C:{...CC,R:sp(0),pr:['spoon',.2],turn:.1},M:{...MM,R:sp(.5),pr:['spoon',.2],turn:-.1},J:{x:900,y:0}},[
 c('munch',4.2,{},{fx:[['crunch',.5],['crunch',1.4],['crunch',2.3],['crunch',3.2]]}),
 c('ring',2.2,{C:{R:[96,440,0,1],pr:null,eyes:'side',look:[.5,.7]},M:{turn:-.5,R:[96,440,0,1]}},{fx:[['ring',.1],['ring',1.1]]}),
 l('C',"What's happening?",.5,{cam:[598,350,1.12],C:{...PEACE,R:[128,110,-.15],pr:'phone',look:[0,0],eyes:'open',turn:.2}}),
 l('J',"You want to hang out again today?",.5,{J:{m:'grin',brow:'up'}}),
 l('C',"Yeah. What's the plan?",.5,{C:{L:null,hl:null,tilt:0}}),
 l('J',"Your house. Video games. All day.",.6,{J:{eyes:'happy'}}),
 l('C',"That's a good plan.",.7,{C:{m:'grin'}}),
 l('M',"I get home at six. Please keep the house clean.",.6,{cam:[500,365,1.08],C:{R:null,pr:null,m:'smirk'},M:{pose:'stand',pr:null,R:[140,220,.1],hr:'point',brow:'odd',eyes:'open'}}),
 l('C',"It's just video games.",1.1,{C:{turn:.4},M:{turn:-.5,eyes:'side',brow:'odd',R:null,hr:null}})]],
['leave','room0','morning',{cam:[700,360,1],C:{x:560,y:650,...CS,turn:.7},M:{x:820,y:655,...N,m:'smile',turn:.6}},[
 c('bye',2.3,{M:{x:1030,walk:1},C:{L:t=>[-170,110+sin(t*9)*18,-.1],hl:'open'}},{mv:1.7,fx:[['steps',0],['door',1.9]]}),
 c('shut',2,{M:{x:3000},C:{L:null,hl:null,turn:0,eyes:'side'}},{mv:.01}),
 c('john',1.8,{J:{x:1010,y:655,m:'grin',eyes:'happy',brow:'up',turn:-.4,bag:1,L:[-60,250,0,1]},C:{turn:.7,eyes:'wide',brow:'up'},cam:[760,360,1]},{cut:1,fx:[['door',0],['boing',.1]]}),
 l('J',"I was already outside.",1.3,{C:{eyes:'open',brow:'flat'},cam:[800,350,1.15]})]],
['title','title','title',{cam:[480,360,1]},[c('a',2.1,{},{fx:[['whoosh',0],['whoosh',.7],['whoosh',1.4]]}),c('logo',3.4,{},{fx:[['slam',0],['squeak',1.7]]}),c('ep',2.9,{},{fx:[['pop',0],['coin',.1]]})]],
['plug','room0','chip',{cam:[490,370,1],C:{x:690,y:665,...CS,turn:-.5},J:{x:300,y:665,m:'grin',eyes:'happy',brow:'up',turn:.5}},[
 c('one',2,{J:{R:[170,300,0,1],pr:'sys1'}},{fx:[['pop',.1]]}),c('two',2,{J:{pr:'sys2'}},{fx:[['pop',.1]]}),c('three',2,{J:{pr:'sys3'}},{fx:[['pop',.1]]}),
 c('wires',3.2,{J:{x:330,pr:null,eyes:'wide',m:'o',L:[-60,330,0,1],R:[70,330,0,1],hl:'open',hr:'open',lean:t=>sin(t*7)*.1},C:{x:650,eyes:'wide',m:'o',L:[-70,330,0,1],R:[90,330,0,1],lean:t=>-sin(t*7)*.1,brow:'sad'}},{fx:[['boing',.2],['creak',.8],['creak',1.8],['zap',2.8]]})]],
['blow','room0','chip',{cam:[480,300,1.45],J:{x:380,y:660,...N,eyes:'open',turn:.5,R:[140,110,0,1],pr:'cart',m:'o',L:[-130,440]},C:{x:610,y:660,...CS,turn:-.4}},[
 c('in',1.3,{J:{eyes:'shut',lean:-.08}},{fx:[['suck',.3]]}),c('puff',1.6,{J:{lean:.06,eyes:'wide'},C:{eyes:'shut',m:'flat'}},{fx:[['blow',0]]}),
 c('dusty',3,{J:{eyes:'side',m:'smile',lean:0},C:{dust:1,eyes:'open',turn:0}},{fx:[['cough',.9]]})]],
['lean','room0','race',{cam:[490,370,1.08],C:{x:610,...sit,...CS,...hot,hold:'pad',lean:t=>sin(t*3.2)*.24,turn:0},J:{x:380,...sit,...hot,hold:['pad',0,'#b79be0'],lean:t=>sin(t*3.2)*.24,turn:0}},[c('',4.2,{},{fx:[['car',.1]]})]],
['race','tv','race',{cam:[480,360,1]},[c('',6.4,{},{fx:[['coin',1],['coin',2.4],['coin',3.9]]})]],
['side','room0','race',{cam:[490,350,1.2],C:{x:610,...sit,...CS,...hot,hold:'pad',turn:-.1},J:{x:380,...sit,...hot,hold:['pad',0,'#b79be0'],turn:0}},[
 c('peek',1.9,{C:{eyes:'side',look:[-1,0],m:'smirk',brow:'flat'}}),
 l('J',"You're looking at my side of the screen!",.5,{J:{turn:.6,brow:'mad',eyes:'wide',m:'frown'}}),
 l('C',"It's my TV.",1.1,{C:{turn:0,look:[0,0],eyes:'open'}})]],
['jump','tv','chip',{cam:[480,360,1]},[c('',8,{},{fx:[['jump',.7],['jump',1.7],['coin',2],['jump',2.7],['jump',3.7],['coin',4],['jump',4.7],['squeak',5.7]]})]],
['box','room0','chip',{cam:[490,370,1],C:{x:660,y:665,...CS,...hot,hoop:1,pr:['remote',.3],R:t=>[120+sin(t*9)*80,200-cos(t*9)*90,0,1],L:t=>[-150,210+sin(t*9)*60,0],turn:-.4,lean:t=>sin(t*9)*.08},J:{x:310,y:665,...hot,pl:['remote',-.3],L:t=>[-110-sin(t*8)*80,200+cos(t*8)*90,0,1],R:t=>[150,210-sin(t*8)*60],turn:.4,lean:t=>-sin(t*8)*.08}},[
 c('a',5.4,{},{fx:[['whoosh',3.8],['whoosh',4.5],['whoosh',.3],['whoosh',1],['whoosh',1.7],['whoosh',2.4],['whoosh',3.1]]}),
 c('hit',1.9,{C:{x:560,hoop:3,R:[150,330],L:[-230,60,-1],eyes:'wide',m:'o',lean:0},J:{x:400,L:[-150,330],R:[150,60,.6],hr:'open',eyes:'shut',m:'wavy',lean:-.06}},{mv:.15,fx:[['bonk',.1],['crash',.35]]})]],
['dance','room0','dance',{cam:[490,370,1],C:{x:650,y:665,...CS,hoop:1,L:t=>[-185,fl(t/.683)%2?110:400],R:t=>[185,fl(t/.683)%2?400:110],hl:'open',hr:'open',eyes:'happy',m:'grin',lean:t=>sin(t*4.6)*.13,hop:t=>-ab(sin(t*4.6))*36,turn:t=>sin(t*2.3)*.5},J:{x:330,y:665,eyes:'happy',m:'grin',brow:'up',L:t=>[fl(t/.683)%4<2?-180:60,fl(t/.683)%2?90:250,0],R:t=>[fl(t/.683)%4<2?180:-60,fl(t/.683)%2?250:90,0],hl:'point',hr:'point',lean:t=>-sin(t*4.6)*.13,hop:t=>-ab(cos(t*4.6))*36,turn:t=>-sin(t*2.3)*.5}},[c('',6.9,{},{fx:[['coin',.68],['coin',2.05],['coin',3.42],['bonk',4.78]]})]],
['fight','tv','chip',{cam:[480,360,1]},[c('',7.2,{},{fx:[['zap',.9],['zap',1.8],['zap',2.7],['zap',3.6],['coin',4.4]]})]],
['pizza','room0','muzak',{cam:[640,360,1],C:{x:660,y:655,...CS,turn:.3},J:{x:430,y:655,...N,turn:.4}},[
 c('bell',1.5,{C:{turn:.8},J:{turn:.8}},{fx:[['bell',.1]]}),
 c('walk',1.7,{C:{x:800,walk:1},J:{x:600,walk:1},cam:[810,360,1.05]},{mv:1.3,fx:[['steps',0],['door',1.4]]}),
 c('open',2.3,{Z:{x:1035,y:655,...N,turn:-.5,hold:'boxes'},C:{m:'grin'},J:{eyes:'happy',m:'grin'}},{cut:1,fx:[['door',0]]}),
 c('look',2.2,{Z:{look:[-1,.3],eyes:'wide',lean:-.12,brow:'up'},cam:[620,380,1]},{mv:1.1}),
 l('Z',"Is this a birthday party?",.5,{Z:{look:[0,0],lean:0,eyes:'open',brow:'odd'},cam:[830,355,1.12]}),
 l('C',"It's Tuesday.",.6,{C:{m:'smirk'}}),
 l('Z',"How old is the birthday boy?",.6,{Z:{look:[-.5,-.2]}}),
 l('J',"We're adults.",1.3,{J:{m:'smile',eyes:'open',brow:'up'}})]],
['eat','room0','chip',{cam:[490,370,1.05],C:{x:610,...sit,...CS,hoop:3,hold:'pad',turn:0,m:'grin',eyes:'happy'},J:{x:380,...sit,hold:['pad',0,'#b79be0'],eyes:'happy',m:'grin',brow:'up',turn:0}},[
 c('a',2.8,{C:{R:t=>[60,t%1.4<.7?130:400,0,1],pr:'slice',m:t=>t%1.4<.7?'o':'grin'},J:{R:t=>[60,t%1.2<.6?400:130,0,1],pr:'slice',m:t=>t%1.2<.6?'grin':'o'}},{fx:[['crunch',.3],['crunch',1],['crunch',1.7],['crunch',2.3]]}),
 c('b',2.4,{C:{m:'flat',eyes:'wide',brow:'mad',R:null,pr:null},J:{m:'flat',eyes:'wide',brow:'mad',R:null,pr:null}},{fx:[['toss',.2],['bump',.8],['toss',1.1],['splat',1.6]]})]],
['fort','room1','lull',{cam:[490,390,1.1],C:{x:590,y:770,pose:'bust',...CS,hoop:null,hold:'pad',turn:-.1,hat:'pot'},J:{x:395,y:770,pose:'bust',...N,m:'smile',hold:['pad',0,'#b79be0'],turn:.1}},[c('',4.6,{cam:[490,390,1.2]},{mv:4.4,fx:[['pop',.2]]})]],
['spin','clock','lull',{cam:[480,360,1]},[c('',3.8,{},{fx:[['tick',0]]})]],
['doze','room1','lull',{cam:[490,370,1.15],C:{x:600,...sit,...CS,hold:'pad',turn:0,m:'flat'},J:{x:390,...sit,...N,hold:['pad',0,'#b79be0'],turn:0}},[
 c('a',2,{C:{eyes:'side'},J:{eyes:'side',tilt:.05}}),c('b',1.7,{C:{eyes:'shut',tilt:-.12,lean:-.05},J:{eyes:'shut',tilt:.16,lean:.05}},{mv:1.4}),
 c('z',6.2,{C:{m:t=>sin(t*2.1)>0?'o':'flat'},J:{m:t=>sin(t*2.1)>0?'flat':'o'},cam:[490,360,1.08]},{mv:3,fx:[['snore',0],['snore2',1.5],['snore',3],['slide',2.4],['splat',4.9]]})]],
['ten','clock','none',{cam:[480,360,1]},[c('',2,{},{fx:[['dun',.2]]})]],
['wake','room1','none',{cam:[1030,370,1],C:{x:600,...sit,...CS,hold:'pad',turn:0,eyes:'shut',m:'flat',tilt:-.12},J:{x:390,...sit,...N,hold:['pad',0,'#b79be0'],turn:0,eyes:'shut',tilt:.16}},[
 c('pan',6,{cam:[-20,370,1]},{mv:5.7,fx:[['stinger',0]]}),
 c('up',1.7,{cam:[490,340,1.25],C:{eyes:'open',tilt:0},J:{eyes:'open',tilt:0}},{cut:1,fx:[['squeak',.3]]}),
 l('C',"What's happening?",.9,{C:{...PEACE,R:[58,404,0,1]}}),
 l('J',"What time does Maria get home?",.6,{C:{L:null,hl:null,tilt:0},J:{brow:'up'}}),
 l('C',"Six.",.9,{}),
 c('lc',1.2,{C:{turn:.5,look:[.8,-.7],eyes:'wide'},J:{turn:.5,look:[.8,-.7],eyes:'wide'}},{fx:[['tick',0]]}),
 c('le',1.1,{C:{turn:-.7,look:[-.5,0],m:'flat'},J:{turn:.7,look:[.5,0]}}),
 c('aah',2,{C:{m:'yell',mo:1,L:[-130,90],R:[130,90],hl:'open',hr:'open',hold:null,brow:'sad',turn:0,look:[0,0]},J:{m:'yell',mo:1,L:[-120,90],R:[120,90],hl:'open',hr:'open',hold:null,brow:'sad',turn:0,look:[0,0]},cam:[490,285,1.42]},{mv:.2,fx:[['scream',0]]})]],
['circle','room1','rush',{cam:[490,370,1],C:{y:660,...CS,...run,x:t=>480-380*cos(t*2.2),dir:1,L:[-130,90],R:[130,90],hl:'open',hr:'open',mo:.5},J:{y:680,...run,x:t=>480+380*cos(t*2.2),L:[-120,90],R:[120,90],hl:'open',hr:'open',mo:.5}},[
 c('a',4.99,{},{fx:[['run',0],['run',1.7],['run',3.3]]}),
 c('bonk',1.5,{C:{x:400,walk:null,mo:0,m:'wavy',eyes:'shut',L:[-60,90],R:[150,380],lean:-.16,hr:null},J:{x:580,walk:null,mo:0,m:'wavy',eyes:'shut',L:[-150,380],R:[60,90],hl:null,lean:.16}},{mv:.12,fx:[['bonk',.05],['squeak',.3]]})]],
['d1','car','sing',{cam:[480,330,1.15],M:{x:672,y:668,s:.62,pose:'bust',eyes:'happy',brow:'up',m:'grin',turn:-.1,L:[-50,330],R:[70,330]}},[c('',3.9,{M:{mo:t=>ab(sin(t*6.2))*.8,tilt:t=>sin(t*3.1)*.12}})]],
['vac','room1','rush',{cam:[300,370,1.05],C:{x:470,y:665,...CS,turn:-.6,hold:'vac',L:[-50,420,0,1],R:[40,390,0,1]}},[
 c('sock',2.6,{C:{x:420}},{mv:2,fx:[['vac',0],['plop',1.9]]}),
 c('cur',2.9,{C:{x:380,eyes:'wide',brow:'sad',m:'yell',lean:t=>.16+sin(t*16)*.03}},{fx:[['vac',0],['creak',.6],['creak',1.5]]}),
 c('out',1.2,{C:{x:470,lean:.2,eyes:'shut',m:'wavy'}},{mv:.2,fx:[['boing',0]]})]],
['toss','room1','rush',{cam:[520,370,1],C:{x:500,...sit,...CS,eyes:'wide',m:'o',brow:'up',L:[-120,120],R:[120,120],hl:'open',hr:'open',turn:.5},J:{x:900,y:665,...N,eyes:'wide',m:'grin',turn:-.6,L:t=>[-150,160+ab(sin(t*6.5))*190],R:t=>[120,160+ab(cos(t*6.5))*190],hl:'open',hr:'open'}},[c('',4.9,{},{fx:[['toss',.3],['toss',1.26],['toss',2.2],['toss',3.2],['bump',.9],['bump',1.86],['bump',2.8],['bump',3.8]]}),c('v',1.3,{J:{L:[-60,350,0,1],R:[90,150,.1],hl:null,hr:'open',m:'smile',eyes:'happy',turn:0},C:{L:null,R:null,hl:null,hr:null}},{fx:[['squeak',.3]]})]],
['dish','kitchen1','rush',{cam:[480,370,1.08],J:{x:480,y:660,...N,nosh:1,eyes:'wide',m:'smile',pr:'duck',R:t=>[70+sin(t*12)*40,360,0,1],L:[-50,380,0,1],sq:t=>ab(sin(t*12))*.8,turn:0}},[
 c('a',4,{},{fx:[['squeak',.2],['squeak',.9],['squeak',1.6],['squeak',2.3],['squeak',3]]}),
 c('b',1.8,{J:{turn:-.7,eyes:'wide',m:'o',sq:0,L:[-170,250],hl:'open',R:[100,360,0,1]}},{fx:[['creak',.1],['creak',.8]]})]],
['d2','car','sing',{cam:[480,330,1.15],M:{x:672,y:668,s:.62,pose:'bust',eyes:'happy',brow:'up',m:'grin',turn:-.1,L:[-50,330],R:t=>[150,110+sin(t*9)*30],hr:'open'}},[c('',2.8,{M:{mo:t=>ab(sin(t*6.2))*.8,tilt:t=>sin(t*3.1)*.14}},{fx:[['honk',1.7]]})]],
['sweep','room1','rush',{cam:[490,370,1],C:{x:1020,y:665,...CS,hoop:1,hy:590,turn:-.6,eyes:'happy',m:'grin',brow:'up',L:t=>[-190,130+sin(t*9)*20],R:t=>[190,130+cos(t*9)*20],hl:'open',hr:'open'}},[c('',4.4,{C:{x:-60,walk:1}},{mv:4.4,lin:1,fx:[['hula',0],['crash',1],['crash',2.4]]})]],
['closet','room1','rush',{cam:[120,370,1],C:{x:560,y:660,...CS,turn:-.7,eyes:'shut',brow:'mad',m:'wavy',lean:-.3,L:[-210,330,0,1],R:[-130,380,0,1]},J:{x:690,y:665,...N,turn:-.7,eyes:'shut',brow:'mad',m:'wavy',lean:-.3,L:[-210,300,0,1],R:[-120,360,0,1]}},[
 c('push',4.2,{C:{x:60,walk:1},J:{x:190,walk:1},cam:[0,370,1]},{mv:4,lin:1,fx:[['steps',0],['crash',.8],['creak',1.6],['crash',3.2]]}),
 c('slam',1,{C:{x:-205,y:655,lean:0,turn:0,eyes:'wide',m:'flat',L:[-190,300],R:[190,300],hl:'open',hr:'open',brow:'up'},J:{x:30,y:665,lean:-.1,turn:-.4,eyes:'wide',m:'flat',L:[-190,300,0,0],R:[120,420],hl:'open',brow:'up'},cam:[-60,350,1.15]},{mv:.15,fx:[['slam',0]]}),
 c('hold',3.1,{C:{hop:t=>-ab(sin(t*11))*(t%1.1<.4?16:0)},J:{}},{fx:[['bump',.05],['bump',1.1],['bump',2.2]]})]],
['d3','car','sing',{cam:[480,330,1.15],M:{x:672,y:668,s:.62,pose:'bust',eyes:'open',brow:'up',m:'smile',turn:0,L:[-50,330],R:[70,330]}},[c('',2.4,{},{fx:[['ding',1.2]]})]],
['six','room1','none',{cam:[640,360,1],C:{x:600,...sit,...CS,turn:.2,m:'smile',eyes:'wide',L:[-60,440,0,1],R:[60,440,0,1]},J:{x:390,...sit,...N,turn:.2,m:'smile',eyes:'wide',L:[-50,440,0,1],R:[50,440,0,1]}},[
 c('still',2.3,{},{fx:[['tick',0]]}),
 c('door',2,{M:{x:1000,y:655,...N,m:'smile',turn:-.6},cam:[700,360,1]},{cut:1,fx:[['door',0]]}),
 l('M',"Wow. It's so clean.",.7,{M:{eyes:'wide',brow:'up',m:'grin',look:[-.6,-.4]}}),
 l('C',"We're adults.",1.2,{C:{turn:.5},M:{look:[0,0],eyes:'open'}}),
 c('crk',2,{cam:[-80,360,1.15],C:{turn:-.5,look:[-1,0]},J:{turn:-.5,look:[-1,0]}},{mv:.9,fx:[['creak',.7],['creak',1.3]]}),
 l('M',"What's in the closet?",.7,{cam:[700,360,1],M:{eyes:'side',brow:'odd',m:'flat'},C:{turn:.3,look:[0,0]},J:{turn:.3,look:[0,0]}}),
 l('J',"Nothing. Don't be proud of us in that direction.",1,{J:{brow:'sad',m:'wavy',L:[-190,230,-.2],hl:'open'},cam:[560,350,1.15]}),
 c('walk',3.3,{M:{x:-40,walk:1,turn:-.5},J:{L:[-50,440,0,1],hl:null,turn:-.6},C:{turn:-.5},cam:[60,360,1]},{mv:2.5,fx:[['steps',0]]}),
 c('hand',2,{M:{L:[-150,330,0],turn:-.6,lean:-.05},cam:[-30,350,1.15]},{fx:[['creak',.5]]}),
 c('ava',2.6,{M:{x:80,eyes:'wide',m:'yell',brow:'up',L:[-150,60],R:[150,60],hl:'open',hr:'open'},cam:[60,370,1]},{mv:.3,fx:[['boom',0],['crash',.2],['crash',.7],['crash',1.3],['squeak',2.3]]}),
 c('head',1.9,{M:{x:90,y:920,pose:'bust',eyes:'open',m:'flat',brow:'flat',hat:'slice',turn:0,L:null,R:null,hl:null,hr:null},C:{x:440,pose:'stand',turn:-.7,L:null,R:null,eyes:'wide',m:'frown',brow:'sad'},J:{x:585,pose:'stand',turn:-.7,L:null,R:null,eyes:'wide',m:'frown',brow:'sad'},cam:[235,370,1.1]},{cut:1,fx:[['splat',.5]]}),
 l('M',"You two need to act like adults.",1.8,{M:{brow:'mad',turn:.4}})]],
['night','room2','late',{cam:[490,360,1],M:{x:490,...sit,...N,eyes:'mad',brow:'mad',m:'frown',turn:0,L:[-60,450],R:[60,450]},C:{x:215,y:665,...CS,m:'frown',brow:'sad',pr:'broom',R:[110,330,0,1],turn:.5},J:{x:780,y:665,...N,m:'frown',brow:'sad',pl:'broom',L:[-110,330,0,1],turn:-.5}},[
 c('q',3.4,{},{fx:[['crick',0]]}),
 c('pick',1.8,{M:{hold:['pad',0,'#ff8552'],L:null,R:null,look:[0,.8],eyes:'open',brow:'flat',m:'flat'}},{fx:[['pop',.2]]}),
 l('M',"Move over.",.9,{M:{look:[0,0],eyes:'side',m:'smirk'}}),
 c('sit',1,{C:{x:305,...sit,pr:null,R:null,hold:'pad',m:'smirk',brow:'flat',turn:0},J:{x:680,...sit,pl:null,L:null,hold:['pad',0,'#b79be0'],m:'smile',brow:'flat',turn:0},M:{turn:0}},{fx:[['bump',.3]]})]],
['beat','room2','race2',{cam:[490,350,1.12],C:{x:305,...sit,...CS,...hot,hold:'pad',turn:.1,lean:t=>sin(t*6)*.12},J:{x:680,...sit,...hot,hold:['pad',0,'#b79be0'],turn:-.1,lean:t=>-sin(t*6)*.12},M:{x:490,...sit,...N,eyes:'side',m:'smirk',turn:.2,hold:['pad',0,'#ff8552']}},[
 c('a',4,{}),c('yawn',3.4,{M:{turn:-.4,look:[-.6,-.8],m:'o',eyes:'shut',R:[60,110,0,1],hr:'open'}},{fx:[['coin',.5],['coin',1],['coin',1.5],['coin',2]]})]],
['win','tv','race2',{cam:[480,360,1]},[c('',5.4,{},{fx:[['jingle',.8]]})]],
['last','room2','none',{cam:[490,350,1.1],C:{x:305,...sit,...CS,m:'o',eyes:'wide',hold:'pad',turn:.5},J:{x:680,...sit,...N,m:'o',eyes:'wide',hold:['pad',0,'#b79be0'],turn:-.5},M:{x:490,...sit,...N,eyes:'side',m:'smirk',turn:0,hold:['pad',0,'#ff8552']}},[
 c('w',1.3,{}),
 l('J',"How are you so good?",.6,{J:{brow:'sad'}}),
 l('M',"Who do you think taught him?",1.1,{M:{turn:.3,brow:'odd'}}),
 c('up',1.4,{C:{pose:'stand',x:270,y:665,turn:.3,hold:null,eyes:'open',m:'smirk'},cam:[440,360,1]},{fx:[['boing',0]]}),
 c('drop',2.6,{C:{hoop:null,m:'o',eyes:'wide',look:[0,1],turn:0},M:{turn:-.6,eyes:'wide',look:[-.4,.9],m:'flat'},J:{turn:-.6,eyes:'wide',look:[-.5,.9],m:'flat'}},{fx:[['clink',.45]]}),
 l('C',"What's happening?",.9,{C:{...PEACE,look:[0,0],eyes:'open'},M:{turn:0,look:[0,0],eyes:'open'},J:{turn:0,look:[0,0],eyes:'open'},cam:[400,330,1.45]}),
 c('sq',1.4,{},{fx:[['squeak',.05]]})]],
['end','end','end',{cam:[480,360,1]},[c('the',2.8,{},{fx:[['slam',0]]}),c('cr',13.5,{},{fx:[['jump',4],['jump',5.5],['coin',6],['jump',7]]})]]];

let t=0;const lines=[],fx=[],out=[];const num=v=>typeof v==='number';
for(const[id,bg,mood,init,cues]of scenes){const a=t,cs=[];let st=init;const B={};
 for(const q of cues){let d=q.d;if(q.line){const[w,x]=q.line,v=V[w+'|'+x]||{dur:.35+x.length*.062};lines.push({t:t+.12,w,x,dur:v.dur});d=.12+v.dur+q.gap+.37}
  const ns={};for(const k of new Set([...Object.keys(st),...Object.keys(q.ch)]))ns[k]=k==='cam'?(q.ch.cam||st.cam):{...(st[k]||{}),...(q.ch[k]||{})};
  // everyone looks at whoever talks, unless the script says where to look
  if(q.line){const sp=ns[q.line[0]];for(const k in ns)if(k!=='cam'&&k!==q.line[0]&&!(q.ch[k]&&'turn'in q.ch[k])&&num(ns[k].x)&&num(sp.x))ns[k].turn=ns[k].x<sp.x?.6:-.6}
  for(const k in ns)if(k!=='cam')for(const p in ns[k])if(ns[k][p]===null)delete ns[k][p];
  for(const[n,o]of q.fx||[])fx.push({n,t:t+o});cs.push({id:q.id||'',t,e:t+d,line:q.line,st:ns,prev:q.cut?ns:st,mv:q.mv||.3,lin:q.lin,rev:q.rev});if(q.id)B[q.id]={a:t,b:t+d};st=ns;t+=d}
 out.push({id,bg,mood,a,b:t,cues:cs,B})}
module.exports={SC:out,lines,fx,LEN:t,V};
if(require.main===module)console.log(JSON.stringify({len:t,lines,fx,scenes:out.map(({id,mood,a,b,B})=>({id,mood,a,b,B}))}));
