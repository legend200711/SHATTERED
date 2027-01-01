"""Music, sound effects and the final mix, all made here with numpy. python music.py EPISODE  (after voice.py and sing.py) -> audioNN.wav"""
import numpy as np,json,subprocess,sys
from scipy.signal import butter,sosfilt,fftconvolve,lfilter
from scipy.io import wavfile
EP=int(sys.argv[1]); st=json.loads(subprocess.check_output(['node','story.js',str(EP)])); SR=44100; N=int(st['len']*SR); rng=np.random.default_rng(7)
SONG=json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify(require('./opening.js').SONG))"]))
mus,fx,vox=(np.zeros((2,N),np.float32) for _ in range(3))
F=lambda m:440*2**((m-69)/12); tt=lambda d:np.arange(int(d*SR))/SR
filt=lambda x,c,k='low',o=2:sosfilt(butter(o,c,k,fs=SR,output='sos'),x)
def env(d,a=.008,r=.06): t=tt(d);return np.minimum(1,t/a)*np.minimum(1,np.maximum(0,(d-t)/r))
def put(b,x,t,g=1,pan=0):
    i=int(t*SR)
    if i<0 or i>=N:return
    x=x[:N-i];b[0,i:i+len(x)]+=x*g*min(1,1-pan);b[1,i:i+len(x)]+=x*g*min(1,1+pan)
C={}
saw=lambda f,t,n=14:sum(np.sin(2*np.pi*f*h*t+h)/h for h in range(1,n+1) if f*h<9000)
def note(k,m,d):
    d=round(d,3);key=(k,m,d)
    if key in C:return C[key]
    f=F(m);t=tt(d)
    if k in('gtr','chug'):                                  # power chord through an amp
        x=sum(saw(f*q*c,t,18) for q in(1,1.4983,2) for c in(.997,1.004)); x*=np.exp(-t*(16 if k=='chug' else 1.1)); x=np.tanh(x*(2.2 if k=='chug' else 2.8)); x=filt(filt(x,3600),95,'high')*env(d,.003,.03)*.34
    elif k=='solo': x=saw(f*(1),t+.0009*np.sin(2*np.pi*5.7*t)*np.minimum(1,t*4)/ (f/440),16);x=np.tanh(x*3)*env(d,.006,.05)*.3;x=filt(x,4200)
    elif k=='bass': x=filt(np.tanh((saw(f,t,8)+np.sin(2*np.pi*f*t))*1.4),900)*np.exp(-t*2)*env(d,.004,.04)*.6
    elif k=='str': x=sum(saw(f*c,t+.0004*np.sin(2*np.pi*5*t+i),10) for i,c in enumerate((.995,1,1.006)))*env(d,min(.18,d*.25),min(.25,d*.3))*.11;x=filt(x,3000)
    elif k=='stab': x=sum(saw(f*c,t,10) for c in(.996,1.004))*np.exp(-t*9)*env(d,.004,.03)*.22;x=filt(x,3200)
    elif k=='brass': x=sum(np.sin(2*np.pi*f*h*t+.05*h*np.sin(2*np.pi*5*t))*np.minimum(1,t/(.01*h))/h**.75 for h in range(1,12) if f*h<9000)*env(d,.02,.07)*.22
    elif k=='koto':
        L=int(d*SR+.5*SR);p=int(SR/f);b=rng.uniform(-1,1,p);b=(b+np.roll(b,1))/2;e=np.zeros(L);e[:p]=b;x=lfilter([1],[1]+[0]*(p-1)+[-.497,-.497],e);x*=.8
    elif k=='flute': x=(np.sin(2*np.pi*f*t+.25*np.minimum(1,t*2)*np.sin(2*np.pi*5*t))+.18*np.sin(4*np.pi*f*t)+.04*rng.standard_normal(len(t)))*env(d,.06,.1)*.4
    elif k=='piano': x=sum(np.sin(2*np.pi*f*h*t*(1+.0003*h*h))*np.exp(-t*(1.6+h*.8))/h**1.1 for h in range(1,8))*env(d,.003,.12)*.5
    elif k=='choir': x=sum(saw(f*c,t+.0006*np.sin(2*np.pi*(4.5+i)*t),16) for i,c in enumerate((.993,1,1.007)));x=(filt(x,[500,900],'band')+.6*filt(x,[1000,1500],'band')+.3*filt(x,400))*env(d,.12,.2)*.35
    elif k=='pizz': x=(np.sin(2*np.pi*f*t)+.4*np.sin(4*np.pi*f*t))*np.exp(-t*14)*env(d,.002,.03)*.7
    elif k=='tuba': x=filt(saw(f,t,9),500)*env(d,.02,.05)*np.exp(-t*2)*.8
    elif k=='clav': x=filt(np.sign(np.sin(2*np.pi*f*t))*np.exp(-t*8),[300,3500],'band')*env(d,.002,.02)*.4
    C[key]=x.astype(np.float32);return C[key]
nz=lambda d,lo,hi:filt(rng.uniform(-1,1,int(d*SR)),[lo,hi],'band')
t=tt(.3);kick=np.tanh(np.sin(2*np.pi*(48*t+120*(1-np.exp(-t*32))/32))*np.exp(-t*10)*1.8)*.8
t=tt(.26);snare=filt(rng.uniform(-1,1,len(t)),1300,'high')*np.exp(-t*17)*.55+np.sin(2*np.pi*190*t)*np.exp(-t*24)*.5
t=tt(.06);hat=filt(rng.uniform(-1,1,len(t)),7500,'high')*np.exp(-t*70)*.4
t=tt(1.8);crash=filt(rng.uniform(-1,1,len(t)),4200,'high')*np.exp(-t*2.6)*.4
t=tt(.9);taiko=(np.sin(2*np.pi*(62*t+60*(1-np.exp(-t*20))/20))*np.exp(-t*5)+filt(rng.uniform(-1,1,len(t)),500)*np.exp(-t*22))*.9
t=tt(.35);tom=lambda f:np.sin(2*np.pi*(f*t+f*(1-np.exp(-t*18))/22))*np.exp(-t*9)*.8
t=tt(.14);clap=filt(rng.uniform(-1,1,len(t)),[900,4000],'band')*np.exp(-t*24)*.8
CH={'Am':(45,[57,60,64]),'F':(41,[57,60,65]),'C':(48,[60,64,67]),'G':(43,[59,62,67]),'Dm':(38,[57,62,65]),'E':(40,[56,59,64]),'Em':(40,[55,59,64]),'D':(38,[57,62,66])}
MEL={q[0]:list(zip(q[2],q[3])) for q in SONG}
def theme(ins,s,beat,bars,g,tr=0,end=1e9,pan=0):            # plays song lines starting at the given bars, two bars each
    for i,b in enumerate(bars):
        L=MEL[b]
        for j,(o,m) in enumerate(L):
            nx=L[j+1][0] if j+1<len(L) else min(o+2.5,7.6);q=s+(i*8+o)*beat
            if q<end-.1: put(mus,note(ins,m+tr,min((nx-o)*beat*.95,end-q)),q,g,pan)
def rock(a,b,beat,pr,g=1,style='full',fillevery=8):
    bar=beat*4;n=int(np.ceil((b-a)/bar-1e-6))
    for i in range(n):
        s=a+i*bar;ro,ch=CH[pr[i%len(pr)]];ro=ro if ro<46 else ro-12
        def P(x,o,q=1,pan=0):
            if s+o*beat<b-.05:put(mus,x,s+o*beat,q*g,pan)
        if style in('full','chorus'):
            for j in range(8):P(note('bass',ro-12 if ro>43 else ro,beat*.48),j*.5,.55)
            if style=='chorus':
                for pan in(-.6,.6):P(note('gtr',ro,beat*1.95),0,.5,pan);P(note('gtr',ro,beat*1.9),2,.45,pan)
                for m in ch:P(note('str',m+12,bar*.98),0,.55)
            else:
                pat=(1,1,0,1,1,0,1,1)
                for j,v in enumerate(pat):
                    for pan in(-.6,.6):P(note('chug' if v else 'gtr',ro if v else ro,beat*(.48 if v else .5)),j*.5,.55 if v else .42,pan)
            for o in((0,1.5,2,2.5) if i%2 else(0,.75,2,2.5)):P(kick,o,.75)
            for o in(1,3):P(snare,o,.7)
            for j in range(8):P(hat,j*.5,.5 if j%2 else .3,.3)
            if i%4==0:P(crash,0,.5,-.3)
            if i%fillevery==fillevery-1:
                for j,f in enumerate((190,190,150,150,110,110,85,85)):P(tom(f),2+j*.25,.5,(j-4)/8)
        if style=='heavy':
            for pan in(-.6,.6):P(note('gtr',ro-0,beat*1.4),0,.5,pan);P(note('chug',ro,beat*.45),1.5,.5,pan);P(note('chug',ro,beat*.45),2,.5,pan);P(note('gtr',ro+1,beat*.9),3,.42,pan)
            for m in ch:P(note('choir',m,bar*.98),0,.6)
            for o in(0,1.5,2,3,3.5):P(taiko,o,.6)
            P(kick,0,.7);P(snare,2,.7);P(note('bass',ro-12 if ro>43 else ro,beat*1.9),0,.7);P(note('bass',ro-12 if ro>43 else ro,beat*1.9),2,.7)
            if i%2==0:P(crash,0,.4)
def seg(m,a,b):
    d=b-a
    if m=='card':
        for q in(45,57,64,69):put(mus,note('str',q,d),a,.7)
        [put(mus,taiko,a+o,.7) for o in(0,.3,2,2.3)]
    elif m=='train':
        bt=.5;SC=[57,60,62,64,67,69,72,74,76]
        PH=[[5,-1,7,6,5,-1,4,3],[4,-1,5,-1,3,2,3,-1],[5,6,7,-1,8,7,6,5],[6,-1,5,4,5,-1,-1,-1]]
        for i in range(int(d/2)+1):
            s=a+i*2;ro,ch=CH[['Am','F','C','G'][i%4]]
            for j in range(8):
                if s+j*.25<b-.2:
                    put(mus,note('koto',ch[(0,1,2,1,0,2,1,2)[j]]+12,.4),s+j*.25,.32,.35)
                    v=PH[(i//1)%4][j]
                    if v>=0 and i%8<6:put(mus,note('flute' if i%8<4 else 'koto',SC[v]+12*(i%8>=4),.42),s+j*.25,.32 if i%8<4 else .55,-.2)
            if s<b-.5:put(mus,note('bass',ro if ro<46 else ro-12,.9),s,.45);put(mus,taiko,s,.35);put(mus,taiko,s+1.25,.22);[put(mus,hat,s+.5+o,.35) for o in(0,.5,1) if s+1.5<b];put(mus,note('str',ch[0],1.95),s,.35)
    elif m=='spooky':
        for i in range(int(d/2)+1):
            s=a+i*2
            for j,q in enumerate((45,0,52,0,45,0,51,50)):
                if q and s+j*.25<b-.2:put(mus,note('tuba',q-12,.22),s+j*.25,.6)
            for j,q in enumerate(((69,0,72,71,0,69,68,0),(0,76,0,75,74,0,72,0))[i%2]):
                if q and s+j*.25<b-.2:put(mus,note('pizz',q,.25),s+j*.25,.5,.3)
            if s<b-1.9:put(mus,note('choir',57+(i%4==3),1.9),s,.35);put(mus,hat,s+.5,.4);put(mus,hat,s+1.5,.4)
    elif m=='tension':
        bt=60/144
        for i in range(int(d/bt/4)+1):
            s=a+i*bt*4;ro,ch=CH[['Am','Am','F','E'][i%4]]
            for j in range(16):
                if s+j*bt/4<b-.1:put(mus,note('stab',ch[(0,2,1,2)[j%4]]+0,bt/4),s+j*bt/4,.55 if j%4 else .8,(-1)**j*.25)
            for o in(0,1.5,2.5):
                if s+o*bt<b-.2:put(mus,taiko,s+o*bt,.45)
            if s<b-.5:put(mus,note('bass',ro if ro<46 else ro-12,min(bt*3.9,b-s)),s,.6);put(mus,note('str',ch[2]+12,min(bt*3.9,b-s)),s,.4)
    elif m=='transform':
        bt=.4;rock(a,b,bt,['F','G','Am','Am','F','G','C','E'],.75,'chorus');theme('brass',a+1.6,bt,[16,18,20,22],.5,0,b);theme('solo',a+1.6,bt,[16,18,20,22],.28,12,b)
    elif m in('battle','final'):
        bt=60/(164 if m=='battle' else 174);pr=['Am','Am','F','G','Am','Am','Dm','E'] if m=='battle' else ['Am','F','G','Em','Am','F','G','E'];rock(a,b,bt,pr,.72)
        L=[[69,72,76,74,72,71,72,69],[69,72,76,79,77,76,74,72],[77,0,76,77,79,77,76,72],[74,0,71,74,79,0,77,74]]
        for i in range(int(d/bt/4)+1):
            s=a+i*bt*4
            if (i//4)%2==1 or m=='final':
                for j,q in enumerate(L[i%4]):
                    if q and s+j*bt/2<b-.15:put(mus,note('solo' if (i//4)%3 else 'brass',q+(12 if m=='final' and i//4%2 else 0),bt*.47),s+j*bt/2,.42)
            elif s<b-.8:
                for q in CH[pr[i%8]][1]:put(mus,note('str',q+12,bt*3.9),s,.4)
    elif m=='boss': rock(a,b,60/118,['Am','F','Dm','E'],.75,'heavy')
    elif m=='hush':
        for i in range(int(d/4)+1):
            s=a+i*4
            if s<b-1:
                for q,g in((33,.5),(40,.3),(45+(i%2),.28)):put(mus,note('str',q,min(4.3,b-s)),s,g)
                put(mus,note('choir',57+(0,1,0,-1)[i%4],min(3.8,b-s)),s,.3);put(mus,note('piano',(81,80,76,77)[i%4],1.6),s+1,.22,.3)
    elif m=='fang':          # Night Fang: slow drums and a falling tune
        bt=.625
        for i in range(int(d/(bt*4))+1):
            s=a+i*bt*4;ro,ch=CH[['Am','Am','F','E'][i%4]]
            for o,g in((0,.75),(1.5,.45),(2,.6),(3.5,.4)):
                if s+o*bt<b-.3:put(mus,taiko,s+o*bt,g)
            for j in range(8):
                if s+j*bt/2<b-.2:put(mus,note('stab',ro if ro<46 else ro-12,.2),s+j*bt/2,.5)
            if s<b-.8:
                put(mus,note('bass',ro if ro<46 else ro-12,min(bt*3.9,b-s)),s,.5)
                for q in ch:put(mus,note('choir',q,min(bt*3.9,b-s)),s,.38)
                for o,q in zip((0,1,1.5,2,3),((76,75,0,72,71),(69,68,0,69,64),(77,76,0,72,69),(71,68,0,64,68))[i%4]):
                    if q and s+o*bt<b-.3:put(mus,note('brass',q-12,bt*.9),s+o*bt,.34)
    elif m=='sad':
        for i in range(int(d/3.2)+1):
            s=a+i*3.2;ro,ch=CH[['F','C','Dm','Am','F','C','G','G'][i%8]]
            for j,q in enumerate((ro,ch[0],ch[1],ch[2],ch[1]+12,ch[2],ch[1],ch[0])):
                if s+j*.4<b-.3:put(mus,note('piano',q,1.2),s+j*.4,.4)
            if s<b-1:
                for q in ch:put(mus,note('str',q,min(3.3,b-s)),s,.35+.03*i)
        theme('flute',a+1.6,.4,[8,10,12,14],.3,0,b)
    elif m=='spirit':
        for i in range(int(d/3.2)+1):
            s=a+i*3.2;ro,ch=CH[['Am','F','C','G'][i%4]]
            for j,q in enumerate((ch[0],ch[1],ch[2],ch[0]+12,ch[2],ch[1],ch[2],ch[1])):
                if s+j*.4<b-.3:put(mus,note('koto',q+12,.8),s+j*.4,.32,.4*(-1)**j)
            if s<b-1:
                for q in ch:put(mus,note('choir',q,min(3.3,b-s)),s,.42);put(mus,note('str',q+12,min(3.3,b-s)),s,.25)
                put(mus,note('bass',ro if ro<46 else ro-12,min(3.1,b-s)),s,.4)
        theme('flute',a+3.2,.4,[4,6,16,18,20,22],.34,0,b)
    elif m=='storm':
        bt=.4;rock(a,b-1.2,bt,['F','G','Am','C'],.78,'chorus');theme('brass',a,bt,[16,18,20,34],.5,0,b-1);theme('choir',a,bt,[16,18,20,34],.6,0,b-1)
    elif m=='light':
        for i in range(int(d/1.8)+1):
            s=a+i*1.8;ro,ch=CH[['C','F','C','G'][i%4]]
            for o,q in((0,ro-12),(.9,ro-5)):
                if s+o<b-.2:put(mus,note('tuba',q,.35),s+o,.6)
            for o in(.45,1.35):
                if s+o<b-.2:[put(mus,note('pizz',q,.2),s+o,.35,.3) for q in ch];put(mus,hat,s+o,.4)
            for j,q in enumerate(((76,79,0,76,72,0,74,0),(77,0,81,79,77,0,76,74),(76,79,84,0,83,79,76,0),(74,0,77,76,74,71,67,0))[i%4]):
                if q and s+j*.225<b-.2:put(mus,note('koto',q,.25),s+j*.225,.55,-.2)
    elif m=='party':
        bt=60/118
        for i in range(int(d/bt/4)+1):
            s=a+i*bt*4;ro,ch=CH[['Am','D','Am','D','F','G','Am','Am'][i%8]]
            def P(x,o,g,p=0):
                if s+o*bt<b-.15:put(mus,x,s+o*bt,g,p)
            for o,q in((0,0),(.75,0),(1.5,7),(2,0),(2.75,10),(3.25,7)):P(note('bass',(ro if ro<46 else ro-12)+q,bt*.45),o,.7)
            for j in range(16):
                if j%4 in(2,3):P(note('clav',ch[j%3]+12,bt*.22),j/4,.4,.35)
                P(hat,j/4,.35 if j%4==2 else .2,.3)
            for o in(0,1,2,3):P(kick,o,.6)
            for o in(1,3):P(clap,o,.6);P(snare,o,.35)
            for q in ch:P(note('str',q+12,bt*3.9),0,.25)
            if i%2:[P(note('brass',q,bt*.3),o,.4,-.2) for q in ch for o in(2.5,3)]
    elif m=='victory': rock(a,b-1.4,.4,['F','G','Am','C'],.7,'chorus');theme('solo',a,.4,[32,34,20,34],.4,0,b-1.2);[put(mus,note('gtr',45,1.5),b-1.4,.5,p) for p in(-.6,.6)]
    elif m=='next': seg('tension',a,b)
    elif m=='end': rock(a,b-2.4,.4,['F','G','Am','C'],.7,'chorus');theme('solo',a,.4,[16,18,20,22],.36,0,b-2.2);theme('brass',a,.4,[16,18,20,22],.3,0,b-2.2);[put(mus,note(k,q,2.3),b-2.4,.6) for k,q in(('gtr',45),('str',69),('str',72),('str',76),('brass',69))];put(mus,crash,b-2.4,.7)
    elif m=='opening':
        B=1.6;bt=.4
        for i in range(4):
            s=a+i*B;ro,ch=CH[['Am','F','C','G'][i]];[put(mus,note('koto',ch[j%3]+12,.3),s+j*.2,.45,.3*(-1)**j) for j in range(8)];[put(mus,note('str',q,1.58),s,.3+.12*i) for q in ch];put(mus,taiko,s,.6)
        [put(mus,snare,a+5.6+i*.1,.15+.06*i) for i in range(8)]
        rock(a+4*B,a+12*B,bt,['Am','F','C','G'],.66);rock(a+12*B,a+16*B,bt,['F','G','Am','E'],.7,'full',4);rock(a+16*B,a+24*B,bt,['F','G','Am','C','F','G','Am','G'],.72,'chorus');rock(a+24*B,a+28*B,60/118*B/(4*60/118)*1,['Am','F','Dm','E'],.7,'heavy')
        rock(a+28*B,a+37.5*B,bt,['F','G','Am','C','F','G','Am','G','F','G'],.74,'chorus');L=[76,76,79,81,84,83,81,79]
        for i in range(4):[put(mus,note('solo',q+(0 if i%2 else -2)+(12 if i==3 else 0),.19),a+(24+i)*B+j*.2,.4) for j,q in enumerate(L)]
        theme('solo',a+36*B,bt,[16],.4,0);[put(mus,note(k,q,3.6),a+37.5*B,.6,p) for k,q,p in(('gtr',45,-.6),('gtr',45,.6),('str',69,0),('str',76,0),('str',72,0),('brass',69,0))];put(mus,crash,a+37.5*B,.8);put(mus,kick,a+37.5*B,.9)
    else:raise SystemExit('no music for '+m)
G=[]
for q in st['shots']:
    if G and G[-1][0]==q['mood']:G[-1][2]=q['b']
    else:G.append([q['mood'],q['a'],q['b']])
for m,a,b in G:
    seg(m,a,b);i=int(b*SR);n=int(.25*SR)                    # nothing rings on over the next piece
    if m not in('opening',):mus[:,max(0,i-n):i]*=np.linspace(1,0,min(n,i))[-(i-max(0,i-n)):];mus[:,i:]=0
# ── sound effects
def sweep(f0,f1,d,a=.01):t=tt(d);return np.sin(2*np.pi*np.cumsum(f0+(f1-f0)*t/d)/SR)*env(d,a,d*.4)
def E(q,x,g,p=0):put(fx,x,q,g,p)
def bang(d,lo,hi,k):t=tt(d);return nz(d,lo,hi)*np.exp(-t*k)
def tone(f,d,k):t=tt(d);return np.sin(2*np.pi*f*t)*np.exp(-t*k)
def voicey(f0,f1,d,rough=30):t=tt(d);ph=2*np.pi*np.cumsum(f0+(f1-f0)*t/d+6*np.sin(2*np.pi*7*t))/SR;x=sum(np.sin(ph*h)/h**.7 for h in range(1,26));return np.tanh(filt(x*(1+.7*np.sin(2*np.pi*rough*t)),[150,1600],'band')*1.6)*env(d,.12,d*.4)
def swoosh(d,lo,hi):t=tt(d);return nz(d,lo,hi)*np.sin(np.pi*t/d)**2
S={'hit':lambda q:(E(q,bang(.16,300,5000,28),1.0),E(q,np.tanh(kick*1.5),.6),E(q,tone(160,.12,30),.5)),'whoosh':lambda q:E(q,swoosh(.28,700,5000),.38,rng.uniform(-.4,.4)),'poof':lambda q:(E(q,bang(.5,200,2600,8),.5),E(q,sweep(500,180,.2),.12)),
'fire':lambda q:(E(q,swoosh(.8,150,2200)*1.4,.8),E(q,bang(.7,60,400,5),.8)),'zap':lambda q:E(q,np.concatenate([bang(rng.uniform(.03,.08),1500,9000,30)*rng.uniform(.4,1) for _ in range(8)])+0,.75),
'tele':lambda q:(E(q,sweep(400,2200,.18),.13),E(q,swoosh(.25,2000,9000),.4)),'pop':lambda q:E(q,sweep(300,950,.09),.35),'wind':lambda q:E(q,swoosh(2.6,200,900),.4),'rumble':lambda q:E(q,bang(1.4,30,140,1.8)*3,.5),
'groan':lambda q:E(q,voicey(110,75,1.2,18),.2),'sense':lambda q:(E(q,tone(880,1.2,4),.2),E(q,tone(1320,1.2,4),.12),E(q,tone(55,1,3),.5)),'rise':lambda q:(E(q,sweep(120,1300,1.1,.6),.1),E(q,swoosh(1.3,500,6000),.4)),
'shine':lambda q:[E(q+i*.05,tone(F(m),1,4),.13) for i,m in enumerate((84,88,91,96))],'star':lambda q:E(q,swoosh(.35,3500,9000)*(1+np.sin(2*np.pi*40*tt(.35))),.3),'roar':lambda q:(E(q,voicey(95,60,2.4,34),.62),E(q,bang(2.4,60,700,1.2),.5)),
'beam':lambda q:(E(q,nz(2.2,100,1800)*env(2.2,.05,.7)*(1+.4*np.sin(2*np.pi*30*tt(2.2))),.42),E(q,sweep(180,90,2.2),.16)),'gulp':lambda q:(E(q,sweep(420,120,.18),.5),E(q+.2,sweep(200,90,.16),.5)),'burp':lambda q:E(q,voicey(85,60,1.1,24),.75),
'ding':lambda q:[E(q,tone(F(m),1,5),.2) for m in(84,91)],'thump':lambda q:E(q,taiko,.9),'bigboom':lambda q:(E(q,bang(3,30,300,1.6)*3,.6),E(q,crash,.8),E(q,taiko,1)),'cheer':lambda q:E(q,sum(nz(3,a,a*1.8)*(1+.4*np.sin(2*np.pi*(3+i)*tt(3)+i)) for i,a in enumerate((500,900,1500)))*env(3,.4,1.4),.3),
'howl':lambda q:[E(q+.0*i,filt(np.sin(2*np.pi*np.cumsum(np.interp(tt(2.4),[0,.5,1.5,2.4],[300*r,520*r,500*r,380*r])+4*np.sin(2*np.pi*5*tt(2.4)))/SR)+.35*np.sin(4*np.pi*np.cumsum(np.interp(tt(2.4),[0,.5,1.5,2.4],[300*r,520*r,500*r,380*r]))/SR),2200)*env(2.4,.25,.8),g) for i,(r,g) in enumerate(((1,.3),(1.005,.18)))],
'meow':lambda q:E(q,filt(sum(np.sin(h*2*np.pi*np.cumsum(np.interp(tt(.7),[0,.15,.4,.7],[520,820,760,480]))/SR)/h for h in range(1,7))*env(.7,.05,.25),[500,3600],'band'),.5),'purr':lambda q:E(q,bang(1.6,60,420,.4)*(.5+.5*np.sign(np.sin(2*np.pi*24*tt(1.6))))*env(1.6,.2,.5),.9),
'slash':lambda q:(E(q,swoosh(.2,2500,11000),.6,rng.uniform(-.3,.3)),E(q+.05,tone(2900,.5,9)+tone(4350,.5,11)*.6,.07)),'clang':lambda q:(E(q,sum(tone(f,.8,6+i)/(i+1) for i,f in enumerate((1480,2210,3170,4630))),.24),E(q,bang(.08,2000,9000,50),.6)),'cart':lambda q:E(q,nz(1.6,900,3800)*env(1.6,.2,.4)*(.5+.5*np.sin(2*np.pi*13*tt(1.6))),.2),'crack':lambda q:E(q,bang(.12,1500,8000,40),.6),
'bonk':lambda q:(E(q,tone(320,.35,14),.5),E(q,tone(215,.4,12),.4),E(q,taiko,.5)),'caw':lambda q:[E(q+i*.32,filt(voicey(430-i*30,330,.24,40),700,'high'),.3) for i in range(2)],'flap':lambda q:[E(q+i*.13,swoosh(.14,200,1400),.5) for i in range(4)],'gust':lambda q:(E(q,swoosh(.9,300,3800)*1.2,.75),E(q+.12,swoosh(.6,900,6000),.35)),'splash':lambda q:(E(q,bang(.7,500,6500,6),.5),E(q,swoosh(.7,200,1500),.6),[E(q+.1+i*.07,sweep(500+i*90,900+i*120,.06),.1) for i in range(5)]),
'tap':lambda q:(E(q,bang(.09,200,2400,60),.55),E(q,tone(110,.12,35),.35)),'heart':lambda q:[E(q+o,tone(52,.3,13)*g,.9) for o,g in((0,1),(.24,.7))],
'breath':lambda q:(E(q,swoosh(1.1,300,1600),.32),E(q+1.2,swoosh(1.2,200,1000),.28)),'elephant':lambda q:E(q,filt(voicey(330,620,.5,34),300,'high'),.3) or E(q+.45,filt(voicey(620,420,.8,34),300,'high'),.3),
'rock':lambda q:(E(q,bang(.6,40,420,6)*2,.75),E(q,taiko,.5),E(q+.08,bang(.3,700,3000,16),.4)),'ring':lambda q:[E(q+i*.4+j*.09,tone(F(m),.22,12),.2) for i in range(2) for j,m in enumerate((88,93,88,96))],'hiss':lambda q:E(q,filt(rng.uniform(-1,1,int(1.1*SR)),4200,'high')*env(1.1,.15,.5)*(.75+.25*np.sin(2*np.pi*22*tt(1.1))),.22),
'growl':lambda q:E(q,voicey(130,85,1.3,28),.42),'gong':lambda q:E(q,sum(tone(f,3.5,1.1+i*.3)/(i+1) for i,f in enumerate((98,147,211,262,340,455))),.5)}
for e in st['fx']:
    if e['n'] not in S:raise SystemExit('no sound '+e['n'])
    S[e['n']](max(0,e['t']))
V=np.load(f'voice{EP:02d}.npz')
for l in st['lines']:put(vox,V[l['who']+'|'+l['x']],l['t'],1.5 if l['who']=='FIVE' else 1.45 if l['who']=='DRAKE' else 1.3 if l['x'] in('Black cat!','Go LEFT!') else 1.05)
sg={} if EP>40 else np.load('song.npz');lead=np.zeros((2,N),np.float32)    # 41 and up are commercials: nobody sings
for who,p in(('CHRIS',-.22),('MARIA',.22))if sg else():put(lead,sg[who],0,1.0,p)
ir=np.exp(-tt(1.3)*4.5)*rng.standard_normal(int(1.3*SR));ir=filt(ir,[300,5000],'band');ir/=np.sqrt((ir**2).sum())
if sg: wet=np.stack([fftconvolve(lead[c][:66*SR],np.roll(ir,c*37))[:66*SR] for c in(0,1)]);lead[:,:66*SR]+=.22*wet
e=np.abs(vox[0])+0;k=int(.12*SR);e=fftconvolve(e,np.ones(k)/k,'same');duck=1-.62*np.clip(e/.05,0,1);k=int(.15*SR);duck=fftconvolve(duck,np.ones(k)/k,'same')
rms=lambda x:np.sqrt((x**2).mean());print('rms mus %.3f fx %.3f vox %.3f lead %.3f'%tuple(map(rms,(mus,fx,vox,lead))))
out=mus*.36*duck+fx*.5*(1-.45*(1-duck)/.62)+vox*1.15+lead*.95;out[:,64*SR:]*=1
out=np.tanh(out*1.25)/1.12;out*=.93/np.abs(out).max();out[:,-int(.5*SR):]*=np.linspace(1,0,int(.5*SR));wavfile.write(f'audio{EP:02d}.wav',SR,(out.T*32767).astype(np.int16));wavfile.write('theme_try.wav',SR,(out.T[:64*SR]*32767).astype(np.int16))
for m,a,b in G:print(m,round(a),round(b),'%.3f'%rms(out[:,int(a*SR):int(b*SR)]),end=' | ')
