from family import *
import ghoul as GH
def seed(d):
    for k,a in d.items():M(k,*a[0],**a[1])
def s_(c,c2,**k):return((c,c2),k)
# 1 Brass, the Hull
def n_brass():
    seed(dict(coat=s_('#141a1e','#0a0e10',rough=.9,fab=1,wear=.75,under='#3a2c20',stain=.9,stc='#1a2a24',salt=.5),bskin=s_('#4a4a42','#2c302c',rough=.4,coat=.4,crack=1,crs=6,wear=.5,under='#14100e',stain=.8,stc='#101a16',bump=.9,bs=20,grime=1),bpad=s_('#5c5a4e','#3a3c34',rough=.4,coat=.3,crack=.8,crs=8,stain=.8,bump=.9,bs=30,grime=.9)))
    r=brass(dict(torso=(14,0,0),head=(-8,10,0),jaw=(40,0,0),armR=(-34,16,0),foreR=(-46,0,0),armL=(-20,-22,0),foreL=(-40,0,0),eyec='#ff7a3a',eyek=26),(0,0,0),6);T=HD[0].parent.parent
    face_b(HD[0]);Jb=E(HD[0],(0,-.02,-.1),(46,0,0));needles(Jb,HD[0],1.15,17,.15,-.13,(.13,.17),-.1)
    for i in range(13):a=R(-80+160*i/12);cyl(.001,.02,.2,IVO(),T,(.27*math.sin(a),-.4+.03*abs(i-6)*.3,.28+.3*math.cos(a)),(0,-math.degrees(a)*.0+180*0,0),seg=8)
    wd=M('hullw','#4a3a2a','#261c13',rough=.55,pat='wplank',ps=(9,.06),gap=.004,stain=.9,stc='#16221c',wear=.3,under='#7a6a50',salt=.3,coat=.3);iv=IVO()
    ell((.3,.24,.4),M('cav','#040203',rough=.9,bump=0),T,(0,-.2,.28));ell((.16,.1,.24),M('wetr','#3a0e0a','#180504',rough=.1,coat=1,bump=.8,bs=26),T,(0,-.3,.26));ell(.05,emit('hul','#ff6a2a',6),T,(0,-.38,.26));lamp('POINT',(0,0,0),col='#ff6a2a',e=5,size=.05).parent=T;bpy.context.scene.collection.objects[-1].location=(0,-.5,.28)
    for s in(-1,1):
        for i in range(6):z=-.1+.145*i;w=.5-.05*abs(i-2);tube([(s*.3,-.16,z),(s*(w+.06),-.42,z+.03),(s*(w+.1),-.74,z+.02),(s*(w-.12),-.98,z-.03)],[.045,.042,.034,.006],iv if i%2 else wd,T)
        for j,z in enumerate((-.05,.12,.3,.46)):tube([(s*.47,-.34,z),(s*.56,-.62,z+.02),(s*.5,-.82,z)],[.02,.03,.012],wd,T)
    return r
def face_b(Hd,J=None):
    sockets(Hd,.122,-.2,.1,'#ff8a3a',60,.07,.011)
def n_pearl():
    seed(dict(porc=s_('#b9b6ac','#7d7a70',rough=.12,coat=1,crack=1,crs=5,stain=.9,stc='#1c1a16',grime=1,bump=.05),feath=s_('#5c574c','#34302a',rough=.9,stain=1,stc='#0e0c0a',bump=.6,bs=90),feath2=s_('#2c2924','#171512',rough=.95)))
    r=pearl(dict(ext=1.05,nk=(.62,-.5,-.55),head=(34,-20,24),jaw=(44,0,0),wingL=(0,-64,-10),wingR=(0,64,10),eyek=16),(-.2,.1,0),10)
    sockets(HD[0],.056,-.118,.072,'#ffffff',60,.036,.006);Jp=E(HD[0],(0,-.12,-.02),(44,0,0));needles(Jp,HD[0],.33,13,.055,-.08,(.115,.19),-.0)
    cloth(HD[0],[(.16,.02),(.15,.12),(.02,.17),(-.3,.22),(-.75,.34)],veilm('bridal','#cfcabc',.16,60,.7),13,.02,50,310,rag=.1);cloth(r,[(1.2,.34),(.85,.5),(.45,.62),(.05,.85)],veilm('bridal2','#a8a496',.3,54,.8),17,.05,-10,350,rag=.14,seed=4,off=lambda u:.12*u);return r
def n_patch():
    seed(dict(pfur=s_('#1c1a18','#0e0d0c',rough=.7,bump=1,bs=60),hairg=s_('#2c2824','#141210',rough=.45,grime=0,bump=0),hairf=s_('#35302a','#1c1916',rough=.5,grime=0,bump=0)))
    r=patch(dict(body=(26,0,0),head=(-20,-8,0),jaw=(46,0,0),armL=(-70,-34,0),armR=(-84,30,0),curl=30,eyec='#ffe070',eyek=26),(0,0,0),8);r.scale=(1.18,)*3;sockets(HD[0],.073,-.1,.042,'#ffe070',60,.045,.008);Jq=E(HD[0],(0,-.03,-.055),(48,0,0));needles(Jq,HD[0],.5,15,.085,-.06,(.11,.19),-.03);st=STL();blk=M('pblk','#0b0b0c');B=HD[0].parent.parent;q=random.Random(3)
    pc=M('pouch','#6a2018','#3c100c',rough=.85,fab=1,stain=.9,wear=.4,under='#1a0a08');solid(blob([((0,-.2,.16),(.2,.14,.2))],pc,B,vox=.012,nz=.02,nsc=9,cut=lambda c:c.z>.25+.05*math.sin(c.x*40)),.01);ell((.15,.1,.06),emit('hole0','#000000',0),B,(0,-.2,.24))
    for i in range(17):
        a=q.uniform(-1.5,1.5);x=q.uniform(-.13,.13);L=q.uniform(.22,.5);d=Vector((math.sin(a)*.8,-.7,q.uniform(-.2,.9))).normalized();p=Vector((x,-.24,.24));k=Vector((0,-.02,-.18*L));chain(B,[p,p+d*L*.4+Vector((0,0,.06)),p+d*L*.75,p+d*L+k],[.014,.0125,.011,.0015],[st,blk],blk)
    for i in range(7):cyl(.034,.034,.008,M('tok','#c79a3e'),None,(q.uniform(-.6,.6),-.5-q.uniform(0,.35),.01+.004*i),(q.uniform(-20,20),q.uniform(-20,20),0),seg=20)
    return r
def n_diver():
    seed(dict(copper=s_('#3f6a5c','#24423a',rough=.45,metal=.7,wear=.5,under='#8a5230',um=.6,bump=.6,bs=18,salt=.5,stain=.7,stc='#0e1c18'),canv=s_('#2e3430','#181d1a',rough=.8,fab=1.2,stain=1,stc='#0c120f',salt=.4),bone=s_('#8aa08c','#4a5c50',rough=.25,coat=.8,bump=.6,stain=.9,stc='#0c1410')))
    r=diver(dict(body=(12,0,0),head=(-6,10,0),armR=(-60,18,0),foreR=(-30,0,0),armL=(-30,-20,0),eyek=60,glow=2.2),(0,0,0),6);H=HD[0];iv=IVO()
    wt=glass('wat','#5fb8a0',rough=.02,dirt=.15);ell((.18,.06,.17),wt,H,(0,-.24,.0));lamp('POINT',(0,0,0),col='#5fe0b8',e=3.5,size=.04).parent=H;bpy.context.scene.collection.objects[-1].location=(0,-.34,.02)
    fl=M('eelj','#4a6a58','#22382e',rough=.1,coat=1,bump=.5,bs=40,stain=.6);J=E(H,(0,-.2,-.05),(34,0,0));J.scale=(1.5,1.5,1.3);blob([((0,-.1,.0),(.1,.14,.05)),((0,-.24,-.01),(.075,.09,.035))],fl,J,vox=.009);J2=E(H,(0,-.2,.03),(-26,0,0));J2.scale=(1.5,1.5,1.3);needles(J,J2,.75,15,.1,-.06,(.12,.2),.0);blob([((0,-.1,.02),(.095,.13,.05)),((0,-.22,.02),(.065,.08,.035))],fl,J2,vox=.009)
    for s in(-1,1):
        for i in range(8):cyl(.008,.0008,.06+.02*(i%2),iv,J,(s*(.085-.007*i),-.07-.033*i,.05),(8,0,0),seg=8);cyl(.0008,.008,.06+.02*(i%2),iv,J2,(s*(.08-.007*i),-.07-.03*i,-.03),(-8,0,0),seg=8)
    w=M('weed','#22402c','#101f16',rough=.35,coat=.6,bump=.5);q=random.Random(5)
    for i in range(26):x,z=q.uniform(-.36,.36),q.uniform(-.3,.2);tube([(x,-.1-.1*q.random(),z),(x+q.uniform(-.06,.06),-.25,z-.25),(x+q.uniform(-.1,.1),-.22,z-q.uniform(.4,.9))],[.014,.018,.003],w,H.parent,res=2)
    return r
def n_spindle():
    seed(dict(enr=s_('#2a0f0c','#140605',rough=.3,coat=.7,wear=.1,under='#6b5238',stain=.4),enc=s_('#3c362a','#1f1b15',rough=.35,coat=.6,wear=.1,under='#6b5238',crack=.6,crs=9,stain=.6),ent=s_('#12201e','#0a1211',rough=.3,coat=.6),porc2=s_('#a9a294','#6a6458',rough=.15,coat=1,crack=1,crs=5,stain=.9,stc='#1a1512',grime=1)))
    r=spindle(dict(h=1.5,feet=[(s*x,y,z) for s in(-1,1) for x,y,z in((.7,-1.0,.0),(1.25,-.5,.5),(1.35,.1,1.9),(1.0,.5,2.2))],head=(26,8,0),body=(-30,0,0),eyec='#ff4a30',eyek=20,jaw=(30,0,0)),(0,0,0),6,1)
    H=HD[0];sockets(H,.054,-.13,.085,'#ff5030',70,.036,.007)
    # the crack in the doll's face was always a mouth
    gm=M('gum','#3a0f0f','#1c0707',rough=.18,coat=.8,bump=.5);ell((.045,.05,.16),emit('hole0','#000000',0),H,(0,-.115,.06));iv=IVO()
    for i in range(15):z=-.07+.018*i;[cyl(.0075,.0005,.05,iv,H,(s*(.045+.012*math.sin(i*.45)),-.165-.01*math.sin(i*.25),z),(0,-s*90,s*14),seg=7) for s in(-1,1)]
    w=M('web','#cfc9ba',rough=.5);q=random.Random(2)
    for i in range(16):a=q.uniform(0,6.28);tube([(.5*math.cos(a),.3+.3*math.sin(a),1.5),(.3*math.cos(a+.4),.3,1.0),(q.uniform(-.9,.9),q.uniform(-.8,.3),0.01)],.0022,w,r,res=2)
    sp=E(r,(.28,-.75,.95),(20,30,0));tube([(0,0,0),(0,0,.14)],.006,STL(),sp);ell((.022,.008,.034),STL(),sp,(0,0,-.03));tube([(.28,-.75,1.09),(.2,-.5,1.45)],.002,w,r);return r
def n_morrow():
    """an empty coat that still walks; his stuffing drags behind it, his eyes hang on threads"""
    r=E(None,(0,0,0),(0,0,10));rc=M('rain9','#8a6c1c','#4a380e',rough=.35,coat=.5,stain=1,stc='#14120c',wear=.3,under='#2a241a',salt=.4,bump=.7,bs=14,grime=1);vd=emit('hole0','#000000',0);sf=M('stuff','#9a927e','#5c5646',rough=1,bump=1.2,bs=30,stain=.9);th=M('stitch','#15100c',rough=.8);fb=M('mfur','#2c241b','#17120d',rough=.95,bump=1,bs=50);hr=M('mhair','#3a3026','#1c1712',rough=.6,grime=0,bump=0)
    solid(cloth(r,[(1.34,.2),(1.2,.36),(.9,.42),(.62,.47),(.42,.56)],rc,9,.06,18,342,rag=.12,seed=2),.014);cloth(r,[(1.32,.17),(.9,.36),(.44,.48)],vd,7,.03,0,360)
    for s in(-1,1):
        A=E(r,(s*.36,-.06,1.18),(-64 if s<0 else -38,-s*18,0));solid(cloth(A,[(0.02,.15),(-.3,.14),(-.62,.18)],rc,7,.03,0,360,rag=.06,seed=4+s),.012);cloth(A,[(0,.13),(-.58,.14)],vd,5,.01)
        for k in range(6):tube([(rnd.uniform(-.06,.06),0,-.45),(rnd.uniform(-.1,.1),-.05,-.75),(rnd.uniform(-.14,.14),rnd.uniform(-.1,.1),-.95-.2*rnd.random())],[.03,.022,.004],sf,A,res=3)
        fur(blob([((0,-.02,-.6),(.11,.11,.1))],fb,A,nz=.02),900,.07,hr,seed=5+s)
    Hd=HD[0]=E(r,(0,-.1,1.5),(18,-12,0));solid(blob([((0,.04,.05),(.33,.32,.34))],rc,Hd,vox=.015,sm=5,nz=.02,nsc=6,cut=lambda c:c.y<-.1+.12*max(0,c.z) or c.z<-.2),.012);ell((.27,.22,.27),vd,Hd,(0,.05,.03))
    for s in(-1,1):
        fur(blob([((s*.25,.05,.3),(.1,.05,.1))],fb,Hd,vox=.012),900,.05,hr,seed=8+s);x=s*.11;z=.02-.13*(s>0);tube([(x,-.1,.16),(x+.01,-.24,.1),(x,-.27,z)],.005,th,Hd);ell(.056,M('glb','#1a0d06',rough=.02,coat=1,bump=0,grime=0),Hd,(x,-.27,z-.05));ell((.032,.012,.032),M('glr9','#7a3a10',rough=.03,coat=1,bump=0),Hd,(x,-.316,z-.05));ell(.011,emit('mp9','#ffd8a0',26),Hd,(x,-.33,z-.047))
    for i in range(9):x=-.2+.05*i;tube([(x,-.2,-.1),(x+.006,-.25,-.14),(x+.01,-.22,-.2)],.0065,th,Hd)
    gh=E(Hd,(0,-.13,-.0),(4,-9,0));gh.scale=(1.3,1.1,1.25);GH.ghoul(gh,.3,.082,'white',0,1,1,GH.skinm('ghsk3','#8d8a80','#4a473f',.25),9)
    if 0:
     pass
    q=random.Random(4)
    for i in range(34):t=i/33;blob([((0,0,0),(.05+.05*q.random(),)*3)],sf,r,(.5*t*math.sin(t*5)+q.uniform(-.1,.1),.15+1.3*t,.42*(1-min(1,t*2.2))+.05),vox=.02,nz=.02,nsc=14)
    for k in range(10):a=R(36*k);tube([(.3*math.cos(a),.28*math.sin(a),.5),(.34*math.cos(a+.2),.3*math.sin(a+.2),.25),(.4*math.cos(a+.3),.38*math.sin(a+.3),.02)],[.04,.03,.01],sf if k%2 else fb,r,res=3)
    return r
def n_knell():
    """the chest has come apart and stands up as one hand"""
    r=E(None,(0,0,0),(0,0,-8));wd=M('kwood9','#2a1d14','#120c08',rough=.35,coat=.5,crack=.8,crs=9,stain=.5,bump=.4,bs=40,grime=.4);br=BRS();lac=M('lacq','#0d0b0c','#050405',rough=.08,coat=1,crack=.8,crs=6,wear=.3,under='#5a1a12',bump=.04,grime=.3);blk=M('pblk','#0b0b0c',rough=.2,coat=.6);HD[0]=E(r,(0,-.1,1.0))
    blob([((0,0,.25),(.14,.13,.3)),((0,0,.62),(.3,.15,.26)),((-.12,0,.86),(.2,.12,.14)),((.14,0,.84),(.2,.12,.14))],wd,r,vox=.016,nz=.012,nsc=6)
    X=[(-.32,.9,-.24),(-.13,1.02,-.09),(.07,1.03,.07),(.26,.94,.22)];L=[.84,1.02,.98,.8]
    for (x,z,a),l in zip(X,L):chain(r,[(x,0,z-.06),(x+a*.9,-.06,z+.38*l),(x+a*1.7,-.36,z+.68*l),(x+a*2.1,-.72,z+.66*l),(x+a*2.2,-.95,z+.46*l)],[.06,.052,.045,.036,.004],[wd,lac],br)
    chain(r,[(.28,-.02,.52),(.58,-.16,.62),(.72,-.42,.56),(.7,-.66,.38)],[.065,.055,.045,.005],[wd,lac],br)
    fc=M('nface','#c9bda2','#9a8c70',rough=.3,coat=.6,wear=.3,under='#0d0b0c',crack=1,crs=6,stain=.6);cyl(.2,.2,.02,fc,r,(0,-.15,.68),(88,0,0),seg=48)
    for s in(-1,1):ell((.034,.012,.05),blk,r,(s*.078,-.165,.725));ell(.011,emit('kn9','#ffe0a0',30),r,(s*.078,-.18,.73),seg=8);ell((.036,.006,.03),M('blush','#b0463a',rough=.4,coat=.6),r,(s*.13,-.163,.645))
    tube([(-.12,-.166,.63),(-.05,-.166,.565),(.05,-.166,.565),(.12,-.166,.63)],.011,RED_(),r)
    for i in range(9):cyl(.008,.001,.05,IVO(),r,(-.08+.02*i,-.175,.565+.35*(-.08+.02*i)**2*10),(180,0,0),seg=6)
    for x,y,rz,rx,w in((-.62,-.1,28,0,.8),(.66,.15,-34,0,.7),(-.1,.5,8,-66,.9)):
        e=E(r,(x,y,.24),(rx,0,rz));box((w,.035,.46),lac,e,(0,0,0),b=.01);box((w-.06,.01,.4),M('lin','#8a7c68','#5c5040',rough=.9,fab=.8,stain=.9,stc='#2a1a12'),e,(0,-.025,0),b=.004);[box((.09,.05,.09),br,e,(a*(w/2-.045),0,b*.19),b=.004) for a in(-1,1) for b in(-1,1)]
    return r
def n_silas():return silas(dict(torso=(20,0,0),head=(-16,10,0),armR=(-34,16,0),foreR=(-28,0,0),armL=(-40,-24,0),foreL=(-40,0,0),eyec='#9fffe0',eyek=60),(0,0,0),8,1)
def n_eliz():return elizabeth(dict(head=(4,-10,0),torso=(8,0,0),eyec='#f0f6ff',eyek=34),(0,0,0),6,1)
def n_hush(P={},loc=(0,0,0),yaw=8):
    """MASTER HUSH. He built them. He does not make a sound"""
    g=rig(P);r=E(None,loc,(0,0,yaw));cl=M('tail','#0d0b0e','#050406',rough=.7,fab=1,sheen=.5,stain=.6,stc='#1e1a18',wear=.15,under='#2a2420',salt=.2);rd=M('vest','#4a0c0e','#220506',rough=.5,fab=.8,stain=.8,stc='#0e0404',sheen=.4);br=BRS();blk=M('pblk','#0b0b0c',rough=.2,coat=.6);bo=M('glov','#c9c2b0','#8a8270',rough=.7,fab=.6,stain=.9,stc='#2a1c14',grime=1);por=M('maskp','#e6e0d4','#b8b0a2',rough=.1,coat=1,crack=1,crs=3.2,stain=.45,stc='#3a2a20',grime=.9,bump=.03);st=M('stitch','#15100c',rough=.8)
    # an enormous soft body with no neck; the skin is pale, lumpy and was opened once and sewn up again
    sk=M('hskin','#b4aa98','#8c8272',rough=.42,coat=.25,crack=.25,crs=13,stain=1,stc='#5a4a3c',bump=1.3,bs=42,grime=1,wear=.0);raw=M('raw','#3a0d0a','#140403',rough=.12,coat=1,bump=1,bs=34);vn=M('vein','#5a5668','#3c3a48',rough=.5,bump=.3);q7=random.Random(12);tar=M('tar','#050303',rough=.06,coat=1,bump=0);tr=M('trou','#17141a','#0b090c',rough=.85,fab=1,stain=.9,stc='#2a241e',salt=.3)
    for s in(-1,1):blob([((s*.24,0,.62),(.25,.26,.3)),((s*.25,-.01,.3),(.19,.2,.26)),((s*.25,0,.12),(.16,.17,.1))],tr,r,vox=.02,nz=.03,nsc=6);blob([((s*.26,-.12,.05),(.15,.27,.065))],blk,r,vox=.014)
    T=E(r,(0,0,.78),g('torso',(7,0,0)))
    bp=[((0,-.06,.2),(.58,.5,.36)),((0,-.03,.5),(.53,.44,.36)),((0,.02,.85),(.44,.34,.34)),((0,.05,1.12),(.38,.27,.22)),((-.3,.02,1.12),(.18,.19,.17)),((.3,.02,1.12),(.18,.19,.17)),((-.2,-.27,.84),(.19,.12,.14)),((.2,-.27,.82),(.19,.13,.15)),((0,-.3,.06),(.46,.24,.17)),((-.45,-.05,.34),(.16,.28,.16)),((.45,-.05,.3),(.16,.28,.17))]
    body=blob(bp,sk,T,vox=.02,sm=5,nz=.03,nsc=7,dents=[((0,-.58,.28),.11,(0,.1,0))])
    from mathutils.bvhtree import BVHTree as BV
    bv=BV.FromPolygons([v.co.copy() for v in body.data.vertices],[tuple(p.vertices) for p in body.data.polygons])
    def on(x,z,o=.004):
        h=bv.ray_cast(Vector((x,-2,z)),Vector((0,1,0)));return (x,(h[0].y if h[0] else -.3)-o,z)
    S_=[on(.03*math.sin(z*9),z,.006) for z in [1.16-.055*i for i in range(21)]];tube(S_,.011,raw,T,res=3)
    for i,(x,y,z) in enumerate(S_[1:-1]):w=.05+.02*q7.random();a=on(x-w,z+.012,.008);b=on(x+w,z-.01,.008);tube([a,(x,y-.014,z),b],.0052,st,T,res=2);[ell(.0085,raw,T,p,seg=8) for p in(a,b)]
    for i in range(30):
        x,z=q7.uniform(-.42,.42),q7.uniform(.05,1.05);P_=[]
        for k in range(6):P_.append(on(max(-.46,min(.46,x)),z,.0005));x+=q7.uniform(-.06,.06);z-=q7.uniform(.02,.06)
        tube(P_,[.0045,.004,.0035,.003,.002,.0008],vn,T,res=2)
    for i in range(70):p=on(q7.uniform(-.44,.44),q7.uniform(.02,1.15),-.004);ell(q7.uniform(.005,.016),sk if i%3 else raw,T,p,seg=10)
    # the coat was made for somebody else
    solid(cloth(T,[(1.3,.3),(1.15,.5),(.85,.5),(.4,.64),(-.1,.7),(-.55,.66)],cl,9,.05,42,318,rag=.14,sy=.86,seed=5),.016);[tube([on(s*.34,1.12,.03),(s*.43,-.42,.72),(s*.5,-.47,.25),(s*.49,-.44,-.2)],[.05,.045,.05,.03],cl,T) for s in(-1,1)]
    cloth(T,[(1.34,.2),(1.26,.34),(1.16,.42)],M('ruff2','#9a9284','#5a5348',rough=.9,fab=1,stain=1,stc='#1c1410'),20,.05,rag=.05)
    for i in range(26):
        a=q7.uniform(-1.1,1.1);x=.2*math.sin(a);z=1.3-.05*abs(a);L=q7.uniform(.15,.62);tube([(x,-.24*math.cos(a),z+.05)]+[on(x*(1.1+.2*k),max(.2,z-.12-L*k/3),.004) for k in range(4)],[.02,.014,.009,.006,.001],tar,T,res=2)
    def hand(H,cu,strings):
        blob([((0,0,-.03),(.045,.026,.07))],bo,H,vox=.009,sm=3)
        for k in range(4):
            x=(k-1.5)*.024;p=[Vector((x,0,-.08))];a=0
            for j,l in enumerate((.17,.15,.13)):a+=R(cu*(1+.25*j));p.append(p[-1]+Vector((x*.5,-math.sin(a)*l,-math.cos(a)*l)))
            chain(H,p,[.0125,.0115,.0095,.0015],[bo,bo,blk],bo)
            if strings:tube([tuple(p[-1]),(p[-1].x*1.6,p[-1].y-.02,p[-1].z-.5),(p[-1].x*3,p[-1].y+.02,p[-1].z-1.5)],.0016,M('web','#cfc9ba',rough=.5),H,res=2)
        chain(H,[(.04,0,-.02),(.085,-.04,-.1),(.08,-.08,-.17)],[.012,.01,.002],[bo],bo)
    # one hand holds the strings, the other asks for silence
    A=E(T,(-.44,0,1.1),g('armR',(-30,22,0)));blob([((0,0,-.1),(.17,.17,.2)),((0,0,-.34),(.125,.13,.24))],cl,A,vox=.018,nz=.02,nsc=8);F=E(A,(0,0,-.55),g('foreR',(-62,0,0)));blob([((0,0,-.12),(.09,.095,.2)),((0,0,-.38),(.065,.07,.2))],sk,F,vox=.014,nz=.016,nsc=12);H=E(F,(0,0,-.56),(50,0,0));H.scale=(1.35,)*3;hand(H,14,1)
    if P.get('nofinger'):A=E(T,(.44,0,1.1),(-58,-20,0));blob([((0,0,-.1),(.17,.17,.2)),((0,0,-.34),(.125,.13,.24))],cl,A,vox=.018,nz=.02,nsc=8);F=E(A,(0,0,-.55),(-44,0,0));blob([((0,0,-.12),(.09,.095,.2)),((0,0,-.38),(.065,.07,.2))],sk,F,vox=.014,nz=.016,nsc=12);H=E(F,(0,0,-.56),(10,0,0));H.scale=(1.35,)*3;hand(H,16,0)
    else:
        A=E(T,(.44,0,1.1),(0,0,0));el=Vector((.2,-.34,-.36));w=Vector((-.33,-.62,.06));blob([((.03,-.05,-.06),(.17,.17,.19)),(tuple(el*.6),(.13,.14,.16)),(tuple(el),(.11,.11,.11))],cl,A,vox=.018,nz=.02,nsc=8);blob([(tuple(el.lerp(w,t/6)),(.095-.006*t,.095-.006*t,.085-.005*t)) for t in range(7)],sk,A,vox=.014,nz=.016,nsc=12);blob([(tuple(w),(.06,.045,.07))],bo,A,vox=.009)
        chain(A,[tuple(w),tuple(w+Vector((-.035,-.0,.13))),tuple(w+Vector((-.05,.0,.26))),tuple(w+Vector((-.056,.01,.38)))],[.0135,.012,.0105,.002],[bo,bo,blk],bo)
        for k in range(3):b=w+Vector((.02+.016*k,-.02,.03));chain(A,[tuple(b),tuple(b+Vector((.03,-.06,.08))),tuple(b+Vector((.03,-.1,-.0))),tuple(b+Vector((.02,-.05,-.05)))],[.012,.011,.0095,.004],[bo],bo)
    N1=E(T,(0,-.02,1.28),g('neck'));blob([((0,0,-.02),(.24,.22,.12)),((0,-.05,.05),(.18,.17,.08))],sk,N1,vox=.014,nz=.014,nsc=10);lf=P.get('lift',0)
    if lf:blob([((0,-.05-.16*lf*t/6,.05+lf*t/6),(.13-.05*math.sin(t/6*math.pi),.12-.04*math.sin(t/6*math.pi),.09)) for t in range(7)],sk,N1,vox=.014,nz=.014,nsc=12)
    Hd=HD[0]=E(N1,(0,-.07-.22*min(1,lf*2),.2+lf),g('head',(4,-11,0)));Hd.scale=(1.45,1.35,1.3)
    if not P.get('noface'):
        vd=emit('hole0','#000000',0);blob([((0,0,.12),(.135,.14,.2)),((0,-.03,-.03),(.11,.115,.14))],vd,Hd,vox=.012)
        # there is no face. There are two eyes that do not blink, and a grin
        gl=bpy.data.materials.new('grin');gl.use_nodes=True;gl.node_tree.nodes.clear();q_=N(gl.node_tree);ob=q_('TexCoord').outputs['Object'];g1=q_.rng(q_.nz(q_('Mapping',{'Vector':ob,'Scale':(60,60,9)}).outputs[0],1.,6,.7),.3,.75,.25,1.);g2=q_.rng(q_.nz(ob,45,5,.7),.35,.7,.45,1.);q_('OutputMaterial',{0:q_('Emission',{0:q_.mix(g1,hx('#5a5f58'),hx('#d4d8cc')),1:q_.math('MULTIPLY',q_.math('MULTIPLY',g1,g2),P.get('glow9',1.0))})})
        Y=lambda x,z:-.147*math.sqrt(max(.05,1-(x/.145)**2-((z-.06)/.27)**2))-.008
        for s in(-1,1):
            ex,ez=s*.062,.165+(.006 if s>0 else 0);e=E(Hd,(ex,Y(ex,ez)+.012,ez),(0,s*-7,s*16));ell((.037,.014,.027),gl,e);ell((.0215,.012,.0215),vd,e,(-s*.001,-.0065,.0));ell((.05,.02,.03),vd,e,(0,-.002,.0455));ell((.05,.02,.03),vd,e,(0,-.002,-.0475));ell(.0022,emit('hushp','#ffffff',20),e,(.005,-.0185,.006),seg=8)
        m=13;rt=random.Random(11)
        for i in range(m):
            u=(i-(m-1)/2)/((m-1)/2);x=.112*u;zt=-.035+.088*u*u;h=.078*(1-.55*u*u)*rt.uniform(.9,1.08);w=.0205*(1-.3*abs(u));z=zt-h/2;y=Y(x,z)
            t=E(Hd,(x,y,z),(0,-u*30,math.degrees(math.asin(max(-.95,min(.95,x/.15))))));blob([((0,0,h*.2),(w*.46,.006,h*.3)),((0,0,0),(w*.47,.006,h*.42)),((w*.12,0,-h*.2),(w*.32,.006,h*.28)),((-w*.14,0,-h*.18),(w*.3,.006,h*.28))],gl,t,vox=.0026,sm=2)
        # somebody sewed it shut once
        for i in range(8):u=-.9+.255*i;x=.112*u;zt=-.035+.088*u*u;y=Y(x,zt)-.006;tube([(x,y+.004,zt+.022),(x+.003,y-.004,zt+.004),(x+rt.uniform(-.006,.006),y-.008,zt-.02),(x+rt.uniform(-.014,.014),y-.004,zt-.05-.05*rt.random())],.0021,st,Hd,res=2)
    C=E(Hd,(.0,.02,.29),(-6,10,0));cyl(.2,.2,.014,cl,C,(0,0,0),seg=56);cyl(.125,.15,.38,cl,C,(0,0,.19),seg=56);cyl(.1275,.1315,.05,rd,C,(0,0,.035),seg=56);tor(.2,.01,cl,C,(0,0,0));tube([(.1,-.09,.03),(.14,-.1,.2),(.12,-.08,.34)],[.004,.02,.003],M('feath3','#3a3430',rough=.9),C)
    q=random.Random(6);hr=M('whair','#1a1c1a','#0c0e0d',rough=.15,coat=.8,bump=.2)
    for i in range(26):a=q.choice((-1,1))*q.uniform(.9,2.6);x,y=.13*math.sin(a),.03+.1*abs(math.cos(a));tube([(x,y,.28),(x*1.15,y,.1),(x*1.25,y-.01,-.1),(x*1.4+q.uniform(-.03,.03),y-.03,-.25-.3*q.random())],[.007,.007,.005,.0008],hr,Hd,res=2)
    return r
NM=dict(brass=n_brass,pearl=n_pearl,patch=n_patch,diver=n_diver,spindle=n_spindle,morrow=n_morrow,knell=n_knell,silas=n_silas,elizabeth=n_eliz)
