import sys,os,subprocess,math
opt=sys.argv[1];fmt=sys.argv[2];st=[float(x) for x in sys.argv[3:]]
sys.argv=['x',fmt]
import cut
from cut import *
cut.KO=.45 if opt=='2' else .2
FB=20 if opt=='2' else 14;TOT=1800
WH=(255,255,255);BK=(0,0,0)
E=[]
# where the header (shape h) looks in the tall film: 0 top, 1 bottom
HO={('brain',12.4):'split',('draw',14.1):'split',('draw',14.2):'split',('ensan',11.2):.9,('ensan',11.1):.9,('ensan',3.6):1,('feud',9.9):.7,('feud',10.2):.7,('feud',5.55):.4,('feud',5.7):.4,('feud',6.4):.4,('oddone',11.0):1,('oddone',8.6):1,('oddone',18.1):.5,('inside',15.9):.7,('inside',8.2):.5,('inside',12.1):.7,('ouwad',11.2):.5,('ouwad',12.95):.4,('ouwad',13.4):.4,('ouwad',15.7):.4,('ouwad',6.4):.5,('floor',16.3):.5,('floor',12.0):.5,('floor',11.6):.5,('floor',4.6):1,('meme',7.0):.3,('meme',7.95):1,('meme',3.2):1,('wedding',7.95):.6,('wedding',9.4):.6,('run',4.0):.6,('run',4.6):.6,('run',2.25):.2,('run',2.3):.2,('run',.25):.8,('sports',17.1):.2,('sports',17.2):.2,('draw',1.3):.3,('draw',10.7):.5,('draw',11.0):.5,('golf',5.2):.6,('golf',5.1):.6}
def off(k,a,lg):
    if fmt!='h' or not isinstance(a,(int,float)):return 0
    if lg:return HO.get((k,a),0)
    return HO.get((k,a),1 if k in('yaard','bouta','sports','golf') and a not in(5.1,5.2,5.0,5.5,14.0,13.95,.05) else .3)
def add(L):
    b=E[-1][0]+E[-1][1] if E else 0
    for n,k,a,lg in L:E.append((b,n,k,a,off(k,a,lg),lg));b+=n
if opt=='2':
    add([(.75,'BLACK',0,0),(3.5,'yaard',0.05,0),(2.75,'run',.25,0),(1,'run',2.3,0),(4,'CARD',['Then somebody','opened JUDOS.'] if fmt=='w' else ['Then','somebody','opened JUDOS.'],0)])
    add([(2,'CARD',['Families','fell apart.'],0),(2,'feud',5.55,0),(1.5,'feud',9.9,0),(1.5,'feud',14.4,1)])
    add([(2,'CARD',['Trust','was broken.'],0),(2,'oddone',11.0,0),(1.5,'oddone',20.4,1),(2,'inside',15.9,0),(1.5,'inside',20.7,1)])
    add([(2,'CARD',['Nobody','felt safe.'],0),(2,'ouwad',11.2,0),(1.5,'ouwad',12.95,0),(1.5,'ouwad',15.7,1)])
    add([(2,'CARD',['Art','was attempted.'],0),(1.5,'draw',1.3,0),(1.5,'draw',7.0,0),(1.5,'draw',10.7,0),(1.5,'draw',14.1,1)])
    add([(2,'CARD',['A cake','was stolen.'],0),(2,'wedding',4.4,0),(1.75,'wedding',7.95,0),(1.75,'wedding',19.2,0),(1.5,'wedding',21.3,1)])
    add([(.5,'kart',(12.1,16.3),0),(.5,'kart',(17.0,19.0),0),(1,'kart','LOGO',1),
     (.5,'golf',5.2,0),(.5,'golf',14.0,0),(1,'golf',17.2,1),(.5,'sports',11.3,0),(.5,'sports',15.6,0),(1,'sports',17.1,1),
     (.5,'yaard',5.2,0),(.5,'yaard',8.3,0),(1,'yaard',15.0,1),(.5,'bouta',5.1,0),(.5,'bouta',9.2,0),(1,'bouta',15.9,1),
     (.5,'ensan',8.7,0),(.5,'ensan',11.2,0),(1,'ensan',13.8,1),(.5,'brain',5.5,0),(.5,'brain',9.1,0),(1,'brain',12.4,1),
     (1,'meme',7.0,0),(1,'meme',12.5,1),(1,'floor',12.0,0),(1,'floor',16.3,1),(1,'run',4.0,0),(1,'run',13.2,1)])
    add([(.5,k,t,0) for k,t in(('kart',(14.8,13.4)),('golf',2.4),('floor',11.6),('yaard',12.7),('feud',6.4),('ouwad',13.4),('wedding',9.4),('bouta',5.5))])
    add([(4,'CARD',['They were never','good friends again.'] if fmt=='w' else ['They were','never good','friends again.'],0),(2,'meme',7.95,0),(1.5,'meme',9.9,0),(2,'CARD',['Same time','tomorrow?'],0),(4.5,'LOGO2',0,0)])
else:
    V=[('kart','RACE',(0x26,0x2A,0xE8),[(13.1,16.3),(17.0,19.0),(14.8,18.1)]),('bouta','GRAB',(0x1A,0x7D,0xFF),[6.2,5.0,9.2]),('golf','SWING',(0x2E,0x8E,0x2B),[2.1,5.1,13.95]),('yaard','FALL',(0xE0,0x28,0x5A),[5.1,8.2,12.6]),('run','RUN',(0x1A,0xC2,0xFF),[3.7,2.25,4.6]),('sports','SMASH',(0x4D,0x7A,0xFF),[11.2,8.2,15.5]),
     ('ensan','THINK',(0xA8,0x6F,0xFF),[3.6,8.6,11.1]),('feud','SHOUT',(0x3F,0xD2,0xFF),[6.0,5.7,10.2]),('brain','MELT',(0xE0,0x2A,0x7A),[5.4,7.0,9.1]),('draw','DRAW',(0xD8,0x3F,0x1B),[4.0,7.1,11.0]),('meme','LAUGH',(0x14,0x14,0x14),[7.0,9.9,3.2]),('floor','DUEL',(0xFF,0xE0,0x6F),[8.0,4.6,12.0]),
     ('oddone','LIE',(0x3C,0x2B,0xFF),[11.0,8.6,18.1]),('inside','SUSPECT',(0xD6,0xE6,0xE9),[12.1,8.2,15.9]),('ouwad','HIDE',(0x03,0x08,0x0A),[1.0,6.4,12.95]),('wedding','STEAL',(0x7F,0x44,0xF2),[8.3,4.5,19.3])]
    LG=dict(kart='LOGO',bouta=15.9,golf=17.2,yaard=15,run=13.2,sports=17.2,ensan=13.8,feud=14.5,brain=12.4,draw=14.2,meme=12.5,floor=16.3,oddone=20.5,inside=20.9,ouwad=15.7,wedding=21.3)
    add([(4,'ASK',0,0),(4,'EYE',0,0)])
    for k,w,c,t in V:add([(2,'VERB',(k,w,c,t[0]),0),(1,k,t[1],0),(1,k,t[2],0),(2,k,LG[k],1)])
    add([(12,'GRID',0,0),(12.572,'LOGO3',0,0)])
print(opt,fmt,E[-1][0]+E[-1][1],(E[-1][0]+E[-1][1])*FB)
def vig():
    y,x=np.mgrid[0:H,0:W];d=np.sqrt(((x-W/2)/(W*.62))**2+((y-H/2)/(H*.62))**2);return cv2.merge([np.clip(255*(1.12-.45*d**2),90,255).astype(np.uint8)]*3)
VG=vig()
def f2(c,face,size):c.select_font_face(face);c.set_font_size(size)
def spaced(c,s,size,sp):
    f2(c,'Cinzel',size);return [(ch,c.text_extents(ch)[4]+sp*size) for ch in s]
def epic(L,t,dur,im=None,yc=.5,fsk=1):
    sf=C.ImageSurface(C.FORMAT_ARGB32,W,H);c=C.Context(sf)
    if fmt=='w' and im is None and sum(map(len,L))<20:L=[' '.join(L)]
    sp=.07;ws=[sum(a for _,a in spaced(c,l,100,sp)) for l in L]
    fs=min(W*(.80 if fmt=='w' else .86)/max(ws)*100,H*(.17 if fmt=='w' else .09))*fsk
    c.translate(W/2,H*yc);z=1+.035*t;c.scale(z,z);n=0
    for i,l in enumerate(L):
        g=spaced(c,l,fs,sp);x=-sum(a for _,a in g)/2;y=(i-(len(L)-1)/2)*fs*1.35+fs*.35
        for wd in l.split(' '):
            q=ease((t-.05-n*.13)/.35);n+=1;hot=wd=='JUDOS.'
            f2(c,'Cinzel',fs)
            for ch in wd:
                c.set_source_rgba(*( (1,.85,.24) if hot else (.95,.92,.86)),q);c.move_to(x,y);c.show_text(ch);c.new_path();x+=c.text_extents(ch)[4]+sp*fs
            x+=c.text_extents(' ')[4]+sp*fs
    o=np.frombuffer(sf.get_data(),np.uint8).reshape(H,W,4);m=o[:,:,3:].astype(np.uint16)
    if im is None:im=np.zeros((H,W,3),np.uint8);im[:]=(8,6,6)
    else:
        sh=cv2.GaussianBlur(cv2.resize(o[:,:,3],(W//4,H//4)),(0,0),5);sh=cv2.merge([cv2.resize(sh,(W,H))]*3);im=cv2.subtract(im,cv2.convertScaleAbs(sh,alpha=1.5))
    r=(o[:,:,:3]+(im.astype(np.uint16)*(255-m)+127)//255).astype(np.uint8)
    k=min(1,(dur-t)/.12);return r if k>=1 else cv2.convertScaleAbs(r,alpha=max(0,k))
GL={}
def glyph(w):
    if w in GL:return GL[w]
    big=C.ImageSurface(C.FORMAT_A8,8,8);c=C.Context(big);f2(c,'Anton',100);e=c.text_extents(w);tw_,th=e[2],e[3]
    sx=W*.95/tw_;sy=H*(.88 if fmt=='w' else .68)/th
    if sy>sx*2.7:sy=sx*2.7
    if sx>sy*1.8:sx=sy*1.8
    GL[w]=(sx,sy,e);return GL[w]
def verb(a,t,dur):
    k,w,bg,ts=a;im=raw((0,0,k,ts,.45 if fmt=='h' else 0,0),t);im=cv2.convertScaleAbs(im,alpha=1.25 if k in('oddone','ouwad') else 1);sx,sy,e=glyph(w)
    p=t/dur;pop=back(t/.18);z=(.55+.45*pop)*(1+.05*p)
    if p>.80:z*=1+14*((p-.80)/.20)**3
    sf=C.ImageSurface(C.FORMAT_A8,W,H);c=C.Context(sf);f2(c,'Anton',100);cy=H*.5
    # the zoom goes through a stem of the first letter
    ax=W/2;ay=cy
    if p>.80:ax=W/2-sx*e[2]/2+sx*7;ay=cy
    c.translate(ax,ay);c.scale(z,z);c.translate(-ax,-ay);c.translate(W/2-sx*(e[0]+e[2]/2),cy-sy*(e[1]+e[3]/2));c.scale(sx,sy);c.move_to(0,0);c.text_path(w);c.fill()
    m=np.frombuffer(sf.get_data(),np.uint8).reshape(H,sf.get_stride())[:,:W];b=np.zeros_like(im);b[:]=bg
    if p>.93:
        m=cv2.max(m,int(255*(p-.93)/.07))
    m3=cv2.merge([m]*3).astype(np.uint16)
    return ((im.astype(np.uint16)*m3+b.astype(np.uint16)*(255-m3)+127)//255).astype(np.uint8)
def ask(t):
    sf=surf();c=C.Context(sf);rgb(c,YEL);c.paint();L=['What are','we playing?'];fs=min(W*.84/(tw(c,L[1],100)/100),H*.24);b=FB/30
    for i,l in enumerate(L):
        x=-tw(c,l,fs)/2;y=H*.5+(i-.5)*fs*1.08+fs*.35
        for j,wd in enumerate(l.split(' ')):
            a=back((t-(i*2+j)*b*.5)/.2)
            w=tw(c,wd,fs)
            if a>0:c.save();c.translate(W/2+x+w/2,y-fs*.35);c.scale(a,a);c.rotate((1-a)*.2);txt(c,wd,-w/2,fs*.35,fs,INK);c.restore()
            x+=tw(c,wd+' ',fs)
    return toimg(sf)
def eye(t,dur):
    sf=surf();c=C.Context(sf);rgb(c,YEL);c.paint();b=FB/30;r=min(W,H)*.36*back(t/.3);cx,cy=W/2,H/2
    if r>1:
        rgb(c,INK);c.arc(cx,cy,r*1.17,0,7);c.fill();c.set_source_rgb(1,.902,0);c.arc(cx,cy,r,0,7);c.fill()
        K=[(0,0),(-.42,.08),(.42,.08),(0,0),(0,0)];i=min(3,int(t/b));q=ease((t-i*b)/.16);u=K[max(0,i-1)] if i else K[0];v=K[i];lx=(u[0]+(v[0]-u[0])*q)*r;ly=(u[1]+(v[1]-u[1])*q)*r
        g=max(0,(t-(dur-.42))/.42);rgb(c,V[0][2] if g>.0 else INK)
        pr=.34*r+(math.hypot(W,H)*.6)*g**3
        rgb(c,tuple(int(INK[j]+(V[0][2][j]-INK[j])*min(1,g*1.6)) for j in range(3)));c.arc(cx+lx*(1-g),cy+ly*(1-g),pr,0,7);c.fill()
        bl=blinkat(t,(b*2.75,))
        if bl>0:c.save();c.arc(cx,cy,r+1,0,7);c.clip();rgb(c,INK);c.rectangle(cx-r,cy-r,2*r,2*r*bl);c.fill();c.restore()
    return toimg(sf)
ORD=[0,5,10,15,3,6,9,12,1,4,11,14,2,7,8,13]
def grid(t,dur):
    b=FB/30;im=np.zeros((H,W,3),np.uint8);im[:]=INK
    # one, then four, then all sixteen
    n=1 if t<b*1.0 else 2 if t<b*2 else 4
    tw_,th=W//n,H//n
    for i in range(n*n):
        k,w,c,ts=V[(i*5+ (0 if n==4 else 3))%16] if n<4 else V[ORD.index(i)]
        t0=0 if n<4 else ORD.index(i)*b/8
        if n==4 and t<b*2+t0*.9:continue
        a=(ts[0] if t<b*4 else ts[2] if t<b*8 else ts[1])
        tt=(t-(0 if t<b*4 else b*4 if t<b*8 else b*8))
        if k=='kart':f=src(k,'g').at(a[0]+tt)
        else:f=src(k,'g').at(a+tt)
        g=cover(f,tw_-6,th-6,.5,.4);y,x=(i//n)*th+3,(i%n)*tw_+3;im[y:y+th-6,x:x+tw_-6]=g
    if t>b*4:
        im=cv2.convertScaleAbs(im,alpha=.62);u=t-b*4;q=back(u/.2)
        sf=C.ImageSurface(C.FORMAT_ARGB32,W,H);c=C.Context(sf);l='Everything.';fs=W*(.82 if fmt!='w' else .66)/(tw(c,l,100)/100);w=tw(c,l,fs)
        c.translate(W/2,H/2);c.scale(max(.01,q)*(1+.03*u),max(.01,q)*(1+.03*u));rgb(c,INK);c.set_line_join(C.LINE_JOIN_ROUND);c.set_line_width(fs*.2);c.move_to(-w/2,fs*.35);c.text_path(l);c.stroke();txt(c,l,-w/2,fs*.35,fs,YEL)
        o=np.frombuffer(sf.get_data(),np.uint8).reshape(H,W,4);m=o[:,:,3:].astype(np.uint16);im=(o[:,:,:3]+(im.astype(np.uint16)*(255-m)+127)//255).astype(np.uint8)
    return im
def endlogo(t,line,pv=None):
    sf=surf();c=C.Context(sf);rgb(c,YEL);c.paint();ex=logo(c,CY,9 if pv is not None else t,lookat(t-.6),blinkat(t,(2.3,2.5)))
    fs=min(W*.8/(tw(c,line,100)/100),LS*.36);a=back((t-.95)/.35)
    if a>0:w=tw(c,line,fs);c.save();c.translate(W/2,CY+LS*.5+fs*1.35);c.scale(a,a);txt(c,line,-w/2,fs*.35,fs,(0xE6,0x50,0x64));c.restore()
    im=toimg(sf)
    if pv is not None and t<.45:
        q=1-ease(t/.45);r=LS*.13+math.hypot(W,H)*.75*q**2;m=np.zeros((H,W),np.uint8);cv2.circle(m,(int(ex*16),int(CY*16)),int(r*16),255,-1,cv2.LINE_AA,4);m3=cv2.merge([m]*3).astype(np.uint16)
        im=((pv.astype(np.uint16)*m3+im.astype(np.uint16)*(255-m3)+127)//255).astype(np.uint8)
    return im
def frame(i):
    bt=i/FB
    for j,e in enumerate(E):
        if bt<e[0]+e[1]-1e-6:break
    t=(i-round(e[0]*FB))/30;k=e[2];dur=e[1]*FB/30
    if k=='BLACK':return np.zeros((H,W,3),np.uint8)
    if k=='CARD':return epic(e[3],t,dur)
    if k=='LOGO2':return endlogo(t,'Yalla, who\u2019s playing?')
    if k=='LOGO3':return endlogo(t,'Yalla.',grid(12*FB/30-.034+t,0) if t<.45 else 0)
    if k=='ASK':return ask(t)
    if k=='EYE':return eye(t,dur)
    if k=='VERB':return verb(e[3],t,dur)
    if k=='GRID':return grid(t,dur)
    im=raw(e,t)
    if opt=='2':
        z=1+(.03*t if not e[5] else 0)+(.08*max(0,1-t/.2)**3 if 52<=e[0]<76 else 0)
        if k=='kart' or e[5]:z=1+(.08*max(0,1-t/.2)**3 if 52<=e[0]<76 else 0)
    else:z=1+(.13 if e[5] else .09)*max(0,1-t/.2)**3
    if z>1.0005:im=cv2.warpAffine(im,np.float32([[z,0,W/2*(1-z)],[0,z,H*(.3 if e[5] else .45)*(1-z)]]),(W,H),flags=cv2.INTER_LINEAR)
    if opt=='2':
        if e[0]<80:im=cv2.multiply(im,VG,scale=1/255)
        if j==1:
            im=cv2.convertScaleAbs(im,alpha=ease(t/.7)) if t<.7 else im
            if t>.5:im=epic(['They were','good friends.'] if fmt!='w' else ['They were good friends.'],t-.5,dur-.5+1,im,.17 if fmt!='w' else .82,1)
        elif not 52<=e[0]<76 and e[0]>8 and e[0]<80 and dur-t<.1:im=cv2.convertScaleAbs(im,alpha=max(0,(dur-t)/.1)) if E[j+1][2]=='CARD' else im
    return im
if st:
    for x in st:cv2.imwrite(f'/home/claude/work/a{opt}_{fmt}_{x:06.2f}.jpg',frame(int(round(x*FB))))
else:
    out=f'/home/claude/work/alt{opt}{fmt}.part.mp4'
    p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','30','-i','-','-c:v','libx264','-preset','medium','-crf','26' if fmt=='h' else '22','-maxrate','1500k' if fmt=='h' else '2600k','-bufsize','4000k','-pix_fmt','yuv420p','-vf','scale=out_color_matrix=bt709:out_range=tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',out],stdin=subprocess.PIPE)
    for i in range(TOT):p.stdin.write(cv2.cvtColor(frame(i),cv2.COLOR_BGR2RGB).tobytes())
    p.stdin.close();assert p.wait()==0;os.rename(out,out.replace('.part',''))
