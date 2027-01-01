from booth import *
def L(a,b,k):return tuple(x+(y-x)*k for x,y in zip(a,b))
def ez(k):return 1-(1-k)**3
NF=8
def put(who,f):
    k=f/(NF-1);m=ez(min(1,k*1.25));w=math.sin(f*2.4)*(6 if k>.45 else 2)
    cast.rnd.seed(7)
    if who=='brass':st,en=(-.8,1.5,-.35),(.0,.98,.17);P=dict(torso=(6+20*m,0,-12*(1-m)),head=(-12-16*m,w-24*(1-m),-30*(1-m)),jaw=(6+44*m,0,0),armR=(-60-42*m,0,-46*m),foreR=(-36,0,0),armL=(-50-50*m,0,44*m),foreL=(-36,0,0),eyek=18);yaw=-14*(1-m)
    if who=='pearl':st,en=(.25,.95,-.95),(-.15,.92,.1);P=dict(ext=.1+.3*m,nk=(0,-.35,-.1),head=(34-26*m,w*.8-8*m,30*m),jaw=(8+26*m,0,0),wingL=(0,-60-45*m,-10),wingR=(0,60+45*m,10),eyek=14);yaw=0
    if who=='patch':st,en=(.65,1.35,-.3),(.0,.54,.04);P=dict(body=(34,0,0),head=(-18-2*m,w*1.4+18*(1-m),0),jaw=(12+32*m,0,0),armL=(-100-6*m,0,26*m),foreL=(-30+14*m,0,0),armR=(-100-6*m,0,-26*m),foreR=(-30+14*m,0,0),curl=26+14*m,eyek=18);yaw=12*(1-m)
    if who=='diver':st,en=(.95,1.5,.1),(0,.6,.0);P=dict(body=(8+16*m,0,0),head=(-4-10*m,w*.6+14*(1-m),18*(1-m)),armR=(-70-34*m,22,0),foreR=(-24,0,0),armL=(-60-50*m,-22,0),foreL=(-20,0,0),eyek=45,glow=1.2);yaw=16*(1-m)
    a=ACT[who](P,(0,0,0),yaw);bpy.context.view_layer.update();h=cast.HD[0].matrix_world.translation;t=L(st,en,m);off=dict(brass=.03,pearl=.06,patch=.0,diver=0)[who];a.location=(t[0]-h.x,-1.68+t[1]-h.y,1.28+t[2]-h.z-off)
    lamp('SPOT',(-.25,-1.5,.55),(0,-1.05,1.3),'#ffb060',16+16*m,.1,90,.6);lamp('SPOT',(-1.6,.2,2.3),(0,-1,1.35),'#6fa8ff',150,.1,60,.5);lamp('SPOT',(1.7,.1,2.1),(0,-1,1.35),'#ff5a3a' if who=='patch' else '#6fa8ff',110,.1,60,.5);lamp('AREA',(.35,-1.72,1.75),(0,-1,1.25),'#e0f0e8',5+5*m,.3)
    world((.05,.07,.1),.3);cam((0,-1.68,1.28),(0,0,1.28),74,w*.5);bpy.context.scene.camera.data.clip_start=.01

def run(ACT,have,O,done,step):
    L0=[(w,f) for w in ACT for f in range(NF) if not have(f's_{w}{f}')]
    if not L0:return
    reset(10,520,520);rn.seed(3);booth(dead=0)
    for o in list(bpy.data.objects):
        if o.type=='LIGHT':o.data.energy*=.45
    for w,f in L0:
        def one():
            b=set(bpy.data.objects);put(w,f);shoot(O+'_t.png',.7);os.replace(O+'_t.png',O+f's_{w}{f}.png');done(f's_{w}{f}')
            for o in [o for o in bpy.data.objects if o not in b]:bpy.data.objects.remove(o,do_unlink=True)
        step(one)
