from toys import *;from rooms import *
def rubber():return M('rubber','#191a1a','#242524',rough=.5,bump=.35,bs=60,stain=.5,stc='#3a382f',wear=.15,under='#4a4a46',grime=.3)
def belt_straight(x,y0,y1,z,w=1.3,seam=None,rid=1):
    st=STEEL();rb=rubber();L=y1-y0;box((w,L,.05),rb,None,(x,(y0+y1)/2,z-.03),b=0);n=int(L/.2)
    for i in range(n if rid else 0):cyl(.028,.028,w-.04,rb,None,(x,y0+.1+.2*i,z-.012),(0,90,0),seg=10)
    for s in(-1,1):
        box((.1,L,.16),st,None,(x+s*(w/2+.06),(y0+y1)/2,z-.03),b=.012)
        for i in range(int(L/.4)):cyl(.045,.045,.05,GOLD(),None,(x+s*(w/2+.12),y0+.2+.4*i,z-.04),(0,90,0),seg=14)
        for i in range(int(L/1.6)+1):box((.08,.08,z-.1),st,None,(x+s*(w/2+.04),y0+.3+1.6*i,(z-.1)/2),b=.008)
    if seam is not None:box((w-.02,.09,.012),M('seamy','#f0c030','#c89820',rough=.5,wear=.12,under='#2a2a28',grime=.1),None,(x,seam,z+.008),b=0)
def belt_path(pts,z,w=1.15):
    rb=rubber();st=STEEL();P=[Vector((*p,0)) for p in pts];tot=0;out=[]
    for i in range(len(P)-1):
        d=P[i+1]-P[i];k=int(d.length/.14)+1
        for j in range(k):out.append((P[i].lerp(P[i+1],j/k),math.degrees(math.atan2(d.y,d.x))))
    for q,a in out:box((.15,w,.05),rb,None,(q.x,q.y,z-.035),(0,0,a),b=0);cyl(.026,.026,w-.04,rb,None,(q.x,q.y,z-.014),(90,0,a),seg=8)
    for s in(-1,1):
        L=[];
        for q,a in out[::3]+[out[-1]]:L.append((q.x-math.sin(R(a))*s*(w/2+.05),q.y+math.cos(R(a))*s*(w/2+.05),z))
        tube(L,.05,st,res=3)
def lever(x,y,z,col,ang,label):
    st=STEEL();box((.22,.3,.1),M('levb','#2a3230','#1c2220',rough=.5,metal=.4,wear=.3,under='#5a3320'),None,(x,y,z+.05),b=.015);e=E(None,(x,y,z+.1),(ang,0,0));cyl(.02,.016,.36,st,e,(0,0,.18));ell((.05,.05,.06),col,e,(0,0,.39));sign(label,.05,CREAM(),None,(x,y-.155,z+.05),(90,0,0),ex=.002)
def desk(style):
    wd=M('desk2','#4a3524','#2f2117',rough=.42,pat='plank',ps=(2.4,.2),gap=.004,coat=.25,stain=.4,salt=.3,wear=.2,under='#8a7a60');box((4.6,.62,.07),wd,None,(0,1.15,.86),b=.02);box((4.6,.05,.5),M('desksd','#33423f','#222d2b',rough=.5,wear=.4,under='#5a3320',stain=.6),None,(0,1.43,.6),b=0)
    lever(1.25,1.2,.89,RED(),-16,'RETURN');lever(-1.25,1.2,.89,GOLD(),12,'BRAKE')
    for s in(-1,1):
        e=E(None,(s*.42,1.2,.9),(-30,0,0));box((.3,.1,.2),DARK(),e,(0,0,.09),b=.02);box((.25,.01,.15),emit('ndl2','#e8d8a8',.25),e,(0,-.054,.1),b=.004)
    cyl(.1,.1,.06,GOLD(),None,(0,1.24,1.0),(70,0,0),b=.01);cyl(.088,.088,.01,emit('face2','#e8d8a8',.3),None,(0,1.208,1.012),(70,0,0))
    tube([(-.85,1.3,.89),(-.85,1.32,1.2),(-.74,1.2,1.36)],.012,GOLD());cyl(.04,.11,.1,JADE(),None,(-.7,1.14,1.33),(152,18,0),cap=False);ell(.03,emit('dl2','#ffb050',60),None,(-.69,1.13,1.31));lamp('SPOT',(-.69,1.12,1.28),(-.5,1.1,.86),'#ffad55',34,.05,120,.7)
    [box((.1,.06,.002),(RED(),CREAM())[i%2],None,(.75+.07*i,1.02+.03*(i%3),.898),(0,0,i*47),b=0) for i in range(5)]
def frame(style):
    fr=M('frame','#2f3a38','#1e2625',rough=.45,wear=.4,under='#5a3320',salt=.3);wm=wallm('wb','#4a5a58','#33403f',pat='wv',ps=(4,.22),gap=.008)
    box((7,.2,1.1),wm,None,(0,2.0,2.99),b=0);box((7,.2,.55),wm,None,(0,1.75,.28),b=0)
    for s in(-1,1):box((.16,.3,2.2),fr,None,(s*2.35,1.95,1.6),b=.015);box((1.2,.2,2.4),wm,None,(s*3.0,2.0,1.6),b=0)
    box((4.9,.32,.14),fr,None,(0,1.95,2.5),b=.015)
    # the mirror over the window: the hatch behind your chair, seen in old glass
    box((1.5,.1,.62),GOLD(),None,(0,1.86,2.86),b=.05);box((1.36,.02,.5),M('mr0','#1a0c0a',rough=.15,coat=1,bump=0),None,(0,1.8,2.86),b=.04)
    box((.9,.012,.36),M('mrr','#8a2a1a','#4a120c',rough=.6,stain=.6),None,(0,1.788,2.86),b=.01);[tube([(-.45+.075*i,1.779,2.68),(-.45+.075*i,1.779,3.04)],.004,DARK()) for i in range(13)];[tube([(-.45,1.779,2.72+.07*i),(.45,1.779,2.72+.07*i)],.004,DARK()) for i in range(5)];box((.94,.02,.07),STEEL(),None,(0,1.776,3.01),b=.005)
def gantry(x,y,h,w=1.9):
    st=STEEL()
    for s in(-1,1):box((.12,.12,h),st,None,(x+s*w/2,y,h/2),b=.01);tube([(x+s*w/2,y,h-.6),(x+s*(w/2-.5),y,h)],.03,st)
    box((w+.3,.16,.18),st,None,(x,y,h),b=.02);cyl(.12,.12,.2,GOLD(),None,(x,y,h-.2),(0,90,0))
def ticket(x,y,z0,z,bend=.1):
    tube([(x,y,z0),(x,y,z+.3)],.003,DARK());box((.16,.004,.3),M('tkt','#d8c89a','#a89868',rough=.9,stain=.7),None,(x,y,z+.14),(bend*60,0,0),b=0);sign('ADMIT\nONE',.035,DARK(),None,(x,y-.006,z+.14),(90+bend*60,0,0),ex=0)
def bin_(x,y):
    w=M('crw','#6b5238','#4a3826',rough=.85,pat='wplank',ps=(9,.14),gap=.012,stain=.6);[box(s,w,None,(x+a,y+b,.45),b=.01) for s,a,b in(((1.6,.06,.9),0,-.7),((1.6,.06,.9),0,.7),((.06,1.4,.9),-.8,0),((.06,1.4,.9),.8,0))];sign('RETURNS',.22,CREAM(),None,(x,y-.74,.5),ex=.004)
def plush(x,y,z,s,c,q):
    m=M('pl'+c,c,rough=.95,fab=1,stain=.5,sheen=.3);ell((.13*s,.12*s,.15*s),m,None,(x,y,z+.14*s),seg=14);ell(.1*s,m,None,(x,y-.01,z+.34*s),seg=14)
    for a in(-1,1):ell(.04*s,m,None,(x+a*.075*s,y,z+.43*s),seg=10);ell(.05*s,m,None,(x+a*.12*s,y-.07*s,z+.16*s),seg=10);ell(.055*s,m,None,(x+a*.08*s,y-.13*s,z+.04*s),seg=10);ell(.011*s,M('pbk','#050505',rough=.1,coat=1,bump=0),None,(x+a*.035*s,y-.1*s,z+.36*s),seg=8)
PLC=('#8a2f2a','#3f7f73','#b9a06a','#4f5f8a','#8a6a8a','#9a9484')
def room(style):
    q=random.Random(6);Z=.8;far=13.5
    belt_straight(0,2.2,far,Z,seam=4.9);belt_path([(0.1,5.6),(.7,5.9),(1.5,6.3),(2.6,6.7),(3.9,7.0),(5.0,7.1)],Z+.01);bin_(5.9,7.1)
    box((.1,1.15,.3),RED(),None,(-.1,5.35,Z+.18),(0,0,28),b=.03);cyl(.06,.06,.5,STEEL(),None,(-.5,5.0,Z+.1));gantry(0,7.6,3.6);ticket(.38,7.5,3.4,1.75)
    desk(style);frame(style)
    if style=='A':
        box((16,14,.2),M('fA','#8a7a5a','#5a4c38',rough=.35,pat='tile',ps=(.9,.9),gap=.006,pc='#5a1f1a',wet=.7,stain=.5),None,(0,8,-.1),b=0);w=M('wA','#8a2a22','#5f1c18',rough=.7,stain=.9,pat='wv',ps=(8,.5),gap=.004,pc='#b9ad8c',bump=.3,salt=.3,wear=.2,under='#4a3a2a')
        box((16,.2,5.4),w,None,(0,14.6,2.7),b=0);[box((.2,14,5.4),w,None,(s*7.6,8,2.7),b=0) for s in(-1,1)];box((16,14,.2),M('cA','#1a1414',rough=.95),None,(0,8,5.3),b=0)
        for s in(-1,1):
            for z in(1.0,1.85,2.7):
                box((.7,8.5,.06),CREAM(),None,(s*4.1 if s<0 else 6.9,9.6,z),b=.01)
                for i in range(11):
                    if q.random()<.85 and(s<0 or i>3):plush(s*4.05 if s<0 else 6.85,5.9+.74*i,z+.03,q.uniform(.95,1.45),PLC[q.randrange(6)],q)
        bulbs([(-1.35+.0*i,0,0) for i in range(0)]);
        for y in(5.5,9.5,13):bulbs([(-3.5+.5*i,y,3.9-.35*math.sin(math.pi*i/14)) for i in range(15)],k=16,dead=.3,r=.05,seed=int(y));
        for y in(5.5,9.5,13):tube([(-3.5+.5*i,y,3.97-.35*math.sin(math.pi*i/14)) for i in range(15)],.01,DARK())
        sign('TOY EXCHANGE',.62,emit('teA','#ffb050',2.2),None,(0,14.4,3.5),ex=.03);lamp('AREA',(0,13,4.4),(0,11,.8),'#ffb060',330,2.5);lamp('SPOT',(-2,4,4.6),(0,5.2,.8),'#ffd6a0',300,.15,50);lamp('SPOT',(4,4.5,4.5),(4.8,7.1,.7),'#ffd6a0',240,.15,45);lamp('AREA',(-5.5,7,4.6),(-4,9,1.6),'#ff9a60',160,2)
    if style=='B':
        box((20,18,.2),M('fB','#4a4c4a','#2e302f',rough=.4,wet=1,stain=.6,bump=.4,bs=12),None,(0,8,-.1),b=0);w=wallm('wB','#3a4448','#262e32',pat='brick',ps=(.4,.16),gap=.01);box((20,.2,7),w,None,(0,17,3.5),b=0);[box((.2,18,7),w,None,(s*9,8,3.5),b=0) for s in(-1,1)]
        st=STEEL()
        for s in(-1,1):
            for k in range(4):
                X=s*(3.2 if s<0 else 7.6);y=5.2+2.5*k
                for a in(0,2.2):box((.08,.08,5),st,None,(X,y+a,2.5),b=.005);box((.08,.08,5),st,None,(X+s*.9,y+a,2.5),b=.005)
                for z in(.35,1.6,2.85,4.1):
                    box((1.0,2.3,.06),st,None,(X+s*.45,y+1.1,z),b=.005)
                    for j in range(3):
                        if q.random()<.8:c=q.uniform(.42,.68);crate((X+s*.45,y+.35+.75*j,z+.03),c,q.uniform(-9,9)) if q.random()<.6 else plush(X+s*.2,y+.35+.75*j,z+.03,q.uniform(1.2,1.9),PLC[q.randrange(6)],q)
        for y,e in((4.4,1500),(7.4,1300),(10.6,1100),(13.4,900)):cyl(.06,.3,.22,JADE(),None,(0 if y!=7.4 else 1.4,y,4.3));ell(.08,emit('hl','#e8f4ff',60),None,(0 if y!=7.4 else 1.4,y,4.2));lamp('SPOT',(0 if y!=7.4 else 1.4,y,4.1),(0 if y!=7.4 else 2.6,y,0),'#cfe4f4',e,.08,62,.35)
        lamp('SPOT',(6,5,5),(5.9,7.1,.5),'#cfe4f4',800,.1,40);lamp('AREA',(-.5,3,6),(-3,9,1.5),'#5f8fc0',900,3);lamp('AREA',(1,3,6),(6.5,10,1.5),'#5f8fc0',700,3);box((2.4,.05,1.5),emit('wnB','#5f86a8',.5),None,(-5.5,16.85,5.2),b=0)
    if style=='C':
        fl=M('fC','#6a4c30','#452f1c',rough=.5,pat='plank',ps=(2.4,.24),gap=.01,stain=.6,wet=.35,salt=.2);box((16,16,.2),fl,None,(0,8,-.1),b=0);w=M('wC','#5a4430','#38291c',rough=.8,pat='wv',ps=(6,.24),gap=.012,stain=.9,salt=.25)
        for s in(-1,1):box((.2,16,9),w,None,(s*3.6+ (1.2 if s>0 else 0),8,3.7),(0,-s*32,0),b=0) if s<0 else box((.2,16,11),w,None,(6.9,8,3.2),(0,-32,0),b=0)
        box((20,.2,9),w,None,(0,14.9,4),b=0);bm=M('beam','#3d2b1b','#261a10',rough=.75,pat='wplank',ps=(9,.3),gap=.004,stain=.6)
        for y in(4.6,7.9,11.2,14):box((.3,.3,9),bm,None,(-3.25,y,3.7),(0,32,0),b=.02);box((.3,.3,11),bm,None,(6.5,y,3.2),(0,-32,0),b=.02);box((9,.26,.28),bm,None,(.5,y,4.5),b=.02)
        cyl(1.35,1.35,.05,emit('moon','#9fc4e8',1.6),None,(.1,14.75,3.1),(90,0,0),seg=64);tor(1.4,.12,bm,None,(.1,14.65,3.1),(90,0,0));[box((2.7,.06,.08),bm,None,(.1,14.62,3.1),(0,a,0),b=0) for a in(0,90)]
        lamp('AREA',(.1,14.3,3.1),(0,5,.6),'#9fc4ee',900,2.3);lamp('SPOT',(-2.2,4.4,4.1),(0,5.3,.8),'#ffc888',260,.1,46);ell(.09,emit('lc','#ffc070',40),None,(-1.6,5.0,3.3));cyl(.05,.2,.16,GOLD(),None,(-1.6,5.0,3.42));tube([(-1.6,5,3.5),(-1.6,5,4.5)],.008,DARK());lamp('SPOT',(4,4.6,4.2),(5.2,7.1,.6),'#ffc888',230,.1,44)
        H=CREAM()
        for x,y,z,c in((-2.1,8.6,2.6,0),(2.9,9.4,2.8,1),(-2.0,11.6,2.7,2),(2.4,12.4,2.7,3)):
            m=(RED(),JADE(),H,GOLD())[c];tube([(x,y,z-.6),(x,y,4.5)],.02,GOLD());blob([((0,0,0),(.2,.42,.2)),((0,-.38,.2),(.1,.13,.22)),((0,-.55,.36),(.08,.18,.08))],m,None,(x,y,z),(0,0,rnd.uniform(-50,50)),vox=.03)
        for i in range(9):crate((-2.5+.1*q.random(),3.6+1.05*i,0),q.uniform(.5,.8),q.uniform(-20,20))
        for i in range(8):plush(-2.45,4.1+1.1*i,.72,q.uniform(1,1.5),PLC[i%6],q)
    k={'A':'#ffe0b0','B':'#dcecf8','C':'#ffe2bc'}[style];lamp('SPOT',(.9,3.0,3.7),(0,6.7,1.5),k,{'A':520,'B':620,'C':460}[style],.12,34,.8);lamp('SPOT',(0,2.6,3.5),(0,4.9,.8),k,150,.1,40,.8)
    lamp('AREA',(0,-.6,2.9),(0,1.5,1),'#9fb8c0',26,1.2);lamp('SPOT',(0,.2,2.4),(0,1.8,2.95),'#c8b890',30,.1,60)
    litter(6,6,50,4);world((.05,.07,.1),.45)
def toybox(y):
    st=STEEL();box((.9,.7,.07),RED(),None,(0,y,.92),b=.02);[cyl(.06,.06,.04,DARK(),None,(a*.36,y+b*.25,.85),(0,90,0)) for a in(-1,1) for b in(-1,1)]
