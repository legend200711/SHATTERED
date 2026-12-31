"""The characters' voices, the same as on TV. Kokoro (free, open source, offline); ../studio/README.md says how to get MODEL_DIR.
  python voice.py MODEL_DIR out.wav DEE "What she says"
In a new show: from voice import Voices; v = Voices(MODEL_DIR); sound = v.say('DEE', 'What she says')      # 44100 a second, one channel
pace below 1 is slower, for quiet scenes (.8 to .9)."""
import os,sys,json,numpy as np
from scipy.signal import resample_poly,butter,sosfiltfilt
from kokoro_onnx import Kokoro
SR=44100; CAST=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'voices.json')))
class Voices:
    def __init__(s,d):
        s.tts=Kokoro(d+'/kokoro.onnx',d+'/voices.npz'); z=np.load(d+'/voices.npz'); s.z={k:z[k] for k in z.files}
    def say(s,who,text,pace=1):
        c=CAST[who]; p=c['pitch']
        a,sr=s.tts.create(text,voice=sum(s.z[n]*g for n,g in c['mix'].items()),speed=c['pace']*pace/p,lang='en-us'); a=np.asarray(a,float)
        e=np.convolve(np.abs(a),np.ones(480)/480,'same'); i=np.where(e>.03*e.max())[0]; a=a[max(0,i[0]-900):i[-1]+2200]
        a=resample_poly(a,SR,int(round(sr*p/10))*10); a=sosfiltfilt(butter(2,70,'high',fs=SR,output='sos'),a)
        if c.get('warm'): a+=.18*sosfiltfilt(butter(2,[110,260],'band',fs=SR,output='sos'),a)
        a*=.11/np.sqrt((a[np.abs(a)>.02*np.abs(a).max()]**2).mean()); a=np.tanh(a*1.4)/1.4; n=400; a[:n]*=np.linspace(0,1,n); a[-n*4:]*=np.linspace(1,0,n*4)
        return a.astype(np.float32)
if __name__=='__main__':
    from scipy.io import wavfile
    d,out,who,text=sys.argv[1:5]; a=Voices(d).say(who,text); wavfile.write(out,SR,(np.clip(a,-1,1)*32767).astype(np.int16)); print(who,round(len(a)/SR,2),'s ->',out)
