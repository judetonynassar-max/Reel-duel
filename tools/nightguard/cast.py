from lib import *
rnd=random.Random(7);HD=[None]
def eye(p,loc,r,col='#ffd08a',k=6,white='#cfc6b0'):
    ell(r,M('eyew'+white,white,rough=.12,coat=1,grime=.2,bump=0),p,loc);d=Vector(loc)
    ell((r*.55,r*.16,r*.55),M('iris','#14100c',rough=.08,coat=1,bump=0,grime=0),p,(loc[0],loc[1]-r*.9,loc[2]));ell((r*.2,r*.08,r*.2),emit('pin'+col,col,k),p,(loc[0],loc[1]-r*1.03,loc[2]))
def bolts(p,n,rad,z,m,r=.012,ax='z',sx=1,sy=1,a0=0,arc=360):
    for i in range(n):
        a=R(a0+arc*i/n);c,s=math.cos(a)*rad*sx,math.sin(a)*rad*sy;ell((r,r,r),m,p,(c,s,z) if ax=='z' else (c,z,s),seg=10)
def rig(P,**d):
    return lambda k,x=(0,0,0):P.get(k,d.get(k,x))
# ================================================= CAPTAIN BRASS
def brass(P={},loc=(0,0,0),yaw=0):
    g=rig(P);root=E(None,loc,(0,0,yaw))
    coat=M('coat','#1a2740','#101a2e',rough=.85,fab=1,wear=.42,under='#4a3b2c',stain=.5,stc='#3a2a18',salt=.55,sheen=.3);gold=M('gold','#b98a3a','#7c5a22',rough=.38,metal=1,wear=.35,under='#2f4a38',um=.3,bump=.25);skin=M('bskin','#6e5546','#4a382e',rough=.5,crack=.9,crs=7,wear=.32,under='#241a16',stain=.5,stc='#1e1612',bump=.6,bs=26,grime=.8)
    pad=M('bpad','#8b7060','#6a5245',rough=.45,crack=.6,crs=9,stain=.5,bump=.7,bs=40,grime=.7);dark=M('bdark','#0c0b0b',rough=.35,bump=.3);steel=M('steel','#8d8d88','#55524c',rough=.32,metal=1,wear=.3,under='#4a2c1a',um=.4,bump=.3);ivory=M('ivory','#c9b98e','#9d865a',rough=.3,crack=1,crs=16,coat=.4,stain=.7,stc='#4a2f16',grime=.8);white=M('capw','#b9b3a0','#8d8672',rough=.9,fab=.8,stain=.8,stc='#4a3a22',salt=.2);boot=M('boot','#15120f','#26201a',rough=.35,wear=.35,under='#4c3a28',bump=.5)
    for s in(-1,1):
        L=E(root,(s*.2,0,.72),g('leg'+('R' if s<0 else 'L')))
        blob([((0,0,0),(.2,.21,.2)),((0,0,-.25),(.17,.18,.25)),((0,-.01,-.45),(.16,.17,.16))],coat,L,nz=.014,nsc=7);blob([((0,-.03,-.6),(.13,.16,.14)),((0,-.12,-.66),(.12,.2,.075))],boot,L,vox=.014,nz=.005)
    H=E(root,(0,0,.78),g('hips'));T=E(H,(0,0,.1),g('torso'))
    blob([((0,-.02,.16),(.49,.43,.42)),((0,0,.55),(.42,.33,.36)),((-.3,0,.68),(.2,.2,.19)),((.3,0,.68),(.2,.2,.19)),((0,.02,.0),(.44,.38,.3))],coat,T,vox=.022,sm=7,nz=.022,nsc=5)
    def front(x,z):
        b=0
        for c,r in(((0,-.02,.16),(.49,.43,.42)),((0,0,.55),(.42,.33,.36))):
            q=1-((x-c[0])/r[0])**2-((z-c[2])/r[2])**2
            if q>0:b=min(b,c[1]-r[1]*math.sqrt(q))
        return b
    for s in(-1,1):
        for i in range(4):
            x,z=s*(.13+.02*i),.02+.155*i;y=front(x,z)
            if (s,i)!=(1,1):cyl(.03,.026,.016,gold,T,(x,y-.008,z),(90+(z-.25)*-40,0,x*60),b=.005);tor(.02,.004,gold,T,(x,y-.018,z),(90,0,0))
        tube([(s*.05,front(s*.05,.78)-.0,.8),(s*.16,front(s*.16,.62)-.01,.62),(s*.06,front(.06,.44)-.012,.44)],[.02,.045,.012],coat,T)
    tube([(0.02,front(0,z)-.004,z) for z in(-.12,0,.15,.3,.45)],.008,dark,T)
    tor(.455,.034,boot,T,(0,-.02,.1),sx=1.05,sy=.94);box((.12,.03,.1),gold,T,(0,-.46,.1),b=.01);box((.07,.034,.05),dark,T,(0,-.463,.1))
    for s in(-1,1):
        ell((.19,.15,.045),gold,T,(s*.36,0,.83),(0,s*22,0))
        for i in range(22):
            a=R(-115+230*i/21);x=s*(.36+.17*math.cos(a));y=.145*math.sin(a);z=.83-.07*(math.cos(a))-.02;tube([(x,y,z),(x+s*.012+rnd.uniform(-.006,.006),y,z-.05),(x+s*.01,y+rnd.uniform(-.01,.01),z-.1)],.0075,gold,T,res=3)
        A=E(T,(s*.43,0,.7),g('arm'+('R' if s<0 else 'L'),(0,-s*10,0)))
        blob([((0,0,0),(.155,.16,.16)),((s*.03,0,-.16),(.125,.13,.17)),((s*.03,0,-.3),(.115,.12,.1))],coat,A,nz=.014,nsc=8);ell(.075,steel,A,(s*.03,0,-.41));cyl(.05,.05,.24,steel,A,(s*.03,0,-.41),(0,90,0),b=.01)
        F=E(A,(s*.03,0,-.42),g('fore'+('R' if s<0 else 'L'),(-22,0,0)));cyl(.028,.028,.2,steel,F,(-.035,0,-.08));cyl(.028,.028,.2,steel,F,(.035,0,-.08));blob([((0,0,-.18),(.115,.12,.1)),((0,0,-.33),(.13,.135,.12))],coat,F,nz=.012)
        for k in(0,1,2):tor(.132-.004*k,.009,gold,F,(0,0,-.4+.04*k))
        blob([((0,0,-.47),(.085,.1,.08)),((0,-.03,-.56),(.07,.11,.09)),((-.05,-.05,-.67),(.032,.04,.1),(10,8,0)),((0,-.06,-.69),(.034,.04,.11),(12,0,0)),((.05,-.05,-.67),(.032,.04,.1),(10,-8,0)),((-s*.085,-.05,-.55),(.03,.035,.075),(0,s*35,0))],skin,F,vox=.011,sm=4,nz=.006,nsc=14)
        for k in(-1,0,1):cyl(.014,.002,.06,ivory,F,(k*.055,-.085,-.775),(160,0,0),seg=10)
    N1=E(T,(0,-.02,.8),g('neck'));blob([((0,0,.04),(.3,.28,.12)),((0,-.02,.13),(.28,.26,.1))],skin,N1,nz=.02,nsc=6);tor(.31,.035,coat,N1,(0,0,-.01))
    Hd=HD[0]=E(N1,(0,-.05,.26),g('head'))
    blob([((0,.03,.1),(.27,.27,.25)),((0,-.06,.02),(.27,.25,.17)),((-.13,-.25,-.045),(.165,.14,.125),(0,-14,0)),((.13,-.25,-.045),(.165,.14,.125),(0,14,0)),((0,-.25,.06),(.09,.13,.09)),((-.13,-.2,.18),(.1,.07,.05),(0,18,0)),((.13,-.2,.18),(.1,.07,.05),(0,-18,0))],skin,Hd,vox=.011,sm=4,dents=[((-.125,-.26,.1),.085,(0,.09,0)),((.125,-.26,.1),.085,(0,.09,0)),((0,-.4,-.05),.05,(0,.04,0))],nz=.016,nsc=8)
    blob([((-.13,-.3,-.055),(.14,.115,.105),(0,-14,0)),((.13,-.3,-.055),(.14,.115,.105),(0,14,0))],pad,Hd,vox=.01,sm=3,nz=.012,nsc=12)
    ell((.062,.045,.042),dark,Hd,(0,-.395,.035));
    for s in(-1,1):
        ell((.018,.02,.014),M('hole','#020202',rough=.9,bump=0),Hd,(s*.026,-.432,.03));eye(Hd,(s*.122,-.212,.098),.046,P.get('eyec','#ffb45a'),P.get('eyek',14))
        blob([((s*.122,-.212,.118),(.058,.058,.045))],skin,Hd,vox=.008,sm=2,rot=(0,0,0),cut=lambda v:v.z<.112);tor(.05,.009,dark,Hd,(s*.122,-.222,.098),(90,0,0))
        L=.52 if s<0 else .33
        tube([(s*.085,-.3,-.1),(s*.1,-.37,-.16-L*.15),(s*.115,-.41,-.16-L*.5),(s*.1,-.43,-.16-L*.82),(s*.085,-.41,-.16-L)],[.03,.04,.036,.026,.006 if s<0 else .022],ivory,Hd);tor(.043,.012,steel,Hd,(s*.088,-.32,-.125),(25,0,0));tor(.042,.008,gold,Hd,(s*.113,-.405,-.28),(12,0,0))
        for i in range(17):
            a,b=rnd.random(),rnd.random();x=s*(.05+.17*a);z=-.01-.11*b;y=-.3-.1*math.sqrt(max(0,1-((a-.35)/.75)**2));ell(.0065,dark,Hd,(x,y+.004,z),seg=8);q=rnd.uniform(.12,.25);tube([(x,y,z),(x+s*q*.5,y-.06,z-.01),(x+s*q,y-.05,z-q*rnd.uniform(.2,.7))],[.0032,.0026,.0008],dark,Hd,res=2)
    J=E(Hd,(0,-.02,-.1),P.get('jaw',(8,0,0)));blob([((0,-.12,-.075),(.17,.19,.07)),((0,-.24,-.07),(.12,.09,.06))],skin,J,vox=.012,sm=3,nz=.01,dents=[((0,-.18,0),.13,(0,0,-.07))]);ell((.13,.16,.03),M('gum','#3a0f0f','#1c0707',rough=.18,coat=.8,bump=.5),J,(0,-.16,-.045));cyl(.035,.035,.34,steel,J,(0,0,-.02),(0,90,0),b=.008)
    for i in range(9):
        a=R(-75+150*i/8);cyl(.017,.012,.055,ivory,J,(.115*math.sin(a),-.16-.12*math.cos(a),-.02),(rnd.uniform(-10,10),rnd.uniform(-10,10),0),seg=10,b=.004);cyl(.013,.017,.05,ivory,Hd,(.1*math.sin(a),-.18-.1*math.cos(a),-.135),(rnd.uniform(-10,10),rnd.uniform(-8,8),0),seg=10)
    ell((.15,.18,.08),M('throat','#050303',rough=.6,bump=0),Hd,(0,-.1,-.1))
    C=E(Hd,(.02,.02,.27),(-7,9,0));cyl(.245,.255,.1,coat,C,(0,0,.02),seg=48);cyl(.262,.345,.1,white,C,(0,0,.12),seg=48);blob([((0,0,.17),(.35,.35,.055))],white,C,vox=.016,nz=.02,nsc=5);tor(.345,.014,coat,C,(0,0,.165));tor(.256,.014,gold,C,(0,0,-.01));tor(.257,.014,gold,C,(0,0,.06))
    b=blob([((0,-.24,-.02),(.235,.17,.022),(14,0,0))],boot,C,vox=.009,sm=2,cut=lambda v:v.y>-.2)
    K=E(C,(0,-.285,.115),(70,0,0));cyl(.05,.05,.012,gold,K);tor(.045,.008,gold,K,(0,0,.014));
    for i in range(8):a=R(45*i);tube([(0,0,.014),(.066*math.cos(a),.066*math.sin(a),.014)],.005,gold,K)
    ell(.014,gold,K,(0,0,.016));return root
# ================================================= PEARL
def feather(L,W,m,p,loc,rot,bend=.15):
    bm=bmesh.new();n=7;rows=[]
    for i in range(n+1):
        t=i/n;w=W*math.sin(math.pi*min(1,.12+t*.86))**.6*(1 if i<n else .1);z=-L*t;y=-bend*L*t*t;rows.append([bm.verts.new((x*w,y+abs(x)*w*.25,z+rnd.uniform(-.008,.008))) for x in(-1,-.5,0,.5,1)])
    for a,b in zip(rows,rows[1:]):
        for j in range(4):
            if rnd.random()>.05:bm.faces.new((a[j],a[j+1],b[j+1],b[j]))
    return fin(bm,m,p,loc,rot)
def pearl(P={},loc=(0,0,0),yaw=0):
    P={'nk':(.1,-.14,-.1),'head':(16,-10,-10),'jaw':(20,0,0),**P};g=rig(P);root=E(None,loc,(0,0,yaw));ext=P.get('ext',0)
    por=M('porc','#d9d6cc','#bdb8a8',rough=.12,coat=1,crack=1,crs=7,stain=.35,stc='#4a4232',grime=.9,bump=.05);fe=M('feath','#a8a294','#6d675a',rough=.85,stain=.9,stc='#2e281e',bump=.5,bs=90,grime=.6);fe2=M('feath2','#7d776a','#3f3a31',rough=.9,stain=.8,stc='#1e1a14',bump=.5,bs=90);gold=M('gold','#b98a3a','#7c5a22',rough=.38,metal=1,wear=.35,under='#2f4a38',um=.3,bump=.25);steel=M('steel','#8d8d88','#55524c',rough=.32,metal=1,wear=.3,under='#4a2c1a',um=.4,bump=.3);blk=M('pblk','#0b0b0c',rough=.2,coat=.6,bump=.1);beak=M('beak','#a5532a','#7a3518',rough=.25,coat=.7,crack=.8,crs=14,wear=.3,under='#d0c8b8',grime=.8)
    for s in(-1,1):
        L=E(root,(s*.15,.05,.82),g('leg'+('R' if s<0 else 'L')));ell(.05,gold,L);cyl(.026,.026,.4,steel,L,(0,.03,-.2),(-8,0,0));ell(.045,gold,L,(0,.06,-.4));cyl(.02,.02,.4,steel,L,(0,.03,-.59),(8,0,0));
        for a in(-28,0,28):tube([(0,0,-.78),(.1*math.sin(R(a)),-.12,-.79),(.2*math.sin(R(a)),-.25,-.81)],[.022,.018,.008],gold,L)
        cyl(.05,.05,.03,gold,L,(0,0,-.79))
    B=E(root,(0,.03,1.08),g('body'));solid(blob([((0,.02,0),(.31,.42,.28)),((0,-.22,.1),(.23,.22,.24)),((0,.33,.05),(.2,.24,.17))],por,B,vox=.016,sm=6,cut=lambda v:(v-Vector((-.1,-.36,.02))).length+.05*noise.noise(v*9)<.15 or (v-Vector((.2,-.3,.16))).length+.06*noise.noise(v*11)<.09),.014)
    ell((.25,.34,.22),blk,B,(0,0,0));tor(.13,.012,gold,B,(-.08,-.3,.02),(80,0,-15));[cyl(.05-.01*i,.05-.01*i,.02,gold,B,(-.14+.07*i,-.315,-.03+.05*(i%2)),(80,0,-15),seg=14) for i in range(3)];[tube([(-.16+.05*i,-.33,.1),(-.14+.05*i,-.4,0),(-.17+.06*i,-.35-.03*i,-.14-.05*i)],.008,M('wire%d'%(i%2),('#7a1a16','#1a1a1a')[i%2],rough=.5),B) for i in range(5)]
    tor(.27,.012,gold,B,(0,-.1,.05),(70,0,0),sx=1.05,sy=1)
    for s in(-1,1):
        W=E(B,(s*.25,-.08,.16),g('wing'+('R' if s<0 else 'L'),(0,-s*38,-s*10)))
        blob([((s*.05,.05,-.02),(.07,.24,.15),(0,0,s*6))],por,W,vox=.014,sm=3)
        for r in range(5):
            for i in range(9):feather(.3+.09*r+rnd.uniform(-.05,.09),.045+.005*r,fe if rnd.random()>.3 else fe2,W,(s*(.125-.008*r+rnd.uniform(0,.01)),-.12+i*.05+r*.02,.08-.075*r),(38+r*5+rnd.uniform(-12,12),s*rnd.uniform(-8,10),s*(8+rnd.uniform(-8,8))))
    for i in range(15):feather(rnd.uniform(.3,.45),.045,fe if i%3 else fe2,B,(rnd.uniform(-.12,.12),.45,.06),(100+rnd.uniform(-18,24),0,(i-7)*6),-.1)
    for i in range(230):
        a=rnd.uniform(-.5,3.64) if i>70 else rnd.uniform(0,6.28);e=rnd.uniform(-.5,1.1);d=Vector((math.cos(a)*math.cos(e),math.sin(a)*math.cos(e),math.sin(e)));p=Vector((d.x*.315,d.y*.43+.02,d.z*.29))
        if i<=70:p=Vector((.16*math.cos(a),-.27+.14*math.sin(a),.27-.06*rnd.random()));e=.9
        feather(rnd.uniform(.13,.24),.034,fe if rnd.random()>.45 else fe2,B,p,(38-20*e+rnd.uniform(-14,14),rnd.uniform(-10,10),math.degrees(a)+90),.3)
    nk=g('nk',(0,0,0));bx,by,bz=nk
    pts=[Vector((0,-.28,.22)),Vector((bx*.1,-.42,.42+ext*.15)),Vector((bx*.5,-.36+by*.3,.66+ext*.45)),Vector((bx*.9,-.28+by*.7,.88+ext*.8)),Vector((bx,-.36+by,1.02+ext+bz))]
    def cr(t):
        q=min(3.9999,t*4);i=int(q);f=q-i;p0=pts[max(0,i-1)];p1=pts[i];p2=pts[i+1];p3=pts[min(4,i+2)];return .5*((2*p1)+(p2-p0)*f+(2*p0-5*p1+4*p2-p3)*f*f+(3*p1-p0-3*p2+p3)*f**3)
    tube([cr(i/24) for i in range(25)],.038,steel,B);ln=sum((cr(i/40)-cr((i+1)/40)).length for i in range(40));n=int(ln/.072)
    for i in range(n):
        t=(i+.5)/n;a,b=cr(max(0,t-.01)),cr(min(1,t+.01));q=(b-a).to_track_quat('Z','Y').to_euler();rot=[math.degrees(x) for x in q];r=.098-.036*t
        cyl(r,r*.86,.054,por,B,cr(t),rot,b=.008);tor(r*.93,.006,gold,B,cr(t)-(b-a).normalized()*.03,rot)
    Hd=HD[0]=E(B,pts[4],g('head',(0,0,0)));Hd.scale=(1.55,)*3
    hole=lambda v:(v-Vector((.1,-.1,.06))).length<.062
    solid(blob([((0,-.02,.05),(.108,.15,.11)),((0,-.13,.02),(.078,.1,.07))],por,Hd,vox=.008,sm=4,cut=hole),.008);ell((.085,.11,.085),blk,Hd,(0,-.02,.05))
    for i in range(4):cyl(.026-.004*i,.026-.004*i,.012,gold,Hd,(.07,-.09+.03*i,.05+.02*(i%2)),(0,90,0),seg=12)
    for s in(-1,1):
        blob([((s*.056,-.105,.07),(.046,.05,.046))],blk,Hd,vox=.006,sm=2);blob([((s*.056,-.128,.082),(.04,.042,.03),(0,s*22,0))],por,Hd,vox=.005,sm=1,cut=lambda v,s=s:v.z<.084+.25*(abs(v.x)-.056));eye(Hd,(s*.056,-.128,.072),.029,P.get('eyec','#e8f4ff'),P.get('eyek',9),'#cfc9b4')
    blob([((0,-.2,.012),(.05,.07,.034)),((0,-.29,-.004),(.038,.1,.021)),((0,-.38,-.02),(.026,.07,.014)),((0,-.19,.045),(.026,.035,.028))],beak,Hd,vox=.006,sm=3);ell((.03,.03,.026),blk,Hd,(0,-.19,.058))
    J=E(Hd,(0,-.12,-.02),P.get('jaw',(6,0,0)));blob([((0,-.08,-.012),(.044,.09,.014)),((0,-.19,-.014),(.024,.07,.01))],beak,J,vox=.006,sm=2);ell((.03,.1,.006),M('gum','#3a0f0f','#1c0707',rough=.18,coat=.8,bump=.5),J,(0,-.1,.002))
    tt=M('tooth','#d8cfb4','#a8946a',rough=.25,coat=.5,grime=.7,bump=.1)
    for s in(-1,1):
        for i in range(8):cyl(.006,.001,.024,tt,J,(s*(.036-.003*i),-.05-.024*i,.008),seg=6);cyl(.001,.006,.022,tt,Hd,(s*(.036-.003*i),-.18-.022*i,-.02),seg=6)
    C=E(Hd,(.012,.0,.145),(-10,12,0));cyl(.078,.084,.03,gold,C,seg=40,cap=False);tor(.08,.007,gold,C,(0,0,-.014));tor(.084,.007,gold,C,(0,0,.016))
    for i in range(9):
        a=R(40*i);h=.085 if i%2==0 else .055
        if i!=4:cyl(.017,.002,h,gold,C,(.084*math.cos(a),.084*math.sin(a),.016+h/2),(0,8*math.cos(a),0),seg=4);ell(.011,por,C,(.088*math.cos(a),.088*math.sin(a),.02+h),seg=12)
    return root
# ================================================= PATCH
def fur(o,n,L,m2,rough=.06,seed=1,kids=12):
    o.data.materials.append(m2);md=o.modifiers.new('f','PARTICLE_SYSTEM');ps=md.particle_system;s=ps.settings;s.type='HAIR';s.count=n;s.hair_length=L;s.hair_step=3;s.render_step=3;s.child_type='INTERPOLATED';s.rendered_child_count=kids;s.child_length=1;s.roughness_1=.012;s.roughness_2=rough;s.roughness_endpoint=.02;s.clump_factor=.55;s.material=2;s.root_radius=.9;s.tip_radius=.1;s.radius_scale=.0022;ps.seed=seed;s.use_advanced_hair=True;s.normal_factor=.012;s.tangent_factor=.0;s.factor_random=.006;s.object_align_factor=(0,.004,-.014);return o
def patch(P={},loc=(0,0,0),yaw=0,hair=1):
    g=rig(P);root=E(None,loc,(0,0,yaw))
    base=M('pfur','#3b3733','#272421',rough=.95,bump=1,bs=60,wear=.28,under='#7a6a55',ur=1);hg=M('hairg','#6a645c','#3b3631',rough=.6,grime=0,bump=0);hd=M('haird','#141210','#0c0b0a',rough=.55,grime=0,bump=0);hw=M('hairw','#a39a88','#7f7767',rough=.6,grime=0,bump=0)
    steel=M('steel','#8d8d88','#55524c',rough=.32,metal=1,wear=.3,under='#4a2c1a',um=.4,bump=.3);red=M('pred','#8f1f1a','#6a1512',rough=.35,coat=.4,wear=.5,under='#6b4a32',um=.2,stain=.4,bump=.15);gold=M('tok','#c79a3e','#8a6424',rough=.3,metal=1,bump=.3,grime=.3);blk=M('pblk','#0b0b0c',rough=.2,coat=.6,bump=.1);ivory=M('ivory','#c9b98e','#9d865a',rough=.3,crack=1,crs=16,coat=.4,stain=.7,stc='#4a2f16',grime=.8)
    F=lambda o,n,L,m=hg,**k:fur(o,int(n*hair),L,m,**k) if hair else o
    for s in(-1,1):
        L=E(root,(s*.14,.04,.52),g('leg'+('R' if s<0 else 'L'),(-22,0,0)))
        if s>0:F(blob([((0,0,-.05),(.11,.12,.16)),((0,.01,-.2),(.08,.085,.12))],base,L,nz=.01),900,.045)
        else:cyl(.035,.03,.3,steel,L,(0,0,-.12),b=.006);F(blob([((0,0,0),(.11,.12,.09))],base,L,nz=.01),400,.045)
        ell(.045,steel,L,(0,.01,-.28));S=E(L,(0,.01,-.28),g('shin'+('R' if s<0 else 'L'),(40,0,0)));cyl(.022,.018,.24,steel,S,(0,0,-.11));cyl(.01,.01,.2,steel,S,(0,.035,-.1))
        Ft=E(S,(0,0,-.22),(-18,0,0));box((.1,.2,.045),steel,Ft,(0,-.05,0),b=.015)
        for k in(-1,0,1):cyl(.014,.002,.07,blk,Ft,(k*.034,-.175,-.008),(95,0,0),seg=10)
    B=E(root,(0,0,.56),g('body',(16,0,0)))
    F(blob([((0,.05,.1),(.2,.17,.19)),((0,.06,.36),(.215,.165,.22)),((-.15,.03,.46),(.1,.1,.09)),((.15,.03,.46),(.1,.1,.09))],base,B,nz=.014,nsc=8,cut=lambda v:v.y<-.03 and abs(v.x)<.15 and .07<v.z<.45),4200,.05,seed=3)
    ell((.16,.12,.2),blk,B,(0,.05,.25))
    D=E(B,(0,-.1,.26),(0,0,0));box((.3,.17,.36),red,D,b=.03);box((.2,.02,.15),blk,D,(0,-.082,.07),b=.008);box((.21,.008,.16),glass('pglass',dirt=.35,crack=9),D,(0,-.096,.07),b=.002)
    for i in range(34):cyl(.019,.019,.005,gold,D,(rnd.uniform(-.08,.08),-.088-rnd.random()*.004,.01+.1*rnd.random()**1.7),(rnd.uniform(40,130),rnd.uniform(-60,60),0),seg=16)
    for x in(-.1,.1):tube([(x,-.1,-.01),(x,-.1,.15)],.007,steel,D)
    tube([(-.1,-.1,.15),(.1,-.1,.15)],.007,steel,D);tube([(-.1,-.1,-.01),(.1,-.1,-.01)],.007,steel,D);box((.1,.03,.055),blk,D,(0,-.085,-.1),b=.008);box((.11,.05,.012),steel,D,(0,-.105,-.13),b=.003);cyl(.03,.03,.02,steel,D,(.105,-.095,-.06),(90,0,0));tube([(.105,-.1,-.06),(.105,-.13,-.06),(.145,-.135,-.02)],.007,steel,D);ell(.014,red,D,(.147,-.137,-.016))
    for k in range(3):cyl(.019,.019,.005,gold,D,(-.02+.025*k,-.12,-.122),(8*k,10,0),seg=16)
    for s in(-1,1):
        A=E(B,(s*.22,.03,.47),g('arm'+('R' if s<0 else 'L'),(-28,-s*12,0)));F(blob([((0,0,0),(.085,.085,.085)),((s*.012,0,-.13),(.06,.062,.13))],base,A,nz=.01,nsc=12),900,.045,seed=5)
        Fo=E(A,(s*.014,0,-.27),g('fore'+('R' if s<0 else 'L'),(-52,0,0)));ell(.042,steel,Fo);cyl(.015,.013,.34,steel,Fo,(-.018,0,-.17));cyl(.015,.013,.34,steel,Fo,(.018,0,-.17));tube([(0,.02,0),(.02,.05,-.12),(-.01,.02,-.3)],.006,red,Fo);F(blob([((0,0,-.05),(.05,.052,.06))],base,Fo),250,.035,seed=8)
        H=E(Fo,(0,0,-.36),g('hand'+('R' if s<0 else 'L'),(20,0,0)));box((.1,.035,.09),steel,H,(0,0,-.02),b=.012);cu=P.get('curl',18)
        for k in range(4):
            q=E(H,((k-1.5)*.03,-.002,-.065),(-cu*.5,(k-1.5)*-9*1,0))
            for j,l in enumerate((.1,.085,.07)):
                cyl(.0115-.002*j,.009-.002*j,l,steel if j<2 else blk,q,(0,0,-l/2),seg=12)
                if j<2:ell(.0135-.002*j,steel,q,(0,0,-l),seg=12);q=E(q,(0,0,-l),(-cu*(1+.25*j),0,0))
                else:cyl(.009,.001,.05,blk,q,(0,-.004,-l-.02),(172,0,0),seg=8)
        q=E(H,(-s*.055,-.01,-.03),(-20,s*48,0));cyl(.011,.009,.07,steel,q,(0,0,-.035));q=E(q,(0,0,-.07),(-25,0,0));cyl(.009,.001,.07,blk,q,(0,0,-.03),(180,0,0),seg=10)
    N1=E(B,(0,.0,.56),g('neck',(-8,0,0)));cyl(.05,.045,.16,steel,N1,(0,0,.02));[tor(.055,.01,blk,N1,(0,0,-.02+.03*i)) for i in range(4)]
    Hd=HD[0]=E(N1,(0,-.03,.17),g('head'))
    def face(n,c,sep,ob):
        x=n.math('ABSOLUTE',sep[0]);k=n.math('MULTIPLY',n.rng(sep[1],-.02,-.07),n.math('MULTIPLY',n.rng(sep[2],-.05,-.015),n.rng(sep[2],.085,.055)));c=n.mix(k,c,hx('#0e0c0b'));w=n.math('MULTIPLY',n.rng(sep[1],-.03,-.08),n.math('MAXIMUM',n.rng(sep[2],.065,.095),n.math('MULTIPLY',n.rng(sep[2],-.03,-.06),n.rng(x,.0,.03))));return n.mix(w,c,hx('#b5ab97'))
    hf=M('hairf','#6a645c','#48423c',rough=.6,grime=0,bump=0,zmask=face);bf=M('bfaceb','#3b3733','#272421',rough=.9,bump=1,bs=60,zmask=face)
    F(blob([((0,.02,.04),(.175,.15,.14)),((-.11,-.02,.01),(.085,.09,.075)),((.11,-.02,.01),(.085,.09,.075))],bf,Hd,vox=.01,sm=4,dents=[((-.073,-.13,.04),.055,(0,.06,0)),((.073,-.13,.04),.055,(0,.06,0)),((0,-.3,-.04),.16,(0,0,.0))]),5200,.017,hf,seed=11,rough=.02)
    sn=M('snout','#2a211d','#16110f',rough=.42,crack=1,crs=14,wear=.45,under='#8a7f70',um=.6,ur=.35,bump=.7,bs=50);blob([((0,-.13,.0),(.075,.13,.058)),((-.03,-.235,-.008),(.038,.05,.034)),((.03,-.235,-.008),(.038,.05,.034))],sn,Hd,vox=.007,sm=3,nz=.006,nsc=18)
    ell((.032,.026,.024),blk,Hd,(0,-.285,.016));blob([((.105,-.09,.0),(.05,.04,.055))],steel,Hd,vox=.008,sm=1,nz=.01,nsc=20);[tube([(.07+.02*k,-.13,.035),(.08+.02*k,-.15,-.01),(.07+.022*k,-.12,-.06)],.004,blk,Hd,res=3) for k in range(3)]
    for s in(-1,1):
        eye(Hd,(s*.073,-.108,.042),.036,P.get('eyec','#ffcf5a'),P.get('eyek',16),'#b8a878');tor(.037,.006,blk,Hd,(s*.073,-.12,.042),(90,0,0))
        if s<0:F(blob([((s*.125,.03,.17),(.055,.03,.07),(0,s*18,0))],base,Hd,vox=.009,dents=[((s*.125,-.02,.18),.05,(0,.03,0))]),500,.025,hd,seed=13)
        else:
            cyl(.03,.026,.03,steel,Hd,(.12,.03,.14),(0,25,0))
            for k in range(4):tube([(.125,.03,.15),(.14+.02*k,.02-.01*k,.2),(.17+.02*k,-.02,.19-.03*k)],.0035,red if k%2 else blk,Hd,res=3)
        for i in range(6):tube([(s*.045,-.21,-.03),(s*.13,-.23,-.03+.012*i),(s*.2,-.2,-.06+.02*i)],[.0014,.0012,.0004],hw,Hd,res=2)
    J=E(Hd,(0,-.03,-.055),P.get('jaw',(24,0,0)));cyl(.02,.02,.16,steel,J,(0,0,0),(0,90,0));blob([((0,-.13,-.025),(.06,.14,.024))],sn,J,vox=.008,dents=[((0,-.1,0),.08,(0,0,-.02))]);ell((.044,.12,.01),M('gum','#3a0f0f','#1c0707',rough=.18,coat=.8,bump=.5),J,(0,-.1,-.01))
    for s in(-1,1):
        for i in range(6):cyl(.009,.001,.046+.012*(i==5),ivory,J,(s*(.048-.005*i),-.09-.029*i,.008),(rnd.uniform(-9,9),0,0),seg=8);cyl(.001,.009,.046+.014*(i==5),ivory,Hd,(s*(.052-.005*i),-.115-.029*i,-.05),(rnd.uniform(-9,9),0,0),seg=8)
    tp=[(0,.2,.5),(.08,.38,.42),(.22,.52,.34),(.36,.5,.4),(.42,.42,.52)]
    for i in range(9):
        t=i/9;k=t*4;a=int(k);f=k-a;c=Vector(tp[a]).lerp(Vector(tp[min(4,a+1)]),f);F(blob([((0,0,0),(.06+.03*math.sin(t*3),)*3)],base,root,c,vox=.014),330,.05,hd if i%2 else hg,seed=20+i)
    return root
# ================================================= THE DIVER
def diver(P={},loc=(0,0,0),yaw=0):
    g=rig(P);root=E(None,loc,(0,0,yaw))
    cop=M('copper','#8a5230','#5b3a26',rough=.4,metal=.9,wear=.55,under='#3f7a68',um=0,ur=.9,bump=.35,bs=22,salt=.35,stain=.5,stc='#1f3a33');rust=M('rust','#5a3a2a','#33241d',rough=.75,metal=.35,wear=.6,under='#8a4318',ur=.95,bump=.8,bs=18,salt=.45,stain=.6,stc='#1c120c');canv=M('canv','#57503e','#39352a',rough=.95,fab=1.2,stain=.9,stc='#171a14',salt=.5,bump=.4);blk=M('rub','#121312','#1c1d1b',rough=.5,bump=.5,salt=.3);brs=M('gold','#b98a3a','#7c5a22',rough=.38,metal=1,wear=.35,under='#2f4a38',um=.3,bump=.25);barn=M('barn','#8f8b7c','#5f5b4f',rough=.95,bump=1,bs=80)
    for s in(-1,1):
        L=E(root,(s*.2,0,.9),g('leg'+('R' if s<0 else 'L')));blob([((0,0,-.05),(.18,.19,.17)),((0,0,-.28),(.15,.16,.16))],canv,L,nz=.02,nsc=8);tor(.155,.025,rust,L,(0,0,-.4));K=E(L,(0,0,-.42),g('shin'+('R' if s<0 else 'L')));blob([((0,.01,-.1),(.15,.155,.16)),((0,0,-.25),(.13,.14,.1))],canv,K,nz=.02,nsc=9);tor(.135,.022,rust,K,(0,0,-.31));blob([((0,-.02,-.37),(.13,.16,.09)),((0,-.13,-.41),(.125,.18,.065))],rust,K,vox=.014,sm=3,nz=.008);box((.25,.4,.05),rust,K,(0,-.08,-.45),b=.015);bolts(K,8,.11,-.36,brs,.013,sy=1.3)
    B=E(root,(0,0,.95),g('body'));blob([((0,0,.1),(.3,.25,.24)),((0,0,.35),(.33,.27,.25))],canv,B,nz=.024,nsc=6);tor(.305,.035,rust,B,(0,0,.06),sy=.85)
    for i in range(5):x=-.2+.1*i;box((.085,.06,.13),rust,B,(x,-.27+abs(x)*.22,.05),b=.014)
    Co=E(B,(0,0,.52));blob([((0,0,.06),(.3,.24,.12)),((-.22,0,.0),(.15,.17,.1)),((.22,0,.0),(.15,.17,.1)),((0,-.1,-.02),(.22,.17,.14))],cop,Co,vox=.016,sm=5,nz=.006);tor(.335,.022,brs,Co,(0,-.02,-.05),sy=.78);bolts(Co,14,.335,-.03,brs,.018,sy=.78);tor(.2,.03,brs,Co,(0,0,.17));bolts(Co,12,.205,.195,brs,.015)
    cyl(.05,.05,.03,brs,Co,(.17,-.2,.02),(72,0,20));ell((.04,.012,.04),emit('gauge','#9fd8b0',.25),Co,(.175,-.222,.026),(-18,0,20))
    for s in(-1,1):
        A=E(B,(s*.34,0,.46),g('arm'+('R' if s<0 else 'L'),(-6,-s*14,0)));ell(.145,rust,A);tor(.145,.018,brs,A,(s*.01,0,-.02),(0,20*s,0));bolts(A,10,.15,-.03,brs,.01);blob([((0,0,-.18),(.115,.12,.12)),((0,0,-.28),(.11,.115,.09))],canv,A,nz=.018,nsc=9);ell(.105,rust,A,(0,0,-.38));F=E(A,(0,0,-.38),g('fore'+('R' if s<0 else 'L'),(-26,0,0)));tor(.105,.016,brs,F,(0,0,-.05));blob([((0,0,-.15),(.105,.11,.12)),((0,0,-.25),(.095,.1,.08))],canv,F,nz=.016,nsc=9);tor(.095,.022,rust,F,(0,0,-.33));cyl(.09,.075,.1,rust,F,(0,0,-.38),b=.015)
        cu=P.get('curl',22)
        for k in range(5 if s>0 else 3):
            n=5 if s>0 else 3;a=R(180/(n-1)*k+180) if n==5 else R(120*k+30);w=.05 if n==5 else .05;q=E(F,(w*math.cos(a),w*math.sin(a)*.8,-.42),(math.degrees(math.sin(a))*-.28,math.degrees(math.cos(a))*-.28,0))
            for j,l in enumerate((.11,.1,.09)):
                cyl(.026-.004*j,.022-.004*j,l,blk if n==5 else rust,q,(0,0,-l/2),b=.004);ell(.027-.004*j,brs if n==3 else blk,q,(0,0,-l),seg=14);q=E(q,(0,0,-l),(-cu if n==5 else -cu*math.sin(a),0 if n==5 else cu*math.cos(a),0))
            cyl(.014,.002,.05,rust,q,(0,0,-.015),(180,0,0),seg=8)
    H=HD[0]=E(Co,(0,0,.4),g('head'))
    solid(blob([((0,0,.0),(.265,.265,.26)),((0,0,-.14),(.2,.2,.12))],cop,H,vox=.013,sm=3,nz=.004,cut=lambda v:v.y<-.1 and (v.x**2+(v.z-.01)**2)<.0255),.012)
    Pf=E(H,(0,-.225,.01));tor(.16,.03,brs,Pf,(0,0,0),(90,0,0));tor(.155,.014,cop,Pf,(0,-.035,0),(90,0,0));bolts(Pf,12,.165,-.028,brs,.015,'y');ell((.15,.055,.15),glass('dglass','#9fc4b4',crack=7,dirt=.22),Pf,(0,.0,0))
    for a in(-.05,.05):tube([(a,-.07,-.145),(a,-.085,0),(a,-.07,.145)],.009,brs,Pf)
    tube([(-.145,-.07,0),(0,-.09,0),(.145,-.07,0)],.009,brs,Pf)
    ell((.19,.17,.18),M('murk','#020605',rough=.9,bump=0),H,(0,.05,0));bone=M('bone','#4a5a4c','#2a362e',rough=.35,coat=.6,bump=.6,stain=.9,stc='#0c1410');blob([((0,-.09,.03),(.1,.095,.1)),((0,-.13,-.06),(.06,.06,.06))],bone,H,vox=.008,sm=3,dents=[((-.04,-.18,.03),.045,(0,.07,0)),((.04,-.18,.03),.045,(0,.07,0)),((0,-.19,-.02),.025,(0,.04,0))])
    for s in(-1,1):ell(.0125,emit('dv'+P.get('eyec','#9fffd8'),P.get('eyec','#9fffd8'),P.get('eyek',30)),H,(s*.04,-.168,.03));cyl(.085,.085,.05,brs,H,(s*.25,-.02,.03),(0,90,0),b=.01);ell((.03,.07,.07),glass('dglass','#9fc4b4',crack=7,dirt=.22),H,(s*.275,-.02,.03));[tube([(s*.3,-.02+k,-.04),(s*.3,-.02+k,.1)],.006,brs,H) for k in(-.03,0,.03)]
    l=lamp('POINT',(0,0,0),col='#7fe8c0',e=P.get('glow',.35),size=.03);l.parent=H;l.location=(0,-.19,-.1)
    cyl(.07,.07,.04,brs,H,(0,-.1,.245),(22,0,0),b=.01);cyl(.035,.035,.1,brs,H,(.1,.2,.14),(-50,0,0));cyl(.035,.035,.1,brs,H,(-.1,.2,.14),(-50,0,0))
    tube([(.1,.24,.18),(.16,.42,.2),(.3,.5,-.2),(.28,.4,-.8),(.35,.55,-1.5),(.7,.9,-1.84),(1.2,.7,-1.85)],.032,blk,H);tube([(-.1,.24,.18),(-.2,.36,.1),(-.34,.25,-.25),(-.3,-.05,-.45)],.026,blk,H)
    for i in range(70):
        a=rnd.uniform(0,6.28);z=rnd.uniform(-.3,.25) if i<30 else 0
        if i<30:q=(.262*math.cos(a)*math.sqrt(max(0,1-(z/.27)**2)),.262*abs(math.sin(a))*math.sqrt(max(0,1-(z/.27)**2)),z);par=H
        else:q=(rnd.choice((-1,1))*rnd.uniform(.1,.33),rnd.uniform(-.2,-.12),rnd.uniform(.0,.1));par=Co
        cyl(.014,.006,.016,barn,par,q,(rnd.uniform(-60,60),rnd.uniform(-60,60),0),seg=8)
    return root
ACT=dict(brass=brass,pearl=pearl,patch=patch,diver=diver)
