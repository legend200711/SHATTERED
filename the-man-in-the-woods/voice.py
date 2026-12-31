"""Speaks the movie with Kokoro (free, open source, offline). python voice.py MODEL_DIR -> voice.json (length, mouth), voice.npz (sound).
Only lines that have no recording yet are spoken. The voices are blends made for these people only."""
import os,sys,json,subprocess,numpy as np
from concurrent.futures import ThreadPoolExecutor
from scipy.signal import resample_poly,butter,sosfiltfilt
from kokoro_onnx import Kokoro
SR,FPS=44100,24; C=os.environ['EP']; d=sys.argv[1]; tts=Kokoro(d+'/kokoro.onnx',d+'/voices.npz'); vz=np.load(d+'/voices.npz'); vz={k:vz[k] for k in vz.files}
CH={'am_michael':.6,'am_adam':.2,'am_onyx':.2}; MA={'af_sarah':.45,'af_nicole':.2,'af_heart':.35}
CAST={'A':(CH,.95,.92),'G':(MA,.96,.92),'U':(CH,.98,.8),'Q':(CH,.95,.8),'H':(CH,.93,.82),'T':({'am_onyx':.6,'am_michael':.4},.82,.74),'V':(CH,.94,.86),'C':(CH,1.0,.95),'I':({'af_sky':.5,'am_puck':.2,'af_jessica':.3},1.26,.96),'M':(MA,1.02,.97),'D':({'af_nova':.4,'af_bella':.35,'af_kore':.25},1.0,1.02),'K':({'am_fenrir':.5,'am_echo':.3,'am_puck':.2},.99,1.03),'N':({'af_jessica':.6,'af_river':.4},1.02,.97),
 'O':({'af_heart':.3,'bf_emma':.4,'af_aoede':.3},.97,.88),'F':({'am_onyx':.45,'am_eric':.3,'am_liam':.25},.92,.86)}
SOFT={}      # quieter scenes are spoken more slowly
PACE={"A:Hello?":.86,"G:Chris?":.82,"A:What do you see?":.84,"G:How long?":.86,"K:Welcome to my hooome.":.62,"M:Marcus?":.8,"N:...Same time.":.8,"K:...Nobody.":.74,"V:...and come looking for me.":.84,"V:Why five people?":.84,"V:I wish I had listened.":.86,"M:Are you awake?":.84,"C:I'm always awake.":.84,"M:Is he there?":.82,"C:I'm not looking.":.86,"M:Me neither.":.84,"D:What is that smell?":1,"K:That's Sam.":1,"N:It is not me!":1}
SAY={"...Pipes.":"Pipes.","It's me.":"It's... me.","Welcome to my hooome.":"Welcome, to my hoome.","...Same time.":"Same time.","...Nobody.":"Nobody.","...and come looking for me.":"And come looking for me."}
def speak(q):
    l,mood=q; k=l['key']; b,p,pace=CAST[l['who']]; pace*=PACE.get(k,.93 if mood.endswith('_') else 1)
    a,sr=tts.create(SAY.get(l['x'],l['x']),voice=sum(vz[n]*g for n,g in b.items()),speed=pace/p,lang='en-us'); a=np.asarray(a,float)
    e=np.convolve(np.abs(a),np.ones(480)/480,'same'); i=np.where(e>.03*e.max())[0]; a=a[max(0,i[0]-900):i[-1]+2200]
    a=resample_poly(a,SR,int(round(sr*p/10))*10); a=sosfiltfilt(butter(2,70,'high',fs=SR,output='sos'),a)
    if l['who'] in 'VCM': a+=.18*sosfiltfilt(butter(2,[110,260],'band',fs=SR,output='sos'),a)
    a*=.11/np.sqrt((a[np.abs(a)>.02*np.abs(a).max()]**2).mean()); a=np.tanh(a*1.4)/1.4; n=400; a[:n]*=np.linspace(0,1,n); a[-n*4:]*=np.linspace(1,0,n*4)
    m=int(np.ceil(len(a)/SR*FPS)); r=np.array([np.sqrt((a[int(j*SR/FPS):int((j+1)*SR/FPS)+1]**2).mean()) for j in range(m)])
    return k,{'dur':round(len(a)/SR,2),'mouth':[int(v) for v in np.clip(r/.15,0,1)*9]},a.astype(np.float32)
if __name__=='__main__':
    Q={l['key']:(l,s['mood']) for s in json.loads(subprocess.check_output(['node','story.js'],stderr=subprocess.DEVNULL))['SHOTS'] for l in s['L']}; P=f'c{C}/voice.npz'; out=json.load(open(f'c{C}/voice.json')); z=np.load(P) if os.path.exists(P) else {}; snd={k:z[k] for k in z}; Q={k:q for k,q in Q.items() if k not in out}
    far=[({'key':'call:'+c,'who':c[0],'x':c[1:]},'dark') for c in('FSam!','ODee!','FDee!','OSam!') if 'call:'+c not in snd]      # his parents calling, far away in the woods
    with ThreadPoolExecutor(2) as ex:
        for k,o,a in ex.map(speak,Q.values()): out[k]=o; snd[k]=a
    for q in far: k,_,a=speak(q); snd[k]=a
    json.dump(out,open(f'c{C}/voice.json','w'),separators=(',',':')); 
    np.savez(f'c{C}/voice.npz',**snd); print(len(out),'lines',round(sum(v['dur'] for v in out.values())),'s')
