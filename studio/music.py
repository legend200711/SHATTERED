import numpy as np, json, subprocess
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
SR=44100; T=300; N=SR*T; rng=np.random.default_rng(7)
st=json.loads(subprocess.check_output(['node','story.js']))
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
comp(0,12,PR,['pad','bass8','arp']); comp(4,12,PR[2:],['four','back','hat']); mel(4,'lead',.42,4,0)
comp(12,38,['F','C','G','Am'],['keys','bass2'],.8); comp(20,38,['F','C','G','Am'],['hat','half'],.6); mel(14,'bell',.22,8,2,12); 
comp(38,58,PR,drive,.9); mel(42,'lead',.36,8,0)
comp(58,76,['Am','Am','Dm','E'],['pick','bass2'],.9); mel(60,'flute',.26,6,0,0)
comp(78,82,['Am','E'],['pick','bass2'],.8); comp(82,98,['Am','F','Dm','E'],['pad','bass8','hat','half'],.85); mel(86,'bell',.3,4,4)
for b in range(98,112,2):  # aliens
    for i in range(16): put(mus,note('keys',57+[0,3,6,9,12,9,6,3][i%8]+(b//2%2),.12),b+i*.125,.2,.5*(-1)**i)
    put(mus,note('bass',33+(b//2%2),1.9),b,.5)
t=tt(12); w=np.sin(2*np.pi*np.cumsum(620+240*np.sin(2*np.pi*.23*t)+18*np.sin(2*np.pi*6*t))/SR)*env(12,.8,1); put(mus,w,98.5,.09)
comp(114,120,['F','G','C'],['keys','bass2','half','hat'],.8)
comp(120,134,['Am','G','F','E'],['gallop','bass2','strum','pad'],1); mel(124,'brass',.42,5,0,-12)
comp(134,142,['Am','Dm','Am','E'],['strum','bass2'],.8); mel(134,'flute',.3,4,0,12)
for q in(142.4,143.4,144.4,145.4): put(mus,note('bell',57,2.5),q,.5); put(mus,wood,q+.5,.4)
put(mus,note('pad',45,3.8),142.2,.6); put(mus,note('pad',46,3.8),142.2,.45)
comp(148,156,['C','F','G','C'],['strum','bass2','gallop'],.85)
comp(156,170,['F7','F7','Bb','F7','C7','Bb','F7'],['walk','half','clap'],.85)
for b,ms in((160,(65,68,70,68,65,63)),(164,(70,68,65,63,65,60)),(166,(72,70,68,65,63,65))):
    for i,m in enumerate(ms): put(mus,note('brass',m,.28),b+i*.3,.3,-.2)
comp(170,178,['C','F','G7','C'],['walk','keys','hat'],.7)
comp(178,188,['C','F','G7','C','C7'],['walk','parade','keys'],1); 
RIFF=[72,0,76,79,0,76,72,0, 77,0,81,77,76,0,74,0, 79,77,74,71,0,74,79,0, 84,0,79,76,72,0,72,0, 72,0,76,79,0,84,0,0]
for i,m in enumerate(RIFF):
    if m: [put(mus,note('brass',m+d,.24),178+i*.25+(.05 if i%2 else 0),g,p) for d,g,p in((0,.55,-.2),(-5 if m%12 in(0,5,7) else -3,.3,.4),(-24,.35,0))]
comp(192,206,['C','F','C','G'],['pick','bass2','strum','back'],.85); mel(198,'pluck',.55,4,2,12)
comp(206,216,['F','C','G','Am','F'],['pick','bass2'],.7); mel(206,'flute',.2,5,2,0); 
comp(218,222,['Am','F'],['pad'],.8)
for q,m in((222,38),(226,37),(230,36),(234,38)): put(mus,note('pad',m+12,4.4),q,.7);put(mus,note('pad',m+19,4.4),q,.4)
for i,m in enumerate((76,72,69,64)): put(mus,note('bell',m,2),231.8+i*.8,.3)
comp(238,250,['F','C','G','Am','F','G'],['pad','arp','keys'],.75); mel(240,'bell',.3,4,2,12); comp(246,250,['F','G'],['half','hat'],.6)
comp(250,264,['F','G','Am','Am','F','G','G'],['pad','bass8','four','hat','arp'],.95); mel(254,'lead',.32,4,4)
for i in range(32): put(mus,snare,262+i/16,.05+.4*(i/32)**2)
comp(268,284,PR,['bass8','four','back','hat','pad','clap','keys'],1.0); mel(268,'brass',.6,8,0,0,pan=.15); mel(268,'pluck',.75,8,0,-12,pan=-.3); mel(276,'lead',.24,4,4,12)
put(mus,note('pad',60,3),284,.5);put(mus,note('pad',64,3),284,.5);put(mus,note('pad',67,3),284,.5);mel(284,'pluck',.35,3,2)
comp(290,298,PR,['pad','bass8','arp','four','back','hat'],.8); mel(290,'lead',.36,4,4); [put(mus,note('pad',m,2),298,.5) for m in(57,60,64,69)]
# ── effects
def noise(d,lo,hi): return filt(rng.uniform(-1,1,int(d*SR)),[lo,hi],'band')
for a,b in((42,58),(86,98),(124,134),(160,170),(198,206),(253.4,264),(6,11.6)):
    d=b-a;t=tt(d);put(fx,(np.sin(2*np.pi*58*t+2*np.sin(2*np.pi*29*t))*.5+noise(d,80,500)*.6)*env(d,.6,.6),a,.09)
for a in(38,82,120,156,194,250): 
    t=tt(.5);put(fx,noise(.5,800,5000)*np.sin(np.pi*t/.5)**2,a-.1,.35); [put(fx,note('bell',72+i*2,.15),a+.6+i*.3,.12) for i in range(8)]
for _,s,*_r in st['gets']:
    for i,m in enumerate((67,72,76,79,84)): put(fx,note('brass',m,.14 if i<4 else 1.1),s+.1+i*.13,.6); put(fx,note('bell',m+12,1),s+.1+i*.13,.3)
    [put(fx,note('brass',m,1.1),s+.62,.35) for m in(72,76,79)]; put(fx,kick,s+.62,.7)
for q in(73.6,73.75): put(fx,wood,q,.8)
t=tt(7);put(fx,np.sin(2*np.pi*np.cumsum(180+60*np.sin(2*np.pi*3*t))/SR)*env(7,1.5,1),91,.13)
t=tt(1.2);put(fx,filt(sum(np.sin(2*np.pi*h*np.cumsum(150-45*(t/1.2))/SR)/h for h in range(1,12)),700)*env(1.2,.15,.35),146.4,.55)
for q in(251.2,251.5): t=tt(.2);put(fx,(np.sin(2*np.pi*440*t)+np.sin(2*np.pi*554*t))*env(.2),q,.22)
r=noise(28,900,8000)*env(28,1.5,1.5);put(fx,r,222,.13);put(fx,noise(28,900,8000)*env(28,1.5,1.5),222,.13,.6)
def boom(q,g,d=2.6,lo=30,hi=260): t=tt(d);put(fx,noise(d,lo,hi)*np.exp(-t*2)*np.minimum(1,t/.01)*3,q,g)
boom(226.2,.9);boom(234.1,.7);boom(240.0,.3)
t=tt(1.6);put(fx,np.sin(2*np.pi*np.cumsum(300-260*t/1.6)/SR)*np.exp(-t*1.5),226.4,.25)
for i in range(14): put(fx,note('bell',72+[0,4,7,11,12,16,19][i%7],1.2),238.6+i*.12,.2,.5*(-1)**i)
def cheer(q,d,g): t=tt(d);x=sum(noise(d,a,a*1.9)*(1+.4*np.sin(2*np.pi*(3+i)*t+i)) for i,a in enumerate((500,900,1500)));put(fx,x*env(d,.4,d*.5),q,g)
cheer(267.4,4,.3);cheer(273.2,3.6,.28);cheer(282.4,3.2,.36)
for q in np.arange(269.5,283,1.45): boom(q,.28,1.1,60,900)
for q in(264.6,265): put(fx,note('pluck',64,.3),q,.4)
for q in(267,267.5): put(fx,wood,q,.9)
# ── voices: a blip for every other letter
V={'CHRIS':(235,.9),'SHADOW':(128,1.1),'CACTUS':(310,.7),'ALIEN':(520,.6),'GATOR':(100,1.15),'GRANNY':(400,.7)}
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
out*=.89/np.abs(out).max(); wavfile.write('audio.wav',SR,(out.T*32767).astype(np.int16))
lev=[round(20*np.log10(np.sqrt((out[:,i*10*SR:(i+1)*10*SR]**2).mean())+1e-9)) for i in range(30)]; print('dB per 10s',lev)
