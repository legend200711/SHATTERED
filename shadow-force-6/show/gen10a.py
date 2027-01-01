from lib10 import *
import re
w("title Midnight\ngap .42\nslow 1\n# ================================================ COLD OPEN: PAPER\n~ chase .8")
suit(1)
S('bridge',', '.join([H('MATEO',-900,40,'idle','stern','>','+embers'),H('ZOE',-1040,20,'idle','stern','>'),H('MALIK',-1180,50,'idle','stern','>'),H('NAOMI',-1320,20,'idle','stern','>'),H('ELI',-1450,50,'idle','stern','>'),H('ROWAN',-1580,20,'idle','stern','>')]),open('ep/reset10.inc').read()+"""! rain 0
! lit 1
@ -500 -380 .68
* rainbed .8
* thunder .6
! fadein 1
> MATEO run 520 560
> ZOE run 380 560
> MALIK run 240 560
> NAOMI run 100 560
> ELI run -30 560
> ROWAN run -160 560
@ 2.4s 60 -360 .74
* run .8
* wetsteps .7 +.8
. 2.3""",'chase .8')
S('bridge',H('MATEO',-120,40,'stop','huh','>','+embers')+', '+H('ZOE',-300,20,'brace','huh','>')+', '+H('MALIK',-470,50,'brace','huh','>'),"@ MATEO x1.5\n* lightning .5\n. .9\n> MATEO look up\n. .6")
w('~ dread .8')
S('bridge','TORN0 200 30 idle plain off <',"@ 200 -420 .9\n% scrap10 2.4 200 10\n* fogwind .6\n* paper .5 +1.6\n. 1.9\n* paperfold .9\n: TORN0 on +unfold brace\n. .4\n* paperfold .9\n. .4\n* rip .8\n. .5\n@ 1.2s TORN0 x1.7\n* lowhum .8\n. 1.5",'dread .8')
arrive('bridge',[1,2,3,4,5,6,7],[-430,-290,-150,20,330,450,560],1.2,cam='@ 60 -340 .8',hs=T(0,180,40,'brace','<','+blade'))
S('bridge',', '.join([H('NAOMI',-60,40,'halt','focus','>'),H('MATEO',-240,30,'fist','mad','>','+embers'),H('ELI',-400,50,'brace','stern','>')]),"""@ NAOMI
NAOMI halt focus: They're not people. There's nobody in there. It's only paper!
@ MATEO x1.8
. .3
MATEO fist stern ~.95: Then we don't have to be careful.
: MATEO hold +sword
* swordpull 1
* flameup .9
. .6""")
w('~ fight 1')
S('bridge',', '.join([H('ROWAN',-640,10,'aim','mad','>','+bow'),H('ELI',-520,50,'brace','mad','>'),H('NAOMI',-400,20,'brace','mad','>'),H('ZOE',-280,50,'brace','mad','>','+fast'),H('MALIK',-160,10,'fist','mad','>'),H('MATEO',-60,50,'hold','mad','>','+sword +embers')]+[T(i,[170,270,370,470,210,330,430,560][i],[10,50,20,60,70,0,40,20][i]) for i in range(8)]),"@ -20 -340 .74\n. .5\n"+'\n'.join(f"> {n} run {x} 420" for n,x in [('MATEO',160),('MALIK',40),('ZOE',-80),('NAOMI',-200)])+'\n'+'\n'.join(f"> TORN{i} run {60+i*50} 460" for i in range(8))+"\n* run 1\n. .5\n! white .2\n* clang .8\n. .2",'fight 1')
block('bridge','MATEO',0,1,'red',fl='+sword +embers')
cut('bridge',[1,2,3],1)
# Zoe on the railing
S('bridge',H('ZOE',-800,190,'idle','grin','>','+fast')+', '+T(4,-120,40,'brace','<')+', '+T(5,160,50,'fist','<'),"@ -40 -360 .9\n> ZOE slide 700 1300\n% pinkstreak .6 -800 700\n* zip 1.2\n. .5\n: TORN4,TORN5 >\n> TORN4 look r\n> TORN5 look r\n. .3\n: TORN4,TORN5 floor\n* clunk .8\n. .4\n"+pop(4,-120)+"\n. .1\n"+pop(5,160)+"\n. .7")
hammer('bridge',[6,7,2],-1)
shadow('bridge',3,1)
push('bridge',[1,4],-1)
S('bridge',', '.join([H('NAOMI',-180,20,'duck','grit','>'),H('ROWAN',-340,60,'aim','mad','>','+bow +drawn'),T(5,300,40,'sneak','<'),T(7,430,20,'up','<','+blade')]),"> NAOMI hold shield\n@ 0 -320 .95\n* bowdraw .7\n. .35\n: ROWAN -drawn\n* thwip 1.1\n% arrow10 .6 -290 -270 300 -250\n. .2\n"+pop(5,300)+"\n. .12\n* thwip 1.1\n% arrow10 .6 -290 -270 430 -260\n. .2\n"+pop(7,430)+"\n. .8")
backs('bridge','ZOE','MATEO',[0,1,2,6],'pink','red',fb='+sword +embers')
# the last one
S('bridge',', '.join([H('MATEO',-330,40,'hold','mad','>','+sword +embers'),H('ELI',330,40,'brace','mad','<'),H('ZOE',-480,20,'brace','mad','>'),H('MALIK',480,20,'fist','mad','<'),T(0,0,40,'brace','>','+blade')]),"@ 0 -310 .92\n> TORN0 look l\n. .5\n> TORN0 look r\n. .5\n: TORN0 up\n> MATEO run -40 900\n. .25\n: MATEO slash\n% arc10 .7 0 -240 1 1.2 red\n* swoosh 1.3\n* flameup .8\n! white .25\n"+pop(0,0,-230,2)+"\n. 1.3")
w('~ mystery .7')
S('bridge',', '.join([H('MATEO',-60,40,'idle','plain','>',''),H('ZOE',140,30,'idle','huh','<',''),H('ROWAN',330,40,'idle','plain','<',''),H('MALIK',-240,20,'idle','plain','>',''),H('NAOMI',-420,40,'idle','plain','>',''),H('ELI',480,20,'idle','plain','<','')]),"""% pscraps on 16
@ 30 -330 .88
. 1.3
@ ZOE
ZOE open huh: Is that all?
@ ROWAN
: ROWAN kneel
. .8
: ROWAN palm focus
> ROWAN look down
* paperfold .6
. .9
ROWAN worried ~.92: They didn't even try to win.
@ 30 -330 .85
> ALL look ROWAN
. .9""",'mystery .7')
S('bridge','',"% high10 on VERA 1180 -930 .4 write -1\n@ 1180 -1000 .9\n* lowhum .8\n. 1.6\n@ #book10\n* paper .8 +1\n* boxclose .9 +1.9\n. 2.2")
S('bridge','VERA 0 40 idle plain +suit <',"@ VERA x1.8\n. .5\nVERA ~.75: Now we know.\n. .5\n* thunder .9\n! white .3\n. .5\n! fadeout .6\n. .6")
w("~ off\n# ================================================ THE INTRO\n< intro10")
# ---- the intro: behind every picture a second one, in black
t=open('ep/intro09.txt').read().replace('Too_Heavy','Midnight')
EV={'MATEO':'ASHER','ZOE':'SLOANE','MALIK':'KNOX','NAOMI':'VERA','ELI':'SILAS','ROWAN':'THORNE'};EF={'ASHER':'stern','SLOANE':'plain','KNOX':'stern','VERA':'plain','SILAS':'smug','THORNE':'grin'}
for h,e in EV.items():
    t=re.sub(rf'S_{h} (150|160) 90 s:\.6 idle \+down',f'{e} {{X}} 90 s:.58 idle {EF[e]} +suit off',t); t=t.replace('{X}','185')
    t=re.sub(rf'^: S_{h} (.*?) -down$',lambda m:f': {e} on',t,flags=re.M)

pos={'MATEO':0,'ZOE':-190,'MALIK':200,'NAOMI':-390,'ELI':390,'ROWAN':575}
for h,e in EV.items(): t=re.sub(rf'S_{h} (-?\d+) 60 fistup plain \+down',lambda m:f'{e} {int(m[1])+96} 120 fist {EF[e]} +suit off',t)
t=re.sub(r'^: S_MATEO,S_ZOE.*$',': ASHER,SLOANE,KNOX,VERA,SILAS,THORNE on',t,flags=re.M)
t=t.replace('% dusk on .55','% dusk on .72\n* switchoff .9')
open('ep/intro10.txt','w').write(t)
# ================================================ SCENE 1
suit(0)
w("# ================================================ SCENE 1: THE ROW BEHIND")
front="PRYCE 60 200 write plain, ROWAN -688 sit plain +noap +dry, NAOMI -428 sit plain, ZOE -167 sit plain, MALIK 93 sit plain, MATEO 353 sit mad, ELI 613 sit plain"
back="SILAS -560 120 idle smug, THORNE -300 120 idle grin, SLOANE -40 120 idle plain, KNOX 222 120 idle stern, ASHER 480 120 idle stern, VERA 745 120 write plain"
w(f"= class | room | mystery .5 | {front}\n! fadein .7\n% sunb9 on\n* schoolbell .7\n@ 2.6s 30 -340 .74\n* pencil .6 +1\n. 3")
w("""= class | room | | MATEO 353 sit mad, ELI 613 sit plain, MALIK 93 sit plain, NAOMI -428 sit plain, ZOE -167 sit plain
@ MATEO x1.7
. .5
MATEO sit mad ~.95: Two weeks. Paper on the bridge. Paper on the roofs. And never THEM.
@ NAOMI x1.7
NAOMI sit worried ~.95: We don't know what they look like. They could be anybody.
@ ELI x1.7
. .5
ELI sit plain ~.9: They could be sitting right behind us.
. .7""")
w("""= class | room | | NAOMI -428 sit plain, ZOE -167 sit plain, MALIK 93 sit plain, MATEO 353 sit plain, ELI 613 sit plain, ROWAN -688 sit plain +noap +dry, KID -40 110 idle happy, TUBA 480 110 idle huh
% sunb9 on
@ 30 -340 .74
. .5
> ALL look cam
. 1.3
@ KID x1.5
: KID wave happy
* giggle .5
. 1.5
@ 30 -340 .74
. .9
! fadeout .4
. .4""")
w("""~ dread .5
= rschool | day | dread .5 | KID 2000 0 off
! fadein .5
* birds .4
* crowd .3
@ 2.6s 140 -480 .8
. 2.8
= rclass | room | | TEACHR 60 200 write plain, SILAS -688 sit smug, THORNE -428 sit grin, SLOANE -167 sit plain, KNOX 93 sit stern, ASHER 353 sit stern, VERA 613 sit plain
* pencil .6
@ 2s 30 -340 .78
. 2.4
@ KNOX x1.6
. .8
@ THORNE x1.6
. .8
= rclass | room | | ASHER 353 sit plain, RBOY 130 110 idle wide >
@ RBOY x1.5
> RBOY look ASHER
RBOY wide ~.97: Hey! Did you hear the big bang last night? Over on the bridge?
@ ASHER x1.7
> ASHER look RBOY
. .5
ASHER sit happy ~.9: No. We were asleep.
. 1
@ 1.2s SLOANE x.1
. .1
= rclass | room | | SLOANE -167 sit plain
@ SLOANE x1.6
. .6
> SLOANE look down
. 1.3
! fadeout .5
. .5""".replace("@ 1.2s SLOANE x.1\n. .1\n",""))
w("""~ lonely .6
= rschool | day | lonely .6 | SLOANE -90 -60 sit plain +glove1, RGIRL 760 20 idle happy <, TEACHR 940 40 idle happy <
! fadein .6
! rain 0
@ 200 -420 .62
* birds .5
* crowd .3
. 1.6
@ 2s -60 -320 1.1
. 2
> SLOANE look down
. 1
: SLOANE palms10
. 1.5
= rschool | day | | SLOANE -90 -60 sit plain +glove1, ASHER 520 -50 idle plain <
@ 60 -310 .95
> SLOANE look ASHER
> ASHER walk 170 180
. 2.2
> SLOANE look down
@ 40 -290 1.35
* fogwind .4
. 1.4
@ SLOANE x1.8
SLOANE ~.9: Why did they catch me?
@ ASHER x1.8
> ASHER look SLOANE
. .5
ASHER plain ~.93: You were falling.
@ SLOANE x1.8
> SLOANE look ASHER
. 1.3
SLOANE sit sad ~.88: I know. You were there.
@ ASHER x1.9
. .8
> ASHER look down
. 1.3
@ 40 -290 1.1
. .6
: ASHER >
> ASHER walk 760 150
. 2.4
@ 1.8s -60 -260 1.9
> SLOANE look down
. 2.6
! fadeout .6
. .6""")
dump('10a')
