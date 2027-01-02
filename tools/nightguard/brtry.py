from halls2 import *
import ghoul as GH
def drowned(P):
    M('coat','#1a2428','#0b1012',rough=.45,coat=.3,fab=1,wear=.5,under='#3a3428',stain=1,stc='#0c1410',salt=.7);M('bskin','#77705f','#3c382e',rough=.35,coat=.3,crack=.6,stain=1,stc='#1a1a12')
    r=ACT['brass']({**P,'eyek':0},(0,0,0),0);bpy.context.view_layer.update();Hd=cast.HD[0];hz=Hd.matrix_world.translation.z
    for o in list(Hd.children_recursive):
        if o.type=='MESH' or o.type=='CURVE':
            zs=[(o.matrix_world@Vector(c)).z for c in o.bound_box];
            if max(zs)-hz<.30 or (min(zs)-hz<.05):o.hide_render=True
    gh=E(Hd,(0,-.06,.05),(0,0,0));gh.scale=(1.75,1.6,1.6);GH.ghoul(gh,.40,.1,'pin',90,1,0,GH.skinm('ghsk6','#7c7466','#3c382e',.28),33)
    iv=M('ivr','#cfc2a0','#8a7a58',rough=.3,coat=.4,crack=.5,stain=.7)
    for s in(-1,1):tube([(s*.1,-.3,-.02),(s*.13,-.4,-.3),(s*.11,-.42,-.62),(s*.06,-.38,-.86)],[.05,.045,.033,.008],iv,Hd)
    return r
if __name__=='__main__':
    P=[dict(torso=(18,0,4),head=(-14,8,0),legL=(-24,0,0),legR=(20,0,0),armR=(-34,14,0),foreR=(-24,0,0),armL=(-14,-14,0),foreL=(-20,0,0)),dict(torso=(18,0,-4),head=(-14,-8,0),legL=(20,0,0),legR=(-24,0,0),armR=(-14,14,0),foreR=(-20,0,0),armL=(-34,-14,0),foreL=(-24,0,0)),dict(torso=(30,0,0),head=(-28,0,0),armR=(-112,40,0),foreR=(-14,0,0),armL=(-112,-40,0),foreL=(-14,0,0))]
    for n in('br0','br1','br2','hu0','hu1','m5','m7','h7b'):
        if os.path.exists(f'out/{n}.png') and not os.path.exists(f'out/old_{n}.png'):os.rename(f'out/{n}.png',f'out/old_{n}.png')
    for i,Q in enumerate(P):cut(f'br{i}',lambda Q=Q:drowned(Q),sc=2.7)
    cut('hu0',lambda:NN.n_hush(yaw=4),sc=3.05);cut('hu1',lambda:NN.n_hush(dict(torso=(16,0,0),head=(-10,0,0),armR=(-100,10,0),foreR=(-10,0,0),armL=(-100,-10,0),foreL=(-10,0,0)),yaw=0),sc=3.05)
    for f in range(8):
        if have(f's_xbrass{f}'):continue
        k=f/7;m=1-(1-k)**2.2;reset(9,520,520);cast.rnd.seed(7);r=drowned(dict(torso=(20,0,0),head=(-14,0,0),armR=(-96,24,0),foreR=(-30,0,0),armL=(-96,-24,0),foreL=(-30,0,0)));r.rotation_euler[2]+=R(10*math.sin(f*2.2)*(1-m*.5));bpy.context.view_layer.update();p=cast.HD[0].matrix_world.translation.copy()+Vector((0,0,-.02));d,fo=2.6-1.5*m,34+20*m
        lamp('SPOT',(p.x-.3,p.y-1.9,p.z-.5),p,'#ffe6c4',150+150*m,.06,60,.7);lamp('SPOT',(p.x+1.5,p.y+.8,p.z+.9),p,'#3fe0b0',300,.2,60);lamp('AREA',(p.x-1.5,p.y+.5,p.z+.5),p,'#5f8fff',150,.4);world((.01,.012,.016),.2);cam((p.x+.12*(1-m),p.y-d,p.z-.12-.1*(1-m)),p,fo,6*math.sin(f*2.4)*(1-.3*m));bpy.context.scene.camera.data.clip_start=.01;shoot(f'out/s_xbrass{f}.png',.75);print('DONE',f,flush=True)
    for k in('m5','m7'):
        if not have(k):reset(14,512,533);rn.seed(3);MW[k]();light();ortho(512,533,(0,0,0,2.4,2.5),(0,-3,1.25),f'out/{k}.png',(90,0,0))
    if not have('h7b'):reset(14,512,533);rn.seed(3);base();pump();light();ortho(512,533,(0,0,0,2.4,2.5),(0,-3,1.25),'out/h7b.png',(90,0,0))
    print('BRDONE',flush=True)
