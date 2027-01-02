
import json,gzip,struct,math,os
from PIL import Image
r=json.load(open('/tmp/bake/park.json'));b=open('/tmp/bake/park.bin','rb').read()
L=r['line']
h=json.dumps({'head':r['head'],'cabs':r['cabs'],'cq':r['cq'],'size':len(b)},separators=(',',':')).encode();h+=b' '*((4-len(h)%4)%4)
d=struct.pack('<I',len(h))+h+b;D='/home/claude/reel-duel/img/dreampark';os.makedirs(D,exist_ok=True)
open(D+'/park.bin','wb').write(gzip.compress(d,9,mtime=0))
Image.open('/tmp/bake/patlas.png').convert('RGB').save(D+'/signs.webp',quality=86)
P=[]
for i,p in enumerate(L):
    w=20
    if i<7 or i>129:w=25
    if 53<=i<=60 or 122<=i<=129:w=max(w,23)
    P.append([p[0],p[1],p[2],w])
open('/tmp/bake/dpx.json','w').write(json.dumps(P,separators=(',',':')));open('/tmp/bake/dgy.json','w').write(json.dumps([p[3] for p in L],separators=(',',':')))
print(len(P),[ (i,L[i][2],L[i][3]) for i in range(0,136,6)])
n=len(L)
for i in range(18,32):
  print(i,L[i][2],min((math.dist(L[i][:2],L[j][:2]),L[j][2]) for j in range(78,92)))
g=[abs(L[(i+1)%n][2]-L[i][2])/math.dist(L[i][:2],L[(i+1)%n][:2]) for i in range(n)];print('grade',max(g))
