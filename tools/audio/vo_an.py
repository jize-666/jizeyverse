import sys, subprocess, numpy as np
SR=16000
def load(p):
    raw=subprocess.check_output(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','s16le','-'])
    return np.frombuffer(raw,np.int16).astype(np.float32)/32768
def f0track(x):
    hop=160; win=640; out=[]
    for i in range(0,len(x)-win,hop):
        w=x[i:i+win]*np.hanning(win); e=np.sqrt((w**2).mean())
        if e<0.01: out.append((i/SR,0,e)); continue
        ac=np.correlate(w,w,'full')[win-1:]; lo,hi=SR//260,SR//55
        k=lo+np.argmax(ac[lo:hi]); out.append((i/SR, SR/k if ac[k]>0.35*ac[0] else 0, e))
    return out
def segments(tr,gap=0.35):
    segs=[];cur=None;last=-9
    for t,f,e in tr:
        if e>=0.01:
            if cur is None or t-last>gap: cur=[t,t]; segs.append(cur)
            cur[1]=t; last=t
    return [s for s in segs if s[1]-s[0]>0.25]
def main():
  for p in sys.argv[1:]:
    x=load(p); tr=f0track(x); segs=segments(tr)
    print(p.split('/')[-1], f"{len(x)/SR:.2f}s", 'phrases:', len(segs))
    for a,b in segs:
        fs=[f for t,f,e in tr if a<=t<=b and f>0]
        n=len(fs); third=max(1,n//3)
        print(f"   {a:5.2f}-{b:5.2f} ({b-a:.2f}s) f0 med {np.median(fs):5.1f}Hz  start {np.median(fs[:third]):5.1f} end {np.median(fs[-third:]):5.1f}")
if __name__=='__main__': main()
