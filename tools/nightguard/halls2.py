# chapter 3 again, and the mirrors of chapter 4: one new wall, five mirror walls, sand and canvas, and the walkers
from halls import *
from circus import cv
import nights4 as NN,cast
from cast import ACT
def have(n):return os.path.exists(f'out/{n}.png')
def pump():
    rd=M('p1','#7a2a1c','#4a1810',rough=.5,metal=.4,wear=.5,under='#8a4318',stain=.7);br=GOLD();st=STEEL()
    box((.95,.06,1.7),M('pbk','#26332e','#151e1a',rough=.5,metal=.5,wear=.4,under='#8a5230',salt=.3),None,(0,-.03,1.02),b=.02);[ell(.022,br,None,(a*.42,-.07,1.02+b*.78)) for a in(-1,1) for b in(-1,-.33,.33,1)]
    cyl(.17,.19,.62,rd,None,(0,-.2,.42),b=.02);cyl(.2,.2,.05,br,None,(0,-.2,.74));cyl(.2,.2,.05,br,None,(0,-.2,.12));tube([(0,-.2,.76),(0,-.2,.95)],.05,st)
    cyl(.14,.14,.1,rd,None,(0,-.14,1.05),(90,0,0));tor(.23,.03,br,None,(0,-.22,1.05),(90,0,0));[tube([(0,-.22,1.05),(.23*math.cos(R(k*60)),-.22,1.05+.23*math.sin(R(k*60)))],.015,br) for k in range(6)];ell(.05,rd,None,(0,-.24,1.05))
    cyl(.13,.13,.06,br,None,(0,-.08,1.56),(90,0,0),seg=40);cyl(.11,.11,.065,M('dlf','#d8d0b8','#b0a68a',rough=.5,stain=.5),None,(0,-.082,1.56),(90,0,0),seg=40);tube([(0,-.12,1.56),(.05,-.12,1.62)],.006,RED());[tube([(.085*math.cos(R(a)),-.117,1.56+.085*math.sin(R(a))),(.1*math.cos(R(a)),-.117,1.56+.1*math.sin(R(a)))],.004,M('dk0','#050505')) for a in range(-30,211,24)]
    cyl(.05,.06,.07,st,None,(0,-.1,2.12));ell((.055,.055,.075),glass('lng3','#ff7050',rough=.05,dirt=.3),None,(0,-.12,2.2))
    for s in(-1,1):tube([(s*.12,-.16,.3),(s*.5,-.12,.3),(s*.62,-.1,.5),(s*.62,-.1,2.28)],.05,rd)
    sign('PUMP',.12,emit('psg','#ffd8a0',1.2),None,(0,-.09,1.82),(90,0,0),ex=.003)
def glassm(crack=0):return M('mirb%d'%crack,'#10161a','#0a0e11',rough=.25,coat=.2,stain=.5,stc='#2a2018',crack=crack,crs=2.5,grime=.5)
def mframe(bulbs=(1,1,1,1,1),crack=0,rag=0):
    g=GOLD();r=RED();cr=CREAM();box((2.4,.06,2.5),M('mwd','#3a1512','#1e0a08',rough=.6,wear=.5,under='#8a6a44',stain=.7,pat='plank',ps=(.3,3),gap=.008),None,(0,.03,1.25),b=0)
    box((1.9,.02,1.96),glassm(crack),None,(0,-.01,1.22),b=0);[box((.1,.09,2.12),g,None,(s*1.0,-.04,1.22),b=.02) for s in(-1,1)];[box((2.1,.09,.1),g,None,(0,-.04,z),b=.02) for z in(.19,2.25)];[ell((.09,.07,.09),g,None,(a*1.0,-.07,z)) for a in(-1,1) for z in(.19,2.25)]
    box((2.4,.08,.12),r,None,(0,-.03,2.42),b=.02);box((2.4,.08,.1),r,None,(0,-.03,.05),b=.02)
    for i,b in enumerate(bulbs):ell(.045,emit('mbu','#ffb060',9) if b else glass('mbd','#5a4a3a',rough=.1,dirt=.6),None,(-.92+.46*i,-.1,2.42))
    if rag:a_,b_=cv();[tube([(-.98+.07*i,-.1,2.3),(-.96+.07*i,-.13,1.6),(-.94+.072*i,-.11,.9+.35*math.sin(i*1.7))],.055,(a_,b_)[(i//4)%2],res=3) for i in range(9)]
def canvas_(x0=-1.2,x1=1.2):
    a_,b_=cv();n=26
    for i in range(n+1):u=i/n;x=x0+(x1-x0)*u;tube([(x,-.03+.05*math.sin(i*1.7),2.55),(x,-.05+.06*math.sin(i*1.7+.3),1.3),(x,-.06+.07*math.sin(i*1.7+.6),-.05)],.065,(a_,b_)[(i//4)%2],res=3)
def masks():
    canvas_();w=M('msk','#d8d0c0','#a89c88',rough=.5,crack=.7,stain=.6);k=M('dk0','#050505')
    for x,z,a,t in((-.6,1.5,-8,0),(.02,1.72,4,1),(.62,1.42,10,2)):
        e=E(None,(x,-.14,z),(0,a,0));tube([(0,.05,.9),(0,0,.2)],.008,k,e);ell((.17,.07,.23),w,e,(0,0,0));[ell((.045,.03,.055),k,e,(q*.065,-.055,.05)) for q in(-1,1)];tube([(-.09,-.05,-.07),(0,-.075,(-.13,-.06,-.1)[t]),(.09,-.05,-.07)],.014,RED(),e);ell((.025,.03,.03),RED() if t==1 else w,e,(0,-.075,-.01))
def poster():
    canvas_();p=box((1.1,.01,1.6),M('pst','#b89a60','#8a6c3a',rough=.9,stain=.9,stc='#2a1c10'),None,(0,-.24,1.3),b=0);k=M('dk0','#050505');cyl(.17,.17,.006,k,None,(0,-.25,1.5),(90,0,0),seg=40);box((.5,.006,.03),k,None,(0,-.25,1.66),b=0);box((.3,.006,.3),k,None,(0,-.25,1.8),b=0);[ell((.03,.006,.03),CREAM(),None,(s*.06,-.256,1.53)) for s in(-1,1)];[box((.02,.006,.05),CREAM(),None,(-.09+.03*i,-.256,1.42-.012*math.sin(i/6*3.14)),b=0) for i in range(7)];sign('SHHH',.2,M('inkr','#5a1210'),None,(0,-.25,.92),(90,0,0),ex=.002);sign('ONE NIGHT ONLY',.085,k,None,(0,-.25,.68),(90,0,0),ex=.002)
def wayout():
    mframe((1,1,1,1,1));g=GOLD();box((1.3,.05,2.05),M('dor','#6a1816','#340c0a',rough=.45,coat=.3,wear=.12,under='#8a6a44',stain=.6,pat='plank',ps=(.22,3),gap=.008),None,(0,-.05,1.1),b=.02);tor(.23,.03,g,None,(0,-.12,1.05),(90,0,0));[tube([(0,-.12,1.05),(.23*math.cos(R(k*60)),-.12,1.05+.23*math.sin(R(k*60)))],.015,g) for k in range(6)];ell(.05,RED(),None,(0,-.14,1.05));sign('OUT',.26,emit('osg','#ffd8a0',1.6),None,(0,-.12,1.62),(90,0,0),ex=.004);[tor(.07,.012,g,None,(s*.5,-.09,z),(90,0,0)) for s in(-1,1) for z in(.4,1.75)]
MW=dict(m0=lambda:mframe(),m1=lambda:mframe((1,0,1,1,0),.8),m2=lambda:mframe((0,1,0,1,1),.2,1),m3=canvas_,m4=masks,m5=poster,m6=lambda:mframe((0,0,1,0,0),.5),m7=wayout)
def cut(n,f,w=480,h=720,sc=2.6):
    if have(n):return
    reset(12,w,h);s=bpy.context.scene;s.render.film_transparent=True;s.render.image_settings.color_mode='RGBA';cast.rnd.seed(7);f()
    lamp('SPOT',(.15,-4.5,1.4),(0,0,1.5),'#fff4e0',1100,.15,50,.6);lamp('AREA',(1.6,1.4,2.6),(0,0,1.5),'#4fd0a8' if n[:2]!='hu' else '#d04030',120,.5);lamp('AREA',(-1.6,1.0,2.2),(0,0,1.5),'#5f8fff',60,.5);world((.02,.03,.03),.3)
    c=bpy.data.cameras.new('o');c.type='ORTHO';c.ortho_scale=sc;o=link(bpy.data.objects.new('o',c),None,(0,-6,sc/2-.01),(90,0,0));s.camera=o;shoot(f'out/{n}.png',.5);print('DONE',n,flush=True)
if __name__=='__main__':
    if not have('h7b'):reset(14,512,533);rn.seed(3);base();pump();light();ortho(512,533,(0,0,0,2.4,2.5),(0,-3,1.25),'out/h7b.png',(90,0,0));print('DONE h7b',flush=True)
    for k,f in MW.items():
        if not have(k):reset(14,512,533);rn.seed(3);f();light();ortho(512,533,(0,0,0,2.4,2.5),(0,-3,1.25),f'out/{k}.png',(90,0,0));print('DONE',k,flush=True)
    if not have('m8'):
        reset(10,512,512);rn.seed(3);box((4,4,.1),M('dirt','#4a3a28','#2a2016',rough=.95,bump=1,bs=20,stain=.8),None,(0,0,-.05),b=0);q=random.Random(5);[tube([(x,y,.006),(x+.16*math.cos(a),y+.16*math.sin(a),.01)],.004,M('straw','#8a7038','#5c4820',rough=.9),res=1) for x,y,a in[(q.uniform(-1.2,1.2),q.uniform(-1.2,1.2),q.uniform(0,6.28)) for _ in range(120)]];light();ortho(512,512,(0,0,0,2.4,2.4),(0,0,4),'out/m8.png',(0,0,0))
        reset(10,512,512);a_,b_=cv();[tube([(-1.3+.1*i,-1.5,.03*math.sin(i)),(-1.3+.1*i,0,.1+.03*math.sin(i)),(-1.3+.1*i,1.5,.03*math.sin(i))],.075,(a_,b_)[(i//6)%2],res=3) for i in range(27)];light();ortho(512,512,(0,0,0,2.4,2.4),(0,0,4),'out/m9.png',(0,0,0));print('DONE m9',flush=True)
    st=dict(eyek=60)
    for i,P in enumerate((dict(head=(6,-8,0),armR=(-60,-8,0),foreR=(-24,0,0),armL=(-30,8,0),foreL=(-20,0,0)),dict(head=(6,8,0),armR=(-30,-8,0),foreR=(-20,0,0),armL=(-60,8,0),foreL=(-24,0,0)),dict(head=(-6,14,0),armR=(-96,-10,0),foreR=(-20,0,0),armL=(-96,10,0),foreL=(-20,0,0)))):cut(f'el{i}',lambda P=P:elizabeth({**P,**st},(0,0,0),0,1))
    for i,P in enumerate((dict(torso=(18,0,4),head=(-14,8,0),jaw=(14,0,0),legL=(-24,0,0),legR=(20,0,0),armR=(-34,14,0),foreR=(-24,0,0),armL=(-14,-14,0),foreL=(-20,0,0)),dict(torso=(18,0,-4),head=(-14,-8,0),jaw=(14,0,0),legL=(20,0,0),legR=(-24,0,0),armR=(-14,14,0),foreR=(-20,0,0),armL=(-34,-14,0),foreL=(-24,0,0)),dict(torso=(34,0,0),head=(-30,0,0),jaw=(44,0,0),armR=(-100,30,0),foreR=(-24,0,0),armL=(-100,-30,0),foreL=(-24,0,0)))):cut(f'br{i}',lambda P=P:ACT['brass']({**P,'eyek':60},(0,0,0),0))
    for i,P in enumerate((dict(body=(14,0,0),head=(-10,10,0),armR=(-70,14,0),foreR=(-30,0,0),armL=(-20,-10,0)),dict(body=(14,0,0),head=(-10,-10,0),armL=(-70,-14,0),foreL=(-30,0,0),armR=(-20,10,0)),dict(body=(20,0,0),head=(-14,0,0),armR=(-100,20,0),foreR=(-20,0,0),armL=(-100,-20,0),foreL=(-20,0,0)))):cut(f'dv{i}',lambda P=P:ACT['diver']({**P,'eyek':60,'glow':1.6},(0,0,0),0))
    cut('hu0',lambda:NN.n_hush(yaw=4));cut('hu1',lambda:NN.n_hush(dict(torso=(16,0,0),head=(-10,0,0),armR=(-100,10,0),foreR=(-10,0,0),armL=(-100,-10,0),foreL=(-10,0,0)),yaw=0))
    print('HALLS2DONE',flush=True)
