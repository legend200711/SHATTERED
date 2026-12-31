"""Do the singers hit their notes? compares the sung melody with the notes that were asked for"""
import sys,numpy as np,pyworld as pw,band
from scipy.io import wavfile
from scipy.signal import resample_poly
s,a=wavfile.read(sys.argv[1]);x=np.ascontiguousarray(resample_poly(a.mean(1)/32768,1,4),float);f,t=pw.harvest(x,s//4,f0_floor=80,f0_ceil=800);b=60/132;ok=n=0
for q,d,ns,w,g in band.SONG:
    N=ns
    for i,k in enumerate(N):
        u,v=(q+d*(i+.35)/len(N))*b,(q+d*(i+.85)/len(N))*b;h=f[(t>u)&(t<v)];h=h[h>0];n+=1
        if len(h): e=(12*np.log2(np.median(h)/band.hz(band.m(k)))+6)%12-6;ok+=abs(e)<.6;print('' if abs(e)<.6 else (w,k,round(e,1)),end=' ')
print(ok,'of',n,'notes right')
