from jobs3 import *
import go
POSE=go.POSE
ROUTE=[('brass',1,2),('brass',1,3),('brass',2,4),('brass',3,5),('brass',4,7),('brass',5,8),
('pearl',3,5),('pearl',5,8),('pearl',5,10),('pearl',10,9),('pearl',9,6),('pearl',6,4),('pearl',4,7),
('patch',10,9),('patch',9,6),('patch',6,11),('patch',11,12),
('diver',10,5),('diver',10,9),('diver',5,8),('diver',9,6),('diver',6,4),('diver',4,7)]
NEWI={(6,'pearl'):(1.1,.5,0,-28),(9,'pearl'):(1.4,-.4,0,40),(9,'patch'):(-1.3,-.6,0,38),(10,'pearl'):(1.9,-.3,0,-48),(10,'patch'):(.9,-1.4,0,-55)}
class Cap(Exception):pass
def spots():
    S={};oc=Room.cam
    return S
import json
for i in(1,2,3,4,5,6,9,10,11):
    jobs=[(w,t) for w,r,t in ROUTE if r==i];names=[f'r{i:02d}_{w}x{t:02d}{k}' for w,t in jobs for k in(1,2,3,4)]+[f'r{i:02d}_{w}' for (r,w) in NEWI if r==i]
    if all(have(n) for n in names):continue
    reset(14,960,540);rn.seed(3+i);sl=dict(ROOMS[i]())
    for (r,w),v in NEWI.items():
        if r==i:sl.setdefault(w,v)
    W,D=RM[i]['metres'];P2={t:{'N':(0,D/2),'S':(0,-D/2),'E':(W/2,0),'W':(-W/2,0)}[s] for s,t in RM[i]['portals'].items()}
    base=f'r{i:02d}_'
    def do(n,w,P,x,y,z,yaw):
        if have(n):return
        def one():
            cast.rnd.seed(7);new=fresh(lambda:ACT[w](dict(P),(x,y,z),yaw));crop(n,base,new,1.0);wipe(new)
        step(one)
    for (r,w) in NEWI:
        if r==i:do(f'{base}{w}',w,{},*sl[w])
    for w,t in jobs:
        x,y,z,yaw=sl[w];tx,ty=P2[t];dx,dy=tx-x,ty-y;L=math.hypot(dx,dy);f=min(1,5.0/L);ang=math.degrees(math.atan2(dx,-dy));dl=(ang-yaw+180)%360-180
        turnk=('helm' if 0 else 'head');P=dict(body=(5,0,0)) if w!='brass' else dict(torso=(5,0,0));P[turnk]=(6,0,max(-65,min(65,dl*.8)))
        do(f'{base}{w}x{t:02d}1',w,dict(P,legL=(-12,0,0)),x,y,z,yaw+dl*.25)
        for k,u in((2,.22),(3,.55),(4,.9)):
            q=u*f;do(f'{base}{w}x{t:02d}{k}',w,dict(gait(w,k,1.1),**({'torso':(8,0,0)} if w=='brass' else {'body':((22 if w=='patch' else 6),0,0)})),x+dx*q,y+dy*q,max(0,z-(.9*u if z<.9 else 0)),yaw+dl*(.7 if k==2 else 1))
print('ALL3')
