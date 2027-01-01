import sys;sys.path.insert(0,'/home/claude/bl')
from PIL import Image,ImageDraw,ImageFont,ImageFilter
import numpy as np
from scipy import ndimage as nd
W,H=960,480;F='/home/claude/fo/'
def base():
    i=Image.open('/home/claude/bl/out/t_l1.png').convert('RGB');k=max(W/i.width,H/i.height);i=i.resize((round(i.width*k),round(i.height*k)),Image.LANCZOS);y=int((i.height-H)*.3);i=i.crop((0,y,W,y+H)).point(lambda v:min(255,int(v*1.5+2)))
    a=np.asarray(i,float);a+=np.random.default_rng(1).normal(0,5,a.shape[:2])[...,None];x=np.linspace(0,1,W);a*=(np.clip((x-.0)/.5,0,1)*.45+.55)[None,:,None];return Image.fromarray(np.clip(a,0,255).astype('uint8')).convert('RGBA')
def mask(font,lines,cx,y,wd,hs=None,gap=8,k=3):
    """every line stretched to the same width, like a painted sign"""
    L=Image.new('L',(W*k,H*k),0);yy=y*k
    for i,t in enumerate(lines):
        f=ImageFont.truetype(F+font+'.ttf',400);b=f.getbbox(t);m=Image.new('L',(b[2]-b[0]+8,b[3]-b[1]+8),0);ImageDraw.Draw(m).text((4-b[0],4-b[1]),t,font=f,fill=255);w=wd[i] if isinstance(wd,(list,tuple)) else wd;h=hs[i] if hs else round(m.height*w/m.width);m=m.resize((round(w*k),round(h*k)),Image.LANCZOS);L.paste(m,(round(cx*k-w*k/2),round(yy)),m);yy+=(h+gap)*k
    return L.resize((W,H),Image.LANCZOS)
def flat(im,m,c,a=1):
    l=Image.new('RGBA',(W,H),c);l.putalpha(m.point(lambda v:int(min(255,v*a))));return Image.alpha_composite(im,l)
bl=lambda m,r:m.filter(ImageFilter.GaussianBlur(r));mv=lambda m,x,y:Image.fromarray(np.roll(np.asarray(m),(y,x),(0,1)));fat=lambda m,r:m.filter(ImageFilter.MaxFilter(r))
def worn(m,s,k=.5):
    n=nd.gaussian_filter(np.random.default_rng(s).random((H,W)),2.2);n=(n-n.mean())/n.std();return Image.fromarray((np.asarray(m,float)*(np.clip((n+1.55)*3,0,1)*k+1-k)).astype('uint8'))
T=['THE','NIGHT','GUARD']
def A():# painted circus sign
    im=base();m=mask('rye',T,205,62,[150,330,330],[64,122,122],12);im=flat(im,bl(fat(m,9),8),'#000',.95)
    for d in range(7,0,-1):im=flat(im,mv(m,d,d),'#4a0f0c' if d>1 else '#7d1a14')
    return flat(im,worn(m,2,.55),'#f3dfae')
def B():# the bulb sign
    im=base();m=mask('anton',T,200,48,[128,300,300],[84,140,140],12);im=flat(im,bl(fat(m,9),9),'#000',.95);im=flat(im,fat(m,5),'#c79a4a');im=flat(im,m,'#5c1210');a=np.asarray(m)>128;D=nd.distance_transform_edt(a);r=(D>=nd.maximum_filter(D,5)-.3)&(D>5);P=np.argwhere(r);o=np.argsort(-D[r]+np.hypot(*(P.T%7))*.01);ch=[]
    for p in P[o]:
        if all((p[0]-q[0])**2+(p[1]-q[1])**2>=15.5**2 for q in ch):ch.append(p)
    g=Image.new('L',(W*3,H*3),0);d=ImageDraw.Draw(g);c=Image.new('L',(W*3,H*3),0);e=ImageDraw.Draw(c);off=Image.new('L',(W*3,H*3),0);z=ImageDraw.Draw(off);q=np.random.default_rng(6)
    for y,x in ch:
        b=(x*3-11,y*3-11,x*3+11,y*3+11)
        if q.random()<.09:z.ellipse(b,fill=255)
        else:d.ellipse(b,fill=255);e.ellipse((x*3-6,y*3-7,x*3+6,y*3+5),fill=255)
    g,c,off=[i.resize((W,H),Image.LANCZOS) for i in(g,c,off)];im=flat(im,bl(g,18),'#ff9a30',1.5);im=flat(im,bl(g,6),'#ffae45',1.1);im=flat(im,off,'#3a2a20');im=flat(im,g,'#ffd27a');return flat(im,c,'#fffbe8')
def C():# neon tubes
    im=base();m=mask('monoton',T,212,66,[170,350,350],[70,112,112],20);im=flat(im,bl(fat(m,7),8),'#000',.9)
    im=flat(im,bl(m,22),'#ff1f2e',1.7);im=flat(im,bl(m,7),'#ff2a38',1.3);im=flat(im,fat(m,3),'#ff4a50');return flat(im,m,'#ffe3dc',.95)
def D():# old picture palace
    im=base();m=mask('limelight',T,206,66,[150,336,336],[66,116,116],16);im=flat(im,bl(fat(m,9),9),'#000',.95);im=flat(im,bl(m,20),'#ffb84a',.9);im=flat(im,mv(m,3,4),'#6a3a10');g=np.zeros((H,W,4),'uint8');y=np.linspace(0,1,H)[:,None];g[...,0]=255;g[...,1]=(240-95*y);g[...,2]=(190-150*y);l=Image.fromarray(g,'RGBA');l.putalpha(m);return Image.alpha_composite(im,l)
def E_():# horror film poster
    im=base();m=mask('anton',T,196,36,[300,300,300],[104,140,140],10);im=flat(im,bl(fat(m,7),12),'#000',.9);im=flat(im,bl(m,16),'#7fb8d8',.35);im=flat(im,worn(m,9,.85),'#e4eef0');r=Image.new('L',(W,H),0);ImageDraw.Draw(r).rectangle((0,36+104+10+140+5,W,H),fill=255);rm=Image.fromarray(np.minimum(np.asarray(m),np.asarray(r)));return flat(im,worn(rm,9,.7),'#c4201c')
def G():# ghost train
    im=base();m=mask('creepster',T,206,48,[180,336,336],[92,140,140],6);im=flat(im,bl(fat(m,9),9),'#000',.95);im=flat(im,bl(m,18),'#ff8a20',.8);im=flat(im,mv(m,4,5),'#5a1408');return flat(im,worn(m,4,.3),'#ffb52e')

def G1():# sailor's blackletter
    im=base();t=['The','Night','Guard'];m=mask('pirata-one',t,204,50,[150,316,326],[86,138,132],14);im=flat(im,bl(fat(m,9),10),'#000',.95);im=flat(im,bl(m,18),'#7fd0e8',.5);im=flat(im,mv(m,3,4),'#0b2a38');return flat(im,worn(m,5,.35),'#eaf6f2')
def Hs():# boardwalk neon script
    im=base();m=mask('yesteryear',['The Night','Guard'],212,92,[380,300],[140,130],6);m=m.rotate(7,Image.BICUBIC,center=(212,230));im=flat(im,bl(fat(m,9),10),'#000',.9);im=flat(im,bl(m,24),'#00e0c8',1.7);im=flat(im,bl(m,8),'#00f0d0',1.3);im=flat(im,fat(m,5),'#25e8cf');return flat(im,m,'#efffFA')
def I():# 3D block sign
    im=base();m=mask('bungee-shade',T,206,60,[176,360,372],[76,112,112],18);im=flat(im,bl(fat(m,11),8),'#000',.95);return flat(im,m,'#ffe2a6')
def J():# blood
    im=base();m=mask('nosifer',T,210,64,[180,370,384],[78,118,118],14);im=flat(im,bl(fat(m,9),10),'#000',1);im=flat(im,bl(m,16),'#ff1a10',.5);im=flat(im,mv(m,2,3),'#3a0202');return flat(im,m,'#c8120c')
def K():# quiet film title
    im=base();L=Image.new('L',(W*3,H*3),0);d=ImageDraw.Draw(L)
    for t,y,s,sp in(('THE',118,30,16),('NIGHT',166,66,17),('GUARD',252,66,13)):
        f=ImageFont.truetype(F+'cinzel.ttf',s*3);w=sum(f.getlength(c) for c in t)+sp*3*(len(t)-1);x=208*3-w/2
        for c in t:d.text((x,y*3),c,font=f,fill=255);x+=f.getlength(c)+sp*3
    d.rectangle((120*3,342*3,296*3,342*3+4),fill=255);m=L.resize((W,H),Image.LANCZOS);im=flat(im,bl(fat(m,9),14),'#000',1);im=flat(im,bl(m,14),'#ffd9a0',.55);return flat(im,m,'#fff4e2')
def Lx():# written with a finger on the wet glass
    im=base();m=mask('rock-salt',['the night','guard'],206,92,[356,300],[128,136],26);m=m.rotate(5,Image.BICUBIC,center=(206,240));m=fat(m,5);a=np.asarray(m,float)/255;q=np.random.default_rng(12);r=np.zeros((H,W));ys,xs=np.nonzero(a>.9)
    for i in q.choice(len(ys),26,replace=False):
        x=xs[i];y=ys[i];n=int(q.integers(24,92))
        for j in range(n):
            if y+j<H:r[y+j,max(0,x-1):x+2]=np.maximum(r[y+j,max(0,x-1):x+2],1-.45*j/n)
    a=np.maximum(a,nd.gaussian_filter(r,.7));m=Image.fromarray((a*255).astype('uint8'))
    fog=nd.gaussian_filter(q.random((H,W)),26);fog=(fog-fog.min())/(fog.max()-fog.min());x=np.linspace(0,1,W)[None,:];fm=(.34+.2*fog)*np.clip((.52-x)/.1,0,1);f=Image.new('RGBA',(W,H),'#8fb4bc');f.putalpha(Image.fromarray((fm*(1-a*.9)*255).astype('uint8')));im=Image.alpha_composite(im,f);return flat(im,mv(m,1,1),'#dff4f4',.5) if 0 else flat(flat(im,m,'#03141c',.72),Image.fromarray((np.clip(a-nd.shift(a,(2,2)),0,1)*255).astype('uint8')),'#e8ffff',.9)
S=Image.new('RGB',(1500,1250),'#FFD23F');d=ImageDraw.Draw(S);f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',32)
for i,fn in enumerate((G1,Hs,I,J,K,Lx)):
    im=fn().convert('RGB');q="GHIJKL"[i];im.save(F+f'opt{q}.png');x=20+(i%2)*740;y=20+(i//2)*410;d.rounded_rectangle((x-4,y-4,x+724,y+364),14,fill='#141414');S.paste(im.resize((720,360),Image.LANCZOS),(x,y));d.ellipse((x+664,y+304,x+710,y+350),fill='#FFD23F',outline='#141414',width=4);d.text((x+687,y+327),q,font=f,fill='#141414',anchor='mm')
S.save('/home/claude/night-guard-font-options-2.jpg',quality=91)
