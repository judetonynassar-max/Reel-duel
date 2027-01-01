from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageEnhance
import numpy as np
B='/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf';W,H=960,480;O='/home/claude/bl/out/'
def fit(p,cx=.5,cy=.5,z=1):
    i=Image.open(p).convert('RGB');k=max(W/i.width,H/i.height)*z;i=i.resize((round(i.width*k),round(i.height*k)),Image.LANCZOS);x=int((i.width-W)*cx);y=int((i.height-H)*cy);return i.crop((x,y,x+W,y+H))
def text(im,lines,x,y,s,col='#d8ffe0',gl='#3dff78',al='l',lh=.98):
    f=ImageFont.truetype(B,s);L=Image.new('RGBA',im.size,(0,0,0,0));d=ImageDraw.Draw(L)
    for i,t in enumerate(lines):d.text((x,y+i*s*lh),t,font=f,fill=col,anchor={'l':'lt','m':'mt'}[al])
    a=L.split()[3];im=im.convert('RGBA')
    for r,k in((26,.75),(9,.75)):g=Image.new('RGBA',im.size,gl);g.putalpha(a.filter(ImageFilter.GaussianBlur(r)).point(lambda v:int(min(255,v*k*1.5))));im=Image.alpha_composite(im,g)
    sh=Image.new('RGBA',im.size,(0,0,0,255));sh.putalpha(a.filter(ImageFilter.MaxFilter(5)).point(lambda v:int(v*.85)));im=Image.alpha_composite(im,sh);return Image.alpha_composite(im,L).convert('RGB')
def scan(im,g=.05,n=7):
    a=np.asarray(im,float);a[::3]*=1-g*2;a+=np.random.default_rng(1).normal(0,n,a.shape[:2])[...,None];y,x=np.mgrid[-1:1:H*1j,-1:1:W*1j];a*=(1-.28*(x**4+y**4))[...,None];return Image.fromarray(np.clip(a,0,255).astype('uint8'))
def green(im):
    a=np.asarray(im,float)/255;l=(a@[.36,.48,.16])**.72*1.45;o=np.stack([l*.12,l*.95,l*.42],2)+np.clip(l-.68,0,1)[...,None]*[1.1,.7,1];return Image.fromarray((np.clip(o,0,1)*255).astype('uint8'))
def dark(im,side):
    a=np.asarray(im,float);x=np.linspace(0,1,W);k=np.clip((x-.05)/.5,0,1)*.8+.2;return Image.fromarray((a*(k if side=='l' else k[::-1])[None,:,None]).astype('uint8'))
def save(i,im):im.save(f'/home/claude/night-guard-thumbnail-{i}.jpg',quality=92)
T=['THE','NIGHT','GUARD']
br=lambda i,k=1.45,b=4:i.point(lambda v:min(255,int(v*k+b)))
save(1,text(scan(br(fit('/tmp/thA.png'),1.3)),T,46,92,98))
save(2,text(scan(fit(O+'t_l1.png',.9,.3,1.0).point(lambda v:min(255,int(v*1.5+2)))),T,44,92,92))
im=green(fit(O+'r08_pearlN.png',.0,.25,1.12));im=scan(im,.07,11);im=text(im,T,520,110,92);d=ImageDraw.Draw(im);f=ImageFont.truetype(B,24);d.text((30,24),'CAM 08',font=f,fill='#d8ffe0');d.text((W-30,24),'3 AM',font=f,fill='#d8ffe0',anchor='ra');d.ellipse((140,29,156,45),fill='#ff4a35');save(3,im)
save(4,text(scan(fit('/tmp/thD.png',.5,.4)),['THE NIGHT GUARD'],480,392,76,al='m'))
P=Image.open(O+'b_base.png').convert('RGB')
def lay(n,l0,b1):
    c=Image.open(O+n+'.png').convert('RGB');m=Image.new('L',c.size,0);ImageDraw.Draw(m).rectangle([14,0,c.width-14,c.height],fill=255);P.paste(c,(round((l0+112)*10),round((42-b1)*10)),m.filter(ImageFilter.GaussianBlur(7)))
lay('b_Wlit_brass',-102,32);lay('b_Elit_pearl',32,32);lay('b_Rpatch',-22,36)
P.crop((1120-740,60,1120+740,800)).save('/tmp/thE.png');save(5,text(scan(br(fit('/tmp/thE.png',.5,.5),1.35)),['THE NIGHT GUARD'],480,386,80,al='m'))
save(6,text(scan(br(fit('/tmp/thF.png',.9,.5,1.0),1.5)),T,46,92,98))
