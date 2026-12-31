import numpy as np,json,re,sys
from pocketsphinx import Decoder
from scipy.signal import resample_poly
from concurrent.futures import ProcessPoolExecutor
F=f'voice{int(sys.argv[1]):02d}.npz'
def f(k):
    V=np.load(F)
    d=Decoder(samprate=16000,logfn='/dev/null');a=np.pad(resample_poly(V[k],160,441),4000);d.start_utt();d.process_raw((np.clip(a,-1,1)*32767).astype(np.int16).tobytes(),full_utt=True);d.end_utt();h=d.hyp();return k,h.hypstr if h else ''
if __name__=='__main__':
    n=lambda s:re.sub(r"[^a-z' ]",'',s.lower()).split();T={}
    with ProcessPoolExecutor(4) as ex:
        for k,h in ex.map(f,np.load(F).files):
            w,x=k.split('|');A=n(x);r=sum(q in n(h) for q in A);T.setdefault(w,[0,0]);T[w][0]+=r;T[w][1]+=len(A)
            if r<.5*len(A):print(w,'|',x,'->',h)
    print({w:f'{a}/{b}' for w,(a,b) in T.items()})
