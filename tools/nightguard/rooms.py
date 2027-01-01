import json;from cast import *
D=json.load(open('/tmp/atlas/Data/Rooms.json'));RM={r['id']:r for r in D['rooms']};rn=random.Random(3)
def sign(t,size,m,p=None,loc=(0,0,0),rot=(90,0,0),ex=.01):
    c=bpy.data.curves.new('t','FONT');c.body=t;c.size=size;c.extrude=ex;c.align_x='CENTER';c.align_y='CENTER';c.materials.append(m);return link(bpy.data.objects.new('t',c),p,loc,rot)
class Room:
    def __init__(s,i,h=3.2,wall=None,floor=None,ceil=None,skirt=None,dado=None):
        r=RM[i];s.w,s.d=r['metres'];s.h=h;s.r=r;w,d=s.w,s.d;t=.2
        box((w+.4,d+.4,.2),floor,None,(0,0,-.1),b=0)
        if ceil:box((w+.4,d+.4,.2),ceil,None,(0,0,h+.1),b=0)
        dk=M('tunnel','#1a1d1e',rough=.9,stain=.6)
        for side in 'NSEW':
            L=w if side in'NS' else d;o=side in r['portals'];pw,ph=1.9,2.5;rot={'N':0,'S':180,'E':-90,'W':90}[side];e=E(None,{'N':(0,d/2,0),'S':(0,-d/2,0),'E':(w/2,0,0),'W':(-w/2,0,0)}[side],(0,0,rot))
            def seg(x0,x1,z0,z1,m=wall,y=t/2,th=t):
                if x1-x0>.01:box((x1-x0,th,z1-z0),m,e,((x0+x1)/2,y,(z0+z1)/2),b=0)
            if o:
                seg(-L/2-.2,-pw/2,0,h);seg(pw/2,L/2+.2,0,h);seg(-pw/2,pw/2,ph,h);fr=M('frame','#2f3a38','#1e2625',rough=.45,wear=.5,under='#5a3320',salt=.3)
                for x in(-1,1):box((.12,.34,ph+.06),fr,e,(x*(pw/2+.02),.05,ph/2),b=.015);box((.1,2.6,ph+.2),dk,e,(x*(pw/2+.05),1.5,ph/2),b=0)
                box((pw+.28,.34,.14),fr,e,(0,.05,ph+.05),b=.015);box((pw+.4,2.6,.1),dk,e,(0,1.5,ph+.1),b=0);box((pw+.4,2.6,.1),dk,e,(0,1.5,-.06),b=0);box((pw+.4,.1,3),dk,e,(0,2.85,1.4),b=0)
                for q in(-1,1):
                    if skirt:seg(*((-L/2,-pw/2-.1) if q<0 else (pw/2+.1,L/2)),0,.16,skirt,-.015,.04)
                    if dado:seg(*((-L/2,-pw/2-.1) if q<0 else (pw/2+.1,L/2)),0,1.15,dado,-.01,.03);seg(*((-L/2,-pw/2-.1) if q<0 else (pw/2+.1,L/2)),1.13,1.2,skirt or dado,-.02,.06)
            else:
                seg(-L/2-.2,L/2+.2,0,h)
                if skirt:seg(-L/2,L/2,0,.16,skirt,-.015,.04)
                if dado:seg(-L/2,L/2,0,1.15,dado,-.01,.03);seg(-L/2,L/2,1.13,1.2,skirt or dado,-.02,.06)
    def xy(s,u,v,z=0):return((u-.5)*s.w,(.5-v)*s.d,z)
    def prop(s,k,z=0):return s.xy(*s.r['propCentres'][k],z)
    def cam(s,z,tz,fov=78,roll=0,to=None,at=None):
        a=at or s.xy(*s.r['origin'],z);b=to or s.xy(*s.r['target'],tz);d=Vector(b)-Vector(a);f=max(5,min(9.5,max(s.w,s.d)*.62));world((.05,.07,.09),.55)
        lamp('AREA',Vector(a)+Vector((.25,0,.12)),b,'#a8c8c0',IRK*f*f,.35);return cam(a,b,fov,roll)
IRK=3.1
def litter(w,d,n,seed=1,papers=True):
    q=random.Random(seed);pm=[M('pap1','#a39a84',rough=.9,stain=.8),M('pap2','#7c2f28',rough=.9,stain=.6),M('pap3','#3f6b66',rough=.9,stain=.6)];g=M('grit','#4a453c',rough=1)
    for i in range(n):
        p=(q.uniform(-w/2,w/2)*.95,q.uniform(-d/2,d/2)*.95)
        if papers and i%3==0:box((q.uniform(.05,.2),q.uniform(.04,.14),.003),pm[i%9//3],None,(*p,.006+.004*q.random()),(q.uniform(-8,8),q.uniform(-8,8),q.uniform(0,360)),b=0)
        else:ell((q.uniform(.008,.035),q.uniform(.008,.03),.012),g,None,(*p,.004),seg=6)
def bulbs(pts,on='#ffcf8a',k=14,dead=.35,r=.035,seed=2):
    q=random.Random(seed);h=M('bulbh','#2a2620',rough=.5,metal=.6)
    for p in pts:
        cyl(r*.7,r*.7,.04,h,None,(p[0],p[1],p[2]+r),seg=10);ell(r,emit('bulb'+on,on,k) if q.random()>dead else M('bulboff','#7a7468',rough=.1,coat=1,bump=0),None,p,seg=12)
def cable(a,b,sag=.3,r=.012,m=None):
    a,b=Vector(a),Vector(b);tube([a,(a+b)/2-Vector((0,0,sag)),b],r,m or M('cab','#0c0c0c',rough=.5))
def crate(p,s,rot=0):
    w=M('crw','#6b5238','#4a3826',rough=.85,pat='wplank',ps=(9,.14),gap=.012,stain=.6);e=E(None,p,(0,0,rot));box((s,s,s),w,e,(0,0,s/2),b=.008);f=M('crf','#54402a',rough=.85,stain=.5,wear=.3)
    for a in(-1,1):
        for c in(-1,1):box((.07,.07,s+.02),f,e,(a*s/2,c*s/2,s/2),b=.006);box((s+.04,.05,.07),f,e,(0,c*(s/2+.01),s*(.04 if a<0 else .96)),b=.006)
def tarp():pass
def wallm(n,c,c2=None,**k):return M(n,c,c2,**{**dict(rough=.75,stain=.85,stc='#1f1a12',wear=.2,under='#6d665a',ur=.95,salt=.3,bump=.5,bs=14),**k})
STEEL=lambda:M('rsteel','#5d6364','#3d4243',rough=.45,metal=.8,wear=.5,under='#6b3517',um=0,bump=.3)
GOLD=lambda:M('gold','#b98a3a','#7c5a22',rough=.38,metal=1,wear=.35,under='#2f4a38',um=.3,bump=.25)
JADE=lambda:M('jade','#3f7f73','#2c5f57',rough=.45,wear=.5,under='#6b5238',stain=.6,salt=.4,coat=.2)
RED=lambda:M('cred','#8a2a22','#5f1c18',rough=.45,wear=.45,under='#6b5238',stain=.5,coat=.2)
CREAM=lambda:M('cream','#b9ad8c','#8f8366',rough=.5,wear=.42,under='#5a4632',stain=.7,coat=.2)
DARK=lambda:M('dkm','#151719','#0d0e10',rough=.5,metal=.3,bump=.3)
def r1():
    R0=Room(1,6.2,wallm('w1','#31504c','#213a39'),M('f1','#5a4632','#3d2f22',rough=.5,pat='plank',ps=(1.8,.16),gap=.006,wet=.75,salt=.3,stain=.2),M('c1','#1a2022',rough=.9,stain=.6),CREAM(),M('dd1','#274641','#1a302e',rough=.6,pat='wv',ps=(3,.15),gap=.008,stain=.8,salt=.3))
    bx,by,_=R0.prop(0);st=M('stagew','#4a382a','#33261c',rough=.4,pat='plank',ps=(2.2,.14),gap=.006,coat=.2,wet=.4);box((9.5,3.8,.75),st,None,(bx,by+.1,.375),b=.03);sk=M('skirtv','#6d1f1d','#3d1212',rough=.9,fab=1,stain=.6)
    for i in range(38):cyl(.13,.16,.72,sk,None,(bx-4.65+i*.252,by-1.82,.36),seg=14)
    sh=CREAM()
    for i in range(13):
        a=R(-78+13*i);tube([(bx,by+1.2,.9),(bx+1.9*math.sin(a),by+1.45,.9+1.9*math.cos(a)),(bx+3.6*math.sin(a),by+.9,.95+3.5*math.cos(a)),(bx+4.1*math.sin(a),by+.3,1+4*math.cos(a))],[.05,.3,.48,.42],sh if i%2 else JADE(),res=5)
    bulbs([(bx+4.3*math.sin(R(-80+8*i)),by-.0,1+4.15*math.cos(R(-80+8*i))) for i in range(21)],k=20)
    for s in(-1,1):
        for j in range(3):
            pts=[(bx+s*(5.1-j*.0)+.55*math.sin(k*.9)+s*.0,by-1.7+j*.35,.75+k*.42) for k in range(9)];tube(pts,[.34-.02*k for k in range(9)],[M('wave1','#2b5f7a','#1b4258',rough=.5,wear=.4,under='#b9ad8c',stain=.5),M('wave2','#4f8fa0','#2f6678',rough=.5,wear=.4,under='#b9ad8c',stain=.5),CREAM()][j])
    g=STEEL();cyl(.17,.19,.03,g,None,(bx,by-1,.77));cyl(.013,.013,1.45,g,None,(bx,by-1,1.5));cyl(.03,.045,.13,DARK(),None,(bx,by-1.04,2.27),(70,0,0),b=.01);ell(.045,g,None,(bx,by-1.1,2.3))
    px,py,_=R0.prop(1);pm=CREAM();box((1.7,.75,1.15),pm,None,(px+1.2,py-.4,.72),(0,0,24),b=.06);box((1.6,.32,.06),M('ivk','#c8bfa4',rough=.25,coat=.5,pat='wall',ps=(.045,2),gap=.006),None,(px+1.45,py-.92,.82),(0,0,24),b=.01)
    for i in range(7):a=R(-60+20*i);tube([(px+1.2,py-.2,1.3),(px+1.2+.9*math.sin(a),py-.25,1.35+.9*math.cos(a))],[.03,.17],sh)
    fx,fy,_=R0.prop(2)
    for i in range(12):x=bx-4.4+i*.8;cyl(.09,.13,.11,GOLD(),None,(x,by-1.95,.8),(-35,0,0),seg=16,cap=False);ell(.04,emit('foot','#ffbf6a',5 if i%4!=2 else .0),None,(x,by-1.93,.82),seg=10)
    for i in range(7):
        x=-6+i*1.9;y=fy-1.5;cyl(.02,.02,.95,GOLD(),None,(x,y,.47));cyl(.15,.17,.04,GOLD(),None,(x,y,.02));ell(.04,GOLD(),None,(x,y,.97))
        if i<6 and i!=3:tube([(x,y,.9),(x+.95,y,.58),(x+1.9,y,.9)],.022,sk)
    for r in range(2):
        for i in range(6):
            if rn.random()<.8:chair((-5+i*1.7+rn.uniform(-.2,.2),-3.4-r*1.1,0),rn.uniform(-25,25),i==2)
    litter(17,11,140);sign('SALT PAVILION',.52,emit('sgn','#ffb45a',1.2),None,(bx,by-.1,5.62))
    lamp('SPOT',(bx+.4,by-4.5,5.9),(bx,by-.6,1.2),'#ffb060',1500,.14,34,.35);lamp('SPOT',(-7.5,-3,5.6),(-2,2,0),'#4f86b8',700,.5,80);lamp('AREA',(7,0,4),(2,0,.5),'#3f6f90',120,1.5);lamp('POINT',(bx,by-1.7,.95),col='#ff9a4a',e=45,size=.4)
    R0.cam(3.3,1.15,80,to=(.3,2.4,2.1),at=(-3.1,-3.4,3.0));return dict(brass=(bx-.1,by-.95,.75,-14),brassW=(bx-.3,by-.95,.75,-72),brassE=(bx+.3,by-.95,.75,62),pearl=(2.0,-.7,0,-52))
def chair(p,rot=0,fallen=False):
    e=E(None,(p[0],p[1],p[2]+(.24 if fallen else 0)),(82 if fallen else 0,0,rot));w=M('chw','#5a4630','#3c2e20',rough=.6,wear=.4,stain=.5);g=STEEL();box((.42,.42,.04),w,e,(0,0,.46),b=.015);box((.42,.03,.22),w,e,(0,.2,.84),(-6,0,0),b=.012)
    for x in(-1,1):tube([(x*.19,-.19,0),(x*.19,-.17,.45)],.012,g,e);tube([(x*.19,.22,0),(x*.19,.18,.45),(x*.19,.21,.95)],.012,g,e)
def r2():
    R0=Room(2,3.5,wallm('w2','#2a2f45','#1b1f30'),M('f2','#3a2f4a','#241d30',rough=.85,fab=.8,wet=.5,stain=.5),M('c2','#15171c',rough=.9,pat='tile',ps=(.6,.6),gap=.012),M('sk2','#16181c',rough=.4))
    pal=[RED(),JADE(),M('cabn','#253a66','#182848',rough=.4,wear=.4,under='#6b5238',coat=.3),CREAM()]
    def cab(x,y,rot,i,on):
        e=E(None,(x,y,0),(0,0,rot));m=pal[i%4];dk=DARK();box((.72,.82,.95),m,e,(0,0,.475),b=.03);box((.72,.5,.95),m,e,(0,.16,1.42),b=.03);box((.72,.72,.3),m,e,(0,.05,1.98),b=.03);box((.6,.04,.56),dk,e,(0,-.1,1.42),(-14,0,0),b=.01)
        box((.5,.02,.42),emit('scr%d'%(i%3),['#1f8f9a','#2a9fb0','#175a70'][i%3],2.2) if on else M('crt','#0a0d0e',rough=.04,coat=1,bump=0,grime=.2),e,(0,-.125,1.42),(-14,0,0),b=.03);box((.7,.36,.07),dk,e,(0,-.3,1.0),(14,0,0),b=.02)
        box((.62,.03,.2),emit('mq%d'%(i%2),['#4fe0e8','#ff8a4a'][i%2],3.5) if on or i%3==0 else M('mqoff','#2c3c40',rough=.3,coat=.5,stain=.5),e,(0,-.325,1.98),b=.01)
        cyl(.012,.012,.1,STEEL(),e,(-.16,-.32,1.07));ell(.027,RED(),e,(-.16,-.32,1.13),seg=14);[cyl(.018,.018,.02,RED() if k%2 else CREAM(),e,(.05+.07*k,-.3,1.045),seg=12) for k in range(3)];box((.3,.02,.36),dk,e,(0,-.415,.45),b=.01);[box((.03,.012,.07),STEEL(),e,(-.06+.12*k,-.428,.52),b=.004) for k in(0,1)]
    for i in range(6):cab(-6.3,3.1-i*.98+.0,90,i,i in(1,4))
    for i in range(7):
        if i not in(3,):cab(-4.4+i*.95,3.45,0,i+1,i in(2,5))
    for i in range(3):
        y=1.7-i*1.6;e=E(None,(-2.3,y,0),(0,0,90));m=pal[(i+2)%4];box((.72,1.35,.2),m,e,(0,0,.86),(5,0,0),b=.03);box((.72,.28,.8),m,e,(0,.66,1.4),b=.03);box((.62,1.2,.01),glass('pg',dirt=.5),e,(0,-.02,.975),(5,0,0),b=0);box((.6,.02,.6),emit('bb%d'%i,['#3fb8c8','#803018','#3fb8c8'][i],1.6 if i!=1 else .15),e,(0,.51,1.42),b=.01)
        for a in(-1,1):[cyl(.03,.02,.78,STEEL(),e,(a*.3,b*.58,.39)) for b in(-1,1)]
    tx,ty,_=R0.prop(2);cyl(.34,.3,.75,STEEL(),None,(tx-.6,ty,.375),cap=False,seg=40);tor(.34,.02,GOLD(),None,(tx-.6,ty,.75));
    for i in range(60):cyl(.02,.02,.005,GOLD(),None,(tx-.6+rn.gauss(0,.13) if i<35 else tx-.9+rn.gauss(0,.5),ty+rn.gauss(0,.13) if i<35 else ty-.3+rn.gauss(0,.4),(.66+rn.random()*.07) if i<35 else .01),(rn.uniform(-40,40) if i<35 else 0,0,0),seg=14)
    sx,sy,_=R0.prop(3);box((2.4,.14,.7),JADE(),None,(sx-1.2,sy-.1,2.85),b=.04);sign('PRIZES',.42,emit('prz','#ffb45a',3),None,(sx-1.2,sy-.19,2.84));bulbs([(sx-2.3+i*.28,sy-.2,2.44) for i in range(9)],k=10)
    for x in(-2.3,-.1):cable((sx+x,sy-.1,3.2),(sx+x,sy-.1,3.5),0,.01)
    litter(13,7.5,110,5);lamp('SPOT',(5.5,-2,3.3),(-3,1,.8),'#5fa6c8',260,.3,70);lamp('AREA',(-4,2.3,2.6),(-4,1,0),'#38d0e0',26,1.5);lamp('POINT',(3.4,2.4,2.4),col='#ffa050',e=40,size=.2);lamp('AREA',(0,0,3.3),(0,0,0),'#3a5a80',34,3)
    R0.cam(2.7,1.0,82);return dict(brass=(.4,.9,0,42),pearl=(1.3,1.9,0,24))
def r3():
    R0=Room(3,6,wallm('w3','#3d4a52','#283238'),M('f3','#4c4a44','#33322e',rough=.55,pat='brick',ps=(.5,.24),gap=.008,wet=.85),M('c3','#12161a',rough=.9),None);cx,cy,_=R0.prop(0)
    fl=M('cdeck','#5a4632','#3a2c20',rough=.5,pat='plank',ps=(1.4,.18),coat=.1,wet=.4);cyl(4.3,4.3,.35,RED(),None,(cx,cy,.18),seg=80);cyl(4.2,4.2,.04,fl,None,(cx,cy,.37),seg=80);cyl(.85,.85,3.6,CREAM(),None,(cx,cy,2.1),seg=12);tor(.88,.05,GOLD(),None,(cx,cy,1));tor(.88,.05,GOLD(),None,(cx,cy,3.4))
    for i in range(12):a=R(30*i+15);box((.34,.03,1.5),M('mirp','#8a9694',rough=.05,metal=1,stain=.8,bump=.05),None,(cx+.84*math.sin(a),cy+.84*math.cos(a),2.2),(0,0,-30*i-15),b=.005);tor(.2,.02,GOLD(),None,(cx+.87*math.sin(a),cy+.87*math.cos(a),2.2),(90,0,-30*i-15),sy=3.8)
    for i in range(16):
        a=R(22.5*i);o=E(None,(cx,cy,0),(0,0,22.5*i));m=(CREAM(),JADE(),CREAM(),RED())[i%4];bm=bmesh.new();w=4.5*math.sin(R(11.25));v=[bm.verts.new(q) for q in((-w,4.4,4),(w,4.4,4),(.02,.1,5.3),(-.02,.1,5.3))];bm.faces.new(v);solid(fin(bm,m,o,(0,0,0),(0,0,0),False),.03);box((2*w,.08,.5),m,o,(0,4.42,3.8),b=.02);ell((w*.9,.07,.14),m,o,(0,4.42,3.55));bulbs([],k=8)
    bulbs([(cx+4.5*math.sin(R(7.5*i)),cy+4.5*math.cos(R(7.5*i)),3.98) for i in range(48)],'#ffe0a8',16,.45)
    def horse(a,z,k):
        e=E(None,(cx+3.1*math.sin(R(a)),cy+3.1*math.cos(R(a)),z),(0,0,-a+90));m=(CREAM(),JADE(),M('hblue','#4a7088','#2c4a5e',rough=.4,wear=.5,under='#6b5238',coat=.3))[k%3]
        pts=[(0,-.3,1.5),(0,-.16,1.62),(0,.04,1.5),(0,.1,1.25),(0,-.06,1.0),(0,-.12,.75),(0,.02,.45),(0,.14,.2),(0,.06,-.02),(0,-.16,-.06),(0,-.28,.1),(0,-.18,.24),(0,-.08,.16)];tube(pts,[.1,.14,.13,.13,.2,.23,.17,.115,.085,.065,.05,.035,.02],m,e);[tor(.235-.018*abs(k-3),.012,GOLD(),e,(0,-.06-.02*k,1.05-.1*k),(0,0,0)) for k in range(6)];tube([(0,-.26,1.56),(0,-.44,1.46),(0,-.62,1.38),(0,-.68,1.36)],[.1,.06,.045,.06],m,e);[ell(.035,DARK(),e,(s*.105,-.22,1.62),seg=12) for s in(-1,1)];[cyl(.03,.002,.2,GOLD(),e,(0,-.12+.07*k,1.78-.02*k),(-15*k,0,0),seg=6) for k in range(4)]
        for i in range(8):q=Vector(pts[1]).lerp(Vector(pts[4]),i/7);cyl(.05,.003,.16,GOLD(),e,(0,q.y+.19+.06*math.sin(i*.5),q.z+.05),(-65,0,0),seg=6)
        blob([((0,.14,1.0),(.2,.2,.07))],RED(),e);cyl(.028,.028,3.6,GOLD(),e,(0,.05,1.6))
    for i,a in enumerate((8,52,98,142,188,232,278,322)):horse(a,.55+.25*(i%3),i)
    sx,sy,_=R0.prop(1);tx,ty,_=R0.prop(2);cyl(.05,.05,2.6,RED(),None,(tx,ty,1.3));box((.4,.12,.5),CREAM(),None,(tx,ty,1.9),b=.03);sign('RIDE\n1 TOKEN',.09,DARK(),None,(tx,ty-.07,1.9));bxx,byy,_=R0.prop(3);box((.5,.4,1.1),STEEL(),None,(bxx,byy,.55),b=.03);tube([(bxx,byy-.1,1.1),(bxx+.1,byy-.2,1.6)],.025,STEEL());ell(.05,RED(),None,(bxx+.1,byy-.2,1.62))
    for x,y in((-4.6,-3.4),(3.0,-4.9)):cyl(.06,.06,5.8,STEEL(),None,(x,y,2.9))
    for i in range(18):tor(.045,.01,STEEL(),None,(2.3,-3.2,5.9-i*.085),(90,0,90*(i%2)),sy=1.5)
    litter(15,13,120,8);lamp('AREA',(cx,cy,3.75),(cx,cy,0),'#ffd9a0',170,3);lamp('SPOT',(-6.5,-5,5.4),(1,1,.5),'#4f86b8',900,.25,75);lamp('SPOT',(7,5,5),(1,0,1),'#5f90b0',500,.3,60);lamp('POINT',(4.6,3,3.3),col='#ffc888',e=60,size=.3)
    R0.cam(2.9,1.5,80,to=(1.2,.8,1.9));return dict(pearl=(-1.1,-2.3,.39,-30),brass=(3.5,-2.7,0,-62))
def r4():
    R0=Room(4,3.2,wallm('w4','#5a2c2a','#3c1c1c'),M('f4','#8a8068','#2a2624',rough=.45,pat='tile',ps=(.45,.45),gap=.006,pc='#2b2422',wet=.7,stain=.2),M('c4','#1c1614',rough=.9,stain=.6),CREAM(),M('dd4','#8f8366','#5a5040',rough=.6,pat='wv',ps=(3,.3),gap=.006,pc='#6d1f1d',stain=.8))
    w=M('cw','#4d3826','#33251a',rough=.45,wear=.35,coat=.3,stain=.4);gx,gy,_=R0.prop(1);box((3.6,.75,.35),w,None,(gx-.2,gy-.1,.175),b=.02);box((3.5,.68,.55),glass('cg',dirt=.35),None,(gx-.2,gy-.1,.63),b=.005);[box((.04,.04,.58),GOLD(),None,(gx-.2+a*1.75,gy-.1+b*.34,.63),b=.005) for a in(-1,0,1) for b in(-1,1)];box((3.64,.8,.05),w,None,(gx-.2,gy-.1,.93),b=.012)
    def toy(p,s,k,rot=0):
        e=E(None,p,(0,0,rot));m=M('toy%d'%k,['#6b4a35','#8a7a66','#4a5f6b','#7a3a3a','#55603a'][k],rough=.95,bump=1,bs=70,stain=.5);o=[((0,0,.16),(.13,.11,.15)),((0,-.01,.36),(.11,.1,.1)),((-.09,0,.45),(.04,.025,.04)),((.09,0,.45),(.04,.025,.04)),((-.14,-.04,.2),(.04,.04,.1),(20,25,0)),((.14,-.04,.2),(.04,.04,.1),(20,-25,0)),((-.07,-.1,.05),(.05,.1,.045)),((.07,-.1,.05),(.05,.1,.045)),((0,-.1,.33),(.045,.035,.035))];b=blob(o,m,e,vox=.014,sm=3);e.scale=(s,)*3;[ell(.016,DARK(),e,(a*.045,-.098,.385),seg=10) for a in(-1,1)]
    for i in range(6):toy((gx-1.6+i*.55,gy-.1,.36),.9,i%5,rn.uniform(-30,30))
    for z in(.75,1.35,1.95):
        for X in(-2.95,2.95):
            box((3.4,.42,.04),w,None,(X,3.25,z),b=.008)
            for i in range(6):toy((X-1.35+i*.54+rn.uniform(-.05,.05),3.2,z+.02),rn.uniform(.85,1.1),rn.randrange(5),rn.uniform(-35,35))
    sx,sy,_=R0.prop(2)
    for i in range(9):toy((sx+.4+rn.uniform(-.4,.5),sy+rn.uniform(-.7,.7),rn.choice((0,0,.3))),rn.uniform(1,1.7),rn.randrange(5),rn.uniform(60,140))
    tx,ty,_=R0.prop(0)
    for i in range(3):box((.5,.5,.6),RED(),None,(tx-.3+i*.0,ty-.6*i+.3,.3),b=.03)
    for i in range(15):
        x=-4.2+i*.45;y=1.9+.25*math.sin(i);pts=[(x,y,3.15),(x+.03*math.sin(i),y+.06,2.8),(x-.05,y,2.45+.12*math.sin(i*2.1))];c=tube(pts,.001,CREAM());c.data.bevel_depth=.0;c.data.extrude=.035;c.data.materials[0]=M('tick%d'%(i%2),('#a8843a','#8a2a22')[i%2],rough=.9,stain=.5)
    fx,fy,_=R0.prop(3);box((.06,1.9,1.1),w,None,(fx-.3,fy,.55),b=.02);litter(9,6.5,90,9)
    for x in(-1.6,1.9):cyl(.02,.02,.5,DARK(),None,(x,.5,2.95));cyl(.06,.24,.2,RED(),None,(x,.5,2.62),(180,0,0),cap=False);ell(.06,emit('rl','#ff7a4a',30),None,(x,.5,2.56));lamp('SPOT',(x,.5,2.5),(x,.5,0),'#ff8a58',210,.08,115,.6)
    lamp('SPOT',(-4.3,-2.9,2.9),(0,1,.8),'#4f86b8',90,.3,80);lamp('AREA',(0,3.6,1.6),(0,2,1),'#6090b0',10,1)
    R0.cam(2.7,.9,84,at=(2.9,-3.1,2.75),to=(-.6,1.0,.95));return dict(brass=(-.1,1.9,0,28),pearl=(-3.2,-.7,0,66),diver=(-1.9,1.5,0,46))
def r5():
    R0=Room(5,3.6,wallm('w5','#45606a','#2e444c'),M('f5','#7d7a6a','#2e4a4a',rough=.4,pat='tile',ps=(.5,.5),gap=.007,pc='#2c3f42',wet=.9,stain=.2),M('c5','#1a2024',rough=.9,pat='tile',ps=(.6,.6),gap=.01,stain=.6),CREAM())
    cl=M('cloth','#a8a08c','#857d6a',rough=.9,fab=.8,stain=.9,stc='#3a2c1a');
    def table(x,y,L):
        box((.95,L,.05),cl,None,(x,y,.76),b=.02)
        for s in(-1,1):
            n=int(L/.16);[cyl(.055,.095,.5,cl,None,(x+s*.48,y-L/2+.08+.16*i,.52+.02*rn.random()),seg=10) for i in range(n)]
        for i in range(int(L/.62)):
            yy=y-L/2+.35+i*.62
            for s in(-1,1):
                cyl(.11,.08,.015,CREAM(),None,(x+s*.3,yy,.795),seg=24)
                if rn.random()<.75:f=rn.random()<.35;cyl(.03,.04,.1,(RED(),JADE(),CREAM())[rn.randrange(3)],None,(x+s*.16,yy+.1,.83 if not f else .82),(90 if f else 0,0,rn.uniform(0,180)),seg=16,cap=False)
                if rn.random()<.6:cyl(.07,.002,.19,(RED(),JADE(),GOLD())[rn.randrange(3)],None,(x+s*rn.uniform(.1,.35),yy-.15,.88),(rn.uniform(-10,10),0,0),seg=18)
                if rn.random()<.8:chair((x+s*.85,yy,0),90*-s+rn.uniform(-15,15),rn.random()<.1)
    table(-4.2,-.2,6.2);table(.4,-.2,6.2);tx,ty,_=R0.prop(1);e=E(None,(.4,1.2,.79));pink=M('cake','#a07a78','#7a5a5a',rough=.6,stain=.9,stc='#2a3a1a',bump=1,bs=20)
    for i,(r,h) in enumerate(((.3,.16),(.22,.15),(.14,.14))):cyl(r,r*.97,h,pink,e,(0,0,.1+.15*i),(3,2,0),b=.03)
    [cyl(.012,.012,.12,CREAM(),e,(.08*math.cos(i*1.3),.08*math.sin(i*1.3),.56),seg=8) for i in range(5)]
    gx,gy,_=R0.prop(2);ca=STEEL();box((1.3,.8,.05),ca,None,(gx,gy,.3),b=.01);[cyl(.08,.08,.05,DARK(),None,(gx+a*.5,gy+b*.35,.1),(0,90,0)) for a in(-1,1) for b in(-1,1)];tube([(gx-.65,gy-.35,.3),(gx-.72,gy-.35,1),(gx-.72,gy+.35,1),(gx-.65,gy+.35,.3)],.018,ca)
    for i in range(7):
        s=rn.uniform(.22,.42);p=(gx+rn.uniform(-.4,.4),gy+rn.uniform(-.22,.22),.33+s/2+(.35 if i>4 else 0));m=(RED(),JADE(),CREAM())[i%3];ro=rn.uniform(-20,20);box((s,s,s),m,None,p,(0,0,ro),b=.01);box((s*1.02,.04,s*1.02),GOLD(),None,p,(0,0,ro),b=0);box((.04,s*1.02,s*1.02),GOLD(),None,p,(0,0,ro),b=0)
    sea=M('mural','#1f5068','#123646',rough=.7,stain=.7,salt=.5,wear=.4,under='#7d8a86');box((5,.04,1.9),sea,None,(4.9,4.96,1.85),b=0)
    for i in range(7):tube([(2.6+i*.75,4.93,1.2+.1*math.sin(i)),(2.9+i*.75,4.93,1.45),(3.2+i*.75,4.93,1.2)],.03,CREAM())
    blob([((5,4.95,2.1),(.7,.03,.28)),((5.75,4.95,2.2),(.22,.03,.3))],M('whale','#8fa0a0',rough=.7,stain=.8),vox=.02)
    for i in range(11):
        x=-7+i*1.25;z=3.0-.18*math.sin(i*.9+1);col=('#c8784a','#6fa090','#c8a860')[i%3];ell((.2,.2,.17),M('lan%d'%(i%3),col,rough=.9,pat='wall',ps=(9,.04),gap=.004,stain=.5),None,(x,1.4,z));cable((x-.62,1.4,z+.32),(x+.62,1.4,z+.32),.06,.006)
        if i in(2,6,9):lamp('POINT',(x,1.4,z-.25),col='#ffb070',e=26,size=.15)
    for i in range(6):ell((.16,.16,.2),(RED(),JADE(),CREAM())[i%3],None,(-7.6+.3*rn.random()+i*.05,2.5+rn.random(),.5+rn.random()*2.6))
    litter(17,9.5,150,4);box((.1,1.7,2.3),emit('aq','#2fa8a0',1.1),None,(9.9,0,1.25),b=0);lamp('AREA',(8.9,0,1.5),(2,-.5,.5),'#4fd0c8',260,1.8);lamp('SPOT',(-8,-4,3.3),(0,2,.5),'#4f7fb0',330,.3,80);lamp('AREA',(0,0,3.5),(0,0,0),'#50809a',60,4)
    R0.cam(2.6,1,84,to=(.9,1.2,1.15));return dict(pearl=(2.6,.2,0,18),brass=(-1.9,1.3,0,30),diver=(3.9,2.1,0,8))
def r6():
    R0=Room(6,3.6,wallm('w6','#4a4e4a','#303330',pat='wbrick',ps=(.3,.1),gap=.008),M('f6','#3f413f','#2a2b2a',rough=.5,wet=.8,stain=.5,bump=.6),M('c6','#141516',rough=.9,pat='wv',ps=(4,.3)));st=STEEL()
    lx,ly,_=R0.prop(0);lx+=.9;box((2.6,1.1,.1),st,None,(lx,ly,1.0),b=.015);[box((.1,.1,1),RED(),None,(lx+a*1.15,ly+b*.45,.5),b=.01) for a in(-1,1) for b in(-1,1)];tube([(lx-1.1,ly-.45,.1),(lx+1.1,ly-.45,.95)],.035,st);tube([(lx+1.1,ly-.45,.1),(lx-1.1,ly-.45,.95)],.035,st)
    sk=M('skinp','#8b7060',rough=.5,crack=1,crs=14,stain=.6);ell((.17,.19,.2),sk,None,(lx-.6,ly,1.25));[ell(.03,DARK(),None,(lx-.6+s*.07,ly-.17,1.3),seg=12) for s in(-1,1)];tube([(lx+.1,ly-.2,1.09),(lx+.5,ly,1.1),(lx+.9,ly-.15,1.1)],[.05,.06,.04],M('limb','#a89f86',rough=.6,crack=.8,crs=20));[cyl(.02,.03,.16,st,None,(lx+.2+.18*i,ly+.3,1.1),(90,0,40*i),seg=12) for i in range(5)];box((.3,.2,.14),RED(),None,(lx+.95,ly+.25,1.13),b=.02)
    cx,cy,_=R0.prop(1);cx-=.2
    for x in range(12):tube([(cx-1.1+x*.2,cy-1,0),(cx-1.1+x*.2,cy-1,2.6)],.012,st)
    for z in(.05,1.3,2.6):tube([(cx-1.1,cy-1,z),(cx+1.2,cy-1,z)],.025,st);tube([(cx-1.1,cy-1,z),(cx-1.1,cy+1.4,z)],.025,st)
    for x in range(11):tube([(cx-1.1,cy-.8+x*.22,0),(cx-1.1,cy-.8+x*.22,2.6)],.012,st)
    for i in range(5):
        e=E(None,(cx-.7+.45*i,cy+.3+.2*(i%2),1.9-.3*(i%3)));m=[sk,M('porcp','#c9c6bc',rough=.15,coat=1,crack=1,crs=12),st,M('furp','#3b3733',rough=1,bump=1,bs=60),M('limb','#a89f86')][i];ell((.15,.16,.19),m,e);[ell(.035,M('hole','#020202',rough=.9,bump=0),e,(s*.06,-.13,.03),seg=12) for s in(-1,1)];tube([(0,0,.15),(0,0,1.7)],.008,st,e)
    for i in range(3):box((.9,.45,.35),st,None,(cx-.2,cy+.9,.2+.5*i),b=.02)
    ox,oy,_=R0.prop(2);dr=M('drum','#3a4a52','#26323a',rough=.95,wear=.5,under='#7a3e1c',ur=1);[(cyl(.3,.3,.9,dr,None,(ox+dx,oy+dy,.45),seg=40),[tor(.305,.015,dr,None,(ox+dx,oy+dy,z)) for z in(.02,.3,.6,.9)]) for dx,dy in((0,0),(.66,.15),(.35,.65))]
    tx,ty,_=R0.prop(3);box((3.2,.05,1.5),M('pegb','#6b5a40','#4d402c',rough=.8,stain=.6),None,(tx,4.45,1.85),b=.01);out=M('outl','#c8c0a4',rough=.9)
    for i in range(9):
        x=tx-1.4+i*.35
        if i!=5:cyl(.018,.018,.45,(RED(),DARK(),st)[i%3],None,(x,4.38,1.75),seg=12);box((.15,.04,.07),st,None,(x,4.37,2.02),b=.01)
        else:tube([(x-.03,4.415,1.5),(x-.03,4.415,1.95),(x-.11,4.415,1.95),(x-.11,4.415,2.08),(x+.11,4.415,2.08),(x+.11,4.415,1.95),(x+.03,4.415,1.95),(x+.03,4.415,1.5)],.008,out,smooth=False)
    for i in range(6):cable((-5+i*1.8,2,3.5),(-4+i*1.8,1+.5*(i%2),3.5),.5+.3*(i%3),.014)
    litter(11,8.5,120,6);cyl(.03,.03,.9,DARK(),None,(lx+.5,ly-.1,3.1));cyl(.08,.34,.22,JADE(),None,(lx+.5,ly-.1,2.58),(180,0,0),cap=False);ell(.07,emit('wb','#fff0d8',60),None,(lx+.5,ly-.1,2.5));lamp('SPOT',(lx+.5,ly-.1,2.45),(lx+.6,ly-.2,0),'#fff0d8',420,.07,125,.5);lamp('SPOT',(5,-3.5,3.3),(0,1.5,.8),'#4f7fa8',230,.3,75);lamp('POINT',(4.6,2.7,3),col='#ff9a4a',e=30,size=.1)
    R0.cam(2.7,1,82,to=(-.1,1.2,.95));return dict(patch=(-.9,1.0,0,-22),diver=(1.5,-.3,0,-38))
def corr(i,wm,fm,dm,h=2.9):
    return Room(i,h,wm,fm,M('cc','#1b1f20','#101314',rough=.9,stain=.7),CREAM() if i==7 else JADE(),dm)
def r7():
    R0=corr(7,wallm('w7','#4f5a56','#363f3c'),M('f7','#4b4d4a','#2c2e2c',rough=.45,pat='tile',ps=(.6,.6),gap=.008,wet=1,stain=.4),M('dd7','#274641','#1a302e',rough=.5,stain=.8,salt=.4,wear=.4,under='#6d665a'));st=STEEL();W,D0=5,16
    for k,(x,z,r) in enumerate(((-2.3,2.6,.09),(-2.05,2.7,.06),(-2.35,2.3,.05),(-2.3,.35,.07))):cyl(r,r,15.9,(RED(),st,JADE(),st)[k],None,(x,0,z),(90,0,0),seg=20);[cyl(r*1.35,r*1.35,.08,st,None,(x,-7+2.8*j+k*.3,z),(90,0,0),seg=20) for j in range(6)]
    px,py,_=R0.prop(0);[cyl(.1,.1,1.9,(st,RED(),st)[j%3],None,(px+.02*j,py-.2+.0*j,.12+.2*(j//3)+0),(90,0,4*j),seg=18) for j in range(5)]
    gx,gy,_=R0.prop(1);box((1.5,1.1,.02),M('pit','#020303',rough=.9),None,(gx,gy,.003),b=0);[box((.03,1.1,.05),st,None,(gx-.72+.09*j,gy,.015),b=.004) for j in range(17)];[box((1.54,.05,.06),st,None,(gx,gy+a*.55,.015),b=.005) for a in(-1,1)]
    tube([(-2.38,-7.5,1.02),(-2.38,1.5,1.02)],.025,GOLD());[tube([(-2.48,-7+1.6*j,1.02),(-2.38,-7+1.6*j,1.02)],.014,GOLD()) for j in range(6)]
    ex,ey,_=R0.prop(3);box((.12,.6,.26),DARK(),None,(2.36,ey,2.45),b=.01);sign('EXIT',.19,emit('ex','#ff5a3a',5),None,(2.29,ey,2.45),(90,0,-90))
    for j,(y,on) in enumerate(((6,1),(1.2,0),(-3.4,1))):box((.16,1.3,.07),st,None,(.3,y,2.85),b=.01);cyl(.025,.025,1.2,emit('tu','#cfe8ff',12) if on else M('tuo','#55595a',rough=.2,coat=1),None,(.3,y,2.78),(90,0,0));on and lamp('AREA',(.3,y,2.72),(.3,y,0),'#b8dcff',(85,0,34)[j],.16,sx=1.2)
    for j in range(5):box((.03,.5,.7),[CREAM(),RED(),JADE()][j%3],None,(2.44,4.6-1.35*j*2,1.75),(rn.uniform(-5,5),0,0),b=.004)
    litter(4.6,15,120,7);lamp('SPOT',(2.1,ey-.2,2.3),(0,ey-1,0),'#ff6a4a',40,.1,120);lamp('AREA',(0,-5,2.8),(0,-5,0),'#3a6080',18,2);lamp('AREA',(2.9,0,1.4),(0,0,.6),'#ffc890',26,1)
    R0.cam(2.72,.4,74,to=(.35,1.0,.35),at=(-.9,-6.6,2.66));return dict(brass=(.1,3.6,0,6),pearl=(.5,4.0,0,10),diver=(.1,3.8,0,4),brassN=(.75,-1.7,0,14),pearlN=(.8,-1.9,0,20),diverN=(.75,-1.7,0,16))
def r8():
    R0=corr(8,wallm('w8','#3c5a46','#284032'),M('f8','#40453f','#262a26',rough=.35,pat='tile',ps=(.3,.3),gap=.006,wet=1,stain=.4),M('dd8','#2c6b4c','#1c4a34',rough=.25,coat=.5,stain=.8,salt=.4,wear=.4,under='#6d665a'));st=STEEL()
    dx,dy,_=R0.prop(0);cyl(.4,.4,.02,M('pit','#020303',rough=.9),None,(dx,dy,.004));[box((.03,.8*math.sqrt(max(.02,1-((j-5)/5.6)**2)),.03),st,None,(dx-.35+.07*j,dy,.015),b=.004) for j in range(11)]
    gx,gy,_=R0.prop(1);
    for j in range(9):box((.06,.06,2.3),JADE(),None,(2.9,-5+1.35*j,1.35),b=.008);box((.02,1.28,1.9),glass('rg','#a8d0c0',rough=.12,dirt=.5),None,(2.88,-4.33+1.35*j,1.5),b=0)
    box((.05,12.2,2.2),M('sea','#0d2a33','#081a22',rough=.3,stain=.6),None,(2.96,.3,1.45),b=0)
    vx,vy,_=R0.prop(2);tube([(vx-.9,vy,2.9),(vx-.9,vy,1.3),(vx-.3,vy,1.1),(vx-.3,vy,0)],.11,st);tor(.24,.03,RED(),None,(vx-.02,vy-.05,1.15),(0,70,0));[tube([(vx-.02,vy-.05,1.15),(vx-.02+.08*math.cos(R(a)),vy-.05+.23*math.sin(R(a)),1.15+.22*math.cos(R(a)))],.014,RED()) for a in(0,72,144,216,288)]
    rx,ry,_=R0.prop(3);[box((.07,2.8,.07),RED(),None,(-2.9,-1.2+1.5,z),b=.01) for z in(.12,2.45)];yl=M('haz','#b08a2a','#8a6a1c',rough=.6,wear=.4,stain=.4);[box((.25,.1,.01),yl if j%2 else DARK(),None,(-2.3,-1.4+.22*j,.006),(0,0,30),b=0) for j in range(13)]
    for j,(y,on) in enumerate(((5.2,1),(.5,0),(-3.6,1))):cyl(.18,.18,.1,DARK(),None,(0,y,2.84));ell((.14,.14,.1),emit('gl','#c8ffd8',16) if on else M('glo','#556058',rough=.2,coat=1),None,(0,y,2.76));on and lamp('SPOT',(0,y,2.68),(0,y,0),'#b8f0c8',(190,0,70)[j],.1,140,.6)
    for j in range(3):cyl(.045,.045,14.9,st,None,(-2.8+.14*j,0,2.72),(90,0,0),seg=14)
    litter(5.6,14,110,12);lamp('AREA',(2.5,0,1.6),(-1,-1,.6),'#4f90a8',60,2,sx=5);lamp('AREA',(-3.2,0,1.4),(0,0,.6),'#ffc890',26,1)
    R0.cam(2.72,.4,74,to=(-.45,1.0,.35),at=(1.0,-6.2,2.66));return dict(brass=(-.2,3.4,0,-4),pearl=(.3,3.2,0,-8),diver=(-.2,3.6,0,-4),brassN=(-.9,-1.6,0,-14),pearlN=(-.9,-1.8,0,-20),diverN=(-.9,-1.6,0,-16))
def r9():
    wm=wallm('w9','#4a5560','#323b44',bump=.8);R0=Room(9,3.3,wm,M('f9','#3a4248','#22282c',rough=.4,wet=1.1,stain=.4,bump=.6),M('c9','#20262a',rough=.95,stain=.7))
    for s,(x,y,l,r) in enumerate(((0,4.94,15,0),(-7.44,0,10,90),(7.44,0,10,90))):box((l,.02,1.25),M('flood','#232a22','#161b16',rough=.85,stain=1,salt=.9),None,(x,y,.62),(0,0,r),b=0);box((l,.025,.05),M('fsalt','#8f9488',rough=1,stain=.6),None,(x,y,1.26),(0,0,r),b=0)
    for x in(-5,.6,5.4):
        box((.45,.45,3.3),wm,None,(x,2.6,1.65),b=.03);box((.3,10,.35),wm,None,(x,0,3.12),b=.03)
    cx,cy,_=R0.prop(1);[crate((cx+a,cy+b,c),s,r) for a,b,c,s,r in((0,0,0,.95,5),(1.1,.2,0,.85,-8),(.4,.1,.95,.8,14),(-.2,-1.2,0,.7,22),(1.5,-.9,0,1,-3),(1.45,-.8,1,.65,18))]
    bo=JADE();blob([((3.1,3.6,.45),(1.5,.5,.35))],bo,vox=.05,cut=lambda v:v.z>.55)
    px,py,_=R0.prop(2);px+=1.3;py+=.6;cyl(.34,.38,.6,RED(),None,(px,py,.35),b=.03);cyl(.2,.2,.5,STEEL(),None,(px,py,.85),b=.03);cyl(.28,.28,.07,STEEL(),None,(px,py,1.1));tube([(px+.3,py,.3),(px+1,py+.3,.1),(px+2,py+.2,.07),(px+3,py+1.4,.07)],.08,M('rub','#121312','#1c1d1b',rough=.5,bump=.5,salt=.3));ell(.07,emit('pl','#ffb050',40),None,(px,py,1.25));lamp('POINT',(px,py-.1,1.4),col='#ffb060',e=90,size=.08)
    for k in range(8):x=-.3+.35*(k%2)+k*.16;y=-2.4+k*.55;ell((.08,.17,.004),M('boot','#05080a',rough=.03,coat=1,bump=0,grime=0),None,(x,y,.003),(0,0,-20),seg=16)
    for k in range(4):cyl(.07,.07,14.9,STEEL(),None,(0,-1+k*1.3,3.1),(0,90,0),seg=16)
    litter(14,9,100,13);lamp('SPOT',(6.5,-3.8,3),(-1,1.5,.5),'#6fa8d8',520,.25,75);lamp('AREA',(-2,3,3.1),(-1,2,0),'#5f8fb8',60,1.5);lamp('AREA',(6.8,0,1.5),(3,0,.5),'#3fa8a0',40,1.2)
    R0.cam(2.75,1,82,to=(.2,1.0,1.0));return dict(diver=(-.3,.6,0,34))
def r10():
    R0=Room(10,4.2,wallm('w10','#2c4a4c','#1c3235'),M('f10','#3f5a58','#263c3c',rough=.3,pat='tile',ps=(.4,.4),gap=.006,wet=1,stain=.3),M('c10','#0f1719',rough=.95),JADE());tx,ty,_=R0.prop(0);st=STEEL()
    wat=emit('water','#0f6a62',.55)
    for i in range(12):
        a=R(-63+9*i);x=tx+5.3*math.sin(a);y=ty-4.2+3.6*math.cos(a)+1.2;e=E(None,(x,y,0),(0,0,-math.degrees(a)*.7));box((.86,.22,.75),JADE(),e,(0,0,.37),b=.03);box((.84,.05,2.1),glass('tg','#8fd0c4',dirt=.3),e,(0,-.02,1.8),b=.005);box((.09,.16,2.15),GOLD(),e,(.42,0,1.8),b=.01);box((.88,.24,.35),JADE(),e,(0,0,3.0),b=.03)
    box((11.5,.05,2.6),wat,None,(tx,4.42,1.8),b=0);rk=M('rock','#3a4440','#222a28',rough=.95,bump=1.2,bs=12,stain=.4)
    for i in range(12):x=tx-5+i*.9;blob([((x,ty+1.6+.3*math.sin(i),.9),(.6,.35,.35+.5*abs(math.sin(i*1.7))))],rk,vox=.06,nz=.12,nsc=3)
    for i in range(16):x=tx-4.6+i*.62;tube([(x,ty+1.2,.9),(x+.12*math.sin(i),ty+1.15,1.5),(x-.15*math.sin(i*2),ty+1.2,2+.5*math.sin(i)**2)],[.05,.04,.008],M('weed','#1f4a2c','#12301c',rough=.6))
    for i in range(3):x=tx-3+i*2.6;z=1.7+.35*(i%2);ell((.55,.06,.28),M('ray','#6a7a78','#3f4c4c',rough=.5,stain=.5),None,(x,ty+1.0,z),(0,14*(-1)**i,0));tube([(x+.45,ty+1,z),(x+1.1,ty+1,z+.12)],[.035,.004],M('ray','#6a7a78'))
    ax,ay,_=R0.prop(3);rx=ax-.9
    for k in range(13):a=R(180/12*k);blob([((rx+1.35*math.cos(a),ay-1.7,1.35*1.75*math.sin(a)+.1),(.42,.5,.42))],rk,vox=.05,nz=.1,nsc=3.5)
    hx0,hy,_=R0.prop(1);hx0+=1.6;tor(.45,.05,M('rub','#121312','#1c1d1b',rough=.5,bump=.5,salt=.3),None,(hx0,hy,.05));tor(.4,.05,M('rub','#121312'),None,(hx0,hy,.14));tube([(hx0+.4,hy,.1),(hx0+1.3,hy-.4,.06),(hx0+2.6,hy+.3,.06),(rx-.5,ay-1.3,.06)],.05,M('rub','#121312'))
    sx,sy,_=R0.prop(2);cyl(.75,.75,.12,st,None,(sx,sy,.05),b=.03,seg=48);tor(.3,.03,RED(),None,(sx,sy,.2));bolts(None,12,0,0,st) if 0 else None
    for k in range(5):cable((-9+k*4,4,4.1),(-7+k*4,2,4.1),.7,.02)
    litter(18,8,90,15);
    for k in range(4):lamp('AREA',(tx-4.2+k*2.8,3.0,2.0),(tx-3.4+k*2.2,-2.5,.2),'#4fe0cc',120,.9,sx=1.8)
    for k in range(7):q=lamp('SPOT',(-7+k*2.4,2.2,4),(-7+k*2.4+rn.uniform(-.5,.5),-.6,0),'#68f0dc',60,.01,16+6*(k%2),1)
    lamp('SPOT',(-8.5,-3.8,3.9),(3,1,.8),'#5f90b8',420,.3,70);lamp('SPOT',(rx-.6,ay-3.6,3.8),(rx,ay-.9,1.4),'#9fe8d8',260,.1,34,.6)
    R0.cam(3.0,1.2,86,to=(.9,1.4,1.4));return dict(diver=(3.4,-.9,0,-64))
def r11():
    R0=Room(11,2.7,wallm('w11','#4a463e','#322f2a',pat='wbrick',ps=(.3,.1),gap=.008),M('f11','#3a3a36','#242422',rough=.45,wet=.9,bump=.6,stain=.4),M('c11','#161615',rough=.95));st=STEEL()
    for k in range(9):
        y=5.6-k*1.35;box((.1,.12,.2),DARK(),None,(-1.9,y,2.15),b=.01);ell((.07,.07,.1),emit('cage','#ffa040',22) if k in(0,2,4,6) else M('glo2','#4a3a2a',rough=.2,coat=1),None,(-1.78,y,2.1));[tor(.085,.006,st,None,(-1.78,y,2.04+.05*j)) for j in range(3)]
        if k in(0,2,4,6):lamp('POINT',(-1.62,y,2.1),col='#ffa850',e=26,size=.06)
    for k in range(9):z=2.55-.1*(k%3);x=-1.2+.3*k;tube([(x+.05*math.sin(j+k),-6.4+1.6*j,z-.05*abs(math.sin(j*1.3+k))) for j in range(9)],.022+.008*(k%3),(M('cab','#0c0c0c',rough=.5),RED(),M('cabg','#2a4a3a',rough=.5))[k%3])
    cx,cy,_=R0.prop(0);[cyl(.42,.42,.05,M('crf','#54402a',rough=.85,stain=.5,wear=.3),None,(-1.3+d,cy,.43),(0,90,0),seg=40) for d in(-.2,.2)];cyl(.26,.26,.36,M('cab','#0c0c0c',rough=.5),None,(-1.3,cy,.43),(0,90,0))
    dx,dy,_=R0.prop(1);box((.55,12.8,.5),st,None,(1.7,0,1.75),b=.02);[box((.6,.06,.56),st,None,(1.7,-6+1.5*j,1.75),b=.01) for j in range(9)]
    tx,ty,_=R0.prop(2);box((.7,.42,.04),RED(),None,(-.95,ty-1.2,.32),b=.01);[box((.7,.02,.1),RED(),None,(-.95,ty-1.2+a*.2,.37),b=.005) for a in(-1,1)];[tube([(-1.25+a*.6,ty-1.2+b*.18,0),(-1.25+a*.6,ty-1.2+b*.18,.32)],.012,st) for a in(0,1) for b in(-1,1)];[cyl(.014,.014,.3,(st,RED(),GOLD())[j%3],None,(-1.1+.1*j,ty-1.2+.05*(j%2),.36),(90,0,20*j),seg=10) for j in range(5)]
    bx,by,_=R0.prop(3);cyl(.13,.05,.1,GOLD(),None,(1.35,by,2.2),(0,-90,0),b=.02);litter(3.6,12,110,16);tube([(1.2,2,2.6),(1.05,1.4,1.9),(1.15,.9,1.2)],.018,M('cab','#0c0c0c'))
    lamp('AREA',(0,-5.5,2.5),(0,-3,0),'#4f7fa8',16,1);lamp('SPOT',(0,6.3,2.4),(0,0,.5),'#5f90c0',60,.2,60)
    R0.cam(2.3,.8,70,to=(.05,1.2,.75),at=(.25,-6.0,2.25));return dict(patch=(.15,-1.5,0,4))
def r12():
    R0=Room(12,2.9,wallm('w12','#4d4440','#332d2a'),M('f12','#4a3a2c','#30261c',rough=.5,pat='plank',ps=(1.6,.18),wet=.6,stain=.3),M('c12','#171312',rough=.95),None);st=STEEL()
    mx,my,_=R0.prop(1)
    for s in(-1,1):
        for i in range(14):tube([(s*(1.1+i*.2),2.3,0),(s*(1.1+i*.2),2.3,2.7)],.006,st)
        for j in range(14):tube([(s*1.1,2.3,.1+j*.2),(s*3.8,2.3,.1+j*.2)],.006,st)
        box((.07,.07,2.8),st,None,(s*1.08,2.3,1.4),b=.01)
    bgx,bgy,_=R0.prop(0);[box((.09,.12,2.7),GOLD(),None,(-2.9,y,1.35),b=.01) for y in(.6,2.0)];[box((.05,1.4,.16),JADE(),None,(-2.9,1.3,2.0+.17*j),(0,18,0),b=.008) for j in range(4)];tube([(-2.7,.6,1.1),(-2.5,.5,1.5)],.02,st);ell(.045,RED(),None,(-2.5,.5,1.52))
    sx,sy,_=R0.prop(2);[box((.5,.3,.04),RED(),None,(sx+.3,sy+a*.2,.25+.22*a),b=.01) for a in(0,1)];[tube([(sx+.3+a*.22,sy-.15+b*.5,0),(sx+.3+a*.22,sy+.0+b*.2,.46)],.014,st) for a in(-1,1) for b in(0,1)]
    fx,fy,_=R0.prop(3);tor(.62,.06,GOLD(),None,(fx+.2,fy+.3,1.3),(90,0,-55),sx=1,sy=1.2);ell((.58,.03,.7),M('mirp','#8a9694',rough=.05,metal=1,stain=.8,bump=.05),None,(fx+.2,fy+.3,1.3),(0,0,-55))
    for i in range(7):
        x=-3.4+i*1.0+(0 if i<3 else .6)
        if abs(x)>1.3:box((.62,.04,.8),GOLD(),None,(x,2.95,1.75),b=.02);box((.5,.05,.68),[M('ph1','#3a3228',rough=.3,coat=.4,stain=.9),M('ph2','#2a3436',rough=.3,coat=.4,stain=.9)][i%2],None,(x,2.94,1.75),b=0)
    for i in range(40):cyl(.02,.02,.005,GOLD(),None,(rn.gauss(.2,.7),rn.gauss(-.2,.9),.006),seg=12)
    litter(7.5,5.5,60,17);ell(.07,emit('rb','#ff3a24',45),None,(0,1.0,2.6));cyl(.03,.03,.2,DARK(),None,(0,1.0,2.75));lamp('POINT',(0,1.0,2.48),col='#ff4a30',e=110,size=.07);lamp('SPOT',(3.4,-2.6,2.7),(0,.5,1),'#6f9fc8',70,.2,70);lamp('AREA',(0,4.2,1.8),(0,2,1),'#5f90c0',30,1)
    R0.cam(2.35,1.0,84,to=(-.2,.6,1.05));return dict(patch=(-.5,1.5,0,26),patchN=(.35,-.35,0,38))
def r13():
    R0=Room(13,3.7,wallm('w13','#50534a','#373931'),M('f13','#4a4b46','#2f302c',rough=.5,wet=.6,stain=.5),M('c13','#1a1b19',rough=.95),M('yskirt','#b08a2a','#8a6a1c',rough=.6,wear=.5,stain=.5));gr=M('egr','#4d5c58','#37433f',rough=.45,wear=.4,under='#7a3e1c',stain=.5,coat=.15);st=STEEL();q=random.Random(4)
    def panel(x,w0,face='N',y=3.15):
        e=E(None,(x,y,0),(0,0,0 if face=='N' else -90));box((w0,.6,2.2),gr,e,(0,0,1.1),b=.02);box((w0-.1,.02,2.05),gr,e,(0,-.31,1.1),b=.008);box((.03,.05,.2),DARK(),e,(w0/2-.12,-.34,1.1),b=.008)
        for r in range(3):
            for c in range(int(w0/.17)-1):
                xx=-w0/2+.2+c*.17;box((.11,.05,.24),DARK(),e,(xx,-.33,1.85-r*.36),b=.008);box((.035,.06,.09),RED() if q.random()<.25 else CREAM(),e,(xx,-.36,1.85-r*.36+(.04 if q.random()<.7 else -.04)),b=.005);ell(.013,emit('led%d'%(q.random()<.25),('#40ff90','#ff5030')[q.random()<.25],12),e,(xx,-.335,2.02-r*.36),seg=8)
    panel(-3.2,1.5);panel(-1.85,1.1);panel(1.9,1.1);vx,vy,_=R0.prop(1);e=E(None,(0,3.38,3.12));cyl(.42,.42,.16,DARK(),e,(0,0,0),(90,0,0),b=.02,seg=48);cyl(.37,.37,.02,emit('dial','#e8d8a0',.9),e,(0,-.09,0),(90,0,0),seg=48);tor(.39,.03,GOLD(),e,(0,-.09,0),(90,0,0));[tube([(.3*math.sin(R(a)),-.105,.3*math.cos(R(a))-.03),(.35*math.sin(R(a)),-.105,.35*math.cos(R(a))-.03)],.006,DARK(),e) for a in range(-60,61,15)];tube([(0,-.112,-.12),(.17,-.112,.22)],.008,RED(),e);sign('VOLTS',.07,DARK(),e,(0,-.105,-.18))
    bx,by,_=R0.prop(3);[box((.05,2.6,.09),M('cu','#a8603a','#7a4428',rough=.3,metal=1,wear=.3,under='#3f7a68',um=0),None,(4.1,by,1+.35*j),b=.006) for j in range(4)];[box((.25,.1,1.5),DARK(),None,(4.25,by+a*1.1,1.5),b=.01) for a in(-1,0,1)];box((.02,2.9,1.9),glass('ig','#c8d8c8',dirt=.3),None,(3.85,by,1.55),b=0);arc=emit('arc','#9fc8ff',60);tube([(4.08,by-.3,1.05),(4.0,by-.22,1.15),(4.1,by-.26,1.25),(4.03,by-.18,1.35)],.006,arc,smooth=False);lamp('POINT',(3.75,by-.3,1.25),col='#8fb8ff',e=36,size=.05)
    gx,gy,_=R0.prop(2);box((2.2,1.3,.02),M('mat','#16181a',rough=.9,pat='plank',ps=(3,.05),gap=.01),None,(gx,gy,.012),b=.006);yl=M('haz','#b08a2a','#8a6a1c',rough=.6,wear=.4,stain=.4);[box((.07,2.9,.006),yl,None,(3.3,by,.004),b=0)];box((8.9,.07,.006),yl,None,(0,2.35,.004),b=0)
    for k in range(6):cyl(.045,.045,1.1,st,None,(-3.6+k*.45,3.1,2.65),seg=14)
    for k in range(5):tube([(-4.3+k*.1,-3+1.5*j,2.9-.04*k) for j in range(5)],.022,(M('cab','#0c0c0c'),RED())[k%2])
    litter(8,6.5,60,18);lamp('AREA',(-.5,.4,3.6),(-.5,.5,0),'#d8e8d0',95,.3,sx=1.5);lamp('SPOT',(-3.8,-2.9,2.8),(1,2,1),'#6f98b8',110,.3,80)
    R0.cam(2.5,1.4,82,to=(.5,1.6,1.6));return {}
def r14():
    R0=Room(14,4,wallm('w14','#3f5a68','#2a3f4a'),M('f14','#55707a','#3a4f58',rough=.3,pat='tile',ps=(.45,.45),gap=.007,pc='#a8a48f',wet=1.1,stain=.2),M('c14','#1a2024',rough=.95,stain=.6),CREAM(),M('dd14','#8f8a74','#6a6552',rough=.4,pat='wall',ps=(.15,.15),gap=.006,coat=.4,stain=.8));st=STEEL()
    box((6,.1,2.5),emit('sky14','#6f93b8',.35),None,(3.6,4.5,2.1),b=0);box((6,.06,1.0),M('seaw','#0b1a24',rough=.15),None,(3.6,4.43,1.35),b=0)
    for x in range(7):box((.08,.16,2.6),JADE(),None,(.65+x*1,4.36,2.1),b=.01)
    box((6.2,.2,.1),JADE(),None,(3.6,4.34,.82),b=.01);box((6,.01,2.5),glass('rain','#c8dce8',rough=.15,dirt=.5),None,(3.6,4.3,2.1),b=0);q=random.Random(9);dr=M('drop','#c8d8e0',rough=.02,coat=1,bump=0,grime=0)
    [ell((.012,.006,q.uniform(.012,.03)),dr,None,(.7+5.9*q.random(),4.29,.9+2.4*q.random()),seg=8) for i in range(150)]
    tx,ty,_=R0.prop(0);tx+=1.6;ty+=.7
    for k in range(3):
        x=tx+k*1.5;box((.3,1.1,1.0),st,None,(x-.55,ty,.5),b=.04);cyl(.05,.05,1.05,GOLD(),None,(x-.3,ty,.52));[tube([(x-.3,ty,.95),(x+.28*math.cos(R(a))*1,ty+.28*math.sin(R(a)),.95-.3*(a==250))],.022,GOLD()) for a in(10,130,250)]
    cx,cy,_=R0.prop(1);cx-=1.2;cy+=.9;w=JADE();box((2.6,1.9,1.05),w,None,(cx,cy,.52),b=.03);box((2.8,2.1,.3),RED(),None,(cx,cy,2.95),b=.05);[box((.1,.1,1.9),CREAM(),None,(cx+a*1.25,cy+b*.9,1.95),b=.01) for a in(-1,1) for b in(-1,1)]
    for i in range(13):tube([(cx-1.25+i*.208,cy-.92,1.05),(cx-1.25+i*.208,cy-.92,2.8)],.012,GOLD())
    for i in range(9):tube([(cx-1.27,cy-.9+i*.22,1.05),(cx-1.27,cy-.9+i*.22,2.8)],.012,GOLD())
    sign('TICKETS',.24,emit('tk','#ffc070',2.5),None,(cx,cy-1.07,2.95));sign('TICKETS',.24,emit('tk','#ffc070',2.5),None,(cx-1.42,cy,2.95),(90,0,-90));lamp('POINT',(cx,cy,2.5),col='#ffb868',e=60,size=.15)
    bx,by,_=R0.prop(2);box((1.9,.1,1.25),M('tb','#1c2a30','#121c20',rough=.5,wear=.3,under='#6b5238'),None,(-2.6,4.35,2.35),b=.02);box((2.0,.08,1.35),GOLD(),None,(-2.6,4.4,2.35),b=.02);sign('TIDE',.24,emit('tdl','#ffe0b0',.8),None,(-2.6,4.28,2.75))
    for i in range(18):tor(.03,.008,st,None,(-5.5+.0*i,3.9,3.9-i*.07),(90,0,90*(i%2)),sy=1.5)
    litter(13,8,110,20);lamp('AREA',(3.6,4.1,2.6),(1,-1,0),'#9fc0e8',200,2.2,sx=5);lamp('SPOT',(-6.3,-3.5,3.8),(0,2,.5),'#5f88b0',260,.3,75);lamp('SPOT',(-2.6,2.6,3.9),(-2.6,4.3,2.3),'#ffe0b0',60,.1,50)
    R0.cam(2.7,1.1,86,to=(.5,1.4,1.45));return {}
ROOMS={i:globals()['r%d'%i] for i in range(1,15)}
