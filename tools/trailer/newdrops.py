# "New drops" in front of the three Home trailers: Shou Alo? and The Night Guard ("Get to know Master Hush"). 16 seconds.
# First shoufilm.cjs w and v. Then: python3 newdrops.py snd ; python3 newdrops.py w|v [frames] ; python3 newdrops.py join
# Writes img/films/home1..3-w|v.mp4. The old trailer films stay as they are: the Game Night commercials play them.
import sys,os,subprocess,math
import numpy as np
mode=sys.argv[1];OUT='/home/claude/work/';SH='/home/claude/shou/';N=480
S1,S2,S3,S4,S5=54,219,297,429,480 # card | shou | card | hush | title
if mode in('w','v'):
    st=[int(x) for x in sys.argv[2:]];sys.argv=['x',mode]
    sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
    from cut import *
    NG=Src(R+f'films/nightguard-{mode}.mp4');RED=(0x0C,0x0C,0xC4);BONE=(0xDC,0xEA,0xF2)
    def shou(k):return cover(cv2.imread(f'{SH}{mode}/{max(0,min(164,k)):04d}.jpg'),W,H)
    def drops(t):
        sf=surf();c=C.Context(sf);rgb(c,YEL);c.paint();L=[['NEW'],['DROPS','!!!']] if fmt=='v' else [['NEW','DROPS','!!!']]
        full=[''.join(l) if fmt=='v' else 'NEW DROPS!!!' for l in L];fs=min(W*(.88 if fmt=='v' else .86)/max(tw(c,l,100)/100 for l in full),H*.34);T0={'NEW':.05,'DROPS':.4,'!!!':.8};ex=None
        hitk=max(0,1-abs(t-1.02)/.14);c.translate(W/2,H/2);z=1+.03*t+.05*hitk;c.scale(z,z);c.rotate(-.035);c.translate(-W/2,-H/2)
        for i,l in enumerate(L):
            f=fs*(1.5 if fmt=='v' and i==0 else 1);tot=sum(tw(c,w,f) for w in l)+(tw(c,' ',f) if fmt!='v' else 0);x=(W-tot)/2;y=H/2+((i-.62)*fs*1.2 if fmt=='v' else 0)
            for w in l:
                n=0
                for ch in (w if w!='DROPS' else 'DROPS'):
                    a=back((t-T0[w]-n*(.1 if w=='!!!' else .035))/.22);cw=tw(c,ch,f);n+=1
                    if a>0:
                        c.save();c.translate(x+cw/2,y+(1-a)*f*.5);c.scale(max(.02,a),max(.02,a))
                        if ch=='O':
                            r=.36*f;rgb(c,INK);c.arc(0,0,r+.055*f,0,7);c.fill();c.set_source_rgb(1,.902,0);c.arc(0,0,r,0,7);c.fill();lx,ly=lookat(t-.15);rgb(c,INK);c.arc(lx*f*.8*max(0,1-max(0,t-1.3)/.15),0,.13*f,0,7);c.fill();ex=(x+cw/2,y)
                        else:txt(c,ch,-cw/2,f*.345,f,(0x3C,0x2B,0xFF) if ch=='!' else INK)
                        c.restore()
                    x+=cw
                if fmt!='v' and w=='NEW':x+=tw(c,' ',f)
        im=toimg(sf)
        if t>1.48: # into the eye
            q=(t-1.48)/.32;r=.1*fs+math.hypot(W,H)*q**2.4;m=np.zeros((H,W),np.uint8);cv2.circle(m,(int(ex[0]*16),int(ex[1]*16)),int(r*16),255,-1,cv2.LINE_AA,4);m3=cv2.merge([m]*3).astype(np.uint16);im=((shou(0).astype(np.uint16)*m3+im.astype(np.uint16)*(255-m3)+127)//255).astype(np.uint8)
        return im
    def hushcard(t):
        sf=surf();c=C.Context(sf);rgb(c,(4,4,4));c.paint();L=[('GET TO KNOW',.15,BONE,.42)]+([('MASTER HUSH',1.05,RED,1)] if fmt=='w' else [('MASTER',1.05,RED,1),('HUSH',1.05,RED,1)])
        def w_(s,z,sp=.07):c.select_font_face('Cinzel');c.set_font_size(z);return sum(c.text_extents(ch)[4]+sp*z for ch in s)
        fs=W*.80/(w_('MASTER HUSH' if fmt=='w' else 'MASTER',100)/100);y=H/2-fs*(.45 if fmt=='w' else 1.0);c.translate(W/2,H/2);z=1+.025*t;c.scale(z,z);c.translate(-W/2,-H/2)
        for s,t0,col,k in L:
            f=fs*k*(1.2 if fmt=='v' and k<1 else 1);q=ease((t-t0)/(.5 if k<1 else .1));
            if t>1.05 and k==1:q*=1-.35*max(0,math.sin(t*9))*max(0,1-(t-1.05)/.9)
            q*=min(1,max(0,(2.6-t)/.2));x=(W-w_(s,f)+.07*f)/2
            for ch in s:c.set_source_rgba(col[2]/255,col[1]/255,col[0]/255,q);c.move_to(x,y);c.show_text(ch);c.new_path();x+=c.text_extents(ch)[4]+.07*f
            y+=fs*(1.15 if k<1 else 1.1)
        return toimg(sf)
    def frame(i):
        if i<S1:return drops(i/30)
        if i<S2:return shou(i-S1)
        if i<S3:return hushcard((i-S2)/30)
        if i<S4:
            im=cover(NG.at(46.62+(i-S3)/30),W,H,.5,.12 if fmt=='w' else .4);return im
        im=NG.at(56.05+(i-S4)/30);z=1.25 if fmt=='w' else 1.05;h,w=im.shape[:2];a=int(w*(1-1/z)/2);b=int(h*(1-1/z)/2);return cover(im[b:h-b,a:w-a],W,H)
    if st:
        for i in st:cv2.imwrite(f'{OUT}nd_{fmt}_{i:03d}.jpg',frame(i))
    else:
        p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','30','-i','-','-c:v','libx264','-preset','medium','-crf','10','-pix_fmt','yuv420p','-vf','scale=out_color_matrix=bt709:out_range=tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',f'{OUT}nd-{fmt}.mp4'],stdin=subprocess.PIPE)
        for i in range(N):p.stdin.write(frame(i).tobytes())
        p.stdin.close();assert p.wait()==0
if mode=='snd':
    from scipy.signal import butter,sosfilt,fftconvolve
    from scipy.io import wavfile
    SR=44100;rng=np.random.default_rng(3);B=np.zeros((int(N/30*SR)+SR*2,2));WT=np.zeros_like(B)
    tt=lambda d:np.arange(int(d*SR))/SR
    def put(x,t,g=1,pan=0,wet=.1):
        i=int(t*SR);x=np.stack([x*(1-max(0,pan)),x*(1+min(0,pan))],1)*g;n=min(len(x),len(B)-i);B[i:i+n]+=x[:n];WT[i:i+n]+=x[:n]*wet
    hz=lambda m:440*2**((m-69)/12);filt=lambda x,f,k:sosfilt(butter(2,np.array(f)/(SR/2),k,output='sos'),x)
    def kick(t,g=.8):x=tt(.28);put(np.sin(2*np.pi*(48*x+ 9*(1-np.exp(-x*26))))*np.exp(-x*12),t,g,0,.03)
    def clap(t,g=.35):x=tt(.16);put(filt(rng.standard_normal(len(x)),[900,6500],'band')*np.exp(-x*30),t,g,0,.3)
    def hat(t,g=.08):x=tt(.05);put(filt(rng.standard_normal(len(x)),7000,'high')*np.exp(-x*80),t,g,.2,.05)
    def mar(t,m,g=.25,pan=0):x=tt(.5);put((np.sin(2*np.pi*hz(m)*x)+.3*np.sin(8*np.pi*hz(m)*x)*np.exp(-x*30))*np.exp(-x*9),t,g,pan,.25)
    def bass(t,m,d=.22,g=.4):x=tt(d);put(np.tanh(2*np.sin(2*np.pi*hz(m)*x))*np.exp(-x*6)*np.minimum(1,(d-x)/.02),t,g,0,0)
    def stab(t,ms,g=.16,d=.35):
        x=tt(d)
        for m in ms:
            for dt in(-.06,.07):y=2*((hz(m+dt)*x)%1)-1;put(filt(y,3200,'low')*np.exp(-x*6),t,g,dt*5,.25)
    def pop(t,f0=420,f1=900,g=.25):x=tt(.12);put(np.sin(2*np.pi*np.cumsum(np.linspace(f0,f1,len(x)))/SR)*np.exp(-x*16),t,g,0,.15)
    def whoosh(t,d=.4,g=.35):x=tt(d);put(filt(rng.standard_normal(len(x)),[500,5000],'band')*(x/d)**2.5,t,g,0,.2)
    def boom(t,g=1):x=tt(2.2);put((np.sin(2*np.pi*(36*x+5*(1-np.exp(-x*9))))*np.exp(-x*2)+.35*filt(rng.standard_normal(len(x)),220,'low')*np.exp(-x*4)),t,g,0,.5)
    # the card
    kick(.05);stab(.05,[57,60,64]);kick(.4);stab(.4,[59,62,67]);clap(.4)
    for j in range(3):kick(.8+j*.1,.6);clap(.8+j*.1,.3+.1*j);pop(.8+j*.1,500+200*j,900+250*j)
    stab(1.0,[60,64,67,72],.2,.6);whoosh(1.4,.4,.5)
    # Shou Alo?, 120 beats a minute
    t0=S1/30;PR=[45,45,41,43];TN=[[69,72,76,72],[69,76,74,72],[65,69,72,77],[67,71,74,79]]
    for b in range(11):
        t=t0+b*.5
        kick(t,.65);hat(t+.25,.12);hat(t+.375);b%2 and clap(t,.28);r=PR[(b//2)%4];bass(t,r);bass(t+.25,r+12,.14,.28);l=TN[(b//2)%4]
        mar(t,l[b%2*2],.26,-.3);mar(t+.25,l[b%2*2+1],.2,.3);b%2 and mar(t+.375,l[2]+12,.12)
    for j in range(6):pop(t0+.35+j*.09,380+60*j,800+90*j,.2) # they jump
    x=tt(1.75);put(np.sin(2*np.pi*np.cumsum(np.linspace(180,620,len(x)))/SR)*(x/1.75)*.5,t0+1.25,.2,0,.2) # the towers grow
    for j,m in enumerate([72,76,79,84]):mar(t0+3+j*.06,m,.35)
    stab(t0+3.0,[60,64,67,72],.18);stab(t0+3.5,[57,64,69,72],.2,.7);clap(t0+3.5,.45)
    end=int((S2/30)*SR);B[end-400:end+SR*3]*=0;WT[end:end+SR*3]*=.0
    # Get to know Master Hush
    t1=S2/30;x=tt(2.6);put((np.sin(2*np.pi*55*x)+.6*np.sin(2*np.pi*58.3*x))*np.minimum(1,x/.8)*np.minimum(1,(2.6-x)/.1),t1,.13,0,.3);boom(t1+1.05,.95);whoosh(t1+.6,.45,.25)
    ir=rng.standard_normal((int(1.4*SR),2))*np.exp(-np.arange(int(1.4*SR))/SR*4)[:,None];ir/=np.sqrt((ir**2).sum(0))
    m=B+np.stack([fftconvolve(WT[:,c],ir[:,c])[:len(B)] for c in(0,1)],1)*.8;m=np.tanh(m*.95)
    def clip(a,d):
        r=subprocess.run(['ffmpeg','-v','error','-ss',str(a),'-t',str(d),'-i',os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../img/films/nightguard-w.mp4'),'-vn','-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True,check=True).stdout;return np.frombuffer(r,np.float32).reshape(-1,2).astype(float)
    for a,f0,f1,gn in((46.62,S3,S4,.55),(56.05,S4,S5,.8)):
        q=clip(a,(f1-f0)/30).copy();k=int(.03*SR);q[:k]*=np.linspace(0,1,k)[:,None];q[-k:]*=np.linspace(1,0,k)[:,None];i=f0*SR//30;m[i:i+len(q)]+=q*gn
    m=m[:N*SR//30];m[-int(.25*SR):]*=np.linspace(1,0,int(.25*SR))[:,None]
    for a in range(0,16,2):print(a,round(20*np.log10(np.sqrt((m[a*SR:(a+2)*SR]**2).mean())+1e-9),1),end=' | ')
    wavfile.write(OUT+'nd.wav',SR,(np.clip(m*.8,-1,1)*32000).astype(np.int16))
if mode=='join':
    F=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../img/films/');J=[]
    for n,k in enumerate(('trailer','trailer2','trailer3'),1):
        for s in 'wv':
            g='setsar=1,format=yuv420p';cmd=['ffmpeg','-v','error','-y','-i',f'{OUT}nd-{s}.mp4','-i',OUT+'nd.wav','-i',f'{F}{k}-{s}.mp4','-filter_complex',f'[0:v]{g}[a];[2:v]{g}[b];[1:a]aformat=sample_rates=44100:channel_layouts=stereo[c];[2:a]aformat=sample_rates=44100:channel_layouts=stereo[d];[a][c][b][d]concat=n=2:v=1:a=1[v][o]','-map','[v]','-map','[o]','-c:v','libx264','-preset','slow','-crf','21','-maxrate','2600k','-bufsize','4000k','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','160k','-movflags','+faststart',f'{F}home{n}-{s}.mp4'];subprocess.run(cmd,check=True)
            print(n,s,flush=True)
