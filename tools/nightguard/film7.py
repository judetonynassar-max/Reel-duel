# the last film of chapter 6: a morning at home. Five pictures, square, so they can be cut tall and wide
from five import *
import home as HO,nights4 as NN,ghoul as GH,cast,sys
from home import WDH,DK,hall,frame,torch
def go(n,f,c,ex=.6,fov=62,w=1400,h=1400,s=26):
    if sys.argv[1:] and n not in sys.argv[1:]:return
    reset(s,w,h);rn.seed(3);cast.rnd.seed(7);f();cam(c[0],c[1],fov);shoot(f'/home/claude/tr2/{n}.png',ex);print('FILM',n,flush=True)
def radio(on,e):
    box((.66,.26,.42),WDH(),e,(0,0,.21),b=.05);box((.36,.03,.26),M('spk','#8a7448','#5a4a2c',rough=1,fab=1),e,(-.11,-.135,.21),b=.01);cyl(.085,.085,.03,emit('rdd','#ffb050',2.6) if on else M('rdo','#3a2c18',rough=.3),e,(.2,-.14,.26),(90,0,0));[cyl(.026,.026,.04,GOLD(),e,(.15+.1*i,-.14,.1),(90,0,0)) for i in range(2)];tube([(.25,.02,.41),(.5,.02,1.0)],.007,STEEL(),e)
def dawn(k):lamp('AREA',(-.9,5.3,1.75),(.3,1,.3),'#ffc89a',260*k,1.3);world((.10,.09,.10),.5*k)
def room(on=1,him=0):
    HO.nineties();radio(on,E(None,(.12,2.72,.45),(0,0,8)));dawn(.8)
    if him:NN.n_hush(loc=(-.55,4.75,0),yaw=-4)
def close(on):
    HO.nineties();radio(on,E(None,(.12,2.72,.45),(0,0,8)));dawn(.5);on and lamp('POINT',(.3,2.4,.75),col='#ffb050',e=6,size=.05)
def corridor(him):
    hall();box((.05,2.6,.12),WDH(),None,(.9,3.2,1.85),b=.01);F=[('#6a5438','#3e3020'),('#34466a','#1c2840'),('#7a322c','#421a16')]
    for i,y in enumerate((2.3,2.95,3.6)):
        c=M('ct%d'%i,*F[i],rough=.9,fab=1,stain=.4);e=E(None,(.78,y,0),(0,0,90));ell((.2,.1,.09),c,e,(0,0,1.68));[tube([(.05*k,-.02+.03*math.sin(k*2),1.7),(.065*k,-.03+.04*math.sin(k*2),1.2),(.08*k,-.02+.05*math.sin(k*2+.5),.72)],.05,c,e,res=3) for k in range(-3,4)];[tube([(s*.2,0,1.66),(s*.27,-.02,1.3),(s*.25,-.04,.98)],.05,c,e) for s in(-1,1)]
    [frame(-.9,1.2+.75*i,1.6+.1*(i%2),.34,.44,1) for i in range(3)];lamp('AREA',(0,-.3,2.0),(0,3,1),'#ffc89a',60,1.0);world((.06,.06,.07),.4)
    if him:NN.n_hush(loc=(-.1,5.1,0),yaw=2)
go('h7a',room,((-.1,.25,1.5),(.1,4,1.1)),.9,76)
go('h7b',lambda:close(1),((-.25,1.45,.95),(.15,2.72,.68)),.7,44)
go('h7c',lambda:corridor(0),((-.35,.2,1.55),(.15,4,1.35)),.7,66)
go('h7d',lambda:corridor(1),((-.35,.2,1.55),(.15,4,1.35)),.7,66)
go('h7e',lambda:close(0),((-.25,1.45,.95),(.15,2.72,.68)),.5,44)
go('h7f',lambda:room(0,1),((-.1,.25,1.5),(.1,4,1.1)),.6,76)
