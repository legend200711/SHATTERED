const fs=require('fs');const[,,out,f,title,...cap]=process.argv;process.env.EP='sh'+process.pid;const P='ep/'+process.env.EP+'.txt';fs.writeFileSync(P,'title T\n'+fs.readFileSync(f,'utf8'));
const S=require('./stage.js'),K=require('./kit.js');let o;try{o=S.load()}finally{fs.unlinkSync(P)}
const w=940,h=705,c=K.createCanvas(1920,1650),x=c.getContext('2d');x.fillStyle='#15102e';x.fillRect(0,0,1920,1650);
o.scenes.forEach((s,i)=>{const m=S.paint(s.t0+(s.t1-s.t0)*.85),X=13+i%2*954,Y=112+(i>>1)*768;x.drawImage(m,X,Y,w,h);K.use(x);K.text(cap[i],X+w/2,Y+h+42,34,'#fff',{f:'RU',max:w-20})});
K.use(x);K.text('SHADOW FORCE 6',40,76,46,'#ffd86a',{a:'left',ink:8});K.text(title,1880,76,46,'#fff',{a:'right',ink:8});fs.writeFileSync(out,c.toBuffer('image/jpeg',90));
