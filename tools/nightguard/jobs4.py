import re
exec(re.sub(r'booth3','booth4',open('jobs3.py').read()))
import toys;ACT['morrow']=lambda P={},l=(0,0,0),y=0:toys.morrow(P,l,y,0);ACT['spindle']=lambda P={},l=(0,0,0),y=0:toys.spindle(P,l,y,1);ACT['knell']=lambda P={},l=(0,0,0),y=0:toys.knell(P,l,y,1)
FR=(-46,46,-26,30)
def bk2(smp,px=10,**k):reset(smp,2*LON*px,2*LAT*px);rn.seed(3);panocam(BT.booth(**k))
def front():
    for d in(0,1):
        if not have(('P_base','P_dead')[d]):bk2((14,8)[d],dead=d);bs(('P_base','P_dead')[d],(-LON,LON,-LAT,LAT))
        if not have(('P_front','P_fdead')[d]):bk2((18,9)[d],14,dead=d);bs(('P_front','P_fdead')[d],FR)
    for n,k in(('P_fork1',dict(fork=1)),('P_lvr1',dict(lvr=1)),('P_lvb1',dict(lvb=1))):
        if not have(n):bk2(14,14,**k);bs(n,{'f':(-14,14,-20,4),'r':(28,46,-20,6),'b':(-46,-28,-20,6)}[n[2] if n[2]=='f' else n[4]])
def sides():
    for si,C in(('W',WR),('E',ER)):
        if not have(f'P_{si}shut'):bk2(12,**{'shut'+si:1});bs(f'P_{si}shut',C)
        if not have(f'P_{si}lit'):bk2(12,**{'lamp'+si:1});bs(f'P_{si}lit',C)
