import json,subprocess,wave,os
import numpy as np
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));SR=44100  # ROOT = the project folder
os.makedirs(f'{ROOT}/out',exist_ok=True)
VO=[f'{ROOT}/narration/slide-0{i}.mp3' for i in range(1,6)]
MUS=f'{ROOT}/audio/music.mp3'
LS=[26.71,23.83,29.9,26.4,28.3];OFF=[sum(LS[:i]) for i in range(5)];TOT=sum(LS);N=int(TOT*SR);LEAD=.7
def dec(p,ch):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac',str(ch),'-ar',str(SR),'-'],capture_output=True,check=True).stdout,dtype=np.float32)
voice=np.zeros(N,np.float32)
for i,p in enumerate(VO):
    x=dec(p,1);s=int((OFF[i]+LEAD)*SR);e=min(N,s+len(x));voice[s:e]+=x[:e-s]
# music: seamless loop of the supplied track, starting at t=0 so the beat grid matches the visuals
m=dec(MUS,2).reshape(-1,2);XF=int(.03*SR);body=m.copy();mus=body.copy()
while len(mus)<N+SR:
    f=np.linspace(0,1,XF)[:,None];mus=np.concatenate([mus[:-XF],mus[-XF:]*(1-f)+body[:XF]*f,body[XF:]])
mus=mus[:N];t=np.arange(N)/SR
fade=np.minimum(1,t/.8)*np.clip((TOT-t)/2.5,0,1)**1.3;mus=mus*fade[:,None]
# voice-activity ducking
nb=N//441;env=np.abs(voice[:nb*441]).reshape(nb,441).max(axis=1);act=np.convolve(env,np.ones(8)/8,'same')>.02;act=np.convolve(act.astype(float),np.ones(14),'same')>0
vr=np.sqrt((voice[np.abs(voice)>.01]**2).mean());mr=np.sqrt((mus**2).mean())
mus*=vr*10**(-7/20)/mr
g=np.ones(nb);cur=1.;tg=np.where(act,10**(-8/20),1.)
for i,v in enumerate(tg):
    k=1-np.exp(-1/(.08*100)) if v<cur else 1-np.exp(-1/(.6*100));cur+=(v-cur)*k;g[i]=cur
gain=np.interp(np.arange(N),np.arange(nb)*441+220,g)
# sfx synthesis
rng=np.random.default_rng(7)
def env(n,a,d):tt=np.arange(n)/SR;return np.minimum(1,tt/a)*np.exp(-tt/d)
def boom():n=int(.6*SR);tt=np.arange(n)/SR;f=38+90*np.exp(-tt*14);return (np.sin(2*np.pi*np.cumsum(f)/SR)*env(n,.002,.16)*.95+rng.standard_normal(n)*env(n,.001,.02)*.25)
def clack():n=int(.2*SR);tt=np.arange(n)/SR;return (rng.standard_normal(n)*env(n,.0005,.012)*.5+np.sin(2*np.pi*1500*tt)*env(n,.0005,.05)*.4+np.sin(2*np.pi*2350*tt)*env(n,.0005,.03)*.25)
from scipy.signal import butter,lfilter
def whoosh():
    n=int(.7*SR);x=rng.standard_normal(n);tt=np.arange(n)/SR;out=np.zeros(n)
    for k,(lo,hi) in enumerate([(200,900),(700,2600),(1800,6000)]):
        bb,aa=butter(2,[lo/(SR/2),hi/(SR/2)],'band');out+=lfilter(bb,aa,x)*(.5**k)
    return out*np.sin(np.pi*np.clip(tt/.7,0,1))**2*.9
def riser():
    n=int(1.2*SR);tt=np.arange(n)/SR
    bb,aa=butter(2,[1500/(SR/2),9000/(SR/2)],'band');x=lfilter(bb,aa,rng.standard_normal(n))
    return x*(tt/1.2)**2*.6*np.clip((1.2-tt)/.05,0,1)
def tick():n=int(.08*SR);tt=np.arange(n)/SR;return np.sin(2*np.pi*3800*tt)*env(n,.0003,.01)*.5
def chime():n=int(1.6*SR);tt=np.arange(n)/SR;return sum(c*np.sin(2*np.pi*f*tt)*env(n,.002,d) for f,c,d in [(880,.5,.5),(1320,.3,.4),(2217,.15,.25),(1760,.2,.5)])*.6
def crack():n=int(.5*SR);tt=np.arange(n)/SR;f=900*np.exp(-tt*9)+120;return rng.standard_normal(n)*env(n,.0005,.05)*.6+np.sin(2*np.pi*np.cumsum(f)/SR)*env(n,.001,.12)*.6
LIB={'boom':boom,'clack':clack,'whoosh':whoosh,'riser':riser,'tick':tick,'chime':chime,'crack':crack}
S=np.zeros(N,np.float32);cnt=0
for i in range(5):
    for tl,ty,gv in json.load(open(f'{ROOT}/out/sfx{i+1}.json')):
        if ty not in LIB:continue
        w=LIB[ty]()*gv*(.55 if ty=='boom' else .5);s=int((OFF[i]+tl)*SR)
        if s<0 or s>=N:continue
        e=min(N,s+len(w));S[s:e]+=w[:e-s].astype(np.float32);cnt+=1
print('sfx events',cnt)
S*=np.where(np.convolve(act.astype(float),np.ones(1),'same')[np.minimum(np.arange(N)//441,nb-1)]>0,.7,1.)  # keep sfx under the voice
mix=mus*gain[:,None]+S[:,None]*.55+voice[:,None]
mix=np.tanh(mix*1.05)/np.tanh(1.05);mix=mix/np.abs(mix).max()*.89
raw=f'{ROOT}/out/mix_raw.wav'
with wave.open(raw,'wb') as w:w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((mix*32767).astype(np.int16).tobytes())
r=subprocess.run(['ffmpeg','-v','info','-i',raw,'-af','loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json','-f','null','-'],capture_output=True,text=True).stderr;j=json.loads(r[r.rindex('{'):])
af=f"loudnorm=I=-16:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true"
subprocess.run(['ffmpeg','-y','-v','error','-i',raw,'-af',af,'-ar','44100','-ac','2',f'{ROOT}/out/final_audio.wav'],check=True);print('audio ready',TOT)
