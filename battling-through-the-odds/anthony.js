// Anthony: the friend under Night Fang's mask (his name is Chris too, everybody calls him Anthony). Not seen or named before the mask comes off.
const K=require('./fang.js');const{fig,HEAD,L,CIV,limb,shape,clip,ell,line,at,glow,text,human,INK,P,R,sin,cos,max,min}=K;
const base={skin:'#dba27c',skin2:'#b97c58',hair:'#17131a',hair2:'#4a4250',iris:['#2a140c','#7a4526']};
L.ANT={...base,top:'#8d93a6',top2:'#666c82',trim:'#3f5fae',belt:null,plain:1,wrap:'#8d93a6',wrap2:'#666c82',legs:['#2f3650','#20253a'],shoe:'#f4f4f4',slim:1.36};
L.ANTF={...L.FANG,...base,slim:1.3,scarf:null,cape:1,scarf2:'#1b1428'};
const face=(c,e,t)=>at(0,6,[1.14,1.06],()=>{
 // short hair behind the ears
 shape([[-62,26],[-80,0],[-78,-50],[-50,-60],[-50,10]],c.hair);
 const J=[[-66,22],[-66,64,-38,86],[-10,106,28,104],[62,102,76,72],[84,44,74,22]];shape([...J,[0,-20]],c.skin,7);human(c,{...e,m:0,grit:0,sad:0});shape([[-64,38],[-62,66,-37,84],[-10,102,28,100],[60,98,73,70],[80,50,72,38]],c.skin,0);shape([[-64,38],[-62,66,-37,84],[-20,96,-4,98],[-30,80,-40,38]],c.skin2,0);shape([[65,24],[74,20],[80,30],[78,44],[62,44]],c.skin,0);shape([[-64,26],[-50,30],[-46,44],[-62,44]],c.skin2,0);ell(-64,14,13,20,c.skin,0,3);
 // goatee: moustache, two lines down, full chin
 shape([[-4,62],[0,50,16,46],[32,42],[48,46,64,48],[70,58,68,72],[62,98,28,103],[-2,102,-8,80],[-8,70,-4,62]],c.hair,0);
 shape([[6,58],[18,51,32,52],[46,50,58,55],[62,68,56,76],[44,80,32,79],[14,80,6,70],[4,64,6,58]],c.skin,0);shape([[24,77],[32,80,42,76],[38,88],[28,88]],c.hair,0);at(0,6,1,()=>{
 const m=e.m||0;if(m>.1){const q=[[12,54],[32,51],[50,53],[46,56+m*20,32,58+m*20],[16,56+m*18,12,54]];shape(q,'#6d1622',2.6)}
 else{shape([[14,56],[24,50,32,54],[40,50,50,55],[42,66,30,66],[20,65,14,56]],'#b8655c',0);line(e.happy?[[12,54],[32,63,52,52]]:e.sad?[[14,60],[32,53,50,59]]:[[13,57],[32,59,51,56]],3.6,INK)}
 });for(const[x,y]of[[0,84],[12,94],[28,98],[44,94],[56,84]])line([[x,y-5],[x+1,y+2]],2,c.hair2);
 // heavy, calm eyes and strong brows
 if(!e.shut){line([[-17,-7],[2,-17,22,-6]],9,c.skin2);line([[-18,-3],[2,-13,23,-2]],6,INK);line([[40,-6],[54,-16,68,-5]],8,c.skin2);line([[39,-2],[54,-12,69,-2]],6,INK)}
 const a=e.sad?-5:e.angry?8:0;shape([[-26,-26-a*.4],[-8,-42,12,-38],[26,-34+a],[24,-25+a],[0,-31,-26,-26-a*.4]],c.hair,0);shape([[38,-34+a],[54,-44,76,-28-a*.4],[56,-33,40,-25+a]],c.hair,0);
 // the nose is a little wider
 line([[28,33],[32,40],[40,37],[48,41],[54,34]],3.2,'#0009');
 // hair on top: short and messy, one tuft standing up
 const w=sin(t*3)*3,h=[[-66,6],[-78,-8],[-82,-36],[-90,-44],[-78,-58],[-82,-72],[-64,-76],[-60,-90],[-40,-90],[-32,-102],[-16,-97],[-6,-122+w],[6,-101],[20,-124-w],[28,-99],[46,-98],[50,-88],[68,-82],[68,-70],[82,-60],[74,-50],[84,-34],[76,-12],[70,-36],[62,-60],[50,-56],[40,-64],[26,-57],[14,-66],[0,-57],[-14,-62],[-28,-52],[-44,-54],[-54,-26],[-57,8]];
 shape(h,c.hair,4);for(const[x,y]of[[-60,-62],[-36,-74],[-10,-80],[18,-82],[44,-76]])line([[x-8,y+8],[x-2,y-8,x+8,y-12]],4,c.hair2);ell(-64,14,12,19,c.skin,0,3);line([[-68,8],[-60,14],[-66,22]],3,c.skin2)});
HEAD.ANT=face;HEAD.ANTF=face;
// his hand: two fingers, the star and LEGEND. s=1 is about 300 high
const peace=(x,y,s,a=0,flip)=>at(x,y,[s*(flip?-1:1),s],()=>{const S=base.skin,D=base.skin2;limb([[0,210,48],[0,90,46]],S,D);limb([[-26,-10,21],[-58,-96,18],[-76,-168,15]],S,D);limb([[16,-14,21],[40,-104,18],[56,-180,15]],S,D);shape([[-60,10],[-62,-34,-20,-34],[40,-40],[66,-30,64,20],[62,80,46,110],[0,126,-46,110],[-62,70,-60,10]],S,4);for(const[q,r]of[[30,-26],[52,-10]])ell(q,r,17,15,S,.3,3.4);limb([[-52,60,17],[-70,20,15],[-66,-12,13]],S,D);shape([[-46,4],[-10,-18],[26,-16],[54,6],[56,70,42,104],[0,120,-42,104],[-52,60,-46,4]],S,0);ell(-79,-178,8,9,'#eab9a0',-.4,2);ell(59,-191,8,9,'#eab9a0',.3,2);const T='#26344c';at(-45,-62,1,()=>{for(let i=0;i<6;i++)line([[cos(i*P/3)*4,sin(i*P/3)*4],[cos(i*P/3)*11,sin(i*P/3)*11]],3,T)});const g=K.g;g.save();if(flip)g.scale(-1,1);text('LEGEND',2,42,30,T,{ink:0,f:'LO'});g.restore();ell(2,86,15,15,S,0,0);g.strokeStyle=T;g.lineWidth=3;g.beginPath();g.arc(2,86,14,0,7);g.stroke();ell(-3,82,2,3,T);ell(7,82,2,3,T);line([[-4,90],[2,96,8,90]],2.4,T)},a);
module.exports={...K,get g(){return K.g},peace};
