import numpy as np
from scipy.signal import butter,sosfilt,lfilter,fftconvolve
from scipy.io import wavfile
SR=44100;B=SR//2;N=55*SR+SR;rng=np.random.default_rng(7)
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
    x=x.copy();n=int(a*SR);m=int(r*SR);x[:n]*=np.linspace(0,1,n);x[-m:]*=np.linspace(1,0,m);return x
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
    put('fx',fade(o*e,.01,.02),0,g,0,.3,sec=b/2-(d if up else 0))
IMP=fade(sweep(120,34,1.1,9)*np.exp(-T(1.1)*3.6)+.35*filt(nz(1.1),1400,'low')*np.exp(-T(1.1)*9),.0005,.1)
def hit(b,g=.7,w=.35):put('fx',IMP,b,g,0,w)
def bloop(b,f0,f1,d=.12,g=.4,pan=0):t=T(d);put('fx',fade(np.sin(2*np.pi*np.cumsum(np.linspace(f0,f1,len(t)))/SR)*np.exp(-t*12),.002),b,g,pan,.15)
def bell(b,m,g=.3,d=1.3):t=T(d);put('mu',fade((np.sin(2*np.pi*hz(m)*t)+.4*np.sin(2*np.pi*hz(m)*2.76*t)*np.exp(-t*8)+.2*np.sin(2*np.pi*hz(m)*5.4*t)*np.exp(-t*16))*np.exp(-t*3.2),.001,.05),b,g,0,.5)
def pizz(b,m,g=.45):put('mu',ks(m,.35,.35,.97),b,g,0,.35)
def talk(b,ps,step=.085,f=1,g=.3):
    for i,p in enumerate(ps):
        if p is None:continue
        d=step*.95;t=T(d);y=sum(np.sin(2*np.pi*p*f*k*t*(1+.02*np.sin(40*t)))/k*a for k,a in((1,1),(2,.8),(3,.9 if i%2 else .3),(4,.5),(5,.2 if i%2 else .6)))
        put('fx',fade(y*np.sin(np.pi*t/d)**.6,.004,.01),0,g*.45,.0,.15,sec=b/2+i*step)
def riser(b0,b1,g=.3):
    d=(b1-b0)/2;t=T(d);x=nz(d);q=t/d;y=filt(x,2500,'high')*q**2.4+.5*saw(38,d)*0
    y+=.35*np.sin(2*np.pi*np.cumsum(180*2**(q*3))/SR)*q**2;put('fx',fade(y,.01,.01),b0,g,0,.3)
# --- cold open: Bridal Chorus (Wagner, 1850) on little bells
for b,m,g in((.3,65,.3),(1.3,70,.3),(2.05,70,.24),(2.3,70,.34),(3.55,65,.26),):bell(b,m,g)
for m in(46,53,58,62):t=T(2.3);put('mu',fade((np.sin(2*np.pi*hz(m)*t)+.5*np.sin(4*np.pi*hz(m)*t)+.25*np.sin(6*np.pi*hz(m)*t)),.25,.03),.2,.05,0,.5)
talk(.7,[190,205,None,200,220,210,195,None,185,205,180,None,None,None,210,230,None,170,150],.082,1,.26)
# scratch
d=.3;t=T(d);put('fx',fade(filt(nz(d),[700,3800],'band')*(.5+.5*np.sin(2*np.pi*np.cumsum(4+34*np.abs(np.sin(2*np.pi*4*t)))/SR))+.5*np.sin(2*np.pi*np.cumsum(300+1200*np.abs(np.sin(2*np.pi*4.2*t)))/SR)*.6,.002),4.92,.55)
for i,m in enumerate((38,45,39,45)):pizz(5.75+i*.5,m,.4)
talk(6.15,[330,350,None,420,None,380,330,None,300,None,440,470],.075,1,.34)
riser(6.6,8,.22)
# --- logo
def logohit(b,end=False):
    hit(b,.95,.5);brass(b,(50,57,62,66),.7,.34)
    for i in range(5):bloop(b+(.0,.12,.24,.40,.56)[i],260*1.19**i,420*1.19**i,.13,.42,-.6+.3*i)
logohit(8);put('dr',OH,8,.5,0,.6)
for i,b in enumerate((9.4,10.3)):bloop(b,520-i*60,700+i*120,.16,.16,(-.5,.5)[i])
for b in(11.0,11.12):put('dr',KA,b,.35)
for i,b in enumerate(np.arange(10,12,.25)):put('dr',(DUM,TEK,KA,TEK,DUM,DUM,TEK,TEK)[i],b,.35+.05*i,0,.15)
whoosh(12,.4,.5)
# --- groove. D hijaz
MQ=[(0,DUM,.9),(.5,TEK,.6),(.75,KA,.22),(1.25,KA,.2),(1.5,TEK,.6),(2,DUM,.85),(2.5,KA,.2),(2.75,KA,.22),(3,TEK,.7),(3.5,KA,.25),(3.75,KA,.25)]
HA=[[(0,74,.5),(.5,75,.25),(.75,78,.25),(1,79,.5),(1.5,78,.25),(1.75,75,.25),(2,74,.5),(2.5,72,.25),(2.75,74,.25),(3,75,.5),(3.5,74,.5)],
    [(0,78,.25),(.25,78,.25),(.5,79,.25),(.75,81,.5),(1.25,79,.25),(1.5,78,.5),(2,75,.25),(2.25,78,.25),(2.5,75,.25),(2.75,74,.25),(3,74,.75)],
    [(0,75,.5),(.5,79,.25),(.75,82,.25),(1,81,.5),(1.5,79,.25),(1.75,78,.25),(2,79,.5),(2.5,78,.25),(2.75,75,.25),(3,72,.5),(3.5,75,.5)],
    [(0,74,.25),(.25,74,.25),(.75,81,.25),(1,79,.25),(1.25,78,.25),(1.5,75,.5),(2,74,1)]]
HB=[[(0,62,.25),(.75,62,.25),(1.5,66,.25),(1.75,67,.25),(2,69,.5),(3,67,.25),(3.5,66,.25)],
    [(0,63,.25),(.75,63,.25),(1.5,67,.25),(1.75,66,.25),(2,62,.5),(3,60,.25),(3.5,62,.25)]]
RT=[38,38,39,38,43,38,39,38]
CH={38:(62,66,69),39:(63,67,70),43:(62,67,70)}
def bar(b,n,mel='A',tr=0,full=True,length=4):
    r=RT[n%8]+tr
    for o in range(length):
        put('dr',KICK,b+o,.85)
        if o%2:put('dr',CL,b+o,.55,0,.12)
        put('dr',OH,b+o+.5,.2,.2);[put('dr',HH,b+o+q,.16,-.2) for q in(.25,.75)]
    for o,x,g in MQ:
        if o<length:put('dr',x,b+o,g*.55,.15 if x is not DUM else 0,.12)
    for o,m,d in((0,0,.3),(.75,0,.16),(1.5,12,.2),(2,0,.3),(2.75,0,.16),(3.25,7,.2),(3.5,12,.2)):
        if o<length:bass(b+o,r-12+m if m else r,d,.42) if m else bass(b+o,r,d,.5)
    for o in(.5,1.5,2.5,3.5):
        if o<length:brass(b+o,[c+tr for c in CH[RT[n%8]]],.13,.09)
    if mel=='A':
        for o,m,d in HA[n%4]:
            if o<length:oud(b+o,m+tr,d*.5+.08,.42)
    elif mel=='B':
        for o,m,d in HB[n%2]:
            if o<length:oud(b+o,m+tr,d*.5+.1,.5);oud(b+o,m+12+tr,d*.5,.22)
for n,b in enumerate(range(12,40,4)):bar(b,n,'A')
for n,b in enumerate(range(40,60,4)):bar(b,n,'B' if n<4 else 'A')
# the floor: clock and heart
for i in range(4):
    put('dr',KICK,60+i,.8);bass(60+i,38,.3,.5)
    for q in range(4):put('dr',HH,60+i+q/4,.12+.03*i)
    t=T(.03);put('fx',fade(np.sin(2*np.pi*(2100 if i%2 else 1700)*t)*np.exp(-t*140),.0005),60+i,.5,0,.2)
riser(60,64,.2)
LOG=[18,22,26,30,34,38,42,46,50,54,58,62]
for b in LOG:
    whoosh(b,.3,.32);hit(b,.6,.25);r=RT[((b-12)//4)%8] if b<40 else 38;brass(b,(50,57,62,66,69),.45,.2)
CUTS=[13,14,15,16,17,21,25,28,28.5,29,33,36.5,37,37.5,41,45,49,53,57,61]
for b in CUTS:whoosh(b,.14,.14)
# little jokes
for i in range(3):bloop(20+i*.0,900,300,.3,.0)
t=T(.5);put('fx',fade(np.sin(2*np.pi*np.cumsum(900*np.exp(-t*4)+120)/SR),.005,.05),25,.22,0,.3) # falling
t=T(.45);put('fx',fade(np.sign(np.sin(2*np.pi*98*t))*.5+np.sign(np.sin(2*np.pi*101*t))*.5,.004,.03),44.4,.16) # buzzer
t=T(.5);put('fx',fade(np.sin(2*np.pi*(700+90*np.sin(2*np.pi*9*t))*t*0+2*np.pi*np.cumsum(620+260*np.sin(2*np.pi*7*t))/SR)*np.exp(-t*3),.01,.05),48.1,.13,0,.4) # hypno
for i,m in enumerate((74,78,81,86)):bell(52+i*.12,m,.12,.5)
for i in range(6):bloop(56+i*.16,560-40*(i%2),380,.09,.2,(-.5,.5)[i%2])
for i,m in enumerate((81,85,88,93)):bell(29.1+i*.12,m,.12,.5)
# --- dark
hit(64,1.1,.9)
t=T(9.0);dr=(filt(saw(26,9.0),240,'low')*.9+np.sin(2*np.pi*hz(26)*t)*.5+.35*np.sin(2*np.pi*hz(39)*t)*(.5+.5*np.sin(2*np.pi*.4*t)))*np.minimum(1,t/1.2);put('mu',fade(dr,.05,.03),64.3,.3,0,.3)
for b in range(66,80,2):put('fx',DUM,b,.75,0,.5);put('fx',DUM,b+.36,.45,0,.5)
for b in np.arange(66,80,1):
    t=T(.03);put('fx',fade(np.sin(2*np.pi*(1500 if b%2 else 1900)*t)*np.exp(-t*150),.0005),b,.22,.4*(-1)**int(b),.7)
for b,ms in((70,(62,63,69)),(76,(61,62,68))):
    hit(b,.6,.8);t=T(1.3)
    for i,m in enumerate(ms):put('mu',fade(filt(saw(m,1.3),1700,'low')*np.exp(-t*2.2),.01,.2),b,.2,(-.6,0,.6)[i],.8)
bell(68,86,.12);bell(74,87,.12);bell(74.5,81,.1)
riser(78,80,.12)
d=.72;t=T(d);sc=sum(np.sin(2*np.pi*np.cumsum(f*(1+.3*t/d)+30*np.sin(2*np.pi*23*t))/SR) for f in(710,752,1065,1127))*.25+.5*filt(nz(d),[1200,5000],'band');put('fx',fade(sc*np.minimum(1,t/.04),.01,.01),80,.3,0,.5);hit(80,.7,.5)
t=T(.24);put('fx',fade(filt(nz(.24),1500,'high')*np.exp(-t*6),.001,.05),81.5,.2)
t=T(1.0);put('fx',fade(filt(nz(1.0),[500,4500],'band')*.25+np.sin(2*np.pi*50*t)*.5,.02,.1),82,.22);hit(82,.5,.8)
# --- wedding: sneaking, then running
for i,m in enumerate((50,57,51,57,50,54,51,48)):pizz(84+i*.25,m,.42)
talk(84.55,[310,300,None,330,None,280,None,360,420,390],.08,1,.3)
bar(86,0,None,0,length=2);[oud(86+i*.5,m,.15,.45) for i,m in enumerate((62,63,66,67))]
bar(88,2,'A',length=2);riser(88,90,.12);whoosh(90,.3,.32);hit(90,.7,.3);brass(90,(50,57,62,66,69),.5,.22);bar(90,1,'A',length=2)
hit(92,.9,.6);brass(92,(50,57,62,66),.6,.26);[put('dr',(DUM,TEK,KA,TEK,DUM,TEK,TEK,TEK)[i],92+i*.25,.5,0,.15) for i in range(8)];whoosh(94,.35,.35)
# --- finale, two steps up
bar(94,0,'A',2);bell(94,88,.14);bell(95.33,90,.14);bell(96.66,93,.14)
bar(98,1,'A',2)
for i in range(32):
    if i<32:put('dr',CL,98+i*.125,.08+.012*i,0,.1)
for i in range(8):whoosh(98.5+i*.5,.1,.13);brass(98+i*.5,(52+i,59+i,64+i),.2,.1+.01*i)
riser(98,102,.3)
logohit(102);brass(102,(40,52,59,64,68,76),1.4,.26);put('dr',KICK,102,.9);put('dr',OH,102,.6,0,.8);bass(102,40,1.2,.5)
for i,m in enumerate((76,77,80,81,83,81,80,77,76)):oud(103.5+i*.25,m,.12 if i<8 else .9,.5)
for b,x in((103.5,DUM),(104,TEK),(104.5,DUM),(105,TEK),(105.25,TEK),(105.5,DUM)):put('dr',x,b,.55,0,.15)
brass(105.5,(52,59,64,68),.3,.2);[put('dr',KA,b,.4) for b in(107,107.44)]
# --- mix
kt=np.ones(N);
for b in[*range(12,64),*range(86,92),*range(94,102)]:
    i=int(b*B);n=int(.16*SR);kt[i:i+n]=np.minimum(kt[i:i+n],.55+.45*np.linspace(0,1,n))
ir=rng.standard_normal((int(1.5*SR),2))*np.exp(-np.arange(int(1.5*SR))/SR*4.2)[:,None];ir=np.stack([filt(ir[:,c],[250,6000],'band') for c in(0,1)],1);ir/=np.sqrt((ir**2).sum(0))
wet=np.stack([fftconvolve(bus['wet'][:,c],ir[:,c])[:N] for c in(0,1)],1)
for k in bus:print(k,round(float(np.sqrt((bus[k]**2).mean())),3))
m=bus['dr']*.85+bus['mu']*kt[:,None]*.95+bus['fx']*.8+wet*.45
m=np.tanh(m*.75)/.95;m=m[:55*SR];m[-int(.35*SR):]*=np.linspace(1,0,int(.35*SR))[:,None]
for a in range(0,55,5):print(a,round(20*np.log10(np.sqrt((m[a*SR:(a+5)*SR]**2).mean())),1),end=' | ')
wavfile.write('score.wav',SR,(np.clip(m,-1,1)*32000).astype(np.int16))
