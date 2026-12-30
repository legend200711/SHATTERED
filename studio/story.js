// who, start, seconds, text
exports.LINES=[
['CHRIS',13.5,3,"Shadow! Wake up! Look at this!"],['SHADOW',17,3.4,"I'm your shadow, Chris. I never sleep."],['CHRIS',21,3.6,"A rooftop show. New York City. Saturday night!"],['SHADOW',25,4,"We have no stage, no lights and no band."],['CHRIS',29.5,3.5,"Then we'll collect it all on the way."],['SHADOW',33.7,3,"...I call shotgun."],
['SHADOW',43,2.6,"How far is New York?"],['CHRIS',46,3,"About 2,800 miles."],['SHADOW',49.5,2.6,"Are we there yet?"],['CHRIS',52.6,3.4,"Shadow. We're still on our street."],
['CHRIS',59.5,3.2,"A yard sale! In the middle of nowhere!"],['CACTUS',63.2,4.2,"Everything must go. I'm moving to a bigger pot."],['SHADOW',67.8,2.8,"How much for the boombox?"],['CACTUS',71,2,"One hug."],['CHRIS',73.6,2,"...Ow."],
['SHADOW',87,3,"Something is following us."],['CHRIS',90.4,2.7,"It's just the moon."],['SHADOW',93.5,3.6,"The moon has a license plate?"],
['ALIEN',99.5,4,"GREETINGS. TAKE US TO YOUR DANCE FLOOR."],['CHRIS',103.9,2.7,"We don't have one yet!"],['ALIEN',107,3.8,"NO DANCE FLOOR? TRAGIC. TAKE THIS."],['SHADOW',116.6,2.8,"Best abduction ever."],
['CHRIS',125,3,"Everything's bigger in Texas."],['SHADOW',128.6,3.8,"Even me. I love a good sunset."],
['CHRIS',135.5,3.2,"That cow has the perfect stage hat."],['SHADOW',139,3,"Staring contest. Winner keeps it."],['COW',146.4,1.3,"Moo."],['SHADOW',148,2.8,"Ha! I don't have eyelids."],
['SHADOW',161,2.6,"Do I smell gumbo?"],['CHRIS',164,2.6,"You don't have a nose."],['SHADOW',167,2.8,"And I STILL smell gumbo."],
['GATOR',171.5,3.6,"Evenin'! Y'all know how to dance?"],['CHRIS',175.4,2.4,"We're about to learn!"],['GATOR',185.8,2.6,"You two earned this horn."],
['CHRIS',199,3.4,"One thing left. A band needs a guitar."],['SHADOW',202.8,2.6,"Follow that twang."],
['GRANNY',207.3,3.6,"This guitar only plays for true friends."],['SHADOW',211.3,3.2,"We're attached at the feet, ma'am."],
['CHRIS',223.5,2.8,"No, no, no! Not now!"],['CHRIS',228.4,2.8,"Shadow? ...Shadow?"],['CHRIS',231.8,2.9,"No light means... no Shadow."],['CHRIS',235.4,2.6,"Wait. The disco ball!"],['SHADOW',241.3,2,"Miss me?"],['CHRIS',243.7,2.9,"Don't ever do that again."],['SHADOW',247,2.7,"You push. I'll steer."],
['CHRIS',254.4,2.6,"There it is..."],['SHADOW',257.3,2.8,"NEW YORK CITY!"],['CHRIS',260.6,2.9,"Great. Now where do we park?"],
['CHRIS',265.5,2.6,"HELLO, NEW YORK!"],['SHADOW',273.5,3.2,"Look! The whole road trip came!"],['SHADOW',283.2,2.7,"So... how do we get home?"],['CHRIS',286.4,3,"...Road trip?"]];
// item card: name, start
exports.GETS=[['boombox',76,'A BOOMBOX','for the sound'],['disco',111.6,'A DISCO BALL','for the lights'],['hat',151.2,'A COWBOY HAT','for the style'],['trumpet',188.6,'A TRUMPET','for the horn section'],['guitar',215.4,'A GUITAR','the band is ready']];
exports.LEN=300;
if(require.main===module)console.log(JSON.stringify({lines:exports.LINES,gets:exports.GETS}));
