"""Can a speech recogniser follow the lines? python hear.py"""
import os,numpy as np,re
from pocketsphinx import Decoder
from scipy.signal import resample_poly
V=np.load('voice%s.npz'%(os.environ.get('AD','') or ('-ep0'+os.environ['EP'] if os.environ.get('EP','1')!='1' else '')));n=lambda s:re.sub(r"[^a-z' ]",' ',s.lower()).split();T={}
for k in V.files:
    d=Decoder(samprate=16000,logfn='/dev/null');a=np.pad(resample_poly(V[k],160,441),4000);d.start_utt();d.process_raw((np.clip(a,-1,1)*32767).astype(np.int16).tobytes(),full_utt=True);d.end_utt();h=d.hyp();h=h.hypstr if h else ''
    w,x=k.split('|');A=n(x);r=sum(q in n(h) for q in A);c=T.setdefault(w,[0,0]);c[0]+=r;c[1]+=len(A)
    if r<.6*len(A):print(w,x,'->',h)
print(T)
