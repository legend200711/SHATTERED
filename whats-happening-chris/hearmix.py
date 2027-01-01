# reads the finished film's sound back, line by line
import json,subprocess,numpy as np,re
from pocketsphinx import Decoder
from multiprocessing import Pool
S=json.loads(subprocess.check_output(['node','story.js']))
a=np.frombuffer(subprocess.check_output(['ffmpeg','-loglevel','error','-i','pilot.mp4','-ac','1','-ar','16000','-f','s16le','-']),np.int16)
def f(l):
    i=int((l['t']-.1)*16000);x=a[max(0,i):i+int((l['dur']+.25)*16000)];D=Decoder(samprate=16000,logfn='/dev/null');D.start_utt();D.process_raw(x.tobytes(),full_utt=True);D.end_utt();h=D.hyp();h=h.hypstr if h else ''
    w=re.findall(r"[a-z']+",l['x'].lower());g=h.split();return sum(q in g for q in w),len(w),l['w'],l['x'],h
if __name__=='__main__':
    r=Pool(3).map(f,S['lines']);print(sum(q[0] for q in r),'of',sum(q[1] for q in r));[print(q) for q in r if q[0]<q[1]*.6]
