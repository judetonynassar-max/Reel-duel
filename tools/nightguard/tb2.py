import sys;from belt import *
for s in sys.argv[1:]:
    reset(16,1280,720);cast.rnd.seed(7);room(s)
    if s=='A':toybox(6.9);morrow({},(0,6.9,.96),8,0)
    if s=='B':toybox(6.7);knell(dict(n=3,lid=44),(0,6.6,.92),12,0)
    if s=='C':spindle(dict(h=.75),(0,6.6,.8),10,0)
    lamp('SPOT',(.5,2.2,2.3),(0,1.9,2.9),'#ff8060',6,.05,80);cam((0,-.95,1.78),(0,3.5,1.82),86);shoot('out/_look%s.png'%s,.8)
