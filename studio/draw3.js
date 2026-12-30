// Episode 3 draws with episode 2's characters, props and helpers: everything in draw2.js above its scenes,
// followed by scenes3.js. Maria was called SIS until episode 2.
const fs=require('fs'),Module=require('module');
const two=fs.readFileSync(__dirname+'/draw2.js','utf8'),oneLine=n=>two.split('\n').find(l=>l.startsWith('function '+n+'('));
let base=two.split('// ═════ SCENES')[0]+['inside','card','subs'].map(oneLine).join('\n')+'\n';
const swap=(a,b,all)=>{if(!base.includes(a))throw Error('draw2.js changed: '+a);base=all?base.split(a).join(b):base.replace(a,b)};
swap("{LINES,GETS,CALLS}=require('./story2.js')","{LINES,GETS,CALLS,SC,E}=require('./story3.js')");swap('voice2.json','voice3.json');
swap("'SIS'","'MARIA'",true);swap('SIS:{','MARIA:{');
swap("l[0]!==who)return 0","l[0]!==who&&l[0]!=='EVERYONE')return 0");
swap("else if(n==='CACTUS')at(","else if(PAL[n])PAL[n](x,y,s,t,o);else if(n==='CACTUS')at(");
swap("else ch(n,x,y+252*k*1.1,1.28*k,{t})","else if(n==='PIDGE')PAL.PIDGE(x-4*k,y+78*k,1.02*k,t,{});else if(n==='MAPLE')PAL.MAPLE(x,y+300*k,1.12*k,t,{});else ch(n,x,y+252*k*1.1,1.28*k,{t})");
swap("String(k+1),0,22,88","String(k+5),0,22,88");
// long hair falls beside the face, not under the chin
swap("if(c0.style==='long')rr(-52,hy-30,104,98,30,hair)","if(c0.style==='long')for(const d of[-1,1])rr(d*42-17,hy-24,34,96,16,hair)");
const m=new Module(__dirname+'/episode3.js',module);m.filename=__dirname+'/episode3.js';m.paths=module.paths;
m._compile(base+fs.readFileSync(__dirname+'/scenes3.js','utf8'),m.filename);module.exports=m.exports;
