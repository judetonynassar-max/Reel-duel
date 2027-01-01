import sys
SRC=open('jobs_ship.py').read();exec(SRC.split("PW=(")[0].replace('from ship import *','from circus import *').replace('ship(**k)','circus(**k)'))
WB=(-34,46,-26,38);SB=(-28,28,-36,30);CB=(-38,38,-34,40)
def job(n,spot,box,f=None,**k):return(n,spot,box,f,k)
def nm(w,loc,yaw,sc):
    def f():
        r=NN.NM[w]();r.location=loc;r.rotation_euler[2]+=math.radians(yaw);r.scale=tuple(a*sc for a in r.scale)
    return f
def hu(y,z):return lambda:NN.n_hush({},(0,y,z),0)
J=[job('D4C','C',None),job('D4W','W',None),job('D4S','S',None),job('D4W_latch','W',(8,42,-16,18),None,W=dict(latch=1)),job('D4S_cloth','S',(-34,34,-38,30),None,S=dict(cloth_=1)),job('D4C_lid','C',(-14,14,-32,-4),None,D=dict(lid=1)),
 *[job('D4C_hush%d'%i,'C',CB,hu(y,z)) for i,(y,z) in enumerate(((5.3,.62),(3.7,0),(2.55,0),(.55,0)))],
 job('D4W_nbrass1','W',WB,nm('brass',(-4.95,2.0,.66),68,.78)),job('D4W_nbrass2','W',WB,nm('brass',(-4.5,1.95,.66),76,.82),W=dict(bars=1)),
 job('D4W_npearl1','W',WB,nm('pearl',(-5.0,1.75,.1),74,.86),W=dict(lift=.55)),job('D4W_npearl2','W',WB,nm('pearl',(-4.6,1.7,.12),74,.92),W=dict(lift=1)),
 job('D4W_ndiver1','W',WB,nm('diver',(-4.35,1.95,.66),76,.88)),
 job('D4W_nmorrow1','W',WB,nm('morrow',(-4.95,2.1,.66),70,.86),W=dict(bend=.45)),job('D4W_nmorrow2','W',WB,nm('morrow',(-4.35,1.95,.66),76,.98),W=dict(bend=1)),
 job('D4W_nsilas1','W',WB,nm('silas',(-4.35,1.95,.6),74,.82),W=dict(hook=1)),job('D4W_nsilas2','W',WB,nm('silas',(-5.0,2.6,.6),78,.74)),
 *[job('D4S_npatch%d'%i,'S',SB,nm('patch',(0,-4.6+.2*i,(.0,.1,.25)[i-1]),180,(1.,1.15,1.35)[i-1]) if i>1 else None,S=dict(coins=i)) for i in(1,2,3)],
 job('D4S_nelizabeth1','S',SB,nm('elizabeth',(0,-5.4,0),180,1.)),job('D4S_nelizabeth2','S',SB,nm('elizabeth',(0,-4.35,0),180,1.05),S=dict(flap=1)),
 *[job('D4C_nspindle%d'%i,'C',CB,nm('spindle',(.1,yy,z),0,sc)) for i,yy,z,sc in((1,3.4,2.9,.62),(2,3.0,1.9,.78),(3,2.6,.9,.92))],
 *[job('D4C_nknell%d'%i,'C',(-14,14,-32,2),None,D=dict(open=-(10,20,40)[i-1],fing=i)) for i in(1,2,3)]]
last=None
for n,spot,box,f,k in J:
    if (ONLY and n not in ONLY) or (not DR and have(n)):continue
    try:
        if last!=repr(k):start(**k);last=repr(k)
        new=fresh(f) if f else []
        if f and spot=='W':lamp('SPOT',(-2.6,1.4,2.1),(-4.5,2.2,1.9),'#ffd8a0',150,.1,60,.8);lamp('AREA',(-5.1,3.0,2.6),(-4.4,2.1,1.7),'#ff5a3a',26,.3)
        if f and spot=='S':lamp('SPOT',(.5,-1.2,1.2),(0,-4.3,1.7),'#ffd8a0',230,.1,50,.8);lamp('SPOT',(1.0,-6.2,3.3),(0,-4.5,1.9),'#6f9fff',240,.1,60,.6)
        if f and 'hush' not in n and spot=='C':lamp('SPOT',(-.6,.6,1.2),(.2,3.4,2.4),'#ffd8a0',170,.1,60,.8)
        snap(n,spot,box);wipe(new)
        if f:last=None
    except Exception:traceback.print_exc()
print('CIRCUSDONE')
