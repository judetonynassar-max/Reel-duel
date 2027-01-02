# chapter 6 into the game
import os,re;from PIL import Image
O='/home/claude/bl/out/';D='/home/claude/reel-duel/img/nightguard/'
A=Image.new('RGB',(2048,6*614));[A.paste(Image.open(O+f'hm{i}.png').convert('RGB').resize((512,614),Image.LANCZOS),(i%4*512,i//4*614)) for i in range(24)];A.save(D+'V_walls.webp',quality=80,method=6)
A=Image.new('RGB',(1024,1024));[A.paste(Image.open(O+f'hg{i}.png').convert('RGB'),(i%2*512,i//2*512)) for i in range(4)];A.save(D+'V_ground.webp',quality=80,method=6)
for w in('static','coat','lodger','neigh'):
    for i in(0,1):
        if os.path.exists(O+f'v_{w}{i}.png'):Image.open(O+f'v_{w}{i}.png').convert('RGBA').resize((400,600),Image.LANCZOS).save(D+f'V_{w}{i}.webp',quality=82,method=6)
    for i in range(8):
        if os.path.exists(O+f's_{w}{i}.png'):Image.open(O+f's_{w}{i}.png').convert('RGB').resize((600,600),Image.LANCZOS).save(D+f's_{w}{i}.webp',quality=72,method=6)
    if os.path.exists(O+f's_{w}2.png'):Image.open(O+f's_{w}2.png').convert('RGB').resize((400,400),Image.LANCZOS).save(D+f'k_{w}.webp',quality=80,method=6)
for n in('smile','plain'):
    if os.path.exists(O+f'p_{n}.png'):Image.open(O+f'p_{n}.png').convert('RGB').save(D+f'V_{n}.webp',quality=82,method=6)
