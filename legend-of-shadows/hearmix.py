"""Can the lines still be followed with the music under them? python hearmix.py SHOT ..."""
import sys,json,subprocess,numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly
from pocketsphinx import Decoder
sr,a=wavfile.read('audio.wav',mmap=True)
for s in json.loads(subprocess.check_output(['node','story.js']))['SHOTS']:
    if s['id'] in sys.argv[1:]:
        for l in s['L']:
            x=resample_poly(a[int((l['t']-.2)*sr):int((l['t']+l['dur']+.2)*sr)].mean(1)/32768,160,441);d=Decoder(samprate=16000,logfn='/dev/null');d.start_utt();d.process_raw((np.clip(x*1.3,-1,1)*32767).astype(np.int16).tobytes(),full_utt=True);d.end_utt();h=d.hyp();print(l['x'],'->',h.hypstr if h else '')
