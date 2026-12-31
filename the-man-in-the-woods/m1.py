# "The Man in the Woods": low strings, a music box that is a little out of tune, and a lot of quiet. The house does most of the playing.
KNK=json.load(open('kn.json')); ids=[s['id'] for s in st['SHOTS']]
def box(t,n,v=.5,cents=-14):
    f=hz(m(n))*2**(cents/1200); d=2.4; q=np.arange(int(d*SR))/SR; y=(np.sin(2*np.pi*f*q)+.5*np.sin(2*np.pi*f*3.01*q)*np.exp(-q*9)+.25*np.sin(2*np.pi*f*5.42*q)*np.exp(-q*22))*np.exp(-q*2.3)*np.minimum(1,q/.002)
    if 0<=t<LEN: i=int(t*SR); j=min(len(piano),i+len(y)); piano[i:j]+=(y[:j-i]*v*.16)[:,None]
LUL=[(0,'E5'),(1,'C5'),(2,'A4'),(3,'B4'),(4,'C5'),(6,'A4'),(8,'E5'),(9,'F5'),(10,'E5'),(11,'D5'),(12,'B4'),(14,'Ab4')]
def lul(t,b=.62,v=.5,n=12,sl=0): [box(t+q*b*(1+sl*i/12),x,v*(1 if q%4==0 else .8)) for i,(q,x) in enumerate(LUL[:n])]
def dread(t0,t1,v=.4,sets=(('A1','E2','A2'),('A1','F2','Ab2'),('Ab1','E2','B2'),('A1','Eb2','A2'))):
    t=t0; i=0
    while t<t1-1: d=min(9,t1-t); S(t,d,sets[i%len(sets)],v,2.6,3); t+=7.6; i+=1
def swell(t,d,ns,v): S(t,d,ns,v,d*.92,.35)
def hit(t,v=.9,ns=('A1','Bb1','E2','Eb3','B3','F4')): S(t,1.6,ns,v,.03,2.4); thump(t,44,.5,.3); P(t,'A1',.8)
def wind(t0,t1,g=.012):
    def y(n): q=np.arange(n)/SR; w=bp(rng.normal(size=n),140,700); return w*(.55+.45*np.sin(q*.55+1)*np.sin(q*.23))
    bed(t0,t1,y,g,2,2)
def crick(t0,t1,g=.006):
    def y(n): q=np.arange(n)/SR; return np.sin(2*np.pi*4300*q)*np.maximum(0,np.sin(2*np.pi*22*q))*(np.sin(2*np.pi*.62*q)>-.1)
    bed(t0,t1,y,g,1.5,1.5)
def creak(t,d=1.1,g=.05,f0=38,f1=70):
    n=int(d*SR); q=np.arange(n)/SR; f=f0+(f1-f0)*q/d+6*np.sin(q*9); ph=np.cumsum(f)/SR; y=(ph%1<.06).astype(float)-.06; y=bp(y,380,1500)*np.hanning(n)**.5; add(t,y,g*6)
def scratch(t,n0=3,g=.05,d=.42):
    for i in range(n0): n=int(d*SR); q=np.arange(n)/SR; add(t+i*(d+.12),bp(rng.normal(size=n)*(1+np.sign(np.sin(2*np.pi*61*q))),900,4800)*np.hanning(n),g)
def kn3(t,g=1,f=None):
    for i in range(3):
        for F,G,D in((92,.6,.07),(178,.35,.04)): thump(t+i*.62,F,G*g,D)
        n=int(.06*SR); add(t+i*.62,bp(rng.normal(size=n),250,1900)*np.exp(-np.arange(n)/SR/.012),.35*g)
def growl(t,d=2.6,g=.06): n=int(d*SR); q=np.arange(n)/SR; ph=np.cumsum(48+5*np.sin(q*3))/SR; add(t,bp(((ph%1)<.3)*1.-.3,120,900)*np.hanning(n)*(1+.4*np.sin(2*np.pi*23*q)),g)
def hiss(t,d=1,g=.06): noise(t,d,2600,9000,g)
def purr(t,d,g=.02): growl(t,d,g)
def static(t,d,g=.02): n=int(d*SR); add(t,bp(rng.normal(size=n),500,5000)*(.5+.5*(rng.random(n//441+1).repeat(441)[:n])),g)
def wet_breath(t,n=3,g=.05):
    for i in range(n): noise(t+i*1.7,.9,180,1100,g); noise(t+i*1.7+.85,.7,120,700,g*.8); [tick(t+i*1.7+.2+rng.random()*1.1,g*.35,500+rng.random()*600) for _ in range(5)]
def heart(t0,t1,g=.16,e=.95):
    q=t0
    while q<t1: thump(q,48,g,.09); thump(q+.24,42,g*.7,.09); q+=e
def steps(t,n,e=.8,g=.11): [step(t+i*e+rng.normal()*.02,g) for i in range(n)]
def ring(t,n=3):
    for i in range(n): buzz(t+i*1.9,.05,1.0); [pop(t+i*1.9+j*.18,1046 if j%2 else 880,.03) for j in range(5)]
for i,T in KNK.items():
    for t in T: kn3(a(i)+t,{'vid1':.45,'n12b':.8,'black':1.1}.get(i,1))
# ── voices that are not where they should be
def low(v,k): x=np.arange(0,len(v)-1,k); return np.interp(x,np.arange(len(v)),v)
def voicefx(s,l,v):
    w=l['who']; i=s['id']
    if w=='T': y=low(v,.86); z_=low(v,.66); n=max(len(y),len(z_)); o=np.zeros(n); o[:len(y)]+=y*1.25; o[:len(z_)]+=z_*.5; h=bp(rng.normal(size=n),700,3200)*np.convolve(np.abs(o),np.ones(400)/400,'same')*1.1; return (o+h)*1.1
    if w=='U' and i=='see16': return through(v,1500,1.5)
    if w=='U': q=np.arange(len(v))/SR; y=onphone(v*(1+.22*np.sin(2*np.pi*6.5*q))); return np.tanh(y*2)*.6
    if w=='Q': d=int(.19*SR); o=np.r_[v,np.zeros(3*d)]; [o.__setitem__(slice(j*d,j*d+len(v)),o[j*d:j*d+len(v)]+v*.4**j) for j in(1,2)]; return o*.95
    if w=='H': return through(v,2300,1.3)
    if i in('phone2',) and w=='G' or i in('call','two') and w in('N','M'): return onphone(v)
    return v
Vz=np.load('c1/voice.npz'); call=lambda t,k,g: add(t,through(np.array(Vz[k],float),1500,1),g)
# ── part one
S(a('card')+.6,6,['A1','E2'],.35,2.5,2.5); lul(a('card')+2,.7,.42,6)
dread(a('win1'),z('never')-1,.3); lul(a('never')+3.4,.75,.34,6,.5); swell(a('never')+6,z('never')-a('never')-6.2,['A1','Bb2','E3'],.7)
hit(a('title')+1.6,.8); lul(a('title')+2.6,.72,.6); dread(a('title')+1,z('title'),.5)
t=a('walk')+.2; B=.42                                              # five friends and a good day
for b in range(12):
    if t<z('guys')-2.4:
        c=[('C3','G3','E4'),('A2','E3','C4'),('F2','C4','A3'),('G2','D4','B3')][b%4]; Z(t,c[0],.6); [Z(t+q*B,n,.36) for q in(1,2) for n in c[1:]]; t+=3*B
dread(a('cabin'),z('knock'),.34); P(a('cabin')+2,'E4',.3); box(a('cabin')+4,'C5',.4); box(a('cabin')+5,'A4',.4)
for q in(2,2.35,2.7,6,6.35,6.7): kn3 and thump(a('knock')+q,150,.32,.04); [tick(a('knock')+q,.05,700) for q in(2,2.35,2.7,6,6.35,6.7)]
dread(a('peek'),z('open')-6,.4); swell(a('open')+.5,4,['A1','B2','F3'],.5); P(after('open')+.3,'A1',.7); S(after('open'),3,['A1','Ab2'],.5,.5,2)
creak(a('open')+1,2.6,.06); dread(a('in1'),z('in1'),.32); lul(a('in1')+3,.8,.3,5)
for i,n in enumerate(['C3','G3','E4','G3']): Z(after('smell',1)+.4+i*.2,n,.4)
[Z(a('sit')+.4+i*.36,n,.4) for i,n in enumerate(['A2','E3','C4','E3','A2','E3','Ab2','E3'])]
[box(a('count')+2.4+i*.85,n,.6) for i,n in enumerate(['A4','B4','C5','D5','Eb5'])]; S(a('count')+5.8,5,['A1','Eb3'],.45,1.5,2); dread(a('empty'),z('empty'),.42); creak(a('empty')+7.6,.9,.06,55,40); box(a('empty')+9.4,'Eb5',.5); box(a('empty')+10.6,'E5',.4)
dread(a('keys'),z('call')-1,.26); swell(a('steps')+3,5,['A1','Bb2','F3'],.7); creak(a('steps')+8,1.6,.06); swell(a('call')+5.5,z('call')-a('call')-6,['A1','Eb3','E3'],.5)
dread(a('lampf'),z('lampf'),.5); swell(a('lampf')+2,5.6,['A1','Bb1','E3','F3'],.7)
P(a('bench')+1,'A3',.3); P(a('bench')+4,'E4',.26); dread(a('field'),z('field'),.42); swell(a('field')+2.8,2.7,['Bb1','A2','F3','E4'],.8); lul(a('field')+7,.8,.3,6)
for i,q,n in(('ask',1,'E4'),('why',.4,'C4'),('mom',3.6,'F4'),('dad',1,'D4'),('whyn',.5,'C4'),('rule',.4,'A3'),('more',.4,'Ab3')): P(a(i)+q,n,.3); P(a(i)+q+1.5,'A2',.28)
dread(a('mom')+1,z('went'),.32); lul(a('rule')+2,.9,.26,5); dread(a('rule'),z('yard'),.36); swell(a('yard')+2.8,3.2,['Bb1','A2','F3','E4'],.95); hit(a('yard')+6,.35,('A1','Bb1','E2'))
theme_=[(0,'A3'),(0,'E4'),(2,'C4'),(3,'B3'),(4.6,'A3'),(6.2,'E4'),(7.8,'F4'),(9.2,'E4'),(11,'A3'),(12.6,'Ab3')]; [P(a('desks')+.6+q,n,.36) for q,n in theme_]; S(a('desks')+3,z('poster')-a('desks')-4,['A2','E3','C4'],.36,3,3); dread(a('lookf'),z('lookf'),.45)
dread(a('garage')+6,z('garage'),.3); hit(a('dark')+1.2,.5,('A1','Bb1','Eb2')); swell(a('dark')+1.5,2.1,['Bb1','B1','F2'],.8)
dread(a('two')+8,z('creak'),.3); creak(a('creak')+2.4,1.7,.08); swell(a('creak')+3.4,z('creak')-a('creak')-3.6,['A1','Bb2','E3','F3'],.8); lul(a('never2')+.8,.8,.5,12,.6); S(a('never2')+1,8,['A2','E3','C4'],.36,2.5,3)
# ── part two
lul(a('shelf')+1.2,.8,.3,6); P(a('shelf')+3,'A2',.3); dread(a('five'),z('five'),.45); box(after('five',1)+1,'E5',.5); box(after('five',1)+2,'Eb5',.5)
dread(a('street'),z('lastlamp'),.44); swell(a('lastlamp')+1,7.2,['A1','Bb1','E3','F3'],.9)
clocktick(a('c159')+.5,z('c159'),.028); swell(a('stretch')+3,10.6,['A1','Bb1','E2','B2','F3','E4'],1.05); dread(a('foot2')+2,a('stretch')+4,.4)
P(a('morn')+1,'C4',.36); P(a('morn')+2.2,'G4',.34); P(a('morn')+3.4,'E4',.34); S(a('morn')+.6,4.6,['C3','G3','E4'],.34,1.5,2); S(a('marks')+1.6,8,['A1','Bb2','Eb3'],.6,.6,3); P(a('marks')+1.7,'A1',.7)
P(a('phone2')+.6,'A3',.28); P(after('phone2')+1.4,'C4',.26); S(after('phone2',3)+.2,2.4,['A1','Ab2'],.5,.4,1.6)
dread(a('kn1')+13.6,z('kn1'),.35); swell(a('lean')+3,8.8,['A1','Bb1','E2','F3'],.8); hit(a('eyes')+1.5,.95); dread(a('eyes')+1.6,z('eyes'),.6); swell(a('grab')+.1,2.4,['B1','C2','F3','E4'],1); hit(a('grab')+4.5,.9,('A1','Bb1','B1')); S(a('under11'),z('under11')-a('under11')-1,['A1','Bb1','Eb2'],.8,1.5,.6)
S(after('wake11')+.6,3,['A2','E3'],.25,1,2); S(a('ankle')+1.6,6,['A1','Bb2','Eb3'],.6,.5,2.4); lul(a('check')+1,1,.34,11,.3); dread(a('check'),z('check'),.25)
dread(a('n12a'),z('face12'),.4); swell(a('face12')+2.6,6,['A1','Bb1','F3','E4'],.95)
t=a('coffee')+.3
for b in range(9):                                                  # nobody can live like this
    if t<z('drag')-2: c=[('A2','E3','C4'),('F2','C4','A3'),('E2','B3','Ab3'),('A2','C4','E4')][b%4]; Z(t,c[0],.55); [Z(t+q*.4,n,.34) for q in(1,2) for n in c[1:]]; t+=1.2
plink(after('drag')+1.7,['E4','Eb4','A3'],.24,.34); dread(a('anymore')+3,z('anymore'),.5)
swell(a('tall')+1,6,['A1','Bb1','E3','F3','B3'],1); dread(a('lights13'),z('lights13'),.28); dread(a('cats13'),z('ceil'),.42); swell(a('ceil')+1,6,['E3','F3','B3','C5'],.55); P(after('table13')+1,'A2',.3); box(after('table13')+1.6,'C5',.4); box(after('table13')+2.7,'A4',.4)
P(a('setup')+.6,'A3',.3); P(a('setup')+2,'E4',.26); lul(a('eyes14')+.6,.9,.46,8,.5)
[P(a('sun14')+q,n,.42) for q,n in((.6,'C4'),(1.4,'E4'),(2.2,'G4'),(3.2,'C5'),(4.6,'B4'),(5.8,'G4'),(7,'E4'))]; S(a('sun14')+.6,7,['C3','G3','E4'],.45,1.6,2); S(a('sun14')+9.4,3,['A1','Ab2'],.4,1,1)
dread(a('vid1')+8.8,z('crawl'),.5); swell(a('crawl')+1,11.6,['A1','Bb1','E2','B2','F3'],.95); hit(a('face14')+3.2,.8); swell(a('face14')+4.6,4.2,['A1','Bb1','E3','F3','B3','C5'],1.1); S(a('whisp'),5,['A1','Bb1'],.6,1,.2); hit(a('whisp')+5,.9,('B1','C2','F3','Gb4','F4','B4'))
P(after('drop',1)+.3,'A1',.7); S(a('drop')+3,9,['A1','E2','Bb2'],.45,2,3)
P(a('door15')+1,'A3',.3); P(a('door15')+2.4,'E4',.28); P(after('watch15')+.8,'C4',.26); swell(z('look15')-3.4,2,['A1','Bb2','F3'],.7); hit(z('look15')-1.4,.55,('A1','Bb1','E3')); P(after('believe',0)+.7,'E4',.32); S(after('believe',1)+.5,5,['A1','Eb3','Ab3'],.5,1.4,2)
dread(a('flash'),z('flash')-5,.42); heart(a('flash')+4,a('flash')+11,.2); P(a('flash')+13.2,'C4',.26)
dread(after('cry',0),z('see16'),.5); hit(after('see16')+.3,.8); heart(a('run16'),z('run16')-1.5,.26,.5); swell(a('run16')+3.6,2.9,['A1','Bb1','F3'],.8)
dread(a('win17'),z('hand17'),.42); lul(a('hand17')+1,1,.3,8,.6); swell(a('smile17')+2.6,4.4,['A1','Bb1','E3','F3','B3'],1); dread(a('turn17'),z('turn17'),.55)
dread(a('dirt'),z('leaf'),.4); box(a('leaf')+1.4,'E5',.4); box(a('leaf')+2.4,'C5',.4); box(a('leaf')+3.6,'A4',.4); swell(a('look18')+3,5,['A1','Bb2','E3'],.7); lul(a('cabin18')+.5,1,.5,12,.7); S(a('cabin18')+.2,14,['A1','E2','Eb3'],.5,3,3); hit(a('off18')+2.6,.7,('A1','Bb1','Eb2')); swell(a('off18')+3.4,z('off18')-a('off18')-3.6,['A1','Bb1','E3','F3'],1)
clocktick(a('m2am')+.5,z('m2am')-2,.028); dread(a('chrisq'),z('favor'),.44); swell(a('glass19')+2.6,5.8,['A1','Bb1','E3','F3','B3'],1.05); dread(a('knockb'),z('smile19'),.55); swell(a('smile19')+1.6,L('smile19')['t']-a('smile19')-1.4,['A1','Bb1','E3','F3'],.55); S(after('smile19')-.15,z('smile19')-after('smile19')-.1,['A1','Bb1','E3','F3','B3','E4'],1.1,1.4,.3)
S(a('fiveE')+.3,8,['A1','E2'],.5,2,3); box(a('fiveE')+6,'E5',.5); box(a('fiveE')+7.2,'Eb5',.5); lul(a('end')+.6,.8,.55,8,.4); S(a('end')+.4,5,['A1','E2','C3'],.5,2,3)
# ── the sounds of the places
wind(a('win1'),z('title'),.012); crick(a('win1'),z('win1'),.004); cloth(a('curt')+.8,.05); steps(a('walk')+.4,18,.62,.10); wind(a('walk'),z('open'),.009)
for i in range(8): bird(a('walk')+rng.uniform(0,16),.012)
rooms(('in1','empty'),('keys','call'),('ask','dad'),('whyn','yard'),('garage','creak'),('shelf','shelf'),('c159','check'),('n12a','drag'),('tv13','sun14'),('door15','lock15'),('flash','leaf'),('m2am','smile19')); steps(a('in1')+.6,8,.4,.09); steps(a('empty')+.6,6,.42,.1); creak(a('sit')+.8,.7,.05)
for i in(0,1,2): chuckle(after('smell',1)+.4+i*.13,[260,300,190][i],5,.03); chuckle(after('sit')+.3+i*.1,[270,310,240][i],6,.035)
clink(a('keys')+4,.05); tick(a('phoneD')+1.6,.1,900); steps(a('steps')+4.8,5,.7,.16); wind(a('lampf'),z('lampf'),.014); noise(a('lampf')+6.4,4.6,90,900,.09); crick(a('bench'),z('field'),.005); wind(a('bench'),z('field'),.008); noise(a('ask')+.2,3.4,600,4500,.02); clink(a('ask')+1.4,.04); clink(a('ask')+2.6,.03); tick(a('mom')+.3,.09,700); creak(a('dad')+1,.7,.04)
wind(a('search'),z('went'),.014); steps(a('search')+.3,9,.7,.05); creak(a('went')+1,1.6,.05); bed(a('poster'),z('lookf'),rain,.017,1.5,1.5)
for q,k_,g in((.6,'call:FSam!',.5),(2.9,'call:ODee!',.4),(5.6,'call:FDee!',.34),(7.4,'call:OSam!',.26)):
    if k_ in Vz.files and a('lookf')+q<z('lookf')-1: call(a('lookf')+q,k_,g)
tick(a('dark')+1.2,.14,500); bed(a('garage'),a('dark')+1.2,hum60,.006,.5,.05); bed(a('dark')+3.6,z('dark'),hum60,.006,.05,.5); [creak(a('dark')+3.7+i*1.25,.9,.05/(1+i*.4),50,42) for i in range(5)]
crick(a('street'),a('lastlamp')+8.3,.005); wind(a('street'),z('lastlamp'),.012); tick(a('lastlamp')+8.3,.12,400); tick(a('lastlamp')+8.6,.14,300)
steps(a('foot2')+1.6,9,1.05,.15); creak(a('foot2')+4.2,.9,.04); steps(a('wait2')+3,5,1.1,.07); [bird(a('morn')+q,.012) for q in(.6,2,3.7,5)]; cloth(a('wait2')+.3,.04)
[clink(a('kn1')+13+i*.62,.09) for i in range(3)]; [tick(a('kn1')+13+i*.06,.02,2600) for i in range(30)]; breath(a('lean')+1,.03); breath(a('lean')+3,.03); cloth(a('lean')+3.4,.03); heart(a('lean')+4,a('eyes')+1.4,.2,.9)
cloth(a('grab')+.7,.07); cloth(a('grab')+2.8,.07); noise(a('grab')+4.3,.8,200,2500,.12); [thump(a('grab')+4.4+i*.13,70,.3,.05) for i in range(4)]
wet_breath(a('under11')+.8,4,.075); [tick(a('under11')+.6+i*.11+rng.random()*.05,.035,420+rng.random()*300) for i in range(64)]
[breath(a('wake11')+q,.045) for q in(0,.9,1.8,2.8)]; cloth(a('ankle')+.9,.06); steps(a('check')+.5,14,.85,.08); creak(a('check')+3.9,.8,.04); scratch(a('face12')+.6,4,.06); scratch(a('face12')+4.4,3,.05); creak(a('face12')+3,1.4,.04)
[clink(a('coffee')+.3+i,.05) for i in range(5)]; noise(a('coffee')+.5,3,300,1800,.012); [noise(a('drag')+i*1.25,.9,120,900,.05) for i in range(int((z('drag')-a('drag'))/1.25))]
bed(a('tv13'),z('tall'),lambda n:bp(rng.normal(size=n),300,1400)*(.5+.5*np.sin(np.arange(n)/SR*7)*np.sin(np.arange(n)/SR*2.3)),.007); purr(a('tv13')+.5,7,.012)
[tick(a('lights13')+i*(z('lights13')-a('lights13'))/3+1,.13,500) for i in range(2)]; steps(a('lights13')+.3,13,.7,.09); door(z('lights13')-1.6,.6); hiss(a('cats13')+3.4,1.5,.07); growl(a('cats13')+5.6,3,.08); growl(a('behind')+.4,2.4,.05); creak(a('ceil')+4.8,2.6,.03,30,44); [tick(a('ceil')+4.8+i*.33,.05,380) for i in range(9)]; [thump(a('table13')+i*.07,120,.12,.03) for i in range(9)]; growl(after('table13')+1.4,2,.03)
tick(a('setup')+2,.08,900); pop(a('setup')+3,880,.05); [breath(a('eyes14')+1+i*2.1,.02) for i in range(4)]; [bird(a('sun14')+q,.012) for q in(.5,2.4,4.4,6.6)]
bed(a('vid1'),z('whisp')-1.4,lambda n:bp(rng.normal(size=n),900,5200),.0035,.2,.05); static(a('vid1')+8.8,1.2,.05); cloth(a('vid1')+3.5,.03); cloth(a('vid1')+14,.04); [creak(a('crawl')+1.6+i*1.5,.8,.05,30+i*3,60) for i in range(7)]; [tick(a('crawl')+3+i*.21+rng.random()*.09,.06,350+rng.random()*350) for i in range(44)]; scratch(a('crawl')+2,2,.05); wet_breath(a('face14')+.6,4,.05); creak(a('face14')+1,2.4,.05,24,50)
[noise(a('whisp')+.6+i*.42,.34,1400,6000,.035) for i in range(10)]; static(a('whisp')+5,2.3,.10)
scream=low(np.array(Vz['A:Come here. Hey. Come on.'],float),1.9)[:int(.1*SR)] if 0 else None
_n=int(1.25*SR); _q=np.arange(_n)/SR; _f=430+150*np.minimum(1,_q/.16)-90*_q+9*np.sin(_q*46); _p=2*np.pi*np.cumsum(_f)/SR; _y=sum(np.sin(_p*h)/h**.8 for h in range(1,13)); _y=bp(_y,650,3400)+.5*bp(rng.normal(size=_n),900,4200); add(a('whisp')+5.05,onphone(np.tanh(_y*.8))*np.minimum(1,_q/.04)*np.minimum(1,(_q[-1]-_q)/.12),.085)
thump(a('drop')+.88,120,.45,.06); clink(a('drop')+.9,.11); clink(a('drop')+.95,.08); kn3 and thump(a('door15')+.3,140,.2,.04); steps(a('lock15')+1,4,.6,.09); tick(a('lock15')+5,.16,700); thump(a('lock15')+5,180,.2,.03)
cloth(a('flash')+1.2,.04); tick(a('flash')+.6,.1,1400); ring(a('ring')+.4,int(max(1,(L('ring')['t']-a('ring')-1)//1.9))); static(after('ring')+.4,z('ring')-after('ring')-.4,.03); static(a('cry'),after('cry',1)-a('cry')+.4,.013)
for i in range(6): noise(after('ring')+1.4+i*.62,.34,500,2400,.055)                       # somebody crying on the line
for i in range(4): noise(after('cry',0)+.3+i*.66,.32,500,2400,.045)
[pop(after('cry',1)+1.4+i*.5,440,.04) for i in range(3)]; creak(a('knock16')+6.4,1.2,.05); creak(a('knock16')+8,1.4,.05); cloth(a('knock16')+6.6,.05); [step(a('run16')+.3+i*.24,.2) for i in range(7)]; creak(a('run16')+3.9,2.4,.07,30,62); door(a('run16')+6.5,1.5)
wind(a('win17'),z('turn17'),.013); steps(a('win17')+.4,9,.8,.09); steps(a('win17')+1.5,9,.8,.035); creak(a('turn17')+1.6,2.4,.05,26,40)
wind(a('dirt'),z('leaf'),.007); wind(a('look18')+3,z('cabin18'),.02); creak(a('cabin18')+10.4,1.2,.05); tick(a('off18')+2.6,.17,500); crick(a('chrisq'),z('smile19'),.0035); steps(a('chrisq')-.3,3,.6,.07); tick(a('favor')+8.2,.10,800); wind(a('peep'),z('peep'),.012); breath(a('glass19')+9,.045); breath(a('knockb')+1,.03); breath(a('knockb')+3,.03); creak(a('smile19')+2.4,2,.05,28,40)
