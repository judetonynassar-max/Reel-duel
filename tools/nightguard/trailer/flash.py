import subprocess,numpy as np,sys
for q in sys.argv[1:]:
    r=subprocess.run(['ffmpeg','-v','error','-i',q,'-vf','scale=32:32:flags=area,format=gray','-f','rawvideo','-'],capture_output=True).stdout
    m=(np.frombuffer(r,np.uint8).reshape(-1,1024).astype(float)/255)**2.2;lo=m[0];ev=[]
    for i in range(1,len(m)):
        if((m[i]-lo)>.1).mean()>.25:ev.append(i);lo=m[i]
        lo=np.minimum(lo,m[i])
    print(q,'flashes',len(ev),'most in any second',max([sum(0<=b-a<24 for b in ev) for a in ev] or [0]))
