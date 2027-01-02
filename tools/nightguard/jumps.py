# every jump scare moves: one bite in eight pictures (0.4 s), cut out, so the room stays visible behind. The head is thrown back and tilts while the
# jaw opens, then snaps forward again. Rising into the picture, shaking and the second bite are done by the shader
import sys;ARG=sys.argv[1:];sys.argv=sys.argv[:1]
import os,traceback
from nights4 import *;from toys import *;from rooms import *
import nights4 as NN,ghoul as GH,cast,jobs_home as JH
from brtry import drowned
from mathutils import Matrix,Vector
O='/home/claude/bl/out/';GHS=[];_g=GH.ghoul
def spy(Hd,*a,**k):GHS.append(Hd);return _g(Hd,*a,**k)
GH.ghoul=spy
REACH=dict(torso=(20,0,0),head=(-14,0,0),armR=(-96,24,0),foreR=(-30,0,0),armL=(-96,-24,0),foreL=(-30,0,0))
def feet(q=.62):return [(s*x,y,z) for s in(-1,1) for x,y,z in((q*.9,-.9,1.0),(q*1.9,-.7,1.2),(.9,-.1,.5),(.6,.5,.3))]
import toys as TY;ACT=dict(ACT,spindle=lambda P,l,y:TY.spindle(P,l,y,1),morrow=lambda P,l,y:TY.morrow(P,l,y,0),knell=lambda P,l,y:TY.knell(P,l,y,1))
W=dict(
 brass=lambda:ACT['brass'](dict(torso=(26,0,0),head=(-24,0,0),jaw=(50,0,0),armR=(-102,0,-46),foreR=(-36,0,0),armL=(-100,0,44),foreL=(-36,0,0),eyek=18),(0,0,0),0),
 pearl=lambda:ACT['pearl'](dict(ext=.4,nk=(0,-.35,-.1),head=(14,0,10),jaw=(38,0,0),wingL=(0,-105,-10),wingR=(0,105,10),eyek=14),(0,0,0),0),
 patch=lambda:ACT['patch'](dict(body=(34,0,0),head=(-22,0,0),jaw=(46,0,0),armL=(-106,0,26),foreL=(-16,0,0),armR=(-106,0,-26),foreR=(-16,0,0),curl=40,eyek=18),(0,0,0),0),
 diver=lambda:ACT['diver'](dict(body=(24,0,0),head=(-14,0,0),armR=(-104,22,0),foreR=(-24,0,0),armL=(-110,-22,0),foreL=(-20,0,0),eyek=45,glow=1.2),(0,0,0),0),
 morrow=lambda:ACT['morrow'](dict(body=(22,0,0),head=(-16,0,0),armL=(-126,-14,0),armR=(-130,14,0),eyek=20),(0,0,0),0),
 spindle=lambda:ACT['spindle'](dict(h=.9,head=(-4,0,0),body=(-10,0,0),feet=feet(),jaw=(34,0,0),eyek=22,web=0),(0,0,0),0),
 knell=None,
 silas=lambda:silas(dict(REACH,armR=(-38,26,0),foreR=(-62,0,0),armL=(-44,-26,0),foreL=(-66,0,0),jaw=(46,0,0),eyek=70),(0,0,0),0),
 elizabeth=lambda:elizabeth(dict(head=(8,0,0),armR=(-100,-10,0),foreR=(-20,0,0),armL=(-100,10,0),foreL=(-20,0,0),eyek=70),(0,0,0),0),
 xbrass=lambda:drowned(dict(REACH)),hush=lambda:GH.n_hush_scream(1.0,3),
 static=None,coat=lambda:JH.coatm(1,.9),lodger=lambda:(JH.lodg(1,.9),tube([(0,.05,.58),(0,.12,.22),(0,.2,-.3),(0,.25,-1.2)],[.10,.24,.20,.2],GH.skinm('losk','#b0a89e','#665e56',.3))),neigh=lambda:JH.neigh(1,1.),
 **{'n'+k:f for k,f in NN.NM.items()})
# how far below the eyes the middle of the picture is, how close the eye is, how wide it looks
CAM=dict(brass=(-.10,1.75,50),pearl=(-.14,1.02,64),patch=(-.06,1.15,50),diver=(-.06,1.4,50),morrow=(-.05,1.45,50),spindle=(-.05,1.1,50),knell=(-.0,1.3,50),silas=(-.08,1.55,50),elizabeth=(-.06,1.4,50),xbrass=(-.20,1.75,50),hush=(-.20,1.62,54),static=(-.08,1.35,50),coat=(-.26,1.35,50),lodger=(-.22,1.15,50),neigh=(-.12,1.15,50),
 nbrass=(-.10,1.9,50),npearl=(-.12,1.3,62),npatch=(-.06,1.25,50),ndiver=(-.06,1.6,50),nspindle=(.0,1.1,50),nmorrow=(-.16,1.5,50),nknell=(-.05,2.0,50),nsilas=(-.1,1.6,50),nelizabeth=(-.08,1.5,50))
BITE=[0,.45,.95,1,.97,.72,.32,.06]
def squeeze(H,k):
    """the long jaw of a torn face: everything below the lip is pushed up again"""
    for o in H.children_recursive:
        if o.type=='MESH':
            if 'v0' not in o:o['v0']=1;ST[o.name]=[v.co.copy() for v in o.data.vertices]
            if o.parent is H and (o.location.length<1e-4):
                for v,c in zip(o.data.vertices,ST[o.name]):v.co.z=c.z if c.z>-.03 else -.03+(c.z+.03)*k
                o.data.update()
            else:
                ST.setdefault(o.name+'z',o.location.z);z=ST[o.name+'z'];o.location.z=z if z>-.03 or o.parent is not H else -.03+(z+.03)*k
        elif o.type=='CURVE' and o.parent is H and o.location.length<1e-4:
            P=[q for sp in o.data.splines for q in (sp.bezier_points if sp.type=='BEZIER' else sp.points)]
            if o.name not in ST:ST[o.name]=[(q.co.z,q.handle_left.z,q.handle_right.z) if hasattr(q,'handle_left') else (q.co.z,) for q in P]
            f=lambda z:z if z>-.03 else -.03+(z+.03)*k
            for q,c in zip(P,ST[o.name]):
                if len(c)==3:q.handle_left_type=q.handle_right_type='FREE';q.handle_left.z=f(c[1]);q.handle_right.z=f(c[2])
                q.co.z=f(c[0])
            o.data.update_tag()
        elif o.type=='EMPTY' and o.parent is H:
            ST.setdefault(o.name+'z',o.location.z);z=ST[o.name+'z'];o.location.z=z if z>-.03 else -.03+(z+.03)*k
def shots(w):
    global ST
    if all(os.path.exists(O+f'z_{w}{i}.png') for i in range(8)):return
    for i,b in enumerate(BITE):
        re=w in('static','knell') or i==0
        if re:
            ST={};GHS.clear();reset(9,600,600);bpy.context.scene.render.film_transparent=True;bpy.context.scene.render.image_settings.color_mode='RGBA';cast.rnd.seed(7);rn.seed(3)
            if w=='static':JH.statics(1,.12+.9*b)
            elif w=='knell':ACT['knell'](dict(n=5,lid=34+60*b,out=.15+.34*b),(0,0,0),0)
            else:W[w]()
            bpy.context.view_layer.update();H=cast.HD[0];M0=H.matrix_world.copy();p=M0.translation.copy()
            if w=='knell':p=p+Vector((0,0,.1))
            if w=='nknell':p=Vector((0,-.2,.95))
            J=[(o,o.rotation_euler.x) for o in H.children_recursive if o.type=='EMPTY' and abs(o.rotation_euler.x)>R(20) and len(o.children) and abs(o.location.x)<.01 and o.location.z<.06] if not GHS or w=='nmorrow' else []
            dz,d,fo=CAM[w];c=p+Vector((0,0,dz));red=w in('hush','patch','spindle','knell') or w[0]=='n'
            lamp('SPOT',(p.x-.35,p.y-1.9,p.z-.35),p,'#ffe6c4' if w!='static' else '#c8dcff',190,.06,62,.7);lamp('SPOT',(p.x+1.5,p.y+.8,p.z+.9),p,'#ff3a20' if red else '#5a8aff',300,.2,62);lamp('AREA',(p.x-1.5,p.y+.5,p.z+.5),p,'#5f8fff',150,.4);world((.01,.012,.016),.25);cam((c.x,c.y-d,c.z),c,fo);bpy.context.scene.camera.data.clip_start=.01;C0=bpy.context.scene.camera.location.copy()
        for o,a in J:o.rotation_euler.x=a*(.16+.95*b)
        for h in GHS:squeeze(h,.16+.84*b)
        t=Matrix.Rotation(R(-20*b+5*(1-b)),4,'X')@Matrix.Rotation(R(22*b-3*(1-b)),4,'Y')@Matrix.Rotation(R(9*b),4,'Z')
        if w in('spindle','morrow'):t=Matrix.Rotation(R(-4*b+12*(1-b)),4,'X')@Matrix.Rotation(R(30*b-8*(1-b)),4,'Y')@Matrix.Rotation(R(14*b-8),4,'Z')
        if w in('knell','nknell'):t=Matrix.Rotation(R(-10*b),4,'X')@Matrix.Rotation(R(16*b-5),4,'Y')
        if w in('knell','nknell'):
            r=H
            while r.parent:r=r.parent
            if i==0 or re:R0=r.matrix_world.copy()
            r.matrix_world=Matrix.Translation(p)@t@Matrix.Translation(-p)@R0
        else:H.matrix_world=Matrix.Translation(p+Vector((.05*b,-.10*b,.03*b)))@t@Matrix.Translation(-p)@M0
        bpy.context.scene.camera.location=C0+Vector((0,.12*b*CAM[w][1],0));shoot(O+f'z_{w}{i}.png',.75);print('DONE',w,i,flush=True)
if __name__=='__main__':
    for w in ARG:
        try:shots(w)
        except Exception:traceback.print_exc()
    print('JUMPSDONE',flush=True)
