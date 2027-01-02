"""Speaks the pilot with Kokoro (free, open source, offline). python voice.py MODEL_DIR -> voice.json (length, mouth) and voice.npz (sound).
The voices are blends made for this show only."""
import os,sys,json,subprocess,re,numpy as np
from scipy.signal import resample_poly,butter,sosfiltfilt
from kokoro_onnx import Kokoro
AD=os.environ.get('AD','') or ('-ep0'+os.environ['EP'] if os.environ.get('EP','1')!='1' else '')     # 1 to 3: a commercial, see ads.js; EP=2: episode 2, and so on
SR,FPS=44100,24; d=sys.argv[1]; tts=Kokoro(d+'/kokoro.onnx',d+'/voices.npz'); vz=np.load(d+'/voices.npz')
CAST={'L':({'am_puck':.45,'am_fenrir':.35,'im_nicola':.2},1.05,1.0,'en-us'),'F':({'bm_lewis':.5,'am_onyx':.25,'bm_fable':.25},1.03,.95,'en-gb'),'M':({'am_eric':.5,'am_santa':.3,'am_adam':.2},1.22,1.0,'en-us'),'R':({'am_michael':.75,'bm_daniel':.25},.92,.92,'en-us'),'N':({'bm_george':.4,'am_onyx':.35,'im_nicola':.25},.9,.9,'en-us')}
SAY={'NOOOOOOO!':('Nooooo!',.5),'PEANUT BUTTER!':('Peanut butter!',.62),'Hm.':('Hmm.',.7),'Hm. Grape.':('Hmm. Grape.',.75),'Milk.':('Milk.',.7),'6 7…':('Six. Seven.',.62),'…ty-seven.':('Tee, seven.',.75),'Six…':('Six.',.6),'6 7! 6 7! 6 7!':('Six seven! Six seven! Six seven!',1),'I have the bread.':('I have, the bread.',.85),'Legend?':('Legend?',.8),'Legend…?':('Legend?',.65)}
out={};snd={}
for l in json.loads(subprocess.check_output(['node','ads.js' if os.environ.get('AD') else 'story.js']))['lines']:
    w,x=l['w'],l['x']; k=w+'|'+x
    if k in out: continue
    b,p,pace,lang=CAST[w]; say,q=SAY.get(x,(x,1)); say=re.sub(r'\b([A-Z]{2,})\b',lambda m:m[1].lower(),say).replace('6 7','six seven').replace('TikTok','Tick Tock')
    a,sr=tts.create(say,voice=sum(vz[n]*g for n,g in b.items()),speed=float(np.clip(pace/p*q,.5,2)),lang=lang); a=np.asarray(a,float)
    e=np.convolve(np.abs(a),np.ones(480)/480,'same'); i=np.where(e>.1*e.max())[0]; a=a[max(0,i[0]-700):i[-1]+1600]
    a=resample_poly(a,SR,int(round(sr*p/10))*10); a=sosfiltfilt(butter(2,75,'high',fs=SR,output='sos'),a)
    a*=.13/np.sqrt((a[np.abs(a)>.02*np.abs(a).max()]**2).mean()); a=np.tanh(a*1.6)/1.6; n=350; a[:n]*=np.linspace(0,1,n); a[-n*3:]*=np.linspace(1,0,n*3)
    m=int(np.ceil(len(a)/SR*FPS)); r=np.array([np.sqrt((a[int(j*SR/FPS):int((j+1)*SR/FPS)+1]**2).mean()) for j in range(m)])
    out[k]={'dur':round(len(a)/SR,2),'mouth':[int(v) for v in np.clip(r/.17,0,1)*9]}; snd[k]=a.astype(np.float32)
json.dump(out,open(f'voice{AD}.json','w'),separators=(',',':')); np.savez(f'voice{AD}.npz',**snd); print(len(out),'lines',round(sum(v['dur'] for v in out.values())),'s')
