"""Speaks the episode with this show's own voices (cast.json). EP=01 OUT=folder python voice.py MODEL_DIR
-> OUT/epNN/voice.json (how long, how open the mouth) and voice.npz (sound). Only lines without a recording are spoken."""
import re,os,sys,json,subprocess,numpy as np,pyworld as pw
from scipy.signal import butter,sosfiltfilt,resample_poly
from kokoro_onnx import Kokoro
H=os.path.dirname(os.path.abspath(__file__)); CAST=json.load(open(H+'/cast.json')); SR=44100
SAY=json.load(open(H+'/say.json')) if os.path.exists(H+'/say.json') else {}
bnd=lambda a,lo,hi:sosfiltfilt(butter(2,[lo,hi],'band',fs=SR,output='sos'),a)
def level(a,v=.11): return np.tanh(a*v/np.sqrt((a[np.abs(a)>.02*np.abs(a).max()]**2).mean())*1.4)/1.4
def world(a,f):
    x=np.ascontiguousarray(resample_poly(a,1,2),dtype=float); r=SR//2; f0,t=pw.harvest(x,r); sp=pw.cheaptrick(x,f0,t,r); ap=pw.d4c(x,f0,t,r); f0,sp,ap=f(f0,sp,ap); return resample_poly(pw.synthesize(f0,np.ascontiguousarray(sp),np.ascontiguousarray(ap),r),2,1)
def stretch(a,n):                                            # longer or shorter, the voice stays as high as it was
    k=n/len(a); return np.pad(world(a,lambda f,s,p:tuple(np.stack([np.interp(np.linspace(0,len(q)-1,int(len(q)*k)),np.arange(len(q)),c) for c in np.atleast_2d(q.T)],1).squeeze() for q in(f,s,p))) if abs(k-1)>.02 else a,(0,n))[:n]
def echo(a,q,wet=1):
    o=np.concatenate([a,np.zeros(int(max(t for t,_ in q)*SR)+100)])
    for t,g in q: j=int(t*SR); o[j:j+len(a)]+=a*g*wet
    return o
def fx(a,k):
    if k=='whisper': b=world(a,lambda f,s,p:(f*0,s*(np.linspace(.35,1.6,s.shape[1])**2),np.ones_like(p))); return level(bnd(b,250,9000),.085)
    if k=='hollow':                                          # like wind in a bottle: a low voice, one under it, and breath
        low=world(a,lambda f,s,p:(f*.75,s,p)); br=world(a,lambda f,s,p:(f*0,s,np.ones_like(p))); n=min(map(len,(a,low,br))); y=a[:n]*.9+low[:n]*.38+level(bnd(br,900,8000),.05)[:n]; y=y+.35*bnd(y,1800,4500); return level(echo(y,[(.024,.22),(.19,.13),(.37,.09)]),.12)
    if k=='silk':                                            # soft and close, with a second one just behind it
        lo=world(a,lambda f,s,p:(f*.5,s,np.clip(p+.2,0,1))); br=world(a,lambda f,s,p:(f*0,s,np.ones_like(p))); n=min(map(len,(a,lo,br))); return level(echo(a[:n]*.9+lo[:n]*.22+level(bnd(br,1500,9000),.04)[:n],[(.03,.16),(.11,.1)]),.11)
    if k=='cold': b=world(a,lambda f,s,p:(f*(1-.12*np.linspace(0,1,len(f)))*(1+.03*np.sin(np.arange(len(f))*.12)),s,np.clip(p*1.4+.1,0,1))); return level(echo(b,[(.06,.3),(.17,.2)]),.085)
    if k=='lan': return level(echo(np.tanh(bnd(a,420,3400)*4)*.3,[(.012,.3)]),.1)   # out of a Pocket Lantern
    if k=='twin': o=np.zeros(len(a)+int(.2*SR)); o[:len(a)]+=a; o[int(.2*SR):]+=level(np.tanh(bnd(a,420,3400)*4)*.3,.09); return o   # the real one, and the lantern a little late
    if k=='disc':                                            # out of the big horn: an old record of somebody's voice
        n=len(a); t=np.arange(n)/SR; w=np.interp(np.clip(t+.004*np.sin(t*7.5),0,t[-1]),t,a); w=np.tanh(bnd(w,230,5600)*3)*.35; r=np.random.default_rng(n); d=np.zeros(n)
        for i in r.integers(0,n-400,int(n/SR*18)): d[i:i+60]+=r.uniform(-.5,.5)*np.exp(-np.arange(60)/12)
        return level(echo(w,[(.013,.24),(.17,.1)])+.026*np.pad(d+bnd(r.normal(size=n),1500,6000)*.12,(0,len(echo(w,[(.17,.1)]))-n)),.12)
    if k=='horn': return level(a+.35*bnd(a,700,2600)+.12*np.pad(a,(int(.018*SR),0))[:len(a)],.12)   # bright, out of a wooden box
    if k=='hush':                                            # a very polite whisper out of an iron box
        b=world(a,lambda f,s,p:(f*0,s*(np.linspace(.5,1.4,s.shape[1])**2),np.ones_like(p))); n=min(len(a),len(b)); y=a[:n]*.62+level(bnd(b,700,8000),.06)[:n]; y=y+.5*bnd(y,1500,4200); return level(echo(y,[(.006,.34),(.0125,.26),(.021,.18),(.09,.08)]),.12)
    if k=='muf': return level(bnd(a,120,1500)+.25*bnd(a,1500,3200),.11)   # from inside, behind a thick door
    if k=='thru': return level(bnd(a,110,2300)+.2*bnd(a,2300,5000),.1)   # through a wooden door
    if k=='tinyv': return level(a,.05)
    if k=='icy': b=world(a,lambda f,s,p:(f*.93,s,np.clip(p*1.3+.12,0,1))); return level(echo(bnd(b,200,7000),[(.05,.3),(.13,.22),(.3,.14)]),.085)
    if k=='glass': b=world(a,lambda f,s,p:(f*.95,s,np.clip(p*1.1+.04,0,1))); return level(echo(b+.3*bnd(b,1800,5200),[(.045,.16),(.11,.1)]),.1)   # cold and smooth, and still easy to understand
    if k=='huge': b=world(a,lambda f,s,p:(f*.9,s,p)); return level(echo(b+.25*bnd(b,90,240)+.25*bnd(b,1600,4600),[(.07,.1),(.21,.08),(.42,.05)]),.13)   # as big as a mountain, and still easy to understand
    if k=='far': return level(echo(bnd(a,200,3600),[(.16,.35),(.33,.2)]),.08)
    return a
class Voices:
    def __init__(s,d): import onnxruntime as ort; o=ort.SessionOptions(); o.intra_op_num_threads=1; s.tts=Kokoro.from_session(ort.InferenceSession(d+'/kokoro.onnx',o,providers=['CPUExecutionProvider']),d+'/voices.npz'); z=np.load(d+'/voices.npz'); s.z={k:z[k] for k in z.files}
    def say(s,who,x,pace=1):
        c=CAST[who]; p=c['pitch']; a,sr=s.tts.create(x,voice=sum(s.z[n]*g for n,g in c['mix'].items()),speed=max(.5,c['pace']*pace/p),lang='en-us'); a=np.asarray(a,float)
        e=np.convolve(np.abs(a),np.ones(480)/480,'same'); i=np.where(e>.03*e.max())[0]; a=a[max(0,i[0]-900):i[-1]+2200]; a=resample_poly(a,SR,int(round(sr*p/10))*10); a=sosfiltfilt(butter(2,70,'high',fs=SR,output='sos'),a)
        if c.get('warm'): a=a+.18*bnd(a,110,260)
        if c.get('warp'): w=c['warp']; a=world(a,lambda f,s,q:(f,np.stack([np.interp(np.arange(s.shape[1])*w,np.arange(s.shape[1]),r) for r in s]),q))   # the mouth of a bigger person, just as high: easier to understand
        a=level(a); a=fx(a,c.get('fx','')); n=400; a[:n]*=np.linspace(0,1,n); a[-n*4:]*=np.linspace(1,0,n*4); return a
def info(a):
    m=int(np.ceil(len(a)/SR*24)); r=np.array([np.sqrt((a[int(j*SR/24):int((j+1)*SR/24)+1]**2).mean()) for j in range(m)])
    return {'dur':round(len(a)/SR,2),'mouth':[int(v) for v in np.clip(r/.15,0,1)*9]}
def speak(V,l):
    who=l['who']; who=who+'_N' if 'n' in l['fx'].split('+') else who; who=next((q[3:] for q in l['fx'].split('+') if q.startswith('as_')),who); c=CAST[who]; x=SAY.get(l['x'],l['x']).lstrip('. ')
    if 'all' in c:
        L=[V.say(w,x,l['pace']) for w in c['all']]
        if who in('FIVE','FOUR','SIXA','TWOZ','ESIX','TSIX','FIVEM','EVERY'):                                     # they shout together: everybody as long as the middle one
            m=int(np.median([len(b) for b in L])); L=[stretch(b,m) for b in L]
        n=max(map(len,L))+4000; a=np.zeros(n)
        for i,b in enumerate(L): j=i*120 if who in('FIVE','FOUR','SIXA','TWOZ','ESIX','TSIX','FIVEM','EVERY') else i*5200%9000; b=b[:n-j]; a[j:j+len(b)]+=b*.55
        a=level(a,.13)
    else: a=V.say(who,x,l['pace'])
    for k in l['fx'].split('+'):
        if k: a=fx(a,k)
    return info(a),a.astype(np.float32)
def save(p,**k): np.savez(p+'.tmp.npz',**k); os.replace(p+'.tmp.npz',p)
if __name__=='__main__':                                     # voice.py MODEL_DIR [parts]: the new lines are shared out over some helpers that work side by side
    EP=os.environ.get('EP','01'); D=f"{os.environ.get('OUT',H+'/out')}/ep{EP}"; os.makedirs(D,exist_ok=True); j,z=D+'/voice.json',D+'/voice.npz'
    if len(sys.argv)>3:                                      # a helper: speaks its share, keeps what it has every 10 lines
        k=int(sys.argv[3]); todo=json.load(open(D+'/todo.json'))[k::int(sys.argv[2])]; p=f'{D}/part{k}.npz'; have=dict(np.load(p)) if os.path.exists(p) else {}; V=Voices(sys.argv[1])
        for n,q in enumerate(todo):
            if q['key'] in have: continue
            have[q['key']]=speak(V,q)[1]
            if n%10==9: save(p,**have); print(k,n+1,'of',len(todo),flush=True)
        save(p,**have); sys.exit()
    import glob
    J=json.loads(subprocess.check_output(['node','render.js','json'],cwd=H)); Q={l['key']:l for l in J['lines']}
    snd=dict(np.load(z)) if os.path.exists(z) else {}
    for p in glob.glob(D+'/part*.npz'): snd.update(np.load(p)); os.remove(p)
    snd={k:v for k,v in snd.items() if k in Q}; todo=[q for k,q in Q.items() if k not in snd]; P=min(int(sys.argv[2]) if len(sys.argv)>2 else 4,max(1,len(todo)))
    if todo:
        json.dump(todo,open(D+'/todo.json','w')); E=dict(os.environ,OMP_NUM_THREADS='1',OPENBLAS_NUM_THREADS='1')
        R=[subprocess.Popen([sys.executable,os.path.abspath(__file__),sys.argv[1],str(P),str(k)],env=E) for k in range(P)]; bad=[r for r in R if r.wait()]
        for p in glob.glob(D+'/part*.npz'): snd.update(np.load(p))
        save(z,**snd); [os.remove(p) for p in glob.glob(D+'/part*.npz')]
        if bad: sys.exit('a helper stopped')
    out={k:info(v) for k,v in snd.items()}; json.dump(out,open(j,'w'),separators=(',',':')); np.savez(z,**snd); print(len(todo),'new,',len(out),'lines,',round(sum(v['dur'] for v in out.values())),'s')
