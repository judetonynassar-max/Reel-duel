# the corridors below deck: flat pictures of wall, floor and ceiling, straight on. The game puts them round you and the torch lights them
from family import *;from rooms import *
import sys
W_,H_=2.4,2.5
def base():
    wd=M('hlw','#5a4630','#3a2a1c',rough=.5,pat='plank',ps=(.3,3),gap=.008,coat=.2,stain=1,stc='#1c1a12',salt=.4,wear=.35,under='#8a6a44');gr=M('hlg','#3f5a50','#2a3e37',rough=.55,pat='wv',ps=(3,.15),gap=.006,stain=.9,stc='#14201a',wear=.35,under='#6b5238',salt=.4)
    box((W_*3,.2,H_),gr,None,(0,.1,H_/2),b=0);box((W_*3,.05,1.0),wd,None,(0,-.02,.5),b=0);box((W_*3,.09,.08),wd,None,(0,-.04,1.02),b=.01);box((W_*3,.08,.16),M('skl','#241a12','#140e0a',rough=.5,stain=.8),None,(0,-.05,.08),b=.01)
    st=STEEL()
    for z,r,m in((2.3,.07,M('p1','#7a2a1c','#4a1810',rough=.5,metal=.4,wear=.5,under='#8a4318',stain=.7)),(2.13,.045,GOLD()),(2.03,.03,st)):cyl(r,r,W_*3,m,None,(0,-.1,z),(0,90,0));[box((.05,.14,r*2.6),st,None,(x,-.08,z),b=.005) for x in(-W_*.5,W_*.5,-W_*1.5,W_*1.5)]
    for s in(-1,0,1):box((.1,.07,H_),wd,None,(W_*(s-.5),-.03,H_/2),b=.01)
def frame_(x,z,w,h,m):[box((w+.16,.07,.08),m,None,(x,-.05,z+s*(h/2+.04)),b=.01) for s in(-1,1)];[box((.08,.07,h+.16),m,None,(x+s*(w/2+.04),-.05,z),b=.01) for s in(-1,1)]
def door(num,ajar=0,open_=0):
    fr=STEEL();iron=M('pmi','#3f6a5c','#24423a',rough=.45,metal=.6,wear=.5,under='#8a5230',salt=.4);br=GOLD();frame_(0,1.02,.92,1.94,fr);box((.92,.02,1.94),emit('void','#000000',0),None,(0,-.055,1.02),b=0)
    if open_:e=E(None,(-.46,-.07,1.02),(0,0,-62));
    else:e=E(None,(-.46,-.07,1.02),(0,0,-ajar))
    box((.9,.05,1.9),iron,e,(.45,0,0),b=.02);cyl(.15,.15,.05,br,e,(.45,-.03,.45),(90,0,0),seg=36);cyl(.11,.11,.055,M('dk0','#050706',rough=.1,coat=1),e,(.45,-.033,.45),(90,0,0),seg=36);tor(.13,.02,RED(),e,(.45,-.09,-.1),(90,0,0));[box((.6,.02,.05),iron,e,(.45,-.03,z),b=.005) for z in(-.6,.75)]
    sign(num,.14,CREAM(),e,(.45,-.04,.18),(90,0,0),ex=.003)
def port():
    br=GOLD();tor(.3,.06,br,None,(0,-.06,1.6),(90,0,0));cyl(.28,.28,.03,emit('pg','#2fa07c',1.1),None,(0,-.03,1.6),(90,0,0),seg=40);[ell(.02,STEEL(),None,(.3*math.cos(R(a)),-.11,1.6+.3*math.sin(R(a)))) for a in range(0,360,45)]
def picture():
    frame_(0,1.55,.66,.8,GOLD());box((.66,.02,.8),M('cnv','#1c1712','#0e0b08',rough=.5,coat=.5,crack=.6),None,(0,-.05,1.55),b=0);ell((.12,.012,.16),M('pface','#a89a84','#7a6c56',rough=.6,crack=.8),None,(0,-.062,1.65));ell((.22,.01,.22),M('pct','#1a2430'),None,(0,-.06,1.28));[tube([(-.13+.03*j,-.078,1.72-.05*j),(0,-.08,1.66-.05*j),(.14,-.078,1.7-.04*j)],.012,M('scr','#050404',rough=1),res=2) for j in range(4)]
def words(t,s=.17):
    m=M('scrw','#d8d0bc','#a8a08c',rough=.9,bump=.1);q=random.Random(4)
    for i,l in enumerate(t):sign(l,s,m,None,(q.uniform(-.06,.06),-.012,1.78-.24*i),(90,q.uniform(-3,3),0),ex=.002)
def ring():
    tor(.3,.075,CREAM(),None,(0,-.1,1.55),(90,0,0));[tor(.3,.08,RED(),None,(0,-.1,1.55),(90,a,0),arc=28) for a in(0,90,180,270)];tube([(-.3,-.1,1.55),(-.34,-.1,1.3),(-.1,-.1,1.16),(.2,-.1,1.2),(.33,-.1,1.4)],.012,CREAM())
def engine():
    iron=M('eng','#7a2018','#4a120c',rough=.45,metal=.4,wear=.5,under='#8a5230',salt=.3);frame_(0,1.05,1.3,2.0,STEEL());box((1.3,.06,2.0),iron,None,(0,-.07,1.05),b=.02);tor(.24,.035,GOLD(),None,(0,-.16,1.05),(90,0,0));[tube([(0,-.16,1.05),(.24*math.cos(R(k*60)),-.16,1.05+.24*math.sin(R(k*60)))],.016,GOLD()) for k in range(6)];sign('ENGINE',.2,CREAM(),None,(0,-.11,1.66),(90,0,0),ex=.004);ell(.07,emit('rl','#ff3018',30),None,(0,-.14,2.2));lamp('POINT',(0,-.5,2.1),col='#ff4028',e=14,size=.1)
P=dict(h0=lambda:0,h1=lambda:door('14'),h2=lambda:door('9',26),h3=port,h4=picture,h5=lambda:words(('DO NOT','LOOK BACK')),h6=ring,h7=engine)
def light():
    lamp('AREA',(0,-4,1.6),(0,0,1.2),'#ffffff',150,5);lamp('AREA',(-2.5,-1.6,2.6),(0,0,1.2),'#ffffff',30,1);world((.5,.5,.5),.35)
def ortho(w,h,to,frm,path,rot=None):
    s=bpy.context.scene;s.render.resolution_x,s.render.resolution_y=w,h;c=bpy.data.cameras.new('o');c.type='ORTHO';c.ortho_scale=max(to[3],to[4]);o=link(bpy.data.objects.new('o',c),None,frm,rot);s.camera=o;shoot(path,.1)
def run():
    for k,f in P.items():
        if os.path.exists(f'out/{k}.png'):continue
        reset(10,512,533);rn.seed(3);base();f();light();ortho(512,533,(0,0,0,2.4,2.5),(0,-3,1.25),f'out/{k}.png',(90,0,0))
    reset(10,512,512);rn.seed(3);fl=M('hfl','#4a3a2a','#2c2118',rough=.5,pat='plank',ps=(3,.2),gap=.012,stain=1,stc='#14130e',wear=.5,under='#7a5a38',salt=.3);box((4,4,.1),fl,None,(0,0,-.05),b=0);q=random.Random(3);[box((.16,.11,.002),CREAM(),None,(q.uniform(-1,1),q.uniform(-1,1),.002),(0,0,q.uniform(0,360)),b=0) for _ in range(2)];lamp('AREA',(0,0,4),(0,0,0),'#ffffff',150,4);world((.5,.5,.5),.3);ortho(512,512,(0,0,0,2.4,2.4),(0,0,3),'out/h8.png',(0,0,0))
    reset(10,512,512);rn.seed(3);ce=M('hce','#3a3c38','#22241f',rough=.7,pat='tile',ps=(1.2,1.2),gap=.02,stain=1,stc='#1a140c',wear=.4,under='#6b3517',metal=.2);box((4,4,.1),ce,None,(0,0,-.05),b=0);[cyl(.06,.06,4,STEEL(),None,(x,0,.06),(90,0,0)) for x in(-.5,.55)];cyl(.16,.2,.06,GOLD(),None,(0,0,.03));ell((.1,.1,.06),M('bulb0','#6a675c',rough=.15,coat=1),None,(0,0,.07));lamp('AREA',(0,0,4),(0,0,0),'#ffffff',150,4);world((.5,.5,.5),.3);ortho(512,512,(0,0,0,2.4,2.4),(0,0,3),'out/h9.png',(0,0,0))
def walker():
    """the one behind you, cut out: two steps, and one where he has stopped and looks. Down here his face is not put away"""
    L=(dict(torso=(26,0,4),head=(-20,10,0),legL=(-24,0,0),legR=(20,0,0),armR=(-34,10,0),foreR=(-20,0,0),armL=(-10,-12,0),foreL=(-16,0,0),eyek=80),dict(torso=(26,0,-4),head=(-20,-8,0),legL=(20,0,0),legR=(-24,0,0),armR=(-16,10,0),foreR=(-20,0,0),armL=(-32,-12,0),foreL=(-16,0,0),eyek=80),dict(torso=(12,0,0),head=(-8,16,0),armR=(-24,34,0),foreR=(-60,0,0),armL=(-24,-34,0),foreL=(-60,0,0),eyek=90))
    for i,P_ in enumerate(L):
        if os.path.exists(f'out/w{i}.png'):continue
        reset(12,480,720);s=bpy.context.scene;s.render.film_transparent=True;s.render.image_settings.color_mode='RGBA';cast.rnd.seed(7);silas(P_,(0,0,0),0,1);lamp('SPOT',(.15,-4.5,1.4),(0,0,1.5),'#fff4e0',1100,.15,50,.6);lamp('AREA',(1.6,1.4,2.6),(0,0,1.5),'#4fd0a8',120,.5);lamp('AREA',(-1.6,1.0,2.2),(0,0,1.5),'#ff5a3a',60,.4);world((.1,.12,.11),.3);cam((0,-5.6,1.35),(0,0,1.36),28.5);shoot(f'out/w{i}.png',.5)
if __name__=='__main__':run();walker()
