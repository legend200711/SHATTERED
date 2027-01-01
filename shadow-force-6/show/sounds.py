"""Every sound of Shadow Force 6, made from numbers. S['door'] gives the sound; stereo or mono, 44100 a second."""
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
def paper(): t=T(.4); return band(nz(t),1800,8000)*(np.abs(np.sin(t*38))**3)*np.exp(-t/.18)*.5
@D
def doorslam(): return seq((0,thud(60,.5),1.3),(0,click(700,.15),1),(.09,thud(90,.2),.4))
@D
def clunk(): return seq((0,click(1300,.05),.9),(.03,thud(110,.2),.8),(.12,band(nz(T(.7)),110,130)*np.exp(-T(.7)/.3),.8))
@D
def plink(): return seq((0,note('vib',m('E5'),.3,.7),.4),(.13,note('vib',m('C5'),.3,.7),.4),(.26,note('vib',m('Ab4'),.6,.7),.45))
@D
def boxopen(): return seq((0,creak(.5,360),.6),(.45,thud(140,.2),.4),(.1,S['paper'],.5))
@D
def boing(): t=T(.45); return np.sin(2*np.pi*np.cumsum(190+150*np.sin(t*42)*np.exp(-t/.16)+260*t)/SR)*np.exp(-t/.16)*.6
@D
def peel(): return seq((0,wh(2.2,150,2600,.8),.9),(0,sweep(2.2,55,190,2)*np.sin(np.pi*T(2.2)/2.2),.5),(2,thud(48,.6),1.1))
@D
def run(): return seq(*[(i*.082+rng.uniform(0,.03),thud(110+rng.uniform(0,60),.1),.35) for i in range(22)])
@D
def poofbig(): return seq((0,wh(2.4,250,5000,.7),.8),*[(.25+i*.13,note('vib',m(k),1.4,.6),.34) for i,k in enumerate(['F4','A4','C5','E5','F5','A5','C6','E6','F6'])])
@D
def ding(): return np.sin(2*np.pi*2093*T(1.2))*np.exp(-T(1.2)/.3)*.35+np.sin(2*np.pi*4190*T(1.2))*np.exp(-T(1.2)/.12)*.14
@D
def whoosh(): return wh(.32,300,5200)*.9
@D
def clap(): return seq((0,click(1800,.05),1.6),(0,thud(300,.08),.6))
@D
def doorslow(): return seq((0,creak(1.3,190),.7),(.35,creak(.8,260),.3))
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

def sq(f,t): return np.sign(np.sin(2*np.pi*np.cumsum(np.broadcast_to(f,t.shape))/SR))
def voicey(d,f,form,noise=.15,vib=4):                        # a throat: something between a note and a voice
    t=T(d); ph=np.cumsum(np.interp(t,np.linspace(0,d,len(f)),f)*(1+.02*np.sin(2*np.pi*vib*t)))/SR; y=sum(np.sin(2*np.pi*ph*h)/h**.8 for h in range(1,14)); y=y+nz(t)*noise*4; return sum(band(y,c*.8,c*1.25)*g for c,g in form)*np.sin(np.pi*np.clip(t/d,0,1))**.5*.35
def bell(k,d=1.6,g=.4): return note('vib',m(k),d,.7)*g
def shimmer(d,up=1): return seq(*[(i*d/14,note('vib',m(['E5','F#5','G5','B5','D6','E6','F#6','G6'][i%8] if up else ['G6','E6','D6','B5','G5','E5','D5','B4'][i%8]),1,.4),.22) for i in range(14)])
def many(f,n,d,v=.4): return seq(*[(rng.uniform(0,d),f(),v*rng.uniform(.4,1)) for _ in range(n)])
def ha(f,n,d=.14): return seq(*[(i*d*1.15,voicey(d,[f*1.15,f*.92],[(750,1),(1200,.7),(2600,.3)],.25),.8*(1-i/n*.5)) for i in range(n)])
@D
def rainbed(): t=T(34); return (band(nz(t),900,9000)*.10+flt(nz(t),500)*.10)*np.interp(t,[0,.8,31,34],[0,1,1,0])*(1+.2*np.sin(t*.7))
@D
def thunder(): t=T(3.6); e=np.exp(-t/.9)+.7*np.exp(-((t-.5)/.25)**2)+.5*np.exp(-((t-1.2)/.4)**2); return flt(nz(t),160)*e*3.6+band(nz(t),200,3000)*np.exp(-t/.09)*.6
@D
def knock2(): return seq((0,thud(150,.2),1.1),(0,click(620,.05),.9),(.36,thud(150,.2),1.2),(.36,click(620,.05),1))
@D
def wetsteps(): return seq(*[(i*.6,thud(105,.12),.6) for i in range(6)],*[(i*.6+.05,band(nz(T(.16)),500,3200)*np.exp(-T(.16)/.05),.4) for i in range(6)])
LUL=[(0,'E4'),(.8,'G4'),(1.2,'B4'),(2.0,'A4'),(2.8,'G4'),(3.2,'E4')]
@D
def hum(): return seq(*[(t,note('choir',m(k),.8,.5),.5) for t,k in LUL])
@D
def hum2(): return seq(*[(t*.8,note('choir',m(k)+12,.7,.5),.45) for t,k in LUL],*[(t*.8,note('vib',m(k)+12,.7,.4),.3) for t,k in LUL])
@D
def lowhum(): return seq(*[(t*1.3,note('choir',m(k)-12,1.2,.7),.8) for t,k in LUL])
@D
def pat(): return seq((0,thud(190,.1),.7),(0,band(nz(T(.1)),700,2600)*np.exp(-T(.1)/.02),.5))
@D
def hiss(): t=T(.95); return band(nz(t),2600,10500)*np.interp(t,[0,.05,.5,.95],[0,1,.7,0])*.5+voicey(.95,[330,260],[(900,.5),(2200,.4)],.3)*.35
@D
def click1(): return seq((0,click(2300,.05),1.4),(.02,thud(240,.08),.6))
@D
def boxroar(): t=T(3); return wh(3,120,2400,.6)*1.1+flt(nz(t),140)*np.sin(np.pi*t/3)**.6*3+seq((.2,note('choir',m('E3'),2.2,.9),.6),(.2,note('choir',m('F3'),2.2,.9),.5),(2.99,np.zeros(2),0))[:len(t)]
@D
def rushin(): return seq((0,wh(1.1,300,4200,.5),1.4),(1.0,thud(42,.9),1.8))
@D
def sparksup(): return seq(*[(.2+i*.15,bell(k,1.4,.5),1) for i,k in enumerate(['E5','G5','B5','D6','E6'])],(1.4,wh(1,900,7000),.5))
@D
def sparksfly(): return seq((0,shimmer(1.6),1),(.1,wh(1.6,900,6000),.35))
@D
def spark1(): return seq(*[(i*.21,bell(k,.9,.34),1) for i,k in enumerate(['B5','E6','D6','G6','F#6','B6','G6','E6'])])
@D
def wrap(): return seq((0,sweep(.35,300,1400)*np.exp(-T(.35)/.2),.35),(.3,chord('vib',['E5','B5','E6'],1.8,.8,.04),.8),(.3,thud(90,.3),.5))
@D
def woodfall(): return seq(*[(t,thud(f,.16),1.0) for t,f in((0,170),(.07,210),(.16,150),(.27,240),(.36,190),(.55,220))],*[(t,click(900,.04),.8) for t in(0,.08,.17,.28,.4,.57)])
@D
def mewsad(): return voicey(.9,[640,760,520],[(1100,1),(2300,.5)],.05)*.8
@D
def meow(): return voicey(.7,[560,860,700,480],[(950,1),(1900,.7),(3000,.3)],.05)*1.1
@D
def purr(): t=T(3); return band(nz(t)*(np.sin(2*np.pi*24*t)>0),70,420)*np.sin(np.pi*np.clip(t/3,0,1))**.5*.9
@D
def coo(): return seq(*[(t,voicey(d,[330,370,320],[(420,1),(700,.3)],.05,18),.8) for t,d in((0,.3),(.42,.6))])
@D
def paws(): return seq(*[(i*.2,thud(230,.05),.16) for i in range(12)])
def bird(): f=rng.uniform(2600,4200); t=T(.13); return np.sin(2*np.pi*np.cumsum(f+700*np.sin(t*60))/SR)*np.sin(np.pi*t/.13)*.2
@D
def birds(): return seq(*[(a+i*.17,bird(),.8) for a in(.2,1.3,2.1,3.6,4.4) for i in range(3)])
@D
def birdshome(): return seq(*[(rng.uniform(0,4.5),band(nz(T(.4)),500,3000)*(np.sin(2*np.pi*11*T(.4))**2)*np.sin(np.pi*T(.4)/.4),.45) for _ in range(34)],(0,shimmer(4.5,1),.7),(2.6,shimmer(3,1),.6))
@D
def skateroll(): t=T(1.8); return band(nz(t)*(1+.6*(np.sin(2*np.pi*13*t)>.6)),220,1900)*np.interp(t,[0,.1,1.3,1.8],[0,1,.8,0])*.4
@D
def swoosh(): return wh(.4,600,5000)*.7
@D
def zip_(): return seq((0,wh(.42,700,9500),1),(0,sweep(.4,300,2400)*np.sin(np.pi*T(.4)/.4),.12))
@D
def crash(): return seq((0,thud(80,.35),1.4),*[(i*.03,click(700+i*260,.09),1.1) for i in range(6)],(.02,band(nz(T(.8)),300,2600)*np.exp(-T(.8)/.18),.8))
@D
def lockers(): return seq(*[(i*.075,seqc,1) for i,seqc in enumerate([click(900+i*70,.07)*1.1+np.pad(thud(170+i*12,.05),(0,0))[:int(.07*SR)] if False else click(900+i*70,.07)*1.2 for i in range(13)])],*[(i*.075+.02,band(nz(T(.35)),350,480)*np.exp(-T(.35)/.12),.5) for i in range(13)])
@D
def schoolbell(): t=T(1.7); return (np.sin(2*np.pi*1180*t)+.7*np.sin(2*np.pi*1770*t)+.4*np.sin(2*np.pi*2980*t))*(.55+.45*np.sign(np.sin(2*np.pi*17*t)))*np.minimum(1,(1.7-t)/.35)*.16
def babble(d,n,lo=110,hi=260): return flt(many(lambda:voicey(rng.uniform(.12,.3),[f:=rng.uniform(lo,hi),f*rng.uniform(.8,1.2)],[(rng.uniform(400,800),1),(rng.uniform(1100,2000),.5)],.1),n,d,.16),2200)
@D
def hallcrowd(): return babble(4.5,60,180,330)
@D
def diner(): return seq((0,babble(9,110,110,300),.8),*[(rng.uniform(0,9),click(3400,.06),.12) for _ in range(14)])
@D
def crowd(): return seq((0,babble(12,170,110,320),.9),*[(rng.uniform(0,11),ha(rng.uniform(140,300),4),.12) for _ in range(8)])
@D
def giggle(): return ha(430,5,.1)*.5
@D
def laughs(): return seq((0,ha(300,7),.5),(.1,ha(165,6,.17),.55),(.05,ha(125,6,.19),.5))
@D
def laughs5(): return seq((0,ha(310,7),.45),(.12,ha(170,6,.17),.5),(.06,ha(122,6,.19),.5),(.3,ha(270,6),.4),(.5,ha(185,4,.18),.35))
@D
def groans(): return seq((0,voicey(.9,[210,240,150],[(600,1),(1000,.5)],.1),.5),(.08,voicey(1,[330,360,240],[(700,1),(1200,.5)],.1),.45),(.04,voicey(.9,[130,145,95],[(550,1),(900,.5)],.1),.6))
@D
def yelp(): return seq((0,voicey(.35,[420,620,450],[(800,1),(1500,.6)],.1),.6),(.03,voicey(.32,[230,340,240],[(700,1),(1300,.6)],.1),.6))
@D
def sneeze(): return seq((0,band(nz(T(.35)),1500,6000)*np.linspace(0,1,len(T(.35)))**2,.35),(.42,band(nz(T(.45)),700,7000)*np.exp(-T(.45)/.09),1.3),(.42,voicey(.3,[260,170],[(700,1),(1500,.7)],.3),.9))
@D
def poofflour(): return seq((0,wh(.6,1400,300),.9),(0,flt(nz(T(.3)),500)*np.exp(-T(.3)/.06),1.2))
@D
def cricket(): t=T(1.8); return np.sin(2*np.pi*4300*t)*((np.sin(2*np.pi*t*1.7)>.1)*(np.sin(2*np.pi*31*t)>0))*.07
@D
def crickets(): t=T(9); return sum(np.sin(2*np.pi*f*t)*(np.sin(2*np.pi*t*r+q)>.35)*(np.sin(2*np.pi*31*t)>0)*.02 for f,r,q in((4150,1.1,0),(4600,.83,1),(3850,1.37,2)))*np.interp(t,[0,.6,8,9],[0,1,1,0])
@D
def slide(): t=T(.8); return band(nz(t),350,1500)*np.sin(np.pi*t/.8)*.45
@D
def flick(): return seq(*[(t,band(sq(120,T(d))*.4+nz(T(d))*.2,300,4000),.5) for t,d in((0,.08),(.2,.05),(.34,.2),(.8,.06))],(0,flt(nz(T(1.5)),200)*np.sin(np.pi*T(1.5)/1.5),1.1))
@D
def jukeslow():                                             # the record gets slower and lower and stops
    N0=[('G4',0),('B4',.4),('D5',.8),('E5',1.2),('D5',1.6),('B4',2.0)]; a=seq(*[(t,note('org',m(k),.4,.7),.6) for k,t in N0]); t=T(3.2); sp=np.interp(t,[0,.6,3.2],[1,1,.05]); p=np.minimum(np.cumsum(sp),len(a)-2); return np.interp(p,np.arange(len(a)),a)*np.interp(t,[0,2.6,3.2],[1,.7,0])
@D
def fogwind(): t=T(4.6); return (band(nz(t),240,900)*(.6+.4*np.sin(t*1.9))*.5+flt(nz(t),160)*1.2+sweep(4.6,310,240)*.05*np.sin(t*2.3)**2)*np.sin(np.pi*np.clip(t/4.6,0,1))**.7
@D
def freeze(): return seq((0,shimmer(.9,0),.8),(0,band(nz(T(1.2)),4000,12000)*np.exp(-T(1.2)/.3),.3),(.05,note('choir',m('F3'),1.2,.7),.5))
@D
def tubanote(): t=T(2.3); f=np.interp(t,[0,.3,1.6,2.3],[60,58,55,43]); ph=np.cumsum(f*(1+.012*np.sin(2*np.pi*4*t)))/SR; return flt(sum(np.sin(2*np.pi*ph*h)/h**.9 for h in range(1,12)),700)*np.interp(t,[0,.06,1.8,2.3],[0,1,.7,0])*.7
@D
def thumpglass(): return seq((0,thud(120,.2),1.2),(0,band(nz(T(.4)),900,1300)*np.exp(-T(.4)/.09),.7),(.3,thud(130,.2),.8))
@D
def doorswing(): return seq(*[(i*.62,creak(.4,260-i*20),.7*(1-i/5)) for i in range(4)],*[(i*.62+.35,thud(140,.1),.4*(1-i/5)) for i in range(4)])
@D
def cloth(): t=T(.55); return band(nz(t),500,3600)*np.sin(np.pi*t/.55)*(.6+.4*np.sin(t*40))*.4
def moan(): f=rng.uniform(90,190); return voicey(rng.uniform(1.4,2.4),[f,f*1.12,f*.8],[(420,1),(800,.5)],.25)
@D
def moans(): return flt(many(moan,11,4,.45),1800)
@D
def breath(): t=T(.9); return band(nz(t),500,2800)*np.sin(np.pi*t/.9)**1.5*.22
@D
def sniff(): return seq((0,band(nz(T(.22)),1200,5200)*np.sin(np.pi*T(.22)/.22),.4),(.34,band(nz(T(.3)),1200,5200)*np.sin(np.pi*T(.3)/.3),.45))
@D
def streamsnd(): t=T(26); return (band(nz(t),500,3500)*.07*(1+.4*np.sin(t*1.3)*np.sin(t*.7))+many(lambda:sweep(.07,rng.uniform(500,900),rng.uniform(900,1500))*np.sin(np.pi*T(.07)/.07)*.2,240,25.5,.3)[:len(t)].copy().__add__(0) if False else band(nz(t),500,3500)*.07*(1+.4*np.sin(t*1.3)*np.sin(t*.7)))*np.interp(t,[0,.6,24,26],[0,1,1,0])*1.6
@D
def count(): return seq(*[(i*.3,voicey(.12,[270,240],[(600,1),(2200,.4)],.35),.18) for i in range(4)])
@D
def mumble(): return seq(*[(i*.19,voicey(.14,[rng.uniform(230,290)]*2,[(rng.uniform(400,700),1),(rng.uniform(1300,2200),.4)],.15),.3) for i in range(9)])
@D
def logcrack(): return seq(*[(t,click(f,.07),1.3) for t,f in((0,900),(.05,600),(.3,1100),(.36,700))],(0,creak(.7,150),.8))
@D
def logbreak(): return seq((0,click(500,.2),2),(.02,thud(70,.4),1.4),(.05,click(900,.1),1.4),(.5,flt(nz(T(1.2)),1400)*np.exp(-T(1.2)/.3),1.4),(.5,band(nz(T(1.4)),700,6000)*np.exp(-T(1.4)/.45),.6))
@D
def catch(): return seq((0,cl:=S['cloth'],1),(0,thud(110,.2),.8))
@D
def fallgrass(): return seq(*[(i*.13,thud(100,.2),.7) for i in range(5)],*[(i*.13,band(nz(T(.2)),900,5000)*np.exp(-T(.2)/.06),.35) for i in range(5)])
@D
def windowbang(): return seq((0,thud(130,.25),1.2),(0,click(900,.08),1.2),(.02,wh(1.4,300,2600),.7),(.12,thud(150,.12),.5))
@D
def flameup(): return seq((0,wh(.9,150,900),.9),(.1,flt(nz(T(2)),700)*np.exp(-T(2)/.7),.5))
@D
def flame(): t=T(1.8); return seq((0,wh(.6,160,1800),1.3),(.05,thud(70,.5),.8),(.1,band(nz(t)*(1+.8*(rng.random(len(t))>.9995)),120,1500)*np.exp(-t/.7),.9))
@D
def flamering(): return seq((0,S['flame'],1),(.25,wh(1.4,200,2400),1),*[(.3+i*.12,bell(k,1,.3),1) for i,k in enumerate(['E5','G5','B5','E6','G6'])])
@D
def fogsizzle(): t=T(1.6); return band(nz(t),3000,11000)*np.exp(-t/.5)*.4
@D
def frog(): return seq(*[(a,band(sq(62+10*np.sin(T(.26)*20),T(.26))*(np.sin(2*np.pi*34*T(.26))>0),350,1800)*np.sin(np.pi*T(.26)/.26),.55) for a in(0,.4)])
@D
def sadhorn(): return seq(*[(i*.3,note('brass',m(k),.28 if i<2 else .8,.5),.55) for i,k in enumerate(['Bb4','A4','Ab4'])])
@D
def snore(): return seq(*[(i*1.5,band(sq(48+8*np.sin(T(.9)*9),T(.9))*.7+nz(T(.9))*.6,120,900)*np.sin(np.pi*T(.9)/.9),.5) for i in range(2)],*[(i*1.5+.95,band(nz(T(.45)),900,3500)*np.sin(np.pi*T(.45)/.45),.18) for i in range(2)])
@D
def rise(): return seq((0,wh(1.3,120,1700,.7),.8),(0,sweep(1.2,70,260,1.6)*np.sin(np.pi*T(1.2)/1.2),.5),(.9,note('choir',m('E4'),.8,.8),.45))
@D
def riseall(): return seq((0,S['rise'],1.4),(0,wh(1.8,200,5000),1.1),(0,thud(48,.9),1.6),(.1,chord('brass',['E3','B3','E4','G4'],1.4,.9),.7))
@D
def change(): return seq((0,wh(1.3,300,6500,.6),1),(0,shimmer(1.2),.9),(1.15,thud(55,.8),1.6),(1.15,DR['c'],.8),(1.2,chord('vib',['E5','B5','E6','G6'],1.6,.8,.03),.7))
@D
def charge(): t=T(2.4); return sweep(2.4,90,720,1.5)*np.linspace(0,1,len(t))**1.4*.35+sweep(2.4,180,1440,1.5)*np.linspace(0,1,len(t))**2*.18+wh(2.4,500,6000)*.5
@D
def hexon(): return seq(*[(i*.05,bell(k,.8,.34),1) for i,k in enumerate(['B4','E5','F#5','B5','E6','F#6'])],(0,sweep(.5,700,1400)*np.exp(-T(.5)/.2),.16))
@D
def gongdeep(): t=T(4); return sum(np.sin(2*np.pi*f*t*(1+.002*np.exp(-t*3)))*g*np.exp(-t/d) for f,g,d in((82,.5,1.6),(123,.35,1.2),(207,.3,.9),(330,.2,.7),(520,.12,.4)))*np.minimum(1,t/.02)
@D
def stompall(): return seq(*[(.1+i*.11,thud(65+i*5,.4),1.3) for i in range(5)],(.7,DR['c'],.6))
@D
def explode(): return seq((0,flt(nz(T(1.4)),900)*np.exp(-T(1.4)/.25),2.4),(0,thud(50,.7),1.6),*[(.1+rng.uniform(0,1),click(rng.uniform(2500,6000),.03),.5) for _ in range(22)])
@D
def lift(): t=T(1.6); return creak(1.6,90)*1.1+sweep(1.6,60,150)*np.sin(np.pi*t/1.6)*.5
@D
def sink(): return seq((0,sweep(.8,420,60)*np.exp(-T(.8)/.5),.5),(0,flt(wh(.9,900,150),1200),1))
@D
def sinkup(): return seq((0,sweep(.6,70,460)*np.sin(np.pi*T(.6)/.6),.45),(0,flt(wh(.7,150,1200),1600),.9))
@D
def boom(): return seq((0,thud(38,1.2),2.2),(0,flt(nz(T(1)),240)*np.exp(-T(1)/.2),2),(.02,sum(np.sin(2*np.pi*f*T(1.6))*np.exp(-T(1.6)/d)*g for f,d,g in((311,.4,.12),(467,.3,.09),(746,.2,.06))),1))
@D
def bigboom(): return seq((0,S['boom'],1.3),(.04,flt(nz(T(1.8)),500)*np.exp(-T(1.8)/.5),1.2),*[(.2+rng.uniform(0,.8),click(rng.uniform(500,1200),.06),.4) for _ in range(12)])
@D
def metalgroan(): t=T(1.9); f=np.interp(t,[0,.7,1.3,1.9],[104,122,96,84]); ph=np.cumsum(f)/SR; return band(sum(np.sin(2*np.pi*ph*h+np.sin(ph*3))/h**.6 for h in(1,2.76,3.9,5.4,7.1))+nz(t)*.15,90,2400)*np.sin(np.pi*t/1.9)**.7*(.7+.3*np.sin(t*37))*.42
@D
def clang(): t=T(2.6); return sum(np.sin(2*np.pi*f*t)*g*np.exp(-t/d) for f,g,d in((196,.5,.9),(523,.45,.8),(831,.35,.6),(1240,.3,.5),(1890,.2,.3),(2710,.15,.2)))*1.1+np.pad(thud(60,.6),(0,len(t)-int(.6*SR)))*1.4
@D
def scrape(): t=T(1.5); return band(nz(t)*(.6+.4*np.sin(2*np.pi*21*t)),250,2600)*np.sin(np.pi*t/1.5)*.8+creak(1.5,140)*.5
@D
def spin(): return seq(*[(i*.28,wh(.42,500+i*40,5200),.75) for i in range(16)])
@D
def softland(): return seq((0,thud(55,.8),1.1),(0,S['hexon'],1),(0,wh(.8,1200,200),.7))
@D
def heart(): return seq(*[(i*.85+j*.22,thud(52,.25),1.2-.35*j) for i in range(3) for j in(0,1)])
@D
def beam(): t=T(3.2); y=sum(np.sin(2*np.pi*f*t+2*np.sin(2*np.pi*7*t))*g for f,g in((164.8,.3),(247,.25),(329.6,.25),(494,.18),(659,.14),(988,.08))); return (y+band(nz(t),900,8000)*.25)*np.interp(t,[0,.12,2.7,3.2],[0,1,.9,0])*.8+np.pad(thud(44,1),(0,len(t)-SR))*1.6
@D
def shatter(): return seq((0,thud(42,1),2),(0,band(nz(T(2)),500,9000)*np.exp(-T(2)/.35),1),*[(rng.uniform(0,1.6),bell(k,1.2,.4),.6) for k in ['E6','B5','G6','D6','F#6','E5','B6','G5']*3])
@D
def lordscream(): return seq((0,wh(2.6,2600,160,.5),1.4),(0,voicey(2.4,[150,240,190,70],[(500,1),(900,.8),(2100,.3)],.9,9),1),(.1,note('choir',m('F3'),2,.9),.6),(.1,note('choir',m('E3'),2,.9),.6))
@D
def snapfog(): return seq((0,click(1200,.1),1.8),(0,S['zip'],1),(.05,shimmer(.6,0),.7))
@D
def screams(): return flt(many(lambda:voicey(.6,[f:=rng.uniform(420,760),f*1.3,f],[(900,1),(1700,.6)],.2),9,1.4,.4),1500)*.6
@D
def warmchime(): return seq(*[(i*.13,bell(k,1.8,.5),1) for i,k in enumerate(['G4','B4','D5','G5'])],(0,note('choir',m('G4'),1.4,.5),.3))
@D
def sixth(): return seq((0,bell('E5',2,.5),1),(.35,bell('G5',2,.5),1),(.7,bell('B5',2,.5),1),(1.4,bell('C6',3,.55),1),(1.4,note('choir',m('C4'),2.2,.6),.5))
@D
def pencil(): return seq(*[(i*.19+rng.uniform(0,.05),band(nz(T(.11)),2200,7000)*np.sin(np.pi*T(.11)/.11),.22) for i in range(20)])
@D
def switchoff(): return seq((0,click(1500,.05),1.5),(.02,thud(150,.12),.8))
@D
def boxclose(): return seq((0,creak(.4,300),.5),(.35,thud(95,.3),1.1),(.35,click(700,.08),1))
@D
def rattle(): return seq(*[(i*.07,click(900+200*(i%3),.04),.7) for i in range(9)],*[(i*.14,thud(170,.07),.5) for i in range(5)])
@D
def cutblack(): return seq((0,thud(40,1),1.6),(0,click(600,.1),.8))
@D
def logohit(): return seq((0,thud(45,1),1.6),(0,DR['c'],1),(0,wh(.5,3000,300),.5))
@D
def roar(): t=T(2.6); y=voicey(2.6,[70,118,96,52],[(260,1),(700,.8),(1500,.35)],.8,11); return seq((0,y*1.5,1.3),(0,flt(nz(t),700)*np.sin(np.pi*t/2.6)**.6*(.6+.4*np.sin(t*70)),1),(.1,wh(2.3,400,2600),.6),(.05,sweep(2.2,90,42)*np.sin(np.pi*T(2.2)/2.2),.6))
@D
def wings(): return seq(*[(i*.52,flt(wh(.46,260,900,.6),1300),1.6) for i in range(4)],*[(i*.52,thud(46,.3),.7) for i in range(4)])
@D
def flap(): return seq((0,flt(wh(.5,220,1000,.6),1400),1.8),(.02,thud(44,.35),.9))
@D
def bellbong(): t=T(5); return sum(np.sin(2*np.pi*f*t*(1+.0008*np.sin(t*9)))*g*np.exp(-t/d) for f,g,d in((110,.6,2.6),(220,.5,2.1),(262,.4,1.7),(330,.3,1.3),(440,.24,1),(660,.16,.6),(987,.1,.35)))*np.minimum(1,t/.004)*.9+np.pad(thud(58,.6),(0,len(t)-int(.6*SR)))*1.2
@D
def wallbzz(): t=T(.75); return band(np.sign(np.sin(2*np.pi*82*t))*.6+np.sign(np.sin(2*np.pi*87*t))*.5+nz(t)*.35,70,1500)*np.minimum(1,np.minimum(t,.75-t)/.03)*.7
@D
def elevator(): t=T(6); return band(nz(t),60,420)*np.minimum(1,np.minimum(t/.5,(6-t)/.8))*1.1*(.8+.2*np.sin(t*11))+creak(6,70)[:len(t)]*.5
@D
def zap(): t=T(.5); return band(np.sign(np.sin(2*np.pi*np.cumsum(120+900*rng.random(len(t)//441+1).repeat(441)[:len(t)])/SR))+nz(t),600,9000)*np.exp(-t/.13)*.7+np.pad(click(3000,.05),(0,len(t)-int(.05*SR)))*.8
@D
def lightning(): return seq((0,S['zap'],1.3),(.05,S['zap'],1),(.02,flt(nz(T(1.6)),800)*np.exp(-T(1.6)/.4),1.8),(0,thud(48,.9),1.4))
@D
def splash(): return seq((0,band(nz(T(1.1)),500,6500)*np.exp(-T(1.1)/.22),1.3),(.04,flt(nz(T(.5)),400)*np.exp(-T(.5)/.1),1.6),*[(.2+rng.uniform(0,.9),sweep(.06,rng.uniform(500,900),rng.uniform(1100,1900)),.16) for _ in range(12)])
@D
def drips(): return seq(*[(rng.uniform(0,2.4),sweep(.06,rng.uniform(600,1000),rng.uniform(1200,2200)),.2) for _ in range(14)])
@D
def frostbreath(): t=T(3); return band(nz(t),1500,11000)*np.minimum(1,np.minimum(t/.3,(3-t)/.5))*.55+wh(3,300,1600,.3)*.9+seq(*[(rng.uniform(0,2.4),bell(k,.5,.3),.22) for k in ['E7','B6','G6','D7','F#6']*4])[:len(t)]
@D
def flutter(): return seq(*[(i*.11+rng.uniform(0,.04),band(nz(T(.09)),1500,7000)*np.exp(-T(.09)/.03),.45) for i in range(26)])
@D
def alarm(): return seq(*[(i*.055,bell('B6' if i%2 else 'E7',.12,.5),.8) for i in range(26)])
@D
def radio(): return band(seq(*[(i*.17,note('vib',m(k),.3,.7),.6) for i,k in enumerate(['E5','G5','A5','B5','A5','G5','E5','D5','E5','E5','G5','B5','D6','B5','A5','G5'])]),500,3200)*1.6
@D
def comet(): return seq((0,wh(1.7,300,7500,.7),1.2),(0,sweep(1.7,160,1700,2)*np.linspace(0,1,int(1.7*SR))**1.6,.28),(.2,shimmer(1.3),.7),(1.6,thud(50,.9),1.8),(1.6,chord('vib',['E5','B5','E6','G6'],1.8,.9,.03),.9),(1.6,DR['c'],.7))
@D
def cometquiet(): return seq((0,wh(1.8,900,240,.6),.5),(.4,note('choir',m('E3'),2.2,.7),.5),(1.2,chord('vib',['E4','G4','B4','D5'],1.8,.6,.05),.6))
@D
def ribbonwhip(): return seq((0,wh(.7,900,7000,.6),1.1),(.1,shimmer(.8),.5))
@D
def firewheel(): t=T(3); return flt(nz(t),1500)*(.55+.45*np.sin(2*np.pi*4.4*t))*np.minimum(1,np.minimum(t/.2,(3-t)/.4))*1.3
@D
def icecrack(): return seq(*[(rng.uniform(0,.8),click(rng.uniform(2500,7000),.04),.9) for _ in range(16)],(0,band(nz(T(.5)),2000,9000)*np.exp(-T(.5)/.1),.8))
@D
def sleephum(): return seq(*[(t*1.1,voicey(.95,[f,f*1.01,f*.99],[(300,1),(650,.25)],.05,5),.9) for t,f in((0,164.8),(.8,196),(1.2,247),(2,220),(2.8,196),(3.2,164.8))])
@D
def candleout(): return seq((0,band(nz(T(.4)),700,3500)*np.exp(-T(.4)/.09),.6),(.05,sweep(.3,700,260)*np.exp(-T(.3)/.1),.12))
def room(k,n):                                              # what a place sounds like when nobody talks
    t=np.arange(n)/SR; w=np.random.default_rng(5).normal(size=(n,2)); f=lambda a,b:np.stack([band(w[:,i],a,b) for i in(0,1)],1)
    if k in('square','hrow','hwin','street','alley','school','woods','front','stream','town','roof','pstreet','sky','hallroof','over','rstreet','clocktop'): return f(120,700)*.045*(1+.5*np.sin(t*.5))[:,None]
    if k=='cabin': return f(60,320)*.03+f(900,5000)*.016*(np.random.default_rng(4).random(n)[:,None]>.9993)*6
    if k in('mill','milltop'): return f(200,3000)*.05+f(60,240)*.05
    if k=='trans': return f(60,200)*.0
    return f(60,320)*.04
def steps(d,run=0,v=.13):
    k=.27 if run else .46; return seq(*[(i*k,thud(120+15*(i%2),.09),v) for i in range(max(1,int(d/k)))])
bell=lambda k,d,v:note('vib',m(k),d,v)
@D
def snip(): return seq((0,band(nz(T(.16)),2500,9000)*np.linspace(.2,1,int(.16*SR))**2,.9),(.15,click(3800,.05),1.5),(.16,bell('E7',.9,.3),.5))
@D
def scissors(): return seq(*[(i*.28,S['snip'],.6) for i in range(3)])
@D
def thwip(): return seq((0,note('gtr',m('E3'),.3,.9),.7),(.02,wh(.35,2500,8000),1.2),(.34,thud(140,.2),1),(.35,click(1500,.05),1))
@D
def bowdraw(): return creak(.6,420)*.7
@D
def vines(): return seq((0,thud(45,1),1.6),*[(.1+i*.11,creak(.5,170+i*35),.8) for i in range(9)],(.05,band(nz(T(1.6)),200,1800)*np.exp(-T(1.6)/.6),.8),(.3,shimmer(1),.5))
@D
def ragburst(): return seq((0,band(nz(T(.35)),600,5000)*np.exp(-T(.35)/.08),1.2),(.05,S['cloth'],1.2),(0,thud(160,.2),.9),(.25,click(3000,.04),.5))
@D
def rip(): return band(nz(T(.9)),900,6000)*(np.abs(np.sin(T(.9)*70))**2)*np.linspace(.4,1,int(.9*SR))*.8
@D
def tapezip(): return seq((0,band(nz(T(.8)),1500,6000)*(np.sign(np.sin(2*np.pi*48*T(.8)))*.5+.5)*.6,.9),(.7,click(1200,.06),1))
@D
def bubble(): return seq((0,sweep(.07,500,1500)*np.exp(-T(.07)/.03),.7))
@D
def towerbell(): t=T(2.6); return sum(np.sin(2*np.pi*f*t)*g*np.exp(-t/d) for f,g,d in((196,.6,1.5),(392,.5,1.1),(466,.3,.9),(588,.3,.7),(784,.2,.5)))*np.minimum(1,t/.003)*.9
@D
def needles(): return seq(*[(rng.uniform(0,1.1),bell(k,.5,.3),.6) for k in ['E7','G6','B6','D7','F#6','A6','E6','B6','G6','D7','E7','A6']])
@D
def cheer(): return seq((0,babble(3,200,300,900),.6),*[(rng.uniform(0,1.6),voicey(rng.uniform(.6,1.3),[f:=rng.uniform(260,560),f*1.2,f*1.05],[(850,1),(1400,.6)],.2),.16) for _ in range(16)],*[(rng.uniform(0,2.6),S['clap'],.14) for _ in range(70)])
@D
def applause(): return seq(*[(rng.uniform(0,3.4),S['clap'],.2) for _ in range(150)])
@D
def photo(): return seq((0,click(2600,.05),1.2),(.06,band(nz(T(.5)),3000,9000)*np.exp(-T(.5)/.12),.5))
@D
def bark(): return seq(*[(t,voicey(.13,[420,300],[(700,1),(1500,.5)],.4),1) for t in(0,.28,.8)])
@D
def unsew(): return seq(*[(i*.16,S['rip'][:int(.3*SR)],.8) for i in range(9)],(0,S['spin'],1))
@D
def streetcrack(): return seq((0,thud(48,.9),2),(.02,click(600,.2),1.4),*[(.05+i*.06,click(rng.uniform(400,1600),.07),1) for i in range(9)])
@D
def dishcrash(): return seq(*[(rng.uniform(0,.5),bell(k,.3,.4),.8) for k in ['E7','F#7','B6','D7','G6','A7','C7','F7']],*[(rng.uniform(0,.7),click(rng.uniform(2500,6000),.07),1.1) for _ in range(14)],(.9,bell('E6',.9,.2),.4))
@D
def lightsup(): return seq(*[(i*.09,bell(k,1,.4),.6) for i,k in enumerate(['E5','G5','B5','D6','E6','G6','B6','D7'])])
# ── episode 4: the record player that listens
def dust(d,v=1): t=T(d); return seq((0,band(nz(t),1500,7000)*.05,v),*[(rng.uniform(0,max(.01,d-.05)),click(rng.uniform(1500,6000),.02),rng.uniform(.25,.9)*v) for _ in range(int(d*16))])
@D
def crackle(): return dust(1.4)
@D
def crackle6(): return dust(6)
@D
def groove(): t=T(1.3); return seq((0,S['crackle'][:int(1.2*SR)],.8),(0,band(nz(t),300,2500)*(.5+.5*np.sin(t*57))*np.sin(np.pi*t/1.3)*.3,1),(.1,sweep(1,180,420)*np.sin(np.pi*T(1)/1)*.12,1))
@D
def needle(): return seq((0,click(1800,.06),1.1),(.02,thud(90,.15),.5),(.08,S['crackle'][:int(.6*SR)],1))
@D
def hornin(): return seq((0,wh(1.9,4200,240,.35),1.5),(0,sweep(1.9,520,70,1.4)*np.sin(np.pi*T(1.9)/1.9),.35),(.1,band(nz(T(1.7)),300,1400)*(.5+.5*np.sin(T(1.7)*70))*np.linspace(0,1,int(1.7*SR))**2,.5),(1.82,thud(70,.3),.9))
@D
def gulp(): return seq((0,sweep(.16,620,160)*np.sin(np.pi*T(.16)/.16),.8),(.13,thud(95,.2),.8))
@D
def singwave(): return seq(*[(i*.34,seq((0,note('brass',m(k),.4,.8),.5),(0,np.tanh(note('theremin',m(k)+7,.4,.9)*3),.3)),1) for i,k in enumerate(['D4','G#3','D#4','A3','C#4','G3'])],*[(i*.34,thud(60,.3),.9) for i in range(6)])
@D
def saw(): t=T(1.7); return (band(nz(t),1800,7000)*(.5+.5*np.sin(2*np.pi*19*t))*.8+np.sin(2*np.pi*np.cumsum(420+240*np.sin(t*9))/SR)*.16)*np.sin(np.pi*t/1.7)
@D
def wallup(): return seq(*[(i*.13,thud(52+i*5,.4),1.3) for i in range(5)],(0,band(nz(T(1)),100,700)*np.sin(np.pi*T(1)),1),(.65,S['crackle'][:int(.5*SR)],.7))
@D
def recbreak(): return seq(*[(i*.16,click(rng.uniform(700,2400),.14),1.5) for i in range(5)],*[(i*.16+.02,S['icecrack'],.5) for i in range(5)],*[(i*.16,thud(100,.25),.9) for i in range(5)])
@D
def flowerpop(): return seq((0,sweep(.34,110,1300,2)*np.linspace(.2,1,int(.34*SR)),.5),(.33,thud(120,.3),1.6),(.34,click(900,.09),1.6),(.38,S['warmchime'],.9),(.4,wh(.7,700,5000),.7))
@D
def voicesfly(): return seq(*[(rng.uniform(0,3),voicey(rng.uniform(.18,.5),[f:=rng.uniform(190,620),f*rng.uniform(1.05,1.5),f*.95],[(rng.uniform(500,900),1),(rng.uniform(1200,2300),.5)],.06),.34) for _ in range(75)],*[(rng.uniform(0,3),bell(k,.8,.3),.5) for k in ['E5','G5','B5','D6','E6','G6','B6','D7','E7']*2],(.4,S['giggle'],.7),(1.5,S['laughs5'],.5))
@D
def beamhum(): t=T(2.6); return (sum(np.sin(2*np.pi*f*t)*g for f,g in((220,.5),(330,.35),(440,.3),(660,.16)))*(.7+.3*np.sin(t*5))*.4+band(nz(t),2500,9000)*.06)*np.sin(np.pi*t/2.6)
@D
def warmvoice():                                             # somebody calls somebody home; there are no words in it, and every time it is exactly the same
    q=[(0,.62,[330,392,370]),(.66,.95,[440,494,392,330]),(2.0,.5,[294,330]),(2.5,1.25,[392,440,370,330,294])]
    y=seq(*[(t,voicey(d,f,[(320,1),(520,.55),(900,.12)],.02,5),1) for t,d,f in q],*[(t,voicey(d,[x*.5 for x in f],[(260,1),(480,.3)],.01,5),.35) for t,d,f in q]); y=np.pad(y,(0,int(.5*SR))); return y+.16*dust(len(y)/SR+.1)[:len(y)]
@D
def gramwaltz():                                             # a bit crooked
    L=[(0,'E5'),(1,'G5'),(2,'B5'),(3,'A5'),(5,'G5'),(6,'F#5'),(7,'A5'),(8,'D5'),(9,'E5'),(12,'G5'),(13,'B5'),(14,'E6'),(15,'D6'),(17,'B5'),(18,'C6'),(19,'A5'),(20,'F#5'),(21,'G5')]; B=['E3','A3','D3','E3','E3','G3','D3','G3']; C=[('B3','E4'),('C4','E4'),('A3','F#4'),('B3','G4'),('B3','E4'),('B3','D4'),('A3','F#4'),('B3','D4')]; b=.44
    y=seq(*[(t*b,note('box',m(k),.8,.7),.8) for t,k in L],*[(i*3*b,note('uku',m(k),.6,.7),.5) for i,k in enumerate(B)],*[((i*3+q)*b,note('uku',m(k),.3,.5),.28) for i,c in enumerate(C) for q in(1,2) for k in c]); n=len(y); t=np.arange(n)/SR; w=np.interp(np.clip(t+.012*np.sin(t*3.3),0,t[-1]),t,y); return band(w,350,4200)*1.5+.22*dust(n/SR+.1)[:n]
@D
def flowers(): return seq(*[(i*.3,bell(k,1.2,.4),.7) for i,k in enumerate(['B5','E6','G6','B6'])],(0,shimmer(1.4),.5))
@D
def tickle(): return seq(*[(i*.09,bell(k,.25,.4),.8) for i,k in enumerate(['E6','F6','E6','F6','G6','F6','G6','A6'])],(.1,S['giggle'],.5))
@D
def skatestop(): t=T(.8); return band(nz(t),1800,7500)*np.exp(-t/.28)*(.6+.4*np.sin(t*260))*.9
@D
def bulbpop(): t=T(.9); return seq((0,click(2600,.06),1.1),(.03,thud(70,.3),1.1),(.03,band(nz(t),700,6500)*np.exp(-t/.13),.8),(.1,sweep(.7,5200,7600)*np.exp(-T(.7)/.3),.05))
@D
def camwhirr(): return seq(*[(i*.045,click(1500+250*(i%3),.03),.55) for i in range(16)],(0,wh(.8,500,1100),.35))
@D
def woodlegs(): return seq((0,creak(.5,190),.8),(.45,thud(85,.35),1.2),(.5,click(500,.06),.7))
@D
def truck():
    t=T(3.4); e=np.minimum(1,t/1.2)*np.clip((3.4-t)/.7,0,1); y=band(nz(t),45,230)*(.7+.3*np.sign(np.sin(2*np.pi*13*t)))*e*2.2+np.sin(2*np.pi*52*t)*e*.35; return seq((0,y,1),(3.0,band(nz(T(.8)),1500,7000)*np.exp(-T(.8)/.2),.6))
@D
def tocktock(): return seq((0,thud(240,.1),1),(0,click(1300,.03),.6),(.24,thud(240,.1),1),(.24,click(1300,.03),.6))
@D
def develop(): return seq((0,shimmer(1.6),.6),*[(i*.34,bell(k,.9,.3),.35) for i,k in enumerate(['B5','D6','F#6','A6'])])

@D
def lockc(): return seq((0,click(2400,.05),1.2),(.05,thud(190,.16),1.1),(.06,click(900,.07),1.1),(.07,bell('B6',.35,.25),.3))
@D
def keys(): return seq(*[(rng.uniform(0,1.1),bell(['B6','D7','F#7','A7','E7'][i%5],rng.uniform(.15,.4),.35),.4) for i in range(26)],*[(rng.uniform(0,1.1),click(rng.uniform(3500,8000),.03),.5) for i in range(20)])
@D
def keystorm(): return seq(*[(rng.uniform(0,2.2),bell(['B6','D7','F#7','A7','E7'][i%5],rng.uniform(.1,.3),.35),.35) for i in range(80)],*[(rng.uniform(0,2.2),click(rng.uniform(3000,8000),.03),.5) for i in range(70)],(0,wh(2.6,600,2600),1.1))
@D
def gatefall(): return seq((0,wh(.32,3000,300),.8),(.3,S['clang'],1),(.3,thud(44,1.1),1.6),(.72,S['clang'],.35),(1.0,S['rattle'],.4))
@D
def drain(): return seq((0,band(nz(T(2.6)),300,1500)*np.linspace(.3,1,int(2.6*SR))*.25,1),*[(i*.16+.1,sweep(.13,260+i*14,120),.5) for i in range(15)],(2.6,sweep(.22,170,420)*np.exp(-T(.22)/.1),1.3))
@D
def dialt(): return seq(*[(i*.07,click(2600 if i%5 else 1700,.025),.8) for i in range(26)],(1.95,thud(150,.2),.9))
@D
def unlockall(): return seq(*[(.1+rng.uniform(0,2.1),S['lockc'],rng.uniform(.25,.7)) for i in range(30)],(.2,shimmer(2.4),.7))
@D
def muffdong(): return band(S['towerbell'],80,700)
# ── episode 7: a clock, sand, glass, swords of light
@D
def ticktock(): return seq((0,click(1900,.05),1),(0,thud(240,.08),.5),(.55,click(1300,.06),.9),(.55,thud(180,.09),.55))
@D
def rewind7():
    t=T(1.5); y=sweep(1.5,900,140,.7)*.25*(1+.6*np.sin(2*np.pi*t*17))+wh(1.5,4200,500)*.9; c=seq(*[(i*.085,click(2600-i*90,.03),.5) for i in range(15)]); n=min(len(y),len(c)); y[:n]+=c[:n]; return y*np.minimum(1,t/.05)*np.minimum(1,(1.5-t)/.15)
@D
def domeset():
    t=T(1.6); y=wh(.7,2400,500)*.5; r=sum(np.sin(2*np.pi*f*t)*np.exp(-t/d)*a for f,d,a in((660,.5,.3),(1584,.35,.2),(2770,.2,.12))); return seq((0,y,1),(.62,r,.8),(.62,thud(110,.25),.5))
@D
def sandrun(): t=T(2.6); return band(nz(t),3200,9500)*.35*(1+.4*np.sin(t*23))*np.sin(np.pi*t/2.6)**.5
@D
def dingglass(): t=T(1.8); return sum(np.sin(2*np.pi*f*t)*np.exp(-t/d)*a for f,d,a in((1046,.7,.5),(2637,.45,.22),(4186,.25,.12)))
@D
def splat7(): t=T(.5); return thud(95,.2)*.8+band(nz(t),300,2600)[:len(t)]*np.exp(-t/.07)*.9 if False else seq((0,thud(95,.2),.8),(.01,band(nz(t),300,2600)*np.exp(-t/.07),.9),(.12,band(nz(t),500,1800)*np.exp(-t/.05),.4))
@D
def glasscrack(): return seq(*[(.02+R7,band(nz(T(.12)),1800,9000)*np.exp(-T(.12)/.02),.5+.5*(i%3==0)) for i,R7 in enumerate(np.cumsum(rng.uniform(.03,.11,11)))])
@D
def glassburst():
    a=[(0,band(nz(T(.5)),900,9000)*np.exp(-T(.5)/.12),1),(0,thud(80,.4),.8)]
    for i in range(34): f=rng.uniform(1800,6500); d=T(.6); a.append((rng.uniform(.03,1.3),np.sin(2*np.pi*f*d)*np.exp(-d/rng.uniform(.06,.22)),.16))
    return seq(*a)
@D
def swordpull():
    t=T(1.9); y=sum(np.sin(2*np.pi*f*t*(1+.02*np.exp(-t*3)))*a for f,a in((392,.3),(587,.24),(784,.2),(1175,.1)))*np.minimum(1,t/.5)*np.exp(-np.maximum(0,t-.7)/.5); return y+sweep(1.9,300,2600,1.6)*.12*np.sin(np.pi*t/1.9)+wh(1.9,500,5200)*.5
@D
def swordhum(): t=T(3.2); return sum(np.sin(2*np.pi*f*t+.6*np.sin(t*p))*a for f,p,a in((196,3,.35),(294,2.3,.25),(392,3.7,.22),(588,2.9,.1)))*np.sin(np.pi*t/3.2)
@D
def dongwarm(): t=T(4); return sum(np.sin(2*np.pi*f*t)*np.exp(-t/d)*a for f,d,a in((98,1.6,.5),(196,1.5,.4),(247,1.2,.25),(392,.9,.22),(523,.6,.12)))
@D
def popbub(): return seq(*[(i*.09+rng.uniform(0,.05),sweep(.09,500+i*40,1700+i*60)*np.exp(-T(.09)/.03),.5) for i in range(16)])
@D
def paperfold(): t=T(.35); return band(nz(t),1200,7500)*np.exp(-((t-.1)/.06)**2)*.9+band(nz(t),800,5000)*np.exp(-((t-.25)/.04)**2)*.5
@D
def busgo(): t=T(3.4); return (flt(np.sign(np.sin(2*np.pi*np.cumsum(38+26*t/3.4)/SR)),[40,420],'band')*.5+band(nz(t),120,900)*.25)*np.minimum(1,t/.3)*(1-t/3.4)**.6
@D
def bikering(): return seq(*[(i*.07,np.sin(2*np.pi*2350*T(.35))*np.exp(-T(.35)/.1),.4) for i in range(6)])
@D
def magclick(): return seq((0,click(3100,.04),1),(.01,thud(300,.06),.6),(.02,np.sin(2*np.pi*1568*T(.3))*np.exp(-T(.3)/.08),.2))
@D
def icebreath(): return wh(2.2,1400,300)*.8
