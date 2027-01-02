# chapter 6: the flat, wall by wall (2.4 x 2.9 m each), what stands low in it, and who else lives there
import sys;ARG=sys.argv[1:];sys.argv=sys.argv[:1]
from five import *
import ghoul as GH,nights4 as NN,cast,halls as HL
from halls2 import cut,have
from home import DK
WDH=lambda:M('hwd2','#85481c','#4e280c',rough=.42,coat=.3,stain=.35,stc='#1c100a',bump=.2,bs=20)
CREAM=lambda:M('crm2','#a89c80','#857a60',rough=.6,stain=.45,stc='#3a3020')
from mathutils import Vector
def tile(n,f,s=16):
    if have(n):return
    reset(s,512,618);rn.seed(3);cast.rnd.seed(7);f();HL.light();HL.ortho(512,618,(0,0,0,2.4,2.9),(0,-3,1.45),f'out/{n}.png',(90,0,0));print('DONE',n,flush=True)
def flat(n,f):
    if have(n):return
    reset(12,512,512);rn.seed(3);f();HL.light();HL.ortho(512,512,(0,0,0,2.4,2.4),(0,0,4),f'out/{n}.png',(0,0,0));print('DONE',n,flush=True)
B=lambda m,h=3.5,y=.1:box((7.2,h,.2),m,None,(0,y,h/2),(90,0,0),b=0)
WP=lambda:M('wp9','#8a7a50','#6a5c3a',rough=.9,pat='tile',ps=(.16,6),gap=.003,stain=.6)
WH=lambda:M('wp7','#7a6a4a','#5a4c36',rough=.9,stain=.7,stc='#2a2014')
WB=lambda:M('wp8','#5a6472','#3c444e',rough=.9,pat='tile',ps=(.16,6),gap=.003,stain=.5)
BT=lambda:M('btl','#7f9a92','#5a726a',rough=.25,coat=.5,pat='tile',ps=(.2,.2),gap=.006,stain=.7,stc='#2a2a1c')
KT=lambda:M('ktl','#a8966a','#7a6a46',rough=.3,coat=.4,pat='tile',ps=(.15,.15),gap=.005,stain=.6)
def strip(w,h=.95):box((7.2,.05,h),WDH(),None,(0,-.02,h/2),b=0);[box((.52,.03,.6),WDH(),None,(x,-.055,.52),b=.03) for x in(-.9,-.3,.3,.9)];box((7.2,.08,.06),WDH(),None,(0,-.04,h),b=.01);box((7.2,.07,.14),WDH(),None,(0,-.05,.07),b=.01)
def corn():box((7.2,.08,.08),CREAM(),None,(0,-.04,2.86),b=.01)
def hallw():B(WH());strip(0);corn()
def liv():B(WP());strip(0);corn()
def bed_():B(WB());box((7.2,.07,.16),CREAM(),None,(0,-.03,.08),b=.01);corn()
def bath():B(BT());box((7.2,.03,.1),M('bln','#2c4a46','#1a302e',rough=.3),None,(0,-.01,1.5),b=0);corn()
def kit():
    B(KT());m=M('kcb2','#8a5c2c','#5a3a18',rough=.45,stain=.4);box((7.2,.5,.86),m,None,(0,-.1,.43),b=0);box((7.2,.56,.05),CREAM(),None,(0,-.12,.89),b=.01);box((7.2,.34,.72),m,None,(0,-.06,2.1),b=0)
    for i in(-1,0,1):[(box((.74,.03,h),m,None,(i*.8,y,z),b=.015),cyl(.018,.018,.04,GOLD(),None,(i*.8+.28,y-.03,z+dz),(90,0,0))) for h,z,y,dz in((.68,.43,-.37,.2),(.62,2.1,-.25,-.2))]
    for i,x in enumerate((-.9,-.68,-.5)):cyl(.06,.06,.18+.03*i,(CREAM(),RED(),JADE())[i],None,(x,-.15,1.01+.015*i))
    cyl(.11,.12,.2,STEEL(),None,(.75,-.2,1.02));tor(.1,.012,DK(),None,(.75,-.2,1.16),(90,0,0))
def frm(x,z,w,h,i=0):
    box((w+.07,.03,h+.07),GOLD(),None,(x,-.02,z),b=.008);box((w,.02,h),M('pho%d'%(i%3),('#6a5c44','#54503f','#70614a')[i%3],'#2e281c',rough=.5,stain=.8),None,(x,-.035,z),b=0);q=M('phk','#14100c',rough=1)
    for k in range(1+i%3):dx=(k-(i%3)/2)*w*.3;tube([(x+dx,-.046,z-h*.48),(x+dx,-.046,z-h*.05)],[w*.13,w*.1],q,res=2);ell((w*.075,.006,w*.095),q,None,(x+dx,-.05,z+h*.12))
def photos():liv();[frm(x,z,w,h,i) for i,(x,z,w,h) in enumerate(((-.75,1.85,.42,.54),(-.15,2.1,.34,.42),(-.15,1.5,.44,.34),(.5,1.85,.5,.66),(1.0,1.55,.24,.3)))]
def window(w=None):
    liv();box((1.5,.06,1.3),emit('ngt','#16223e',.55),None,(0,0,1.75),b=0);q=random.Random(4);[box((.03,.01,.025),emit('cty%d'%(i%2),('#ffc870','#ffe0b0')[i%2],2.2),None,(q.uniform(-.7,.7),-.035,q.uniform(1.15,1.5)),b=0) for i in range(26)]
    [box((1.6,.1,.06),CREAM(),None,(0,-.05,z),b=.005) for z in(1.08,1.75,2.42)];[box((.06,.1,1.4),CREAM(),None,(x,-.05,1.75),b=.005) for x in(-.77,0,.77)];cu=M('cur','#7a4a2a','#4a2c18',rough=.95,fab=1);[tube([(x,-.13+.03*math.sin(i*2),2.62),(x,-.13+.04*math.sin(i*2),.35)],.055,cu,res=2) for i,x in enumerate([-1.15+.09*k for k in range(6)]+[.7+.09*k for k in range(6)])];tube([(-1.2,-.13,2.64),(1.2,-.13,2.64)],.018,GOLD())
def books():
    liv();w=WDH();box((2.3,.34,2.5),w,None,(0,-.05,1.25),b=.01);q=random.Random(9);C=['#5a2420','#26324a','#3a4a2c','#7a6a44','#2a2420','#6a4a2a']
    for r in range(5):
        z=.14+.47*r;box((2.18,.05,.4),DK(),None,(0,-.205,z+.2),b=0);x=-1.06
        while x<1.0:
            b=q.uniform(.03,.075);h=q.uniform(.24,.37)
            if q.random()<.9:box((b*.94,.1,h),M('bk%d'%q.randrange(6),C[q.randrange(6)] if 0 else '#5a4a38',rough=.8,stain=.5) if 0 else M('bkc%d'%(i:=q.randrange(6)),C[i],rough=.8,stain=.5),None,(x+b/2,-.24,z+h/2),(0,q.uniform(-2,2),0),b=.004)
            x+=b
def shelf(z=1.05,w=1.1):box((w,.36,.05),WDH(),None,(0,-.18,z),b=.01);[box((.05,.3,.22),WDH(),None,(s*w*.38,-.15,z-.13),b=.01) for s in(-1,1)]
def clock():bed_();shelf();cyl(.2,.2,.12,RED(),None,(0,-.22,1.33),(90,0,0),b=.02);cyl(.165,.165,.01,emit('ckf','#f0e6c8',.75),None,(0,-.29,1.33),(90,0,0));[tube([(0,-.3,1.33),(.13*math.sin(R(a))*l,-.3,1.33+.13*math.cos(R(a))*l)],.009,DK()) for a,l in((88,.65),(0,1))];[ell((.085,.07,.06),GOLD(),None,(s*.13,-.22,1.55)) for s in(-1,1)];[cyl(.014,.02,.1,GOLD(),None,(s*.12,-.22,1.13)) for s in(-1,1)];tube([(-.1,-.22,1.6),(0,-.22,1.68),(.1,-.22,1.6)],.012,GOLD())
def tv_(mode):
    liv();w=WDH();box((1.5,.5,.6),w,None,(0,-.2,.3),b=.02);[box((.68,.03,.44),w,None,(s*.36,-.46,.3),b=.015) for s in(-1,1)];box((1.16,.5,.86),M('tvb','#3a2c20','#1e160f',rough=.4,coat=.3,pat='plank',ps=(.5,.1),gap=.003),None,(0,-.2,1.04),b=.03);box((.84,.04,.68),DK(),None,(-.11,-.46,1.05),b=.05);[tube([(0,-.2,1.47),(s*.42,-.2,2.1)],.009,STEEL()) for s in(-1,1)];[cyl(.045,.045,.05,GOLD(),None,(.45,-.47,1.26-.16*i),(90,0,0)) for i in range(2)];[box((.16,.02,.012),DK(),None,(.45,-.46,.92-.035*i),b=0) for i in range(5)]
    if mode=='off':return ell((.38,.04,.29),glass('tvg','#1a2024'),None,(-.11,-.47,1.05))
    ell((.38,.03,.29),emit('tvs','#a8c8ff',1.5 if mode=='on' else .30),None,(-.11,-.47,1.05));q=random.Random(5)
    for i in range(520 if mode=='on' else 90):
        x,z=q.uniform(-.35,.35),q.uniform(-.27,.27)
        if (x/.38)**2+(z/.29)**2<.84:box((q.uniform(.008,.04),.004,.007),DK() if i%3 else emit('tvw','#ffffff',2.2 if mode=='on' else .7),None,(-.11+x,-.505,1.05+z),b=0)
    if mode=='on':# her, in the snow
        k=emit('tvd','#131c30',.5);ell((.085,.006,.115),k,None,(-.11,-.508,1.1));ell((.19,.006,.12),k,None,(-.11,-.507,.9));[ell((.012,.004,.016),emit('tve','#e8f4ff',3.5),None,(-.11+s*.034,-.515,1.115)) for s in(-1,1)]
def radio():kit();box((.66,.24,.42),WDH(),None,(-.05,-.22,1.13),b=.05);box((.36,.03,.26),M('spk','#8a7448','#5a4a2c',rough=1,fab=1),None,(-.16,-.345,1.13),b=.01);cyl(.085,.085,.03,emit('rdd','#ffb050',1.6),None,(.15,-.35,1.18),(90,0,0));[cyl(.026,.026,.04,GOLD(),None,(.1+.1*i,-.35,1.02),(90,0,0)) for i in range(2)];tube([(.2,-.2,1.33),(.42,-.2,1.9)],.007,STEEL())
def wash():bath();w=M('wsh','#b8b8ae','#8e8e84',rough=.3,coat=.3,stain=.7,stc='#5a3a1c');box((1.1,.6,1.3),w,None,(0,-.2,.66),b=.03);tor(.31,.045,STEEL(),None,(0,-.52,.62),(90,0,0));cyl(.29,.29,.03,DK(),None,(0,-.5,.62),(90,0,0));ell((.22,.05,.14),M('wcl','#6a4a5a','#3a2a3a',rough=.9,fab=1),None,(0,-.52,.52));box((1.02,.02,.17),M('wpn','#4a5450',rough=.4),None,(0,-.51,1.17),b=.01);cyl(.055,.055,.04,STEEL(),None,(.35,-.53,1.17),(90,0,0));[ell((.018,.01,.018),emit('wl%d'%i,('#50ff80','#ff6040')[i],4),None,(-.38+.1*i,-.525,1.17)) for i in range(2)];box((1.1,.3,.05),w,None,(0,-.1,2.0),b=.01);[cyl(.06,.06,.22,(CREAM(),JADE(),RED())[i],None,(-.3+.25*i,-.14,2.13)) for i in range(3)]
def record():liv();box((1.3,.5,.84),WDH(),None,(0,-.2,.42),b=.02);box((1.2,.03,.5),M('spk','#8a7448','#5a4a2c',rough=1,fab=1),None,(0,-.46,.42),b=.01);box((.8,.44,.14),RED(),None,(0,-.22,.92),b=.02);cyl(.19,.19,.02,DK(),None,(-.1,-.24,1.03),(38,0,0));cyl(.055,.055,.025,GOLD(),None,(-.1,-.25,1.035),(38,0,0));tube([(.28,-.2,1.0),(.25,-.3,1.14),(.03,-.36,1.08)],.014,STEEL());cyl(.03,.34,.42,GOLD(),None,(.1,-.22,1.62),(64,0,-8),cap=False);tube([(.3,-.1,1.0),(.34,-.06,1.3),(.1,-.05,1.5)],.03,GOLD())
def coats():
    hallw();box((1.9,.05,.13),WDH(),None,(0,-.03,1.95),b=.01);F=[('#6a5438','#3e3020'),('#34466a','#1c2840'),('#7a322c','#421a16')]
    for i,x in enumerate((-.62,0,.62)):
        c=M('ct%d'%i,*F[i],rough=.9,fab=1,stain=.4);e=E(None,(x,-.14,0));tube([(0,.08,1.95),(0,-.03,1.9),(0,-.03,1.84)],.014,GOLD(),e);ell((.19,.09,.08),c,e,(0,0,1.74));[tube([(.045*k,-.02+.03*math.sin(k*2),1.76),(.06*k,-.03+.04*math.sin(k*2),1.25),(.072*k,-.02+.05*math.sin(k*2+.5),.72)],.048,c,e,res=3) for k in range(-3,4)];[tube([(s*.18,0,1.72),(s*.24,-.02,1.36),(s*.22,-.05,1.02)],.045,c,e) for s in(-1,1)];[ell((.014,.01,.014),GOLD(),e,(.02,-.1,1.55-.17*k)) for k in range(4)]
def fdoor():
    hallw();d=M('fdr','#4a2c1a','#2a180d',rough=.4,coat=.3,wear=.25,under='#8a6a44',stain=.5);box((1.3,.1,2.3),WDH(),None,(0,-.03,1.15),b=.01);box((1.08,.08,2.14),d,None,(0,-.08,1.08),b=.01);[box((.38,.03,h),d,None,(s*.25,-.13,z),b=.03) for s in(-1,1) for h,z in((.66,.5),(.58,1.9))];cyl(.05,.05,.03,GOLD(),None,(0,-.14,1.52),(90,0,0));cyl(.026,.026,.035,emit('pph','#ffe8a8',2.5),None,(0,-.145,1.52),(90,0,0));ell(.045,GOLD(),None,(.43,-.18,1.05));box((.1,.03,.24),GOLD(),None,(.43,-.13,1.05),b=.01);tube([(-.43,-.15,1.3),(-.25,-.17,1.24),(-.05,-.15,1.3)],.012,GOLD());box((.2,.03,.1),GOLD(),None,(-.43,-.13,1.3),b=.01);sign('3',.16,GOLD(),None,(0,-.14,1.68))
def switch():hallw();box((.2,.03,.3),CREAM(),None,(0,-.02,1.25),b=.01);box((.08,.04,.13),emit('swt','#ffd890',1.3),None,(0,-.05,1.25),(14,0,0),b=.01);box((.5,.02,.66),GOLD(),None,(0,-.02,1.95),b=.01);box((.42,.03,.58),glass('mrr','#1a2024'),None,(0,-.03,1.95),b=0)
SF=lambda:M('sfb','#6a6a34','#42421c',rough=.95,fab=1,stain=.5)
def sofas():box((7.2,.2,.84),SF(),None,(0,.1,.42),b=0);[box((1.16,.2,.34),SF(),None,(s*.6,-.02,.58),b=.07) for s in(-1,1)];box((7.2,.16,.22),SF(),None,(0,-.03,.24),b=.04);box((7.2,.1,.1),DK(),None,(0,-.0,.05),b=0)
def sofat():box((4,4,.1),SF(),None,(0,0,-.05),b=0);[box((1.1,1.1,.2),SF(),None,(a*.6,b*.6,0),b=.09) for a in(-1,1) for b in(-1,1)]
def beds():
    box((7.2,.02,.9),DK(),None,(0,.3,.3),b=0);w=WDH();box((7.2,.2,.1),w,None,(0,.1,.42),b=0);bl=M('blk9','#6a3036','#3c1a1e',rough=1,fab=1,stain=.3);[tube([(-1.3+.1*i,-.0,.78),(-1.3+.1*i,-.04+.02*math.sin(i*2),.6),(-1.3+.1*i,-.03+.03*math.sin(i*2),.40+.05*math.sin(i*1.1))],.058,bl,res=3) for i in range(27)];box((7.2,.2,.3),bl,None,(0,.1,.62),b=0);[box((.1,.1,.42),w,None,(s*1.15,.02,.2),b=.01) for s in(-1,1)]
def bedt():bl=M('blk9','#6a3036','#3c1a1e',rough=1,fab=1,stain=.3);box((4,4,.1),bl,None,(0,0,-.05),b=0);[box((.56,.56,.1),bl,None,(-.9+.6*a,-.9+.6*b,-.0),(0,0,0),b=.045) for a in range(4) for b in range(4)]
def tabs():w=WDH();box((7.2,.2,.8),w,None,(0,.1,.4),b=0);[(box((1.06,.03,.56),w,None,(s*.6,-.01,.42),b=.02),cyl(.025,.025,.05,GOLD(),None,(s*.16,-.05,.5),(90,0,0))) for s in(-1,1)];box((7.2,.3,.07),CREAM(),None,(0,.05,.86),b=.01);box((7.2,.1,.08),DK(),None,(0,-.0,.04),b=0)
def tabt():box((4,4,.1),CREAM(),None,(0,0,-.05),b=0);[cyl(.16,.13,.02,M('plt','#c8c4ba',rough=.3),None,(x,y,.02)) for x,y in((-.5,.3),(.4,-.3))];cyl(.07,.07,.1,RED(),None,(.5,.5,.05));[tube([(.1*i-.9,-.9,.01),(.1*i-.88,-.5,.01)],.008,STEEL(),res=1) for i in range(3)]
T=[hallw,liv,bed_,bath,kit,window,photos,books,clock,lambda:tv_('on'),lambda:tv_('empty'),lambda:tv_('off'),radio,wash,record,coats,fdoor,switch,sofas,None,beds,None,tabs,None]
TOP={19:sofat,21:bedt,23:tabt}
S=lambda m:box((4,4,.1),m,None,(0,0,-.05),b=0)
GR_=[lambda:S(M('fm2','#6a4a30','#3f2b1b',rough=.35,coat=.3,pat='plank',ps=(1.6,.14),gap=.004,stain=.4)),lambda:S(M('crp','#6a5038','#453424',rough=1,fab=1,stain=.7)),lambda:S(M('kfl','#8a8674','#5e5a4a',rough=.3,coat=.3,pat='tile',ps=(.3,.3),gap=.008,stain=.7)),lambda:S(M('cei','#a49c86','#857c66',rough=.95,stain=.5))]
# ---------- who lives there. Everything stands on the floor at the origin and looks at the camera
def hand(at,sk,l=1.,up=.03):x,y,z=at;ell((.045*l,.05*l,.03*l),sk,None,(x,y-.02,z));[tube([(x+.018*l*(k-2),y-.04,z+.01),(x+.036*l*(k-2),y-.13*l,z+up*l),(x+.045*l*(k-2),y-.25*l,z-.03*l)],[.017*l,.012*l,.004],sk,res=4) for k in range(5)]
def statics(i=0,jaw=0,H_=None):
    sk=M('stk','#a8b4c4','#5a6676',rough=.3,coat=.5,crack=.4,stain=.5,bump=.6,bs=50);dr=M('stdr','#1c2230','#0e1118',rough=.9,fab=1);a=(-1,1)[i%2]
    tube([(.03*a,.06,0),(0,.05,.5),(.02*a,.04,1.0),(0,0,1.36)],[.30,.25,.19,.15],dr);[tube([(.07*k,-.16,.02),(.05*k,-.17,.5),(.035*k,-.14,1.0)],.05,dr,res=3) for k in range(-4,5)];ell((.24,.14,.12),dr,None,(0,0,1.42))
    H=E(None,(.02*a,-.1,1.74),(10,16*a,0));cast.HD[:]=[H];ell((.16,.17,.215),sk,H,(0,0,0));ell((.125,.045,.16),emit('sface','#b8d4ff',1.5),H,(0,-.14,0));q=random.Random(2+i)
    for _ in range(64):
        x,z=q.uniform(-.1,.1),q.uniform(-.14,.14)
        if (x/.12)**2+(z/.155)**2<.9:box((q.uniform(.01,.06),.006,.006),DK(),H,(x*.8,-.19+.25*(x*x+z*z),z),b=0)
    [ell((.034,.02,.044),DK(),H,(s*.055,-.186,.04)) for s in(-1,1)];[ell((.007,.005,.007),emit('stp','#ffffff',18),H,(s*.055,-.207,.04)) for s in(-1,1)];ell((.04+.035*jaw,.02+.03*jaw,.05+.085*jaw),emit('hole0','#000000',0),H,(0,-.178,-.07-.055*jaw));[tube([(x,-.20-.02*jaw,-.03),(x*.8,-.205-.03*jaw,-.045-.03*jaw)],[.006,.001],M('stt','#c8d4e4',rough=.2),H) for x in([-.03,-.015,0,.015,.03] if jaw else [])];hr=M('sthr','#0a0b0e','#040405',rough=.35,coat=.4)
    for k in range(60):
        b=R(-200+220*k/59);r=.17;x,y=r*math.cos(b),r*.9*math.sin(b)+.05
        if y<-.10 and abs(x)<.1:continue
        tube([(x*.5,y*.5,.2),(x*1.05,y*1.05,.05),(x*1.2+q.uniform(-.03,.03),y*1.1,-.3),(x*1.3+q.uniform(-.08,.08),y,-.7+q.uniform(-.2,.15))],[.014,.015,.011,.003],hr,H,res=3)
    for s in(-1,1):
        u=(s==a);pp=[(s*.23,0,1.44),(s*.42,-.16,1.24),(s*.3,-.52,1.34)] if u or jaw else [(s*.23,0,1.44),(s*.36,-.02,1.05),(s*.3,-.10,.66)];tube(pp,[.055,.04,.028],sk);hand(pp[2],sk,1.1) if u or jaw else [tube([(pp[2][0]+.02*(k-2),-.11,.64),(pp[2][0]+.03*(k-2),-.14,.5),(pp[2][0]+.03*(k-2),-.13,.34)],[.016,.012,.004],sk,res=4) for k in range(5)]
def coatm(i=0,jaw=0):
    c=M('ctx','#2c261e','#16120d',rough=.85,fab=1,sheen=.4,stain=.6);sk=GH.skinm('cosk','#a39a8c','#57504a',.3);ell((.3,.17,.15),c,None,(0,0,1.9));[tube([(.07*k,-.03+.05*math.sin(k*2),1.92),(.085*k,-.06+.06*math.sin(k*2),1.2),(.11*k,-.05+.08*math.sin(k*2+.5),.24+.08*math.sin(k*3))],.065,c,res=3) for k in range(-4,5)];[tube([(s*.06,-.12,2.02),(s*.13,-.15,1.8),(s*.2,-.12,1.6)],[.05,.06,.03],c) for s in(-1,1)];[ell((.02,.012,.02),GOLD(),None,(.03,-.16,1.6-.22*k)) for k in range(5)]
    H=E(None,(0,-.14,2.08),((14,8,0) if i or jaw else (34,0,0)));cast.HD[:]=[H];H.scale=(1.1,)*3;GH.ghoul(H,.30 if i and not jaw else .07+.5*jaw,.08+.02*jaw,'pin' if i or jaw else 'ring',hair=0,skin=sk,seed=8);hat=M('hat9','#221c15','#0f0c09',rough=.9,fab=1);cyl(.3,.3,.018,hat,H,(0,.02,.17),(-8,0,0));cyl(.17,.15,.17,hat,H,(0,.04,.25),(-8,0,0),b=.03);tor(.165,.012,RED(),H,(0,.03,.19),(-8,0,0))
    for s in(-1,1):
        if jaw:tube([(s*.3,0,1.86),(s*.5,-.3,1.6),(s*.42,-.7,1.8)],[.08,.07,.06],c);hand((s*.42,-.74,1.8),sk,1.3)
        else:tube([(s*.3,0,1.86),(s*.4,-.06,1.35),(s*.36,-.1,.85)],[.08,.07,.075],c);i and [tube([(s*.36,-.12,.84),(s*.36+.03*(k-2),-.16,.66),(s*.36+.035*(k-2),-.15,.44)],[.02,.016,.005],sk,res=4) for k in range(5)]
def lodg(i=0,jaw=0):
    sk=GH.skinm('losk','#b0a89e','#665e56',.3);H=E(None,(-.04,-.1,.30 if not jaw else .7),(8,34*(1-jaw),0));cast.HD[:]=[H]
    if i or jaw:GH.ghoul(H,.10+.5*jaw,.09,'pin',hair=70,skin=sk,seed=5);tube([(0,.2,.2),(0,.0,.3 if not jaw else .6)],[.1,.06],sk)
    else:[ell((.018,.01,.018),emit('lop','#ffffff',20),None,(s*.07-.02,-.1,.2+.02*s)) for s in(-1,1)]
    for s in(-1,1):
        if not i and not jaw:[tube([(s*.38+.045*(k-2),.0,.02),(s*.38+.05*(k-2),-.12,.07),(s*.38+.055*(k-2),-.3,.012)],[.02,.016,.005],sk,res=4) for k in range(5)];continue
        pp=[(s*.22,.4,-.12),(s*.6,-.1,.55),(s*.5,-.6,.95 if s>0 else .3)];tube(pp,[.07,.05,.034],sk);hand(pp[2],sk,1.7,.05)
def neigh(i=0,jaw=0,smile=1,peep=0):
    pj=M('npj','#5a6a8a','#37425a',rough=.95,fab=1,stain=.5);tr=M('ntr','#4a4a50','#2c2c32',rough=.95,fab=1,stain=.5);sk=GH.skinm('nesk','#c0a890','#80685a',.35);a=(-1,1)[i%2];ell((.32,.2,.16),pj,None,(0,0,1.42));tube([(0,0,1.44),(0,-.03,1.1),(0,0,.8)],[.27,.31,.26],pj);[ell((.015,.01,.015),CREAM(),None,(0,-.345+.02*abs(k-1),1.38-.14*k)) for k in range(4)]
    for s in(-1,1):
        tube([(s*.13,0,.85),(s*.15,-.08*s*a,.45),(s*.15,.04+.14*s*a,.06)],[.14,.1,.08],tr);ell((.07,.14,.05),DK(),None,(s*.15,.0+.14*s*a,.05));up=s==a or jaw;pp=[(s*.3,0,1.46),(s*.44,-.12,1.16),(s*.34,-.42,1.2)] if up else [(s*.3,0,1.46),(s*.4,0,1.1),(s*.38,-.06,.78)];tube(pp,[.085,.07,.055],pj);hand(pp[2],sk,1.2) if up else [tube([(pp[2][0]+.022*(k-2),-.07,.76),(pp[2][0]+.028*(k-2),-.1,.64),(pp[2][0]+.026*(k-2),-.09,.52)],[.018,.014,.008],sk,res=4) for k in range(5)]
    H=E(None,(0,-.08,1.72),(6,(-22 if smile else 4)*a,0));cast.HD[:]=[H];H.scale=(1.2,1.1,1.1);GH.ghoul(H,.07+.5*jaw,.15-.05*jaw if smile else .05,'pin' if smile else 'white',hair=1,skin=sk,seed=12,smile=1)
# ---------- through the glass in the door
def landing(smile):
    from home import shell
    shell(M('lnd','#7a8a7a','#4e5a4e',rough=.8,stain=.8),M('trz2','#7a7468','#4a463e',rough=.3,coat=.3,pat='tile',ps=(.3,.3),gap=.008),CREAM(),2.6,5);[box((2.4,.3,.16),M('trz2'),None,(0,4.9,.08+.17*i),b=.01) for i in range(3)];tube([(-1.1,1.5,.95),(-1.1,4.8,.95)],.03,WDH())
    if smile is None:lamp('POINT',(0,3.0,2.6),col='#a8c890',e=50,size=.2);return world((.03,.035,.03),.4)
    if smile:
        before=set(bpy.data.objects);neigh(0,0,1);r=E(None,(.02,1.12,.02));[setattr(o,'parent',r) for o in set(bpy.data.objects)-before if o.parent is None and o is not r]
    else:# only tired. An ordinary face, a dressing gown, a hand on the wall
        sk=M('nrm','#b08a70','#8a6450',rough=.5,bump=.2);g=M('ngw','#6a3a34','#43221e',rough=1,fab=1);b=(0,1.45);ell((.33,.2,.2),g,None,(b[0],b[1],1.38));tube([(0,1.45,1.42),(0,1.47,.9),(0,1.47,.4)],[.27,.31,.3],g);[tube([(s*.1,1.26,1.56),(s*.05,1.16,1.35),(0,1.13,1.16)],.022,CREAM()) for s in(-1,1)]
        H=E(None,(0,1.30,1.70),(4,0,6));blob([((0,0,.06),(.1,.12,.13)),((0,-.03,-.03),(.075,.09,.08)),((0,-.115,.035),(.018,.03,.035)),((.1,.01,.04),(.015,.03,.035)),((-.1,.01,.04),(.015,.03,.035))],sk,H,vox=.007,sm=6);[(ell((.017,.01,.011),M('wht','#d8d4c8',rough=.1),H,(s*.042,-.098,.065)),ell((.008,.006,.009),DK(),H,(s*.042,-.107,.063)),tube([(s*.02,-.112,.095),(s*.045,-.112,.102),(s*.068,-.1,.09)],.006,M('brw','#3a2c22'),H),tube([(s*.02,-.109,.05),(s*.042,-.112,.045),(s*.062,-.1,.052)],.004,sk,H)) for s in(-1,1)];tube([(-.032,-.113,-.035),(0,-.122,-.03),(.032,-.113,-.036)],.006,M('lip','#7a4a40'),H);tube([(-.045,-.115,-.008),(0,-.13,-.003),(.045,-.115,-.008)],.012,M('brw'),H);q=random.Random(2);[tube([(.095*math.cos(R(t)),.02+.1*math.sin(R(t)),.1),(.075*math.cos(R(t))+q.uniform(-.01,.01),.02+.085*math.sin(R(t)),.17)],.016,M('grh','#6a665e','#4a463e',rough=.9),H,res=2) for t in range(-20,200,12)]
    lamp('SPOT',(.7,.1,2.5),(0,1.2,1.65),'#ffe0a8',60,.08,60,.8);lamp('POINT',(0,3.6,2.6),col='#a8c890',e=40,size=.2);world((.03,.035,.03),.4)
WHO=dict(static=statics,coat=coatm,lodger=lodg,neigh=neigh)
def scare(w,i):
    n=f's_{w}{i}'
    if have(n):return
    m=(1-(1-i/7)**2);reset(10,520,520);cast.rnd.seed(7);rn.seed(3);WHO[w](1,.05+.95*m);bpy.context.view_layer.update();p=cast.HD[0].matrix_world.translation.copy()+Vector((0,0,-.14*m if w!='static' else -.03))
    lamp('SPOT',(p.x-.3,p.y-1.9,p.z-.5),p,'#ffe6c4' if w!='static' else '#c8dcff',150+150*m,.06,60,.7);lamp('SPOT',(p.x+1.5,p.y+.8,p.z+.9),p,'#ff3a20' if w!='static' else '#5a8aff',300,.2,60);lamp('AREA',(p.x-1.5,p.y+.5,p.z+.5),p,'#5f8fff',150,.4);world((.01,.012,.016),.2);d,fo=2.3-1.55*m,34+40*m;cam((p.x+.06,p.y-d,p.z+.02),tuple(p),fo,(-6+10*m));shoot(f'out/{n}.png',.5);print('DONE',n,flush=True)
if __name__=='__main__':
    if 'w' in ARG:
        for i,f in enumerate(T):f and tile(f'hm{i}',f)
        for i,f in TOP.items():flat(f'hm{i}',f)
        for i,f in enumerate(GR_):flat(f'hg{i}',f)
    if 'c' in ARG:
        cut('v_static0',lambda:statics(0),sc=2.55);cut('v_static1',lambda:statics(1),sc=2.55);cut('v_coat0',lambda:coatm(0),sc=2.75);cut('v_coat1',lambda:coatm(1),sc=2.75);cut('v_lodger0',lambda:lodg(0),sc=2.0);cut('v_lodger1',lambda:lodg(1),sc=2.0);cut('v_neigh0',lambda:neigh(0),sc=2.5);cut('v_neigh1',lambda:neigh(1),sc=2.5)
        for n,s in(('p_smile',1),('p_plain',0),('p_none',None)):
            if not have(n):reset(24,720,720);rn.seed(3);cast.rnd.seed(7);landing(s);cam((0,0,1.64),(.01,1.2,1.64),84);shoot(f'out/{n}.png',.5);print('DONE',n,flush=True)
        for w in WHO:
            for i in range(8):scare(w,i)
    print('HOMEDONE',ARG,flush=True)
