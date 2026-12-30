import numpy as np, json, subprocess
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
SR=44100; T=600; N=SR*T; rng=np.random.default_rng(7)
st=json.loads(subprocess.check_output(['node','story3.js']))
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
        put(mus,note(ins,m+tr,n*.25-.02),s,g,pan)
def comp(b0,b1,pr,style,g=1,lead=None):
    n=round((b1-b0)/2)
    for b in range(n):
        s=b0+b*2; c=pr[b%len(pr)]; ro,ch=CH[c]
        if 'pad' in style: [put(mus,note('pad',m,2.1),s,.5*g,p) for m,p in zip(ch,(-.5,0,.5))]
        if 'bass8' in style: [put(mus,note('bass',ro-(0 if ro>39 else 0)+(12 if i%4==3 else 0),.23),s+i*.25,.42*g) for i in range(8)]
        if 'bass2' in style: [put(mus,note('bass',ro+q,.45),s+o,.5*g) for o,q in((0,0),(1,7 if c!='Bb' else 5))]
        if 'walk' in style: [put(mus,note('bass',ro+q,.42),s+i*.5,.5*g) for i,q in enumerate((0,4 if c not in('Am','Dm','Em','Cm') else 3,7,9))]
        if 'arp' in style: [put(mus,note('keys',ch[(0,1,2,1)[i%4]]+12,.25),s+i*.25,.3*g,.4*(-1)**i) for i in range(8)]
        if 'keys' in style: [put(mus,note('keys',m,1.0),s+o,.32*g) for m in ch for o in(0,.75)]
        if 'pick' in style: [put(mus,note('pluck',(ro,ch[0],ch[2],ch[1],ro+7,ch[0],ch[2],ch[1])[i]+(12 if i%4==0 and ro<44 else 0),.4),s+i*.25,.42*g,.3*(-1)**i) for i in range(8)]
        if 'strum' in style: [put(mus,note('pluck',m,.35),s+o+k*.012,.3*g,.2) for o in(.5,1.5) for k,m in enumerate(ch)]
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

drive=['bass8','four','back','hat','pad']
S=lambda x,o=0:PR[o:]+PR[:o]
sc=st['sc']; e=st['e']; at=lambda n:(sc[n][0],sc[n][1])
# the happy-birthday moment uses our own little tune, not the well-known song
# title and yard
comp(0,12,S(0,2),['pad','bass8','arp']);comp(3,12,S(0,2),['four','back','hat']);mel(3,'lead',.4,4,0,limit=11.6)
comp(12,50,['F','C','G','Am'],['pick','bass2'],.75);comp(20,50,['F','C','G','Am'],['hat','half'],.5);mel(14,'bell',.2,8,2,12);mel(32,'flute',.22,8,0,limit=49)
for i in range(7):
    a=at('map%d'%i)[0];comp(a,a+6,['F','G','C'],['strum','bass2','hat','half'],.9);mel(a,'pluck',.6,3,2,12)
def ride(a,b,o=0):
    comp(a,b,S(0,o),drive,.75);mel(a+2,'lead',.28,min(8,int((b-a-2)//2)),o,limit=b-.3)
ride(56,95);comp(95,101,S(0,2),drive+['clap'],.9);mel(95,'brass',.3,3,2)
# motel: soft swing, then sleep
comp(101,131,['F','C','Dm','G'],['pad','keys','bass2'],.6);mel(102,'bell',.2,8,2,12,limit=126)
# breakfast bounce
comp(131,170,['C','F','G','C'],['walk','strum','hat'],.85);comp(139,163,['C','F','G','C'],['half','clap'],.5);mel(133,'flute',.24,8,2);mel(151,'pluck',.5,6,0,12,limit=163)
# St. Louis: wide and bright
comp(176,212,['C','G','Am','F'],['pad','arp','bass2'],.8);comp(184,207,['C','G','Am','F'],['four','hat'],.5);mel(178,'brass',.26,6,2,-12);mel(192,'bell',.2,7,2,12,limit=206)
# Chicago: walking blues
comp(218,276,['C7','F7','C7','G7'],['walk','keys','hat'],.8);comp(222,258,['C7','F7','G7','C7'],['back','half'],.6)
for b in range(6):
    for o,m0 in((0,72),(.375,75),(.75,77),(1.25,75),(1.5,72)): put(mus,note('brass',m0-(5 if b%3==2 else 0),.22),222+b*6+o,.2,-.2)
comp(276,282,S(0,4),['pad','bass8','arp','hat'],.8);mel(276,'bell',.28,3,4,12)
# Niagara: big and wet
comp(288,317,['Am','F','C','G'],['pad','bass8','four','hat'],.75);mel(290,'brass',.28,8,0,limit=316)
# Canada: fiddle-style reel
comp(323,349,['G','C','D','G'],['pick','bass2','strum'],.85);mel(325,'flute',.26,8,2,7)
comp(349,382,['G','D','C','G'],['pick','gallop','bass2','four'],.85);mel(351,'flute',.28,8,0,7);mel(351,'pluck',.45,8,0,19);mel(369,'flute',.22,5,2,7,limit=375)
comp(384,410,['F','C','G','Am'],['pad','arp'],.8);mel(386,'bell',.24,8,2,12);mel(386,'flute',.16,8,2)
# concert: swamp funk when the band starts
comp(416,e['start'],['Am','F'],['pad','keys'],.5)
BL=[45,0,45,48,0,50,51,52]; b0=e['start']+3.2
for b in range(int((sc['concert'][1]-1-b0)/2)):
    s=b0+b*2; tr=(0,0,5,0,7,5,0,0)[b%8]; big=e['stage']<=s<e['done']-1; g=1 if big else .8
    for i,m0 in enumerate(BL):
        if m0: put(mus,note('bass',m0+tr-(12 if m0+tr>50 else 0),.2),s+i*.25,.6*g)
    for o in(.375,1.375,1.75): [put(mus,note('keys',m+tr,.14),s+o,.35*g,.3) for m in(60,64,67,70)]
    if b%2 or big: [put(mus,note('brass',m+tr,.15),s+o,.3*g,-.2) for m in(69,72,76) for o in(0,.375,1)]
    for o in(0,.625,1): put(mus,kick,s+o,.65*g)
    for o in(.5,1.5): put(mus,snare,s+o,.5*g);put(mus,clap,s+o,.4*g)
    for i in range(16): put(mus,hat,s+i*.125,.3*(1 if i%2 else .55),.3)
mel(e['lights']+3,'brass',.42,2,0,limit=e['call']-.2);mel(e['stage']+1.4,'brass',.5,4,0,limit=e['done']-.2);mel(e['stage']+1.4,'lead',.25,4,0,12,limit=e['done']-.2)
# back home, a little sad, then the party
comp(480,512,['Am','F','Dm','E'],['pick','pad'],.6);mel(482,'flute',.2,8,0,limit=510)
put(mus,note('pad',45,6),512.5,.5);put(mus,note('pad',52,5),513.5,.35)
q=e['surprise']; comp(q,564,['C','G','Am','F'],['strum','bass2','four','clap','hat','arp'],.85);mel(q+.2,'brass',.42,8,2);mel(q+16.2,'pluck',.5,5,2,12,limit=e['cake']-.3)
BD=[(0,72,.7),(.75,76,.2),(1,79,.9),(2,77,.7),(2.75,74,.2),(3,77,.9),(4,76,.7),(4.75,79,.2),(5,84,.9),(6,83,.45),(6.5,79,.45),(7,84,.95)]
for a in(e['cake']+.5,e['wish']+3): [put(mus,note(k,m,d),a+o,g) for o,m,d in BD for k,g in(('bell',.3),('brass',.22))]
comp(564,584,['F','G','C','Am'],drive+['arp'],.8);mel(565,'pluck',.5,3,0,12);mel(576,'lead',.32,4,0,limit=583.6)
comp(584,592,['Am','F','C','G'],['pick','bass2','hat'],.8);mel(584,'pluck',.45,4,0,12)
comp(592,598,['F','G','C'],drive,.85);mel(592,'lead',.4,3,2);[put(mus,note('pad',m,2),598,.5) for m in(55,60,64,72)]
# fx
def noise(d,lo,hi): return filt(rng.uniform(-1,1,int(d*SR)),[lo,hi],'band')
for a,b in((1.5,12),(56,107),(276,282),(480,512),(584,592)):
    d=b-a;t=tt(d);put(fx,(np.sin(2*np.pi*50*t+2*np.sin(2*np.pi*25*t))*.5+noise(d,80,450)*.6)*env(d,.6,.6),a,.07)
for i in range(7):
    a=at('map%d'%i)[0];t=tt(.5);put(fx,noise(.5,800,5000)*np.sin(np.pi*t/.5)**2,a-.1,.35);[put(fx,note('bell',72+k*2,.15),a+.6+k*.3,.12) for k in range(8)]
def honk(q):
    t=tt(.22)
    for o in(0,.3): put(fx,(np.sin(2*np.pi*392*t)+np.sin(2*np.pi*494*t))*env(.22),q+o,.2)
for q in(9.6,96,102.6,591): honk(q)
def fan(s):
    for i,m in enumerate((67,72,76,79,84)): put(fx,note('brass',m,.14 if i<4 else 1.1),s+.1+i*.13,.6);put(fx,note('bell',m+12,1),s+.1+i*.13,.3)
    [put(fx,note('brass',m,1.1),s+.62,.35) for m in(72,76,79)];put(fx,kick,s+.62,.7)
for g0 in st['gets']: fan(g0[1])
for w,s,num in st['calls']:
    for i,m in enumerate((76,79,84)): put(fx,note('bell',m,.6),s+.2+i*.12,.35)
    for i in range(len(w)): put(fx,wood,s+.8+i/9,.3)
    for i,c in enumerate(num):
        if c.isdigit():
            k=int(c);t=tt(.13);lo=(697,770,852,941)[3 if k==0 else (k-1)//3];hi=(1209,1336,1477)[1 if k==0 else (k-1)%3];put(fx,(np.sin(2*np.pi*lo*t)+np.sin(2*np.pi*hi*t))*env(.13,.004,.01),s+1.7+i/4.5,.13)
    for i,m in enumerate((72,76,79,84,88)): put(fx,note('bell',m,1.2),s+4.1+i*.08,.38)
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
for i,(w,s,d,x) in enumerate([l for l in st['lines'] if l[0]=='SALEM']): meow(s+.1,.55,1 if i%2 else 1.2)
for q in(577.5,): meow(q,.4,.8)
def thump(q,g=1): t=tt(.4);put(fx,np.sin(2*np.pi*(48*t+50*(1-np.exp(-t*30))/30))*np.exp(-t*9),q,g);boom(q,.4*g,1)
def click(q): put(fx,wood,q,.9);put(fx,wood,q+.05,.5)
def ding(q,ms=(76,79,84),g=.35): [put(fx,note('bell',m,.9),q+i*.09,g) for i,m in enumerate(ms)]
ding(13);thump(e['bag']-.1,.9);thump(e['floor']+2,1.2)
n0=e['night']+1.9
for q in(n0,n0+.8,n0+1.4,e['switch']+.3,e['switch']+3.7): click(q)
sweep(e['flip']+.9,300,1100,.9,.12);sweep(e['flip']+1.8,1100,320,.9,.12);put(fx,wood,e['flip']+2.8,1);boom(e['flip']+2.8,.3,.5)
for q in(e['flip']-9,133.5,166): boom(q,.05,1.2,3000,8000)
whoosh(e['top']-.4,.8,.35);ding(e['shop']-.2)
# train: rumble and clatter; the pizza steal
v=e['train'];t=tt(3.6);put(fx,noise(3.6,60,700)*env(3.6,.4,.6)*(1+.5*np.sign(np.sin(2*np.pi*7*t))),v+.6,.5);[put(fx,wood,v+.8+i*.16+(i%2)*.05,.5) for i in range(20)]
for q in(e['pidge']-1,): [whoosh(q+i*.16,.14,.3) for i in range(7)]
whoosh(e['steal']+1.7,.6,.35);[put(fx,wood,e['steal']+1.9+i*.11,.35) for i in range(16)]
# falls
q=tt(29);put(fx,noise(29,150,4500)*env(29,1,1),288,.09);splash(e['splash']+2.5,.9);splash(e['splash']+3,.6);sweep(e['puff']-1.2,300,1300,.5,.15)
# lake, fireworks
q=tt(26);put(fx,noise(12,200,900)*env(12,1,1),349,.06)
for i in range(9): splash(e['paddle']+i*.5,.12)
for s in(e['win'],e['win']+.3,295.8,335): quack(s)
ding(e['win'],(72,76,79,84),.35);ding(e['cakes'],(72,76,79),.3)
for i in range(6):   # the drawing's fireworks repeat every 1/.42 s, each with its own start
    ph=(lambda v:v-np.floor(v))(np.sin((i*3+1)*127.1+11.7)*43758.5453)
    k=0
    while True:
        s=(k+.18-ph)/.42;k+=1
        if s>409: break
        if s>384.4: boom(s,.3,1.6,40,500);boom(s+.25,.05,1,2500,8000);sweep(s-.42,600,1500,.4,.025)
# concert, party, photo
cheer(417,4,.22);cheer(e['start']+2.6,3,.3);sweep(e['lights']+3,300,1400,.6,.15);cheer(e['lights']+3,4,.32);cheer(e['stage']+.2,4,.3);cheer(e['done']-2.4,2.4,.4)
q=e['surprise'];cheer(q+.2,5,.42);ding(q+.1,(72,76,79,84,88),.4)
for i in range(3): t=tt(.12);put(fx,noise(.12,500,9000)*np.exp(-t*35),q+.05+i*.22,.5)
whoosh(e['wish']+2.1,.7,.45);cheer(e['wish']+2.9,4.5,.42)
t=tt(.12);put(fx,noise(.12,2000,9000)*np.exp(-t*40),e['flash']+.55,.9);cheer(e['flash']+.9,2.4,.2)
# ── voices: made beforehand by voice.py; the music steps back while someone talks
vox+=wavfile.read('voice3.wav')[1][:N]/32768
duck=np.ones(N)
for (w,s,d,x),v in zip(st['lines'],json.load(open('voice3.json'))): duck[int((s-.1)*SR):int((s+(v['dur'] if v else 1)+.15)*SR)]=.24
k=int(.12*SR); duck=np.convolve(duck,np.ones(k)/k,'same') if False else sosfilt(butter(1,4,fs=SR,output='sos'),duck)
mus*=duck; fx*=1-(1-duck)*.85   # effects too, so cheers don't cover a line
ir=rng.normal(0,1,(2,int(1.3*SR)))*np.exp(-np.arange(int(1.3*SR))/SR*4.5); ir/=np.sqrt((ir**2).sum(1,keepdims=True))
fx+=fx2
wet=np.stack([fftconvolve((mus+fx*.6)[c],ir[c])[:N] for c in(0,1)])
out=mus*.75+wet*.16+fx*.85+vox*1.7; out=np.tanh(out*.95); fade=np.minimum(1,np.minimum(np.arange(N)/SR/.3,(N-np.arange(N))/SR/1.6)); out*=fade
out*=.89/np.abs(out).max(); wavfile.write('audio3.wav',SR,(out.T*32767).astype(np.int16))
lev=[round(20*np.log10(np.sqrt((out[:,i*10*SR:(i+1)*10*SR]**2).mean())+1e-9)) for i in range(60)]; print('dB per 10s',lev)
