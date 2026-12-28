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

B=SR*2//3;OUT='s2.wav';RV=2.6;WET=.8;DR=.75;KB=[]
S1=B/SR
def strg(b,ms,d,g=.12,a=.02,cut=2200,w=.5):
    t=T(d*S1+.12)
    for i,m in enumerate(ms):
        y=filt(saw(m,len(t)/SR+1e-6,(-.12,-.04,.05,.13))[:len(t)],cut,'low')*np.minimum(1,t/a);put('mu',fade(y,.004,.1),b,g,(-.6,.6,-.2,.3)[i%4],w)
def stac(b,m,g=.2,pan=0):
    t=T(.17);y=filt(saw(m,.17,(-.08,.08)),2800,'low')*np.exp(-t*16);put('mu',fade(y,.002,.02),b,g,pan,.35)
def piano(b,m,g=.35,d=2.4):
    t=T(d);y=sum(np.sin(2*np.pi*hz(m)*k*np.sqrt(1+.0004*k*k)*t)/k**1.5*np.exp(-t*(1.3+.8*k)) for k in range(1,7));put('mu',fade(y,.002,.1),b,g,0,.5)
def taiko(b,g=1):
    t=T(.9);y=np.sin(2*np.pi*np.cumsum(52+70*np.exp(-t*30))/SR)*np.exp(-t*5.5)+.35*filt(nz(.9),900,'low')*np.exp(-t*28);put('dr',fade(np.tanh(1.6*y),.0005,.05),b,g*.85,0,.35)
def braam(b,m=26,g=.5,d=2.0):
    t=T(d);y=sum(saw(m+k,d,(-.15,0,.16))*v for k,v in((0,1),(12,.8),(19,.35),(24,.3)));y=np.tanh(2.2*filt(y,300+0,'low')*1.6+.5*filt(y,1500,'low')*np.exp(-t*2.5));put('mu',fade(y*np.minimum(1,t/.02)*np.exp(-t*1.3),.004,.2),b,g,0,.6);taiko(b,1.1)
def choir(b,ms,d,g=.07):
    t=T(d*S1)
    for i,m in enumerate(ms):
        x=saw(m+.06*np.sin(0),len(t)/SR+1e-6,(-.1,.02,.12))[:len(t)];y=filt(x,[500,900],'band')*1.2+filt(x,[950,1400],'band')*.8+.3*filt(x,[2400,3200],'band');put('mu',fade(y*np.minimum(1,t/.15),.01,.15),b,g,(-.5,.5,-.2,.2)[i%4],.9)
# peace
for b,m in((.8,69),(1.3,74),(1.8,78),(2.3,81),(2.8,79),(3.3,78),(3.8,74)):piano(b,m,.32)
piano(.8,50,.3);piano(2.8,55,.3)
for b,m in((4.3,78),(4.8,81),(5.3,83),(5.8,81),(6.3,78)):piano(b,m,.3)
piano(4.3,54,.28);bloop(3.0,300,110,.35,.4);hit(3.55,.35,.3)
# scream
t=T(.62);sc=np.sin(2*np.pi*np.cumsum(520+420*t/.62+28*np.sin(2*np.pi*7*t))/SR);sc=sc+.5*np.sin(2*np.pi*np.cumsum(1040+840*t/.62+56*np.sin(2*np.pi*7*t))/SR);put('fx',fade(sc,.03,.02),7,.2,0,.4);riser(6,8,.3)
braam(8,26,.6,2.4);braam(9.6,26,.55,1.6);bell(10.2,86,.05)
riser(10.6,12,.18)
Dm=(50,57,62,65);Bb=(46,58,62,65);Gm=(43,55,58,62);A=(45,57,61,64);F=(41,57,60,65)
def ost(b0,b1,ch,g=.17):
    n=0
    for b in np.arange(b0,b1-1e-6,.25):stac(b,[ch[1],ch[2],ch[3],ch[2]][n%4]+(12 if n%8==7 else 0),g*(1.25 if n%4==0 else 1),(-.3,.3)[n%2]);n+=1
def chap(b,m=26):braam(b,m,.5,1.5)
# families
chap(12);ost(14,17.5,Dm);strg(14,Dm,3.5,.05);[taiko(b,.8) for b in(14,14.75,15.5,16,16.75)]
t=T(.4);put('fx',fade(np.sign(np.sin(2*np.pi*110*t))*.5+np.sign(np.sin(2*np.pi*113*t))*.4,.004,.03),14.9,.18)
hit(17.5,.9,.6);strg(17.5,(50,57,62,65,69),1.4,.1);taiko(17.5)
# trust
chap(19,25);
for b in np.arange(21,28,.5):
    t=T(.03);put('fx',fade(np.sin(2*np.pi*(1500 if int(b*2)%2 else 1900)*t)*np.exp(-t*150),.0005),b,.24,.4*(-1)**int(b*2),.7)
strg(21,(38,50),7,.09,.6,500);[taiko(b,.5) for b in(21,22,24.5,25.5)]
for b,c in((23,(50,56,62,65)),(26.5,(49,56,61,64))):hit(b,.7,.8);strg(b,c,1.3,.1);taiko(b)
# nobody felt safe
chap(28,24);strg(30,(36,37),2,.09,.8,600);[put('fx',DUM,b,.8,0,.6) for b in(30,30.4,31,31.4)]
d=.95;t=T(d);sc=sum(np.sin(2*np.pi*np.cumsum(f*(1+.3*t/d)+30*np.sin(2*np.pi*23*t))/SR) for f in(710,752,1065,1127))*.25+.5*filt(nz(d),[1200,5000],'band');put('fx',fade(sc*np.minimum(1,t/.05),.01,.05),32.05,.3,0,.6);hit(32,1,.7)
hit(33.5,.7,.9);strg(33.5,(38,44,50),1.3,.09)
# art: a sad, slightly wrong violin
chap(35,26)
def vln(b,m,d,off=0,g=.17):
    t=T(d*S1);f=hz(m+off)*(1+.012*np.sin(2*np.pi*5.6*t)*np.minimum(1,t/.25));x=2*((np.cumsum(f)/SR)%1)-1;y=filt(x,[500,3600],'band')*np.minimum(1,t/.06);put('mu',fade(y,.01,.06),b,g,.1,.6)
for b,m,dd,o in((37,74,.7,0),(37.7,77,.7,0),(38.4,76,.6,.35),(39,74,.5,0),(39.5,73,.9,-.4),(40.4,69,.5,.3),(40.9,81,.55,.5)):vln(b,m,dd,o)
for b in(37,38,39,40):pizz(b,50,.4);pizz(b+.34,57,.25);pizz(b+.67,62,.25)
hit(41.5,.8,.6);strg(41.5,(50,57,62,66,69),1.3,.1);taiko(41.5)
# cake: the Bridal Chorus gone minor and huge
chap(43,26)
for b,m,dd in((45,62,1),(46,67,.75),(46.75,67,.25),(47,67,1.6),(48.75,62,.9),(49.65,69,.65),(50.3,66,.2)):
    strg(b,(m,m-12,m+12),dd,.085,.02,2600);choir(b,(m,m+12),dd,.06)
for b in(45,46,47,48,49,50):taiko(b,.75);taiko(b+.5,.35)
ost(45,50.5,(43,55,58,62),.09);riser(49,50.5,.2)
hit(50.5,1,.6);strg(50.5,(43,55,59,62,67),1.4,.1);choir(50.5,(67,71,74),1.4,.08);taiko(50.5)
# everything at once
PR=[Dm,Bb,Gm,A,Dm,F,Bb,Gm,A,A]
for i,c in enumerate(PR):
    b=52+2*i;ost(b,b+2,c,.15);strg(b,c,2,.05);choir(b,(c[2]+12,c[3]+12),2,.055)
    strg(b,(c[0]-12,c[0]),1.9,.09,.01,700)
    for o,g in((0,1),(.5,.4),(.75,.5),(1,.9),(1.5,.5),(1.75,.6)):taiko(b+o,g*.8)
    for o,x,g in((0,DUM,.6),(.25,TEK,.4),(.5,KA,.3),(.75,TEK,.5),(1,DUM,.6),(1.25,KA,.3),(1.5,TEK,.5),(1.75,TEK,.4)):put('dr',x,b+o,g,.2,.2)
    hit(b+1,.4,.3);whoosh(b+1,.2,.25)
for i,(m,dd) in enumerate(((74,1),(77,.5),(76,.5),(74,1),(70,1),(67,1),(70,1),(73,1),(76,1),(74,1.5),(77,.5),(81,1),(79,1),(77,.5),(74,.5),(82,1),(79,1),(74,1),(76,1),(73,1),(76,1),(81,1))):
    pass
b=52
for m,dd in((74,1),(77,.5),(76,.5),(74,1),(70,1),(67,1),(70,1),(73,1),(76,1),(74,1.5),(77,.5),(81,1),(77,1),(74,1),(82,1),(79,1),(74,1),(76,1),(79,1),(81,2)):
    if b<72:strg(b,(m,m-12),min(dd,72-b),.08,.02,3200,.4)
    b+=dd
for i in range(16):taiko(72+i*.25,.4+.03*i);stac(72+i*.25,69+i%2,.2);
for i in range(8):stac(72+i*.5,81,.2);whoosh(72.5+i*.5,.12,.18)
choir(72,(69,73,76,81),4,.08);strg(72,(33,45),4,.1,.02,800);riser(72,76,.35)
hit(76,1.1,1);piano(76.4,62,.28,3);piano(77.2,65,.25,3);piano(78.2,64,.25,3);piano(79,57,.25,3)
for b in(80.3,80.75,81.2,81.65):
    t=T(.12);put('fx',fade(np.sin(2*np.pi*4300*t)*(np.sin(2*np.pi*38*t)>0)*np.sin(np.pi*t/.12)),b,.06,.5,.3)
for i in range(7):bloop(82+i*.2,(620-30*(i%2))*(1-.02*i),400,.1,.38,(-.4,.4)[i%2])
piano(83.6,69,.3);piano(84.1,74,.3);piano(84.6,78,.32)
hit(85.5,.8,.5);brass(85.5,(50,57,62,66),.9,.32)
for i in range(5):bloop(85.5+(.0,.09,.18,.30,.42)[i],260*1.19**i,420*1.19**i,.13,.4,-.6+.3*i)
for i,m in enumerate((78,79,81,79,78,75,74)):oud(87+i*.1667,m,.1 if i<6 else 1,.5)
put('dr',DUM,87,.6);put('dr',TEK,87.5,.5);put('dr',DUM,88,.6,0,.3);brass(88,(50,57,62,66),.4,.22);put('dr',KA,89,.4);put('dr',KA,89.3,.4)

ir=rng.standard_normal((int(RV*SR),2))*np.exp(-np.arange(int(RV*SR))/SR*(6/RV))[:,None];ir=np.stack([filt(ir[:,c],[220,6500],'band') for c in(0,1)],1);ir/=np.sqrt((ir**2).sum(0))
wet=np.stack([fftconvolve(bus['wet'][:,c],ir[:,c])[:N] for c in(0,1)],1)
kt=np.ones(N)
for b in KB:
    i=int(b*B);n=int(.14*SR);kt[i:i+n]=np.minimum(kt[i:i+n],.6+.4*np.linspace(0,1,len(kt[i:i+n])))
m=bus['dr']*.85+bus['mu']*kt[:,None]+bus['fx']*.8+wet*WET
m=np.tanh(m*DR)/.95;m=m[:60*SR];n=int(.4*SR);m[-n:]*=np.linspace(1,0,n)[:,None]
print(OUT,[round(20*np.log10(np.sqrt((m[a*SR:(a+5)*SR]**2).mean())+1e-9),1) for a in range(0,60,5)])
wavfile.write(OUT,SR,(np.clip(m,-1,1)*32000).astype(np.int16))
