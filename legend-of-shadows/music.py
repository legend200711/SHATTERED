"""Music, sounds and the mix, all composed here: soft piano, a few strings, and the beat of his song. python music.py -> audio.wav
The people come first: many scenes have only the sound of the room."""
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
a=lambda i:SH[i]['a']; z=lambda i:SH[i]['b']; L=lambda i,n=0:SH[i]['L'][n]
def plink(t,ns,b=.17,v=.4):                                     # a small musical wink after a joke
    for i,n in enumerate(ns): P(t+i*b,n,v*(1 if i else .85))
S(a('card')+.8,5,['Eb3','Bb3'],.3,2.5,2.5); P(a('card')+1,'G4',.3); P(a('card')+4,'Bb4',.28)
for q,n in((1.6,'C3'),(3.6,'G4'),(6,'Ab4'),(8,'G4')): P(a('steam')+q,n,.34)
S(a('steam')+1,6,['C3','G3'],.3,2.5,2)
plink(z('songs')-.35,['G4','Bb4']); plink(z('building')-.7,['Eb4','G4','Bb4','Eb5'],.13)
for q,n in((2.4,'G4'),(4.6,'Ab4'),(7,'G4'),(9.6,'Eb4'),(12,'C3')):
    if a('getup')+q<z('getup')-.5: P(a('getup')+q,n,.33)
t=a('title')+.4; spice(t,1.15,[(0,'C3',.8),(0,'G4',1),(0,'Eb4',.6),(1.5,'Ab4',.9),(2.5,'G4',.9),(4,'Ab2',.7),(4,'C5',1),(4,'Eb4',.6),(5.5,'Bb4',.9),(6.6,'Eb3',.8),(6.6,'G4',.9),(6.6,'Bb4',.9),(6.6,'Eb5',.8)],.55); S(t+.3,8.4,['C3','G3','Eb4'],.55,2,2.2)
theme(a('keys')+.3,a('keys')+4.6,.62,MAJ,.42,left=.6,pat='waltz',up=12)      # breakfast, light on its feet
plink(z('sleepw')-.55,['Bb4','G4'],.2,.34); plink(z('talented')-1.2,['Eb4','G4','C5'],.15,.36)
S(a('okay')+2.6,3.6,['C3','Db3'],.34,2,1.6); P(z('okay')-2.2,'C3',.3)
for q,n in((1.2,'G4'),(3.2,'Ab4'),(5,'G4')): P(a('thumb')+q,n,.33)
t=a('join')+.2; [P(t+i*.31,n,.36) for i,n in enumerate(['Eb4','Bb4','G4','Bb4','C5','Bb4','G4','Eb5'])]
t=a('crack')-.1; [P(t+i*.27,n,.42) for i,n in enumerate(['Ab3','Eb4','C5','Eb5','Bb3','F4','D5','F5','Eb3','Bb4','G4','Eb5'])]
S(a('rough')+.2,z('thanks')-a('rough')-.5,['Ab3','Eb4','C5'],.26,2.5,2); [P(a('sitw')+q,n,.28) for q,n in((.6,'C4'),(2.6,'Eb4'),(4.6,'Bb3'))]; P(z('thanks')-1.4,'G4',.34)
S(a('always')+.1,2,['C4','Db4'],.22,.9,.8)
t=a('love')+3.6; [P(t+i*.3,n,.32) for i,n in enumerate(['G4','Bb4','Eb5'])]
for q,n in((3.4,'G4'),(5.6,'Eb4'),(8.2,'C3')): P(a('black')+q,n,.34)
n1=int(np.floor((z('site')-a('zone'))/BAR)); song(a('zone'),n1,1,.44)         # it is going well
pb=a('play')+.9; song(pb,1,.8,.36); [P(pb+BAR+i*beat/2,n,.3) for i,n in enumerate(['Ab2','Eb3','C4'])]      # he plays it back, and stops it
S(a('play')+5.6,4.5,['C3','G3'],.3,2,2); P(a('trash')+3.4,'Ab4',.3); P(a('trash')+3.45,'G4',.26)
theme(a('clouds')+.6,z('clouds')-1,1.25,MIN,.4,left=.5,pat='one'); S(a('clouds')+3,8,['C2','C3','G3'],.5,3.5,3)
for q,n in((1,'Eb4'),(3.4,'D4')): P(a('alone')+q,n,.32)
for q,n in((2,'G4'),(4.2,'Ab4'),(6.4,'G4'),(9.4,'Eb4'),(12,'D4')): P(a('type')+q,n,.33)
S(a('type')+1,10,['C3','G3'],.24,3,3)
t=L('ray2',1)['t']+L('ray2',1)['dur']+.8
for q,n in((0,'Eb4'),(1.7,'G4'),(3.4,'Bb4')): P(t+q,n,.34)
t=a('should')+4; S(t-1,z('covers')-t-1,['C2','C3','Ab3','Eb4'],.36,4,2.5); theme(a('covers')+.4,z('covers')-1.6,1.3,MIN,.5,left=.6,pat='one')
# the kitchen floor: nearly no music, the words stand alone. The piano comes back when he has said it
P(a('laughcry')+3.6,'G4',.27); P(a('laughcry')+6.2,'Eb4',.26)
t=L('notokay')['t']+L('notokay')['dur']+.7; P(t,'G4',.3); P(t+1.5,'Eb4',.26)
S(a('close')+1,z('close')-a('close')-1,['Ab2','Eb3'],.24,2.5,2); S(a('wake')+.5,z('both')-a('wake')-1.5,['Ab2','Eb3','C4'],.28,3,3)
for q,n in((.4,'Eb4'),(4,'F4')): P(a('wake')+q,n,.28)
P(a('both')+.4,'Bb3',.28); P(a('both')+3,'G4',.28)
t=L('bro2')['t']+L('bro2')['dur']+.3; [P(t+i*1.0,n,.36) for i,n in enumerate(['G4','Ab4','G4'])]; P(t+2,'Eb3',.32); S(t,z('eat')-t-2.5,['Eb3','Bb3','G4'],.36,2,2.5)
t=L('eat',2)['t']+L('eat',2)['dur']+.1; plink(t,['Eb4','G4','Bb4','Eb5'],.19,.4)
P(a('night')+1,'C3',.34); P(a('night')+2.6,'G4',.36); P(a('night')+4.6,'Eb4',.34); S(a('night')+1,6,['C3','G3'],.3,2.5,1.5)
bars=int(round((z('rec')-a('rec'))/BAR)); song(a('rec'),bars,1.2,.42,.9,hook=0); song(a('rec2'),3,1.4,.44,.95,hook=0)
for b in(0,1): P(a('rec')+b*BAR,'G4',.42); P(a('rec')+b*BAR+1.5*beat,'Ab4' if b else 'Eb4',.36); P(a('rec')+b*BAR+2.5*beat,'G4' if b else 'F4',.36)
t=a('rec2')+3*BAR; [P(t+i*.24,n,.4) for i,n in enumerate(['Ab2','Eb3','C4','G4'])]
S(a('share')+2.6,4,['Ab2','Eb3','C4'],.3,2,2); t=a('share')+8.4*1.0; plink(t,['Eb4','Bb4','G5'],.2,.36)
theme(a('msg')+2.6,z('msg')-.8,1.0,MAJ,.44,left=.5,pat='flow',st=.42)
theme(a('again')+.5,z('again')-.6,.95,MAJ,.4,left=.5,pat='waltz',up=12)
plink(z('hot')-.9,['Eb4','G4','Bb4'],.14,.36)
P(a('rings')+7,'G4',.3); P(a('rings')+9.4,'Ab4',.28)
t=L('answer')['t']+L('answer')['dur']; P(t+1.4,'G4',.3); P(t+3.6,'Eb4',.28)
t=theme(a('end')+.5,z('end')-5,.95,MAJ,.44,left=.55,pat='flow',st=.4)
for i,n in enumerate(['Eb2','Bb2','G3','Bb3','Eb4','G4','Eb5']): P(min(t,LEN-5)+i*.16,n,.38)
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
shower=lambda n:bp(rng.normal(size=n),700,6500)
bed(0+a('steam'),a('steam')+3.2,shower,.03,.8,.5)                  # the shower goes off, he wipes the mirror
n=int(1.6*SR); q=np.arange(n)/SR; add(a('steam')+3.6,bp(rng.normal(size=n),1500,3400)*np.hanning(n)*(1+.6*np.sin(q*11)),.02)
knock(a('pound')+.1); knock(a('pound')+.95); knock(a('hot')-.75)
for q0 in(a('getup')+1.5,a('getup')+5,a('getup')+9.5): tick(q0,.02,1100)    # a slow drip
room=lambda n:bp(rng.normal(size=n),70,420)
for i,j in(('keys','thumb'),('slam','eat'),('zone','delete'),('night','msg'),('again','answer')): bed(a(i),z(j),room,.006,1,1)
for i in range(9): clink(a('keys')+.5+i*.29,.016)
for i in range(4): clink(a('keys')+3.5+i*.09,.024)
clink(a('sleepw')+.1,.02)
rumble(a('okay')+3.4,.1); rumble(a('thumb')+3.2,.05)
q=a('words')+7
for i in range(4): step(a('words')+6+i*.42,.07)
door(z('words')-.5,.7)
for i in range(3): pop(a('join')+.3+i*.35,[523,659,784][i],.03)
pop(a('black')+.75,330,.05)
q=a('zone')
while q<z('zone')-.3: tick(q,.025,420); tick(q+beat*.75,.017,520); q+=beat
q=a('site')+1.5
while q<a('site')+4.6: tick(q,.018,rng.uniform(1500,2600)); q+=rng.uniform(.09,.17)
tick(a('play')+.7,.05,1500); tick(pb+BAR+1.45*beat,.06,1200); tick(a('delete')+3.3,.06,1300); n=int(.8*SR); q=np.arange(n)/SR; add(a('delete')+3.7,np.sin(2*np.pi*(420*q-190*q*q))*np.exp(-q/.3)*np.minimum(1,q/.01),.05)
rumble(a('clouds')+1.5,.11,4); rumble(a('clouds')+7,.14,4)
bed(a('clouds')+5,a('slam')+.3,rain,.021,4,.6); bed(a('slam'),z('eat'),rain,.0085,.5,5)
rumble(a('type')+5,.07,4); rumble(a('should')+3.4,.08,4); rumble(a('covers')+4.5,.09,5)
buzz(a('alone')+.6,.04,.5); buzz(a('alone')+3,.04,.5); buzz(a('bro')+.2,.04,.5)
q=a('type')+1.4
for i in range(13): tick(q+i*.3,.022,1900)
for i in range(13): tick(a('type')+8.4+i*.13,.018,1500)
pop(z('type')-3.1,620,.035); tick(a('ray')+1.2,.04,1700); tick(L('ray')['t']-.4,.045,1500)
door(a('slam')+.5,1.3); 
for i in range(4): step(a('slam')+1.1+i*.55,.09)
cloth(a('slam')+4.2,.04); thump(a('slam')+3.2,75,.2,.06)
for i in range(4): step(a('hey')-1.5+i*.42,.07)
cloth(a('laughcry')+4.7,.035)
cloth(a('night')+.5,.014); tick(a('rec')-.5,.04,1300)
tick(a('share')+3,.02,1500); tick(a('share')+8.3,.06,1500); buzz(a('msg')+.7,.04,.5); pop(a('msg')+1.5,880,.045); pop(a('msg')+7.4,1046,.03)
def bird(t,g=.012):
    for k in range(3): n=int(.12*SR); q=np.arange(n)/SR; add(t+k*.17,np.sin(2*np.pi*(3200*q+rng.uniform(1500,4000)*q*q))*np.hanning(n),g,rng.uniform(-.6,.6))
for q in(1,4.4): bird(a('again')+q); bird(a('keys')+q)
q=a('rings')
while q<z('rings')-.9: buzz(q); q+=2.2
tick(a('answer')+.5,.05,1200)
def chuckle(t,f,n0,g):                                           # soft laughter for the call and the floor
    for i in range(n0): n=int(.11*SR); q=np.arange(n)/SR; ff=f*(1+.12*np.sin(i*2))*(1-.03*i); s=sum(np.sin(2*np.pi*ff*h*q)/h for h in range(1,9)); add(t+i*.155+rng.normal()*.01,(bp(s,350,2600)+.35*bp(rng.normal(size=n),800,3500))*np.hanning(n),g*(1-.07*i),rng.uniform(-.5,.5))
for t0,f,n0 in((0,150,9),(.2,245,10),(.45,180,8),(.7,260,8),(1.3,140,7)): chuckle(a('crack')-.1+t0,f,n0,.028)
chuckle(a('getup')+.1,135,7,.035); chuckle(a('laughcry')+.4,230,8,.035); t=L('eat',2)['t']+L('eat',2)['dur']+.3; chuckle(t,235,8,.032); chuckle(t+.25,138,7,.032)
# ── the room, then the mix: the music steps back for every line
ir=rng.normal(size=(int(2.6*SR),2))*np.exp(-np.arange(int(2.6*SR))/SR/.62)[:,None]; ir=np.stack([bp(ir[:,c],180,4200) for c in(0,1)],1); ir/=np.sqrt((ir**2).sum(0))
wet=lambda x:np.stack([fftconvolve(x[:,c],ir[:,c])[:len(x)] for c in(0,1)],1)
strings=np.stack([sosfilt(butter(1,2600,'low',fs=SR,output='sos'),strings[:,c]) for c in(0,1)],1)
music=drums*2.2+piano+.30*wet(piano)+strings*.9+.4*wet(strings)
V=np.load('voice.npz'); vo=np.zeros(len(piano)); duck=np.ones(len(piano))
for s in st['SHOTS']:
    for l in s['L']:
        v=np.array(V[l['key']],float); i=int(l['t']*SR); far=l['who']=='M' and s['id'] in('pound','songs','building','hot') and 0; line=l['who']=='R' or s['mood']=='storm' and l['who'] in 'DK' or s['id']=='answer' and l['who']=='D'
        if line: v=np.tanh(sosfilt(butter(2,[320,3300],'band',fs=SR,output='sos'),v)*2.2)*.62        # through a phone
        elif s['mood']=='family' and l['who']!='C': v=sosfilt(butter(1,[160,6500],'band',fs=SR,output='sos'),v)*1.05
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
