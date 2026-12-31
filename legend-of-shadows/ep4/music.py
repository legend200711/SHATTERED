"""Music, sounds and the mix, all composed here: soft piano, a few strings, and the beat of his song. python music.py -> audio.wav (the notes and sounds of this episode are in m4.py)
The people come first: many scenes have only the sound of the room."""
import os,json,subprocess,numpy as np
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
BAR=st['BAR']; beat=BAR/4; drums=np.zeros_like(piano)
def dr(t,y,g):
    i=int(t*SR); j=min(len(drums),i+len(y)); drums[i:j]+=(y[:j-i]*g)[:,None]
_q=np.arange(int(.32*SR))/SR; KICK=np.sin(2*np.pi*(50*_q+9*(1-np.exp(-_q/.03))))*np.exp(-_q/.11); _h=np.arange(int(.05*SR))/SR; HAT=sosfilt(butter(2,6500,'high',fs=SR,output='sos'),rng.normal(size=len(_h)))*np.exp(-_h/.011)
_s=np.arange(int(.2*SR))/SR; SNAP=sosfilt(butter(2,[900,4200],'band',fs=SR,output='sos'),rng.normal(size=len(_s)))*np.exp(-_s/.045)
SONG=[('C3','G3','Eb4','G4'),('Ab2','Eb3','C4','G4'),('Eb3','Bb3','G4','D4'),('Bb2','F3','D4','F4')]
def song(t0,bars,full=1,v=.42,drum=1,hook=1):                   # his song, always the same four chords
    for b in range(bars):
        t=t0+b*BAR; c=SONG[b%4]
        for i,k in enumerate([0,1,2,3,2,1,2,3]): P(t+i*beat/2,c[k],v*(1 if i==0 else .72))
        if hook:
            for q,n in [((0,'G5'),(1.5,'Eb5'),(2.5,'F5')),((0,'G5'),(1.5,'C5'),(2.5,'D5')),((0,'Eb5'),(1.5,'D5'),(2.5,'Bb4')),((0,'D5'),(1.5,'Eb5'),(2.5,'F5'))][b%4]: P(t+q*beat,n,v*.62)
        if drum:
            for q in(0,1.75,2): dr(t+q*beat,KICK,.17*drum)
            for q in(1,3): dr(t+q*beat,SNAP,.075*drum)
            for q in range(8): dr(t+q*beat/2,HAT,(.022 if q%2 else .034)*drum)
        S(t,BAR,[c[0],c[1]],.28*full,.8,1.2)
def plink(t,ns,b=.17,v=.4):                                     # a small musical wink after a joke
    for i,n in enumerate(ns): P(t+i*b,n,v*(1 if i else .85))


def Z(t,n,v=.5):                                                # a plucked string, for the clumsy moments
    if t<0 or t>=LEN: return
    k=m(n) if isinstance(n,str) else n; f=hz(k); d=.9; q=np.arange(int(d*SR))/SR; y=sum(np.sin(2*np.pi*f*h*q+h)/h**1.15*np.exp(-q*(5.5+h*2.6)) for h in range(1,11) if f*h<7000)*np.minimum(1,q/.003)
    i=int(t*SR); j=min(len(piano),i+len(y)); pan=np.clip((k-60)/50,-.5,.5); piano[i:j,0]+=y[:j-i]*v*.26*(.75-pan*.5); piano[i:j,1]+=y[:j-i]*v*.26*(.75+pan*.5)
def titlecue():
    t=a('title')+.4; spice(t,1.15,[(0,'C3',.8),(0,'G4',1),(0,'Eb4',.6),(1.5,'Ab4',.9),(2.5,'G4',.9),(4,'Ab2',.7),(4,'C5',1),(4,'Eb4',.6),(5.5,'Bb4',.9),(6.6,'Eb3',.8),(6.6,'G4',.9),(6.6,'Bb4',.9)],.52); S(t+.3,8,['C3','G3','Eb4'],.5,2,2.2); bed(a('title'),z('title'),rain,.012,.8,.8)
def cardcue(): S(a('card')+.8,5,['C3','G3'],.3,2.5,2.5); P(a('card')+1,'Eb4',.3); P(a('card')+4,'G4',.28)
def finale(i,beat=.95,v=.44,off=.4,at=None):                            # from shot i to the very end: the melody, with strings, and one last chord
    t=theme(a(i)+off if at is None else at,z('end')-4.6,beat,MAJ,v,left=.55,pat='flow',st=.4)
    for q,n in enumerate(['Eb2','Bb2','G3','Bb3','Eb4','G4','Eb5']): P(min(t,LEN-4.6)+q*.16,n,.38)
def after(i,n=0): l=L(i,n); return l['t']+l['dur']
# ── sounds
def add(t,y,g=1,pan=0):
    i=int(t*SR); y=np.asarray(y)
    if i<0: y=y[-i:]; i=0
    j=min(len(fx),i+len(y)); fx[i:j,0]+=y[:j-i]*g*(1-max(0,pan)); fx[i:j,1]+=y[:j-i]*g*(1+min(0,pan))
bp=lambda y,a,b,o=2:sosfilt(butter(o,[a,b],'band',fs=SR,output='sos'),y)
def bed(t0,t1,y0,g,fi=1.2,fo=1.2):
    n=int((t1-t0)*SR); tt=np.arange(n)/SR; e=np.clip(tt/fi,0,1)*np.clip((t1-t0-tt)/fo,0,1); i=int(t0*SR); n=min(n,len(fx)-i)
    for c in(0,1): fx[i:i+n,c]+=(y0(n)*e[:n]*g)
rain=lambda n:bp(rng.normal(size=n),500,7500)*.7+bp(rng.normal(size=n),120,500)*.5+sosfilt(butter(2,1800,'high',fs=SR,output='sos'),rng.normal(size=n)*(rng.random(n)<.0009)*14)
def rumble(t,g=.12,d=3.2): n=int(d*SR); q=np.arange(n)/SR; add(t,bp(rng.normal(size=n),32,150)*np.minimum(1,q/.35)*np.exp(-q/(d*.33))*(1+.5*np.sin(q*7+np.sin(q*3))),g*2.6)
def thump(t,f=58,g=.3,d=.12): n=int(.45*SR); q=np.arange(n)/SR; add(t,np.sin(2*np.pi*(f*q+18*(1-np.exp(-q/.03))*.05))*np.exp(-q/d)*np.minimum(1,q/.004),g)
def tick(t,g=.05,f=2100): n=int(.05*SR); q=np.arange(n)/SR; add(t,(np.sin(2*np.pi*f*q)+.6*rng.normal(size=n))*np.exp(-q/.006),g)
def knock(t): 
    for i in range(4): thump(t+i*.19,150,.2,.035); tick(t+i*.19,.03,700)
def pop(t,f=880,g=.05): n=int(.25*SR); q=np.arange(n)/SR; add(t,(np.sin(2*np.pi*f*q)+.4*np.sin(2*np.pi*f*1.5*q))*np.exp(-q/.07)*np.minimum(1,q/.004),g)
def step(t,g=.12): thump(t,82,g,.04); n=int(.09*SR); add(t,bp(rng.normal(size=n),300,2600)*np.exp(-np.arange(n)/SR/.018),g*.5)
def door(t,g=1): thump(t,105,.26*g,.07); n=int(.2*SR); add(t,bp(rng.normal(size=n),200,1800)*np.exp(-np.arange(n)/SR/.03),.13*g); tick(t+.09,.05*g,900)
def buzz(t,g=.045,d=1.05): n=int(d*SR); q=np.arange(n)/SR; add(t,(np.sin(2*np.pi*155*q)+.5*np.sin(2*np.pi*310*q)+.3*np.sign(np.sin(2*np.pi*77*q)))*np.minimum(1,np.minimum(q/.03,(d-q)/.05)),g)
def cloth(t,g=.03): n=int(.9*SR); add(t,bp(rng.normal(size=n),300,2200)*np.hanning(n),g)
def clink(t,g=.03): n=int(.3*SR); q=np.arange(n)/SR; f=rng.uniform(2300,3400); add(t,sum(np.sin(2*np.pi*f*r*q)*w for r,w in((1,1),(1.52,.6),(2.3,.35)))*np.exp(-q/.06),g)
def bird(t,g=.012):
    for k in range(3): n=int(.12*SR); q=np.arange(n)/SR; add(t+k*.17,np.sin(2*np.pi*(3200*q+rng.uniform(1500,4000)*q*q))*np.hanning(n),g,rng.uniform(-.6,.6))
def chuckle(t,f,n0,g):                                           # soft laughter for the call and the floor
    for i in range(n0): n=int(.11*SR); q=np.arange(n)/SR; ff=f*(1+.12*np.sin(i*2))*(1-.03*i); s=sum(np.sin(2*np.pi*ff*h*q)/h for h in range(1,9)); add(t+i*.155+rng.normal()*.01,(bp(s,350,2600)+.35*bp(rng.normal(size=n),800,3500))*np.hanning(n),g*(1-.07*i),rng.uniform(-.5,.5))

room=lambda n:bp(rng.normal(size=n),70,420)
hum60=lambda n:np.sin(2*np.pi*60*np.arange(n)/SR)*.5+np.sin(2*np.pi*120*np.arange(n)/SR)*.3+.12*bp(rng.normal(size=n),200,900)
def rooms(*p):
    for i,j in p: bed(a(i),z(j),room,.0055,.6,.6)
def noise(t,d,lo,hi,g): n=int(d*SR); add(t,bp(rng.normal(size=n),lo,hi)*np.hanning(n),g)
def breath(t,g=.012): noise(t,.85,500,2600,g)
def typing(t,n,every=.12,g=.018):
    for i in range(n): tick(t+i*every+rng.normal()*.012,g,rng.uniform(1500,2200))
def clocktick(t0,t1,g=.01):
    q=t0
    while q<t1: tick(q,g,1500); q+=1
def tv(t0,t1,g):                                                # the mop's own silly tune, small and tinny
    mel=['C5','E5','G5','E5','A5','G5','E5','C5','D5','F5','A5','F5','G5','E5','C5','G4']; t=t0; i=0; b=.21
    while t<t1-.2:
        n=int(.2*SR); q=np.arange(n)/SR; f=hz(m(mel[i%16])); y=np.sign(np.sin(2*np.pi*f*q))*.5+np.sin(2*np.pi*f*q); y=bp(y,500,3200)*np.exp(-q/.09)*np.minimum(1,q/.005); add(t,y,g)
        if i%2==0: add(t,bp(np.sin(2*np.pi*hz(m('C3' if i%8<4 else 'G3'))*q),180,900)*np.exp(-q/.07),g*1.2)
        t+=b; i+=1
through=lambda v,f=1500,g=1.4:sosfilt(butter(2,f,'low',fs=SR,output='sos'),v)*g            # through a door
onphone=lambda v:sosfilt(butter(1,[220,5200],'band',fs=SR,output='sos'),v)*1.1
voicefx=lambda s,l,v:v                                          # an episode may change this
exec(open('m4.py').read())
# ── the room, then the mix: the music steps back for every line
ir=rng.normal(size=(int(2.6*SR),2))*np.exp(-np.arange(int(2.6*SR))/SR/.62)[:,None]; ir=np.stack([bp(ir[:,c],180,4200) for c in(0,1)],1); ir/=np.sqrt((ir**2).sum(0))
wet=lambda x:np.stack([fftconvolve(x[:,c],ir[:,c])[:len(x)] for c in(0,1)],1)
strings=np.stack([sosfilt(butter(1,2600,'low',fs=SR,output='sos'),strings[:,c]) for c in(0,1)],1)
music=drums*2.2+piano+.30*wet(piano)+strings*.9+.4*wet(strings)
V=np.load('voice.npz'); vo=np.zeros(len(piano)); duck=np.ones(len(piano))
for s in st['SHOTS']:
    for l in s['L']:
        i=int(l['t']*SR); v=voicefx(s,l,np.array(V[l['key']],float))
        vo[i:i+len(v)]+=v; duck[max(0,i-int(.3*SR)):i+len(v)+int(.25*SR)]=.42 if l['who']=='S' else .3
k=int(.35*SR); c=np.cumsum(np.r_[np.zeros(k),duck,np.ones(k)]); duck=((c[k:]-c[:-k])/k)[:len(duck)]
music=music*duck[:,None]; r=np.sqrt((music[:N]**2).mean()); music*=.042/r
vr=np.stack([vo,vo],1); vr=vr*.92+.07*wet(vr)
mix=(music+fx*(.45+.55*duck[:,None])+vr*1.12)[:N]; mix*=1.45; mix=np.tanh(mix*.95)/.95; f=int(2.5*SR); mix[-f:]*=np.linspace(1,0,f)[:,None]**1.5
print('peak',np.abs(mix).max().round(2)); mix*=min(1,.93/np.abs(mix).max()); wavfile.write('audio.wav',SR,(mix*32767).astype(np.int16))
rest=((music+fx)[:N]*1.45)
for s in st['SHOTS']:
    x=mix[int(s['a']*SR):int(s['b']*SR)]; o=''
    for l in s['L']:
        i=int(l['t']*SR); n=int(l['dur']*SR); o+=' %+.0fdB'%(10*np.log10(((vr[i:i+n]*1.62)**2).mean()/((rest[i:i+n]**2).mean()+1e-9)))
    print(s['id'],round(20*np.log10(np.sqrt((x**2).mean())+1e-9)),o,end=' | ')
