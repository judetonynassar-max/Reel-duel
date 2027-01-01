import sys,os,traceback;TAG=sys.argv[1];from lobby import *;import rooms,cast,booth3 as BT
from booth3 import NEAR,panocam,border,LON,LAT
from PIL import Image,ImageFilter,ImageDraw
from bpy_extras.object_utils import world_to_camera_view as wcv
O='/home/claude/bl/out/';t0=time.time();N=[0]
def have(a):return os.path.exists(O+a+'.png')
def done(a):N[0]+=1;print('DONE',a,round(time.time()-t0),flush=True)
def full(a,exp):
    r=bpy.context.scene.render;r.use_border=False;shoot(O+'_t%s.png'%TAG,exp);os.replace(O+'_t%s.png'%TAG,O+a+'.png');done(a)
def fresh(f):
    b=set(bpy.data.objects);f();return [o for o in bpy.data.objects if o not in b]
def wipe(l):
    for o in l:bpy.data.objects.remove(o,do_unlink=True)
def crop(a,base,new,exp,mg=(.05,.07)):
    s=bpy.context.scene;r=s.render;bpy.context.view_layer.update();xs=[];ys=[]
    for o in new:
        if o.type not in('MESH','CURVE'):continue
        for c in o.bound_box:
            q=wcv(s,s.camera,o.matrix_world@Vector(c))
            if q.z>0:xs.append(q.x);ys.append(q.y)
    x0,x1,y0,y1=max(0,min(xs)-mg[0]-.03),min(1,max(xs)+mg[0]+.03),max(0,min(ys)-mg[1]-.05),min(1,max(ys)+mg[1])
    r.use_border=True;r.use_crop_to_border=True;r.border_min_x,r.border_max_x,r.border_min_y,r.border_max_y=x0,x1,y0,y1;shoot(O+'_t%s.png'%TAG,exp)
    B=Image.open(O+base+'.png').convert('RGB');C=Image.open(O+'_t%s.png'%TAG).convert('RGB');W,H=B.size;px,py=round(x0*W),round((1-y1)*H);m=Image.new('L',C.size,0);f=10
    e=[0 if px<=1 else f,0 if py<=1 else f,C.width-(0 if px+C.width>=W-1 else f),C.height-(0 if py+C.height>=H-1 else f)];ImageDraw.Draw(m).rectangle([e[0],e[1],e[2],e[3]],fill=255);m=m.filter(ImageFilter.GaussianBlur(4));B.paste(C,(px,py),m);B.save(O+a+'.png');done(a)
def step(f):
    try:f()
    except Exception:traceback.print_exc()
PX=10;WR=(-102,-32,-42,32);ER=(32,102,-42,32);WS=(-92,-40,-38,30);ES=(40,92,-38,30);RR=(-22,22,-4,36)
def bk(smp,**k):reset(smp,2*LON*PX,2*LAT*PX);rn.seed(3);panocam(BT.booth(**k))
def bs(a,c,exp=.9):
    if have(a):return
    border(*c);shoot(O+'_t%s.png'%TAG,exp);os.replace(O+'_t%s.png'%TAG,O+a+'.png');done(a)
TAG=sys.argv[1]
def full(a,exp):
    r=bpy.context.scene.render;r.use_border=False;shoot(O+'_t%s.png'%TAG,exp);os.replace(O+'_t%s.png'%TAG,O+a+'.png');done(a)
def _crop_src():
    import inspect
def pose(who,si,f):
    s=-1 if si=='W' else 1;x=4.0 if who!='pearl' else 4.2
    if f=='N':return NEAR[si+who],(s*x,-.15,0),-s*62
    if f=='A':return dict(gait(who,1),**({'head':(10,0,0)} if who=='pearl' else {})),(s*(x+.1),.75,0),-s*25
    i=int(f)-1;return dict(gait(who,i,1.1),**({'body':(4,0,0)} if who!='brass' else {'torso':(6,0,0)})),(s*(x+.05),(.0,.3,.52)[i],0),-s*(118,165,180)[i]
def booths():
    if not have('B_base'):bk(16);bs('B_base',(-LON,LON,-LAT,LAT))
    if not have('B_dead'):bk(9,dead=1);bs('B_dead',(-LON,LON,-LAT,LAT))
    for si,C in(('W',WR),('E',ER)):
        if not have(f'B_{si}shut'):bk(12,**{'shut'+si:1});bs(f'B_{si}shut',C)
def glassjobs(si):
    C,S=(WR,WS) if si=='W' else (ER,ES)
    for lit in(1,0):
        L=[(w,f) for w in('brass','pearl','diver') for f in('N','A','1','2','3') if not have(f'B_{si}{lit}_{w}{f}')]
        if not L and have(f'B_{si}lit'):continue
        bk(9 if lit else 5,**({'lamp'+si:1} if lit else {}))
        if lit:bs(f'B_{si}lit',C)
        for w,f in L:
            def one():
                P,loc,yaw=pose(w,si,f);cast.rnd.seed(7);new=fresh(lambda:ACT[w](dict(P),loc,yaw));bs(f'B_{si}{lit}_{w}{f}',S);wipe(new)
            step(one)
def rear():
    R1=dict(NEAR['Rpatch'])
    for bl in(1,0):
        if all(have(x) for x in(('B_Rb','B_Rb1','B_Rb3') if bl else ('B_Ro','B_Ro1','B_Ro2','B_Ro3'))):continue
        bk(14,rearl=1,blind=bl)
        if bl:bs('B_Rb',RR)
        else:bs('B_Ro',RR)
        for f,(x,y,z) in ((1,(.05,2.62,-.42)),(2,(.05,2.7,0)),(3,(.05,2.75,.35))) if not bl else ((1,(.05,2.5,.62)),(3,(.05,2.58,.76))):
            cast.rnd.seed(7);P=dict(R1)
            if bl:P.update(body=(14,0,0),armL=(-114,-10,0),armR=(-110,12,0),foreL=(-26,0,0),foreR=(-26,0,0))
            new=fresh(lambda:ACT['patch'](P,(x,y,z),0));bs(f'B_R{"ob"[bl]}{f}',RR);wipe(new)
def room3(i,acts):
    todo=[(n,w,x) for n,w,x in acts if not have(f'r{i:02d}_{n}')]
    if not todo:return
    reset(14,960,540);rn.seed(3+i);ROOMS[i]()
    for n,w,(x,y,z,yaw,P) in todo:
        def one():
            cast.rnd.seed(7);new=fresh(lambda:ACT[w](dict(P),(x,y,z),yaw));crop(f'r{i:02d}_{n}',f'r{i:02d}_',new,1.0);wipe(new)
        step(one)
def lob():
    if 1:
        reset(14,960,540);rn.seed(17);L=r14();have('r14_L') or full('r14_L',1.0)
        for w in L:
            for f,(x,y,z,yaw,P) in enumerate(L[w]):
                if have(f'r14_{w}{f}'):continue
                def one():
                    cast.rnd.seed(7);hh=.75 if w=='patch' else 1.2
                    def mk():
                        ACT[w](dict(P),(x,y,z),yaw)
                        if (w=='patch' and f>2) or (w=='diver' and f>4):lamp('SPOT',(x*.55,y-3.2,3.3),(x,y,z+hh),'#d8e6e0',(330 if w=='patch' else 260),.15,(24 if w=='patch' else 34),.9)
                    new=fresh(mk);crop(f'r14_{w}{f}','r14_L',new,1.0,mg=(.09,.1));wipe(new)
                step(one)
