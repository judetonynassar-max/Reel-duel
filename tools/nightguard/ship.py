# chapter 3: the bridge of the Brass family's ship, on the bottom of the harbour. Port and starboard are the same wall, mirrored
from family import *;from rooms import *;import nights4 as NN;from cast import ACT
import cast
from booth4 import pane
def wood():return M('shw','#4a3220','#281a10',rough=.35,pat='plank',ps=(3,.22),gap=.008,coat=.4,stain=.8,stc='#14201a',salt=.3,wear=.3,under='#7a5a38',wet=.6)
H_=2.9;SX=3.3
EYE=dict(C=(0,-.35,1.55),W=(-1.55,1.05,1.5),S=(0,-.55,1.55));AIM=dict(C=0,W=90,S=180)
def water_(z):return M('flood','#12382e','#06140f',rough=.02,coat=1,bump=.35,bs=4,grime=0),z
def sidew(s,pump=0,cover=0,cross=0,only=None):
    wd=wood();br=GOLD();st=STEEL();x=s*SX
    iron=M('pmi','#3f6a5c','#24423a',rough=.45,metal=.6,wear=.5,under='#8a5230',salt=.3)
    # the wall, built round one big port at the height of a face
    PY,PZ,PR=1.75,1.62,.46
    box((.25,4.1,H_),wd,None,(x,PY-PR-.02-2.05,H_/2),b=0);box((.25,4,H_),wd,None,(x,PY+PR+.02+2,H_/2),b=0);box((.25,PR*2+.04,PZ-PR),wd,None,(x,PY,(PZ-PR)/2),b=0);box((.25,PR*2+.04,H_-PZ-PR),wd,None,(x,PY,(H_+PZ+PR)/2),b=0)
    for a in range(0,360,45):
        t=R(a+22.5);box((.24,.42,.2),wd,None,(x,PY+(PR+.1)*math.cos(t),PZ+(PR+.1)*math.sin(t)),(a+22.5+90,0,0),b=0)
    tor(PR+.03,.075,br,None,(x-s*.13,PY,PZ),(0,90,0));[ell(.024,st,None,(x-s*.2,PY+(PR+.035)*math.cos(R(a)),PZ+(PR+.035)*math.sin(R(a))),seg=10) for a in range(0,360,30)]
    cyl(PR+.02,PR+.02,.012,pane(),None,(x+s*.06,PY,PZ),(0,90,0),seg=48)
    # the deadlight: an iron plate on a hinge above the port
    if cover:e=E(None,(x-s*.19,PY,PZ+PR+.06),(0,0,0))
    else:e=E(None,(x-s*.24,PY,PZ+PR+.08),(0,s*-118,0))
    cyl(PR+.05,PR+.05,.05,iron,e,(0,0,-PR-.06),(0,90,0),b=.012,seg=48);tor(PR-.06,.02,iron,e,(-s*.035,0,-PR-.06),(0,90,0));[box((.03,.08,2*PR),iron,e,(-s*.03,y,-PR-.06),b=.008) for y in(-.2,.2)];ell((.05,.05,.05),RED(),e,(-s*.07,0,-2*PR-.02));cyl(.03,.03,.3,st,e,(0,0,0),(90,0,0))
    # ribs of the hull
    for y in(-1.5,-.1,3.15,4.3):tube([(s*(SX-.1),y,0),(s*(SX-.28),y,1.6),(s*(SX-1.1),y,H_-.05)],.12,wd,res=3)
    # the sight tube and the pump under it
    TX,TY=x-s*.26,.72;cyl(.12,.12,.08,br,None,(TX,TY,.98),b=.01);cyl(.12,.1,.08,br,None,(TX,TY,2.04),b=.01);cyl(.085,.085,1.0,glass('sight','#cfe8dc',rough=.02,dirt=.05),None,(TX,TY,1.51),cap=False,seg=40);cyl(.07,.07,1.0,emit('tubebk','#06100c',.25),None,(TX+s*.03,TY,1.51),seg=32);[box((.012,.07,.013),CREAM(),None,(TX-s*.09,TY+.11,1.02+.98*k/5.4),b=0) for k in range(1,6)];[tor(.09,.005,br,None,(TX,TY,1.02+.98*k/5.4)) for k in range(1,6)]
    b=E(None,(x-s*.55,TY+.05,0),(0,0,0));cyl(.17,.2,.66,iron,b,(0,0,.33),b=.02);cyl(.19,.19,.06,br,b,(0,0,.68),b=.01);cyl(.03,.03,.34,st,b,(0,0,.84));A=E(b,(0,0,.98),(26 if pump else -24,0,0));box((.055,.9,.07),br,A,(0,-.22,0),b=.012);cyl(.026,.026,.34,RED(),A,(0,-.66,0),(0,90,0))
    # the rods: straight to your own tube, or swung over to the far side
    if cross:tube([(x-s*.55,TY+.3,.5),(x-s*.34,TY+.42,.9),(x-s*.24,TY+.8,1.0),(x-s*.24,TY+1.9,1.0),(x-s*.3,TY+2.42,1.0)],.05,br);tor(.15,.026,RED(),None,(x-s*.36,TY+1.0,1.0),(0,90,0));[tube([(x-s*.36,TY+1.0,1.0),(x-s*.36,TY+1.0+.15*math.cos(R(k*60)),1.0+.15*math.sin(R(k*60)))],.012,br) for k in range(6)]
    else:tube([(x-s*.5,TY+.2,.5),(x-s*.3,TY+.3,.62),(x-s*.26,TY+.08,.86),(x-s*.26,TY,.96)],.045,br);tor(.1,.02,RED(),None,(x-s*.3,TY+.3,.64),(0,70,40))
def stairs(bar=0,push=0):
    """the way down from the deck, behind you: a door in two halves, and a beam to drop across it"""
    wd=wood();br=GOLD();iron=M('pmi','#3f6a5c','#24423a',rough=.45,metal=.6,wear=.5,under='#8a5230',salt=.3);Y=-3.1
    for s in(-1,1):box((2.55,.25,H_),wd,None,(s*(.75+1.275),Y,H_/2),b=0);box((.14,.34,2.4),wd,None,(s*.76,Y+.02,1.2),b=.02)
    box((1.5,.25,.55),wd,None,(0,Y,H_-.27),b=0);box((1.7,.36,.16),wd,None,(0,Y+.02,2.36),b=.02)
    for s in(-1,1):
        e=E(None,(s*.7,Y+.04,0),(0,0,s*-push));box((.69,.08,2.25),wd,e,(-s*.345,0,1.14),b=.01);[box((.6,.03,.1),iron,e,(-s*.33,.05,z),b=.01) for z in(.4,1.85)];cyl(.13,.13,.05,br,e,(-s*.36,.05,1.55),(90,0,0),seg=32);cyl(.1,.1,.055,glass('dl_','#9fc8b8',rough=.1,dirt=.5),e,(-s*.36,.05,1.55),(90,0,0),seg=32);tor(.05,.01,br,e,(-s*.1,.08,1.05),(90,0,0))
        box((.12,.16,.3),iron,None,(s*.9,Y+.17,1.12),b=.01);box((.05,.1,.16),iron,None,(s*.9,Y+.27,1.12),b=.005)
    if bar:box((2.1,.12,.15),wd,None,(0,Y+.21,1.14),b=.015)
    else:box((.15,.12,2.1),wd,None,(1.32,Y+.24,1.05),(0,-7,0),b=.015)
    # behind it: wet steps, going up to nothing
    for i in range(7):box((1.5,.34,.08),wd,None,(0,Y-.5-.3*i,.22+.24*i),b=.005)
    for s in(-1,1):box((.1,3.2,4.5),M('shaft','#1c1812','#0e0b08',rough=.9),None,(s*.85,Y-1.7,1.9),b=0)
    box((2,.1,5),M('shaft','#1c1812'),None,(0,Y-3.0,2),b=0)
    for s in(-1,1):
        tube([(s*1.6,Y+.16,2.05),(s*1.6,Y+.3,2.1)],.014,br);cyl(.03,.09,.1,br,None,(s*1.6,Y+.32,2.06));ell(.04,emit('lan','#ffb050',30),None,(s*1.6,Y+.32,1.99));lamp('POINT',(s*1.6,Y+.4,1.93),col='#ffb060',e=9,size=.05)
def bow():
    wd=wood();br=GOLD();st=STEEL()
    for x in(-3.15,-1.6,1.6,3.15):box((.17,.22,1.8),wd,None,(x,4.6,1.75),b=.02)
    box((6.9,.3,.9),wd,None,(0,4.65,.45),b=.02);box((6.9,.3,.34),wd,None,(0,4.6,2.76),b=.02);box((6.2,.02,1.8),pane(),None,(0,4.66,1.75),b=0);[tube([(x,4.56,.9),(x,4.56,2.6)],.014,br) for x in(-2.4,-.8,.8,2.4)];tube([(-3.1,4.56,1.8),(3.1,4.56,1.8)],.014,br)
    # wheel
    e=E(None,(0,2.25,.84),(-10,5,0));tor(.44,.042,wd,e,(0,0,0),(90,0,0));tor(.31,.02,br,e,(0,0,0),(90,0,0));[tube([(0,0,0),(.6*math.cos(R(45*k)),0,.6*math.sin(R(45*k)))],[.03,.026,.02],wd,e) for k in range(8)];cyl(.08,.08,.14,br,e,(0,0,0),(90,0,0));box((.28,.36,.95),wd,None,(0,2.6,.47),b=.03)
    # the signal lamp: shutters, a red handle, and it points at the window
    e=E(None,(1.05,2.35,1.15),(0,0,-10));cyl(.05,.08,1.1,br,e,(0,0,-.6));cyl(.19,.17,.3,br,e,(0,.1,0),(90,0,0),b=.02,seg=40);tor(.19,.02,br,e,(0,.25,0),(90,0,0));ell(.02,emit('sig','#ff5040',16),e,(0,-.07,.14));tube([(.12,-.04,0),(.25,-.1,.02),(.25,-.16,-.1)],.016,RED(),e)
    for s in(-1,):cyl(.09,.13,1.0,br,None,(s*1.05,2.4,.5));cyl(.2,.2,.13,br,None,(s*1.05,2.36,1.15),(90,0,0),b=.02,seg=40);cyl(.17,.17,.02,CREAM(),None,(s*1.05,2.28,1.15),(90,0,0),seg=40);tube([(s*1.05,2.26,1.15),(s*.98,2.22,1.34)],.014,RED())
    # the ship's clock over the window
    cyl(.2,.2,.08,br,None,(0,4.42,2.74),(90,0,0),b=.015,seg=48);cyl(.17,.17,.012,emit('face','#e8d8a8',.3),None,(0,4.372,2.74),(90,0,0),seg=48);[tube([(.13*math.sin(R(a)),4.362,2.74+.13*math.cos(R(a))),(.155*math.sin(R(a)),4.362,2.74+.155*math.cos(R(a)))],.004,DARK()) for a in range(0,360,30)]
def ship(level=.16,W={},Ee={},S={}):
    wd=wood();st=STEEL();br=GOLD()
    box((7,8.2,.2),wd,None,(0,.9,-.1),b=0);box((7,8.2,.2),M('shc','#3a2e20','#201810',rough=.7,pat='plank',ps=(3,.3),gap=.01,stain=.8),None,(0,.9,H_+.1),b=0)
    for y in(-1.5,-.1,3.15,4.3):box((4.6,.2,.16),wd,None,(0,y,H_-.1),b=.02)
    sidew(-1,**W);sidew(1,**Ee);stairs(**S);bow()
    wt,_=water_(0);o=box((6.5,7.6,.02),wt,None,(0,.8,level),b=0)
    q=random.Random(7)
    for i in range(16):box((.2,.14,.004),CREAM(),None,(q.uniform(-2.6,2.6),q.uniform(-2.4,4),level+.014),(q.uniform(-4,4),q.uniform(-4,4),q.uniform(0,360)),b=0)
    crate((2.35,3.75,.02),.5,20);crate((-2.35,3.8,.0),.55,-12);chair((-1.9,-1.9,.02),150,True)
    for x,y in((-1.1,1.5),(1.1,1.5),(0,-1.75)):tube([(x,y,H_),(x,y,2.24)],.008,st);cyl(.03,.14,.12,br,None,(x,y,2.19));ell(.05,emit('lan','#ffb050',30),None,(x,y,2.12));lamp('POINT',(x,y,2.04),col='#ffb060',e=40,size=.06)
    # green light comes in with the sea
    g='#3fd0a8';lamp('AREA',(0,7.2,3.2),(0,3,1),g,1500,3);lamp('SPOT',(-1.5,8.5,4.6),(.3,4.6,1.5),'#6fe8c8',2600,.3,46,.8)
    for s in(-1,1):lamp('SPOT',(s*(SX+2.4),1.9,2.5),(s*(SX-1.5),1.7,1.1),g,900,.12,44,.7);lamp('AREA',(s*(SX+1.0),2.9,2.6),(s*(SX+.7),1.5,1.5),'#9fe8d0',60,.6);lamp('SPOT',(s*1.0,.2,2.6),(s*SX,1.2,1.1),'#ffc890',120,.15,80,.9)
    lamp('SPOT',(0,-.2,2.7),(0,-3.1,1.2),'#ffc890',150,.15,80,.9);lamp('AREA',(0,.5,2.8),(0,2,0),'#6fa0a0',26,2)
    dk=M('deepw','#04100e',rough=1);box((60,.2,20),dk,None,(0,18,4),b=0);[box((.2,40,20),dk,None,(s*16,0,4),b=0) for s in(-1,1)]
    mo=M('mote','#8fd8c0',rough=.6,bump=0);[ell(.008+.014*q.random(),mo,None,(q.uniform(-4,4),q.uniform(5,8),q.uniform(.6,3)),seg=6) for i in range(160)];[ell(.006+.01*q.random(),mo,None,(s*q.uniform(SX+.3,SX+2),q.uniform(.6,2.9),q.uniform(.9,2.4)),seg=6) for s in(-1,1) for i in range(50)]
    world((.03,.07,.06),.4)
