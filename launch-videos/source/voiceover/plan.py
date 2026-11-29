# Stretch each scene so its voice line fits, then lay the voice on the new timeline.
import json, numpy as np, soundfile as sf, soxr
from scipy.signal import butter, sosfilt, fftconvolve
D='/home/claude/films/vo3/'; SR=48000
def load(k):
    x,sr=sf.read(D+k+'.wav'); x=x if x.ndim==1 else x.mean(1)
    a=np.abs(x)>.01*np.abs(x).max(); i0=max(0,np.argmax(a)-int(.03*sr)); i1=len(x)-np.argmax(a[::-1])+int(.08*sr)
    return soxr.resample(x[i0:i1],sr,SR)
# (orig start, orig end, line or None, lead before the line, tail after it)
SEG=[(0,4.3,'v01',.4,.25),(4.3,7.8,'v02',.15,.45),(7.8,8.6,None,0,0),
     (8.6,10.7,'v03',.25,.2),(10.7,12.8,'v04',.1,.15),(12.8,15.8,'v05',.1,.6),(15.8,16.7,None,0,0),
     (16.7,19.0,'v06',.25,.15),(19.0,21.8,'v07',.1,.5),(21.8,22.6,None,0,0),
     (22.6,26.6,'v08',.45,.4),(26.6,27.4,None,0,0),(27.4,32.0,'v09',.3,.5),(32.0,32.8,None,0,0),
     (32.8,37.0,'v10',.35,.4),(37.0,37.8,None,0,0),(37.8,42.0,'v11',.3,.4),
     (42.0,47.6,'v12',1.1,.35),(47.6,49.5,'v13',.1,.25),(49.5,53.0,'v14',.15,1.6)]
pts=[(0.,0.)]; vo={}; tn=0.
for o0,o1,k,lead,tail in SEG:
    L=o1-o0
    if k: x=load(k); vo[k]=x; L=max(L,lead+len(x)/SR+tail); vo[k+'_t']=tn+lead
    tn+=L; pts.append((o1,round(tn,4)))
DUR=round(tn,3); print('new length',DUR)
json.dump({'dur':DUR,'pts':pts},open(D+'warp.json','w'))
out=np.zeros((int(DUR*SR)+SR,2)); spans=[]
for o0,o1,k,lead,tail in SEG:
    if not k: continue
    x=sosfilt(butter(2,80,'hp',fs=SR,output='sos'),vo[k]); x=x+.25*sosfilt(butter(2,[180,450],'bp',fs=SR,output='sos'),x)
    env=np.abs(x); g=np.where(env>.5,(.5+(env-.5)*.5)/np.maximum(env,1e-9),1); x=x*g; x=x/np.abs(x).max()*.8
    s=vo[k+'_t']; n=int(s*SR); out[n:n+len(x)]+=x[:,None]*[.98,1.]; spans.append((round(s,2),round(s+len(x)/SR,2)))
    print(k,round(s,2),round(s+len(x)/SR,2))
ir=np.zeros(int(.35*SR)); ir[0]=1
for d,gn in [(.019,.18),(.031,.12),(.047,.08),(.071,.05),(.11,.03)]: ir[int(d*SR)]=gn
out=np.stack([fftconvolve(out[:,c],ir)[:len(out)] for c in range(2)],1); out=out/np.abs(out).max()*.89
sf.write('/home/claude/films/vo/vo.wav',out,SR); json.dump(spans,open('/home/claude/films/vo/spans.json','w'))
