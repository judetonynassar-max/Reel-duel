# shots for the trailer: the real rooms, at eye height. square, so both the wide and the tall film are cut from the same picture
import sys,traceback
DR=sys.argv[1]=='draft';ARG=sys.argv[2:];sys.argv=['x','tr3']
from jobs3 import *;from nights4 import *;import ghoul as GH,belt,booth3 as BT,glob
from toys import *
SP_,PXS=(4,420) if DR else (10,1152)
OUT='/home/claude/tr2/s3/'+('d_' if DR else '');os.makedirs('/home/claude/tr2/s3',exist_ok=True)
def go(n,exp=1.):shoot(OUT+n+'.png',exp)
def rs(k=1):reset(max(3,int(SP_*k)),PXS,PXS)
def act(w,P,loc,yaw):cast.rnd.seed(7);return fresh(lambda:ACT[w](dict(P),loc,yaw))
def nolights():
    for o in list(bpy.data.objects):
        if o.type=='LIGHT':bpy.data.objects.remove(o,do_unlink=True)
ACT.update(spindle=spindle,morrow=morrow,knell=knell)
S={}
def shot(f):S[f.__name__]=f;return f
@shot
def booth0():
    rs();rn.seed(3);BT.booth();cam((0,-1.68,1.36),(0,1.6,1.12),84);go('booth0',1.0)
@shot
def boothP():
    rs();rn.seed(3);BT.booth(lampE=1);P,l,y=pose('pearl','E','N');act('pearl',P,l,y);cam((.2,-1.1,1.42),(3.1,-.75,1.62),72);go('boothP',1.1)
@shot
def lobby0():
    rs();rn.seed(17);r14();cam((.05,-4.6,1.5),(-.35,3.0,1.65),74);go('lobby0',1.15)
def stg():
    rs();rn.seed(4);L=ROOMS[1]();return L['brass'][0]+.1,L['brass'][1]+.95
QU=[('pearl',-2.9,8,dict(head=(8,0,0))),('brass',-1.0,4,{}),('patch',.95,-4,{}),('diver',2.7,-8,{})]
@shot
def stage():
    bx,by=stg();cam((bx,by-6.9,1.75),(bx,by,2.25),62);o={}
    for w,x,y,P in QU:o[w]=act(w,P,(bx+x,by-.75,.75),y)
    go('stage4',1.1);wipe(o['brass']);go('stage3',1.1)
@shot
def hall():
    rs();rn.seed(10);ROOMS[7]();cam((-.1,-5.6,1.5),(.05,2,1.4),62);o=act('brass',{},(.1,2.9,0),3);go('hallA',1.05);wipe(o)
    act('brass',dict(torso=(10,0,0),head=(2,10,-6),jaw=(30,0,0),armL=(-70,-10,0),armR=(-30,12,0),eyek=16),(.12,-3.75,0),-4);cam((-.05,-5.55,1.72),(.1,-3.7,1.86),58,-5);go('hallB',.25)
@shot
def ride():
    rs();rn.seed(6);L=ROOMS[3]();x,y,z,yw=L['pearl'][:4];cam((x+.1,y-3.1,1.5),(x+.05,y,1.72),62);act('pearl',dict(head=(10,-8,0),jaw=(26,0,0)),(x,y,z),2);go('ride',1.1)
@shot
def tank():
    rs();rn.seed(13);ROOMS[10]();cam((2.6,-4.0,1.35),(.2,1.5,1.55),66);act('diver',dict(armR=(-50,10,0)),(1.3,-1.4,0),28);go('tank',1.05)
@shot
def shop():
    rs();rn.seed(9);L=ROOMS[6]();x,y,z,yw=L['patch'][:4];cam((x+.35,y-2.5,1.15),(x+.1,y,.98),60);act('patch',dict(jaw=(34,0,0),head=(-8,12,0),armL=(-80,-14,0),foreL=(-30,0,0)),(x+.1,y-.3,0),-6);lamp('SPOT',(x-1.0,y-2.0,2.4),(x+.1,y-.3,1.0),'#ffd9a0',260,.1,40,.7);go('shop',1.2)
@shot
def belt1():
    rs();rn.seed(5);belt.room('B');q=random.Random(3)
    for i in range(22):belt.plush(-2.1+.8*(i%6)+q.uniform(-.1,.1) if i<18 else q.uniform(1.0,3.0),3.6+.75*(i//6)+q.uniform(-.1,.1),.0 if i%6 not in(2,3) else .82,q.uniform(1.5,2.3),belt.PLC[i%6],q)
    act('morrow',dict(head=(6,-14,8)),(.1,3.1,.82),4);act('spindle',dict(h=.95),(-1.5,5.4,1.2),10);cam((.15,-.1,1.75),(.1,4.2,1.25),60);go('belt1',.35)
@shot
def final():
    bx,by=stg();[bpy.data.objects.remove(o,do_unlink=True) for o in list(bpy.data.objects) if o.type=='FONT'];cam((bx,by-6.0,1.3),(bx,by,2.9),70);nolights();world((.02,.03,.05),.12);ln=[]
    for w,x,y,z,P in [('spindle',-4.1,18,.0,dict(h=.95)),('pearl',-2.75,10,0,dict(head=(6,0,0))),('brass',-1.35,5,0,{}),('patch',.05,0,0,{}),('diver',1.45,-5,0,{}),('morrow',2.85,-10,0,{}),('knell',4.1,-16,0,dict(n=5,lid=70,out=.2))]:ln+=act(w,P,(bx+x,by-1.0-.25*abs(x)/4,.75),y)
    def L(*a):nolights();[lamp(*q) for q in a]
    sp=lambda x,e=2600,c='#ffd9a0':('SPOT',(bx+x*1.1,by-2.9,5.9),(bx+x,by-1.0,1.7),c,e,.1,30,.45)
    back=('SPOT',(bx,by+.1,5.9),(bx,by-2.5,1.0),'#5f88c8',1500,.3,130,.9)
    L(back);go('fin0',1.1)
    for i,xs in enumerate(((-4.1,-2.75),(-1.35,.05),(1.45,),(2.85,4.1))):L(back,*[sp(x) for x in xs]);go('fin%d'%(i+1),1.1)
    cast.rnd.seed(7);h=n_hush({},(bx,by+.35,.75),0);h.scale=(1.72,)*3
    L();world((0,0,0),0);go('finE',1.1)
    U=[('SPOT',(bx-.9,by-2.2,.95),(bx,by+.2,4.3),'#ffcf98',2600,.1,58,.6),('SPOT',(bx+2.8,by-4.5,5.8),(bx,by+.3,3.6),'#dfe8f4',1500,.2,40,.8),('SPOT',(bx-4,by+1.5,5.8),(bx,by+.3,3.6),'#6f9fff',1300,.3,60),('SPOT',(bx+4,by+1.5,5.8),(bx,by+.3,3.6),'#ff5a3a',1300,.3,60)]
    world((.02,.03,.05),.15);L(*U,*[sp(x,1500) for x in(-4.1,-2.75,-1.35,.05,1.45,2.85,4.1)]);go('finH',1.1)
    cam((bx+.5,by-3.6,2.55),(bx,by+.2,4.15),46);go('finC',1.0)
@shot
def scream():
    for i,(k,d,fo) in enumerate(((.05,2.1,32),(.3,1.6,36),(.55,1.3,42),(.8,1.0,50),(1.,.8,60),(1.1,.6,74))):
        if DR and i not in(0,3,5):continue
        rs();cast.rnd.seed(7);r=GH.n_hush_scream(k,3);bpy.context.view_layer.update();p=cast.HD[0].matrix_world.translation.copy()+Vector((0,0,-.16*k))
        lamp('SPOT',(p.x-.25,p.y-2.0,p.z-.6),p,'#fff0dc',260,.06,60,.7);lamp('SPOT',(p.x+1.6,p.y+.9,p.z+.9),p,'#ff3a20',300,.2,60);lamp('AREA',(p.x-1.6,p.y+.6,p.z+.5),p,'#5f8fff',160,.4);world((0,0,0),0)
        cam((p.x+.06,p.y-d*1.25,p.z-.1),p,fo,(-7,5,-4,8,-6,3)[i]);go('scr%d'%i,.9)
for n in (ARG or S):
    try:S[n]()
    except Exception:traceback.print_exc()
print('TR3DONE')
