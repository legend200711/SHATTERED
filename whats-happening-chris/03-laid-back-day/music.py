"""Music, sounds and the mix of "What's Happening, Chris?". Everything is made here with numpy; nothing is borrowed.
python music.py -> mix.wav"""
import json,subprocess,numpy as np
from scipy.signal import butter,sosfilt,sosfiltfilt
from scipy.io import wavfile
SR=44100; S=json.loads(subprocess.check_output(['node','story.js'])); N=int((S['len']+.1)*SR); rng=np.random.default_rng(16)
mus=np.zeros((N,2)); fxb=np.zeros((N,2)); vox=np.zeros(N)
def put(b,t,x,g=1,pan=0):
    i=int(t*SR)
    if i>=N or i<0: return
    x=x[:N-i]*g
    if b.ndim==1: b[i:i+len(x)]+=x
    else: b[i:i+len(x),0]+=x*np.sqrt((1-pan)/2)*1.2; b[i:i+len(x),1]+=x*np.sqrt((1+pan)/2)*1.2
T=lambda d:np.arange(int(d*SR))/SR
bp=lambda x,a,b:sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x); lp=lambda x,a:sosfilt(butter(2,a,fs=SR,output='sos'),x); hp=lambda x,a:sosfilt(butter(2,a,'high',fs=SR,output='sos'),x)
noise=lambda d:rng.standard_normal(int(d*SR)); f=lambda m:440*2**((m-69)/12)
def env(t,a,d): return np.minimum(1,t/a)*np.exp(-np.maximum(0,t-a)/d)
def fade(x,n=300): x=x.copy(); n=min(n,len(x)//2); x[-n:]*=np.linspace(1,0,n); return x
C={}
def memo(fn):
    def w(*a):
        k=(fn.__name__,)+a
        if k not in C: C[k]=fade(fn(*a))
        return C[k]
    return w
@memo
def slap(m,d): t=T(min(d+.1,.9)); w=f(m); x=sum(np.sin(2*np.pi*w*k*t)*np.exp(-t*(3+k*2.6))/k for k in range(1,9)); return np.tanh(x*.9)*env(t,.003,d*.9+.05)*.42+bp(rng.standard_normal(len(t)),1500,5000)*np.exp(-t*160)*.16
@memo
def clav(m,d): t=T(d+.05); w=f(m); x=sum(np.sin(2*np.pi*w*k*t)*(1 if k%2 else .4)/k**.8*np.exp(-t*(4+k)) for k in range(1,12)); return hp(x,300)*env(t,.002,d*.5)*.16
@memo
def organ(m,d): t=T(d+.05); w=f(m); return sum(np.sin(2*np.pi*w*h*t+.6*np.sin(2*np.pi*6*t)*.06*h)*a for h,a in((1,1),(2,.6),(3,.35),(4,.15)))*np.minimum(1,np.minimum(t/.02,(t[-1]-t)/.05))*.07
@memo
def xyl(m,d): t=T(.5); w=f(m); return (np.sin(2*np.pi*w*t)*np.exp(-t*9)+.35*np.sin(2*np.pi*w*3.93*t)*np.exp(-t*28))*.24
@memo
def whis(m,d): t=T(d); w=f(m)*(1+.006*np.sin(2*np.pi*5.6*t)*np.minimum(1,t*4)); p=np.cumsum(w)*2*np.pi/SR; return (np.sin(p)+.05*bp(noise(d),1000,5000))*np.minimum(1,np.minimum(t/.03,(t[-1]-t)/.05))*.16
@memo
def tuba(m,d): t=T(d+.05); w=f(m)*(1-.03*np.exp(-t*30)); p=np.cumsum(w)*2*np.pi/SR; return lp(np.tanh(1.6*sum(np.sin(p*k)/k for k in range(1,6))),700)*env(t,.02,d*.8)*.36
@memo
def pluck(m,d): t=T(.4); w=f(m); return sum(np.sin(2*np.pi*w*k*t)/k*np.exp(-t*(9+5*k)) for k in range(1,7))*.17
@memo
def rhodes(m,d): t=T(d+.3); w=f(m); return np.sin(2*np.pi*w*t+1.1*np.exp(-t*5)*np.sin(2*np.pi*w*t)+.25*np.exp(-t*12)*np.sin(2*np.pi*w*14*t))*env(t,.006,d*.9)*(1+.15*np.sin(2*np.pi*4.5*t))*.13
@memo
def toy(m,d): t=T(d+.04); w=f(m); return lp(np.sign(np.sin(2*np.pi*w*t)+.3),4200)*np.minimum(1,np.minimum(t/.004,(t[-1]-t)/.03))*np.exp(-t*2)*.085
@memo
def brass(m,d): t=T(d+.05); w=f(m)*(1-.02*np.exp(-t*25)); p=np.cumsum(w)*2*np.pi/SR; return lp(sum(np.sin(p*k)/k**.9 for k in range(1,12)),3000)*np.minimum(1,np.minimum(t/.025,(t[-1]-t)/.05))*.13
@memo
def kick(): t=T(.28); return np.sin(2*np.pi*(48*t+9*(1-np.exp(-t*28))))*np.exp(-t*13)*.62
@memo
def snare(): t=T(.22); return (bp(noise(.22),900,7500)*np.exp(-t*20)*.5+np.sin(2*np.pi*190*t)*np.exp(-t*28)*.35)*.55
@memo
def clap(): t=T(.2); return bp(noise(.2),900,3500)*(np.exp(-t*25)+np.exp(-((t-.012)%.012)*300)*(t<.036))*.34
@memo
def hat(o): t=T(.25 if o else .06); return hp(rng.standard_normal(len(t)),7500)*np.exp(-t*(14 if o else 70))*.12
@memo
def tamb(): t=T(.14); return bp(noise(.14),5200,11000)*np.exp(-t*26)*.2
@memo
def shake(): t=T(.09); return hp(noise(.09),5000)*np.sin(np.pi*t/.09)**2*.06
D=dict(k=kick,s=snare,c=clap,t=tamb,r=shake)
def drums(a,b,st,pats,g=1):
    for ch,p in pats.items():
        for i in range(int(round((b-a)/st))):
            c=p[i%len(p)]
            if c!='.' : put(mus,a+i*st,hat(ch=='o') if ch in'ho' else D[ch](),g*(1 if c=='x' else .5),{'h':.3,'o':.3,'t':-.4,'r':-.3}.get(ch,0))
def seq(a,b,st,ins,notes,g=1,pan=0,tr=0):
    """notes: one per step; number, tuple (chord), None = rest, '-' = hold"""
    n=len(notes)
    for i in range(int((b-a)/st+.01)):
        x=notes[i%n]
        if x is None or x=='-': continue
        d=1
        while d<16 and notes[(i+d)%n]=='-': d+=1
        d=min(d*st,b-a-i*st)
        for m in(x if isinstance(x,tuple) else(x,)): put(mus,a+i*st,ins(m+tr,round(d*.95,4)),g,pan)
_=None; h='-'
# the show's groove, in G: bass, clav, organ, drums
GB=[31,_,_,43,_,31,_,34, 36,_,34,_,29,_,30,_, 31,_,_,43,_,31,_,34, 38,_,36,34,_,29,30,_]
GC=[_,_,(65,70),_,_,_,(65,70),_, _,(67,72),_,_,(65,70),_,_,_]
HOOK=[74,_,74,77,h,74,_,72, 74,h,h,_,_,_,_,_, 70,_,72,_,74,_,72,70, 67,h,h,_,_,_,_,_]
DR=dict(k='x..x..x...x.....',s='....x.......x..o',h='x.x.x.x.x.x.x.x.',t='..x...x...x...x.')
def groove(a,b,bpm,lead=None,g=1,dr=1):
    st=15/bpm; seq(a,b,st,slap,GB,g); seq(a,b,st,clav,GC,g,.35)
    if dr: drums(a,b,st,DR,g*.85)
    if lead: seq(a,b,st,lead,HOOK,g,-.2)
def play(a,b,bpm,v):
    """the toy-store song, in C; v changes the tune each time so it never sits still"""
    st=15/bpm
    ch=[(60,64,67),(57,60,64),(65,69,72),(67,71,74)]; bs=[36,33,41,43]
    tunes=[[72,_,76,_,79,_,76,_,81,h,79,_,76,_,72,_, 72,_,76,_,79,_,76,_,74,h,h,h,_,_,_,_, 77,_,81,_,84,_,81,_,79,h,77,_,76,_,74,_, 74,76,77,79,_,79,_,_,83,h,h,_,79,_,_,_],
           [84,_,_,83,_,_,81,_,79,h,_,_,76,_,79,_, 81,_,_,79,_,_,76,_,72,h,h,_,_,_,_,_, 81,_,84,_,81,_,77,_,81,h,h,_,84,_,_,_, 83,_,81,_,79,_,77,_,74,h,79,h,h,_,_,_]]
    tn=tunes[v%2]; ins=[xyl,toy,whis,xyl,toy][v%5]; tr=[0,0,0,2,2,4][v%6]
    bass=[];cl=[]
    for c,r in zip(ch,bs): bass+=[r,_,_,_,r+7,_,r+12,_,r,_,_,r,r+7,_,r+12,_]; cl+=[_,_,c,_]*4
    seq(a,b,st,slap,bass,.85,0,tr); seq(a,b,st,pluck,cl,.8,.35,tr); seq(a,b,st,ins,tn,.95,-.15,tr)
    drums(a,b,st,dict(k='x.......x.x.....',c='....x.......x...',h='x.xxx.xxx.xxx.xx',r='xxxxxxxxxxxxxxxx',t='....x.......x.x.'),.85)
def chip(a,b,bpm,v):
    """game music: one of three tunes on tiny square waves"""
    st=15/bpm; tr=[0,3,5,2][v%4]
    tn=[[76,_,76,79,_,76,84,h,81,_,79,_,76,_,74,_,76,_,76,79,_,81,83,h,84,h,h,_,_,_,79,_],
        [72,74,76,_,79,_,76,_,77,79,81,_,84,_,81,_,79,81,83,_,86,_,83,_,84,_,79,_,76,_,72,_],
        [69,_,72,_,76,_,81,h,80,_,76,_,71,_,68,_,69,_,72,_,76,_,81,h,83,_,84,_,83,_,80,_]][v%3]
    arp=sum([[c[0],c[1],c[2],c[1]]*2 for c in [((60,64,67),(57,60,64),(65,69,72),(67,71,74)),((60,64,67),(65,69,72),(67,71,74),(60,64,67)),((57,60,64),(56,59,64),(57,60,64),(56,59,64))][v%3]],[])
    bs=sum([[r,_,r+12,_]*2 for r in ((36,33,41,43),(36,41,43,36),(33,40,33,40))[v%3]],[])
    seq(a,b,st,toy,tn,1.25,-.15,tr); seq(a,b,st,toy,arp,.5,.35,tr); seq(a,b,st,slap,bs,.8,0,tr); drums(a,b,st,dict(k='x...x...x...x...',s='....x.......x...',h='x.xxx.xxx.xxx.xx'),.75)
@memo
def sing(m,d):
    t=T(d); w=f(m)*(1+.012*np.sin(2*np.pi*5.4*t)*np.minimum(1,t*5)); p=np.cumsum(w)*2*np.pi/SR; x=sum(np.sin(p*k)/k for k in range(1,18)); return (bp(x,650,950)*1+bp(x,1050,1350)*.55+bp(x,2600,3100)*.2)*np.minimum(1,np.minimum(t/.05,(t[-1]-t)/.06))*.3
segs=[]
for s in S['scenes']:
    if segs and segs[-1][0]==s['mood'] and s['mood'] not in('rush','sing'): segs[-1][2]=s['b']; segs[-1][3]['B'].update(s['B'])
    else: segs.append([s['mood'],s['a'],s['b'],s])
cv=rv=sv=0
for m,a,b,s in segs:
    B=s['B']
    if m=='morning':
        st=15/88; seq(a,b,st,pluck,[_,_,(62,65,70),_,_,_,(62,65,70),_,_,_,(63,67,72),_,_,_,(62,65,70),_],.8,.3); seq(a,b,st,slap,[34,_,_,_,41,_,_,_,36,_,_,_,41,_,39,_],.55); seq(a,a+15,st,whis,[74,h,_,77,_,_,74,_,72,h,_,_,70,_,72,_,74,h,h,_,_,_,_,_,_,_,_,_,_,_,_,_],.7,-.2); drums(a,b,st,dict(r='x.xxx.xx',k='x.......x.......'),.6)
    elif m=='title': groove(a,b-.5,117,brass,1.25); seq(a,b-.5,15/117,organ,[(58,62,65)]+[_]*7+[(60,63,67)]+[_]*3+[(58,62,65)]+[_]*3,.9,.3); put(mus,b-.5,slap(31,.5)); put(mus,b-.5,brass(67,.45)); put(mus,b-.5,brass(74,.45)); put(mus,b-.5,kick())
    elif m=='chip': chip(a,b,[126,138,150,132][cv%4],cv); cv+=1
    elif m=='race':
        st=15/156; seq(a,b,st,toy,[67,_,67,70,_,67,72,_,70,_,67,_,65,_,67,_,70,_,70,74,_,70,77,_,75,_,74,_,70,_,72,_],1.2,-.2); seq(a,b,st,slap,[31,31,43,31]*4+[34,34,46,34]*2+[36,36,48,36]*2,.8); seq(a,b,st,clav,[_,_,(65,70),_],.8,.35); drums(a,b,st,dict(k='x...x...',s='..x...x.',h='xxxxxxxx'),.75)
    elif m=='race2': 
        st=15/150; seq(a,b,st,toy,[69,_,72,_,76,_,74,72,69,_,67,_,69,h,h,_,72,_,76,_,79,_,77,76,74,_,72,_,76,h,h,_],1.1,-.2); seq(a,b,st,slap,[33,_,45,_]*2+[31,_,43,_]*2+[36,_,48,_]*2+[31,_,43,_]*2,.8); drums(a,b,st,dict(k='x...x...',s='..x...x.',h='x.xxx.xx'),.7)
    elif m=='dance':
        st=.683/4; seq(a,b,st,slap,[33,_,45,_,33,_,45,_,29,_,41,_,31,_,43,_],1); seq(a,b,st,organ,[_,_,(69,72,76),_,_,_,(69,72,76),_,_,_,(65,69,72),_,_,_,(67,71,74),_],1.1,.3); seq(a,b,st,brass,[81,_,_,79,_,_,76,_,77,_,_,76,_,74,_,72],.8,-.2); drums(a,b,st,dict(k='x...x...x...x...',c='....x.......x...',o='..x...x...x...x.',t='x.xxx.xxx.xxx.xx'),1)
    elif m=='muzak':
        st=15/104; seq(a,b,st,organ,[(60,64,69),_,_,(60,64,69),_,_,(60,64,69),_]*2+[(60,65,69),_,_,(60,65,69),_,_,(60,65,69),_]+[(59,65,67),_,_,(59,65,67),_,_,(59,65,67),_],.8,.2); seq(a,b,st,slap,[36,_,_,36,_,_,43,_]*2+[41,_,_,41,_,_,36,_]+[43,_,_,43,_,_,38,_],.6); drums(a,b,st,dict(r='x.xxx.xx',k='x.......'),.5)
    elif m=='lull': 
        st=.36; seq(a,b,st,xyl,[79,_,76,_,72,_,76,_,77,_,74,_,71,_,67,_],.6,-.2); seq(a,b,st,rhodes,[(48,60,64,67),h,h,h,h,h,h,h,(43,59,62,65),h,h,h,h,h,h,h],.9)
    elif m=='rush':
        st=15/176; tr=[0,0,2,2,4,5,7][min(rv,6)]; rv+=1
        seq(a,b,st,slap,[33,_,40,_,33,_,40,_,32,_,40,_,32,_,40,_,33,_,40,_,33,_,40,_,38,_,45,_,40,_,44,_],.95,0,tr); seq(a,b,st,clav,[_,_,(60,64),_]*2+[_,_,(59,64),_]*2+[_,_,(60,64),_]*2+[_,_,(62,65),_]+[_,_,(59,64),_],1,.35,tr)
        seq(a,b,st,xyl,[81,80,81,_,76,_,72,_,80,79,80,_,76,_,71,_,81,80,81,83,84,_,81,_,86,_,84,_,83,_,80,_],1,-.2,tr); drums(a,b,st,dict(k='x...x...',s='..x...x.',h='x.xxx.xx',t='..x...x.'),.8)
    elif m=='sing':
        st=15/96; l=[[67,h,70,_,74,h,h,_,72,_,70,_,72,h,h,h,67,h,70,_,74,h,h,h],[77,h,74,_,70,h,72,_,74,h,h,h,_,_,67,_,70,h,h,h],[_]][min(sv,2)]; sv+=1
        seq(a,b,st,organ,[(58,62,67),_,_,(58,62,67),_,_,(58,62,67),_]+[(60,63,67),_,_,(60,63,67),_,_,(58,63,67),_],.6,.3); seq(a,b,st,slap,[31,_,_,31,_,_,34,_,36,_,_,36,_,_,29,_],.5); drums(a,b,st,dict(k='x...x...',c='....x...',r='xxxxxxxx'),.5); seq(a+.1,b,st,sing,l+[_]*16,1.1)
    elif m=='drive': groove(a,b,108,whis,.8)
    elif m=='tryme': seq(a,b,.3,xyl,[79,_,_,84,_,_,_,_,76,_,_,81,_,_,_,_],.35,.3)
    elif m=='sneak': seq(a,b,.24,pluck,[55,_,58,_,60,_,61,_,62,_,61,_,58,_,_,_],1.1,-.2); seq(a,b,.24,tuba,[31,_,_,_,36,_,_,_,38,_,_,_,31,_,_,_],.45); drums(a,b,.24,dict(r='x.x.x.x.'),.7)
    elif m=='play': play(a,b,[138,132,144,140][cv%4],cv); cv+=1
    elif m=='tea':
        st=.2; seq(a,b,st,xyl,[84,_,79,_,76,_,79,_,81,_,77,_,83,_,79,_,76,_,72,_,_,_,_,_],.6,-.2); seq(a,b,st,pluck,[48,_,(64,67),_,(64,67),_,53,_,(65,69),_,(65,69),_,43,_,(65,71),_,(65,71),_,48,_,(64,67),_,(64,67),_],.8,.3)
    elif m=='none': pass
    elif m=='court':
        st=15/96; tr=0; seq(a,b,st,slap,[33,_,_,33,_,_,36,_,38,_,_,40,_,38,36,_],.9); seq(a,b,st,clav,[_,_,(67,72),_,_,_,(67,72),_,_,_,(69,74),_,_,(67,72),_,_],.9,.35); seq(a,b,st,organ,[(60,64,67,69)]+[_]*7+[(62,66,69)]+[_]*7,.8,.2); drums(a,b,st,dict(k='x..x..x.x.......',c='....x.......x...',h='x.xxx.x.x.xxx.xx'),.85)
    elif m=='slow':
        st=.9; seq(a,b,st,organ,[(48,55,60,64),h,(45,52,57,60),h,(41,53,57,60),h,(43,50,55,59),h],.95); seq(a+.1,b,st,whis,[76,h,79,h,81,77,74,h],.75,-.15); seq(a,b,st,tuba,[36,_,33,_,29,_,31,_],.5)
    elif m=='chase':
        st=15/168; seq(a,b,st,slap,[36,_,43,_,36,_,43,_,41,_,48,_,43,_,47,_],.9); seq(a,b,st,clav,[_,_,(64,67),_],.9,.35); seq(a,b,st,xyl,[84,83,84,_,79,_,76,_,77,79,81,_,79,_,_,_,84,83,84,_,88,_,84,_,83,81,79,_,83,_,_,_],1.05,-.2); drums(a,b,st,dict(k='x...x...',s='..x...x.',h='x.xxx.xx',t='..x...x.'),.8)
    elif m=='waltz':
        e=b-4.8 if b-a>10 else b; st=.34; seq(a,e,st,tuba,[36,_,_,31,_,_,36,_,_,31,_,_,38,_,_,31,_,_,36,_,_,36,_,_],.55); seq(a,e,st,pluck,[_,(64,67),(64,67)]*4+[_,(65,71),(65,71)]*2+[_,(64,67),(64,67)]*2,1,.3); seq(a,e,st/2,whis,[79,h,h,h,76,h,79,h,h,h,76,h,84,h,h,h,83,h,81,h,79,h,_,_,77,h,h,h,74,h,77,h,h,h,74,h,76,h,79,h,77,h,76,h,72,h,_,_],1.1,-.2); seq(a,e,st*3,xyl,[84,86,88,91,89,86,84,79],.5,.2); drums(a,e,st,dict(r='.xx'),1.2)
    elif m=='tense': seq(a,b,.5,pluck,[40,_,41,_,40,_,39,_],1.9); seq(a+.25,b,1,organ,[(52,55,58)],.8)
    elif m=='happy': groove(a,b,120,brass,.8)
    elif m=='office':
        st=15/84; seq(a,b,st,organ,[(57,60,65),_,_,_,_,_,(57,60,65),_]*2+[(55,58,64),_,_,_,_,_,(55,58,64),_]*2,.65,.2); seq(a,b,st,slap,[29,_,_,_,36,_,_,_,29,_,_,_,36,_,34,_,36,_,_,_,31,_,_,_,36,_,_,_,31,_,33,_],.65); drums(a,b,st,dict(r='x.x.x.xx'),.5)
    elif m=='soft': seq(a+.3,b,.5,rhodes,[(48,60,64,67),h,h,76,h,74,(45,57,60,64),h,h,72,h,h,(41,57,60,65),h,h,69,h,72,(43,59,62,65),h,h,74,h,h],.95); seq(a+.3,b,.5,pluck,[_,_,67,_,72,_],.4,.3)
    elif m=='night': seq(a+.3,b,.48,rhodes,[(48,58,64,67),h,h,_,70,h,(53,57,63,67),h,h,_,69,h],.8)
    elif m=='late': seq(a+.4,b,.52,rhodes,[(55,62,65,70),h,h,74,h,h,(53,60,63,69),h,h,72,h,h],.8)
    elif m=='end':
        st=15/117; e=a+int((b-a-.9)/(st*16))*st*16; groove(a,e,117,toy,1.15); seq(a,e,st,organ,[(58,62,65)]+[_]*7+[(60,63,67)]+[_]*3+[(58,62,65)]+[_]*3,.9,.3)
        for n in(67,70,74,79): put(mus,e,toy(n,.5),1)
        put(mus,e,slap(31,.8)); put(mus,e,kick()); put(mus,e,snare())
# sounds
def glide(a,b,d,k=1): t=T(d); return np.sin(2*np.pi*np.cumsum(a+(b-a)*(t/d)**k)/SR)
def F(n):
    if n=='squeak': return np.concatenate([fade(np.tanh(3*glide(1150,2100,.11)*(1+.3*glide(90,90,.11)))*.3*np.sin(np.pi*T(.11)/.11)**.4),np.zeros(1500),fade(np.tanh(2.5*glide(1900,1000,.2))*.24*np.sin(np.pi*T(.2)/.2)**.5)])
    if n in('door','bump','bonk','slam'):
        t=T(.35); q={'door':(95,.5,900),'bump':(75,.5,500),'bonk':(330,.45,2400),'slam':(58,.9,1600)}[n]; return (np.sin(2*np.pi*q[0]*t*(1+.6*np.exp(-t*40)))*np.exp(-t*14)+lp(noise(.35),q[2])*np.exp(-t*30)*.9)*q[1]
    if n=='boing': t=T(.5); return np.sin(2*np.pi*(180*t+320*t*t)+4*np.sin(2*np.pi*16*t)*np.exp(-t*4))*np.exp(-t*5)*.3
    if n=='run': t=T(1.7); return lp(noise(1.7),1400)*(((t*7.5)%1)<.16)*.34
    if n=='steps': t=T(2.6); return lp(noise(2.6),900)*(((t*3.2)%1)<.09)*.34
    if n=='rev': t=T(2.8); return np.sin(2*np.pi*1000*t)*(((t*1.25)%1)<.5)*.055+lp(noise(2.8),900)*(((t*2.9)%1)<.09)*.3
    if n=='whoosh': t=T(.35); return bp(noise(.35),500,3800)*np.sin(np.pi*t/.35)**2*.34
    if n=='pop': t=T(.1); return np.sin(2*np.pi*(500*t+4200*t*t))*np.exp(-t*34)*.34
    if n=='ding': t=T(.9); return sum(np.sin(2*np.pi*1568*k*t)*np.exp(-t*5*k)/k for k in(1,2.76))*.14
    if n=='shine': return sum((np.pad(np.sin(2*np.pi*f(84+q)*T(.8))*np.exp(-T(.8)*6),(i*3500,(5-i)*3500))for i,q in enumerate((0,4,7,11,14,19))))*.08
    if n=='bell': t=T(.9); return (np.sin(2*np.pi*880*t)*np.exp(-t*5)+np.pad(np.sin(2*np.pi*698*t)*np.exp(-t*5),(12000,0))[:len(t)])*.12
    if n=='bell2': t=T(.18); r=np.sin(2*np.pi*2400*t)*np.exp(-t*14)*.16; return np.concatenate([r,r,r*.7])
    if n=='beep': return fade(np.sin(2*np.pi*1320*T(.11)))*.14
    if n=='ching': t=T(.7); return (sum(np.sin(2*np.pi*q*t) for q in(2093,2637,3136,4186))*np.exp(-t*7)*.06+hp(noise(.7),5000)*np.exp(-t*30)*.15)
    if n=='car': t=T(3.4); return (lp(noise(3.4),260)*1.3+np.sin(2*np.pi*62*t+1.5*np.sin(2*np.pi*31*t))*.16)*np.sin(np.pi*t/3.4)**.6*.4
    if n=='honk': x=fade(lp(np.sign(np.sin(2*np.pi*392*T(.16)))+np.sign(np.sin(2*np.pi*494*T(.16))),2600))*.085; return np.concatenate([x,np.zeros(3500),x])
    if n=='sad': return np.concatenate([toy(m,.3)[:13000]*1.6 for m in(63,62,61)]+[toy(60,.7)*1.6])
    if n=='trike': t=T(3); return sum(np.sin(2*np.pi*(1500+q*130)*t)*(((t*3.1+q*.3)%1)<.12)*.05 for q in range(3))+lp(noise(3),500)*.12*np.sin(np.pi*t/3)
    if n=='crash': x=np.zeros(SR); [x.__setitem__(slice(i:=int(rng.random()*.5*SR),i+4000),x[i:i+4000]+bp(rng.standard_normal(4000),300+rng.random()*1500,4500)*np.exp(-np.arange(4000)/700)*.42) for _ in range(11)]; return x
    if n=='stop': t=T(.35); return bp(noise(.35),700,2600)*(1+np.sin(2*np.pi*(40*t+120*t*t)))*np.exp(-t*7)*.26
    if n=='roll': t=T(2.7); return lp(noise(2.7),420)*(1+.7*np.sin(2*np.pi*3*t))*.35*(1-t/3.4)
    if n=='dun': return np.concatenate([tuba(m,.3)[:12500]*1.3 for m in(43,43)]+[tuba(36,1)*1.5])
    if n=='toss': t=T(.3); return glide(500,1100,.3)*np.sin(np.pi*t/.3)*.12
    if n=='creak': t=T(.7); return bp(np.sign(np.sin(2*np.pi*np.cumsum(70+50*np.sin(2*np.pi*1.6*t))/SR)),600,2600)*np.sin(np.pi*t/.7)*.2
    if n=='hula': t=T(3.9); return bp(noise(3.9),1200,4200)*(.5+.5*np.sin(2*np.pi*2.86*t))**3*.22
    if n=='fan': return np.zeros(10)
    if n=='crick': t=T(2.6); return np.sin(2*np.pi*4300*t)*(.5+.5*np.sin(2*np.pi*30*t))*(((t*1.3)%1)<.35)*.022
    if n.startswith('growl'): d,w=(.8,{'growl':78,'growl2':105,'growl3':52}[n]) if n!='growl3' else(1.5,50); t=T(d); p=np.cumsum(w*(1+.35*np.sin(2*np.pi*2.3*t+.5)))*2*np.pi/SR; return bp(np.tanh(3*np.sin(p))*(.6+.4*np.sin(2*np.pi*19*t+2*np.sin(2*np.pi*5*t))),80,900)*np.sin(np.pi*t/d)**.5*(.55 if n!='growl3' else .85)
    if n=='bird': return np.concatenate([fade(glide(3200,4300,.07))*.07,np.zeros(2500),fade(glide(3900,3000,.09))*.07,np.zeros(3000),fade(glide(3300,4400,.07))*.06])
    if n=='crunch': return np.concatenate([bp(noise(.05),1200,6000)*np.exp(-T(.05)*50)*q for q in(.5,.35,.42,.25)])
    if n=='ring': t=T(.75); return (np.sign(np.sin(2*np.pi*880*t))*(((t*16)%2)<1)+np.sign(np.sin(2*np.pi*1108*t))*(((t*16)%2)>=1))*.05*(t<.65)
    if n=='suck': t=T(.9); return bp(noise(.9),400,1800)*(t/.9)**2*.22
    if n=='blow': t=T(1.3); return bp(noise(1.3),350,2600)*np.minimum(1,t/.04)*np.exp(-t*2.6)*.55
    if n=='cough': x=bp(noise(.12),350,1900)*np.exp(-T(.12)*22)*.7; return np.concatenate([x,np.zeros(6000),x*.8])
    if n=='zap': t=T(.3); return np.sign(np.sin(2*np.pi*(1500*t-2200*t*t)))*np.exp(-t*9)*.11
    if n=='coin': return np.concatenate([toy(83,.07)*1.5,toy(88,.34)*1.5])
    if n=='jump': t=T(.22); return np.sign(np.sin(2*np.pi*(260*t+1300*t*t)))*np.exp(-t*6)*.08
    if n=='splat': t=T(.25); return lp(noise(.25),1300)*np.exp(-t*22)*.8+np.sin(2*np.pi*(170-300*t)*t)*np.exp(-t*16)*.3
    if n=='tick': x=np.zeros(int(3.6*SR)); [x.__setitem__(slice(int(k*.3*SR),int(k*.3*SR)+1500),bp(rng.standard_normal(1500),1800 if k%2 else 2600,5200)*np.exp(-np.arange(1500)/180)*.34) for k in range(11)]; return x
    if n in('snore','snore2'): t=T(1.4); w=62 if n=='snore' else 88; return bp(np.tanh(4*np.sin(2*np.pi*w*t+2*np.sin(2*np.pi*23*t))),120,1100)*np.sin(np.pi*t/1.4)**1.5*.26
    if n=='slide': t=T(2.5); return np.sin(2*np.pi*np.cumsum(620-170*t)/SR)*.07*np.sin(np.pi*t/2.5)**.4
    if n=='stinger': return .6*np.concatenate([tuba(q,.5)[:22000]*1.3 for q in(46,45,44)]+[tuba(43,2.2)*1.3])
    if n=='vac': t=T(2.4); return (bp(noise(2.4),300,2400)*.22+np.sin(2*np.pi*190*t+np.sin(2*np.pi*95*t))*.07)*np.minimum(1,np.minimum(t/.2,(2.4-t)/.2))
    if n=='plop': t=T(.16); return np.sin(2*np.pi*(240*t+2600*t*t))*np.exp(-t*20)*.4
    if n=='boom': t=T(1.1); return lp(noise(1.1),500)*np.exp(-t*3)*1.1+np.sin(2*np.pi*48*t)*np.exp(-t*4)*.7
    if n=='clink': t=T(.9); return sum(np.sin(2*np.pi*q*t)*np.exp(-t*(6+i*3))/(i+1) for i,q in enumerate((980,2310,3650)))*.2
    if n.startswith('n') and n[1:].isdigit(): return xyl(int(n[1:]),.3)*1.5+np.pad(toy(int(n[1:]),.28),(0,SR))[:len(xyl(60,.3))]*.9
    if n=='cluster': return sum(np.pad(toy(q,1.1)*1.5,(i*120,1000-i*120)) for i,q in enumerate((62,64,65,67,69,71)))
    if n=='snap': t=T(.16); return hp(noise(.16),2500)*(np.exp(-t*120)+.7*np.exp(-np.abs(t-.07)*160))*.3
    if n=='buzz': t=T(2.6); return np.tanh(2*np.sin(2*np.pi*64*t))*(1+.3*np.sin(2*np.pi*23*t))*.11*np.minimum(1,np.minimum(t/.1,(2.6-t)/.1))
    if n=='hum': t=T(6); return lp(noise(6),300)*.12*np.minimum(1,np.minimum(t/.3,(6-t)/.5))
    if n=='slurp': t=T(1); return bp(noise(1),500,2200)*(.5+.5*np.sign(np.sin(2*np.pi*(18*t+12*t*t))))*np.sin(np.pi*t)**.6*.24
    if n in('sing1','sing2','sing3'): q={'sing1':(72,76,79,76,72,79),'sing2':(67,67,74,71,67,79),'sing3':(84,83,84,79,88,84)}[n]; fn={'sing1':xyl,'sing2':toy,'sing3':sing}[n]; return np.concatenate([np.pad(fn(k,.17),(0,9000))[:8200]*(1.5 if fn is not sing else .6) for k in q])
    if n=='tick2': x=np.zeros(int(2.9*SR)); [x.__setitem__(slice(k*SR//2,k*SR//2+1500),bp(rng.standard_normal(1500),1800 if k%2 else 2600,5200)*np.exp(-np.arange(1500)/180)*.34) for k in range(5)]; return x
    if n=='flump': t=T(.5); return lp(noise(.5),600)*np.exp(-t*9)*.9+np.sin(2*np.pi*70*t)*np.exp(-t*12)*.4
    if n=='bonk2': t=T(.14); return (np.sin(2*np.pi*520*t)*np.exp(-t*50)+lp(noise(.14),3000)*np.exp(-t*90)*.6)*.4
    if n=='whir': t=T(1.5); return bp(noise(1.5),900,2600)*(.5+.5*np.sin(2*np.pi*7*t))**2*.16*np.sin(np.pi*t/1.5)
    if n=='swish': t=T(.3); return hp(noise(.3),2600)*np.sin(np.pi*np.minimum(1,t/.25))**2*.24
    if n in('bounce','dribble'):
        t=T(.3); b_=np.sin(2*np.pi*(82*t+14*(1-np.exp(-t*40))))*np.exp(-t*17)*.75+bp(noise(.3),500,2200)*np.exp(-t*70)*.3
        if n=='bounce': return b_
        x=np.zeros(int(2.3*SR)); [x.__setitem__(slice(int(k*.5236*SR),int(k*.5236*SR)+len(b_)),b_*.7) for k in range(4)]; return x
    if n=='slowin': t=T(1.6); return lp(noise(1.6),500+0*1)*(t/1.6)**2*.5+np.sin(2*np.pi*(60*t+30*t*t))*(t/1.6)**2*.12
    if n=='slowfly': t=T(3); return bp(noise(3),200,900)*(.5+.5*np.sin(2*np.pi*1.6*t))*np.sin(np.pi*t/3)*.3
    if n=='crack': t=T(.25); return hp(noise(.25),1800)*(np.exp(-t*60)+.6*np.exp(-np.abs(t-.09)*150)+.4*np.exp(-np.abs(t-.15)*200))*.3
    if n=='gums': x=np.zeros(int(2.6*SR)); [x.__setitem__(slice(i:=int(rng.beta(1.3,2)*2.4*SR),i+2200),x[i:i+2200]+np.sin(2*np.pi*(900+rng.random()*2200)*np.arange(2200)/SR)*np.exp(-np.arange(2200)/260)*.085) for _ in range(190)]; return x
    if n=='bink': t=T(.15); return np.sin(2*np.pi*1750*t)*np.exp(-t*38)*.26
    if n=='claps': x=np.zeros(int(3.6*SR)); [x.__setitem__(slice(i:=int(rng.random()*3.4*SR),i+3000),x[i:i+3000]+bp(rng.standard_normal(3000),800+rng.random()*700,3600)*np.exp(-np.arange(3000)/420)*.16*(1-i/SR/4.4)) for _ in range(75)]; return x
    if n=='glass': x=np.zeros(int(1.5*SR)); x[:9000]+=hp(rng.standard_normal(9000),2200)*np.exp(-np.arange(9000)/1500)*.42; [x.__setitem__(slice(i:=int(rng.beta(1,3)*1.1*SR),i+12000),x[i:i+12000]+np.sin(2*np.pi*(1700+rng.random()*4500)*np.arange(12000)/SR)*np.exp(-np.arange(12000)/2200)*.11) for _ in range(22)]; return x
    if n=='wob': t=T(2); return np.sin(2*np.pi*1400*t)*(.5+.5*np.sin(2*np.pi*1.66*t))**6*.09+lp(noise(2),500)*(.5+.5*np.sin(2*np.pi*1.66*t))**8*.5
    if n=='unroll': t=T(1.7); return hp(noise(1.7),1800)*(.5+.5*np.sin(2*np.pi*13*t))*.12*np.sin(np.pi*t/1.7)**.5
    if n=='moth': t=T(1.8); return bp(noise(1.8),900,3500)*(np.sin(2*np.pi*17*t)>.5)*.13*np.sin(np.pi*t/1.8)
    if n=='giggle': return np.concatenate([pluck(q,.2)[:5200]*1.2 for q in(79,76,79,76,81,77,79)])
    if n=='slow': t=T(4.8); return lp(noise(4.8),700)*(((t*1.6)%1)<.1)*.6
    if n=='jingle': return np.concatenate([toy(q,d)[:int(d*SR)]*1.6 for q,d in((72,.12),(76,.12),(79,.12),(84,.3),(79,.14),(84,.8))])
    if n=='scream': z=np.load('voice.npz'); a,b=z['C|!'],z['J|!']; L_=max(len(a),len(b)); return (np.pad(a,(0,L_-len(a)))+np.pad(b,(0,L_-len(b))))*1.1
    raise KeyError(n)
for e in S['fx']: put(fxb,e['t'],F(e['n']),.9 if e['n'] not in('honk','car') else .8)
v=np.load('voice.npz')
for l in S['lines']:
    i=int(l['t']*SR); x=v[l['w']+'|'+l['x']]
    if l['w']=='J' and l['t']<S['scenes'][2]['a']: x=np.tanh(bp(x,420,3300)*2.2)*.5  # John on the phone
    vox[i:i+len(x)]+=x[:N-i]
# the music steps back when somebody talks
act=np.zeros(N)
for l in S['lines']: act[int((l['t']-.15)*SR):int((l['t']+v[l['w']+'|'+l['x']].size/SR+.15)*SR)]=1
k=int(.2*SR); cs=np.cumsum(np.concatenate([np.zeros(k),act,np.zeros(k)])); duck=1-.68*np.clip((cs[2*k:]-cs[:-2*k])[:N]/k-.2,0,1)
out=mus*duck[:,None]*.62+fxb*np.minimum(1,duck+.25)[:,None]*.95+(vox*1.45)[:,None]
out=sosfiltfilt(butter(2,35,'high',fs=SR,output='sos'),out,axis=0); out=np.tanh(out*1.05)
n=int(.5*SR); out[-n:]*=np.linspace(1,0,n)[:,None]
wavfile.write('mix.wav',SR,(out/np.abs(out).max()*.93*32767).astype(np.int16)); print('mix',round(len(out)/SR,1))
