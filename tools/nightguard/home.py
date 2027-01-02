from five import *
import ghoul as GH,nights4 as NN,cast,sys
OUT='/home/claude/sheet/home_'
def go(n,f,c,ex=.6,fov=72,w=960,h=600,s=24):
    if sys.argv[1:] and n not in sys.argv[1:]:return
    reset(s,w,h);rn.seed(3);cast.rnd.seed(7);f();cam(c[0],c[1],fov);shoot(OUT+n+'.png',ex);print('HOME',n,flush=True)
DK=lambda:M('dk0','#050505')
def shell(wall,floor,ceil,W=5,L=5.6,H=2.9):
    box((W,L,.1),floor,None,(0,L/2,-.05),b=0);box((W,L,.1),ceil,None,(0,L/2,H+.05),b=0);box((W+.2,.1,H),wall,None,(0,L+.05,H/2),b=0)
    for s in(-1,1):box((.1,L,H),wall,None,(s*(W/2+.05),L/2,H/2),b=0)
def tv(x,y,z,ro=0,on=1,old=1):
    e=E(None,(x,y,z),(0,0,ro));c=M('tvb','#3a2c20','#1e160f',rough=.4,coat=.3,pat='plank',ps=(.5,.1),gap=.003) if old else M('tvb','#0c0c0e',rough=.2)
    if old:
        box((.86,.5,.66),c,e,(0,.1,.33),b=.03);box((.62,.04,.5),DK(),e,(-.08,-.16,.34),b=.05);ell((.28,.03,.215),emit('tvs','#9fc4ff',3.2) if on else glass('tvg','#1a2024'),e,(-.08,-.175,.34));[cyl(.03,.03,.04,GOLD(),e,(.33,-.17,.48-.11*i),(90,0,0)) for i in range(2)];[tube([(0,.1,.66),(s*.3,.1,1.12)],.007,STEEL(),e) for s in(-1,1)]
    else:box((1.3,.05,.74),c,e,(0,0,.4),b=.01);box((1.24,.01,.68),emit('tvs','#9fc4ff',2.2) if on else glass('tvg','#1a2024'),e,(0,-.03,.4),b=0)
    lamp('AREA',(x-.5*math.sin(R(-ro)),y-.5,z+.35),(0,1.2,.8),'#8fb4ff',70 if on else 0,.5)
def sofa(c,x,y,ro=0,w=1.9):
    e=E(None,(x,y,0),(0,0,ro));box((w,.85,.3),c,e,(0,0,.28),b=.08);box((w,.24,.62),c,e,(0,.34,.62),b=.1);[box((.2,.85,.5),c,e,(s*(w/2),0,.42),b=.08) for s in(-1,1)];[box((w/2-.14,.6,.16),c,e,(s*w/4.2,-.06,.5),b=.06) for s in(-1,1)]
def frame(x,y,z,w,h,ax=0,c=None):
    r=(0,0,90 if ax else 0);box((w+.08,.03,h+.08),GOLD(),None,(x,y,z),r,b=.008);e=E(None,(x,y,z),r);box((w,.035,h),c or M('pho','#8a7a5a','#4a3e2a',rough=.5,stain=.6),e,(0,0,0),b=0);[ell((w*.17,.02,h*.13),M('phk','#1c1712'),e,(0,s*.012,h*.12)) or ell((w*.3,.02,h*.24),M('phk'),e,(0,s*.012,-h*.24)) for s in(-1,1)]
def moon(x,y,z,to,e=260):lamp('AREA',(x,y,z),to,'#7f9fe0',e,1.0)
def beirut():
    wl=wallm('hw1','#8a8468','#5e5a46');fl=M('terz','#9a7a5c','#4a5a54',rough=.25,coat=.5,pat='tile',ps=(.4,.4),gap=.006,stain=.5);shell(wl,fl,CREAM(),5,5.6,3.3)
    q=M('terd','#6a2a20','#3c1812',rough=.25,coat=.5);[ell((.1,.1,.004),q,None,(-2.2+.4*i,.2+.4*j,.002)) for i in range(12) for j in range(14)]
    # the three arches with coloured glass
    fr=M('wf','#4a6a5a','#2c4238',rough=.5,wear=.4,under='#8a7a5a')
    for k in(-1,0,1):
        x=k*.95;box((.78,.05,1.75),emit('ngt','#1c2c50',1.0),None,(x,5.58,1.5),b=0);cyl(.39,.39,.05,emit('ngt','#1c2c50',1.0),None,(x,5.58,2.37),(90,0,0));[box((.05,.1,1.8),fr,None,(x+s*.4,5.54,1.5),b=.005) for s in(-1,0,1)];[box((.8,.1,.04),fr,None,(x,5.54,z),b=.005) for z in(.62,1.2,1.8,2.37)];tor(.4,.035,fr,None,(x,5.54,2.37),(90,0,0))
        [ell((.1,.02,.1),emit('gl%d'%((i+k)%3),('#ff5a3a','#3ac08a','#ffc050')[(i+k)%3],1.1),None,(x+.25*math.cos(R(30+60*i)),5.55,2.4+.25*math.sin(R(30+60*i)))) for i in range(3)]
    sf=M('sfa','#6a3a2a','#3c2018',rough=.9,fab=1,stain=.5);sofa(sf,-1.55,3.3,70);cr=M('croc','#d8d0b8','#a8a088',rough=.95,fab=1);[tor(.06+.05*i,.012,cr,None,(-1.95,3.15,.97),(0,70,0)) for i in range(4)]
    rg=M('rug','#6a1e1e','#3a1010',rough=1,fab=1);box((2.3,2.6,.02),rg,None,(.1,2.9,.01),b=0);[box((2.1-.4*i,2.4-.4*i,.022+.002*i),M('rug%d'%i,('#a08050','#2a3a4a','#8a3a2a')[i],rough=1,fab=1),None,(.1,2.9,.012),b=0) for i in range(3)]
    wd=WDH();box((1.3,.5,.55),wd,None,(1.6,4.9,.28),b=.02);tv(1.55,4.85,.56,-16);box((.9,.6,.05),wd,None,(.1,2.7,.42),b=.01);[cyl(.025,.03,.4,wd,None,(.1+a*.38,2.7+b*.24,.2)) for a in(-1,1) for b in(-1,1)]
    br=GOLD();cyl(.07,.1,.14,br,None,(.0,2.65,.52));tube([(0.05,2.65,.56),(.2,2.6,.64)],.014,wd);[cyl(.035,.025,.05,CREAM(),None,(.25+.12*i,2.8,.47)) for i in range(2)]
    frame(2.44,3.3,1.9,.5,.65,1);frame(2.44,2.5,1.75,.36,.46,1);frame(-2.44,2.2,1.9,.6,.45,1);tube([(0,2.8,3.3),(0,2.8,2.5)],.012,br);[(tube([(0,2.8,2.5),(.22*math.cos(R(72*i)),2.8+.22*math.sin(R(72*i)),2.42),(.32*math.cos(R(72*i)),2.8+.32*math.sin(R(72*i)),2.52)],.012,br),ell((.03,.03,.05),emit('chn','#ffb860',2.5),None,(.32*math.cos(R(72*i)),2.8+.32*math.sin(R(72*i)),2.6))) for i in range(5)]
    lamp('POINT',(0,2.8,2.4),col='#ffb060',e=26,size=.3);moon(0,5.3,1.7,(0,1,.3),90);world((.03,.04,.06),.3)
def WDH():return M('hwd','#5a3a24','#321e12',rough=.4,coat=.3,pat='plank',ps=(1.2,.12),gap=.003,wear=.25,under='#9a7a50')
def nineties():
    wl=M('wp9','#8a7a50','#6a5c3a',rough=.9,pat='wv',ps=(3,.14),gap=.004,stain=.6);shell(wl,M('crp','#5a4a3a','#3a2f26',rough=1,fab=1,stain=.7),CREAM())
    box((5,.05,.95),WDH(),None,(0,5.57,.48),b=0);box((1.7,.06,1.2),emit('ngt','#1c2c50',.9),None,(-.9,5.56,1.65),b=0);[box((1.8,.1,.06),CREAM(),None,(-.9,5.52,z),b=.005) for z in(1.03,1.65,2.27)];[box((.06,.1,1.3),CREAM(),None,(-.9+s*.87,5.52,1.65),b=.005) for s in(-1,0,1)]
    cu=M('cur','#7a4a2a','#4a2c18',rough=.95,fab=1);[tube([(x,5.42+.04*math.sin(i*2),2.5),(x,5.42+.05*math.sin(i*2),.6)],.06,cu,res=2) for i,x in enumerate([-2.1+.1*k for k in range(5)]+[.0+.1*k for k in range(4)])]
    sofa(M('sfb','#5a5a2c','#383818',rough=.95,fab=1,stain=.5),-1.5,3.0,68);box((1.2,.5,.5),WDH(),None,(1.55,4.9,.25),b=.02);tv(1.5,4.85,.5,-18);box((.42,.2,.13),DK(),None,(1.95,4.8,1.22),b=.01);box((.9,.6,.05),WDH(),None,(.1,2.7,.42),b=.01);[cyl(.025,.03,.4,WDH(),None,(.1+a*.38,2.7+b*.24,.2)) for a in(-1,1) for b in(-1,1)]
    tl=M('bak','#7a1c18','#4a100e',rough=.25,coat=1);box((.24,.2,.09),tl,None,(.1,2.7,.49),b=.03);tube([(-.04,2.7,.58),(.1,2.7,.62),(.24,2.7,.58)],.028,tl);[frame(2.44,2.2+.7*i,1.7+.12*(i%2),.36,.46,1) for i in range(3)];cyl(.02,.02,1.5,GOLD(),None,(-2.1,4.6,.75));cyl(.2,.3,.34,emit('lsh','#ffb860',2.2),None,(-2.1,4.6,1.6));lamp('POINT',(-2.0,4.4,1.5),col='#ffae58',e=44,size=.2);moon(-.9,5.2,1.7,(0,1,.3),60);world((.03,.035,.05),.3)
def modern():
    shell(M('wm','#7c8084','#5e6266',rough=.9,stain=.2),M('fm','#8a6a4a','#5f4730',rough=.3,coat=.4,pat='plank',ps=(1.6,.18),gap=.004),CREAM(),5,5.6,2.7)
    box((4.2,.04,2.3),emit('ngt2','#141e34',.8),None,(0,5.58,1.35),b=0);q=random.Random(4);[box((.05,.02,.04),emit('cty%d'%(i%3),('#ffc870','#ffe0b0','#8fc0ff')[i%3],6),None,(q.uniform(-2,2),5.55,q.uniform(.4,1.3)),b=0) for i in range(70)];[box((.04,.08,2.3),DK(),None,(x,5.54,1.35),b=0) for x in(-2.1,-.7,.7,2.1)]
    sofa(M('sfc','#4a4e54','#33363a',rough=.95,fab=1),-1.5,3.0,72,2.1);box((1.7,.4,.35),M('wht','#b8b8b4','#98988f',rough=.3),None,(1.6,4.6,.18),b=.01);tv(1.55,4.6,.4,-20,1,0);box((1.0,.55,.04),glass('gt','#a8c0c0'),None,(.1,2.7,.38),b=0);[cyl(.015,.015,.37,STEEL(),None,(.1+a*.42,2.7+b*.22,.18)) for a in(-1,1) for b in(-1,1)];cyl(.16,.12,.3,M('pot','#c8c4ba',rough=.6),None,(-2.1,5.0,.15));[tube([(-2.1,5.0,.3),(-2.1+.3*math.cos(i*2.4),5.0-.2*abs(math.sin(i*2.4)),.9),(-2.1+.5*math.cos(i*2.4),5.0-.35*abs(math.sin(i*2.4)),1.2+.1*(i%3))],[.012,.03,.01],M('lf','#2a4a2a','#18301a',rough=.5)) for i in range(9)]
    frame(2.44,2.8,1.6,.8,1.1,1);tube([(-2.2,4.4,0),(-2.2,4.4,1.7),(-1.7,4.0,2.1)],.014,DK());ell((.14,.14,.09),emit('lmm','#ffcf90',3),None,(-1.68,3.98,2.04));lamp('POINT',(-1.68,3.9,1.9),col='#ffc080',e=34,size=.1);moon(0,5.2,1.5,(0,1,.3),90);world((.03,.04,.06),.3)
# ---------- who lives there
def static_():
    """Mrs. Static: half out of the screen, hair and arms, the face is a screen that lost its picture"""
    nineties()
    sk=M('stk','#a8b4c4','#5a6676',rough=.3,coat=.5,crack=.4,stain=.5,bump=.6,bs=50);dr=M('stdr','#1c2230','#0e1118',rough=.9,fab=1)
    e=E(None,(.95,3.55,0),(0,0,8));tube([(.5,1.3,.84),(.3,.75,.95),(.1,.3,1.05),(0,0,1.22)],[.19,.23,.24,.17],dr,e);ell((.25,.15,.13),dr,e,(0,.0,1.3))
    H=E(e,(0,-.1,1.62),(10,14,0));ell((.16,.17,.215),sk,H,(0,0,0));ell((.125,.045,.16),emit('sface','#b8d4ff',1.6),H,(0,-.14,0));q=random.Random(2)
    [box((q.uniform(.02,.11),.008,.007),DK(),H,(q.uniform(-.055,.055),-.187+.02*abs(z)*6,z),b=0) for z in[-.12+.014*i for i in range(18)]]
    [ell((.032,.02,.04),DK(),H,(s*.055,-.185,.035)) for s in(-1,1)];ell((.04,.02,.055),DK(),H,(0,-.18,-.08))
    hr=M('sthr','#0a0b0e','#040405',rough=.35,coat=.4)
    for i in range(54):
        a=R(-200+220*i/53);r=.17;x,y=r*math.cos(a),r*.9*math.sin(a)+.05
        if y<-.10 and abs(x)<.1:continue
        tube([(x*.5,y*.5,.2),(x*1.05,y*1.05,.05),(x*1.2+q.uniform(-.03,.03),y*1.1,-.3),(x*1.3+q.uniform(-.08,.08),y*1.0,-.62+q.uniform(-.15,.1))],[.014,.015,.011,.003],hr,H,res=3)
    for s,pp in((-1,[(-.24,0,1.28),(-.5,-.3,1.05),(-.46,-.85,1.2)]),(1,[(.24,0,1.28),(.52,-.1,.95),(.42,-.55,.8)])):
        tube(pp,[.06,.042,.03],sk,e);hx_,hy,hz=pp[-1];[tube([(hx_,hy,hz),(hx_+.03*(k-2),hy-.12,hz+.035),(hx_+.045*(k-2),hy-.24,hz-.02)],[.02,.014,.005],sk,e,res=4) for k in range(5)]
    lamp('SPOT',(.2,.4,1.9),(.95,3.5,1.35),'#bcd4ff',110,.1,40,.8)
def hall(H=2.8):
    wl=M('wp9','#8a7a50','#6a5c3a',rough=.9,pat='wv',ps=(3,.14),gap=.004,stain=.6);shell(wl,M('fm2','#6a4a30','#3f2b1b',rough=.35,coat=.3,pat='plank',ps=(1.6,.14),gap=.004),CREAM(),1.9,6,H);[box((.05,6,.95),WDH(),None,(s*.93,3,.47),b=0) for s in(-1,1)]
def coat():
    hall();box((.05,2.6,.12),WDH(),None,(.9,3.2,1.85),b=.01);F=[('#4a3a28','#2a2016'),('#26324a','#141c2c'),('#5a2420','#30120f')]
    for i,y in enumerate((2.25,2.85,4.1)):
        c=M('ct%d'%i,*F[i],rough=.9,fab=1,stain=.4);e=E(None,(.78,y,0),(0,0,90));tube([(0,0,1.88),(0,0,1.78)],.01,GOLD(),e);ell((.2,.1,.09),c,e,(0,0,1.68));[tube([(.05*k,-.02+.03*math.sin(k*2),1.7),(.065*k,-.03+.04*math.sin(k*2),1.2),(.08*k,-.02+.05*math.sin(k*2+.5),.72)],.05,c,e,res=3) for k in range(-3,4)];[tube([(s*.2,0,1.66),(s*.27,-.02,1.3),(s*.25,-.04,.98)],.05,c,e) for s in(-1,1)]
    # the fourth one
    c=M('ctx','#15130f','#080706',rough=.85,fab=1,sheen=.4,stain=.6);e=E(None,(.5,3.42,0),(0,0,-16));sk=GH.skinm('cosk','#a39a8c','#57504a',.3)
    ell((.3,.17,.15),c,e,(0,0,1.9));[tube([(.07*k,-.03+.05*math.sin(k*2),1.92),(.085*k,-.06+.06*math.sin(k*2),1.2),(.11*k,-.05+.08*math.sin(k*2+.5),.28+.08*math.sin(k*3))],.065,c,e,res=3) for k in range(-4,5)];[tube([(s*.06,-.12,2.02),(s*.13,-.15,1.8),(s*.2,-.12,1.6)],[.05,.06,.03],c,e) for s in(-1,1)]
    H=E(e,(0,-.14,2.08),(14,8,0));H.scale=(1.1,1.1,1.1);GH.ghoul(H,.3,.09,'pin',hair=0,skin=sk,seed=8)
    hat=M('hat9','#12100d','#070605',rough=.9,fab=1);cyl(.3,.3,.018,hat,H,(0,.02,.17),(-8,0,0));cyl(.17,.15,.17,hat,H,(0,.04,.25),(-8,0,0),b=.03)
    for s in(-1,1):
        tube([(s*.3,0,1.86),(s*.4,-.06,1.35),(s*.36,-.16,.85)],[.08,.07,.075],c,e);[tube([(s*.36,-.17,.84),(s*.36+.03*(k-2),-.21,.66),(s*.36+.035*(k-2),-.2,.44)],[.02,.016,.005],sk,e,res=4) for k in range(5)]
    torch((-.35,-.4,1.5),(.35,3.4,1.6),420,46);lamp('POINT',(0,5.6,2.3),col='#4a6ab0',e=18,size=.2);world((.02,.025,.035),.25)
def lodger():
    shell(M('wp9b','#5a6472','#3c444e',rough=.9,pat='wv',ps=(3,.14),gap=.004,stain=.5),M('fm2','#6a4a30','#3f2b1b',rough=.35,coat=.3,pat='plank',ps=(1.6,.14),gap=.004),CREAM(),4.4,4.6)
    wd=WDH();e=E(None,(.1,2.9,0));box((1.9,2.1,.16),wd,e,(0,0,.56),b=.02);box((1.84,2.0,.24),CREAM(),e,(0,0,.74),b=.06);box((2.0,.08,1.25),wd,e,(0,1.06,.62),b=.03);[box((.1,.1,.6),wd,e,(a*.9,b*1.0,.28),b=.01) for a in(-1,1) for b in(-1,1)];bl=M('blk9','#5a2a30','#341619',rough=1,fab=1,stain=.3);box((1.96,1.5,.12),bl,e,(0,-.32,.87),b=.05);[tube([(-1+.1*i,-1.08,.88),(-1+.1*i,-1.13+.02*math.sin(i*2),.7),(-1+.1*i,-1.12+.03*math.sin(i*2),.52+.07*math.sin(i*1.1))],.055,bl,e,res=3) for i in range(21)];[ell((.36,.2,.11),CREAM(),e,(s*.44,.78,.94)) for s in(-1,1)]
    sk=GH.skinm('losk','#a8a096','#5e564e',.3);H=E(None,(-.2,1.82,.235),(8,34,0));H.scale=(1.0,1.0,1.0);GH.ghoul(H,.22,.1,'ring',hair=1,skin=sk,seed=5)
    for pp in([(-.35,2.9,.2),(-.62,2.0,.25),(-.95,1.5,.36),(-.72,.95,.08)],[(.2,2.9,.2),(.4,2.0,.22),(.85,1.5,.40),(.5,.72,.07)]):
        tube(pp,[.06,.05,.042,.03],sk);x,y,z=pp[3];ell((.06,.07,.03),sk,None,(x,y-.04,z));[tube([(x+.02*(k-2),y-.07,z+.01),(x+.05*(k-2),y-.2,z+.07),(x+.065*(k-2),y-.36,.015)],[.018,.014,.004],sk,res=4) for k in range(5)]
    box((.5,.45,.55),wd,None,(1.5,3.7,.28),b=.02);cyl(.05,.07,.2,GOLD(),None,(1.5,3.7,.65));cyl(.1,.17,.2,emit('lsh2','#ffb860',1.0),None,(1.5,3.7,.86));lamp('POINT',(1.4,3.5,.95),col='#ffae58',e=10,size=.1);torch((.3,-.5,1.0),(0,1.9,.3),300,50);moon(-2,3,2,(0,1.5,.3),40);world((.02,.025,.035),.3)
def peep():
    """through the glass in the door: the landing, and a man who is much too close"""
    shell(M('lnd','#7a8a7a','#4e5a4e',rough=.8,stain=.8),M('trz2','#7a7468','#4a463e',rough=.3,coat=.3,pat='tile',ps=(.3,.3),gap=.008),CREAM(),2.6,5);[box((2.4,.3,.16),M('trz2'),None,(0,4.9-.0*i,.08+.17*i),b=.01) for i in range(3)];tube([(-1.1,1.5,.95),(-1.1,4.8,.95)],.03,WDH())
    sh=M('nsh','#a8a48e','#706c5a',rough=.9,fab=1,stain=.6);pj=M('npj','#5a6a8a','#37425a',rough=.95,fab=1);sk=GH.skinm('nesk','#c0a890','#80685a',.35);ell((.34,.2,.2),pj,None,(.03,1.3,1.36));tube([(.03,1.3,1.4),(.03,1.32,1.0),(.03,1.33,.5)],[.3,.32,.3],pj);[box((.02,.02,.5),sh,None,(.03+.09*k,1.03+.02*abs(k),1.2),b=0) for k in(-2,-1,0,1,2)]
    H=E(None,(.03,1.0,1.70),(6,-20,0));H.scale=(1.25,1.15,1.15);GH.ghoul(H,.07,.15,'pin',hair=1,skin=sk,seed=12,smile=1)
    lamp('SPOT',(.7,.1,2.5),(0,1.1,1.65),'#ffe0a8',60,.08,60,.8);lamp('POINT',(0,3.6,2.6),col='#a8c890',e=40,size=.2);world((.03,.035,.03),.4)
def silence():
    """every light and every sound is off. He stands in the kitchen door"""
    hall(3.0);box((.06,.3,2.3),WDH(),None,(-.58,5.0,1.15),b=.01);box((.06,.3,2.3),WDH(),None,(.95,5.0,1.15),b=.01);NN.n_hush(loc=(.12,4.1,0),yaw=3);[frame(-.9,1.2+.75*i,1.6+.1*(i%2),.34,.44,1) for i in range(3)];torch((.15,-.5,1.45),(.1,4,1.5),620,46);lamp('AREA',(0,5.8,1.6),(0,2,1),'#5f86d8',90,1.2);world((.02,.025,.035),.25)
if __name__=='__main__':go('a_beirut',beirut,((-.1,.25,1.55),(.1,4,1.15)),.9,76)
if __name__=='__main__':go('b_nineties',nineties,((-.1,.25,1.55),(.1,4,1.15)),.9,76)
if __name__=='__main__':go('c_modern',modern,((-.1,.25,1.55),(.1,4,1.15)),.9,76)
if __name__=='__main__':go('1_static',static_,((.25,.9,1.5),(.8,3.6,1.25)),.7,64)
if __name__=='__main__':go('2_coat',coat,((-.45,.5,1.55),(.35,3.4,1.45)),.6,60)
if __name__=='__main__':go('3_lodger',lodger,((.25,-.5,.75),(0,1.9,.38)),.6,62)
if __name__=='__main__':go('4_neighbour',peep,((.0,.0,1.62),(.02,1.1,1.62)),.5,80)
if __name__=='__main__':go('5_hush',silence,((.1,-.3,1.5),(.1,4,1.45)),.6,64)
