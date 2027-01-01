# turns the renders into small web pictures: bodies are cut out around what differs from the empty room
import os,re,sys,json,numpy as np;from PIL import Image
O='/home/claude/bl/out/';D='/home/claude/reel-duel/img/nightguard/';B={}
def op(n):return Image.open(O+n+'.png').convert('RGB')
def dif(a,b,t=9,m=10):
    A=np.asarray(a.reduce(2),np.int16);C=np.asarray(b.reduce(2),np.int16);d=np.abs(A-C).max(2);d=(d>t)
    k=np.add.reduceat(np.add.reduceat(d,range(0,d.shape[0],8),0),range(0,d.shape[1],8),1)>9
    ys,xs=np.where(k);return None if not len(ys) else (max(0,xs.min()*16-m),max(0,ys.min()*16-m),min(a.width,(xs.max()+1)*16+m),min(a.height,(ys.max()+1)*16+m))
def sv(im,n,q=74):im.save(D+n+'.webp',quality=q,method=6)
names={f[:-4] for f in os.listdir(O) if f.endswith('.png') and not f.startswith('_')};miss=[]
new=lambda n:1
for n,q in(('B_base',80),('B_dead',60),('B_Wlit',78),('B_Elit',78),('B_Wshut',76),('B_Eshut',76),('B_Rb',78),('B_Rb1',78),('B_Rb3',78)):
    if n in names:sv(op(n),n,q)
    else:miss.append(n)
if 'B_base' in names:
    base=op('B_base')
    for s,x0 in(('W',-92),('E',40)):
        px=(x0+112)*10;cut=(px,(42-30)*10,px+520,(42-30)*10+680)
        lit=op(f'B_{s}lit');lx=(x0-(-102 if s=='W' else 32))*10;lc=lit.crop((lx,20,lx+520,700));uc=base.crop(cut)
        for n in sorted(x for x in names if re.match(f'B_{s}[01]_',x)):
            im=op(n);b=dif(im,lc if n[3]=='1' else uc,9 if n[3]=='1' else 6)
            if not b:print('nothing seen',n);continue
            sv(im.crop(b),n,80);B[n]=[x0+b[0]/10,30-b[3]/10,(b[2]-b[0])/10,(b[3]-b[1])/10]
    rc=base.crop((900,60,1340,460))
    for f in '123':
        n='B_Ro'+f
        if n not in names:miss.append(n);continue
        im=op(n);b=dif(im,rc,7);sv(im.crop(b),n,80);B[n]=[-22+b[0]/10,36-b[3]/10,(b[2]-b[0])/10,(b[3]-b[1])/10]
# ------------------------------------------------ chapter 2
SPR={};MECH={}
for n,q in(('P_base',78),('P_dead',55),('P_front',82),('P_fdead',60),('P_Wlit',78),('P_Elit',78),('P_Wshut',76),('P_Eshut',76),('B_Ro',78)):
    if n in names:sv(op(n),n,q)
    else:miss.append(n)
if {'P_fork1','P_lvr1','P_lvb1'}<=names:
    L=[('F','P_fork1',(-14,-20)),('R','P_lvr1',(28,-20)),('B','P_lvb1',(-46,-20))];I=[op(n) for _,n,_ in L];W=max(i.width for i in I);H=sum(i.height for i in I);A=Image.new('RGB',(W,H));y=0
    for (k,_,(lo,la)),im in zip(L,I):A.paste(im,(0,y));MECH[k]=[lo,la,round(im.width/14,3),round(im.height/14,3),0,round(1-(y+im.height)/H,5),round(im.width/W,5),round(im.height/H,5)];y+=im.height
    sv(A,'P_mech',80)
if os.path.exists(O+'sprites.json'):
    for n,(S,u,v) in json.load(open(O+'sprites.json')).items():
        im=Image.open(O+n+'.png').convert('RGBA');w=im.width;b=im.getchannel('A').point(lambda a:255 if a>10 else 0).getbbox();c=im.crop(b);c.save(D+n+'.webp',quality=82,method=6);ppm=w/S
        SPR[n]=[round(c.width/ppm,4),round(c.height/ppm,4),round((u*w-b[0])/c.width,4),round((v*w-(w-b[3]))/c.height,4)]
rc2=op('B_Ro') if 'B_Ro' in names else None;rb2=op('B_Rb')
for n in sorted(x for x in names if re.match(r'B_R[ob]_',x)):
    im=op(n)
    if 'hush' in n:sv(im,n,80);B[n]=[-22,-4,44,40];continue
    if n[3]=='b':sv(im,n,78);B[n]=[-22,-4,44,40]
    else:b=dif(im,rc2,7);sv(im.crop(b),n,80);B[n]=[-22+b[0]/10,36-b[3]/10,(b[2]-b[0])/10,(b[3]-b[1])/10]
for n in sorted(x for x in names if re.match('s_(morrow|spindle|knell)',x)):sv(op(n).resize((600,600)),n,62)
if 'r14_L' in names:sv(op('r14_L'),'r14_',80)
for n in sorted(names):
    m=re.match(r'(r\d\d)_([a-zA-Z]+.*)$',n)
    if not m or n=='r14_L' or n in('r01_pearl',):continue
    b0=op('r14_L' if m[1]=='r14' else m[1]+'_');im=op(n);b=dif(im,b0)
    if not b:print('nothing seen',n);continue
    sv(im.crop(b),n,78);B[n]=[round(b[0]/960,4),round(1-b[3]/540,4),round((b[2]-b[0])/960,4),round((b[3]-b[1])/540,4)]
B={k:[round(x,4) for x in v] for k,v in B.items()}
open('/home/claude/reel-duel/ngpics.js','w').write('/* made by tools/nightguard/pack.py: where each cut-out picture belongs (rooms: part of the frame; booth: degrees) */\nexport const BOX='+json.dumps(B,separators=(',',':'))+';\n/* toys that stand in the window: width and height in metres, and where their feet are in the picture */\nexport const SPR='+json.dumps(SPR,separators=(',',':'))+';\n/* levers and fork in their pulled position: place in degrees, then place in the sheet */\nexport const MECH='+json.dumps(MECH,separators=(',',':'))+';\n')
print(len(B),'cut-outs; still missing',miss)
