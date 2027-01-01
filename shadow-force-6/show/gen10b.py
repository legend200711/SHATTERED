from lib10 import *
w("# ================================================ SCENE 2: TWELVE")
suit(0)
from gen10e import E,HS,ES,echange,echange_all
KID=lambda *a:E(*a).replace(' +suit','')
w("""= station | eve | dread .6 | 
! fadein .8
@ 0 -700 .62
@ 3.4s 100 -480 .8
* fogwind .7
* metalgroan .3 +1
. 3.4""")
S('station',', '.join(KID(n,x-340,z,'idle') for n,x,z,f in ES),"@ 0 -330 .9\n. 1.4\n> SLOANE look down\n. .8\n@ ASHER x1.7\n. .5\n: ASHER upone\n. .6",'dread 1')
echange()
S('station',', '.join(E(n,x-340,z,'brace') for n,x,z,f in ES),"@ 0 -330 .85\n! white .3\n* stompall 1.2\n* bigboom .7\n! shake .4 10\n. 1.6")
S('station',', '.join(H(n,x-760,z,'idle','stern','>') for n,x,z in HS)+', '+', '.join(E(n,x+760,z,'idle') for n,x,z,f in ES),"@ 0 -360 .72\n"+'\n'.join(f"> {n} walk {x-40} 330" for n,x,z in HS)+'\n'+'\n'.join(f"> {n} walk {x+40} 330" for n,x,z,f in ES)+"\n* stompall .5\n* stompall .5 +.5\n* stompall .5 +1\n. 2.1")
S('station',E('ASHER',60,40,'idle')+', '+E('KNOX',240,20,'idle')+', '+H('MATEO',-260,40,'idle','mad','>','+band')+', '+H('ZOE',-420,20,'idle','worried','>','+band'),"""@ ASHER x1.8
ASHER ~.93: No town. No people. Nobody to save. Just us.
@ SLOANE
. .1
@ -60 -310 1.1
. .6
@ MATEO x1.6
MATEO fist mad !: Shadows, rise!""".replace("@ SLOANE\n. .1\n",""))
S('station',', '.join(H(n,x+340,z,'fist','mad','','+band') for n,x,z in HS),"@ 0 -330 .9\nSIXA fist scream !: RISE!")
w("~ force 1"); change(1)
suit(1)
S('station',', '.join(H(n,x+340,z,'brace','mad','>','+dropin'+(' +sword +embers' if n=='MATEO' else ' +bow' if n=='ROWAN' else '')) for n,x,z in HS),"@ 0 -330 .85\n* stompall 1\n! shake .3 8\n. 1.4",'force 1')
w('~ dread .9')
S('station',E('ASHER',0,40,'idle'),"@ ASHER x1.5\n. .6\n: ASHER upone\n. .4\n* snapfog .8\n* click1 .8\n. .5\n: ASHER idle\n. .3",'dread .9')
xs=[-400,-310,-220,-130,-40,50,140,230,320,410]
arrive('station',range(10),xs,1.3,cam='@ 0 -340 .82',hs='')
w('~ fight 1')
S('station',', '.join([H('MATEO',-560,40,'hold','mad','>','+sword +embers'),H('MALIK',-660,10,'fist','mad','>')]+[T(i,-120+i*92,[10,50,30,70,20,60,40,0,50,20][i],'sneak','<','+blade' if i%3==0 else '') for i in range(10)]),"@ -40 -320 .74\n. .3\n"+'\n'.join(f"> TORN{i} run {-420+i*92} 520" for i in range(10))+"\n* run 1\n. .45\n> MATEO run -400 600\n. .25",'fight 1')
# the cart
S('station',', '.join([H('MALIK',-300,30,'stop','grit','>'),T(1,330,50,'brace','<'),T(4,450,20,'sneak','<'),T(6,560,50,'fist','<')]),"""% cart10 .8 900 -150
@ 60 -310 .8
* skateroll .8
. .42
* clang 1.1
! shake .4 10
. .3""")
S('station',', '.join([H('MALIK',-300,30,'push','grit','>'),T(1,230,50,'brace','<'),T(4,350,20,'sneak','<'),T(6,470,50,'fist','<')]),"""% cart10 2 -150 900 .25
@ 60 -310 .8
. .3
* whoosh 1.1
* skateroll .9
. .1
> TORN1 jump 380 .8
> TORN1 slide 420 500
. .08
> TORN4 jump 460 .8
> TORN4 slide 520 500
. .06
> TORN6 jump 420 .8
> TORN6 slide 650 500
* clunk 1.2
. .32
"""+pop(1,370,-470)+"\n"+pop(4,500,-480)+"\n"+pop(6,620,-450)+"\n. .8")
# Zoe runs up the wall
S('station',', '.join([H('ZOE',-900,120,'idle','grin','>','+fast'),T(2,-260,30,'up','<','+blade'),T(3,0,40,'up','<')]),"""@ -180 -400 .8
> ZOE run -420 1100
* run .8
. .3
> ZOE slide 120 900
> ZOE jump 420 .75
* whoosh 1
* zip 1
% pinkstreak .5 -420 120
> TORN2 look up
> TORN3 look up
. .5
> TORN2 walk -140 500
> TORN3 walk -120 500
. .18
* clunk 1.1
% hit10 .35 -130 -330
"""+pop(2,-150)+"\n"+pop(3,-110)+"\n. .9")
shadow('station',5,-1)
# eight more, on the platform
arrive('station',range(8),[-560,-420,-290,-170,190,310,430,560],.9,cam='@ 0 -340 .82')
zoe('station',[1,2,3],1)
push('station',[4,6],-1)
S('station',', '.join([H('MALIK',-40,40,'brace','grit','>'),T(5,300,40,'up','<','+blade'),T(0,430,20,'fist','<')]),"@ 60 -320 .95\n> TORN5 run 80 600\n. .3\n: MALIK grabl grit\n* clunk 1\n. .25\n: MALIK swing scream\n> TORN5 slide 380 1100\n* whoosh 1.2\n. .22\n% hit10 .35 400 -250\n* clunk 1\n"+pop(5,360)+"\n"+pop(0,440)+"\n! shake .3 9\n. .9")
shoot('station',[7],1)
# the clock
S('station',', '.join([H('ROWAN',330,40,'aim','mad','>','+bow +drawn'),T(7,820,30,'up','<')]),"""@ 640 -380 .8
> TORN7 jump 420 1.3
* whoosh .8
. .3
: ROWAN -drawn
* thwip 1.1
% arrow10 .5 390 -260 860 -440
. .17
: TORN7 off
% high10 on TORN7 990 -330 .34 up -1
% pin10 on 990 -450
* clang .9
* clunk .8
! shake .2 6
. 1.3""")
cut('station',[0,8,1],-1)
# the last one in front of Asher
S('station',E('ASHER',230,40,'idle')+', '+T(9,-40,40,'floor','>'),"""@ 130 -290 1.05
. .3
> TORN9 slide 120 300
: TORN9 reach
. .5
"""+pop(9,130,-170,1.4)+"""
. .9
@ ASHER x1.9
> ASHER look down
. .6
~ dread .9
> ASHER look l
ASHER ~.93: Good. Now you're warm.
. .3""")
w('~ giant 1')
S('station',', '.join(H(n,x,z,'fist','mad','>',' +sword +embers' if n=='MATEO' else ' +bow' if n=='ROWAN' else '') for n,x,z in HS)+', '+', '.join(E(n,x,z) for n,x,z,f in ES),"@ 0 -330 .74\n. .5\n! white .2\n"+'\n'.join(f"> {n} run {int(x*.55)} 620" for n,x,z in HS)+'\n'+'\n'.join(f"> {n} run {int(x*.55)} 620" for n,x,z,f in ES)+"\n* run 1\n* stompall .8\n. .4\n* bigboom .8\n! shake .4 12\n. .3",'giant 1')
S('station',H('MATEO',-500,40,'hold','scream','>','+sword +embers')+', '+E('ASHER',500,40,'hold','stern','<'),"""@ 0 -290 .95
> MATEO run -135 900
> ASHER run 135 900
. .28
* clang 1.2
* flameup 1
* icecrack .8
: MATEO push grit
: ASHER push
% meet10 2.6 0 -240
! shake .5 12
. 1
@ 0 -250 1.5
* fogsizzle .1
* fogsizzle 1
. 1.2""")
S('station',H('MATEO',-60,40,'push','grit','>','+sword +embers')+', '+E('ASHER',200,40,'push','stern','<'),"""% frost9 on 60 20 420
% meet10 on 70 -240
@ 70 -60 1.7
* freeze .7
. .9
@ ASHER x1.9
. .7
@ MATEO x1.9
. .7""")
S('station',H('MALIK',-330,40,'fist','grit','>')+', '+E('KNOX',300,40,'point','stern','<'),"""@ 0 -310 .9
% heavy9 on MALIK
* lowhum 1.1
* metalgroan .8
: MALIK heavy grit
! shake .5 9
. .9
> MALIK walk -230 120
* stompall .9
! shake .2 9
. .7
> MALIK walk -130 120
* stompall 1
! shake .2 10
. .7
@ MALIK x1.7
: MALIK heavy scream
. .7
@ KNOX x1.7
> KNOX look MALIK
: KNOX huh
. .8""")
S('station',H('NAOMI',-330,40,'hold','mad','>')+', '+E('VERA',330,40,'pointl','plain','<'),"""> NAOMI hold shield
% mirror9 on 90 0 340
@ 0 -300 1
. .2
> NAOMI run -60 700
. .3
* clang 1.1
* singwave .8
! white .15
: NAOMI push grit
: VERA push
. .9
> NAOMI slide -420 420
> VERA slide 460 420
* skatestop .8
* whoosh .9
! shake .3 8
. 1""")
S('station','',"""@ 0 -300 .85
% puff10 .9 -300 -200 14
* ragburst .8
* poofbig .5
. .32
% puff10 .9 180 -260 14
* ragburst .8
. .32
% puff10 .9 -60 -380 14
* ragburst .8
* poofbig .5
. .32
% puff10 .9 380 -160 14
% arc10 .4 380 -200 1 .7 white
* swoosh .9
. .32
% puff10 .9 -200 -140 14
% arc10 .4 -200 -200 -1 .7 dark
* swoosh .9
. .6""")
S('station',H('ELI',-50,40,'push','grit','>')+', '+E('SILAS',60,40,'push','smug','<'),"@ 0 -290 1.5\n* clang .9\n. .7\n: ELI off\n: SILAS off\n* sink .9\n% puff10 .8 0 -230 14\n. .5")
S('station',H('ROWAN',-380,40,'halt','mad','>')+', '+E('THORNE',380,40,'halt','grin','<'),"""@ 0 -320 .88
. .15
% gvines on -330 -240 20 -240
* vines 1.2
. .5
% thorn9 on 60 0 170 330
* vines .9
. .6
: ROWAN pull grit
: THORNE pull
* woodlegs .7
. .8
@ THORNE x1.7
. .6
@ ROWAN x1.7
. .6""")
# the pink lines
w('~ rise 1')
S('station','',"% race10 on 200 900\n@ 200 -360 .62\n* zip 1\n* zip .8 +.5\n* zip .9 +1\n* spark1 .6 +.7\n% lamps11 on\n. 1.5\n* lightsup .9\n@ 1s 500 -420 .9\n. 1",'rise 1')
S('station',H('ZOE',-700,40,'idle','grit','>','+fast')+', '+E('SLOANE',-900,40,'idle','plain','>','+glove1'),"""@ 0 -300 .85
> ZOE slide 60 1500
* zip 1.1
% pinkstreak .5 -700 60
. .18
> SLOANE slide -130 1400
* zip 1
. .3
: ZOE kneel shock
* skatestop 1
. .5
~ off
: SLOANE up
> SLOANE hold halfs10
* swordpull .8
. .9""")
S('station',H('ZOE',40,40,'kneel','scared','<')+', '+E('SLOANE',-130,40,'up','plain','>','+glove1'),"""> SLOANE hold halfs10
@ -50 -290 1.5
* breath .6
. 1.1
@ ZOE x1.8
. .9""")
S('station',E('ASHER',0,40,'reach','mad','<')+', '+E('KNOX',200,20,'fist','stern','<'),"@ ASHER x1.7\nASHER scream !: Now! Finish it!")
S('station',H('ZOE',40,40,'kneel','scared','<')+', '+E('SLOANE',-130,40,'up','plain','>','+glove1'),"""> SLOANE hold halfs10
@ SLOANE x1.9
* heart .8
. 1
> SLOANE look down
: SLOANE sad
. .6
~ lonely .5
> SLOANE drop
: SLOANE palms11 sad
@ -130 -250 2.2
* heart .8
* heart .8 +1
. 2.2
@ -50 -290 1.3
. .9""")
w('~ fight 1')
S('station',', '.join([H('MALIK',-700,30,'fist','scream','>'),H('NAOMI',700,40,'hold','mad','<'),E('KNOX',-120,20,'fist','stern'),E('THORNE',60,50,'fist','grin'),E('VERA',200,20,'idle','plain')]),"""> NAOMI hold shield
@ 0 -310 .85
> MALIK run -210 1000
. .38
* clunk 1.3
* bigboom .8
% hit10 .35 -170 -290
! shake .4 12
> KNOX slide 0 420
: KNOX floor wide
. .25
> NAOMI run 290 900
. .2
* clang 1
> VERA slide 90 400
: VERA floor
: THORNE floor shock
> THORNE slide -50 300
* clunk 1
. 1.2""",'fight 1')
S('station',', '.join([E('KNOX',-40,20,'floor','stern'),E('THORNE',130,50,'floor','mad'),E('VERA',330,30,'floor','plain'),E('SILAS',520,50,'idle','plain')]),"""@ 130 -260 1
> SILAS look l
. .7
> SILAS look r
. .6
@ THORNE x1.8
THORNE floor mad !: She had her! She HAD her!
~ dread .8
@ 130 -260 1""")
S('station',', '.join([E('ASHER',0,40,'idle'),E('KNOX',190,20,'idle'),E('THORNE',340,50,'idle','mad'),E('VERA',-180,30,'idle'),E('SILAS',-340,50,'idle','plain'),E('SLOANE',540,20,'idle','sad','>')]),"""@ ASHER x1.7
ASHER stern ~.9: Back.
@ 40 -310 .95
% blacksmoke10 2.4 60
* fogwind 1.1
* poofbig .8 +.4
. .8
: ASHER,KNOX,THORNE,VERA,SILAS,SLOANE off
. 1.4""")
w('~ lonely .6')
S('station',', '.join([H('ZOE',0,40,'kneel','sad','>',''),H('MATEO',-240,40,'fist','happy','>','+embers'),H('MALIK',-420,20,'cheer','happy','>',''),H('NAOMI',260,40,'idle','happy','<',''),H('ELI',430,20,'idle','plain','<','')]),"""@ 0 -310 .9
. 1.4
: MATEO idle huh
> MATEO look ZOE
. .8
@ 1.4s ZOE x1.8
. 2
! fadeout .6
. .6""",'lonely .6')
# ================================================ MAIN STREET
suit(0)
S('street',', '.join([H('MATEO',-700,40,'idle','plain','>'),H('ZOE',-1180,30,'idle','sad','>'),H('MALIK',-840,20,'idle','plain','>'),H('NAOMI',-560,20,'idle','plain','>'),H('ELI',-980,40,'idle','plain','>'),H('ROWAN',-420,40,'idle','plain','>')]),"! fadein .6\n@ -260 -370 .78\n"+'\n'.join(f"> {n} walk {x} 150" for n,x in [('MATEO',-200),('ZOE',-640),('MALIK',-340),('NAOMI',-60),('ELI',-480),('ROWAN',80)])+"\n% pscraps 1.5 1\n* crickets .5\n. 1.9\n% scrap10 1.6 260 10\n* paper .6\n. 1.2\n> ROWAN look down\n. .5\n% scrap10 1.4 380 10\n* paper .6\n. 1\n: MATEO idle huh\n. .5",'lonely .5')
w('~ chase .9')
S('street',', '.join([H('MATEO',-60,40,'brace','huh','<'),H('ZOE',60,20,'brace','huh','>'),H('MALIK',-170,20,'brace','huh','<'),H('NAOMI',170,40,'brace','huh','>')]+[T(i,[-620,-510,-400,-300,300,400,500,600,-710][i],[20,50,10,60,20,50,10,40,40][i],'fist',None,'off '+('+blade' if i%3==0 else '')) for i in range(9)]),"@ 0 -340 .74\n> ALL look up\n. .2\n"+'\n'.join(f": TORN{i} on +dropin\n. .07" for i in range(9))+"\n* stompall 1\n* rip .8\n! shake .3 8\n. 1.2",'chase .9')
# Naomi and the lid
S('street',H('NAOMI',-140,40,'brace','mad','>')+', '+T(0,330,40,'up','<','+blade'),"""% can10 on -20 20
@ 40 -300 1.1
> TORN0 run 90 400
. .15
: NAOMI kick10 grit
* clang .9
% can10 off
% can10 on -20 20 open
. .12
> NAOMI hold lid10
: NAOMI hold grit
. .2
: TORN0 swing
* clang 1.3
! shake .25 9
> TORN0 slide 250 500
. .6
: NAOMI push grit
> NAOMI run 110 700
. .2
* dishcrash .1
* clang 1
"""+pop(0,250)+"\n. .8")
block('street','ELI',1,-1,'white')
block('street','MALIK',2,1,'gold')
backs('street','MATEO','ROWAN',[3,4,5,6],'red','green')
S('street',', '.join([H('ZOE',-420,40,'skate','grit','>','+board'),T(7,60,40,'up','<','+blade'),T(8,240,30,'fist','<')]),"@ 0 -310 .95\n> ZOE slide 20 1100\n> ZOE jump 260 .6\n* skateroll .9\n. .36\n* clunk 1.1\n"+pop(7,60)+"\n> ZOE slide 320 900\n. .2\n"+pop(8,240)+"\n* skatestop .9\n. .9")
arrive('street',range(8),[-600,-460,-320,-190,200,330,470,600],.9,cam='@ 0 -340 .78')
S('street',', '.join([H('MATEO',-70,50,'fist','mad','<','+embers'),H('ZOE',60,50,'brace','mad','>'),H('MALIK',0,20,'brace','mad','>'),H('NAOMI',-140,20,'brace','mad','<'),H('ROWAN',140,20,'aim','mad','>')]+[T(i,x,20+(i*23)%60,'sneak',None,'+blade' if i%3==0 else '') for i,x in enumerate([-620,-520,-420,-330,330,420,520,620])]),"@ 0 -320 .78\n. .3\n"+'\n'.join(f"> TORN{i} run {int(x*.5)} 420" for i,x in enumerate([-620,-520,-420,-330,330,420,520,620]))+"\n* run 1\n. .55")
cut('street',[0,1,2],-1,sw='+embers')
grab2('street',[3,4])
push('street',[5,6],1)
block('street','ROWAN',7,-1,'green')
w('~ lonely .6')
S('street',', '.join([H('MATEO',-40,40,'knees','worried','>'),H('ROWAN',-200,60,'idle','worried','>'),H('MALIK',150,30,'knees','worried','<'),H('NAOMI',330,40,'idle','worried','<'),H('ELI',-360,30,'knees','plain','>'),H('ZOE',520,30,'idle','sad','>')]),"""% pscraps on 34
@ 30 -320 .85
* breath .9
. 1.8
@ MALIK x1.7
* breath .6
MALIK knees worried ~.95: That's the third time this week.
@ ZOE x1.7
. .8
ZOE worried: She stopped. You all saw it. We have to talk to her. We could bring her to the Lantern Room.
@ NAOMI
NAOMI open mad: That's exactly what they want! We don't even know who she IS!
@ ZOE
ZOE open mad !: She could have beaten me, and she didn't!
@ ELI x1.8
. .4
ELI soft ~.95: I was alone once, too. Somebody asked me to sit down.
@ 30 -320 .85
: MATEO idle sad
> ALL look MATEO
> MATEO look down
. 1.6
@ 1.6s MATEO x1.9
. 1.6""",'lonely .6')
w("""= over | night | | 
! lit 1
! lordsky 0
@ 0 -560 .8
@ 3s 0 -480 1
. 2.4""")
S('street',H('MATEO',-40,40,'idle','sad','>')+', '+H('ZOE',180,30,'idle','worried','<'),"""@ MATEO x1.9
MATEO sad ~.9: We can't.
. 1.1
MATEO stern ~.9: She's one of them, Zoe.
@ ZOE x1.9
. 1.5""")
w("""= alley | night | | SLOANE 60 40 idle sad +suit +glove1 <
@ 60 -300 1.1
* breath .5
. 1.2
@ 1.4s SLOANE x1.9
> SLOANE look down
. 2
: SLOANE sad
> SLOANE look l
. 1""")
S('street',H('ZOE',-420,40,'idle','sad','>'),"@ -60 -310 .95\n> ZOE walk 40 170\n. 1.6\n% pinkstreak .5 200 1000\n* zip .7\n* fogwind .5\n. .3\n: ZOE huh\n> ZOE look r\n. 1.2\n@ ZOE x1.7\n. 1.4")
S('street',H('ZOE',60,40,'idle','sad','<')+', '+H('MATEO',-300,40,'idle','sad','>'),"@ -110 -300 .95\n> ZOE look MATEO\n. 1\n@ MATEO x1.9\n. 1.3\n@ 1.8s -110 -300 .8\n> ZOE look down\n. 1.8\n! fadeout .8\n. .8")
# ================================================ SCENE 3
w("# ================================================ SCENE 3: THE SAME PAGE\n~ dread .6")
AT=[('VERA',-430,40),('ASHER',-90,40),('KNOX',90,60),('SILAS',260,40),('THORNE',430,60)]
S('attic',', '.join(E(n,x,z,'idle',None,d) for (n,x,z),d in zip(AT,['<','<','>','>','>'])),"% halfpage10 on 60 60\n! fadein .7\n@ 0 -400 .72\n* crickets .3\n* woodlegs .4 +1.6\n* woodlegs .5 +2.2\n. 2.6",'dread .6')
S('attic',', '.join(E(n,x,z,'idle',None,'<') for n,x,z in AT)+', '+E('SLOANE',-900,30,'idle','sad','>','+glove1'),"""% halfpage10 on 60 60
@ -260 -360 .85
> SLOANE walk -600 130
* woodlegs .6
. 1.9
> SLOANE look down
LORDV - ~.84: There's the one who let them go. What do you do with a page that won't stay in the book, children?
@ 0 -370 .82
. 1.6
@ SLOANE x1.8
. 1""")
S('attic',E('SLOANE',-330,40,'idle','sad','>','+glove1')+', '+E('ASHER',160,40,'idle','stern','<'),"""% halfpage10 on 60 60
@ -90 -320 1.1
> ASHER walk -150 110
* woodlegs .6
. 1.2
> SLOANE shiver .5
. 1.6
~ off
@ ASHER x1.9
. .7
ASHER plain ~.9: You were falling, and I didn't look around.
@ SLOANE x1.9
. 1.8
~ promise .6
@ ASHER x1.8
ASHER plain ~.93: I've watched them for two weeks. They fall down, and they say sorry, and they get stronger. I thought it was their weak spot.
. .9
> ASHER look down
. .7
> ASHER look SLOANE
ASHER - sad ~.85: I'm sorry.
@ SLOANE x2
. .9
@ -90 -320 1.25
ASHER sad ~.93: I'm the one who left you. It won't happen again.
. .5
@ SLOANE x1.8
SLOANE sad ~.9: They said I'm one of you.
@ ASHER x1.9
. .4
ASHER soft ~.9: You are.
. .8""")
S('attic',E('SLOANE',-60,40,'idle','sad','<','+glove1')+', '+E('KNOX',150,60,'idle','stern','<'),"""@ 30 -310 1.35
. .4
: KNOX reachl soft
. .3
* pat .9
. .9
@ KNOX x1.7
KNOX soft ~.82: Stay.
@ SLOANE x1.9
> SLOANE look KNOX
. .6
: SLOANE soft
. 1.2""")
S('attic',', '.join([E('VERA',-180,40,'hold','plain','>'),E('ASHER',20,60,'idle','stern','<'),E('THORNE',200,40,'idle','plain','<'),E('SILAS',370,60,'idle','plain','<')]),"""> VERA hold noteb
@ VERA x1.5
. .6
: VERA pull plain
* rip .9
. .4
* rip .9
. .5
> VERA hold leaves11
: VERA present
@ 40 -310 1.1
. .5
> ASHER hold leaves11
: ASHER hold
* paper .7
. .4
> THORNE hold leaves11
: THORNE hold
* paper .7
. .4
> SILAS hold leaves11
: SILAS hold
* paper .7
. .6
@ VERA x1.8
VERA ~.93: I know everything about them. I never showed you. I was only writing it down for myself.
. .4""")
S('attic',E('THORNE',-80,40,'hold','plain','>')+', '+E('SILAS',130,40,'hold','plain','<'),"""> THORNE hold leaves11
> SILAS hold leaves11
> THORNE look down
@ THORNE x1.8
. .5
THORNE plain: The left leg is slow.
> THORNE look SILAS
. .6
THORNE soft: I'll lean on that side.
@ SILAS x1.9
. .7
SILAS wide ~.9: You can see me?
@ THORNE x1.8
. .5
THORNE soft ~.78: I can now.
@ 20 -310 1.3
. 1""")
w("~ mystery .9")
ATT="VERA -430 40 {p} plain +suit +half >, THORNE -260 60 {p} plain +suit +half >, ASHER -90 40 {p} stern +suit +half >, SLOANE 90 60 {p} plain +suit +half +glove1 <, KNOX 260 40 {p} stern +suit +half <, SILAS 430 60 {p} plain +suit +half <"
w("""= attic | night | mystery .9 | """+ATT.format(p='idle')+"""
% halfpage10 on 0 50
@ 0 -330 .9
. 1
@ 2s 0 -60 1.2
. 1.5
@ #boots10
* lowhum .8
* riseall .7 +1.2
. 3.4
@ 0 -330 .9
* swordhum 1
: VERA,THORNE,ASHER,SLOANE,KNOX,SILAS look l
> ALL look down
! shake .8 3
. 1.4""".replace("\n: VERA,THORNE,ASHER,SLOANE,KNOX,SILAS look l",""))
w("""= attic | night | | """+ATT.format(p='toast')+"""
@ 0 -340 .9
* swordhum 1
. 1
@ #join10
* clang .7 +.55
* clang .7 +.85
* clang .7 +1.15
* clang .75 +1.45
* clang .8 +1.75
* clang .9 +2.05
* riseall 1.1 +2.6
* bigboom 1 +3.3
. 5
! white .3""")
w("""= attic | night | dread 1 | ASHER 0 40 up stern +suit, VERA -430 40 idle plain +suit, THORNE -260 60 idle grin +suit, SLOANE -130 70 idle plain +suit +glove1, KNOX 190 70 idle stern +suit, SILAS 400 60 idle smug +suit
% mids10 on ASHER
@ 0 -480 .72
* swordhum 1.2
@ 2.4s 0 -430 .85
. 2.6
@ #draw10
* pencil .8
* pencil .8 +1.2
* pencil .8 +2.3
* lowhum 1 +2.6
. 4""")
w("""= attic | night | | VERA -430 40 idle plain +suit, THORNE -260 60 idle grin +suit, ASHER -90 40 idle stern +suit, SLOANE 90 60 idle plain +suit +glove1, KNOX 260 40 idle stern +suit, SILAS 430 60 idle smug +suit
@ 0 -400 .72
LORDV ~.84: I told you to get me their half.
. .7
@ ASHER x1.9
> ASHER look cam
ASHER stern ~.9: We don't need their half.
~ off
@ 0 -330 .95
> ALL look cam
. .4
: VERA,THORNE,ASHER,SLOANE,KNOX,SILAS strong
* breath 1.2
. .9
: VERA,THORNE,ASHER,SLOANE,KNOX,SILAS idle
. .9
! fadeout .7
. .7""")
dump('10b')
