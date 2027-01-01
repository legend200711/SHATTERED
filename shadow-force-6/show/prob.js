// frames spread over the whole film, to find a picture that will not draw: node prob.js k n
const S=require('./stage.js'),o=S.load(),[k,n]=process.argv.slice(2).map(Number);let c=0,b=0;const e={};for(let t=k*1.3/n*1;t<o.len;t+=1.3){c++;if((c%n)!==k)continue;try{S.paint(t)}catch(x){b++;e[x.message]=(e[x.message]||'')+' '+t.toFixed(1)}}console.log(k,c,b,JSON.stringify(e))
