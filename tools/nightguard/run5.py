from jobs3 import *
import nights4 as NN
H=lambda P,l,y,s=1:(lambda:setattr(NN.n_hush(P,l,y),'scale',(s,)*3))
# far away, standing still, looking straight into the lens
SP={2:(-1.6,2.6,0),4:(1.5,2.5,0),9:(.9,3.6,0),10:(5.2,2.0,0),13:(1.6,1.9,0)}
for i,l in SP.items():
    n=f'r{i:02d}_hush'
    if have(n):continue
    reset(14,960,540);rn.seed(3+i);ROOMS[i]();c=bpy.context.scene.camera.location;y=math.degrees(math.atan2(c.x-l[0],-(c.y-l[1])));cast.rnd.seed(7);new=fresh(H({},l,y));crop(n,f'r{i:02d}_',new,1.0)
if not have('r14_hush'):
    reset(14,960,540);rn.seed(17);r14();cast.rnd.seed(7);new=fresh(H({},(2.6,4.9,0),0,.95));crop('r14_hush','r14_L',new,1.0)
if not have('B_Ro_hush3'):
    import booth3;bk(14,rearl=0,blind=0);cast.rnd.seed(7);new=fresh(H({},(.1,3.6,-.35),0));bs('B_Ro_hush3',RR)
print('ALL5')
