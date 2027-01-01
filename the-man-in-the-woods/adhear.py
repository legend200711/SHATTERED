"""Can a speech recogniser follow the lines of a finished trailer, with the music under them? AD=1 python adhear.py"""
import os,json,subprocess,numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly
from pocketsphinx import Decoder
AD=os.environ['AD']; sr,a=wavfile.read(f'c1/ad{AD}.wav')
for l in json.loads(subprocess.check_output(['node','ads.js']))['lines']:
    x=resample_poly(a[int(max(0,l['t']-.15)*sr):int((l['t']+l['dur']+.2)*sr)].mean(1)/32768,160,441); d=Decoder(samprate=16000,logfn='/dev/null'); d.start_utt(); d.process_raw((np.clip(x*1.3,-1,1)*32767).astype(np.int16).tobytes(),full_utt=True); d.end_utt(); h=d.hyp(); print(l['x'],'->',h.hypstr if h else '')
