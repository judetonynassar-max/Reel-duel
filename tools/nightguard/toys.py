from cast import *
import cast
def chain(p,pts,rs,ms,joint=None,seg=18):
    """a jointed limb through points: tapered segments with ball joints"""
    for i in range(len(pts)-1):
        a,b=Vector(pts[i]),Vector(pts[i+1]);d=b-a;e=(d.to_track_quat('Z','Y').to_euler());o=cyl(rs[i],rs[i+1],d.length,ms[i%len(ms)],p,(a+b)/2,(0,0,0),seg=seg);o.rotation_euler=e
        if joint and i:ell(rs[i]*1.45,joint,p,a,seg=16)
BRS=lambda:M('gold','#b98a3a','#7c5a22',rough=.38,metal=1,wear=.35,under='#2f4a38',um=.3,bump=.25)
STL=lambda:M('steel','#8d8d88','#55524c',rough=.32,metal=1,wear=.3,under='#4a2c1a',um=.4,bump=.3)
IVO=lambda:M('ivory','#c9b98e','#9d865a',rough=.3,crack=1,crs=16,coat=.4,stain=.7,stc='#4a2f16',grime=.8)
# ================================================= SPINDLE, the carousel spider
def spindle(P={},loc=(0,0,0),yaw=0,v=0):
    """P: h body height, feet: eight (x,y,z) or None, head, jaw"""
    g=rig(P);root=E(None,loc,(0,0,yaw));h=P.get('h',.72);br,st=BRS(),STL()
    red=M('enr','#9a211b','#5f1210',rough=.18,coat=1,wear=.06,under='#6b5238',crack=.8,crs=9,stain=.35,bump=.08,grime=.25);crm=M('enc','#d6cba8','#a8997a',rough=.18,coat=1,wear=.06,under='#6b5238',crack=1,crs=9,stain=.6,bump=.08,grime=.25);tq=M('ent','#2f7f78','#1d4f4c',rough=.2,coat=1,wear=.06,under='#6b5238',crack=.8,crs=9,stain=.35,bump=.08,grime=.25);blk=M('pblk','#0b0b0c',rough=.2,coat=.6,bump=.1);wd=M('spw','#8a6238','#5a3d20',rough=.5,wear=.3,pat='wplank',ps=(9,.05),gap=.002,stain=.5,coat=.2)
    B=E(root,(0,0,h),g('body',(-14,0,0)))
    # the spool: two wooden rims, wound with old red thread
    for s in(-1,1):cyl(.25,.27,.06,wd,B,(0,.14+s*.2,0),(90,0,0),b=.015,seg=48);tor(.265,.012,br,B,(0,.14+s*.225,0),(90,0,0))
    th=M('thr','#7a1512','#4a0c0b',rough=.85,fab=1,stain=.4,sheen=.3);cyl(.19,.19,.36,th,B,(0,.14,0),(90,0,0),seg=48)
    for i in range(26):tor(.192+.008*math.sin(i*1.9),.0085,th,B,(0,-.03+.0135*i,0),(90+rnd.uniform(-4,4),0,rnd.uniform(-4,4)))
    for i in range(5):tube([(.15*math.cos(i*2),.1+.05*i,.15*math.sin(i*2)-.05),(.2*math.cos(i*2+.5),.1+.05*i,-.25),(.17*math.cos(i*2+.9),.12+.05*i,-.42-.04*i)],.0025,th,B)
    tube([(0,.14,.2),(0,.14,.6),(0,.14,1.6)],.006,M('web','#cfc9ba',rough=.5),B) if P.get('web',1) else None
    cyl(.05,.05,.1,br,B,(0,.42,0),(90,0,0),b=.01);tube([(0,.45,0),(0,.5,.0),(.07,.52,.05),(0,.52,.11),(-.07,.52,.05),(0,.5,0)],.012,br,B)
    # eight legs: knees high, carousel stripes, needle feet
    F=P.get('feet') or [(s*x,y,0) for s in(-1,1) for x,y in((.46,-.78),(.86,-.38),(.9,.16),(.6,.74))]
    for i,f in enumerate(F):
        s=-1 if f[0]<0 else 1;hip=Vector((s*.13,-.06+.13*(i%4),.02));q=root.matrix_world
        ft=Vector(f)-Vector((0,0,h));o=Vector((ft.x-hip.x,ft.y-hip.y,0));kh=.42+.06*(i%2);k1=hip+o*.36+Vector((0,0,kh));k2=hip+o*.82+Vector((0,0,kh*.18-h*.25))
        L=E(root,(0,0,h));n=5
        def stripe(a,b,r0,r1,m0,m1,n):
            for j in range(n):
                t0,t1=j/n,(j+1)/n;chain(L,[a.lerp(b,t0),a.lerp(b,t1)],[r0+(r1-r0)*t0,r0+(r1-r0)*t1],[m0 if j%2 else m1])
        stripe(hip,k1,.034,.028,crm,red,6);stripe(k1,k2,.027,.02,crm,tq if i%2 else red,6);chain(L,[k2,ft],[.019,.003],[blk])
        for a,r in((hip,.05),(k1,.042),(k2,.03)):ell(r,br,L,a,seg=18);ell(r*.45,st,L,a+Vector((0,-r*.75,0)),seg=10)
    N1=E(B,(0,-.1,.06),g('neck',(0,0,0)));[tor(.07-.004*i,.012,blk if i%2 else br,N1,(0,-.02*i,.006*i),(80,0,0)) for i in range(4)]
    H=HD[0]=E(N1,(0,-.1,.05),g('head',(18,0,0)))
    if v==0:
        # a carousel horse's head, cut at the throat, with far too many teeth
        hc=M('horse','#d2c6a6','#a3957a',rough=.2,coat=1,crack=1,crs=8,wear=.38,under='#5a4632',stain=.6,bump=.1,grime=.8)
        blob([((0,.04,.05),(.1,.11,.13)),((0,-.08,.06),(.085,.12,.095)),((0,-.22,.0),(.062,.12,.066)),((0,-.33,-.03),(.058,.06,.055))],hc,H,vox=.01,sm=5,dents=[((-.085,-.08,.09),.06,(.02,0,0)),((.085,-.08,.09),.06,(-.02,0,0))])
        J=E(H,(0,-.06,-.03),g('jaw',(26,0,0)));blob([((0,-.1,-.03),(.045,.14,.026)),((0,-.23,-.03),(.04,.05,.024))],hc,J,vox=.009,sm=3);ell((.034,.14,.01),M('gum','#3a0f0f','#1c0707',rough=.18,coat=.8,bump=.5),J,(0,-.12,-.005))
        for s in(-1,1):
            for i in range(8):box((.014,.011,.032),IVO(),J,(s*(.036-.003*(i>5)*(i-5)),-.05-.028*i,.008),(rnd.uniform(-8,8),0,0),b=.003);box((.014,.011,.034),IVO(),H,(s*(.045-.003*(i>5)*(i-5)),-.13-.028*i,-.065+.002*i),(rnd.uniform(-8,8),0,0),b=.003)
            eye(H,(s*.082,-.1,.095),.034,P.get('eyec','#ffd070'),P.get('eyek',14));tor(.036,.006,blk,H,(s*.084,-.11,.095),(90,0,s*30));ell((.012,.014,.016),blk,H,(s*.03,-.385,-.015));cyl(.03,.004,.13,hc,H,(s*.055,.05,.2),(12,s*14,0))
            tube([(s*.07,-.24,.05),(s*.095,-.1,.02),(s*.1,.03,.0)],.009,red,H);tor(.02,.005,br,H,(s*.07,-.26,.01),(0,90,0))
        for i in range(9):t=i/8;tube([(0,.02+.1*t,.2-.13*t),(rnd.choice((-1,1))*.05,.08+.11*t,.24-.15*t),(rnd.choice((-1,1))*.07,.16+.1*t,.14-.16*t)],[.014,.018,.004],M('mane','#6d1f1d','#3d1212',rough=.35,coat=.6,wear=.4,under='#6b5238'),H)
        tube([(-.06,-.12,.17),(0,-.17,.18),(.06,-.12,.17)],.012,red,H);ell((.022,.012,.022),br,H,(0,-.178,.18));cyl(.012,.012,.18,br,H,(0,-.0,.28));ell(.022,br,H,(0,0,.38))
    else:
        # a fairground doll's face, split, with a spider's eyes underneath
        por=M('porc2','#ddd3c6','#b8a998',rough=.1,coat=1,crack=1,crs=7,stain=.4,stc='#4a3a32',grime=.9,bump=.05)
        ell((.115,.11,.13),blk,H,(0,-.0,.06));solid(blob([((0,-.02,.07),(.145,.13,.165)),((0,-.09,.0),(.085,.075,.07))],por,H,vox=.009,sm=5,dents=[((-.055,-.15,.085),.045,(0,.03,0)),((.055,-.15,.085),.045,(0,.03,0))],cut=lambda c:abs(c.x-.02*math.sin(c.z*40))<.006+.05*max(0,c.z-.1) and c.y<0 or c.y>.06),.01)
        for s in(-1,1):
            eye(H,(s*.054,-.118,.083),.03,P.get('eyec','#e8f4ff'),P.get('eyek',10));ell((.03,.01,.026),M('blush','#b0463a',rough=.4,coat=.6),H,(s*.085,-.118,.025));[ell(.009+.003*(i==0),emit('spe','#ffd070',9),H,(s*(.014+.016*i),-.128+.012*i,.155+.012*i),seg=10) for i in range(3)]
            chain(H,[(s*.035,-.13,-.02),(s*.055,-.17,-.09),(s*.02,-.2,-.15)],[.014,.01,.001],[blk])
        ell((.03,.012,.012),red,H,(0,-.168,-.012));tor(.13,.02,M('ruff','#b9ad8c','#7f7458',rough=.95,fab=1,stain=.8),N1,(0,-.03,.02),(80,0,0));[ell((.045,.045,.05),M('curl','#2a1a12','#120a06',rough=.35,coat=.5,bump=.4),H,(.14*math.cos(R(a)),.03,.09+.14*math.sin(R(a)))) for a in range(0,181,18)]
    return root
# ================================================= MORROW, the mourning teddy
def morrow(P={},loc=(0,0,0),yaw=0,v=0,hair=1):
    g=rig(P);root=E(None,loc,(0,0,yaw));br,st=BRS(),STL();blk=M('pblk','#0b0b0c',rough=.2,coat=.6,bump=.1)
    fb=M('mfur','#5a4028','#3a2818',rough=.95,bump=1,bs=50,wear=.2,under='#8a7a5a',ur=1);h1=M('mhair','#6e5c48','#33291f',rough=.7,grime=0,bump=0,stain=.5,stc='#a8a498');h2=M('mhaird','#57504a','#2c2824',rough=.7,grime=0,bump=0);pad=M('mpad','#8a7558','#5c4c38',rough=.9,fab=1.3,stain=.9,stc='#1f1710',wear=.3,under='#3a2a1c')
    co=('#b98f1e','#8a6510') if v==0 else ('#1f3350','#131f33');rc=M('rain%d'%v,*co,rough=.42,coat=.35,stain=.9,stc='#1c1810',wear=.2,under='#3a342a',salt=.45,bump=.6,bs=16,grime=.9);th=M('stitch','#15100c',rough=.8)
    F=lambda o,n,L,m=h1,**k:fur(o,int(n*hair),L,m,**k) if hair else o
    for s in(-1,1):
        L=E(root,(s*.24,.02,.42),g('leg'+('R' if s<0 else 'L')));F(blob([((0,0,-.02),(.2,.2,.2)),((0,0,-.2),(.17,.18,.17))],fb,L,nz=.012),2600,.05,seed=3+s);blob([((0,-.06,-.34),(.17,.23,.085))],fb,L,vox=.014);F(blob([((0,-.04,-.33),(.165,.2,.08))],fb,L,vox=.014),1200,.04,seed=7+s);ell((.12,.03,.07),pad,L,(0,-.27,-.33))
    B=E(root,(0,0,.5),g('body'))
    F(blob([((0,0,.16),(.4,.34,.34)),((0,0,.46),(.35,.3,.28))],fb,B,nz=.02,nsc=5),5200,.055,seed=2)
    # the coat is a child's: it stops at the ribs, tears at the seams, and the hood has been sewn across the mouth
    solid(blob([((0,0,.36),(.435,.375,.25)),((0,0,.5),(.42,.365,.22)),((0,0,.62),(.33,.3,.14))],rc,B,vox=.016,sm=9,nz=.03,nsc=4.5,cut=lambda c:c.z<.27+.05*math.sin(c.x*19)+.03*math.sin(c.y*31) or (c.y<-.1 and abs(c.x)<.035+.2*max(0,.52-c.z))),.01)
    for z in(.44,.56):
        box((.11,.03,.035),M('tog','#4a3422',rough=.5,wear=.3),B,(0,-.365+.1*(z-.44),z),(0,0,4),b=.012);tube([(-.13,-.33,z+.01),(-.05,-.37,z),(.05,-.37,z),(.13,-.33,z-.01)],.007,th,B)
    st0=M('stuff','#b9b09a','#857c68',rough=1,bump=1.2,bs=30,stain=.7);blob([((.1+.03*math.cos(i*2.3),-.335-.012*(i%3),.13+.035*i),(.035,.025,.032)) for i in range(5)],st0,B,vox=.008,sm=2,nz=.01,nsc=30);tube([(.16,-.3,.05),(.12,-.345,.2),(.09,-.33,.34)],.006,th,B)
    for s in(-1,1):
        A=E(B,(s*.35,-.02,.56),g('arm'+('R' if s<0 else 'L'),(-14,-s*26,0)));F(blob([((0,0,-.2),(.13,.135,.2)),((0,-.02,-.38),(.125,.13,.14))],fb,A,nz=.01),2400,.05,seed=11+s);ell((.085,.03,.085),pad,A,(0,-.15,-.42),(20,0,0))
        solid(blob([((0,0,-.03),(.165,.165,.15)),((0,0,-.14),(.155,.16,.1))],rc,A,vox=.014,sm=4,nz=.012,nsc=8,cut=lambda c:c.z<-.17+.03*math.sin(c.x*40)),.01);[chain(A,[(x*.04,-.13,-.5),(x*.045,-.17,-.55)],[.014,.002],[blk]) for x in(-1,0,1)]
    N1=E(B,(0,-.03,.72),g('neck'));H=HD[0]=E(N1,(0,-.03,.17),g('head',(12,11,-4)))
    F(blob([((0,0,.05),(.28,.25,.25)),((0,-.17,-.02),(.15,.13,.12))],fb,H,vox=.014,sm=5,dents=[((-.11,-.22,.09),.07,(0,.04,0)),((.11,-.22,.09),.07,(0,.04,0))]),5200,.042,seed=21)
    for s in(-1,1):
        F(blob([((s*.215,.02,.24),(.1,.05,.1))],fb,H,vox=.012,dents=[((s*.215,-.04,.24),.07,(0,.035,0))]),1100,.035,h2,seed=23)
        ell(.052,M('glb','#1a0d06',rough=.02,coat=1,bump=0,grime=0),H,(s*.105,-.215,.095));ell((.03,.012,.03),M('glr%d'%v,'#7a3a10' if v==0 else '#40607a',rough=.03,coat=1,bump=0),H,(s*.105,-.256,.095));ell((.009,.006,.009),emit('mpin','#fff0d0',P.get('eyek',7)),H,(s*.105,-.268,.098));tor(.055,.006,blk,H,(s*.105,-.222,.095),(90,0,0))
        # tears of salt
        tube([(s*.105,-.262,.04),(s*.112,-.27,-.03),(s*.118,-.25,-.1)],[.012,.008,.002],M('saltt','#cfcabc',rough=.95,bump=.8,bs=90),H)
    ell((.048,.034,.034),blk,H,(0,-.3,.035))
    # the hood, pulled over the muzzle and stitched into the cheeks
    solid(blob([((0,-.17,-.045),(.225,.185,.115)),((0,-.05,-.12),(.3,.27,.12)),((0,-.02,-.2),(.25,.24,.1))],rc,H,vox=.012,sm=6,nz=.022,nsc=7,cut=lambda c:c.z>-.01+.025*math.cos(c.x*14) or c.y>.12),.009)
    for i in range(9):
        x=-.18+.045*i;y=-.37+2.1*x*x;tube([(x-.006,y+.05,.03),(x,y-.006,.0),(x+.01,y-.014,-.055)],.0065,th,H);ell(.007,th,H,(x-.006,y+.004,.014),seg=8)
    if v==1:solid(blob([((0,.05,.1),(.33,.3,.31))],rc,H,vox=.016,sm=4,nz=.014,nsc=7,cut=lambda c:c.y<-.07+.1*max(0,c.z-.2) or c.z<-.12),.01)
    return root
# ================================================= KNELL, the toy chest
def knell(P={},loc=(0,0,0),yaw=0,v=0):
    """P: lid degrees, n fingers showing 0-5 (float: the last one is still rising), out: how far the arm has climbed"""
    root=E(None,loc,(0,0,yaw));br,st=BRS(),STL();blk=M('pblk','#0b0b0c',rough=.2,coat=.6,bump=.1);lac=M('lacq','#0d0b0c','#050405',rough=.08,coat=1,crack=.8,crs=6,wear=.3,under='#5a1a12',stain=.25,stc='#3a2a18',bump=.04,grime=.3);lin=M('lin','#cfc0a8','#a08f78',rough=.9,fab=.8,stain=.75,stc='#5a3a2a',sheen=.4);w,d,h=.92,.6,.5;lid=P.get('lid',34);n=P.get('n',3);out=P.get('out',0)
    for x in(-1,1):
        for y in(-1,1):cyl(.055,.055,.035,br,root,(x*.37,y*.22,.055),(0,90,15*x*y));box((.03,.05,.07),br,root,(x*.37,y*.22,.11),b=.006)
    B=E(root,(0,0,.14))
    for y in(-1,1):box((w,.03,h),lac,B,(0,y*(d/2-.015),h/2),b=.01)
    for x in(-1,1):box((.03,d-.04,h),lac,B,(x*(w/2-.015),0,h/2),b=.01);tor(.06,.01,br,B,(x*(w/2+.02),0,h*.55),(0,90,0));box((.02,.09,.03),br,B,(x*(w/2+.005),0,h*.68),b=.005)
    box((w,d,.03),lac,B,(0,0,.015),b=0)
    for y in(-1,1):box((w-.06,.012,h-.03),lin,B,(0,y*(d/2-.036),h/2+.01),b=.004)
    for x in(-1,1):box((.012,d-.07,h-.03),lin,B,(x*(w/2-.036),0,h/2+.01),b=.004)
    box((w-.07,d-.07,.3),M('void','#050304',rough=1,bump=0),B,(0,0,.18),b=0)
    for x in(-1,1):
        for z in(.06,h-.05):box((.09,.01,.09),br,B,(x*(w/2-.045),-d/2-.004,z),b=.004);[ell(.008,st,B,(x*(w/2-.045+q*.025),-d/2-.011,z+.022),seg=8) for q in(-1,1)]
    box((.12,.012,.15),br,B,(0,-d/2-.005,h-.1),b=.01);cyl(.012,.012,.02,blk,B,(0,-d/2-.01,h-.09),(90,0,0));box((.012,.02,.035),blk,B,(0,-d/2-.01,h-.115),b=0)
    gm=M('gpaint','#a8823a','#6d5222',rough=.35,metal=.6,wear=.5,under='#0d0b0c')
    if v==0:
        # gold waves, a little boat, a music-box key at the side
        for r in range(3):tube([(-.36+.045*i,-d/2-.004,.1+.07*r+.018*(1 if i%2 else -1)) for i in range(17)],.0045,gm,B)
        for s in(-1,1):tube([(s*.24-.06,-d/2-.004,.34),(s*.24,-d/2-.004,.315),(s*.24+.06,-d/2-.004,.34),(s*.24-.06,-d/2-.004,.34)],.005,gm,B);tube([(s*.24,-d/2-.004,.34),(s*.24,-d/2-.004,.43),(s*.24+.04,-d/2-.004,.36)],.004,gm,B)
        K=E(B,(w/2+.01,-.15,.2),(0,90,P.get('key',20)));cyl(.014,.014,.08,br,K,(0,0,.04));[tor(.04,.011,br,K,(s*.04,0,.1),(90,0,0)) for s in(-1,1)]
    else:
        # a nursery face painted on the front, smile under the lock
        fc=M('nface','#c9bda2','#9a8c70',rough=.3,coat=.6,wear=.16,under='#0d0b0c',crack=1,crs=7,grime=.2,stain=.5);cyl(.2,.2,.012,fc,B,(0,-d/2-.0,.25),(90,0,0),seg=48)
        for s in(-1,1):ell((.032,.006,.045),blk,B,(s*.075,-d/2-.008,.29));ell(.008,emit('kn','#fff0d0',5),B,(s*.075+.008,-d/2-.016,.305),seg=8);ell((.035,.004,.03),M('blush','#b0463a',rough=.4,coat=.6),B,(s*.125,-d/2-.007,.215))
        tube([(-.11,-d/2-.01,.19),(-.05,-d/2-.01,.135),(.05,-d/2-.01,.135),(.11,-d/2-.01,.19)],.01,RED_(),B)
        for s in(-1,1):
            for k in range(3):ell((.03,.005,.03),gm,B,(s*(.32+.04*(k%2)),-d/2-.004,.14+.1*k),seg=12)
    L=E(B,(0,d/2-.02,h),(-lid,0,0))
    solid(blob([((x*.1-.0,-d/2+.02,.0),(.075,d/2+.0,.16)) for x in range(-4,5)],lac,L,vox=.016,sm=5,cut=lambda c:c.z<.0),.02);solid(blob([((x*.1,-d/2+.02,.0),(.06,d/2-.03,.135)) for x in range(-4,5)],lin,L,vox=.016,sm=5,cut=lambda c:c.z<.004),.01)
    for x in(-.28,.28):tube([(x,.01,.01),(x,-.1,.15),(x,-.3,.172),(x,-.5,.14),(x,-d+.01,.01)],.012,br,L)
    for x in(-1,1):tube([(x*.36,-d/2+.06,h-.02),(x*.38,-.05,h+.1),(x*.37,d/2-.18,h+.12*lid/34)],.005,br,B)
    # the hand: far too long for the box, folded inside it
    wdm=M('kwood','#120e0d','#050404',rough=.25,coat=.7,wear=.05,under='#7a5a3a',ur=.6,crack=.3,crs=18,bump=.3,bs=60,grime=.2);y0=-d/2+.02
    HD[0]=H=E(B,(0,0,h+out),(0,0,0));X=[-.2,-.075,.05,.175,.3]
    for i in range(5):
        k=max(0,min(1,n-i));
        if k<=0:continue
        x=X[i];up=.1+.17*k;pts=[(x*.8,-.08,-.05),(x*.9,-.14,up),(x,y0-.04,up*.9+.03),(x*1.04,y0-.09-.04*k,-.02),(x*1.05,y0-.07,-.13*k-.01)]
        if k<1:pts=[(x*.8,-.08,-.05),(x*.9,-.14,.05+.2*k),(x*.95,-.2,.13+.24*k),(x,-.24,.1+.36*k)]
        chain(H,pts,[.026,.024,.021,.018,.006],[wdm],br);
    if out>0:
        chain(H,[(0,.05,-out-.1),(0,.02,-.12),(0,-.05,.03)],[.05,.055,.07],[wdm],br)
    return root
RED_=lambda:M('enr','#9a211b','#5f1210',rough=.18,coat=1,wear=.06,under='#6b5238',crack=.8,crs=9,stain=.35,bump=.08,grime=.25)
