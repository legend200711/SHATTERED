// Three 30-second trailers: real shots of the movie and a last card with the channel. AD=1 to 3 picks one, see README.md.
// The script is approved word for word, so there is no announcer: every word spoken here is from the movie.
// A clip is [shot, from, to]: seconds into the shot, or 'n+s' = s seconds from the start (from) or the end (to) of its line n.
const LEN=30;
const ADS={
1:{big:'Stay away from the woods.',clips:[['warn','0-.2','0+.35'],['curt','0-.9','0+.35'],['never','1-.25','1+.35'],['cabin',1,3.3],['open','0-.15','0+.3'],['lampf',4.3,6.7],['bench','1-.15','1+.3'],['field',4.4,6.4],['poster',3,4.6]]},
2:{big:'Don\'t knock back.',clips:[['c159',6,7.8],['kn1',5.3,'0+.45'],['foot2',3.2,5.2],['eyes',0,3.1],['ankle','0-.2','0+.3'],['under11','0-.3','0+.3'],['knockb','0-.15','0+.35']]},
3:{big:'Don\'t let it see you.',clips:[['setup','0-.15','0+.3'],['crawl',5.5,8.2],['watch15','0-.15','0+.3'],['ring','0-2.1','0+.5'],['cry','0-.15','0+.3'],['cry','1-.2','1+.35'],['hand17',5.5,7.6],['see16','0-.2','0+.35']]}};
const build=n=>{const F=require('./film.js'),M=ADS[n],S=Object.fromEntries(F.SHOTS.map(s=>[s.id,s]));let t=0;const C=[],LINES=[],r=v=>+v.toFixed(3);
 const at=(s,x,end)=>{if(typeof x==='number')return s.a+x;const m=/^(\d)([+-][.\d]+)$/.exec(x),l=s.L[m[1]];return l.t+(end?l.dur:0)+ +m[2]};
 for(const[id,x,y]of M.clips){const s=S[id],a=at(s,x),b=at(s,y,1);if(a<s.a-.01||b>s.b+.01)throw Error(id+' is longer than its shot');
  for(const l of s.L)if(l.t<b&&l.t+l.dur>a){if(l.t<a||l.t+l.dur>b)throw Error(`"${l.x}" is cut off`);LINES.push({x:l.x,t:r(t+l.t-a),dur:l.dur})}
  C.push({id,from:r(a),t:r(t),d:r(b-a)});t+=b-a}
 if(t>LEN-5)throw Error('no room for the last card: '+r(t));
 return{LEN,CLIPS:C,LINES,card:r(t),SHOTS:C.map(c=>({a:c.t,b:c.t+c.d})).concat({a:t,b:LEN}),paint:q=>{const c=C.find(c=>q<c.t+c.d-1e-6);return c?F.paint(c.from+q-c.t):F.adCard(q-t,M.big)}}};
module.exports=build;
if(require.main===module){const A=build(+process.env.AD);console.log(JSON.stringify({card:A.card,clips:A.CLIPS,lines:A.LINES}))}
