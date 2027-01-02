# THE NIGHT GUARD · one attack sound for every character, each built from its own body and voice. Loud from the first hundredth of a second
import numpy as np,subprocess,sys,os
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
SR=44100;O='/home/claude/snd/out/';os.makedirs(O,exist_ok=True);R=np.random.default_rng(1)
T=lambda d:np.arange(int(round(d*SR)))/SR
def bp(x,a,b,o=2):return sosfilt(butter(o,[a/(SR/2),min(.98,b/(SR/2))],'band',output='sos'),x)
def lp(x,a,o=2):return sosfilt(butter(o,a/(SR/2),'low',output='sos'),x)
def hp(x,a,o=2):return sosfilt(butter(o,a/(SR/2),'high',output='sos'),x)
def noise(d):return R.normal(0,1,int(round(d*SR)))
def line(d,*p):return np.interp(T(d)/d,[a for a,_ in p],[b for _,b in p])
def env(d,a=.004,r=.25):t=T(d);return np.minimum(1,t/a)*np.minimum(1,(d-t)/r)
def slow(n,f):return np.interp(np.arange(n)/SR,np.arange(int(n/SR*f)+3)/f,R.normal(0,1,int(n/SR*f)+3))
def drive(x,k):x=x/(np.abs(x).max()+1e-9);return np.tanh(x*k)/np.tanh(k)
def put(a,x,at=0,g=1.):i=int(at*SR);m=min(len(x),len(a)-i);a[i:i+m]+=x[:m]*g;return a
def voice(f0,forms,rough=0,rr=70,breath=.1,jit=.02,sub=0,open_=.5):
    """a throat: a buzzing source through the resonances of a mouth. rough: fast shaking that the ear reads as danger; sub: every second beat weaker, a broken voice"""
    n=len(f0);f=f0*(1+jit*slow(n,60)+jit*.7*slow(n,14));ph=np.cumsum(f)/SR;p=ph%1;src=np.where(p<open_,np.sin(np.pi*p/open_)**2,-.35*np.exp(-(p-open_)*9));src=np.diff(src,prepend=0)*40
    if sub:src*=1-sub*((ph.astype(int)%2)==0)
    src+=R.normal(0,1,n)*breath*(.4+.6*(p<open_))
    if rough:src*=1-rough+rough*(.5+.5*np.sign(np.sin(2*np.pi*np.cumsum(rr*(1+.25*slow(n,9)))/SR)))
    o=np.zeros(n)
    for fc,bw,g in forms:x=bp(src,max(40,fc-bw/2),fc+bw/2,1);o+=x/(np.sqrt(np.mean(x*x))+1e-9)*g
    return o
def modal(fs,dec,d,det=0):t=T(d);o=np.zeros(len(t));[np.add(o,np.sin(2*np.pi*f*t*(1+det*R.normal())+R.uniform(0,6))*np.exp(-t/k)*R.uniform(.5,1),out=o) for f,k in zip(fs,dec)];return o
def boom(d=.9,a=130,b=34,k=5):t=T(d);return np.sin(2*np.pi*np.cumsum(b+(a-b)*np.exp(-t*16))/SR)*np.exp(-t*k)
def crack(d=.12,lo=900,hi=9000,k=45):t=T(d);return bp(noise(d),lo,hi)*np.exp(-t*k)
def room(x,d=.9,wet=.25,lo=200,hi=5000):q=T(d);ir=bp(R.normal(0,1,len(q)),lo,hi)*np.exp(-q*6/d);y=fftconvolve(x,ir);y=y/(np.abs(y).max()+1e-9)*np.abs(x).max();z=np.zeros(len(y));z[:len(x)]=x;return z+y*wet
def saw(f):return 2*((np.cumsum(f)/SR)%1)-1
M=lambda d:np.zeros(int(round(d*SR)))
A_=[(800,160,1),(1250,200,.8),(2900,350,.9),(3900,500,.6)]      # an open, screaming mouth
def brass():# a walrus and a foghorn
    a=M(1.7);v=voice(line(1.6,(0,62),(.12,88),(.6,72),(1,46)),[(260,120,1),(520,160,1),(980,240,.7),(2100,500,.35)],.55,27,.5,.05,.5);put(a,drive(v*env(1.6,.006,.4),4))
    put(a,sum(saw(np.full(int(1.5*SR),f)) for f in(87,87.9,130.5,174.2))*env(1.5,.02,.5),0,.16);put(a,boom(.9,150,38),0,1.2);put(a,modal([210,340,505,790,1130],[.5,.4,.3,.25,.2],.9),0,.25);return room(a,.9,.25,100,2500)
def pearl():# a porcelain figure thrown on the floor, and a swan
    a=M(1.5)
    for i in range(70):put(a,modal(R.uniform(2200,9800,4),R.uniform(.01,.09,4),.25),R.exponential(.16)*(i>12),R.uniform(.1,.5))
    for at,f,d in((0,1250,.42),(.44,1500,.3),(.76,1720,.62)):put(a,drive(voice(line(d,(0,f*.8),(.15,f),(1,f*.72)),[(1400,300,1),(2700,500,1),(4300,800,.8)],.35,95,.3,.03,.25)*env(d,.003,.12),3),at,.75)
    return room(a,.6,.2,1500,9000)
def patch():# a raccoon in a coin machine: a fast, dry chatter of screams
    a=M(1.5);at=0
    while at<1.15:d=R.uniform(.05,.10);f=R.uniform(700,1500);put(a,drive(voice(line(d,(0,f*1.5),(1,f*.7)),[(1100,400,1),(2300,600,1),(3600,900,.7)],.5,130,.6,.08,.4)*env(d,.002,.02),5),at,R.uniform(.7,1));at+=d*.86
    for i in range(26):put(a,modal([3120,4700,6650],[.07,.05,.03],.2,.02),R.uniform(0,1.3),.22)
    put(a,drive(voice(line(.3,(0,1700),(1,500)),A_,.4,110,.5,.05),5)*env(.3,.01,.1),1.12);return room(a,.4,.15)
def diver():# a scream inside a helmet full of water
    d=1.8;a=M(d);v=voice(line(1.6,(0,240),(.2,420),(.6,360),(1,150)),A_,.3,48,.4,.05,.3);t=T(1.6);w=lp(v,900)*(.65+.35*np.sin(2*np.pi*(8+5*t)*t));put(a,drive(w*env(1.6,.01,.3),6));put(a,bp(noise(.7),1200,9000)*np.exp(-T(.7)*4),0,.30)
    for i in range(70):q=R.uniform(.02,.06);f=R.uniform(180,900);put(a,np.sin(2*np.pi*np.cumsum(line(q,(0,f),(1,f*2.1)))/SR)*env(q,.003,.01),R.uniform(0,1.6),R.uniform(.15,.5))
    put(a,boom(1.1,90,30,3),0,1.1);return room(a,1.2,.35,80,900)
def spindle():# a bow pulled the wrong way over high strings
    d=1.4;a=M(d)
    for i,f in enumerate((1864,1975,2093,2217,2960,3136)):q=T(1.3);g=line(1.3,(0,f*.55),(.08,f),(.7,f*1.05),(1,f*1.5));put(a,bp(saw(g*(1+.012*np.sin(2*np.pi*(9+i)*q)+.006*slow(len(q),80))),900,9500)*(.55+.45*np.sign(np.sin(2*np.pi*(17+i)*q)))*env(1.3,.003,.1),0,.3)
    put(a,bp(noise(1.3),3000,8000)*(.5+.5*np.sin(2*np.pi*34*T(1.3)))*env(1.3),0,.25);[put(a,crack(.05,3000,12000,90),x,1.1) for x in(0,.31,.55,.72,.85,.95,1.03,1.09)];return room(a,.5,.15,1500,9000)
def morrow():# wood breaking, then a bear
    a=M(1.6);[put(a,crack(.10,300,3800,40)+modal([180,310,520],[.05,.04,.03],.10),x,1.4) for x in(0,.05,.09,.17,.21)];v=voice(line(1.4,(0,120),(.2,165),(.6,130),(1,70)),[(430,180,1),(840,260,1),(1900,500,.5),(3300,700,.35)],.7,38,1.1,.07,.3);put(a,drive(v*env(1.4,.03,.3),6),.07,1.1);put(a,boom(.5,110,45,8),0);return room(a,.7,.2,150,3000)
def knell():# the spring, the lid, and it laughs
    a=M(1.6);t=T(.6);put(a,np.sin(2*np.pi*np.cumsum(260+900*np.abs(np.sin(2*np.pi*11*t))*np.exp(-t*3))/SR)*np.exp(-t*3.2)+.4*saw(140+500*np.abs(np.sin(2*np.pi*11*t))),0,.55);put(a,crack(.14,250,3000,30),0,1.8)
    for i in range(9):f=980-50*i+(i%2)*120;put(a,drive(voice(line(.10,(0,f*1.25),(1,f*.8)),[(900,250,1),(1700,350,.9),(3400,600,.8)],.25,150,.35,.02)*env(.10,.004,.03),3.5),.22+i*.135,1)
    return room(a,.35,.25,500,6000)
def silas():# a chain falls, a man screams himself hoarse
    a=M(1.8)
    for i in range(34):f=R.uniform(420,1100);put(a,modal([f,f*2.32,f*3.9,f*5.7],[.10,.07,.05,.03],.3),min(1.5,i*.028+R.uniform(0,.02)+(i>18)*.2),R.uniform(.3,.7))
    v=voice(line(1.5,(0,180),(.15,300),(.55,345),(1,210)),[(700,180,1),(1150,220,1),(2600,400,.9),(3500,500,.5)],.5,62,.9,.07,.55);put(a,drive(v*env(1.5,.008,.35),5),.02,1);put(a,boom(.7,100,40,6),0,.9);return room(a,.9,.25,150,3500)
def elizabeth():# one opera note, and the bell
    d=1.9;a=M(d);t=T(1.75);vib=1+.045*np.sin(2*np.pi*6.6*t);f=line(1.75,(0,620),(.10,1046),(.55,1108),(.75,1560),(1,1480))*vib;put(a,drive(voice(f,[(1050,260,1),(1600,300,.8),(3100,300,1.3),(4200,500,.6)],.12,58,.06,.006)*env(1.75,.006,.25),2.6));put(a,modal([392,1040,1586,2390,3180],[1.6,1,.8,.5,.3],1.8),0,.5);put(a,modal([395,1049],[1.4,.9],1.3),.5,.35);return room(a,1.6,.45,400,6000)
def xbrass():# a boiler bursts while he runs
    a=M(1.7)
    for i in range(9):put(a,boom(.22,140,45,14),i*.125*(1-i*.025),1.3);put(a,crack(.12,150,1400,28),i*.125*(1-i*.025),.9)
    t=T(1.6);g=line(1.6,(0,.9),(.1,1),(.8,1.06),(1,.8));put(a,drive(sum(saw(f*g) for f in(311,370,415,523))*env(1.6,.01,.3),2.5),0,.55);put(a,bp(noise(1.5),2200,7500)*env(1.5,.002,.5),0,.5);return room(a,.8,.2,200,4000)
def nbrass():# the hull of a ship being torn open
    a=M(1.9);n=int(1.8*SR);f=line(1.8,(0,420),(.15,170),(.4,520),(.55,240),(.8,760),(1,90))*(1+.03*slow(n,30));x=sum(np.sin(2*np.pi*np.cumsum(f*k)/SR+2.2*np.sin(2*np.pi*np.cumsum(f*k*.503)/SR)) for k in(1,1.51,2.27,3.13));put(a,drive(x*(.7+.3*np.abs(slow(n,45)))*env(1.8,.003,.4),3.2));put(a,modal([61,97,148,233],[1.4,1,.7,.4],1.7),0,1.1);put(a,boom(1.2,120,27,3),0,1.2);return room(a,1.6,.4,60,2500)
def npearl():# six women, one breath, all sliding up
    a=M(1.8)
    for i,f in enumerate((440,466,523,554,622,659)):put(a,voice(line(1.65,(0,f),(.5,f*1.35),(1,f*2.1+i*40)),[(850,200,1),(1300,250,.9),(3000,400,.8)],.06,40+i*7,.12,.02),0,.3)
    a*=np.pad(env(1.65,.004,.02),(0,len(a)-int(1.65*SR)));a=drive(a,3);put(a,bp(noise(.3),4000,11000)*np.exp(-T(.3)*12),0,.6);return room(a,1.1,.35,600,7000)
def npatch():# every prize at once, and a dog that is not a dog
    a=M(1.6);t=T(1.5);put(a,np.sign(np.sin(2*np.pi*np.cumsum(np.where((t*13).astype(int)%2,1568,2093))/SR))*env(1.5,.002,.1),0,.28)
    for i,x in enumerate((0,.27,.5,.7,.87,1.02,1.15)):put(a,drive(voice(line(.17,(0,210),(.3,390),(1,140)),[(600,200,1),(1300,300,1),(2500,500,.7)],.5,75,1.3,.08,.5)*env(.17,.004,.05),6),x,1.1)
    for i in range(50):put(a,modal([4200,6300],[.05,.03],.1,.05),R.uniform(0,1.5),.25)
    return room(a,.4,.15)
def ndiver():# a lung fills, and the glass gives way
    a=M(1.8);d=.55;x=bp(noise(d),500,3500)*line(d,(0,.35),(.1,.8),(1,1.3))*(.5+.5*np.sign(np.sin(2*np.pi*23*T(d))));put(a,drive(x,3),0,1);put(a,boom(1.2,240,24,2.6),.55,1.9);put(a,crack(.5,2500,12000,9),.55,1.1)
    for i in range(40):put(a,modal(R.uniform(3000,9000,3),R.uniform(.01,.06,3),.15),.55+R.exponential(.18),.35)
    put(a,lp(noise(1.1),500)*np.exp(-T(1.1)*3),.56,1.6);put(a,crack(.1,300,5000,30),0,1.2);return room(a,1.3,.35,60,1500)
def nspindle():# a thousand legs, and one of them is a voice
    d=1.5;a=M(d);n=int(1.4*SR)
    for i in range(9):f=R.uniform(165,260)*(1+.05*slow(n,20));put(a,bp(saw(f),700,8000)*(.5+.5*np.abs(slow(n,11))),0,.28)
    put(a,drive(voice(line(1.3,(0,2400),(.1,3100),(.8,2700),(1,3600)),[(3000,700,1),(5200,900,.8)],.8,205,.5,.05)*env(1.3,.003,.1),4),.03,.55)
    at=0
    while at<1.4:put(a,crack(.012,2500,13000,300),at,1.2);at+=R.exponential(.011)
    return room(a,.25,.1,2000,9000)
def nmorrow():# a child screams on a tape that is being stopped
    d=1.8;a=M(d);f=line(1.7,(0,900),(.12,1150),(.38,1080),(.7,420),(1,55));s=f/1100
    n=len(f);v=sum(voice(f,[(x*q,x*.22*q,g)],.15,55,.15,.02) *np.interp(s,[q*.55,q,q*1.6],[0,1,0]) for q in(1,.62,.36,.18,.08) for x,g in((1000,1),(1700,.9),(3300,.8)));put(a,drive(v*env(1.7,.004,.1),4))
    for i,(x,m) in enumerate(((0,1319),(.14,1568),(.28,1319),(.46,1047),(.72,784),(1.1,392))):put(a,modal([m,m*2.76,m*5.4],[.35,.2,.1],.5),x,.45)
    return room(a,.7,.2,200,5000)
def nknell():# a cradle with something in it that cries like a saw
    a=M(1.7)
    for i,(x,d,f) in enumerate(((0,.48,520),(.52,.42,560),(.97,.66,640))):
        g=line(d,(0,f*.7),(.2,f),(.7,f*1.05),(1,f*.6));w=line(d,(0,0),(.35,1),(1,.1));v=voice(g,[(1150,250,1),(2900,400,1)],.4,88,.25,.03,.45)*w+voice(g,[(480,150,1),(2200,400,.6)],.4,88,.2,.03,.45)*(1-w);put(a,drive(v*env(d,.004,.08),5),x,1);put(a,crack(.07,200,1800,50)+modal([240,410],[.06,.04],.07),x,1.3)
    return room(a,.5,.2,300,5000)
def nsilas():# the anchor is let go
    a=M(2.0);at=0;i=0
    while at<.72:f=300+55*i;put(a,modal([f,f*2.4,f*4.1],[.06,.05,.03],.14)+crack(.03,800,6000,120)[:1323].sum()*0,at,.9);at+=.075*.9**i+.008;i+=1
    put(a,boom(1.2,170,22,2.4),.74,2.1);put(a,modal([73,119,187,301,466],[1.2,.9,.7,.5,.3],1.2),.74,1);put(a,crack(.3,200,4000,12),.74,1.4);put(a,drive(voice(line(1.1,(0,70),(.3,105),(1,50)),[(380,160,1),(760,220,.9),(1500,400,.5)],.75,19,1.4,.08,.6)*env(1.1,.01,.3),6),.78,.8);put(a,crack(.08,500,6000,40),0,1.5);return room(a,1.5,.35,60,2500)
def nelizabeth():# she falls from the top note to the bottom of the sea
    d=1.9;a=M(d);t=T(1.8);base=1900*np.exp(-t*1.15)
    for k,g in((1,1),(.749,.8),(.5,.7)):put(a,voice(base*k*(1+.02*np.sin(2*np.pi*5*t)),[(900,300,.9),(1500,350,1),(2800,500,.9)],.18,33,.2,.012),0,.6*g)
    a=drive(a,2.8)
    for i in range(16):q=.14;put(a,bp(noise(q),2500+R.uniform(0,3000),9000)*env(q,.02,.06),i*.11,.28)
    return room(a,2.0,.55,300,5000)
def hush():# he never made a sound. This is every sound he ever took, in one second, cut off
    d=1.25;a=M(d)
    for f in(27.5,29.1,32.7,36.7,41.2,49,55.1,61.7,73.4,92.5):put(a,modal([f*h*(1+.0006*h*h) for h in range(1,12)],[1.1/h**.6 for h in range(1,12)],1.2),0,.26)
    put(a,crack(.09,1500,14000,55),0,2.6)
    for i in range(14):f=R.uniform(180,980);g=line(1.15,(0,f*.8),(1,f*1.5));put(a,voice(g,A_,.1,R.uniform(30,80),.2,.02)[::-1]*line(1.15,(0,.25),(1,1)),.05,.2)
    for i in range(160):put(a,crack(.02,700,5000,180),R.uniform(.02,1.1),.30)
    a=drive(a,2.4);a[int(1.2*SR):]=0;r=M(1.1);put(r,np.sin(2*np.pi*6900*T(.9))*np.exp(-T(.9)*3)*.10,.05);return np.concatenate([a[:int(1.2*SR)],r])
def static():# a television screaming at itself
    d=1.5;a=M(d);n=int(1.4*SR);t=T(1.4);gate=(R.random(int(1.4*38)+2)>.28).astype(float)[(t*38).astype(int)];put(a,hp(noise(1.4),1800)*gate,0,.42);put(a,np.sign(np.sin(2*np.pi*1000*t))*(1-gate*.6)*env(1.4,.002,.02),0,.35);f=line(1.4,(0,500),(.3,1900),(.6,800),(1,2700));v=voice(f,A_,.2,60,.1,.02)*np.sin(2*np.pi*623*t);v=np.round(v/np.abs(v).max()*7)/7;put(a,v[(np.arange(n)//7)*7],0,.8);put(a,np.sign(np.sin(2*np.pi*50*t))*.4*env(1.4,.002,.02));return drive(a,2)
def coat():# cloth torn from top to bottom, and the breath of something hollow
    a=M(1.8);q=T(.75);tear=bp(noise(.75),900,8500)*(np.sin(2*np.pi*np.cumsum(line(.75,(0,60),(1,210)))/SR)>.2)*env(.75,.002,.1);put(a,tear,0,1.3);put(a,crack(.08,300,4000,45),0,1.6);d=1.5;g=line(d,(0,95),(.35,130),(.6,310),(1,470));v=voice(g,[(420,110,1),(740,130,1),(2500,300,.35)],.25,31,2.4,.03,.2);put(a,drive(v*line(d,(0,.5),(.35,.8),(.9,1),(1,0)),3.5),.10,1.1);return room(a,2.1,.6,150,2200)
def lodger():# bones first. Then the throat
    a=M(1.8)
    for i in range(22):x=i*.034+R.uniform(0,.012);put(a,crack(.035,700,7500,130)+modal([R.uniform(700,1700),R.uniform(1800,3600)],[.012,.008],.035),x,R.uniform(.9,1.8))
    n=int(1.7*SR);f=line(1.7,(0,24),(.35,38),(.55,70),(.72,520),(1,640));v=voice(f,[(620,160,1),(1500,300,.9),(2700,500,.9),(4100,700,.5)],.2,45,.7,.10,.35,.2);put(a,drive(v*line(1.7,(0,.9),(.5,.8),(.7,1),(.95,1),(1,0)),6),0,1);return room(a,.45,.2,300,5000)
def neigh():# he does not wait for you to open
    a=M(1.9)
    for x,g in((0,1.3),(.24,1.5),(.5,2.2)):put(a,crack(.16,120,1700,26),x,g*1.2);put(a,boom(.35,190,58,10),x,g*.9);put(a,modal([132,205,318],[.1,.08,.05],.3),x,g*.5)
    put(a,crack(.3,1200,9000,14),.5,1);f0=330
    for i in range(8):d=.09+.004*i;f=f0*(1+.10*i);put(a,drive(voice(line(d,(0,f*1.3),(1,f*.85)),[(760,160,1),(1200,200,1),(2500,350,.8)],.3,64,.9,.04,.3)*env(d,.006,.03),4),.56+i*.125,.95)
    put(a,drive(voice(line(.35,(0,620),(1,900)),A_,.35,70,.5,.04,.3)*env(.35,.01,.12),5),1.5,1);return room(a,.6,.25,150,4000)
ALL=dict(brass=brass,pearl=pearl,patch=patch,diver=diver,spindle=spindle,morrow=morrow,knell=knell,silas=silas,elizabeth=elizabeth,xbrass=xbrass,nbrass=nbrass,npearl=npearl,npatch=npatch,ndiver=ndiver,nspindle=nspindle,nmorrow=nmorrow,nknell=nknell,nsilas=nsilas,nelizabeth=nelizabeth,hush=hush,static=static,coat=coat,lodger=lodger,neigh=neigh)
def master(x):
    """as loud as it can be without breaking: short peaks are bent, the body is lifted"""
    x=hp(x,32);x=x/np.abs(x).max();w=int(.03*SR);e=np.sqrt(np.convolve(x*x,np.ones(w)/w,'same'))+.02;x=x*(.34/np.maximum(e,.06))**.55;
    for k in(1.6,2.1,2.8,3.6,4.8,6.5,9,12):
        y=np.tanh(x*k);y/=np.abs(y).max()
        if 20*np.log10(np.sqrt(np.mean(y[:SR]**2)))>-6.4:break
    x=y;m=int(.06*SR);x[-m:]*=np.linspace(1,0,m);return x*.97
if __name__=='__main__':
    F={}
    for n,f in ALL.items():
        if sys.argv[1:] and n not in sys.argv[1:]:continue
        R=np.random.default_rng(sum(map(ord,n)));x=master(f())[:int(2.6*SR)];d=int(.0011*SR);y=hp(lp(np.roll(x,d),7000),300)*.22;st=np.stack([x-y*.5,x*.97+y*.5],1);st=st/np.abs(st).max()*.97
        wavfile.write(O+n+'.wav',SR,(st*32767).astype(np.int16));subprocess.run(['ffmpeg','-v','error','-y','-i',O+n+'.wav','-c:a','libmp3lame','-b:a','112k',O+n+'.mp3'],check=True)
        S=np.abs(np.fft.rfft(x[:SR],n=SR))**2;fq=np.arange(len(S));B=[S[a:b].sum() for a,b in zip(np.geomspace(40,14000,25)[:-1].astype(int),np.geomspace(40,14000,25)[1:].astype(int))];en=[np.sqrt(np.mean(x[int(k*.1*SR):int((k+1)*.1*SR)]**2)) for k in range(12)];F[n]=(np.log10(np.array(B)/sum(B)+1e-4),np.array(en))
        print(f'{n:11s} {len(x)/SR:.2f}s  first 50 ms {20*np.log10(np.sqrt(np.mean(x[:int(.05*SR)]**2))):6.1f} dB  body {20*np.log10(np.sqrt(np.mean(x[:SR]**2))):6.1f} dB  centre {int((S*fq).sum()/S.sum()):5d} Hz')
    K=list(F);D=sorted((float(np.corrcoef(F[a][0],F[b][0])[0,1]),float(np.corrcoef(F[a][1],F[b][1])[0,1]),a,b) for i,a in enumerate(K) for b in K[i+1:]);print('closest by colour:',[(a,b,round(c,2),round(e,2)) for c,e,a,b in D[-8:]])
