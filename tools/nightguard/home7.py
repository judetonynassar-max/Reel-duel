# film 7, Home: a quiet morning, cut from six pictures
import sys,json,subprocess,numpy as np;from PIL import Image
from scipy.signal import butter,sosfilt;from scipy.io import wavfile
Q=sys.argv[1];FPS=24;W,H=(720,1280) if Q=='v' else (1280,720);O='/home/claude/tr2/';T=json.load(open('/home/claude/vo/out/t.json'))['n7'];OFF=2.0;L=[a[0]+OFF for a in T['l']]
VO=T['d']+OFF;STOP=VO+2.6;END=STOP+9.6
# start, picture, where to look (x,y), width at the start and at the end
S=[(0,'h7a',.5,.52,1.0,.90),(L[1]-.3,'h7b',.52,.50,1.0,.88),(L[3]-.3,'h7a',.34,.55,.72,.62),(L[4]-.3,'h7c',.5,.5,1.0,.80),(L[4]+5.2,'h7d',.5,.48,.80,.52),(L[5]-.3,'h7b',.56,.50,.80,.66),(STOP,'h7e',.56,.50,.66,.64),(STOP+4.2,'h7f',.46,.50,.92,.80)]
P={n:Image.open(O+n+'.png').convert('RGB') for n in{s[1] for s in S}};rg=np.random.default_rng(3);NZ=[rg.normal(0,1,(H,W,1)).astype(np.float32) for _ in range(5)]
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);VG=(1-.55*np.clip(((xx/W-.5)**2+(yy/H-.5)**2)*2.2,0,1))[...,None]
def frame(k):
    t=k/FPS;i=max(j for j,s in enumerate(S) if t>=s[0]-1e-6);s=S[i];e=S[i+1][0] if i+1<len(S) else END;u=(t-s[0])/(e-s[0]);v=s[4]+(s[5]-s[4])*u;im=P[s[1]];N=im.width;big=N*v;w,h=(big,big*H/W) if W>H else (big*W/H,big);cx=min(max(s[2]*N+6*np.sin(t*.5),w/2),N-w/2);cy=min(max(s[3]*N+5*np.sin(t*.37),h/2),N-h/2)
    a=np.asarray(im.transform((W,H),Image.EXTENT,(cx-w/2,cy-h/2,cx+w/2,cy+h/2),Image.BICUBIC),np.float32)/255;a=(a**.78*1.25 if s[1] in('h7c','h7d') else a)*VG*np.array([1.06,.98,.90],np.float32)
    f=min(1,t/1.6)
    if i and t-s[0]<.5 and i not in(6,):f*=(t-s[0])/.5
    if t>END-1.1:f=0
    return np.clip(a*f+NZ[k%5]*.016,0,1)
if len(sys.argv)>2:
    X=[float(x) for x in sys.argv[2].split(',')];c=Image.new('RGB',(W//3*len(X),H//3));[c.paste(Image.fromarray((frame(int(x*FPS))*255).astype(np.uint8)).resize((W//3,H//3)),(j*(W//3),0)) for j,x in enumerate(X)];c.save(O+'st7'+Q+'.jpg');print(L,STOP,END);sys.exit()
SR=44100;n=int(END*SR);sig=np.zeros(n);bp=lambda x,a,b:sosfilt(butter(2,[a/(SR/2),b/(SR/2)],'band',output='sos'),x)
# a slow violin on a bad radio, and a clock. Then only the clock. Then not even that
TU=[440,523,659,622,587,523,494,440,415,440,523,494];k=0;t0=.6
while t0<STOP:
    d=1.5;i=int(t0*SR);m=min(int(d*1.25*SR),n-i);q=np.arange(m)/SR;f=TU[k%12]/1.0;vb=1+.006*np.sin(2*np.pi*5.4*q);ph=2*np.pi*np.cumsum(f*vb)/SR;e=np.minimum(1,q*3.2)*np.minimum(1,(m/SR-q)*2.4);sig[i:i+m]+=sum(np.sin(ph*h)/h**1.25 for h in range(1,7))*e*.10;sig[i:i+m]+=np.sin(2*np.pi*TU[(k//4*4)%12]/2*q)*e*.07;k+=1;t0+=d
sig=bp(sig,260,3600)*1.5+bp(rg.normal(0,1,n),900,4200)*.022;c=int(STOP*SR);sig[c:]=0;m=int(.5*SR);q=np.arange(m)/SR;sig[c:c+m]+=np.sin(2*np.pi*(420*q-380*q*q))*np.exp(-q*8)*.3
for j in range(int(STOP+4)):
    i=int((j+.5)*SR);e=np.exp(-np.arange(int(.03*SR))/SR*230);sig[i:i+len(e)]+=rg.normal(0,1,len(e))*e*.07
i=int((STOP+4.2)*SR);m=n-i;q=np.arange(m)/SR;sig[i:]+=(np.sin(2*np.pi*43*q)*.34+np.sin(2*np.pi*7100*q)*.012)*np.minimum(1,q/2.5)
i=int((END-1.15)*SR);sig[i:]=0
wavfile.write(O+f'b7{Q}.wav',SR,(np.clip(sig,-1,1)*.6*32767).astype(np.int16))
p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-i',O+f'b7{Q}.wav','-itsoffset',str(OFF),'-i','/home/claude/vo/out/n7.mp3','-filter_complex','[1:a]volume=.62[m];[m][2:a]amix=inputs=2:duration=first:normalize=0,alimiter=limit=.9[a]','-map','0:v','-map','[a]','-c:v','libx264','-preset','medium','-crf','27','-maxrate','1500k','-bufsize','3000k','-pix_fmt','yuv420p','-c:a','aac','-b:a','80k','-movflags','+faststart',O+f'ng-story7-{"v" if Q=="v" else "w"}.mp4'],stdin=subprocess.PIPE)
for k in range(int(END*FPS)):p.stdin.write((frame(k)*255).astype(np.uint8).tobytes())
p.stdin.close();p.wait();print('film7',Q,END)
