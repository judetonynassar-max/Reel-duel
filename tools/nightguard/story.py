# the newspaper under a lamp: slides in, the eye reads it, the photograph is not the same when it comes back
import sys,json,subprocess,numpy as np;from PIL import Image,ImageFilter
C=sys.argv[1];Q=sys.argv[2];ONLY=sys.argv[3] if len(sys.argv)>3 else '';FPS=24;W,H=(720,1280) if Q=='v' else (1280,720)
T=json.load(open('/home/claude/vo/out/t.json'))['n'+C];OFF=1.2;END=T['d']+OFF+3.4;L=[a[0]+OFF for a in T['l']]+[END-3.4];rg=np.random.default_rng(4)
P=[Image.open(f'/home/claude/tr2/p{C}{b}.png').convert('RGB') for b in '01'];PW,PH=P[0].size
# where to look while each line is read: x, y (share of the page), and how wide the view is
SH={'1':[(.5,.45,1.0),(.5,.20,.95),(.2,.80,.48),(.5,.48,.90),(.8,.77,.48),(.66,.53,.5),(.68,.91,.66)],'2':[(.5,.45,1.0),(.5,.20,.95),(.34,.80,.58),(.5,.48,.9),(.22,.655,.5),(.5,.85,.5),(.3,.94,.62)],'3':[(.5,.45,1.0),(.5,.20,.95),(.2,.78,.5),(.5,.51,.9),(.5,.80,.5),(.8,.84,.48),(.74,.93,.62)],'4':[(.5,.45,1.0),(.5,.20,.95),(.5,.48,.9),(.2,.74,.5),(.48,.74,.5),(.8,.78,.5),(.3,.93,.62)],'5':[(.5,.45,1.0),(.5,.20,.95),(.2,.72,.5),(.5,.74,.5),(.5,.48,.8),(.8,.78,.5)],'6':[(.5,.45,1.0),(.5,.20,.95),(.5,.50,.9),(.48,.78,.5),(.8,.80,.48),(.5,.9,.6),(.5,.50,.95)]}[C]
SH=SH[:len(T['l'])]+[{'1':(.22,.42,.44),'2':(.77,.36,.5),'3':(.55,.485,.40),'4':(.5,.42,.46),'5':(.5,.44,.40),'6':(.34,.47,.42)}[C]]
def view(t):
    i=max(0,sum(t>=x for x in L)-1);i=min(i,len(SH)-1);a=SH[i];b=SH[max(0,i-1)];u=min(1,max(0,(t-L[i])/1.5)) if i else 1;u=u*u*(3-2*u);d=(t-L[i]) if i<len(L) else 0;k=1-.012*d;m=1 if Q=='h' or i<len(L)-1 else .8
    return [b[j]+(a[j]-b[j])*u for j in(0,1)]+[(b[2]+(a[2]-b[2])*u)*k*m],i
PE=END;END=END+(13.5 if C=='5' else 9.2 if C=='6' else 0)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);NZ=[rg.normal(0,1,(H,W)).astype(np.float32) for _ in range(5)]
turn=L[-1]-.5
if C in '56':
    q=Image.open('/home/claude/tr2/tel.png').convert('RGB');z=max(W/q.width,H/q.height);q=q.resize((int(q.width*z)+1,int(q.height*z)+1));TEL=q.crop(((q.width-W)//2,(q.height-H)//2,(q.width-W)//2+W,(q.height-H)//2+H))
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
    if C=='5' and t>PE:
        z=t-PE;g=np.exp(-((xx/W-.5)**2*9+(yy/H-.52)**2*9))*max(0,min(1,(z-3.2)/.6))*min(1,max(0,(13.2-z)/1.2));a=np.asarray(TEL,np.float32)/255*g[...,None]*1.2
    if C=='6' and t>PE:
        z=t-PE
        if z<6.6:g=np.exp(-((xx/W-.5)**2*9+(yy/H-.52)**2*9))*max(0,min(1,(z-.8)/.8))*(1 if z<5.9 else 0);a=np.asarray(TEL,np.float32)/255*g[...,None]*1.2
        elif z<7.5:
            k=min(7,int((z-6.6)/.06));q=Image.open(f'/home/claude/bl/out/s_hush{k}.png').convert('RGB');m=int((H*1.12 if Q=='h' else H)*(1.0+.2*(z-6.6)));q=q.resize((m,m));o=rg.integers(-9,9,2);cv=Image.new('RGB',(W,H));cv.paste(q,((W-m)//2+int(o[0]),(H-m)//2+int(H*.05)+int(o[1])));a=np.asarray(cv,np.float32)/255*1.15
        else:a=np.zeros((H,W,3),np.float32)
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
if C=='6':
    for c in(1.2,3.4):
        i=int((PE+c)*SR);m=int(1.5*SR);q=np.arange(m)/SR;sig[i:i+m]+=(np.sin(2*np.pi*1180*q)+np.sin(2*np.pi*1480*q))*(.5+.5*np.sign(np.sin(2*np.pi*22*q)))*np.minimum(1,q*40)*np.exp(-q*.9)*.30
    i=int((PE+5.9)*SR);sig[i:i+int(.7*SR)]*=0
    i=int((PE+6.6)*SR);m=min(n-i,int(.95*SR));q=np.arange(m)/SR;s=sum(np.sin(2*np.pi*f*q*(1+.25*np.sin(2*np.pi*9*q))) for f in(410,587,830,1240,1975));sig[i:i+m]+=(s*.22+bp(rg.normal(0,1,m),600,6000)*1.6)*np.exp(-q*1.4)+np.sin(2*np.pi*46*q)*np.exp(-q*4)*1.2
if C=='5':
    for z in(.9,2.4):
        for h in(0,.62):
            for j in range(9):i=int((PE+z+h+j*.05)*SR);q=np.arange(int(.05*SR))/SR;a[i:i+len(q)]+=(np.sin(2*np.pi*1180*q)+np.sin(2*np.pi*1480*q))*np.exp(-q*30)*.2
    i=int((PE+3.7)*SR);q=rg.normal(0,1,int(.1*SR))*np.exp(-np.arange(int(.1*SR))/SR*40);a[i:i+len(q)]+=q*.3
    subprocess.run(['ffmpeg','-v','error','-y','-i','/home/claude/vo/out/end.mp3','-ar',str(SR),'-ac','1','-c:a','pcm_s16le','/tmp/end.wav'],check=True);from scipy.io import wavfile as wf;_,e=wf.read('/tmp/end.wav');e=e/32768*1.7;i=int((PE+4.1)*SR);e=e[:len(a)-i];a[i:i+len(e)]+=e;a=np.clip(a,-1,1)
from scipy.io import wavfile;wavfile.write(f'/home/claude/tr2/b{C}{Q}.wav',SR,(a*.5*32767).astype(np.int16))
p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-i',f'/home/claude/tr2/b{C}{Q}.wav','-itsoffset',str(OFF),'-i',f'/home/claude/vo/out/n{C}.mp3','-filter_complex','[1:a][2:a]amix=inputs=2:duration=first:normalize=0,alimiter=limit=.9[a]','-map','0:v','-map','[a]','-c:v','libx264','-preset','medium','-crf','29','-maxrate','1500k','-bufsize','3000k','-pix_fmt','yuv420p','-c:a','aac','-b:a','80k','-movflags','+faststart',f'/home/claude/tr2/ng-story{C}-{"v" if Q=="v" else "w"}.mp4'],stdin=subprocess.PIPE)
for k in range(int(END*FPS)):p.stdin.write((frame(k)*255).astype(np.uint8).tobytes())
p.stdin.close();p.wait();print('story',C,Q)
