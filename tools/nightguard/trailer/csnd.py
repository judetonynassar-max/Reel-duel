# the sound of the trailer
import re,json;src=open('snd.py').read();i=src.index("# ---- the fog");from tplan import *
import json as _j;_o=_j.dumps
head=src[:i].replace("D=float(json.load(open('/home/claude/tr2/plan.json'))['dur']);P=json.load(open('/home/claude/tr2/plan.json'));","D=END;")
exec(head.split('\n',1)[1] if 0 else head)
from scipy.signal import resample_poly
t=T_=None
def Tm(d):return np.arange(int(SR*d))/SR
KT={k:v for k,v in __import__('tplan').T.items()};T=Tm
E0=lambda d,a,r:env(d,a,r)
def hit(a,g,f0=36.7,d=2.2):x=sum(np.sin(2*np.pi*f*T(d))*np.exp(-T(d)*(2+i)) for i,f in enumerate((f0,f0*1.06,f0*1.5,f0*1.59,f0*2.12,f0*3.01)));x+=.6*bp(rg.normal(0,1,int(SR*d)),60,400)*np.exp(-T(d)*9);put(np.tanh(x*.9),a,g)
def nz(a,d,lo,hi,g,dec,p=0):put(bp(rg.normal(0,1,int(SR*d)),lo,hi)*np.exp(-T(d)*dec),a,g,p)
def clunk(a,g=.6,p=0):nz(a,.12,900,6000,g,40,p);put(np.sin(2*np.pi*70*T(.5))*np.exp(-T(.5)*11),a,g,p);put(sum(np.sin(2*np.pi*f*T(.7))*np.exp(-T(.7)*9) for f in(412,633,1017))*.2,a,g,p)
def riser(a,d,g,lo=180,hi=900,k=7):
    for i in range(k):x=string(lo*(1+i*.31),hi*(1+i*.29),d,0,.5)*env(d,d*.97,.02)**2.2;put(x,a,g/np.sqrt(k),rg.uniform(-.8,.8))
def cluster(a,d,lo,hi,k,trem,g,up=1.):
    for i in range(k):f=lo*(hi/lo)**((i+rg.random()*.8)/k);x=string(f,f*up*rg.uniform(.94,1.07),d,trem and trem*rg.uniform(.85,1.2),.5)*env(d,.012,.05);put(x,a,g/np.sqrt(k),rg.uniform(-.9,.9))
K=KT
# the building hums until the lights go out
d=K['cut']-1.2;hm=sum(np.sin(2*np.pi*f*T(d)+.3*np.sin(2*np.pi*.2*T(d)+f))*g for f,g in((50,.5),(100,.22),(150,.1),(37,.4)))+bp(rg.normal(0,1,int(SR*d)),100,600)*.35;put(hm*env(d,1.5,.05),1.2,.11)
for f in(41,43.5,61.7):x=string(f,f*.97,K['cut']-K['lobby'],0,.1)*env(K['cut']-K['lobby'],6,.05);put(x,K['lobby'],.10,rg.uniform(-.6,.6))
# telephone, then somebody picks it up
for a in(1.35,2.0):
    for i in range(9):put((np.sin(2*np.pi*1180*T(.05))+np.sin(2*np.pi*1480*T(.05)))*np.exp(-T(.05)*30),a+i*.045,.16,.25)
clunk(2.55,.22,.2)
hit(K['lobby'],.45);hit(K['stage'],.5,32)
def musicbox(a,g,notes,st=.34,det=1.):
    for i,f in enumerate(notes):
        if f:x=sum(np.sin(2*np.pi*f*det*h*T(1.2))*np.exp(-T(1.2)*(4+2*h))/h for h in(1,2.76,5.4));put(x,a+i*st,g,rg.uniform(-.3,.3))
musicbox(K['stage']+.2,.10,[659,0,784,0,740,0,622,0,587,0,554,0],.33)
# the lamp fails
for a in(.05,.16,.3):nz(K['dark']-.45+a,.06,2000,9000,.3,50)
clunk(K['dark'],.7);hit(K['miss'],.75,34);riser(K['miss']+.2,K['hallB']-K['miss']-.35,.30,120,420,5)
for j in range(3):x=np.sin(2*np.pi*46*T(.4))*np.exp(-T(.4)*12)+.4*bp(rg.normal(0,1,int(SR*.4)),80,700)*np.exp(-T(.4)*16);put(x,K['hallA']+.08+j*.44,.55+.2*j)
cluster(K['hallB'],.9,420,2400,10,14,.75,1.2);hit(K['hallB'],1.0)
for k_ in('ride','tank','gate','belt','shop'):hit(K[k_],.6,rg.choice([34,38,41]));nz(K[k_],.25,1200,8000,.22,16,rg.uniform(-.5,.5))
cluster(K['ride'],.35,700,1900,6,0,.28,.8);clunk(K['gate']+.68,1.0,.5)
musicbox(K['belt']+.1,.12,[784,740,784,988,0,740,698,0,659],.33,.94)
riser(K['belt']+1.0,K['cut']-K['belt']-1.0,.38,200,1100)
# black and white: every cut is played
c0,c1=K['cut'],K['quiet'];hit(c0,1.0)
for j,(a,b,k_) in enumerate(CUTS):
    m=(a-c0)/(c1-c0);d=b-a
    if k_[0]=='f':cluster(a,d+.05,rg.choice([300,420,520,760]),rg.choice([1500,2400,3600,4400]),9,rg.choice([0,11,14,17]),.46+.2*m,rg.choice([.75,1.,1.25,1.5]))
    elif k_[0]=='r':
        for f in(38.9,55,58.3):put(string(f,f*1.02,d,0,.2)*env(d,.01,.04),a,.3)
        nz(a,min(d,.5),300,2500,.2,5)
    else:nz(a,.09,1500,8000,.5,45);nz(a+.1,.07,1500,8000,.35,45);put(np.sin(2*np.pi*62*T(d))*env(d,.01,.05),a,.25)
    hit(a,.28+.3*m,rg.choice([34,36.7,41]))
for a in np.arange(c0,c1-.05,.245):put(np.sin(2*np.pi*(95-50*T(.12)/.12)*T(.12))*np.exp(-T(.12)*26),a,.30+.3*(a-c0)/(c1-c0))
riser(c1-5.5,5.5,.55,260,2300,9)
# ... and nothing. Then the sentence
put(np.sin(2*np.pi*38*T(2.6))*env(2.6,.02,2.4),K['quiet']+.5,.5)
for k_,g in(('fin0',.5),('l1',.95),('l2',.95),('l3',.95),('l4',1.0)):clunk(K[k_],g,{'l1':-.6,'l2':-.2,'l3':.2,'l4':.6}.get(k_,0));hit(K[k_],.35*g,30)
for f in(27.5,41,55,58):put(string(f,f*1.12,K['dead']-K['fin0'],0,.2)*env(K['dead']-K['fin0'],2.2,.02),K['fin0'],.18)
clunk(K['dead'],1.1)
# breathing that is not yours
def breath(a,g,d=.95):x=bp(rg.normal(0,1,int(SR*d)),500,2400)*np.sin(np.pi*T(d)/d)**2;put(x,a,g,rg.uniform(-.3,.3))
breath(K['eyes']+.02,.5)
# the master
q=K['black']-K['hush'];hit(K['hush'],1.3,27.5,3.2)
for f in(55,58.27,82.4,110,116.5,155.6,164.8,220,233,311,329.6):put(np.tanh(string(f,f*.985,q,0,.25)*1.6)*env(q,.02,.03)*(1+.5*np.exp(-T(q)*4)),K['hush'],.20,rg.uniform(-.8,.8))
for f in(43.6,46.2,65.4):put(np.tanh(string(f,f*.94,q,6.5,.2)*3)*env(q,.05,.03),K['hush'],.28)
cluster(K['close'],K['black']-K['close'],520,3200,10,13,.45,1.35);hit(K['close'],.9,31)
# alone again. too quiet
put(hm[:int(SR*2.6)]*env(2.6,.5,.02),K['again'],.05)
for a in(.9,1.75,2.25):
    for o,k_ in((0,1),(.2,.6)):put(np.sin(2*np.pi*(52-10*T(.25))*T(.25))*np.exp(-T(.25)*13),K['again']+a+o*(.8 if a>2 else 1),.5*k_)
breath(K['again']+1.75,.36,.8)
# him
q=.86;scr=sum(np.tanh(string(f,f*rg.uniform(1.1,1.5),q,rg.choice([19,23,31]),1.0)*3) for f in(390,620,880,1310,1870,2600,3400))/3.2
vo=np.cumsum(740*(1+.25*np.sin(2*np.pi*7*T(q))+.18*rg.normal(0,1,int(SR*q)).cumsum()/np.sqrt(SR*q)*1))/SR;scr=scr+np.tanh(4*np.sin(2*np.pi*vo)+2*np.sin(2*np.pi*vo*1.51))*.7+bp(rg.normal(0,1,int(SR*q)),900,7000)*1.6
sub=np.tanh(3*np.sin(2*np.pi*(70-30*T(q))*T(q)))*.9;pk=np.tanh((scr+sub)*1.4)*env(q,.002,.01)
SC=(int(K['scare']*SR),pk)
# title: one telephone, far away
put(string(55,54,2.8,0,.1)*env(2.8,.02,2.2),K['title'],.3);hit(K['title'],1.0)
for a in(1.5,2.1):
    for i in range(9):put((np.sin(2*np.pi*1180*T(.05))+np.sin(2*np.pi*1480*T(.05)))*np.exp(-T(.05)*30),K['title']+a+i*.05,.05,.3)
# ---- the music. One lullaby, played by a box that is running down, and the people who used to sing it
SL,SR_=L,Rr;L=np.zeros(n);Rr=np.zeros(n);_rg=rg;rg=np.random.default_rng(91)
def box_(f,a,g,p=0,wob=.004,slow=1.):
    d=2.6;t=T(d);ph=2*np.pi*np.cumsum(f*(1+wob*np.sin(2*np.pi*(.7+.3*rg.random())*t+rg.random()*6)-.006*(slow-1)*t))/SR
    x=sum(np.sin(ph*h)*np.exp(-t*(2.0+1.7*i))*k for i,(h,k) in enumerate(((1,1),(2.01,.35),(3.93,.28),(6.8,.14))));x[:200]+=rg.normal(0,1,200)*.12;put(x*np.minimum(1,t/.002),a,g,p)
def choir(fs,a,d,g,att,rel,slide=1.,open_=.3,nv=5):
    """voices that hold a vowel too long"""
    for f0 in fs:
        for v in range(nv):
            t=T(d);f=f0*rg.uniform(.992,1.008)*slide**(t/d)*(1+.009*np.sin(2*np.pi*rg.uniform(4.3,5.6)*t+rg.random()*6)*np.clip(t/1.2,0,1)+.004*np.interp(t,np.linspace(0,d,int(d*3)+3),rg.normal(0,1,int(d*3)+3)))
            ph=2*np.pi*np.cumsum(f)/SR+rg.random()*6;x=sum(np.sin(ph*h)/h**1.15 for h in range(1,16));x+=rg.normal(0,1,len(t))*.25
            y=bp(x,300,520)*1.0+bp(x,620,900+500*open_)*(.35+open_)+bp(x,2300,2900)*.16;put(y*env(d,att,rel),a,g/np.sqrt(nv*len(fs)),rg.uniform(-.9,.9))
def bowl(f,a,d,g,bend=1.):
    """wet glass, water moving inside it"""
    t=T(d);ph=2*np.pi*np.cumsum(f*bend**(t/d)*(1+.02*np.sin(2*np.pi*(.5+.6*t/d)*t)))/SR;x=sum(np.sin(ph*h+rg.random()*6)*k for h,k in((1,1),(1.47,.6),(2.09,.5),(2.56,.3),(3.9,.15)));put(x*(.7+.3*np.sin(2*np.pi*5.5*t))*env(d,d*.35,d*.5),a,g,rg.uniform(-.8,.8))
def back(f,a,d,g):
    """a piano chord, backwards, stopping exactly on the cut"""
    for k in(1,1.06,1.5):t=T(d);x=sum(np.sin(2*np.pi*f*k*h*t)*np.exp(-t*(1.2+.6*h))/h for h in range(1,8))[::-1];put(x,a-d,g,rg.uniform(-.5,.5))
def low(f,a,d,g,att=1.5,rel=1.):
    for k in(1,1.003,.5):put(np.tanh(string(f*k,f*k*.995,d,0,.12)*1.5)*env(d,att,rel),a,g,rg.uniform(-.5,.5))
D5,Eb,E5,F5,Gs,A5=587.3,622.3,659.3,698.5,830.6,880.
# the empty building
low(73.4,K['booth'],K['dark']-K['booth']-.1,.085,3,.1);low(77.8,K['lobby']+1,K['dark']-K['lobby']-1.1,.045,5,.1)
mel=[(D5,0),(F5,.62),(A5,1.24),(Gs,1.86),(A5,2.6),(F5,3.3),(E5,4.1),(Eb,4.95),(D5,6.1)]
for f,a in mel:box_(f*.985,K['booth']+1.0+a*1.02,.155,-.25,.006,1+a/3);box_(f*.985/2,K['booth']+1.06+a*1.02,.06,.3)
bowl(1245,K['booth']+2.2,3.2,.040,1.06);bowl(932,K['lobby']+1.0,3.4,.045,.93)
choir((220,233.1),K['lobby']+.3,K['stage']-K['lobby']-.2,.30,2.8,.5,1.0,.1);choir((146.8,207.7,220),K['stage']+.6,K['dark']-K['stage']-.65,.34,3.0,.05,1.04,.3)
back(73.4,K['lobby'],1.4,.16);back(69.3,K['stage'],1.6,.20);back(65.4,K['hallB'],1.2,.26);back(61.7,K['cut'],1.5,.30)
# they have left the stage: the choir climbs by less than a note
d=K['cut']-K['miss']-.3;choir((146.8,155.6,207.7),K['miss']+.3,d,.52,2.5,.04,1.189,.45,6);choir((587,622),K['ride'],K['cut']-K['ride'],.22,3.5,.03,1.122,.1,4)
low(55,K['miss'],K['cut']-K['miss'],.13,2,.04)
for i,(f,a) in enumerate([(A5,0),(Gs,.5),(A5,1.0),(F5,1.5),(E5,2.1),(Eb,2.7)]):box_(f*.94,K['ride']+a,.12,.3,.01,1+i/2)
# black and white: short bows, two notes that hate each other
b=.245;k=0
for a in np.arange(c0,c1-.1,b/1.0):
    m=(a-c0)/(c1-c0);ac=(k%8 in(0,3,6));f=(146.8,155.6,146.8,155.6,207.7,146.8,155.6,220)[k%8]*(1 if m<.5 else 1.0595 if m<.78 else 1.122)
    for q in(1,2.02,.5):x=string(f*q,f*q,.19,0,.5)*env(.19,.006,.10);put(x,a,(.12+.12*m)*(1.5 if ac else 1),(-.5,.5)[k%2])
    k+=1
for i,(a,g) in enumerate(((c0,.5),(c0+3.92,.55),(c0+7.84,.65),(c0+11.27,.8))):
    d=[3.9,3.9,3.4,c1-c0-11.27][i];choir([(146.8,220,311),(155.6,233,329.6),(164.8,233,349),(174.6,247,370,523)][i],a,d,g,.04,.04 if i==3 else .5,1.0 if i<3 else 1.26,.9,5)
# a child hums the lullaby where there should be no child
hum=[(D5,.0,.55),(F5,.5,.5),(A5,1.0,.55),(Gs,1.5,1.05)]
for f,a,d in hum:
    t=T(d+.15);ph=2*np.pi*np.cumsum(f*(1-.05*np.exp(-t*14))*(1+.007*np.sin(2*np.pi*5.1*t)))/SR;x=np.sin(ph)+.22*np.sin(2*ph)+.07*np.sin(3*ph)+bp(rg.normal(0,1,len(t)),f*.8,f*3)*.18;put(x*env(d+.15,.09,.12),K['fin0']+.15+a,.11,.1)
bowl(1865,K['eyes'],1.0,.05,1.3)
# the master: the same lullaby, on everything at once
q=K['black']-K['hush'];choir((146.8,174.6,220,311,587),K['hush'],q,1.05,.03,.03,1.0,1.,6)
def organ(f,a,d,g):t=T(d);x=sum(np.sin(2*np.pi*f*h*t*rg.uniform(.998,1.002)+rg.random()*6)*k_ for h,k_ in((.5,.9),(1,1),(1.5,.35),(2,.7),(3,.4),(4,.45),(6,.2),(8,.22)));put(np.tanh(x*.8)*env(d,.015,.06),a,g,rg.uniform(-.3,.3))
for f,a,d in((D5/4,0,.55),(F5/4,.5,.5),(A5/4,1.0,.55),(Gs/4,1.5,.5),(A5/4,1.95,.4),(Eb/4,2.3,q-2.3)):organ(f,K['hush']+a,d+.05,.24);organ(f*2,K['hush']+a,d+.05,.13)
organ(36.7,K['hush'],q,.30);organ(38.9,K['close'],K['black']-K['close'],.22)
# the box again, in your booth. It stops one note early
for f,a in((A5,.25),(F5,.85),(E5,1.5),(Eb,2.2)):box_(f*.97,K['again']+a,.17,.15,.012,2.5)
# ... and gives you the note when it is too late
box_(D5*.97,K['title']+.95,.17,0,.01,2);box_(D5*.97/2,K['title']+1.0,.09,.2,.01,2);choir((73.4,146.8,155.6),K['title']+.1,2.7,.34,.5,1.7,.97,.1)
q=rg.normal(0,1,int(SR*3.6))*np.exp(-T(3.6)*1.7);q=bp(q,180,5200);q/=np.sqrt((q**2).sum());ML=L*.8+.42*fftconvolve(L,q)[:n];MR=Rr*.8+.42*fftconvolve(Rr,np.roll(q,1201))[:n];MK=.95
L,Rr,rg=SL,SR_,_rg
ir=rg.normal(0,1,int(SR*2.0))*np.exp(-T(2.0)*3.3);ir/=np.sqrt((ir**2).sum());L=L+.2*fftconvolve(L,ir)[:n];Rr=Rr+.2*fftconvolve(Rr,np.roll(ir,777))[:n]
# real silences: the tail is cut with the picture
def mute(a,b,g=0.):
    i,j=int(a*SR),int(b*SR);w=np.ones(n);w[i:j]=g;k=int(.02*SR);w=np.convolve(w,np.ones(k)/k,'same');return w
w=mute(K['quiet'],K['quiet']+.48)*mute(K['black'],K['again'],.03)*mute(K['scare']-.42,K['scare'],.0);L*=w;Rr*=w
L=L+ML*w*MK;Rr=Rr+MR*w*MK
i,pk=SC;L[i:i+len(pk)]=L[i:i+len(pk)]*.3+pk*.9;Rr[i:i+len(pk)]=Rr[i:i+len(pk)]*.3+np.roll(pk,40)*.9
x=np.stack([L,Rr],1);x=np.tanh(x*.95)*.86;wavfile.write('/home/claude/tr2/c.wav',SR,(x*32767).astype(np.int16))
for k_ in sorted(K,key=K.get):
    a=int(K[k_]*SR);z=x[a:a+int(.8*SR)];print(k_,round(20*np.log10(np.sqrt((z**2).mean())+1e-9),1),end=' | ')

wavfile.write('/home/claude/tr2/music_only.wav',SR,(np.tanh(np.stack([ML,MR],1)*w[:,None])*.8*32767).astype(np.int16))