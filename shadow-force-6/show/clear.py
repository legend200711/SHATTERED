"""Can everybody be understood? A listener program writes down every line; the ones it gets least of come first. OUT=folder python clear.py"""
import os,re,sys,json,numpy as np
from multiprocessing import get_context
from scipy.signal import resample_poly
D=os.environ['OUT']+'/ep'+os.environ.get('EP','01'); num=lambda s:re.findall(r"[a-z']+",s.lower())
def go(a):
    from pocketsphinx import Decoder
    k,P=a; Z=np.load(D+'/voice.npz'); d=Decoder(samprate=16000,loglevel='FATAL'); out=[]
    for q in sorted(Z.files)[k::P]:
        w,x=q.split('|')[:2]; n=num(x)
        if len(n)<3: continue
        y=resample_poly(np.pad(Z[q],8000),160,441); d.start_utt(); d.process_raw((np.clip(y*2,-1,1)*32000).astype(np.int16).tobytes(),full_utt=True); d.end_utt(); h=d.hyp(); h=num(h.hypstr) if h else []
        from difflib import SequenceMatcher as M
        out.append((M(None,n,h).get_matching_blocks() and sum(b.size for b in M(None,n,h).get_matching_blocks())/len(n),len(n),w,x,' '.join(h),len(n)/(len(Z[q])/44100)*60))
    return out
if __name__=='__main__':
    with get_context('spawn').Pool(4) as p: R=sum(p.map(go,[(k,8) for k in range(8)],1),[])
    for w in sorted({r[2] for r in R}): q=[r for r in R if r[2]==w]; n=sum(r[1] for r in q); print(w,'%d%%'%(100*sum(r[0]*r[1] for r in q)/n),n,'words','%d a minute'%np.mean([r[5] for r in q]))
    for r in sorted(R)[:int(sys.argv[1]) if len(sys.argv)>1 else 40]: print('%.2f'%r[0],r[2],'|',r[3],'|',r[4])
