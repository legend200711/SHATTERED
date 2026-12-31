"""Throw away the recordings of these people (or lines with these words), so voice.py speaks them again. OUT=folder python redo.py WHO|all|=words ..."""
import os,sys,numpy as np
z=os.environ['OUT']+'/ep'+os.environ.get('EP','01')+'/voice.npz'; Z=dict(np.load(z)); n=len(Z)
Z={k:v for k,v in Z.items() if 'all' not in sys.argv and k.split('|')[0] not in sys.argv and not any(a[0]=='=' and a[1:].lower() in k.lower() for a in sys.argv[1:])}
np.savez(z,**Z); print(n-len(Z),'thrown away')
