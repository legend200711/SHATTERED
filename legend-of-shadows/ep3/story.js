// What happens when. Every shot is [id, mood, ...steps]: a number is seconds without words, a string is a line, {bar:n} waits for bar n of the song.
// There is no narrator. C = Chris, S = Chris recording his song, M = Maria, D = Dee, B = Ms. Bell, the counselor.   node story.js prints JSON
const fs=require('fs'),BAR=3.6;
const S=[
['card','quiet',7.5],
['teeth','bath',5.5,'M:Why is it so quiet in there?',.5,"C:I'm brushing my teeth.",.6],
['hum','bath',.4,'M:You always hum.',3.4,'M:Thank you.',.7],
['day','bath',.3,"M:It's Thursday. Ten o'clock.",.5,'C:I know what day it is.',.4,'M:What day is it?',1.5,'C:You just told me.',1.8],
['title','title',9],
['flyer','kitchen',4,'D:Birthday boy wants a flyer. I need a picture of you.',.6,'C:Use a green heart.',.5],
['seven','kitchen',.4,"D:He's turning seven. He wants to know what the music man looks like.",.7,'C:Tell him tall.',.5],
['tall','kitchen',.4,'D:Are you tall?',1,'C:Tell him tall, Dee.',2],
['selfie','self',11],
['whois','self',7.5,'C:Who is that?',3.4],
['visor','car',6.5,"M:That's the third time.",.7,"C:Sun's in my eyes.",.8,"M:It's raining.",3.4],
['smart','car',1.4,"M:You don't have to say anything smart in there.",.7,"C:Good. I didn't bring anything smart.",2.4],
['wait','wait',6.5],
['form','wait',.8,'C:Over the last two weeks, how often have you felt bad about yourself?',.8,"C:There's four boxes.",.5,'M:Pick one.',.9],
['depends','wait',1,"C:There's no box for \"it depends who's looking.\"",2.6],
['polite','wait',1.4,'M:You put "not at all" for everything.',1,'C:I was being polite.',1.6],
['erase','wait',8],
['fish','wait',3,"M:You think he's okay?",1.2,"C:He's by himself in a waiting room.",1,'M:So, no.',2.8],
['office','talk',4.5,'B:Who wants to start?',3.6],
['morning','talk',.6,'B:What was this morning like?',.7,'C:Fine.',2.8,'C:I put a towel over the mirror.',1.8],
['isnt','talk',.6,"B:What happens when it isn't there?",2.4,"C:I see a guy, and I know he's me. Like I know my address.",1.3,"C:But I don't...",1.1,"C:I don't recognize him.",2.8],
['think','talk',.6,'B:What do you think when you look at him?',2.6,"C:That he looks tired. And everybody's being nice to him.",3.8],
['nice','talk',1,"M:I'm not being nice to you.",1.1,"C:I know. That's why I like you.",2.2],
['ten','talk',1,"B:You don't have to like him today. Could you look at him for ten seconds, and leave the towel off?",1,"C:That's the homework?",.5,"B:That's the homework.",1],
['five','talk',.5,'C:Ten whole seconds.',.9,'B:Start with five.',2.4],
['park','lot',6,'C:Did you say anything while I was filling out the insurance?',1.4],
['cry','lot',1,'M:I said I cry in this car.',1.1,'C:This one?',.7,'M:This seat.',3],
['fry','lot',4.4,'M:This is a serious fry.',.7,"C:It's a serious car.",.8],
['click','lot',9],
['msg','night',8],
['whos','night',1.4,"C:Who's that?",.9,"M:That's you, dummy.",1,'C:When?',1,'M:Today.',4],
['down','mirror',8],
['count','mirror',2,'C:One.',1.2,'C:Two.',1.3,'C:Three.',1.5,'C:Four.',5,'C:Five.',3],
['six','mirror',5,'C:Six.',4],
['note','note',7.5],
['end','quiet',14]];
const V=fs.existsSync(__dirname+'/voice.json')?JSON.parse(fs.readFileSync(__dirname+'/voice.json')):{};
const CALM=/self|talk|night|mirror|title|note/; // pauses are longer in quiet scenes and in shots without words
let t=0;const SHOTS=S.map(([id,mood,...st])=>{const a=t,L=[],SLOW=CALM.test(mood)||!st.some(x=>typeof x==='string')?1.25:1;for(const s of st){if(typeof s==='number')t+=s*SLOW;else if(typeof s==='object')t=Math.max(t,a+s.bar*BAR);else{const v=V[s]||{dur:.35+s.length*.06,mouth:[]};L.push({key:s,who:s[0],x:s.slice(2),t,dur:v.dur,mouth:v.mouth});t+=v.dur}}return{id,mood,a,b:t,L}});
module.exports={SHOTS,BAR,LEN:Math.round(t*24)/24};
if(require.main===module)console.log(JSON.stringify({SHOTS,BAR,LEN:module.exports.LEN}));
