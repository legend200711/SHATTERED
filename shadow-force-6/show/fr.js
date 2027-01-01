// frames of scenes whose set starts with a word: node fr.js out.png word n
process.env.EP=process.env.EP||'10';const S=require('./stage.js'),K=require('./kit.js'),fs=require('fs');const o=S.load(),[,,out,w,n]=process.argv;const T=[];for(const s of o.scenes)if(String(s.name)===w)for(let i=0;i<+n;i++)T.push(s.t0+(s.t1-s.t0)*(i+.3)/+n);
const N=+n,c=K.createCanvas(N*320,Math.ceil(T.length/N)*240),x=c.getContext('2d');T.forEach((t,i)=>x.drawImage(S.paint(t),i%N*320,(i/N|0)*240,320,240));fs.writeFileSync(out,c.toBuffer('image/png'));console.log(T.length);
