# the sound of the teaser, made from nothing: fog, footsteps, then strings that scream
import numpy as np,json;from scipy.io import wavfile;from scipy.signal import butter,sosfilt,fftconvolve
SR=44100;D=float(json.load(open('/home/claude/tr2/plan.json'))['dur']);P=json.load(open('/home/claude/tr2/plan.json'));n=int(SR*D);L=np.zeros(n);Rr=np.zeros(n);rg=np.random.default_rng(3)
def put(x,t,g=1,p=0):
    i=int(t*SR);x=x[:max(0,n-i)];L[i:i+len(x)]+=x*g*np.sqrt((1-p)/2)*1.2;Rr[i:i+len(x)]+=x*g*np.sqrt((1+p)/2)*1.2
T=lambda d:np.arange(int(SR*d))/SR
def bp(x,a,b):return sosfilt(butter(2,[a/(SR/2),min(.99,b/(SR/2))],'band',output='sos'),x)
def env(d,a,r):t=T(d);return np.clip(t/a,0,1)*np.clip((d-t)/r,0,1)
def string(f0,f1,d,trem=0,rough=.3):
    """one bowed string: sawtooth with unsteady pitch, body resonance, bow noise"""
    t=T(d);k=len(t);dr=np.interp(t,np.linspace(0,d,max(3,int(d*9))),rg.normal(0,1,max(3,int(d*9))));f=f0*(f1/f0)**(t/d)*(1+.006*dr+.004*np.sin(2*np.pi*(5.2+rg.random())*t));ph=2*np.pi*np.cumsum(f)/SR+rg.random()*6
    x=sum(np.sin(ph*h)/h**.85*(1+.3*np.sin(h)) for h in range(1,15));x+=rough*bp(rg.normal(0,1,k),f0*1.5,min(15000,f0*9));x=np.tanh(x*1.2)
    if trem:x*=.55+.45*np.sign(np.sin(2*np.pi*trem*(1+.05*rg.normal())*t+rg.random()*6))*np.minimum(1,np.abs(np.sin(2*np.pi*trem*t))*3)
    return x/2
# ---- the fog: wind, a low engine, a far foghorn, wet steps
t=T(D);w=bp(rg.normal(0,1,n),120,700)*(.5+.5*np.sin(2*np.pi*.07*t))*1.4;fog=np.clip(t/3,0,1)*np.clip((P['cut']-.05-t)/.05,0,1);L+=w*.16*fog;Rr+=np.roll(w,900)*.16*fog
for a in(4.6,12.2):d=3.2;x=sum(np.sin(2*np.pi*f*T(d)+.2*np.sin(2*np.pi*3*T(d)))*g for f,g in((87,1),(130.5,.5),(174,.35),(262,.15)));put(np.tanh(x)*env(d,.25,1.4),a,.17,-.4)
for a in P['steps']:x=bp(rg.normal(0,1,int(SR*.16)),90,900)*np.exp(-T(.16)*34)+.5*bp(rg.normal(0,1,int(SR*.16)),1800,5200)*np.exp(-T(.16)*60);put(x,a,.5,rg.uniform(-.2,.1))
for f in(41,43.5,61.7,65):x=string(f,f*.97,P['cut']-3,0,.1)*env(P['cut']-3,7,.05);put(x,3,.10,rg.uniform(-.6,.6))
for f in(1244,1318,1397):x=string(f,f*1.03,P['cut']-9,0,.6)*env(P['cut']-9,7,.03)**2;put(x,9,.05,rg.uniform(-.8,.8))
# ---- the faces: clusters that never agree on a note
def cluster(a,d,lo,hi,k,trem,g,up=1.):
    for i in range(k):f=lo*(hi/lo)**((i+rg.random()*.8)/k);x=string(f,f*up*rg.uniform(.94,1.07),d,trem and trem*rg.uniform(.85,1.2),.5)*env(d,.012,.05);put(x,a,g/np.sqrt(k),rg.uniform(-.9,.9))
c0,c1,c2=P['cut'],P['gap'],P['title'];q=c0
while q<c1-.1:
    d=min(rg.choice([.5,.75,1.0,1.5]),c1-q);m=(q-c0)/(c1-c0);cluster(q,d+.05,rg.choice([300,520,760]),rg.choice([1500,2400,3600]),9,rg.choice([0,11,14,17]),.42+.14*m,rg.choice([.8,1.,1.25,1.5]));q+=d
for s,e in P['on']:
    if s>=c1:cluster(s,e-s+.04,rg.choice([260,480,800]),rg.choice([2200,4200]),10,rg.choice([0,13,17]),.62,rg.choice([.6,1.,1.6]))
# body of it: low piano hits and a stroke on every burn to white
def hit(a,g):d=2.2;x=sum(np.sin(2*np.pi*f*T(d))*np.exp(-T(d)*(2+i)) for i,f in enumerate((36.7,38.9,55,58.3,77.8,110.5)));x+=.6*bp(rg.normal(0,1,int(SR*d)),60,400)*np.exp(-T(d)*9);put(np.tanh(x*.9),a,g)
for a in P['white']:hit(a,.5);put(bp(rg.normal(0,1,int(SR*.25)),1500,9000)*np.exp(-T(.25)*18),a,.3,rg.uniform(-.5,.5))
hit(c0,.9)
# in the gaps: a heart, and somebody breathing in
g=c1
while g<c2-.6:
    for o,k in((0,1),(.26,.7)):x=np.sin(2*np.pi*(52-10*T(.3))*T(.3))*np.exp(-T(.3)*13);put(x,g+o,.85*k)
    g+=.92
for a in P['breath']:x=bp(rg.normal(0,1,int(SR*1.5)),700,2600)*np.sin(np.pi*T(1.5)/1.5)**2;put(x,a,.34,rg.uniform(-.4,.4))
# ---- the title: everything stops. One telephone, far away
put(string(55,54,6.5,0,.1)*env(6.5,.02,5),c2,.3);hit(c2,1.0)
for r in(0,1.9):
    for k in(0,.62):
        for i in range(9):put((np.sin(2*np.pi*1180*T(.05))+np.sin(2*np.pi*1480*T(.05)))*np.exp(-T(.05)*30),P['ring']+r+k+i*.05,.07,.3)
ir=rg.normal(0,1,int(SR*2.2))*np.exp(-T(2.2)*3.1);ir/=np.sqrt((ir**2).sum());L=L+.22*fftconvolve(L,ir)[:n];Rr=Rr+.22*fftconvolve(Rr,np.roll(ir,777))[:n]
x=np.stack([L,Rr],1);x=np.tanh(x*.95)*.89;wavfile.write('/home/claude/tr2/a.wav',SR,(x*32767).astype(np.int16));print('sound',D)
