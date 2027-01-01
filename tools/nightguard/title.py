from rooms import *
def title(turn,port,out,smp=40,sc=1):
    w,h=(900,1600) if port else (1600,900);reset(smp,int(w*sc),int(h*sc));rn.seed(5);world((.03,.05,.08),.6);wd=JADE();st=STEEL()
    box((30,30,.2),M('pier','#3a3a38','#242424',rough=.35,pat='plank',ps=(3,.24),gap=.02,wet=1.2,stain=.3),None,(0,0,-.1),b=0)
    kx=1.15 if not port else 0
    box((3.3,2.4,1.0),wd,None,(kx,.6,.5),b=.03);box((3.1,.3,.06),M('cw','#4d3826','#33251a',rough=.45,wear=.35,coat=.3,stain=.4),None,(kx,-.62,1.03),b=.015)
    for i in range(12):box((.24,.03,.8),(CREAM(),RED())[i%2],None,(kx-1.45+.264*i,-.615,.48),b=.008)
    for x in(-1.58,0.0,1.58):
        if x:box((.16,.16,2.1),CREAM(),None,(kx+x,-.5,2.0),b=.02)
    for x in(-1.58,1.58):box((.16,.16,2.1),CREAM(),None,(kx+x,1.7,2.0),b=.02);box((.06,2.2,2),M('kw','#3d2f22','#281e16',rough=.7,pat='wv',ps=(3,.14),gap=.008,stain=.7),None,(kx+x,.6,2),b=0)
    box((3.2,.08,2.1),M('kw','#3d2f22'),None,(kx,1.72,2),b=0);box((3.7,2.8,.5),RED(),None,(kx,.55,3.25),b=.05);box((3.9,3,.1),GOLD(),None,(kx,.55,3.02),b=.02)
    sign('TICKETS',.36,emit('tks','#ffc070',4),None,(kx,-.88,3.25));bulbs([(kx-1.85+.264*i,-.98,2.95) for i in range(15)],k=24,dead=.25,r=.04)
    g=glass('kg','#dfeeea',rough=.03,dirt=.13);box((3.0,.012,1.9),g,None,(kx,-.5,2.0),b=0);cyl(.16,.16,.016,GOLD(),None,(kx+.95,-.515,1.55),(90,0,0));q=random.Random(8);dr=M('drop','#c8d8e0',rough=.02,coat=1,bump=0,grime=0)
    for i in range(420):
        x=kx+q.uniform(-1.48,1.48);z=q.uniform(1.06,2.95);s=q.uniform(.004,.013);ell((s,s*.5,s*q.uniform(1,1.5)),dr,None,(x,-.509,z),seg=8)
        if i%14==0:tube([(x,-.509,z),(x+.01,-.509,z+.12),(x-.006,-.509,z+.34)],[s*.5,s*.35,.001],dr,res=2)
    P=dict(torso=(6,0,-6 if not turn else -2),head=((2,0,-46) if not turn else (6,7,-8)),jaw=((4,0,0) if not turn else (16,0,0)),eyek=3 if not turn else 20,armL=(-62,-6,0),foreL=(-42,0,0),armR=(-20,10,0))
    brass(P,(kx-.35,.62,.12),6 if not port else 0)
    cyl(.02,.02,.5,DARK(),None,(kx+.55,.5,2.8));cyl(.05,.2,.14,JADE(),None,(kx+.55,.5,2.55),(180,0,0),cap=False);ell(.05,emit('kb','#ffb860',50),None,(kx+.55,.5,2.5));lamp('POINT',(kx+.55,.3,2.45),col='#ffb060',e=130,size=.05);lamp('SPOT',(kx+.9,-.35,1.15),(kx-.35,.4,2.2),'#ffb870',190,.1,80,.7);lamp('SPOT',(kx-1.3,-.3,2.5),(kx-.3,.5,2.0),'#8fc0ff',90,.1,70,.7)
    for i in range(6):tube([(kx+1.0+.07*i,-.3,1.06),(kx+1.0+.07*i,-.3,1.13)],.03,(RED(),CREAM())[i%2])
    for s in(-1,1):
        for i in range(5):
            x=(kx if s>0 else kx-3.4)+s*2.6*(i+.6)*.8;y=3+i*1.2;cyl(.05,.07,3.6,st,None,(x,y,1.8));ell(.13,emit('pla','#ffcf8a',9) if (i+s)%3 else M('plo','#55524a',rough=.2,coat=1),None,(x,y,3.7))
            if (i+s)%3:lamp('POINT',(x,y,3.6),col='#ffb870',e=70,size=.15)
    for i in range(14):tube([(-9+i*1.5,6.5,0),(-9+i*1.5,6.5,1.1)],.03,st)
    for z in(.55,1.1):tube([(-12,6.5,z),(13,6.5,z)],.03,st)
    for k in range(1):
        c=E(None,(-5.2 if not port else -3.4,13,5));tor(4.2,.07,st,c,(0,0,0),(90,0,0));tor(3.5,.05,st,c,(0,0,0),(90,0,0))
        for i in range(14):a=R(360/14*i);tube([(0,0,0),(4.2*math.cos(a),0,4.2*math.sin(a))],.035,st,c);box((.7,.5,.5),(RED(),CREAM(),JADE())[i%3],c,(4.4*math.cos(a),0,4.4*math.sin(a)-.3),b=.06);ell(.06,emit('fw','#ffcf8a',14) if i%5==1 else st,c,(4.2*math.cos(a),-.1,4.2*math.sin(a)),seg=10)
        for s in(-1,1):tube([(0,0,0),(s*2.4,.3,-5)],.12,st,c)
    box((90,.1,90),emit('nsky','#16283a',.55),None,(0,24,10),b=0);lamp('SPOT',(-6,-6,7),(0,2,0),'#6f9fd8',1500,.5,80);lamp('AREA',(-6,10,6),(0,0,1),'#5f90d0',500,4);lamp('POINT',(kx,-1.3,2.8),col='#ffb870',e=45,size=.06)
    if port:cam((-.5,-5.9,1.6),(-.1,0,1.15),38)
    else:cam((-.75,-6.3,1.45),(-.35,0,1.86),60)
    shoot(out,.55)
