"""Speaks the episode with Kokoro (free, open source, offline). python voice.py MODEL_DIR -> voice.json (length, mouth), voice.npz (sound).
The voices are blends made for this show only: grown-up, close to the microphone, unhurried."""
import sys,json,subprocess,numpy as np
from scipy.signal import resample_poly,butter,sosfiltfilt
from kokoro_onnx import Kokoro
SR,FPS=44100,24; d=sys.argv[1]; tts=Kokoro(d+'/kokoro.onnx',d+'/voices.npz'); vz=np.load(d+'/voices.npz')
CH={'am_michael':.6,'am_adam':.2,'am_onyx':.2}; MA={'af_sarah':.45,'af_nicole':.2,'af_heart':.35}
CAST={'c':(CH,.95,.75),'C':(CH,.96,.78),'M':(MA,.96,.82),'m':(MA,.96,.8),'W':({'am_echo':.5,'am_eric':.5},.95,.95)}
SAY={"It's 3:07.":"It's three oh seven.","I love you, bro.":"I love you, bro.","Sometimes.":"Sometimes..."}
out={};snd={}
for s in json.loads(subprocess.check_output(['node','story.js']))['SHOTS']:
  for l in s['L']:
    k=l['key']; b,p,pace=CAST[l['who']]
    if k in out: continue
    a,sr=tts.create(SAY.get(l['x'],l['x']),voice=sum(vz[n]*g for n,g in b.items()),speed=pace/p,lang='en-us'); a=np.asarray(a,float)
    e=np.convolve(np.abs(a),np.ones(480)/480,'same'); i=np.where(e>.03*e.max())[0]; a=a[max(0,i[0]-900):i[-1]+2200]
    a=resample_poly(a,SR,int(round(sr*p/10))*10); a=sosfiltfilt(butter(2,70,'high',fs=SR,output='sos'),a)
    a+=.18*sosfiltfilt(butter(2,[110,260],'band',fs=SR,output='sos'),a)          # a little warmth
    a*=.11/np.sqrt((a[np.abs(a)>.02*np.abs(a).max()]**2).mean()); a=np.tanh(a*1.4)/1.4; n=400; a[:n]*=np.linspace(0,1,n); a[-n*4:]*=np.linspace(1,0,n*4)
    m=int(np.ceil(len(a)/SR*FPS)); r=np.array([np.sqrt((a[int(j*SR/FPS):int((j+1)*SR/FPS)+1]**2).mean()) for j in range(m)])
    out[k]={'dur':round(len(a)/SR,2),'mouth':[int(v) for v in np.clip(r/.15,0,1)*9]}; snd[k]=a.astype(np.float32)
json.dump(out,open('voice.json','w'),separators=(',',':')); np.savez('voice.npz',**snd); print(len(out),'lines',round(sum(v['dur'] for v in out.values())),'s')
