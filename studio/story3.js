// Season 1, Episode 3: a four-week trip, and Maria's birthday.
// June 11 leave home, week 1 the drive up, weeks 2 and 3 with Maple (Canada Day is July 1), week 4 the drive home, July 9.
// Each scene has a start and an end; its lines are spread evenly in between.
// [who, text, pause after, tag] or ['GET', item, title, subtitle] or ['CALL', who, number]
const SCENES=[
['title',0,12,2,[]],
['yard',12,50,3.2,[['MARIA',"Mail's here! All the way from Canada!",0,'mail'],['CHRIS',"It's from Maple! Our pen pal!"],['SHADOW',"The moose? She can WRITE?"],['MARIA',"She says: come visit for Canada Day!",0,'letter'],['CHRIS',"How long does it take to get there?"],['MARIA',"One week there. FOUR weeks in all!"],['SHADOW',"Four weeks? I call the window seat!"],['CACTUS',"Already took it.",0,'cactus'],['MARIA',"And Salem goes everywhere with us.",0,'salem'],['SALEM',"Meow."]]],
['map0',50,56,2,[]],
['bus1',56,95,1,[['CHRIS',"Rosa! Ace! Timber! Polo! Everybody in?"],['TIMBER',"I brought ONE small bag.",0,'bag'],['MARIA',"We just have to be home by July 9th."],['ACE',"Why? What's July 9th?"],['MARIA',"Oh... nothing. Just a day.",.4],['CHRIS',"Guess what? It's her BIRTHDAY!",0,'psst'],['ROSA',"Then let's throw a surprise party!"],['SHADOW',"One souvenir from every stop. All for her."],['CHRIS',"Deal. Nobody tell Maria."],['SALEM',"Meow.",0,'meow'],['SHADOW',"That means you too, Salem."]]],
['drive1',95,101,2,[]],
['motel',101,107,1.6,[['MARIA',"First stop: Memphis! First motel!"]]],
['room',107,131,1.2,[['CHRIS',"Two beds. Nine of us."],['TIMBER',"I will take the floor.",1.2,'floor'],['ROSA',"Good night, everybody!",.3,'night'],['SHADOW',"Okay, who keeps doing that?",.2,'switch'],['SALEM',"Meow.",.2],['CHRIS',"Good night, Salem."]]],
['waffles',131,170,1.2,[['DOT',"Good morning! Who wants waffles?"],['TIMBER',"I want ALL the waffles."],['DOT',"I'm Dot. Welcome to my motel!"],['CACTUS',"Just water for me. A LOT of water."],['ACE',"Watch this! Waffle flip!",1.6,'flip'],['SHADOW',"Who put a hat on me?",0,'hat'],['MARIA',"Best breakfast EVER."],['DOT',"Take a key chain, hon. Remember me!"],['GET','key','A MOTEL KEY CHAIN','from Dot in Memphis']]],
['map1',170,176,2,[]],
['arch',176,212,1.5,[['CHRIS',"St. Louis! Look at that arch!"],['ACE',"World's biggest basketball hoop."],['POLO',"World's biggest duck door."],['MARIA',"Let's ride to the very top!",.6],['SHADOW',"I can see the whole world from here!",0,'top'],['TIMBER',"I am NOT looking down."],['ROSA',"Look! They sell snow globes!",0,'shop'],['CHRIS',"Quick! While she's not looking!"],['GET','globe','A SNOW GLOBE','from St. Louis']]],
['map2',212,218,2,[]],
['chicago',218,276,1.5,[['MARIA',"Chicago! Stay together, everybody!"],['PIDGE',"Hey! You tourists? You need a guide!",0,'pidge'],['CHRIS',"You're a pigeon."],['PIDGE',"I'm Pidge! Best guide in the city!"],['PIDGE',"This is the train. It is LOUD!",.8,'train'],['PIDGE',"And THIS is deep dish pizza!",0,'pizza'],['TIMBER',"It is not a pizza. It is a POOL."],['SALEM',"Meow.",.4,'steal'],['CHRIS',"Hey! Salem took my slice!"],['PIDGE',"Here's a lucky feather for the road."],['GET','feather','A LUCKY FEATHER','from Pidge in Chicago'],['MARIA',"Can we save your number, Pidge?",0,'back'],['CALL','PIDGE','555-0145']]],
['motels',276,282,1,[]],
['map3',282,288,2,[]],
['falls',288,317,1.3,[['MARIA',"Niagara Falls! Half of it is in Canada!"],['SHADOW',"Is it supposed to be this LOUD?"],['POLO',"Finally. A proper bathtub."],['CHRIS',"Ponchos on! Here comes the splash!",2.2,'splash'],['TIMBER',"My hair took me HOURS.",0,'puff'],['SHADOW',"You look like a giant puffball."],['MARIA',"Next stop: CANADA!"]]],
['map4',317,323,2,[]],
['cabin',323,349,2,[['MAPLE',"You made it! Welcome to Canada!"],['CHRIS',"Maple! You're taller than your letters!"],['MAPLE',"This is Beau. He builds everything."],['BEAU',"Built the dock. Built the cabin, eh."],['MAPLE',"Pancakes, with REAL maple syrup!",0,'cakes'],['TIMBER',"I live here now."]]],
['canoe',349,384,1.2,[['ACE',"Canoe race! Losers wash the dishes!"],['MARIA',"Paddle! Paddle! PADDLE!",1.2,'paddle'],['POLO',"I win. I am a duck.",.5,'win'],['BEAU',"We made you some maple syrup, eh?",0,'shore'],['GET','syrup','MAPLE SYRUP','from Maple and Beau'],['MARIA',"And we're saving your number!"],['CALL','MAPLE','555-0167']]],
['fire',384,410,1.6,[['MAPLE',"Happy Canada Day, everybody!"],['ROSA',"Look at all those colors!"],['MARIA',"This is the best trip of my life."],['CHRIS',"And it's not over yet."],['SHADOW',"Only eight days left. Not a word!",0,'psst2'],['SALEM',"Meow."]]],
['map5',410,416,2,[]],
['concert',416,474,1.5,[['CHRIS',"Nashville! And look who's playing!"],['MARIA',"The Swamp Stars? NO WAY!"],['GATOR',"Evenin', Nashville! Ready to dance?",0,'start'],['SHADOW',"It's Gator! From our first road trip!"],['ALIEN',"AND ME. I BROUGHT THE LIGHTS.",4.5,'lights'],['GATOR',"Somebody special is here. Maria!",0,'call'],['MARIA',"Me? On STAGE?"],['CHRIS',"Go, Maria, go!",7,'stage'],['GATOR',"You earned this, superstar!",0,'done'],['GET','tee','A CONCERT T-SHIRT','from Gator in Nashville']]],
['map6',474,480,2,[]],
['bus2',480,512,1.2,[['MARIA',"Four weeks! We are home in San Antonio!"],['MARIA',"So... today is July 9th."],['CHRIS',"Is it? Huh."],['SHADOW',"Never heard of it."],['MARIA',"...Never mind.",.6,'sad'],['SALEM',"Meow.",0,'nuzzle'],['MARIA',"At least YOU remembered, Salem."],['CHRIS',"Can we stop at the River Walk?",0,'ask']]],
['party',512,564,2,[['MARIA',"Why is it so dark down here?",.8],['EVERYONE',"SURPRISE!",1,'surprise'],['MARIA',"You REMEMBERED!"],['CHRIS',"We planned it the whole way!"],['SHADOW',"A souvenir from every stop. All for you."],['PIDGE',"I flew here! My wings are tired."],['MAPLE',"And I brought pancakes!"],['GRANNY',"I brought my guitar, sweetheart."],['EVERYONE',"Happy birthday, Maria!",.3,'cake'],['CHRIS',"Make a wish!"],['MARIA',"I don't need to. It came true.",2,'wish']]],
['photo',564,584,1.2,[['SHADOW',"Everybody squeeze in!"],['CHRIS',"Say SHATTERED!"],['EVERYONE',"SHATTERED!",.9,'flash'],['MARIA',"Salem! Your tail is in the picture!",1.5,'tail']]],
['drive2',584,592,1,[['SHADOW',"Wait... who's driving NOW?"],['SALEM',"Meow.",0,'who']]],
['end',592,600,1,[]]];
const LINES=[],GETS=[],CALLS=[],SC={},E={};
for(const[n,a,b,lead,items]of SCENES){SC[n]=[a,b];if(!items.length)continue;
 const len=i=>i[0]==='GET'?3.5:i[0]==='CALL'?6.5:Math.max(1.5,i[1].length*.062+.95),wait=i=>i[0]==='GET'||i[0]==='CALL'?0:i[2]||0;
 const free=b-a-lead-.35-items.reduce((s,i)=>s+len(i)+wait(i),0),gap=Math.max(.12,Math.min(1.1,free/items.length));let t=a+lead;
 if(free<0)console.error('scene too full',n,free.toFixed(1));
 for(const i of items){const s=+t.toFixed(2);if(i[0]==='GET')GETS.push([i[1],s,i[2],i[3]]);else if(i[0]==='CALL')CALLS.push([i[1],s,i[2]]);else{LINES.push([i[0],s,+len(i).toFixed(2),i[1]]);if(i[3])E[i[3]]=s}t+=len(i)+wait(i)+gap}
 SC[n].push(+(b-t+gap).toFixed(1))}
Object.assign(exports,{LINES,GETS,CALLS,SC,E,LEN:600});
if(require.main===module)console.log(JSON.stringify({lines:LINES,gets:GETS,calls:CALLS,sc:SC,e:E}));
