"""Speaks an episode with Kokoro (free, open source, offline). python voice.py MODEL_DIR -> voice.json (length, mouth), voice.npz (sound).
The voices are blends made for this show only. Chris and Maria always keep theirs."""
import sys,json,subprocess,numpy as np
from concurrent.futures import ThreadPoolExecutor
from scipy.signal import resample_poly,butter,sosfiltfilt
from kokoro_onnx import Kokoro
SR,FPS=44100,24; d=sys.argv[1]; tts=Kokoro(d+'/kokoro.onnx',d+'/voices.npz'); vz=np.load(d+'/voices.npz'); vz={k:vz[k] for k in vz.files}
CH={'am_michael':.6,'am_adam':.2,'am_onyx':.2}; MA={'af_sarah':.45,'af_nicole':.2,'af_heart':.35}
CAST={'C':(CH,.95,.92),'S':(CH,.95,.94),'M':(MA,.96,.96),'D':({'af_nova':.4,'af_bella':.35,'af_kore':.25},.94,1.0),'K':({'am_fenrir':.5,'am_echo':.3,'am_puck':.2},.93,1.02),
 'J':({'af_sky':.5,'af_river':.3,'af_alloy':.2},1.0,.88),'B':({'bf_emma':.45,'af_aoede':.35,'af_kore':.2},.93,.88),'R':({'am_puck':.5,'am_liam':.5},.97,1.02)}
SOFT={'talk':.92,'night':.9,'mirror':.8,'self':.84,'lot':.95}      # quieter scenes are spoken more slowly
PACE={"C:Fine.":.85,"C:I don't recognize him.":.78,"C:But I don't...":.8,"C:That he looks tired. And everybody's being nice to him.":.82,"M:This seat.":.82,"M:Today.":.78,"C:You just told me.":.85}
SAY={"There's no box for \"it depends who's looking.\"":"There's no box for, it depends who's looking.","But I don't...":"But I don't.",'You put "not at all" for everything.':"You put, not at all, for everything."}
def speak(q):
    l,mood=q; k=l['key']; b,p,pace=CAST[l['who']]; pace*=PACE.get(k,SOFT.get(mood,1))
    a,sr=tts.create(SAY.get(l['x'],l['x']),voice=sum(vz[n]*g for n,g in b.items()),speed=pace/p,lang='en-us'); a=np.asarray(a,float)
    e=np.convolve(np.abs(a),np.ones(480)/480,'same'); i=np.where(e>.03*e.max())[0]; a=a[max(0,i[0]-900):i[-1]+2200]
    a=resample_poly(a,SR,int(round(sr*p/10))*10); a=sosfiltfilt(butter(2,70,'high',fs=SR,output='sos'),a)
    if l['who'] in 'CSM': a+=.18*sosfiltfilt(butter(2,[110,260],'band',fs=SR,output='sos'),a)
    a*=.11/np.sqrt((a[np.abs(a)>.02*np.abs(a).max()]**2).mean()); a=np.tanh(a*1.4)/1.4; n=400; a[:n]*=np.linspace(0,1,n); a[-n*4:]*=np.linspace(1,0,n*4)
    m=int(np.ceil(len(a)/SR*FPS)); r=np.array([np.sqrt((a[int(j*SR/FPS):int((j+1)*SR/FPS)+1]**2).mean()) for j in range(m)])
    return k,{'dur':round(len(a)/SR,2),'mouth':[int(v) for v in np.clip(r/.15,0,1)*9]},a.astype(np.float32)
if __name__=='__main__':
    Q={l['key']:(l,s['mood']) for s in json.loads(subprocess.check_output(['node','story.js']))['SHOTS'] for l in s['L']}; out={};snd={}
    with ThreadPoolExecutor(2) as ex:
        for k,o,a in ex.map(speak,Q.values()): out[k]=o; snd[k]=a
    json.dump(out,open('voice.json','w'),separators=(',',':')); np.savez('voice.npz',**snd); print(len(out),'lines',round(sum(v['dur'] for v in out.values())),'s')
