import sys;from nights4 import *;from rooms import *
def st(ch,w=560,h=760):
    reset(16,w,h);d=ch>=3
    wall={1:('wt1','#33443f'),2:('wt2','#2c3a42'),3:('wt3','#1c332f'),4:('wt4','#1e1b20')}[ch];box((9,.15,5),wallm(wall[0],wall[1],None,pat='wv',ps=(4,.25),gap=.008),None,(0,2.3,2.5),b=0);box((9,7,.2),M('ft%d'%ch,'#3a2c20','#201712',rough=.35,pat='plank',ps=(2,.18),gap=.006,wet=.9,stain=.5),None,(0,0,-.1),b=0)
    if not d:lamp('SPOT',(-2.0,-2.8,3.0),(0,0,1.0),'#ffd6a0',640,.12,50);lamp('AREA',(2.6,1.0,2.4),(0,0,1),'#6fa8ff',220,.9);lamp('AREA',(.5,-3.6,1.1),(0,0,.9),'#a8b8b0',44,1);world((.05,.07,.1),.35);return
    bpy.data.objects.remove([o for o in bpy.data.objects if o.type=='MESH'][0],do_unlink=True);box((12,.15,6),wallm(wall[0],wall[1],None,pat='wv',ps=(4,.25),gap=.008),None,(0,4.6,2.5),b=0)
    u,rm=(('#a8f0d8','#3fb8a0') if ch==3 else ('#ffc890','#5f8fff'));lamp('SPOT',(-.7,-2.4,.3),(0,-.1,1.6),u,420,.05,58,.7);lamp('SPOT',(1.0,-2.9,2.5),(0,0,1.75),'#dfe6ee',420,.16,34,.9);lamp('SPOT',(-1.0,-2.9,2.0),(0,0,1.1),'#c8d0d8',200,.3,50,.9);lamp('AREA',(2.0,1.3,2.5),(0,0,1.5),rm,420,.5);lamp('AREA',(-2.0,1.3,2.4),(0,0,1.3),rm,330,.5);world((.03,.04,.06),.25)
import ghoul as GH
C={'6scream':(4,GH.n_hush_scream,3.3),'7faint':(4,GH.faint,3.05),'1brass':(1,lambda:brass({},(0,0,0),10),2.4),'1pearl':(1,lambda:pearl({},(0,0,0),-12),2.5),'1patch':(1,lambda:patch({},(0,0,0),10),1.75),'1diver':(1,lambda:diver({},(0,0,0),10),2.3),
 '2spindle':(2,lambda:spindle({},(0,0,0),12,1),2.15),'2morrow':(2,lambda:morrow({},(0,0,0),12,0),1.95),'2knell':(2,lambda:knell(dict(n=3),(0,0,0),14,1),1.5),
 '3silas':(3,lambda:silas({},(0,0,0),12),2.55),'3elizabeth':(3,lambda:elizabeth({},(0,0,0),-10),2.45),'5hush':(4,n_hush,2.95),**{'4'+k:(4,f,dict(patch=2.1,knell=2.15,brass=2.5,pearl=2.95,morrow=2.1,diver=2.3,silas=2.7,elizabeth=2.7,spindle=2.35)[k]) for k,f in NM.items()}}
def dim(k):
    if k=='6scream':
        for o in bpy.data.objects:
            if o.type=='LIGHT' and o.location.y<0:o.data.energy*=1.0
        return
    if k not in('5hush','7faint'):return
    for o in bpy.data.objects:
        if o.type=='LIGHT':o.data.energy*=.16 if o.location.y<0 else .5
def facecam(k,d=1.15,fov=34,side=.25):
    bpy.context.view_layer.update();h=cast.HD[0].matrix_world;p=h.translation+Vector((0,0,.06))
    dd=dict(scream=1.9,silas=1.45,elizabeth=1.35,morrow=1.3,spindle=.9,patch=.95,pearl=1.0,knell=1.5,hush=1.75).get(k[1:],d);z=p.z
    if 'knell' in k and k[0]=='4':p=Vector((0,-.2,.95))
    if k=='2knell':p=Vector((0,-.1,.62))
    if k=='6scream':p=p+Vector((0,0,-.2))
    if k[0]=='4' and k[1:] in('silas','elizabeth','morrow'):p=p+Vector((0,0,-.1))
    return cam((p.x+side,p.y-dd*1.25,p.z-.16),p,fov)
if __name__=='__main__':
    for k in (sys.argv[1:] or C):
        try:
            ch,f,H=C[k];st(ch);cast.rnd.seed(7);f();dim(k);cam((0,-4.2*H/2.2,H*(.5 if ch<3 else .34)),(0,0,H*(.49 if ch<3 else .53)),27.5 if ch<3 else 26);shoot('out/_c_%s.png'%k,.6 if ch<3 else .75)
            bpy.context.scene.render.resolution_x=bpy.context.scene.render.resolution_y=560;facecam(k);shoot('out/_f_%s.png'%k,.6 if ch<3 else .75)
        except Exception:
            import traceback;traceback.print_exc()
