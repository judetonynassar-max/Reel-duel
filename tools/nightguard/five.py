from circus import *
import rooms as RR,nights4 as NN,sys
OUT='/home/claude/sheet/five_'
def go(n,f,c,ex=.6,fov=72,w=960,h=600):
    if sys.argv[1:] and n not in sys.argv[1:]:return
    reset(20,w,h);rn.seed(3);cast.rnd.seed(7);f();cam(c[0],c[1],fov);shoot(OUT+n+'.png',ex);print('FIVE',n,flush=True)
def hay(x0,x1,y0,y1,step,clear,hmin=1.5,hmax=2.1,seed=1):
    """one big mesh of bent blades with heavy ears"""
    q=random.Random(seed);V=[];F=[];x=x0
    while x<x1:
        y=y0
        while y<y1:
            a,b=x+q.uniform(-.5,.5)*step,y+q.uniform(-.5,.5)*step
            if not clear(a,b):
                for _ in range(3):
                    p,r=a+q.uniform(-.06,.06),b+q.uniform(-.06,.06);H=q.uniform(hmin,hmax);t=q.uniform(0,6.28);l=q.uniform(.08,.34);dx,dy=math.cos(t),math.sin(t);px,py=-dy,dx;w=.011;i=len(V)
                    for k,u in enumerate((0,.35,.7,.88,1)):
                        o=l*u*u;ww=w*(1,.9,.7,2.6,.4)[k];z=H*u*(1-.06*u);V+=[(p+dx*o+px*ww,r+dy*o+py*ww,z),(p+dx*o-px*ww,r+dy*o-py*ww,z)]
                    F+=[(i+2*k,i+2*k+1,i+2*k+3,i+2*k+2) for k in range(4)]
            y+=step
        x+=step
    me=bpy.data.meshes.new('hay');me.from_pydata(V,[],F);me.materials.append(M('hay','#a88a4a','#6a5426',rough=.85,stain=.5,stc='#3a2c14'));link(bpy.data.objects.new('hay',me),None,(0,0,0))
def soil():box((60,60,.1),M('soil','#3a2c1e','#1e160e',rough=.95,bump=1.2,bs=14,stain=.8),None,(0,12,-.05),b=0);q=random.Random(5);[tube([(x,y,.008),(x+.25*math.cos(a),y+.25*math.sin(a),.014)],.005,M('straw','#8a7038','#5c4820',rough=.9),res=1) for x,y,a in[(q.uniform(-1,1),q.uniform(-1,9),q.uniform(0,6.28)) for _ in range(220)]]
def night(moon=5):
    world((.018,.03,.06),.9);s=bpy.data.lights.new('m','SUN');s.energy=moon*.5;s.color=(.55,.7,1);s.angle=.02;o=link(bpy.data.objects.new('m',s),None,(0,0,20),(52,0,155));m=emit('moon','#dfe8ff',3);ell(1.5,m,None,(-14,52,24))
def crow(x,y,kind,face=0):
    wd=M('bnch','#5a4028','#33230f',rough=.7,pat='plank',ps=(3,.2),gap=.01,stain=.9,wear=.4,under='#8a6a44');e=E(None,(x,y,0),(0,0,face));box((.09,.09,2.5),wd,e,(0,.12,1.25),b=.01);box((1.9,.08,.08),wd,e,(0,.12,1.62),(0,rn.uniform(-5,5),0),b=.01)
    c={'rain':('#8a6c1c','#4a380e'),'sail':('#26324a','#141c2c'),'wed':('#a8a294','#6c675c'),'red':('#5a1c1c','#2e0e0e')}[kind];cl=M('cw'+kind,*c,rough=.9,fab=1,stain=1,stc='#1a120c',wear=.3,under='#3a3020')
    ell((.27,.16,.2),cl,e,(0,0,1.55));[tube([(.06*k,-.02+.05*math.sin(k*2),1.6),(.075*k,-.03+.07*math.sin(k*2),1.1),(.095*k,-.03+.09*math.sin(k*2+.5),.55+.12*math.sin(k*3.1))],.06,cl,e,res=4) for k in range(-3,4)]
    for s in(-1,1):tube([(s*.2,0,1.66),(s*.55,.04,1.63),(s*.9,.02,1.56+.05*s)],[.1,.085,.1],cl,e);[tube([(s*.92,.02,1.55),(s*(.98+.03*k),-.02,1.42-.02*k)],.008,M('straw','#8a7038'),e,res=2) for k in range(5)]
    sk=M('sack','#a08a62','#6c5a3a',rough=.95,fab=1,stain=.9,stc='#2a1c10');ell((.16,.16,.2),sk,e,(0,-.02,1.93),(8,0,rn.uniform(-14,14)));[ell((.035,.03,.04),M('dk0','#050505'),e,(k*.062,-.155,1.97)) for k in(-1,1)];tube([(-.08,-.15,1.86),(0,-.175,1.83),(.08,-.15,1.86)],.009,M('dk0','#050505'),e);[tube([(k*.03,-.165,1.875),(k*.03,-.165,1.815)],.005,M('dk0','#050505'),e) for k in(-2,-1,0,1,2)]
    if kind=='sail':cyl(.19,.19,.07,M('cwsail'),e,(0,-.02,2.1));cyl(.2,.2,.015,M('dk0','#050505'),e,(0,-.06,2.07))
    if kind=='wed':
        for k in range(9):tube([(.17*math.sin(k*.5-2),.17*math.cos(k*.5-2)*-.6,2.1),(.24*math.sin(k*.5-2),.1,1.7),(.3*math.sin(k*.5-2),.16,1.2)],.02,M('cwwed'),e,res=2)
def torch(p,to,e=900,cone=46):lamp('SPOT',p,to,'#fff0d0',e,.05,cone,.7)
def field():
    soil();hay(-9,9,.2,20,.17,lambda x,y:abs(x-.25*math.sin(y*.5))<.75 and y<16 or any(math.hypot(x-a,y-b)<.55 for a,b in((-1.5,4.2),(1.55,6.0),(-1.5,8.3),(.1,9.8),(2.3,9.5))),1.35,1.9)
    crow(-1.45,4.1,'rain',24);crow(1.5,5.9,'sail',-20);crow(-1.45,8.2,'wed',14);NN.n_hush(loc=(.15,9.9,0),yaw=2);crow(2.3,9.4,'red',-16);night(7);torch((.3,-.6,1.5),(0,6,1.3),1300,44)
def well():
    soil();hay(-9,9,1,20,.17,lambda x,y:math.hypot(x,y-4.2)<2.3 or abs(x)<.9 and y<4,1.35,1.95)
    st=M('wst','#6a6a64','#3c3c38',rough=.85,pat='brick',ps=(.3,.16),gap=.012,stain=.9,stc='#1c2414',bump=1)
    for r in range(5):
        for i in range(16):a=R(22.5*i+(r%2)*11);box((.4,.26,.19),st,None,(1.0*math.sin(a),4.2+1.0*math.cos(a),.1+.2*r),(0,0,-22.5*i-(r%2)*11),b=.035)
    wd=M('bnch','#5a4028','#33230f',rough=.7,pat='plank',ps=(3,.2),gap=.01,stain=.9);[box((.13,.13,2.5),wd,None,(s*1.05,4.2,1.25),b=.015) for s in(-1,1)];cyl(.09,.09,2.1,wd,None,(0,4.2,1.95),(0,90,0));[box((2.7,1.0,.05),wd,None,(0,4.2+s*.42,2.72),(s*-34,0,0),b=.01) for s in(-1,1)];tube([(0,4.1,1.9),(0,4.1,.9),(0,4.1,.2)],.015,M('rope','#8a7448','#5a4a2c',rough=1));tor(.1,.02,M('rope'),None,(0,4.2,1.95),(0,90,0))
    cyl(.9,.9,.02,M('dkw','#020202',rough=1),None,(0,4.2,.35))
    sk=M('kfing','#8a5a3a','#5a3420',rough=.4,coat=.4,crack=.6);[tube([(-.5+.09*i,3.5,.75),(-.5+.09*i,3.28,1.03+.02*(i%2)),(-.5+.085*i,3.1,1.0),(-.5+.08*i,3.07,.84)],[.034,.03,.027,.01],M('ghsk','#b9b2a6','#6f685c',rough=.34,coat=.35,crack=.35),res=4) for i in range(5)];[tube([(.3+.09*i,3.5,.75),(.3+.09*i,3.28,1.03+.02*(i%2)),(.3+.085*i,3.1,1.0),(.3+.08*i,3.07,.84)],[.034,.03,.027,.01],M('ghsk'),res=4) for i in range(5)]
    crow(-3.0,5.4,'wed',20);crow(3.1,6.0,'rain',-20);night(8);torch((.2,-.9,1.5),(0,4,.9),1100,46)
def tunnel():
    br=M('tbr','#5a4a40','#352a24',rough=.7,pat='brick',ps=(.34,.13),gap=.014,stain=1,stc='#141a10',bump=1,salt=.3);n=26
    V=[];F=[]
    for j in range(60):
        for i in range(n+1):a=R(-35+250*i/n);V.append((1.35*math.cos(a),j*.35-1,1.15+1.3*math.sin(a)))
    for j in range(59):F+=[(j*(n+1)+i,j*(n+1)+i+1,(j+1)*(n+1)+i+1,(j+1)*(n+1)+i) for i in range(n)]
    me=bpy.data.meshes.new('tu');me.from_pydata(V,[],F);me.materials.append(br);link(bpy.data.objects.new('tu',me),None,(0,0,0))
    box((3,24,.1),M('wat','#0a1612','#050c0a',rough=.06,coat=1,bump=.15,bs=5),None,(0,9,.22),b=0);[tor(1.37,.07,M('bnch','#5a4028','#33230f',rough=.7),None,(0,y,1.15),(90,0,0)) for y in(2.2,5.4,8.6,11.8)]
    q=random.Random(4);[tube([(x,y,2.4),(x+.05,y,2.1),(x+.02,y+.03,1.7+q.uniform(-.2,.2))],[.012,.01,.003],M('root','#3a2c1e','#1e160e',rough=.95),res=3) for x,y in[(q.uniform(-.8,.8),q.uniform(1,12)) for _ in range(60)]]
    w=NN.n_pearl();w.location=(0,6.2,.1);torch((.1,-.4,1.5),(0,5,1.2),1000,50);lamp('POINT',(0,14,1.6),col='#c04030',e=60,size=.3);world((.01,.015,.02),.3)
def suits():
    wd=M('bnch','#5a4028','#33230f',rough=.6,pat='plank',ps=(.3,3),gap=.01,stain=.9);box((9,.1,4),wd,None,(0,1.2,2),b=0);box((9,5,.1),M('hfl','#4a3a2a','#2c2118',rough=.5,pat='plank',ps=(3,.2),gap=.012,stain=1),None,(0,0,-.05),b=0)
    for x,k,y in((-1.75,'brass',0),(0,'patch',-.1),(1.75,'pearl',0)):
        ACT[k](dict(eyek=0,head=(14,0,0),armR=(4,0,0),armL=(4,0,0)),(x,y,.02),0);lamp('SPOT',(x,-1.6,3.9),(x,0,1.1),'#ffdca0',420,.1,34,.6)
    world((.03,.04,.06),.4);lamp('AREA',(0,-4,2),(0,0,1.2),'#6f8fc0',60,2)
if __name__=='__main__':go('field',field,((.1,-.6,1.5),(0,6,1.45)))
if __name__=='__main__':go('well',well,((.1,-.9,1.62),(0,4.2,1.05)))
if __name__=='__main__':go('tunnel',tunnel,((.1,-.4,1.5),(0,5,1.25)))
if __name__=='__main__':go('suits',suits,((0,-4.6,1.5),(0,0,1.15)),.6,52)
def arcade():
    R0=RR.r2();x,y,_=(0,0,0);ACT['patch'](dict(eyek=40,head=(0,20,0)),(1.0,1.6,0),10);ACT['brass'](dict(eyek=40,torso=(8,0,0)),(-1.5,3.0,0),-10);torch((0,-3.6,1.5),(0,2,1.2),700,60);world((.05,.07,.09),.35)
def gate():
    RR.r7();fr=STEEL();box((.1,.3,1.5),fr,None,(1.05,6.4,1.9),b=.01);g=M('ppl','#0c0b0a',rough=1)
    box((3.4,.3,3.2),M('bwl','#3a4642','#222b28',rough=.6,stain=.9,wear=.4,under='#6b5238'),None,(0,5.4,1.3),b=0);box((1.7,.34,.95),emit('wgl','#ffb860',1.4),None,(0,5.38,1.72),b=0)
    [box((.08,.4,1.1),fr,None,(s*.88,5.25,1.72),b=.01) for s in(-1,1)];[box((1.84,.4,.08),fr,None,(0,5.25,z),b=.01) for z in(1.2,2.24)];box((.05,.38,1.0),fr,None,(0,5.25,1.72),b=.005)
    ell((.15,.05,.19),g,None,(.3,5.12,1.9));ell((.33,.06,.3),g,None,(.3,5.12,1.42));ell((.17,.08,.05),g,None,(.3,5.1,2.05));torch((0,-2.8,1.5),(0,5,1.4),420,50);world((.04,.06,.08),.3)
    sign('GUARD',.2,CREAM(),None,(0,5.22,2.42),(90,0,0),ex=.01)
if __name__=='__main__':go('arcade',arcade,((0,-3.4,1.65),(0,2,1.3)),.7)
if __name__=='__main__':go('gate',gate,((-.1,-1.2,1.7),(0,5,1.55)),.7,60)
