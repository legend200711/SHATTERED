// What happens when. Every shot is [id, mood, ...steps]: a number is seconds without words, a string is a line. Moods that end in _ are slow.
// There is no narrator. C = Chris, M = Maria, D = Dee, X = a child.   node story.js prints JSON
const fs=require('fs'),BAR=3.6,EP='4';
const S=[
['card','quiet',7.5],
['wet4','bath',6.4],
['loud','bath',.5,'C:I used all the hot water!',1],
['silence','bath',4.6],
['knock4','hall4',3.2,'C:Maria? You alive?',1.3,"M:I'm watching this.",1],
['tv4','hall4',.4,"C:The TV's in the living room.",3.2],
['tired4','hall4',.5,"M:I'm just tired.",5.6],
['title','title',9],
['toast1','cook',6.6],
['list1','cook',6.6],
['toast2','cook',4.6],
['alarm','cook',3.6,'C:Shh. Shh! Stop it.',2.8],
['tray','her',4.6,"C:Okay. I've got breakfast, I've got a breathing thing, and I've got a playlist.",.8],
['mood4','her',.5,"M:What's the candle for?",.6,'C:Mood.',1.2,'M:Chris.',.7],
['walk4','her',.3,'C:Or we could go for a walk! It says walking helps. It says it here.',1.3],
['banana','her',.8,"M:Chris. I can't do a walk. I can't do a banana.",2.8],
['please','her',.8,"M:You're being very loud, and very nice. Please stop.",2.6],
['candle','her',5],
['worse','dcall',3.8,"C:I'm making it worse.",.7,'D:What did you do?',1,'C:I printed something.',.8,'D:Oh, no.',1.4],
['whatdo','dcall',1,'C:What do I do, Dee? She always knows what to do.',.9,'D:What does she do for you?',2.2],
['think4','warm_',8],
['sits4','dcall',1.2,'C:Nothing. She just... sits there.',1.3,'D:Huh.',1.5,'C:Yeah. Okay. Yeah.',1.8],
['sitdown','her_',8],
['tick4','her_',7],
['shadow4','her_',2,'C:How long has that been there?',.9,'M:What?',1.4,'C:Nothing. I see it.',3],
['ifstop','her_',1.4,'M:If I stop, who does it?',1,'C:Does what?',1.4,'M:All of it. The rent. The Thursday. You.',3],
['list','her_',.7,"C:I'm on the list?",1.6,"M:You're not on it. You're why I made it.",3.2],
['close4','her_',1.4,'C:Is it one of the close ones?',3,"M:No. It's just heavy.",1.2,'C:Okay. Thank you for telling me which one.',.9],
['myline','her_',.3,"M:That's my line.",.6,'C:I know. It worked on me.',2.8],
['ring4','her2',4.4,'M:I have to get that.',.6,"C:You're off today.",.5,'M:They always call.',1],
['give4','her2',4.6],
['sir','her2',.6,"C:Hi, this is Maria's brother. She's not available.",1.6,'C:No.',1.3,'C:No. ',1.66],
['toast4','her2',.3,"C:Sir, I've burned four pieces of toast today. I'm not afraid of you.",1,'C:Okay. Bye.',1.2],
['laugh4','her2',10],
['couch4','couch',5.2,'C:You want to talk, or you want the mop?',1,'M:The mop.',3.2],
['toastq','couch',1,'M:Is there any toast?',1,'C:There is so much toast.',2],
['party','party',7.6,"X:Is that the music man? He's not tall!",1.6],
['laughp','couch',6],
['two4','eve_',6.4,"M:You didn't fix anything, you know.",1.3,'C:I know.',1.6,'M:Good job.',5.6],
['end','quiet',14]];
const V=fs.existsSync(__dirname+'/voice.json')?JSON.parse(fs.readFileSync(__dirname+'/voice.json')):{};
let t=0;const SHOTS=S.map(([id,mood,...st])=>{const a=t,L=[],SLOW=/_$|quiet|title/.test(mood)||!st.some(x=>typeof x==='string')?1.25:1;for(const s of st){if(typeof s==='number')t+=s*SLOW;else{const v=V[s]||{dur:.35+s.length*.06,mouth:[]};if(!V[s])console.error('no voice yet:',s);L.push({key:s,who:s[0],x:s.slice(2),t,dur:v.dur,mouth:v.mouth});t+=v.dur}}return{id,mood,a,b:t,L}});
module.exports={EP,SHOTS,BAR,LEN:Math.round(t*24)/24};
if(require.main===module)console.log(JSON.stringify({EP,SHOTS,BAR,LEN:module.exports.LEN}));
