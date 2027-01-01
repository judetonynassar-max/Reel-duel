import sys;from lobby import *;from nights4 import *;import lobby
def face_cam(x,y):
    c=bpy.context.scene.camera.location;return math.degrees(math.atan2(c.x-x,-(c.y-y)))
for b in(0,1):
    reset(16,1260,600);rn.seed(17);L=r14();cast.rnd.seed(7)
    for w in('pearl','patch','diver'):
        x,y,z,yaw,P=L[w][0];P=dict(P)
        if b:yaw=face_cam(x,y);P.update(head=(8,0,0) if w!='patch' else (-6,0,0))
        ACT[w](P,(x,y,z),yaw)
    brass({} if not b else dict(head=(-4,0,0),jaw=(34,0,0)),(1.75,.35,0),-16 if not b else -24)
    if b:n_hush(dict(),(-2.1,-.6,0),14)
    else:h=n_hush(dict(),(2.6,4.3,0),0);h.scale=(.78,)*3
    shoot('/home/claude/tr2/n1%s.png'%'ab'[b],1.15)
import belt
for b in(0,1):
    reset(16,1260,600);rn.seed(5);belt.room('B');cast.rnd.seed(7);q=random.Random(3)
    for i in range(26):belt.plush(-2.1+.8*(i%6)+q.uniform(-.1,.1) if i<18 else q.uniform(1.0,3.4),3.0+.75*(i//6)+q.uniform(-.1,.1),.0 if i%6 not in(2,3) else .82,q.uniform(1.5,2.3),belt.PLC[i%6],q)
    morrow({} if not b else dict(head=(4,-20,0)),(1.15,3.7,0),-10 if not b else -18,0)
    if b:spindle(dict(h=.95),(-1.0,5.2,1.5),12,1);knell(dict(n=5,lid=70,out=.2),(-.1,3.3,.8),6,1);h=n_hush({},(2.9,7.2,0),10)
    cam((.4,-.4,1.7),(.35,4.5,1.05),62);shoot('/home/claude/tr2/n2%s.png'%'ab'[b],1.2)
