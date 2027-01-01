# the last thing you see: eight pictures each, one body coming at you
import sys,os,traceback
from nights4 import *;from toys import *;from rooms import *;import nights4 as NN,ghoul as GH
import cards
O='/home/claude/bl/out/'
def have(n):return os.path.exists(O+n+'.png')
def scene(w):
    if w=='silas':return silas(dict(torso=(20,0,0),head=(-14,0,0),jaw=(40,0,0),armR=(-96,24,0),foreR=(-30,0,0),armL=(-96,-24,0),foreL=(-30,0,0),eyek=70),(0,0,0),0)
    if w=='elizabeth':return elizabeth(dict(head=(8,0,0),armR=(-100,-10,0),foreR=(-20,0,0),armL=(-100,10,0),foreL=(-20,0,0),eyek=70),(0,0,0),0)
    return NN.NM[w[1:]]()
W=['hush','silas','elizabeth']+['n'+k for k in NN.NM]
def lights(p,w,m):
    lamp('SPOT',(p.x-.3,p.y-1.9,p.z-.5),p,'#ffe6c4',150+150*m,.06,60,.7);lamp('SPOT',(p.x+1.5,p.y+.8,p.z+.9),p,'#ff3a20' if w=='hush' or w[0]=='n' else '#3fe0b0',300,.2,60);lamp('AREA',(p.x-1.5,p.y+.5,p.z+.5),p,'#5f8fff',150,.4);world((.01,.012,.016),.2)
BUILT=None
for w in sys.argv[1:] or W:
    for f in range(8):
        n=f's_{w}{f}'
        if have(n):continue
        try:
            k=f/7;m=1-(1-k)**2.2
            if w=='hush' or BUILT!=w:reset(9,520,520);cast.rnd.seed(7)
            else:
                for o in list(bpy.data.objects):
                    if o.type in('LIGHT','CAMERA'):bpy.data.objects.remove(o,do_unlink=True)
            if w=='hush':
                GH.n_hush_scream(.05+1.05*m,3);bpy.context.view_layer.update();p=cast.HD[0].matrix_world.translation.copy()+Vector((0,0,-.16*m));d,fo=2.5-1.85*m,32+44*m
            else:
                if BUILT!=w:r=scene(w);rz=r.rotation_euler[2];BUILT=w
                r.rotation_euler[2]=rz+R(10*math.sin(f*2.2)*(1-m*.5));bpy.context.view_layer.update();p=cast.HD[0].matrix_world.translation.copy()+Vector((0,0,.04));
                if 'knell' in w:p=Vector((0,-.2,.95))
                if w in('nsilas','nelizabeth','nmorrow'):p=p+Vector((0,0,-.1))
                e={'nspindle':.62,'npatch':.66,'npearl':.7,'nknell':1.0,'nbrass':.9,'ndiver':.95}.get(w,.95);d,fo=2.6-(2.6-e)*m,34+20*m
            lights(p,w,m);cam((p.x+.12*(1-m),p.y-d,p.z-.12-.1*(1-m)),p,fo,6*math.sin(f*2.4)*(1-.3*m));bpy.context.scene.camera.data.clip_start=.01;shoot(O+'_ts.png',.75);os.replace(O+'_ts.png',O+n+'.png');print('DONE',n,flush=True)
        except Exception:traceback.print_exc()
print('SCAREDONE')
