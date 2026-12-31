"""Speaks every line of an episode with Kokoro, a free open-source voice model (Apache 2.0).
Usage: python voice.py EPISODE MODEL_DIR   -> voice<n>.wav (speech only), voice<n>.json (timing and mouth movement)
MODEL_DIR holds kokoro.onnx and voices.npz, see README.md."""
import sys,json,subprocess,os,pickle,numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly,butter,sosfiltfilt
from kokoro_onnx import Kokoro
n,where=sys.argv[1],sys.argv[2]; SR,FPS=44100,24
# voice, pitch (above 1 is higher and smaller), pace, language
CAST={'CHRIS':('am_puck',1.03,.93,'en-us'),'SHADOW':('am_onyx',.95,.92,'en-us'),'SIS':('af_bella',1.05,.95,'en-us'),
 'CACTUS':('bm_george',1.26,.95,'en-gb'),'ALIEN':('am_echo',1.3,.95,'en-us'),'GATOR':('am_fenrir',.88,.95,'en-us'),
 'GRANNY':('bf_isabella',.98,.92,'en-gb'),'ROSA':('af_nova',1.0,.95,'en-us'),'TIMBER':('am_michael',.91,.93,'en-us'),
 'DOT':('bf_lily',1.0,.92,'en-gb'),'PIDGE':('am_eric',1.22,.98,'en-us'),'MAPLE':('af_sarah',.9,.93,'en-us'),'BEAU':('bm_fable',1.2,.93,'en-gb'),
 'ACE':('am_liam',1.0,.96,'en-us'),'POLO':('am_adam',1.4,.9,'en-us'),
 'MO':('am_santa',.95,.8,'en-us'),'GUS':('bm_lewis',1.18,.95,'en-gb')}
CAST.update({'RAY':('bm_daniel',1.0,.93,'en-gb'),'BIBI':('af_sky',1.27,.95,'en-us'),'LUPE':('af_kore',1.0,.95,'en-us'),'RADIO':('am_adam',.93,.98,'en-us'),'ANNOUNCER':('am_michael',1.06,1.08,'en-us')})   # the movie
CAST['MARIA']=CAST['SIS']                                # she gets her name in episode 3
CROWD=['CHRIS','SHADOW','ROSA','ACE','TIMBER','DOT','PIDGE','MAPLE']   # EVERYONE
SAY={"Brrr":"Burr","Zzzzz. ":"","Zzzzz.":"","AAAAAH":"Aah","SHADOOOW":"Shadow","SALEEEM":"Salem","Shhh":"Hush","Shh!":"Hush!","Psst. Salem":"Hey, Salem","Aaaand":"And","Chriiis":"Chris","Pokémon":"Pokeymon","2,800":"twenty eight hundred","Evenin'":"Evening","St. Louis":"Saint Louis","Beau":"Bo","U.S.A.":"you ess ay","sooo diiizzzyyy":"so dizzy","WOOOOW":"Wow","AAAAH":"Aah","Shh now":"Hush now","BIRTH...":"Birth.","sec... a SANDWICH":"seck, a sandwich","I... am... Mo":"I, am, Mo","H-":"H","y'all":"yall","Y'all":"Yall"}
st=json.loads(subprocess.check_output(['node','story.js'] if n=='1' else ['node','story2.js'] if n=='2' else ['node','trip/story.js',n])); L=st['lines']
END={'1':300,'2':600}.get(n) or st['len']
tts=Kokoro(where+'/kokoro.onnx',where+'/voices.npz')
def words(x):
    for a,b in SAY.items(): x=x.replace(a,b)
    # capitals are only for the captions; the voice would spell some of them out
    out=[w if w.strip('.,!?\'"').upper() in('I',"I'M","I'LL") else (w.capitalize() if w.isupper() and len(w)>1 and i==0 else w.lower() if w.isupper() and len(w)>1 else w) for i,w in enumerate(x.lstrip('.').split())]
    return ' '.join(out)
def trim(a):
    e=np.convolve(np.abs(a),np.ones(480)/480,'same'); k=np.where(e>.012*max(1,e.max()/.1))[0]
    return a[max(0,k[0]-480):k[-1]+1400]
def crowd(s):                                            # in the movie only the friends who are there call out
    if int(n)<21: return CROWD
    q=[c['n'] for z in st['SCENES'] if z['a']<=s<z['b'] for c in z['cast'] if c['n'] in CAST][:8]
    return q if len(q)>1 else [c for c in CROWD if c!='SHADOW']
def speak(w,x,room,CROWD=CROWD):
    if w=='EVERYONE':
        P=[speak(q,x,room)[0] for q in CROWD]; a=np.zeros(max(map(len,P))+2600)
        for i,p in enumerate(P): a[i*300:i*300+len(p)]+=p*.42
        return np.tanh(a*1.3)/1.3,1
    v,p,pace,lang=CAST[w]; speed=pace/p
    for _ in range(4):
        a,sr=tts.create(words(x),voice=v,speed=float(np.clip(speed,.5,2)),lang=lang); a=trim(np.asarray(a,float))
        a=resample_poly(a,SR,int(round(sr*p/10))*10)      # playing it faster or slower moves the pitch
        if len(a)/SR<=room: break
        speed*=len(a)/SR/room*1.03
    t=np.arange(len(a))/SR
    if w=='ALIEN': a=.55*a+.75*a*np.sin(2*np.pi*62*t)
    if w=='GRANNY': a=np.interp(t+.0011*np.sin(2*np.pi*5.5*t),t,a)*(1+.12*np.sin(2*np.pi*5.5*t))
    a=sosfiltfilt(butter(2,70,'high',fs=SR,output='sos'),a)
    a*=.13/np.sqrt((a[np.abs(a)>.02*np.abs(a).max()]**2).mean()); a=np.tanh(a*1.6)/1.6
    f=int(.008*SR); a[:f]*=np.linspace(0,1,f); a[-f:]*=np.linspace(1,0,f)
    return a,speed*p/pace
CACHE=f'voice{n}.cache'; done=pickle.load(open(CACHE,'rb')) if os.path.exists(CACHE) else {}   # finished lines are kept, so a change is quick
track=np.zeros(END*SR); info=[]
for i,(w,s,d,x) in enumerate(L):
    if w not in CAST and w!='EVERYONE' or not x.strip('. '): info.append(None); continue          # moos and meows are sound effects, and … is silence
    room=min(d+.15,(L[i+1][1] if i+1<len(L) else END)-s-.08)
    key=repr((CAST.get(w,crowd(s)),words(x),round(room,2)))
    if key not in done: done[key]=speak(w,x,room,crowd(s)); pickle.dump(done,open(CACHE,'wb'))
    a,rush=done[key]; k=int(s*SR); track[k:k+len(a)]+=a
    m=int(np.ceil(len(a)/SR*FPS)); e=np.array([np.sqrt((a[int(j*SR/FPS):int((j+1)*SR/FPS)+1]**2).mean()) for j in range(m)])
    info.append({'dur':round(len(a)/SR,2),'mouth':[int(q) for q in np.clip(e/.17,0,1)*9]})
    if rush>1.12 or len(a)/SR>room: print('hurried' if len(a)/SR<=room else 'TOO LONG',w,round(rush,2),x)
wavfile.write(f'voice{n}.wav',SR,(track*32767).astype(np.int16)); json.dump(info,open(f'voice{n}.json','w'),separators=(',',':'))
print('lines',sum(q is not None for q in info),'peak',round(np.abs(track).max(),2),'seconds of speech',round(sum(q['dur'] for q in info if q)))
