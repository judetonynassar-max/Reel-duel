from booth import *
import cast
def setd():
    reset(24,1200,600);world((.02,.03,.05),.3)
def A():
    setd();cast.rnd.seed(7);brass(dict(torso=(8,0,0),head=(4,6,-16),jaw=(20,0,0),eyek=18),(0.62,0,0),-12)
    lamp('SPOT',(-.2,-1.3,1.0),(.6,-.2,1.95),'#ffb055',95,.08,70,.6);lamp('SPOT',(2.6,1.4,2.9),(.6,0,1.9),'#5fa0ff',420,.15,50);lamp('SPOT',(-1.8,1.6,2.6),(.5,0,1.9),'#50f090',260,.15,50)
    box((9,.1,5),wallm('w1','#31504c','#213a39'),None,(0,2.2,2),b=0);cam((0,-1.9,1.78),(0,0,1.92),58);shoot('/tmp/thA.png',.6)
def D_():
    setd();cast.rnd.seed(7);brass(dict(head=(2,0,0),jaw=(14,0,0),eyek=16),(-.45,.15,0),4);cast.rnd.seed(7);pearl(dict(nk=(.1,-.2,-.12),head=(14,-8,-16),jaw=(26,0,0),eyek=12),(.55,.45,0),0);cast.rnd.seed(7);patch(dict(body=(10,0,0),head=(-4,10,10),eyek=16),(-1.45,-.35,.42),12);cast.rnd.seed(7);diver(dict(eyek=36,glow=.9),(1.5,-.05,-.02),-10)
    lamp('SPOT',(-2.6,-2.6,.5),(-.2,0,1.5),'#ffb055',420,.2,70,.6);lamp('SPOT',(3,-2.4,.7),(.6,0,1.5),'#ffb870',260,.2,70,.6);lamp('SPOT',(-3,2.4,3.4),(0,0,1.6),'#50f090',700,.2,70);lamp('SPOT',(3.2,2.4,3.4),(.4,0,1.6),'#5fa0ff',800,.2,70)
    box((12,.1,6),wallm('w1','#31504c','#213a39'),None,(0,2.6,2),b=0);cam((0,-4.3,1.25),(0,0,1.16),46);shoot('/tmp/thD.png',.75)
def Ee():
    reset(18,1200,600);rn.seed(3);booth(lampW=1,lampE=1,west='brass',east='pearl',rear='patch');cam((0,-1.95,1.32),(0,0,1.36),116);shoot('/tmp/thE.png',1.15)
def F():
    setd();cast.rnd.seed(7);diver(dict(head=(0,0,-14),eyek=45,glow=2.2),(.62,0,0),-8)
    lamp('SPOT',(-.9,-1.6,2.6),(.6,0,1.85),'#50f090',190,.1,60,.6);lamp('SPOT',(2.4,1.2,2.6),(.6,0,1.8),'#ff8a40',420,.15,55);lamp('AREA',(.2,-2,1.3),(.6,0,1.8),'#9fd8ff',16,.6)
    box((9,.1,5),wallm('w10','#2c4a4c','#1c3235'),None,(0,2.2,2),b=0);cam((0,-1.75,1.82),(0,0,1.86),60);shoot('/tmp/thF.png',.6)
import sys
for f in(A,D_,F,Ee):f()
