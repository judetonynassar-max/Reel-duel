from jobs4 import *
SP=json.load(open(O+'sprites.json')) if os.path.exists(O+'sprites.json') else {}
def sprites(who,frames,S,zc,px=460):
    todo=[k for k in range(len(frames)) if not have(f'P_{who}{k}')]
    if not todo:return
    reset(14,px,px);sc=bpy.context.scene;sc.render.film_transparent=True;sc.render.image_settings.color_mode='RGBA';Y=6.4;Z=BT.BZ;eye=Vector((0,-1.68,1.28))
    lamp('SPOT',(0,5.0,3.4),(0,5.9,Z+.5),'#cfe4f4',620,.1,62,.5);lamp('SPOT',(0,8.6,3.5),(0,6.6,Z+.6),'#cfe4f4',520,.1,60,.5);lamp('SPOT',(.3,2.4,2.6),(0,6.4,Z+.8),'#dcecf8',420,.14,34,.8);lamp('AREA',(-3,4.5,4),(0,6.4,Z+.8),'#5f8fc0',200,2);lamp('AREA',(2.6,8,1.6),(0,6.4,Z+.8),'#8fb8e0',90,1);world((.05,.07,.1),.5)
    c=Vector((0,Y,Z+zc));D=(c-eye).length;cam(eye,c,math.degrees(2*math.atan(S/2/D)))
    bpy.context.view_layer.update();b=wcv(sc,sc.camera,Vector((0,Y,Z)))
    for k in todo:
        def one():
            cast.rnd.seed(7);new=fresh(lambda:frames[k](Y,Z));p=O+f'_s{TAG}.png';shoot(p,.9);os.replace(p,O+f'P_{who}{k}.png');wipe(new);SP[f'P_{who}{k}']=[S,round(b.x,4),round(b.y,4)];json.dump(SP,open(O+'sprites.json','w'));done(f'P_{who}{k}')
        step(one)
def mo(P={},yaw=6,lift=0,tro=1,sq=0):
    def f(Y,Z):
        if tro:
            e=E(None,(0,Y,Z),(0,0,yaw));box((.95,.72,.06),RED(),e,(0,0,.13),b=.02);[cyl(.055,.055,.04,DARK(),e,(a*.36,b*.25,.055),(0,90,0)) for a in(-1,1) for b in(-1,1)];tube([(-.44,.34,.15),(-.44,.36,.62),(.44,.36,.62),(.44,.34,.15)],.018,STEEL(),e)
        r=ACT['morrow'](P,(0,Y,Z+.16*tro-sq),yaw)
    return f
LG=dict(legL=(0,0,0),legR=(0,0,0))
MO=[mo(),mo(dict(head=(10,-9,34))),mo(dict(legR=(-58,0,0),body=(0,8,0),armL=(-30,-50,0),armR=(-14,36,0))),mo(dict(body=(13,0,0),armL=(-46,-20,0),armR=(-46,20,0),head=(18,11,0)),sq=.035),mo(dict(legL=(-58,0,0),body=(0,-8,0),armR=(-30,50,0),armL=(-14,-36,0))),mo(dict(head=(8,8,30)),yaw=-72),mo(dict(head=(8,-8,-30)),yaw=78),mo(dict(head=(6,0,70)),yaw=130),mo(dict(body=(-30,0,0),armL=(-150,-20,0),armR=(-150,20,0),legL=(-60,0,0),legR=(-50,0,0)),yaw=100,tro=0)]
kn=lambda P,yaw=8:lambda Y,Z:ACT['knell'](P,(0,Y,Z),yaw)
KN=[kn(dict(lid=5,n=0)),kn(dict(lid=24,n=.5)),kn(dict(lid=30,n=1)),kn(dict(lid=32,n=1.5)),kn(dict(lid=35,n=2)),kn(dict(lid=37,n=2.5)),kn(dict(lid=42,n=3)),kn(dict(lid=70,n=5,out=.34)),kn(dict(lid=14,n=2),130)]
def ft(a):return [(s*x,y,z) for s in(-1,1) for x,y,z in a]
sd=lambda P,yaw=0:lambda Y,Z:ACT['spindle'](P,(0,Y,Z),yaw)
SD=[sd(dict(h=1.55,feet=ft(((.22,-.42,1.12),(.42,-.25,1.05),(.44,.1,1.05),(.26,.34,1.1))),body=(-30,0,0))),
 sd(dict(h=1.35,feet=ft(((.34,-.62,.42),(.7,-.38,.62),(.74,.12,.66),(.5,.5,.7))),body=(-18,0,0),head=(6,0,0))),
 sd(dict(h=.98,feet=ft(((.4,-.74,0),(.8,-.4,.3),(.84,.14,.36),(.56,.6,.4))),head=(4,0,0))),
 sd(dict(h=.72,feet=[(-.46,-.95,0),(-.84,-.3,.16),(-.9,.06,0),(-.6,.8,.12),(.44,-.66,.18),(.86,-.5,0),(.88,.3,.14),(.6,.62,0)],body=(-14,0,4))),
 sd(dict(h=.72,feet=[(-.44,-.66,.18),(-.86,-.5,0),(-.88,.3,.14),(-.6,.62,0),(.46,-.95,0),(.84,-.3,.16),(.9,.06,0),(.6,.8,.12)],body=(-14,0,-4))),
 sd(dict(h=1.5,feet=ft(((.5,-.9,1.7),(.95,-.45,1.35),(1.0,.2,1.2),(.7,.7,1.3))),body=(16,0,10),head=(-10,0,0),jaw=(30,0,0)))]
def tk(b,pull):
    def f(Y,Z):
        tube([(0,Y,Z+3.2),(0,Y,Z+1.34)],.004,DARK());e=E(None,(0,Y,Z+1.34),(0,b*.4,0));pm=M('tkt','#e8d8a8','#b8a878',rough=.9,stain=.4);n=6
        for i in range(n):t=(i+.5)/n;box((.2,.006,.075),pm,e,(0,-b*.004*t*t,-.06-.066*i),(b*t,0,0),b=0)
        sign('ADMIT',.045,DARK(),e,(0,-.012,-.13),ex=.001);sign('ONE',.06,DARK(),e,(0,-.016,-.22),ex=.001)
        if pull:tube([(0,Y-.02,Z+.95),(.02,Y-.1,Z+.0)],.006,M('web','#cfc9ba',rough=.5))
    return f
def key(Y,Z):
    box((.95,.72,.06),RED(),None,(0,Y,Z+.13),b=.02);[cyl(.055,.055,.04,DARK(),None,(a*.36,Y+b*.25,Z+.055),(0,90,0)) for a in(-1,1) for b in(-1,1)]
    e=E(None,(-.1,Y-.05,Z+.24),(28,0,0));br=BRS();tor(.17,.035,br,e,(-.28,0,.17),(90,0,0));cyl(.035,.035,.7,br,e,(.2,0,.17),(0,90,0));[box((.07,.05,.16),br,e,(.38+.11*i,0,.08),b=.008) for i in(0,1)];cyl(.1,.1,.03,br,e,(-.28,0,.17),(90,0,0));sign('B',.13,DARK(),e,(-.28,-.025,.17),ex=.003);tor(.06,.012,br,e,(-.08,0,.17),(0,90,0));tor(.06,.012,br,e,(.0,0,.17),(0,90,0))
if TAG=='a':front();sides();print('FRONT')
sprites('knell',KN,2.2,.72);sprites('ticket',[tk(4,0),tk(0,1)],1.9,1.2,300);sprites('key',[key],1.5,.4,420);sprites('spindle',SD,3.0,1.15);sprites('morrow',MO,2.5,.95)
print('ALL41')
