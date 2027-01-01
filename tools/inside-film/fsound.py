import numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
SR=44100;L=30;N=L*SR;rng=np.random.default_rng(3);dry=np.zeros((N,2));wet=np.zeros((N,2))
T=lambda d:np.arange(int(d*SR))/SR
def filt(x,f,k,o=2):return sosfilt(butter(o,np.array(f)/(SR/2),k,output='sos'),x)
nz=lambda d:rng.standard_normal(int(d*SR))
def put(t,x,g=1,pan=0,w=.3):
    i=int(t*SR);x=x[:N-i]*g;n=min(200,len(x)//4);x=x.copy();x[:30]*=np.linspace(0,1,30);x[-n:]*=np.linspace(1,0,n);s=np.stack([x*np.cos((pan+1)*np.pi/4),x*np.sin((pan+1)*np.pi/4)],1)*1.41;dry[i:i+len(x)]+=s;wet[i:i+len(x)]+=s*w
def boom(t,g=.9,f=92,d=2.2):q=T(d);p=np.cumsum(30+(f-30)*np.exp(-q*9))/SR;put(t,np.tanh(1.8*np.sin(2*np.pi*p)*np.exp(-q*2.1))+.4*filt(nz(d),900,'low')*np.exp(-q*9),g,0,.5)
def slap(t,g=.6,pan=0):q=T(.28);put(t,filt(nz(.28),[500,5200],'band')*np.exp(-q*38)+.9*np.sin(2*np.pi*np.cumsum(150-60*q/.28)/SR)*np.exp(-q*26),g,pan,.35)
def step(t,g=.3,pan=0):q=T(.16);put(t,filt(nz(.16),[140,700],'band')*np.exp(-q*34)*1.8+.25*filt(nz(.16),2200,'high')*np.exp(-q*70),g,pan,.6)
def tone(t,f,d,g,pan=0,a=.01,k=2.5,w=.6):q=T(d);put(t,np.sin(2*np.pi*f*q)*np.minimum(1,q/a)*np.exp(-q*k),g,pan,w)
def static(t,d,g):put(t,filt(nz(d),[900,6500],'band'),g,0,.1)
def hum(t,d,g,cam=0):q=T(d);x=(np.sin(2*np.pi*50*q)+.5*np.sin(2*np.pi*100*q)+.25*np.sin(2*np.pi*150*q))*.5+(filt(nz(d),[2500,7000],'band')*.16 if cam else 0);put(t,x,g,0,.1)
def riser(t,d,g):q=T(d)/d;x=filt(nz(d),[300,1400],'band')*(1-q)+filt(nz(d),[1400,6000],'band')*q;put(t,x*q**3,g,0,.4)
def pad(t,d,fs,g):
    q=T(d);e=np.minimum(1,q/1.2)*np.minimum(1,(d-q)/.6);x=0
    for f in fs:
        for c in(.996,1.004):x=x+2*((f*c*q+rng.random())%1)-1
    put(t,filt(x/len(fs),420,'low')*e,g,0,.5)
# the room, a clock, a low note that never resolves
pad(0,10,[55,58.27],.34);hum(0,3.4,.06)
for i in range(7):put(.3+i*.5,filt(nz(.03),3200,'high')*np.exp(-T(.03)*190),.34,.35*(-1)**i,.5)
tone(1.1,2093,.9,.05,.3)
static(3.38,.2,.16);hum(3.4,2.8,.1,1);tone(3.75,1318,1.6,.16,.2);tone(4.1,1046,1.8,.14,.2);hum(3.4,2.8,.05)
for i in range(4):put(4.6+i*.33,filt(nz(.05),[3000,9000],'band')*np.exp(-T(.05)*90),.1,-.2)  # the glasses on the tray
static(6.18,.2,.16);hum(6.2,3.8,.1,1)
for i in range(6):step(6.4+i*.46,.34+.04*i,-.3+i*.06)
for i,d in enumerate((0,.16)):put(9.2+d,filt(nz(.05),[700,2600],'band')*np.exp(-T(.05)*80),.5,-.3,.5)
q=T(.7);put(9.35,filt(nz(.7),[200,900],'band')*(1+np.sin(2*np.pi*(7+14*q)*q))*.5*np.exp(-q*2),.26,-.3,.5)
riser(8.6,1.4,.4);static(10,.88,.42);boom(10.9,1);pad(10.9,9.4,[49,51.9,73.4],.36)
for t in(12.5,):tone(t,196,2,.1)
# the line-up: a pulse that gets closer
b=13.7
for i in range(8):boom(b+i*.5,.3+.04*i,64,.5)
for i in range(6):boom(17.7+i*.42,.62,78,.6);put(17.7+i*.42,filt(nz(.06),[1500,7000],'band')*np.exp(-T(.06)*60),.38,(-1)**i*.3)
riser(19.2,1,.3)
for i,p in enumerate((-.5,-.1,.1,.5,0)):slap(20.24+i*.42,.75,p)
boom(22.27,.9,86);tone(22.27,207.6,2,.13);tone(22.27,220,2,.13)
put(23.4,filt(nz(.5),[90,420],'band')*np.exp(-T(.5)*12),.9,0,.6);boom(23.42,.7,70);tone(23.4,110,1.8,.16);hum(23.4,1.8,.08)
static(25.16,.1,.18);hum(25.2,1.2,.1);riser(25.2,1.55,.5);put(25.6,filt(nz(.9),[300,700],'band')*np.sin(np.pi*T(.9)/.9)**2,.16,-.5,.9)
boom(26.75,1.15,100,3);pad(26.6,3.3,[41.2,61.7,82.4],.5)
for f,g in((329.6,.1),(349.2,.07),(493.9,.06)):tone(26.78,f,3,g,0,.02,1.1,.9)
tone(28.3,1318,1.4,.07,.2)
# hall
ir=rng.standard_normal((int(2*SR),2))*np.exp(-np.arange(int(2*SR))/SR*2.6)[:,None];ir=np.stack([filt(ir[:,k],[180,4200],'band') for k in(0,1)],1);ir/=np.sqrt((ir**2).sum(0))
m=dry+.5*np.stack([fftconvolve(wet[:,k],ir[:,k])[:N] for k in(0,1)],1);m[-int(.5*SR):]*=np.linspace(1,0,int(.5*SR))[:,None]**1.5
m=np.tanh(m*1.25);m/=np.abs(m).max()/.89;wavfile.write('film.wav',SR,(m*32767).astype(np.int16))
