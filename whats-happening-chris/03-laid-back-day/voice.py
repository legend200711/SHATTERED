"""Speaks the pilot with Kokoro (free, open source, offline). python voice.py MODEL_DIR -> voice.json (length, mouth) and voice.npz (sound).
The voices are blends made for this show only."""
import sys,json,subprocess,re,numpy as np
from scipy.signal import resample_poly,butter,sosfiltfilt
from kokoro_onnx import Kokoro
SR,FPS=44100,24; d=sys.argv[1]; tts=Kokoro(d+'/kokoro.onnx',d+'/voices.npz'); vz=np.load(d+'/voices.npz')
CAST={'C':({'am_michael':.5,'am_eric':.3,'am_onyx':.2},.97,.97),'M':({'af_bella':.45,'af_jessica':.3,'af_alloy':.25},1.02,1.0),'J':({'am_liam':.45,'am_echo':.3,'am_puck':.25},1.09,1.03),
'P':({'am_santa':.45,'am_adam':.35,'bm_george':.2},.93,.94),'B':({'af_heart':.6,'am_puck':.4},1.13,.88),'O':({'af_kore':.6,'af_aoede':.4},.98,.95),'W':({'af_nova':.5,'af_sky':.5},1.08,.98),'G':({'am_fenrir':.5,'am_onyx':.5},.9,.84),'Z':({'am_eric':.5,'am_puck':.3,'am_onyx':.2},1.05,.9),'Q':({'af_river':.5,'af_heart':.5},1.0,.86)}
SAY={"One rule. We walk. We look. We don't touch.":("One rule. We walk. We look. We don't touch.",.88),"See? This is nice.":("See? This is nice.",.9),"Turn them off!":("Turn them off!",.88),"They don't have an off!":("They don't have an off!",.92),"Who do you think taught you?":("Who do you think taught you?",.9),"One gumball machine. One crystal duck. Forty tired toys.":("One gumball machine. One crystal duck. Forty, tired, toys.",1.0),"Nobody touch it.":("Nobody, touch it.",.9),"Walk. Look. Got it.":("Walk. Look. Got it.",.9),'...No.':('No.',.8),'Chris.':('Chris.',.85),'No.':('No.',.85),'Lucky.':('Lucky.',.9),'Not again.':('Not again.',.85),"Laid back.":("Laid back.",.9),"I was holding it.":("I was holding it.",.88),"So laid back.":("So laid back.",.85),'What if it says "try me"?':('What if it says, try me?',.95),"You! You're what's happening!":("You! You're what's happening!",1),"You went without me?!":("You went without me?",1)}
out={};snd={};whisper=0
for l in json.loads(subprocess.check_output(['node','story.js']))['lines']:
    w,x=l['w'],l['x']; k=w+'|'+x
    if k in out: continue
    b,p,pace=CAST[w]; say,q=SAY.get(x,(x,1))
    a,sr=tts.create(say,voice=sum(vz[n]*g for n,g in b.items()),speed=float(np.clip(pace/p*q,.5,2)),lang='en-us'); a=np.asarray(a,float)
    e=np.convolve(np.abs(a),np.ones(480)/480,'same'); i=np.where(e>(.015 if len(x)<9 else .1)*e.max())[0]; a=a[max(0,i[0]-700):i[-1]+(3000 if len(x)<9 else 1600)]
    a=resample_poly(a,SR,int(round(sr*p/10))*10); a=sosfiltfilt(butter(2,80,'high',fs=SR,output='sos'),a)
    a*=.13/np.sqrt((a[np.abs(a)>.02*np.abs(a).max()]**2).mean()); a=np.tanh(a*1.6)/1.6; n=350; a[:n]*=np.linspace(0,1,n); a[-n*3:]*=np.linspace(1,0,n*3)
    m=int(np.ceil(len(a)/SR*FPS)); r=np.array([np.sqrt((a[int(j*SR/FPS):int((j+1)*SR/FPS)+1]**2).mean()) for j in range(m)])
    out[k]={'dur':round(len(a)/SR,2),'mouth':[int(v) for v in np.clip(r/.17,0,1)*9]}; snd[k]=a.astype(np.float32)
json.dump(out,open('voice.json','w'),separators=(',',':')); np.savez('voice.npz',**snd); print(len(out),'lines',round(sum(v['dur'] for v in out.values())),'s')
