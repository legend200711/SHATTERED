# Episode 4: "My Sister". A clumsy waltz while he fixes it, then almost nothing, because that is what helps.
cardcue(); titlecue()
for t,n in((.8,'G4'),(1.9,'Ab4'),(3.1,'Eb4')): P(a('wet4')+t,n,.3)
P(a('silence')+1.6,'Eb4',.3); P(a('silence')+3,'C3',.28)
P(after('tv4')+1.2,'G4',.28); S(after('tired4')+.4,4.4,['C3','G3','Eb4'],.34,1.6,2.4); [P(after('tired4')+q,n,.34) for q,n in((.7,'G4'),(1.9,'Ab4'),(3.1,'G4'),(4.3,'Eb4'))]
def clumsy(t0,t1,b,wrong=0):                                     # oom-pah-pah, with a wrong note now and then
    OOM=[('Eb2','G3','Bb3'),('Bb2','Ab3','D4'),('C3','G3','Eb4'),('F2','Ab3','C4')]; TUNE=[('G4','Bb4','Eb5'),('F4','Ab4','D5'),('Eb4','G4','C5'),('Ab4','F4','C5')]; t=t0; i=0
    while t<t1-b*2.6:
        c=OOM[i%4]; Z(t,c[0],.62); Z(t+b,c[1],.4); Z(t+b,c[2],.36); Z(t+2*b,c[1],.4); Z(t+2*b,c[2],.36)
        for q,n in zip((0,1,2),TUNE[i%4]): P(t+q*b,m(n)+(1 if wrong and i%4==3 and q==1 else 0),.4)
        t+=3*b; i+=1
    return t
pp=a('toast1')+4.6; clumsy(a('toast1')+.5,pp-.1,.3); P(pp+.7,'Gb4',.36); P(pp+.76,'G4',.3)
clumsy(a('list1')+.2,z('list1')+.1,.27,1); clumsy(a('toast2')+.1,a('toast2')+2,.25,1); Z(a('toast2')+2.9,'Gb3',.5); Z(a('toast2')+3.3,'F3',.5)
plink(after('alarm')+.5,['Bb3','Eb4','D4'],.22,.32)
P(a('tray')+.8,'Eb4',.28); plink(after('mood4',1)+.35,['G4','Gb4'],.24,.32); plink(after('walk4')+.2,['Bb4','Ab4','Gb4'],.2,.3)
P(after('banana')+1.4,'C4',.3); S(after('please')+.3,z('candle')-after('please')-.8,['C3','Db3'],.24,2,2); P(a('candle')+2.1,'Eb4',.32); P(a('candle')+4.9,'C3',.32)
plink(after('worse',3)+.35,['Eb4','D4'],.26,.3); S(after('whatdo',1)+.2,3,['Ab2','Eb3'],.3,1.4,2); P(after('whatdo',1)+.5,'G4',.36)
theme(a('think4')+.1,z('think4')-.4,1.05,MAJ,.42,left=.55,pat='flow',st=.42)
P(after('sits4',0)+.7,'Eb4',.3); P(after('sits4',2)+.4,'Eb3',.32); P(after('sits4',2)+.9,'G4',.32)
for q,n in((2.6,'Eb3'),(5.4,'Bb3'),(8.2,'G4')): P(a('sitdown')+q,n,.26)
S(a('tick4')+2.4,z('shadow4')-a('tick4')-6.4,['C3','Db3','Ab3'],.3,4,3); P(a('tick4')+4,'G4',.3); P(a('tick4')+6.2,'Ab4',.28); P(after('shadow4',2)+.6,'G4',.32); P(after('shadow4',2)+1.8,'Eb4',.3)
S(after('ifstop',2)+.2,4.6,['C3','G3'],.24,2,2.4); P(after('ifstop',2)+.9,'G4',.32); P(after('ifstop',2)+2.2,'F4',.3)
S(after('list',1)-.2,5,['Ab2','Eb3','C4'],.42,1.4,2.6); [P(after('list',1)+q,n,.4) for q,n in((.2,'C5'),(1.3,'Bb4'),(2.4,'G4'),(3.5,'Ab4'))]
t=after('close4',0)+.7; S(t,3.4,['Eb3','Bb3'],.32,1.6,2); [P(t+q,n,.34) for q,n in((.2,'Eb3'),(.9,'Bb3'),(1.6,'G4'))]; P(after('close4',1)+.3,'C4',.28)
plink(after('myline',1)+.35,['Eb4','G4','Bb4'],.24,.36); S(after('myline',1)+.4,3,['Eb3','Bb3'],.28,1.2,2)
# the phone weighs a hundred pounds
[Z(a('give4')+.6+i*.42,n,.62) for i,n in enumerate(['G3','Gb3','F3','E3','Eb3'])]; Z(a('give4')+3.2,'Eb2',.9); P(a('give4')+3.2,'Eb2',.4); plink(a('give4')+3.9,['Bb3','Bb3'],.2,.24)
for i in range(3): Z(after('sir',i)+.35,'Eb3',.4); Z(after('sir',i)+.75,'Bb2',.36)
plink(after('toast4',0)+.15,['Bb3','Eb4','G4','Bb4'],.13,.42)
# she laughs, and then it turns. Soft and classical, only the piano at first
t=a('laugh4')+3.9; spice(t,.95,[(0,'C3',.7),(0,'Eb5',1),(.5,'G3',.5),(1,'Eb4',.5),(1.5,'D5',.8),(2,'C5',.9),(2.5,'G4',.5),(3,'Ab2',.7),(3,'C5',.9),(3.5,'Eb3',.5),(4,'C4',.5),(4.5,'Bb4',.8),(5,'Ab4',.9),(6,'Eb3',.7),(6,'G4',1),(6.5,'Bb3',.5),(7,'Eb4',.5),(7.6,'Bb4',.7)],.44); S(t+1.4,6,['C4','Eb4'],.34,2.4,2.6); S(t+4,4.4,['Ab2','Eb3'],.34,2,2.6)
plink(after('toastq',1)+.2,['Eb4','G4','Bb4','Eb5'],.16,.38)
# the party: his song, small and happy, out of a phone
song(a('party')+.3,int((z('party')-a('party')-.6)/BAR),.4,.4,1.1); 
theme(a('laughp')+1.6,z('laughp')-.3,.78,MAJ,.42,left=.55,pat='flow',st=.3)
t=theme(a('two4')+.5,after('two4',2)-.2,1.0,MAJ,.26,left=.5,pat='waltz'); finale(0,1.0,.42,at=t)
# ── sounds
rooms(('wet4','silence'),('knock4','tired4'),('tray','candle'),('worse','whatdo'),('sits4','sits4'),('sitdown','laugh4'),('couch4','toastq'),('laughp','laughp'),('two4','two4'))
for t in(1.4,4.4): tick(a('wet4')+t,.02,1100)
tick(a('silence')+1,.02,1100); tick(a('silence')+3.6,.02,1100); noise(a('wet4')+.1,1.2,500,4000,.02); noise(a('wet4')+1.3,1.2,500,4000,.018)
knock(a('knock4')+1.05); 
tick(a('toast1')+.75,.08,700); thump(a('toast1')+.75,180,.12,.03); bed(a('toast1')+.9,pp,hum60,.006,.3,.1); tick(pp,.14,900); thump(pp,210,.2,.03); clink(pp+.03,.03)
bed(a('toast2'),a('toast2')+2,hum60,.006,.2,.1); tick(a('toast2')+2,.14,900); thump(a('toast2')+2,210,.2,.03); clink(a('toast2')+2.03,.03)
for i in range(22): noise(a('list1')+.4+i*.215,.13,1500,5200,.02)
def beep(t,g=.02): n=int(.16*SR); q=np.arange(n)/SR; add(t,np.sin(2*np.pi*2350*q)*np.minimum(1,np.minimum(q/.01,(.16-q)/.02)),g)
t=a('alarm')
while t<z('alarm')-.3: beep(t,.012 if L('alarm')['t']-.2<t<after('alarm')+.1 else .024); t+=.62
for i in range(9): noise(a('alarm')+.1+i*.84,.6,300,2400,.03)
door(a('tray')+2.2,.5); clink(a('tray')+2.6,.03); clink(a('tray')+2.9,.02); clink(a('mood4')+.2,.015); clink(a('candle')+.5,.02); noise(a('candle')+1.95,.5,900,5000,.035); 
for i in range(4): step(a('candle')+.4+i*.42,.05)
door(a('candle')+4.95,.55); clink(a('worse')+.9,.03); cloth(a('worse')+.3,.03); thump(a('worse')+.6,80,.12,.06); cloth(a('sits4')+.1,.02)
for i in range(4): step(a('sitdown')+.2+i*.45,.05)
cloth(a('sitdown')+2.5,.045); thump(a('sitdown')+3.4,75,.12,.06); clocktick(a('sitdown')+3.6,z('ifstop'),.011); clocktick(a('list'),z('close4'),.007)
cloth(after('close4',0)+.8,.06); cloth(after('close4',0)+1.4,.04)
for i in range(3): buzz(a('ring4')+.3+i*1.45,.05,.85)
buzz(a('give4')+.3,.03,.6); buzz(a('give4')+1.7,.03,.6); thump(a('give4')+3.15,70,.3,.09); tick(a('sir')+.2,.05,1200)
def grumble(t,d):                                               # the man on the other end of the line, no words
    q0=t
    while q0<t+d: n=int(.13*SR); q=np.arange(n)/SR; f=rng.uniform(95,135); add(q0,bp(sum(np.sin(2*np.pi*f*h*q)/h for h in range(1,12)),500,1900)*np.hanning(n),.028); q0+=rng.uniform(.12,.17)
grumble(after('sir',0)+.25,1.1); grumble(after('sir',1)+.2,.9); grumble(after('sir',2)+.2,1.2); grumble(after('toast4',0)+.2,.55); tick(after('toast4',1)+.35,.06,900)
chuckle(a('laugh4')+.1,245,10,.03); chuckle(a('laugh4')+1.9,238,8,.026)
for i,q in enumerate((3.7,4.9,6.2,7.5,9.2,10.8)): breath(a('laugh4')+q,.02-.002*i)
cloth(a('laugh4')+8.2,.03); clocktick(a('laugh4')+7,z('laugh4')-1,.006)
tv(a('couch4')+.2,a('couch4')+3.2,.03); tv(a('couch4')+3.2,z('toastq')-.4,.008)
def cheer(t,d,g):
    for i in range(int(d*16)): n=int(rng.uniform(.18,.4)*SR); q=np.arange(n)/SR; f=rng.uniform(330,620); add(t+rng.uniform(0,d),bp(sum(np.sin(2*np.pi*f*(1+.05*np.sin(q*9))*h*q)/h for h in range(1,7)),700,4200)*np.hanning(n),g,rng.uniform(-.6,.6))
cheer(a('party')+.1,z('party')-a('party')-.5,.007); cheer(a('party')+.2,1.6,.007)
chuckle(a('laughp')+.2,245,9,.032); chuckle(a('laughp')+.5,140,8,.024); chuckle(a('laughp')+1.9,240,10,.03); chuckle(a('laughp')+3.8,238,6,.02); cloth(a('laughp')+1.2,.04)
cloth(a('two4')+2,.03)
def voicefx(s,l,v):
    if s['mood']=='hall4' and l['who']=='M': return through(v)
    if l['who'] in 'DX': return onphone(v)
    return v
