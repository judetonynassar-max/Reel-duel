from rooms import *
import rooms
# THE GRAND LOBBY, camera 14: Pearl under the shell arch, Patch on the ticket counter, the Diver by the drain
def r14():
    RM[14]=dict(RM[14],portals={},metres=[16,13.4])
    wl=wallm('w14','#3f5a68','#2a3f4a')
    R0=Room(14,4.2,wl,M('f14','#5f7a82','#41565f',rough=.3,pat='tile',ps=(.6,.6),gap=.007,pc='#a8a48f',wet=1.0,stain=.3),M('c14','#1a2024',rough=.95,stain=.6),CREAM());st=STEEL();dk=DARK()
    dd=M('dd14','#8f8a74','#6a6552',rough=.4,pat='wall',ps=(.15,.15),gap=.006,coat=.4,stain=.8);Y=4.3
    def wall(x0,x1,z0,z1):box((x1-x0,.25,z1-z0),wl,None,((x0+x1)/2,Y+.12,(z0+z1)/2),b=0)
    def dado(x0,x1):box((x1-x0,.06,1.15),dd,None,((x0+x1)/2,Y-.03,.575),b=0);box((x1-x0,.1,.08),CREAM(),None,((x0+x1)/2,Y-.05,1.18),b=.01)
    A0,A1,S0,S1=-5.35,-2.85,1.75,3.45
    for a,b in((-8.2,A0),(A1,S0),(S1,8.2)):wall(a,b,0,4.2);dado(a,b)
    wall(A0,A1,3.1,4.2);wall(S0,S1,2.5,4.2)
    # the shell arch: a scallop of cream ribs around the way to the carousel
    cx=(A0+A1)/2
    for i in range(13):
        a=R(-8+i*196/12);q=(cx+1.28*math.cos(a),Y-.12,1.85+1.28*math.sin(a));p=(cx+2.0*math.cos(a),Y-.28,1.85+1.85*math.sin(a));tube([q,((p[0]+q[0])/2,Y-.34,(p[2]+q[2])/2),p],[.05,.12,.14],CREAM(),None)
        if 0<i<12:ell(.045,emit('shb','#ffcf8a',10) if i%4 else M('bulboff','#7a7468',rough=.1,coat=1,bump=0),None,(cx+1.25*math.cos(a),Y-.3,1.85+1.25*math.sin(a)),seg=12)
    for s in(-1,1):box((.26,.3,1.9),CREAM(),None,(cx+s*1.32,Y-.1,.95),b=.03)
    sign('CAROUSEL',.2,GOLD(),None,(cx,Y-.2,3.78))
    lamp('POINT',(cx+.3,Y+1.5,2.2),col='#ff9a70',e=40,size=.3)
    # service arch to the aquarium
    for x in(S0,S1):box((.16,.36,2.56),st,None,(x,Y-.02,1.28),b=.015)
    box((1.9,.36,.16),st,None,((S0+S1)/2,Y-.02,2.55),b=.015);sign('AQUARIUM',.17,emit('aq','#8fd0ff',1.6),None,((S0+S1)/2,Y-.12,2.8));lamp('POINT',((S0+S1)/2,Y+1.7,2.0),col='#4f90c8',e=46,size=.3)
    # ticket counter, open front, grille kiosk behind it
    w=JADE();box((2.3,.95,1.05),w,None,(-.55,1.75,.525),b=.03);box((2.45,1.1,.07),M('ctop','#5a4632','#3d2f22',rough=.3,coat=.4,wear=.4),None,(-.55,1.75,1.085),b=.02)
    for x in(-1.35,-.55,.25):box((.66,.03,.72),RED(),None,(x,1.26,.5),b=.02);tor(.16,.018,GOLD(),None,(x,1.235,.5),(90,0,0))
    box((2.5,.9,.34),RED(),None,(-.55,3.55,2.75),b=.04);sign('TICKETS',.27,emit('tk','#ffc070',2.5),None,(-.55,3.08,2.75))
    for x in(-1.72,.62):box((.12,.12,2.7),CREAM(),None,(x,3.2,1.35),b=.015)
    box((2.3,.1,1.1),dk,None,(-.55,3.9,1.75),b=0);box((2.3,.5,1.1),w,None,(-.55,3.6,.55),b=.02)
    for i in range(15):tube([(-1.65+i*.157,3.35,1.1),(-1.65+i*.157,3.35,2.6)],.011,GOLD())
    # the prize chute at the end of the counter
    box((.34,.5,.5),st,None,(.82,1.75,.75),b=.03);box((.22,.02,.16),dk,None,(.82,1.49,.72),b=0);cyl(.13,.13,1.1,st,None,(.82,1.85,1.5))
    # the drain, wet tiles, a porthole behind the Diver's place, an empty helmet stand
    dx,dy=3.25,1.15;cyl(.36,.36,.03,dk,None,(dx,dy,.0),seg=40);tor(.36,.025,st,None,(dx,dy,.015))
    for i in range(9):box((.03,.66*math.sqrt(max(.05,1-((i-4)/4.6)**2)),.02),st,None,(dx-.28+.07*i,dy,.02),b=0)
    wt=M('pud','#0e171a',rough=.02,coat=1,bump=0,grime=0);q=random.Random(4)
    for i in range(11):ell((q.uniform(.12,.42),q.uniform(.08,.26),.004),wt,None,(dx+q.uniform(-.7,1.3),dy+q.uniform(-.5,1.0),.002),seg=24)
    px=5.1;tor(.62,.09,GOLD(),None,(px,Y-.1,1.9),(90,0,0));cyl(.6,.6,.03,emit('ph','#5f93b8',.5),None,(px,Y-.02,1.9),(90,0,0),seg=48);box((1.2,.03,.05),st,None,(px,Y-.12,1.9),b=0);[ell(.035,st,None,(px+.62*math.cos(R(a)),Y-.2,1.9+.62*math.sin(R(a))),seg=8) for a in range(0,360,45)]
    for z in(3.55,3.8):cyl(.08,.08,16,(JADE(),st)[z>3.6],None,(0,Y-.25,z),(0,90,0))
    # turnstiles low at the front edges, out of the way of the feet
    for x in(-5.6,5.6):box((.3,1.0,1.0),st,None,(x,-.9,.5),b=.04);cyl(.05,.05,1.05,GOLD(),None,(x-.25*(1 if x>0 else -1),-.9,.52));[tube([(x-.25*(1 if x>0 else -1),-.9,.95),(x-.25*(1 if x>0 else -1)+.3*math.cos(R(a)),-.9+.3*math.sin(R(a)),.9)],.022,GOLD()) for a in(20,140,260)]
    for x in(-2.35,1.25):
        cyl(.17,.19,.04,GOLD(),None,(x,.35,.02));cyl(.025,.025,.95,GOLD(),None,(x,.35,.5));ell(.05,GOLD(),None,(x,.35,1.0))
    tube([(-2.35,.35,.9),(-.55,.25,.62),(1.25,.35,.9)],.025,M('rope','#6d1f1d','#3d1212',rough=.9,fab=1))
    litter(12,6,60,20)
    # each body's own light, on its feet and face
    for x,y,c,e in((-3.95,1.9,'#ffe0b8',300),(-.55,1.6,'#ffd9a0',210),(4.15,1.9,'#a8d0f0',330)):lamp('SPOT',(x*.8,y-3.0,3.9),(x,y,.95),c,e,.12,38,.7)
    lamp('SPOT',(-2.6,2.6,3.9),(-.55,3.1,2.3),'#ffe0b0',50,.1,50);lamp('AREA',(0,2.5,4.0),(0,2.5,0),'#5f88b0',90,3.5)
    R0.cam(2.45,1.1,78,to=(.05,2.0,1.15),at=(.05,-4.9,2.5));return LOBBY
def gait(w,f,k=1):
    a=(24,-24,8,-20,20,-8)[f%6]*k
    return dict(legL=(a,0,0),legR=(-a,0,0),**({'shinL':(-max(0,a)*.9,0,0),'shinR':(-max(0,-a)*.9,0,0)} if w=='diver' else {}),**({'armL':(-a*.7,-8,0),'armR':(a*.7,8,0)} if w in('brass','diver') else {}))
# frame -> (x,y,z,yaw,pose). 0 still, 1 the head has turned, 2 the weight has shifted, 3-8 crossing
LOBBY=dict(
 pearl=[(-3.95,2.1,0,14,{}),(-3.95,2.1,0,14,dict(head=(16,-10,62),nk=(.16,-.1,-.06))),(-3.92,2.15,0,42,dict(head=(14,-8,40),legL=(14,0,0),body=(0,7,0)))]+[(-3.92-.03*i,2.2+.48*i,0,(85,140,176,180,182,180)[i],dict(gait('pearl',i),head=(12,-6,10),body=(0,5*(-1)**i,0))) for i in range(6)],
 patch=[(-.55,1.62,.78,-6,dict(legL=(-88,0,-10),legR=(-88,0,10),shinL=(70,0,0),shinR=(78,0,0),body=(6,0,0))),(-.55,1.62,.78,-6,dict(legL=(-88,0,-10),legR=(-88,0,10),shinL=(70,0,0),shinR=(78,0,0),body=(6,0,0),head=(-4,10,62))),(-.3,1.5,.76,34,dict(legL=(-60,0,-10),legR=(-88,0,10),shinL=(40,0,0),shinR=(70,0,0),body=(24,0,0),armL=(-40,-20,0),armR=(-30,20,0),head=(-10,0,30))),
  (.2,1.1,.34,60,dict(body=(34,0,0),armL=(-70,-16,0),armR=(-60,16,0),legL=(-50,0,0),legR=(-20,0,0))),(.62,1.0,0,95,dict(body=(30,0,0),armL=(-60,-10,0),armR=(-90,12,0),head=(-14,0,50))),(.8,.95,0,165,dict(body=(26,0,0),armL=(-96,-6,0),armR=(-30,14,0),head=(12,0,10))),(1.55,1.6,0,140,dict(gait('patch',0,1.2),body=(22,0,0))),(2.2,2.6,0,160,dict(gait('patch',1,1.2),body=(22,0,0))),(2.55,3.7,0,176,dict(gait('patch',0,1.2),body=(22,0,0)))],
 diver=[(4.15,2.0,0,-12,{}),(4.15,2.0,0,-12,dict(helm=(0,0,-50),head=(0,0,-50))),(4.1,1.95,0,-38,dict(body=(6,8,0),armL=(-20,-14,0),legL=(-14,0,0)))]+[((3.95,3.65,3.3,2.95,2.7,2.6)[i],(1.95,2.15,2.55,3.05,3.6,4.3)[i],0,(-70,-105,-130,-145,-160,-175)[i],dict(gait('diver',i),body=(8,6*(-1)**i,0))) for i in range(6)])
rooms.ROOMS[14]=r14
