import sys,os,traceback
from ship import *;from pano import *
O='/home/claude/bl/out/'
def have(n):return os.path.exists(O+n+'.png')
DR=len(sys.argv)>1 and sys.argv[1]=='d';ONLY=sys.argv[2:] if DR else sys.argv[1:]
def start(**k):reset(4 if DR else 9,64,64);rn.seed(3);ship(**k)
def snap(n,spot,box=None):
    pano(EYE[spot],AIM[spot],6 if DR else 10);bpy.context.scene.render.use_border=False
    if box:region(box)
    if not DR:
        import json;q=json.load(open(O+'boxes.json')) if os.path.exists(O+'boxes.json') else {};q[n]=box;json.dump(q,open(O+'boxes.json','w'))
    p=O+('_d_' if DR else '')+n+'.png';t=O+'_tp.png';shoot(t,1.0);os.replace(t,p);print('DONE',n,flush=True)
def fresh(f):
    b=set(bpy.data.objects);cast.rnd.seed(7);f();return [o for o in bpy.data.objects if o not in b]
def wipe(l):[bpy.data.objects.remove(o,do_unlink=True) for o in l]
PW=(-2,48,-26,26);CB=(-46,46,-18,26);SB=(-24,24,-34,24)
def job(n,spot,box,f=None,**k):return(n,spot,box,f,k)
def sil(x,z,P):return lambda:silas(P,(x,1.05+(-1.55-x)*.4,z),66,0)
def eli(y,z,P,s=1.1):
    def f():e=elizabeth(P,(.1,y,z),0,0);e.scale=(s,)*3
    return f
def dvr(x,z,P):return lambda:ACT['diver'](P,(x,1.05+(-1.55-x)*.4,z),68)
def brs(y,P):return lambda:ACT['brass'](P,(-.06,y,.04),180)
def bl(*a,**k):lamp(*a,**k)
J=[job('D3C','C',None),job('D3W','W',None),job('D3S','S',None),
 job('D3W_pump','W',(-50,24,-44,12),None,W=dict(pump=1)),job('D3W_cover','W',(0,46,-10,24),None,W=dict(cover=1)),job('D3W_cross','W',(-16,66,-44,10),None,W=dict(cross=1)),job('D3W_high','W',None,None,level=.62),job('D3S_bar','S',(-32,32,-38,24),None,S=dict(bar=1)),
 job('D3W_silas1','W',PW,sil(-4.25,-.62,dict(torso=(10,0,0),head=(-20,0,0),armR=(-165,10,0),foreR=(-8,0,0),armL=(-20,0,0)))),
 job('D3W_silas2','W',PW,sil(-4.15,-.3,dict(torso=(14,0,0),head=(-14,10,0),armR=(-150,10,0),foreR=(-20,0,0),armL=(-120,-16,0),foreL=(-30,0,0)))),
 job('D3W_silas3','W',PW,sil(-3.95,-.02,dict(torso=(20,0,0),head=(-14,-8,0),jaw=(36,0,0),armR=(-60,46,0),foreR=(-50,0,0),armL=(-70,-50,0),foreL=(-40,0,0),eyek=70))),
 job('D3W_diver1','W',PW,dvr(-4.6,.02,dict())),job('D3W_diver2','W',PW,dvr(-4.05,-.02,dict(body=(12,0,0),head=(-4,8,0),armR=(-96,10,0),foreR=(-20,0,0),eyek=60,glow=1.5))),
 job('D3C_elizabeth1','C',CB,eli(8.2,.2,dict(head=(4,8,0)))),job('D3C_elizabeth2','C',CB,eli(6.5,.25,dict(head=(6,-12,0)))),job('D3C_elizabeth3','C',CB,eli(5.55,-.1,dict(head=(8,10,0),torso=(12,0,0),armR=(-96,-8,0),foreR=(-20,0,0),armL=(-96,8,0),foreL=(-20,0,0),eyek=70),1.22)),
 job('D3C_hush1','C',CB,lambda:NN.n_hush({},(-1.7,8.6,-.1),8)),
 job('D3S_brass1','S',SB,brs(-3.95,dict(head=(0,0,0),torso=(6,0,0))),S=dict(push=13)),
 job('D3S_brass2','S',SB,brs(-3.62,dict(torso=(16,0,0),head=(-6,-6,0),jaw=(30,0,0),armR=(-84,10,0),foreR=(-20,0,0),armL=(-70,-10,0),foreL=(-30,0,0),eyek=24)),S=dict(push=36))]
last=None
for n,spot,box,f,k in J:
    if (ONLY and n not in ONLY) or (not DR and have(n)):continue
    try:
        if last!=repr(k):start(**k);last=repr(k)
        new=fresh(f) if f else []
        if f:
            if 'silas' in n or 'diver' in n:lamp('SPOT',(-3.35,1.5,1.05),(-4.2,2.0,1.7),'#ffc890',34,.06,70,.8);lamp('AREA',(-4.9,1.2,2.6),(-4.0,1.7,1.6),'#7fe8d0',120,.5)
            if 'eliz' in n or 'hush' in n:lamp('SPOT',(.9,4.75,.95),(0,6.2,1.8),'#ffd8a8',420,.1,70,.8);lamp('AREA',(-2.4,7.2,3.4),(0,6,1.4),'#9fe8d8',520,.8);lamp('SPOT',(1.6,5.0,2.9),(0,6.6,1.8),'#9fe8d8',260,.1,60,.8)
            if 'brass' in n:lamp('SPOT',(.2,-2.6,1.7),(0,-4,1.7),'#ffc890',46,.08,60,.8);lamp('SPOT',(.3,-5.4,3.3),(0,-3.9,1.8),'#7fe8d0',160,.1,60,.6)
        snap(n,spot,box);wipe(new)
        if f:last=None
    except Exception:traceback.print_exc()
print('SHIPDONE')
