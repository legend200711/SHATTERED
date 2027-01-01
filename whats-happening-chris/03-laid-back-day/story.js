// "Laid-Back Day", episode 3. The story is the owner's and the script is approved: change or add no spoken words without asking.
// C Chris, M Maria, J John, W the toy store worker, G the mall guard, S1 to S4 people at the mall.
const fs=require('fs'),VF=__dirname+'/voice.json',V=fs.existsSync(VF)?JSON.parse(fs.readFileSync(VF)):{};
const c=(id,d,ch={},o={})=>({id,d,ch,...o}),l=(w,x,gap,ch={},o={})=>({line:[w,x],gap,ch,...o});
const sin=Math.sin,cos=Math.cos,ab=Math.abs,fl=Math.floor,mn=Math.min,mx=Math.max;
const N={eyes:'open',brow:'flat',m:'flat'},CS={eyes:'open',brow:'flat',m:'smirk'},JOY={eyes:'happy',m:'grin',brow:'up'};
const PEACE={L:[-176,120,-.12],hl:'peace',m:'smirk',tilt:-.07},REST={L:null,R:null,hl:null,hr:null,pl:null,pr:null,tilt:0,lean:0,hop:0};
const WOW={eyes:'wide',brow:'up',m:'o'},UH={eyes:'wide',brow:'sad',m:'wavy'};
const sp=p=>t=>{const q=(t*.55+p)%1,k=q<.35?q/.35:q<.55?1:q<.85?1-(q-.55)/.3:0;return[96-66*k,440-300*k,-.5-k*.5,1]};
const CC={x:330,y:660,s:.6,...CS,nosh:1,L:[-130,430]},MM={x:640,y:660,s:.58,...N,nosh:1,L:[-110,440]};
const slide=(a,f,p)=>({lean:t=>sin(t*f+p)*.2,L:t=>[-185,190+sin(t*f*1.7+p)*80,-.2],R:t=>[185,190-sin(t*f*1.7+p)*80,.2],hl:'open',hr:'open',eyes:'wide',brow:'up',m:'o'});
// the floor piano: [second, who, key 0 to 11]
const PIANO=[];{const st=.3;[[0,'M',7],[1,'M',9],[2,'M',11],[3,'C',2],[4,'M',9],[5,'M',7],[6,'C',4],[7,'C',1],[8,'M',8],[9,'M',10],[10,'M',8],[11,'C',3],[12,'M',6],[13,'M',8],[14,'C',0],[16,'M',7],[17,'M',9],[18,'M',11],[19,'C',2],[20,'M',9],[21,'M',11],[22,'C',5],[23,'C',3],[24,'M',10],[25,'M',8],[26,'C',4],[27,'M',6],[28,'M',7],[28,'C',0]].forEach(([i,w,k])=>PIANO.push([.5+i*st,w,k]))}
const KEY=[60,62,64,65,67,69,71,72,74,76,77,79];
const kx=k=>150+k*60;
const jump=(w,home)=>({x:t=>{const n=PIANO.filter(p=>p[1]===w);let a=[-.4,w,home],b=n[0];for(const p of n)if(p[0]<=t)a=p;b=n.find(p=>p[0]>t)||a;const q=b===a?1:mn(1,mx(0,(t-mx(a[0],b[0]-.3))/(b[0]-mx(a[0],b[0]-.3))));return kx(a[2])+(kx(b[2])-kx(a[2]))*q},hop:t=>{const n=PIANO.filter(p=>p[1]===w);const b=n.find(p=>p[0]>t);if(!b)return 0;const q=1-(b[0]-t)/.3;return q>0?-sin(q*3.14)*110:0}});
const scenes=[
['morn','morning','morning',{cam:[480,350,1.12]},[c('',3.6,{cam:[480,360,1]},{mv:3.6,fx:[['bird',.2],['bird',1.7]]})]],
['kit','kitchen','morning',{cam:[485,370,1.05],C:{...CC,R:sp(0),pr:['spoon',.2],turn:.1},M:{...MM,R:sp(.5),pr:['spoon',.2],turn:-.1},J:{x:900,y:0}},[
 c('munch',5,{},{fx:[['crunch',.5],['crunch',1.4],['crunch',2.3],['crunch',3.2]]}),
 c('egg',3.4,{C:{R:[20,330,0,1],pr:null,turn:0,eyes:'open',look:[.2,.8],m:'smile'}},{fx:[['plop',1.35],['plop',1.75]],mv:.5}),
 c('mix',2.4,{C:{R:sp(0),pr:['spoon',.2],look:[0,0],m:'smirk',eyes:'happy'},M:{R:[96,440,0,1],turn:-.6,eyes:'wide',brow:'odd'}},{fx:[['crunch',1]]}),
 l('M',"Did you just put eggs in your cereal?",.5,{M:{eyes:'open',pr:null},C:{R:[96,440,0,1],pr:null,eyes:'open'},cam:[500,350,1.16]}),
 l('C',"It saves a plate.",.9,{C:{m:'smirk'}}),
 l('M',"I have the day off. I want a laid-back day.",.5,{M:{brow:'up',m:'smile',R:[150,250,.1],hr:'open'}}),
 l('C',"I'm very good at laid back.",.9,{C:{lean:-.12,L:[-150,120,-.2],hl:'open',m:'grin'},M:{R:[96,440,0,1],hr:null,brow:'odd',eyes:'side'}}),
 c('ring',2.1,{C:{lean:0,L:[-130,430],hl:null,eyes:'side',look:[.5,.7],m:'flat'},M:{turn:-.5},cam:[485,370,1.05]},{fx:[['ring',.1],['ring',1.1]]}),
 l('C',"What's happening?",.5,{cam:[598,350,1.12],C:{...PEACE,R:[128,110,-.15],pr:'phone',look:[0,0],eyes:'open',turn:.2}}),
 l('J',"You want to hang out today?",.5,{J:{m:'grin',brow:'up',eyes:'open'}}),
 l('C',"Not today. Me and my sister are hanging out today.",.6,{C:{L:null,hl:null,tilt:0},M:{m:'smile',eyes:'open',brow:'up'}}),
 l('J',"That's nice. I'm happy for you.",.8,{J:{eyes:'happy'}}),
 l('C',"You're outside, aren't you?",1.2,{C:{eyes:'side',look:[.4,0]},J:{eyes:'wide',m:'o'}}),
 l('J',"...No.",.9,{J:{eyes:'side',look:[-.6,0],m:'wavy',brow:'sad'}}),
 c('win',3.3,{cam:[485,330,1.25],C:{R:[96,440,0,1],pr:null,turn:.5,eyes:'open',look:[.4,-.3]},M:{turn:-.5,eyes:'side',look:[-.3,-.3],m:'flat'}},{fx:[['boing',.3],['squeak',1.5]]}),
 c('shut',2.8,{M:{L:[-150,90,0,1],eyes:'side',brow:'flat'},C:{eyes:'open'}},{fx:[['whoosh',.5]]})]],
['title','title','title',{cam:[480,360,1]},[c('a',2.1,{},{fx:[['whoosh',0],['whoosh',.7],['whoosh',1.4]]}),c('logo',3.4,{},{fx:[['slam',0],['squeak',1.7]]}),c('ep',3,{},{fx:[['pop',0]]})]],
['car','car','drive',{cam:[480,360,1],M:{x:672,y:668,pose:'bust',s:.6,...N,m:'smile',L:[-50,330],R:[70,330]},C:{x:290,y:690,pose:'bust',s:.62,...CS,L:[-60,420],R:[60,420]}},[
 c('sing',6.5,{M:{mo:t=>.15+.5*ab(sin(t*5)),eyes:'happy',lean:t=>sin(t*3.2)*.06},C:{lean:t=>sin(t*3.2)*.09,eyes:'happy',m:'grin'}},{}),
 l('M',"One rule. We walk. We look. We don't touch.",.6,{M:{mo:0,eyes:'open',brow:'flat',lean:0,turn:-.4,R:[110,170,.1],hr:'point'},C:{lean:0,eyes:'open',m:'smirk'},cam:[480,330,1.12]}),
 l('C',"What if it says \"try me\"?",.6,{C:{brow:'up',R:[150,250,.1],hr:'open'},M:{R:[70,330],hr:null}}),
 l('M',"Chris.",.7,{M:{brow:'mad',eyes:'side',m:'frown'}}),
 l('C',"Walk. Look. Got it.",.9,{C:{R:null,hr:null,brow:'flat',m:'grin'}})]],
['arrive','mallext','drive',{cam:[480,370,1.06]},[c('',4.6,{cam:[480,350,1]},{mv:4.4,fx:[['car',0],['honk',1.3],['stop',2.6]]})]],
['walk','hall','muzak',{cam:[120,360,1],C:{x:-30,y:668,...CS,walk:1,turn:.5,R:[90,300,0,1],pr:'smooth',L:[-150,430]},M:{x:-230,y:662,...N,m:'smile',walk:1,turn:.5,R:[90,300,0,1],pr:['smooth',0,'#ffc93c'],L:[-130,430]},S1:{x:900,y:640,...JOY,walk:1,turn:-.5,s:.55},S2:{x:1500,y:644,...N,walk:1,turn:-.5,s:.57}},[
 c('a',7.5,{C:{x:760},M:{x:560},S1:{x:-500},S2:{x:-150},cam:[620,360,1]},{mv:7.4,lin:1,fx:[['steps',0],['steps',2.6],['steps',5]]}),
 c('slurp',2.6,{C:{R:[30,190,0,1],eyes:'shut',m:'o',turn:.2,walk:null},M:{R:[30,190,0,1],eyes:'shut',m:'o',turn:.2,walk:null},S1:{x:-900},S2:{x:-900},cam:[670,320,1.3]},{fx:[['slurp',.5]]})]],
['booth','booth','muzak',{cam:[480,360,1],C:{x:345,y:800,s:.72,...CS,pose:'bust'},M:{x:620,y:800,s:.7,...N,m:'smile',pose:'bust'}},[
 c('p1',1.9,{C:{...PEACE},M:{...JOY}},{fx:[['beep',.1],['beep',.6],['snap',1.2]]}),
 c('p2',1.9,{C:{L:null,hl:null,tilt:0,R:[235,-50,.1,1],hr:'peace',m:'grin'},M:{eyes:'happy',m:'smile'}},{fx:[['beep',.1],['beep',.6],['snap',1.2]]}),
 c('p3',1.9,{C:{R:[120,80,0],hr:'open',...WOW,turn:.5,lean:.08},M:{...WOW,turn:-.5,L:[-120,80,0],hl:'open',lean:-.08}},{fx:[['beep',.1],['beep',.6],['snap',1.2]]}),
 c('p4',1.9,{C:{R:null,hr:null,eyes:'shut',m:'wavy',brow:'flat',turn:0,lean:0},M:{L:[-150,250,0],hl:'open',eyes:'side',brow:'odd',m:'flat',lean:0,turn:-.5}},{fx:[['beep',.1],['beep',.6],['snap',1.2]]}),
 c('strip',4,{C:{x:-400},M:{x:1400}},{mv:.01,fx:[['whoosh',0],['ding',.3]]})]],
['chairs','hall','muzak',{cam:[-210,370,1.1],C:{x:-330,y:660,pose:'sit',...CS,eyes:'shut',m:'smile'},M:{x:-90,y:660,pose:'sit',...N,eyes:'shut',m:'smile'}},[
 c('on',1.6,{},{fx:[['beep',.6]]}),c('bzz',5.2,{C:{x:t=>-330+sin(t*71)*3.5,tilt:t=>sin(t*57)*.03,mo:t=>.2+.12*sin(t*40),L:t=>[-120,420+sin(t*66)*5],R:t=>[120,420+cos(t*66)*5]},M:{x:t=>-90+sin(t*67)*3,tilt:t=>sin(t*61)*.03,mo:t=>.15+.1*sin(t*38)}},{fx:[['buzz',0],['buzz',2.5]]})]],
['hats','hatshop','muzak',{cam:[480,360,1],C:{x:330,y:665,...CS,hat:'cow',R:[165,120,.1],hr:'open'},M:{x:650,y:660,...N,m:'smile',hat:'sun',L:[-165,120,-.1],hl:'open'}},[
 c('h1',2.3,{},{fx:[['pop',.1],['shine',.3]]}),
 c('h2',2.3,{C:{hat:'tiny',R:null,hr:null,m:'flat',brow:'up'},M:{hat:'fruit',L:[-150,80,0],R:[150,80,0],hr:'open',...JOY}},{fx:[['pop',.05],['squeak',.5]]}),
 c('h3',2.3,{C:{hat:'duck',...JOY,L:[-170,150],R:[170,150],hl:'open',hr:'open'},M:{hat:'cow',L:null,R:null,...N,brow:'odd',turn:-.5}},{fx:[['pop',.05],['squeak',.3],['squeak',1.1]]}),
 c('h4',3.6,{C:{hat:'stack',eyes:'side',look:[0,-1],m:'wavy',brow:'flat',L:[-180,230],R:[180,230],tilt:t=>sin(t*3.2)*.04},M:{hat:null,R:null,L:[-120,80,0],hl:'open',eyes:'open',brow:'up',m:'o',turn:-.6}},{fx:[['pop',.05],['pop',.2],['pop',.35],['creak',1],['creak',2.2]]})]],
['escal','atrium','muzak',{cam:[480,360,1],C:{x:0,y:0,s:.4},M:{x:0,y:0,s:.4}},[
 c('a',6.2,{},{fx:[['hum',0],['steps',1],['steps',3.5]]}),
 l('M',"See? This is nice.",.6,{}),
 l('C',"So laid back.",1.2,{}),
 c('b',3.2,{},{fx:[['steps',0]]})]],
['front','hall','muzak',{cam:[640,360,1],C:{x:330,y:665,...CS,walk:1,turn:.5},M:{x:160,y:660,...N,m:'smile',walk:1,turn:.5}},[
 c('w',2.6,{C:{x:690},M:{x:500}},{mv:2.6,lin:1,fx:[['steps',0]]}),
 c('shine',2.8,{C:{walk:null,turn:0,eyes:'wide',brow:'up',m:'o',look:[0,-.8]},M:{walk:null,turn:.5,x:470},cam:[700,330,1.1]},{fx:[['stop',0],['shine',.3],['shine',1.2]]}),
 l('M',"No.",.5,{M:{brow:'mad',eyes:'open',m:'frown',R:[150,230,.1],hr:'point'}}),
 l('C',"I'm only looking.",.6,{C:{turn:.2,R:[150,260,.2],hr:'open',L:[-150,300],m:'grin',look:[.3,-.6]}}),
 l('M',"You're looking with your hands.",.9,{C:{R:[200,210,.3],L:[-90,210,0,1],hl:'open'},M:{eyes:'side',brow:'flat'}})]],
['try','toys2','tryme',{cam:[480,360,1.05],C:{x:400,y:665,...CS,turn:.5},M:{x:160,y:660,...N,turn:.5}},[
 c('see',2,{C:{look:[.4,-.2],eyes:'wide',brow:'up'}},{fx:[['shine',.2]]}),
 c('one',3.4,{C:{x:500,R:[165,190,.5,1],hr:'point',look:[.6,-.1],m:'grin'}},{fx:[['beep',.55],['sing1',.7]]}),
 c('guilt',1.7,{C:{R:null,hr:null,turn:-.5,eyes:'side',look:[-1,0],m:'smile'},M:{brow:'mad',eyes:'side'}}),
 c('two',2,{C:{turn:.5,R:[165,110,.4,1],hr:'point',look:[.6,-.3]}},{fx:[['beep',.5],['sing2',.6]]}),
 c('all',5.6,{C:{x:620,R:t=>[165,160+sin(t*13)*110,.4,1],L:t=>[-165,200+cos(t*12)*110,-.4],hl:'point',turn:0,...JOY},M:{...WOW,L:[-120,60,0],R:[120,60,0],hl:'open',hr:'open'},cam:[480,360,1]},{fx:[['sing1',.1],['sing2',.4],['sing3',.9],['sing1',1.6],['sing2',2.2],['sing3',2.6],['sing1',3.2],['sing2',3.6],['sing3',4]]}),
 l('M',"Turn them off!",.4,{M:{m:'yell',brow:'mad'},C:{...REST,...UH,turn:-.5},cam:[420,340,1.15]},{fx:[['sing3',0],['sing2',.8]]}),
 l('C',"They don't have an off!",.9,{C:{L:[-170,160],R:[170,160],hl:'open',hr:'open'}},{fx:[['sing1',0],['sing3',.9]]}),
 c('quiet',2.2,{C:{...REST,...CS,turn:0},M:{...REST,...N,turn:.3}},{fx:[['zap',.2]]})]],
['foam','toys2','sneak',{cam:[480,360,1.05],C:{x:660,y:665,...CS,turn:-.5},M:{x:300,y:660,...N,turn:.3}},[
 c('pick',2.4,{M:{R:[150,330,.5],pr:['sword',.5,'#e0589a'],look:[.3,.5]}},{fx:[['pop',.3]]}),
 c('too',2,{C:{L:[-150,330,-.5],pl:['sword',-.5,'#37c2b1'],brow:'up',m:'grin'}},{fx:[['pop',.3]]}),
 c('lr',2.8,{M:{turn:t=>sin(t*2.6)*-1,eyes:'side',look:t=>[sin(t*2.6)*-1,0]}},{fx:[['tick2',0]]}),
 l('M',"One minute. That's all.",.7,{M:{turn:.6,brow:'mad',eyes:'open',m:'smirk',look:[0,0]},cam:[440,330,1.25]})]],
['sword','toys2','play',{cam:[480,360,1.08],M:{x:270,y:660,eyes:'wide',brow:'mad',m:'grin',turn:.8,pr:['sword',.2,'#e0589a'],R:t=>[150+sin(t*7)*40,180+cos(t*7)*70,.9+sin(t*7)*.7,1],L:[-150,330]},C:{x:690,y:660,eyes:'wide',brow:'mad',m:'grin',turn:-.8,pl:['sword',-.2,'#37c2b1'],L:t=>[-150+sin(t*7)*40,190-cos(t*7)*70,-.9+sin(t*7)*.7,1],R:[170,330]}},[
 c('f',9,{M:{walk:1,x:t=>290+t*22,dir:1},C:{walk:1,x:t=>650+t*22,dir:1}},{fx:[['bonk',.45],['bonk',1.35],['bonk',2.25],['bonk',3.1],['bonk',4],['bonk',4.9],['bonk',5.8],['bonk',6.7],['bonk',7.6],['bonk',8.5]]}),
 c('win',2.9,{C:{walk:null,x:790,pose:'sit',y:690,L:[-150,90],R:[150,90],hl:'open',hr:'open',pl:null,eyes:'shut',m:'wavy'},M:{walk:null,x:470,R:[150,40,.1],L:[-130,350],...JOY},cam:[600,350,1.15]},{mv:.3,fx:[['bonk',0],['flump',.25],['shine',.9]]})]],
['cars','toys2','play',{cam:[480,360,1]},[c('r',6,{},{fx:[['trike',.1],['honk',.9],['trike',3.1],['honk',4]]}),c('end',3,{},{fx:[['flump',.7],['squeak',1.4]]})]],
['puppet','toys2','play',{cam:[480,360,1.08],C:{x:0,y:0},M:{x:0,y:0}},[c('a',5.6,{},{fx:[['squeak',.5],['squeak',1.3],['bonk',2.1],['bonk',2.7],['bonk',3.3],['squeak',4]]}),c('up',2.6,{},{fx:[['pop',.1],['pop',.3]]})]],
['blocks','toys2','play',{cam:[480,360,1],C:{x:200,y:665,...CS,turn:.5,R:t=>[170,330-mn(1,t/5)*330,.2]},M:{x:770,y:660,...N,m:'smile',turn:-.5,L:t=>[-170,300-mn(1,t/5)*300,-.2]}},[
 c('up',5.4,{},{fx:[0,1,2,3,4,5,6,7,8].map(i=>['bonk2',.15+i*.55])}),
 c('top',3.4,{C:{R:[120,-60,0],hr:'open',eyes:'wide',m:'o',hop:-30,brow:'up'},M:{...WOW,L:null}},{fx:[['creak',.3],['bonk2',1.5],['shine',1.8]]}),
 c('fall',3.6,{C:{R:null,hr:null,hop:0,...JOY},M:{...JOY}},{fx:[['creak',0],['crash',1.1],['bink',2.2]]})]],
['tea','toys2','tea',{cam:[480,380,1.1],C:{x:250,y:690,pose:'sit',...CS,turn:.5,hat:'crown',R:[60,300,0,1],pr:['tcup',0,1]},M:{x:715,y:688,pose:'sit',...N,m:'smile',turn:-.5,hat:'crown',L:[-60,300,0,1],pl:['tcup',0,1]}},[
 c('a',3,{}),
 c('sip',3.2,{C:{R:[30,170,0,1],eyes:'shut',m:'o'},M:{L:[-30,170,0,1],eyes:'shut',m:'o'}},{mv:.8,fx:[['slurp',.7]]}),
 c('fall',3.4,{C:{R:[60,300,0,1],eyes:'wide',m:'flat',look:[.6,.5]},M:{L:[-60,300,0,1],eyes:'wide',m:'flat',look:[-.6,.5]}},{fx:[['creak',.5],['flump',1.3]]}),
 c('nod',2,{C:{tilt:t=>sin(t*6)*.05,eyes:'shut'},M:{eyes:'shut',tilt:t=>sin(t*6+1)*.05}},{fx:[['clink',.3]]})]],
['piano','toys2','none',{cam:[480,380,1.04],C:{y:668,s:.52,...JOY,L:[-170,180],R:[170,180],hl:'open',hr:'open'},M:{y:668,s:.5,...JOY,L:[-170,180],R:[170,180],hl:'open',hr:'open'}},[
 c('p',9.9,{C:jump('C',2),M:jump('M',8)},{fx:PIANO.map(([t,,k])=>['n'+KEY[k],t])}),
 c('flop',2.6,{C:{x:410,pose:'sit',y:690,hop:0,...WOW},M:{x:kx(9),hop:0,...WOW}},{mv:.35,fx:[['cluster',.3]]})]],
['hula','toys2','play',{cam:[480,360,1.1],C:{x:530,y:665,...CS,...JOY,hoop:1,L:[-190,150],R:[190,150],hl:'open',hr:'open',lean:t=>sin(t*9)*.1},M:{x:220,y:660,...JOY,turn:.5,L:t=>[-60+20*sin(t*12),300,0,1],R:t=>[60-20*sin(t*12),300,0,1],hl:'open',hr:'open'}},[
 c('spin',3.9,{},{fx:[['hula',0]]}),
 c('stop',1.7,{C:{hoop:3,lean:0,...N,L:[-150,360],R:[150,360],hl:null,hr:null,look:[0,.8]},M:{...REST,...N,turn:.5}},{fx:[['creak',.1]]}),
 c('tug',2.8,{C:{hy:t=>400-ab(sin(t*6.6))*46,hop:t=>-ab(sin(t*6.6))*20,eyes:'shut',m:'wavy',brow:'mad',L:t=>[-150,390-ab(sin(t*6.6))*46,0,1],R:t=>[150,390-ab(sin(t*6.6))*46,0,1]}},{fx:[['creak',.1],['creak',1],['creak',1.9]]}),
 l('C',"Not again.",1,{C:{...REST,hy:400,...CS,m:'flat'},cam:[500,310,1.4]})]],
['worker','toys2','none',{cam:[520,360,1],C:{x:420,y:665,...CS,hoop:3,turn:.3,pr:['sword',.4,'#37c2b1'],R:[170,330]},M:{x:190,y:660,...N,hat:'crown',turn:.3,pr:'bear',R:[120,330,0,1]},W:{x:800,y:655,...N,turn:-.5,L:[-60,380,0,1],R:[60,380,0,1]}},[
 c('there',2.6,{C:{turn:.7,eyes:'wide'},M:{turn:.7,eyes:'wide'},W:{eyes:'side'}},{fx:[['dun',.1]]}),
 l('W',"Excuse me. Those are for ages three to seven.",.7,{W:{eyes:'open',brow:'odd',L:[-150,250,0],hl:'point'}}),
 l('C',"How long do we have?",.9,{C:{brow:'up',m:'smile',eyes:'open'}}),
 l('W',"You're about thirty years late.",1.1,{W:{L:[-60,380,0,1],hl:null,brow:'flat',eyes:'side'},cam:[640,340,1.15]}),
 c('back',2.6,{C:{R:[170,380],pr:null,eyes:'side',m:'smirk'},M:{R:null,pr:null,hat:null,eyes:'side'},W:{L:[-130,330],R:[130,330],pl:'bear',pr:['sword',.4,'#37c2b1']},cam:[520,360,1]},{fx:[['pop',.1],['pop',.6],['squeak',1.3]]})]],
['sport','sport','court',{cam:[520,360,1],M:{x:60,y:660,...N,walk:1,turn:.5},C:{x:-120,y:665,...CS,hoop:3,walk:1,turn:.5}},[
 c('in',2.8,{M:{x:430},C:{x:230}},{mv:2.6,lin:1,fx:[['steps',0]]}),
 c('ball',1.8,{M:{walk:null,R:[120,300,0,1],pr:'bball',turn:.2},C:{walk:null,turn:.6}},{fx:[['pop',.2]]}),
 c('s1',3,{M:{turn:-.5,eyes:'shut',m:'smirk',R:t=>t<.5?[120,300-t*60,0,1]:[140,60,.3],pr:t=>t<.55?'bball':'',hr:t=>t<.55?'':'open'},C:{eyes:'wide',brow:'up',look:[.6,-.5]}},{fx:[['whoosh',.5],['swish',1.5],['dribble',2]]}),
 l('C',"Lucky.",.6,{C:{...CS,turn:.5,look:[0,0]},M:{R:null,pr:null,hr:null,eyes:'open',turn:-.5}}),
 c('s2',2.6,{M:{turn:-.5,eyes:'side',R:t=>t<.3?[120,280,0,1]:[140,60,.3],pr:t=>t<.35?'bball':'',hr:t=>t<.35?'':'open'},C:{eyes:'wide',brow:'up',m:'o'}},{fx:[['whoosh',.3],['swish',1.3],['dribble',1.8]]}),
 c('s3',3,{M:{turn:0,eyes:'shut',m:'o',L:[-10,130,0,1],hl:'open',R:t=>t<.5?[120,280,0,1]:[140,60,.3],pr:t=>t<.55?'bball':'',hr:t=>t<.55?'':'open'},C:{m:'flat'}},{fx:[['whoosh',.5],['swish',1.5],['dribble',2]]}),
 c('spin',3.4,{M:{L:null,hl:null,R:[140,70,0],pr:'',hr:'point',...CS,turn:-.4},C:{...N,eyes:'side',turn:.5}},{fx:[['whir',0]]}),
 l('M',"Who do you think taught you?",.9,{M:{brow:'odd',eyes:'open'}}),
 c('dr',3.6,{C:{turn:.2,brow:'mad',eyes:'open',R:t=>[130,350+ab(sin(t*6))*50,0,1],hr:'open',look:[.3,.6]},M:{R:null,pr:null,hr:null}},{fx:[['dribble',0],['bonk',2.6]]})]],
['far','sport','court',{cam:[300,360,1],C:{x:330,y:665,...CS,hoop:3,R:[120,330,0,1],pr:'bball',turn:.4,brow:'mad'},M:{x:620,y:660,...N,turn:-.6}},[
 l('C',"Watch this. From way out here.",.3,{C:{turn:.6}}),
 c('bk',3.4,{C:{x:-430,walk:1},M:{x:400},cam:[0,360,.9]},{mv:3.3,lin:1,rev:1,fx:[['steps',0],['rev',.3]]}),
 l('M',"Chris, that's outside the store.",.5,{M:{brow:'sad',eyes:'wide',L:[-170,160],hl:'open'},C:{walk:null}}),
 l('C',"That's why it's going to be amazing.",.8,{C:{m:'grin',brow:'up'},cam:[-360,330,1.25]})]],
['throw','sport','slow',{cam:[-360,330,1.15],C:{x:-430,y:665,...CS,hoop:3,turn:.6},M:{x:400,y:660,...N,turn:-.6}},[
 c('up',2.6,{C:{L:[-84,-150,.3],R:[84,-150,-.3],hl:'open',hr:'open',eyes:'shut',brow:'mad',m:'wavy',lean:-.1}},{mv:1.8,fx:[['slowin',0]]}),
 c('fly',4.6,{C:{lean:.14,L:[-90,-20],R:[120,-10],m:'o',eyes:'wide',brow:'up'},M:{...WOW,turn:0,look:[0,-1]},cam:[620,300,1.1]},{mv:4.2,fx:[['slowfly',0]]}),
 c('miss',3.6,{C:{...UH,L:null,R:null,hl:null,hr:null,lean:0},M:{turn:-.7,look:[-.5,0]},cam:[0,360,.9]},{mv:1.3,fx:[['bounce',0],['bounce',.8],['bounce',1.5],['bounce',2.2],['bounce',2.9]]}),
 c('uh',1.6,{C:{turn:-.7,look:[-1,0]},M:{}},{fx:[['dun',.1]]})]],
['bdown','atrium','chase',{cam:[480,360,1]},[c('',5.2,{},{fx:[['boing',.4],['boing',.95],['boing',1.5],['boing',2.05],['boing',2.6],['boing',3.15],['boing',3.7],['bounce',4.5]]})]],
['bman','hall','chase',{cam:[1260,360,1.05],S3:{x:1040,y:655,...N,turn:.3,s:.56},S1:{x:1640,y:655,...JOY,turn:-.4,s:.56}},[c('',4.6,{S3:{...WOW},S1:{...WOW}},{fx:[['bounce',.5],['bonk',1.1],['whir',1.2],['bounce',2.4],['bounce',3.1]]})]],
['bfood','food','chase',{cam:[300,370,1],S2:{x:330,y:640,pose:'sit',...N,s:.54,turn:.3},S1:{x:60,y:640,pose:'sit',...JOY,s:.54,turn:.4},S3:{x:860,y:640,pose:'sit',...JOY,s:.54,turn:-.3},S4:{x:1120,y:640,pose:'sit',...N,s:.54,turn:-.3}},[
 c('a',5,{S1:{...WOW},S2:{...WOW},cam:[640,370,1]},{mv:4.4,fx:[['bounce',.6],['bounce',1.4],['splat',2.5],['bounce',2.2],['bounce',3],['slurp',3.8]]}),
 c('sp',2.6,{S2:{...N,eyes:'side',m:'flat'},S1:{eyes:'side',m:'smile'},cam:[330,330,1.3]},{fx:[['plop',.3],['slurp',1.3]]})]],
['bgum','plaza','chase',{cam:[300,360,1]},[
 c('a',2.3,{cam:[480,350,1]},{mv:2,fx:[['bounce',.3],['bounce',1]]}),
 c('hit',.9,{},{fx:[['bonk',.05],['clink',.1]]}),
 c('hush',3.2,{cam:[480,260,1.7]},{mv:1.2,fx:[['crack',.9],['crack',1.8],['crack',2.5]]}),
 c('burst',4.2,{cam:[480,370,1]},{mv:.3,fx:[['crash',0],['gums',.2],['crash',.5],['gums',1.8]]})]],
['waltz','plaza','waltz',{cam:[480,370,1.02],S1:{x:300,y:650,s:.52,...slide(0,1.5,0)},S2:{x:700,y:655,s:.54,...slide(0,1.4,2)},S3:{x:900,y:690,s:.55,...slide(0,1.6,4)},M:{x:520,y:700,...slide(0,1.5,1)},C:{x:150,y:705,hoop:3,...slide(0,1.3,3)},S4:{x:40,y:650,s:.5,...slide(0,1.2,5)}},[
 c('a',17,{S1:{x:t=>t*128-70},S2:{x:t=>1010-t*98},S3:{x:t=>1900-t*140,lean:.3},M:{x:t=>1250-t*76},C:{x:t=>-330+t*76},S4:{x:t=>-1100+t*125}},{fx:[['slide',1],['slide',5.5],['slide',9.5],['slide',13.5]]}),
 l('C',"What's happening?",.5,{C:{x:640,...REST,...UH,turn:-.4},M:{x:330,...REST,...N,turn:.4,brow:'sad'},S1:{x:3000},S2:{x:3000},S3:{x:3000},S4:{x:3000},cam:[490,350,1.15]},{cut:1}),
 l('M',"You! You're what's happening!",1,{M:{brow:'mad',eyes:'wide',R:[175,230,.1],hr:'point',m:'yell'},C:{eyes:'side',m:'wavy'}})]],
['duck','fancy','tense',{cam:[200,370,1]},[
 c('roll',4.2,{cam:[560,360,1]},{mv:3.8,fx:[['roll',0],['ding',.2]]}),
 c('tap',1.2,{cam:[660,360,1.1]},{fx:[['clink',.1]]}),
 c('wob',4.6,{cam:[680,330,1.45]},{mv:2.5,fx:[['wob',.1],['wob',2.2]]})]],
['dive','fancy','slow',{cam:[-250,360,1],M:{x:-420,y:680,...WOW,turn:.5},C:{x:-640,y:690,...UH,hoop:3,turn:.5}},[
 c('see',1.5,{},{fx:[['dun',0]]}),
 c('go',5.4,{M:{x:600,lean:.62,L:[-90,60,0],R:[150,20,.5],hl:'open',hr:'open',eyes:'wide',brow:'mad',m:'yell'},cam:[560,370,1.05]},{mv:5.2,fx:[['slowin',0],['slide',1],['slowfly',2.4]]}),
 c('got',2.4,{M:{x:690,lean:0,hold:'cduck',pose:'sit',y:700,L:[-76,330,0,1],R:[76,330,0,1],hl:'open',hr:'open',eyes:'shut',brow:'sad',m:'wavy'},cam:[680,390,1.25]},{mv:.3,fx:[['flump',.05],['clink',.3]]})]],
['clap','fancy','happy',{cam:[620,370,1],M:{x:690,y:668,hold:'cduck',...JOY,L:[-76,300,0,1],R:[76,300,0,1]},S1:{x:180,y:650,s:.54,...JOY,turn:.5},S2:{x:390,y:655,s:.55,...JOY,turn:.5},S3:{x:970,y:652,s:.55,...JOY,turn:-.5}},[
 c('a',3.8,{S1:{L:t=>[-50+25*sin(t*17),260,0,1],R:t=>[50-25*sin(t*17),260,0,1],hl:'open',hr:'open'},S2:{L:t=>[-50+25*sin(t*18+1),260,0,1],R:t=>[50-25*sin(t*18+1),260,0,1],hl:'open',hr:'open'},S3:{L:t=>[-50+25*sin(t*16+2),260,0,1],R:t=>[50-25*sin(t*16+2),260,0,1],hl:'open',hr:'open'}},{fx:[['claps',0]]}),
 l('M',"I got it. Nobody move.",.7,{M:{eyes:'open',brow:'flat',m:'smile'},S1:{L:null,R:null},S2:{L:null,R:null},S3:{L:null,R:null},cam:[690,340,1.25]}),
 c('run',1.5,{C:{x:470,y:675,walk:1,...JOY,hoop:3,turn:.5,L:[-180,170],R:[190,170],hl:'open',hr:'open'},M:{...WOW},S2:{x:-300},S1:{x:-400},cam:[620,360,1.1]},{mv:1.1,fx:[['run',0]]}),
 c('bump',.9,{C:{walk:null,x:520},M:{x:725}},{mv:.15,fx:[['bonk',0]]})]],
['drop','fancy','slow',{cam:[660,370,1.1],C:{x:500,y:675,...WOW,hoop:3,turn:.5,L:[-180,170],R:[190,170],hl:'open',hr:'open'},M:{x:750,y:668,...WOW,turn:-.3,L:[-120,240],R:[120,240],hl:'open',hr:'open'}},[
 c('air',3.4,{C:{look:t=>[.5,-.9+t*.5],m:'yell'},M:{look:t=>[-.5,-.9+t*.5],m:'yell'}},{fx:[['slowfly',0]]}),
 c('crash',.9,{C:{eyes:'shut',m:'wavy',brow:'sad'},M:{eyes:'shut',m:'wavy',brow:'sad'}},{fx:[['glass',0]]}),
 c('hush',3.4,{C:{...REST,...N,look:[.4,.8],turn:.2},M:{...REST,...N,look:[-.4,.8],turn:-.2}},{fx:[['clink',1.5]]}),
 l('C',"It was like that when we got here.",.9,{C:{...CS,look:[0,0],eyes:'side'},M:{look:[0,0]},cam:[640,340,1.2]}),
 l('M',"I was holding it.",1.4,{M:{eyes:'side',brow:'mad',turn:-.6}})]],
['caught','fancy','tense',{cam:[420,370,1],C:{x:560,y:675,...CS,hoop:3,turn:.2,m:'smile'},M:{x:760,y:668,...N,turn:-.2},G:{x:-260,y:664,...N,walk:1,turn:.5}},[
 c('in',5,{G:{x:250}},{mv:4.8,lin:1,fx:[['slow',0],['clink',3.9]]}),
 c('look',1.9,{G:{walk:null,eyes:'side'},C:{turn:-.5,eyes:'side',look:[-1,0]},M:{turn:-.5,eyes:'wide',look:[-1,0]}},{fx:[['squeak',.2]]}),
 c('smile',2.7,{C:{eyes:'happy',m:'grin',brow:'up',R:[150,120,0],hr:'peace'},M:{...JOY}},{fx:[['tick2',.2]]})]],
['office','office','office',{cam:[420,360,1],C:{x:170,y:700,pose:'sit',...N,hoop:3,hy:330,turn:.4,L:[-60,440,0,1],R:[60,440,0,1]},M:{x:390,y:698,pose:'sit',...N,brow:'mad',turn:.4,L:[-60,440,0,1],R:[60,440,0,1]},G:{x:770,y:690,...N,turn:-.4,L:[-90,400,0,1],R:[90,400,0,1]}},[
 c('a',3,{},{fx:[['tick2',0]]}),c('wig',3.4,{C:{x:t=>170+sin(t*7)*9*(t<1.3),eyes:'side'},M:{x:t=>390+sin(t*7)*9*(t>1.6&&t<2.9)}},{fx:[['squeak',.2],['squeak',.8],['squeak',1.8],['squeak',2.4]]}),
 l('G',"One gumball machine. One crystal duck. Forty tired toys.",.9,{G:{look:[0,.6]},cam:[500,350,1.08]}),
 l('C',"What's the good news?",.8,{C:{brow:'up',m:'smile'},G:{look:[0,0]}}),
 l('G',"You get to keep the duck.",1.2,{G:{L:[-180,330,0],hl:'open'}},{fx:[['clink',1.5]]}),
 c('bill',5.6,{G:{L:[-90,400,0,1],hl:null,R:[60,400,0,1]},C:{turn:0,look:[-.3,.8]},M:{turn:-.3,look:[-.4,.8]},cam:[40,370,.9]},{mv:3.2,fx:[['unroll',.2],['unroll',1.9]]}),
 l('M',"You're paying for this.",.6,{M:{turn:-.6,look:[0,0],eyes:'side',L:[-140,230,0],hl:'point'},C:{turn:.5,look:[0,0]},cam:[330,360,1.15]}),
 l('C',"We could split it.",.7,{C:{m:'grin',brow:'up',R:[130,240,0],hr:'open'},M:{L:[-60,440,0,1],hl:null}}),
 l('M',"You already split it. It's in nine pieces.",1.1,{C:{R:[60,440,0,1],hr:null,m:'flat',brow:'sad'}}),
 c('pay',5.2,{C:{L:[-50,320,0,1],R:[60,320,0,1],look:[0,.7],turn:0,pr:'wallet'},M:{look:[-.4,0]},cam:[270,340,1.3]},{fx:[['creak',.5],['moth',1.4],['ching',4.2]]}),
 l('G',"You two need to act like adults.",.7,{C:{L:[-60,440,0,1],R:[60,440,0,1],pr:null,look:[0,0]},M:{look:[0,0]},G:{brow:'odd'},cam:[480,350,1.06]}),
 l('M',"I am an adult. I had the day off!",1.1,{M:{m:'yell',brow:'sad',eyes:'wide',L:[-170,170],R:[170,170],hl:'open',hr:'open'}})]],
['escort','hall','office',{cam:[1900,360,1],C:{x:2130,y:668,...N,hoop:3,walk:1,turn:-.5,brow:'sad'},M:{x:1950,y:662,...N,hold:'dbox',walk:1,turn:-.5,R:[60,330,0,1],L:[-60,330,0,1]},G:{x:2330,y:664,...N,walk:1,turn:-.5},S1:{x:1500,y:640,s:.54,...N,eyes:'side',turn:.5},S2:{x:1180,y:640,s:.55,...N,eyes:'side',turn:.5}},[
 c('a',8.5,{C:{x:1230},M:{x:1050},G:{x:1430},cam:[1240,360,1]},{mv:8.5,lin:1,fx:[['steps',0],['steps',2.5],['steps',5],['clink',1],['clink',3],['clink',5]]})]],
['outm','outm','soft',{cam:[520,350,1],C:{x:300,y:655,...N,hoop:3,turn:0},M:{x:110,y:655,...N,hold:'dbox',turn:0,L:[-60,330,0,1],R:[60,330,0,1]},G:{x:690,y:640,...N,turn:-.3}},[
 c('door',2.6,{G:{R:[170,300],L:[-170,300],hl:'open'},C:{turn:.3},M:{turn:.3}},{fx:[['door',1.9]]}),
 c('look',4,{G:{x:3000},C:{turn:.5,look:[.5,-.5],eyes:'open'},M:{turn:.5,look:[.5,-.5],eyes:'wide'},cam:[480,240,1.5]},{mv:1.3,fx:[['ding',.9]]}),
 l('C',"That's a good picture of us.",1.2,{C:{m:'smirk',brow:'up'},M:{eyes:'side',turn:-.4,look:[-.4,0]},cam:[420,330,1.2]})]],
['curb','outm','soft',{cam:[425,400,1.1],C:{x:290,y:712,pose:'sit',...N,hoop:3,hy:330,brow:'sad',turn:0,L:[-60,440,0,1],R:[60,440,0,1]},M:{x:560,y:710,pose:'sit',...N,turn:0,L:[-90,400,0,1],R:[90,400,0,1]}},[
 c('q',6,{C:{look:[0,.6]},M:{look:[0,.5]}},{fx:[['bird',1.2],['clink',3]]}),
 l('C',"I'm sorry I ruined your day off.",1.3,{C:{turn:.5,look:[0,0],m:'frown'}}),
 l('M',"I caught a flying duck. On gumballs.",1,{M:{look:[.2,-.3],m:'smirk',brow:'up',turn:.1}}),
 l('C',"That was pretty amazing.",.8,{C:{brow:'up',m:'smile'},M:{turn:-.4,look:[0,0]}}),
 c('laugh',3,{M:{...JOY,lean:t=>sin(t*9)*.03},C:{...JOY,lean:t=>sin(t*9+1)*.03},cam:[420,360,1.25]},{fx:[['giggle',.2]]}),
 l('M',"Best day off I ever had. Don't tell anybody.",1.4,{M:{lean:0,eyes:'open',m:'smile',brow:'flat',turn:-.5,L:[-150,250,0],hl:'point'},C:{lean:0}})]],
['home','carn','drive',{cam:[480,360,1],M:{x:672,y:668,pose:'bust',s:.6,...N,m:'smile',L:[-50,330],R:[70,330]},C:{x:290,y:690,pose:'bust',s:.62,...CS,L:[-60,420],R:[60,420]}},[c('sing',6.5,{M:{mo:t=>.15+.5*ab(sin(t*5)),eyes:'happy',lean:t=>sin(t*3.2)*.06},C:{mo:t=>.1+.45*ab(sin(t*5+.4)),eyes:'happy',lean:t=>sin(t*3.2)*.09}},{})]],
['porch','porch','night',{cam:[480,360,1],J:{x:640,y:668,pose:'sit',...N,turn:-.3,L:[-60,400,0,1],R:[60,400,0,1],eyes:'shut'},C:{x:-160,y:690,...CS,hoop:3,walk:1,turn:.5},M:{x:-340,y:688,...N,m:'smile',hold:'dbox',walk:1,turn:.5,L:[-60,330,0,1],R:[60,330,0,1]}},[
 c('come',3,{C:{x:340},M:{x:140}},{mv:2.8,lin:1,fx:[['crick',0],['steps',0]]}),
 c('up',1.3,{J:{eyes:'wide',brow:'up',m:'smile'},C:{walk:null},M:{walk:null}},{fx:[['boing',.1]]}),
 l('J',"How was your laid-back day?",.8,{J:{eyes:'open'}}),
 c('eye',1.6,{C:{turn:-.6,eyes:'side',look:[-1,0]},M:{turn:.6,eyes:'side',look:[1,0]}}),
 {...l('M',"Laid back.",1,{C:{turn:.3,eyes:'open',look:[0,0],m:'grin'},M:{turn:.3,eyes:'open',look:[0,0],m:'grin'}}),also:'C'},
 c('g1',2.9,{C:{R:[150,330,0],turn:.1,look:[.5,.8],m:'flat',eyes:'wide'},J:{look:[-.5,.8]}},{fx:[['plop',.3],['bink',.8],['bink',1.3],['bink',1.7]]}),
 c('g2',4.6,{C:{R:[185,200,.3],L:[-170,300],...UH,look:[.3,.3]},J:{...WOW,look:[-.5,.5]},M:{...N,eyes:'side'}},{fx:[['gums',.1],['gums',2]]}),
 l('J',"You went without me?!",1.2,{J:{m:'yell',brow:'sad',look:[0,0],L:[-170,170],R:[170,170],hl:'open',hr:'open'}})]],
['glue','kitchen2','late',{cam:[485,370,1.05],C:{x:250,y:660,...N,hoop:3,nosh:1,turn:.5,R:[150,350,.3,1],pr:'glue'},M:{x:480,y:640,s:.56,...N,nosh:1,turn:0,look:[0,.7]},J:{x:730,y:665,...N,m:'smile',nosh:1,turn:-.5,s:.58}},[
 c('a',3.4,{C:{look:[.5,.6]},J:{L:[-120,330,0,1],hl:'open',look:[-.5,.6]}},{fx:[['clink',.6],['clink',1.7],['clink',2.6]]}),
 c('b',3.4,{M:{L:[-90,380,0,1],R:[90,380,0,1]},C:{m:'wavy'}},{fx:[['clink',.5],['clink',1.5],['squeak',2.6]]}),
 c('proud',3.4,{C:{R:null,pr:null,...CS,look:[0,0],L:[-120,400],turn:.3},J:{...JOY,L:null,hl:null},M:{L:null,R:null,m:'smile',brow:'up'}},{fx:[['shine',.2]]}),
 l('M',"Nobody touch it.",.9,{M:{L:[-130,260],R:[130,260],hl:'open',hr:'open',look:[0,0],brow:'flat'},C:{eyes:'wide'},J:{eyes:'wide'}}),
 c('wait',3.4,{M:{L:null,R:null,hl:null,hr:null,eyes:'open'},C:{turn:.5,look:[.3,.5]},J:{look:[-.3,.5],m:'flat'}},{fx:[['tick2',0]]}),
 c('fall',2,{M:{look:[0,.8],eyes:'wide',m:'flat'},C:{m:'flat'}},{fx:[['creak',0],['clink',.75],['bink',1.1]]}),
 c('stare',2.4,{M:{turn:-.7,eyes:'side',look:[-1,0]},J:{turn:-.8,eyes:'side',look:[-1,0],m:'smile'},C:{turn:.3,eyes:'side',look:[1,0]}}),
 l('C',"What's happening?",.35,{C:{...PEACE,turn:0,look:[0,0],eyes:'open'},cam:[330,320,1.5]}),
 c('sq',1.5,{},{fx:[['squeak',.05]]})]],
['end','end','end',{cam:[480,360,1]},[c('the',2.8,{},{fx:[['slam',0]]}),c('cr',16,{},{fx:[['bounce',4],['bounce',5],['bounce',6],['bounce',7],['bounce',8],['glass',9.3]]})]]];

let t=0;const lines=[],fx=[],out=[];const num=v=>typeof v==='number';
for(const[id,bg,mood,init,cues]of scenes){const a=t,cs=[];let st=init;const B={};
 for(const q of cues){let d=q.d;if(q.line){const[w,x]=q.line,v=V[w+'|'+x]||{dur:.35+x.length*.062};lines.push({t:t+.12,w,x,dur:v.dur});if(q.also)lines.push({t:t+.16,w:q.also,x,dur:(V[q.also+'|'+x]||v).dur});d=.12+v.dur+q.gap+.4}
  const ns={};for(const k of new Set([...Object.keys(st),...Object.keys(q.ch)]))ns[k]=k==='cam'?(q.ch.cam||st.cam):{...(st[k]||{}),...(q.ch[k]||{})};
  // everyone looks at whoever talks, unless the script says where to look
  if(q.line){const sp=ns[q.line[0]];for(const k in ns)if(k!=='cam'&&k!==q.line[0]&&!(q.ch[k]&&'turn'in q.ch[k])&&num(ns[k].x)&&num(sp.x))ns[k].turn=ns[k].x<sp.x?.6:-.6}
  for(const k in ns)if(k!=='cam')for(const p in ns[k])if(ns[k][p]===null)delete ns[k][p];
  for(const[n,o]of q.fx||[])fx.push({n,t:t+o});cs.push({id:q.id||'',also:q.also,t,e:t+d,line:q.line,st:ns,prev:q.cut?ns:st,mv:q.mv||.3,lin:q.lin,rev:q.rev});if(q.id)B[q.id]={a:t,b:t+d};st=ns;t+=d}
 out.push({id,bg,mood,a,b:t,cues:cs,B})}
module.exports={SC:out,lines,fx,LEN:t,V,PIANO};
if(require.main===module)console.log(JSON.stringify({len:t,lines,fx,scenes:out.map(({id,mood,a,b,B})=>({id,mood,a,b,B}))}));
