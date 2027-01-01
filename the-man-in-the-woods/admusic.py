"""The sound of a trailer: the voices and sounds of its shots, as in the movie (c1/stem.npy), over one piece of music. AD=1 python admusic.py -> c1/ad1.wav"""
import os,json,subprocess,numpy as np
AD=os.environ['AD']; A=json.loads(subprocess.check_output(['node','ads.js'])); real=subprocess.check_output
M=open('music.py').read(); M=M[:M.index('voicefx=lambda')]; B=open('m1.py').read(); B=B[:B.index('for i,T in KNK')]
M=M.replace("json.loads(subprocess.check_output(['node','story.js']))","{'LEN':30,'BAR':3.6,'SHOTS':[]}"); exec(M); exec(B)
stem=np.load('c1/stem.npy',mmap_mode='r'); out=np.zeros((N,2)); E=A['card']
for c in A['clips']:
    i,j,n=int(c['from']*SR),int(c['t']*SR),int(c['d']*SR); f=int(.03*SR); x=np.array(stem[i:i+n],float); e=np.ones(n); e[:f]=np.linspace(0,1,f); e[-f*2:]=np.linspace(1,0,f*2); out[j:j+n]+=x*e[:,None]
dread(.1,E,.5); lul(.6,1.0,.5,12,.3); lul(E/2,.9,.42,8,.3); [thump(c['t'],44,.16,.25) for c in A['clips'][1:]]
swell(E-4.6,4.5,['A1','Bb1','E3','F3','B3'],.5); hit(E+.05,1); lul(E+1,.55,.6,6,.3); S(E+.4,4.6,['A1','E2'],.5,1,1.2)
ir=rng.normal(size=(int(2.2*SR),2))*np.exp(-np.arange(int(2.2*SR))/SR/.6)[:,None]; ir/=np.sqrt((ir**2).sum(0)); wet=lambda x:np.stack([fftconvolve(x[:,c],ir[:,c])[:len(x)] for c in(0,1)],1)
duck=np.ones(N)
for l in A['lines']: duck[max(0,int((l['t']-.2)*SR)):int((l['t']+l['dur']+.15)*SR)]=.3
duck=np.convolve(duck,np.ones(301)/301,'same'); k=int(.2*SR); c=np.cumsum(np.r_[np.zeros(k),duck,np.ones(k)]); duck=((c[k:]-c[:-k])/k)[k//2:][:N]
mu=(piano+.3*wet(piano)+strings*.9+.35*wet(strings))[:N]; mu*=.13/np.sqrt((mu**2).mean()); mu=mu*duck[:,None]+fx[:N]*.8
mix=np.tanh((out*1.35+mu)*.95)/.95; mix*=.86/np.abs(mix).max(); f=int(.6*SR); mix[-f:]*=np.linspace(1,0,f)[:,None]; wavfile.write(f'c1/ad{AD}.wav',SR,(mix*32767).astype(np.int16))
for l in A['lines']:
    i,n=int(l['t']*SR),int(l['dur']*SR); print('%+.0f dB'%(10*np.log10((out[i:i+n]**2).mean()*1.8/((mu[i:i+n]**2).mean()+1e-9))),l['x'][:50])
