"""The band. All music of Channel 13 is made here from numbers: electric piano, bass, drums, vibes, organ, guitar, brass, strings.
Chris's four notes are A C F E: they end on the note that wants to go on. In the finale a fifth one comes after it, F, and the song is finished."""
import numpy as np
from scipy.signal import butter,sosfilt,sosfiltfilt,fftconvolve
SR=44100; rng=np.random.default_rng(13); NOTE={n:i for i,n in enumerate(['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'])}
def m(n): return n if not isinstance(n,str) else 12*(int(n[-1])+1)+NOTE[n[:-1]]
hz=lambda k:440*2**((k-69)/12)
def flt(y,f,kind='low',o=2): return sosfilt(butter(o,f,kind,fs=SR,output='sos'),y)
def env(n,a,r): e=np.ones(n); q=max(1,int(a*SR)); e[:q]=np.linspace(0,1,q); q=min(n,max(1,int(r*SR))); e[-q:]*=np.linspace(1,0,q)**1.5; return e
C={}
def note(i,k,d,v):
    d=round(d*16)/16+.0625; v=round(v*5)/5 or .2; q=(i,k,d,v)
    if q in C: return C[q]
    f=hz(k); T=dict(ep=d+.5,vib=1.7,bass=d+.06,org=d+.08,gtr=min(d+.3,1.4),brass=d+.12,str=d+.9,pno=min(d+1.4,5),box=1.8,lead=d+.12,mute=.22,pad=d+1.4,theremin=d+.25,chip=d,whistle=d+.1,uku=.8)[i]
    n=int(T*SR); t=np.arange(n)/SR; w=2*np.pi*f*t
    if i=='ep': y=np.sin(w+(.9*v+.3)*np.exp(-t/.35)*np.sin(w))*np.exp(-t/1.3)+.12*np.sin(14*w*1.0)*np.exp(-t/.05)+.25*np.sin(2*w)*np.exp(-t/.6); y*=(1+.12*np.sin(2*np.pi*5.2*t))*env(n,.003,.35)
    elif i=='pno':
        y=sum(np.sin(w*h*(1+.0003*h*h))*np.exp(-t*(1+.55*h)/(1.9*2**((60-k)/30)))/h**1.35 for h in range(1,11) if f*h<9000)+.03*rng.normal(size=n)*np.exp(-t/.012); y*=env(n,.004,.4)
    elif i=='vib': y=(np.sin(w)+.28*np.sin(4*w)*np.exp(-t/.12)+.1*np.sin(9.2*w)*np.exp(-t/.03))*np.exp(-t/.75)*(1+.18*np.sin(2*np.pi*5.6*t))*env(n,.002,.3)
    elif i=='box': y=(np.sin(w)+.35*np.sin(3*w)*np.exp(-t/.2)+.2*np.sin(6.3*w)*np.exp(-t/.05))*np.exp(-t/.5)*env(n,.001,.3)
    elif i=='bass':
        y=sum(np.sin(w*h)/h for h in range(1,9)); y=flt(y,min(260+900*v,f*7))*(.55+.45*np.exp(-t/.12))*env(n,.006,.05)+.5*np.sin(w)*env(n,.006,.05)
    elif i=='org': y=sum(g*np.sin(w*h) for h,g in((.5,.5),(1,1),(2,.6),(3,.35),(4,.2),(6,.1)))*.5*(1+.1*np.sin(2*np.pi*6.4*t))*env(n,.01,.06)
    elif i in('gtr','mute','uku'):
        p=int(SR/f); b=rng.uniform(-1,1,p); r=np.zeros(n+p); r[:p]=np.convolve(b,np.ones(3)/3,'same'); g=.996 if i=='gtr' else .985 if i=='uku' else .95
        for s in range(p,n+p,p): x=r[s-p:s]; e=min(p,n+p-s); r[s:s+e]=(g*.5*(x+np.roll(x,1)))[:e]
        y=r[p:]*env(n,.001,.08)*1.6
    elif i=='brass':
        y=sum(np.sin(w*h+.3*h)/h**(1.35-.45*v) for h in range(1,14) if f*h<9000); y*=np.minimum(1,t/.035)*(.8+.2*np.sin(2*np.pi*5*t)*np.minimum(1,t/.4))*env(n,.02,.1)*.7
    elif i in('str','pad'):
        y=np.zeros(n)
        for dt in(-.09,-.03,.04,.1):
            ph=2*np.pi*np.cumsum(f*2**(dt/12)*(1+.003*np.sin(2*np.pi*(4.7+dt*3)*t+dt*40)))/SR+dt*50; y+=sum(np.sin(ph*h)/h**1.3 for h in range(1,9) if f*h<6000)
        y=flt(y*.28,2600 if i=='str' else 1100)*env(n,.18 if i=='str' else .7,.8 if i=='str' else 1.3)
    elif i=='lead': ph=2*np.pi*np.cumsum(f*(1+.006*np.sin(2*np.pi*5.5*t)*np.minimum(1,t/.25)))/SR; y=flt(sum(np.sin(ph*h)/h for h in range(1,12) if f*h<8000),2400)*env(n,.012,.08)*.7
    elif i=='theremin': ph=2*np.pi*np.cumsum(f*(1+.013*np.sin(2*np.pi*5.8*t)))/SR; y=(np.sin(ph)+.2*np.sin(2*ph))*env(n,.09,.2)*.8
    elif i=='whistle': ph=2*np.pi*np.cumsum(f*(1+.008*np.sin(2*np.pi*5.5*t)*np.minimum(1,t/.2)))/SR; y=(np.sin(ph)+.04*flt(rng.normal(size=n),[f*.9,f*1.1],'band')*6)*env(n,.03,.07)*.7
    elif i=='chip': y=np.sign(np.sin(w)+.2)*.35*env(n,.002,.02)*(.6+.4*np.exp(-t/.1))
    C[q]=y*v; return C[q]
def _d(n,f): t=np.arange(int(n*SR))/SR; return f(t)
N=lambda t:rng.normal(size=len(t))
DR={'k':_d(.32,lambda t:np.sin(2*np.pi*(48*t+7*(1-np.exp(-t/.03))))*np.exp(-t/.12)*1.1),'s':_d(.24,lambda t:flt(N(t),[700,6500],'band')*np.exp(-t/.06)*.75+np.sin(2*np.pi*190*t)*np.exp(-t/.05)*.5),
 'h':_d(.06,lambda t:flt(N(t),7000,'high')*np.exp(-t/.014)*.5),'o':_d(.3,lambda t:flt(N(t),6500,'high')*np.exp(-t/.1)*.42),'b':_d(.22,lambda t:flt(N(t),[1500,7500],'band')*np.exp(-((t-.05)/.05)**2)*.5),
 'r':_d(.05,lambda t:flt(N(t),[1100,3800],'band')*np.exp(-t/.008)*1.1),'c':_d(1.6,lambda t:flt(N(t),4200,'high')*np.exp(-t/.45)*.5),'t':_d(.4,lambda t:np.sin(2*np.pi*(95*t+3*(1-np.exp(-t/.05))))*np.exp(-t/.16)*.9),'p':_d(.2,lambda t:sum(flt(N(t),[900,3200],'band')*np.exp(-np.maximum(0,t-q)/.02)*(t>=q) for q in(0,.012,.024))*.5),'T':_d(.5,lambda t:np.sin(2*np.pi*(62*t+4*(1-np.exp(-t/.06))))*np.exp(-t/.2)*1.2)}
class Song:
    """one piece of music, dur seconds long. t in beats"""
    def __init__(s,dur,bpm,swing=0): s.dur=dur; s.b=60/bpm; s.a=np.zeros((int((dur+6)*SR),2)); s.sw=swing; s.beats=dur/s.b
    def put(s,t,y,pan=0):
        if t<0 or t>=s.beats: return
        f=t%1; t=t-f+(f+s.sw*(1-abs(2*f-1)) if s.sw else f); i=int(t*s.b*SR); j=min(len(s.a),i+len(y)); y=y[:j-i]; s.a[i:j,0]+=y*np.sqrt(.5-pan/2); s.a[i:j,1]+=y*np.sqrt(.5+pan/2)
    def n(s,i,t,k,d,v=.6,pan=0):
        for q in(k if isinstance(k,(list,tuple)) else [k]): s.put(t,note(i,m(q),d*s.b*.95,v),pan)
    def drum(s,t,pat,g=1):                                  # 'k...s...' sixteen steps, capital = louder where there is one
        for c,p in pat.items():
            for i,x in enumerate(p):
                if x!='.': s.put(t+i*4/len(p),DR[c]*g*(int(x)/9 if x.isdigit() else .7)*(1+rng.normal()*.05),{'h':.3,'o':.3,'s':-.05,'r':-.3,'p':.1,'c':-.3,'b':.1}.get(c,0))
    def line(s,i,t,seq,v=.6,pan=0,up=0):                    # [(beat,note,length)]
        for q in seq: s.n(i,t+q[0],[m(x)+up for x in(q[1] if isinstance(q[1],tuple) else (q[1],))],q[2],v*(q[3] if len(q)>3 else 1),pan)
CH={'Am':('A1',['E3','A3','C4']),'Cmaj7':('C2',['E3','G3','B3','D4']),'Dm7':('D2',['F3','A3','C4']),'G7':('G1',['F3','B3','D4']),'Dm9':('D2',['F3','A3','C4','E4']),'Gm9':('G2',['F3','Bb3','D4','A4']),'C13':('C2',['Bb3','E4','A4']),'FM9':('F2',['E3','A3','C4','G4']),'BbM7':('Bb1',['D3','F3','A3','C4']),'A7':('A1',['G3','Db4','F4']),'Am7':('A1',['G3','C4','E4']),'Dm':('D2',['F3','A3','D4']),'F':('F2',['F3','A3','C4']),'C':('C2',['E3','G3','C4']),'Bb':('Bb1',['D3','F3','Bb3']),'Gm':('G1',['D3','G3','Bb3']),'Bbm6':('Bb1',['Db3','F3','G3','Db4']),'E7':('E2',['Gb3','B3','D4']),'Eb9':('Eb2',['G3','Bb3','Db4','F4']),'Ab':('Ab1',['Eb3','Ab3','C4']),'D':('D2',['Gb3','A3','D4']),'G':('G1',['D3','G3','B3']),'Csus':('C2',['F3','G3','C4']),'Dm6':('D2',['F3','A3','B3']),'Bo':('B1',['F3','Ab3','D4'])}
FOUR=[(0,'A4',.5),(.5,'C5',.5),(1,'F5',1),(2,'E5',2)]
# the melody that grows out of the four notes, 8 bars
TUNE=FOUR+[(4,'D5',.5),(4.5,'F5',.5),(5,'G5',1),(6,'E5',1.75),(8,'A4',.5),(8.5,'C5',.5),(9,'F5',1),(10,'A5',1.5),(11.5,'G5',.5),(12,'F5',1),(13,'E5',.5),(13.5,'D5',.5),(14,'C5',1.75),
 (16,'A4',.5),(16.5,'C5',.5),(17,'F5',1),(18,'E5',2),(20,'D5',.5),(20.5,'F5',.5),(21,'G5',1),(22,'Bb5',1.75),(24,'A5',1),(25,'G5',.5),(25.5,'F5',.5),(26,'G5',1),(27,'E5',1),(28,'F5',1),(29,'D5',.5),(29.5,'E5',2.4)]
def theme(d,g=1):
    s=Song(d,126); P=['Dm9','BbM7','FM9','C13','Dm9','BbM7','Gm9','C13']
    for b in range(int(s.beats//4)+1):
        t=b*4; root,ch=CH[P[b%8]]
        if b<3:
            if b<2: s.line('ep',t,FOUR,.7)
            s.drum(t,{'h':'4.3.4.3.4.3.4.36','k':'9...............' if b<2 else '9.......9.......'},.6); s.n('pad',t,ch,4,.35)
            if b==2: s.line('lead',t,[(2,'A4',.5),(2.5,'C5',.5),(3,'E5',.9)],.5); s.drum(t,{'s':'........5.6.7899'},.7)
        elif b<9 or(b>12 and d>40):
            s.drum(t,{'k':'9..6..9...9..6..','s':'....9.......9..3','h':'7.5.7.5.7.5.7.5.','o':'..............6.','c':'8...............' if b in(3,7) else '.'},.85); s.n('ep',t,ch,1.4,.55,-.2); s.n('ep',t+1.5,ch,.8,.5,-.2); s.n('ep',t+2.75,ch,1,.45,-.2)
            k=m(root)
            for q,x,l in((0,0,.7),(.75,0,.2),(1.5,12,.4),(2,0,.4),(2.5,7,.4),(3,10,.3),(3.5,12,.3)): s.n('bass',t+q,k+x,l,.8)
            s.line('brass',(b-3)*4+12 if 0 else t,[(q[0]-(b-3)*4,q[1],q[2]) for q in TUNE if (b-3)*4<=q[0]<(b-2)*4],.55,.12); s.line('vib',t,[(q[0]-(b-3)*4,q[1],q[2]) for q in TUNE if (b-3)*4<=q[0]<(b-2)*4],.45,-.3)
            for q in(.5,1.25,2.25,3.25): s.n('mute',t+q,ch[1:3],.2,.5,.4)
        elif b==9:
            for q in range(5): s.put(t+q,DR['r']*.8,.2*(-1)**q)
            s.n('pad',t,['D3','A3','E4'],6,.4)
    s.n('bass',42.4,'F1',6,1); s.n('brass',42.4,['F3','A3','C4','E4','G4'],2.2,.8); s.n('str',42.4,['F3','C4','A4','E5'],6,.6); s.put(42.4,DR['c']*1.1); s.put(42.4,DR['T']); s.put(42.4,DR['k']); s.line('vib',43.4,[(0,'A5',.5),(.5,'C6',.5),(1,'F6',1),(2,'E6',3)],.7); s.line('ep',43.4,FOUR,.7)
    return s
def intro(d,g=1):                                           # the opening of the show: 20 bars, the same melody as the theme
    s=Song(d,126); P=['Dm9','BbM7','FM9','C13','Dm9','BbM7','Gm9','C13']
    def beat(b,t,root,ch,big=1):
        s.drum(t,{'k':'9..6..9...9..6..','s':'....9.......9..3','h':'7.5.7.5.7.5.7.5.','o':'..............6.','c':'8...............' if b in(4,8,10,12) else '.'},.85*big); s.n('ep',t,ch,1.4,.55,-.2); s.n('ep',t+1.5,ch,.8,.5,-.2); s.n('ep',t+2.75,ch,1,.45,-.2)
        k=m(root)
        for q,x,l in((0,0,.7),(.75,0,.2),(1.5,12,.4),(2,0,.4),(2.5,7,.4),(3,10,.3),(3.5,12,.3)): s.n('bass',t+q,k+x,l,.8)
        for q in(.5,1.25,2.25,3.25): s.n('mute',t+q,ch[1:3],.2,.5,.4)
    def tune(b,t,i,v=.55):
        L=[(q[0]-i*4,q[1],q[2]) for q in TUNE if i*4<=q[0]<i*4+4]; s.line('brass',t,L,v,.12); s.line('vib',t,L,.45,-.3)
    for b in range(20):
        t=b*4; root,ch=CH[P[b%8]]
        if b<2: s.line('ep',t,FOUR,.7); s.n('pad',t,ch,4,.35); s.drum(t,{'h':'4.3.4.3.4.3.4.36','k':'9.......9.......'},.6)
        elif b==2: s.n('pad',t,ch,4,.35); s.drum(t,{'r':'5...5...5...5...'},.7)
        elif b==3: s.put(t,DR['c']*1.1); s.put(t,DR['k']*1.2); s.n('brass',t,['D3','A3','D4','F4'],1.6,.8); s.n('bass',t,'D1',2,1); s.drum(t,{'s':'........5.6.7899'},.8)
        elif b<10: beat(b,t,root,ch); tune(b,t,b-4)
        elif b<14:
            r2,c2=CH[['Dm9','C13','BbM7','A7'][b-10]]; beat(b,t,r2,c2,1.05); s.drum(t,{'h':'9797979797979797','p':'..7...7...7...7.'},.6)
            for q in range(8): s.n('gtr',t+q*.5,m(c2[q%len(c2)])+12,.4,.5,.25)
            s.line('lead',t,[(0,'D5',.5),(.5,'F5',.5),(1,'G5',.5),(1.5,'Ab5',.25),(1.75,'G5',.25),(2,'F5',.5),(2.5,'D5',.5),(3,'C5' if b%2 else 'A5',.9)],.4)
        elif b<16:
            s.n('pad',t,['D3','A3','E4'],4,.5); s.n('bass',t,'D1',3.6,.6)
            if b==14: s.line('box',t,FOUR,.5)
            else: s.drum(t,{'s':'........4.5.6789'},.8); s.n('str',t+1,['A3','E4','Bb4'],2.8,.5)
        elif b<18: r2,c2=CH[['FM9','C13'][b-16]]; beat(b,t,r2,c2,1.1); tune(b,t,b-16,.6); s.n('str',t,c2,4,.5); s.n('brass',t,c2,1,.7) if b==16 else None
        elif b==18: s.n('brass',t,['F3','A3','C4','E4','G4'],2.4,.8); s.n('str',t,['F3','C4','A4','E5'],7,.6); s.n('bass',t,'F1',6,1); s.put(t,DR['c']*1.1); s.put(t,DR['T']); s.put(t,DR['k']); s.line('vib',t+1,FOUR,.6)
    s.put(64,DR['c']*1.1); s.put(64,DR['T'])
    return s
def loop(d,bpm,chords,f,sw=0):
    s=Song(d,bpm,sw)
    for b in range(int(s.beats//4)+1): r,ch=CH[chords[b%len(chords)]]; f(s,b*4,b,m(r),ch)
    return s
def sneaky(d):
    def f(s,t,b,r,ch):
        for q,x in((0,0),(1,7),(1.5,6),(2,5),(3,3)): s.n('bass',t+q,r+12+x,.35,.6)
        s.drum(t,{'r':'....5.......5...','h':'3...4...3...4.2.'},.6)
        if b%2==0: s.line('vib',t,[(0,'A4',.5),(.5,'C5',.5),(1.5,'Ab4',.5),(3,'D5',.5)],.45,.2)
        elif b%4==3: s.line('gtr',t,[(1,'D4',.4),(1.5,'F4',.4),(2.5,'E4',.4)],.5,-.3)
    return loop(d,96,['Dm','Dm','Bbm6','A7'],f,.12)
def groove(d):
    def f(s,t,b,r,ch):
        s.drum(t,{'k':'9.....7...9.....','s':'....8.......8...','h':'6.4.6.4.6.4.6.46'},.7)
        for q,x,l in((0,0,.6),(1.25,12,.2),(1.5,10,.3),(2.5,0,.4),(3.25,7,.2),(3.5,10,.3)): s.n('bass',t+q,r+x,l,.7)
        s.n('ep',t+.5,ch,.3,.5,-.25); s.n('ep',t+2.75,ch,.5,.45,-.25)
        for q in(1,1.75,3): s.n('mute',t+q,ch[1:3],.2,.5,.35)
        if b%4==2: s.line('org',t,[(0,'A4',.4),(.5,'C5',.4),(1,'D5',.7),(2,'C5',.4),(2.5,'A4',.9)],.3,.2)
    return loop(d,104,['Dm9','Gm9','Dm9','C13'],f)
def soft(d):
    def f(s,t,b,r,ch):
        s.n('ep',t,[r+12],3.6,.45); s.n('pad',t,ch,4,.28)
        for i,k in enumerate(ch): s.n('ep',t+.5+i*.5,k,2,.32,.15)
        if b%2: s.line('ep',t,[(q[0]*1,q[1],q[2]) for q in FOUR],.36,-.1)
    return loop(d,72,['FM9','Dm9','BbM7','Csus'],f)
def puppet(d):
    def f(s,t,b,r,ch):
        for q in(0,2): s.n('uku',t+q,[r+12],.5,.7)
        for q in(1,3): s.n('uku',t+q,ch[:3],.4,.55,.2)
        s.drum(t,{'r':'....4.......4..3','k':'6.......6.......'},.45)
        s.line('whistle',t,[[(0,'C5',.7),(1,'F5',.7),(2,'E5',.4),(2.5,'C5',.9)],[(0,'D5',.7),(1,'G5',.7),(2,'F5',1.4)],[(0,'A5',.4),(.5,'G5',.4),(1,'F5',.7),(2,'D5',.4),(2.5,'E5',.9)],[(0,'F5',1.7),(3,'C5',.4),(3.5,'D5',.4)]][b%4],.35,-.15)
    return loop(d,112,['F','C','Bb','F'],f,.15)
def wolf(d):
    def f(s,t,b,r,ch):
        s.n('str',t,[r+12]+ch,4,.38); s.n('pno',t,r+12,4,.4)
        if b%2==0: s.line('pno',t,[(0,'A4',1),(1,'C5',1),(2,'F5',2)],.5,.1)
        else: s.line('pno',t,[(0,'E5',2.4),(3,'C5',1)],.45,.1)
        if b>3: s.line('str',t,[[(0,'A5',4)],[(0,'G5',4)],[(0,'F5',4)],[(0,'E5',4)]][b%4],.35)
    return loop(d,66,['Dm9','BbM7','FM9','Csus'],f)
def chase(d):
    def f(s,t,b,r,ch):
        s.drum(t,{'k':'9...9...9...9...','s':'....8.......8.55','h':'5555555555555555','T':'9.....7.........' if b%2 else '9'},.75)
        for i in range(8): s.n('bass',t+i*.5,r+12+(0,0,12,0,1,0,12,6)[i],.35,.8)
        s.n('brass',t,ch,.3,.7) ; s.n('brass',t+1.5,ch,.3,.6)
        s.line('org',t,[[(0,'D5',.25),(.5,'F5',.25),(1,'Ab5',.25),(1.5,'F5',.25),(2,'D5',.5)],[(0,'E5',.25),(.5,'G5',.25),(1,'Bb5',.25),(1.5,'G5',.25),(2,'Db5',.5)]][b%2],.4,.2)
    return loop(d,152,['Dm','A7','Bo','A7'],f)
def win(d):
    def f(s,t,b,r,ch):
        s.n('str',t,[r+12]+ch,4,.4); s.n('ep',t,ch,3,.4)
        for i in range(8): s.n('vib',t+i*.5,(ch*3)[i]+'' if 0 else m((ch*3)[i])+12*(i//len(ch)),.5,.32,.25*(-1)**i)
        if b>0: s.drum(t,{'k':'8.......7.......','b':'....6.......6...','h':'4.3.4.3.4.3.4.3.'},.55); s.n('bass',t,r,1.6,.6); s.n('bass',t+2,r+7,1.4,.5)
        s.line('brass' if b>3 else 'ep',t,[(q[0]-(b%8)*4,q[1],q[2]) for q in TUNE if (b%8)*4<=q[0]<(b%8)*4+4],.42)
    return loop(d,92,['FM9','BbM7','Dm9','C13','FM9','BbM7','Gm9','C13'],f)
def jingle(d):
    def f(s,t,b,r,ch):
        s.n('org',t,ch,.4,.45); s.n('org',t+1,ch,.4,.4); s.n('org',t+2,ch,.4,.45); s.n('org',t+3,ch,.4,.4); s.n('bass',t,r+12,.8,.7); s.n('bass',t+2,r+19,.8,.6); s.drum(t,{'k':'8.......8.......','s':'....6.......6...','h':'5...5...5...5...'},.5)
        s.line('org',t,[[(0,'C5',.4),(.5,'D5',.4),(1,'E5',.4),(2,'G5',1.5)],[(0,'A5',.7),(1,'G5',.7),(2,'E5',1.5)],[(0,'F5',.4),(.5,'E5',.4),(1,'D5',.4),(2,'F5',1.5)],[(0,'E5',.7),(1,'D5',.7),(2,'C5',1.5)]][b%4],.4,.2)
    return loop(d,116,['C','Am7','Gm9' if 0 else 'F','C'],f)
def dusk(d):
    def f(s,t,b,r,ch):
        s.drum(t,{'k':'8.......6.8.....','b':'....7.......7...','r':'..3..3....3..3..'},.5)
        for q,x,l in((0,0,1.2),(1.5,7,.4),(2.5,12,.8)): s.n('bass',t+q,r+x,l,.55)
        for i,q in enumerate((0,.75,1.5,2.25,3)): s.n('gtr',t+q,ch[i%len(ch)],1,.5,.25)
        if b%2: s.line('whistle',t,[(0,'A4',.4),(.5,'C5',.4),(1,'F5',.9),(2,'E5',1.6)],.22,-.2)
    return loop(d,92,['FM9','Dm9','BbM7','C13'],f,.1)
def court(d):
    def f(s,t,b,r,ch):
        s.drum(t,{'k':'9.......8..5....','s':'....7.......7...','h':'5.5.5.5.5.5.5.55'},.55)
        for q,x in((0,0),(1,4),(2,7),(3,9 if b%2 else 5)): s.n('bass',t+q,r+12+x,.8,.65)
        s.n('org',t+.5,ch[:3],.25,.45,.2); s.n('org',t+2.5,ch[:3],.25,.45,.2)
        if b%2==0: s.line('brass',t,[(0,'F4',.3),(.5,'F4',.3),(1,'A4',.6),(2,'C5',1)],.4)
        else: s.line('vib',t,[(0,'D5',.4),(.75,'C5',.4),(1.5,'A4',.4),(2.25,'G4',1)],.4,-.2)
    return loop(d,118,['F','Dm','Gm','C'],f,.2)
def kungfu(d):
    def f(s,t,b,r,ch):
        s.drum(t,{'k':'9..9..9...9.....','s':'....9.......9..5','h':'6.6.6.6.6.6.6.6.','T':'9...............' if b%4==0 else '.'},.7)
        for q,x in((0,0),(.75,0),(1.5,12),(2.5,10),(3,7),(3.5,10)): s.n('bass',t+q,r+x,.35,.75)
        for q in(.5,1.25,2.5,3.25): s.n('mute',t+q,['D4','A4'],.2,.6,.35)
        s.line('uku',t,[[(0,'D5',.4),(.5,'F5',.4),(1,'G5',.4),(1.5,'A5',.9),(3,'G5',.4),(3.5,'F5',.4)],[(0,'G5',.4),(.5,'F5',.4),(1,'D5',.9),(2.5,'C5',.4),(3,'D5',.9)]][b%2],.75,-.25)
        if b%4==3: s.line('brass',t,[(2,('D4','G4','A4'),.3),(2.75,('D4','G4','A4'),.3),(3.25,('D4','G4','C5'),.6)],.6)
    return loop(d,108,['Dm','Dm','Gm','Dm'],f)
def race(d):
    def f(s,t,b,r,ch):
        s.drum(t,{'k':'9...9...9...9...','s':'....7.......7...','h':'5.7.5.7.5.7.5.7.'},.5)
        for q in range(8): s.n('bass',t+q*.5,r+(12 if q%2 else 0),.3,.6)
        for q in range(16): s.n('vib',t+q*.25,ch[[0,1,2,1][q%4]],.18,.26,.3 if q%2 else -.3)
        s.line('uku',t,[[(0,'C5',.4),(.75,'E5',.4),(1.5,'G5',.9),(3,'E5',.4)],[(0,'A5',.6),(1,'G5',.4),(1.5,'E5',.9),(3,'D5',.6)],[(0,'F5',.4),(.75,'A5',.4),(1.5,'C6',.9),(3,'A5',.4)],[(0,'G5',.6),(1,'F5',.4),(2,'D5',1.4)]][b%4],.55,0)
    return loop(d,150,['C','Am','F','G'],f,.15)
def elevator(d):
    def f(s,t,b,r,ch):
        s.drum(t,{'k':'5.....4...5.....','h':'3...4...3...4...'},.35)
        for q,x in((0,0),(1.5,7),(2,12),(3.5,7)): s.n('bass',t+q,r+12+x,.6,.4)
        for q in(.5,1.5,3): s.n('org',t+q,ch[:4],.5,.32,.2)
        s.line('vib',t,[[(0,'E5',1),(1.5,'G5',.4),(2,'B5',1.6)],[(0,'A5',1),(1.5,'G5',.4),(2,'E5',1.6)],[(0,'F5',1),(1.5,'E5',.4),(2,'D5',1.6)],[(0,'G5',.6),(1,'F5',.6),(2,'D5',1.8)]][b%4],.45,-.1)
    return loop(d,104,['Cmaj7','Am7','Dm7','G7'],f,.3)
MOODS=dict(intro=intro,elevator=elevator,race=race,court=court,kungfu=kungfu,dusk=dusk,theme=theme,sneaky=sneaky,groove=groove,soft=soft,puppet=puppet,wolf=wolf,chase=chase,win=win,jingle=jingle)
