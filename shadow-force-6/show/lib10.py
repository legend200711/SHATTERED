# The shots of a battle, as little recipes. gen10a-d.py use them; they print the stage text ep/10a-d.txt
O=[]
def w(t): O.append(t.strip('\n'))
PRE={'bridge':('bridge | night','% rain10 on 1'),'station':('station | eve',''),'street':('street | night',''),'square':('square | night','% dusk on .32\n! statue off'),'field':('field | night','% ground on'),'ingiant':('ingiant | in',''),'inhalf':('inhalf | in',''),'attic':('attic | night',''),'diner':('diner | dim','')}
def S(loc,cast='',body='',mus=''):
    a,b=PRE[loc]; w(f"= {a} | {mus} | {cast}"); 
    if b: w(b)
    if body: w(body)
ARM='+arm'
def suit(v):
    global ARM; ARM=v if isinstance(v,str) else '+arm' if v else ''
def T(i,x,z=30,p='brace',d=None,fl=''): return f"TORN{i} {x} {z} {p} plain {fl} {d or ('<' if x>0 else '>')}"
def H(n,x,z=30,p='fist',f='mad',d='',fl=''): return f"{n} {x} {z} {p} {f} {ARM} {'+noap +dry' if n=='ROWAN' and not ARM else ''} {fl} {d}"
ar=lambda d:'>' if d>0 else '<'
def pop(i,x,y=-230,s=1): return f": TORN{i} +scraps\n% puff10 .9 {x} {y} {int(20*s)}\n* ragburst 1\n* rip .6"
def cut(loc,ts,d=1,cam='@ 0 -320 .85',mus='',sw='+sword +embers',col='red'):
    xs=[-150*d,70*d,290*d]
    S(loc,', '.join([H('MATEO',-620*d,40,'fist','mad',ar(d),sw)]+[T(t,x,30 if k%2 else 60,['brace','up','sneak'][k],ar(-d),'+blade' if k==1 else '') for k,(t,x) in enumerate(zip(ts,xs))]),cam,mus)
    w(f"> MATEO run {600*d} 900\n* run .6\n* flameup .6\n. .34")
    for t,x in zip(ts,xs): w(f"% arc10 .6 {x-30*d} -230 {d} .9 {col}\n* swoosh 1\n{pop(t,x)}\n. .18")
    w(f": MATEO slash mad\n. .75")
def zoe(loc,ts,d=1,cam='@ 0 -310 .82',mus=''):
    xs=[-240*d,0,230*d][:len(ts)]
    S(loc,', '.join([H('ZOE',-900*d,20,'idle','grit',ar(d),'+fast')]+[T(t,x,60,['fist','brace','sneak'][k],ar(-d)) for k,(t,x) in enumerate(zip(ts,xs))]),cam,mus)
    w(f". .25\n> ZOE slide {640*d} 1700\n% pinkstreak .7 {-800*d} {640*d}\n* zip 1.1\n. .62\n* skatestop .9\n: ZOE hip\n"+'\n'.join(f"> TORN{t} look r" for t in ts)+"\n. .3")
    for t,x in zip(ts,xs): w(pop(t,x)+"\n. .12")
    w(". .6")
def hammer(loc,ts,d=1,mus='',cam='@ 40 -340 .85'):
    xs=[-60*d,140*d,330*d,500*d][:len(ts)]
    S(loc,', '.join([H('MALIK',-420*d,30,'hold','grit',ar(d))]+[T(t,x,20+30*(k%2),'sneak' if k%2 else 'brace',ar(-d)) for k,(t,x) in enumerate(zip(ts,xs))]),f"> MALIK hold hammer\n{cam}",mus)
    w(f". .25\n: MALIK up scream\n> MALIK slide {-190*d} 420\n> MALIK jump 300 .62\n* whoosh 1\n. .46\n: MALIK smash grit\n* bigboom 1.1\n% ringwave 1 {-60*d} -20\n! shake .5 14")
    for t in ts: w(f"> TORN{t} jump {180+t*22} .6")
    w(". .3")
    for t,x in zip(ts,xs): w(pop(t,x,-380))
    w(". .9")
def shadow(loc,t,d=1,mus='',cam='@ 0 -290 1'):
    S(loc,', '.join([H('ELI',-330*d,40,'brace','stern',ar(d)),T(t,170*d,40,'up',ar(-d),'+blade')]),f"{cam}\n. .2\n: ELI kneel\n. .2\n: ELI off\n* sink .9\n% pool8 on {290*d} 10\n. .45\n> TORN{t} look down\n. .25\n: ELI on reach stern\n> ELI at {300*d} 40\n: ELI {ar(-d)}\n* poofbig .8\n. .3",mus)
    w(f"% arc10 .5 {190*d} -230 {-d} .8 white\n{pop(t,170*d)}\n. .8")
def push(loc,ts,d=1,mus='',cam='@ 40 -310 .88'):
    xs=[40*d,200*d,350*d][:len(ts)]
    S(loc,', '.join([H('NAOMI',-430*d,40,'hold','grit',ar(d))]+[T(t,x,50-20*(k%2),'push' if k==0 else 'brace',ar(-d)) for k,(t,x) in enumerate(zip(ts,xs))]),f"> NAOMI hold shield\n{cam}\n> NAOMI run {-50*d} 700\n. .4\n* clang 1\n! shake .3 9",mus)
    w(f"> NAOMI run {130*d} 500"); 
    for t,x in zip(ts,xs): w(f"> TORN{t} slide {x+250*d} 620")
    w("* whoosh .8\n. .35")
    for t,x in zip(ts,xs): w(pop(t,x+230*d)+"\n. .1")
    w(": NAOMI push\n. .7")
def shoot(loc,ts,d=1,mus='',cam='@ 0 -320 .85',y0=-250):
    xs=[60*d,230*d,400*d][:len(ts)]
    S(loc,', '.join([H('ROWAN',-480*d,40,'aim','mad',ar(d),'+bow +drawn')]+[T(t,x,50-30*(k%2),['sneak','up','brace'][k],ar(-d)) for k,(t,x) in enumerate(zip(ts,xs))]),f"{cam}\n* bowdraw .7\n. .4\n: ROWAN -drawn",mus)
    for t,x in zip(ts,xs): w(f"* thwip 1.1\n% arrow10 .6 {-430*d} {y0} {x} -240\n. .17\n{pop(t,x)}\n. .16")
    w(". .6")
def block(loc,who,t,d=1,col='red',mus='',cam=None,fl='',duck='duck'):
    S(loc,', '.join([H(who,-110*d,40,'brace','mad',ar(d),fl),T(t,190*d,30,'up',ar(-d),'+blade')]),f"{cam or f'@ {30*d} -300 1.25'}\n. .2\n: TORN{t} swing\n> TORN{t} walk {60*d} 420\n* whoosh 1\n: {who} {duck} grit\n. .5\n: {who} slash mad\n> {who} slide {-40*d} 300\n% arc10 .55 {20*d} -240 {d} .9 {col}\n* swoosh 1.1\n. .1\n{pop(t,60*d)}\n. .8",mus)
def backs(loc,a,b,ts,ca='red',cb='green',mus='',fa='',fb=''):
    xs=[-430,-270,280,440]
    S(loc,', '.join([H(a,-46,40,'brace','mad','<',fa),H(b,46,40,'brace','mad','>',fb)]+[T(t,x,20+20*(k%2),['sneak','brace','brace','sneak'][k]) for k,(t,x) in enumerate(zip(ts,xs))]),"@ 0 -310 .92",mus)
    for t,x in zip(ts,xs): w(f"> TORN{t} run {int(x*.45)} 300")
    w(f". .5\n: {a} slash\n: {b} slash\n% arc10 .6 -120 -230 -1 1 {ca}\n% arc10 .6 120 -230 1 1 {cb}\n* swoosh 1.2\n* clang .6\n. .12")
    for t,x in zip(ts,xs): w(pop(t,int(x*.45)))
    w("! shake .25 7\n. .95")
def grab2(loc,ts,mus=''):
    S(loc,', '.join([H('MALIK',0,40,'armsx','grit'),T(ts[0],-150,30,'brace','>'),T(ts[1],150,30,'brace','<')]),f"@ 0 -310 1.1\n. .5\n* cloth 1\n. .3\n: MALIK clap10 grit\n> TORN{ts[0]} slide -30 700\n> TORN{ts[1]} slide 30 700\n. .2\n* clunk 1.2\n% hit10 .35 0 -330\n{pop(ts[0],-40)}\n{pop(ts[1],40)}\n. .8",mus)
def arrive(loc,ts,xs,d=1.1,mus='',cam='@ 0 -330 .8',hs='',zs=None):
    zs=zs or [20+34*(k%3) for k in range(len(ts))]
    S(loc,', '.join(([hs] if hs else [])+[T(t,x,z,['brace','fist','sneak','halt','fist','up'][k%6],None,'off '+('+blade' if k%3==0 else '')) for k,(t,x,z) in enumerate(zip(ts,xs,zs))]),f"{cam}\n% snow10 {d} {','.join(map(str,xs))} 0\n* paper .7\n* paperfold .8 +.4\n. {d*.7:.2f}",mus)
    for k,t in enumerate(ts): w(f": TORN{t} on +unfold"+(f"\n* paperfold .8\n. .1" if k%3==0 else ''))
    w("* rip .7\n. 1.1")
SC={'MATEO':'red','ZOE':'pink','MALIK':'gold','NAOMI':'blue','ELI':'white','ROWAN':'green'}
def change(quick=0):
    E={'MATEO':('fist',"fistup"),'ZOE':('skate','cheer'),'MALIK':('brace','strong'),'NAOMI':('brace','halt'),'ELI':('brace','cross'),'ROWAN':('brace','brace')}
    for n,(a,b) in E.items():
        g='GREEN' if n=='ROWAN' else n; x=' +noap +dry' if n=='ROWAN' else ''
        d=.62 if quick else 1.1
        w(f"= trans {g} | c | | {n} 0 0 {a} grit{x} +band +glow\n@ {d*.8:.2f}s 0 {-300 if n!='ROWAN' else -310} 1.05\n% change {d} {n}\n* change .8\n. {d*.45:.2f}\n: {n} {b} +arm -band\n. {.38 if quick else .9}")
def dump(name):
    open(f'ep/{name}.txt','w').write('\n'.join(O)+'\n'); O.clear()
