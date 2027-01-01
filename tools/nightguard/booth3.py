from rooms import *
FX=[0]
def pane():
    if 'insp' in MATS:return MATS['insp']
    m=bpy.data.materials.new('insp');m.use_nodes=True;m.node_tree.nodes.clear();n=N(m.node_tree);ob=n('TexCoord').outputs['Object'];a=n('MixShader',{0:.05,1:n('BsdfTransparent',{0:hx('#e4efe8')}),2:n('BsdfGlossy',{0:(.25,.25,.25),1:.08})});k=n.math('MULTIPLY',n.rng(n.nz(ob,4,8,.7),.5,.85),.1)
    n('OutputMaterial',{0:n('MixShader',{0:k,1:a,2:n('BsdfDiffuse',{0:(.3,.34,.3)})})});MATS['insp']=m;return m
def booth(lampW=0,lampE=0,shutW=0,shutE=0,blind=0,dead=0,rearl=0,fan=0,pano=True):
    wm=wallm('wb','#4a5a58','#33403f',pat='wv',ps=(4,.22),gap=.008);st=STEEL();w,d,h=6,4,3.0;dk=DARK();wd=M('desk','#4a3524','#2f2117',rough=.42,pat='plank',ps=(2.4,.2),gap=.004,coat=.25,stain=.4,salt=.35,wear=.25,under='#8a7a60');fr=M('frame','#2f3a38','#1e2625',rough=.45,wear=.5,under='#5a3320',salt=.3);yl=M('haz','#b08a2a','#8a6a1c',rough=.6,wear=.4,stain=.4);tun=wallm('wt','#4f5a56','#363f3c')
    box((6.4,4.4,.2),M('fb','#3d3a35','#272520',rough=.5,pat='tile',ps=(.5,.5),gap=.006,pc='#2a2c2c',wet=.7,stain=.3),None,(0,0,-.1),b=0);box((6.4,4.4,.2),M('cb','#2a2e2e',rough=.9,stain=.9,pat='tile',ps=(.8,.8),gap=.01),None,(0,0,h+.1),b=0)
    for s in(-1,1):   # side walls with an opening, the corridor outside
        box((.25,1.26,h),wm,None,(s*3.12,1.58,h/2),b=0);box((.25,.71,h),wm,None,(s*3.12,-1.855,h/2),b=0);box((.25,1.3,.28),wm,None,(s*3.12,-.87,.14),b=0);box((.25,.6,.6),wm,None,(s*3.12,-1.2,h-.3),b=0)
        # the inspection glass: fixed in the jamb, outside the moving slab
        wr=M('wire','#1a1d1c',rough=.5,metal=.6,bump=0);box((.012,1.2,2.06),pane(),None,(s*3.1,-.87,1.34),b=0)
        for i in range(9):y=-1.44+.143*i;tube([(s*3.09,y,.3),(s*3.09,y,2.37)],.0028,wr,res=2)
        for i in range(15):z=.38+.143*i;tube([(s*3.09,-1.49,z),(s*3.09,-.25,z)],.0028,wr,res=2)
        ch=M('chip','#fffbe8','#dcd8c6',rough=.8,wear=.12,under='#4b4d4a',stain=.05,bump=.1,grime=.03)
        for y in(-.27,.25):box((2.62,.16,.006),ch,None,(s*4.66,y,-.006),b=0)
        box((.02,.16,2.5),ch,None,(s*5.99,.35,1.3),b=0)
        box((.3,1.3,.09),fr,None,(s*3.1,-.87,.3),b=.015)
        box((.25,1.9,.6),wm,None,(s*3.12,0,h-.3),b=0)
        for y in(-1.5,-.19,1):box((.36,(.13,.1)[y==-.19],2.5),fr,None,(s*3.1,y,1.2),b=.015)
        box((.4,2.62,.16),fr,None,(s*3.1,-.26,2.44),b=.015);box((.36,1.1,.02),yl,None,(s*3.1,.4,.006),b=0)
        box((3.2,9,.2),M('f7','#4b4d4a','#2c2e2c',rough=.45,pat='tile',ps=(.6,.6),gap=.008,wet=1,stain=.4),None,(s*4.8,0,-.11),b=0);box((.2,9,3),tun,None,(s*6.1,0,1.5),b=0);box((3.2,9,.2),dk,None,(s*4.8,0,2.95),b=0)
        for z in(2.2,2.45):cyl(.07,.07,9,(RED(),JADE())[z>2.3],None,(s*5.92,0,z),(90,0,0))
        on=lampW if s<0 else lampE;cyl(.05,.16,.14,st,None,(s*4.3,.0,2.74));ell(.06,emit('ol','#fff0d0',50) if on else M('oloff','#57534a',rough=.1,coat=1),None,(s*4.3,0,2.66))
        if on:lamp('SPOT',(s*4.3,0,2.6),(s*4.3,0,0),'#ffe6bf',520,.07,150,.6);lamp('SPOT',(s*3.25,-.75,1.9),(s*4.2,.1,1.5),'#ffe6bf',95,.08,95,.7)
        lamp('AREA',(s*5,3.2,2.7),(s*4.9,1,0),'#4f7fb0',9 if not dead else 5,1)
        sh=shutW if s<0 else shutE
        if sh:
            m=M('shut','#6b7270','#4a5250',rough=.45,metal=.6,wear=.45,under='#6b3517',um=0,stain=.6,salt=.3) if s<0 else M('gate','#3a6a5c','#28493f',rough=.4,metal=.2,wear=.45,under='#6b4a32',stain=.6,salt=.3)
            if s<0:[tube([(-3.06,-.14,.07+.108*i),(-3.06,.95,.07+.108*i)],.062,m,res=3) for i in range(22)];box((.12,1.09,.14),yl,None,(-3.06,.405,.08),b=.02)
            else:
                box((.09,1.09,2.36),m,None,(3.06,.405,1.18),b=.02);[box((.07,.1,2.3),m,None,(3.0,y,1.18),b=.015) for y in(-.07,.25,.57,.88)];[box((.07,1.05,.1),m,None,(3.0,.405,z),b=.015) for z in(.12,.8,1.5,2.25)];[box((.02,.1,.1),yl if j%2 else dk,None,(2.955,-.09+.1*j,.12),b=0) for j in range(11)]
                for y in(-.07,.25,.57,.88):[ell(.018,st,None,(2.95,y,z),seg=8) for z in(.3,.55,1,1.25,1.7,2)]
        # the switch panel, on the near wall
        e=E(None,(s*2.985,1.32,1.35),(0,0,-90*s*1));box((.34,.06,.72),M('pan','#8f8a74','#6a6552',rough=.45,metal=.3,wear=.45,under='#4a3a2a',stain=.5),e,(0,0,0),b=.02)
        box((.15,.06,.2),RED(),e,(0,-.05,.17),b=.025);cyl(.055,.055,.05,CREAM(),e,(0,-.045,-.13),(90,0,0),b=.01);ell(.02,emit('pl%d'%(1 if sh else 0),('#40ff90','#ff4030')[1 if sh else 0],0 if dead else 14),e,(.11,-.04,.3),seg=12);sign(('WEST','EAST')[s>0],.06,dk,e,(-.03,-.035,.31),ex=.002);sign('LAMP',.045,dk,e,(0,-.035,-.25),ex=.002)
        tube([(s*2.96,1.32,1.72),(s*2.96,1.32,2.95)],.018,st)
    # north wall with the maintenance hatch, its blind and the convex mirror
    for x in(-2.05,2.05):box((2.1,.25,h),wm,None,(x,2.12,h/2),b=0)
    box((2,.25,1.18),wm,None,(0,2.12,.59),b=0);box((2,.25,.72),wm,None,(0,2.12,2.64),b=0)
    for z in(1.18,2.28):box((2.2,.34,.1),fr,None,(0,2.06,z),b=.015)
    for x in(-1,1):box((.1,.34,1.2),fr,None,(x*1.05,2.06,1.73),b=.015)
    box((4,.2,3),wallm('wr','#4d4440','#332d2a'),None,(0,5.2,1.5),b=0);box((4,3,.2),dk,None,(0,3.7,-.1),b=0);box((4,3,.2),dk,None,(0,3.7,2.9),b=0)
    for x in(-2,2):box((.2,3,3),wallm('wr','#4d4440'),None,(x,3.7,1.5),b=0)
    for i in range(13):tube([(-.96+.16*i,2.2,1.2),(-.96+.16*i,2.2,2.3)],.005,st)
    for i in range(7):tube([(-1,2.2,1.24+.16*i),(1,2.2,1.24+.16*i)],.005,st)
    ell(.05,emit('rbo','#ff3a24',30),None,(.5,4.3,2.6));lamp('POINT',(.5,4.2,2.45),col='#ff4a30',e=38,size=.06)
    sl=M('slat','#8f8a74','#6a6552',rough=.5,wear=.4,under='#4a3a2a',stain=.7)
    if blind:[box((1.98,.1,.02),sl,None,(0,2.0,1.26+.079*i),(62,0,0),b=.004) for i in range(8)]
    else:[box((1.98,.1,.012),sl,None,(0,2.0,2.1+.014*i),b=.002) for i in range(10)]
    box((2.0,.07,.05),st,None,(0,2.05,1.9 if blind else 2.04),b=.008)
    for x in(-.9,.9):tube([(x,1.95,2.25),(x,1.95,1.24)],.004,dk)
    me=E(None,(0,1.93,2.66),(24,0,0));tor(.3,.03,GOLD(),me,(0,-.04,0),(90,0,0),sx=1.35);blob([((0,.1,0),(.42,.18,.31))],M('mirror','#c8d4d4',rough=.02,metal=1,bump=0,grime=.1),me,vox=.014,sm=4,cut=lambda v:v.y>.02);tube([(0,.1,.1),(0,.2,.35)],.02,st,me)
    # blind lever
    box((.1,.1,.34),yl,None,(1.28,1.96,1.5),b=.02);tube([(1.28,1.92,1.42 if blind else 1.56),(1.28,1.78,1.24 if blind else 1.74)],.018,st);ell(.042,RED(),None,(1.28,1.78,1.24 if blind else 1.74));sign('REAR\nBLIND',.05,CREAM(),None,(1.28,1.97,1.86),ex=.002)
    # the console
    for x,r in((-1.05,16),(0,0),(1.05,-16)):
        y=.12-abs(x)*.16;e=E(None,(x,y,0),(0,0,r));box((1.14,.72,.06),wd,e,(0,0,.78),b=.015);box((1.1,.62,.74),M('desksd','#33423f','#222d2b',rough=.5,wear=.4,under='#5a3320',stain=.6,salt=.3),e,(0,.03,.38),b=.02);box((1.12,.24,.26),M('desksd','#33423f'),e,(0,.28,.92),(-18,0,0),b=.02)
    def crt(x,y,rot,i,s=1):
        e=E(None,(x,y,.81),(0,0,rot));c=M('crtb','#8a8470','#6a6452',rough=.5,stain=.7,wear=.15);box((.46*s,.34,.38*s),c,e,(0,.05,.2*s),b=.035);box((.34*s,.24,.28*s),c,e,(0,.28,.2*s),b=.05);box((.38*s,.03,.3*s),dk,e,(-.02,-.12,.21*s),b=.02);box((.34*s,.02,.26*s),emit('scr_on%d'%i,'#1f8a4a',0 if dead else .55),e,(-.02,-.135,.21*s),b=.03)
        for k in range(3):cyl(.012,.012,.02,dk,e,(.19*s,-.125,.14*s+.05*k),(90,0,0),seg=12)
        if not dead:l=lamp('AREA',(0,0,0),None,'#50f090',5,.25);l.parent=e;l.location=(0,-.18,.21);l.rotation_euler=(R(90),0,0)
    crt(-.86,.3,22,0);crt(.9,.3,-22,1);crt(-1.42,.08,34,2,.8)
    # tide clock and the two load needles
    e=E(None,(0,.34,1.02),(-14,0,0));cyl(.15,.16,.09,GOLD(),e,(0,0,.0),(90,0,0),b=.015,seg=48);cyl(.132,.132,.02,emit('face','#e8d8a8',0 if dead else .28),e,(0,-.048,0),(90,0,0),seg=48);tor(.137,.012,GOLD(),e,(0,-.056,0),(90,0,0));[tube([(.1*math.sin(R(a)),-.06,.1*math.cos(R(a))),(.122*math.sin(R(a)),-.06,.122*math.cos(R(a)))],.004,dk,e) for a in range(0,360,30)];sign('TIDE',.026,dk,e,(0,-.06,-.05),ex=.001)
    for s in(-1,1):
        q=E(None,(s*.34,.33,.98),(-14,0,0));box((.24,.08,.18),dk,q,(0,0,0),b=.015);box((.2,.01,.13),emit('ndl','#e8d8a8',0 if dead else .25),q,(0,-.042,.005),b=.004);[tube([(.075*math.sin(R(a)),-.05,.085*math.cos(R(a))-.05),(.09*math.sin(R(a)),-.05,.1*math.cos(R(a))-.05)],.0025,dk,q) for a in range(-50,51,20)];sign(('CHARGE','LOAD')[s>0],.02,dk,q,(0,-.048,-.045),ex=.001)
    box((.09,.055,.002),RED(),None,(.03,.13,.813),(0,0,12),b=0);sign('ADMIT\nONE',.016,CREAM(),None,(.03,.13,.816),(0,0,12),ex=0)
    bk=M('paper','#b0a480','#8c8060',rough=.9,stain=1,stc='#5a4020');box((.44,.3,.03),M('bookc','#3a1f1a',rough=.7,wear=.4),None,(-.3,-.06,.825),(0,0,8),b=.006);[box((.21,.28,.02),bk,None,(-.3+a*.108,-.06+a*.015,.845),(0,a*3,8),b=.004) for a in(-1,1)];[box((.15,.003,.001),dk,None,(-.41+.22*(j%2),-.15+.022*(j//2),.8565),(0,0,8),b=0) for j in range(16)];cyl(.005,.005,.15,RED(),None,(-.16,-.12,.868),(0,90,40),seg=8)
    cyl(.042,.036,.095,CREAM(),None,(.36,-.05,.857),cap=False,seg=28);cyl(.039,.039,.004,M('cof','#120a05',rough=.05,coat=1,bump=0),None,(.36,-.05,.885));tor(.03,.007,CREAM(),None,(.408,-.05,.857),(90,0,0))
    e=E(None,(.58,.0,.81),(0,0,-20));box((.24,.2,.07),dk,e,(0,0,.035),b=.02);tube([(-.1,0,.11),(0,0,.125),(.1,0,.11)],.022,dk,e);[ell((.035,.045,.028),dk,e,(a*.11,0,.1)) for a in(-1,1)];[cyl(.009,.009,.01,CREAM(),e,(-.04+.04*(j%3),-.06+.03*(j//3),.072),seg=10) for j in range(9)]
    for x in range(8):cyl(.014,.011,.02,(RED(),JADE(),CREAM())[x%3],None,(-.24+.07*x,.155,.9),(-18,0,0),seg=12);
    for x in range(6):box((.02,.012,.05),st,None,(-.17+.068*x,.19,.965),(-35,0,0),b=.004)
    # desk lamp: the amber pool
    tube([(-.62,.28,.81),(-.62,.3,1.15),(-.5,.18,1.34)],.013,GOLD());cyl(.075,.085,.02,GOLD(),None,(-.62,.28,.82));cyl(.04,.12,.11,JADE(),None,(-.45,.12,1.3),(180-28,18,0),cap=False);solid(bpy.context.scene.collection.objects[-1],.004)
    if not dead:ell(.032,emit('dl','#ffb050',60),None,(-.44,.11,1.28));lamp('SPOT',(-.44,.11,1.25),(-.2,-.02,.8),'#ffad55',52,.05,120,.7);lamp('POINT',(-.42,.05,1.22),col='#ffad55',e=7,size=.06)
    # relay rack
    e=E(None,(-2.35,1.62,0),(0,0,32));box((1.05,.5,2.25),M('rack','#3a4442','#272e2d',rough=.5,metal=.4,wear=.4,under='#5a3320',salt=.3),e,(0,0,1.12),b=.02);q=random.Random(5)
    for r in range(5):
        box((.95,.03,.36),dk,e,(0,-.255,.35+.42*r),b=.006)
        for c in range(7):
            x=-.4+.133*c
            if r%2:cyl(.04,.04,.07,M('cu2','#a8603a','#7a4428',rough=.3,metal=1),e,(x,-.29,.38+.42*r),(0,0,0),seg=20);box((.07,.05,.02),GOLD(),e,(x,-.29,.44+.42*r),b=.003)
            else:box((.08,.05,.14),M('relay','#c8d0c0',rough=.15,coat=.6,stain=.4),e,(x,-.285,.36+.42*r),b=.01);ell(.01,emit('rl%d'%(q.random()<.3),('#ffb040','#ff4030')[q.random()<.3],0 if dead else 14),e,(x,-.28,.48+.42*r),seg=8)
        for k in range(4):tube([(-.45+.25*k,-.3,.25+.42*r),(-.4+.25*k,-.37,.15+.42*r),(-.3+.25*k,-.3,.1+.42*r)],.007,(RED(),dk,GOLD(),JADE())[k],e,res=2)
    # pedestal fan
    e=E(None,(2.3,1.45,0),(0,0,-38));cyl(.24,.26,.04,st,e,(0,0,.02),b=.01);cyl(.02,.02,1.35,st,e,(0,0,.68));cyl(.07,.06,.2,JADE(),e,(0,.07,1.42),(90,0,0),b=.02);B=E(e,(0,-.08,1.42),(0,fan,0));cyl(.035,.03,.06,GOLD(),B,(0,0,0),(90,0,0),b=.01)
    for k in range(4):
        a=E(B,(0,0,0),(0,90*k,0));bl=ell((.075,.006,.12),GOLD(),a,(0,0,.14),(0,0,24))
    for k in range(6):tor(.06+.04*k,.0035,st,e,(0,-.14,1.42),(90,0,0))
    for k in range(16):a=R(22.5*k);tube([(0,-.145,1.42),(.16*math.cos(a),-.16,1.42+.16*math.sin(a)),(.27*math.cos(a),-.08,1.42+.27*math.sin(a))],.003,st,e,res=2)
    # walls: notices, pipes, photographs
    for x,z,a,m in((-1.5,1.75,3,CREAM()),(-1.35,2.2,-4,RED()),(1.6,1.95,-5,CREAM()),(1.72,1.5,4,JADE())):box((.26,.006,.34),m,None,(x,1.985,z),(0,a,0),b=0)
    sign('LISTEN\nFIRST',.05,dk,None,(-1.5,1.98,1.75),(90,3,0),ex=.001);sign('NO ENTRY\nAFTER 12',.045,dk,None,(1.6,1.98,1.95),(90,-5,0),ex=.001)
    for z in(2.86,2.74):cyl(.045,.045,6,st,None,(0,1.9,z),(0,90,0))
    box((6.4,.25,h),wm,None,(0,-2.12,h/2),b=0);cable((-2.6,1.9,2.9),(-.4,1.9,2.95),.25);cable((.5,1.9,2.9),(2.8,1.9,2.8),.3)
    lamp('AREA',(0,-.4,2.95),(0,.3,0),'#5f8fc8',105 if not dead else 30,2.5);lamp('SPOT',(0,-1.9,2.8),(0,1.9,1.4),'#6f9fd0',260 if not dead else 40,.4,120,.9);lamp('AREA',(0,-1.5,2.2),(0,2,1.2),'#8fa8b8',16 if not dead else 3,.8)
    P0=(0,-1.68,1.28)
    if rearl:lamp('SPOT',(-.9,1.3,1.5),(.05,2.6,1.6),'#ffd0a0',26,.06,60,.6);lamp('POINT',(0,2.35,2.6),col='#ffd0a0',e=5,size=.05);lamp('SPOT',(.5,2.1,2.75),(.05,2.5,2.05),'#ffd0a0',14,.04,60,.6)
    for s in(-1,1):
        if not(lampW if s<0 else lampE):lamp('SPOT',(s*5.8,2.2,2.5),(s*4,0,1.5),'#6f9fd8',60,.1,50)
        else:lamp('SPOT',(s*3.35,-1.3,2.3),(s*5.2,.1,.2),'#ffe6bf',70,.08,80,.8)
    world((.05,.07,.1),.5 if not dead else .2)
    return P0
import cast
NEAR=dict(Wbrass=dict(torso=(10,0,0),head=(0,5,0),jaw=(22,0,0),armR=(-50,10,0),foreR=(-50,0,0),armL=(-30,-14,0)),Ebrass=dict(torso=(10,0,0),head=(0,-5,0),jaw=(22,0,0),armL=(-50,-10,0),foreL=(-50,0,0)),
 Wpearl=dict(ext=-.05,nk=(.1,-.5,-.16),head=(24,-14,0),jaw=(38,0,0),wingL=(0,-70,-10),wingR=(0,70,10)),Epearl=dict(ext=-.05,nk=(-.1,-.5,-.16),head=(24,14,0),jaw=(38,0,0),wingL=(0,-70,-10),wingR=(0,70,10)),
 Wdiver=dict(body=(10,0,0),armR=(-66,10,0),foreR=(-20,0,0),armL=(-40,-10,0)),Ediver=dict(body=(10,0,0),armL=(-66,-10,0),foreL=(-20,0,0)),
 Rpatch=dict(body=(20,0,0),armL=(-118,-8,0),foreL=(-22,0,0),armR=(-112,10,0),foreR=(-24,0,0),head=(-6,14,0),jaw=(42,0,0),curl=34))
LON,LAT,PX=112,42,12
def panocam(P0):
    c=bpy.data.cameras.new('p');c.type='PANO';t=c if hasattr(c,'panorama_type') else c.cycles;t.panorama_type='EQUIRECTANGULAR';t.latitude_min,t.latitude_max=R(-LAT),R(LAT);t.longitude_min,t.longitude_max=R(-LON),R(LON);c.clip_start=.02;o=link(bpy.data.objects.new('p',c),None,P0,(90,0,0));bpy.context.scene.camera=o;return o
def border(l0,l1,b0,b1):
    r=bpy.context.scene.render;r.use_border=r.use_crop_to_border=True;r.border_min_x=(l0+LON)/(2*LON);r.border_max_x=(l1+LON)/(2*LON);r.border_min_y=(b0+LAT)/(2*LAT);r.border_max_y=(b1+LAT)/(2*LAT)
def bshoot(out,smp,crop=None,px=PX,exp=.9,**k):
    reset(smp,int(2*LON*px),int(2*LAT*px));rn.seed(3);P0=booth(**k);panocam(P0)
    if crop:border(*crop)
    shoot(out,exp)
