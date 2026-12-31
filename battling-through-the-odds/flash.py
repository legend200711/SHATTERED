# Full-picture flashes: more than 3 in any second would be unsafe for photosensitive viewers. python flash.py film.mp4
import subprocess,sys,numpy as np
r=subprocess.run(['ffmpeg','-loglevel','error','-i',sys.argv[1],'-vf','scale=32:24,format=gray','-f','rawvideo','-'],capture_output=True).stdout
f=np.frombuffer(r,np.uint8).reshape(-1,24,32)/255.; L=f**2.2; D=np.zeros(len(L))
ev=[];ref=L[0];last=0
for i in range(1,len(L)):                       # an opposing pair of jumps of 10% brightness over a quarter of the picture
    d=L[i]-ref;up=(d>.1).mean();dn=(d<-.1).mean();s=1 if up>.25 else -1 if dn>.25 else 0
    if s:
        if s!=last:ev.append(i/24)
        last=s;ref=L[i]
    elif i%6==0:ref=L[i]
ev=np.array(ev);w=[(t,((ev>=t)&(ev<t+1)).sum()/2) for t in ev];print('frames',len(L),'swings',len(ev));print('over 3 flashes a second:',[(round(t,1),n) for t,n in w if n>3])
