from circus import *
import halls as H
import sys
OUT='/home/claude/sheet/idea_'
def go(n,f,c,ex=.6,fov=72,fog=0):
    if sys.argv[1:] and n not in sys.argv[1:]:return
    reset(20,960,600);rn.seed(3);cast.rnd.seed(7);f();cam(c[0],c[1],fov);shoot(OUT+n+'.png',ex);print('IDEA',n,flush=True)
def torch(p,to,e=900,cone=46):lamp('SPOT',p,to,'#fff0d0',e,.05,cone,.7);world((.02,.03,.05),.12)
def tilt(a_,b_,x,y0,y1,z=3,s=1,push=None):
    n=int((y1-y0)/.16)
    for i in range(n):
        y=y0+.16*i;w=.05*math.sin(i*1.3);k=0
        pts=[]
        for zz in(z,z*.72,z*.5,z*.28,0):
            k=0
            if push:
                for(py,pz,r,d) in push:k=max(k,d*math.exp(-((y-py)/r)**2-((zz-pz)/(r*1.3))**2))
            pts.append((x-s*(k+w*(1-zz/z)),y,zz))
        tube(pts,.11,(a_,b_)[(i//5)%2],res=5)
def ground():box((30,40,.1),M('dirt','#4a3a28','#2a2016',rough=.95,bump=1,bs=20,stain=.8),None,(0,8,-.05),b=0);[tube([(x,y,.01),(x+.1,y+.1,.012)],.004,M('straw','#8a7038'),res=1) for x,y in[(rn.uniform(-1.3,1.3),rn.uniform(0,7)) for _ in range(160)]]
def mirrors():
    ground();m=M('mir','#dfe6e4','#c4ccc8',rough=.03,metal=1,grime=.25,stain=.35,stc='#1a1410',bump=0);g=GOLD();r=RED()
    def pan(x,y,a):
        e=E(None,(x,y,0),(0,0,a));box((1.1,.03,2.5),m,e,(0,0,1.35),b=0);[box((.07,.09,2.7),g,e,(k*.57,0,1.35),b=.015) for k in(-1,1)];box((1.2,.1,.14),r,e,(0,0,2.68),b=.02);box((1.2,.1,.12),r,e,(0,0,.06),b=.02);[ell(.035,emit('mb','#ffb060',7 if (i*7+int(y*3))%3 else .2),e,(-.45+.3*i,-.07,2.68)) for i in range(4)]
    for i in range(6):pan(-1.25-.1*(i%2),.5+1.12*i,90+(14 if i%2 else -12));pan(1.25+.1*(i%2),.5+1.12*i,90+(-13 if i%2 else 15))
    pan(-.5,7.0,24);pan(.62,7.1,-20)
    NN.n_hush(loc=(.35,4.9,0));torch((.25,-.5,1.5),(.1,4.8,1.4),1100)
    lamp('POINT',(0,5.6,2.4),col='#a04030',e=30,size=.2)
def back():
    ground();a_,b_=cv();rail=STEEL();F=[('#6a1c1c','#3a1010'),('#c8a23e','#8a6a1e'),('#2c4a5a','#182a34'),('#8a8272','#565042'),('#3a2a4a','#221830')]
    for s in(-1,1):
        cyl(.03,.03,9,rail,None,(s*.95,4,2.15),(90,0,0))
        for i in range(15):
            y=.7+.5*i
            if s==1 and i==5:continue
            c=F[(i*3+(s>0))%5];cl=M('cl%d'%((i*3+(s>0))%5),*c,rough=.9,fab=1,stain=.7,sheen=.2);e=E(None,(s*.97,y,0),(rn.uniform(-3,3),0,rn.uniform(-16,16)))
            tube([(0,0,2.2),(0,0,2.05)],.008,rail,e);ell((.3,.09,.11),cl,e,(0,0,1.9));[tube([(.07*k,.03*math.sin(k*2),1.88),(.085*k,.05*math.sin(k*2),1.2),(.1*k,.06*math.sin(k*2+.5),.35)],.055,cl,e,res=4) for k in range(-3,4)];[tube([(q*.28,0,1.85),(q*.36,-.03,1.4),(q*.34,-.06,1.0)],.065,cl,e) for q in(-1,1)]
            if i%3==1:
                w=M('msk','#d8d0c0','#a89c88',rough=.5,crack=.7,stain=.6);ell((.13,.07,.17),w,e,(0,-.1,2.02));[ell((.03,.02,.035),M('dk0','#050505'),e,(q*.05,-.165,2.06)) for q in(-1,1)];tube([(-.06,-.16,1.96),(0,-.175,1.93),(.06,-.16,1.96)],.01,RED(),e)
    w=NN.n_morrow();w.location=(.75,3.0,0);w.rotation_euler[2]+=R(-22)
    for k in(-1,1):tilt(a_,b_,k*1.75,0,9,3,k)
    torch((-.15,-.6,1.5),(.15,4,1.25),950,50);lamp('POINT',(0,8,2),col='#4a6ab0',e=40,size=.3)
def cloth():
    ground();a_,b_=cv();tilt(a_,b_,-1.15,0,9,2.9,-1,None);tilt(a_,b_,1.15,0,9,2.9,1,[(2.6,1.62,.17,.34),(2.28,1.15,.10,.5),(2.98,1.1,.10,.46),(2.6,1.0,.3,.14)])
    for i in range(10):
        x0=-1.1;[tube([(-1.15,.9*i+.15*k,2.9),(0,.9*i+.15*k,2.72),(1.15,.9*i+.15*k,2.9)],.1,(a_,b_)[(i)%2],res=3) for k in range(6)]
    NN.n_hush(loc=(0,7.2,0));torch((-.4,-.4,1.5),(.35,4,1.3),900,52);lamp('POINT',(0,8.4,2),col='#a04030',e=60,size=.3)
def under():
    ground();wd=M('bnch','#5a4028','#33230f',rough=.6,pat='plank',ps=(3,.3),gap=.01,stain=.9,wear=.4,under='#8a6a44');st=STEEL()
    for i in range(9):
        y=.9+.85*i
        for x in(-1.15,1.15):box((.1,.1,2.2),wd,None,(x,y,1.1),b=.01)
        box((6,.12,.1),wd,None,(0,y,1.62),b=.01);tube([(-1.15,y,.1),(1.15,y+.85,1.6)] if i%2 else [(1.15,y,.1),(-1.15,y+.85,1.6)],.022,st)
    for k in range(26):box((6,.2,.05),wd,None,(0,.4+.31*k,1.72),b=.01)
    sh=M('shoe','#1a120c','#0c0806',rough=.35,coat=.4);tr=M('trs','#3a3632','#221f1c',rough=.95,fab=1)
    for i in range(7):
        for q in(-1,1):
            x=q*(.55+.12*(i%2));y=1.9+.85*i
            for d in(-.1,.1):tube([(x+d,y,1.72),(x+d,y-.02,1.3),(x+d,y-.03,1.02)],[.07,.06,.05],tr);ell((.05,.12,.045),sh,None,(x+d,y-.08,.97))
    w=NN.n_spindle();w.location.y+=3.9;w.location.z-=.55
    lamp('AREA',(0,4,4),(0,4,0),'#ffd8a0',420,3);torch((.1,-.3,.95),(0,4,1.0),650,50)
def ship():
    gr=M('hlg','#3f5a50','#2a3e37',rough=.5,pat='wv',ps=(3,.15),gap=.006,stain=.9,stc='#14201a',wear=.35,under='#6b5238',salt=.4);wd=M('hlw','#5a4630','#3a2a1c',rough=.5,stain=1,stc='#1c1a12',salt=.4);st=STEEL();red=M('p1','#7a2a1c','#4a1810',rough=.5,metal=.4,wear=.5,under='#8a4318')
    for s in(-1,1):
        box((.1,16,2.6),gr,None,(s*1.25,6,1.3),b=0);box((.06,16,1),wd,None,(s*1.2,6,.5),b=.01);[cyl(r,r,16,m,None,(s*1.1,6,z),(90,0,0)) for z,r,m in((2.25,.07,red),(2.08,.045,GOLD()))];[box((.14,.12,2.6),wd,None,(s*1.2,y,1.3),b=.01) for y in range(0,14,2)]
    box((2.6,16,.1),wd,None,(0,6,2.62),b=0);box((2.6,16,.1),wd,None,(0,6,-.05),b=0);box((2.6,.1,2.6),gr,None,(0,11,1.3),b=0)
    w=M('wat','#06201c','#04140f',rough=.06,coat=1,bump=.12,bs=5);box((2.5,16,.1),w,None,(0,6,.42),b=0)
    # the pump on the wall
    p=E(None,(-1.0,2.5,0));cyl(.2,.22,1.0,red,p,(0,0,.75),b=.02);cyl(.12,.12,.3,GOLD(),p,(0,0,1.35));box((.07,.9,.07),st,p,(.1,-.1,1.52),(18,0,0),b=.01);cyl(.035,.035,.34,RED(),p,(.1,-.55,1.38),(0,90,0));cyl(.14,.14,.06,GOLD(),p,(.24,0,1.0),(0,90,0));cyl(.11,.11,.065,M('dl','#d8d0b8'),p,(.245,0,1.0),(0,90,0));tube([(0,0,1.3),(-.1,.5,1.7),(-.1,.9,2.2)],.07,red,p)
    f=silas(dict(torso=(20,0,0),head=(-16,8,0),armR=(-34,16,0),foreR=(-28,0,0),armL=(-20,-14,0),foreL=(-30,0,0),eyek=70),(.35,6.4,0),0,1)
    torch((.3,-.6,1.5),(-.1,4.5,1.0),1000,50);lamp('POINT',(0,9,2.1),col='#2f9a78',e=14,size=.2)
go('ship',ship,((.15,-.7,1.55),(-.05,4,1.15)))
go('mirrors',mirrors,((.1,-.6,1.5),(.1,4,1.35)))
go('back',back,((-.1,-.5,1.5),(.1,4,1.3)))
go('cloth',cloth,((-.3,-.3,1.5),(.2,4,1.35)))
go('under',under,((.1,-.5,.95),(0,4,1.05)))
