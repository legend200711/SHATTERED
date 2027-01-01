import json,sounds
d=json.load(open('ep.json'))
def w(o):
    if isinstance(o,dict):
        for k,v in o.items():
            if k in('sfx','snd','sounds','fx') and isinstance(v,list):
                print(k,{s['n'] for s in v if isinstance(s,dict) and s.get('n') not in sounds.S})
            else: w(v)
    elif isinstance(o,list): [w(x) for x in o]
w(d);print(sorted(sounds.S))
