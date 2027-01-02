# the places of chapters 3 and 4: whole pictures for the four spots, cut-outs for everything that changes there
import os,re,json,numpy as np;from PIL import Image
O='/home/claude/bl/out/';D='/home/claude/reel-duel/img/nightguard/';PL,PT=75,44;B={};K=12
BX=json.load(open(O+'boxes.json'))
L=sorted(f[:-4] for f in os.listdir(O) if re.match(r'D[34][CWS](_|\.)',f));base={}
for n in L:
    if '_' in n:continue
    im=Image.open(O+n+'.png').convert('RGB');base[n]=im;im.resize((1500,880),Image.LANCZOS).save(D+n+'.webp',quality=80,method=6)
for n in L:
    if '_' not in n or n[:3] not in base:continue
    im=Image.open(O+n+'.png').convert('RGB');b0=base[n[:3]];K=b0.width/(2*PL);full=im.size==b0.size
    if full:bx=(-PL,PL,-PT,PT)
    else:bx=BX[n];b0=b0.crop((round((bx[0]+PL)*K),round((PT-bx[3])*K),round((bx[0]+PL)*K)+im.width,round((PT-bx[3])*K)+im.height))
    if n=='D3W_high':im.resize((1000,586)).save(D+n+'.webp',quality=72,method=6);B[n]=[-PL,-PT,2*PL,2*PT];continue
    d=np.abs(np.asarray(im.reduce(4),np.int16)-np.asarray(b0.reduce(4),np.int16)).max(2)>16;k=np.add.reduceat(np.add.reduceat(d,range(0,d.shape[0],4),0),range(0,d.shape[1],4),1)>7;ys,xs=np.where(k)
    if not len(ys):print('nothing seen',n);continue
    m=20;x0,y0,x1,y1=max(0,xs.min()*16-m),max(0,ys.min()*16-m),min(im.width,(xs.max()+1)*16+m),min(im.height,(ys.max()+1)*16+m);c=im.crop((x0,y0,x1,y1));q=10/K;c.resize((max(8,round(c.width*q)),max(8,round(c.height*q))),Image.LANCZOS).save(D+n+'.webp',quality=80,method=6);B[n]=[round(bx[0]+x0/K,3),round(bx[3]-y1/K,3),round((x1-x0)/K,3),round((y1-y0)/K,3)]
for n in sorted(f[:-4] for f in os.listdir(O) if re.match(r's_(hush|silas|elizabeth|n[a-z]+)\d\.png',f)):Image.open(O+n+'.png').convert('RGB').resize((600,600)).save(D+n+'.webp',quality=62,method=6)
open('/home/claude/reel-duel/ngdeeppics.js','w').write('/* made by tools/nightguard/packdeep.py: where each cut-out of chapters 3 and 4 lies, in degrees: left, bottom, width, height */\nexport const DBOX='+json.dumps(B,separators=(',',':'))+';\n');print(len(B),'cut-outs')
A=Image.new('RGB',(2048,1066));[A.paste(Image.open(O+f'h{i}.png').convert('RGB').resize((512,533)),(i%4*512,i//4*533)) for i in range(8)];A.save(D+'H_walls.webp',quality=80,method=6)
A=Image.new('RGB',(1024,512));[A.paste(Image.open(O+f'h{8+i}.png').convert('RGB'),(i*512,0)) for i in range(2)];A.save(D+'H_ground.webp',quality=80,method=6)
for i in range(3):Image.open(O+f'w{i}.png').convert('RGBA').resize((400,600),Image.LANCZOS).save(D+f'H_w{i}.webp',quality=82,method=6)

# chapter 3 in the corridors, chapter 4 in the mirrors
A=Image.new('RGB',(2048,1066));[A.paste(Image.open(O+f'h{"7b" if i==7 else i}.png').convert('RGB').resize((512,533)),(i%4*512,i//4*533)) for i in range(8)];A.save(D+'H_walls.webp',quality=80,method=6)
A=Image.new('RGB',(2048,1066));[A.paste(Image.open(O+f'm{i}.png').convert('RGB').resize((512,533)),(i%4*512,i//4*533)) for i in range(8)];A.save(D+'M_walls.webp',quality=82,method=6)
A=Image.new('RGB',(1024,512));[A.paste(Image.open(O+f'm{8+i}.png').convert('RGB').resize((512,512)),(i*512,0)) for i in range(2)];A.save(D+'M_ground.webp',quality=80,method=6)
for a,b in(('w','silas'),('el','elizabeth'),('br','brass'),('dv','diver'),('hu','hush')):
    for i in range(2 if a=='hu' else 3):Image.open(O+f'{a}{i}.png').convert('RGBA').resize((400,600),Image.LANCZOS).save(D+f'H_{b}{i}.webp',quality=82,method=6)

for f in range(8):Image.open(O+f's_xbrass{f}.png').convert('RGB').resize((600,600),Image.LANCZOS).save(D+f's_xbrass{f}.webp',quality=80,method=6)
# chapter 5
def atlas(L,rows,h,out,q=80):
    A=Image.new('RGB',(2048,rows*h))
    for i,n in L:A.paste(Image.open(O+n+'.png').convert('RGB').resize((512,h)),(i%4*512,i//4*h))
    A.save(D+out+'.webp',quality=q,method=6)
atlas([(i,f'f{i}') for i in range(10)],3,533,'N_field');atlas([(i,f'p{i}') for i in range(16)],4,746,'N_pav');atlas([(i,f'x{i}') for i in (0,1,2,3,5,6,7,8,9,10,11)],3,746,'N_shop');atlas([(i,f'g{i}') for i in range(8)],2,512,'N_ground')
A=Image.new('RGBA',(1600,1200));[A.paste(Image.open(O+f'q{i}.png').convert('RGBA').resize((400,600),Image.LANCZOS),(i%4*400,i//4*600)) for i in range(7)];A.save(D+'N_props.webp',quality=82,method=6)
Image.open(O+'hu2.png').convert('RGBA').resize((400,600),Image.LANCZOS).save(D+'H_hush2.webp',quality=82,method=6)
for a in('nmorrow','npearl','nbrass','patch','pearl'):
    for i in(0,1):Image.open(O+f'j_{a}{i}.png').convert('RGBA').resize((400,600),Image.LANCZOS).save(D+f'J_{a}{i}.webp',quality=82,method=6)
for a in('nspindle','nknell'):Image.open(O+f'j_{a}0.png').convert('RGBA').resize((400,600),Image.LANCZOS).save(D+f'J_{a}0.webp',quality=82,method=6)
for i in(0,1):Image.open(O+f'old_br{i}.png').convert('RGBA').resize((400,600),Image.LANCZOS).save(D+f'J_brass{i}.webp',quality=82,method=6)
for a,f in(('brass','old_br0'),('patch','j_patch0'),('pearl','j_pearl0')):
    c=Image.new('RGB',(480,720),(10,18,16));im=Image.open(O+f+'.png').convert('RGBA');c.paste(im,(0,0),im);c.resize((300,450),Image.LANCZOS).save(D+f'k5_{a}.webp',quality=80,method=6)
