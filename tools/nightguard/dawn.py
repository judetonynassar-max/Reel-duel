from five import *
def man(x,y,h,c,coat=0,arm=0,hat=0):
    m=M('pp'+c,c,c,rough=.9,fab=1,stain=.4);e=E(None,(x,y,.9),(0,0,rn.uniform(-20,20)));k=h/1.75
    ell((.11*k,.12*k,.15*k),M('skn','#b89478','#a07c62',rough=.6),e,(0,0,1.62*k));ell((.13*k,.14*k,.12*k),M('hr%d'%int(h*10),'#2a1c14'),e,(0,.02,1.70*k));tube([(0,0,1.5*k),(0,0,1.2*k),(0,0,.85*k)],[.12*k,.21*k,.17*k],m,e)
    for s in(-1,1):tube([(s*.09*k,0,.9*k),(s*.12*k,-.06*s,.48*k),(s*.12*k,.05*s,.05)],[.09*k,.075*k,.06*k],M('trs','#2c2a2c','#1c1a1c',rough=.9),e);tube([(s*.19*k,0,1.4*k),(s*.28*k,-.03,1.12*k),(s*(.24 if not arm else .42)*k,-.1,(.85 if not arm else 1.55)*k)],[.065*k,.055*k,.045*k],m,e)
    if coat:tube([(0,0,1.45*k),(0,0,1.0*k),(0,0,.55*k)],[.15*k,.26*k,.32*k],M('rainy','#d8a820','#a87c10',rough=.3,coat=.5),e);ell((.16*k,.17*k,.17*k),M('rainy'),e,(0,.03,1.66*k))
    if hat:cyl(.15,.15,.07,M('dk0','#101014'),e,(0,0,1.8*k));cyl(.17,.17,.012,M('dk0'),e,(0,-.05,1.76*k))
def pier(h=0):
    M('skn','#1a1412','#120e0c',rough=.9)
    wd=M('bnch','#3a2a1c','#20160e',rough=.35,coat=.3,pat='plank',ps=(.2,3),gap=.012,stain=.9);box((5,40,.2),wd,None,(0,14,.8),b=0);[cyl(.05,.05,1.0,wd,None,(s*2.35,y,1.35)) for s in(-1,1) for y in range(-2,34,2)];[box((.07,40,.07),wd,None,(s*2.35,14,1.8),b=.01) for s in(-1,1)]
    [(cyl(.05,.07,4.4,wd,None,(s*2.35,y,3)),ell(.12,CREAM(),None,(s*2.35,y,5.2))) for s in(-1,1) for y in(5,13,21)]
    box((400,300,.1),M('sea','#2a3a48','#1c2a34',rough=.12,coat=1,bump=.5,bs=2),None,(0,120,-.3),b=0);bl=M('hill','#4a4048','#3a3038',rough=1);q=random.Random(3);[box((q.uniform(3,8),3,q.uniform(3,11)),bl,None,(-60+5*i,90,3),b=0) for i in range(25)];[ell((26,6,q.uniform(8,15)),bl,None,(-60+30*i,110,0)) for i in range(5)]
    P=[(-1.1,4.4,1.8),(.25,3.9,1.72),(1.25,4.6,1.85),(-.35,5.6,1.66),(.85,6.2,1.75),(-1.5,6.8,1.8),(.1,7.6,1.7),(1.45,8.2,1.78),(-.85,9.0,1.74),(.55,10.2,1.8)]
    for i,(x,y,hh) in enumerate(P):man(x,y,hh,'#1a1618',arm=i in(1,6))
    man(-.42,4.0,1.15,'#d8a820',coat=1);man(-.05,4.9,1.82,'#1a2740',hat=1)
    if h:w=NN.n_hush(loc=(-1.95,5.3,.9),yaw=165)
    ell(5,emit('sun','#ffd9a0',9),None,(9,118,15));s=bpy.data.lights.new('s','SUN');s.energy=6;s.color=(1,.72,.45);s.angle=.03;link(bpy.data.objects.new('s',s),None,(0,0,10),(83,0,175));world((.62,.50,.46),.75)
go('dawna',pier,((.1,-.4,2.35),(.1,8,2.15)),.1,60,1260,600)
go('dawnb',lambda:pier(1),((.1,-.4,2.35),(.1,8,2.15)),.1,60,1260,600)
