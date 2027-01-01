from lib10 import *
from gen10e import E,HS,ES,echange,echange_all
w("# ================================================ SCENE 4: THE SQUARE\n~ dread .6")
suit(0)
w("""= over | night | dread .6 |
! fadein .8
! lit 1
! ctime 11:30
@ 0 -560 .8
@ 3s 0 -520 1.1
. 2.6
@ #clockt 11:30
* ticktock .8
. 2.2
@ #lamps10
* lowhum .8
* switchoff .8 +.45
* switchoff .8 +1.5
* switchoff .85 +2.5
* switchoff .9 +3.4
* fogwind .7 +1
. 3.6
= street | night | | BAKER -60 40 idle worried <, MAIL 160 30 idle worried <, LADY 480 40 idle worried <
@ 30 -310 1
> BAKER look l
. .9
: BAKER reach scared
> MAIL look BAKER
* cloth .8
@ BAKER
BAKER scream !: Inside! Everybody inside!
@ 30 -310 .9
> LADY run 1100
> MAIL run 1000
> BAKER run 900
* run .8
* doorslam .8 +.7
* doorslam .8 +1
* lockc .8 +1.2
. 1.4""")
w("@ #windows10 dark\n* doorslam .7\n* lockc .7 +.4\n. 1.8")
w("""= hwin | night | | IMANI 318 -60 idle worried +inwin +up110
@ 318 -300 1.7
* breath .5
. 1.6""")
S('square',', '.join(H(n,x-900,z,'idle','stern','>','+band') for n,x,z in HS),"@ 0 -380 .74\n"+'\n'.join(f"> {n} run {x+330} 620" for n,x,z in HS)+"\n* run 1\n. 1.25\n* skatestop .6\n: "+','.join(n for n,_,_ in HS)+" brace\n% pscraps on 30\n> ALL look up\n. 1.6",'dread .9')
xs=[-560,-440,-320,-190,-60,70,200,330,450,570]
S('square','',"""% pscraps on 24
@ 0 -560 .6
% high10 on TORN1 -742 -120 .36 brace 1
. .2
* paperfold .9
% high10 on TORN4 742 -430 .34 sneak -1
. .25
* paperfold .9
% high10 on TORN6 -742 -440 .34 brace 1
. .25
* rip .8
% high10 on TORN7 560 -110 .36 fist -1
* lowhum .9
. 1.2""")
arrive('square',range(10),xs,1.3,cam='@ 0 -360 .72')
S('square',', '.join([H('MALIK',180,20,'idle','stern','<','+band'),H('MATEO',0,40,'idle','stern','','+band'),H('ZOE',-170,20,'idle','mad','','+band'),H('NAOMI',-330,30,'idle','stern','','+band'),H('ELI',340,30,'idle','plain','','+band'),H('ROWAN',500,20,'idle','stern','','+band')]),"""@ MALIK
MALIK stern ~.95: Those again.
@ MATEO x1.7
. .2
MATEO fist mad: They're only paper.
MATEO fist mad !: Together! Shadows, rise!
: ZOE,MALIK,NAOMI,ELI,ROWAN fist mad
@ 80 -330 .95
SIXA fist scream !: RISE!""")
w("""~ force 1
= trans ALL | c | force 1 | NAOMI -480 30 brace grit +band +glow, ZOE -290 10 brace grit +band +glow, MATEO -100 0 brace grit +band +glow, MALIK 100 10 brace grit +band +glow, ELI 290 10 brace grit +band +glow, ROWAN 480 20 brace grit +noap +dry +band +glow
@ 0 -360 .72
* riseall 1
. .6
@ 1.2s 0 -350 .8
. 1""")
change(0)
suit(1)
S('square',', '.join(H(n,x+300,z,'fist','mad','','+dropin'+(' +sword +embers' if n=='MATEO' else ' +bow' if n=='ROWAN' else '')) for n,x,z in HS),"@ 0 -330 .8\n% glitter10 on 0 -200 1300\n! white .6\n* stompall 1.1\n* lightsup .9\n! shake .4 10\n. 1.6",'force 1')
# ---- THE BATTLE, first ten
w('~ fight 1')
S('square',', '.join([H('MATEO',-60,50,'hold','mad','>','+sword +embers'),H('ZOE',-190,20,'brace','mad','<','+fast'),H('MALIK',60,10,'fist','mad','>'),H('ROWAN',-40,80,'aim','mad','<','+bow')]+[T(i,x,20+(i*23)%60,'sneak',None,'+blade' if i%3==0 else '') for i,x in enumerate([-620,-530,-440,-700,-350,350,440,530,620,700])]),"@ 0 -320 .74\n. .3\n"+'\n'.join(f"> TORN{i} run {int(x*.42)} 560" for i,x in enumerate([-620,-530,-440,-700,-350,350,440,530,620,700]))+"\n* run 1\n. .55\n! white .2\n* clang 1\n. .2",'fight 1')
cut('square',[0,1,2],1,'@ 20 -330 .9')
S('square',H('ZOE',-900,20,'idle','grin','>','+fast')+', '+T(3,-60,60,'up','<','+blade')+', '+T(4,190,50,'brace','<'),"@ 0 -310 .85\n> ZOE slide 760 1900\n% pinkstreak .6 -800 760\n% puff10 .9 -300 -80 14\n* zip 1.1\n. .5\n> TORN3 look r\n> TORN4 look r\n> ZOE slide -760 1900\n% pinkstreak .6 760 -800\n% puff10 .9 100 -80 14\n* zip 1.1\n. .3\n"+pop(4,190)+"\n. .1\n"+pop(3,-60)+"\n. .8")
S('square',', '.join([H('MALIK',0,40,'lift','grit'),T(5,-400,30,'brace','>'),T(6,400,30,'brace','<'),T(7,-540,50,'fist','>')]),"""% bench10 on
@ 0 -370 .85
* metalgroan .7
. .9""")
S('square',', '.join([H('MALIK',0,40,'lift','scream'),T(5,-330,30,'brace','>'),T(6,330,30,'brace','<'),T(7,-470,50,'fist','>')]),"""% bench10 on spin
@ 0 -370 .85
* whoosh 1.1
* whoosh 1.1 +.35
* whoosh 1.1 +.7
. .2
"""+pop(5,-330)+"\n* clunk 1\n. .2\n"+pop(6,330)+"\n* clunk 1\n. .25\n"+pop(7,-470)+"\n. .9\n% puff10 .8 -600 -560 16\n% puff10 .8 600 -560 16\n* ragburst 1\n. .6")
block('square','ELI',8,-1,'white')
block('square','NAOMI',9,1,'blue')
S('square',', '.join(H(n,x+300,z,'brace','mad','','+sword +embers' if n=='MATEO' else '+bow' if n=='ROWAN' else '') for n,x,z in HS),"% pscraps on 20\n@ 0 -330 .82\n* breath .8\n. 1.2\n> ALL look up\n* paper .8\n. .8")
# ---- ten more
xs2=[-610,-470,-350,-240,-120,130,250,360,480,620]
arrive('square',range(10),xs2,1,cam='@ 0 -350 .72',mus='chase 1')
w('~ chase 1')
S('square',', '.join([H('ELI',0,40,'kneel','stern'),T(0,-150,40,'up','>','+blade'),T(1,150,40,'up','<')]),"""@ 0 -260 1
% pool8 on -150 20
. .25
: ELI pound stern
* sink 1
> TORN0 look down
. .25
: TORN0,TORN1 +gosink
* sink .9 +.2
. 1
% puff10 .8 -150 -40 12
% puff10 .8 150 -40 12
* ragburst .9
. .7""")
S('square',', '.join([H('NAOMI',0,40,'up','grit'),H('ELI',-170,70,'duck','grit'),H('MALIK',180,70,'duck','grit')]),"""% roof10 on 0 -350 400
% drop10 2.2 0 -420
@ 0 -400 .8
* clang 1 +.3
* clang 1 +.52
* clang 1 +.74
* clang 1 +.96
. 1.1
"""+"% puff10 .8 -420 -330 20\n% puff10 .8 420 -330 20\n* ragburst 1\n. .7")
S('square',T(8,-180,30,'sneak','<')+', '+T(9,-60,50,'up','<')+', '+T(2,80,30,'fist','<')+', '+T(3,210,50,'brace','<'),"""% high10 on ROWAN -742 -120 .42 aim 1
@ -330 -400 .85
. .15
: TORN9 up
"""+'\n'.join(f"* thwip 1.1\n% arrow10 .55 -690 -360 {x} -240\n. .17\n{pop(t,x)}\n. .14" for t,x in [(8,-180),(9,-60),(2,80),(3,210)])+"\n. .5")
w("") 
S('square',H('ROWAN',0,40,'aim','grit','>','+bow +drawn'),"@ ROWAN x1.6\n* bowdraw .8\n. .5\n: ROWAN -drawn\n* thwip 1.1\n. .3\n: ROWAN +drawn\n* bowdraw .8\n> ROWAN shiver .7\n. .8\n: ROWAN -drawn\n* thwip 1.1\n. .5")
# ---- and ten more, from every side
arrive('square',range(10),[-640,-500,-390,-280,-160,160,280,390,500,640],.9,cam='@ 0 -360 .7')
S('square',', '.join([H('MATEO',-50,60,'hold','mad','<','+sword +embers'),H('ZOE',60,60,'brace','mad','>','+fast'),H('NAOMI',-130,30,'brace','mad','<'),H('ROWAN',130,30,'aim','mad','>','+bow'),H('MALIK',-20,10,'fist','mad','<'),H('ELI',30,90,'brace','stern','>')]+[T(i,x,20+(i*23)%60,'sneak',None,'+blade' if i%3==0 else '') for i,x in enumerate([-640,-560,-480,-400,-330,330,400,480,560,640])]),"@ 0 -330 .74\n* lowhum .8\n. .7\n"+'\n'.join(f"> TORN{i} run {int(x*.5)} 420" for i,x in enumerate([-640,-560,-480,-400,-330,330,400,480,560,640]))+"\n* run 1\n. .6")
cut('square',[0,1,2],-1,'@ -20 -330 .9')
push('square',[3,4],1)
backs('square','ELI','ZOE',[5,6,7,8],'white','pink')
S('square',', '.join([H('MALIK',-120,40,'grabl','grit','>'),T(9,0,40,'silly','<'),H('ZOE',-420,20,'brace','grin','>')]),"@ 0 -340 .9\n. .3\n: MALIK swing scream\n> TORN9 jump 520 .9\n> TORN9 slide 300 900\n* whoosh 1.2\n. .45\n"+pop(9,210,-640)+"\n! shake .2 6\n. .8")
S('square',', '.join(H(n,x+300,z,'knees' if n in('MALIK','ZOE') else 'brace','grit','','+sword +embers' if n=='MATEO' else '+bow' if n=='ROWAN' else '') for n,x,z in HS),"% pscraps on 30\n@ 0 -330 .85\n* breath 1\n* breath .9 +.8\n. 1.6")
# ---- eight big ones
xs3=[-600,-430,-260,-90,90,270,440,610]
w('~ dread 1')
S('square',', '.join(T(k,x,20+34*(k%3),['brace','fist','halt','up'][k%4],None,'off s:.54 '+('+blade' if k%2==0 else '')) for k,x in enumerate(xs3)),f"% snow10 1.3 {','.join(map(str,xs3))} 0\n% snow10 1.5 {','.join(str(x+40) for x in xs3)} 0\n@ 0 -380 .68\n* paper .9\n* paperfold 1 +.4\n. 1\n"+'\n'.join(f": TORN{k} on +unfold" for k in range(8))+"\n* paperfold 1\n* paperfold 1 +.3\n* rip 1\n. .7\n! shake .4 12\n* stompall 1.1\n@ 1.2s 0 -430 .85\n. 1.5",'dread 1')
S('square',', '.join([H('MATEO',-90,30,'brace','grit','>','+sword +embers'),H('ZOE',-230,50,'brace','grit','>')]),"@ -150 -310 1.3\n> ALL look 300,-500\n* breath 1\n. 1.2")
w('~ fight 1')
S('square',', '.join([H('MALIK',-150,40,'push','grit','>'),T(0,60,40,'push','<','s:.54')]),"@ -20 -330 1.1\n* clunk 1.1\n! shake .5 9\n. .5\n> MALIK slide -260 220\n> TORN0 slide -50 220\n* slide .8\n. .7\n@ MALIK x1.6\n. .5",'fight 1')
S('square',', '.join([H('MALIK',-260,40,'push','grit','>'),H('NAOMI',-560,20,'hold','mad','>'),T(0,-50,40,'push','<','s:.54')]),"> NAOMI hold shield\n@ -120 -330 .95\n> NAOMI run -330 900\n. .25\n* clang 1.1\n% hit10 .35 -100 -260\n> TORN0 slide 160 700\n: MALIK swing scream\n. .25\n"+pop(0,160,-280,1.7)+"\n! shake .3 9\n. .8")
S('square',', '.join([H('MATEO',-380,40,'hold','mad','>','+sword +embers'),H('ROWAN',-560,20,'aim','mad','>','+bow +drawn'),T(2,140,40,'up','<','s:.54 +blade')]),"@ -40 -340 .9\n. .2\n: ROWAN -drawn\n* thwip 1.1\n% arrow10 .5 -500 -260 130 -300\n. .18\n: TORN2 halt\n> MATEO run 70 900\n. .3\n: MATEO slash\n% arc10 .6 100 -280 1 1.2 red\n* swoosh 1.3\n"+pop(2,140,-280,1.7)+"\n. .9")
S('square',', '.join([H('ZOE',-500,20,'idle','grit','>','+fast'),H('ELI',-250,50,'brace','mad','>'),T(4,40,40,'swing','<','s:.54 +blade')]),"@ -40 -330 .9\n: ELI off\n* sink .9\n% pool8 on 190 20\n> ZOE slide -90 1300\n* zip 1\n. .3\n: ELI on grabl\n> ELI at 210 30\n: ELI <\n* poofbig .7\n. .35\n> ZOE jump 300 .6\n. .2\n% hit10 .4 40 -430\n* clunk 1.1\n"+pop(4,40,-300,1.7)+"\n. .9")
S('square',', '.join([H('MALIK',-260,40,'fist','mad','>'),H('ZOE',-420,20,'brace','mad','>'),H('NAOMI',300,40,'brace','mad','<'),H('ROWAN',470,20,'brace','mad','<','+bow'),T(1,-60,40,'up','<','s:.54'),T(6,110,40,'up','>','s:.54 +blade')]),"@ 20 -330 .88\n> MALIK run -130 700\n> NAOMI run 190 700\n. .2\n% hit10 .35 -60 -270\n% hit10 .35 110 -270\n* clunk 1.2\n* clang .9\n> TORN1 slide 10 500\n> TORN6 slide 40 500\n. .2\n% hit10 .4 25 -320 1.5\n! shake .4 12\n"+pop(1,0,-280,1.6)+"\n"+pop(6,50,-280,1.6)+"\n. .9")
w("""= hwin | night | | IMANI 318 -60 up scream +inwin +up110
@ 318 -300 1.7
* thumpglass .7
IMANI !: GO! GO! GO!""")
# three, two, one
S('square',', '.join([H('MATEO',-420,40,'hold','mad','>','+sword +embers'),H('ELI',-560,10,'brace','mad','>'),T(3,-60,30,'brace','<','s:.54'),T(5,150,50,'fist','<','s:.54'),T(7,360,30,'up','<','s:.54 +blade')]),"@ 0 -340 .85\n. .2\n> MATEO run -110 900\n. .28\n% arc10 .6 -80 -260 1 1.1 red\n* swoosh 1.2\n"+pop(3,-60,-280,1.6)+"\n. .7")
shadow('square',5,-1,cam='@ 0 -330 .9')
S('square',', '.join([H('ROWAN',-470,60,'aim','grit','>','+bow +drawn'),H('NAOMI',-350,20,'duck','grit','>'),H('ZOE',-230,50,'brace','grit','>'),H('MALIK',-590,20,'fist','grit','>'),T(7,260,40,'up','<','s:.54 +blade')]),"""@ -60 -340 .85
* bowdraw .8
> TORN7 run 40 300
* stompall .8
. .55
@ ROWAN x1.7
. .5
: ROWAN -drawn
* thwip 1.2
@ -60 -340 .85
% arrow10 .6 -410 -270 40 -290
. .17
! white .4
"""+pop(7,40,-290,2)+"\n. 1.2")
w('~ hope .7')
S('square',', '.join(H(n,x+300,z,'knees' if n in('MALIK','ROWAN') else 'brace','worried','',''+('+embers' if n=='MATEO' else '')) for n,x,z in HS),"% pscraps on 30\n@ 0 -320 .85\n* breath 1\n* breath .9 +1\n. 2.2",'hope .7')
w("@ #windows10\n* thumpglass .8\n* crowd .8\n* cheer .8\n. 2.4")
S('square',', '.join(H(n,x+300,z,'knees' if n in('MALIK','ROWAN') else 'idle','happy','','') for n,x,z in HS),"""@ 0 -320 .85
. .9
: NAOMI think focus
> NAOMI look down
. .9
@ NAOMI
NAOMI think focus ~.9: The bridge. The station. The street.
. .7
~ off
: NAOMI idle worried
NAOMI worried ~.9: They never wanted to beat us. They only wanted us to be tired.
. .6""")
w("~ dread .9")
S0='SILAS -400 20 idle smug, VERA -240 20 idle plain, ASHER -80 20 idle stern, SLOANE 80 20 idle plain +glove1, KNOX 250 20 idle stern, THORNE 420 20 idle grin'
w(f"= hallroof | night | dread .9 | {S0}\n@ 0 -300 .85\n* fogwind .8\n. 1.2\n> ALL look down\n. .8\n@ ASHER x1.8\n. .7\n: ASHER happy\n. .9")
w("~ rise .9"); echange_all()
S('square',', '.join(H(n,x+300,z,'knees' if n in('MALIK','ROWAN') else 'idle','worried','','') for n,x,z in HS),"""@ 0 -320 .85
* clap .9
. .55
> ALL look r
* clap .9
. .55
* clap .9
. .8""",'dread 1')
# ---- down the steps, in step
w("~ dread 1")
S('square',', '.join(E(n,x,z,'idle',None,'') for n,x,z in [('VERA',-400,150),('SLOANE',-240,150),('ASHER',-80,150),('KNOX',90,150),('SILAS',260,150),('THORNE',420,150)]),"""% hall10 on
@ 0 -380 .72
* stompall .8
> VERA walk -400 60 z100
> SLOANE walk -240 60 z100
> ASHER walk -80 60 z100
> KNOX walk 90 60 z100
> SILAS walk 260 60 z100
> THORNE walk 420 60 z100
. .6
* stompall .9
. .5
> VERA walk -400 60 z40
> SLOANE walk -240 60 z40
> ASHER walk -80 60 z40
> KNOX walk 90 60 z40
> SILAS walk 260 60 z40
> THORNE walk 420 60 z40
@ 1.6s 0 -330 .9
* stompall .95
. .6
* stompall 1
. .8
@ ASHER x1.8
. .5
ASHER smug ~.9: Hello.
. .5""",'dread 1')
S('square',', '.join(H(n,x+300,z,'brace','mad','','+sword +embers' if n=='MATEO' else '+bow' if n=='ROWAN' else '') for n,x,z in HS),"@ 0 -330 .9\n! white .3\n* swordpull .9\n> MALIK shiver .4\n> ROWAN shiver .4\n. 1.1")
# ---- THE DUEL: one against one, six at a time
w('~ giant 1')
S('square',', '.join([E('KNOX',-300,40,'lift','stern','>'),H('NAOMI',420,40,'hold','grit','<'),H('ZOE',200,60,'brace','mad','<')]),"""> NAOMI hold shield
% held10 on KNOX
@ 30 -360 .85
. .5
: KNOX push stern
% held10 off
% fly10 .7 -240 -460 620 -260
* whoosh 1.2
. .25
> ZOE look r
* zip 1
. .5""",'giant 1')
S('square',', '.join([H('NAOMI',-60,40,'hold','grit','<'),E('SLOANE',640,40,'idle','plain','<','+fast +glove1'),E('VERA',-420,40,'pointl','plain','>')]),"""> NAOMI hold shield
@ 40 -310 .95
% mirror9 on -230 0 330
> SLOANE slide 70 1400
% pinkstreak .5 700 70
* zip 1.1
. .22
* clang 1.1
% hit10 .35 -20 -250
: NAOMI up shock
> NAOMI slide -140 400
. .35
* singwave 1
* clang .9
> NAOMI drop
> NAOMI slide 60 500
: NAOMI floor shock
! shake .3 9
. .9""")
S('square',', '.join([E('THORNE',380,50,'up','grin','<'),H('ELI',-330,40,'brace','mad','>')]),"""@ 0 -320 .9
. .2
% thorn9 on 60 0 420 320
* vines 1.2
. .7
> ELI walk -190 150
> ELI look r
. .6
> ELI look l
. .4
% eyes10 1 120 -190
* lowhum .8
. .5""")
S('square',', '.join([E('SILAS',-40,40,'grabl','smug','<','off'),H('ELI',-170,40,'brace','mad','>')]),"""% thorn9 on 60 0 420 320
@ -60 -300 1.1
> ELI look r
. .3
: SILAS on
* poofbig .9
. .2
% hit10 .35 -150 -260
* clunk 1
> ELI slide -460 800
: ELI floor shock
: SILAS cross smug
. 1""")
S('square',', '.join([H('ROWAN',-420,40,'aim','mad','>','+bow +drawn'),E('VERA',260,40,'pointl','plain','<')]),"""% mirror9 on 90 0 340
@ -40 -320 .92
* bowdraw .7
. .4
: ROWAN -drawn
* thwip 1.2
% arrow10 .24 -360 -260 60 -230
. .17
* singwave 1
* clang .8
: VERA halt
% arrow10 .5 60 -230 -760 -330
. .8""")
S('square',', '.join([H('MATEO',60,40,'hold','mad','>','+sword +embers'),E('ASHER',330,40,'hold','stern','<')]),"""@ 120 -310 1.1
> MATEO run 130 400
. .25
* thwip 1
% arrow10 .5 900 -330 190 -300
. .17
% hit10 .35 190 -320
* clang 1
: MATEO +swout huh
* fogsizzle 1
* candleout .9
. .9
@ MATEO x1.7
> MATEO look down
. .7""")
S('square',', '.join([H('MATEO',-60,40,'hold','worried','>','+sword +swout'),E('ASHER',150,40,'reachl','stern','<'),E('KNOX',-420,40,'fist','stern','>')]),"""@ 0 -310 1.05
* icecrack .9
% cfire 2 100 -260 .9
. .5
> MATEO slide -230 600
* whoosh 1
. .25
: KNOX catchh
* clunk 1.1
. .3
: KNOX push
> MATEO slide 360 760
: MATEO floor shock
! shake .3 9
* bigboom .6
. .9""")
S('square',', '.join([E('ASHER',-330,40,'brace','stern','>'),E('SLOANE',-180,20,'brace','plain','>','+glove1'),E('THORNE',-460,20,'brace','grin','>'),E('SILAS',330,40,'brace','smug','<'),E('KNOX',200,20,'brace','stern','<'),E('VERA',470,20,'brace','plain','<'),H('MALIK',0,40,'brace','grit')]),"""@ 0 -320 .9
> SLOANE slide 150 1300
* zip 1
% hit10 .3 0 -260
> MALIK look r
. .28
> KNOX run 90 800
% hit10 .3 40 -300
* clunk 1.2
: MALIK kneel grit
. .3
% thorn9 on 0 0 260 200
* vines 1
> THORNE look MALIK
. .5
: ASHER,SLOANE,THORNE,SILAS,KNOX,VERA idle
* stompall .8
. .9""")
S('square',', '.join([H('MALIK',-330,40,'up','scream','>'),E('KNOX',60,40,'armsx','stern','<')]),"> MALIK hold hammer\n@ -60 -330 .95\n> MALIK slide -110 480\n> MALIK jump 260 .55\n* whoosh 1.1\n. .42\n: MALIK smash grit\n: KNOX lift stern\n* clang 1.3\n% hit10 .4 10 -420 1.3\n! shake .4 11\n. .7\n: KNOX push stern\n> MALIK slide -560 800\n* whoosh 1\n. .3\n: MALIK kneel grit\n* clunk 1\n. .7")
S('square',', '.join([H('ELI',-60,40,'brace','mad','>','off'),E('SILAS',260,40,'brace','smug','<')]),"% pool8 on -60 10\n@ 60 -310 .95\n. .2\n: ELI on\n* poofbig .7\n. .3\n: SILAS off\n* sink .9\n: ELI off\n* sink .8\n. .35\n: SILAS on <\n> SILAS at -200 40\n: ELI on >\n> ELI at 300 40\n* poofbig .8\n. .35\n: SILAS off\n* sink .8\n: ELI < huh\n. .35\n: SILAS on > pushr\n> SILAS at 170 30\n* poofbig .9\n% hit10 .35 250 -260\n* clunk 1\n> ELI slide 620 800\n. .8".replace("pushr","push"))
S('square',', '.join([H('ZOE',-500,40,'idle','grit','>','+fast'),E('SLOANE',500,50,'idle','plain','<','+fast +glove1')]),"@ 0 -320 .85\n> ZOE slide 440 1700\n> SLOANE slide -440 1700\n% pinkstreak .5 -500 440\n% pinkstreak .5 500 -440\n* zip 1.1\n* zip 1\n. .25\n% hit10 .35 0 -270\n* clang .9\n. .4\n: ZOE <\n: SLOANE >\n> ZOE slide -440 1700\n> SLOANE slide 440 1700\n* zip 1.1\n. .25\n% hit10 .35 0 -270\n* clang 1\n. .3\n: ZOE > kneel grit\n: SLOANE < idle\n* skatestop .8\n. .8")
S('square',', '.join([H('MATEO',-240,40,'hslash','mad','>','+sword +embers'),H('NAOMI',-420,60,'brace','grit','>'),E('ASHER',120,40,'hold','stern','<'),E('THORNE',330,60,'brace','grin','<')]),"@ -40 -320 .95\n> MATEO run -40 700\n% arc10 .5 20 -240 1 .9 red\n* swoosh 1.1\n. .2\n> ASHER slide 220 600\n. .25\n: MATEO slash\n% arc10 .5 90 -240 1 .9 red\n* swoosh 1.1\n> ASHER slide 300 500\n. .35\n: ASHER reachl stern\n* icecrack 1\n% arc10 .5 100 -240 -1 1.1 ice\n% hit10 .35 60 -250\n> MATEO slide -220 700\n: MATEO halt grit\n. .8".replace("hslash","slash"))
# more of the duel
S('square',', '.join([H('ROWAN',-380,40,'halt','mad','>'),E('THORNE',60,40,'halt','grin','<'),E('ASHER',330,60,'brace','stern','<')]),"""@ 0 -320 .9
% gvines on -330 -240 -30 -240
* vines 1.1
. .6
> ASHER run -60 800
: ASHER reachl
% frost9 on -190 -210 260
* icecrack 1
. .5
% puff10 .01 0 0 1
* glasscrack .9
% hit10 .4 -190 -240
> ROWAN slide -560 700
: ROWAN floor shock
* clunk .9
. .9""")
S('square',', '.join([H('ZOE',-620,40,'idle','grit','>','+fast'),E('SLOANE',200,40,'idle','plain','>','+fast +glove1'),E('KNOX',330,70,'point','stern','<')]),"""@ -40 -310 .85
> ZOE slide 40 1300
* zip 1
. .2
% heavy9 on ZOE
* lowhum 1
* metalgroan .8
: ZOE heavy grit
! shake .3 8
. .6
> SLOANE slide -900 1500
% pinkstreak .6 200 -900
* zip 1.1
% hit10 .3 40 -260
. .2
: ZOE floor shock
. .9""")
S('square',', '.join([H('MATEO',0,40,'brace','grit','','+sword +swout'),E('VERA',-420,40,'pointl','plain','>'),E('ASHER',430,40,'hold','stern','<')]),"""% mirror9 on -250 20 330
% mirror9 on 0 90 300
% mirror9 on 260 20 330
@ 0 -320 .9
. .3
* rushin .9
% arc10 .5 300 -240 -1 1 ice
. .2
% arc10 .5 -240 -240 1 1 ice
* singwave .9
. .2
% arc10 .5 0 -240 -1 1.2 ice
* singwave 1
% hit10 .4 0 -260 1.3
* icecrack 1
: MATEO kneel grit
! shake .4 10
. 1""")
S('square',', '.join(H(n,x+300,z,'brace','grit','>') for n,x,z in HS)+', '+', '.join(E(n,x+560,z,'idle') for n,x,z,f in ES),"@ 60 -330 .72\n"+'\n'.join(f"> {n} walk {x+330} 150" for n,x,z,f in ES)+"\n"+'\n'.join(f"> {n} walk {x+90} 140\n> {n} >" for n,x,z in HS)+"\n* stompall .8\n* stompall .85 +.5\n* stompall .9 +1\n. 1.6")
S('square',', '.join([H('NAOMI',-150,40,'kneel','shock','>'),H('ELI',80,30,'kneel','worried','<'),H('ROWAN',260,50,'brace','grit','<','+bow')]),"""@ NAOMI x1.7
NAOMI shock !: They're doing what WE do!
@ ELI x1.7
. .2
ELI worried ~.92: They're doing it better.
. .3""")
# ---- Zoe asks. Nobody answers
w('~ lonely .7')
S('square',', '.join([H('ZOE',-170,40,'brace','mad','>'),E('SLOANE',170,40,'brace','plain','<','+glove1')]),"""@ 0 -300 1.1
. 1.2
: ZOE idle sad
. .6
@ ZOE x1.8
ZOE idle mad !: You stopped! At the station! I SAW it!
@ SLOANE x2
. .5
: SLOANE idle sad
* heart .8
. 1.5
@ ZOE x1.8
ZOE sad ~.88: Why?
@ SLOANE x1.9
> SLOANE look down
* heart .8
. 1.4
> SLOANE look l
. .7""",'lonely .7')
S('square',H('MATEO',0,40,'kneel','sad','>','+embers'),"@ MATEO x1.7\n. 1.1\n> MATEO look down\n. .7")
S('square',', '.join([H('ZOE',-170,40,'idle','worried','>'),E('SLOANE',120,40,'idle','sad','<','+glove1'),E('ASHER',330,70,'idle','stern','<'),E('KNOX',480,90,'idle','stern','<'),E('VERA',620,70,'idle','plain','<')]),"""@ 120 -310 1
. .9
> SLOANE slide 250 90
* softland .5
. 1.6
: ZOE reach worried
. .6
@ ZOE x1.8
. 1.1""")
w('~ dread .9')
S('square',', '.join([E('SLOANE',0,70,'idle','plain','<','+glove1'),E('ASHER',-330,40,'idle','stern','<'),E('KNOX',330,40,'idle','stern','<'),E('VERA',-480,40,'idle','plain','<'),E('THORNE',480,40,'idle','grin','<'),E('SILAS',620,40,'idle','smug','<')]),"""@ 0 -320 .95
> ASHER walk -75 190
> KNOX walk 85 190
> VERA walk -230 190
> THORNE walk 240 190
> SILAS walk 380 190
* stompall .7
* stompall .8 +.6
. 1.6
@ #clockt 11:45 strike
* bellbong 1.2
. .95
* bellbong 1.2
. .95
* bellbong 1.2
. 1""",'dread .9')
dump('10c')
