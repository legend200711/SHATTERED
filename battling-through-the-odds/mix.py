# is the talking clear of the music and effects? python mix.py EPISODE -> lines where the voice is less than 4 dB over the rest
import numpy as np,json,subprocess,sys
from scipy.io import wavfile
e=int(sys.argv[1]);sr,a=wavfile.read(f'audio{e:02d}.wav');a=a.mean(1)/32768;V=np.load(f'voice{e:02d}.npz');s=json.loads(subprocess.check_output(['node','story.js',str(e)]));bad=0
for l in s['lines']:
    v=V[l['who']+'|'+l['x']];i=int(l['t']*sr);x=a[i:i+len(v)];v=v[:len(x)];g=(x@v)/(v@v);r=x-g*v;d=10*np.log10((g*g*(v@v))/(r@r))
    if d<4:bad+=1;print(round(l['t']),l['who'],l['x'][:40],round(d,1),'dB')
print(bad,'of',len(s['lines']))
