import numpy as np, json, subprocess
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
SR=44100; T=600; N=SR*T; rng=np.random.default_rng(7)
st=json.loads(subprocess.check_output(['node','story2.js']))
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
# 0 title
comp(0,14,PR,['pad','bass8','arp']);comp(4,14,S(0,2),['four','back','hat']);mel(4,'lead',.42,5,0)
comp(14,50,['F','C','G','Am'],['keys','bass2'],.8);comp(22,50,['F','C','G','Am'],['hat','half'],.6);mel(16,'bell',.2,8,2,12);mel(34,'flute',.22,6,0)
def mapmus(a,tr=0): comp(a,a+6,['F','G','C'],['strum','bass2','hat','half'],.9);mel(a,'pluck',.6,3,2,12+tr)
for a in(50,150,246,366,462): mapmus(a)
comp(56,86,PR,drive,.8);mel(58,'lead',.3,6,0);mel(74,'pluck',.5,6,4,12)
# desert
comp(86,122,['Am','G','F','E'],['gallop','bass2','strum'],.85);mel(88,'brass',.3,4,0,-12);mel(104,'flute',.24,6,0)
AR=[69,72,76,81,76,72,69,64,65,69,72,77,72,69,65,60,67,71,74,79,74,71,67,62,64,68,71,76,80,76,71,68]
for b in range(6):
    for i in range(16):
        q=122+b*2+i*.125; put(mus,note('lead',AR[(b*16+i)%32]+12,.1),q,.22,.3*(-1)**i)
comp(122,134,['Am','F','G','E'],['bass8','four','hat','clap'],.8)
comp(138.6,150,['F','C','G'],['keys','bass2','hat'],.7)
# woods
for b in range(156,180,4):
    put(mus,note('pad',45,4.2),b,.7);put(mus,note('pad',52,4.2),b,.4);put(mus,note('bell',(69,68,72,63,69,71)[(b//4)%6],2),b+1,.3);put(mus,note('bell',(76,75,77,72,74,76)[(b//4)%6],2),b+2.5,.2,.4)
    for o in(0,.5,2,2.5): put(mus,wood,b+o,.35)
comp(168,180,['Am','Dm','E'],['bass2'],.6)
comp(180,216,['C','F','G','C'],['pick','bass2'],.85);comp(190,216,['G','C','F','G'],['half'],.4);mel(182,'flute',.24,8,2);mel(200,'pluck',.45,7,0,12)
comp(216,222,['F','Bb','F'],['pad','arp'],.9)
comp(225.6,246,['C','F','G','C'],['strum','bass2','half','hat'],.75);mel(234,'flute',.22,5,2)
# city
comp(252,290,PR,drive+['clap'],.85);mel(254,'brass',.32,7,4);mel(272,'lead',.24,7,0)
# basketball: funk
FB=[45,0,45,48,0,50,51,52]
for b in range(27):
    s=290+b*2; tr=(0,0,5,0,7,5,0,0)[b%8]
    if 335<=s<340: continue
    for i,m0 in enumerate(FB):
        if m0: put(mus,note('bass',m0+tr-(12 if m0+tr>50 else 0),.2),s+i*.25,.6)
    for o in(.375,1.375,1.75): [put(mus,note('keys',m+tr,.14),s+o,.35,.3) for m in(60,64,67,70)]
    if b%2: [put(mus,note('brass',m+tr,.15),s+o,.3,-.2) for m in(69,72,76) for o in(0,.375,1)]
    for o in(0,.625,1): put(mus,kick,s+o,.65)
    for o in(.5,1.5): put(mus,snare,s+o,.5);put(mus,clap,s+o,.4)
    for i in range(16): put(mus,hat,s+i*.125,.3*(1 if i%2 else .55),.3)
put(mus,note('pad',57,6),336,.4);put(mus,note('pad',64,6),336,.4)
comp(343,353,['F','G','C','F','G'],['keys','bass2','hat','clap','half'],.8);comp(356.8,366,['F','G','C','Am'],['keys','bass2','hat','half'],.7)
# hotel + pool: sunny shuffle
comp(372,384,['F','C','Dm','G'],['pad','keys','bass2'],.7);mel(374,'bell',.25,4,2,12)
comp(384,448,['C','Am','F','G'],['strum','bass2','hat','half','keys'],.72)
for a,ins,g,st0,tr in((386,'flute',.24,2,0),(402,'pluck',.5,0,12),(418,'bell',.24,2,12),(432,'flute',.24,4,0)): mel(a,ins,g,7,st0,tr)
# bedroom lullaby
comp(450,461,['F','C','G','Am','F'],['arp','pad'],.6);mel(452,'bell',.2,4,2)
# country
comp(468,480,['C','F','G','C'],['strum','bass2','gallop','pick'],.85);mel(468,'pluck',.6,6,2,12)
comp(486,500,['Am','Dm','F','E'],['pick','pad'],.65);mel(488,'flute',.22,5,0)
comp(501.4,516,PR,['pad','bass8','arp','four','hat'],.9)
for i in range(4): [put(mus,note('brass',m+i*2,.9),(504,506.6,509.2,512)[i],.28) for m in(60,64,67)]
comp(516,540,S(0,4),drive,.95);mel(524.6,'brass',.45,7,0);mel(524.6,'lead',.24,7,0,12)
for i in range(48): put(mus,snare,521.4+i/16,.04+.35*(i/48)**2)
# game night
comp(540,574,PR,drive+['clap','arp'],.88);mel(540,'pluck',.6,8,0);mel(556,'lead',.34,8,0);mel(556,'bell',.2,8,0,12)
comp(574,584,['F','G','Am','F','C'],['pad','arp','keys'],.8)
comp(584,592,['Am','F','C','G'],['pick','bass2','hat'],.8);mel(584,'pluck',.45,4,0,12)
comp(592,598,['F','G','Am'],drive,.85);mel(592,'lead',.4,3,4);[put(mus,note('pad',m,2),598,.5) for m in(57,60,64,69)]
# fx
def noise(d,lo,hi): return filt(rng.uniform(-1,1,int(d*SR)),[lo,hi],'band')

for a,b in((2,14),(56,94),(156,180),(252,274),(372,374.4),(468,482),(584,592)):
    d=b-a;t=tt(d);put(fx,(np.sin(2*np.pi*50*t+2*np.sin(2*np.pi*25*t))*.5+noise(d,80,450)*.6)*env(d,.6,.6),a,.08)
for a in(50,150,246,366,462):
    t=tt(.5);put(fx,noise(.5,800,5000)*np.sin(np.pi*t/.5)**2,a-.1,.35);[put(fx,note('bell',72+i*2,.15),a+.6+i*.3,.12) for i in range(8)]
def honk(q): 
    t=tt(.22)
    for o in(0,.3): put(fx,(np.sin(2*np.pi*392*t)+np.sin(2*np.pi*494*t))*env(.22),q+o,.2)
for q in(11,87,253,373.8,591): honk(q)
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
# arcade
for i in range(5): whoosh(114.4+i*.45,.35,.35)
[put(fx,note('lead',m,.12),116.6+i*.1,.4) for i,m in enumerate((60,64,67,72,76,79,84))]
for i in range(26): sweep(122.3+i*.42,1500,250,.11,.09)
for i in range(7): boom(123+i*1.5,.18,.5,200,2500)
fan(128.2)
# woods
r=noise(24,3500,6000);tt24=tt(24);put(fx,r*(np.sin(2*np.pi*1.4*tt24)>.3)*env(24,2,2),156,.05);r=noise(41,3500,6000);q=tt(41);put(fx,r*(np.sin(2*np.pi*1.4*q)>.3)*env(41,2,2),180,.04)
for a,d in((180,42),(225.4,4.5),(236.3,9.7)):
    c=np.zeros(int(d*SR));idx=rng.integers(0,len(c),int(d*9));c[idx]=rng.uniform(.3,1,len(idx));put(fx,filt(c,[600,5000],'band')*3+noise(d,100,600)*.12*env(d,.5,.5),a,.35)
for q in(159,164,172): sweep(q,420,360,.3,.12);sweep(q+.4,420,340,.6,.12)
for i in range(5): put(fx,note('pluck',50,.1),215.6+i*.45,.4)
for i,m in enumerate((60,64,67,72,76,79,84)): put(fx,note('bell',m,1.4),217+i*.09,.35)
t=tt(.12);put(fx,noise(.12,2000,9000)*np.exp(-t*40),229.2,.8)
# basketball
t=tt(.16);thud=np.sin(2*np.pi*(75*t+90*(1-np.exp(-t*40))/40))*np.exp(-t*24)
for a,b in((292.7,295.9),(299.2,300.6),(306.4,307.6),(328.6,335)):
    k=0
    while True:
        q=290+(np.pi/8)*np.ceil((a-290)/(np.pi/8))-np.pi/16+k*np.pi/8;k+=1
        if q>b: break
        if q>=a: put(fx,thud,q,.75)
for q in(297.8,305.2,314.5,342.8): put(fx,thud,q,.7)
for q in(296.7,304.2,313.6,342.1): whoosh(q,.4,.5)
for q in(291,293.6,301.9,308.2,315.8,331,337.4): sweep(q,1900,2500,.12,.05)
sweep(302.5,250,900,1.6,.12);sweep(304.4,900,250,.4,.12)
cheer(297,2,.2);cheer(304.2,3,.28);cheer(313.6,3,.32);cheer(323,5.4,.26);cheer(342,5,.42)
for i in range(15): put(fx,wood,323.2+i*.35,.3)
t=tt(.18);put(fx,noise(.18,300,7000)*np.exp(-t*30),319.6,1.1);sweep(319.75,900,120,.9,.16)
sweep(333.8,500,120,.8,.14);sweep(335.8,120,600,.4,.14)
for q in(335,336,337,338,339): put(fx,note('bell',81,.3),q,.3)
t=tt(1.1);put(fx,filt(sum(np.sin(2*np.pi*155*h*t)/h for h in range(1,14)),1800)*env(1.1,.01,.1),340,.28)
for i in range(4): put(fx,note('pad',45+i,.6),340.6+i*.35,.3)
put(fx,note('bell',52,.5),341.5,.6)
# pool
w0=noise(66,200,900);q=tt(66);put(fx,w0*(.6+.4*np.sin(2*np.pi*.35*q))*env(66,1,1),384,.06)
def splash(q,g): t=tt(1.8);put(fx,noise(1.8,300,6000)*np.exp(-t*3)*np.minimum(1,t/.01),q,g);boom(q,.5*g,1,60,400)
sweep(390.6,300,1000,.7,.13);sweep(391.3,1000,250,.7,.13);splash(392,.75);splash(410.6,.25);splash(419.6,.22);splash(431.6,.4)
for i in range(3): sweep(411+i*2.6,300,520,1.2,.06)
q=tt(5);put(fx,noise(5,250,1800)*(.5+.5*np.sign(np.sin(2*np.pi*9*q)))*env(5,.2,.3),432,.22);sweep(436.6,140,60,.9,.35)
def quack(q): 
    t=tt(.2);F=330-300*t;ph=2*np.pi*np.cumsum(F)/SR;put(fx,filt(sum(np.sin(ph*h)/h**.5 for h in range(1,14)),[700,2400],'band')*env(.2,.01,.06),q,.4)
for q in(388.2,412.5,419.3,513,517.8,543.5): quack(q);quack(q+.25)
put(fx,wood,460.9,1)
# country
def moo(q): t=tt(1.2);put(fx,filt(sum(np.sin(2*np.pi*h*np.cumsum(150-45*(t/1.2))/SR)/h for h in range(1,12)),700)*env(1.2,.15,.35),q,.5)
moo(472.8);moo(561);moo(588.4)
splash(481.2,.5)
for q,d in((482.4,3.4),(520.6,4.6)): t=tt(d);put(fx,filt(sum(np.sin(2*np.pi*h*np.cumsum(70+35*np.sin(2*np.pi*.8*t))/SR)/h for h in range(1,10)),900)*env(d,.2,.3),q,.3);put(fx,noise(d,200,1500)*env(d,.2,.3),q,.12)
for a in(501.8,503,505.2,507.8,510.4): t=tt(.7);put(fx,(np.sin(2*np.pi*440*t)+np.sin(2*np.pi*480*t))*(.5+.5*np.sign(np.sin(2*np.pi*20*t)))*env(.7),a,.11)
for a in(504,506.6,509.2,512): [put(fx,note('bell',m,.8),a+i*.08,.35) for i,m in enumerate((79,84,88))]
sweep(524.4,200,900,1,.14);boom(525.4,.8,1.4);cheer(525.6,5,.4)
cheer(541,5,.25);cheer(569.5,5,.36)
t=tt(.12);put(fx,noise(.12,2000,9000)*np.exp(-t*40),573.4,.9)
# ── voices: a blip for every other letter
V={'CHRIS':(235,.9),'SHADOW':(128,1.1),'CACTUS':(310,.7),'ALIEN':(520,.6),'GATOR':(100,1.15),'SIS':(300,.85),'ROSA':(265,.85),'TIMBER':(92,1.2),'ACE':(210,.95),'POLO':(480,.65)}
duck=np.ones(N)
for w,s,d,x in st['lines']:
    i0,i1=int((s-.1)*SR),int((s+min(d,len(x)*.045+.3))*SR); duck[i0:i1]=.42
    if w not in V: continue
    F,g=V[w]; up=x.endswith('?'); L=len(x)
    for i in range(0,L,2):
        c=x[i].lower()
        if not c.isalnum(): continue
        k=ord(c); p=F*2**(((k*7)%7-3)/12)*(1.0+(.22*max(0,(i/L-.6)/.4) if up else -.08*i/L)); t=tt(.085); fm=(500+(k*37)%700)
        y=sum(np.sin(2*np.pi*p*h*t)*np.exp(-((p*h-fm)/500)**2)+np.sin(2*np.pi*p*h*t)*.18/h for h in range(1,16))
        if w=='ALIEN': y*=np.sin(2*np.pi*70*t)
        put(vox,y*env(.085,.008,.03),s+i*.045,.24*g)
k=int(.12*SR); duck=np.convolve(duck,np.ones(k)/k,'same') if False else sosfilt(butter(1,4,fs=SR,output='sos'),duck)
mus*=duck
ir=rng.normal(0,1,(2,int(1.3*SR)))*np.exp(-np.arange(int(1.3*SR))/SR*4.5); ir/=np.sqrt((ir**2).sum(1,keepdims=True))
wet=np.stack([fftconvolve((mus+fx*.6)[c],ir[c])[:N] for c in(0,1)])
out=mus*.75+wet*.16+fx*.85+vox*1.15; out=np.tanh(out*.95); fade=np.minimum(1,np.minimum(np.arange(N)/SR/.3,(N-np.arange(N))/SR/1.6)); out*=fade
out*=.89/np.abs(out).max(); wavfile.write('audio2.wav',SR,(out.T*32767).astype(np.int16))
lev=[round(20*np.log10(np.sqrt((out[:,i*10*SR:(i+1)*10*SR]**2).mean())+1e-9)) for i in range(60)]; print('dB per 10s',lev)
