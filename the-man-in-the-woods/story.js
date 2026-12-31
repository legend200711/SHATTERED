// What happens when. EP=1 node story.js prints the whole movie as JSON; the shots are in s1.js.
// Every shot is [id, mood, ...steps]: a number is seconds without words, a string is a line. Moods that end in _ are slow.
// V = Chris telling the story, I = Chris as a boy, C = Chris as a teenager, A = Chris grown up, O and F = his parents, M = Maria as a teenager, G = Maria grown up,
// K = Marcus, D = Dee, N = Sam, U = his own voice on the phone and under the bed, Q = Chris in the chair, H = whoever stands at the door, T = the voice.
const fs=require('fs'),BAR=3.6,EP=process.env.EP||'1';
const T={};
for(const f of fs.readdirSync(__dirname).filter(f=>/^s\d+\.js$/.test(f)))Object.assign(T,{[f.slice(1,-3)]:require('./'+f)});
const vf=`${__dirname}/c${EP}/voice.json`,V=fs.existsSync(vf)?JSON.parse(fs.readFileSync(vf)):{};
let t=0;const SHOTS=T[EP].map(([id,mood,...st])=>{const a=t,L=[],SLOW=/_$|quiet|title/.test(mood)||!st.some(x=>typeof x==='string')?1.25:1;for(const s of st){if(typeof s==='number')t+=s*SLOW;else if(typeof s==='object')t=Math.max(t,a+s.bar*BAR);else{const v=V[s]||{dur:.35+s.length*.06,mouth:[]};if(!V[s])console.error('no voice yet:',s);L.push({key:s,who:s[0],x:s.slice(2),t,dur:v.dur,mouth:v.mouth});t+=v.dur}}return{id,mood,a,b:t,L}});
module.exports={EP,SHOTS,BAR,LEN:Math.round(t*24)/24};
if(require.main===module)console.log(JSON.stringify({EP,SHOTS,BAR,LEN:module.exports.LEN}));
