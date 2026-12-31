"""Music and sounds for episodes 3 to 12, all made here with numpy. Usage, from the studio folder: python trip/music.py EPISODE   (after voice.py)
Each scene's mood in epNN.txt picks its music; each *event's sound word picks its effect."""
import numpy as np, json, subprocess, sys
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
EP=int(sys.argv[1]); st=json.loads(subprocess.check_output(['node','trip/story.js',str(EP)])); LEN=st['len']
SR=44100; N=SR*LEN; rng=np.random.default_rng(EP)
mus=np.zeros((2,N)); fx=np.zeros((2,N)); vox=np.zeros((2,N))
f=lambda m:440*2**((m-69)/12)
def filt(x,c,k='low',o=2): return sosfilt(butter(o,c,k,fs=SR,output='sos'),x)
def put(b,x,t,g=1,pan=0):
    i=int(t*SR); 
    if i>=N or i<0: return
    x=x[:N-i]; b[0,i:i+len(x)]+=x*g*min(1,1-pan); b[1,i:i+len(x)]+=x*g*min(1,1+pan)
def tt(d): return np.arange(int(d*SR))/SR
def env(d,a=.01,r=.08): 
    t=tt(d); return np.minimum(1,t/a)*np.minimum(1,np.maximum(0,(d-t)/r))
cache={}
KEY={3:0,4:-2,5:3,6:0,7:2,8:-3,9:-1,10:2,11:0,12:3,21:0,22:-3,23:2,24:3,25:0,26:-2,27:-1,28:2,29:0,31:0,32:2,33:3}[EP]   # every episode sits in its own key
nt=lambda k,m,d:note(k,m+KEY,d)
def note(k,m,d):
    key=(k,m,round(d,3))
    if key in cache: return cache[key]
    F=f(m); t=tt(d+(.0 if k!='pluck' else .4))
    saw=lambda F,n=12: sum(np.sin(2*np.pi*F*h*t)/h for h in range(1,n+1) if F*h<9000)
    if k=='bass': x=(saw(F,8)*np.exp(-t*3)+.8*np.sin(2*np.pi*F*t))*env(d,.005,.05)*.5
    elif k=='pad': x=sum(saw(F*q,9) for q in(.996,1,1.005))*env(d,.35,.5)*.1
    elif k=='lead': x=sum(np.sin(2*np.pi*F*h*t+.06*h*np.sin(2*np.pi*5.5*t)*np.minimum(1,t*3))/h for h in(1,3,5,7))*env(d,.01,.07)*np.exp(-t*.9)*.32
    elif k=='brass': x=sum(np.sin(2*np.pi*F*h*t+.03*h*np.sin(2*np.pi*5*t))*(np.minimum(1,t/(.012*h)))/h**.8 for h in range(1,11) if F*h<9000)*env(d,.02,.06)*.2
    elif k=='flute': x=(np.sin(2*np.pi*F*t+.12*np.sin(2*np.pi*5*t))+.15*np.sin(4*np.pi*F*t))*env(d,.05,.1)*.45
    elif k=='bell': x=(np.sin(2*np.pi*F*t)+.5*np.sin(2*np.pi*F*3.01*t)*np.exp(-t*6)+.25*np.sin(2*np.pi*F*5.4*t)*np.exp(-t*12))*np.exp(-t*3)*env(d,.003,.05)*.4
    elif k=='keys': x=(np.sin(2*np.pi*F*t+1.2*np.exp(-t*4)*np.sin(2*np.pi*F*2*t))+.3*np.sin(2*np.pi*F*2*t))*np.exp(-t*1.8)*env(d,.005,.12)*.38
    elif k=='pluck':
        n=int(SR/F); buf=rng.uniform(-1,1,n); buf=(buf+np.roll(buf,1))/2; L=len(t); x=np.zeros(L); x[:n]=buf[:L]
        for i in range(n,L,n):
            p=x[i-n:i]; q=.5*(p+np.concatenate(([x[i-n-1] if i>n else 0],p[:-1])))*.996; x[i:i+n]=q[:L-i]
        x*=np.minimum(1,(t[-1]-t)/.1)*.6
    cache[key]=x; return x
t=tt(.35); kick=np.sin(2*np.pi*(45*t+110*(1-np.exp(-t*28))/28))*np.exp(-t*11)*.9
t=tt(.22); snare=(filt(rng.uniform(-1,1,len(t)),1400,'high')*np.exp(-t*20)*.5+np.sin(2*np.pi*185*t)*np.exp(-t*28)*.4)
t=tt(.06); hat=filt(rng.uniform(-1,1,len(t)),7500,'high')*np.exp(-t*75)*.4
t=tt(.16); clap=filt(rng.uniform(-1,1,len(t)),[900,4000],'band')*np.exp(-t*24)*.9
t=tt(.09); wood=np.sin(2*np.pi*820*t)*np.exp(-t*60)*.5
CH={'Am':(45,[57,60,64]),'F':(41,[57,60,65]),'C':(48,[55,60,64]),'G':(43,[55,59,62]),'Dm':(38,[57,62,65]),'E':(40,[56,59,64]),'Em':(40,[55,59,64]),'A':(45,[57,61,64]),'D':(38,[57,62,66]),'Bb':(46,[58,62,65]),'F7':(41,[57,60,63]),'C7':(48,[58,60,64]),'G7':(43,[59,62,65]),'Cm':(36,[55,60,63])}
# the theme: 8 bars of eighth notes, 0 = rest, -1 = hold
TH=[[69,-1,72,-1,76,-1,74,72],[72,-1,69,-1,-1,-1,0,69],[67,-1,72,-1,76,-1,79,76],[74,-1,-1,-1,71,-1,0,0],[69,-1,72,-1,76,-1,81,79],[77,-1,76,-1,72,-1,69,-1],[67,-1,72,74,76,-1,74,72],[74,-1,71,-1,69,-1,-1,-1]]
PR=['Am','F','C','G','Am','F','C','G']
def mel(b0,ins,g,bars=8,start=0,tr=0,sw=0,pan=0,limit=None):
    seq=[x for i in range(bars) for x in TH[(i+start)%8]]
    for i,m in enumerate(seq):
        if m<=0: continue
        n=1
        while i+n<len(seq) and seq[i+n]==-1:n+=1
        s=b0+i*.25+(sw if i%2 else 0)
        if limit and s>=limit: break
        put(mus,nt(ins,m+tr,n*.25-.02),s,g,pan)
def comp(b0,b1,pr,style,g=1,lead=None):
    n=round((b1-b0)/2)
    for b in range(n):
        s=b0+b*2; c=pr[b%len(pr)]; ro,ch=CH[c]
        if 'pad' in style: [put(mus,nt('pad',m,2.1),s,.5*g,p) for m,p in zip(ch,(-.5,0,.5))]
        if 'bass8' in style: [put(mus,nt('bass',ro-(0 if ro>39 else 0)+(12 if i%4==3 else 0),.23),s+i*.25,.42*g) for i in range(8)]
        if 'bass2' in style: [put(mus,nt('bass',ro+q,.45),s+o,.5*g) for o,q in((0,0),(1,7 if c!='Bb' else 5))]
        if 'walk' in style: [put(mus,nt('bass',ro+q,.42),s+i*.5,.5*g) for i,q in enumerate((0,4 if c not in('Am','Dm','Em','Cm') else 3,7,9))]
        if 'arp' in style: [put(mus,nt('keys',ch[(0,1,2,1)[i%4]]+12,.25),s+i*.25,.3*g,.4*(-1)**i) for i in range(8)]
        if 'keys' in style: [put(mus,nt('keys',m,1.0),s+o,.32*g) for m in ch for o in(0,.75)]
        if 'pick' in style: [put(mus,nt('pluck',(ro,ch[0],ch[2],ch[1],ro+7,ch[0],ch[2],ch[1])[i]+(12 if i%4==0 and ro<44 else 0),.4),s+i*.25,.42*g,.3*(-1)**i) for i in range(8)]
        if 'strum' in style: [put(mus,nt('pluck',m,.35),s+o+k*.012,.3*g,.2) for o in(.5,1.5) for k,m in enumerate(ch)]
        if 'four' in style: [put(mus,kick,s+i*.5,.6*g) for i in range(4)]
        if 'half' in style: put(mus,kick,s,.6*g); put(mus,kick,s+1.25,.45*g)
        if 'back' in style: [put(mus,snare,s+o,.5*g) for o in(.5,1.5)]
        if 'clap' in style: [put(mus,clap,s+o,.5*g) for o in(.5,1.5)]
        if 'hat' in style: [put(mus,hat,s+i*.25,.42*g*(1 if i%2 else .6),.3) for i in range(8)]
        if 'gallop' in style:
            for i in range(4): put(mus,wood,s+i*.5,.6*g,-.3);put(mus,wood,s+i*.5+.25,.35*g,.3);put(mus,wood,s+i*.5+.375,.45*g,.3)
        if 'parade' in style:
            for i,v in enumerate((1,.3,.3,.9,.3,.3,.9,.3,.3,.3,.9,.3,.9,.3,.5,.5)): put(mus,snare,s+i*.125,.34*v*g)
            put(mus,kick,s,.6*g);put(mus,kick,s+.75,.45*g);put(mus,kick,s+1,.5*g)

def noise(d,lo,hi): return filt(rng.uniform(-1,1,int(d*SR)),[lo,hi],'band')
def cheer(q,d,g):
    t=tt(d);x=sum(noise(d,a,a*1.9)*(1+.4*np.sin(2*np.pi*(3+i)*t+i)) for i,a in enumerate((500,900,1500)));put(fx,x*env(d,.4,d*.5),q,g)
def boom(q,g,d=2.6,lo=30,hi=260): t=tt(d);put(fx,noise(d,lo,hi)*np.exp(-t*2)*np.minimum(1,t/.01)*3,q,g)
def whoosh(q,d=.5,g=.3): t=tt(d);put(fx,noise(d,700,4500)*np.sin(np.pi*t/d)**2,q,g)
def sweep(q,a,b,d,g): t=tt(d);put(fx,np.sin(2*np.pi*np.cumsum(a+(b-a)*t/d)/SR)*env(d,.01,.08),q,g)
def quack(q): 
    t=tt(.2);F=330-300*t;ph=2*np.pi*np.cumsum(F)/SR;put(fx,filt(sum(np.sin(ph*h)/h**.5 for h in range(1,14)),[700,2400],'band')*env(.2,.01,.06),q,.4)
def splash(q,g): t=tt(1.8);put(fx,noise(1.8,300,6000)*np.exp(-t*3)*np.minimum(1,t/.01),q,g);boom(q,.5*g,1,60,400)
def meow(q,g=.55,long=1):
    d=.62*long;t=tt(d);p=t/d;F=520+330*np.sin(np.pi*np.minimum(1,p*1.25)**.8)-140*p;ph=2*np.pi*np.cumsum(F*(1+.01*np.sin(2*np.pi*7*t)))/SR
    x=sum(np.sin(ph*h)/h**1.15 for h in range(1,12)); a=filt(x,[500,1500],'band');b=filt(x,[1300,4200],'band'); put(fx2,(a*(.4+.6*p)+b*(1-p)*1.1)*env(d,.05,.2),q,g)
fx2=np.zeros_like(fx)
def thump(q,g=1): t=tt(.4);put(fx,np.sin(2*np.pi*(48*t+50*(1-np.exp(-t*30))/30))*np.exp(-t*9),q,g);boom(q,.4*g,1)
def click(q): put(fx,wood,q,.9);put(fx,wood,q+.05,.5)
def ding(q,ms=(76,79,84),g=.35): [put(fx,note('bell',m,.9),q+i*.09,g) for i,m in enumerate(ms)]
def fan(s):
    for i,m in enumerate((67,72,76,79,84)): put(fx,note('brass',m,.14 if i<4 else 1.1),s+.1+i*.13,.6);put(fx,note('bell',m+12,1),s+.1+i*.13,.3)
    [put(fx,note('brass',m,1.1),s+.62,.35) for m in(72,76,79)];put(fx,kick,s+.62,.7)

S=lambda x,o=0:PR[o:]+PR[:o]
drive=['bass8','four','back','hat','pad']; ev={e['n']:e for e in st['EV']}; ins=['lead','flute','bell','pluck','brass']
def tune(a,b,ins,g,o=0,tr=0,gap=1):                       # the theme, coming and going, with rests between
    s=a+2; k=0
    while b-s>5: mel(s,ins,g,min(8,int((b-s-.5)//2)),(o+4*k)%8,tr,limit=b-.4); s+=16+4*gap; k+=1
def funk(a,b,big=lambda s:False):
    BL=[45,0,45,48,0,50,51,52]
    for i in range(int((b-a)/2)):
        s=a+i*2; tr=(0,0,5,0,7,5,0,0)[i%8]; g=1 if big(s) else .8
        for j,m0 in enumerate(BL):
            if m0: put(mus,nt('bass',m0+tr-(12 if m0+tr>50 else 0),.2),s+j*.25,.6*g)
        for o in(.375,1.375,1.75): [put(mus,nt('keys',m+tr,.14),s+o,.35*g,.3) for m in(60,64,67,70)]
        if i%2 or big(s): [put(mus,nt('brass',m+tr,.15),s+o,.3*g,-.2) for m in(69,72,76) for o in(0,.375,1)]
        for o in(0,.625,1): put(mus,kick,s+o,.65*g)
        for o in(.5,1.5): put(mus,snare,s+o,.5*g);put(mus,clap,s+o,.4*g)
        for j in range(16): put(mus,hat,s+j*.125,.3*(1 if j%2 else .55),.3)
BD=[(0,72,.7),(.75,76,.2),(1,79,.9),(2,77,.7),(2.75,74,.2),(3,77,.9),(4,76,.7),(4.75,79,.2),(5,84,.9),(6,83,.45),(6.5,79,.45),(7,84,.95)]   # our own birthday tune
for i,c in enumerate(st['SCENES']):
    a,b,m=c['a'],c['b'],c['mood']; o=(EP*3+i*2)%8; alt=(EP+i)%2; I=ins[(EP+i)%5]
    if c['set']=='map': comp(a,a+6,['F','G','C'],['strum','bass2','hat','half'],.9);mel(a,'pluck',.6,3,2,12)
    elif m=='title': comp(0,a+9.4,S(0,2),['pad','bass8','arp']);comp(2,b,S(0,2),['four','back','hat']);mel(2,'lead',.4,4,0,limit=b-.3)
    elif m=='end': comp(a,b-2,['F','G','C'],drive,.85);mel(a,'lead',.4,3,2);[put(mus,nt('pad',q,2.5),b-2.6,.5) for q in(55,60,64,72)]
    elif m=='chapter': comp(a,b,S(0,2),['pad','arp','bass2']);mel(a+1,'bell',.35,2,0,12)
    elif m=='mtitle': comp(a,b,S(0),['pad','bass8','arp']);comp(a+4,b,S(0,2),['four','back','hat']);mel(a+4,'lead',.4,5,0,limit=b-.3);mel(a+4,'brass',.3,5,0,limit=b-.3);cheer(a+4,3,.2)
    elif m=='credits': funk(a,b,lambda s:s>a+16);tune(a+4,b,'brass',.42,0,0,0);tune(a+20,b,'lead',.22,0,12,0);cheer(a+.5,5,.25)
    elif m=='happy': comp(a,b,['F','C','G','Am'],['pick','bass2'],.75);comp(a+8,b,['F','C','G','Am'],['hat','half'],.5);tune(a,b,'bell' if alt else 'flute',.22,o,12 if alt else 0)
    elif m=='bounce': comp(a,b,['C','F','G','C'] if alt else ['C','Am','F','G'],['walk','strum','hat'],.8);comp(a+8,b,['C','F'],['half','clap'],.45);tune(a,b,'flute' if alt else 'pluck',.24 if alt else .5,o,0 if alt else 12)
    elif m=='ride': comp(a,b,S(0,o),drive,.75);tune(a,b,'lead' if alt else 'brass',.27,o)
    elif m=='calm': comp(a,b,['F','C','Dm','G'] if alt else ['C','G','Am','F'],['pad','pick'],.62);tune(a,b,'flute',.18,o)
    elif m=='night': comp(a,b,['F','C','Dm','G'],['pad','keys','bass2'],.6);tune(a,b,'bell',.2,o,12)
    elif m=='camp': comp(a,b,['G','C','D','G'],['pick','strum'],.75);tune(a,b,'flute',.2,o,7)
    elif m=='wonder': comp(a,b,['C','G','Am','F'],['pad','arp','bass2'],.8);comp(a+8,b,['C','G','Am','F'],['four','hat'],.4);tune(a,b,'bell' if alt else 'brass',.22,o,12 if alt else -12)
    elif m=='sneaky':
        comp(a,b,['Am','Am','Dm','E'],['walk'],.8);comp(a+4,b,['Am'],['gallop'],.3)
        for q in range(int((b-a-2)/4)): [put(mus,nt('pluck',n0,.2),a+2+q*4+k*.25,.5,.3) for k,n0 in enumerate((69,0,72,71,0,69)) if n0]
    elif m=='city':
        comp(a,b,['C7','F7','C7','G7'],['walk','keys','hat'],.8);comp(a+4,b,['C7','F7'],['back','half'],.5)
        for q in range(int((b-a-5)/2)):
            for p,m0 in((0,72),(.375,75),(.75,77),(1.25,75),(1.5,72)):
                if q%4<3: put(mus,nt('brass',m0-(5 if q%3==2 else 0),.22),a+4+q*2+p,.2,-.2)
    elif m=='splash': comp(a,b,['Am','F','C','G'],['pad','bass8','four','hat'],.75);tune(a,b,'brass',.27,o)
    elif m=='reel': comp(a,b,['G','D','C','G'] if alt else ['G','C','D','G'],['pick','gallop','bass2','strum'],.8);tune(a,b,'flute',.27,o,7);tune(a,b,'pluck',.4,o,19)
    elif m=='dance': comp(a,b,['G','D','C','G'],['pick','gallop','bass2','four','clap','strum'],.85);tune(a,b,'flute',.3,0,7,0);tune(a,b,'pluck',.45,0,19,0)
    elif m=='funk': funk(a,b);tune(a+4,b,'brass',.33,o)
    elif m=='funkshow':
        L=ev.get('lights',{'t':a})['t']; G=ev.get('song') if EP==11 else None
        if G:
            funk(a+2.6,G['t']-.2,lambda s:s>=L);mel(L,'brass',.45,5,0,limit=G['t']-9);q=G['t'];z=q+16
            comp(q,z,['C','G','Am','F'],['pad','bass8','four','clap','hat','arp'],.95);mel(q,'lead',.5,8,2,0,limit=z);mel(q,'flute',.35,8,2,7,limit=z);mel(q+8,'brass',.3,4,6,-12,limit=z)
            funk(z,b,lambda s:True);mel(ev['encore']['t'],'brass',.5,4,0,limit=b-.4);mel(ev['encore']['t'],'lead',.25,4,0,12,limit=b-.4)
        else: funk(a,b,lambda s:s>a+4);tune(a,b,'brass',.42,0,0,0);tune(a,b,'lead',.22,0,12,0)
    elif m=='sad': comp(a,b,['Am','F','Dm','E'],['pick','pad'],.6);tune(a,b,'flute',.18,0)
    elif m=='party':
        q=ev.get('song') if c['opt']=='cake' else None; sty=['strum','bass2','four','clap','hat','arp']
        def go(x,y):
            if y-x>2: comp(x,y,['C','G','Am','F'],sty,.8);tune(x,y,'brass' if alt else 'pluck',.36 if alt else .5,2,0 if alt else 12)
        if c['opt']=='surprise': go(ev['confetti']['t'],b)
        elif q:
            go(a,q['t']-.3);[put(mus,nt(k,n0,d),q['t']+.2+p,g) for p,n0,d in BD for k,g in(('bell',.34),('brass',.26))];[put(mus,nt('pad',n0,2),q['t']+.2+p,.4) for p,ch in((0,(60,64,67)),(2,(62,65,71)),(4,(60,64,67)),(6,(59,62,67)),(7,(60,64,72))) for n0 in ch];go(ev['blow']['t'],b)
        else: go(a,b)
    else: raise SystemExit('no music for mood '+m)
    if c['set'] in('road','businside','motel') and c['opt']!='parked': d=b-a;t=tt(d);put(fx,(np.sin(2*np.pi*50*t+2*np.sin(2*np.pi*25*t))*.5+noise(d,80,450)*.6)*env(d,.6,.6),a,.07)
    if c['set']=='map': whoosh(a-.1,.5,.35);[put(fx,note('bell',72+k*2,.15),a+.6+k*.3,.12) for k in range(8)]
    if c['set'] in('fallsview','boat'): put(fx,noise(b-a,150,4500)*env(b-a,1,1),a,.09 if c['set']=='boat' else .05)
    if c['set'] in('swim','canoes','lakeside','porch'): put(fx,noise(b-a,200,900)*env(b-a,1,1),a,.05)
    if c['set']=='camp': [put(fx,noise(.03,1500,8000),a+rng.uniform(0,b-a),rng.uniform(.05,.2)) for _ in range(int((b-a)*5))]
    if c['set'] in('stage',): cheer(a+.1,3.5,.22)
def honk(q,p=(392,494),g=.2):
    t=tt(.22)
    for o in(0,.3): put(fx,(np.sin(2*np.pi*p[0]*t)+np.sin(2*np.pi*p[1]*t))*env(.22),q+o,g)
def goose(q):
    for o,f0 in((0,420),(.24,360)): t=tt(.2);ph=2*np.pi*np.cumsum(f0+160*np.sin(np.pi*t/.2))/SR;put(fx,filt(sum(np.sin(ph*h)/h**.6 for h in range(1,12)),[600,2600],'band')*env(.2,.01,.05),q+o,.4)
def firework(q,g=1): boom(q,.32*g,1.6,40,500);boom(q+.25,.05*g,1,2500,8000);sweep(max(0,q-.42),600,1500,.4,.025)
def ring(q,n=1):
    for i in range(n): t=tt(.5);put(fx,(np.sin(2*np.pi*880*t)+np.sin(2*np.pi*1108*t))*(np.sin(2*np.pi*16*t)>0)*env(.5,.01,.05),q+i*1.55,.1);ding(q+.95+i*1.55,(76,84),.28)
def roll(q,d,g=.35): [put(fx,snare,q+i*.07,g*(.4+.6*i/(d/.07))) for i in range(int(d/.07))]
SND={'ding':lambda q,d:ding(q),'whoosh':lambda q,d:whoosh(q,.7,.35),'pop':lambda q,d:sweep(q,300,900,.09,.3),'boing':lambda q,d:[sweep(q+i*.45,220,640,.22,.16) for i in range(max(1,int(min(d,5)/1.1)))],
 'crash':lambda q,d:(boom(q+.6,.4,1.2,200,5000),thump(q+.6,.8),[put(fx,wood,q+.7+i*.07,.5) for i in range(5)]),'thump':lambda q,d:(thump(q+.8,1.1),),'honk':lambda q,d:honk(q),'hush':lambda q,d:boom(q,.05,1.2,3000,8000),
 'rumble':lambda q,d:boom(q,.35,d,40,180),'click':lambda q,d:click(q),'whoop':lambda q,d:(sweep(q,300,1200,.5,.12),whoosh(q,.6,.25)),'drum':lambda q,d:roll(q,min(d,3)),'cheer':lambda q,d:cheer(q,min(d,5),.32),
 'step':lambda q,d:[put(fx,wood,q+i*.4,.45) for i in range(int(d/.4))],'flap':lambda q,d:[whoosh(q+i*.16,.14,.3) for i in range(7)],'train':lambda q,d:(put(fx,noise(d,60,700)*env(d,.4,.6)*(1+.5*np.sign(np.sin(2*np.pi*7*tt(d)))),q,.55),[put(fx,wood,q+.2+i*.16+(i%2)*.05,.5) for i in range(int(d/.17))]),
 'camera':lambda q,d:(boom(q+.15,.35,.12,2000,9000),click(q+.15)),'sneak':lambda q,d:[put(fx,wood,q+i*.18,.4) for i in range(8)],'splash':lambda q,d:(splash(q+.3,.9),splash(q+.9,.6)),'honkg':lambda q,d:goose(q),'splat':lambda q,d:[splash(q+i*.6,.25) for i in range(int(d/.6))],
 'quack':lambda q,d:[quack(q+i*.35) for i in range(3)],'bubble':lambda q,d:[sweep(q+rng.uniform(0,d),400+300*rng.random(),1000+500*rng.random(),.08,.1) for _ in range(24)],'bigboom':lambda q,d:[firework(q+.5+i*.7) for i in range(int(d/.7))],
 'sadh':lambda q,d:sweep(q,420,250,.7,.12),'ring':lambda q,d:ring(q+.4,8),'birthday':lambda q,d:None,'ring1':lambda q,d:[put(fx,(np.sin(2*np.pi*880*tt(.9))+np.sin(2*np.pi*1108*tt(.9)))*(np.sin(2*np.pi*16*tt(.9))>0)*env(.9,.01,.05),q+i*1.4,.1) for i in range(2)],'croak':lambda q,d:[put(fx,filt(np.sign(np.sin(2*np.pi*75*tt(.25))),[200,900],'band')*env(.25),q+i*.4,.5) for i in range(2)]}
for e in st['EV']:
    if e['fx']: SND[e['fx']](e['t'],e['d'])
for i,l in enumerate(l for l in st['lines'] if l[0]=='SALEM'): meow(l[1]+.1,.55,1 if i%2 else 1.2)
for g0 in st['gets']: fan(g0[1])
for w,s,num in st['calls']:
    for i,m in enumerate((76,79,84)): put(fx,note('bell',m,.6),s+.2+i*.12,.35)
    for i in range(len(w)): put(fx,wood,s+.8+i/9,.3)
    for i,c in enumerate(num):
        if c.isdigit():
            k=int(c);t=tt(.13);lo=(697,770,852,941)[3 if k==0 else (k-1)//3];hi=(1209,1336,1477)[1 if k==0 else (k-1)%3];put(fx,(np.sin(2*np.pi*lo*t)+np.sin(2*np.pi*hi*t))*env(.13,.004,.01),s+1.7+i/4.5,.13)
    for i,m in enumerate((72,76,79,84,88)): put(fx,note('bell',m,1.2),s+4.1+i*.08,.38)
# ── voices: made beforehand by voice.py; the music steps back while someone talks
vox+=wavfile.read('voice%d'%EP+'.wav')[1][:N]/32768
duck=np.ones(N)
for (w,s,d,x),v in zip(st['lines'],json.load(open('voice%d'%EP+'.json'))): duck[int((s-.1)*SR):int((s+(v['dur'] if v else 1)+.15)*SR)]=.24
k=int(.12*SR); duck=sosfilt(butter(1,4,fs=SR,output='sos'),duck)
mus*=duck; fx*=1-(1-duck)*.85   # effects too, so cheers don't cover a line
ir=rng.normal(0,1,(2,int(1.3*SR)))*np.exp(-np.arange(int(1.3*SR))/SR*4.5); ir/=np.sqrt((ir**2).sum(1,keepdims=True))
fx+=fx2
wet=np.stack([fftconvolve((mus+fx*.6)[c],ir[c])[:N] for c in(0,1)])
out=mus*.75+wet*.16+fx*.85+vox*1.7; out=np.tanh(out*.95); fade=np.minimum(1,np.minimum(np.arange(N)/SR/.3,(N-np.arange(N))/SR/1.6)); out*=fade
out*=.89/np.abs(out).max(); wavfile.write('audio%d.wav'%EP,SR,(out.T*32767).astype(np.int16))
lev=[round(20*np.log10(np.sqrt((out[:,i*10*SR:(i+1)*10*SR]**2).mean())+1e-9)) for i in range(LEN//10)]; print('dB per 10s',lev)
