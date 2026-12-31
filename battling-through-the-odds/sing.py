"""Sings the opening: each word is spoken by Kokoro, then WORLD gives it the melody's pitch and length. python sing.py MODEL_DIR -> song.npz"""
import sys,json,subprocess,numpy as np,pyworld as pw
from concurrent.futures import ProcessPoolExecutor
from scipy.signal import resample_poly
import voice as V
BEAT=.4; SR=44100; WS=24000
# WHO sings: bar -> singers
def plan():
    S=json.loads(subprocess.check_output(['node','-e',"const S=require('./opening.js').SONG;console.log(JSON.stringify(S))"])); J=[]
    for bar,txt,beats,notes in S:
        n=0; W=txt.split(' '); who=['CHRIS'] if bar in(4,8) else ['MARIA'] if bar in(6,10) else ['CHRIS','MARIA']
        for w in W:
            k=len(w.split('-')); on=beats[n:n+k]; nx=beats[n+k] if n+k<len(beats) else min(beats[-1]+(3 if len(beats)<8 else 2.5),7.6)
            for q in who: J.append((q,w.replace('-',''),bar*4*BEAT+on[0]*BEAT,[b-on[0] for b in on]+[nx-on[0]],notes[n:n+k]))
            n+=k
    return J
SAY={'odds':'odds','a':'uh','legendary':'legendary'}
def word(j):
    who,w,t0,b,notes=j; blend,p,pace,lang,_=V.CAST[who]; v=sum(V.vz[k]*q for k,q in blend.items())
    a,sr=V.tts.create(SAY.get(w,w)+'.',voice=v,speed=.8,lang='en-us'); a=np.asarray(a,float); e=np.convolve(np.abs(a),np.ones(360)/360,'same'); k=np.where(e>.025*e.max())[0]; a=a[max(0,k[0]-240):k[-1]+600]
    f0,t=pw.harvest(a,WS,f0_floor=60,f0_ceil=500); sp=pw.cheaptrick(a,f0,t,WS); ap=pw.d4c(a,f0,t,WS); n=len(f0); dur=b[-1]*BEAT*.97; m=int(dur/.005)
    # keep the consonants at both ends, stretch the vowels between
    hd=min(int(.09/.005),n//4); tl=min(int(.1/.005),n//4)
    if m<=n: ix=np.linspace(0,n-1,m)
    else: ix=np.concatenate([np.arange(hd),np.linspace(hd,n-tl-1,m-hd-tl),np.arange(n-tl,n)])
    i0=ix.astype(int); fr=(ix-i0)[:,None]; i1=np.minimum(i0+1,n-1); S=np.exp(np.log(sp[i0])*(1-fr)+np.log(sp[i1])*fr); A=ap[i0]*(1-fr)+ap[i1]*fr; voiced=f0[i0]>0
    tr=-12 if who=='CHRIS' else 0; x=np.arange(m)*.005; mid=np.zeros(m)
    for i,q in enumerate(notes): mid[x>=b[i]*BEAT*.97]=q+tr
    k=np.hanning(13);k/=k.sum(); mid=np.convolve(np.pad(mid,6,'edge'),k,'valid'); mid+=.28*np.sin(2*np.pi*5.6*x)*np.clip((x-.3)/.25,0,1)-1.2*np.exp(-x/.035)
    if voiced.any(): c=np.where(voiced)[0]; voiced[c[0]:c[-1]]=True
    # Maria a little brighter, Chris a teen: small formant shift
    sh=1.06; F=S.shape[1]; g=np.arange(F)/sh; S=np.array([np.interp(g,np.arange(F),s) for s in S])
    y=pw.synthesize(np.where(voiced,440*2**((mid-69)/12),0).astype(float),S.copy(order='C'),A.copy(order='C'),WS,5.0); y=resample_poly(y,147,80); y*=.13/np.sqrt((y**2).mean()+1e-9); r=int(.02*SR); y[:200]*=np.linspace(0,1,200); y[-r:]*=np.linspace(1,0,r); return y.astype(np.float32)
if __name__=='__main__':
    J=plan(); out={}
    with ProcessPoolExecutor(4,initializer=V.init,initargs=(sys.argv[1],)) as ex: R=list(ex.map(word,J,chunksize=4))
    for who in('CHRIS','MARIA'):
        tr=np.zeros(int(66*SR),np.float32)
        for j,y in zip(J,R):
            if j[0]==who: i=int((j[2]-.03)*SR); i=max(0,i); tr[i:i+len(y)]+=y[:len(tr)-i]
        out[who]=tr
    np.savez('song.npz',**out); print('sung',len(J))
