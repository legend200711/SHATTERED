"""People first, then sounds, then music (which makes room when somebody speaks). EP=01 python mix.py -> OUT/epNN/audio.wav"""
import os,json,subprocess,numpy as np
from scipy.io import wavfile
from scipy.signal import fftconvolve,butter,sosfiltfilt
from concurrent.futures import ThreadPoolExecutor
import band,sounds; from band import SR
H=os.path.dirname(os.path.abspath(__file__)); EP=os.environ.get('EP','01'); D=f"{os.environ.get('OUT',H+'/out')}/ep{EP}"
extra=f'{H}/ep/{EP}.py'; ns={'band':band,'sounds':sounds,'S':sounds.S}
if os.path.exists(extra): exec(open(extra).read(),ns)
J=json.loads(subprocess.check_output(['node','render.js','json'],cwd=H)); LEN=J['len']; N=int(LEN*SR); Z=dict(np.load(D+'/voice.npz'))
bus=lambda:np.zeros((N+SR*8,2),np.float32); vo,fx,mu,rv=bus(),bus(),bus(),bus()
def add(b,t,y,g=1,p=0):
    i=int(t*SR)
    if i<0: y=y[-i:]; i=0
    y=np.asarray(y); y=np.stack([y*(1-max(0,p)),y*(1+min(0,p))],1) if y.ndim==1 else y; j=min(len(b),i+len(y))
    if j>i: b[i:j]+=(y[:j-i]*g).astype(np.float32)
ROOM={'studio':.16,'ext':.03,'control':.07,'storage':.1}
talk=np.zeros(N+SR*8,np.float32)
for l in J['lines']:
    a=Z[l['key']]; add(vo,l['t'],a,l['vol'],l.get('pan',0)); add(rv,l['t'],a,l['vol']*ROOM.get(l['set'],.08)); i=int(l['t']*SR); talk[i:i+len(a)]=1
miss=set()
for s in J['sfx']:
    y=sounds.S.get(s['n']) 
    if y is None: miss.add(s['n']); continue
    add(fx,s['t'],y,.42*s['v']); add(rv,s['t'],y if np.ndim(y)==1 else y.mean(1),.42*s['v']*.25)
if miss: print('NO SOUND CALLED',sorted(miss))
for q in J['steps']:                                            # many feet together must not drown the rest
    k=sum(1 for z in J['steps'] if z['t']<q['t']+q['d'] and q['t']<z['t']+z['d']); add(fx,q['t'],sounds.steps(q['d'],q['run']),1 if k<4 else 1.4/k)
for s in J['scenes']:
    n=int((s['t1']-s['t0'])*SR)
    if s['name'] in('opening','credits') or n<10: continue
    y=sounds.room(s['name'],n); e=np.minimum(1,np.minimum(np.arange(n),np.arange(n)[::-1])/(SR*.25)); add(fx,s['t0'],y*e[:,None])
# music: each piece plays until the next one
M=[q for q in J['music']]; ends=[M[i+1]['t'] if i+1<len(M) else LEN for i in range(len(M))]
for s in J['scenes']:
    pass
def play(i):
    q,e=M[i],ends[i]; d=e-q['t']
    if q['n']=='off' or d<.3: return None
    s=band.MOODS[q['n']](d); n=min(int((d+1.6)*SR),len(s.a)); a=s.a[:n]*q['f']; k=int(.03*SR); a[:k]*=np.linspace(0,1,k)[:,None]; r=int(1.6*SR); a[-r:]*=(np.linspace(1,0,r)**2)[:,None]; return q['t'],a
for i in range(len(M)):
    r=play(i)
    if r: add(mu,r[0],r[1],.115)
IR=np.random.default_rng(1).normal(size=(int(1.5*SR),2))*np.exp(-np.arange(int(1.5*SR))/SR/.33)[:,None]; IR=sosfiltfilt(butter(2,[250,5200],'band',fs=SR,output='sos'),IR,axis=0); IR/=np.sqrt((IR**2).sum(0))
wet=np.stack([fftconvolve(rv[:,i],IR[:,i])[:len(rv)] for i in(0,1)],1); mw=np.stack([fftconvolve(mu[:,i],IR[:,i])[:len(mu)] for i in(0,1)],1)
w=int(.35*SR); duck=1-.58*np.clip(fftconvolve(talk,np.hanning(w)/np.hanning(w).sum()*1.0,'same'),0,1); g=lambda b:np.sqrt((b[:N]**2).mean())
mix=vo*1.25+wet*1.0+fx*(1-(1-duck)*1.25)[:,None]+(mu+mw*.16)*duck[:,None]; mix=mix[:N]; print('rms voice %.4f fx %.4f music %.4f'%(g(vo),g(fx),g(mu)))
f=int(.8*SR); mix[-f:]*=np.linspace(1,0,f)[:,None]; mix=np.tanh(mix*1.25)/1.1; mix/=max(1,np.abs(mix).max()/.97)
wavfile.write(D+'/audio.wav',SR,(mix*32767).astype(np.int16)); print('audio',round(LEN,1),'s')
