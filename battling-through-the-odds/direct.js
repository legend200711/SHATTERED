// Paints any moment of an episode: finds the shot, tells it who is talking, adds captions and cuts. talk() films a conversation by itself.
const F=require('./team.js');const{cl,lp,ez,out,seg,cam,fill,rays,text,fig,POSE,lerpP,shape,line,glow,sin,cos,P,R,floor,max,min,abs,place}=F;
const COL={CHRIS:'#ff9a4a',MARIA:'#8fe0ff',SHADOW:'#c0a2ff',SALEM:'#8ff0c8',ZOMBIE:'#b4ec8c',NINJA:'#ff8aa0',DRAGON:'#ffb52e',DRAGONET:'#ffb52e',TIGER:'#b8ff5a',CUB:'#ffc27a',VENDOR:'#ffe08a',GIRL:'#ffc0d8',BOTH:'#ffe23d',FIVE:'#ffe23d',DIEGO:'#8dffae',JADE:'#7fc8ff',MARCUS:'#ffcf6a',STING:'#d49aff',STINGY:'#d49aff',NARRATOR:'#ffffff'};
const NAME={TIGER:'RAZOR',CUB:'TINY RAZOR',GIRL:'STORE LADY',VENDOR:'TACO MAN',NINJA:'EVIL NINJA',DRAGON:'LORD SCORCH',DRAGONET:'TINY SCORCH',BOTH:'CHRIS & MARIA',FIVE:'THE TEAM',STING:'KING STING',STINGY:'TINY STING',NARRATOR:''};
const shot=(n,o,items,draw)=>({n,...o,items,draw});
const kit=(st,s,t)=>{const u=t-s.a,k={t,u,d:s.b-s.a,shot:s};k.s=n=>s.B[n]?t-s.B[n].a:-1e6;k.e=n=>s.B[n]?t-s.B[n].b:-1e6;k.b=n=>s.B[n]?cl((t-s.B[n].a)/(s.B[n].b-s.B[n].a)):0;k.on=n=>k.s(n)>=0&&k.e(n)<0;
 k.li=-1;s.lines.forEach((l,i)=>{if(t>=l.t-.12)k.li=i});k.line=s.lines[k.li];k.lt=k.line?t-k.line.t:0;k.saying=k.line&&k.lt>=0&&k.lt<k.line.d?k.line:null;
 k.m=w=>{const l=k.saying;if(!l||!(l.who===w||l.who==='BOTH'&&(w==='CHRIS'||w==='MARIA')||l.who==='FIVE'&&F.TEAM.includes(w)))return 0;return l.mouth?(l.mouth[floor(k.lt*24)]||0)/9:.5+.5*sin(t*22)};return k};
const TP=['talk1','talk2','hip','talk1','point','think'];
const doll=(k,a,i)=>{const t=k.t,m=k.m(a.v||a.n),say=k.line&&(k.line.who===(a.v||a.n)||k.line.who==='BOTH'&&/CHRIS|MARIA/.test(a.n)||k.line.who==='FIVE'&&F.TEAM.includes(a.n));let p=POSE[a.p||(a.n==='SHADOW'?'calm':a.n==='SALEM'?'staff':'idle')];if(Array.isArray(a.p))p=a.p;const base=p;if(say&&!a.still)p=lerpP(base,POSE[TP[(k.li+i)%TP.length]],cl(k.lt*5+.4)*(1-cl((k.lt-k.line.d)*4)));p=p.slice();if(a.n==='SALEM'){p[2]=base[2];p[3]=base[3]}p[0]+=sin(t*2.2+i)*.012;p[1]+=sin(t*1.7+i*2)*.02+(m?sin(t*9)*.03:0);
 F.g.save();if(a.alpha)F.g.globalAlpha=a.alpha;fig(a.n,a.x,a.y||640,a.s||.95,{p,flip:a.flip,t:t+i,civ:a.civ,c:a.c,staff:a.n==='SALEM',y:a.up||0,fx:a.fx,both:a.both,e:{m:m*1.1,shut:(t+i*1.3)%3.3<.11||a.e?.shut,...a.e}});F.g.restore()};
// actors: {n,x,y,s,flip,p,e} or {v:'DRAGON',draw(k),fx,fy,z}. cuts: per line w(ide) m(edium) c(lose)
const talk=(k,bg,actors,o={})=>{const i=k.li,l=k.line,seq=o.cuts||'wcmcwcmccm';let mode=i<0?'w':seq[i%seq.length],a=l&&actors.find(q=>(q.v||q.n)===l.who);if(!a)mode='w';if(o.wide)mode='w';let cx=480,cy=360,z=1;const v=min(6,max(0,k.lt));
 if(mode!=='w'){const s=a.s||.95,fy=a.fy??((a.y||640)-(a.up||0)-(mode==='c'?238:205)*s),fx=a.fx0??a.x+(a.flip?-18:18)*s;z=(mode==='c'?(a.z||2.35):(a.z?a.z*.8:1.6))*(.95/s>1.4?1.2:1)+v*.03;cx=fx;cy=fy+(mode==='c'?34:44)}else{z=(o.z||1.04)+(i<0?k.u:v)*.008;cx=o.cx||480;cy=o.cy||372}
 cam(cx,cy,z,()=>{bg(cx,cy,k);if(o.back)o.back(k);actors.forEach((q,j)=>q.draw?q.draw(k):doll(k,q,j));if(o.front)o.front(k)},o.shake?o.shake(k):0,k.t);k.mode=mode;return mode};
const wrap=(s,n)=>{const o=[''];for(const w of s.split(' ')){if((o[o.length-1]+' '+w).length>n&&o[o.length-1])o.push('');o[o.length-1]=(o[o.length-1]+' '+w).trim()}return o};
const caption=l=>{const L=wrap(l.x,38),y=692-(L.length-1)*34,n=NAME[l.who]??l.who;if(n)text(n,480,y-37,24,COL[l.who],{ink:7,f:'LO'});L.forEach((s,i)=>text(s,480,y+i*34,31,'#fff',{ink:9,f:'LO'}))};
const paint=st=>t=>{const S=st.SHOTS,i=max(0,S.findIndex(s=>t<s.b)),s=t>=st.LEN?S[S.length-1]:S[i],k=kit(st,s,t),g=F.g;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';fill('#000');s.draw(k);g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;
 if(s.wipe){const v=k.u/.4;if(v<1)shape([[-300+v*1500,-10],[1400,-10],[1400,730],[-500+v*1500,730]],'#120818',0)}const nx=S[i+1];if(nx&&nx.wipe&&s.b-t<.35){const v=1-(s.b-t)/.35;shape([[-10,-10],[v*1400,-10],[v*1400-200,730],[-10,730]],'#120818',0)}
 if(s.flash&&k.u<.16)fill('#fff',1-k.u/.16);if(k.saying&&!s.nocap)caption(k.saying);return F.C};
module.exports={...F,get g(){return F.g},shot,talk,doll,paint,caption,COL};
