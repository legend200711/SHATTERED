"""The singers of the opening. python sing.py MODEL_DIR OUT.wav   every word is spoken, stretched on its vowel and put on its note"""
import os
for k in('OMP_NUM_THREADS','OPENBLAS_NUM_THREADS'): os.environ[k]='1'
import sys,numpy as np,pyworld as pw
from scipy.signal import resample_poly,butter,sosfiltfilt
from scipy.io import wavfile
import band,voice; from band import m,hz
SR=44100; r=22050; BPM=132; V=None; memo={}
WHO={'v':[('ZOE',0,.9,-.15),('NAOMI',0,.75,.25),('MATEO',-12,.8,.05),('ELI',-12,.55,-.35)],'a':[('ZOE',0,.9,-.2),('NAOMI',0,.85,.25),('MATEO',-12,.95,.1),('MALIK',-12,.8,-.1),('ELI',-12,.65,-.4),('ZOE',.12,.4,.6),('NAOMI',-.1,.4,-.6)],'r':[('MATEO',-12,1,.4),('MALIK',-12,1,-.4),('ZOE',0,.9,.6),('NAOMI',0,.8,-.6)]}
def parts(w,who):
    if (w,who) in memo: return memo[w,who]
    x={'the':'thuh','a':'uh','Six':'Six'}.get(w,w); a=V.say(who,x+'.',.85); x=np.ascontiguousarray(resample_poly(a,1,2),float); f0,t=pw.harvest(x,r); sp=pw.cheaptrick(x,f0,t,r); ap=pw.d4c(x,f0,t,r); e=np.array([np.sqrt((x[max(0,int(q*r)-200):int(q*r)+200]**2).mean()) for q in t]); memo[w,who]=(f0,sp,ap,e); return memo[w,who]
def sing(w,who,notes,d,up,seed):
    f0,sp,ap,e=parts(w,who); n=len(f0); N=max(8,int(d/.005)); vo=(f0>0)&(e>.35*e.max()); i=np.where(vo)[0]; a,b=(i[0],i[-1]) if len(i)>4 else (n//4,n*3//4); a2=min(a+7,b-2); b2=max(b-7,a2+1)
    head,tail=a2,n-b2; k=min(1,.45*N/max(1,head+tail)); H,T=int(head*k),int(tail*k); mid=max(2,N-H-T); idx=np.concatenate([np.linspace(0,a2,H,False),np.linspace(a2,b2,mid,False),np.linspace(b2,n-1,T)]); L=len(idx)
    I=lambda q:np.stack([np.interp(idx,np.arange(n),c) for c in q.T],1); S,A=I(sp),I(ap); t=np.arange(L)*.005; g=np.zeros(L); c=len(notes)
    lead=H*.6
    for j,q in enumerate(notes): g[int(lead+(L-lead)*j/c) if j else 0:]=m(q)+up
    g=np.convolve(np.pad(g,9,'edge'),np.ones(19)/19,'valid'); rng=np.random.default_rng(seed); g+=.28*np.sin(2*np.pi*(5.4+.2*rng.normal())*t+rng.uniform(0,6))*np.clip((t-.28)/.3,0,1)-.7*np.exp(-t/.05)
    F=hz(g); un=np.interp(idx,np.arange(n),(f0<=0).astype(float))>.5; un[H:H+mid]=False; F[un]=0; A[H:H+mid]=np.minimum(A[H:H+mid],.5)
    y=resample_poly(pw.synthesize(F,np.ascontiguousarray(S),np.ascontiguousarray(A),r),2,1); y*=.13/np.sqrt((y**2).mean()+1e-9); q=min(300,len(y)//4); y[:q]*=np.linspace(0,1,q); q=min(1400,len(y)//3); y[-q:]*=np.linspace(1,0,q); return y,H*.6*.005
def track(me):                                             # one singer sings everything they have to sing
    global V
    V=voice.Voices(sys.argv[1]); o=np.zeros((int(62*SR),2)); b=60/BPM
    for k,(t,d,ns,w,g) in enumerate(band.SONG):
        for j,(who,up,v,pan) in enumerate(WHO[g]):
            if who!=me: continue
            y,pre=sing(w,who,ns,d*b*.97,up,k*31+j); i=max(0,int((t*b-pre+j*.004)*SR)); y=y[:len(o)-i]; o[i:i+len(y),0]+=y*v*np.sqrt(.5-pan/2); o[i:i+len(y),1]+=y*v*np.sqrt(.5+pan/2)
    return o
if __name__=='__main__':
    from multiprocessing import get_context
    with get_context('spawn').Pool(4) as p: o=sum(p.imap(track,['ZOE','NAOMI','MATEO','MALIK','ELI'],1))
    o=sosfiltfilt(butter(2,130,'high',fs=SR,output='sos'),o,axis=0); 
    for dl,gg in((.09,.13),(.227,.12),(.341,.07)): j=int(dl*SR); o[j:]+=o[:-j,::-1]*gg
    o=np.tanh(o*1.6)/1.6; o/=np.abs(o).max()/.9; wavfile.write(sys.argv[2],SR,(o*32767).astype(np.int16)); print('sung',len(band.SONG),'words')
