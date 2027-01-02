import json,gzip,struct,math
from PIL import Image
r=json.load(open('/tmp/bake/out.json'));b=open('/tmp/bake/out.bin','rb').read()
h=json.dumps({'head':r['head'],'trees':r['trees'],'TG':r['TG'],'size':len(b)},separators=(',',':')).encode();h+=b' '*((4-len(h)%4)%4)
d=struct.pack('<I',len(h))+h+b
open('/home/claude/reel-duel/img/hroad/road.bin','wb').write(gzip.compress(d,9,mtime=0))
Image.open('/tmp/bake/atlas.png').convert('RGB').save('/home/claude/reel-duel/img/hroad/signs.webp',quality=86)
L=r['line'];off=r['off'];H=r['hw']
pt=lambda s:[round(L[s][0],1),round(L[s][1],1),round(L[s][2],2),round(H[s]*2,1)]
fin=off+1480;up=off+1545;dn=off-22
P=[pt(s) for s in range(fin,up+1,13)]
a,c=P[-1],pt(dn)
# the way back exists only for the counting of places: the karts fly
tx=L[up+4][0]-L[up][0];tz=L[up+4][1]-L[up][1];l=math.hypot(tx,tz);P.append([round(a[0]+tx/l*14,1),round(a[1]+tz/l*14,1),a[2],23])
q=P[-1];tx=L[dn+4][0]-L[dn][0];tz=L[dn+4][1]-L[dn][1];l=math.hypot(tx,tz);e=[round(c[0]-tx/l*14,1),round(c[1]-tz/l*14,1),c[2],23]
for k in range(1,12):
    t=k/12;P.append([round(q[0]+(e[0]-q[0])*t,1),round(q[1]+(e[1]-q[1])*t-120*math.sin(math.pi*t),1),round(q[2]+(e[2]-q[2])*t,1),23])
P.append(e)
P+=[pt(s) for s in range(dn,fin-6,12)]
json.dump({'px':P,'at':{k:[L[off+v][0],L[off+v][1]] for k,v in dict(fin=1480,up=1541,dn=-18,line=123,g=116).items()}},open('/tmp/bake/line.json','w'))
S={s:[L[off+s][0],L[off+s][1]] for s in range(0,1600,10)}
json.dump(S,open('/tmp/bake/s.json','w'))
print(len(d),len(P))
