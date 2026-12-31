"""Music, sounds and the mix, all composed here: soft classical, one piano and a few strings. python music.py -> audio.wav
The music follows the story: one line of melody (THEME) comes back in every scene, alone at 3:07 and whole at the end."""
import json,subprocess,numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfilt,sosfiltfilt,fftconvolve
SR=44100; st=json.loads(subprocess.check_output(['node','story.js'])); LEN=st['LEN']; N=int(LEN*SR); SH={s['id']:s for s in st['SHOTS']}; rng=np.random.default_rng(7)
piano=np.zeros((N+SR*8,2)); strings=np.zeros_like(piano); fx=np.zeros_like(piano)
NOTE={n:i for i,n in enumerate(['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'])}
def m(n): return 12*(int(n[-1])+1)+NOTE[n[:-1]]
hz=lambda k:440*2**((k-69)/12)
cache={}
def pn(k,v):                                                  # one felt-soft piano note
    q=(k,round(v,1))
    if q in cache: return cache[q]
    f=hz(k); d=min(7,1.6+5.2*2**((60-k)/22)); t=np.arange(int(d*SR))/SR; y=np.zeros(len(t)); B=.00028*2**((k-60)/14); rg=np.random.default_rng(k)
    for h in range(1,15):
        fh=f*h*np.sqrt(1+B*h*h)
        if fh>9000: break
        a=np.exp(-.42*(h-1)/(0.55+v*1.1))*(1+.25*np.cos(h*2.1)); T=d/(1+.42*(h-1))*.42
        for det in(-.35,.3): y+=a*.5*np.sin(2*np.pi*(fh+det*h**.3)*t+rg.uniform(0,6))*(.7*np.exp(-t/(T*.35))+.3*np.exp(-t/T))
    th=sosfilt(butter(2,[90,420],'band',fs=SR,output='sos'),rg.normal(size=len(t)))*np.exp(-t/.022)*.35
    y=(y*.28+th)*np.minimum(1,t/.006); n=int(.25*SR); y[-n:]*=np.linspace(1,0,n); cache[q]=y; return y
def P(t,n,v=.5):
    if t<0 or t>=LEN: return
    k=m(n) if isinstance(n,str) else n; t+=rng.normal()*.008; y=pn(k,v)*v**1.35*.5; i=max(0,int(t*SR)); j=min(len(piano),i+len(y)); pan=np.clip((k-62)/60,-.45,.45)
    piano[i:j,0]+=y[:j-i]*(.7-pan*.6); piano[i:j,1]+=y[:j-i]*(.7+pan*.6)
def S(t,d,ns,v=.3,at=1.6,rel=2.2):                              # a few strings, slow bow
    n=int((d+rel)*SR); tt=np.arange(n)/SR; env=np.minimum(1,tt/at)**1.4*np.clip((d+rel-tt)/rel,0,1)**1.3*(1+.07*np.sin(tt*1.3)); i=int(t*SR)
    for k in ns:
        k=m(k) if isinstance(k,str) else k
        for pl in range(4):
            f=hz(k)*2**(rng.normal()*.05/12); vib=.0035*np.sin(2*np.pi*(4.9+rng.uniform(-.5,.5))*tt+rng.uniform(0,6))*np.minimum(1,tt/1.5); ph=2*np.pi*np.cumsum(f*(1+vib))/SR+rng.uniform(0,6); y=np.zeros(n)
            for h in range(1,13):
                if f*h>6500: break
                y+=np.sin(ph*h)/h**1.25*(1 if h<5 else .6)
            y*=env*v*.07; p=(pl-1.5)*.25; j=min(len(strings),i+n); strings[i:j,0]+=y[:j-i]*(.7-p*.7); strings[i:j,1]+=y[:j-i]*(.7+p*.7)
def spice(ts,b,notes,v):                                       # notes: (beat, name, loudness)
    for q,n,l in notes: P(ts+q*b,n,v*l)
# the melody, 8 bars of 3 in C minor / E flat major: (beat, note, length)
THEME=[(0,'G4',2),(2,'Ab4',1),(3,'G4',2),(5,'Eb4',1),(6,'F4',2),(8,'G4',1),(9,'D4',3),(12,'Eb4',2),(14,'F4',1),(15,'G4',2),(17,'C5',1),(18,'Bb4',2),(20,'Ab4',1),(21,'G4',3)]
MIN=[('C3','G3','Eb4'),('C3','G3','Eb4'),('F2','C3','Ab3'),('G2','D3','B3'),('Ab2','Eb3','C4'),('C3','G3','Eb4'),('F2','C3','Ab3'),('G2','D3','B3')]
MAJ=[('Eb2','Bb2','G3'),('C3','G3','Eb4'),('Ab2','Eb3','C4'),('Bb2','F3','D4'),('C3','G3','Eb4'),('Eb2','Bb2','G3'),('Ab2','Eb3','C4'),('Eb2','Bb2','G3')]
def theme(a,b,beat,ch,v=.5,mel=1,left=.55,pat='waltz',up=0,ends=None,st=0,skip=0,ritard=0):
    """plays the melody over chords from a until b. It never stops in the middle of a sound: the last chord rings"""
    t=a; bar=0
    while t<b-beat*2.2:
        q=bar%8; c=ch[q]; 
        if left: 
            if pat=='waltz':
                P(t,c[0],v*left*1.1); P(t+beat,c[1],v*left*.75); P(t+beat,c[2],v*left*.7); P(t+2*beat,c[1],v*left*.6)
            elif pat=='flow':
                for i,k in enumerate([m(c[0]),m(c[1]),m(c[2]),m(c[1])+12,m(c[2]),m(c[1])]): P(t+i*beat/2,k,v*left*(1 if i==0 else .72))
            elif pat=='one': P(t,c[0],v*left)
        if mel and bar>=skip:
            for x,n,l in THEME:
                if q*3<=x<q*3+3 and t+(x-q*3)*beat<b: P(t+(x-q*3)*beat,m(n)+up,v*mel*(1 if x%3==0 else .86)); 
        if st: S(t,beat*3,[m(c[1])+12,m(c[2])+12,m(c[0])+12],st,1.0,1.8)
        t+=3*beat; bar+=1
    return t
a=lambda i:SH[i]['a']; z=lambda i:SH[i]['b']; L=lambda i,n=0:SH[i]['L'][n]
# ── the scenes
for q,n in((1.2,'G4'),(3.6,'Ab4'),(5.8,'G4'),(8,'Eb4')): P(q,n,.3)
t=a('clock')+3.2                                                # night: the melody alone, slow, with holes in it
theme(t,z('eyes')-1,1.28,MIN,.42,left=.5,pat='one'); t=a('title')+.8
spice(t,1.1,[(0,'C3',.8),(0,'G4',1),(2,'Ab4',.8),(3,'G4',.9),(5,'Eb4',.7),(6,'Ab2',.7),(6,'C4',.8),(7,'Eb4',.7),(8,'G4',.9)],.5); S(a('title')+1.5,8,['C3','G3','Eb4'],.45,3,3)
theme(a('edge')+1,z('door')-1.5,1.0,MIN,.44,left=.55,skip=1)      # morning: a tired waltz
b0=a('street')+.4; e0=z('cat')-1                                 # nerves: strings in a hurry, the heart too fast
CH=[('C3','Eb4','G4'),('C3','Eb4','Ab4'),('B2','D4','G4'),('C3','F4','Ab4')]; t=b0; i=0; bt=.21
while t<e0:
    c=CH[(i//16)%4]; gr=.55+.45*np.sin(np.pi*min(1,(t-b0)/(e0-b0)))
    k=m(c[1+(i%2)]); n=int(.2*SR); tt=np.arange(n)/SR; f=hz(k); y=sum(np.sin(2*np.pi*f*h*tt)/h**1.1 for h in range(1,9))*np.minimum(1,tt/.02)*np.exp(-tt/.085)*.032*gr*(1.25 if i%4==0 else .8); j=int(t*SR); strings[j:j+n,0]+=y*.8; strings[j:j+n,1]+=y*.6
    if i%16==0: P(t,c[0],.42*gr); S(t,bt*16,[m(c[0])+12],.4*gr,.8,1)
    if i%32==20: P(t,c[2],.36*gr); P(t+bt*2,m(c[2])-1,.3*gr)
    t+=bt; i+=1
theme(a('good')+.5,z('alot')-1.5,1.2,MIN,.4,left=.5,pat='one')
t=a('high')+.2; e=z('plans'); i=0                               # the high: brighter and faster, until it is too much
H=[('Eb3','G4','Bb4','Eb5'),('Ab3','C5','Eb5','Ab5'),('Bb3','D5','F5','Bb5'),('C4','Eb5','G5','C6')]
while t<e-.1:
    r=(t-a('high'))/(e-a('high')); bt=.2-.085*r; c=H[(i//12)%4]; k=[1,2,3,2,3,1][i%6]; P(t,m(c[k])+(12 if r>.75 and i%12>5 else 0),.3+.3*r)
    if i%12==0: P(t,m(c[0])-12,.5+.15*r); S(t,bt*12,[c[0],c[1],c[2]],.35+.5*r,.4,.6)
    t+=bt; i+=1
d=a('drop'); P(d+1.0,'C3',.62); P(d+1.0,'C2',.55); P(d+5.4,'G4',.34); P(d+8.6,'Eb4',.3); t=a('text')+1.5
for q,n in((0,'Ab2'),(2.4,'C4'),(4.6,'G4'),(7.2,'D4'),(9.6,'Eb4'),(11.5,'C3')):
    if t+q<z('text')-1: P(t+q,n,.34)
theme(a('chair')+1,z('seat')-1,1.22,MIN,.42,left=.5,pat='waltz')  # the empty chair
S(a('chair')+4,z('seat')-a('chair')-7,['C3','G3'],.35,3,3)
theme(a('memory')+.5,z('memory')+.5,.98,MAJ,.5,left=.5,pat='flow',st=.42)  # the memory, warm
t=a('gone')+.8; spice(t,1.2,[(0,'Eb3',.8),(0,'G4',1),(2,'Ab4',.8),(3,'G4',.8),(5,'C3',.7)],.42)
for q,n in((1.6,'C3'),(6.4,'G4'),(10.2,'Ab4'),(14.6,'G4'),(18.4,'Eb4'),(22.6,'D4'),(27,'C3')):     # the lowest night
    if a('rain')+q<a('ring')-.5: P(a('rain')+q,n,.33)
S(a('floor')+2,z('giveup')-a('floor')-4,['C2','C3'],.32,4,3)
S(a('ring')+4,z('ring')-a('ring')-4,['G3','D4'],.28,4,2)
S(a('call1')+.5,z('call3')-a('call1')-1,['Ab2','Eb3','C4'],.3,3,3); S(a('call4')+.5,z('call4')-a('call4')-1,['F2','C3','Ab3'],.3,2.5,2.5); S(a('call5')+.3,z('call5')-a('call5'),['Bb2','F3','D4'],.36,2,2)
for q,n in((a('call2')+1,'G4'),(a('call3')+.6,'Eb4'),(a('call4')+1.4,'F4'),(a('call4')+7.5,'Eb4'),(a('call5')+.6,'G4')): P(q,n,.32)
t=a('run')+.3; i=0; e=z('run')-1.2                              # she runs: the same melody, moving
while t<e-.3:
    c=[MAJ[1],MAJ[2],MAJ[0],MAJ[3]][(i//12)%4]; P(t,[m(c[0]),m(c[1]),m(c[2]),m(c[1])+12,m(c[2]),m(c[1])][i%6],.42 if i%6==0 else .3); 
    if i%12==0: S(t,.25*12,[m(c[0])+12,m(c[1])+12,m(c[2])+12],.5,.9,1.2)
    if i%12 in(0,8): P(t,m({0:'G4',8:'Ab4'}[i%12])+12,.45)
    t+=.25; i+=1
# then no music at all: the door, her steps, the rain, her words
t=a('lean')+1.2; spice(t,1,[(0,'G4',.8),(2.8,'Eb4',.85),(5.4,'G4',.9),(5.4,'Eb3',.7),(8,'Ab4',.9),(8,'Ab2',.7)],.42)
theme(a('call988')+.4,z('call988')-.8,1.05,MAJ,.42,left=.5,pat='waltz',st=.3)
theme(a('clinic')+.4,z('fridge')-1,.92,MAJ,.48,left=.52,pat='waltz',st=.26)
theme(a('mic')+.6,z('message')-1,.96,MAJ,.5,mel=.95,left=.5,pat='flow',st=.4)
S(a('listen')+1,z('message')-a('listen')-3,['Bb4','G4'],.3,4,3)
theme(a('dishes')+.4,z('still')-1,.84,MAJ,.5,left=.55,pat='waltz',up=12,st=.3)
t=a('sleep')+.6; t=theme(t,a('end')+9,1.2,MAJ,.38,left=.5,pat='flow',st=.26)
for i,n in enumerate(['Eb2','Bb2','G3','Bb3','Eb4','G4','Eb5']): P(min(t,LEN-6)+i*.16,n,.36)
# ── sounds
def add(t,y,g=1,pan=0):
    i=int(t*SR); y=np.asarray(y)
    if i<0: y=y[-i:]; i=0
    j=min(len(fx),i+len(y)); fx[i:j,0]+=y[:j-i]*g*(1-max(0,pan)); fx[i:j,1]+=y[:j-i]*g*(1+min(0,pan))
bp=lambda y,a,b,o=2:sosfilt(butter(o,[a,b],'band',fs=SR,output='sos'),y)
def bed(t0,t1,y0,g,fi=1.2,fo=1.2):                                # a stretch of background sound with soft ends, two different ears
    n=int((t1-t0)*SR); tt=np.arange(n)/SR; e=np.minimum(1,tt/fi)*np.minimum(1,(t1-t0-tt)/fo); i=int(t0*SR); n=min(n,len(fx)-i)
    for c in(0,1): fx[i:i+n,c]+=(y0(n)*e[:n]*g)
hiss=lambda n:bp(rng.normal(size=n),900,5200)*(1+.25*np.sin(np.arange(n)/SR*.9))
rain=lambda n:bp(rng.normal(size=n),500,7500)*.7+bp(rng.normal(size=n),120,500)*.5+sosfilt(butter(2,1800,'high',fs=SR,output='sos'),rng.normal(size=n)*(rng.random(n)<.0009)*14)
def static(i,j,g): bed(a(i),z(j),hiss,g,2.5,2)
static('ceiling','eyes',.011); static('street','whisper',.007); static('drop','text',.008); static('floor','giveup',.02); static('ring','ring',.012); static('call2','call2',.007); static('call4','call4',.007)
bed(a('rain'),z('giveup')+.1,rain,.03,2,.3); bed(a('ring'),z('ring'),rain,.022,.3,.3)
for c in('call2','call4'): bed(a(c),z(c),rain,.02,.3,.3)
bed(a('run'),z('run'),rain,.045,.4,.6); bed(a('open')-.4,z('call988'),rain,.026,.8,4)
def tick(t,g=.05,f=2100): n=int(.05*SR); q=np.arange(n)/SR; add(t,(np.sin(2*np.pi*f*q)+.6*rng.normal(size=n))*np.exp(-q/.006),g)
q=a('clock')+.4; i=0
while q<z('bed'): tick(q,.022,[2100,1700][i%2]); q+=1; i+=1
q=a('clocks')
while q<z('clocks')-.3: tick(q,.03+rng.random()*.03,rng.uniform(1300,3000)); q+=rng.uniform(.07,.2)
def thump(t,f=58,g=.3,d=.12): n=int(.45*SR); q=np.arange(n)/SR; add(t,np.sin(2*np.pi*(f*q+18*(1-np.exp(-q/.03))*.05))*np.exp(-q/d)*np.minimum(1,q/.004),g)
q=a('bus')+1
while q<z('whisper')-.4: thump(q,56,.17); thump(q+.21,50,.11); q+=.62+.12*np.sin(q)
for d0 in(1.3,1.3+2.1): thump(a('drop')+d0-.3,44,.12,.3)
bed(a('street'),z('clocks'),lambda n:bp(rng.normal(size=n),45,170)*(1+.3*np.sin(np.arange(n)/SR*9)),.045,1.4,1.4)
def drip(t,g=.06): n=int(.14*SR); q=np.arange(n)/SR; add(t,np.sin(2*np.pi*(700*q+2600*q*q))*np.exp(-q/.03),g)
q=a('sink')+.5
while q<z('sink')-.4: drip(q); q+=1/.45
q=a('mirror')+.3                                                  # brushing
while q<z('mirror')-.5:
    if (q-a('mirror'))%4<2.7: n=int(.13*SR); add(q,bp(rng.normal(size=n),2200,6000)*np.hanning(n),.018)
    q+=.35
def buzz(t): n=int(1.05*SR); q=np.arange(n)/SR; add(t,(np.sin(2*np.pi*155*q)+.5*np.sin(2*np.pi*310*q)+.3*np.sign(np.sin(2*np.pi*77*q)))*np.minimum(1,np.minimum(q/.03,(1.05-q)/.05)),.045)
q=a('ring')
while q<a('ring')+10.6: buzz(q); q+=2.2
def pop(t,f=880,g=.05): n=int(.25*SR); q=np.arange(n)/SR; add(t,(np.sin(2*np.pi*f*q)+.4*np.sin(2*np.pi*f*1.5*q))*np.exp(-q/.07)*np.minimum(1,q/.004),g)
for i in range(3): pop(a('text')+.2+i*.9,740,.035)
pop(a('message')+1.2,880,.05); pop(a('message')+4.6,660,.04)
def step(t,g=.12): thump(t,82,g,.04); n=int(.09*SR); add(t,bp(rng.normal(size=n),300,2600)*np.exp(-np.arange(n)/SR/.018),g*.5)
q=a('run')+.2
while q<z('run')-1.3: step(q,.11); q+=np.pi/7.2
def door(t): 
    n=int(1.3*SR); q=np.arange(n)/SR; add(t,bp(np.sin(2*np.pi*np.cumsum(190+60*np.sin(q*5)+20*rng.normal(size=n))/SR),150,900)*np.hanning(n),.05); thump(t-.1,120,.14,.05)
door(a('open')+1); door(a('door')+1)
for i in range(4): step(a('open')+4+i*.75,.09)
n=int(.9*SR); add(a('sit')+.3,bp(rng.normal(size=n),300,2200)*np.hanning(n),.03)            # coat, sitting down
for i in range(2): pop(a('call988')+.6+i*1.1,440,.03)
bed(a('dishes'),z('louder'),lambda n:bp(rng.normal(size=n),700,4200)*(1+.4*np.sin(np.arange(n)/SR*3.1)),.008,1,1.5)
def clink(t,g=.03): n=int(.3*SR); q=np.arange(n)/SR; f=rng.uniform(2300,3400); add(t,sum(np.sin(2*np.pi*f*r*q)*w for r,w in((1,1),(1.52,.6),(2.3,.35)))*np.exp(-q/.06),g)
for q in(1.1,4.3,6.6,9.2,12.5): clink(a('dishes')+q)
def bird(t,g=.02):
    for k in range(3): n=int(.12*SR); q=np.arange(n)/SR; add(t+k*.17,np.sin(2*np.pi*(3200*q+rng.uniform(1500,4000)*q*q))*np.hanning(n),g,rng.uniform(-.6,.6))
for s0,k in(('edge',2),('clinic',2),('waiting',1),('still',2),('memory',3)):
    for i in range(k): bird(a(s0)+1.5+i*3.3,.012)
# ── the room, then the mix: the music steps back for every line
ir=rng.normal(size=(int(2.6*SR),2))*np.exp(-np.arange(int(2.6*SR))/SR/.62)[:,None]; ir=np.stack([bp(ir[:,c],180,4200) for c in(0,1)],1); ir/=np.sqrt((ir**2).sum(0))
wet=lambda x:np.stack([fftconvolve(x[:,c],ir[:,c])[:len(x)] for c in(0,1)],1)
strings=np.stack([sosfilt(butter(1,2600,'low',fs=SR,output='sos'),strings[:,c]) for c in(0,1)],1)
music=piano+.30*wet(piano)+strings*.9+.4*wet(strings)
V=np.load('voice.npz'); vo=np.zeros(len(piano)); duck=np.ones(len(piano))
for s in st['SHOTS']:
    for l in s['L']:
        v=V[l['key']]; i=int(l['t']*SR); g={'c':1.0,'W':.9}.get(l['who'],1.0); phone=l['who']=='M' and s['id'].startswith('call')
        vo[i:i+len(v)]+=v*g; duck[max(0,i-int(.35*SR)):i+len(v)+int(.3*SR)]=.17 if s['id'] in('high','plans','cat','louder','floor','sit') else .3
k=int(.35*SR); c=np.cumsum(np.r_[np.zeros(k),duck,np.ones(k)]); duck=((c[k:]-c[:-k])/k)[:len(duck)]
music=music*duck[:,None]; r=np.sqrt((music[:N]**2).mean()); music*=.05/r
vr=np.stack([vo,vo],1); vr=vr*.92+.07*wet(vr)
mix=(music+fx*(.45+.55*duck[:,None])+vr*1.12)[:N]; mix*=1.45; mix=np.tanh(mix*.95)/.95; f=int(2.5*SR); mix[-f:]*=np.linspace(1,0,f)[:,None]**1.5
print('peak',np.abs(mix).max().round(2)); mix*=min(1,.93/np.abs(mix).max()); wavfile.write('audio.wav',SR,(mix*32767).astype(np.int16))
rest=((music+fx)[:N]*1.45)
for s in st['SHOTS']:
    x=mix[int(s['a']*SR):int(s['b']*SR)]; o=''
    for l in s['L']:
        i=int(l['t']*SR); n=int(l['dur']*SR); o+=' %+.0fdB'%(10*np.log10(((vr[i:i+n]*1.62)**2).mean()/((rest[i:i+n]**2).mean()+1e-9)))
    print(s['id'],round(20*np.log10(np.sqrt((x**2).mean())+1e-9)),o,end=' | ')
