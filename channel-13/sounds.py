"""Every sound of the station, made from numbers. S['door'] gives the sound; stereo or mono, 44100 a second."""
import numpy as np
from scipy.signal import butter,sosfilt,sosfiltfilt
from band import SR,note,m,DR,flt
rng=np.random.default_rng(3); T=lambda d:np.arange(int(d*SR))/SR; nz=lambda t:rng.normal(size=len(t)); band=lambda y,a,b:flt(y,[a,b],'band')
def seq(*q):                                                 # (when, sound, loudness)
    n=max(int(t*SR)+len(y) for t,y,g in q); o=np.zeros(n)
    for t,y,g in q: i=int(t*SR); o[i:i+len(y)]+=y*g
    return o
def sweep(d,a,b,k=1): t=T(d); f=a*(b/a)**((t/d)**k); return np.sin(2*np.pi*np.cumsum(f)/SR)
def wh(d,a,b,q=.5):                                          # wind passing by
    t=T(d); y=nz(t); o=np.zeros(len(t)); L=24
    for i in range(L): c=a*(b/a)**(i/L); w=np.exp(-((t/d*L-i)/2.2)**2); o+=flt(y,[c*.7,min(c*1.4,18000)],'band')*w
    return o*np.sin(np.pi*np.clip(t/d,0,1))**q
def thud(f=70,d=.3): t=T(d); return np.sin(2*np.pi*f*(t+.02*(1-np.exp(-t/.03))))*np.exp(-t/(d*.3))+band(nz(t),200,1200)*np.exp(-t/.015)*.4
def click(f=2500,d=.03): t=T(d); return band(nz(t),f*.6,f*1.5)*np.exp(-t/(d*.2))
def chord(i,ks,d,v,gap=0): return seq(*[(j*gap,note(i,m(k),d,v),.5) for j,k in enumerate(ks)])
def creak(d,f=300): t=T(d); p=np.cumsum(f*(1+.5*np.sin(t*5)+.25*np.sin(t*23)))/SR; return band(np.sign(np.sin(2*np.pi*p*.13))*nz(t)*.5+np.sin(2*np.pi*p)*.3,250,2500)*np.sin(np.pi*t/d)*.5
def hop(): return sweep(.22,260,820)*np.exp(-T(.22)/.09)
S={}; D=lambda f:S.__setitem__(f.__name__.strip('_'),f())
@D
def tada(): return seq((0,chord('brass',['F4','A4','C5'],.12,.8),.6),(.17,chord('brass',['F4','A4','C5','F5'],.7,.9),.7),(.17,DR['c'],.4))
@D
def sting(): return seq((0,chord('brass',['D4','Ab4','B4','F5'],.5,1),1),(0,DR['T'],.8),(0,chord('str',['D5','Eb5','A5'],.6,.8),.8))
@D
def sting2(): return seq((0,chord('str',['D5','Eb5','Ab5'],1.6,.7),1),(0,note('bass',26,2,.9),.7),(0,chord('theremin',['A5'],1.2,.5),.25))
@D
def paper(): t=T(.4); return band(nz(t),1800,8000)*(np.abs(np.sin(t*38))**3)*np.exp(-t/.18)*.5
@D
def keys(): return seq(*[(i*.045+rng.uniform(0,.03),np.sin(2*np.pi*(3400+rng.uniform(0,2600))*T(.16))*np.exp(-T(.16)/.03),.22) for i in range(9)])
@D
def lampbuzz(): t=T(1.4); return (np.sign(np.sin(2*np.pi*120*t))*.1+band(nz(t),2000,6000)*.12)*(np.sin(t*31)>.1)*np.exp(-t/.5)
@D
def door(): return seq((0,click(900,.08),.5),(.05,creak(.7,240),.8),(.75,thud(85,.35),.6))
@D
def doorslam(): return seq((0,thud(60,.5),1.3),(0,click(700,.15),1),(.09,thud(90,.2),.4))
@D
def echo(): return np.zeros(100)
@D
def clunk(): return seq((0,click(1300,.05),.9),(.03,thud(110,.2),.8),(.12,band(nz(T(.7)),110,130)*np.exp(-T(.7)/.3),.8))
@D
def plink(): return seq((0,note('vib',m('E5'),.3,.7),.4),(.13,note('vib',m('C5'),.3,.7),.4),(.26,note('vib',m('Ab4'),.6,.7),.45))
@D
def boxopen(): return seq((0,creak(.5,360),.6),(.45,thud(140,.2),.4),(.1,S['paper'],.5))
@D
def whip(): return wh(.5,500,7000)*.7
@D
def button(): return seq((0,click(2200,.03),.9),(.05,sweep(.09,880,880)*.4,.5),(.15,sweep(.12,1320,1320)*.4,.5))
@D
def onair(): return seq((0,sweep(.12,784,784)*np.exp(-T(.12)/.09),.4),(.14,sweep(.4,1047,1047)*np.exp(-T(.4)/.18),.45))
@D
def boing(): t=T(.45); return np.sin(2*np.pi*np.cumsum(190+150*np.sin(t*42)*np.exp(-t/.16)+260*t)/SR)*np.exp(-t/.16)*.6
@D
def flutter(): return seq(*[(i*.075,band(nz(T(.07)),400,2600)*np.sin(np.pi*T(.07)/.07)**2,.5*(1-i/12)) for i in range(9)])
@D
def flip(): return seq((0,click(1800,.04),1),(.09,click(1300,.05),1.1),(.1,thud(150,.12),.5),(.5,note('vib',m('A5'),1,.5),.3))
@D
def twoam(): t=T(3.4); return (sweep(3.4,42,58)*.7+flt(nz(t),400)*.9)*np.sin(np.pi*np.clip(t/3.4,0,1))**.7+seq((0,chord('pad',['D2','A2','D3','Ab3'],3,.8),.9),(.2,chord('theremin',['D5'],1.8,.4),.16),(3.39,np.zeros(5),0))[:len(t)]
@D
def peel(): return seq((0,wh(2.2,150,2600,.8),.9),(0,sweep(2.2,55,190,2)*np.sin(np.pi*T(2.2)/2.2),.5),(2,thud(48,.6),1.1))
@D
def run(): return seq(*[(i*.082+rng.uniform(0,.03),thud(110+rng.uniform(0,60),.1),.35) for i in range(22)])
@D
def powerup(): return seq((0,sweep(1.2,60,240)*np.linspace(.2,1,len(T(1.2)))*.5,1),(1.0,click(1500,.1),.8))
@D
def growl(): t=T(1.5); return band((nz(t)*.6+np.sign(np.sin(2*np.pi*52*t)))*(.6+.4*np.sin(2*np.pi*27*t)),70,520)*np.sin(np.pi*t/1.5)*.9
@D
def paw(): return seq(*[(i*.27,thud(75,.16),.45) for i in range(6)])
@D
def whine(): t=T(1.0); return np.sin(2*np.pi*np.cumsum(620+190*np.sin(np.pi*t/.9)+9*np.sin(t*44))/SR)*np.sin(np.pi*t/1.0)**1.4*.22
@D
def chime(): return seq(*[(i*.12,note('vib',m(k),1,.6),.4) for i,k in enumerate(['A5','C6','F6','E6'])])
@D
def poof(): return seq((0,wh(.5,900,250),.8),(.1,S['chime'],.35))
@D
def poofbig(): return seq((0,wh(2.4,250,5000,.7),.8),*[(.25+i*.13,note('vib',m(k),1.4,.6),.34) for i,k in enumerate(['F4','A4','C5','E5','F5','A5','C6','E6','F6'])])
@D
def flame(): return seq((0,wh(.7,180,900),1),(.1,thud(90,.3),.5),(.25,chord('vib',['F5','A5','C6'],1.4,.7,.07),.6))
@D
def tvon(): return seq((0,click(1600,.05),1),(.05,sweep(.9,9000,15000)*.04,1),(.05,band(nz(T(.5)),900,8000)*np.exp(-T(.5)/.14)*.4,1))
@D
def ding(): return np.sin(2*np.pi*2093*T(1.2))*np.exp(-T(1.2)/.3)*.35+np.sin(2*np.pi*4190*T(1.2))*np.exp(-T(1.2)/.12)*.14
@D
def notes4(): return seq(*[(t*.62,note('pno',m(k),d*.62,.7),.75) for t,k,d in((0,'A4',1),(1,'C5',1),(2,'F5',1),(3,'E5',4))])
@D
def notes4b(): return seq(*[(t*.62,note('pno',m(k),d*.62,.5),.7) for t,k,d in((0,'A4',1),(1,'C5',1),(2,'F5',1))],(1.86,note('pno',m('E5'),2,.4),.6))
@D
def phone(): t=T(1.1); y=(np.sin(2*np.pi*1180*t)+np.sin(2*np.pi*1420*t))*(np.sin(2*np.pi*22*t)>0)*.16*np.minimum(1,(1.1-t)/.3); return y
@D
def hangup(): return seq((0,click(1500,.05),1),(.3,np.sin(2*np.pi*440*T(.35))*.09,1))
@D
def gavel(): return seq((0,thud(210,.12)+0,1.2),(0,click(900,.05),1.3),(.2,thud(210,.12),.9),(.2,click(900,.05),1))
@D
def pop(): return seq((0,sweep(.12,300,1400)*np.exp(-T(.12)/.05),.9),(.05,click(1500,.04),.8))
@D
def rumble(): t=T(1.8); return flt(nz(t),130)*np.sin(np.pi*t/1.8)*3.2+np.sin(2*np.pi*38*t)*np.sin(np.pi*t/1.8)*.4
@D
def gush(): t=T(3.2); return (band(nz(t),160,900)*(.7+.3*np.sin(t*17))+sum(np.sin(2*np.pi*np.cumsum(180+120*np.sin(t*f)+0*t)/SR)*(np.sin(t*f*1.7)>.6) for f in(9,13.7,21))*.10)*np.sin(np.pi*t/3.2)**.6*.9
@D
def splat(): return seq((0,thud(80,.3),1),(0,band(nz(T(.5)),250,2200)*np.exp(-T(.5)/.1),.8),(.12,sweep(.18,500,200)*.3,.6))
@D
def gong(): t=T(3.5); return sum(np.sin(2*np.pi*f*t*(1+.002*np.exp(-t*3)))*g*np.exp(-t/d) for f,g,d in((98,.5,1.4),(147,.3,1.1),(233,.35,.9),(311,.22,.7),(466,.18,.5),(702,.1,.3)))*np.minimum(1,t/.02)
@D
def whoosh(): return wh(.32,300,5200)*.9
@D
def filmbreak(): return seq(*[(i*.045,click(1500+i*120,.02),1-i*.07) for i in range(11)],(.5,sweep(.5,400,60)*.35,1),(.5,click(700,.1),1))
@D
def cluck(): return seq(*[(t0,sweep(.09,520,900 if i<3 else 1300)*np.exp(-T(.09)/.05)+.3*band(nz(T(.09)),800,2600)*np.exp(-T(.09)/.03),.55) for i,t0 in enumerate((0,.13,.26,.42))])
@D
def roar(): t=T(1.1); return band(np.sign(np.sin(2*np.pi*np.cumsum(95+60*np.sin(np.pi*t/1.1))/SR))*.6+nz(t)*.7,90,900)*np.sin(np.pi*t/1.1)**.7*1.1
@D
def groan(): t=T(1.4); return band(np.sign(np.sin(2*np.pi*np.cumsum(88+18*np.sin(t*4))/SR)),150,900)*np.sin(np.pi*t/1.4)*.5
@D
def clap(): return seq((0,click(1800,.05),1.6),(0,thud(300,.08),.6))
@D
def blip(): return np.sin(2*np.pi*1568*T(.3))*np.exp(-T(.3)/.1)*.3
@D
def checker(): return seq((0,click(1700,.04),1.1),(0,thud(260,.07),.6))
@D
def mew(): t=T(.42); f=620+260*np.sin(np.pi*np.minimum(1,t/.42)); return sum(np.sin(2*np.pi*np.cumsum(f*k)/SR)/k**1.4 for k in(1,2,3))*np.sin(np.pi*t/.42)**.7*.3
@D
def caw(): return seq(*[(i*.3,band(np.sign(np.sin(2*np.pi*np.cumsum(430-90*T(.22)/.22)/SR))*.5+nz(T(.22))*.5,500,2600)*np.sin(np.pi*T(.22)/.22)**.5*.6,1) for i in(0,1)])
@D
def knock3(): return seq(*[(i*.42,thud(150,.2),1.1) for i in range(3)],*[(i*.42,click(620,.05),.9) for i in range(3)])
@D
def busstart(): t=T(2.2); f=np.interp(t,[0,.25,.5,.75,1,2.2],[60,90,60,95,70,48]); a=np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*.4+flt(nz(t),400)*1.4; return flt(a,700)*np.interp(t,[0,.05,1.9,2.2],[0,1,.7,0])*.9
@D
def brakes(): t=T(1.3); return band(nz(t),1800,3400)*np.exp(-t/.5)*.5+np.sin(2*np.pi*np.cumsum(np.interp(t,[0,1.3],[1900,900]))/SR)*np.exp(-t/.4)*.12+flt(nz(t),200)*np.exp(-t/.6)*1.2
@D
def busdoor(): return seq((0,band(nz(T(.7)),1200,6000)*np.exp(-T(.7)/.25)*.5,1),(.55,thud(120,.25),.9))
@D
def phonefar(): x=flt(S['phone'],900)*.5; return seq((0,x,1),(.23,x,.35),(.5,x,.15))
@D
def owl(): t=T(1.6); e=lambda a,b:np.clip((t-a)/.06,0,1)*np.clip((b-t)/.12,0,1); return np.sin(2*np.pi*np.cumsum(330+14*np.sin(2*np.pi*5*t)-30*t)/SR)*(e(0,.32)+e(.5,.65)+e(.78,1.35))*.4
@D
def doorslow(): return seq((0,creak(1.3,190),.7),(.35,creak(.8,260),.3))
@D
def glitchbig(): t=T(1.1); return (np.sign(np.sin(2*np.pi*np.cumsum(np.repeat(np.random.RandomState(4).uniform(80,1500,23),2200)[:len(t)])/SR))*.16+nz(t)*.2)*np.exp(-t/.7)
@D
def hold1(): return seq((0,np.sin(2*np.pi*784*T(.9))*np.exp(-T(.9)/.3),.35),(.22,np.sin(2*np.pi*587*T(1.2))*np.exp(-T(1.2)/.4),.4),(0,wh(.5,2200,400),.4))
@D
def holdmusic(): return seq(*[(i*.2,np.sin(2*np.pi*f*T(.34))*np.exp(-T(.34)/.13),.3) for i,f in enumerate([523,659,784,659,880,784,659,523])])
@D
def unhold(): return seq((0,wh(.7,300,3000),.7),*[(.1+i*.07,np.sin(2*np.pi*f*T(.7))*np.exp(-T(.7)/.25),.2) for i,f in enumerate([523,659,784,1047,1319])])
@D
def notes5(): return seq(*[(t*.62,note('pno',m(k),d*.62,.75),.8) for t,k,d in((0,'A4',1),(1,'C5',1),(2,'F5',1),(3,'E5',1.6),(4.6,'A5',4),(4.6,'F4',4),(4.6,'C5',4))])
@D
def horn(): t=T(.9); return flt(sum(np.sign(np.sin(2*np.pi*f*t)) for f in(311,392))*.2,1500)*np.minimum(1,t/.03)*np.minimum(1,(.9-t)/.1)
@D
def tvoff(): t=T(.6); return np.sin(2*np.pi*np.cumsum(np.interp(t,[0,.25,.6],[2400,300,60]))/SR)*np.exp(-t/.16)*.3+nz(t)*np.exp(-t/.05)*.25
@D
def text1(): return seq((0,np.sin(2*np.pi*1318*T(.2))*np.exp(-T(.2)/.06),.32),(.09,np.sin(2*np.pi*1760*T(.35))*np.exp(-T(.35)/.09),.32))
@D
def munch(): return seq(*[(i*.13,band(nz(T(.07)),900,4500)*np.exp(-T(.07)/.02),.5) for i in range(7)])
def steps(d,run=0,v=.13):
    k=.27 if run else .46; return seq(*[(i*k,thud(120+15*(i%2),.09),v) for i in range(max(1,int(d/k)))])
# what a room sounds like when nobody talks
def room(k,n):
    t=np.arange(n)/SR; r=np.random.default_rng(5); w=r.normal(size=(n,2)); f=lambda a,b:np.stack([band(w[:,i],a,b) for i in(0,1)],1)
    if k in('ext','road'):
        y=f(120,700)*.05*(1+.5*np.sin(t*.5))[:,None]; c=np.zeros((n,2))
        for q,(fr,rt,p) in enumerate([(4150,1.1,.2),(4600,.83,.8),(3850,1.37,.5)]): e=(np.sin(2*np.pi*t*rt+q)>.35)*(.5+.5*np.sin(2*np.pi*t*31)); x=np.sin(2*np.pi*fr*t)*e*.006; c+=np.stack([x*(1-p),x*p],1)
        return y+c
    if k=='control': return f(60,240)*.05+(np.sin(2*np.pi*120*t)*.004)[:,None]
    if k=='storage': return f(300,3000)*.006
    return f(60,320)*.045
