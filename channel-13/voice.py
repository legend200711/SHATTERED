"""Speaks an episode with the characters' own voices (../characters/voices.json) and the ones in cast.json. EP=01 python voice.py MODEL_DIR
-> OUT/epNN/voice.json (how long, how open the mouth) and voice.npz (sound). Only lines that have no recording yet are spoken."""
import re,os,sys,json,subprocess,numpy as np
from concurrent.futures import ThreadPoolExecutor
from scipy.signal import butter,sosfiltfilt
H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H+'/../characters'); import importlib.util as iu
sp=iu.spec_from_file_location('people',H+'/../characters/voice.py'); P=iu.module_from_spec(sp); sp.loader.exec_module(P)
P.CAST.update(json.load(open(H+'/cast.json'))); SR=44100; EP=os.environ.get('EP','01'); D=f"{os.environ.get('OUT',H+'/out')}/ep{EP}"; os.makedirs(D,exist_ok=True)
SAY=json.load(open(H+'/say.json')) if os.path.exists(H+'/say.json') else {}
band=lambda a,lo,hi:sosfiltfilt(butter(2,[lo,hi],'band',fs=SR,output='sos'),a)
def fx(a,k):
    t=np.arange(len(a))/SR
    if k in('radio','phone'): a=np.tanh(band(a,380,3100)*2.4)*.75
    elif k=='robot':
        b=band(a,180,5200); d=int(.006*SR); c=b.copy(); c[d:]+=.55*b[:-d]; a=.8*c+.22*b*np.sin(2*np.pi*92*t)
    elif k=='card': a=np.tanh(band(a,170,6500)*1.8)*.7
    elif k in('far','echo'):
        o=np.concatenate([a if k=='echo' else band(a,150,3200)*.6,np.zeros(int(1.1*SR))])
        for i,(q,g) in enumerate([(.19,.42),(.37,.3),(.55,.2),(.74,.12)]): j=int(q*SR); o[j:j+len(a)]+=a*g
        a=o
    elif k=='old': a=np.tanh(band(a,260,3600)*1.7)*.75; a=a+np.random.default_rng(1).normal(size=len(a))*.0022
    elif k=='tiny': a=band(a,500,5000)*.7
    return a
def speak(l):
    who=l['who']; c=P.CAST[who]; x=SAY.get(l['x'],l['x']).lstrip('. ')
    if not re.search(r'[A-Za-z0-9]',x): return l['key'],{'dur':.9,'mouth':[0]*22},np.zeros(int(SR*.9),np.float32)   # only dots: somebody says nothing
    if 'all' in c:
        L=[V.say(w,x,l['pace']) for w in c['all']]; n=max(map(len,L))+3000; a=np.zeros(n)
        for i,b in enumerate(L): j=i*430; a[j:j+len(b)]+=b*.5
    else: a=V.say(who,x,l['pace'])
    for k in [c.get('fx','')]+l['fx'].split('+'):
        if k: a=fx(a,k)
    m=int(np.ceil(len(a)/SR*24)); r=np.array([np.sqrt((a[int(j*SR/24):int((j+1)*SR/24)+1]**2).mean()) for j in range(m)])
    return l['key'],{'dur':round(len(a)/SR,2),'mouth':[int(v) for v in np.clip(r/.15,0,1)*9]},a.astype(np.float32)
if __name__=='__main__':
    J=json.loads(subprocess.check_output(['node','render.js','json'],cwd=H)); Q={l['key']:l for l in J['lines']}
    j,z=D+'/voice.json',D+'/voice.npz'; out=json.load(open(j)) if os.path.exists(j) else {}; snd=dict(np.load(z)) if os.path.exists(z) else {}
    out={k:v for k,v in out.items() if k in Q and k in snd}; snd={k:snd[k] for k in out}; todo=[q for k,q in Q.items() if k not in out]
    if todo:
        V=P.Voices(sys.argv[1])
        with ThreadPoolExecutor(3) as ex:
            for k,o,a in ex.map(speak,todo): out[k]=o; snd[k]=a
    json.dump(out,open(j,'w'),separators=(',',':')); np.savez(z,**snd); print(len(todo),'new,',len(out),'lines,',round(sum(v['dur'] for v in out.values())),'s')
