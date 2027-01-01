import sys,os;from scare import *;import title,traceback
from go import go,POSE
O='/home/claude/bl/out/';os.makedirs(O,exist_ok=True)
J=[]
def j(n,f):J.append((n,f))
W=(-102,-32,-42,32);Ea=(32,102,-42,32);Rr=(-22,22,-4,36)
j('b_base',lambda p:bshoot(p,16,px=10))
j('b_dead',lambda p:bshoot(p,9,px=10,dead=1))
for s,C,l,sh,si in(('W',W,'lampW','shutW','west'),('E',Ea,'lampE','shutE','east')):
    j(f'b_{s}lit',lambda p,C=C,l=l:bshoot(p,12,C,10,**{l:1}))
    j(f'b_{s}shut',lambda p,C=C,sh=sh:bshoot(p,12,C,10,**{sh:1}))
    for a in('brass','pearl','diver'):
        j(f'b_{s}lit_{a}',lambda p,C=C,l=l,si=si,a=a:bshoot(p,12,C,10,**{l:1,si:a}))
        j(f'b_{s}_{a}',lambda p,C=C,si=si,a=a:bshoot(p,9,C,10,**{si:a}))
j('b_Rpatch',lambda p:bshoot(p,14,Rr,10,rear='patch'));j('b_Rblind',lambda p:bshoot(p,14,Rr,10,blind=1))
for k in(1,2):j(f'b_fan{k}',lambda p,k=k:bshoot(p,14,(20,50,-10,20),10,fan=30*k))
OC={1:['','brass','brassW','brassE','pearl'],2:['','brass','pearl'],3:['','pearl','brass'],4:['','brass','pearl','diver'],5:['','brass','pearl','diver'],6:['','patch','diver'],7:['','brass','pearl','diver','brassN','pearlN','diverN'],8:['','brass','pearl','diver','brassN','pearlN','diverN'],9:['','diver'],10:['','diver'],11:['','patch'],12:['','patch','patchN'],13:[''],14:['']}
for i in OC:
    for a in OC[i]:j(f'r{i:02d}_{a}',lambda p,i=i,a=a:go(i,a or None,p,14,960,540,1.0))
for t in(0,1):
    for q in(0,1):j(f't_{"lp"[q]}{t}',lambda p,t=t,q=q:title.title(t,bool(q),p,14))
for f in range(NF):
    for w in ACT:j(f's_{w}{f}',lambda p,w=w,f=f:scare(w,f,p,520,10))
def turn(w,k,p):
    reset(10,250,350);cyl(.95,1.0,.1,M('ped','#22302c',rough=.4,wear=.3,under='#8a6a30'),None,(0,0,-.05),b=.02,seg=64);ACT[w]({},(0,0,0),45*k);h=1.35 if w=='patch' else 2.15
    lamp('SPOT',(-1.6,-2.6,3.4),(0,0,h*.55),'#ffd9a8',520,.15,50);lamp('AREA',(2.2,.8,2.4),(0,0,1.2),'#7fb4ff',120,.8);lamp('AREA',(.4,-3.4,1),(0,0,1.2),'#9fb0a8',40,1);cam((0,-3.9*h/2.1,h*.62),(0,0,h*.49),27);shoot(p,.5)
for w in ACT:
    for k in range(8):j(f'u_{w}{k}',lambda p,w=w,k=k:turn(w,k,p))
t0=time.time()
for n,(a,f) in enumerate(J):
    p=O+a+'.png'
    if os.path.exists(p):continue
    try:f(O+'_tmp.png');os.replace(O+'_tmp.png',p)
    except Exception:traceback.print_exc()
    print('DONE',n+1,len(J),a,round(time.time()-t0),flush=True)
