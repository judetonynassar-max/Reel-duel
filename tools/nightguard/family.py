from toys import *
import toys,cast
def veilm(name,col,op,sc=70,tear=.5):
    """cloth you can see through: a fine net with holes worn into it"""
    if name in MATS:return MATS[name]
    m=bpy.data.materials.new(name);m.use_nodes=True;m.node_tree.nodes.clear();n=N(m.node_tree);ob=n('TexCoord').outputs['Object'];v=n('TexVoronoi',{'Vector':ob,'Scale':float(sc)},feature='DISTANCE_TO_EDGE').outputs[0];net=n.rng(v,.02,.07,1,0);hole=n.rng(n.nz(ob,2.6,5,.7),.5+.1*(1-tear),.56+.1*(1-tear),1,.0);k=n.math('MULTIPLY',n.math('MAXIMUM',net,op),hole)
    d=n('MixShader',{0:.25,1:n('BsdfDiffuse',{0:hx(col)}),2:n('BsdfTranslucent',{0:hx(col)})});n('OutputMaterial',{0:n('MixShader',{0:k,1:n('BsdfTransparent',{0:(1,1,1)}),2:d})});MATS[name]=m;return m
def cloth(p,prof,m,folds=14,amp=.035,a0=0,a1=360,rag=.0,seed=1,sy=1,off=lambda z:0):
    """a hanging cloth: prof is a list of (z, radius); folds deepen towards the hem"""
    bm=bmesh.new();n=160;q=random.Random(seed);ph=q.random()*6;rows=[]
    Z=[];
    for i in range(len(prof)-1):
        for j in range(8):t=j/8;Z.append((prof[i][0]+(prof[i+1][0]-prof[i][0])*t,prof[i][1]+(prof[i+1][1]-prof[i][1])*t))
    Z.append(prof[-1]);top,bot=Z[0][0],Z[-1][0]
    for z,r in Z:
        u=(top-z)/(top-bot);row=[]
        for k in range(n+(a1-a0<360)):
            a=R(a0+(a1-a0)*k/n);w=amp*u*math.sin(a*folds+ph+2*math.sin(a*3))+amp*.5*u*math.sin(a*folds*2.3+1);rr=r+w;zz=z+(rag*(q.random()*.3+.35*math.sin(a*9+ph)+.35*math.sin(a*23)) if u>.97 else 0);row.append(bm.verts.new((rr*math.sin(a),-rr*math.cos(a)*sy+off(u),zz)))
        rows.append(row)
    for A,B in zip(rows,rows[1:]):
        L=len(A)
        for k in range(L-(a1-a0<360)):bm.faces.new((A[k],A[(k+1)%L],B[(k+1)%L],B[k]))
    return fin(bm,m,p,(0,0,0),(0,0,0))
def walrus(Hd,skin,pad,P,nx=1.,tusk=(.5,.5),jaw=8,wh=17,hook=0):
    """the family face: muzzle pads, whiskers, heavy eyes. Returns the jaw"""
    dark=M('bdark','#0c0b0b',rough=.35,bump=.3);ivory=IVO();steel=STL();w=nx
    blob([((0,.03,.1),(.25*w,.26,.26)),((0,-.06,.02),(.25*w,.24,.18)),((-.12*w,-.25,-.045),(.15*w,.14,.125),(0,-14,0)),((.12*w,-.25,-.045),(.15*w,.14,.125),(0,14,0)),((0,-.25,.06),(.085*w,.13,.1)),((-.12*w,-.2,.18),(.095*w,.07,.05),(0,18,0)),((.12*w,-.2,.18),(.095*w,.07,.05),(0,-18,0))],skin,Hd,vox=.011,sm=4,dents=[((-.12*w,-.26,.1),.085,(0,.1,0)),((.12*w,-.26,.1),.085,(0,.1,0)),((0,-.4,-.05),.05,(0,.04,0)),((-.25*w,-.05,.02),.1,(.03,0,0)),((.25*w,-.05,.02),.1,(-.03,0,0))],nz=.016,nsc=8)
    blob([((-.12*w,-.285,-.03),(.118*w,.1,.082),(0,-20,0)),((.12*w,-.285,-.03),(.118*w,.1,.082),(0,20,0))],pad,Hd,vox=.01,sm=3,nz=.02,nsc=12);ell((.045,.03,.03),dark,Hd,(0,-.375,.04));[tube([(x,-.36+abs(x)*.5,-.07),(x*1.1,-.37+abs(x)*.5,-.16),(x*1.1,-.33,-.25-.05*rnd.random())],[.009,.007,.001],M('tar','#050303',rough=.06,coat=1,bump=0),Hd,res=2) for x in(-.1,-.045,.02,.07,.12)]
    sockets(Hd,.115*w,-.222,.1,P.get('eyec','#fff0c0'),P.get('eyek',60),.066)
    for s in(-1,1):
        if 0:eye(Hd,(s*.115*w,-.205,.098),.043,P.get('eyec','#ffb45a'),P.get('eyek',13));blob([((s*.115*w,-.2,.15),(.075,.06,.03),(0,s*24,0))],skin,Hd,vox=.008,sm=2)
        L=tusk[0 if s<0 else 1]
        if L:tube([(s*.08*w,-.3,-.1),(s*.095*w,-.37,-.16-L*.15),(s*.108*w,-.41,-.16-L*.5),(s*.095*w,-.43,-.16-L*.82),(s*.08*w,-.41,-.16-L)],[.027,.036,.032,.022,.005],ivory,Hd);tor(.038,.01,steel,Hd,(s*.083*w,-.32,-.125),(25,0,0))
        for i in range(wh):
            a,b=rnd.random(),rnd.random();x=s*(.05+.16*a)*w;z=-.01-.11*b;y=-.3-.1*math.sqrt(max(0,1-((a-.35)/.75)**2));q=rnd.uniform(.12,.26);tube([(x,y,z),(x+s*q*.5,y-.06,z-.01),(x+s*q*.9,y-.05,z-q*rnd.uniform(.3,.9))],[.003,.0025,.0007],dark,Hd,res=2)
    if hook:return None
    J=E(Hd,(0,-.02,-.1),(jaw,0,0));blob([((0,-.12,-.075),(.155*w,.19,.07)),((0,-.24,-.07),(.11*w,.09,.06))],skin,J,vox=.012,sm=3,nz=.01,dents=[((0,-.18,0),.13,(0,0,-.07))]);ell((.12*w,.16,.03),M('gum','#3a0f0f','#1c0707',rough=.18,coat=.8,bump=.5),J,(0,-.16,-.045))
    needles(J,Hd,w*1.1,17,.12,-.15,(.125,.17),-.1)
    ell((.15*w,.22,.2),emit('hole0','#000000',0),Hd,(0,-.1,-.1));return J
def needles(J,Hd,w=1.,n=15,L=.1,y0=-.1,r=(.125,.2),up=-.1,seed=3):
    """rows of thin teeth, too many and too long, in a mouth that opens too far"""
    iv=M('needle','#cdbf98','#8a7448',rough=.22,coat=.6,crack=.5,crs=20,stain=.8,stc='#3a1a10',grime=.9);q=random.Random(seed)
    for k in range(2):
        for i in range(n):
            a=R(-88+176*i/(n-1));x=r[0]*w*(1-.2*k)*math.sin(a);y=y0-r[1]*(1-.16*k)*math.cos(a);l=L*q.uniform(.65,1.35)*(1-.25*k);cyl(.0085,.0006,l,iv,J,(x,y,-.02+l/2),(q.uniform(-10,10),q.uniform(-12,12),0),seg=7);l*=.95;cyl(.0006,.0085,l,iv,Hd,(x*.95,y-.02,up-l/2+.01),(q.uniform(-10,10),q.uniform(-12,12),0),seg=7)
def sockets(Hd,x,y,z,col='#fff0c0',k=40,r=.062,pin=.0085,smear=1):
    bl=emit('hole0','#000000',0);rw=M('raw','#3a0d0a','#140403',rough=.12,coat=1,bump=1,bs=34)
    for s in(-1,1):
        blob([((s*x+r*.98*math.cos(a)*(.95+.12*math.sin(5*a+s)),y+.004,z+r*1.12*math.sin(a)),(r*.26,r*.34,r*.26)) for a in [i*.35 for i in range(18)]],rw,Hd,vox=.007,sm=2,nz=.008,nsc=40)
        ell((r,r*.55,r*1.1),bl,Hd,(s*x,y+.012,z));ell(pin*.8,emit('pinh'+col,col,k),Hd,(s*x+.004,y-r*.5,z+.002),seg=10)
        if smear:
            q=random.Random(int(s*3+9))
            for i in range(6):dx=(i-2.5)*.016;tube([(s*x+dx,y-r*.72,z-r*.7),(s*x+dx*1.15,y-r*1.0,z-r*1.6),(s*x+dx*1.2,y-r*.8,z-r*(2.1+1.6*q.random()))],[.011,.008,.001],M('tar','#050303',rough=.06,coat=1,bump=0),Hd,res=2)
def links(p,pts,m,s=.05):
    P=[Vector(a) for a in pts];n=0
    for a,b in zip(P,P[1:]):
        d=b-a;k=max(1,int(d.length/(s*1.55)))
        for i in range(k):
            o=tor(s*.55,s*.16,m,p,a+d*((i+.5)/k),sx=1.55);o.rotation_euler=(d.to_track_quat('X','Z').to_matrix()@Euler((R(90*(n%2)),0,0)).to_matrix()).to_euler();n+=1
def hookm(p,loc,rot,s,m):
    e=E(p,loc,rot);tube([(0,0,0),(0,0,-.3*s),(.0,-.02*s,-.48*s),(.0,-.16*s,-.62*s),(0,-.34*s,-.56*s),(0,-.4*s,-.38*s),(0,-.37*s,-.26*s)],[.045*s,.045*s,.055*s,.06*s,.05*s,.032*s,.004*s],m,e);tor(.07*s,.022*s,m,e,(0,0,.06*s),(90,0,0));return e
RUST=lambda:M('rusth','#5a3422','#2f1c14',rough=.7,metal=.5,wear=.4,under='#8a4318',bump=.8,bs=18,salt=.35,stain=.5)
# ================================================= SILAS, the Captain's brother
def silas(P={},loc=(0,0,0),yaw=0,v=0):
    """tall, starved, strapped into a salvage harness. v=1: the Anchor"""
    g=rig(P);root=E(None,loc,(0,0,yaw));st,br,ru=STL(),BRS(),RUST();blk=M('pblk','#0b0b0c',rough=.2,coat=.6,bump=.1)
    skin=M('sskin','#565a50' if not v else '#3c4440','#23281f',rough=.45,crack=.9,crs=7,wear=.25,under='#1a1c1a',stain=1,stc='#0c1412',bump=1,bs=22,grime=1,salt=.25);pad=M('spad','#7d7a6c' if not v else '#566058','#54564c',rough=.42,crack=.6,crs=9,stain=.6,bump=.7,bs=40,grime=.8);canv=M('scanv','#5c5038','#3a3224',rough=.95,fab=1.3,stain=1,stc='#14160f',salt=.45,wear=.3,under='#231f17');lea=M('slea','#3a2415','#22140b',rough=.5,wear=.5,under='#6b4a2c',bump=.5,stain=.4)
    for s in(-1,1):
        L=E(root,(s*.17,0,1.02),g('leg'+('R' if s<0 else 'L')));blob([((0,0,0),(.13,.14,.15)),((0,0,-.26),(.095,.1,.24)),((0,0,-.5),(.085,.09,.1))],canv,L,nz=.018,nsc=8);S=E(L,(0,0,-.5),g('shin'+('R' if s<0 else 'L')));blob([((0,0,-.14),(.08,.085,.18)),((0,0,-.34),(.1,.1,.12))],canv,S,nz=.018,nsc=9)
        for z in(-.3,-.38):tor(.1,.012,lea,S,(0,0,z))
        blob([((0,-.06,-.47),(.1,.18,.06)),((0,0,-.42),(.09,.1,.09))],M('sboot','#1c1a17','#0e0d0b',rough=.4,wear=.3,under='#4c3a28',salt=.3),S,vox=.013,nz=.006)
    T=E(root,(0,0,1.06),g('torso',(24,0,6)));blob([((0,0,.06),(.25,.2,.18)),((0,.0,.34),(.23,.18,.26)),((0,.02,.6),(.3,.19,.16))],canv,T,vox=.02,nz=.026,nsc=6)
    for i in range(4):tube([(s*.01*0+x,-.2+.12*abs(x),.2+.1*i) for x in(-.19,-.1,0,.1,.19) for s in(1,)],.011,M('srib','#6a5c42','#4a4030',rough=.9,fab=1),T)
    # the harness: crossed straps, chest ring, lead weights, the chain over the shoulder
    for s in(-1,1):tube([(s*.25,.05,.7),(s*.2,-.16,.62),(0,-.215,.4),(-s*.2,-.17,.14),(-s*.25,0,.05)],[.022]*5,lea,T,res=3);box((.1,.06,.13),M('lead','#4a4c4c','#2e3030',rough=.6,metal=.6,wear=.4,under='#6a6c6c'),T,(s*.17,-.2,.1),b=.015);box((.06,.02,.05),br,T,(s*.13,-.205,.52),(0,s*40,0),b=.006)
    tor(.07,.014,br,T,(0,-.235,.4),(90,0,0));tor(.265,.03,lea,T,(0,0,.04),sy=.82)
    for s in(-1,1):
        A=E(T,(s*.31,.01,.64),g('arm'+('R' if s<0 else 'L'),((-20,-s*10,0) if s>0 else (-42,8,0))));ell(.1,canv,A);blob([((0,0,-.18),(.065,.07,.2)),((0,0,-.36),(.06,.065,.1))],canv,A,nz=.014,nsc=9);ell(.055,st,A,(0,0,-.46));F=E(A,(0,0,-.46),g('fore'+('R' if s<0 else 'L'),((-20,0,0) if s>0 else (-50,0,0))));blob([((0,0,-.15),(.055,.06,.18)),((0,0,-.34),(.05,.055,.08))],skin,F,nz=.01,nsc=12);tor(.06,.012,lea,F,(0,0,-.3))
        H=E(F,(0,0,-.42));blob([((0,0,0),(.05,.035,.07))],skin,H,vox=.01,nz=.006)
        for k in range(4):chain(H,[((k-1.5)*.026,0,-.05),((k-1.5)*.034,-.02,-.15),((k-1.5)*.036,-.06,-.23),((k-1.5)*.034,-.08,-.3)],[.016,.014,.012,.002],[skin],None)
        if s<0:links(H,[(0,-.05,-.12),(.0,-.02,-.45)],ru,.06);hookm(H,(0,-.02,-.5),(0,0,20),.62 if not v else .8,ru)
    links(T,[(.3,.12,.74),(.05,-.16,.74),(-.2,-.1,.72),(-.34,.16,.5)],ru,.06);links(root,[(-.2,.34,1.2),(-.3,.5,.5),(-.42,.5,.05),(-.1,.62,.04),(.5,.55,.04),(.95,.25,.04)],ru,.07)
    N1=E(T,(0,-.02,.74),g('neck',(10,0,0)));blob([((0,0,.06),(.1,.1,.16)),((0,-.03,.16),(.14,.14,.1))],skin,N1,nz=.02,nsc=7);tor(.16,.035,lea,N1,(0,0,.0));Hd=HD[0]=E(N1,(0,-.05,.3),g('head',(-26,13,0)));Hd.scale=(.98,.98,1.12)
    if v:
        import ghoul as GH;gh=E(Hd,(0,-.03,.02),(0,0,0));gh.scale=(1.35,1.35,1.3);GH.ghoul(gh,.36,.098,'pin',70,1,0,GH.skinm('ghsk4','#8f866e','#4c4534',.3),21)
    else:J=walrus(Hd,skin,pad,dict(P,eyec=P.get('eyec','#c8fff0')),.86,(.62,0),58)
    if not v:
        bn=M('bones','#a89a78','#6a5c40',rough=.5,crack=1,crs=9,stain=.9,stc='#241810',grime=1,bump=.5);blob([((.13,-.05,.1),(.15,.2,.19)),((.12,-.2,.16),(.09,.08,.05)),((.14,-.18,.02),(.07,.09,.05))],bn,Hd,vox=.011,sm=3,nz=.01,nsc=14,dents=[((.1,-.28,.1),.1,(0,.12,0))]);ell((.06,.05,.066),emit('hole0','#000000',0),Hd,(.1,-.205,.1));ell(.012,emit('pinh#c8fff0','#c8fff0',60),Hd,(.1,-.256,.104),seg=10)
        for i in range(7):tube([(.02+.012*i,-.33+.01*i,-.02),(.05+.02*i,-.3,-.09),(.07+.018*i,-.24,-.16)],.005,M('sinew','#4a1610','#240a08',rough=.2,coat=.8),Hd,res=2)
    # the other tusk was replaced by a diver's depth gauge
    D=E(Hd,(.085,-.36,-.17),(8,0,0));cyl(.018,.018,.16,st,D,(0,0,.02));cyl(.075,.075,.04,br,D,(0,-.01,-.13),(90,0,0),b=.008,seg=36);cyl(.064,.064,.006,emit('dgf','#d8e8c8',.35),D,(0,-.033,-.13),(90,0,0),seg=36);tube([(0,-.038,-.13),(.035,-.038,-.09)],.004,M('ndr','#8a1f14',rough=.5),D);[tube([(.05*math.sin(R(a)),-.038,-.13+.05*math.cos(R(a))),(.058*math.sin(R(a)),-.038,-.13+.058*math.cos(R(a)))],.003,blk,D) for a in range(0,360,36)];cyl(.01,.002,.16,st,D,(0,0,-.28),(180,0,0))
    if v:
        D.location=(.2,-.1,-.42)
        # his lower jaw is gone. The anchor hook grew there instead
        a=E(Hd,(0,.1,-.5),(6,0,0));a.scale=(.8,.8,.8);tube([(0,0,.02),(0,-.05,-.3),(0,-.1,-.62)],[.05,.045,.05],ru,a)
        for s in(-1,1):tube([(0,-.1,-.62),(s*.16,-.14,-.6),(s*.34,-.18,-.46),(s*.42,-.2,-.26)],[.05,.055,.045,.006],ru,a);cyl(.06,.004,.13,ru,a,(s*.4,-.195,-.34),(0,s*-18,0),seg=4)
        cyl(.03,.03,.36,ru,a,(0,-.03,-.14),(0,90,0));links(a,[(.16,-.03,-.14),(.3,.1,-.5),(.2,.2,-.9)],ru,.05)
        for s in(-1,1):links(T,[(s*.3,.1,.7),(s*.42,-.05,.1),(s*.3,-.1,-.4),(s*.5,.1,-1.0)],ru,.065)
    q=random.Random(8);hr=M('whair','#1a1c1a','#0c0e0d',rough=.15,coat=.8,bump=.2)
    for i in range(34):a=q.uniform(-2.6,2.6);x,y=.2*math.sin(a),.05+.18*abs(math.cos(a));tube([(x*.6,y*.5,.33),(x*1.15,y,.24),(x*1.3,y+.01,.05),(x*1.35+q.uniform(-.04,.04),y+q.uniform(-.05,.03),-.1-.35*q.random())],[.009,.009,.007,.001],hr,Hd,res=2)
    return root
# ================================================= ELIZABETH, the Captain's wife
def elizabeth(P={},loc=(0,0,0),yaw=0,v=0):
    g=rig(P);root=E(None,loc,(0,0,yaw));br=BRS();skin=M('eskin','#84898a' if not v else '#5a6464','#3c4244',rough=.3,coat=.4,crack=1,crs=6,stain=1,stc='#14191c',bump=.9,bs=28,grime=.8);pad=M('epad','#a9aba6' if not v else '#8a9490','#7d807c',rough=.35,coat=.3,crack=.5,crs=9,stain=.5,bump=.6,bs=40,grime=.7);silk=M('silk','#0e0d11','#060608',rough=.35,coat=.3,sheen=.4,fab=.4,stain=.5,stc='#2a2c2a',salt=.35,bump=.3);lace=veilm('lace','#16151a' if not v else '#0c0e10',.34 if not v else .55,46,.35 if not v else .75);prl=M('pearls','#d8d4c8','#b0aca0',rough=.12,coat=1,bump=0)
    cloth(root,[(1.06,.27),(.9,.36),(.6,.5),(.3,.62),(.02,.74 if not v else .95)],silk,13,.05,rag=.03 if not v else .1,sy=.92);cloth(root,[(1.0,.34),(.75,.46),(.5,.6)],lace,17,.04,rag=.06,seed=3,sy=.92)
    T=E(root,(0,0,1.02),g('torso',(4,0,0)));blob([((0,-.01,.1),(.3,.25,.18)),((0,-.03,.34),(.32,.27,.2)),((0,0,.52),(.28,.2,.14))],silk,T,vox=.018,nz=.014,nsc=6);[tube([(s*.05,-.28,.06),(s*.1,-.31,.3),(s*.08,-.24,.52)],.008,lace,T) for s in(-1,1)];[ell(.016,prl,T,(0,-.285-.02*math.sin(i*.6),.08+.06*i)) for i in range(7)]
    for r,n,z,k in((.2,22,.56,0),(.25,28,.5,.05)):
        for i in range(n):a=R(-100+200*i/(n-1));ell(.0145,prl,T,(r*math.sin(a),-r*.95*math.cos(a)-.03,z-(.04+k)*math.cos(a)),seg=14)
    for s in(-1,1):
        A=E(T,(s*.31,-.01,.5),g('arm'+('R' if s<0 else 'L'),(-34,-s*4,s*14)));blob([((0,0,.0),(.13,.13,.12)),((0,0,-.14),(.095,.1,.17)),((0,0,-.3),(.075,.08,.08))],silk,A,nz=.016,nsc=8);F=E(A,(0,0,-.33),g('fore'+('R' if s<0 else 'L'),(-66,0,-s*30)));blob([((0,0,-.14),(.062,.066,.17))],silk,F,nz=.012);cloth(F,[(-.22,.06),(-.3,.13)],lace,9,.02,rag=.03)
        H=E(F,(0,0,-.34));blob([((0,0,0),(.055,.04,.07))],skin,H,vox=.01,nz=.005)
        for k in range(4):chain(H,[((k-1.5)*.026,0,-.05),((k-1.5)*.03,-.03,-.12),((k-1.5)*.03,-.02,-.19)],[.018,.016,.006],[skin])
    # the cracked ship's bell, held in front of her
    Bq=E(T,(0,-.56,.02),(4,6,0));bm=M('bellm','#9a7436','#5c4420',rough=.34,metal=1,wear=.3,under='#2f5a4a',um=.2,bump=.35,salt=.2,stain=.5,stc='#1f3a33');solid(cyl(.19,.1,.26,bm,Bq,(0,0,0),seg=56,cap=False),.014);tor(.192,.018,bm,Bq,(0,0,-.13));tor(.155,.008,bm,Bq,(0,0,-.03));blob([((0,0,.13),(.105,.105,.055))],bm,Bq,vox=.01);tor(.05,.014,bm,Bq,(0,0,.2),(90,0,0));tube([(.03,-.19,-.13),(.01,-.172,-.06),(.04,-.155,0),(.015,-.135,.07)],.006,M('crk','#050403',rough=1,bump=0),Bq,smooth=False);tube([(0,0,.1),(0,0,-.16)],.008,STL(),Bq);ell(.035,STL(),Bq,(0,0,-.18))
    N1=E(T,(0,-.02,.6),g('neck'));blob([((0,0,.05),(.17,.16,.14))],skin,N1,nz=.015,nsc=7);Hd=HD[0]=E(N1,(0,-.04,.26),g('head',(2,-16,0)));Hd.scale=(1,1,1.1)
    if v:
        import ghoul as GH;gh=E(Hd,(0,-.05,.02),(0,0,0));gh.scale=(1.4,1.4,1.35);GH.ghoul(gh,.25,.07,'white',330,1,1,GH.skinm('ghsk5','#cfcac2','#8a8580',.3),31)
    else:walrus(Hd,skin,pad,dict(P,eyec=P.get('eyec','#ffffff'),eyek=P.get('eyek',50)),.9,(.34,.22),54 if not v else 68,wh=7)
    for s in(-1,1):
        for k in range(3):tor(.05-.008*k,.016,M('ehair','#4a4a50','#2c2c32',rough=.4,coat=.4),Hd,(s*.2,.02,.2-.05*k),(90,0,s*50))
    blob([((0,.08,.24),(.17,.16,.12)),((0,.14,.34),(.1,.1,.08))],M('ehair','#4a4a50','#2c2c32',rough=.4,coat=.4,bump=.6),Hd,vox=.014,nz=.014,nsc=16);tube([(-.19,-.06,.25),(0,-.14,.31),(.19,-.06,.25)],.016,prl,Hd)
    if not v:cloth(Hd,[(.44,.02),(.4,.2),(.26,.32),(0,.37),(-.35,.42),(-.75,.5)],lace,15,.03,45,315,rag=.06,seed=5);cloth(Hd,[(.41,.1),(.36,.24),(.2,.36),(-.04,.42)],veilm('lace2','#1a191f',.12,52,.2),11,.02,-62,62,rag=.03,seed=6)
    else:
        cloth(Hd,[(.45,.02),(.4,.24),(.2,.4),(-.2,.5),(-.8,.66),(-1.4,.95),(-1.78,1.5)],lace,19,.07,28,332,rag=.16,seed=5);cloth(Hd,[(.42,.1),(.36,.27),(.14,.42),(-.3,.5),(-.7,.56)],veilm('lace3','#101214',.2,44,.5),13,.03,-58,58,rag=.14,seed=8)
        w=M('drip','#9fc4b4',rough=.03,coat=1,bump=0);[tube([(x,-.5+.1*rnd.random(),-.3-rnd.random()*.5),(x,-.52,-.6-rnd.random()*.6)],[.004,.007],w,Hd) for x in(-.3,-.14,.05,.2,.34)]
    return root
