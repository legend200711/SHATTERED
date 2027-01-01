"""All music of Shadow Force 6, made from numbers: deep drums, a loud guitar, harp, strings and a choir.
The show's own idea is three rising notes, E G B (\"Shadow Force\"), and the high E that answers them (\"Rise!\")."""
import numpy as np
from scipy.signal import butter,sosfilt,sosfiltfilt,fftconvolve
SR=44100; rng=np.random.default_rng(13); NOTE={'F#':6,'C#':1,'G#':8,'D#':3,'A#':10,**{n:i for i,n in enumerate(['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'])}}
def m(n): return n if not isinstance(n,str) else 12*(int(n[-1])+1)+NOTE[n[:-1]]
hz=lambda k:440*2**((k-69)/12)
def flt(y,f,kind='low',o=2): return sosfilt(butter(o,f,kind,fs=SR,output='sos'),y)
def env(n,a,r): e=np.ones(n); q=max(1,int(a*SR)); e[:q]=np.linspace(0,1,q); q=min(n,max(1,int(r*SR))); e[-q:]*=np.linspace(1,0,q)**1.5; return e
C={}
def note(i,k,d,v):
    d=round(d*16)/16+.0625; v=round(v*5)/5 or .2; q=(i,k,d,v)
    if q in C: return C[q]
    f=hz(k); T=dict(ep=d+.5,vib=1.7,bass=d+.06,org=d+.08,gtr=min(d+.3,1.4),brass=d+.12,str=d+.9,pno=min(d+1.4,5),box=1.8,lead=d+.12,mute=.22,dist=d+.12,chug=.24,harp=2.2,choir=d+.8,taiko=1.2,pad=d+1.4,theremin=d+.25,chip=d,whistle=d+.1,uku=.8)[i]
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
    elif i in('dist','chug'):
        y=sum(((f*r*t*(1+dt))%1-.5)*g for r,g in((1,1),(1.4983,.8),(2,.7)) for dt in(-.0016,.0019)); y=np.tanh(flt(y,[90,3800],'band')*(5 if i=='dist' else 6.5)); y=flt(flt(y,[95,3400],'band'),4200)*(env(n,.004,.09) if i=='dist' else np.exp(-t/.065)*env(n,.002,.04))*.62
    elif i=='harp': y=sum(np.sin(w*h)*np.exp(-t*(.9+.8*h))/h**1.2 for h in range(1,7))*env(n,.002,.4)*.8
    elif i=='choir':
        y=np.zeros(n)
        for dt in(-.12,-.04,.05,.13): ph=2*np.pi*np.cumsum(f*2**(dt/12)*(1+.005*np.sin(2*np.pi*(5+dt)*t+dt*50)))/SR+dt*30; y+=sum(np.sin(ph*h)/h*(1+1.6*np.exp(-((f*h-620)/160)**2)+1.1*np.exp(-((f*h-1080)/200)**2)) for h in range(1,12) if f*h<5000)
        y=y*.12*env(n,.25,.75)
    elif i=='taiko': y=(np.sin(2*np.pi*(f*t+3*(1-np.exp(-t/.05))))*np.exp(-t/.28)+flt(rng.normal(size=n),900)*np.exp(-t/.03)*.8)*1.2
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

CH={'Em':('E2',['G3','B3','E4']),'C':('C2',['G3','C4','E4']),'G':('G2',['G3','B3','D4']),'D':('D2',['F#3','A3','D4']),'Am':('A2',['A3','C4','E4']),'B':('B1',['F#3','B3','D#4']),'Bm':('B1',['F#3','B3','D4']),'Em9':('E2',['G3','B3','D4','F#4']),'Cmaj':('C2',['G3','B3','E4']),
 'F':('F2',['A3','C4','F4']),'A':('A1',['A3','C#4','E4']),'E':('E2',['G#3','B3','E4']),'Gma':('G2',['F#3','B3','D4']),'Dsus':('D2',['G3','A3','D4']),'Bb':('A#1',['F3','A#3','D4']),'Fm':('F2',['G#3','C4','F4'])}
CALL=[(0,'E4',.5),(.5,'G4',.5),(1,'B4',1.4)]; RISE=(2.75,'E5',.9)
def loop(d,bpm,ch,f,sw=0):
    s=Song(d,bpm,sw)
    for b in range(int(s.beats//4)+1): r,c=CH[ch[b%len(ch)]]; f(s,b*4,b,m(r),c)
    return s
def power(s,t,r,d,v=.8): s.n('dist',t,r+12,d,v,-.35); s.n('dist',t,r+12,d,v*.95,.35)
def rock(s,t,b,r,ch,big=1):
    s.drum(t,{'k':'9..9..9.9..9..6.','s':'....9.......9..4','h':'7575757575757575','c':'9' if b%4==0 else '.'},.9*big); s.drum(t,{'T':'9.....7...6.....'},.5*big)
    for i,x in enumerate('9..99.9.9..99.99'):
        if x!='.':
            for p in(-.4,.4): s.n('chug',t+i/4,r+12,.2,.8,p)
    for q in range(8): s.n('bass',t+q/2,r+(12 if q in(3,6) else 0),.45,.8)
TUNE=[[(0,'E5',.45),(.5,'G5',.45),(1,'B5',1.4),(2.75,'E6',1)],[(0,'E5',.45),(.5,'G5',.45),(1,'C6',1.4),(2.75,'B5',1)],[(0,'D5',.7),(.75,'D5',.7),(1.5,'B4',.9),(2.5,'A4',.45),(3,'B4',.9)],[(0,'D5',1.4),(1.5,'F#5',1),(2.5,'G5',1.4)]]
PC=['Em','C','G','D']
VERSE=['Em','C','G','D','Em','C','D','B']; CHOR=['Em','C','G','D','C','D']
def theme(d):                                               # the song under the singers: 4 bars, verse 8, chorus 6, two quiet bars, chorus 6, the end
    s=Song(d,132)
    for b in range(4):
        t=b*4
        for q,x in((0,9),(1.5,6),(2,8),(3,7),(3.5,6)): s.n('taiko',t+q,'E2' if q%2==0 else 'B2',1,x/9,.2*(-1)**int(q))
        s.n('pad',t,['E3','B3'],4,.4); s.line('dist',t,[(q[0],q[1],q[2]) for q in CALL] if b%2 else [(0,'E3',2),(2,'D3',1),(3,'G3',.9)],.55,0,-12 if b%2 else 0)
        if b==3: s.drum(t,{'s':'....4.5.6.7.8999'},.9); s.n('str',t+2,['B4','D#5'],1.8,.5)
    for b in range(8): r,c=CH[VERSE[b]]; t=(4+b)*4; rock(s,t,b,m(r),c,.92); s.n('pad',t,c,4,.25)
    def chorus(at):
        for b in range(6):
            r,c=CH[CHOR[b]]; t=(at+b)*4; r=m(r); s.drum(t,{'k':'9...9.9.9...9.9.','s':'....9.......9..5','o':'5...5...5...5...','c':'9.......' if b%2==0 else '.'},.95); s.drum(t,{'T':'9..7....9.......'},.5); power(s,t,r,2.6); power(s,t+2.75,r,1.1,.75)
            for q in range(8): s.n('bass',t+q/2,r,.45,.85)
            s.n('str',t,[m(x)+12 for x in c],4,.42); s.n('choir',t,c,3.8,.3)
    chorus(12)
    for b in(18,19):
        t=b*4; s.n('pad',t,['E3','B3','F#4'],4,.5); s.line('harp',t,[(i*.5,k,1) for i,k in enumerate(['E4','G4','B4','E5','F#5','B4','G4','F#4'])],.6,.1); s.n('taiko',t,'E2',1,.8); s.n('taiko',t+2,'E2',1,.5)
        if b==19: s.drum(t,{'s':'........5.6.7899'},.9)
    chorus(20)
    t=26*4; power(s,t,m('E2'),6,.9); s.n('str',t,['E4','B4','E5','G5'],9,.6); s.n('choir',t,['E3','B3','E4','G4'],9,.6); s.n('bass',t,'E1',6,1); s.put(t,DR['c']*1.3); s.put(t,DR['T']*1.2)
    s.line('str',t+2,[(q[0],q[1],q[2]) for q in CALL],.6,0,12); s.n('str',t+4.75,'E6',4,.5); s.line('harp',t+8,[(0,'E5',1),(.5,'B5',1),(1,'E6',3)],.6)
    for q in(0,2,4,5,6,6.5,7,7.25,7.5): s.n('taiko',t+q,'E2',1,.5+q/20)
    s.n('taiko',t+8,'E2',1,1); s.put(t+8,DR['c']); return s
def force(d):                                               # the change: the same song without singers
    def f(s,t,b,r,ch): rock(s,t,b,r,ch); power(s,t,r,1.4,.6); s.line('str',t,TUNE[b%4],.62); s.line('lead',t,TUNE[b%4],.3,.2,-12); s.n('choir',t,ch,3.8,.3 if b%8>3 else .15)
    return loop(d,132,PC,f)
def fight(d):
    P=['Em','Em','C','D','Em','Em','Am','B']
    def f(s,t,b,r,ch):
        rock(s,t,b,r,ch,.95)
        if b%4==1: s.line('str',t,[(0,'B4',.4),(.75,'C5',.4),(1.5,'B4',.4),(2.25,'G4',.4),(3,'E4',.8)],.6,.15)
        elif b%4==2: s.line('brass',t,[(0,'E4',.3),(.5,'G4',.3),(1,'C5',1.2),(2.75,'B4',.3),(3.25,'G4',.6)],.55,-.15)
        elif b%4==3: s.n('brass',t,ch,.5,.6); s.n('brass',t+1.5,ch,.5,.6); s.n('brass',t+3,ch,.6,.65)
    return loop(d,144,P,f)
def giant(d):
    def f(s,t,b,r,ch):
        for q,v in((0,1),(1.5,.4),(2,.85),(3.5,.45)): s.n('taiko',t+q,'E2',1,v)
        s.n('brass',t,[r+12,r+19],1.6,.55); s.n('brass',t+2,[r+11 if b%2 else r+15,r+18],1.5,.5); s.n('bass',t,r,1.8,.8); s.n('str',t,[m('B4')+(b%2),m('E5')],3.6,.35)
        if b%2: s.line('dist',t,[(2,r+12,1.2),(3.25,r+13,.6)],.4)
    return loop(d,84,['Em','F','Em','C'],f)
def chase(d):
    def f(s,t,b,r,ch):
        s.drum(t,{'k':'9.....9.9.......','s':'....7.......7.35','h':'6464646464646464'},.7); s.drum(t,{'T':'8..6..8.....6...'},.5)
        for q in range(16): s.n('chug',t+q/4,r+12+(12 if q%8==6 else 0),.18,.55 if q%4 else .75,.35*(-1)**q)
        s.line('str',t,[(q/2,[ch[0],ch[1],ch[2],ch[1]][q%4],.4) for q in range(8)],.42,.2,12)
        if b%4==3: s.n('brass',t+2,ch,.4,.5); s.n('brass',t+3,ch,.7,.55)
    return loop(d,150,['Em','Em','C','D'],f)
def dread(d):
    def f(s,t,b,r,ch):
        s.n('pad',t,['E2','B2','F3' if b%2 else 'G3'],4,.55); s.n('choir',t,['E3','F3'] if b%4==3 else ['E3','B3'],4,.32); s.n('taiko',t,'E1',1,.6); s.n('taiko',t+.6,'E1',1,.35)
        if b%2==0: s.line('harp',t+1,[(0,'B5',1),(1,'C6',1),(2,'B5',1.5)],.35,.3)
    return loop(d,66,['Em'],f)
def mystery(d):
    def f(s,t,b,r,ch):
        s.n('pad',t,ch,4,.34); s.line('harp',t,[(i/2,k,1) for i,k in enumerate([ch[0],ch[1],ch[2],ch[1]]*2) if i!=5],.42,.15)
        if b%2: s.line('harp',t,[(1,'B5',1),(1.5,'A#5',1),(2.5,'F#5',1.5)],.4,-.25)
        if b%4==0: s.n('bass',t,r,3.5,.45)
    return loop(d,76,['Em','C','Em','F'],f)
def town(d):
    def f(s,t,b,r,ch):
        s.drum(t,{'k':'7.....6.7.......','b':'....6.......6...','h':'4.3.4.3.4.3.4.34'},.6)
        for q in(0,.75,1.5,2.5,3.25): s.n('gtr',t+q,ch,.7,.42,-.25)
        for q,x in((0,0),(1.5,7),(2,12),(3,7)): s.n('bass',t+q,r+x,.5,.6)
        s.line('whistle',t,[[(0,'B4',.7),(1,'D5',.7),(2,'G5',1.4)],[(0,'F#5',.7),(1,'D5',.7),(2,'A4',1.6)],[(0,'C5',.4),(.5,'E5',.4),(1,'G5',.9),(2,'E5',1.4)],[(0,'D5',.7),(1,'E5',.4),(1.5,'F#5',.4),(2,'G5',1.6)]][b%4],.3,.2)
    return loop(d,116,['G','D','C','G'],f)
def school(d):
    def f(s,t,b,r,ch):
        s.drum(t,{'r':'5...4..45...4...','k':'6.......6.......','h':'..3...3...3...3.'},.5)
        for q,x in((0,0),(1,7),(2,4 if b%4!=1 else 3),(3,7)): s.n('bass',t+q,r+12+x,.35,.55)
        for q in(.5,1.5,2.5,3.5): s.n('mute',t+q,[m(k)+12 for k in ch[1:]],.2,.5,.3)
        if b%2==0: s.line('vib',t,[(0,'D5',.4),(.5,'E5',.4),(1,'D5',.4),(2,'B4',.7),(3,'G4',.7)],.36,-.2)
    return loop(d,108,['G','Em','C','D'],f,.18)
def slice_(d):                                              # the jukebox at Starlight Slice
    def f(s,t,b,r,ch):
        s.drum(t,{'k':'8.......8..6....','s':'....7.......7...','h':'5..55..55..55..5'},.55)
        for q,x in((0,0),(1,4),(2,7),(3,9)): s.n('bass',t+q,r+12+x,.8,.6)
        for q in(.5,1.5,2.5,3.5): s.n('ep',t+q,[m(k)+12 for k in ch],.3,.4,.2)
        s.line('org',t,[[(0,'G4',.4),(.75,'B4',.4),(1.5,'D5',1.2),(3,'E5',.6)],[(0,'D5',.7),(1,'B4',1.4)],[(0,'E5',.4),(.75,'G5',.4),(1.5,'E5',1.2),(3,'C5',.6)],[(0,'D5',.4),(.75,'C5',.4),(1.5,'A4',1.8)]][b%4],.26,-.2)
    return loop(d,124,['G','Em','C','D'],f,.3)
def lonely(d):
    def f(s,t,b,r,ch):
        s.n('pno',t,r+12,3.8,.42); s.n('pad',t,ch,4,.22)
        s.line('pno',t,[[(1,'B4',1),(2,'D5',2)],[(1,'E5',1),(2,'B4',2)],[(1,'G4',1),(2,'C5',1),(3,'B4',1)],[(1,'A4',3)]][b%4],.42,.1)
    return loop(d,70,['Gma','Em9','Cmaj','Dsus'],f)
def promise(d):                                             # what they mean to each other
    def f(s,t,b,r,ch):
        s.n('str',t,[r+12]+ch,4,.34); s.line('harp',t,[(i/2,k,1) for i,k in enumerate((ch+ch[::-1]+ch)[:8])],.34,.15)
        s.line('pno',t,[[(0,'B4',1),(1,'D5',1),(2,'G5',2)],[(0,'F#5',1.5),(1.5,'D5',2)],[(0,'E5',1),(1,'G5',1),(2,'B5',2)],[(0,'A5',1.5),(1.5,'F#5',2.2)]][b%4],.48,-.1)
        if b>3: s.line('str',t,[[(0,'G5',4)],[(0,'A5',4)],[(0,'B5',4)],[(0,'A5',4)]][b%4],.3)
    return loop(d,72,['Gma','D','Cmaj','D'],f)
def onyx(d):                                                # the cat walks in: double bass on tiptoe
    def f(s,t,b,r,ch):
        for q,x in((0,0),(.75,3),(1.5,7),(2.25,6),(3,5),(3.5,3)): s.n('bass',t+q,r+12+x,.28,.7)
        s.drum(t,{'r':'....4.......4..2','h':'3..33..33..33..3'},.55)
        if b%2: s.line('vib',t,[(.5,'E5',.4),(1,'G5',.4),(1.75,'A#5',.4),(2.5,'B5',.9)],.42,.25)
    return loop(d,104,['Em','Em','Am','Em'],f,.3)
def cabin(d):
    def f(s,t,b,r,ch):
        s.line('harp',t,[(0,ch[0],1),(1,ch[1],1),(1.5,ch[2],1),(2.5,ch[1],1),(3,m(ch[2])+7,1)],.5,.1); s.n('pad',t,ch,4,.22); s.n('gtr',t,r+12,2,.4)
        if b%2: s.line('whistle',t,[(0,'B4',.9),(1,'D5',.4),(1.5,'E5',1.9)],.18,-.2)
    return loop(d,80,['Em9','Gma','Cmaj','D'],f)
def old(d):                                                 # what Sensei remembers
    def f(s,t,b,r,ch):
        s.n('pad',t,[r+12]+ch,4,.36)
        s.line('harp',t,[[(0,'E5',1),(1,'D5',1),(2,'B4',2)],[(0,'G4',1),(1,'A4',1),(2,'B4',2)],[(0,'E5',1),(1,'G5',1),(2,'F#5',2)],[(0,'D5',1),(1,'A4',3)]][b%4],.5,.1); s.n('harp',t,r+12,2,.4)
    return loop(d,60,['Em9','Cmaj','Gma','Dsus'],f)
def wonder(d):
    def f(s,t,b,r,ch):
        s.n('str',t,[m(k)+12 for k in ch],4,.36); s.n('choir',t,ch,4,.22)
        for i in range(16): s.n('harp',t+i/4,m((ch*3)[i%6])+12*(1+i%6//3),.6,.36,.4*np.sin(i))
        if b%2: s.line('vib',t,[(0,'B5',.7),(1,'D6',.7),(2,'G6',1.4)],.32,.1)
        s.n('bass',t,r,3.6,.45)
    return loop(d,84,['Cmaj','D','Gma','Em9'],f)
def comic(d):
    def f(s,t,b,r,ch):
        for q,x in((0,0),(1,7),(2,0),(3,7)): s.n('bass',t+q,r+12+x,.25,.65)
        for q in(.5,1.5,2.5,3.5): s.n('uku',t+q,ch,.3,.6,.2)
        s.drum(t,{'r':'....5.......5.55'},.5)
        s.line('pno' if b%4<2 else 'vib',t,[[(0,'E5',.3),(.5,'D#5',.3),(1,'E5',.3),(2,'B4',.6)],[(0,'G4',.3),(.5,'A4',.3),(1,'A#4',.3),(1.5,'B4',.9)],[(0,'C5',.3),(.5,'B4',.3),(1,'C5',.3),(2,'G4',.6)],[(1,'F#4',.3),(1.5,'G4',.3),(2,'E4',.9)]][b%4],.4,-.2)
    return loop(d,112,['Em','B','C','B'],f,.2)
def hope(d):
    def f(s,t,b,r,ch):
        s.n('str',t,[r+12]+ch,4,.36); s.n('pno',t,ch,1.8,.42); s.n('pno',t+2,ch,1.8,.38); s.n('bass',t,r,3.6,.5)
        if b>1: s.line('pno',t,[[(0,'E5',1),(1,'G5',1),(2,'B5',2)],[(0,'E5',1),(1,'G5',1),(2,'A5',2)],[(0,'D5',1),(1,'G5',1),(2,'B5',2)],[(0,'A5',2),(2,'F#5',2)]][b%4],.4,.1)
        if b>7: s.n('taiko',t,'E2',1,.35); s.n('taiko',t+2.5,'E2',1,.3)
    return loop(d,76,['Em9','Cmaj','Gma','D'],f)
def rise(d):                                                # it grows until somebody shouts
    s=Song(d,120); n=max(1,s.beats)
    for q in range(int(n)): u=q/n; s.n('taiko',q,'E2',1,.35+.65*u); s.n('taiko',q+.5,'B2',1,.2+.5*u); [s.n('str',q+j/4,m(['E4','G4','B4','E5'][(q+j)%4])+(12 if u>.6 else 0),.25,.3+.4*u,.3*(-1)**j) for j in range(4)]
    s.n('choir',0,['E3','B3','E4'],n,.4); s.n('pad',0,['E2','B2','G3'],n,.4)
    for i in range(4): s.n('brass',n*(.3+.17*i),[m('E3')+i*2,m('B3')+i*2],n*.16,.35+.12*i)
    return s
def dawn(d):
    def f(s,t,b,r,ch):
        s.n('str',t,[r+12]+ch+[m(ch[2])+12],4,.5); s.n('bass',t,r,3.8,.6); s.n('choir',t,ch,4,.28)
        for i in range(8): s.n('harp',t+i/2,m((ch*3)[i])+12*(i//3 if i<6 else 1),.8,.42,.3*(-1)**i)
        s.line('brass',t,[[(0,'B4',1),(1,'D5',1),(2,'G5',2)],[(0,'F#5',1.5),(1.5,'E5',.5),(2,'D5',2)],[(0,'E5',1),(1,'G5',1),(2,'C6',2)],[(0,'B5',2),(2,'A5',2)]][b%4],.42)
    return loop(d,84,['G','D','C','D'],f)
def endsting(d):
    s=Song(d,60); s.n('pad',0,['E2','B2'],d,.6); s.n('choir',2.4,['E3','F3','B3'],d-2,.5); s.line('harp',0,[(1,'B4',2),(2.5,'C5',2),(4,'B4',2),(6,'G5',2),(7.5,'F#5',2),(9,'F5',3)],.45); s.n('str',6,['B4','C5'],6,.5); s.n('taiko',9.2,'E1',1,1); s.n('brass',9.2,['E2','A#2','E3'],2.4,.7); return s
def tag(d):
    s=Song(d,132); power(s,0,m('E2'),3,.9); s.n('taiko',0,'E2',1,1); s.put(0,DR['c']); s.line('str',0,CALL,.7,0,12); s.n('str',2.75,'E6',4,.6); s.n('choir',2.75,['E3','B3','E4','G4'],5,.6); s.n('taiko',2.75,'E2',1,1); power(s,2.75,m('E2'),5,.8); s.put(2.75,DR['c']); return s
def training(d):                                            # the song from the opening, played by somebody who is still learning it
    def f(s,t,b,r,ch):
        r0=np.random.default_rng(b); L=[(q+float(r0.uniform(-.05,.07)),(k if r0.random()>.13 else 'F4'),l*.8) for q,k,l in TUNE[b%4]]
        s.line('harp' if b%8<4 else 'uku',t,L,.75); s.line('vib',t,[(q,k,l) for q,k,l in L[::2]],.3,.2,12)
        for q in(0,1.02,2,2.96): s.n('bass',t+q,r+12+(7 if q>.5 and q<1.5 else 0),.3,.6)
        for q in(.5,1.53,2.5,3.5): s.n('uku',t+q,ch,.25,.5,.2)
        s.drum(t,{'k':'7.......7.......','s':'....5.......5..4' if b%4<3 else '....5...5.5.5555','r':'4.4.4.4.4.4.4.4.'},.6)
    return loop(d,116,PC,f)
def descent(d):
    def f(s,t,b,r,ch):
        s.n('str',t,ch,3.9,.3); s.n('choir',t,ch,3.9,.16+.03*min(b,4))
        for q in range(8): s.n('harp',t+q/2,m(ch[q%3])+12*(q//3%2),.5,.34,.3*(-1)**q)
        s.n('bass',t,r+12-min(b,4)*0,3.6,.4)
    return loop(d,96,['Em','D','C','B'],f,.3)
def beat(d):                                                 # what the lights in the hallway dance to
    def f(s,t,b,r,ch):
        s.drum(t,{'k':'9...9...9...9...','s':'....8.......8...','h':'5.5.7.5.5.5.7.55'},.9); s.line('chip',t,TUNE[b%4],.4)
        for q in range(8): s.n('bass',t+q/2,r+12+(12 if q%2 else 0),.3,.7)
    return loop(d,126,PC,f)
def sneak(d):
    def f(s,t,b,r,ch):
        for q,x in((0,0),(1,3),(2,5),(3,6)): s.n('bass',t+q,r+12+x,.2,.6)
        for q in(.5,1.5,2.5): s.n('mute',t+q,r+24+(7 if q>1 else 3),.2,.5,.3)
        s.drum(t,{'h':'3...3...3...3.3.'},.5)
        if b%2: s.line('vib',t,[(0,'E5',.3),(.75,'F5',.3),(1.5,'E5',.3),(2.25,'B4',.9)],.3,.2)
    return loop(d,108,['Em','Em','C','B'],f)
def party(d):                                               # the band in the square on Halloween
    def f(s,t,b,r,ch):
        s.drum(t,{'k':'9.....9.9.......','s':'....9.......9..5','h':'7.57.7.57.57.7.5','p':'....6.......6...'},.8)
        for q,x in enumerate([0,4 if ch[1][0]+ch[1][1:] not in('G3',) else 3,7,9,10,9,7,4]): s.n('bass',t+q/2,r+12+x,.42,.75)
        for q in(.5,1.5,2.5,3.5): s.n('org',t+q,ch,.3,.5,.2)
        s.n('gtr',t+1,ch,.3,.5,-.3); s.n('gtr',t+3,ch,.3,.5,-.3)
        if b%8<4: s.line('brass',t,[[(0,'E4',.4),(.5,'G4',.4),(1,'A4',.4),(1.5,'A#4',.4),(2,'B4',1.2)],[(0,'E5',.4),(.5,'D5',.4),(1,'B4',.9),(2.5,'A4',.4),(3,'G4',.8)],[(0,'A4',.4),(.5,'C5',.4),(1,'E5',.9),(2,'C5',.4),(2.5,'A4',.9)],[(0,'B4',.4),(.5,'A4',.4),(1,'G4',.4),(1.5,'F#4',.4),(2,'E4',1.5)]][b%4],.5,-.1)
        else: s.line('theremin',t,[[(0,'B5',1.4),(1.5,'A5',.4),(2,'G5',1.6)],[(0,'E5',1),(1,'G5',1),(2,'A#5',1.8)],[(0,'A5',1.4),(1.5,'C6',.4),(2,'A5',1.6)],[(0,'B5',.9),(1,'F#5',.9),(2,'E5',1.8)]][b%4],.28,.15)
    return loop(d,148,['Em','Em','Am','Em','Em','C','Am','B'],f,.28)
def waltz(d):                                               # the Mask Maker: very polite, three steps at a time
    s=Song(d,104); P=['Em','Em','Am','Em','F','Em','B','Em']
    for b in range(int(s.beats//3)+1):
        t=b*3; r,c=CH[P[b%8]]; r=m(r); s.n('bass',t,r+12,.8,.5); s.n('pad',t,c,3,.24)
        for q in(1,2): s.n('box',t+q,[m(k)+12 for k in c],.5,.3,.25)
        s.line('box',t,[[(0,'B5',1),(1,'E6',1),(2,'D#6',.9)],[(0,'E6',1.9),(2,'B5',.9)],[(0,'C6',1),(1,'A5',1),(2,'E5',.9)],[(0,'G5',2.8)],[(0,'A5',1),(1,'C6',1),(2,'F6',.9)],[(0,'E6',1.4),(1.5,'D#6',.4),(2,'E6',.9)],[(0,'F#5',1),(1,'A5',1),(2,'D#6',.9)],[(0,'E5',2.6)]][b%8],.6,-.1)
        if b%8>3: s.n('theremin',t,['C5','B4','A4','E4'][b%4],2.7,.2)
    return s
def green(d):                                               # the one who stands alone
    def f(s,t,b,r,ch):
        s.drum(t,{'T':'9..6..8.9..6..8.','k':'9.......9.......','h':'5.7.5.7.5.7.5.7.'},.75); s.n('bass',t,r,1.8,.8); s.n('bass',t+2,r,1.8,.7)
        for q in range(8): s.n('gtr',t+q/2,[ch[q%3],m(ch[(q+1)%3])+12],.5,.55,.3*(-1)**q)
        for q in range(16): s.n('str',t+q/4,m(ch[q%3])+12,.22,.4 if q%4 else .6,-.2)
        s.line('whistle',t,[[(0,'B4',.5),(.5,'E5',1.5),(2,'F#5',.5),(2.5,'G5',1.4)],[(0,'F#5',.5),(.5,'D5',1.5),(2,'A4',1.9)],[(0,'C5',.5),(.5,'E5',1.5),(2,'G5',.5),(2.5,'A5',1.4)],[(0,'B5',2.8),(3,'F#5',.9)]][b%4],.55,.1)
        if b>3: s.n('choir',t,ch,3.9,.3); s.n('brass',t,[r+12,r+19],3.6,.3)
    return loop(d,138,['Em','D','C','Bm'],f)
MOODS={k.strip('_'):v for k,v in dict(party=party,waltz=waltz,green=green,beat=beat,sneak=sneak,training=training,descent=descent,theme=theme,force=force,fight=fight,giant=giant,chase=chase,dread=dread,mystery=mystery,town=town,school=school,slice=slice_,lonely=lonely,promise=promise,onyx=onyx,cabin=cabin,old=old,wonder=wonder,comic=comic,hope=hope,rise=rise,dawn=dawn,endsting=endsting,tag=tag).items()}
# what they sing: (beat, how long, notes, word); v = verse voices, a = everybody, r = the answer
W=lambda at,who,*q:[(at*4+b,d,n.split(),w,who) for b,d,n,w in q]
SONG=W(4,'v',(0,.5,'E4','When'),(.5,.5,'E4','the'),(1,1,'G4','lights'),(2,.5,'F#4','go'),(2.5,1,'E4','out'),(3.5,.5,'D4','and'),(4,.5,'E4','the'),(4.5,1,'G4','cold'),(5.5,.5,'A4','comes'),(6,1.75,'B4','near'))+\
W(6,'v',(0,.5,'B4',"There's"),(.5,.5,'A4','a'),(1,1,'G4','part'),(2,.5,'F#4','of'),(2.5,1,'E4','you'),(3.5,.5,'D4','that'),(4,.5,'E4','has'),(4.5,1,'F#4','no'),(5.5,2.2,'E4','fear'))+\
W(8,'v',(0,.5,'E4','Stand'),(.5,.5,'G4','up'),(1,1,'B4','tall'),(2,.5,'A4','when'),(2.5,.5,'G4','the'),(3,1.4,'A4','dark'),(4.5,2.7,'A4 C5','arrives'))+\
W(10,'v',(0,.95,'D5','Five'),(1,.95,'B4','hearts'),(2,.95,'D5','one'),(3,1.2,'B4','light'))+W(10,'a',(4.5,1,'C5 D5','Shadows'),(5.5,2.3,'E5','rise'))+\
sum([W(c,'a',(0,1,'E4 G4','Shadow'),(1,1.6,'B4','Force'),(4,1,'E4 G4','Shadow'),(5,1.6,'C5','Force'))+W(c,'r',(2.75,1.1,'E5','Rise'),(6.75,1.1,'E5','Rise'))+W(c+2,'a',(0,1.5,'D5 D5 B4','Nobody'),(1.5,1,'A4','stands'),(2.5,.5,'G4','in'),(3,.5,'A4','the'),(3.5,1.4,'B4','dark'),(5,2.7,'F#4 G4','alone'))+W(c+4,'a',(0,1.5,'G4 A4','Shadow'),(1.5,1.5,'B4','Force'),(3,4.6 if c==12 else 7,'E5','Six')) for c in(12,20)],[])
