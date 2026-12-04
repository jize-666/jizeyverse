import sys, os, itertools, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from vo_an import load, f0track, segments
d=sys.argv[1]
def st(f):
    tr=f0track(load(f)); a,b=segments(tr)[0]
    return b-a, float(np.median([x for t,x,e in tr if a<=t<=b and x>0]))
P={}
for f in sorted(os.listdir(d)):
    if f.startswith('G') and 'P' in f: P[f[:-4]]=st(os.path.join(d,f))
res=[]
for p1,p2 in itertools.product([k for k in P if 'P1' in k],[k for k in P if 'P2' in k]):
    if p1[:2]!=p2[:2]: continue
    r1=4/P[p1][0]; r2=5/P[p2][0]; f1=P[p1][1]; f2=P[p2][1]
    res.append((abs(np.log(r2/r1))+abs(12*np.log2(f2/f1))/12, p1,p2,r1,r2,f1,f2))
for s,p1,p2,r1,r2,f1,f2 in sorted(res): print(f"{s:.3f} {p1}+{p2} rate {r1:.2f}/{r2:.2f} syl/s  f0 {f1:.0f}/{f2:.0f}Hz ({12*np.log2(f2/f1):+.1f} st)")
