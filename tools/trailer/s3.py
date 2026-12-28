import numpy as np
from scipy.signal import butter,sosfilt,lfilter,fftconvolve
from scipy.io import wavfile
SR=44100;B=SR//2;N=62*SR;rng=np.random.default_rng(7)
bus={k:np.zeros((N,2),np.float32) for k in('dr','mu','fx','wet')}
def put(b,x,beat,g=1,pan=0,wet=0,sec=None):
    i=int(beat*B) if sec is None else int(sec*SR)
    if i<0:x=x[-i:];i=0
    x=x[:N-i];st=np.stack([x*np.cos((pan+1)*np.pi/4),x*np.sin((pan+1)*np.pi/4)],1)*1.41*g
    bus[b][i:i+len(x)]+=st
    if wet:bus['wet'][i:i+len(x)]+=st*wet
def T(d):return np.arange(int(d*SR))/SR
def hz(m):return 440*2**((m-69)/12)
def filt(x,f,k,o=2):return sosfilt(butter(o,np.array(f)/(SR/2),k,output='sos'),x)
def nz(d):return rng.standard_normal(int(d*SR))
def fade(x,a=.003,r=.01):
    x=x.copy();n=int(a*SR);m=int(r*SR);n=min(n,len(x));m=min(m,len(x));x[:n]*=np.linspace(0,1,n);x[-m:]*=np.linspace(1,0,m);return x
def sweep(f0,f1,d,k=30):
    t=T(d);f=f1+(f0-f1)*np.exp(-t*k);return np.sin(2*np.pi*np.cumsum(f)/SR)
KICK=fade(np.tanh(1.8*sweep(170,48,.32,28)*np.exp(-T(.32)*9))+.25*filt(nz(.32),2500,'high')*np.exp(-T(.32)*220),.0005)
CL=sum(np.roll(filt(nz(.25),[900,5200],'band')*np.exp(-T(.25)*(26)),int(o*SR))*(T(.25)>=o) for o in(0,.011,.021))*.6
HH=fade(filt(nz(.06),8000,'high')*np.exp(-T(.06)*75),.0005);OH=fade(filt(nz(.22),7500,'high')*np.exp(-T(.22)*17),.0005)
DUM=fade(sweep(150,88,.3,40)*np.exp(-T(.3)*11)+.15*filt(nz(.3),[300,1500],'band')*np.exp(-T(.3)*60),.0005)
def tek(f=1):t=T(.13);return fade((np.sin(2*np.pi*610*f*t)*.5+np.sin(2*np.pi*1130*f*t)*.35+np.sin(2*np.pi*1720*f*t)*.2)*np.exp(-t*42)+filt(nz(.13),[1800,7000],'band')*np.exp(-t*65)*.6,.0005)
TEK,KA=tek(),tek(.85)
def ks(m,d,br=.55,damp=.995):
    f=hz(m);P=SR/f;n=int(P-.5);ex=rng.uniform(-1,1,n);ex=lfilter([br],[1,-(1-br)],ex);x=np.zeros(int(d*SR));x[:n]=ex;a=np.zeros(n+2);a[0]=1;a[n]=-damp*.5;a[n+1]=-damp*.5
    y=lfilter([1],a,x);return fade(y/np.max(np.abs(y))*np.exp(-T(d)[:len(y)]*1.5),.001,.03)
def saw(m,d,det=(-.08,0,.09)):
    t=T(d);o=0
    for k in det:
        ph=hz(m+k)*t+rng.random();o=o+2*(ph%1)-1
    return o/len(det)
def oud(b,m,d=.5,g=.5,pan=0):
    put('mu',ks(m,d+.25),b,g,pan-.25,.25);put('mu',ks(m,d+.25,.7),b+.012,g*.75,pan+.3,.2)
    if d>.3:
        t=T(d*.9);y=filt(saw(m,d*.9),2600,'low')*np.exp(-t*5);put('mu',fade(y),b,g*.32,0,.2)
def brass(b,ms,d=.35,g=.3):
    t=T(d)
    for i,m in enumerate(ms):
        y=saw(m,d,(-.1,.1,.02));y=filt(y,3400,'low')*np.minimum(1,t/.012)*np.exp(-t*3.2);put('mu',fade(y,.003,.04),b,g,(-.5,.5,0,.2)[i%4],.3)
def bass(b,m,d,g=.55):
    t=T(d);y=np.tanh(1.6*(filt(saw(m,d,(0,)),700,'low')+.8*np.sin(2*np.pi*hz(m)*t)))*np.exp(-t*2.5);put('mu',fade(y,.004,.03),b,g)
def whoosh(b,d=.45,g=.4,up=True):
    n=int(d*SR);x=nz(d);o=np.zeros(n);e=np.linspace(0,1,n)**2 if up else np.linspace(1,0,n)**2
    for j,(lo,hi) in enumerate(((300,900),(900,2500),(2500,7000))):
        o+=filt(x,[lo,hi],'band')*np.exp(-((np.linspace(0,1,n)-(.45+.25*j if up else .55-.25*j))/.3)**2)
    put('fx',fade(o*e,.01,.02),0,g,0,.3,sec=b*B/SR-(d if up else 0))
IMP=fade(sweep(120,34,1.1,9)*np.exp(-T(1.1)*3.6)+.35*filt(nz(1.1),1400,'low')*np.exp(-T(1.1)*9),.0005,.1)
def hit(b,g=.7,w=.35):put('fx',IMP,b,g,0,w)
def bloop(b,f0,f1,d=.12,g=.4,pan=0):t=T(d);put('fx',fade(np.sin(2*np.pi*np.cumsum(np.linspace(f0,f1,len(t)))/SR)*np.exp(-t*12),.002),b,g,pan,.15)
def bell(b,m,g=.3,d=1.3):t=T(d);put('mu',fade((np.sin(2*np.pi*hz(m)*t)+.4*np.sin(2*np.pi*hz(m)*2.76*t)*np.exp(-t*8)+.2*np.sin(2*np.pi*hz(m)*5.4*t)*np.exp(-t*16))*np.exp(-t*3.2),.001,.05),b,g,0,.5)
def pizz(b,m,g=.45):put('mu',ks(m,.35,.35,.97),b,g,0,.35)
def talk(b,ps,step=.085,f=1,g=.3):
    for i,p in enumerate(ps):
        if p is None:continue
        d=step*.95;t=T(d);y=sum(np.sin(2*np.pi*p*f*k*t*(1+.02*np.sin(40*t)))/k*a for k,a in((1,1),(2,.8),(3,.9 if i%2 else .3),(4,.5),(5,.2 if i%2 else .6)))
        put('fx',fade(y*np.sin(np.pi*t/d)**.6,.004,.01),0,g*.45,.0,.15,sec=b*B/SR+i*step)
def riser(b0,b1,g=.3):
    d=(b1-b0)*B/SR;t=T(d);x=nz(d);q=t/d;y=filt(x,2500,'high')*q**2.4+.5*saw(38,d)*0
    y+=.35*np.sin(2*np.pi*np.cumsum(180*2**(q*3))/SR)*q**2;put('fx',fade(y,.01,.01),b0,g,0,.3)

B=int(SR*14/30);OUT='s3.wav';RV=1.1;WET=.4;DR=.72;S1=B/SR
KB=[*range(8,88),*range(98,104),*range(108,116)]
def mij(b,m,d,g=.2,orn=0):
    # reed pipe: two slightly different buzzing pipes
    t=T(d*S1+.02);y=0
    for k in(-.09,.1):
        mm=m+k+(orn*(np.sin(2*np.pi*13*t)>0) if orn else 0)-1.2*np.exp(-t*60);x=2*np.pi*np.cumsum(440*2**((mm-69)/12))/SR;y=y+np.tanh(3*np.sin(x)+1.2*np.sin(2*x+.4))
    y=filt(y,[450,4200],'band');put('mu',fade(y*(1+.15*np.sin(2*np.pi*11*t)),.004,.015),b,g,.1,.25)
def hey(b,g=.4):
    d=.2;t=T(d)
    for i in range(6):
        f=(180,205,235,250,300,330)[i]*(1+.12*np.exp(-t*20)-.15*t/d);x=2*((np.cumsum(np.ones(len(t))*f)/SR+rng.random())%1)-1;y=filt(x,[450,800],'band')+.8*filt(x,[1700,2400],'band')+.1*filt(nz(d),2500,'high');put('fx',fade(y*np.exp(-t*9),.008+.004*i,.03),b,g*.4,(-.7+.28*i),.5)
# question
for i,b in enumerate((0,.5,2,2.5)):hit(b,.3,.1);bloop(b,300+60*i,360+70*i,.1,.35);pizz(b,(57,60,62,64)[i],.4)
bloop(4,150,420,.3,.4)
for b in(5,6):whoosh(b+.2,.16,.25);bloop(b,(500,640)[int(b)-5],(640,500)[int(b)-5],.1,.2,(-.6,.6)[int(b)-5])
put('dr',KA,6.75,.5);put('dr',KA,6.85,.4);riser(6,8,.3)
# groove: A bayati-ish / hijaz, dabke bounce
MQ=[(0,DUM,1),(.5,TEK,.5),(.75,TEK,.6),(1,DUM,.5),(1.5,TEK,.7),(1.75,KA,.3),(2,DUM,1),(2.25,KA,.3),(2.5,TEK,.5),(2.75,KA,.3),(3,DUM,.6),(3.25,TEK,.4),(3.5,TEK,.7),(3.75,TEK,.4)]
RA=[[(0,69,.5),(.5,70,.25),(.75,73,.25),(1,74,.5),(1.5,73,.25),(1.75,70,.25),(2,69,.75),(3,73,.25),(3.25,74,.25),(3.5,76,.5)],
    [(0,76,.5),(.5,77,.25),(.75,76,.25),(1,74,.5),(1.5,73,.5),(2,74,.25),(2.25,73,.25),(2.5,70,.5),(3,69,.75)],
    [(0,81,.75),(1,79,.25),(1.25,77,.25),(1.5,76,.5),(2,77,.25),(2.25,76,.25),(2.5,74,.25),(2.75,73,.25),(3,74,.5),(3.5,76,.5)],
    [(0,74,.25),(.25,76,.25),(.5,74,.25),(.75,73,.25),(1,70,.5),(1.5,73,.5),(2,69,1.25),(3.5,69,.25),(3.75,69,.25)]]
RT=[33,33,38,34,33,31,34,33];CH={33:(57,61,64),38:(57,62,65),34:(58,62,65),31:(55,58,62)}
def bar(n,b,lead='mij',tr=0,dens=1):
    r=RT[n%8]+tr
    for o in range(4):
        put('dr',KICK,b+o,.9);put('dr',OH,b+o+.5,.2,.25)
        if o%2:put('dr',CL,b+o,.6,0,.15)
        for q in(.25,.75):put('dr',HH,b+o+q,.16,-.25)
        bass(b+o+.5,r+12,.2,.42);bass(b+o+.75,r+12 if o%2 else r+7,.14,.34);bass(b+o,r,.2,.4)
        if dens>1:brass(b+o+.5,[c+tr for c in CH[RT[n%8]]],.12,.12)
    for o,x,g in MQ:put('dr',x,b+o,g*.6,.2 if x is not DUM else -.05,.12)
    for o,m,d in RA[n%4]:
        if lead=='mij':mij(b+o,m+tr,d*.92,.17,1 if d>=.75 else 0)
        elif lead=='oud':oud(b+o,m+tr,d*.5,.5)
        elif lead=='both':mij(b+o,m+tr,d*.92,.15,1 if d>=.75 else 0);oud(b+o,m-12+tr,d*.5,.4)
for n in range(20):bar(n,8+4*n,('mij','mij','oud','oud','both')[min(4,n//4)],0,1+(n>=8))
# every word lands
for i in range(16):
    b=8+6*i;dark=12<=i<15
    if not dark:hit(b,.75,.25);hey(b,.45);whoosh(b+2,.32,.4);hit(b+4,.45,.2);brass(b+4,(57,61,64,69),.3,.22);whoosh(b+3,.12,.15)
    else:hit(b,1,.9);whoosh(b+2,.4,.35);hit(b+4,.7,.9)
# lie, suspect, hide: lights off (80 to 98)
def duck(a,z,v):
    i,j=int(a*B),int(z*B)
    for k in('dr','mu'):bus[k][i:j]*=v
duck(80,88,0);bus['wet'][int(80.1*B):int(88*B)]*=.35
t=T(18*S1);put('mu',fade((filt(saw(33,18*S1),260,'low')+.5*np.sin(2*np.pi*hz(33)*t))*np.minimum(1,t/.8),.05,.05),80,.3,0,.3)
for b in np.arange(80,98,1):
    put('fx',DUM,b,.8 if b%2==0 else .4,0,.5);t=T(.03);put('fx',fade(np.sin(2*np.pi*(1500 if b%2 else 1900)*t)*np.exp(-t*150),.0005),b+.5,.22,.4*(-1)**int(b),.7)
for b,c in((84,(57,58,64)),(90,(56,57,63)),(96,(55,56,62))):
    t=T(.9)
    for i,m in enumerate(c):put('mu',fade(filt(saw(m,.9),1600,'low')*np.exp(-t*2.5),.01,.2),b,.17,(-.6,0,.6)[i],.8)
for b,m in((81,57),(81.5,58),(82,61),(87,62),(87.5,61),(88,58)):pizz(b,m,.35)
d=.45;t=T(d);put('fx',fade((sum(np.sin(2*np.pi*np.cumsum(f*(1+.3*t/d)+30*np.sin(2*np.pi*23*t))/SR) for f in(710,752,1065))*.3+.5*filt(nz(d),[1200,5000],'band'))*np.minimum(1,t/.04)),95,.28,0,.5)
riser(96,98,.3)
bar(0,98,'both',0,2)
for o,x,g in MQ[:7]:put('dr',x,102+o,g*.6,.2)
for o in(0,1):put('dr',KICK,102+o,.9);bass(102+o+.5,45,.2,.4)
# one, four, sixteen, all of them
for b,g in((104,.5),(105,.65)):hit(b,g,.2);hey(b,.3)
for i in range(16):bloop(106+i/8,300*1.075**i,360*1.075**i,.08,.32,-.7+.09*i);put('dr',CL,106+i/8,.12+.02*i)
riser(104,108,.25);hit(108,1,.5);hey(108,.7)
bar(2,108,'both',2,2);bar(3,112,'both',2,2)
for b in(110,112,114,115):hey(b,.4)
whoosh(116,.35,.4)
hit(116,.9,.5);brass(116,(59,63,66,71),.9,.32);bass(116,35,.9,.5)
for i in range(5):bloop(116+(.0,.12,.24,.40,.56)[i],260*1.19**i,420*1.19**i,.13,.4,-.6+.3*i)
hey(118,.75);hit(118,.4,.2)
for i,(m,o) in enumerate(((71,0),(72,.25),(75,.5),(76,.75),(78,1),(76,1.25),(75,1.5),(72,1.75),(71,2))):oud(119+o,m,.1 if i<8 else 1.1,.5);mij(119+o,m,.22 if i<8 else 1.6,.12,i==8)
for o,x,g in MQ[:9]:put('dr',x,119+o,g*.55,.1,.15)
hit(121.5,.6,.4);hey(121.5,.5);brass(121.5,(59,63,66,71),.4,.25);put('dr',KA,124.5,.4);put('dr',KA,124.9,.4)

ir=rng.standard_normal((int(RV*SR),2))*np.exp(-np.arange(int(RV*SR))/SR*(6/RV))[:,None];ir=np.stack([filt(ir[:,c],[220,6500],'band') for c in(0,1)],1);ir/=np.sqrt((ir**2).sum(0))
wet=np.stack([fftconvolve(bus['wet'][:,c],ir[:,c])[:N] for c in(0,1)],1)
kt=np.ones(N)
for b in KB:
    i=int(b*B);n=int(.14*SR);kt[i:i+n]=np.minimum(kt[i:i+n],.6+.4*np.linspace(0,1,len(kt[i:i+n])))
m=bus['dr']*.85+bus['mu']*kt[:,None]+bus['fx']*.8+wet*WET
m=np.tanh(m*DR)/.95;m=m[:60*SR];n=int(.4*SR);m[-n:]*=np.linspace(1,0,n)[:,None]
print(OUT,[round(20*np.log10(np.sqrt((m[a*SR:(a+5)*SR]**2).mean())+1e-9),1) for a in range(0,60,5)])
wavfile.write(OUT,SR,(np.clip(m,-1,1)*32000).astype(np.int16))
