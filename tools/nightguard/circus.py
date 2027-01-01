# chapter 4: his circus. You stand in the ring. A cage on each side, the way in behind you, and his drum in front
from family import *;from rooms import *;import nights4 as NN,cast
from cast import ACT
EYE=dict(C=(0,-1.8,1.6),W=(-1.75,1.55,1.5),S=(0,-.6,1.55));AIM=dict(C=0,W=90,S=180)
RA=8.6
def cv():return M('tca','#7a1c1c','#45100f',rough=.9,fab=1,stain=.8,stc='#1a120c',sheen=.2),M('tcb','#a89c80','#6c6350',rough=.9,fab=1,stain=.9,stc='#241c12',sheen=.2)
def tent(flap=0,cloth_=0,coins=0):
    a_,b_=cv();n=40;cy=2.0
    for i in range(n):
        a=R(360/n*i);b=R(360/n*(i+1));mid=180/n*(2*i+1)
        c=lambda t,r,z:(r*math.sin(t),cy+r*math.cos(t),z);door=abs(mid-180)<9
        V=[c(a,.3,9),c(b,.3,9),c(b,RA*.5,5.9),c(a,RA*.5,5.9),c(b,RA,3.8),c(a,RA,3.8),c(b,RA+.25,-.1 if not door else 2.7),c(a,RA+.25,-.1 if not door else 2.7)]
        me=bpy.data.meshes.new('t');me.from_pydata(V,[],[(0,1,2,3),(3,2,4,5),(5,4,6,7)]);me.materials.append(a_ if i%2 else b_);link(bpy.data.objects.new('t',me),None,(0,0,0))
    box((40,40,.1),M('dirt','#4a3a28','#2a2016',rough=.95,bump=1,bs=20,stain=.8),None,(0,cy,-.05),b=0)
    q=random.Random(5);sw=M('straw','#8a7038','#5c4820',rough=.9)
    for i in range(300):t,r=q.uniform(0,6.28),q.uniform(1,5);x,y=r*math.cos(t),cy+r*math.sin(t);L=q.uniform(.08,.22);an=q.uniform(0,6.28);tube([(x,y,.008),(x+L*math.cos(an),y+L*math.sin(an),.012)],.003,sw,res=1)
    for i in range(32):
        t=R(11.25*i)
        if abs(((11.25*i)%360)-180)<14:continue
        e=E(None,(4.5*math.sin(t),cy+.4+4.5*math.cos(t),.2),(0,0,-11.25*i));box((.86,.34,.42),(RED(),CREAM())[i%2],e,(0,0,0),b=.03)
    br=GOLD();wd=M('pole','#6a2018','#3c100c',rough=.5,wear=.5,under='#a89c80',stain=.6)
    for s in(-1,1):
        for y in(5.6,-1.6):cyl(.12,.14,8,wd,None,(s*3.1,y,4));[tor(.15,.02,br,None,(s*3.1,y,z)) for z in(1,2.5,4)]
    bulbs([(5.0*math.sin(R(a)),cy+.6+5.0*math.cos(R(a)),3.9+.25*math.sin(a)) for a in range(-160,161,7)],k=22,dead=.45,r=.05)
    for i in range(7):x=-3+i;tube([(x,5.2,7),(x*1.02,5.1,3.1+.5*math.sin(i*2))],.01,CREAM(),res=1)
    lantern(.95,3.0,3.1,5.2);lantern(1.75,-3.1,2.5,4.2)
    # the way in, behind you: two hanging halves of canvas, and a counter with a brass tray for tokens
    Y=cy-RA-.15
    Y=-3.6
    for s in(-1,1):box((.18,.2,2.9),wd,None,(s*1.35,Y,1.45),b=.02)
    box((3.0,.24,.24),wd,None,(0,Y,2.9),b=.02);sg=box((2.3,.08,.5),RED(),None,(0,Y+.14,3.3),b=.03)
    hal=wallm('hall','#2a3230','#161c1a',pat='wv',ps=(4,.3));[box((.86,.1,4.6),(a_,b_)[k%2],None,(s*(1.78+.84*k),Y-.02+.012*(k%2),2.1),b=0) for s in(-1,1) for k in range(7)];[box((.56,.1,1.5),(b_,a_)[k%2],None,(-1.12+.56*k,Y-.02,3.72),b=0) for k in range(5)]
    def drape(x0,x1,z0,z1,y,m,amp=.07,sw=0,n=18):
        for i in range(n+1):u=i/n;x=x0+(x1-x0)*u;tube([(x,y+amp*math.sin(i*1.9),z1),(x+sw*.5,y+amp*1.2*math.sin(i*1.9+.3),(z0+z1)/2),(x+sw,y+amp*1.5*math.sin(i*1.9+.6),z0)],[abs(x1-x0)/n*.9]*3,m,res=3)
    if cloth_:drape(-1.25,1.25,.02,2.8,Y+.05,a_,.05,0,26);box((2.9,.06,.06),br,None,(0,Y+.22,1.15),b=.01)
    else:
        o=.34+.3*flap;drape(-1.25,-1.25+.8-o*.5,.02,2.8,Y,a_,.05,-.12-o*.3,10);drape(1.25,1.25-.8+o*.5,.02,2.8,Y,a_,.05,.12+o*.3,10)
    box((4,.1,4),hal,None,(0,Y-3.0,1.8),b=0);[box((.1,3,4),hal,None,(s*1.9,Y-1.5,1.8),b=0) for s in(-1,1)]
    wdd=M('bnch','#5a4028','#33230f',rough=.5,pat='plank',ps=(3,.3),gap=.01,stain=.9,wear=.4,under='#8a6a44');box((1.5,.5,.06),wdd,None,(0,Y+.75,.86),b=.02);[box((.06,.06,.84),wdd,None,(a*.68,Y+.75+b*.2,.42),b=.005) for a in(-1,1) for b in(-1,1)]
    T=E(None,(0,Y+.78,.9),(-7,0,0));box((1.2,.36,.014),br,T,(0,0,0),b=.005);[box((1.2,.02,.04),br,T,(0,k*.18,.02),b=.006) for k in(-1,1)];tk=M('tok','#d8a83e','#9a7424',rough=.25,metal=1);[cyl(.045,.045,.012,tk,T,(-.3+.3*i,(-.13 if i<coins else .13),.02 if i>=coins else .05),(0,0,0) if i>=coins else (78,0,0),b=.002,seg=28) for i in range(3)];return T
def lantern(x,y,z,top,on=1):
    tube([(x,y,top),(x,y,z+.18)],.007,DARK(),res=1);cyl(.02,.11,.08,RED(),None,(x,y,z+.14));cyl(.075,.075,.16,glass('lng','#ffd8a0',rough=.05,dirt=.3),None,(x,y,z+.02),seg=24);cyl(.1,.1,.02,RED(),None,(x,y,z-.07))
    ell((.03,.03,.05),emit('lng1','#ffb050',14),None,(x,y,z));lamp('POINT',(x,y,z),col='#ffa850',e=16,size=.05)
def cage(s,latch=0,bars=0,hook=0,lift=0,bend=0,straw=0):
    """s: -1 left, 1 right. A wagon with bars, a curtain along the top, a latch on the door"""
    br=GOLD();rd=RED();cr=CREAM();st=STEEL();x=s*4.55;cy=2.1;wd=M('cgf','#5a4028','#33230f',rough=.6,pat='plank',ps=(3,.2),gap=.01,stain=.9,wear=.4,under='#8a6a44');ru=M('rusth','#5a3422','#2f1c14',rough=.7,metal=.5,wear=.4,under='#8a4318',bump=.8,bs=18,salt=.35,stain=.5)
    F=x-s*.85
    box((1.7,3.0,.16),rd,None,(x,cy,.56),b=.03);box((1.9,3.2,.24),rd,None,(x,cy,2.86),b=.04);box((1.74,3.04,.05),wd,None,(x,cy,.66),b=0)
    for i in range(9):y=cy-1.35+.34*i;ell((.06,.13,.13),cr if i%2 else GOLD(),None,(F-s*.08,y,2.86))
    for y in(cy-1.46,cy+1.46):box((.14,.14,2.2),br,None,(F,y,1.76),b=.02)
    for i in range(15):
        y=cy-1.28+.183*i;k=bars*math.exp(-((y-cy-.1)/.28)**2)*.17;d=(1 if y>cy+.1 else -1)*k;tube([(F,y,.66),(F-s*k*.9,y+d,1.2),(F-s*k*1.2,y+d*1.25,1.75),(F-s*.6*k,y+d*.6,2.3),(F,y,2.76)],.021,br,res=4)
    for z in(1.0,2.45):box((.05,2.9,.06),br,None,(F,cy,z),b=.008)
    for yy in(cy-1.1,cy+1.1):tor(.36,.05,br,None,(x-s*.95,yy,.37),(0,90,0));[tube([(x-s*.95,yy,.37),(x-s*.95,yy+.34*math.cos(R(45*k)),.37+.34*math.sin(R(45*k)))],.02,rd) for k in range(8)];cyl(.07,.07,.1,br,None,(x-s*.97,yy,.37),(0,90,0))
    box((.06,2.9,2.1),DARK(),None,(x+s*.82,cy,1.7),b=0);[box((1.6,.06,2.1),DARK(),None,(x,cy+k*1.47,1.7),b=0) for k in(-1,1)]
    # the door and its latch: a heavy bar on a spring
    dy=cy+.62;[box((.06,.07,1.95),br,None,(F-s*.03,y,1.72),b=.008) for y in(cy-.55,dy)]
    L=E(None,(F-s*.09,dy+.1,1.5),(0 if latch else -58,0,0));box((.06,.62,.1),ru,L,(0,-.24,0),b=.015);ell((.055,.055,.055),rd,L,(0,-.55,0));cyl(.07,.07,.09,st,None,(F-s*.07,dy+.1,1.5),(0,90,0));box((.07,.1,.2),ru,None,(F-s*.06,dy-.42,1.5),b=.01);tube([(F-s*.12+.0,dy+.1+.045*math.cos(i*.9),1.44-.016*i) for i in range(20)],.007,st,res=3)
    # a fringe of curtain over the top of the bars. Something can lift it
    a_,b_=cv();n=26
    for i in range(n+1):
        u=i/n;y=cy-1.4+2.8*u;k=lift*math.exp(-((u-.42)/.16)**2);tube([(F-s*.06,y,2.76),(F-s*(.09+.22*k),y,2.55+.05*k),(F-s*(.08+.42*k),y,2.3+.36*k)],.062,(a_,b_)[(i//3)%2],res=2)
    # boards between you and the cage, and a strip of light under them
    for i in range(5):
        X=F-s*(.35+.19*i);k=bend if i in(1,2,3) else bend*.3;tube([(X,cy-1.1+.44*j,.05-.1*k*math.sin(math.pi*min(1,max(0,(j-1)/3)))) for j in range(6)],.088,wd,res=3)
    for i in range(40 if straw else 16):y=cy+rnd.uniform(-1.3,1.3);tube([(F+s*rnd.uniform(-.1,.5),y,.7),(F+s*rnd.uniform(-.3,.3),y+.15,.74)],.005,M('straw','#8a7038'),res=1)
    if hook:links(None,[(F-s*.1,dy-.25,1.46),(F-s*.05,dy-.1,1.1),(F+s*.35,dy-.35,1.15)],ru,.055);hookm(None,(F-s*.16,dy-.22,1.78),(-30,0,s*64),.4,ru)
    else:links(None,[(F-s*.05,dy-.05,1.4),(F-s*.08,dy-.02,1.0),(F-s*.1,dy+.05,.72)],ru,.055)
    lantern(x-s*1.05,cy+1.2,2.35,4.4)
def drum(lid=0,open=0,fing=0):
    """his drum, and the box that stands in front of it"""
    br=GOLD();cyl(.85,.98,.62,RED(),None,(0,5.3,.31),b=.03,seg=56);tor(.92,.035,br,None,(0,5.3,.62));tor(1.0,.03,br,None,(0,5.3,.03));[ell((.05,.02,.05),CREAM(),None,(.94*math.sin(R(a)),5.3-.94*math.cos(R(a)),.33)) for a in range(-80,81,20)]
    wd=M('cgf','#5a4028');ir=STEEL();y=1.75
    box((.8,.56,.42),M('trk','#3a1512','#1e0a08',rough=.6,wear=.5,under='#8a6a44',stain=.7),None,(0,y,.23),b=.02);[box((.05,.58,.44),br,None,(x,y,.235),b=.008) for x in(-.3,0,.3)]
    L=E(None,(0,y+.28,.45),(open,0,0));box((.82,.58,.08),M('trk','#3a1512'),L,(0,-.28,.03),b=.02)
    if lid:tube([(-.36,y-.3,.5),(0,y-.34,.56),(.36,y-.3,.5)],.03,br);ell(.05,RED(),None,(0,y-.34,.58))
    if fing:
        sk=M('kfing','#8a5a3a','#5a3420',rough=.4,coat=.4,crack=.6,wear=.4,under='#2a160c')
        for i in range(fing):
            x=(-.2,.02,.22)[i];chain(None,[(x,y-.1,.4),(x,y-.3,.66+.04*i),(x+.01,y-.44,.56),(x+.01,y-.47,.38)],[.045,.04,.034,.01],[sk,M('pblk','#0b0b0c',rough=.2,coat=.6)],STEEL())
        if fing>2:[ell(.022,emit('kne','#ffd070',26),None,(k*.11,y-.16,.5)) for k in(-1,1)]
    for s in(-1,1):tube([(s*.55,4.3,7.5),(s*.55,4.3,3.35)],.012,CREAM(),res=1)
    cyl(.022,.022,1.2,wd,None,(0,4.3,3.35),(0,90,0))
def circus(W={},Ee={},S={},D={}):
    T=tent(**S);cage(-1,**W);cage(1,**Ee);drum(**D)
    lamp('SPOT',(0,3.4,8.2),(0,5.2,1.2),'#ffe6bc',3600,.1,20,.5);lamp('SPOT',(0,.6,7.4),(0,1.9,.2),'#ffe6bc',700,.2,34,.8)
    for s in(-1,1):lamp('SPOT',(s*.9,1.2,4.6),(s*4.3,2.1,1.5),'#ffd8a0',620,.15,50,.8);lamp('AREA',(s*2.6,4.5,5.5),(s*4,2,1),'#6f7fc0',260,1.6);lamp('POINT',(s*4.7,2.4,2.6),col='#a04030',e=12,size=.2)
    lamp('SPOT',(0,.4,4.8),(0,-3.5,1.2),'#ffd8a0',560,.15,50,.8);lamp('AREA',(-1.6,-1.2,5),(0,-3.4,1),'#6f7fc0',200,1.5);lamp('POINT',(0,-5.2,2.6),col='#4a6ab0',e=26,size=.3)
    lamp('AREA',(0,1.5,7),(0,2,0),'#7f6f90',500,5);world((.03,.03,.05),.4);return T
