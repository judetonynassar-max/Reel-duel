# the jump scares into the game: cut out, 600 px
import os,sys;from PIL import Image
O='/home/claude/bl/out/';D='/home/claude/reel-duel/img/nightguard/';n=0
W=[f[2:-5] for f in os.listdir(O) if f.startswith('z_') and f.endswith('7.png')]
for w in W:
    for i in range(8):Image.open(O+f'z_{w}{i}.png').convert('RGBA').save(D+f's_{w}{i}.webp',quality=74,method=6);n+=1
print(len(W),'characters',n,'pictures')
