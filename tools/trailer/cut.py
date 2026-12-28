# Trailer 1: list E is the edit. python3 cut.py v|w|h draws it, score.py makes the music. Trailers 2 and 3: python3 alt.py 2|3 v|w|h, with s2.py and s3.py
import cv2,numpy as np,cairocffi as C,math,sys,subprocess,os
fmt=sys.argv[1]; stills=[float(x) for x in sys.argv[2:]]
W,H={'v':(640,1136),'w':(1108,512),'h':(640,900)}[fmt]
KO=0;R='/home/claude/reel-duel/img/';FB=15
YEL=(0x3D,0xD9,0xFF) # bgr
INK=(0x14,0x14,0x14)
s='w' if fmt=='w' else 'v'
class Src:
    def __init__(o,p):o.c=cv2.VideoCapture(p);o.fps=o.c.get(5);o.i=-1;o.f=None
    def at(o,t):
        k=int(t*o.fps+1e-4)
        if k<o.i or k>o.i+90: o.c.set(cv2.CAP_PROP_POS_FRAMES,k);o.i=k-1
        while o.i<k:
            ok,f=o.c.read();o.i+=1
            if ok:o.f=f
        return o.f
SR={}
def src(k,tag=''):
    if (k,tag) not in SR: SR[k,tag]=Src({'kart':R+'kart/intro.mp4','town':R+'judesville.mp4'}.get(k,f'{R}films/{k}-{s}.mp4'))
    return SR[k,tag]
def wide(k):
    if (k,'w') not in SR:SR[k,'w']=Src(f'{R}films/{k}-w.mp4')
    return SR[k,'w']
def cover(im,w,h,cx=.5,cy=.5):
    ih,iw=im.shape[:2];k=max(w/iw,h/ih);cw,ch=w/k,h/k
    x=(iw-cw)*cx;y=(ih-ch)*cy
    M=np.float32([[k,0,-x*k],[0,k,-y*k]])
    return cv2.warpAffine(im,M,(w,h),flags=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
def strips(a,b,cxa=.5,cxb=.5):
    h2=H//2;o=np.vstack([cover(a,W,h2,cxa),cover(b,W,h2,cxb)])
    y=h2;d=26
    cv2.fillPoly(o,[np.array([[0,y+d-7],[W,y-d-7],[W,y-d+7],[0,y+d+7]])],YEL,cv2.LINE_AA)
    return o
def slant(a,b,cxa,cxb):
    # two pictures with a slanted yellow line between them
    h2=H//2;d=26;A=cover(a,W,h2+d,cxa);B=cover(b,W,h2+d,cxb);o=np.zeros((H,W,3),np.uint8);o[:h2+d]=A
    m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[np.array([[0,h2+d],[W,h2-d],[W,H],[0,H]])],255)
    bb=np.zeros_like(o);bb[H-(h2+d):]=B;cv2.copyTo(bb,m,o)
    cv2.fillPoly(o,[np.array([[0,h2+d-7],[W,h2-d-7],[W,h2-d+7],[0,h2+d+7]])],YEL,cv2.LINE_AA);return o
# beat, length, kind, args, header offset (0 top .. 1 bottom), logo?
E=[(0,5,'wedding',.35,.0,0),(5,3,'wedding',4.2,.0,0),(8,4,'TITLE',0,0,0)]
def add(L):
    b=E[-1][0]+E[-1][1]
    for n,k,t,o,lg in L:E.append((b,n,k,t,o,lg));b+=n
add([(1,'kart',(12.1,16.3),0,0),(1,'kart',(13.1,14.2),0,0),(1,'kart',(14.8,18.1),0,0),(1,'kart',(16.0,13.4),0,0),(1,'kart',(17.0,15.2),0,0),(1,'kart',(19.0,17.4),0,0),(2,'kart','LOGO',0,1)])
add([(1,'bouta',5.0,.5,0),(1,'bouta',6.2,1,0),(2,'bouta',15.8,0,1)])
add([(1,'yaard',4.4,.0,0),(1,'yaard',5.2,.6,0),(2,'yaard',14.95,0,1)])
add([(.5,'golf',2.2,.9,0),(.5,'golf',5.2,.6,0),(1,'golf',13.95,0,0),(2,'golf',17.1,0,1)])
add([(1,'run',2.2,.2,0),(1,'run',3.9,.6,0),(2,'run',13.1,0,1)])
add([(.5,'sports',8.3,.8,0),(.5,'sports',11.3,.8,0),(.5,'sports',12.3,.8,0),(.5,'sports',15.6,.8,0),(2,'sports',17.1,.2,1)])
add([(1,'ensan',8.6,0,0),(1,'ensan',11.1,.9,0),(2,'ensan',13.7,.1,1)])
add([(1,'feud',6.05,.3,0),(1,'feud',10.2,.7,0),(2,'feud',14.4,0,1)])
add([(1,'brain',5.4,.5,0),(1,'brain',9.0,.7,0),(2,'brain',12.35,'split',1)])
add([(1,'draw',7.1,0,0),(1,'draw',11.0,.5,0),(2,'draw',14.1,'split',1)])
add([(1,'meme',7.0,.3,0),(1,'meme',10.0,0,0),(2,'meme',12.4,.1,1)])
add([(1,'floor',8.0,.5,0),(1,'floor',12.0,.5,0),(2,'floor',16.2,.5,1)])
add([(2,'CARD',('Trust','nobody.',INK,(255,255,255)),0,0)])
add([(2,'oddone',11.0,1,0),(2,'oddone',18.0,.5,0),(2,'oddone',20.4,0,1)])
add([(2,'inside',8.2,.5,0),(2,'inside',15.9,.7,0),(2,'inside',20.7,.2,1)])
add([(2,'ouwad',11.9,.5,0),(1.5,'ouwad',12.95,.4,0),(.5,'BLACK',0,0,0),(2,'ouwad',15.6,.4,1)])
add([(2,'wedding',19.2,.1,0),(2,'wedding',6.4,.2,0),(2,'wedding',8.3,.6,0),(2,'wedding',21.2,0,1)])
add([(2,'CARD',('Invite','everybody.',YEL,INK),0,0)])
add([(4/3,'town',(0.3,3.6),0,0),(4/3,'town',(4.6,6.6),0,0),(4/3,'town',(9.6,1.2),0,0)])
add([(.5,'kart',(19.6,13.0),0,0),(.5,'yaard',8.6,1,0),(.5,'draw',11.6,.4,0),(.5,'wedding',9.0,.6,0),(.5,'bouta',5.4,.5,0),(.5,'floor',12.4,.5,0),(.5,'brain',6.2,.5,0),(.5,'run',4.6,.6,0)])
add([(8,'END',0,0,0)])
TOTAL=int(round((E[-1][0]+E[-1][1])*FB))
# ---------- drawing
FACE=None
def surf():return C.ImageSurface(C.FORMAT_RGB24,W,H)
def toimg(sf):return np.frombuffer(sf.get_data(),np.uint8).reshape(H,sf.get_stride()//4,4)[:,:W,:3].copy()
def rgb(c,b):c.set_source_rgb(b[2]/255,b[1]/255,b[0]/255)
def back(t):
    if t<=0:return 0
    if t>=1:return 1
    return 1+2.4*(t-1)**3+1.4*(t-1)**2
def ease(t):t=min(1,max(0,t));return t*t*(3-2*t)
def txt(c,st,x,y,size,col):
    c.select_font_face('Archivo Black');c.set_font_size(size);rgb(c,col);c.move_to(x,y);c.show_text(st);c.new_path()
def tw(c,st,size):c.select_font_face('Archivo Black');c.set_font_size(size);return c.text_extents(st)[4]
LS=min(W*.80/3.36,H*.34) # letter size
def layout(c,cy):
    f=LS;k=-.04*f;wJ,wU,wD,wS=[tw(c,x,f) for x in 'JUDS'];e=.78*f;tot=wJ+wU+wD+wS+4*k+e+.10*f
    x=(W-tot)/2;P=[];
    for ch,w in (('J',wJ),('U',wU),('D',wD)):P.append((ch,x,w));x+=w+k
    x+=.05*f+.0;P.append(('O',x+e/2,e));x+=e+.05*f+k*.2;P.append(('S',x,wS));return P
def logo(c,cy,t,look,blink,hole=False):
    P=layout(c,cy);f=LS;base=cy+f*.345
    for i,(ch,x,w) in enumerate(P):
        a=back((t-(0,.06,.12,.2,.28)[i])/.32)
        if a<=0:continue
        mid=x if ch=='O' else x+w/2
        c.save();c.translate(mid,cy+(1-a)*f*.9);c.scale(max(.02,a),max(.02,a));c.translate(-mid,-cy)
        if ch=='O':
            r=.39*f;rgb(c,INK);c.arc(x,cy,r+.07*f,0,7);c.fill()
            c.set_source_rgb(1,.902,0);c.arc(x,cy,r,0,7);c.fill()
            if blink<1:
                rgb(c,INK);c.arc(x+look[0]*f,cy+look[1]*f,.13*f,0,7);c.fill()
            if blink>0:
                c.save();c.arc(x,cy,r+.5,0,7);c.clip();rgb(c,INK);c.rectangle(x-r-1,cy-r-1,2*r+2,(2*r+2)*blink);c.fill();c.restore()
        else:txt(c,ch,x,base,f,INK)
        c.restore()
    return P[3][1]
def lookat(t):
    K=[(0,0,0),(.5,0,0),(.7,-.2,.05),(.95,-.2,.05),(1.15,.2,.05),(1.4,.2,.05),(1.6,0,0),(9,0,0)]
    for (a,x,y),(b,u,v) in zip(K,K[1:]):
        if t<b:q=ease((t-a)/(b-a));return x+(u-x)*q,y+(v-y)*q
    return 0,0
def blinkat(t,ts):
    return max([max(0,1-abs(t-q)/.09) for q in ts]+[0])
CY=H*(.40 if fmt=='h' else .46)
def title(t,end=False):
    sf=surf();c=C.Context(sf);rgb(c,YEL);c.paint()
    if end:
        ex=logo(c,CY,9 ,(lookat(t-.5)),blinkat(t,(2.5,2.72)))
        L='Yalla, who\u2019s playing?';fs=min(W*.86/ (tw(c,L,100)/100),LS*.36);a=back((t-.75)/.35)
        if a>0:
            w=tw(c,L,fs);y=CY+LS*.5+fs*1.35;c.save();c.translate(W/2,y);c.scale(a,a);txt(c,L,-w/2,fs*.35,fs,(0xE6,0x50,0x64));c.restore()
    else: ex=logo(c,CY,t+.06,lookat(t),blinkat(t,(1.5,)))
    return toimg(sf),ex
def card(a,t):
    l1,l2,bg,fg=a;sf=surf();c=C.Context(sf);rgb(c,bg);c.paint()
    if fmt=='w':
        L=[(l1+' '+l2)];fs=W*.78/(tw(c,L[0],100)/100)
    else:L=[l1,l2];fs=W*.84/(tw(c,l2,100)/100)
    z=1+.05*t
    c.translate(W/2,CY);c.scale(z,z)
    n=0
    for i,l in enumerate(L):
        y=(i-(len(L)-1)/2)*fs*1.05+fs*.35;x=-tw(c,l,fs)/2
        for wd in l.split(' '):
            q=ease((t-n*.18+.05)/.1);n+=1
            if q>0:c.save();c.translate(0,(1-q)*fs*.25);txt(c,wd,x,y,fs,fg if q>=1 else tuple(int(bg[j]+(fg[j]-bg[j])*q) for j in range(3)));c.restore()
            x+=tw(c,wd+' ',fs)
    return toimg(sf)
def townword(im,t):
    sf=C.ImageSurface(C.FORMAT_ARGB32,W,H);c=C.Context(sf);L='Judosville';fs=W*(.52 if fmt=='w' else .84)/(tw(c,L,100)/100);a=back(t/.3)
    if a<=0:return im
    w=tw(c,L,fs);y=H*.8 if fmt=='w' else (H*.5)
    c.translate(W/2,y);c.scale(a,a);c.select_font_face('Archivo Black');c.set_font_size(fs);c.set_line_join(C.LINE_JOIN_ROUND);c.set_line_width(fs*.2);rgb(c,INK);c.move_to(-w/2,fs*.35);c.text_path(L);c.stroke();c.move_to(-w/2,fs*.41);c.text_path(L);c.stroke();txt(c,L,-w/2,fs*.35,fs,(255,255,255))
    o=np.frombuffer(sf.get_data(),np.uint8).reshape(H,W,4);m=o[:,:,3:].astype(np.uint16)
    return (o[:,:,:3]+(im.astype(np.uint16)*(255-m)+127)//255).astype(np.uint8)
def raw(e,t):
    b,n,k,a,o,lg=e
    if k=='kart':
        if a=='LOGO':
            f=src(k).at(20.9+KO+t)
            return cover(f,W,H) if fmt=='w' else slant(f[:,:585],f[:,520:],0,1)
        return cover(src(k).at(a[0]+t),W,H) if fmt=='w' else slant(src(k,'a').at(a[0]+t),src(k,'b').at(a[1]+t),.5,.5)
    if k=='town':
        im=cover(src(k).at(a[0]+t),W,H,.5,.35) if fmt=='w' else slant(src(k,'a').at(a[0]+t),src(k,'b').at(a[1]+t),.5,.5)
        return townword(im,(b-94)*.5+t)
    if fmt=='h' and o=='split':
        f=wide(k).at(a+t);return slant(f[:,:600],f[80 if k=='draw' else 0:,508:],.0,1)
    f=src(k).at(a+t)
    if fmt!='h':return cover(f,W,H)
    if o=='pad':
        g=cv2.resize(f,(int(640*H/1136),H),interpolation=cv2.INTER_AREA);p=W-g.shape[1];return cv2.copyMakeBorder(g,0,0,p//2,p-p//2,cv2.BORDER_REFLECT_101)
    y=int(o*(1136-H));return f[y:y+H]
def frame(i):
    bt=i/FB
    for j,e in enumerate(E):
        if bt<e[0]+e[1]-1e-6:break
    t=(i-round(e[0]*FB))/30;k=e[2]
    if k=='TITLE':
        im,ex=title(t);iris=t-1.62
        if iris>0:
            q=(iris/.38);r=LS*.13+(math.hypot(W,H)-LS*.13)*q**2.6
            nx=raw(E[j+1],0);m=np.zeros((H,W),np.uint8);cv2.circle(m,(int(ex*16),int(CY*16)),int(r*16),255,-1,cv2.LINE_AA,4)
            m3=cv2.merge([m]*3).astype(np.uint16);im=((nx.astype(np.uint16)*m3+im.astype(np.uint16)*(255-m3)+127)//255).astype(np.uint8)
        return im
    if k=='END':
        im,ex=title(t,True)
        if t<.42:
            q=1-ease(t/.42);r=LS*.13+(math.hypot(W,H)*.75)*q**2;pv=raw(E[j-1],.25+t*.5)
            m=np.zeros((H,W),np.uint8);cv2.circle(m,(int(ex*16),int(CY*16)),int(r*16),255,-1,cv2.LINE_AA,4);m3=cv2.merge([m]*3).astype(np.uint16)
            im=((pv.astype(np.uint16)*m3+im.astype(np.uint16)*(255-m3)+127)//255).astype(np.uint8)
        return im
    if k=='CARD':return card(e[3],t)
    if k=='BLACK':return np.zeros((H,W,3),np.uint8)
    im=raw(e,t);dark=64<=e[0]<84
    if not dark and e[0]>=8:
        z=1+(.13 if e[5] else .07)*max(0,1-t/.2)**3+(0 if e[5] else .02*t)
    else:z=1+.025*t
    if z>1.0005:
        cy=H*.3 if e[5] else H*.45
        im=cv2.warpAffine(im,np.float32([[z,0,W/2*(1-z)],[0,z,cy*(1-z)]]),(W,H),flags=cv2.INTER_LINEAR)
    return im
if __name__=='__main__':
    if stills:
        for x in stills:cv2.imwrite(f'/home/claude/work/f_{fmt}_{x:05.1f}.jpg',frame(int(round(x*FB))))
    else:
        crf={'v':'23','w':'22','h':'26'}[fmt];out=f'/home/claude/work/{fmt}.part.mp4'
        p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','30','-i','-','-c:v','libx264','-preset','slow','-crf',crf,'-maxrate','2600k' if fmt!='h' else '1500k','-bufsize','4000k','-pix_fmt','yuv420p','-vf','scale=out_color_matrix=bt709:out_range=tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart',out],stdin=subprocess.PIPE)
        for i in range(TOTAL):p.stdin.write(cv2.cvtColor(frame(i),cv2.COLOR_BGR2RGB).tobytes())
        p.stdin.close();assert p.wait()==0;os.rename(out,f'/home/claude/work/{fmt}.mp4');print(fmt,TOTAL/30)
