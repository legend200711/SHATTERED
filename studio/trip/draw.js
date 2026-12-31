// Paints episode EP (3 to 12). Characters come from ../draw2.js (episode 2) and props.js; places are in sets.js, gags in gags.js.
const fs=require('fs'),Module=require('module');const EP=+process.env.EP;const MV=EP>20&&EP<40;if(!(EP>2&&EP<13)&&!MV)throw Error('Set EP=3 to EP=12, or 21 to 29 for the movie, 31 and up for the commercials');
const two=fs.readFileSync(__dirname+'/../draw2.js','utf8'),oneLine=n=>two.split('\n').find(l=>l.startsWith('function '+n+'(')||l.startsWith('const '+n+'='));
let base=two.split('// ═════ SCENES')[0]+['inside','card','subs','runner','space','cabinet'].map(oneLine).join('\n')+'\n';
const swap=(a,b,all)=>{if(!base.includes(a))throw Error('draw2.js changed: '+a);base=all?base.split(a).join(b):base.replace(a,b)};
swap("{LINES,GETS,CALLS}=require('./story2.js')","STORY=require('./trip/story.js')("+EP+"),{LINES,GETS,CALLS,SCENES,EV,LEN}=STORY,EP="+EP);swap('./voice2.json','./voice'+EP+'.json');
swap("'SIS'","'MARIA'",true);swap('SIS:{','MARIA:{');
swap("l[0]!==who)return 0","l[0]!==who&&l[0]!=='EVERYONE')return 0");
swap("else if(n==='CACTUS')at(","else if(PAL[n])PAL[n](x,y,s,t,o);else if(n==='CACTUS')at(");
swap("else ch(n,x,y+252*k*1.1,1.28*k,{t})","else if(PP[n])PAL[n](x+PP[n][0]*k,y+PP[n][1]*k,PP[n][2]*k,t,{});else ch(n,x,y+252*k*1.1,1.28*k,{t})");
swap("String(k+1),0,22,88","String(EP+1),0,22,88");
swap("if(c0.style==='long')rr(-52,hy-30,104,98,30,hair)","if(c0.style==='long')for(const d of[-1,1])rr(d*42-17,hy-24,34,96,16,hair)");
if(MV)swap("c:{...LOOK[n],...o.c}});","c:{...LOOK[n],...o.c}}),HAT[n]&&HAT[n](x,y+(o.bob||0)*s,s,t);");
const m=new Module(__dirname+'/../episode.js',module);m.filename=__dirname+'/../episode.js';m.paths=module.paths;
m._compile(base+['props','sets','gags',...(MV?['../movie/places','../movie/action',...(EP>30?['../ads/look']:[])]:[])].map(f=>fs.readFileSync(`${__dirname}/${f}.js`,'utf8')).join('\n'),m.filename);module.exports=m.exports;
