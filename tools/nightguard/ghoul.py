from family import *
def skinm(name='ghsk',a='#b9b2a6',b='#6f685c',wet=.34):return M(name,a,b,rough=wet,coat=.35,crack=.35,crs=16,stain=.9,stc='#241d18',bump=1.1,bs=58,grime=1,salt=0)
def ghoul(Hd,jaw=.34,wide=.085,eyes='ring',hair=0,teeth=1,tongue=0,skin=None,seed=3,lean=0,smile=0,nose=1):
    """a face that has opened further than a face can. jaw: how far down the chin hangs; wide: half width of the mouth"""
    sk=skin or skinm();vd=emit('hole0','#000000',0);q=random.Random(seed);iv=M('gtooth','#b8a888','#6a5a3c',rough=.25,coat=.5,stain=.9,stc='#2a160c',grime=.9);gm=M('gum','#3a0f0f','#1c0707',rough=.18,coat=.8,bump=.5);raw=M('raw','#3a0d0a','#140403',rough=.12,coat=1,bump=1,bs=34)
    blob([((0,.05,.16),(.118,.145,.14)),((0,-.04,.17),(.1,.075,.085)),((-.07,-.055,.035),(.04,.05,.05),(0,20,0)),((.07,-.055,.035),(.04,.05,.05),(0,-20,0)),((-.05,-.085,.142),(.045,.022,.014),(0,-10,0)),((.05,-.085,.142),(.045,.022,.014),(0,10,0)),((0,-.1,.07),(.017,.032,.06)),((0,-.125,.035),(.021,.02,.016)),((0,-.088,-.005),(.055,.03,.028))]+([((-.088,.01,.02),(.02,.05,.07)),((.088,.01,.02),(.02,.05,.07))]),sk,Hd,vox=.0055,sm=5,nz=.007,nsc=17,dents=[((-.05,-.1,.095),.052,(0,.06,0)),((.05,-.1,.095),.052,(0,.06,0)),((-.075,-.08,-.0),.04,(.014,.03,0)),((.075,-.08,-.0),.04,(-.014,.03,0)),((-.11,-.02,.15),.06,(.016,0,0)),((.11,-.02,.15),.06,(-.016,0,0))])
    for s in(-1,1):
        ell((.034,.03,.036),vd,Hd,(s*.05,-.068,.095));
        if eyes=='ring':tor(.0105,.0013,emit('ringe','#c9d0cc',.55),Hd,(s*.05,-.0985,.094),(90,0,0),arc=250)
        elif eyes=='white':ell((.021,.012,.017),M('blind','#c8c8c0','#8a8a84',rough=.1,coat=1,grime=.3,bump=.05),Hd,(s*.05,-.088,.095));ell((.0085,.006,.0085),vd,Hd,(s*.05+.003,-.0975,.097));ell((.03,.014,.02),vd,Hd,(s*.05,-.088,.122))
        elif eyes=='pin':ell(.0035,emit('ghp','#ffffff',50),Hd,(s*.05,-.099,.095),seg=8)
        if nose:ell((.0085,.01,.007),vd,Hd,(s*.0125,-.139,.0285))
    cz=-.03-jaw;U=[]
    # the lower jaw, a horseshoe of skin with the row of teeth still in it
    for i in range(13):a=R(-92+184*i/12);w=wide*(.72+.0*i);U.append((w*math.sin(a),-.02-.082*math.cos(a),cz+.035*(1-math.cos(a))))
    blob([(u,(.0165,.017,.02)) for u in U]+[((0,-.1,cz-.012),(.034,.02,.02))],sk,Hd,vox=.0055,sm=4,nz=.005,nsc=22)
    # cheeks pulled to ribbons, and the inside of the mouth, which is simply not there
    for s in(-1,1):
        for k in range(6):
            y=-.072+.022*k;x0=.078+.004*k;m=.5+.05*q.random();pts=[(s*x0,y,-.005+.01*k),(s*(wide+.006+.008*q.random()),y+.004,-.03-jaw*.3),(s*(wide*.97+.008*q.random()),y+.004,-.03-jaw*m),(s*wide*.84,y-.006,-.03-jaw*.8),(s*wide*.72,y-.008,cz+.02)];r=(.015,.0095,.0075,.01,.0145) if k<2 else (.011,.006,.0045,.006,.01);tube(pts,r,sk if k!=1 else raw,Hd)
        for k in range(5):y=-.06+.03*q.random();z=-.05-jaw*q.random()*.6;tube([(s*wide,y,z),(s*wide*.93,y-.01,z-.05-.05*q.random()),(s*wide*.98,y,z-.12-.06*q.random())],[.004,.0022,.0012],raw,Hd,res=2)
    blob([((0,.035,-.03-jaw*t/8),(wide*(1.02-.2*t/8),.045,jaw/8+.02)) for t in range(9)],vd,Hd,vox=.01);ell((.07,.05,.03),vd,Hd,(0,-.03,-.025))
    for k in range(7):x=q.uniform(-.4,.4)*wide;tube([(x,-.012,-.06),(x*.8+.004,-.016,-.06-jaw*.35),(x*.7,-.012,-.06-jaw*.7)],[.0022,.0012,.0016],gm,Hd,res=2)
    if teeth:
        n=11
        for i in range(n):
            u=(i-(n-1)/2)/((n-1)/2);x=.05*u;l=q.uniform(.02,.036);e=E(Hd,(x,-.104+.03*u*u,-.027),(q.uniform(-8,8),q.uniform(-10,10)-u*8,u*38));blob([((0,0,-l*.25),(.0047,.0035,l*.45)),((0,0,-l*.7),(.0036,.0028,l*.38))],iv,e,vox=.0017,sm=2)
            x=.044*u;l=q.uniform(.016,.034);e=E(Hd,(x,-.097+.032*u*u,cz+.016),(q.uniform(-10,10),q.uniform(-12,12)+u*8,u*38));blob([((0,0,l*.25),(.0045,.0035,l*.45)),((0,0,l*.7),(.0032,.0026,l*.4))],iv,e,vox=.0017,sm=2)
    if tongue:blob([((0,-.03,cz+.045),(.032,.045,.02)),((0,-.068,cz+.05),(.026,.03,.016)),((0,.0,cz+.075),(.03,.03,.03))],M('tong','#5a4a48','#2c1c1c',rough=.12,coat=1,bump=1,bs=70),Hd,vox=.006,nz=.004,nsc=30,dents=[((0,-.07,cz+.066),.02,(0,0,-.008))])
    w=M('drool','#c8c8c0',rough=.03,coat=1,bump=0)
    for k in range(5):x=q.uniform(-.04,.04);tube([(x,-.1,-.05),(x*.9,-.098,-.05-jaw*.5),(x*.8,-.095,cz+.03)],[.0011,.0004,.0011],w,Hd,res=2)
    if hair:
        hr=M('ghair','#0b0a0a','#050404',rough=.28,coat=.5,bump=.1)
        for i in range(hair):
            a=q.uniform(-math.pi,math.pi);f=abs(a)<.75
            if f and q.random()<.62:continue
            r=.128+.012*q.random();x,y=r*math.sin(a),.045-r*1.12*math.cos(a);
            if f or abs(a)<1.15:tube([(x*.35,.05+(y-.05)*.3,.305),(x*.9,.045+(y-.045)*.92,.25),(x*1.02,y*1.0,.12),(x*(1.35 if abs(x)>.03 else 2.2),y*.96-.004,.03),(x*1.9+.03*(1 if x>0 else -1),y*.8,-.12-q.uniform(0,.3))],[.003,.0035,.003,.0024,.0005],hr,Hd,res=1);continue
            tube([(x*.35,.05+(y-.05)*.3,.305),(x*.9,.045+(y-.045)*.92,.25),(x*1.07,y*1.02,.1),(x*(1.12 if not f else .98),y*1.02-(.012 if f else 0),-.1),(x*1.2+q.uniform(-.03,.03),y+q.uniform(-.02,.04),-.34-q.uniform(0,.5))],[.0035,.004,.004,.0035,.0006],hr,Hd,res=1)
def n_hush_scream(k=1.,yaw=6):
    """his grin opens. It does not stop opening"""
    import nights4 as NN;r=NN.n_hush(dict(nofinger=1,noface=1,head=(2,9*k,0),lift=.5*k),(0,0,0),yaw);ghoul(HD[0],.08+.52*k,.078+.014*k,'ring',0,1,0,skinm('ghsk','#c4beb2','#77706a'),5);return r
def faint():
    """the face you are not sure about"""
    import nights4 as NN;r=NN.n_hush(dict(nofinger=1,noface=1,head=(4,-8,0)),(0,0,0),4);H=HD[0];sk=skinm('ghsk2','#8a7a70','#4a3c36',.5);vd=emit('hole0','#000000',0)
    blob([((0,.03,.13),(.115,.13,.16)),((0,-.05,.0),(.075,.07,.11)),((0,-.11,.09),(.014,.022,.06)),((-.06,-.07,.05),(.035,.04,.035)),((.06,-.07,.05),(.035,.04,.035))],sk,H,vox=.006,sm=8,nz=.003,nsc=14,dents=[((-.05,-.1,.13),.05,(0,.05,0)),((.05,-.1,.13),.05,(0,.05,0))])
    for s in(-1,1):ell((.03,.03,.033),vd,H,(s*.05,-.07,.128))
    tube([(-.078,-.083,.055),(-.05,-.108,.0),(0,-.125,-.022),(.05,-.108,.0),(.078,-.083,.055)],[.0012,.006,.0075,.006,.0012],vd,H);return r
