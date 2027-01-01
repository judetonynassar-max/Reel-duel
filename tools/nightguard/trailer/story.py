# the newspaper under a lamp: slides in, the eye reads it, the photograph is not the same when it comes back
import sys,json,subprocess,numpy as np;from PIL import Image,ImageFilter
C=sys.argv[1];Q=sys.argv[2];ONLY=sys.argv[3] if len(sys.argv)>3 else '';FPS=24;W,H=(720,1280) if Q=='v' else (1280,720)
T=json.load(open('/home/claude/vo/out/t.json'))['n'+C];OFF=1.2;END=T['d']+OFF+3.4;L=[a[0]+OFF for a in T['l']]+[END-3.4];rg=np.random.default_rng(4)
P=[Image.open(f'/home/claude/tr2/p{C}{b}.png').convert('RGB') for b in '01'];PW,PH=P[0].size
# where to look while each line is read: x, y (share of the page), and how wide the view is
SH={'1':[(.5,.45,1.0),(.5,.20,.95),(.2,.80,.48),(.5,.48,.90),(.8,.77,.48),(.66,.53,.5),(.68,.91,.66)],'2':[(.5,.45,1.0),(.5,.20,.95),(.34,.80,.58),(.5,.48,.9),(.22,.655,.5),(.5,.85,.5),(.3,.94,.62)]}[C]
SH=SH[:len(T['l'])]+[{'1':(.22,.42,.44),'2':(.77,.36,.5)}[C]]
def view(t):
    i=max(0,sum(t>=x for x in L)-1);i=min(i,len(SH)-1);a=SH[i];b=SH[max(0,i-1)];u=min(1,max(0,(t-L[i])/1.5)) if i else 1;u=u*u*(3-2*u);d=(t-L[i]) if i<len(L) else 0;k=1-.012*d;m=1 if Q=='h' or i<len(L)-1 else .8
    return [b[j]+(a[j]-b[j])*u for j in(0,1)]+[(b[2]+(a[2]-b[2])*u)*k*m],i
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);NZ=[rg.normal(0,1,(H,W)).astype(np.float32) for _ in range(5)]
turn=L[-1]-.5
def frame(n):
    t=n/FPS;(cx,cy,v),i=view(t);ang=-2.6+1.4*np.sin(t*.13);w=PW*v;h=w*H/W;slide=max(0,1-t/1.1)**3
    dark=0.
    for c in(turn,L[len(L)//2]-.25):dark=max(dark,1-abs(t-c)/.16)
    b=1 if t>turn else 0;s=w/W;ca,sa=np.cos(np.radians(ang)),np.sin(np.radians(ang));ox,oy=cx*PW,cy*PH+slide*PH*1.1
    hx,hy=.9*np.sin(t*1.7)+.5*np.sin(t*4.1),.8*np.sin(t*1.3+1);im=P[b].transform((W,H),Image.AFFINE,(s*ca,-s*sa,ox-s*(ca*(W/2+hx)-sa*(H/2+hy)),s*sa,s*ca,oy-s*(sa*(W/2+hx)+ca*(H/2+hy))),Image.BICUBIC,fillcolor=(26,17,11))
    a=np.asarray(im,np.float32)/255;lx,ly=W*(.5+.02*np.sin(t*.9)),H*(.44+.015*np.sin(t*1.1));r=np.hypot((xx-lx)/(max(W,H)*.52),(yy-ly)/(max(W,H)*.44));li=np.clip(1.16-r**1.7,0.03,1.2);fl=1-.07*(np.sin(t*31)>.9)-.2*(np.sin(t*5.3)>.985)
    a=a**1.18*li[...,None]*np.array([1.12,.94,.68])*fl*(1-.97*max(0,dark))
    k=t-turn
    if k>2.05:a*=0
    a*=min(1,t/.5);a=a+NZ[n%5][...,None]*.018;return np.clip(a,0,1)
if ONLY:
    S=[float(x) for x in ONLY.split(',')];c=Image.new('RGB',(W//2*len(S),H//2));[c.paste(Image.fromarray((frame(int(x*FPS))*255).astype(np.uint8)).resize((W//2,H//2)),(j*W//2,0)) for j,x in enumerate(S)];c.save(f'/home/claude/tr2/st{C}{Q}.jpg');print(L,END);sys.exit()
SR=44100;n=int(END*SR);t=np.arange(n)/SR;sig=np.zeros(n)
from scipy.signal import butter,sosfilt
bp=lambda x,a,b:sosfilt(butter(2,[a/(SR/2),b/(SR/2)],'band',output='sos'),x)
for f,g in((49,.20),(51.9,.16),(73.4,.08),(98.5,.05)):sig+=np.sin(2*np.pi*f*t+.6*np.sin(2*np.pi*.11*t+f))*g*(.6+.4*np.sin(2*np.pi*.05*t+f))
sig+=bp(rg.normal(0,1,n),200,900)*.05;clk=np.zeros(n)
for k in range(int(END)):i=int((k+.5)*SR);e=np.exp(-np.arange(int(.03*SR))/SR*220);clk[i:i+len(e)]+=rg.normal(0,1,len(e))*e*.09
i=int(.15*SR);m=int(.9*SR);sig[i:i+m]+=bp(rg.normal(0,1,m),900,5200)*np.sin(np.pi*np.arange(m)/m)**2*.9
for c in(turn,L[len(L)//2]-.25):i=int((c-.05)*SR);m=min(n-i,int(.5*SR));e=np.exp(-np.arange(m)/SR*12);sig[i:i+m]+=np.sin(2*np.pi*60*np.arange(m)/SR)*e*.6+bp(rg.normal(0,1,m),1500,7000)*e*.25
i=int(turn*SR);m=min(n-i,int(2.05*SR));q=np.arange(m)/SR;s=sum(np.sin(2*np.pi*f*q*(1+.03*q)+3*np.sin(2*np.pi*6*q+f)) for f in(311,329,466,494,739,784,1108));sig[i:i+m]+=s*.05*(q/2.05)**1.6
a=np.clip(np.tanh((sig+clk)*.9)*np.clip((END-t)/.3,0,1),-1,1);a[int((turn+2.05)*SR):]*=.0
from scipy.io import wavfile;wavfile.write(f'/home/claude/tr2/b{C}{Q}.wav',SR,(a*.5*32767).astype(np.int16))
p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-i',f'/home/claude/tr2/b{C}{Q}.wav','-itsoffset',str(OFF),'-i',f'/home/claude/vo/out/n{C}.mp3','-filter_complex','[1:a][2:a]amix=inputs=2:duration=first:normalize=0,alimiter=limit=.9[a]','-map','0:v','-map','[a]','-c:v','libx264','-preset','medium','-crf','29','-maxrate','1500k','-bufsize','3000k','-pix_fmt','yuv420p','-c:a','aac','-b:a','80k','-movflags','+faststart',f'/home/claude/tr2/ng-story{C}-{"v" if Q=="v" else "w"}.mp4'],stdin=subprocess.PIPE)
for k in range(int(END*FPS)):p.stdin.write((frame(k)*255).astype(np.uint8).tobytes())
p.stdin.close();p.wait();print('story',C,Q)
