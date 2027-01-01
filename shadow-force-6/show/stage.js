// Turns an episode text (ep/NN.txt) into a moving picture. paint(seconds) draws one frame; everything is worked out from the text and the length of the voices.
// How to write an episode: README.md, "The script".
const fs=require('fs'),path=require('path'),K=require('./kit.js'),Q=require('./rig.js'),ACT=require('./act.js');
const {W,H,sin,cos,PI,min,max,abs,hypot,atan2,clamp,lerp,sm,ease,seg,back,R,wob,mix,al,lin,rad,box,oval,at,text,glow}=K;
const EP=process.env.EP||'01',OUT=process.env.OUT||path.join(__dirname,'out');
const BAR=60/132*4;                                                                               // one bar of the opening music, in seconds
const SETS={},FX={},INS={},PUP={};                                                             // places, pictures over the scene, full pictures, everybody who is not a person
const reg={SETS,FX,INS,PUP};
const CREW=['MATEO','ZOE','MALIK','NAOMI','ELI'],S0=.42;
const vf=path.join(OUT,'ep'+EP,'voice.json'),V=fs.existsSync(vf)?JSON.parse(fs.readFileSync(vf)):{};
const est=s=>.3+s.replace(/[^a-z0-9 ]/gi,'').length*.058+(s.match(/[.,!?]/g)||[]).length*.13;
const MOVE={walk:210,run:520,sneak:110,slide:300};

function compile(txt){
 const scenes=[],lines=[],sfx=[],music=[],vars=[],over=[];let t=0,sc=null,jk=0,last=0,n=0;
 const A=k=>{const a=sc.act[k];if(!a)throw Error(`${k} is not in the scene "${sc.name}" (line ${n})`);return a};
 const put=(L,o)=>{L.push(o);return o};
 const mk=(k,x,z)=>sc.act[k]={k,s:PUP[k]?.s||PUP[k.replace(/\d+$/,'')]?.s||(Q.SCALE[k]||S0),jk:CREW.includes(k)&&jk,pos:[{t0:-1,t1:-1,x0:x,x1:x,z0:z,z1:z}],pose:[{t:-1,p:'idle',d:.01}],face:[{t:-1,f:'plain',d:.01}],look:[],dir:[{t:-1,d:0}],vis:[{t:-1,v:1}],item:[],flag:[],jump:[],mood:'plain',stay:'idle'};
 const posAt=(a,T)=>{const p=[...a.pos].reverse().find(q=>q.t0<=T);return T>=p.t1?[p.x1,p.z1]:[lerp(p.x0,p.x1,seg(T,p.t0,p.t1)),lerp(p.z0,p.z1,seg(T,p.t0,p.t1))]};
 const setPose=(a,p,T,d=.32,arg)=>{const S=ACT.SITS(p);if(S)a.seat={sit:S,sitDir:ACT.POSE[p].sitDir||0};else if(p==='idle')a.seat=null;return put(a.pose,{t:T,p,d,arg,seat:a.seat})},setFace=(a,f,T,d=.2)=>put(a.face,{t:T,f,d});
 const mod=(a,w,T)=>{let m=w.match(/^(\w+)\((.*)\)$/),k=m?m[1]:w,arg=m?m[2]:undefined;                    // one word that changes a person
  if(k==='<'||k==='>')put(a.dir,{t:T,d:k==='<'?-1:1});else if(k==='off')put(a.vis,{t:T,v:0});else if(k==='on')put(a.vis,{t:T,v:1});
  else if(k.startsWith('wear:'))put(a.flag,{t:T,k:'wear',v:k.slice(5)});else if(k.startsWith('s:'))a.s=+k.slice(2);else if(k==='nojk')a.jk=0;else if(k==='jk')a.jk=1;
  else if(k.startsWith('+')||(k.startsWith('-')&&isNaN(k)))put(a.flag,{t:T,k:k.slice(1),v:k[0]==='+'?1:0});
  else if(ACT.POSE[k]){setPose(a,k,T,undefined,arg);return'pose'}else if(ACT.FACE[k]){setFace(a,k,T);return'face'}else throw Error(`What is "${w}"? (line ${n})`)};
 const names=s=>s==='ALL'?Object.keys(sc.act):s==='CREW'?CREW.filter(k=>sc.act[k]):s.split(',');
 const cam=(s,T,d,o={})=>put(sc.cam,{t:T,d,...o,...(s[0]==='#'?{k:'ins',n:s.slice(1).split(' ')[0],a:s.split(' ').slice(1)}:/^-?[\d.]/.test(s)?{k:'pt',p:s.split(/\s+/).map(Number)}:s==='wide'?{k:'wide'}:s==='all'?{k:'fit',n:'ALL',pad:150}:sc.set.spots?.[s]?{k:'pt',p:sc.set.spots[s]}:(()=>{const q=s.split(/\s+/),z=/^x?[\d.]+$/.test(q.at(-1))?+q.pop():0,big=/!$/.test(q[0]);return q.length>1?{k:'fit',n:q,pad:z||130}:{k:'face',n:q[0].replace('!',''),z:z||(big?4.6:2.7)}})())});
 // slow 1: quiet scenes take their time, action keeps its speed (which it is: the music knows)
 const SL=()=>{if(!out.slow)return 1;const n=(music.at(-1)||{}).n;return 1+out.slow*(/^(theme|force|rise|fight|giant|chase|tag)$/.test(n)?(/^(theme|force)$/.test(n)?0:/^(fight|giant)$/.test(n)?.3:.1):/^(comic|training|town|school|slice|off)$/.test(n)?.28:.4)};
 for(const raw of txt.split('\n')){n++;const l=raw.trim();if(!l||l[0]==='#')continue;const c=l[0],r=l.slice(1).trim();let m;
  if(c==='='){const [a,b='',mu='',ca='']=r.split('|').map(q=>q.trim()),[name,...args]=a.split(/\s+/);if(!SETS[name])throw Error('No place called '+name+' (line '+n+')');if(sc)sc.t1=t;
   sc=put(scenes,{name,args,set:typeof SETS[name]==='function'?SETS[name](args):SETS[name],t0:t,act:{},cam:[],light:[{t:-1,n:b||'work',d:.01}],fx:[],ord:0});put(sc.cam,{t:t-.001,d:0,k:'wide'});last=0;
   if(mu)put(music,{t,n:mu.split(' ')[0],f:+(mu.split(' ')[1]||.6)});
   for(const e of ca.split(',').map(q=>q.trim()).filter(Boolean)){const w=e.split(/\s+/),k=w.shift(),x=+w.shift();let z=0;if(w.length&&!isNaN(w[0]))z=+w.shift();const a=mk(k,x,z);for(const q of w){const y=mod(a,q,-1);if(y==='pose')a.stay=q;if(y==='face')a.mood=q}}
   continue}
  if(l.startsWith('title ')){out.title=l.slice(6);continue}
  if(l.startsWith('slow ')){out.slow=+l.slice(5);continue}
  if(l.startsWith('gap ')){out.gap=+l.slice(4);continue}
  if(l.startsWith('night ')){out.night=+l.slice(6);continue}
  if(c==='.'){if(r[0]==='@'){t=max(t,(out.mark||0)+ +r.slice(1)*BAR)}else t+=(+r||.4)*SL();continue}
  if(c==='@'){const d=(m=r.match(/^([\d.]+)s\s+(.*)$/))?+m[1]*SL():0,s=m?m[2]:r,hold=/^!/.test(s);if(s==='auto'){put(sc.cam,{t,auto:1});continue}cam(s.replace(/^!\s*/,''),t,d,{man:1,hold});continue}
  if(c==='*'){m=r.match(/^(\S+)(?:\s+(-?[\d.]+))?(?:\s+\+(-?[\d.]+))?$/);if(!m)throw Error('sound? line '+n);put(sfx,{t:t+(+m[3]||0)*SL(),n:m[1],v:+(m[2]??1)});continue}
  if(c==='~'){const[a,f]=r.split(/\s+/);put(music,{t,n:a,f:+(f||.8)});continue}
  if(c==='!'){const[k,...a]=r.split(/\s+/);if(k==='mark'){out.mark=t;continue}if(k==='light')put(sc.light,{t,n:a[0],d:+(a[1]||.01)});else if(k==='jackets'){jk=a[0]==='on'?1:0;if(sc)for(const q of CREW)if(sc.act[q])put(sc.act[q].flag,{t,k:'jk',v:jk})}else if(['shake','fadein','fadeout','flip','glitch','white','zoompunch','vhs','film','tv','bw'].includes(k))put(over,{t,k,d:+(a[0]||.5),a:a.slice(1).map(Number)});else put(vars,{t,k,v:a.join(' ')});continue}
  if(c==='%'){const bl=l[1]==='%',[k,d,...a]=l.replace(/^%+/,'').trim().split(/\s+/);if(!FX[k])throw Error('No picture called '+k+' (line '+n+')');if(d==='off'){for(const f of sc.fx)if(f.n===k&&f.t1>t)f.t1=t}else{put(sc.fx,{n:k,t0:t,t1:d==='on'?1e9:t+ +d*SL(),a});if(bl)t+=+d*SL()}continue}
  if(c===':'){m=r.match(/^(\S+)\s+(.*)$/);for(const k of names(m[1])){const a=A(k);for(const w of m[2].split(/\s+/)){const y=mod(a,w,t+(names(m[1]).length>1?R(k.charCodeAt(0)+k.length)*.18:0));if(y==='pose'){a.stay=w;if(w==='cheeks'||w==='bow'){a.stay='idle';setPose(a,'idle',t+(w==='bow'?1.7:2.7),.45)}}if(y==='face'){a.mood=/shock|scream/.test(w)?'worried':w;if(a.mood!==w)setFace(a,a.mood,t+1.9,.4)}}}continue}
  if(c==='>'){const bl=l[1]==='>',w=l.replace(/^>+/,'').trim().split(/\s+/);let dt=.3;for(const k of names(w[0])){const a=A(k),q=w[1],T=t;
    if(MOVE[q]||q==='enter')a.seat=null;if(MOVE[q]){const[x,z]=posAt(a,T),x1=+w[2],sp=w[3]&&w[3][0]!=='z'?+w[3]:MOVE[q],zz=w.find(y=>/^z-?\d/.test(y)),z1=zz?+zz.slice(1):z,d=max(.15,hypot(x1-x,z1-z)/sp);put(a.pos,{t0:T,t1:T+d,x0:x,x1,z0:z,z1,m:q});if(q!=='slide'&&abs(x1-x)>4)put(a.dir,{t:T,d:Math.sign(x1-x)});dt=d}
    else if(q==='enter'){const x0=+w[2],x1=+w[3],mo=w[4]||'walk',z=posAt(a,T)[1],d=max(.15,abs(x1-x0)/(+w[5]||MOVE[mo]));put(a.vis,{t:T,v:1});put(a.pos,{t0:T,t1:T+d,x0,x1,z0:z,z1:z,m:mo});put(a.dir,{t:T,d:Math.sign(x1-x0)});dt=d}
    else if(q==='at'){put(a.pos,{t0:T,t1:T,x0:+w[2],x1:+w[2],z0:+(w[3]||0),z1:+(w[3]||0)});dt=0}
    else if(q==='jump'){const h=+(w[2]||60),d=+(w[3]||.5);put(a.jump,{t:T,h,d});dt=d}
    else if(q==='look')put(a.look,{t:T,to:w[2]==='auto'?null:w[2]});
    else if(q==='hold'){put(a.item,{t:T,n:w[2],side:w[3]||'r'})}else if(q==='drop'){put(a.item,{t:T,n:null})}
    else if(q==='shiver')put(a.flag,{t:T,k:'shiv',v:+(w[2]||1)});
    else for(const y of w.slice(1)){const e=mod(a,y,T);if(e==='pose')a.stay=y;if(e==='face')a.mood=y}}
   if(bl)t+=dt;continue}
  m=l.match(/^([A-Z][A-Z0-9_]*)([^:]*):\s*(.+)$/);if(!m)throw Error('What does this mean? line '+n+': '+l);
  // somebody speaks
  const who=m[1],a=sc.act[who];let lead=(out.gap||.27)*SL(),o={who,x:m[3],pace:1,vol:1,fx:''},P=0,F=0,tight=0,lk=null;const T0=()=>o.t;
  const words=m[2].trim().split(/\s+/).filter(Boolean);for(const w of words){if(w==='^')lead=-.38;else if(w==='&')lead=lines.at(-1).t+.02-t;else if(w==='^^')lead=-.8;else if(w[0]==='~')o.pace=+w.slice(1);else if(w[0]==='/')o.fx+=(o.fx?'+':'')+w.slice(1);else if(w==='!')o.vol=1.25;else if(w==='-')o.vol=.7;else if(/^>\w/.test(w))lk=w.slice(1);else if(w==='!!')tight=1}
  if(!lines.length||lines.at(-1).sc!==sc)lead=max(lead,.25);o.t=max(t+lead,sc.t0+.05);o.sc=sc;o.key=[who,o.x,o.pace,o.fx].join('|');const v=V[o.key];o.dur=v?v.dur:est(o.x)/o.pace;o.mouth=v?v.mouth:null;
  if(a){for(const w of words)if(!/^[~\/&]|^\^+$|^!+$|^-$|^>\w/.test(w)){const y=mod(a,w,o.t-.12);if(y==='pose')P=w;if(y==='face')F=w}
   if(!P&&!ACT.SITS(String(a.stay).replace(/\(.*/,''))&&a.stay==='idle'){const N=Math.floor(o.dur/1.5),G=['talkr','talkl','talkb','chest','open','talkr','talkl','finger'];for(let i=0;i<=N;i++)if(R(n*3.7+i)>.3)setPose(a,G[Math.floor(R(n*1.9+i*7.3)*G.length)],o.t+.05+i*1.45,.36);setPose(a,'idle',o.t+o.dur+.15,.45)}
   else if(P){if(a.stay==='idle'&&a.seat)a.stay='sit';setPose(a,a.stay,o.t+o.dur+.3,.45)}
   if(F)setFace(a,a.mood,o.t+o.dur+.7,.4)}
  o.lk=lk;o.tight=tight;put(lines,o);t=max(words.includes('&')?t:0,o.t+o.dur+.1);last++}
 if(sc)sc.t1=t;
 out.scenes=scenes;out.lines=lines;out.sfx=sfx;out.music=music;out.vars=vars;out.over=over;out.len=t;
 // the camera cuts by itself where the text does not say anything
 for(const s of scenes){const L=lines.filter(l=>l.sc===s),C=[];let man=s.cam.filter(c=>c.auto||c.man),cur={k:'wide'},ct=s.t0,hold=0,prev=null,cnt=0,free=1;const base=s.cam.filter(c=>!c.auto&&!c.man);C.push(...base);let mi=0;
  const eat=T=>{while(mi<man.length&&man[mi].t<=T+.02){const c=man[mi++];if(c.auto){hold=0;continue}C.push(c);cur=c;ct=c.t;hold=c.hold;free=0}};
  L.forEach((l,i)=>{const before=mi;eat(l.t);const fresh=mi>before,here=s.act[l.who],a=here&&lastOf(here.vis,l.t).v?here:null;const has=c=>c.k==='wide'||(c.k==='fit'&&(c.n==='ALL'||c.n.includes(l.who)))||(c.k==='face'&&c.n===l.who);
   if(!hold&&!fresh&&a){const held=l.t-ct,near=prev&&prev!==l.who&&s.act[prev],T=l.t-.06;let nw=null;
    if(cur.k==='face'&&cur.n===l.who&&held<7)nw=null;else if(has(cur)&&(l.dur<.9||held<1.5))nw=null;
    else if(++cnt%6===0)nw={k:'wide'};else if(near&&(cnt%3===1)&&!l.tight)nw={k:'fit',n:[prev,l.who],pad:120};else nw={k:'face',n:l.who,z:l.tight?4.4:2.5+R(i+n)*.5};
    if(nw){C.push(cur={t:T,d:0,...nw});ct=T}}
   if(a)prev=l.who});eat(1e9);s.cam=C.sort((a,b)=>a.t-b.t)}
 return out}
const out={title:'',night:0};reg.out=out;

// ---- what the world looks like at one moment
const lastOf=(L,T)=>{let r=L[0];for(const q of L)if(q.t<=T)r=q;else break;return r};
const sortT=L=>L.sort((a,b)=>a.t-b.t);
function prep(o){for(const s of o.scenes)for(const a of Object.values(s.act))for(const k of['pose','face','look','dir','vis','item','flag','jump'])sortT(a[k]);sortT(o.vars);sortT(o.over);return o}
const val=(k,T,d)=>{let r=null;for(const q of out.vars)if(q.k===k&&q.t<=T)r=q;return r?{v:r.v,t:T-r.t}:{v:d,t:1e9}};
const blinkAt=(T,k)=>{let h=0;for(const c of k)h=(h*31+c.charCodeAt(0))%997;const p=(T+h*.37)%(3.1+h%5*.45);return p<.15?1-abs(p-.075)/.075:0};
const says=(l,k)=>l.who===k||(l.who==='FIVE'&&CREW.includes(k))||(l.who==='FIVEM'&&k!=='MALIK'&&(CREW.includes(k)||k==='ROWAN'))||(l.who==='EVERY'&&k!=='IMANI')||(l.who==='SIXA'&&(CREW.includes(k)||k==='ROWAN'))||(l.who==='TSIX'&&/^(ASHER|SLOANE|KNOX|VERA|SILAS|THORNE)$/.test(k))||(l.who==='ESIX'&&/^E_/.test(k))||(l.who==='TWOZ'&&(k==='ZOE'||k==='ROWAN'))||(l.who==='CUCKOO'&&0)||(l.who==='FOUR'&&CREW.includes(k)&&k!=='MATEO')||(l.who==='HOLLOWS'&&!CREW.includes(k)&&!PUP[k])||(l.who==='LORDV'&&k==='LORD');
function stateOf(sc,a,T,spk){const f=PUP[a.k]?0:Q.fem(a.k),pi=(()=>{let r=0;a.pos.forEach((q,i)=>{if(q.t0<=T)r=i});return a.pos[r]})();
 const mv=T<pi.t1,k=mv?(pi.m==='slide'?sm(seg(T,pi.t0,pi.t1)):seg(T,pi.t0,pi.t1)):1,x=lerp(pi.x0,pi.x1,k),z=lerp(pi.z0,pi.z1,k),s=a.s*(1-z*.0015);
 let i=0;a.pose.forEach((q,j)=>{if(q.t<=T)i=j});const pc=a.pose[i],pp=a.pose[max(0,i-1)],arg=(q)=>({...(q.seat||{}),...ACT.POSE[String(q.p).replace(/\(.*/,'')]});let o=ACT.pose(f,arg(pp),arg(pc),seg(T,pc.t,pc.t+pc.d));
 let j=0;a.face.forEach((q,m)=>{if(q.t<=T)j=m});const fc=a.face[j],fp=a.face[max(0,j-1)];const e=ACT.face(ACT.FACE[fp.f],ACT.FACE[fc.f],seg(T,fc.t,fc.t+fc.d));
 const fl=k2=>{let r;for(const q of a.flag)if(q.k===k2&&q.t<=T)r=q.v;return r};
 Object.assign(o,{who:a.k,a,x,y:-z,z,s,e,vis:lastOf(a.vis,T).v,wear:fl('wear'),jacket:fl('jk')??a.jk,fl});
 const D=lastOf(a.dir,T).d,ln=spk&&says(spk,a.k)?spk:null;o.dir0=D;let env=0;
 if(ln){const u=(T-ln.t)*24;if(ln.mouth){const m=ln.mouth,q=Math.floor(u);env=lerp(m[q]||0,m[q+1]||0,u-q)/9}else env=abs(sin(T*17))*.7*(T<ln.t+ln.dur?1:0);e.talk=env>.1?clamp(env*1.15):0;if(e.talk>.08){if(e.mouth)e.mouth=null;if(e.laugh>.3)e.laugh=.25+env*.7;if(e.grin&&env>.18)e.grin=0}}
 o.env=env;
 // walking and running
 if(mv&&pi.m&&pi.m!=='slide'&&!o.sit){const S=(pi.m==='run'?120:pi.m==='sneak'?60:84),dist=abs(x-pi.x0)/s,u=dist/(4*S),amp=min(1,(T-pi.t0)/.14,(pi.t1-T)/.16),dd=Math.sign(pi.x1-pi.x0)||1,run=pi.m==='run',l=ACT.step(u,S,run?96:46),r=ACT.step(u+.5,S,run?96:46),st=f?44:54;
  o.legs={l:[lerp(-st,l[0]*dd-8,amp),l[1]*amp],r:[lerp(st,r[0]*dd+8,amp),r[1]*amp],side:1};o.dir=dd;o.dip=(run?26:9)*amp;o.up=(run?abs(sin(u*2*PI))*34:abs(sin(u*2*PI))*7)*amp*s;o.lean+=dd*(run?.2:.05)*amp;const w=sin(u*2*PI)*amp;
  if(run){if(!(['cheeks','carry','hold','cover','ears'].includes(String(pc.p)))){o.lh=[-70-w*95*dd,214+w*40*dd];o.rh=[70-w*95*dd,214-w*40*dd];o.lb=dd>0?1:1;o.rb=dd>0?-1:-1;o.lf=o.rf=1}}else if(pc.p==='idle'){const h=f?122:144;o.lh=[-h-w*50*dd,346-abs(w)*12];o.rh=[h-w*50*dd,346-abs(w)*12]}}
 for(const q of a.jump)if(T>=q.t&&T<q.t+q.d){const u=(T-q.t)/q.d;o.up=(o.up||0)+q.h*4*u*(1-u);o.crouch+=(u<.12?u/.12:u>.88?(1-u)/.12:0)*.25}
 // alive: breathing, swaying, blinking, looking
 const h=a.k.length*1.7+a.k.charCodeAt(0);o.breath=sin(T*1.9+h);if(!mv)o.lean+=wob(T*.45,h)*.008+env*.012*(D||1);o.tilt+=e.tl+wob(T*.5,h+3)*.018+env*wob(T*2.2,h)*.05;o.nod+=e.nod+env*.16+(ln?sin((T-ln.t)*5)*.08*env:0);
 if(o.wavr>.2)o.rh=[o.rh[0]+sin(T*11)*34*o.wavr,o.rh[1]],o.ra=(o.ra||0)+sin(T*11)*.3;if(o.wavl>.2)o.lh=[o.lh[0]+sin(T*11)*34*o.wavl,o.lh[1]];
 if(o.typ>.2){o.lh=[o.lh[0]+sin(T*13)*9*o.typ,o.lh[1]+max(0,sin(T*17))*9*o.typ];o.rh=[o.rh[0]+sin(T*15+1)*9*o.typ,o.rh[1]+max(0,sin(T*19+2))*9*o.typ]}
 if(ln&&env>.12){const b=env*10;if(o.rh[1]<240)o.rh=[o.rh[0]+wob(T*2.6,h)*12,o.rh[1]-b];if(o.lh[1]<240)o.lh=[o.lh[0]+wob(T*2.4,h+5)*12,o.lh[1]-b]}
 const shv=max(e.shiver||0,fl('shiv')||0);if(shv>.2){o.hx+=sin(T*46+h)*3.2*shv;o.tilt+=sin(T*39)*.01*shv}
 const bl=blinkAt(T,a.k);if(e.open>.3)e.open=lerp(e.open,.03,bl);
 if(fl('onbed'))o.up=(o.up||0)+(PUP[a.k]?150:78);
 if(fl('intree'))o.up=(o.up||0)+300;
 if(fl('float')){o.up=(o.up||0)+X_ramp({T,out})*.62+sin(T*1.8+o.x)*7;o.rot=(o.rot||0)+sin(T*1.3)*.06}
 o.a=a;return ACT.elbows(o)}
const headOf=o=>{const p=PUP[o.who]||PUP[o.who.replace(/\d+$/,'')];return p?[o.x+(p.hx||0)*o.s*(o.dir0||1),o.y-(o.up||0)-(p.h||200)*o.s]:((h=>o.who==='GUS'?[h[0],h[1]-26]:h)(Q.headAt(o)))};
function look(sc,St,T,spk,idx){ // eyes and head follow whoever talks, or what the text says
 const lines=out.lines;for(const o of Object.values(St)){const a=o.a,c=a.look.length?lastOf(a.look,T):null,ex=c&&c.t<=T?c.to:null,[hx,hy]=headOf(o);let to=null,cam=0;
  if(ex){if(ex==='cam')cam=1;else if(/^-?[\d.]+,-?[\d.]+$/.test(ex))to=ex.split(',').map(Number);else if(ex==='up')to=[hx+(o.dir0||.3)*80,hy-300];else if(ex==='down')to=[hx+(o.dir0||.3)*60,hy+260];else if(ex==='l')to=[hx-400,hy];else if(ex==='r')to=[hx+400,hy];else if(St[ex])to=headOf(St[ex])}
  else if(spk&&spk.who===o.who){if(spk.lk==='cam')cam=1;else if(spk.lk&&St[spk.lk])to=headOf(St[spk.lk]);else{for(let i=idx-1;i>=0&&i>idx-5;i--)if(lines[i].sc===sc&&lines[i].who!==o.who&&St[lines[i].who]?.vis){to=headOf(St[lines[i].who]);break}
     if(!to){let b=1e9;for(const p of Object.values(St))if(p!==o&&p.vis&&abs(p.x-o.x)<b){b=abs(p.x-o.x);to=headOf(p)}}}}
  else{let l=spk;if(!l)for(let i=idx;i>=0;i--)if(lines[i].sc===sc&&lines[i].t<=T){l=lines[i];break}if(l&&St[l.who]&&l.who!==o.who&&St[l.who].vis)to=headOf(St[l.who])}
  let tx=o.dir0*.5,ty=0;if(cam)tx=ty=0;else if(to){tx=clamp((to[0]-hx)/170,-1,1);ty=clamp((to[1]-hy)/170,-1,1);}else tx+=wob(T*.3,hx)*.25;
  const k='_l'+a.k,b=sc[k]||(sc[k]={T,x:tx,y:ty});const dt=clamp(T-b.T,0,.2);if(T<b.T||T-b.T>.4){b.x=tx;b.y=ty}else{const q=1-Math.exp(-dt*11);b.x+=(tx-b.x)*q;b.y+=(ty-b.y)*q}b.T=T;
  o.turn=(o.dir&&o.legs?o.dir*.8:b.x*.72);if(o.e.open>.1){const fx=clamp(b.x*1.1+wob(T*.7,hx)*.05,-1,1),fy=clamp(b.y*.95,-1,1);o.e.look=[fx,fy];if(fy<-.35)o.e.up=max(o.e.up||0,(-fy-.35)*.9);o.nod+=max(0,fy)*.35}}}
// ---- the camera
const X_ramp=e=>K.X.ramp?K.X.ramp(e,'pb'):0;
function camOf(sc,St,T,c){const b=sc.set.bounds||[-1200,-760,1200,130];let x,y,z;const w=sc.set.wide||[0,-262,1];
 if(!c||c.k==='wide'||c.k==='ins')[x,y,z]=w;else if(c.k==='pt'){[x,y,z=1]=c.p}
 else{const pick=(c.k==='face'?[c.n]:c.n==='ALL'?Object.keys(St).filter(k=>St[k].vis):c.n).map(k=>St[k]).filter(Boolean);if(!pick.length)[x,y,z]=w;else if(c.k==='face'){const o=pick[0],h=headOf(o),p=PUP[o.who]||PUP[o.who.replace(/\d+$/,'')];z=c.z*(p?.z||(o.who==='GUS'?.86:1));x=h[0]+(o.turn||0)*34*2.6/z;y=h[1]+(z>3.6?14:44)*2.6/z}
  else{const h=pick.map(headOf),x0=min(...h.map(p=>p[0]))-c.pad,x1=max(...h.map(p=>p[0]))+c.pad,y0=min(...h.map(p=>p[1]))-86,y1=max(...h.map(p=>p[1]))+150;z=clamp(min(W/(x1-x0),H/(y1-y0)),.55,2.5);x=(x0+x1)/2;y=z>1.35?y0+H/z*.5:max(y0+H/z*.5,w[1]);if(z<1.5)y=min(y,120-H/z/2)}}
 const e=c&&c.t!==undefined?min(T-c.t,9):0;if(c&&c.k!=='wide'&&c.k!=='ins'&&!(c.k==='pt'&&c.d))z*=1+e*.005;
 z=max(z,W/(b[2]-b[0]),H/(b[3]-b[1]));const hw=W/z/2,hh=H/z/2;return[clamp(x,b[0]+hw,b[2]-hw),clamp(y,b[1]+hh,b[3]-hh),z]}
function camAt(sc,St,T){const L=sc.cam;let i=0;L.forEach((c,j)=>{if(c.t<=T)i=j});const c=L[i];let q=camOf(sc,St,T,c);if(c.d&&T<c.t+c.d){const p=camOf(sc,St,T,L[max(0,i-1)]),k=sm((T-c.t)/c.d);q=[lerp(p[0],q[0],k),lerp(p[1],q[1],k),Math.exp(lerp(Math.log(p[2]),Math.log(q[2]),k))]}
 for(const o of out.over)if((o.k==='shake'||o.k==='zoompunch')&&T>=o.t&&T<o.t+o.d){const k=1-(T-o.t)/o.d;if(o.k==='shake'){const a=(o.a[0]||8)*k/q[2];q[0]+=wob(T*21,1)*a;q[1]+=wob(T*23,5)*a}else q[2]*=1+.12*k*k}
 return{x:q[0],y:q[1],z:q[2],c}}
// ---- light
const mixLight=(a,b,k)=>{if(k<=0)return a;if(k>=1)return b;const o={};for(const n of['tint','key','rim','floor']){const p=a[n]||[0,'#000000',0],q=b[n]||[0,'#000000',0];o[n]=[k<.5?p[0]:q[0],mix(p[1],q[1],k),lerp(p[2],q[2],k)]}o.shade=lerp(a.shade||0,b.shade||0,k);return o};
const STILL={};K.X=K.X||{};K.X.stateOf=(...a)=>stateOf(...a);K.X.lastOf=(...a)=>lastOf(...a);let stillN=0;
function still(sc,name,q){const set=sc.set,key=sc.name+sc.args.join()+name+q;if(STILL[key]){STILL[key].u=++stillN;return STILL[key]}
 const ks=Object.keys(STILL);if(ks.length>5){const o=ks.sort((a,b)=>STILL[a].u-STILL[b].u)[0];delete STILL[o]}
 const b=set.bounds,c=K.createCanvas(Math.ceil((b[2]-b[0])*q),Math.ceil((b[3]-b[1])*q)),x=c.getContext('2d'),old=K.g;K.use(x);x.scale(q,q);x.translate(-b[0],-b[1]);set.still(x,name,sc.args);if(old)K.use(old);return STILL[key]={c,u:++stillN}}

const VIG={};const vig=()=>{if(VIG.c)return VIG.c;const c=K.createCanvas(W,H),x=c.getContext('2d'),q=x.createRadialGradient(W/2,H*.47,H*.42,W/2,H*.5,H*.86);q.addColorStop(0,'#05061200');q.addColorStop(.7,'#05061233');q.addColorStop(1,'#050612aa');x.fillStyle=q;x.fillRect(0,0,W,H);return VIG.c=c};
const main=K.createCanvas(W,H),mg=main.getContext('2d');
function paint(T,opt={}){T=clamp(T,0,out.len-.001);const g=mg;K.use(g);g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.fillStyle='#05060f';g.fillRect(0,0,W,H);
 let sc=out.scenes[0];for(const s of out.scenes)if(s.t0<=T)sc=s;const t=T-sc.t0;
 let spk=null,idx=-1;out.lines.forEach((l,i)=>{if(l.t<=T){idx=i;if(T<l.t+l.dur&&l.sc===sc)spk=l}});
 let li=0;sc.light.forEach((q,i)=>{if(q.t<=T)li=i});const lc=sc.light[li],lp=sc.light[max(0,li-1)],lk=sm(seg(T,lc.t,lc.t+lc.d)),SL=sc.set.lights,La=SL[lp.n]||SL.work||{},Lb=SL[lc.n]||SL.work||{},Lt=mixLight(La,Lb,lk);
 const St={};for(const a of Object.values(sc.act))St[a.k]=stateOf(sc,a,T,spk);look(sc,St,T,spk,idx);const cam=camAt(sc,St,T);
 const env={T,t,sc,cam,St,spk,g,light:lc.n,lw:n=>(lc.n===n?lk:0)+(lp.n===n?1-lk:0),v:(k,d)=>val(k,T,d).v,num:(k,d)=>+val(k,T,d).v,since:k=>val(k,T,0).t,c:m=>mix(m[lp.n]||m.work||Object.values(m)[0],m[lc.n]||m.work||Object.values(m)[0],lk),out,EP};
 K.env=env;
 const view=(x=g,k=1,px=1)=>{x.setTransform(k,0,0,k,0,0);x.translate(W/2,H/2);x.scale(cam.z,cam.z);x.translate(-cam.x*px,-cam.y)};
 const ins=cam.c.k==='ins';
 if(ins){const f=INS[cam.c.n]||sc.set.ins?.[cam.c.n];if(!f)throw Error('No full picture called '+cam.c.n);env.it=T-cam.c.t;env.a=cam.c.a;g.save();f(g,env);g.restore()}
 else{
  // behind the people; soft when the camera is close
  const q=cam.z>3.4?.3:cam.z>2.1?.42:1,B=q<1?K.layer('bg',Math.ceil(W*q),Math.ceil(H*q)):null,x=B?B.x:g;K.use(x);x.save();view(x,q);x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';const b=sc.set.bounds,rs=sc.set.res||1.6,put=(n,al2)=>{const s=still(sc,n,q<1?.55:rs);x.globalAlpha=al2;x.drawImage(s.c,b[0],b[1],b[2]-b[0],b[3]-b[1])};
  if(lk<1&&lp.n!==lc.n){put(lp.n,1);put(lc.n,lk)}else put(lc.n,1);x.globalAlpha=1;sc.set.live&&sc.set.live(x,env);for(const f of sc.fx)if(T>=f.t0&&T<f.t1&&FX[f.n].back){env.k=T-f.t0;env.d=f.t1-f.t0;env.a=f.a;x.save();FX[f.n].back(x,env);x.restore()}x.restore();
  if(B){K.use(g);g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(B.c,0,0,W,H)}
  // the people, on their own sheet, then lit
  const Lr=K.layer('act'),y=Lr.x;K.use(y);y.save();view(y);K.X.pre(St,env);const ord=Object.values(St).filter(o=>o.vis).sort((a,b)=>b.z-a.z);
  g.save();view(g);K.use(g);for(const o of ord)if(!o.noShadow&&!sc.set.noShadow&&!(PUP[o.who]||{}).noShadow){const r=(o.sit?120:92)*o.s*2.2;oval(o.x,o.y+2,r*.62,r*.14,al('#05060f',.42*(1-clamp((o.up||0)/160))))}for(const o of ord)K.X.cast(g,o,env);g.restore();K.use(y);
  for(const o of ord){const p=PUP[o.who]||PUP[o.who.replace(/\d+$/,'')];env.o=o;const it=o.a.item.length?lastOf(o.a.item,T):null;if(it&&it.t<=T&&it.n&&FX[it.n]?.item){const I={draw:()=>FX[it.n].item(K.g,env,o),behind:FX[it.n].behind};if(it.side==='r'&&!FX[it.n].mid)o.rItem=I;else if(it.side==='l'&&!FX[it.n].mid)o.lItem=I;else o.front=()=>K.at(0,FX[it.n].y||212,()=>FX[it.n].item(K.g,env,o))}
   K.X.person(y,o,env,p)}
  for(const f of sc.fx)if(T>=f.t0&&T<f.t1&&FX[f.n].mid){env.k=T-f.t0;env.d=f.t1-f.t0;env.a=f.a;y.save();FX[f.n].mid(y,env);y.restore()}
  y.restore();
  // reflection on a shiny floor
  if(sc.set.shine&&cam.z<2.2){g.save();g.setTransform(1,0,0,1,0,0);const fy=H/2-cam.y*cam.z;g.beginPath();g.rect(0,fy,W,H-fy);g.clip();g.globalAlpha=sc.set.shine;g.translate(0,fy*2+2);g.scale(1,-1);g.drawImage(Lr.c,0,0);g.restore()}
  // rim light: the edge on one side
  if(Lt.rim&&Lt.rim[2]>0){const M=K.layer('rim'),m=M.x,d=clamp(1.6+cam.z*1.1,2,7);m.drawImage(Lr.c,0,0);m.globalCompositeOperation='destination-out';m.drawImage(Lr.c,-Lt.rim[0]*d,d*.35);m.globalCompositeOperation='source-in';m.fillStyle=Lt.rim[1];m.fillRect(0,0,W,H);
   y.setTransform(1,0,0,1,0,0);y.globalCompositeOperation='source-atop';if(Lt.tint&&Lt.tint[2]){y.globalAlpha=Lt.tint[2];y.fillStyle=Lt.tint[1];y.fillRect(0,0,W,H)}
   if(Lt.key&&Lt.key[2]){y.globalAlpha=1;const l=y.createLinearGradient(Lt.key[0]>0?W:0,0,Lt.key[0]>0?W*.25:W*.75,H*.5);l.addColorStop(0,al(Lt.key[1],Lt.key[2]));l.addColorStop(1,al(Lt.key[1],0));y.fillStyle=l;y.fillRect(0,0,W,H)}
   if(Lt.shade){y.globalAlpha=1;const l=y.createLinearGradient(0,H*.3,0,H);l.addColorStop(0,'#070a1e00');l.addColorStop(1,al('#070a1e',Lt.shade));y.fillStyle=l;y.fillRect(0,0,W,H)}
   y.globalAlpha=Lt.rim[2];y.globalCompositeOperation='source-atop';y.drawImage(M.c,0,0);y.globalAlpha=1;y.globalCompositeOperation='source-over'}
  K.use(g);g.setTransform(1,0,0,1,0,0);g.drawImage(Lr.c,0,0);
  g.save();view(g);sc.set.front&&sc.set.front(g,env);for(const f of sc.fx)if(T>=f.t0&&T<f.t1&&FX[f.n].front){env.k=T-f.t0;env.d=f.t1-f.t0;env.a=f.a;g.save();FX[f.n].front(g,env);g.restore()}g.restore()}
 g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';
 for(const f of sc.fx)if(T>=f.t0&&T<f.t1&&FX[f.n].over){env.k=T-f.t0;env.d=f.t1-f.t0;env.a=f.a;g.save();FX[f.n].over(g,env);g.restore()}
 if(sc.set.pixel&&!ins)pixel(g,sc.set.pixel);
 for(const f of sc.fx)if(T>=f.t0&&T<f.t1&&FX[f.n].hud){env.k=T-f.t0;env.d=f.t1-f.t0;env.a=f.a;g.save();FX[f.n].hud(g,env);g.restore()}
 if(FX.hud)FX.hud.over(g,env);
 if(sc.set.film&&!ins)FX.oldfilm.paint(g,T,env.lw('two'));
 // soft light around bright things, dark corners, a little grain
 if(!env.v('nobloom',0)){const S=K.layer('bloom',240,180),m=S.x;m.imageSmoothingEnabled=true;m.drawImage(main,0,0,240,180);m.globalCompositeOperation='multiply';m.drawImage(S.c,0,0);m.drawImage(S.c,0,0);const U=K.layer('bloom2',60,45),u=U.x;u.imageSmoothingEnabled=true;u.drawImage(S.c,0,0,60,45);g.save();g.globalCompositeOperation='lighter';g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.globalAlpha=.3;g.drawImage(S.c,0,0,W,H);g.globalAlpha=.34;g.drawImage(U.c,0,0,W,H);g.restore()}
 g.drawImage(vig(),0,0);{const G=K.grain(),i=Math.floor(T*12)%4;g.save();g.globalCompositeOperation='overlay';g.globalAlpha=.03;g.drawImage(G[i],-(T*977%200),-(T*577%160),W+240,H+180);g.restore()}
 for(const o of out.over)if(T>=o.t&&T<o.t+o.d){const k=(T-o.t)/o.d;if(o.k==='fadeout'||o.k==='fadein'){g.fillStyle=al('#04050c',o.k==='fadeout'?sm(k):1-sm(k));g.fillRect(0,0,W,H)}else if(o.k==='white'){g.fillStyle=al('#dff3ff',(1-k)*.55);g.fillRect(0,0,W,H)}else if(FILT[o.k])FILT[o.k](g,k,T,o,env)}
 if(T<.4){g.fillStyle=al('#04050c',1-T/.4);g.fillRect(0,0,W,H)}
 return main}
// ---- the whole picture through something: an old tape, an old film, a TV
const pixel=(g,n)=>{const l=K.layer('px',W/n,H/n),x=l.x;x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(main,0,0,W/n,H/n);g.save();g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;g.drawImage(l.c,0,0,W,H);g.restore()};K.X&&(K.X.pixel=pixel);
const copy=n=>{const l=K.layer(n);l.x.drawImage(main,0,0);return l.c};
const FILT={
 tv(g,k,T){g.save();g.globalAlpha=.16;g.fillStyle='#02030a';for(let y=0;y<H;y+=4)g.fillRect(0,y,W,1.6);g.restore();const m=copy('f');g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.10;g.drawImage(m,3,0);g.restore()},
 flip(g,k,T){const m=copy('f'),a=sin(k*PI);g.save();g.fillStyle='#070a18';g.fillRect(0,0,W,H);for(let i=0;i<24;i++){const y=i*30;g.drawImage(m,0,y,W,30,(R(i+Math.floor(T*12)*31)-.5)*150*a,y,W,30)}g.globalAlpha=.42*a;g.drawImage(K.grain()[Math.floor(T*12)%4],0,0,W,H);g.globalAlpha=a;g.restore()},
 glitch(g,k,T){const m=copy('f'),a=1-k;g.save();for(let i=0;i<5;i++){const y=R(i+Math.floor(T*10)*7)*H,h=14+R(i*3+Math.floor(T*10))*46;g.drawImage(m,0,y,W,h,(R(i*5+Math.floor(T*10))-.5)*90*a,y,W,h)}g.restore()},
 vhs(g,k,T){const m=copy('f');g.save();g.globalAlpha=.5;g.drawImage(m,2.5,0);g.globalCompositeOperation='lighter';g.globalAlpha=.12;g.drawImage(m,-4,1);g.globalCompositeOperation='source-over';g.globalAlpha=1;const y=H-46+wob(T*3)*6;for(let i=0;i<9;i++)g.drawImage(m,0,y+i*6,W,6,(R(i+Math.floor(T*12)*3)-.5)*46,y+i*6,W,6);const b=((T*.13)%1.4-.2)*H;g.globalAlpha=.13;g.fillStyle='#fff';g.fillRect(0,b,W,26);g.globalAlpha=.12;g.fillStyle='#02030a';for(let i=0;i<H;i+=4)g.fillRect(0,i,W,1.6);g.globalAlpha=.1;g.globalCompositeOperation='overlay';g.fillStyle='#ffb070';g.fillRect(0,0,W,H);g.restore()},
 bw(g){g.save();g.globalCompositeOperation='saturation';g.fillStyle='#808080';g.fillRect(0,0,W,H);g.restore()},
 film(g,k,T){g.save();const f=Math.floor(T*12);g.globalAlpha=.16;g.globalCompositeOperation='overlay';g.fillStyle='#ffb35a';g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over';g.globalAlpha=.35;for(let i=0;i<3;i++){const x=R(i*7+Math.floor(f/5)*3)*W;g.fillStyle=R(i+f)>.5?'#fff6':'#0006';g.fillRect(x+wob(T*3,i)*3,0,1.5,H)}g.globalAlpha=.6;for(let i=0;i<4;i++)if(R(f*3+i)>.55)oval(R(f+i*9)*W,R(f*2+i*5)*H,1+R(i+f)*4,1+R(i*2+f)*3,'#120c08');g.restore();g.fillStyle='#04050c';g.fillRect(0,0,W,58);g.fillRect(0,H-58,W,58)}};
const load=()=>{const f=path.join(__dirname,'ep',EP);for(const q of fs.readdirSync(path.join(__dirname,'sets')).sort())if(q.endsWith('.js'))require('./sets/'+q)(reg,K,Q,ACT);if(fs.existsSync(f+'.js'))require(f+'.js')(reg,K,Q,ACT);compile(fs.readFileSync(f+'.txt','utf8').replace(/^< (\w+)$/gm,(q,n)=>fs.readFileSync(path.join(__dirname,'ep',n+'.txt'),'utf8')));prep(out);return out};
module.exports={load,out,paint,reg,FILT,EP,OUT,V,stateOf,headOf,S0,CREW};
