import sys,os,subprocess,numpy as np;from PIL import Image,ImageFilter,ImageDraw,ImageFont
from tplan import *;import tplan
Q=sys.argv[1];ONLY=sys.argv[2] if len(sys.argv)>2 else '';FPS=24;W_,H=(720,1280) if Q=='v' else (1280,720);WW=W_;O='/home/claude/bl/out/';rg=np.random.default_rng(7);X='/home/claude/tr2/s3/'
ft=lambda s,f='cinzel.ttf':ImageFont.truetype('/home/claude/tr2/'+f,int(s))
def im(n):
    for p in(X+n+'.png',X+'d_'+n+'.png'):
        if os.path.exists(p):
            a=Image.open(p).convert('RGB');return a if a.width>=1152 else a.resize((1152,1152),Image.BICUBIC)
    print('missing',n);return Image.new('RGB',(1152,1152),(30,0,0))
S={n:im(n) for n in('booth0','boothP','lobby0','stage4','stage3','hallA','hallB','ride','tank','shop','belt1','fin0','fin1','fin2','fin3','fin4','finE','finH','finC','scr0','scr1','scr2','scr3','scr4','scr5')}
NZ=[rg.normal(0,1,(H,WW)).astype(np.float32) for _ in range(5)];grain=lambda i:np.roll(NZ[i%5],(i*37%H,i*91%WW),(0,1))
yy,xx=np.mgrid[0:H,0:WW].astype(np.float32);VG=1-.55*np.clip(np.hypot((xx/WW-.5)/.72,(yy/H-.5)/.72),0,1)**2.2
def sq(n,z=1,cx=.5,cy=.5,t=0,hand=1.):
    """a window on a square picture; z=1 shows its full long side. The camera is held by a hand"""
    a=S[n];N=a.width;L=max(WW,H);s=N/L/z;cx+=hand*.004*(np.sin(t*1.9)+.5*np.sin(t*4.7+1));cy+=hand*.004*(np.sin(t*1.5+2)+.5*np.sin(t*3.9));hw,hh=WW*s/2,H*s/2;x=np.clip(cx*N,hw,N-hw);y=np.clip(cy*N,hh,N-hh)
    return np.asarray(a.transform((WW,H),Image.AFFINE,(s,0,x-hw,0,s,y-hh),Image.BICUBIC),np.float32)/255
def grade(a,i,g=1.):a=np.clip(a*g,0,1);a=a*a*(3-2*a)*.45+a*.55;return a*VG[...,None]+grain(i)[...,None]*(.012+.02*a.mean())
V9=Q=='v';CAP=0
def text(L,col,sz,y=.5,f='cinzel.ttf',gap=1.5):
    a=Image.new('RGB',(WW,H));d=ImageDraw.Draw(a);tot=sum(s*gap for _,s in L);y0=H*y-tot*sz/2
    for s,k in L:
        q=ft(sz*k,f);w=d.textlength(s,font=q)
        if w>WW*.88:q=ft(sz*k*WW*.88/w,f);w=d.textlength(s,font=q)
        d.text(((WW-w)/2,y0),s,font=q,fill=col);y0+=k*gap*sz
    return np.asarray(a,np.float32)/255
def wrap(s,n):
    o=[''];
    for w in s.split():
        if len(o[-1])+len(w)>n:o.append('')
        o[-1]=(o[-1]+' '+w).strip()
    return o
SUB={k:text([(l,1) for l in wrap(v,30 if V9 else 60)],(232,226,210),38 if V9 else 30,.84 if V9 else .9,'os.ttf',1.25) for k,v in tplan.W.items()}
SH={k:np.clip(np.asarray(Image.fromarray((v[...,0]*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(4)),np.float32)/255*1.5,0,1)[...,None] for k,v in SUB.items()}
WARN=text([('WARNING',1.5),('',.5),('This film contains flashing lights',.85),('and disturbing images.',.85)],(205,200,190),WW*.05 if V9 else H*.04)
ONE=[text([("THERE’S ONE",1.0),('BEHIND',1.0),('THEM ALL',1.0)] if V9 else [("THERE’S ONE",1.0),('BEHIND THEM ALL',1.0)],(190,10,8),WW*.125 if V9 else H*.13)]
TTL=text([('JUDOS PRESENTS',.42),('THE',.8),('NIGHT GUARD',1.9),('',.3),('SURVIVE UNTIL 6 AM',.46)],(176,8,6),WW*.088 if V9 else H*.085)
# ---- black and white
def gray(p):return np.asarray(p.convert('RGB').filter(ImageFilter.GaussianBlur(1.0)),np.float32)/255@np.array([.3,.55,.15],np.float32)
B={}
for k in M:
    if k[0]=='f':
        n=k[1:]
        if n[0].isdigit():B[k]=[gray(Image.open(O+f'_f_{n}.png'))] if os.path.exists(O+f'_f_{n}.png') else [np.zeros((560,560),np.float32)+.01]
        else:B[k]=[gray(Image.open(O+f's_{n}{j}.png')) for j in range(2,8)]
    elif k[0]=='r':B[k]=[gray(Image.open(O+k+'.png'))]
    else:
        pg,x,y,w=k.split();a=gray(Image.open(pg+'.png').resize((1500,1860)));B[k]=[a]
def win(a,cx,cy,w,flip=0,rot=0,out=0):
    """w pixels of picture across the frame's width"""
    N=Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8));s=w/WW;c,q=np.cos(rot)*s,np.sin(rot)*s;x=cx*N.width;y=cy*N.height;r=np.asarray(N.transform((WW,H),Image.AFFINE,(c,-q,x-c*WW/2+q*H/2,q,c,y-q*WW/2-c*H/2),Image.BICUBIC,fillcolor=out),np.float32)/255;return r[:,::-1] if flip else r
def mont(t,i):
    for j,(s,e,k) in enumerate(CUTS):
        if s<=t<e:break
    else:return np.zeros((H,WW,3),np.float32)
    u=(t-s)/(e-s);r=np.random.default_rng(j*7+3);f=B[k];n=int((t-s)*FPS)
    if e-t<1.6/FPS and j%2 and e-s>.4:return np.zeros((H,WW,3),np.float32)
    g=grain(i);jt=r.uniform(-1,1,2)*.004*((n//2)%2)
    if k[0]=='f':
        a=f[min(len(f)-1,n//3)] if len(f)>1 else f[0];Nn=a.shape[1];full=Nn*(max(WW,H)/H if not V9 else WW/H);zz=[1.0,.78,.6,.92,.7][j%5];w=(Nn*1.62*zz if not V9 else Nn*.66*(.8+.35*zz))*(1-.10*u);p=win(a,.5+jt[0],(.47 if len(f)>1 else .46)+jt[1],w,j%2,.05*((j%3)-1));q=np.quantile(a,.82);th=max(.06,q)
        m=np.clip((p-th)*26+g*.35+.5,0,1)
        while m.mean()>.36 and th<.95:th*=1.12;m=np.clip((p-th)*26+g*.35+.5,0,1)
        # keep a little of the grey, so the face stays readable
        m=np.maximum(m*.94,np.clip((p-th*.45)*1.3,0,.42)*(1 if len(f)==1 else .7))
    elif k[0]=='r':
        a=f[0];hh=a.shape[0];w=(a.shape[1]*.92 if not V9 else hh*WW/H)*(1-.07*u);cx={'r02_hush':.66 if V9 else .5,'r04_hush':.86 if V9 else .5,'r13_':.3 if V9 else .5,'r09_':.3 if V9 else .5,'r05_':.45}.get(k,.5);p=win(a,cx+jt[0],.5+jt[1],w);th=np.quantile(a,.80);m=np.clip((p-th)*(9/max(.05,th*2.2))+g*.16+.35,0,1)*.9
        k2=.33/max(.05,m.mean());m*=min(1,k2)
    else:
        _,x,y,w=k.split();x,y,w=map(float,(x,y,w));p=win(f[0],x+jt[0],y+jt[1],1500*w*(1.0 if not V9 or w>.8 else .76)*(1.06-.08*u),0,-.05,255);m=np.clip((.40-p)*9+g*.15,0,1)*.95   # white words on black
    return np.repeat(m[...,None],3,2)*np.array([.95,.94,.91])
def seg(t):
    k=[x for x in T if T[x]<=t][-1];return k,t-T[k]
def blink(t,a,b,sd):r=np.random.default_rng(int(t*12)+sd);return 1 if t<a or t>b else float(r.choice([.12,.35,1.]))
def frame(i):
    t=i/FPS;k,u=seg(t);ez=lambda a,b:float(np.clip((t-a)/b,0,1));Z0=np.zeros((H,WW,3),np.float32)
    if k=='warn':return WARN*min(ez(.1,.3),1-ez(1.85,.3))
    if k=='cut':return mont(t,i)
    if k=='quiet':
        if u<.5:return Z0
        return ONE[0]*ez(T['quiet']+.5,.25)*(1-.25*(np.random.default_rng(i).random()<.08))*(1-ez(T['fin0']-.3,.25))
    if k=='title':return np.clip(TTL*ez(T['title']+.15,.7)*(1-ez(END-.7,.6))+grain(i)[...,None]*.01,0,1)
    if k=='black':return Z0
    c,sm=None,lambda a,b,d:a+(b-a)*(lambda q:q*q*(3-2*q))(min(1,u/d))
    if k=='booth':a=sq('booth0',sm(1.0,1.16,3.8),.5,sm(.44,.47,3.8) if not V9 else .5,t);g=ez(T['booth'],.8)*(1-.25*(np.sin(t*2*np.pi*9)>.2)*(u<1.0 or 1.9<u<2.2)*0)
    elif k=='lobby':a=sq('lobby0',sm(1.02,1.22,4.2),sm(.46,.5,4),.44 if not V9 else .5,t);g=1.05
    elif k=='stage':a=sq('stage4',sm(1.0,1.1,4.4) if not V9 else 1.14,.5 if not V9 else sm(.27,.70,4.1),.47 if not V9 else .44,t);g=blink(t,T['dark']-.45,T['dark'],1)
    elif k=='dark':return grade(sq('stage3',1.1 if not V9 else 1.14,.5 if not V9 else .36,.47 if not V9 else .44,t),i,.05)
    elif k=='miss':a=sq('stage3',sm(1.1,1.5,1.8) if not V9 else sm(1.14,1.26,1.8),sm(.5,.37,1.2) if not V9 else .29,sm(.47,.55,1.2),t);g=blink(t,T['miss'],T['miss']+.2,2)
    elif k=='hallA':a=sq('hallA',sm(1.05,1.55,1.35),.52,sm(.48,.54,1.3),t);g=blink(t,T['hallB']-.5,T['hallB'],3)*(0.04 if t>T['hallB']-.16 else 1)
    elif k=='hallB':a=sq('hallB',1.0+.28*min(1,u/.9)**.6,.45,.42,t*3,2);g=1.05
    elif k=='ride':a=sq('ride',sm(1.05,1.3,1.1),sm(.44,.5,1.1),.38,t,1.5);g=1.15
    elif k=='tank':a=sq('tank',sm(1.0,1.25,1.1),.48,.5,t,1.5);g=1.1
    elif k=='gate':a=sq('boothP',sm(1.15,1.5,.9),.47,.46,t,2);g=1.25;sh=min(1,max(0,(u-.55)/.16))**2;a=a.copy();h=int(H*sh);a[:h]*=.05
    elif k=='belt':a=sq('belt1',sm(1.02,1.42,3.1),.5,sm(.47,.32,3.0),t);g=blink(t,T['shop']-.35,T['shop'],5)
    elif k=='shop':a=sq('shop',sm(1.15,1.75,.85),.49,sm(.48,.40,.85),t*2,2);g=1.3
    elif k in('fin0','l1','l2','l3','l4'):
        n={'fin0':0,'l1':1,'l2':2,'l3':3,'l4':4}[k];q=(t-T['fin0'])/(T['dead']-T['fin0']);z,cx,cy=(1.02+.06*q,.5,.48) if not V9 else (1.0+.05*q,.5,.5);a=sq('fin0',z,cx,cy,t)*ez(T['fin0'],.4)
        for m in range(1,n+1):a=np.maximum(a,sq('fin%d'%m,z,cx,cy,t)*(1.25 if m==n and u<.08 else 1))
        g=1.15
    elif k=='dead':a=sq('fin0',1.08,.5,.48,t);g=.5*(1-min(1,u/.12))
    elif k=='eyes':a=sq('finE',sm(1.1,1.35,1.0),.5,sm(.42,.36,1.),t);g=1.5*min(1,u/.5)
    elif k=='hush':sk=.012*np.exp(-u*5);a=sq('finH',1.14-.12*min(1,u/1.5)**.5,.5+sk*np.sin(t*70),.45+sk*np.cos(t*63),t);g=1.15+1.0*np.exp(-u*9)
    elif k=='close':a=sq('finC',sm(1.0,1.3,1.6),.5,.35 if not V9 else .46,t,2);g=blink(t,T['black']-.25,T['black'],8)
    elif k=='again':a=sq('booth0',sm(1.15,1.5,3),.5,.43,t);g=.42*ez(T['again'],.6)*(1 if u<2.45 else .0)*(1-.5*(np.random.default_rng(i//2).random()<.1))
    elif k=='scare':
        n=min(5,int(u*9.5));r=np.random.default_rng(i);a=sq('scr%d'%n,1.0+(.42 if V9 else .2)*u,.5+r.uniform(-.025,.025),(.5,.5,.48,.45,.42,.38)[n]+r.uniform(-.025,.025),0,0);g=1.25
        if u>.8:return np.repeat((np.clip(grain(i)*.3+.1,0,.6))[...,None],3,2)
    a=grade(a,i,g)
    for q,s in V.items():
        if CAP and q in SUB and s-.05<=t<s+D[q]+.25:m=SUB[q];a=a*(1-.88*SH[q])*(1-m)+m*np.array([.96,.94,.88])
    return np.clip(a,0,1)
if ONLY:
    L=[float(x) for x in ONLY.split(',')];k=7 if V9 else 5;sw=W_//3 if V9 else W_//2;shh=H//3 if V9 else H//2;c=Image.new('RGB',(sw*k,shh*((len(L)+k-1)//k)))
    for j,x in enumerate(L):c.paste(Image.fromarray((np.clip(frame(int(x*FPS)),0,1)*255).astype(np.uint8)).resize((sw,shh)),(j%k*sw,j//k*shh))
    c.save(f'/tmp/t_{Q}.jpg',quality=88);sys.exit()
p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{WW}x{H}','-r',str(FPS),'-i','-','-i','/home/claude/tr2/c.wav','-c:v','libx264','-preset','slow','-crf','26','-maxrate','2200k','-bufsize','4400k','-pix_fmt','yuv420p','-c:a','aac','-b:a','128k','-shortest','-movflags','+faststart',f'/home/claude/tr2/trailer-{Q}.mp4'],stdin=subprocess.PIPE)
cell=lambda f:(np.asarray(Image.fromarray(f).convert('L').resize((32,32),Image.BOX),np.float32)/255)**2.2
ev=[];lo=None;last=None;held=0
for i in range(int(END*FPS)):
    f=(np.clip(frame(i),0,1)*255).astype(np.uint8);c=cell(f)
    if lo is None:lo=c
    if ((c-lo)>.09).mean()>.17:
        ev=[e for e in ev if i-e<FPS+1]
        if len(ev)>=3 and last is not None:f=last;c=cell(f);held+=1
        else:ev.append(i);lo=c
    lo=np.minimum(lo,c);last=f;p.stdin.write(f.tobytes())
p.stdin.close();p.wait();print('trailer',Q,'held',held)
