import sys;from toys import *;from rooms import *
def stage():
    reset(20,1000,620);box((9,.15,5),wallm('wtt','#3a4a4a','#26312f',pat='wv',ps=(4,.25),gap=.008),None,(0,2.4,2.5),b=0);box((9,7,.2),M('ftt','#4a3a2c','#33261c',rough=.45,pat='plank',ps=(2,.18),gap=.006,wet=.6,stain=.4),None,(0,0,-.1),b=0);litter(5,4,24,3)
    lamp('SPOT',(-2.0,-2.8,3.0),(0,0,.5),'#ffd6a0',620,.12,46);lamp('AREA',(2.6,1.0,2.4),(0,0,.6),'#6fa8ff',170,.9);lamp('AREA',(.5,-3.6,1.1),(0,0,.5),'#a8b8b0',34,1);world((.05,.07,.1),.35)
w=sys.argv[1]
for w in sys.argv[1:]:
    stage();cast.rnd.seed(7)
    if w=='spindle':spindle({},(-1.25,0,0),30,0);spindle({},(1.25,0,0),-30,1);cam((0,-5.0,1.55),(0,0,.66),44)
    if w=='morrow':morrow({},(-.85,0,0),22,0);morrow({},(.85,0,0),-22,1);cam((0,-4.9,1.3),(0,0,.78),40)
    if w=='knell':knell(dict(n=3),(-.82,0,0),24,0);knell(dict(n=3,lid=38),(.82,0,0),-24,1);cam((0,-3.9,1.5),(0,0,.42),40)
    shoot('out/_toy_%s.png'%w,.55)
