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
def plink(t,ns,b=.17,v=.4):                                     # a small musical wink after a joke
    for i,n in enumerate(ns): P(t+i*b,n,v*(1 if i else .85))

def after(i,n=0): l=L(i,n); return l['t']+l['dur']
# the evening: a sleepy waltz
S(a('card')+.8,5,['C3','G3'],.3,2.5,2.5); P(a('card')+1,'Eb4',.3); P(a('card')+4,'G4',.28)
theme(a('sofa')+.2,z('sofa')-.3,1.0,MAJ,.36,left=.55,pat='waltz'); plink(after('goodmop')+.15,['Bb3','Eb4','G4'],.2,.36)
theme(a('bedtoo')+.3,z('remember')-1.5,1.25,MAJ,.3,left=.55,pat='one')
S(a('fridge')+.2,3.4,['Ab2','Eb3','C4'],.34,1.6,2.2); P(a('fridge')+.6,'G4',.36); P(a('fridge')+2.4,'C5',.32)
for q,n in((.8,'Eb3'),(1.6,'Bb3'),(2.4,'G4'),(4.2,'Ab3'),(5.0,'Eb4')): P(a('inbed')+q,n,.3)
P(after('sure')+1.6,'G4',.34); P(after('sure')+1.66,'Ab4',.28); S(after('sure')+1.8,3.6,['C3','G3'],.3,1.6,2)
t=a('title')+.4; spice(t,1.15,[(0,'C3',.8),(0,'G4',1),(0,'Eb4',.6),(1.5,'Ab4',.9),(2.5,'G4',.9),(4,'Ab2',.7),(4,'C5',1),(4,'Eb4',.6),(5.5,'Bb4',.9),(6.6,'Eb3',.8),(6.6,'G4',.9),(6.6,'Bb4',.9)],.52); S(t+.3,8,['C3','G3','Eb4'],.5,2,2.2)
# overthinking: the same small figure, round and round, a little faster each time
def loop(t0,t1,b0,b1,v):
    fig=['G4','Ab4','G4','Eb4','F4','D4']; t=t0; i=0
    while t<t1-.2:
        P(t,fig[i%6],v*(1 if i%6==0 else .75)); 
        if i%12==0: P(t,'C3' if i%24==0 else 'Ab2',v*.8)
        t+=lerp(b0,b1,(t-t0)/(t1-t0)); i+=1
lerp=lambda x,y,q:x+(y-x)*q
loop(a('again')+.4,z('sitsup'),.62,.44,.27); loop(a('mem1')+.2,z('mem3')-3.4,.44,.27,.25); loop(a('whysay')+.4,z('wavem')-2.4,.5,.4,.25); P(after('four',1)+.6,'C3',.3)
S(a('sitsup')+1,5,['C3','Db3'],.3,2,1.5); S(after('mem3')+.9,2.6,['C3','Db3','G3'],.4,.8,1)
plink(z('wavem')-2.3,['G4','Gb4','F4'],.22,.32)
for q,n in((.8,'Eb4'),(2.4,'C4'),(4.4,'Ab3')): P(a('wrap')+q,n,.3)
P(a('wrap')+7.4,'G4',.32)
# three o'clock: everything stops. Then the storm, very low
S(a('three')+3.4,z('stop')-a('three')-5,['C2','C3','G3'],.24,4,3); S(a('stop')+1,7,['Db3','Ab3'],.22,3,3)
for q,n in((1,'G4'),(3.4,'Eb4'),(5.8,'G4'),(8.2,'D4')): P(a('anybody')+q,n,.28)
for q,n in((.8,'C3'),(3.6,'Eb4')): P(a('door1')+q,n,.3)
S(a('walk')+.2,5,['C2','C3','Ab3'],.44,2,2); [P(a('walk')+q,n,.32) for q,n in((.6,'G4'),(2.2,'Ab4'),(3.8,'G4'))]
NT=[a('notes')+q for q in(2,2.75,3.5,4.6)]; [P(t,n,v) for t,n,v in zip(NT,['G4','Eb4','F4','D4'],[.5,.44,.4,.3])]       # he plays four notes and stops
S(a('msgjo')+1,4,['Ab2','Eb3'],.3,1.6,2); P(a('msgjo')+1.1,'C5',.32); P(a('msgjo')+2.2,'G4',.28)
# Jo: warm, and only between the words
S(a('mine')+.2,z('mine')-a('mine')-.4,['Ab2','Eb3'],.2,3,2); plink(after('same',2)+.1,['Eb4','G4','Bb4'],.16,.36)
t=a('laugh')+1.6; [P(t+i*.42,n,.36) for i,n in enumerate(['Eb3','Bb3','G4','Bb4','Eb5'])]; S(t+.3,3.4,['Eb3','Bb3','G4'],.34,1.2,2)
S(a('sister')+.3,z('gomad')-a('sister')-1,['Ab2','Eb3','C4'],.2,3,3); P(after('sister',2)+.8,'G4',.28); P(after('gomad')+.2,'Eb5',.34)
P(a('door2')+1,'C3',.3); P(a('door2')+2.6,'G4',.3)
plink(after('open',2)+.05,['Eb4','G4'],.18,.32)
t=a('hug')+.1; theme(t,z('hug')+.2,.95,MAJ,.46,left=.6,pat='flow',st=.42)
# the couch: slow, few notes
S(a('which')+.2,z('which')-a('which')-.6,['Ab2','Eb3'],.22,2.5,2); P(after('which',2)+.2,'G4',.3)
S(after('tiredw')-.4,4.4,['Eb3','Bb3','G4'],.34,1.2,2.4); [P(after('tiredw')+.2+q,n,.36) for q,n in((0,'G4'),(.9,'Ab4'),(1.8,'G4'))]
plink(after('mop3',1)+.15,['Bb3','Eb4','G4','Bb4'],.18,.36)
# dawn, and the new song: nearly a whisper, no drums
for i,k in enumerate(['C3','G3','Eb4','G4','Ab2','Eb3','C4','G4']): P(a('dawn')+1+i*.6,k,.32)
S(a('dawn')+1,5,['C3','G3'],.26,2.5,2)
t0=a('sing'); n1=int(round((z('sing')-t0)/BAR)); song(t0,n1,.7,.34,0,hook=0); song(a('sing2'),2,.9,.36,0,hook=0); t=a('sing2')+2*BAR; [P(t+i*.3,n,.34) for i,n in enumerate(['Eb3','Bb3','G4','Bb4'])]
S(a('asleep'),3,['Eb3','Bb3'],.3,1.4,2)
theme(a('sandw')+.5,z('pillow')-1,1.0,MAJ,.4,left=.55,pat='waltz',up=12)
S(a('ring')+3.4,2.4,['C3','Db3'],.3,.6,1); plink(after('talk',1)+2.1,['Bb4','Gb4','Eb4'],.24,.34)
P(after('upall')+1.4,'C3',.3); P(after('upall')+2.8,'G4',.3); P(after('upall',1)+.3,'Eb4',.34); S(after('upall',1)+.2,3,['Ab2','Eb3','C4'],.26,1.4,2)
S(after('time')+.6,3,['Eb3','Bb3'],.3,1.2,2); P(after('time')+.9,'G4',.34); P(after('time')+2.1,'Bb4',.32)
t=theme(a('sits')+.3,z('end')-4.6,.95,MAJ,.44,left=.55,pat='flow',st=.4)
for i,n in enumerate(['Eb2','Bb2','G3','Bb3','Eb4','G4','Eb5']): P(min(t,LEN-4.6)+i*.16,n,.38)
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
for i,j in(('sofa','fridge'),('inbed','sure'),('again','sitsup'),('whysay','whysay'),('four','four'),('bag','wrap'),('door1','walk'),('notes','gomad'),('door2','good'),('which','mop3'),('dawn','asleep'),('sandw','pillow'),('ring','sits')): bed(a(i),z(j),room,.0055,.6,.6)
hum=lambda n:np.sin(2*np.pi*60*np.arange(n)/SR)*.5+np.sin(2*np.pi*120*np.arange(n)/SR)*.3+.12*bp(rng.normal(size=n),200,900)
bed(a('bag'),z('wrap'),hum,.012,.6,.8); bed(a('fridge'),z('fridge'),hum,.01,.5,.8)
def tv(t0,t1,g):                                               # the mop's own silly tune, small and tinny
    mel=['C5','E5','G5','E5','A5','G5','E5','C5','D5','F5','A5','F5','G5','E5','C5','G4']; t=t0; i=0; b=.21
    while t<t1-.2:
        n=int(.2*SR); q=np.arange(n)/SR; f=hz(m(mel[i%16])); y=np.sign(np.sin(2*np.pi*f*q))*.5+np.sin(2*np.pi*f*q); y=bp(y,500,3200)*np.exp(-q/.09)*np.minimum(1,q/.005); add(t,y,g); 
        if i%2==0: add(t,bp(np.sin(2*np.pi*hz(m('C3' if i%8<4 else 'G3'))*q),180,900)*np.exp(-q/.07),g*1.2)
        t+=b; i+=1
tv(a('sofa')+.4,z('bedtoo')-.6,.009); tv(L('mop',1)['t']-.35,z('mop'),.012); tv(a('mop3')+.2,a('mop3')+2.6,.03); tv(a('mop3')+2.6,z('mop3')-.4,.009)
cloth(L('bedtoo')['t']-.7,.03); cloth(a('inbed')+.6,.03); cloth(a('sitsup')+3.7,.04)
buzz(a('buzz')+.1,.045,.6); buzz(a('msgjo')+.15,.04,.5); pop(a('msgjo')+.9,784,.03); pop(a('buzz')+.9,620,.03)
q=a('inbed')+1
while q<z('sure'): tick(q,.008,1500); q+=1
q=a('again')
while q<z('sitsup'): tick(q,.010,1500); q+=1
for t in(1.6,1.95,2.2,3.4,3.7,4.05,4.35):                        # the loudest bread bag in the world
    n=int(.34*SR); y=bp(rng.normal(size=n),1800,9000)*(rng.random(n)<.16)*2.4*np.exp(-np.arange(n)/SR/.13); add(a('bag')+t,y,.11)
rumble(a('bag')+1.6,.13,2.4); rumble(a('bag')+3.4,.17,2.6)
clink(a('bag')+.7,.02); n=int(.5*SR); add(a('wrap')+3.3,bp(rng.normal(size=n),900,6000)*np.hanning(n),.02)
for i in range(5): n=int(.24*SR); add(a('wrap')+4.7+i*.52,bp(rng.normal(size=n),1400,4200)*np.hanning(n),.02)     # the pen
for i in range(3): tick(a('three')+.5+i,.03,1500)
tick(a('three')+2.6,.07,500); thump(a('three')+2.6,48,.32,.3)
def breath(t,g=.012): n=int(.85*SR); add(t,bp(rng.normal(size=n),500,2600)*np.hanning(n),g)
q=a('stop')+.4
while q<z('stop')-.6:
    if not any(l['t']-.5<q<l['t']+l['dur']+.1 for l in SH['stop']['L']): breath(q); 
    q+=.92
q=a('three')+3.4; b=.8                                            # his heart
while q<z('stop')-1: thump(q,52,.075,.06); thump(q+.24,46,.05,.06); b=max(.62,b-.012); q+=b
bed(a('three')+3,z('walk'),rain,.008,3,2.5); rumble(a('stop')+1,.04,3); rumble(a('walk')+2,.09,4)
for base in(0,4.8):
    for i in range(11): tick(a('anybody')+.8+base+i*.17,.02,1900)
    for i in range(11): tick(a('anybody')+4.2+base+i*.07,.013,1500)
for i in range(8): step(a('walk')+.4+i*.62,.05)
for i in range(4): step(a('door1')+.1+i*.45,.05)
tick(a('callp')+3.1,.05,1200)
for i in range(2): pop(a('callp')+4.1+i*.8,440,.025)
chuckle(a('laugh')+.8,138,8,.026); chuckle(after('same',2)+.25,215,4,.02)
kt=a('door2')+4.6*1.25 if False else a('door2')+4.6
for i in range(3): thump(kt+i*.26,150,.2,.035); tick(kt+i*.26,.03,700)
cloth(after('fire')+.1,.03); door(a('open')+.15,.8); cloth(a('hug')+.5,.045); cloth(a('which')+.5,.045)
tick(z('good')-1,.04,900); tick(a('mop3')+.1,.05,1000)
for t in(1,3.4): bird(a('asleep')+t)
for t in(1,4.6): bird(a('sandw')+t); bird(a('sits')+t*.8)
n=int(.5*SR); add(a('sandw')+2,bp(rng.normal(size=n),900,6000)*np.hanning(n),.016)
cloth(a('pillow')+.9,.035)
for i in range(4): step(a('pillow')+3.5+i*.45,.06)
buzz(a('ring')+.9,.045,.9); buzz(a('ring')+2.3,.05,.9); cloth(a('ring')+3.1,.05); tick(a('talk')+.2,.05,1200)
for t0,f,n0 in((0,150,8),(.2,245,9),(.45,180,7),(.7,260,7)): chuckle(after('mem1')+.1+t0,f,n0,.024)
for t0,f,n0 in((0,150,4),(.2,245,4)): chuckle(after('mem2')+.1+t0,f,n0,.018)
# ── the room, then the mix: the music steps back for every line
ir=rng.normal(size=(int(2.6*SR),2))*np.exp(-np.arange(int(2.6*SR))/SR/.62)[:,None]; ir=np.stack([bp(ir[:,c],180,4200) for c in(0,1)],1); ir/=np.sqrt((ir**2).sum(0))
wet=lambda x:np.stack([fftconvolve(x[:,c],ir[:,c])[:len(x)] for c in(0,1)],1)
strings=np.stack([sosfilt(butter(1,2600,'low',fs=SR,output='sos'),strings[:,c]) for c in(0,1)],1)
music=drums*2.2+piano+.30*wet(piano)+strings*.9+.4*wet(strings)
V=np.load('voice.npz'); vo=np.zeros(len(piano)); duck=np.ones(len(piano))
for s in st['SHOTS']:
    for l in s['L']:
        v=np.array(V[l['key']],float); i=int(l['t']*SR); far=s['id']=='fire' and l['who']=='M'; line=l['who']=='J' and s['id']!='hey' and s['id'] not in('mine','same','gomad','sister') or l['who']=='D'
        if far: v=sosfilt(butter(2,900,'low',fs=SR,output='sos'),v)*1.5                             # through a door
        elif l['who'] in 'JD': v=sosfilt(butter(1,[220,5200],'band',fs=SR,output='sos'),v)*1.1      # on the phone
        elif s['mood']=='memory': v=v*.9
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
