/* OUWAD KHALFIYE · light. Every lamp is worked out once, square by square, with real walls and open doors in the way, and written into small pictures.
   The materials read those pictures, so hundreds of lamps with soft shadows cost a phone almost nothing.
   Three pictures for each floor: steady light, flickering light, and where the lamps hang (for reflections on wet floors). A fourth small one follows you with the flashlights of others. */
import {C,H,NS,E,sees} from "./owgen.js?v=2";
export const LR=4,FR=8;
const {min,max,sqrt,hypot,floor}=Math;
export function makeLight(THREE,W){const w=W.nx*LR,h=W.nz*LR,n=w*h*NS,acc=new Float32Array(n*3),fac=new Float32Array(n*3),ph=new Uint8Array(n),fw=new Float32Array(n);
  const mk=(w,h,d,f=THREE.LinearFilter,mip)=>{const t=new THREE.DataArrayTexture(new Uint8Array(w*h*d*4),w,h,d);t.format=THREE.RGBAFormat;t.type=THREE.UnsignedByteType;t.magFilter=f;t.minFilter=mip?THREE.LinearMipmapLinearFilter:f;t.generateMipmaps=!!mip;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.needsUpdate=true;return t};
  const T={steady:mk(w,h,NS),flick:mk(w,h,NS),fix:mk(W.nx*FR,W.nz*FR,NS,THREE.LinearFilter,1)};
  /* light through the glass roof of the mall */
  for(const [ox,oz,v] of W.sky||[])for(let a=1;a<v;a+=2)for(let b=1;b<v;b+=2){const x=ox+a,z=oz+b;W.lights.push({x:x*C,z:z*C,y:2*H-.3,s:1,t:"sky",c:[.5,.68,.9],p:.62,on:1,fl:0,r:0,cell:W.i(x,z,1)})}
  W.lights.forEach((L,i)=>L.i=i);
  const R=8.4,near=L=>{const x=L.x/C|0,z=L.z/C|0;let up=false,dn=false;for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){const a=x+i,b=z+j;if(!W.in(a,b,0))continue;if(L.s<NS-1&&(W.voidc[W.i(a,b,L.s+1)]))up=true;if(L.s>0&&(W.voidc[W.i(a,b,L.s)]))dn=true}return[L.s,...(up?[L.s+1]:[]),...(dn?[L.s-1]:[])]};
  function reach(L){const idx=[],val=[],ly=min(L.y-.45,L.t==="sky"?L.y:L.s*H+2.45+(L.y-L.s*H>H?H:0));for(const s of near(L)){const x0=max(0,floor((L.x-R)/C*LR)),x1=min(w-1,floor((L.x+R)/C*LR)),z0=max(0,floor((L.z-R)/C*LR)),z1=min(h-1,floor((L.z+R)/C*LR));
      for(let b=z0;b<=z1;b++)for(let a=x0;a<=x1;a++){const px=(a+.5)*C/LR,pz=(b+.5)*C/LR,d=hypot(px-L.x,pz-L.z);if(d>=R)continue;const cx=a/LR|0,cz=b/LR|0,ci=W.i(cx,cz,s);if(!W.open[ci]&&!W.shaft[ci])continue;const dy=(ly-(s*H+1.1))*.55,q=1-(d/R)**4,v=L.p*q*q/(1+(d*d+dy*dy)*.3);if(v<.006)continue;if(d>.6&&!sees(W,L.x,ly,L.z,px,s===L.s?min(ly,s*H+2.3):s*H+(s<L.s?1.6:1.9),pz))continue;idx.push(((s*h)+b)*w+a);val.push(v)}}
    L.idx=new Uint32Array(idx);L.val=new Float32Array(val)}
  function add(L,k){const A=L.fl?fac:acc,[r,g,b]=L.c,I=L.idx,V=L.val;for(let i=0;i<I.length;i++){const j=I[i],v=V[i]*k;A[j*3]+=v*r;A[j*3+1]+=v*g;A[j*3+2]+=v*b;if(L.fl&&k>0&&V[i]>fw[j]){fw[j]=V[i];ph[j]=1+L.fl%254}}}
  /* corners are a little darker */
  const ao=new Uint8Array(n);for(let s=0;s<NS;s++)for(let b=0;b<h;b++)for(let a=0;a<w;a++){const cx=a/LR|0,cz=b/LR|0,i=W.i(cx,cz,s);let m=1;if(W.open[i]){const fx=(a+.5)/LR-cx,fz=(b+.5)/LR-cz;for(const [d,q] of [[0,1-fx],[2,fx],[1,1-fz],[3,fz]]){const e=W.edge(cx,cz,s,d);if(e===E.WALL||e===E.LOW||e===E.DOOR||e===E.SECRET||e===E.GLASS)m=min(m,.62+q*1.5)}}ao[((s*h)+b)*w+a]=min(255,m*255)}
  const enc=v=>v<=0?0:v>=4?255:sqrt(v/4)*255+.5|0;
  function write(){const A=T.steady.image.data,B=T.flick.image.data;for(let i=0;i<n;i++){const j=i*3,k=i*4;A[k]=enc(acc[j]);A[k+1]=enc(acc[j+1]);A[k+2]=enc(acc[j+2]);A[k+3]=ao[i];B[k]=enc(fac[j]);B[k+1]=enc(fac[j+1]);B[k+2]=enc(fac[j+2]);B[k+3]=ph[i]}T.steady.needsUpdate=T.flick.needsUpdate=true}
  const FOOT={tube:[.16,.66],troffer:[.57,.27],panel:[.26,.26],globe:[.16,.16],dome:[.25,.25],cage:[.13,.13],sky:[.9,.9],desk:[.1,.1]};
  function fixtures(){const D=T.fix.image.data,W2=W.nx*FR,H2=W.nz*FR;D.fill(0);for(const L of W.lights){if(!L.on)continue;const [a,b]=FOOT[L.t]||[.2,.2],hx=L.r?b:a,hz=L.r?a:b,x0=(L.x-hx)/C*FR,x1=(L.x+hx)/C*FR,z0=(L.z-hz)/C*FR,z1=(L.z+hz)/C*FR,o=L.s*W2*H2;for(let z=max(0,floor(z0));z<min(H2,z1);z++)for(let x=max(0,floor(x0));x<min(W2,x1);x++){const cov=(min(x+1,x1)-max(x,x0))*(min(z+1,z1)-max(z,z0)),k=(o+z*W2+x)*4;for(let q=0;q<3;q++)D[k+q]=min(255,D[k+q]+L.c[q]*cov*235*(L.t==="sky"?.35:1));D[k+3]=max(D[k+3],L.fl?1+L.fl%254:0)}}T.fix.needsUpdate=true}
  for(const L of W.lights){reach(L);if(L.on)add(L,1)}write();fixtures();
  let dirty=false,dfix=false;
  return{T,w,h,
    /* a lamp goes on or off */
    set(i,on){const L=W.lights[i];if(!L||L.on===on)return;L.on=on;add(L,on?1:-1);dirty=dfix=true},
    /* a door moved: only the lamps around it are worked out again */
    door(D){for(const L of W.lights){if(L.s!==D.s||hypot(L.x-D.cx,L.z-D.cz)>7)continue;if(L.on)add(L,-1);reach(L);if(L.on)add(L,1)}dirty=true},
    flush(){if(!dirty)return;dirty=false;write();if(dfix){dfix=false;fixtures()}},
    /* how bright is it here (0 to about 1.5): the computer players use this for their eyes */
    at(x,y,z){const s=max(0,min(NS-1,floor((y+.3)/H))),a=x/C*LR|0,b=z/C*LR|0,j=(((s*h)+b)*w+a)*3;return j>=0&&j<acc.length?max(0,(acc[j]+acc[j+1]+acc[j+2]+(fac[j]+fac[j+1]+fac[j+2])*.6)/3):0},
    dispose(){for(const k in T)T[k].dispose()}}}

/* flashlights of the other players, on a square of 64 x 64 half metres around you. Walls stop them */
export const DN=64,DS=.5;
export function makeDyn(THREE){const t=new THREE.DataTexture(new Uint8Array(DN*DN*4),DN,DN,THREE.RGBAFormat);t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;const f=new Float32Array(DN*DN*3);let was=0;
  return{t,o:new THREE.Vector3(),update(W,cx,cz,s,beams){const ox=Math.round(cx/DS)-DN/2,oz=Math.round(cz/DS)-DN/2;this.o.set(ox*DS,oz*DS,s);if(!beams.length&&!was)return;was=beams.length;f.fill(0);
    for(const b of beams){const R=b.r||13,x0=max(0,floor((b.x-R)/DS)-ox),x1=min(DN-1,floor((b.x+R)/DS)-ox),z0=max(0,floor((b.z-R)/DS)-oz),z1=min(DN-1,floor((b.z+R)/DS)-oz),dl=hypot(b.dx,b.dz)||1,ux=b.dx/dl,uz=b.dz/dl;for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){const px=(x+ox+.5)*DS,pz=(z+oz+.5)*DS,ax=px-b.x,az=pz-b.z,d=hypot(ax,az);if(d>R)continue;const c=b.all?1:d<.4?0:(ax*ux+az*uz)/d,k=b.all?1:max(0,min(1,(c-.82)/.14));if(k<=0)continue;const y=s*H+1.3;if(!sees(W,b.x,b.y,b.z,px,y,pz))continue;const v=k*k*(b.p||1)*1.5/(1+d*d*.045)*(1-(d/R)**3),i=(z*DN+x)*3;f[i]+=v*b.c[0];f[i+1]+=v*b.c[1];f[i+2]+=v*b.c[2]}}
    const D=t.image.data;for(let i=0;i<DN*DN;i++){D[i*4]=min(255,sqrt(f[i*3]/4)*255);D[i*4+1]=min(255,sqrt(f[i*3+1]/4)*255);D[i*4+2]=min(255,sqrt(f[i*3+2]/4)*255);D[i*4+3]=255}t.needsUpdate=true},
    dispose(){t.dispose()}}}
