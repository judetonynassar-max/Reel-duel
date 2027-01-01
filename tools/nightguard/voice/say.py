import sys,json,subprocess,os,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
from lines import *
K=Kokoro('kokoro-v1.0.int8.onnx','voices-v1.0.bin');os.makedirs('out',exist_ok=True);T=json.load(open('out/t.json')) if os.path.exists('out/t.json') else {}
V=dict(call=(sys.argv[1] if len(sys.argv)>1 and sys.argv[1]!='-' else 'am_michael',.86),news=('bm_george',.9))
def make(n,L,kind):
    a=[];t=.6 if kind=='news' else .35;times=[];sr=24000;a.append(np.zeros(int(t*sr)))
    for s in L:
        w,sr=K.create(s,voice=V[kind][0],speed=V[kind][1],lang='en-us' if kind=='call' else 'en-gb');w=np.trim_zeros(w);d=len(w)/sr;times.append([round(t,2),round(t+d,2)]);gap=.55+(.5 if len(s)<22 else 0);a+= [w,np.zeros(int(gap*sr))];t+=d+gap
    x=np.concatenate(a).astype(np.float32);sf.write('out/_.wav',x,sr)
    if kind=='call':f="[0:a]highpass=f=330,lowpass=f=3100,acompressor=threshold=-22dB:ratio=5:makeup=7,vibrato=f=.7:d=.09[v];anoisesrc=color=pink:amplitude=.018:d=%f,highpass=f=500,lowpass=f=2800[n];[v][n]amix=inputs=2:duration=longest:normalize=0,acrusher=bits=9:mix=.25,alimiter=limit=.85"%(t+.4)
    else:f="[0:a]highpass=f=170,lowpass=f=4300,acompressor=threshold=-20dB:ratio=4:makeup=5[v];anoisesrc=color=pink:amplitude=.03:d=%f,highpass=f=300,lowpass=f=5000,tremolo=f=.4:d=.5[n];[v][n]amix=inputs=2:duration=longest:normalize=0,alimiter=limit=.85"%(t+1.2)
    subprocess.run(['ffmpeg','-v','error','-y','-i','out/_.wav','-filter_complex',f,'-ac','1','-ar','24000','-c:a','libmp3lame','-b:a','40k',f'out/{n}.mp3'],check=True);T[n]=dict(d=round(t,2),l=[[*q,s] for q,s in zip(times,L)]);json.dump(T,open('out/t.json','w'));print(n,round(t,1),flush=True)
W=sys.argv[2:] 
for n,L in CALLS.items():
    if not W or n in W:make(n,L,'call')
for n,L in NEWS.items():
    if not W or n in W:make(n,L,'news')
