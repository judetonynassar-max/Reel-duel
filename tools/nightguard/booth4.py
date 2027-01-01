from belt import *
FX=[0]
def pane():
    if 'insp' in MATS:return MATS['insp']
    m=bpy.data.materials.new('insp');m.use_nodes=True;m.node_tree.nodes.clear();n=N(m.node_tree);ob=n('TexCoord').outputs['Object'];a=n('MixShader',{0:.05,1:n('BsdfTransparent',{0:hx('#e4efe8')}),2:n('BsdfGlossy',{0:(.25,.25,.25),1:.08})});k=n.math('MULTIPLY',n.rng(n.nz(ob,4,8,.7),.5,.85),.1)
    n('OutputMaterial',{0:n('MixShader',{0:k,1:a,2:n('BsdfDiffuse',{0:(.3,.34,.3)})})});MATS['insp']=m;return m
SEAM,FORK,BZ=5.6,4.8,-.05
def lever2(x,y,col,ang,label,r):
    st=STEEL();R0=E(None,(x,y,.81),(0,0,r));box((.24,.32,.09),M('levb','#2a3230','#1c2220',rough=.5,metal=.4,wear=.3,under='#5a3320'),R0,(0,0,.045),b=.015);e=E(R0,(0,0,.09),(ang,0,0));cyl(.02,.016,.3,st,e,(0,0,.15));ell((.05,.05,.06),col,e,(0,0,.33));sign(label,.055,CREAM(),R0,(0,-.165,.045),(90,0,0),ex=.002)
PTH=[(.05,4.85),(.7,5.1),(1.6,5.55),(2.7,6.1),(3.7,6.55),(4.2,6.75)]
def front2(wm,fr,st,dk,yl,dead,fork):
    h=3.0
    for s in(-1,1):box((1.0,.25,h),wm,None,(s*2.85,2.12,h/2),b=0);box((.14,.34,2.1),fr,None,(s*2.37,2.06,1.0),b=.015)
    box((4.8,.25,1.06),wm,None,(0,2.12,2.49),b=0);box((4.9,.36,.12),fr,None,(0,2.05,1.96),b=.015);box((4.7,.3,.08),yl,None,(0,2.1,.03),b=.01)
    # the old mirror: the hatch behind your chair is laid into its glass by the game
    z=2.37;box((1.66,.08,.8),GOLD(),None,(0,1.95,z),b=.05);box((1.5,.02,.66),M('mr0','#060708',rough=.12,coat=1,bump=0),None,(0,1.905,z),b=.04)
    for x,rad in((-1.45,.2),):cyl(rad,rad,.07,GOLD(),None,(x,1.95,2.42),(90,0,0),b=.015,seg=48);cyl(rad*.88,rad*.88,.01,emit('face','#e8d8a8',0 if dead else .3),None,(x,1.91,2.42),(90,0,0),seg=48);[tube([(x+rad*.68*math.sin(R(a)),1.902,2.42+rad*.68*math.cos(R(a))),(x+rad*.82*math.sin(R(a)),1.902,2.42+rad*.82*math.cos(R(a)))],.005,dk) for a in range(0,360,30)]
    for x,t in((1.2,'CHARGE'),(1.72,'LOAD')):
        box((.42,.07,.32),dk,None,(x,1.95,2.42),b=.02);box((.36,.01,.25),emit('ndl','#e8d8a8',0 if dead else .25),None,(x,1.91,2.43),b=.004);sign(t,.04,dk,None,(x,1.9,2.335),ex=.001)
        [tube([(x+.13*math.sin(R(a)),1.902,2.36+.15*math.cos(R(a))),(x+.155*math.sin(R(a)),1.902,2.36+.18*math.cos(R(a)))],.003,dk) for a in range(-50,51,20)]
    b0=set(bpy.data.objects);sorting(fork)
    for o in [o for o in bpy.data.objects if o not in b0]:
        if o.parent is None:o.location.z-=.85
        if dead and o.type=='LIGHT':o.data.energy*=.07
def sorting(fork):
    q=random.Random(6);Z=.8
    belt_straight(0,2.2,14.5,Z,seam=SEAM,rid=0);belt_path(PTH,Z+.01,1.0);bin_(4.75,7.0)
    st=STEEL();cyl(.06,.06,.5,st,None,(-.72,4.75,Z+.1))
    if fork:box((1.75,.1,.34),RED(),None,(-.0,4.3+.16,Z+.19),(0,0,24),b=.03)
    else:box((.1,1.5,.34),RED(),None,(-.72,5.35,Z+.19),(0,0,-3),b=.03)
    gantry(0,7.9,3.55);w=wallm('wB','#3a4448','#262e32',pat='brick',ps=(.4,.16),gap=.01)
    box((20,18,.2),M('fB','#4a4c4a','#2e302f',rough=.4,wet=1,stain=.6,bump=.4,bs=12),None,(0,11.2,-.1),b=0);box((20,.2,7),w,None,(0,17,3.5),b=0);[box((.2,16,7),w,None,(s*9,9.5,3.5),b=0) for s in(-1,1)]
    for s in(-1,1):
        for k in range(4):
            X=s*(3.1 if s<0 else 7.0);y=5.6+2.5*k
            for a in(0,2.2):box((.08,.08,5),st,None,(X,y+a,2.5),b=.005);box((.08,.08,5),st,None,(X+s*.9,y+a,2.5),b=.005)
            for z in(.35,1.6,2.85,4.1):
                box((1.0,2.3,.06),st,None,(X+s*.45,y+1.1,z),b=.005)
                for j in range(3):
                    if q.random()<.8:
                        c=q.uniform(.42,.68)
                        if q.random()<.6:crate((X+s*.45,y+.35+.75*j,z+.03),c,q.uniform(-9,9))
                        else:plush(X+s*.2,y+.35+.75*j,z+.03,q.uniform(1.2,1.9),PLC[q.randrange(6)],q)
    for y,e in((5.0,1300),(8.4,1300),(11.6,1100),(14.4,900)):cyl(.06,.3,.22,JADE(),None,(0,y,4.3));ell(.08,emit('hl','#e8f4ff',60),None,(0,y,4.2));lamp('SPOT',(0,y,4.1),(0,y,0),'#cfe4f4',e*.55,.08,62,.35)
    lamp('SPOT',(5.2,4.6,5),(4.7,7.0,.5),'#cfe4f4',800,.1,40);lamp('AREA',(-.5,3,6),(-3,9,1.5),'#5f8fc0',900,3);lamp('AREA',(1,3,6),(6.5,10,1.5),'#5f8fc0',600,3);lamp('SPOT',(0,2.6,3.5),(0,5.3,.8),'#dcecf8',260,.1,40,.8)
    litter(6,6,30,4)
def booth(lampW=0,lampE=0,shutW=0,shutE=0,blind=0,dead=0,rearl=0,fan=0,pano=True,fork=0,lvr=0,lvb=0):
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
    front2(wm,fr,st,dk,yl,dead,fork)
    for x,r in((-1.25,20),(1.25,-20)):
        e=E(None,(x,-.02,0),(0,0,r));box((1.05,.72,.06),wd,e,(0,0,.78),b=.015);box((1.0,.62,.74),M('desksd','#33423f','#222d2b',rough=.5,wear=.4,under='#5a3320',stain=.6,salt=.3),e,(0,.03,.38),b=.02)
    box((1.7,.5,.06),wd,None,(0,.42,.54),b=.015);box((1.66,.42,.5),M('desksd','#33423f'),None,(0,.44,.26),b=.02)
    lever2(-1.3,.06,GOLD(),-30 if lvb else 16,'BRAKE',20);lever2(1.3,.06,RED(),-34 if lvr else 16,'RETURN',-20)
    box((.3,.22,.02),M('paper','#b0a480','#8c8060',rough=.9,stain=1,stc='#5a4020'),None,(-.1,.4,.585),(0,0,8),b=.003);[box((.1,.06,.002),(RED(),CREAM())[i%2],None,(.25+.07*i,.38+.03*(i%3),.573),(0,0,i*47),b=0) for i in range(4)]
    tube([(-.66,.5,.57),(-.66,.52,.86),(-.56,.42,1.0)],.012,GOLD());cyl(.04,.11,.1,JADE(),None,(-.52,.37,.97),(152,18,0),cap=False)
    if not dead:ell(.03,emit('dl','#ffb050',60),None,(-.51,.36,.95));lamp('SPOT',(-.51,.36,.93),(-.25,.35,.57),'#ffad55',40,.05,120,.7);lamp('POINT',(-.5,.3,.9),col='#ffad55',e=5,size=.06)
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
