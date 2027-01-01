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
def slap(m,d): t=T(min(d+.1,.9)); w=f(m); x=sum(np.sin(2*np.pi*w*k*t)*np.exp(-t*(3+k*2.6))/k for k in range(1,9)); return np.tanh(x*.9)*env(t,.003,d*.9+.05)*.42+bp(noise(len(t)/SR)[:len(t)],1500,5000)*np.exp(-t*160)*.16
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
def hat(o): t=T(.25 if o else .06); return hp(noise(len(t)/SR)[:len(t)],7500)*np.exp(-t*(14 if o else 70))*.12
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
segs=[]
for s in S['scenes']:
    if segs and segs[-1][0]==s['mood'] and s['mood'] not in('play',): segs[-1][2]=s['b']
    else: segs.append([s['mood'],s['a'],s['b'],s])
pv=0
for m,a,b,s in segs:
    B=s['B']
    if m=='evening': seq(a+.3,b+.2,.4,rhodes,[(55,62,65,70),h,h,h,(53,60,63,69),h,h,h,h],1)
    elif m=='chill': groove(a,B['run']['a'],84,None,.5,0); drums(a,B['run']['a'],15/84,dict(h='x...x...x...x...',k='x.......x.......'),.5); groove(B['run']['a'],b,120,None,1.1)
    elif m=='title': groove(a,b-.5,117,brass,1.25); seq(a,b-.5,15/117,organ,[(58,62,65)]+[_]*7+[(60,63,67)]+[_]*3+[(58,62,65)]+[_]*3,.9,.3); put(mus,b-.5,slap(31,.5)); put(mus,b-.5,brass(67,.45)); put(mus,b-.5,brass(74,.45)); put(mus,b-.5,kick())
    elif m=='drive': groove(a,b,104,whis if b-a<8 else None,.85 if b-a<8 else .6)
    elif m=='muzak':
        st=15/104; seq(a,b,st,organ,[(60,64,69),_,_,(60,64,69),_,_,(60,64,69),_]*2+[(60,65,69),_,_,(60,65,69),_,_,(60,65,69),_]+[(59,65,67),_,_,(59,65,67),_,_,(59,65,67),_],.6,.2)
        seq(a,b,st,xyl,[76,h,_,79,_,_,76,_,72,_,_,74,_,_,_,_,69,_,72,_,76,_,_,74,_,_,71,_,_,_,_,_],.45,-.3); seq(a,b,st,slap,[36,_,_,36,_,_,43,_]*2+[41,_,_,41,_,_,36,_]+[43,_,_,43,_,_,38,_],.4); drums(a,b,st,dict(r='x.xxx.xx',k='x.......'),.5)
    elif m=='play': play(a,b,138+2*pv,pv); pv+=1
    elif m=='royal':
        st=15/100; seq(a,b,st,brass,[(67,),_,67,67,(67,72),h,h,_,(67,76),h,_,_,(67,72),_,(67,76),_,(71,79),h,h,h,h,h,_,_,79,_,77,_,76,_,74,_,(64,72),h,h,h,h,h,_,_]+[_]*8,1); drums(a,b,st,dict(k='x...x...x...x...',s='x.ooo.o.x.ooo.oo'),.7); seq(a,b,st,tuba,[36,_,_,_,43,_,_,_],.7)
    elif m=='band':
        st=np.pi/9.2/2; e=B['bow']['a']; seq(a,e,st,toy,[67,_,70,_,72,_,_,70,72,_,74,_,70,_,67,_, 65,_,67,_,70,_,_,67,70,_,72,_,67,h,h,_],1.5,-.3); seq(a,e,st,slap,[31,_,_,31,_,_,34,_,36,_,_,36,_,_,29,_],1); drums(a,e,st,dict(k='x.x.x.x.',s='..x...x.',t='x.x.x.x.',c='..x...x.'),1); [put(mus,e,toy(n,.5),1.3) for n in(67,70,74)]; put(mus,e,slap(31,.8)); put(mus,e,kick())
    elif m=='robot':
        st=.125; e=B['fall']['a']; seq(a,e,st,toy,[48,48,60,48,_,48,58,_,51,51,63,51,_,53,_,55],1.3); seq(a,e,st,clav,[(67,70),_,_,(67,70),_,_,(65,70),_,_,_,(65,68),_,(67,70),_,_,_],1.1,.3); drums(a,e,st,dict(k='x...x...x...x...',c='....x.......x...',h='..x...x...x...x.',t='x.xxx.xxx.xxx.xx'),1)
        [put(mus,e+i*.09,toy(60-i*2,.09),1.2) for i in range(7)]
    elif m=='play2': play(a,a+2.4,150,0); seq(a+2.4,b,.3,pluck,[60,_,64,_,67,_,64,_],.35)
    elif m=='sneaky':
        st=15/92*2; seq(a,b,st,tuba,[36,_,43,_,39,_,38,_,36,_,43,_,44,43,41,38],.9); seq(a,b,st,pluck,[_,(63,67),_,(63,67)],1,.3); seq(a,b,st,xyl,[_,_,_,_,72,_,75,74,_,_,_,_,79,_,75,_],.5,-.3); drums(a,b,st,dict(r='.x.x',c='...x...x'),.5)
    elif m=='late': seq(a+.4,b-3.4,.52,rhodes,[(55,62,65,70),h,h,74,h,h,(53,60,63,69),h,h,72,h,h],.8)
    elif m=='end':
        st=15/117; e=a+int((b-a-.9)/(st*16))*st*16; groove(a,e,117,brass,1.15); seq(a,e,st,organ,[(58,62,65)]+[_]*7+[(60,63,67)]+[_]*3+[(58,62,65)]+[_]*3,.9,.3)
        for n in(67,70,74,79): put(mus,e,brass(n,.5),.8)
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
    raise KeyError(n)
for e in S['fx']: put(fxb,e['t'],F(e['n']),.9 if e['n'] not in('honk','car') else .8)
v=np.load('voice.npz')
for l in S['lines']:
    i=int(l['t']*SR); x=v[l['w']+'|'+l['x']]
    if l['w']=='C' and l['x']=="What's happening?" and any(s['id']=='caught' and s['a']<l['t']<s['b'] for s in S['scenes']): x=x*.72+hp(x,2500)*.35
    vox[i:i+len(x)]+=x[:N-i]
# the music steps back when somebody talks
act=np.zeros(N)
for l in S['lines']: act[int((l['t']-.15)*SR):int((l['t']+v[l['w']+'|'+l['x']].size/SR+.15)*SR)]=1
k=int(.2*SR); cs=np.cumsum(np.concatenate([np.zeros(k),act,np.zeros(k)])); duck=1-.68*np.clip((cs[2*k:]-cs[:-2*k])[:N]/k-.2,0,1)
out=mus*duck[:,None]*.62+fxb*.95+(vox*1.45)[:,None]
out=sosfiltfilt(butter(2,35,'high',fs=SR,output='sos'),out,axis=0); out=np.tanh(out*1.05)
n=int(.5*SR); out[-n:]*=np.linspace(1,0,n)[:,None]
wavfile.write('mix.wav',SR,(out/np.abs(out).max()*.93*32767).astype(np.int16)); print('mix',round(len(out)/SR,1))
