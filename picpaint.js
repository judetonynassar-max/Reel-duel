/* Picass-Oh! paint engine. Everything is worked out on the CPU from the list of strokes with seeded randomness,
   so the same strokes give the same painting on every phone. Colour is mixed like pigment (yellow + blue = green),
   and thick paint has a height that catches the light. */
export const BRUSHES=[
 {id:"oil",n:"Oil",r:17},{id:"knife",n:"Palette knife",r:26},{id:"water",n:"Watercolour",r:26},{id:"marker",n:"Marker",r:11},
 {id:"spray",n:"Spray paint",r:24},{id:"air",n:"Airbrush",r:34},{id:"crayon",n:"Crayon",r:9},{id:"pencil",n:"Pencil",r:2.6},
 {id:"ink",n:"Ink brush",r:9},{id:"glitter",n:"Glitter",r:20},{id:"blend",n:"Blend",r:20},{id:"erase",n:"Eraser",r:20}];
const P=.4,ENC=new Float32Array(256),DEC=new Uint8ClampedArray(2049);
for(let i=0;i<256;i++)ENC[i]=Math.pow(i/255,P);
for(let i=0;i<=2048;i++)DEC[i]=Math.round(255*Math.pow(i/2048,1/P));
const hexK=h=>{const n=parseInt(h.slice(1),16);return[ENC[n>>16&255],ENC[n>>8&255],ENC[n&255]]};
export const mixHex=(list)=>{/* [[hex,weight],...] */const s=[0,0,0];let w=0;list.forEach(([h,q])=>{const k=hexK(h);w+=q;for(let i=0;i<3;i++)s[i]+=k[i]*q});return "#"+s.map(v=>DEC[Math.round(v/w*2048)].toString(16).padStart(2,"0")).join("")};
const rng=s=>{s=(s^0x9E3779B9)>>>0;return()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}};
const clamp=(v,a,b)=>v<a?a:v>b?b:v,sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
export class Paint{
  constructor(cv,o={}){const N=this.N=cv.width,M=this.M=cv.height;this.cv=cv;this.cx=cv.getContext("2d");this.k=o.k||N/720;this.bg=hexK(o.bg||"#fbf7ee");
    this.C=new Float32Array(N*M*3);this.H=new Float32Array(N*M);this.G=new Float32Array(N*M);this.B=new Float32Array(N*M*3);this.S=new Float32Array(N*M);this.T=new Float32Array(N*M);
    this.img=this.cx.createImageData(N,M);const r=rng(7),wv=5/this.k*this.k*.9;
    const no=new Float32Array(N*M);for(let i=0;i<no.length;i++)no[i]=r();
    /* linen weave + fine tooth */
    for(let y=0;y<M;y++)for(let x=0;x<N;x++){const a=Math.sin(x*Math.PI/wv*1),b=Math.sin(y*Math.PI/wv),over=((Math.floor(x/wv)+Math.floor(y/wv))&1)?Math.abs(a):Math.abs(b);this.T[y*N+x]=o.flat?no[y*N+x]*.25:over*.62+no[y*N+x]*.38}
    this.H0=new Float32Array(N*M);this.G0=new Float32Array(N*M);this.lite=!!o.lite;this.undoS=[];this.clear()}
  clear(){const{C,bg}=this;for(let i=0;i<C.length;i+=3){C[i]=bg[0];C[i+1]=bg[1];C[i+2]=bg[2]}this.H.fill(0);this.G.fill(0);this.S.fill(0);this.undoS=[];this.n=0;this.cur=null;this.rect=[0,0,this.N,this.M];this.flush()}
  mark(x0,y0,x1,y1){const q=this.rect||(this.rect=[1e9,1e9,0,0]);x0=Math.max(0,Math.floor(x0));y0=Math.max(0,Math.floor(y0));x1=Math.min(this.N,Math.ceil(x1)+1);y1=Math.min(this.M,Math.ceil(y1)+1);q[0]=Math.min(q[0],x0);q[1]=Math.min(q[1],y0);q[2]=Math.max(q[2],x1);q[3]=Math.max(q[3],y1);
    const d=this.cur&&this.cur.box;if(d){d[0]=Math.min(d[0],x0);d[1]=Math.min(d[1],y0);d[2]=Math.max(d[2],x1);d[3]=Math.max(d[3],y1)}}
  /* paint what changed, lit from the top left */
  flush(){const q=this.rect;if(!q)return;this.rect=null;let[x0,y0,x1,y1]=q;x0=Math.max(0,x0-2);y0=Math.max(0,y0-2);x1=Math.min(this.N,x1+2);y1=Math.min(this.M,y1+2);if(x1<=x0||y1<=y0)return;
    const{C,H,G,T,N,M}=this,D=this.img.data;
    for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=y*N+x,l=x?i-1:i,r=x<N-1?i+1:i,u=y?i-N:i,d=y<M-1?i+N:i,
      hh=H[i],tw=.55/(1+hh*3.2),nx=(H[l]+T[l]*tw*.3)-(H[r]+T[r]*tw*.3),ny=(H[u]+T[u]*tw*.3)-(H[d]+T[d]*tw*.3),
      li=clamp(1-(nx+ny)*.30,.6,1.32),g=G[i];let sp=0;if(g>.02){const s=clamp(-(nx*.75+ny)*.95-.12,0,1);sp=s*s*g*150}
      const j=i*3,o=i*4;D[o]=DEC[C[j]*2048|0]*li+sp;D[o+1]=DEC[C[j+1]*2048|0]*li+sp;D[o+2]=DEC[C[j+2]*2048|0]*li+sp;D[o+3]=255}
    this.cx.putImageData(this.img,0,0,x0,y0,x1-x0,y1-y0)}
  start(s){/* s={b:brush id,c:"#hex",z:size} */const B=BRUSHES.find(b=>b.id===s.b)||BRUSHES[0];this.n++;
    const H0=this.H0,G0=this.G0;if(!this.lite){this.B.set(this.C);H0.set(this.H);G0.set(this.G)}const R=B.r*(s.z||1)*this.k,r=rng(this.n*7919+Math.round(R*31)),nb=Math.max(9,Math.min(64,Math.round(R*1.7))),ck=hexK(s.c||"#111111"),br=[];
    for(let i=0;i<nb;i++)br.push({h:.35+r()*.95,ld:.62+r()*.6,k:[...ck].map(v=>clamp(v+(r()-.5)*.028,0,1)),w:r()});
    this.cur={b:B.id,R,ck,r,br,H0,G0,pts:[],len:0,dir:null,box:[1e9,1e9,0,0],still:0,drips:[],vel:0};return this}
  to(x,y){const c=this.cur;if(!c)return;x*=this.k;y*=this.k;const p=c.pts,l=p[p.length-1];p.push([x,y]);
    if(!l){c.last=[x,y];c.mid=[x,y];if(!["oil","knife","blend","ink"].includes(c.b))this.dab(x,y,0);return}
    /* smooth: a curve through the midpoints */const m=[(l[0]+x)/2,(l[1]+y)/2],a=c.mid,step=Math.max(1.1,c.R*({oil:.09,knife:.07,blend:.12,spray:.3,air:.22,water:.12,marker:.1,glitter:.4,crayon:.16,pencil:.3,ink:.1,erase:.15}[c.b]||.12)),L=Math.hypot(l[0]-a[0],l[1]-a[1])+Math.hypot(m[0]-l[0],m[1]-l[1]);
    if(L<.4){this.dab(x,y,0);if(c.b==="spray")this.drip(x,y);return}
    c.vel=c.vel*.7+L*.3;const n=Math.max(1,Math.ceil(L/step));for(let i=1;i<=n;i++){const t=i/n,q=1-t,X=q*q*a[0]+2*q*t*l[0]+t*t*m[0],Y=q*q*a[1]+2*q*t*l[1]+t*t*m[1],dx=X-c.last[0],dy=Y-c.last[1],dl=Math.hypot(dx,dy);
      if(dl>.01){const ux=dx/dl,uy=dy/dl;if(!c.dir)c.dir=[ux,uy];else{const f=.35;c.dir[0]+=(ux-c.dir[0])*f;c.dir[1]+=(uy-c.dir[1])*f;const e=Math.hypot(c.dir[0],c.dir[1])||1;c.dir[0]/=e;c.dir[1]/=e}}
      c.len+=dl;c.last=[X,Y];this.dab(X,Y,dl)}c.mid=m}
  end(){const c=this.cur;if(!c)return;const l=c.pts[c.pts.length-1];if(c.pts.length===1){c.dir=[1,0];if(["oil","knife","blend","ink"].includes(c.b))for(let a=0;a<3;a++){c.dir=[Math.cos(a*1.05),Math.sin(a*1.05)];for(let i=-3;i<=3;i++)this.dab(l[0]+c.dir[0]*i*c.R*.12,l[1]+c.dir[1]*i*c.R*.12,0)}}else if(c.dir&&l)this.dab(l[0],l[1],0);
    c.drips.forEach(d=>this.runDrip(d));
    let[x0,y0,x1,y1]=c.box;if(x1>x0&&!this.lite){const w=x1-x0,h=y1-y0,u={x0,y0,w,h,C:new Float32Array(w*h*3),H:new Float32Array(w*h),G:new Float32Array(w*h)};for(let y=0;y<h;y++){const a=(y0+y)*this.N+x0;u.C.set(this.B.subarray(a*3,(a+w)*3),y*w*3);u.H.set(c.H0.subarray(a,a+w),y*w);u.G.set(c.G0.subarray(a,a+w),y*w);this.S.fill(0,a,a+w)}this.undoS.push(u);let all=0;this.undoS.forEach(v=>all+=v.w*v.h);/* about 24 MB at most, so phones never run out of memory */while(all>1.2e6&&this.undoS.length>1){const v=this.undoS.shift();all-=v.w*v.h}}
    this.cur=null}
  undo(){const u=this.undoS.pop();if(!u)return false;for(let y=0;y<u.h;y++){const a=(u.y0+y)*this.N+u.x0;this.C.set(u.C.subarray(y*u.w*3,(y+1)*u.w*3),a*3);this.H.set(u.H.subarray(y*u.w,(y+1)*u.w),a);this.G.set(u.G.subarray(y*u.w,(y+1)*u.w),a)}this.n--;this.mark(u.x0,u.y0,u.x0+u.w,u.y0+u.h);this.flush();return true}
  drip(x,y){const c=this.cur;c.still++;if(c.still%7===0&&c.drips.length<8)c.drips.push([x+(c.r()-.5)*c.R*.8,y+c.R*.3,20+c.r()*70])}
  runDrip([x,y,L]){const c=this.cur,k=this.k,r0=2.1*k;for(let i=0;i<L*k;i++){const rr=r0*(1-.45*i/(L*k))+(i>L*k-5?1.1*k:0);x+=(c.r()-.5)*.25;this.blot(x,y+i,rr,c.ck,.9,.3,.55)}}
  blot(x,y,R,K,al,h,gl){const{C,H,G,N,M}=this;const x0=Math.max(0,Math.floor(x-R-1)),x1=Math.min(N-1,Math.ceil(x+R+1)),y0=Math.max(0,Math.floor(y-R-1)),y1=Math.min(M-1,Math.ceil(y+R+1));for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){const d=Math.hypot(i-x,j-y),a=clamp(R-d+.5,0,1)*al;if(a<=0)continue;const q=j*N+i,o=q*3;C[o]+=(K[0]-C[o])*a;C[o+1]+=(K[1]-C[o+1])*a;C[o+2]+=(K[2]-C[o+2])*a;if(h){H[q]=Math.max(H[q],h*Math.sqrt(Math.max(0,1-d*d/(R*R+.01)))*a);G[q]=Math.max(G[q],gl*a)}}this.mark(x0,y0,x1,y1)}
  dab(x,y,dl){const c=this.cur,{C,H,G,B,S,T,N,M,k}=this,b=c.b,R=c.R,ck=c.ck;
    if(b==="oil"||b==="knife"||b==="blend"||b==="ink"){
      const[ux,uy]=c.dir||[1,0],px=-uy,py=ux,br=c.br,nb=br.length,vR=b==="knife"?R*.13+1:b==="ink"?R*.8:R*.3+1,x0=Math.max(0,Math.floor(x-R-2)),x1=Math.min(N-1,Math.ceil(x+R+2)),y0=Math.max(0,Math.floor(y-R-2)),y1=Math.min(M-1,Math.ceil(y+R+2));
      const wid=b==="ink"?R*(.38+.62*sm(0,R*3,c.len))*clamp(1.15-c.vel/(90*k),.45,1):R,dry=b==="oil"?sm(520*k,1500*k,c.len):b==="knife"?sm(260*k,900*k,c.len):0;
      /* each bristle picks up the wet paint it passes over */
      if(b!=="ink"&&dl>0)for(let i=0;i<nb;i++){const u=(i/(nb-1)*2-1)*R*.96,sx=Math.round(x+px*u+ux*vR),sy=Math.round(y+py*u+uy*vR);if(sx<0||sy<0||sx>=N||sy>=M)continue;const q=sy*N+sx,o=q*3,f=(b==="blend"?.13:b==="knife"?.05:.022)*(b==="blend"?1:sm(.02,.3,H[q])),K=br[i].k;for(let e=0;e<3;e++){K[e]+=(C[o+e]-K[e])*f;if(b!=="blend")K[e]+=(ck[e]-K[e])*.055}}
      if(b==="blend"&&!c.got){c.got=1;for(let i=0;i<nb;i++){const u=(i/(nb-1)*2-1)*R*.96,sx=clamp(Math.round(x+px*u),0,N-1),sy=clamp(Math.round(y+py*u),0,M-1),o=(sy*N+sx)*3;br[i].k=[C[o],C[o+1],C[o+2]]}}
      for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){const ex=i-x,ey=j-y,u=ex*px+ey*py,v=ex*ux+ey*uy,au=Math.abs(u);if(au>wid)continue;const bow=b==="oil"?(u*u)/(R*R)*R*.32:0,vv=Math.abs(v+bow);if(b==="ink"){if(u*u+v*v>wid*wid)continue}else if(vv>vR)continue;
        const f=(u/R*.5+.5)*(nb-1),i0=f|0,i1=Math.min(nb-1,i0+1),t=f-i0,A=br[i0],Z=br[i1],q=j*N+i,o=q*3,edge=clamp((wid-au)/(1.2*k),0,1);
        let a,h;if(b==="ink"){a=edge*.95;h=.04}else{const vf=clamp((vR-vv)/(vR*.6),0,1),ld=A.ld+(Z.ld-A.ld)*t,hh=A.h+(Z.h-A.h)*t;
          a=edge*vf;if(b==="blend"){a*=.5;h=H[q]*.97}else{const tooth=ld-dry*1.05-T[q]*(.12+dry*.55);a*=sm(-.05,.22,tooth);h=(b==="knife"?.3+hh*.16+(au>wid*.86?.55:0):.22+hh*.62)*(1-dry*.6)}}
        if(a<=.004)continue;for(let e=0;e<3;e++){const K=A.k[e]+(Z.k[e]-A.k[e])*t;C[o+e]+=((b==="ink"?ck[e]:K)-C[o+e])*Math.min(1,a*(b==="blend"?.7:.9))}
        H[q]+=(h-H[q])*a*(b==="ink"?.25:.55);const g=b==="ink"?.12:b==="blend"?G[q]:.72;G[q]+=(g-G[q])*a}
      this.mark(x0,y0,x1,y1);return}
    if(b==="spray"||b==="glitter"){const gl=b==="glitter",n=gl?5+R*.18|0:Math.round(16+R*1.5),r=c.r;for(let i=0;i<n;i++){const a=r()*6.283,d=Math.sqrt(-2*Math.log(1-r()*.985))*R*.42,dot=gl?(.9+r()*1.7)*k:(r()<.06?1.7:.75)*k*(.7+r()*.7);if(gl){const v=r(),K=ck.map(e=>clamp(e+(v-.35)*.42,0,1));this.blot(x+Math.cos(a)*d,y+Math.sin(a)*d,dot,K,1,.25+r()*.9,1.5)}else this.blot(x+Math.cos(a)*d,y+Math.sin(a)*d,dot,ck,.75,0,0)}
      if(!gl)this.soft(x,y,R*1.05,.17);return}
    if(b==="air"){this.soft(x,y,R*1.25,.085);return}
    /* stroke-mask brushes: one stroke is one even layer */
    const rr=R*(b==="water"?1.12:1),x0=Math.max(0,Math.floor(x-rr-2)),x1=Math.min(N-1,Math.ceil(x+rr+2)),y0=Math.max(0,Math.floor(y-rr-2)),y1=Math.min(M-1,Math.ceil(y+rr+2)),ca=.94,sa=.34;
    for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){const ex=i-x,ey=j-y,q=j*N+i,o=q*3;let m;
      if(b==="marker"){const u=ex*ca+ey*sa,v=-ex*sa+ey*ca,e=Math.max(Math.abs(u)/rr,Math.abs(v)/(rr*.62));m=clamp((1-e)*rr/1.3/k,0,1)}
      else if(b==="water"){const wob=(T[q]-.5)*.05+Math.sin(i*.045/k+j*.03/k+this.n)*.045+Math.sin(j*.071/k-i*.02/k)*.035;m=clamp(1-Math.hypot(ex,ey)/rr+wob,0,1)}
      else m=clamp((rr-Math.hypot(ex,ey))/(b==="crayon"?rr*.45:1.2*k),0,1);
      if(m<=S[q])continue;S[q]=m;const b0=B[o],b1=B[o+1],b2=B[o+2];let al,mu=0;
      if(b==="marker"){al=m*(.86+.1*T[q]);mu=.5}
      else if(b==="water"){al=sm(0,.05,m)*(.40+.42*Math.exp(-Math.pow((m-.045)/.05,2))+.16*(T[q]-.5));mu=.72}
      else if(b==="crayon"){al=sm(.0,.34,m*1.12-T[q]*1.02+.06)*.93}
      else if(b==="pencil"){al=m*sm(-.1,.55,1.02-T[q])*.82}
      else{/* eraser */for(let e=0;e<3;e++)C[o+e]=B[o+e]+(this.bg[e]-B[o+e])*m;H[q]=c.H0[q]*(1-m);G[q]=c.G0[q]*(1-m);continue}
      const f=(bb,kk)=>bb+((kk+(bb*kk-kk)*mu)-bb)*al;C[o]=f(b0,ck[0]);C[o+1]=f(b1,ck[1]);C[o+2]=f(b2,ck[2]);if(b==="crayon"){H[q]=c.H0[q]+al*.16;G[q]=Math.max(c.G0[q],al*.1)}}
    this.mark(x0,y0,x1,y1)}
  soft(x,y,R,al){const{C,N,M}=this,K=this.cur.ck,x0=Math.max(0,Math.floor(x-R)),x1=Math.min(N-1,Math.ceil(x+R)),y0=Math.max(0,Math.floor(y-R)),y1=Math.min(M-1,Math.ceil(y+R));for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){const d=((i-x)**2+(j-y)**2)/(R*R);if(d>=1)continue;const a=(1-d)*(1-d)*al,o=(j*N+i)*3;C[o]+=(K[0]-C[o])*a;C[o+1]+=(K[1]-C[o+1])*a;C[o+2]+=(K[2]-C[o+2])*a}this.mark(x0,y0,x1,y1)}
  stroke(s){this.start(s);s.p.forEach(p=>this.to(p[0],p[1]));this.end()}
}
