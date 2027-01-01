import sys,os,traceback;from scare import *;import title,scare as SC,cast
from go import POSE
from PIL import Image,ImageFilter,ImageDraw
from bpy_extras.object_utils import world_to_camera_view as wcv
O='/home/claude/bl/out/';t0=time.time();N=[0]
def have(a):return os.path.exists(O+a+'.png')
def done(a):N[0]+=1;print('DONE',a,round(time.time()-t0),flush=True)
def full(a,exp):
    r=bpy.context.scene.render;r.use_border=False;shoot(O+'_t.png',exp);os.replace(O+'_t.png',O+a+'.png');done(a)
def fresh(f):
    b=set(bpy.data.objects);f();return [o for o in bpy.data.objects if o not in b]
def wipe(l):
    for o in l:bpy.data.objects.remove(o,do_unlink=True)
def crop(a,base,new,exp,mg=(.05,.07)):
    s=bpy.context.scene;r=s.render;bpy.context.view_layer.update();xs=[];ys=[]
    for o in new:
        if o.type not in('MESH','CURVE'):continue
        for c in o.bound_box:
            q=wcv(s,s.camera,o.matrix_world@Vector(c))
            if q.z>0:xs.append(q.x);ys.append(q.y)
    x0,x1,y0,y1=max(0,min(xs)-mg[0]-.03),min(1,max(xs)+mg[0]+.03),max(0,min(ys)-mg[1]-.05),min(1,max(ys)+mg[1])
    r.use_border=True;r.use_crop_to_border=True;r.border_min_x,r.border_max_x,r.border_min_y,r.border_max_y=x0,x1,y0,y1;shoot(O+'_t.png',exp)
    B=Image.open(O+base+'.png').convert('RGB');C=Image.open(O+'_t.png').convert('RGB');W,H=B.size;px,py=round(x0*W),round((1-y1)*H);m=Image.new('L',C.size,0);f=10
    e=[0 if px<=1 else f,0 if py<=1 else f,C.width-(0 if px+C.width>=W-1 else f),C.height-(0 if py+C.height>=H-1 else f)];ImageDraw.Draw(m).rectangle([e[0],e[1],e[2],e[3]],fill=255);m=m.filter(ImageFilter.GaussianBlur(4));B.paste(C,(px,py),m);B.save(O+a+'.png');done(a)
def step(f):
    try:f()
    except Exception:traceback.print_exc()
OC={1:['brass','brassW','brassE','pearl'],2:['brass','pearl'],3:['pearl','brass'],4:['brass','pearl','diver'],5:['brass','pearl','diver'],6:['patch','diver'],7:['brass','pearl','diver','brassN','pearlN','diverN'],8:['brass','pearl','diver','brassN','pearlN','diverN'],9:['diver'],10:['diver'],11:['patch'],12:['patch','patchN'],13:[],14:[]}
def room(i):
    n=lambda a:f'r{i:02d}_{a}'
    todo=[a for a in OC[i] if not have(n(a))]
    if not todo and have(n('')):return
    reset(14,960,540);rn.seed(3+i);sl=ROOMS[i]()
    if not have(n('')):full(n(''),1.0)
    for a in todo:
        cast.rnd.seed(7);x,y,z,yaw=sl[a];new=fresh(lambda:ACT[a.rstrip('NEW')](dict(POSE[a]),(x,y,z),yaw));crop(n(a),n(''),new,1.0);wipe(new)
for i in OC:step(lambda:room(i))
for t in(0,1):
    for q in(0,1):
        a=f't_{"lp"[q]}{t}'
        if not have(a):step(lambda:(title.title(t,bool(q),O+'_t.png',13),os.replace(O+'_t.png',O+a+'.png'),done(a)))
def turn(w):
    if all(have(f'u_{w}{k}') for k in range(8)):return
    reset(10,250,350);cyl(.95,1.0,.1,M('ped','#22302c',rough=.4,wear=.3,under='#8a6a30'),None,(0,0,-.05),b=.02,seg=64);rt=ACT[w]({},(0,0,0),0);h=1.35 if w=='patch' else 2.15
    lamp('SPOT',(-1.6,-2.6,3.4),(0,0,h*.55),'#ffd9a8',520,.15,50);lamp('AREA',(2.2,.8,2.4),(0,0,1.2),'#7fb4ff',120,.8);lamp('AREA',(.4,-3.4,1),(0,0,1.2),'#9fb0a8',40,1);cam((0,-3.9*h/2.1,h*.62),(0,0,h*.49),27)
    for k in range(8):rt.rotation_euler=(0,0,R(45*k));full(f'u_{w}{k}',.5)
for w in ACT:step(lambda:turn(w))
SC.run(ACT,have,O,done,step)
print('ALL',round(time.time()-t0),flush=True)
