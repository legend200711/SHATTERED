"""People first, then sounds, then music (which makes room when somebody speaks). EP=01 OUT=folder python mix.py -> OUT/epNN/audio.wav"""
import os,json,subprocess,numpy as np
from scipy.io import wavfile
from scipy.signal import fftconvolve,butter,sosfiltfilt
import band,sounds; from band import SR
H=os.path.dirname(os.path.abspath(__file__)); EP=os.environ.get('EP','01'); D=f"{os.environ.get('OUT',H+'/out')}/ep{EP}"
J=json.loads(subprocess.check_output(['node','render.js','json'],cwd=H)); LEN=J['len']; N=int(LEN*SR); Z=dict(np.load(D+'/voice.npz'))
bus=lambda:np.zeros((N+SR*8,2),np.float32); vo,fx,mu,rv,sg=bus(),bus(),bus(),bus(),bus()
def add(b,t,y,g=1,p=0):
    i=int(t*SR); y=np.asarray(y)
    if i<0: y=y[-i:]; i=0
    y=np.stack([y*(1-max(0,p)),y*(1+min(0,p))],1) if y.ndim==1 else y; j=min(len(b),i+len(y))
    if j>i: b[i:j]+=(y[:j-i]*g).astype(np.float32)
ROOM={'outroad':.05,'rdoor':.06,'square':.05,'street':.06,'alley':.12,'school':.06,'woods':.04,'stream':.04,'hall':.17,'class':.12,'diner':.09,'cabin':.07,'trans':.22,'front':.05,'shed':.14,'lroom':.2,'shaft':.18,'under':.07,'mill':.09,'milltop':.07,'roof':.05,'sky':.12,'pstreet':.1,'theater':.2,'kitchen':.1,'tent':.12,'pbooth':.04,'hallroof':.07,'over':.14,'rhouse':.08,'rstreet':.06,'clocktop':.08,'inrec':.3,'bath':.1,'attic':.13,'gym':.2,'closet':.05,'darkroom':.24,'zkitch':.08}
talk=np.zeros(N+SR*8,np.float32)
for l in J['lines']:
    a=Z[l['key']]; add(vo,l['t'],a,l['vol']); add(rv,l['t'],a,l['vol']*ROOM.get(l['set'],.08)); i=int(l['t']*SR); talk[i:i+len(a)]=1.2 if l['x'] in('Black Shadow. You see me now?','...Warm.','Was that us?','Together this time.') else 1
rms=lambda y:np.sqrt((y[np.abs(y)>.02*np.abs(y).max()]**2).mean())
for s in J['sfx']:
    y=np.asarray(sounds.S[s['n']]); g=min(1,.42/rms(y))*(2.2 if s['n'] in('laughs','laughs5','groans','yelp','giggle','screams','moans','cheer') else 1.6 if s['n'] in('crowd','diner','hallcrowd') else 1); add(fx,s['t'],y,.42*s['v']*g); add(rv,s['t'],y,.42*s['v']*g*.22)
for q in J['steps']:
    k=sum(1 for z in J['steps'] if z['t']<q['t']+q['d'] and q['t']<z['t']+z['d']); add(fx,q['t'],sounds.steps(q['d'],q['run']),1 if k<4 else 1.4/k)
for s in J['scenes']:
    n=int((s['t1']-s['t0'])*SR)
    if n<10: continue
    y=sounds.room(s['name'],n); e=np.minimum(1,np.minimum(np.arange(n),np.arange(n)[::-1])/(SR*.25)); add(fx,s['t0'],y*e[:,None])
# music: a piece plays on until another one is asked for; the same name again only changes how loud it is
M=[]
for q in J['music']:
    if M and M[-1]['n']==q['n'] and q['n'] not in('tag','endsting'): M[-1]['v'].append((q['t'],q['f']))
    else: M.append({'n':q['n'],'t':q['t'],'v':[(q['t'],q['f'])]})
LEVEL={'theme':.14,'force':.12,'training':.13,'fight':.115,'giant':.13,'chase':.15,'tag':.16,'dawn':.15,'rise':.14,'party':.12,'green':.13,'waltz':.14}
for i,q in enumerate(M):
    e=M[i+1]['t'] if i+1<len(M) else LEN; d=e-q['t']
    if q['n']=='off' or d<.3: continue
    s=band.MOODS[q['n']](d); n=min(int((d+1.6)*SR),len(s.a)); a=s.a[:n].copy(); T=np.arange(n)/SR+q['t']; g=np.interp(T,*zip(*[p for (t,f),(t2,f2) in zip(q['v'],q['v'][1:]+[(1e9,0)]) for p in((t,f),(max(t+.01,t2-.7),f))])); a*=g[:,None]
    k=int(.03*SR); a[:k]*=np.linspace(0,1,k)[:,None]; r=min(n,int(1.6*SR)); a[-r:]*=(np.linspace(1,0,r)**2)[:,None]; add(mu,q['t'],a,LEVEL.get(q['n'],.15)*(.115/.115))
    if q['n']=='theme' and os.path.exists(D+'/song.wav'): add(sg,q['t'],wavfile.read(D+'/song.wav')[1][:n]/32768.,.58)
IR=np.random.default_rng(1).normal(size=(int(1.5*SR),2))*np.exp(-np.arange(int(1.5*SR))/SR/.33)[:,None]; IR=sosfiltfilt(butter(2,[250,5200],'band',fs=SR,output='sos'),IR,axis=0); IR/=np.sqrt((IR**2).sum(0))
wet=np.stack([fftconvolve(rv[:,i]+sg[:,i]*.12,IR[:,i])[:len(rv)] for i in(0,1)],1); mw=np.stack([fftconvolve(mu[:,i],IR[:,i])[:len(mu)] for i in(0,1)],1)
w=int(.35*SR); duck=1-.68*np.clip(fftconvolve(talk,np.hanning(w)/np.hanning(w).sum(),'same'),0,1.2); g=lambda b:np.sqrt((b[:N]**2).mean())
mix=vo*1.3+wet+sg+fx*(1-(1-duck)*1.2)[:,None]+(mu+mw*.14)*duck[:,None]; mix=mix[:N]; print('rms voice %.4f fx %.4f music %.4f song %.4f'%(g(vo),g(fx),g(mu),g(sg)))
bed=(fx*(1-(1-duck)*1.2)[:,None]+(mu+mw*.14)*duck[:,None])[:N].mean(1); low=[]
for l in J['lines']:                                        # can everybody be understood over the music and the noise?
    i=int(l['t']*SR); a=Z[l['key']]*l['vol']*1.3; b=bed[i:i+len(a)]; a=a[:len(b)]; q=20*np.log10(np.sqrt((a**2).mean())/np.sqrt((b**2).mean()+1e-12))
    if q<9: low.append((round(q,1),round(l['t']),l['who'],l['x'][:40]))
print('hard to hear:',sorted(low)[:30])
f=int(.8*SR); mix[-f:]*=np.linspace(1,0,f)[:,None]; mix=np.tanh(mix*1.25)/1.1; mix/=max(1,np.abs(mix).max()/.97)
wavfile.write(D+'/audio.wav',SR,(mix*32767).astype(np.int16)); print('audio',round(LEN,1),'s')
