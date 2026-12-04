# usage: vo_fix.py in.mp3 out.mp3 rate_syl_per_s target_f0
import sys, subprocess, os, tempfile, numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from vo_an import load, f0track, segments, SR
src,dst,rate,f0t=sys.argv[1],sys.argv[2],float(sys.argv[3]),float(sys.argv[4])
SYL=[4,5]  # "You scrolled this deep" / "Still think it's basic"
x=load(src); tr=f0track(x); segs=segments(tr); assert len(segs)==2, segs
tmp=tempfile.mkdtemp(); parts=[]
for i,(a,b) in enumerate(segs):
    a=max(0,a-0.04); b=b+0.12
    fs=[f for t,f,e in tr if a<=t<=b and f>0]; med=float(np.median(fs))
    tempo=(b-a)/(SYL[i]/rate+0.16); pitch=f0t/med
    out=f'{tmp}/p{i}.wav'
    for it in range(3):
        subprocess.check_call(['ffmpeg','-v','error','-y','-ss',f'{a:.3f}','-to',f'{b:.3f}','-i',src,'-ac','1','-ar','44100',
          '-af',f'rubberband=tempo={tempo:.4f}:pitch={pitch:.4f}:pitchq=quality:formant=shifted:transients=smooth:window=long,afade=t=in:d=0.02,areverse,afade=t=in:d=0.08,areverse',out])
        got=float(np.median([f for t,f,e in f0track(load(out)) if f>0]))
        if abs(12*np.log2(got/f0t))<0.3: break
        pitch*=f0t/got
    parts.append(out)
sil=lambda d,n: subprocess.check_call(['ffmpeg','-v','error','-y','-f','lavfi','-i',f'anullsrc=r=44100:cl=mono','-t',str(d),n])
sil(0.15,f'{tmp}/s0.wav'); sil(1.2,f'{tmp}/s1.wav'); sil(0.7,f'{tmp}/s2.wav')
seq=[f'{tmp}/s0.wav',parts[0],f'{tmp}/s1.wav',parts[1],f'{tmp}/s2.wav']
args=sum([['-i',p] for p in seq],[])
chain=''.join(f'[{i}]' for i in range(len(seq)))+f'concat=n={len(seq)}:v=0:a=1,highpass=f=55,equalizer=f=180:t=q:w=1:g=2,equalizer=f=3200:t=q:w=1.2:g=4,equalizer=f=7000:t=q:w=1:g=1.5,acompressor=threshold=-22dB:ratio=3:attack=4:release=90:makeup=2,loudnorm=I=-16:TP=-1.5:LRA=5'
subprocess.check_call(['ffmpeg','-v','error','-y',*args,'-filter_complex',chain,'-ar','44100','-ac','1','-b:a','160k',dst])
