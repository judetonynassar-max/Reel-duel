# chapter 5: walls of hay, brick, the pavilion and the exchange, straight on; crosses, and everybody who walks
from five import *
import five as FV,halls2 as H2,halls as HL
from halls2 import cut,have
sys.argv=sys.argv[:1]
W_=2.4
def tile(n,f,h=3.5,s=14,hp=746,exp=.1):
    if have(n):return
    reset(s,512,hp);rn.seed(3);cast.rnd.seed(7);f();HL.light();HL.ortho(512,hp,(0,0,0,W_,h),(0,-3,h/2),f'out/{n}.png',(90,0,0));print('DONE',n,flush=True)
B=lambda m,h=3.5,y=.1:box((7.2,.2,h),m,None,(0,y,h/2),b=0)
GR=lambda:M('hlg','#3f5a50','#2a3e37',rough=.55,pat='wv',ps=(3,.15),gap=.006,stain=.9,stc='#14201a',wear=.35,under='#6b5238')
WD=lambda:M('bnch','#5a4028','#33230f',rough=.6,pat='plank',ps=(3,.2),gap=.01,stain=.9,wear=.4,under='#8a6a44')
BK=lambda:M('tbr','#5a4a40','#352a24',rough=.7,pat='brick',ps=(.34,.13),gap=.014,stain=1,stc='#141a10',bump=1,salt=.3)
def skirt(m,z=.1):box((7.2,.08,.2),m,None,(0,-.04,z),b=.01)
def dado(a,b,rail,h=1.15):B(a);box((7.2,.06,h),b,None,(0,-.03,h/2),b=0);box((7.2,.1,.08),rail,None,(0,-.05,h),b=.01);skirt(rail);[box((.1,.08,3.5),rail,None,(s*1.2,-.04,1.75),b=.01) for s in(-1,1)]
def pipes():
    for z,r,m in((3.2,.07,RED()),(3.03,.045,GOLD()),(2.92,.03,STEEL())):cyl(r,r,7.2,m,None,(0,-.1,z),(0,90,0))
def lbl(t,z,s=.16,c='#ffd8a0',k=1.3,y=-.16):sign(t,s,emit('lb'+c,c,k),None,(0,y,z),(90,0,0),ex=.003)
def wheel(z=1.47,y=-.24,r=.26):
    g=GOLD();tor(r,.03,g,None,(0,y,z),(90,0,0));[tube([(0,y,z),(r*math.cos(R(k*60)),y,z+r*math.sin(R(k*60)))],.016,g) for k in range(6)];ell(.055,RED(),None,(0,y-.02,z));cyl(.06,.06,.2,STEEL(),None,(0,y+.1,z),(90,0,0))
def hayw(seed):
    box((7.2,.2,2.6),M('hdk','#1c150a','#0c0904',rough=1),None,(0,.9,1.3),b=0);FV.hay(-1.5,1.5,-.0,.75,.085,lambda x,y:False,1.9,2.65,seed)
def brick(extra=0):
    B(M('mor','#1c1814','#0e0c0a',rough=1),2.5,.13);q=random.Random(extra+2);C=[M('bri%d'%k,*c,rough=.65,stain=1,stc='#141a10',bump=1,bs=30,salt=.25) for k,c in enumerate((('#5c4034','#3a2820'),('#4a3a32','#2e241f'),('#6a4a38','#42301f')))]
    for r in range(19):
        for c in range(9):box((.285,.1+q.uniform(-.02,.025),.118),C[q.randrange(3)],None,(-1.2+.3*c+(.15 if r%2 else 0)-.0,0,.065+.132*r),b=.008)
    if extra==1:[tube([(x,-.02,2.5),(x+.05,-.08,1.9),(x+q.uniform(-.15,.15),-.05,1.9-q.uniform(.3,1.1))],[.022,.014,.003],M('root','#3a2c1e','#1e160e',rough=.95),res=3) for x in[q.uniform(-1.1,1.1) for _ in range(22)]]
    if extra==2:HL.words(('SIT','STILL'),.3)
def gwheel():brick();box((1.1,.08,1.5),M('pmi','#3f6a5c','#24423a',rough=.45,metal=.6,wear=.5,under='#8a5230',salt=.4),None,(0,-.05,1.05),b=.02);wheel(1.05,-.2,.24);lbl('GATE',1.6,.14)
def grille():
    box((7.2,.1,2.5),M('dkw','#020202',rough=1),None,(0,.6,1.25),b=0);st=M('gri','#5a4a3c','#2c241c',rough=.6,metal=.6,wear=.5,under='#8a4318',salt=.4);[cyl(.045,.045,2.5,st,None,(-1.1+.2*i,0,1.25)) for i in range(12)];[box((2.4,.1,.12),st,None,(0,0,z),b=.01) for z in(.12,1.25,2.38)]
def hatch():
    brick();cyl(.62,.62,.1,M('dkw','#020202',rough=1),None,(0,-.03,1.0),(90,0,0),seg=48);tor(.64,.07,STEEL(),None,(0,-.08,1.0),(90,0,0));[ell(.03,GOLD(),None,(.64*math.cos(R(a)),-.15,1.0+.64*math.sin(R(a)))) for a in range(0,360,45)];lbl('14',1.95,.2,'#ff7050')
def ladder():
    brick();box((.9,.05,2.5),M('dkw','#020202',rough=1),None,(0,-.02,1.25),b=0);st=STEEL();[cyl(.035,.035,2.6,st,None,(s*.3,-.14,1.25)) for s in(-1,1)];[cyl(.025,.025,.6,st,None,(0,-.14,.25+.32*i),(0,90,0)) for i in range(8)];lamp('SPOT',(0,-.5,3.3),(0,-.1,1),'#ffe0a0',90,.1,40,.8)
F=dict(f0=(lambda:hayw(1),2.5),f1=(lambda:hayw(2),2.5),f2=(lambda:brick(1),2.5),f3=(brick,2.5),f4=(lambda:brick(1),2.5),f5=(lambda:brick(2),2.5),f6=(gwheel,2.5),f7=(grille,2.5),f8=(hatch,2.5),f9=(ladder,2.5))
def pav():
    dado(wallm('w1','#31504c','#213a39'),M('dd1','#274641','#1a302e',rough=.6,pat='wv',ps=(3,.15),gap=.008,stain=.8,salt=.3),CREAM());bulbs([(-1.0+.25*i,-.1,3.2) for i in range(9)],k=10,dead=.4,r=.04)
def arc():B(wallm('w2','#2a2f45','#1b1f30'));skirt(M('sk2','#16181c',rough=.4));[tor(.16,.012,emit('neo','#ff5ab0',3),None,(-.7+.7*i,-.05,2.5),(90,0,0)) for i in range(3)];[box((.6,.03,.8),M('pst','#b89a60','#8a6c3a',rough=.9,stain=.9,stc='#2a1c10'),None,(x,-.02,1.6),b=0) for x in(-.6,.6)];sign('HIGH SCORE',.09,RED(),None,(-.6,-.045,1.85));sign('HUSH 999',.09,M('dk0','#050505'),None,(-.6,-.045,1.55))
def caro():
    B(CREAM());skirt(RED());[box((.34,.05,3.0),(RED(),JADE())[i%2],None,(-1.02+.68*i,-.03,1.6),b=.01) for i in range(4)];box((7.2,.12,.16),GOLD(),None,(0,-.06,3.25),b=.02);ell((.34,.04,.42),M('mirp','#8fa0a0','#5a6866',rough=.08,metal=1,stain=.4),None,(0,-.07,1.9));tor(.38,.04,GOLD(),None,(0,-.08,1.9),(90,0,0))
def prize():
    B(wallm('w4','#4a2a3a','#2c1822'));w=WD();[box((2.4,.36,.06),w,None,(0,-.18,z),b=.01) for z in(.5,1.15,1.8,2.45)];[box((.06,.36,2.6),w,None,(s*1.17,-.18,1.3),b=0) for s in(-1,1)];q=random.Random(4);C=['#8a3a2a','#c8a23e','#3a6a6a','#8a8272','#5a3a6a']
    for z in(.53,1.18,1.83,2.48):
        x=-1.0
        while x<1.0:
            c=C[q.randrange(5)];m=M('toy'+c,c,c,rough=.95,fab=1,stain=.6,wear=.2);r=q.uniform(.1,.16);ell((r,r*.8,r),m,None,(x,-.2,z+r));ell((r*.75,r*.7,r*.7),m,None,(x,-.24,z+r*2.3));[ell(r*.28,m,None,(x+s*r*.55,-.22,z+r*2.95)) for s in(-1,1)];[ell(.014,M('dk0','#050505'),None,(x+s*r*.28,-.24-r*.68,z+r*2.4)) for s in(-1,1)];x+=r*2.3+q.uniform(.02,.1)
def work():
    B(BK());skirt(STEEL());box((1.9,.05,1.2),WD(),None,(0,-.03,1.9),b=.01);st=STEEL();q=random.Random(6)
    for i in range(8):x=-.8+.23*i;L=q.uniform(.3,.6);cyl(.014,.014,L,st,None,(x,-.08,2.3-L/2));box((.12,.03,.09),(st,GOLD(),RED())[i%3],None,(x,-.08,2.3-L),(0,q.uniform(-30,30),0),b=.01)
    H=M('glov','#c9c2b0','#8a8270',rough=.7);[ell((.07,.05,.1),H,None,(-.6+.5*i,-.1,1.15)) for i in range(3)];[tube([(-.6+.5*i+.03*k,-.1,1.2),(-.6+.5*i+.035*k,-.12,1.32)],.014,H) for i in range(3) for k in(-1.5,-.5,.5,1.5)]
def corrw():dado(wallm('w7','#4f5a56','#363f3c'),M('dd7','#274641','#1a302e',rough=.5,stain=.8,salt=.4),CREAM(),1.1);pipes();box((.5,.06,.5),STEEL(),None,(.5,-.04,2.0),b=.02)
def cabin():
    B(M('dkw2','#0a0b10'));c=M('cabn','#253a66','#182848',rough=.4,wear=.4,under='#6b5238',coat=.3);box((1.5,.5,2.6),c,None,(0,-.1,1.3),b=.03);box((1.2,.1,.85),M('dk0','#050505'),None,(0,-.34,1.65),b=.02);box((1.05,.02,.7),emit('scr','#7ad8e8',1.6),None,(0,-.4,1.65),b=0);[ell((.07,.01,.1),M('dk0','#050505'),None,(s*.14,-.415,1.72)) for s in(-1,1)];tube([(-.2,-.415,1.48),(0,-.415,1.42),(.2,-.415,1.48)],.02,M('dk0','#050505'));box((1.3,.1,.34),emit('mq','#ff9a5a',1.4),None,(0,-.34,2.36),b=.02);sign('SHHH',.2,M('dk0','#050505'),None,(0,-.4,2.36));box((1.3,.3,.1),RED(),None,(0,-.45,1.1),b=.02);[cyl(.04,.04,.04,(RED(),GOLD(),JADE())[i],None,(.1+.18*i,-.5,1.18)) for i in range(3)];tube([(-.35,-.5,1.14),(-.35,-.5,1.34)],.015,STEEL());ell(.045,RED(),None,(-.35,-.5,1.36))
def horse():
    B(RED());g=GOLD();cyl(.04,.04,3.5,g,None,(.05,-.3,1.75));c=CREAM();ell((.46,.16,.24),c,None,(0,-.3,1.5));tube([(-.36,-.3,1.6),(-.56,-.3,1.9),(-.6,-.3,2.15)],[.15,.12,.1],c);ell((.2,.1,.1),c,None,(-.72,-.3,2.15),(0,-28,0));[tube([(x,-.3+y,1.4),(x+d,-.3+y,1.08),(x+d*.4,-.3+y,.8)],[.07,.05,.04],c) for x,y,d in((-.3,.06,-.16),(-.26,-.1,.1),(.32,.06,.14),(.34,-.1,-.1))];tube([(.44,-.3,1.6),(.64,-.3,1.5),(.66,-.3,1.1)],[.05,.06,.02],M('mane','#3a1a12','#1e0c08',rough=.9));[tube([(-.42-.05*k,-.3,1.85+.07*k),(-.3-.05*k,-.36,1.7+.08*k)],.035,M('mane'),res=2) for k in range(6)];ell(.03,emit('hye','#ff5030',5),None,(-.72,-.4,2.19));box((.3,.36,.1),JADE(),None,(.02,-.3,1.74),b=.02)
def stagec():B(M('dkw2','#0a0b10'));m=M('skirtv','#6d1f1d','#3d1212',rough=.9,fab=1,stain=.6);[tube([(-1.25+.1*i,-.05+.06*math.sin(i*1.9),3.5),(-1.25+.1*i,-.08+.07*math.sin(i*1.9),1.7),(-1.25+.1*i,-.06+.08*math.sin(i*1.9),0)],.085,m,res=2) for i in range(26)];box((7.2,.14,.2),GOLD(),None,(0,-.14,3.35),b=.02)
def aqua():
    B(JADE());box((2.1,.08,2.0),STEEL(),None,(0,-.03,1.75),b=.03);box((1.9,.1,1.8),emit('aq','#1f8a78',.8),None,(0,-.05,1.75),b=0);q=random.Random(3);[tube([(x,-.12,.9),(x+.08,-.12,1.4),(x-.04,-.12,1.5+q.uniform(.1,.8))],.022,M('weed','#123a2a','#0a2018'),res=3) for x in[q.uniform(-.85,.85) for _ in range(12)]];[ell((.13,.02,.05),M('fsh','#0c2a2a'),None,(q.uniform(-.6,.6),-.13,q.uniform(1.6,2.4)),(0,q.uniform(-30,30),0)) for _ in range(5)];h=M('ghsk','#b9b2a6','#6f685c',rough=.34);ell((.1,.03,.13),h,None,(.35,-.13,1.5));[tube([(.27+.04*k,-.13,1.6),(.24+.055*k,-.13,1.8)],.017,h) for k in range(5)]
def table():
    B(wallm('w5','#4a3a2a','#2c2218'));cl=M('tcl','#c8c0ac','#8e8672',rough=.9,fab=1,stain=.9,stc='#4a1a12');box((2.4,.7,.08),cl,None,(0,-.3,1.1),b=.02);[tube([(-1.2+.13*i,-.62+.03*math.sin(i*2),1.1),(-1.2+.13*i,-.64+.05*math.sin(i*2),.25)],.07,cl,res=2) for i in range(19)];[cyl(.14,.12,.02,CREAM(),None,(-.8+.8*i,-.42,1.16)) for i in range(3)];[tube([(x,-.3,1.15),(x,-.3,1.5)],.025,CREAM()) for x in(-.4,.4)];[ell((.02,.02,.045),emit('cnd','#ffb050',14),None,(x,-.3,1.55)) for x in(-.4,.4)];hat=M('pht','#c0503a');[cyl(.13,.005,.3,(hat,JADE(),GOLD())[i],None,(-.8+.8*i,-.1,2.2)) for i in range(3)];[ell((.14,.1,.18),M('sack','#a08a62','#6c5a3a',rough=.95,fab=1,stain=.9),None,(-.8+.8*i,-.1,1.95)) for i in range(3)];[ell((.028,.02,.03),M('dk0','#050505'),None,(-.8+.8*i+s*.05,-.2,1.99)) for i in range(3) for s in(-1,1)];[box((.34,.2,.7),M('cwsail','#26324a','#141c2c',rough=.9),None,(-.8+.8*i,-.06,1.45),b=.08) for i in range(3)]
def elec():B(GR());box((2.1,.3,2.9),STEEL(),None,(0,-.1,1.5),b=.03);[box((.55,.06,.9),M('pnl','#3a4642','#222b28',rough=.5,metal=.5,wear=.4),None,(-.66+.66*i,-.28,2.2),b=.01) for i in range(3)];[ell(.03,emit('l%d'%(i%2),('#ff4030','#50ff80')[i%2],6),None,(-.85+.13*i,-.33,1.6)) for i in range(13)];box((.12,.2,.5),RED(),None,(0,-.34,1.1),b=.02)
def rack():
    B(WD());lbl('COSTUMES',3.0,.22);cyl(.03,.03,2.2,STEEL(),None,(0,-.25,2.55),(0,90,0));[tube([(x,-.25,2.55),(x,-.25,2.35)],.01,STEEL()) for x in(-.7,0,.7)]
    b=M('coat','#1a2740','#101a2e',rough=.85,fab=1,wear=.42,under='#4a3b2c',stain=.5);ell((.3,.16,.16),b,None,(-.7,-.25,2.25));[tube([(-.7+.07*k,-.25,2.25),(-.7+.085*k,-.28,1.3)],.06,b,res=2) for k in range(-3,4)];[ell(.03,GOLD(),None,(-.66,-.4,2.0-.2*i)) for i in range(4)];f=M('pfur','#5a544c','#38332d',rough=.95,fab=1);ell((.24,.18,.2),f,None,(0,-.25,2.15));[ell(.07,f,None,(s*.17,-.25,2.35)) for s in(-1,1)];ell((.16,.1,.09),CREAM(),None,(0,-.38,2.12));[ell((.04,.03,.04),M('dk0','#050505'),None,(s*.09,-.44,2.16)) for s in(-1,1)];tube([(0,-.25,2.0),(.05,-.3,1.3),(.2,-.3,.9)],[.1,.12,.03],f);p=CREAM();ell((.14,.14,.16),p,None,(.7,-.25,2.2));tube([(.7,-.36,2.18),(.7,-.6,2.1)],[.07,.01],M('bk','#c85a20'));[tor(.07,.03,(p,M('dk0','#050505'))[i%2],None,(.7,-.25,2.0-.07*i),(0,0,0)) for i in range(12)];tor(.1,.02,GOLD(),None,(.7,-.25,2.38));wheel(1.47,-.34,.01)
def mark():corrw();box((.9,.1,1.5),STEEL(),None,(0,-.05,1.5),b=.03);wheel();lbl('SHOW',2.05,.18,'#ff8a5a',1.6)
def liftw():
    B(GR());box((1.9,.1,2.8),STEEL(),None,(0,-.05,1.4),b=.02);[box((.88,.08,2.6),M('ldr','#6a5a2a','#3c3216',rough=.5,metal=.5,wear=.5,under='#8a5230',pat='plank',ps=(.2,3),gap=.01),None,(s*.455,-.1,1.35),b=.01) for s in(-1,1)];lbl('LIFT',3.1,.24,'#ffd070',2);wheel(1.47,-.26,.22)
def poster():corrw();box((1.0,.02,1.4),M('pst','#b89a60','#8a6c3a',rough=.9,stain=.9,stc='#2a1c10'),None,(0,-.05,1.9),b=0);sign('FINAL SHOW',.13,RED(),None,(0,-.07,2.35));sign('14 SEPTEMBER',.1,M('dk0','#050505'),None,(0,-.07,2.1));sign('9 PM',.3,M('dk0','#050505'),None,(0,-.07,1.75));sign('DO NOT BE LATE',.08,RED(),None,(0,-.07,1.4))
P=dict(p0=pav,p1=arc,p2=caro,p3=prize,p4=work,p5=corrw,p6=cabin,p7=horse,p8=stagec,p9=aqua,p10=table,p11=elec,p12=rack,p13=mark,p14=liftw,p15=poster)
def crates():B(GR());[box((.76,.4,.66),WD(),None,(-.8+.8*i,-.15,.34+.68*j),(0,0,rn.uniform(-4,4)),b=.02) for i in range(3) for j in range(5)];[sign(t,.1,M('dk0','#050505'),None,(x,-.37,z)) for t,x,z in(('RETURN',-.8,1.02),('403',0,1.7),('KEEP SHUT',.8,2.38))]
def corru():B(M('cor','#4a5a58','#2c3836',rough=.5,metal=.5,wear=.5,under='#8a4318',stain=.9));[cyl(.06,.06,3.5,M('cor'),None,(-1.2+.15*i,-.01,1.75)) for i in range(17)];box((7.2,.06,.3),M('haz','#c8a23e','#8a6a1e',rough=.6,wear=.5),None,(0,-.08,.5),b=0)
def conv():B(GR());box((7.2,.5,.5),STEEL(),None,(0,-.1,1.15),b=.02);[cyl(.09,.09,.5,M('rub','#121212'),None,(-1.1+.22*i,-.1,1.42),(90,0,0)) for i in range(11)];[box((.34,.3,.34),(WD(),RED(),JADE())[i],None,(-.75+.75*i,-.12,1.7),b=.03) for i in range(3)];pipes()
def boothw():
    B(M('bwl','#3a4642','#222b28',rough=.6,stain=.9,wear=.4,under='#6b5238'));box((1.9,.1,1.1),emit('wgl','#ffb860',1.5),None,(0,-.02,1.9),b=0);fr=STEEL();[box((.1,.2,1.2),fr,None,(s*.98,-.1,1.9),b=.01) for s in(-1,1)];[box((2.06,.2,.1),fr,None,(0,-.1,z),b=.01) for z in(1.32,2.48)];g=M('ppl','#0c0b0a',rough=1);ell((.16,.03,.2),g,None,(.25,-.1,2.1));ell((.36,.03,.3),g,None,(.25,-.1,1.55));ell((.18,.04,.05),g,None,(.25,-.1,2.26));box((.05,.2,1.1),fr,None,(-.3,-.1,1.9),b=0);lbl('GUARD',2.85,.26,'#ffb860',1.6)
def shutr():[box((7.2,.06,.15),M('shu','#5a6460','#363e3b',rough=.45,metal=.6,wear=.5,under='#8a4318',stain=.8),None,(0,-.03+.02*(i%2),.08+.16*i),(8,0,0),b=.01) for i in range(22)];box((7.2,.16,.16),RED(),None,(0,-.06,.12),b=.02)
def phonew():corru();box((.8,.16,1.2),M('dk0','#050505'),None,(0,-.08,1.6),b=.03);bk=M('bak','#0c0c0d','#050505',rough=.18,coat=1);tube([(-.24,-.3,1.3),(-.28,-.34,1.6),(-.24,-.3,1.9)],[.07,.045,.07],bk);cyl(.17,.17,.05,GOLD(),None,(.14,-.2,1.47),(90,0,0));cyl(.12,.12,.06,CREAM(),None,(.14,-.21,1.47),(90,0,0));lbl('PHONE',2.45,.2,'#7ad8e8',1.8)
def bellw():corru();ell((.5,.3,.42),GOLD(),None,(0,-.25,2.1));tor(.5,.05,GOLD(),None,(0,-.25,1.86));ell(.09,STEEL(),None,(0,-.3,1.72));tube([(0,-.3,1.7),(0,-.35,1.2)],.02,M('rope','#8a7448','#5a4a2c',rough=1));lbl('BELL',2.85,.24,'#ffd070',2)
def organw():corru();[cyl(.09,.09,1.0+.5*math.sin(i/8*3.14),GOLD(),None,(-.84+.21*i,-.16,2.0+.25*math.sin(i/8*3.14))) for i in range(9)];box((2.0,.5,.5),RED(),None,(0,-.2,1.1),b=.03);box((1.7,.3,.05),CREAM(),None,(0,-.5,1.3),b=0);[box((.05,.18,.06),M('dk0','#050505'),None,(-.75+.13*i,-.42,1.34),b=0) for i in range(12)];lbl('ORGAN',3.05,.22,'#ffd070',2)
def hornw():corru();[(cyl(.08,.42,.5,RED(),None,(s*.5,-.3,2.0),(90,0,0)),cyl(.3,.3,.02,M('dk0','#050505'),None,(s*.5,-.56,2.0),(90,0,0))) for s in(-1,1)];wheel(1.3,-.24,.2);lbl('HORN',2.85,.24,'#ffd070',2)
def alarmw():corru();box((.8,.16,1.0),RED(),None,(0,-.08,1.5),b=.03);box((.5,.1,.12),CREAM(),None,(0,-.2,1.4),b=.02);sign('PULL',.13,CREAM(),None,(0,-.17,1.75));ell((.16,.16,.2),emit('alr','#ff3020',5),None,(0,-.2,2.35));lbl('FIRE ALARM',2.9,.2,'#ff8070',2)
X=dict(x0=prize,x1=crates,x2=corru,x3=conv,x5=boothw,x6=shutr,x7=phonew,x8=bellw,x9=organw,x10=hornw,x11=alarmw)
def flat(n,f):
    if have(n):return
    reset(10,512,512);rn.seed(3);f();HL.light();HL.ortho(512,512,(0,0,0,2.4,2.4),(0,0,4),f'out/{n}.png',(0,0,0));print('DONE',n,flush=True)
def dirt():
    box((4,4,.1),M('soil','#3a2c1e','#1e160e',rough=.95,bump=1.2,bs=14,stain=.8),None,(0,0,-.05),b=0);q=random.Random(5);[tube([(x,y,.006),(x+.2*math.cos(a),y+.2*math.sin(a),.01)],.005,M('straw','#8a7038','#5c4820',rough=.9),res=1) for x,y,a in[(q.uniform(-1.2,1.2),q.uniform(-1.2,1.2),q.uniform(0,6.28)) for _ in range(150)]]
S=lambda m:box((4,4,.1),m,None,(0,0,-.05),b=0)
G=dict(g0=dirt,g1=lambda:S(M('tbr2','#4a3c34','#2c2420',rough=.35,coat=.4,pat='brick',ps=(.34,.17),gap=.014,stain=1,stc='#141a10',bump=1)),g2=lambda:S(BK()),g3=lambda:S(M('f1','#5a4632','#3d2f22',rough=.4,pat='plank',ps=(1.8,.16),gap=.006,coat=.2,stain=.6)),g4=lambda:S(M('f7','#5a5d59','#343734',rough=.4,pat='tile',ps=(.6,.6),gap=.01,stain=.8,coat=.2)),g5=lambda:(S(M('c2','#22252c','#15171c',rough=.9,pat='tile',ps=(.6,.6),gap=.012,stain=.8)),[cyl(.05,.05,4,STEEL(),None,(x,0,.05),(90,0,0)) for x in(-.7,.6)]),g6=lambda:S(M('cnc','#4c4e4a','#2e302d',rough=.6,stain=1,stc='#14160f',bump=.5,bs=10)),g7=lambda:(S(M('dkw2','#14171a','#0a0c0e',rough=.9)),[box((.16,4,.3),M('gri','#5a4a3c','#2c241c',rough=.6,metal=.6),None,(x,0,.1),b=.01) for x in(-.8,.4)]))
def prop(n,f,sc=2.6):cut(n,f,sc=sc)
def wellp():
    st=M('wst','#6a6a64','#3c3c38',rough=.85,pat='brick',ps=(.3,.16),gap=.012,stain=.9,stc='#1c2414',bump=1)
    for r in range(5):
        for i in range(16):a=R(22.5*i+(r%2)*11);box((.36,.24,.19),st,None,(.72*math.sin(a),.72*math.cos(a),.1+.2*r),(0,0,-22.5*i-(r%2)*11),b=.035)
    wd=WD();[box((.11,.11,2.3),wd,None,(s*.76,0,1.15),b=.015) for s in(-1,1)];cyl(.07,.07,1.5,wd,None,(0,0,1.75),(0,90,0));[box((1.75,.7,.05),wd,None,(0,s*.3,2.35),(s*-34,0,0),b=.01) for s in(-1,1)];tube([(0,-.05,1.7),(0,-.05,.9)],.015,M('rope','#8a7448','#5a4a2c',rough=1));cyl(.6,.6,.02,M('dkw','#020202',rough=1),None,(0,0,.9))
def handle():wd=WD();tube([(-.4,0,.3),(.1,0,.3),(.1,0,.75),(.45,0,.75)],.045,STEEL(),res=2);cyl(.06,.06,.3,RED(),None,(.45,0,.75),(0,90,0));ell((.5,.3,.03),emit('hl','#ffd070',.5),None,(0,0,.02))
def rope():m=M('rope','#b8985a','#7a6236',rough=1,bump=.8);[tor(.3-.02*(i%3),.045,m,None,(0,0,.08+.08*i),(rn.uniform(-4,4),rn.uniform(-4,4),0)) for i in range(7)];tube([(.28,0,.6),(.45,-.1,.5),(.5,-.15,.1)],.04,m);ell((.5,.3,.03),emit('hl','#ffd070',.5),None,(0,0,.02))
if __name__=='__main__':
    for k,(f,h) in F.items():tile(k,f,h,14,533)
    for k,f in {**P,**X}.items():tile(k,f)
    for k,f in G.items():flat(k,f)
    for i,k in enumerate(('rain','sail','wed','red')):prop(f'q{i}',lambda k=k:crow(0,0,k,rn.uniform(-8,8)),2.75)
    prop('q4',wellp,2.9);prop('q5',handle);prop('q6',rope)
    import nights4 as NN
    arms=dict(armR=(-4,-84,0),foreR=(-4,0,0),armL=(-4,84,0),foreL=(-4,0,0))
    cut('hu2',lambda:NN.n_hush(arms,yaw=0),sc=3.05)
    def yw(f,a,z=0):
        r=f();r.rotation_euler[2]+=R(a);r.location.z+=z;return r
    for i,a in enumerate((-10,10)):
        cut(f'j_nmorrow{i}',lambda a=a:yw(NN.n_morrow,a));cut(f'j_npearl{i}',lambda a=a:yw(NN.n_pearl,a*2),sc=3.1);cut(f'j_nbrass{i}',lambda a=a:yw(NN.n_brass,a),sc=3.1)
        L=dict(legL=(-24,0,0),legR=(20,0,0),armR=(-28,8,0),armL=(10,-8,0)) if i else dict(legL=(20,0,0),legR=(-24,0,0),armR=(10,8,0),armL=(-28,-8,0))
        cut(f'j_patch{i}',lambda L=L:ACT['patch']({**L,'eyek':50,'head':(0,8*(1 if i else -1),0)},(0,0,0),0));cut(f'j_pearl{i}',lambda a=a:ACT['pearl']({'eyek':50,'head':(0,a,0)},(0,0,0),24+a),sc=2.8)
    cut('j_nspindle0',lambda:NN.n_spindle());cut('j_nknell0',lambda:NN.n_knell(),sc=2.6);print('FIVEDONE',flush=True)
