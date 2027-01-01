from jobs4 import *
import jobs4,booth3 as B3
jobs4.BT=B3;NEAR=jobs4.NEAR
for s,k in(('W',1),('E',-1)):NEAR[s+'morrow']=dict(body=(10,0,0),head=(10,11*k,0),armL=(-62,-16,0),armR=(-70,14,0))
def mglass(si):
    C,S=(WR,WS) if si=='W' else (ER,ES)
    for lit in(1,0):
        L=[f for f in('N','A','1','2','3') if not have(f'B_{si}{lit}_morrow{f}')]
        if not L:continue
        bk(9 if lit else 5,**({'lamp'+si:1} if lit else {}))
        for f in L:
            def one():
                P,loc,yaw=pose('morrow',si,f);cast.rnd.seed(7);new=fresh(lambda:ACT['morrow'](dict(P),loc,yaw));bs(f'B_{si}{lit}_morrow{f}',S);wipe(new)
            step(one)
def ft(a):return [(s*x,y,z) for s in(-1,1) for x,y,z in a]
def rear4():
    F={0:[('spindle',1,(.05,2.6,-.05),dict(h=.72,feet=ft(((.5,-.42,1.36),(.8,-.38,1.0),(.9,.2,.6),(.6,.5,.5))))),('spindle',3,(.05,2.75,.95),dict(h=.72,feet=ft(((.5,-.58,.36),(.82,-.5,.9),(.9,-.3,.2),(.7,.1,.0))),jaw=(30,0,0))),('knell',1,(.02,2.62,.5),dict(n=3,lid=50)),('knell',3,(.02,2.6,.52),dict(n=5,lid=80,out=.3))],
       1:[('spindle',1,(.05,2.5,.98),dict(h=.72,feet=ft(((.4,-.4,1.5),(.75,-.36,1.45),(.9,.2,.6),(.6,.5,.5))))),('spindle',3,(.05,2.5,1.2),dict(h=.72,feet=ft(((.45,-.46,.5),(.8,-.42,.55),(.9,.2,.2),(.7,.3,.0))))),('knell',1,(.02,2.5,1.4),dict(n=3,lid=40)),('knell',3,(.02,2.5,1.46),dict(n=5,lid=70,out=.16))]}
    for bl in(1,0):
        L=[x for x in F[bl] if not have(f'B_R{"ob"[bl]}_{x[0]}{x[1]}')]
        if not L:continue
        bk(14,rearl=1,blind=bl)
        for w,f,l,P in L:
            def one():cast.rnd.seed(7);new=fresh(lambda:ACT[w](dict(P),l,0));bs(f'B_R{"ob"[bl]}_{w}{f}',RR);wipe(new)
            step(one)
mglass('W');rear4();mglass('E')
room3(7,[('morrowN','morrow',(.75,-1.7,0,14,dict(body=(10,0,0),legL=(-16,0,0),legR=(14,0,0))))]);room3(8,[('morrowN','morrow',(-.9,-1.6,0,-14,dict(body=(10,0,0),legL=(-16,0,0),legR=(14,0,0))))])
room3(12,[('spindleN','spindle',(.35,.1,0,30,{})),('knellN','knell',(.3,-.2,0,30,dict(n=4,lid=50)))])
# ------ the breaches
import scare as SC,booth4
L_=SC.L;ez=SC.ez
def put(who,f):
    k=f/7;m=ez(min(1,k*1.25));w=math.sin(f*2.4)*(6 if k>.45 else 2);cast.rnd.seed(7)
    if who=='morrow':st,en=(-.7,1.5,-.3),(.0,.92,.12);P=dict(body=(8+18*m,0,0),head=(-8-10*m,11+w,0),armL=(-90-40*m,-14,0),armR=(-90-44*m,14,0),eyek=20);yaw=-12*(1-m)
    if who=='spindle':st,en=(.1,1.6,1.2),(.0,.6,.05);o=1-m;P=dict(h=.72,head=(4-10*m,w,0),body=(-10,0,0),feet=ft_(m),eyek=22,web=0);yaw=8*o
    if who=='knell':st,en=(.35,1.7,-.5),(.0,.78,-.06);P=dict(n=5,lid=30+60*m,out=.1+.35*m);yaw=10*(1-m)+w*.4
    a=ACT[who](P,(0,0,0),yaw);bpy.context.view_layer.update();h=cast.HD[0].matrix_world.translation;t=L_(st,en,m);off=dict(morrow=.02,spindle=.07,knell=-.1)[who];a.location=(t[0]-h.x,-1.68+t[1]-h.y,1.28+t[2]-h.z-off)
    lamp('SPOT',(-.25,-1.5,.55),(0,-1.05,1.3),'#ffb060',16+16*m,.1,90,.6);lamp('SPOT',(-1.6,.2,2.3),(0,-1,1.35),'#6fa8ff',150,.1,60,.5);lamp('SPOT',(1.7,.1,2.1),(0,-1,1.35),'#6fa8ff' if who=='morrow' else '#ff5a3a',110,.1,60,.5);lamp('AREA',(.35,-1.72,1.75),(0,-1,1.25),'#e0f0e8',5+5*m,.3)
    world((.05,.07,.1),.3);cam((0,-1.68,1.28),(0,0,1.28),74,w*.5);bpy.context.scene.camera.data.clip_start=.01
def ft_(m):
    q=.34+.3*m;return [(s*x,y,z) for s in(-1,1) for x,y,z in((q*.9,-.62-.3*m,.5+.5*m),(q*1.9,-.5-.2*m,.9+.3*m),(.9,-.1,.5),(.6,.5,.3))]
L0=[(w,f) for w in('morrow','spindle','knell') for f in range(8) if not have(f's_{w}{f}')]
if L0:
    reset(10,520,520);rn.seed(3);booth4.booth(dead=0)
    for o in list(bpy.data.objects):
        if o.type=='LIGHT':o.data.energy*=.45
    for w,f in L0:
        def one():
            b=set(bpy.data.objects);put(w,f);p=O+'_t%s.png'%TAG;shoot(p,.7);os.replace(p,O+f's_{w}{f}.png');done(f's_{w}{f}')
            for o in [o for o in bpy.data.objects if o not in b]:bpy.data.objects.remove(o,do_unlink=True)
        step(one)
print('ALL42')
