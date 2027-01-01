// Works out when everything in an episode happens. epNN.js exports {title, shots:[shot(name,{mood,...},[items],draw)]}
//   'C: words'                  a spoken line; its length comes from the recorded voice (voiceNN.json)
//   ['name',seconds,'fx@0.5 …'] something happens; '+name' does not hold up what follows
//   0.8                         a pause
const fs=require('fs');const WHO={C:'CHRIS',M:'MARIA',S:'SHADOW',X:'SALEM',Z:'ZOMBIE',N:'NINJA',D:'DRAGON',d:'DRAGONET',V:'VENDOR',G:'GIRL',T:'TIGER',t:'CUB',B:'BOTH',A:'NARRATOR',I:'DIEGO',J:'JADE',K:'MARCUS',Q:'STING',q:'STINGY',F:'FIVE',R:'CROW',r:'CROWB',W:'DRAKE'};
module.exports=ep=>{if(ep>40)return require('./ads.js')(ep);const id=String(ep).padStart(2,'0'),E=require(`./ep${id}.js`),f=`${__dirname}/voice${id}.json`,V=fs.existsSync(f)?JSON.parse(fs.readFileSync(f)):{};
 let t=0;const LINES=[],FX=[],SHOTS=[];const r=v=>+v.toFixed(3);
 for(const s of E.shots){const a=t,B={},own=[];t+=s.lead??.25;for(const it of s.items){if(typeof it==='number')t+=it;else if(typeof it==='string'){const w=WHO[it[0]],x=it.slice(3),v=V[w+'|'+x],d=v?v.dur:Math.max(.9,x.length*.06+.3),l={who:w,t:r(t),d,x,mouth:v?v.mouth:null};LINES.push(l);own.push(l);t+=d+(s.gap??E.gap??.54)}
   else{let[n,d,fx]=it,free=n[0]==='+';if(free)n=n.slice(1);B[n]={a:r(t),b:r(t+d)};for(const q of(fx||'').split(' ').filter(Boolean)){const[m,o]=q.split('@');FX.push({n:m,t:r(t+(+o||0))})}if(!free)t+=d}}
  t+=s.tail??.4;SHOTS.push({...s,a:r(a),b:r(t),B,lines:own})}
 return{ep,title:E.title,LINES,FX,SHOTS,LEN:r(t)}};
if(require.main===module){const s=module.exports(+process.argv[2]);console.log(JSON.stringify({len:s.LEN,title:s.title,lines:s.LINES.map(l=>({who:l.who,t:l.t,x:l.x,d:l.d})),fx:s.FX,shots:s.SHOTS.map(q=>({n:q.n,mood:q.mood,a:q.a,b:q.b,B:q.B}))}))}
