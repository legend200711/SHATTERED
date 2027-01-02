"""Music, sounds and the mix, all made here with numpy: ukulele, marimba, whistle and surf drums. python music.py (after voice.py) -> audio.wav"""
import os,numpy as np,json,subprocess
from scipy.signal import butter,sosfilt,fftconvolve,lfilter
from scipy.io import wavfile
ADV=os.environ.get('AD','');EP=int(os.environ.get('EP') or 1);AD=ADV or (f'-ep0{EP}' if EP>1 else '')                                 # 1 to 3: a commercial, see ads.js
st=json.loads(subprocess.check_output(['node','ads.js' if ADV else 'story.js']));SR=44100;N=int(st['len']*SR);rng=np.random.default_rng(21)
mus,fx,vox=(np.zeros((2,N+SR*4),np.float32) for _ in range(3));T=lambda d:np.arange(int(d*SR))/SR;hz=lambda m:440*2**((m-69)/12)
def flt(x,c,k='low',o=2):return sosfilt(butter(o,c,k,fs=SR,output='sos'),x)
def ad(d,a=.005,r=.05):t=T(d);return np.minimum(1,t/a)*np.clip((d-t)/r,0,1)
def add(b,x,t,g=1,p=0):
    i=int(max(0,t)*SR);x=x[:b.shape[1]-i]
    if len(x):b[0,i:i+len(x)]+=x*g*min(1,1-p);b[1,i:i+len(x)]+=x*g*min(1,1+p)
memo={}
def tone(k,m,d):
    d=round(float(d),2);q=(k,m,d)
    if q in memo:return memo[q]
    f=hz(m);t=T(d)
    if k=='uke':
        p=int(SR/f);n=int((d+.35)*SR);e=np.zeros(n);b=rng.uniform(-1,1,p);e[:p]=np.convolve(np.r_[b,b[:2]],[.33]*3,'valid')[:p];x=lfilter([1],[1]+[0]*(p-1)+[-.4965,-.4965],e);x=flt(x,[180,5200],'band')*1.1*ad(n/SR,.002,.1)[:n]
    elif k=='mar':x=(np.sin(2*np.pi*f*t)*np.exp(-t*7)+.35*np.sin(2*np.pi*f*3.93*t)*np.exp(-t*22))*ad(d,.002,.04)*.6
    elif k=='whi':x=np.sin(2*np.pi*np.cumsum(f*(1+.007*np.sin(2*np.pi*5.6*t)*np.minimum(1,t*3)-.03*np.exp(-t*40)))/SR)*ad(d,.035,.07)*.34+flt(rng.normal(0,1,len(t)),[f*.9,f*1.15],'band')*ad(d,.03,.06)*.05
    elif k=='bas':x=(np.sin(2*np.pi*f*t)+.4*np.sin(4*np.pi*f*t)+.12*np.sin(6*np.pi*f*t))*np.exp(-t*2.4)*ad(d,.006,.04)*.62
    elif k=='pad':x=sum(np.sin(2*np.pi*f*c*h*t+i)/h**1.6 for i,c in enumerate((.996,1,1.005)) for h in(1,2,3,4))*ad(d,min(.35,d*.3),min(.5,d*.35))*.12
    elif k=='brs':x=sum(np.sin(2*np.pi*f*h*t)*np.minimum(1,t/(.007*h))/h**.85 for h in range(1,11) if f*h<9000)*ad(d,.012,.05)*.2
    elif k=='org':x=sum(a*np.sin(2*np.pi*f*h*t) for h,a in((1,.6),(2,.35),(3,.25),(4,.15)))*(1+.15*np.sin(2*np.pi*6*t))*ad(d,.01,.04)*.3
    elif k=='srf':x=np.tanh(sum(np.sin(2*np.pi*f*h*t)*np.exp(-t*h*.9)/h for h in range(1,9))*1.5)*(1+.35*np.sin(2*np.pi*8*t))*ad(d,.003,.05)*.36
    elif k=='bel':x=sum(np.sin(2*np.pi*f*h*t)*np.exp(-t*(2+h))*a for h,a in((1,.5),(2.76,.22),(5.4,.1)))*ad(d,.002,.1)
    memo[q]=x.astype(np.float32);return memo[q]
nz=lambda d,a,b:flt(rng.uniform(-1,1,int(d*SR)),[a,b],'band')
def dec(d,k):return np.exp(-T(d)*k)
kick=np.sin(2*np.pi*np.cumsum(50+110*np.exp(-T(.25)*38))/SR)*dec(.25,13)*.85;snr=nz(.2,1200,9000)*dec(.2,22)*.6+np.sin(2*np.pi*205*T(.2))*dec(.2,30)*.35;shk=nz(.07,5500,12000)*np.sin(np.pi*T(.07)/.07)*.35;crs=nz(1.6,4000,14000)*dec(1.6,3)*.35;tim=np.sin(2*np.pi*np.cumsum(70+50*np.exp(-T(.8)*20))/SR)*dec(.8,5)*.9;clp=nz(.12,900,4500)*dec(.12,30)*.7
CH=dict(C=[48,60,64,67],G=[43,59,62,67],Am=[45,60,64,69],F=[41,60,65,69],Dm=[38,62,65,69],Em=[40,59,64,67],D=[38,62,66,69],E=[40,59,64,68],Bb=[46,62,65,70],Fm=[41,60,65,68],Ab=[44,60,63,68],Cm=[36,60,63,67])
# the show's tune: (beat, note, length), eight bars over C G Am F C G F C
TUNE=[(0,67,.5),(.5,72,.5),(1,76,1),(2,74,.5),(2.5,72,.5),(3,74,1),(4,71,.5),(4.5,74,.5),(5,79,1.5),(7,76,1),(8,76,.5),(8.5,77,.5),(9,76,.5),(9.5,72,1),(11,69,1),(12,72,.5),(12.5,74,.5),(13,77,1),(14,76,.5),(14.5,74,1.5),
(16,67,.5),(16.5,72,.5),(17,76,1),(18,79,.5),(18.5,76,.5),(19,79,1),(20,83,.5),(20.5,81,.5),(21,79,1.5),(23,74,1),(24,77,.5),(24.5,76,.5),(25,74,.5),(25.5,72,.5),(26,69,1),(27,71,1),(28,72,3)]
PR=['C','G','Am','F','C','G','F','C']
def tune(k,a,b,bt,g,tr=0,p=0,st0=0,loop=True):
    r=0
    while a+r*32*bt<b:
        for o,m,l in TUNE:
            t=a+(r*32+o)*bt+st0
            if t<b-.2:add(mus,tone(k,m+tr,min(l*bt*.95,b-t)),t,g,p)
        r+=1
        if not loop:break
def band(a,b,bt,pr,g=1,drums=1,uke=1,bass=1,pad=0,brass=0):
    i=0
    while a+i*4*bt<b-.05:
        s=a+i*4*bt;c=CH[pr[i%len(pr)]]
        def P(x,o,q,p=0):
            if s+o*bt<b-.08:add(mus,x[:int((b-s-o*bt+.02)*SR)],s+o*bt,q*g,p)
        if uke:
            for o,v in((0,.8),(1,.6),(1.5,.7),(2.5,.7),(3,.6),(3.5,.7)):
                for j,m in enumerate(c[1:]+[c[1]+12]):P(tone('uke',m,bt*.8),o+(j if o%1==0 else 3-j)*.022/bt,.34*v*uke,-.3)
        if bass:
            for o,m in((0,c[0]),(1.5,c[0]),(2,c[0]+7),(3,c[0]+(5 if i%2 else 7))):P(tone('bas',m,bt*(.9 if o!=1.5 else .45)),o,.75*bass)
        if drums:
            for o in(0,2) if drums<2 else(0,1.5,2,2.5):P(kick,o,.6)
            for o in(1,3):P(snr if drums>1 else clp,o,.5)
            for j in range(8):P(shk,j/2,.6 if j%2 else .35,.35)
            if drums>1 and i%4==0:P(crs,0,.5,-.2)
            if drums>1 and i%4==3:[P(tim[:int(.3*SR)],3+q/4,.5) for q in range(4)]
        if pad:[P(tone('pad',m,bt*4),0,pad) for m in c[1:]]
        if brass:[P(tone('brs',m,bt*.35),o,brass,.25) for m in c[1:] for o in(1.5,3.5)]
        i+=1
def score(m,a,b,B):
    if m=='dream':
        i=0
        while a+i*2.4<b-.3:
            s=a+i*2.4;c=CH[['F','C','Dm','G','F','G','C','C'][i%8]];big=s>B['reveal']['a']-.5
            for q in c:add(mus,tone('pad',q,min(2.8,b-s)),s,1.1 if big else .7)
            for j in range(8):
                if s+j*.3<b-.1:add(mus,tone('mar',c[1+(0,1,2,1,2,0,1,2)[j]]+12,.8),s+j*.3,.4,.3*(-1)**j)
            i+=1
        add(mus,crs[::-1],B['reveal']['a']-1.6,.6);r=B['reveal']['a'];[add(mus,tone('brs',q,2.6),r+1.6,.32) for q in(60,64,67,72)];[add(mus,tone('bel',q,1.5),r+1.6+i*.12,.3) for i,q in enumerate((84,88,91,96))]
    elif m=='title':
        bt=24/11/6;s=a;[add(mus,snr,s+j*bt/2,.25+.05*j) for j in range(6)];band(a+0,b-3,bt,PR,1.05,2,1,1,.3,.5);tune('srf',a,b-3,bt,.62,0,.1);tune('whi',a+16*bt,b-3,bt,.5,12,-.2,16*bt*0,True)
        [add(mus,tone(k,q,3),b-3,g) for k,q,g in(('brs',60,.5),('brs',64,.5),('brs',67,.5),('brs',72,.5),('bas',36,.9),('srf',72,.4),('pad',64,1))];add(mus,crs,b-3,.8);add(mus,tim,b-3,.7)
    elif m=='go':band(a,b,.4,PR,.9,1,1,1,.3);tune('whi',a,b,.4,.6,0,.15)
    elif m=='snow':
        band(a,b,.5,['Am','F','C','G','Dm','Am','F','E'],.62,0,.6,.9,.6)
        i=0
        for s in np.arange(a,b-.4,.5):
            c=CH[['Am','F','C','G','Dm','Am','F','E'][int((s-a)/2)%8]];add(mus,tone('bel',c[1+(0,2,1,2)[i%4]]+12,.9),s,.32,.4*(-1)**i);add(mus,shk,s,.35);i+=1
    elif m=='cruise':band(a,b,.46,['C','Am','F','G','C','Am','Dm','G'],.75,1,.9,.9);
    elif m=='tiktok':
        band(a,b,.36,['Am','F','C','G'],.8,2,0,1,0,.6)
        for i,s in enumerate(np.arange(a,b-.2,.18)):
            c=CH[['Am','F','C','G'][int((s-a)/1.44)%4]]
            if (0,1,1,0,1,0,1,1)[i%8]:add(mus,tone('org',c[1+(0,2,1,2,0,1,2,2)[i%8]]+12,.15),s,.55,.2)
    elif m=='warm':band(a,b,.52,['F','C','Dm','Bb','F','C','G','C'],.72,1,.9,.9,.5);tune('mar',a+4.16,b,.52,.38,0,.2)
    elif m=='night':
        for i,s in enumerate(np.arange(a,b-.6,3)):
            c=CH[['C','Am','F','Fm','C','G'][i%6]];[add(mus,tone('pad',q,min(3.4,b-s)),s,.85) for q in c]
            for j in range(6):
                if s+j*.5<b-.3:add(mus,tone('uke',c[1+(0,1,2,1,2,1)[j]],1),s+j*.5,.42,-.2);add(mus,tone('bel',c[1+j%3]+24,1),s+j*.5+.25,.1,.4)
        tune('whi',a+3,b,.62,.28,0,.1)
    elif m=='reveal':
        w=B['wow'];band(a,w['a'],.46,['C','G'],.6,1,.8,.8);s=w['a'];add(mus,crs,s+.6,.9);add(mus,tim,s+.6,1)
        for i,c in enumerate(('C','G','F','C')):[add(mus,tone('brs',q,1.85),s+.6+i*1.72,.5) for q in CH[c][1:]];[add(mus,tone('pad',q,2),s+.6+i*1.72,1.3) for q in CH[c]];add(mus,tim,s+.6+i*1.72,.6);[add(mus,tone('mar',CH[c][1+j%3]+12,.4),s+.6+i*1.72+j*.215,.45,.3*(-1)**j) for j in range(8)]
        for j,(o,q) in enumerate(((0,67),(.43,72),(.86,76),(1.72,79),(2.58,74),(3.44,77),(3.87,76),(4.3,72),(5.16,72))):add(mus,tone('whi',q+12,.8),s+.6+o,.42)
        band(w['b'],b,.52,['F','C'],.5,0,.8,.8)
    elif m=='jump':
        e=B['splash']['a'];l=B['leap']['a'];band(a,l,.33,['Am','G'],1,2,1,1,0,.8);
        for i,s in enumerate(np.arange(l,e-.4,.8)):c=CH[['F','G','Am','G'][i%4]];[add(mus,tone('pad',q,1),s,1.5) for q in c];add(mus,tim,s,.7);[add(mus,tone('brs',q,.7),s,.28) for q in c[1:]]
        d=e-.05-(B['dive']['a']);add(mus,crs,e+.1,.9)
    elif m=='party':band(a,b,.33,PR,1.0,2,1,1,.2,.6);tune('srf',a,b,.33,.6,0,-.1);tune('mar',a,b,.33,.4,12,.3)
    elif m=='royal':band(a,b,.4,['C','F','G','C','Am','F','G','C'],.7,2,0,1,.35,.7)        # episode 3: the King's march
    elif m=='tense':                                     # episode 2: a slow heartbeat and low strings
        for i,s in enumerate(np.arange(a,b-.3,1.4)):
            add(mus,tim,s,.55);add(mus,tim,s+.28,.35);[add(mus,tone('pad',q,min(1.7,b-s)),s,1) for q in((45,52,57) if i%4<2 else (44,51,56))];add(mus,tone('mar',(69,72,68,71)[i%4],.5),s+.7,.3,.3*(-1)**i)
    elif m=='title2':
        band(a,b-1.8,.42,PR,.85,1,1,1,.4);tune('whi',a,b-1.8,.42,.55,0,.1);[add(mus,tone(k,q,1.8),b-1.8,.5) for k,q in(('uke',60),('uke',64),('uke',67),('uke',72),('mar',84),('bas',36),('pad',64))]
G=[]
for q in st['scenes']:
    if G and G[-1][0]==q['mood'] and q['mood']!='party':G[-1][2]=q['b'];G[-1][3].update(q['B'])
    else:G.append([q['mood'],q['a'],q['b'],dict(q['B'])])
# a new piece is written on a clean sheet, faded at its end, then laid in
whole=np.zeros_like(mus)
for m,a,b,B in G:
    mus[:]=0;score(m,a,b,B);i,j=int(a*SR),int(b*SR);k=int(.35*SR);mus[:,j-k:j]*=np.linspace(1,0,k);whole[:,i:j]+=mus[:,i:j]
# the music stops dead for the two "oh no" moments
for q in st['fx']:
    if q['n'] in('doom',):i=int((q['t']-.05)*SR);k=int(1.7*SR);whole[:,i:i+k]*=.0
def hush(a,b,v):i,j=int(a*SR),int(b*SR);whole[:,i:j]*=v
if not AD:bb=[s for s in st['scenes'] if s['id']=='beach'][0]['B']['goggles'];hush(bb['a'],bb['b'],0)
if EP==3:hush(0,14.1,.5)                                      # the narrator is the star of "last time"
E=lambda q,x,g,p=0:add(fx,x,q,g,p)
def swp(a,b,d,k=.4):t=T(d);return np.sin(2*np.pi*np.cumsum(a*(b/a)**(t/d))/SR)*ad(d,.008,d*k)
def air(d,a,b):return nz(d,a,b)*np.sin(np.pi*T(d)/d)**1.6
def splat(q,g=1):E(q,nz(.22,250,2600)*dec(.22,20),.9*g);E(q,swp(320,70,.16),.5*g);E(q+.06,nz(.3,150,900)*dec(.3,12),.6*g)
def moo(q):t=T(1.2);f=np.interp(t,[0,.3,.9,1.2],[118,165,150,105]);p=2*np.pi*np.cumsum(f)/SR;E(q,flt(sum(np.sin(p*h)/h for h in range(1,16)),[150,900],'band')*ad(1.2,.1,.4),.5)
def plane(q):t=T(2.6);p=2*np.pi*np.cumsum(84+22*np.sin(np.pi*t/2.6))/SR;E(q,flt(np.sign(np.sin(p))+.5*np.sin(p*2.01),700)*np.sin(np.pi*t/2.6)**.8*(1+.3*np.sin(2*np.pi*21*t)),.15)
FXS={'sea':lambda q:[E(q+i*2.6,air(3.2,200,1400),.22,(-1)**i*.3) for i in range(3)],'goo':lambda q:E(q,flt(rng.normal(0,1,int(4*SR)),[90,700],'band')*ad(4,.6,1.5)*(1+.5*np.sin(2*np.pi*3.3*T(4))),.22),'shine':lambda q:[E(q+i*.07,tone('bel',m,1.2),.3) for i,m in enumerate((84,88,91,96,100))],
'whoosh':lambda q:E(q,air(.45,500,5000),.4),'plane':plane,'boom':lambda q:(E(q,np.tanh(np.sin(2*np.pi*np.cumsum(38+70*np.exp(-T(1.4)*9))/SR)*2.5)*dec(1.4,3.2),.7),E(q,nz(1,100,1200)*dec(1,6),.5)),'gull':lambda q:[E(q+i*.33,swp(1500,900,.22),.07,.4) for i in range(3)],'boing':lambda q:E(q,np.sin(2*np.pi*np.cumsum(210+90*np.sin(2*np.pi*11*T(.5))*dec(.5,5)+T(.5)*260)/SR)*dec(.5,6),.35),
'pop':lambda q:E(q,swp(320,1000,.08),.4),'wind':lambda q:E(q,air(3,250,900),.35),'moose':moo,'snow':lambda q:E(q,air(1.3,1500,8000),.4),'clap':lambda q:(E(q,clp,1.1),E(q+.012,clp,.7)),'doom':lambda q:[E(q,tone('brs',m,1.5),.45) for m in(36,42,48,51)]+[E(q,tim,.9)],
'squeak':lambda q:(E(q,swp(900,1700,.1),.25),E(q+.13,swp(1600,950,.12),.25)),'splat':splat,'hearts':lambda q:[E(q+i*.1,swp(600+i*90,900+i*90,.07),.2) for i in range(6)],'unroll':lambda q:[E(q+i*.05,nz(.05,1500,7000)*dec(.05,50),.45) for i in range(28)],'ding':lambda q:E(q,tone('bel',91,1.2),.5),
'splash':lambda q:E(q,nz(1.2,400,6000)*dec(1.2,4),.5),'snap':lambda q:(E(q,clp,1),E(q,swp(1400,500,.06),.4)),'run':lambda q:[E(q+i*.13,nz(.07,150,900)*dec(.07,40),.8) for i in range(19)],'fall':lambda q:E(q,swp(1500,320,1.0,.1),.16),'blub':lambda q:[E(q+i*.14,swp(160,420,.09),.4) for i in range(3)],'plop':lambda q:E(q,swp(700,240,.09),.5),
# episode 2
'smack':lambda q:(E(q,swp(260,620,.05),.5),E(q+.05,nz(.09,700,3800)*dec(.09,45),1),E(q+.06,swp(900,260,.07),.4)),'rustle':lambda q:[E(q+i*.06,nz(.09,1800,8000)*dec(.09,30),.45,.3*(-1)**i) for i in range(8)],'step':lambda q:E(q,nz(.12,90,700)*dec(.12,28),1),
'rumble':lambda q:E(q,flt(rng.normal(0,1,int(1.9*SR)),[35,160],'band')*ad(1.9,.3,.7)*(1+.5*np.sin(2*np.pi*9*T(1.9))),1.1),# episode 3
'fanfare':lambda q:[E(q+o,tone('brs',m+j,d),.34,(j-4)*.05) for o,m,d in((0,60,.13),(.16,60,.13),(.32,60,.13),(.48,64,.3),(.8,62,.13),(.96,67,.8)) for j in(0,7,12)],'drum':lambda q:(E(q,tim,.9),E(q+.02,kick,.5)),'tick':lambda q:E(q,nz(.03,2000,7000)*dec(.03,90),.9),'bong':lambda q:(E(q,tone('bel',60,2.2),.9),E(q,tone('bel',67,2.2),.4)),
'slurp':lambda q:E(q,nz(1.7,500,2600)*ad(1.7,.2,.2)*(1+.9*np.sin(2*np.pi*np.cumsum(14+10*T(1.7))/SR)),.5),'clink':lambda q:[E(q+i*.07,tone('bel',m,1.1),.35,(-1)**i*.3) for i,m in enumerate((96,98,103))],
'munch':lambda q:[E(q+i*.17,nz(.09,500,3500)*dec(.09,35),.6) for i in range(3)],
'choir':lambda q:[E(q,flt(sum(np.sin(2*np.pi*hz(m)*h*T(3.2)*(1+.0009*j)+.25*np.sin(2*np.pi*5*T(3.2)+j))/h for h in range(1,7)),[300,2600],'band')*ad(3.2,.35,1)*.22,.9,(j-2)*.3) for j,m in enumerate((60,64,67,72,76))]}
for e in st['fx']:FXS[e['n']](e['t'])
V=np.load(f'voice{AD}.npz')
for l in st['lines']:
    v=V[l['w']+'|'+l['x']]
    if l['x']=='6 7…':                                         # far away, on the wind, with an echo
        for d,g in((0,.75),(.34,.3),(.68,.15)):add(vox,v,l['t']+d,g)
    else:add(vox,v,l['t'],1.05)
e=fftconvolve(np.abs(vox[0]),np.ones(5000)/5000,'same');dk=fftconvolve(1-.76*np.clip(e/.05,0,1),np.ones(7000)/7000,'same')
rms=lambda x:float(np.sqrt((x**2).mean()));print('music %.3f sounds %.3f voices %.3f'%(rms(whole),rms(fx),rms(vox)))
mg=.062/max(rms(whole),1e-6);out=whole*mg*dk+fx*.42*(.35+.65*dk)+vox*1.3;out=out[:,:N];out=np.tanh(out*1.25)/1.12;out*=.93/np.abs(out).max();out[:,-SR//2:]*=np.linspace(1,0,SR//2)
wavfile.write(f'audio{AD}.wav',SR,(out.T*32767).astype(np.int16));print(' | '.join('%s %.0f-%.0f %.3f'%(m,a,b,rms(out[:,int(a*SR):int(b*SR)])) for m,a,b,_ in G))
