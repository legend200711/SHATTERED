from lib10 import *
from gen10e import E,HS,ES
def G(loc2,e=None,m=None,cam='@ 20 -580 .44',body='. 1.5',light='night',mus=''):
    w(f"= field | {light} | {mus} |\n% ground on"); 
    if e: w("% gi on E "+e)
    if m: w("% gi2 on M "+m)
    w(cam); w(body)
IN=[('MATEO',0,0),('ZOE',-170,70),('MALIK',180,70),('NAOMI',-330,90),('ELI',340,90),('ROWAN',70,180)]
def inside(p,f,cam='@ 0 -270 .95',body='. 1',fl='',mus='',crack=0,who=None):
    S('ingiant',', '.join(f"{n} {x} {z} {p} {f} +arm +nohelm {fl}" for n,x,z in IN if not who or n in who),("% crack10 on\n" if crack else '')+cam+'\n'+body,mus)
def inmid(p,cam='@ 0 -300 .85',body='. 1',mus=''):
    S('inhalf',', '.join(E(n,x,z,p,None,'') for n,x,z in [('ASHER',0,20),('SLOANE',-180,70),('KNOX',190,70),('VERA',-360,40),('SILAS',370,40),('THORNE',90,170)]),"% mend10 on\n"+cam+'\n'+body,mus)
w("# ================================================ SCENE 5: TWO GIANTS\n~ chase .9")
suit(1)
S('field',', '.join(H(n,-900+i*-130,z,'idle','stern','>','+sword +embers' if n=='MATEO' else '+bow' if n=='ROWAN' else '') for i,(n,x,z) in enumerate(HS[::-1])),"! fadein .5\n@ -300 -420 .66\n"+'\n'.join(f"> {n} run {560-i*130} 560" for i,(n,x,z) in enumerate(HS[::-1]))+"\n@ 2.2s 60 -380 .74\n* run .9\n* fallgrass .7\n. 2.3",'chase .9')
S('field','',"% grass10 2.4 -1000 500 8\n@ 0 -260 .8\n* fallgrass .9\n* fallgrass .9 +.7\n* rip .5 +1\n. 1.9")
S('field',', '.join(T(i,-700+i*105,[20,60,0,40,70,10,50,30][i],'sneak','>','+blade' if i%3==0 else '') for i in range(8)),"% grass10 on -1000 900 6\n@ -60 -330 .8\n"+'\n'.join(f"> TORN{i} run {-160+i*105} 440" for i in range(8))+"\n* run .8\n* fallgrass .8\n. 1.3")
S('field','',"% grass10 on 400 -300 6\n@ 0 -280 .85\n% arc10 .5 -240 -170 1 1.3 red\n* swoosh 1.2\n% puff10 .9 -200 -200 24\n* ragburst 1\n. .5\n% arc10 .5 260 -170 -1 1.3 blue\n* swoosh 1.2\n% puff10 .9 220 -200 24\n* ragburst 1\n. .45\n% arc10 .5 0 -190 1 1.5 green\n* swoosh 1.3\n% puff10 .9 20 -220 34\n* ragburst 1\n. .9\n~ off\n* crickets .5\n. 1.2")
S('field',', '.join(H(n,x+300,z,'knees' if n in('MALIK','NAOMI') else 'brace','grit','','+nohelm') for n,x,z in HS),"% pscraps on 10\n@ 0 -310 .88\n* breath 1\n* breath .9 +.9\n. 1.9\n: MALIK,NAOMI idle grit")
xr=[-560,-430,-300,-170,210,340,470,600]
arrive('field',range(8),xr,1,cam='@ 20 -350 .76')
S('field',', '.join([H('ZOE',-900,20,'idle','grit','>','+fast'),T(0,-330,40,'up','>','+blade'),T(1,-60,60,'brace','<'),T(2,220,40,'fist','<')]),"@ 0 -310 .82\n% splash9 on -330 120 .5\n* splash .7\n> ZOE slide 700 1600\n% pinkstreak .7 -800 700\n* zip 1.1\n. .55\n"+pop(0,-330)+"\n. .12\n"+pop(1,-60)+"\n. .12\n"+pop(2,220)+"\n. .8")
hammer('field',[3,4,5],1)
S('field',', '.join([H('NAOMI',-200,40,'hold','grit','>'),H('ELI',-330,30,'brace','mad','>'),T(6,300,40,'up','<','+blade')]),"> NAOMI hold shield\n@ 20 -320 .95\n> TORN6 run -60 700\n. .3\n* clang 1.1\n% hit10 .35 -110 -260\n! shake .3 9\n> TORN6 slide 120 500\n. .25\n: ELI off\n* sink .8\n% pool8 on 250 10\n. .3\n: ELI on reach stern\n> ELI at 260 40\n: ELI <\n* poofbig .7\n. .2\n% arc10 .5 150 -230 -1 .9 white\n"+pop(6,120)+"\n. .8")
block('field','ROWAN',7,-1,'green',fl='+bow')
S('field',', '.join(H(n,x+300,z,'knees' if n in('MALIK','ZOE') else 'brace','grit','','+nohelm') for n,x,z in HS),"% pscraps on 14\n@ 0 -310 .88\n* breath 1\n* breath .9 +.9\n. 1.5\n@ #clockt 11:55\n* ticktock .9\n. 1.4")
w('~ force .9')
S('field',', '.join(f"{n} {x} {z} hold mad +arm +sword {'+embers' if n=='MATEO' else ''}" for n,x,z in [('MATEO',-330,30),('ZOE',-170,20),('MALIK',0,50),('NAOMI',170,20),('ELI',320,20),('ROWAN',470,30)]),"@ 60 -330 .9\n! white .4\n* swordpull 1.1\n. .9\n@ #wheel\n* swordhum 1.2\n* whoosh .8\n* riseall .8 +.8\n. 2.2",'force .9')
S('field',H('MATEO',-60,40,'fist','grit','>','+nohelm +embers')+', '+H('ZOE',-260,20,'brace','worried','>','+nohelm')+', '+H('MALIK',150,30,'brace','grit','<','+nohelm'),"@ MATEO x1.6\nMATEO fist mad: They can't lean on each other. They've never done it.\n. .1\nMATEO fist scream !: We only have to do what we did last time!\n@ ZOE x1.8\n> ZOE look down\n. .9")
S('field',', '.join(f"{n} {x} {z} up mad +arm" for n,x,z in [('MATEO',-330,30),('ZOE',-170,20),('MALIK',0,50),('NAOMI',170,20),('ELI',320,20),('ROWAN',470,30)]),"@ 60 -310 .9\nSIXA up scream ! ~.9: SIX shadows, one light!")
w('~ rise 1')
S('field',', '.join(f"{n} {x} {z} idle grit +arm" for n,x,z in [('MATEO',-330,60),('ZOE',-170,50),('MALIK',0,70),('NAOMI',170,50),('ELI',320,50),('ROWAN',470,60)]),"% shrun on\n@ 60 -120 .82\n* hum2 1\n* swordhum .8 +.8\n. 2.4",'rise 1')
G(0,'x=0 y=1500 y2=700 s=2 p=kneel p2=kneel at=0 d=1.3',cam='@ 0 -560 .5',body='* riseall 1.1\n! shake 1.2 6\n. 1.3')
G(0,'x=0 y=700 y2=430 s=2 s2=1.6 p=kneel p2=idle at=.1 d=1.8',cam='@ 0 -600 .45',body='* swordhum 1\n* lightsup .9 +1\n. 2.2')
G(0,'x=0 y=900 s=2.5 p=idle p2=fist at=1.2 d=.4',cam='@ 0 -900 .8\n@ 2s 0 -1020 .95',body='* warmchime .9\n. 2')
w("@ #windows10\n* crowd .8\n* cheer .9\n. 1.9")
w('~ dread .9')
S('field',', '.join(E(n,x,z,'idle',None,'') for n,x,z in [('VERA',-400,40),('SLOANE',-240,60),('ASHER',-80,40),('KNOX',90,60),('SILAS',260,40),('THORNE',420,60)]),"@ 0 -330 .9\n* fogwind .8\n. 1.5\n@ 1.4s 0 -420 .85\n: VERA,SLOANE,ASHER,KNOX,SILAS,THORNE toast\n: VERA,SLOANE,ASHER,KNOX,SILAS,THORNE +half\n* swordhum .9\n. 1.3\n@ #join10\n* clang .7 +.55\n* clang .7 +.85\n* clang .7 +1.15\n* clang .75 +1.45\n* clang .8 +1.75\n* clang .9 +2.05\n. 3.1",'dread .9')
S('field',', '.join(E(n,x,z,'up',None,'') for n,x,z in [('VERA',-400,40),('SLOANE',-240,60),('ASHER',-80,40),('KNOX',90,60),('SILAS',260,40),('THORNE',420,60)]),"@ 0 -330 .9\nTSIX - ~.8: One night.\n. .4\n! shake .8 6\n* lowhum 1.2\n. .7")
w('~ giant 1')
G(0,None,'x=560 y=1500 p=up y2=1120 s=2.2 at=.3 d=1.2',cam='@ 380 -420 .6',body='% out10 2.6\n* metalgroan 1.1\n* bigboom 1 +.9\n! shake 1.6 8\n. 2',mus='giant 1')
G(0,None,'x=300 y=1700 y2=900 s=1.9 p=push p2=brace at=0 d=2.4',cam='@ 200 -500 .5',body='* metalgroan 1.1\n* bigboom 1.1 +1\n* bigboom 1.1 +1.9\n! shake 2.2 8\n. 2.5')
G(0,None,'x=200 y=900 y2=430 s=1.9 p=brace p2=idle at=.1 d=2.6',cam='@ 120 -560 .44\n@ 2.8s 120 -700 .42',body='* lowhum 1.3\n* riseall .9\n. 3')
G(0,None,'x=0 y=1700 y2=1060 s=2.7 p=idle at=0 d=3',cam='@ 0 -1000 .9',body='* lowhum 1\n* swordhum .8 +1\n. 3')
G(0,'x=-430 y=460 s=1.5 p=idle','x=430 y=460 s=1.8 p=idle',cam='@ 0 -620 .42',body='* fogwind .8\n. 2.2')
S('ingiant',', '.join(f"{n} {x} {z} idle {f} +arm +nohelm >" for n,x,z,f in [('ROWAN',0,50,'scared'),('MALIK',210,40,'grit'),('ZOE',-210,70,'scared'),('MATEO',-400,40,'grit')]),"@ ROWAN x1.6\n> ALL look 900,-700\n. .6\nROWAN scared ~.9: It isn't torn anymore.\n@ MALIK x1.6\n. .2\nMALIK brace grit !: I've got the middle. Lean on me!\n@ -60 -290 .9\n: ROWAN,ZOE,MATEO leanb grit\n* cloth .8\n. .7")
# ---------------------------------------------------------------- THE GREAT BATTLE
G(0,'x=-900 x2=-260 y=460 s=1.5 p=fist at=0 d=1.5 walk=2','x=1000 x2=330 y=460 s=1.8 p=fist at=0 d=1.5 walk=2',cam='@ 20 -600 .42',body='* bigboom .9 +.3\n* bigboom .9 +.7\n* bigboom 1 +1.1\n! shake 1.6 12\n. 1.25')
G(0,None,None,cam='@ 0 -120 .8',body='% splash9 on -300 200 1.1\n% splash9 on 350 200 1.1\n* splash 1.2\n* bigboom .9\n! shake .7 16\n. 1.1')
G(0,'x=-300 x2=-230 y=640 s=1.9 p=fistup p2=push at=.1 d=.3','x=420 x2=330 y=640 s=2.2 p=fist p2=push at=.1 d=.3',cam='@ 40 -760 .55',body='* whoosh 1.2\n. .28\n% hit10 .5 40 -760 2.6\n! white .3\n* bigboom 1.4\n* clang 1.1\n! shake .7 18\n. 1.2')
inside('push','grit',body='! shake .8 12\n* metalgroan .9\n. .9')
G(0,'x=-240 x2=-420 y=520 s=1.5 p=push p2=lean at=.3 d=.6','x=330 x2=200 y=520 s=1.8 p=push at=.3 d=.6',body='* stompall 1 +.3\n* metalgroan 1\n. 1.4')
G(0,'x=-420 x2=-170 y=520 s=1.5 p=brace p2=slash at=.2 d=.35','x=250 x2=430 y=520 s=1.8 p=brace p2=lean at=.5 d=.5',body='* whoosh 1.2\n. .4\n% hit10 .5 100 -560 2.2\n* bigboom 1.2\n! shake .5 14\n. 1')
G(0,'x=-170 y=520 s=1.5 p=brace p2=duckg at=.35 d=.25','x=430 x2=260 y=520 s=1.8 p=brace p2=hslash at=.3 d=.4',body='* whoosh 1.4 +.3\n. 1.2')
# the jump
S('ingiant','ZOE 0 90 duckg grit +arm +nohelm >, MATEO -250 70 brace grit +arm +nohelm >',"@ ZOE x1.3\n* charge .8\n. .5\n: ZOE cheer scream\n* boing .5\n* whoosh 1\n. .5")
G(0,'x=-500 x2=-60 y=430 y2=-300 s=1.3 p=sneak p2=up at=.1 d=.9',None,cam='@ -60 -700 .42',body='* whoosh 1.3\n* riseall .8\n. 1.1')
G(0,'x=-260 y=760 y2=200 s=1.35 p=up p2=fistup at=0 d=.9','x=300 y=-60 s=1.7 p=fistup p2=hpress at=.9 d=.3',cam='@ 20 -860 .5',body='* fogwind .8\n. .75\n* lowhum 1.2\n. .15\n% hit10 .5 -120 -620 2.4\n* bigboom 1.3\n! shake .5 16\n. .7')
G(0,'x=-260 y=-300 y2=640 s=1.5 p=silly p2=sit at=0 d=.55',None,cam='@ -100 -500 .46',body='* whoosh 1.2\n. .42\n% dust10 1.6 -260 200\n* bigboom 1.5\n! shake .9 20\n. 1.3')
inside('brace','scream',body='! shake .8 16\n* clunk 1.2\n: ALL floor shock\n. 1.1')
G(0,'x=-320 y=640 y2=460 s=1.5 p=kneel p2=brace at=.2 d=1',None,body='* riseall .9\n. 1.4')
# vines and thorns
S('ingiant','ROWAN 0 60 grabl mad +arm +nohelm >',"@ ROWAN x1.3\n* vines .9\nROWAN - ! ^^: NNN!\n. .2".replace("ROWAN - ! ^^: NNN!\n",'. .5\n'))
G(0,'x=-420 y=640 s=1.9 p=idle p2=grabl at=.05 d=.35','x=480 y=640 s=2.2 p=idle p2=hgrab at=.1 d=.4',cam='@ 40 -760 .55',body='* whoosh 1\n. .3\n% gvines on -120 -780 420 -980\n* vines 1.2\n. 1.3\n% tback10 on 420 -980 -120 -780\n* vines 1.1\n* woodlegs .9\n. 1.5')
S('ingiant','ROWAN 0 60 grabl shock +arm +nohelm >, NAOMI -260 80 brace worried +arm +nohelm >',"@ 0 -290 1.2\n% thorn9 on 190 60 240 240\n* vines .9\n. .5\n> ROWAN slide -130 500\n: ROWAN halt shock\n. .8")
S('inhalf',E('THORNE',0,60,'pull','grin','<'),"% mend10 on\n@ THORNE x1.4\n. 1")
# Eli
S('ingiant','ELI 0 80 idle grit +arm +nohelm >',"@ ELI x1.6\n> ELI look l\n* lowhum .8\n. .6\n: ELI <\n: ELI pointl stern\n. .5")
G(0,'x=-60 y=560 s=1.6 p=brace p2=halt at=.3 d=.4 dir=-1',None,body='* whoosh .8\n. .6\n* fogwind .8\n. .7')
G(0,'x=-120 x2=-620 y=560 s=1.6 p=halt p2=lean at=.55 d=.4 dir=-1','x=900 x2=330 y=560 s=1.9 p=fist p2=hslash at=.1 d=.5 walk=1',body='* rushin 1\n. .4\n% hit10 .5 60 -560 2.4\n* bigboom 1.4\n! shake .6 16\n. 1.1')
S('ingiant','ELI 0 80 floor shock +arm +nohelm >, NAOMI 260 80 kneel worried +arm +nohelm <',"@ ELI x1.6\n. .3\nELI floor shock !: I didn't see it. I ALWAYS see it!")
inmid('brace',body='* lowhum .9\n> ALL look l\n. 1.2\n: ASHER,SLOANE,KNOX,VERA,SILAS,THORNE push\n* stompall 1\n. .8')
# one after the other, without a break
for i,(ex,ex2,mx,mx2,p,hx,hy) in enumerate([(-420,-560,380,200,'hslash',-180,-700),(-560,-660,200,60,'push',-320,-560),(-660,-780,60,-90,'hslash',-480,-640)]):
    G(0,f'x={ex} x2={ex2} y=540 s=1.55 p=halt p2=lean at=.3 d=.3',f'x={mx} x2={mx2} y=540 s=1.85 p=fist p2={p} at=.05 d=.35',cam=f'@ {-120-i*60} -600 {.46+i*.03:.2f}',body=f'* whoosh 1.2\n. .28\n% hit10 .4 {hx} {hy} 2.2\n* bigboom 1.2\n* clang .8\n! shake .4 15\n. .5')
inside('lean','grit',body='! shake .6 14\n* clunk 1.2\n* metalgroan .8\n. .8')
# a shield as big as a house
S('ingiant','NAOMI 0 60 halt mad +arm +nohelm >, MALIK -250 80 brace grit +arm +nohelm >, ELI 270 90 brace grit +arm +nohelm >',"@ NAOMI x1.3\n* singwave .9\n. .8")
G(0,'x=-420 y=560 s=1.6 p=halt','x=760 x2=330 y=560 s=1.9 p=fist p2=push at=.35 d=.4 walk=1',cam='@ -20 -620 .46',body='% gshield10 on -60 -640 .75\n* singwave 1.1\n. .7\n% hit10 .4 0 -660 2.4\n* bigboom 1.3\n* glasscrack 1.1\n! shake .4 14\n. .5\n* shatter 1.2\n* glassburst .9\n. 1')
S('ingiant','NAOMI 0 60 up shock +arm +nohelm >, MALIK -250 80 brace grit +arm +nohelm >',"@ -60 -290 1.1\n> NAOMI slide -130 500\n* clunk .9\n! shake .4 12\n: MALIK grabl grit\n. .8")
S('ingiant','MATEO 0 60 push mad +arm +nohelm +embers >, ZOE -220 80 brace mad +arm +nohelm >',"@ MATEO x1.4\n* flameup 1\n. .7")
G(0,'x=-480 y=560 s=1.6 p=push','x=480 y=560 s=1.9 p=brace p2=halt at=.4 d=.3',cam='@ 0 -620 .45',body='% gfire10 on -230 -640 330\n* flameup 1.2\n* rushin 1\n. .7\n* freeze 1\n* icecrack 1\n. 1.3')
inmid('halt',cam='@ ASHER x1.3',body='* icecrack .7\n. .9')
# the throw
G(0,'x=-260 y=640 s=1.8 p=brace p2=lean at=.3 d=.3','x=300 y=640 s=2.2 p=idle p2=hgrab at=.1 d=.35',cam='@ 0 -720 .55',body='* clang 1.1 +.3\n* metalgroan 1.2\n. 1.3')
G(0,'x=-200 x2=-1500 y=200 y2=-300 s=1.4 p=silly at=.25 d=1 hop=520 sway=1','x=320 y=540 s=1.9 p=hgrab p2=hslash at=0 d=.35',cam='@ -200 -760 .41',body='* whoosh 1.5\n* riseall .7\n. 1.1')
w("= mill | night | |\n% shadowfly10 on\n@ 0 -700 .6\n* whoosh 1.3\n. 1.1\n= roofs9 | night | |\n! nh 3\n@ 0 -500 .8\n. .3\n% dust10 3 200 -200\n* bigboom 1.6\n! shake 1.3 20\n! white .2\n. 2.2")
S('hallroof0' if 0 else 'field','',"% dust10 2.6 0 0\n% gi on E x=0 y=900 s=1.9 p=slump\n@ 0 -500 .55\n* fogwind 1\n. 1.9")
S('ingiant',', '.join(f"{n} {x} {z} {p} {f} +arm +nohelm {d}" for n,x,z,p,f,d in [('MATEO',-60,20,'floor','grit','>'),('ZOE',-280,70,'floor','sad','>'),('MALIK',190,60,'floor','grit','<'),('NAOMI',-470,40,'floor','scared','>'),('ELI',400,60,'floor','worried','<'),('ROWAN',560,110,'floor','sad','<')]),"% crack10 on\n@ 40 -240 .85\n* glasscrack 1\n* glasscrack .7 +.7\n. 2.2\n@ MATEO x1.6\nMATEO floor mad !: Up! Again!\n: MATEO kneel grit\nMATEO kneel scream !: Get up!\n@ 40 -270 .85\n: MATEO brace grit\n> MATEO look MALIK\n: MALIK kneel grit\n. .5\n: ELI,ROWAN brace grit\n: MALIK brace grit\n. .5\n: ZOE,NAOMI brace grit\n* riseall .7\n. .9")
suit('+arm +nohelm')
S('ingiant',', '.join(f"{n} {x} {z} brace {f} +arm +nohelm {dd}" for n,x,z,f,dd in [('MATEO',-60,20,'mad','>'),('ZOE',-200,60,'mad','<'),('MALIK',90,50,'mad','>'),('NAOMI',-330,40,'worried','<'),('ELI',230,70,'stern','>'),('ROWAN',350,40,'mad','>')]),"% crack10 on\n@ 0 -300 .85\n* paper .8\n* paperfold .8 +.3\n> ALL look up\n. 1")
arrive('ingiant',range(8),[-640,-500,-360,-210,210,360,500,640],1,cam='@ 0 -350 .74',mus='chase 1')
cut('ingiant',[0,1,2],1,'@ 20 -320 .95')
shadow('ingiant',3,1)
block('ingiant','ZOE',4,1,'pink')
S('ingiant',', '.join([H('MALIK',-30,40,'grabl','grit','>'),T(5,110,40,'silly','<'),H('NAOMI',-260,60,'push','mad','<'),T(6,-400,40,'brace','>')]),"@ -40 -320 .95\n. .25\n% hit10 .35 -340 -260\n* clang 1\n> TORN6 slide -620 800\n: MALIK swing scream\n> TORN5 slide 520 1000\n> TORN5 jump 260 .6\n* whoosh 1.2\n. .35\n"+pop(6,-560)+"\n. .15\n"+pop(5,440,-330)+"\n. .8")
shoot('ingiant',[7],-1)
suit(1)
inside('leanb','grit',crack=1,body='* cloth .8\n* metalgroan .6\n@ 1.4s 0 -300 1.1\n. 1.5')
w('~ force 1')
G(0,'x=-200 y=760 y2=450 s=1.6 p=kneel p2=brace at=.1 d=1.4',None,body='* riseall 1.1\n* metalgroan .7\n. 1.9',mus='force 1')
inside('fist','mad',crack=1,cam='@ MATEO x1.5',body='MATEO fist scream !: The big one! Everything we\'ve got!\n: ALL up scream\n@ 0 -300 .9\n! white .3\n. .5')
w("@ #wheel\n* swordhum 1.3\n* whoosh .9\n. 1.6")
G(0,'x=-100 y=540 s=1.6 p=idle p2=fistup at=0 d=.5 sw=1 sa=.2',None,cam='@ 0 -700 .46\n@ 1.8s 40 -860 .5',body='! white .5\n* flameup 1.1\n* swordhum 1.3\n% glitter10 on 0 -900 1400\n. 2.2')
w("@ #windows10\n* heart .9\n* heart .9 +.9\n. 1.9")
w('~ giant 1')
G(0,None,'x=120 y=560 s=1.9 p=idle sw=1 sa=.9 sa2=-.15 at=.2 d=1.3',cam='@ 20 -700 .45',body='* lowhum 1.3\n* swordhum 1 +.5\n. 2.2',mus='giant 1')
G(0,'x=-1000 x2=-420 y=470 s=1.5 p=fistup at=0 d=1.5 walk=2 sw=1 sa=.3','x=1100 x2=470 y=470 s=1.8 p=idle at=0 d=1.5 walk=1 sw=1 sa=-.2',cam='@ 20 -620 .42',body='* bigboom .9 +.3\n* bigboom 1 +.7\n* bigboom 1 +1.1\n! shake 1.6 12\n. 1.25')
for i,(ex,mx,ep,mp,hx,hy) in enumerate([(-400,420,'hslash','brace',60,-700),(-430,360,'brace','hslash',-60,-560),(-360,400,'fistup','brace',20,-840)]):
    G(0,f'x={ex-140} x2={ex} y=520 s=1.55 p=fistup p2={ep} at=.1 d=.35 sw=1 sa=-.2 sa2=.5',f'x={mx+160} x2={mx} y=520 s=1.85 p=idle p2={mp} at=.1 d=.35 sw=1 sa=.3 sa2=-.45',cam=f'@ {[40,-40,0][i]} -660 {[.46,.5,.54][i]}',body=f'* whoosh 1.3\n. .4\n% hit10 .45 {hx} {hy} 2.6\n* clang 1.3\n* bigboom 1.1\n! shake .45 15\n! white .15\n. .75')
    if i==0: inside('push','grit',crack=1,body='! shake .5 12\n* metalgroan .8\n. .8')
    if i==1: inmid('push',body='* lowhum .8\n* stompall .9\n. .8')
G(0,'x=-300 x2=-470 y=520 s=1.55 p=brace p2=lean at=.15 d=.5 sw=1 sa=.4','x=520 x2=330 y=520 s=1.85 p=idle p2=brace at=.1 d=.5 sw=1 sa=-.3',body='* stompall 1.1\n* metalgroan .9\n! shake .5 10\n. 1')
G(0,'x=-900 x2=-380 y=480 s=1.5 p=fistup at=0 d=1 walk=2 sw=1 sa=.3','x=430 y=480 s=1.8 p=brace sw=1 sa=-.3',body='* bigboom .9 +.25\n* bigboom 1 +.6\n* bigboom 1 +.9\n! shake 1 12\n. .85')
w("~ off\n= field | night | off |\n@ #clash10 meet\n* whoosh 1.3\n* clang 1.4 +.33\n* bigboom 1.3 +.33\n. 1.3\n@ #clash10 even\n* swordhum 1.1\n. 1.3")
w("~ rise .9")
for i in range(6): w(f"@ #duo10 {i}\n* swordhum {.3+i*.05:.2f}\n. .62")
w("@ #clash10 even\n* swordhum .6\n. 1.2\n@ #duo10 0\n. .5\nASHER - ~.88: Do you know why you're going to lose?\n~ off\n. .9\nASHER - ~.85: You taught us.\n. .5")
S('ingiant','MATEO 120 40 push grit +arm +nohelm >, ZOE -200 60 push grit +arm +nohelm >',"% crack10 on\n@ MATEO x1.7\n! shake 1.4 4\n. .6\n> MATEO look ZOE\n: MATEO worried\n. .9")
S('ingiant','ZOE 0 60 hold sad +arm +nohelm +sword <',"> ZOE hold glovep l\n% crack10 on\n@ ZOE x1.5\n> ZOE look down\n* heart .7\n. 1.9\n@ 1s 0 -230 2.6\n. 1.2")
w("= field | night | |\n@ #clash10 crack\n* glasscrack 1.2 +.2\n* glasscrack .9 +.9\n* glasscrack 1 +1.5\n. 2\n@ #clash10 break\n* shatter 1.3\n* glassburst 1\n* bigboom 1.2\n! shake .7 16\n. 2")
w("@ #clockt 12:00 strike\n* towerbell 1.2\n. .9\n* towerbell 1.2\n. .9\n* towerbell 1.2\n. .9")
w("! ctime 12:00\n~ lonely .9")
G(0,'x=-120 y=450 y2=560 s=1.6 p=idle p2=kneel at=1 d=1.6','x=640 y=460 s=1.8 p=idle sw=1 sa=.5',cam='@ 60 -560 .43',body='% out10 4.4\n* switchoff 1.1\n. .5\n* towerbell 1\n. .6\n* metalgroan 1.1\n* bigboom .9 +1\n! shake .4 6\n. 1.8',mus='lonely .9')
w("= field | night | |\n% ground on\n% housebig10 on 260 90\n% dimhand10 on 20 110 1\n@ 120 -260 .75\n* metalgroan .7\n. .9\n* softland 1\n* windowbang .4 +.1\n. 1.6")
G(0,'x=-120 y=560 s=1.6 p=kneel split=.5',None,cam='@ 20 -460 .5',body='% out10 3.6\n% fogout 4 -120 300\n% glitter10 on -120 -400 900\n* fogwind 1.3\n* towerbell .9\n. 2.4')
w("@ #windows10 dark\n* towerbell .8\n. 2.2\n! fadeout .4\n. .4")
# ================================================================ SCENE 6
w("# ================================================ SCENE 6: RETREAT\n~ lonely .7")
LY=[('MATEO',-60,20,'>'),('ZOE',-260,70,'>'),('MALIK',150,60,'<'),('NAOMI',-450,30,'>'),('ELI',350,70,'<'),('ROWAN',540,30,'<')]
S('field',', '.join(f"{n} {x} {z} down10 sad +arm +nohelm {d}" for n,x,z,d in LY),"! fadein .8\n@ 40 -240 .85\n* crickets .3\n. 1.6\n"+'\n'.join(f"% gone10 1.2 {dict((a,b) for a,b,_,_ in LY)[n]} {SC[n]} {dict((a,c) for a,_,c,_ in LY)[n]}\n: {n} -arm{' +noap +dry' if n=='ROWAN' else ''}\n* switchoff .7\n* fogsizzle .4\n. .5" for n in ['MATEO','ZOE','MALIK','NAOMI','ELI','ROWAN'])+"\n. 1",'lonely .7')
suit(0)
w("@ #dark6 still\n* fogwind .5\n. 2.2".replace("#dark6","#grass6"))
S('field',', '.join(E(n,x,z,'idle',None,'') for n,x,z in [('VERA',-260,240),('SLOANE',-120,250),('ASHER',20,240),('KNOX',170,250),('SILAS',320,240),('THORNE',460,250)]),"% gi on M x=-760 y=520 s=1.75 p=idle\n@ -260 -500 .58\n"+'\n'.join(f"> {n} walk {x} 60 z80" for n,x in [('VERA',-260),('SLOANE',-110),('ASHER',40),('KNOX',200),('SILAS',350),('THORNE',500)])+"\n* stompall .6\n* stompall .65 +.7\n* stompall .7 +1.4\n. 2.4")
S('field',H('MATEO',-60,20,'down11','sad','>')+', '+H('MALIK',200,60,'down10','sad','<')+', '+H('ZOE',-280,60,'down10','sad','>'),"@ -20 -260 1\n. .6\n: MATEO kneel grit\n* breath .9\n. 1\n: MATEO idle grit\n. .7\n@ MATEO x1.7\nMATEO fist grit ~.85: Shadows...\n. .5\nMATEO - fist worried ~.85: rise.\n% sparkout10 .7 40 -230\n* spark1 .6\n* fogsizzle .5\n~ off\n. 1.8\n@ -20 -280 .95\n. 1.5\n: MATEO armsout10 grit\n. 1.1".replace("fist grit ~.85: Shadows...\n. .5\nMATEO - fist worried ~.85: rise.","fist grit ~.8: Shadows... rise."))
S('field',H('MATEO',-220,20,'armsout10','grit','>')+', '+E('ASHER',230,40,'idle','stern','<')+', '+E('KNOX',400,60,'idle','stern','<')+', '+E('SLOANE',560,40,'idle','plain','<'),"@ ASHER x1.8\n. .4\nASHER plain ~.9: Sit down, Mateo.\n@ MATEO x1.8\n. .9\nMATEO armsout10 grit ~.9: No.\n@ 40 -310 .95\n. 1")
w('~ lonely .8')
S('field',H('MALIK',0,50,'down10','grit','>')+', '+H('MATEO',-220,30,'armsout10','grit','>'),"@ MALIK x1.3\n: MALIK kneel grit\n* breath .8\n. .8\n: MALIK brace grit\n. .5\n: MALIK down11 sad\n* clunk .8\n. .8\n: MALIK kneel grit\n. .6\n: MALIK down10 cry\n* softland .8\n. 1.2",'lonely .8')
S('field',H('ROWAN',0,40,'down10','worried','>'),"@ ROWAN x1.3\n. .5\n: ROWAN reachr10 worried\n. .9\n@ #leaf10\n* vines .3 +.6\n* pop .1\n. 2.6".replace("* pop .1\n",''))
w('~ wonder .8')
S('field',H('MATEO',-300,20,'armsout10','grit','>')+', '+E('ASHER',330,40,'idle','stern','<')+', '+E('KNOX',490,60,'idle','stern','<')+', SENSEI -20 40 stop stern > off, ONYX 110 30 > off',"> SENSEI hold staff\n@ 0 -310 .85\n. .4\n% fogwall10 on 220 260\n* fogwind 1.3\n. .9\n: SENSEI on\n: ONYX on\n. .5\n* meow .8\n. .8\n@ SENSEI x1.5\n. .8",'wonder .8')
S('field',H('MATEO',-200,20,'idle','huh','<')+', '+H('ZOE',-60,60,'kneel','huh','<')+', SENSEI 160 40 stop stern <',"> SENSEI hold staff\n% door10 on -520 open\n% fogwall10 on 420 200\n@ -180 -320 .8\n* doorslow .8\n* warmchime .8\n. 1.9\n@ SENSEI x1.6\nSENSEI stern: Everybody inside.\n@ MATEO x1.7\nMATEO reach scream !: We can't leave! The whole TOWN is there!\n@ SENSEI x1.7\n. .4\nSENSEI sad ~.9: If you stay, there's nobody left who can come back.\n~ lonely .7\n@ MATEO x1.7\n> MATEO look r\n. 1")
w("= over | night | |\n! lit .25\n! lordsky 0\n@ 0 -480 1\n. 1.6")
S('field',', '.join([H('NAOMI',-330,40,'down10','sad','>'),H('ZOE',-130,60,'down10','sad','<'),H('ELI',80,40,'kneel','worried','>'),H('MALIK',230,50,'down11','sad','<'),H('ROWAN',430,40,'kneel','sad','<')]),"@ NAOMI x1.6\n. .9\n@ ZOE x1.6\n> ZOE look down\n. .9\n@ 170 -240 1.3\n: ELI reach worried\n. 1.1")
S('field',H('MATEO',0,40,'idle','sad','>'),"% door10 on -420 open\n@ 1.5s MATEO x2\n. 1.3\n> MATEO look down\n. 1.2\nMATEO cry ~.75: Retreat.\n. .9")
w('~ chase 1')
xs=[-90,20,130,230,330,430,540,640,740,840]
S('field',', '.join([E('ASHER',130,90,'idle','stern','<'),E('KNOX',560,90,'idle','stern','<')]+[T(i,x+500,10+(i*23)%60,'sneak','<','+blade' if i%3==0 else '') for i,x in enumerate(xs)]),"@ 180 -320 .78\n> ASHER look l\n"+'\n'.join(f"> TORN{i} run {x-200} 560" for i,x in enumerate(xs))+"\n* run 1\n* rip .8\n. 1",'chase 1')
S('field','ONYX -420 40 >, '+T(0,90,40,'brace','<')+', '+T(1,240,60,'fist','<'),"@ -60 -300 .95\n> ONYX run 60 900\n> ONYX jump 300 .6\n* yelp .1\n* hiss 1\n. .42\n% hit10 .35 90 -330\n"+pop(0,90)+"\n> ONYX run 230 800\n. .25\n"+pop(1,240)+"\n. .9".replace("* yelp .1\n",''))
S('field','SENSEI 0 40 brace stern >, '+', '.join([T(2,-200,40,'up','>','+blade'),T(3,200,40,'brace','<'),T(4,-330,20,'fist','>'),T(5,340,60,'sneak','<')]),"> SENSEI hold staff\n@ 0 -300 1\n> TORN2 run -110 400\n> TORN3 run 110 400\n. .25\n: SENSEI swing\n% arc10 .35 -90 -200 -1 .9 gold\n* swoosh 1.3\n"+pop(2,-110)+"\n. .16\n: SENSEI slash\n% arc10 .35 90 -200 1 .9 gold\n* swoosh 1.3\n"+pop(3,110)+"\n> TORN4 run -120 700\n> TORN5 run 120 700\n. .22\n: SENSEI swing\n% arc10 .35 -90 -200 -1 .9 gold\n* swoosh 1.3\n"+pop(4,-130)+"\n. .16\n: SENSEI slash\n% arc10 .35 90 -200 1 .9 gold\n* swoosh 1.3\n"+pop(5,130)+"\n. .5\n: SENSEI idle stern\n. .8")
S('field',H('MALIK',-160,40,'kneel','grit','>')+', '+T(6,160,40,'up','<','+blade')+', '+H('ELI',-330,60,'brace','worried','>'),"@ -20 -280 1.1\n> TORN6 run -60 500\n. .3\n: MALIK grabl grit\n* clang .7\n. .25\n: MALIK swing scream\n> TORN6 jump 420 .8\n> TORN6 slide 620 900\n* whoosh 1.3\n. .5\n"+pop(6,600,-300)+"\n: MALIK down10 grit\n. .6")
S('field',', '.join([H('MATEO',-640,70,'reach','scream','>'),H('ELI',-80,40,'pull','grit','<'),H('MALIK',70,50,'heavy','grit','<'),H('ROWAN',240,30,'pull','grit','<'),H('NAOMI',370,50,'idle','scared','<'),H('ZOE',520,40,'idle','sad','<')]),"% door10 on -520 open\n@ -120 -320 .78\n> ELI walk -520 260 z60\n> MALIK walk -440 270 z60\n> ROWAN walk -380 280\n> NAOMI walk -300 290\n> ZOE walk -260 330\n* run .6\n. 1.5\n: ELI off\n. .3\n: MALIK off\n> ROWAN walk -520 260\n> NAOMI walk -480 260\n. .4\n: ROWAN off\n. .25\n: NAOMI off\n> ZOE walk -520 260\n. .8\n: ZOE off\n. .4")
w('~ lonely .8')
S('field',H('MATEO',-430,50,'idle','sad','>')+', ONYX -560 60 <, '+E('SLOANE',260,40,'idle','plain','<')+', '+E('ASHER',470,80,'idle','stern','<')+', '+E('KNOX',620,90,'idle','stern','<'),"% door10 on -520 open\n: ONYX off\n@ -90 -320 .8\n. 1.4\n@ MATEO x1.8\n> MATEO look SLOANE\n. 1.3\n@ SLOANE x1.9\n> SLOANE look MATEO\n. 2.1\n@ -90 -320 .8\n. .5\n: MATEO <\n> MATEO walk -520 160 z60\n. .7\n: MATEO off\n. .3",'lonely .8')
S('field',E('SLOANE',260,40,'idle','plain','<')+', '+E('ASHER',470,80,'idle','stern','<')+', '+E('KNOX',620,90,'idle','stern','<'),"% door10 on -520 shut\n* doorslam .9 +.3\n@ -90 -320 .8\n. 1.7\n* fogwind .5\n. .9")
S('field',E('KNOX',120,40,'idle','stern','<')+', '+E('SLOANE',-130,40,'idle','plain','>'),"% gloveon10 1.5 60 -30\n@ 0 -300 1.05\n> KNOX look down\n. .7\n: KNOX kneel stern\n. .5\n> KNOX hold glovep l\n: KNOX idle soft\n. .7\n: KNOX reachl soft\n. .7\n> KNOX drop\n> SLOANE hold glovep\n: SLOANE hold plain\n: KNOX idle stern\n. .4\n@ SLOANE x1.5\n> SLOANE look down\n. 2\n> SLOANE drop\n: SLOANE pocket plain\n* cloth .7\n. .7\n> SLOANE look cam\n. 1.3\n! fadeout .8\n. .8")
# ================================================================ SCENE 7
w("# ================================================ SCENE 7: BOOTH FOUR\n~ lonely .7")
B=[('MATEO',-420),('ZOE',-260),('MALIK',-95),('NAOMI',75),('ELI',235),('ROWAN',410)]
def booth(body,skip=(),mus='',f='sad',extra=''):
    w(f"= diner | dim | {mus} | "+', '.join(f"{n} {x} sit {f} {'+noap +dry' if n=='ROWAN' else ''}" for n,x in B if n not in skip)+extra+"\n! table x\n% hairgrass10 on\n% handles11 on\n% lamp10 on\n"+body)
w("= diner | dim | lonely .7 | MAN 2000 0 off\n! peekc 0\n! fadein .9\n% darkbooth on .6\n% chairsup on -960 -680\n% jukeclock on 930 20 .42\n@ -600 -330 .85\n@ 3.4s 200 -340 .8\n* ticktock .6\n* ticktock .6 +1.3\n* ticktock .6 +2.6\n. 3.4")
booth("> ALL look down\n@ 2s 0 -340 .95\n. 2.6")
w("= diner | dim | | MAN 2000 0 off\n% darkbooth on .4\n% jukeclock on 930 20 .42\n! peekc 1\n@ 930 -440 1.9\n* boxopen .6\n. 2\n! peekc 0\n* boxclose .4\n. 1.2")
booth("""> ALL look down
@ NAOMI x1.6
. .8
NAOMI sit sad ~.9: I don't have a plan.
. 1.5
NAOMI sit cry ~.9: I don't have a Plan B, either.
@ MALIK x1.6
. .8
MALIK sit sad ~.9: I had the middle. I should have held it.
@ ROWAN x1.6
. .6
ROWAN sit sad ~.9: It wasn't the middle.
@ ELI x1.6
. .8
ELI sit sad ~.9: They were better than us. At being us.
. .5
@ 0 -340 .95
. 1.4
@ ZOE x1.7
. .6
> ZOE look MATEO
. .8
ZOE sit sad ~.93: She came to talk to us. She was standing right there. And you said, "She's one of them."
@ MATEO x1.7
. .8
MATEO sit sad ~.85: I know.
@ ZOE x1.7
. .2
ZOE sit cry ! ~.95: We could have been SEVEN.
. .4
@ MATEO x1.8
> MATEO look ZOE
. 1.3
> MATEO look down
. 1.6""")
w("""= diner | dim | | BENNY 1000 40 idle sad +coat10 +pale10 <, ONYX 560 30 <
% darkbooth on .3
@ 720 -320 .95
> BENNY walk 730 90
* woodlegs .5
* woodlegs .5 +1
. 2.6
@ BENNY x1.6
BENNY soft ~.9: Still up?
. 1.1
BENNY sad ~.88: I don't feel so good today, kids. I think I'll go upstairs.
@ 720 -320 .95
> BENNY walk 900 90
. 1.6
: BENNY <
. .3
@ BENNY x1.6
BENNY soft ~.88: You'll put out the light?
. .3
@ 720 -320 .95
> BENNY walk 1200 110
* woodlegs .5
. 1.9""")
booth("> ALL look down\n@ 0 -340 .95\n* woodlegs .45\n* woodlegs .4 +.7\n* woodlegs .35 +1.4\n* doorslow .5 +2.2\n. 2.4",extra=", ONYX 590 40 <")
w("= diner | dim | | ONYX 560 30 <\n% darkbooth on .35\n@ ONYX x1.5\n> ONYX look up\n* purr .1\n* lowhum .5\n. 1.9".replace("* purr .1\n",''))
booth("""@ MATEO x1.6
: MATEO sit sad
> MATEO look down
. .7
: MATEO reachsit10 sad
. .6
% bandt10 on -425 -158
* click1 .5
. 1.2
MATEO sit sad ~.88: Maybe we were never that good. Maybe it was just that they weren't.
. .9
@ 1.5s 0 -340 .95
> MATEO look r
. 1.8
@ MATEO x1.7
> MATEO look ROWAN
. .5
MATEO sit worried ~.85: Are we still a team?
~ off
@ 0 -340 .95
. 1.6
@ MALIK ELI 130
> ALL look down
. 1.6
@ ZOE x1.7
. 1.6""")
w('~ lonely .7')
order=['ROWAN','ELI','NAOMI','MALIK','ZOE']
for i in range(5):
    sk=order[:i+1]
    booth(f"% bandt10 on -425 -158\n> ALL look down\n@ {[120,60,0,-60,-120][i]} -340 .95\n* cloth .5\n* stompall .1\n* woodlegs .35 +.3\n. {[1.3,1.1,1.1,1.1,1.8][i]}".replace("* stompall .1\n",''),skip=sk,mus='lonely .7' if i==0 else '')
w("= diner | dim | | MATEO -560 50 idle sad >\n! table x\n% handles11 on\n% bandt10 on -425 -158\n% lamp10 on 1.9\n@ -200 -340 .85\n> MATEO look r\n. 1.5\n* switchoff .9\n. 1.6\n! fadeout .7\n. .7\n! table 1")
# ================================================================ THE LAST SHOT
w("# ================================================ THE LAST SHOT\n~ dread .8")
RF="SILAS -400 -60 sit smug +suit, VERA -240 -60 sit plain +suit, ASHER -80 -60 sit stern +suit, SLOANE 80 -60 sit plain +suit, KNOX 250 -60 sit stern +suit, THORNE 420 -60 sit grin +suit"
w(f"""= over | night | dread .8 |
! lit 0
! fadein 1
@ 0 -480 .9
* fogwind .6
. 2
= hallroof | night | | {RF}
% gi on M x=20 y=560 s=1.5 p=idle
@ 0 -700 .58
@ 4.5s 0 -560 .66
* lowhum .9
. 4.6
@ #clockt 12:00
* ticktock .7
. 1.3
* clunk .5
. 1.5
= over | night | |
! lit 0
! lordsky 1
@ 0 -640 .56
LORDV /huge ~.82: It will never be morning again. And all of it is mine.
. .7
= hallroof | night | | {RF}
% gi on M x=20 y=560 s=1.5 p=idle
@ ASHER x1.9
~ off
. 1.5
ASHER - plain ~.8: Ours.
. .8
@ 0 -280 1
. .7
: SILAS,VERA,ASHER,SLOANE,KNOX,THORNE smug
* lowhum .8
. 2
@ 1.6s SLOANE x1.6
. 2
! fadeout .7
. .7
! lordsky 0
= diner | dim | off |
! fadein 1
@ #dark6
* crickets .2
* clunk .35 +2.5
. 4.6
% dark on .1 1
* cutblack .6
. .9
% card 4 END_OF_SEASON_1
* logohit .9
~ tag 1
. 3.4
% card 4 THEY_WILL_BE_BACK
. 4""")
dump('10d')
