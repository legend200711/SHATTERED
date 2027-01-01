import json,re,difflib
N=lambda x:re.sub(r'[^a-z0-9]+',' ',x.lower()).strip()
M={}
s=[]
for l in open('/home/user/SHATTERED/shadow-force-6/ep09-script.md'):
    m=re.match(r'\*\*([A-Z][A-Z .,\'’&-]+)\*\*\s*(\*\(.*?\)\*)?\s*:\s*(.+)',l.strip())
    if m and not l.startswith('- '): s.append((m[1],N(re.sub(r'\*\(.*?\)\*','',m[3]))))
d=[(l['who'],N(l['x'])) for l in json.load(open('ep.json'))['lines']]
def mg(q):
    o=[]
    for w,x in q:
        if o and o[-1][0]==w:o[-1]=(w,o[-1][1]+' '+x)
        else:o.append((w,x))
    return o
s,d=mg(s),mg(d)
print(len(s),len(d))
a=[x[1] for x in s];b=[x[1] for x in d]
for t,i,j,k,l in difflib.SequenceMatcher(None,a,b,False).get_opcodes():
    if t!='equal':print(t,'SCRIPT',s[i:j],'\n   EP',d[k:l])
