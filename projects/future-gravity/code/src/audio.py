import pathlib,os,numpy as np,scipy.io.wavfile as w,scipy.signal as sg,subprocess
ROOT=pathlib.Path(__file__).resolve().parent.parent  # the project folder
AU=ROOT/'audio'; NA=ROOT/'narration'
SR=48000
def load(p,ch=2):
    r=subprocess.run(['ffmpeg','-v','error','-i',p,'-ac',str(ch),'-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
    return np.frombuffer(r,np.float32).reshape(-1,ch).astype(float)
ST=[0.8,24.276,48.712,72.188,97.896];DUR=3860/30;n=int(DUR*SR)
m=load(str(AU/'music.mp3'))
# seamless loop on the beat
mono=m.mean(1);beat=.3483;A=int(1.81*SR);W=int(.7*SR);best=None
for k in (24,28,32,36):
    c=A+int(k*beat*SR)
    for off in range(-2400,2401,24):
        b=c+off
        if b+W>int(15.6*SR):continue
        x=mono[A:A+W];y=mono[b:b+W];sc=x@y/(np.linalg.norm(x)*np.linalg.norm(y))+k*.001
        if best is None or sc>best[0]:best=(sc,k,b)
sc,k,B=best;print('loop beats',k,'corr',round(sc,3),(B-A)/SR)
F=int(.04*SR);f=np.linspace(0,1,F)[:,None];out=m[:B].copy()
while len(out)<n:
    seg=m[A-F:B].copy();out[-F:]=out[-F:]*np.cos(f*np.pi/2)+seg[:F]*np.sin(f*np.pi/2);out=np.vstack([out,seg[F:]])
mus=out[:n]
voice=np.zeros((n,2))
for i,s in enumerate(ST):
    v=load(str(NA/f'slide-0{i+1}.mp3'));v*=0.11/np.sqrt(np.mean(v[np.abs(v[:,0])>.01]**2))
    a=int(s*SR);e=min(n,a+len(v));voice[a:e]+=v[:e-a]
env=np.abs(voice[:,0]);env=sg.fftconvolve(env,np.ones(int(.3*SR))/int(.3*SR),'same');duck=np.clip(env/.03,0,1)
mr=np.sqrt(np.mean(mus**2));mus*=0.11/mr
gain=(0.55-0.37*duck)[:,None];t=np.arange(n)/SR
gain*=np.clip(t/.3,0,1)[:,None]*np.clip((DUR-t)/2.2,0,1)[:,None]
rng=np.random.default_rng(3);fx=np.zeros((n,2))
def add(sig,at,g):
    a=int(at*SR)
    if a<0:sig=sig[-a:];a=0
    e=min(n,a+len(sig));fx[a:e]+=sig[:e-a,None]*g
def boom():
    tt=np.arange(int(.6*SR))/SR;fr=45+90*np.exp(-tt*18);return np.sin(2*np.pi*np.cumsum(fr)/SR)*np.exp(-tt*7)+rng.standard_normal(len(tt))*np.exp(-tt*60)*.25
def whoosh():
    L=int(.7*SR);x=rng.standard_normal(L);y=sg.sosfilt(sg.butter(2,[500,4500],'band',fs=SR,output='sos'),x);return y*np.sin(np.linspace(0,np.pi,L))**3
def tick():
    tt=np.arange(int(.09*SR))/SR;return np.sin(2*np.pi*1800*tt)*np.exp(-tt*55)
HITS=[[.3,4.6,11.22,15.62,18.85],[.9,5.04,7.42,13.25,18.73],[4.06,8.85,10.2,17.58],[8.65,13.16,16.47,20.18],[5.49,7,8.34,9.82,12.56,14.2,18.26]]
big={(0,.3),(1,13.25),(2,8.85),(2,17.58),(3,8.65),(4,18.26)}
for i,h in enumerate(HITS):
    for x in h:
        if (i,x) in big:add(boom(),ST[i]+x,.33)
        else:add(boom(),ST[i]+x,.1);add(tick(),ST[i]+x,.05)
for s in ST[1:]:add(whoosh(),s-.4,.13);add(boom(),s+.2,.2)
mix=voice+mus*gain+fx
mix=np.tanh(mix*1.3)/1.3
os.makedirs(ROOT/'out',exist_ok=True)
w.write(str(ROOT/'out'/'mix.wav'),SR,(np.clip(mix,-1,1)*32767).astype(np.int16))
