"""Speaks an episode with Kokoro (free, open source, offline). python voice.py EPISODE MODEL_DIR -> voiceNN.json (length, mouth) and voiceNN.npz (sound).
Every character is a blend of stock voices made for this show only. Finished lines are kept, so a change is quick."""
import sys,json,subprocess,os,re,numpy as np
from concurrent.futures import ProcessPoolExecutor
from scipy.signal import resample_poly,butter,sosfiltfilt
SR,FPS=44100,24
# blend, pitch (above 1 = higher), pace, language, treatment
CAST={'CHRIS':({'am_liam':.55,'am_eric':.45},1.13,.93,'en-us',''),'MARIA':({'af_heart':.8,'af_jessica':.2},1.05,.93,'en-us',''),
'SHADOW':({'am_michael':.5,'bm_daniel':.5},.94,.88,'en-us','cave'),'SALEM':({'bf_emma':.75,'bf_alice':.25},.95,.88,'en-gb',''),
'ZOMBIE':({'am_santa':.5,'am_echo':.5},.84,.8,'en-us','rough'),'NINJA':({'am_adam':.5,'am_echo':.5},1.02,1.0,'en-us','rough'),
'DRAGON':({'bm_george':.5,'am_fenrir':.5},.84,.88,'en-us','beast'),'DRAGONET':({'bm_george':.5,'am_fenrir':.5},1.38,.95,'en-us',''),
'VENDOR':({'am_fenrir':.6,'am_santa':.4},1.05,1.05,'en-us',''),'TIGER':({'am_puck':.45,'am_onyx':.55},1.0,1.08,'en-us','rough'),'CUB':({'am_puck':.6,'af_kore':.4},1.24,.9,'en-us',''),'GIRL':({'af_river':.7,'af_alloy':.3},1.04,.98,'en-us',''),
'DIEGO':({'am_puck':.55,'am_eric':.45},1.2,1.0,'en-us',''),'JADE':({'af_aoede':.6,'af_nova':.4},1.07,.92,'en-us',''),'MARCUS':({'am_adam':.6,'am_fenrir':.4},1.0,.88,'en-us',''),
'STING':({'bm_lewis':.65,'am_fenrir':.35},.88,.9,'en-gb','rough'),'STINGY':({'bm_lewis':.65,'am_fenrir':.35},1.36,.92,'en-gb',''),
'CROW':({'am_echo':.55,'bm_daniel':.45},1.14,.95,'en-gb','caw'),'CROWB':({'af_kore':.6,'bf_lily':.4},1.14,.98,'en-us','caw'),
'DRAKE':({'bm_george':1},1,1,'en-us','v2'),'DRAKEA':({'bm_george':.5,'am_fenrir':.5},.9,.8,'en-us','cave'),'DRAKEB':({'bm_lewis':.65,'am_fenrir':.35},.98,.8,'en-gb',''),
'NARRATOR':({'am_michael':.5,'bm_daniel':.5},.96,1.02,'en-us','')}
def words(x):
    x=re.sub(r'\b([A-Z]{2,})\b',lambda m:m[1] if m[1]=='I' else m[1].lower(),x)
    return x.replace('Taaaaacooooos','Tah coes').replace('cooooos','coes').strip('.') if 'Taaa' in x else x.lstrip('.')
def init(d):
    global tts,vz; import onnxruntime as o; from kokoro_onnx import Kokoro
    s=o.SessionOptions(); s.intra_op_num_threads=1; tts=Kokoro.from_session(o.InferenceSession(d+'/kokoro.onnx',s,providers=['CPUExecutionProvider']),d+'/voices.npz'); vz=np.load(d+'/voices.npz')
def one(w,x):
    b,p,pace,lang,fx=CAST[w]; v=sum(vz[k]*q for k,q in b.items())
    a,sr=tts.create(words(x),voice=v,speed=float(np.clip(pace/p*(.45 if 'Taaa' in x else 1),.5,2)),lang=lang); a=np.asarray(a,float)
    e=np.convolve(np.abs(a),np.ones(480)/480,'same'); k=np.where(e>.012*max(1,e.max()/.1))[0]; a=a[max(0,k[0]-480):k[-1]+1400]
    a=resample_poly(a,SR,int(round(sr*p/10))*10); t=np.arange(len(a))/SR
    if fx=='beast': a=a*(1+.22*np.sin(2*np.pi*31*t)); a=np.tanh(a*2.5)/2
    if fx=='rough': a=a*(1+.25*np.sin(2*np.pi*47*t)); a=np.tanh(a*3)/2.4
    if fx=='caw': a=a*(1+.16*np.sin(2*np.pi*62*t)); a=np.tanh(a*2)/1.9
    if fx in('beast','cave'):
        o=np.zeros(len(a)+int(.35*SR)); o[:len(a)]=a
        for d,g in((.047,.28),(.093,.2),(.151,.13),(.24,.07)): i=int(d*SR); o[i:i+len(a)]+=a*g*(.7 if fx=='beast' else .45)
        a=o
    a=sosfiltfilt(butter(2,70,'high',fs=SR,output='sos'),a); a*=.13/np.sqrt((a[np.abs(a)>.02*np.abs(a).max()]**2).mean()); a=np.tanh(a*1.6)/1.6
    n=int(.008*SR); a[:n]*=np.linspace(0,1,n); a[-n*4:]*=np.linspace(1,0,n*4); return a.astype(np.float32)
def line(q):
    w,x=q
    if w not in('BOTH','FIVE','DRAKE'): return one(w,x)
    W=['DRAKEA','DRAKEB'] if w=='DRAKE' else ['CHRIS','MARIA']+(['DIEGO','JADE','MARCUS'] if w=='FIVE' else []); P=[one(n,x) for n in W]; m=max(map(len,P)); P=[resample_poly(p,100,max(1,round(100*len(p)/m))) for p in P]; a=np.zeros(max(map(len,P))+500,np.float32)
    for i,p in enumerate(P): a[(i%3)*400:(i%3)*400+len(p)]+=p[:len(a)-(i%3)*400]*(.72 if len(P)<3 else .46)
    return a
if __name__=='__main__':
    ep,d=int(sys.argv[1]),sys.argv[2]; f=f'voice{ep:02d}'; L=json.loads(subprocess.check_output(['node','story.js',str(ep)]))['lines']; cf=f+'.cache.npz'
    old=dict(np.load(cf)) if os.path.exists(cf) else {}; key=lambda q:repr(('v2',CAST.get(q[0],0),q[0],q[1])); Q=list(dict.fromkeys((l['who'],l['x']) for l in L)); new=[q for q in Q if key(q) not in old]
    if new:
        with ProcessPoolExecutor(4,initializer=init,initargs=(d,)) as ex:
            for q,a in zip(new,ex.map(line,new)): old[key(q)]=a
    old={key(q):old[key(q)] for q in Q}; np.savez(cf,**old); np.savez(f+'.npz',**{'|'.join(q):old[key(q)] for q in Q}); out={}
    for q in Q:
        a=old[key(q)]; m=int(np.ceil(len(a)/SR*FPS)); e=[float(np.sqrt((a[int(j*SR/FPS):int((j+1)*SR/FPS)+1]**2).mean())) for j in range(m)]
        out['|'.join(q)]={'dur':round(len(a)/SR,2),'mouth':[int(v) for v in np.clip(np.array(e)/.17,0,1)*9]}
    json.dump(out,open(f+'.json','w'),separators=(',',':')); print(len(new),'new,',len(Q),'lines,',round(sum(v['dur'] for v in out.values())),'s of speech')
