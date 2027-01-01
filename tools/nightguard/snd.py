import numpy as np,wave
SR=44100;D=25.2;N=int(SR*D);L=np.zeros(N);Rr=np.zeros(N);send=np.zeros((2,N));rg=np.random.default_rng(4)
def env(n,a,r):t=np.arange(n)/SR;return np.minimum(1,t/a)*np.exp(-t/r)
def bp(x,lo,hi):
    F=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(F*(1/(1+(lo/np.maximum(f,1))**4))*(1/(1+(f/hi)**4)),len(x))
def add(x,t,g=1,pan=0,rev=.3):
    i=int(t*SR);x=x[:max(0,N-i)];l=g*np.sqrt((1-pan)/2)*1.414;r=g*np.sqrt((1+pan)/2)*1.414
    L[i:i+len(x)]+=x*l;Rr[i:i+len(x)]+=x*r;send[0,i:i+len(x)]+=x*l*rev;send[1,i:i+len(x)]+=x*r*rev
def nz(d):return rg.standard_normal(int(SR*d))
def sin(f0,f1,d):n=int(SR*d);f=np.geomspace(f0,f1,n);return np.sin(2*np.pi*np.cumsum(f)/SR)
def fade(x,i,o):n=len(x);e=np.ones(n);a=int(i*SR);b=int(o*SR);e[:a]=np.linspace(0,1,a);e[-b:]*=np.linspace(1,0,b);return x*e
# the sea and the rain
sea=bp(nz(20),60,420);sea/=sea.std();t=np.arange(len(sea))/SR;add(fade(sea*(.6+.4*np.sin(t*.8)),1,.4),0,.05,0,.1)
rain=bp(nz(3.2),1800,9000);rain/=rain.std();add(fade(rain,.3,.6),0,.035,0,.1)
th=bp(nz(2.6),25,140);th/=abs(th).max();add(fade(th*env(len(th),.05,.9),.01,.3),2.02,.9,.2,.5)
# a low drone that climbs
for f,g in((41.2,.16),(61.7,.07),(82.9,.05)):
    d=17.6;n=int(SR*d);tt=np.arange(n)/SR;add(fade(np.sin(2*np.pi*(f*tt+1.1*tt**2/17.6))*(.55+.45*tt/d)*(1+.25*np.sin(tt*3.1)),2,.15),2.6,g,0,.2)
# waltz on a broken music box, the pavilion's own tune
nt=dict(A=440,C=523.25,E=659.26,F=698.46,G=783.99,B=493.88,Gs=415.3,D=587.33)
for i,k in enumerate("A E C B E Gs A E C D F A".split()):
    f=nt[k]*(1-.004*i)*(1+.006*np.sin(i));n=int(SR*1.3);tt=np.arange(n)/SR;x=(np.sin(2*np.pi*f*tt)+.35*np.sin(2*np.pi*2.76*f*tt)*np.exp(-tt*9))*env(n,.002,.38);add(x,.45+i*.4,.075,.3*np.sin(i*1.7),.9)
# camera cuts, on the beat
for c in(5.5,6.4,7.3,8.2,9.1,10.0,11.7):
    x=bp(nz(.16),900,7000);x/=abs(x).max();add(x*env(len(x),.002,.05),c,.5,0,.15);b=sin(95,38,.55)*env(int(SR*.55),.003,.17);add(b,c,.75,0,.3);add(sin(1500,1420,.05)*env(int(SR*.05),.001,.02),c+.03,.12)
x=bp(nz(.26),600,8000);x/=abs(x).max();add(x,10.68,.4)
for c in(10.75,11.2):add(sin(70,40,.3)*env(int(SR*.3),.003,.1),c,.5)
# metal dragging, left
for i in range(4):
    x=bp(nz(.42),240,900)*(1+.7*np.sign(np.sin(2*np.pi*(31+i*3)*np.arange(int(SR*.42))/SR)));x/=abs(x).max();add(fade(x,.05,.2),12.62+i*.36,.5,-.85,.45)
hum=bp(np.sign(np.sin(2*np.pi*100*np.arange(int(SR*1.1))/SR)),80,900);add(fade(hum/abs(hum).max(),.01,.05),13.85,.09,-.5);add(sin(1300,1200,.04)*env(int(SR*.04),.001,.01),13.85,.3,-.5)
st=sin(110,104,1.1)+sin(116.5,110,1.1)+.6*sin(233,220,1.1);add(fade(np.tanh(st*1.5),.01,.5),13.87,.2,0,.5)
x=bp(nz(.24),300,3000);x/=abs(x).max();add(x,15.0,.35,-.6)
def slam(t,p):
    a=sin(85,30,1.1)*env(int(SR*1.1),.002,.3);add(a,t,1.15,p*.4,.5);x=bp(nz(.9),200,2600);x/=abs(x).max();add(x*env(len(x),.001,.12),t,.9,p,.8)
slam(15.22,-.5);add(sin(64,32,.6)*env(int(SR*.6),.002,.14),15.75,.7,-.6,.6)
# three coins behind you
for i in range(3):
    for f,g in((3120-i*210,.5),(5070-i*300,.25),(7400,.12)):n=int(SR*.8);add(np.sin(2*np.pi*f*np.arange(n)/SR)*env(n,.001,.13),16.35+i*.17,g*.42,0,.8)
x=bp(nz(.6),1700,5000);x/=abs(x).max();add(fade(x,.1,.3),16.95,.2,0,.6)
# power dies
add(fade(np.tanh(3*sin(210,24,1.7)),.01,.6),18.33,.36,0,.3)
for i in range(3):add(np.sign(sin(70,64,.07))*env(int(SR*.07),.001,.03),18.13+i*.08,.3)
# heart, then a breath, then nothing
for i,c in enumerate((18.95,19.5,20.0,20.42)):
    for o,g in((0,.9),(.14,.6)):add(sin(62,40,.2)*env(int(SR*.2),.004,.06),c+o,g*.9,0,.1)
x=bp(nz(.5),250,1100);x/=abs(x).max();add(fade(x,.35,.12),20.36,.22,-.2,.1)
# the breach
n=int(SR*1.05);tt=np.arange(n)/SR;sc=np.zeros(n)
for f in(311,466,623,938,1250):sc+=np.sin(2*np.pi*np.cumsum(f*(1+.35*tt+.05*np.sin(2*np.pi*(23+f*.01)*tt)))/SR)
g1=bp(rg.standard_normal(n),300,5200);g1/=g1.std();ro=np.tanh(2.2*np.sin(2*np.pi*np.cumsum(105+60*tt+22*np.sin(2*np.pi*37*tt))/SR));x=np.tanh(sc*.55+g1*.75+ro*1.4);e=np.minimum(1,tt/.004);e[-500:]*=np.linspace(1,0,500);add(x*e,20.9,.8,0,.12);add(sin(70,28,1)*env(int(SR*1),.002,.4),20.9,1,0,0)
# title
x=bp(nz(.2),600,9000);x/=abs(x).max();add(x,21.97,.4);slam(22.17,0)
for f,g in((55,.2),(82.4,.12),(110,.08),(164.8,.05)):n=int(SR*2.9);add(fade(np.sin(2*np.pi*f*np.arange(n)/SR),.02,1.6),22.17,g,0,.3)
for i,k in enumerate("A E C".split()):
    f=nt[k]*.985;n=int(SR*1.6);tt=np.arange(n)/SR;add((np.sin(2*np.pi*f*tt)+.35*np.sin(2*np.pi*2.76*f*tt)*np.exp(-tt*9))*env(n,.002,.5),22.95+i*.46,.1,.2*(i-1),.9)
m=int(SR*1.9);out=[]
for ch,d in((0,L),(1,Rr)):
    ir=rg.standard_normal(m)*np.exp(-np.arange(m)/SR/.42);ir=bp(ir,120,5200);ir/=np.sqrt((ir**2).sum());k=1<<int(np.ceil(np.log2(N+m)));w=np.fft.irfft(np.fft.rfft(send[ch],k)*np.fft.rfft(ir,k),k)[:N];a,b=int(20.86*SR),int(20.9*SR);w[a:b]*=.2;out.append(d+w*.55)
o=np.stack(out,1);a,b=int(21.95*SR),int(21.97*SR);o[a:b]*=.05;o=np.tanh(o*1.05)*.93;o[-int(.25*SR):]*=np.linspace(1,0,int(.25*SR))[:,None]
w=wave.open('a.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((o*32767).astype('<i2').tobytes())
print('peak',abs(o).max(),'rms by 2s',[round(float(np.sqrt((o[int(i*SR*2):int((i+1)*SR*2)]**2).mean())),3) for i in range(12)])
