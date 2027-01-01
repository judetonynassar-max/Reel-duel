import sys;from rooms import *
POSE=dict(
 brass={},brassW=dict(head=(0,0,-18),torso=(4,0,-8)),brassE=dict(head=(0,0,18),torso=(4,0,8)),brassN=dict(torso=(12,0,0),head=(-4,6,0),jaw=(20,0,0),armR=(-38,12,0),foreR=(-40,0,0),legL=(-18,0,0),legR=(14,0,0)),
 pearl={},pearlN=dict(ext=.22,nk=(.05,-.5,-.18),head=(30,-14,0),jaw=(34,0,0),wingL=(0,-70,-10),wingR=(0,70,10)),
 patch={},patchN=dict(body=(30,0,0),armL=(-80,-16,0),foreL=(-30,0,0),armR=(-60,16,0),head=(-16,12,0),jaw=(40,0,0)),
 diver={},diverN=dict(body=(10,0,0),armR=(-62,10,0),foreR=(-20,0,0),armL=(-30,-10,0),legL=(-16,0,0),legR=(14,0,0)))
def go(i,who,out,samples=12,w=640,h=360,exp=1.0):
    reset(samples,w,h);import rooms,cast;rooms.rn.seed(3+i);sl=ROOMS[i]()
    if who:
        cast.rnd.seed(7);x,y,z,yaw=sl[who];a=who.rstrip('NEW');P=dict(POSE[who]);ACT[a](P,(x,y,z),yaw)
    shoot(out,exp)
