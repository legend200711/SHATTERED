import json,sys,numpy as np
D='../o6/ep08/';v=json.load(open(D+'voice.json'));z=dict(np.load(D+'voice.npz'))
for k in list(v):
    if any(k.startswith(a) for a in sys.argv[1:]): v.pop(k);z.pop(k,None)
json.dump(v,open(D+'voice.json','w'));np.savez(D+'voice.npz',**z);print(len(v),len(z))
