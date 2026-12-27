/* GOLF GONE WILD · how a hole is made. A hole is written with a pen that walks along the lane: go, arc, ramp, gap, green...
   Rails are not drawn by hand. They appear by themselves on every edge that leads nowhere, and never where two pieces meet.
   build() turns it into what the physics needs. nav() works out how far every spot is from the cup, for bots, for the camera and for tests. */
import {pose,sin,cos,GRAV} from "./gwphys.js?v=1";
const PI=3.141592653589793,sqrt=Math.sqrt,abs=Math.abs,min=Math.min,max=Math.max,floor=Math.floor,rad=d=>d*PI/180;
export const RAIL=.3;
const area=p=>{let a=0;for(let i=0,j=p.length-1;i<p.length;j=i++)a+=p[j][0]*p[i][1]-p[i][0]*p[j][1];return a/2};
/* corners in one direction, each with the length of the edge that leads to it */
const poly=p=>{p=p.map(q=>[q[0],q[1]]);if(area(p)<0)p.reverse();return p.map((q,i)=>{const a=p[(i+p.length-1)%p.length];return[q[0],q[1],sqrt((q[0]-a[0])**2+(q[1]-a[1])**2)]})};
const box=(p)=>{let b=[1e9,1e9,-1e9,-1e9];for(const q of p){b[0]=min(b[0],q[0]);b[1]=min(b[1],q[1]);b[2]=max(b[2],q[0]);b[3]=max(b[3],q[1])}return b};
const rectP=(x,z,w,d,a=0)=>{const c=cos(rad(a)),s=sin(rad(a));return[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(([u,v])=>[x+u*c-v*s,z+u*s+v*c])};
const discP=(x,z,r,n=16)=>Array.from({length:n},(_,i)=>[x+cos(i/n*2*PI)*r,z+sin(i/n*2*PI)*r]);
const inside=(p,x,z,e=0)=>{for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[j],b=p[i];if((b[0]-a[0])*(z-a[1])-(b[1]-a[1])*(x-a[0])<-e*b[2])return false}return true};

export class Pen{
  constructor(){this.x=0;this.z=0;this.y=0;this.a=0;this.w=2.2;this.F=[];this.O=[];this.S=[];this.Z=[];this.M=[];this.K=[];this.PT=[];this.D=[];this.I=[];this.L=[];this.mat="";this.H={g:1};this.route=[];this.J=[]}
  /* ---------- where am I ---------- */
  to(x,z,a=this.a,y=this.y){this.x=x;this.z=z;this.a=a;this.y=y;return this}
  up(d){this.y+=d;return this}
  turn(d){this.a+=d;return this}
  width(w){this.w=w;return this}
  save(){return[this.x,this.z,this.a,this.y,this.w]}
  load(s){[this.x,this.z,this.a,this.y,this.w]=s;return this}
  /* a spot: f forward, s to the right */
  at(f=0,s=0){const c=cos(rad(this.a)),n=sin(rad(this.a));return[this.x+n*f+c*s,this.z-c*f+n*s]}
  start(f=.9,s=0){const p=this.at(f,s);this.H.start=[p[0],this.y,p[1]];return this}
  cup(f=0,s=0){const p=this.at(f,s);this.H.cup=[p[0],this.y,p[1]];return this}
  /* ---------- floors ---------- */
  floor(pts,o={}){/* pts: [x,z,y]. A flat shape stays one piece, a twisted one becomes triangles */
    const add=q=>{const[a,b,c]=q,ux=b[0]-a[0],uy=b[2]-a[2],uz=b[1]-a[1];let vx,vy,vz,det=0;for(let i=2;i<q.length;i++){const d=q[i];vx=d[0]-a[0];vy=d[2]-a[2];vz=d[1]-a[1];det=ux*vz-uz*vx;if(abs(det)>1e-6)break}if(abs(det)<1e-6)return;const B=(uy*vz-uz*vy)/det,C=(ux*vy-uy*vx)/det,A=a[2]-B*a[0]-C*a[1];
      if(q.length>3&&q.some(p=>abs(A+B*p[0]+C*p[1]-p[2])>.002)){for(let i=1;i<q.length-1;i++)add([q[0],q[i],q[i+1]]);return}const p=poly(q);this.F.push({p,a:A,b:abs(B)<1e-9?0:B,c:abs(C)<1e-9?0:C,m:o.m??-1,rail:o.rail??RAIL,mat:o.mat||this.mat,e:o.e,fr:o.fr,skin:o.skin||"",bb:box(p),drop:o.drop?1:0})};add(pts);return this}
  go(len,o={}){const w=o.w||this.w,w2=o.w2||w,dy=o.dy||0,A=this.at(0,-w/2),B=this.at(0,w/2),C=this.at(len,w2/2),D=this.at(len,-w2/2),b0=o.tilt||0;this.floor([[A[0],A[1],this.y+b0],[B[0],B[1],this.y-b0],[C[0],C[1],this.y+dy-b0],[D[0],D[1],this.y+dy+b0]],o);this.mark();const p=this.at(len);this.x=p[0];this.z=p[1];this.y+=dy;if(o.w2)this.w=w2;this.mark();return this}
  mark(){this.route.push([this.x,this.y,this.z])}
  /* a bend. deg>0 turns right. r: radius of the middle. bank: how much higher the outer side is */
  arc(deg,r,o={}){const w=o.w||this.w,s=deg>0?1:-1,n=o.n||max(2,Math.ceil(abs(deg)/18)),C=this.at(0,s*r),a0=rad(this.a),dy=o.dy||0,bk=o.bank||0;const P=(i,q)=>{const a=a0+rad(deg)*i/n,R=r+q*w/2,k=q>0?bk*(o.full?1:min(1,min(i,n-i)*n/3/n*1.0001)):0;return[C[0]-s*cos(a)*R,C[1]-s*sin(a)*R,this.y+dy*i/n+k]};
    for(let i=0;i<n;i++)this.floor([P(i,1),P(i+1,1),P(i+1,-1),P(i,-1)],o);this.mark();for(let i=1;i<n;i+=2){const m=P(i,0);this.route.push([m[0],m[2],m[1]])}this.a+=deg;const e=[C[0]-s*cos(rad(this.a))*r,C[1]-s*sin(rad(this.a))*r];this.x=e[0];this.z=e[1];this.y+=dy;this.mark();return this}
  /* a round or square place. go on from its far side */
  disc(r,o={}){const c=this.at(r*(o.in??.74));this.floor(discP(c[0],c[1],r,o.n||18).map(p=>[p[0],p[1],this.y]),o);this.mark();this.route.push([c[0],this.y,c[1]]);const p=this.at(r*(o.in??.74)*2);this.x=p[0];this.z=p[1];return this}
  pad(w,l,o={}){const c=this.at(l/2,o.s||0);this.floor(rectP(c[0],c[1],w,l,this.a).map(p=>[p[0],p[1],this.y]),o);const p=this.at(l);this.route.push([c[0],this.y,c[1]]);this.x=p[0];this.z=p[1];return this}
  /* the last green: a round place with the cup in it */
  green(r=1.6,o={}){const c=this.at(r*(o.in??.74)+(o.f||0),o.s||0);this.disc(r,o);this.H.cup=[c[0],this.y,c[1]];return this}
  shape(pts,o={}){this.floor(pts.map(p=>[p[0],p[1],p[2]??this.y]),o);return this}
  /* no floor here: a gap, a step down. The edge before and after stays open */
  gap(len,dy=0,w=this.w){this.open(0,0,w);const p=this.at(len),j0=this.at(-.25),j1=this.at(len+.3);this.J.push([j0[0],this.y,j0[1],j1[0],this.y+dy,j1[1],len*1.5+1.5]);this.x=p[0];this.z=p[1];this.y+=dy;this.open(0,0,w);this.mark();return this}
  step(dy,w=this.w){this.open(0,0,w);this.y+=dy;return this}
  open(f=0,s=0,w=this.w,d=.5){const c=this.at(f,s);this.O.push(poly(rectP(c[0],c[1],w-.02,d,this.a)));return this}
  openAt(x,z,r){this.O.push(poly(rectP(x,z,r*2,r*2)));return this}
  /* ---------- things ---------- */
  mover(m){if(m.k==="loop"){let d=0;m.L=m.pts.map((p,i)=>{const q=m.pts[i+1]||m.pts[0],r=[p[0],p[1],p[2],d];d+=sqrt((q[0]-p[0])**2+(q[1]-p[1])**2+(q[2]-p[2])**2);return r});m.len=d;delete m.pts}m.cx=m.cx||0;m.cz=m.cz||0;m.dx=m.dx||0;m.dy=m.dy||0;m.dz=m.dz||0;this.M.push(m);return this.M.length-1}
  mv(o,x,z){if(o.m!=null)return o.m;if(!o.mv)return-1;const m={...o.mv};if(m.rel){/* forward and sideways instead of x and z */const c=cos(rad(this.a)),n=sin(rad(this.a)),f=m.df||0,s=m.ds||0;m.dx=n*f+c*s;m.dz=-c*f+n*s;delete m.rel}if(m.cx==null){m.cx=x;m.cz=z}return this.mover(m)}
  solid(o,s){const y=o.y??this.y;this.S.push({m:-1,e:.62,by:y,h:o.h||.5,y0:y-(o.deep??.05),y1:y+(o.h||.5),skin:"block",...s,...(o.e!=null?{e:o.e}:{}),...(o.kick?{kick:o.kick}:{}),...(o.skin?{skin:o.skin}:{}),...(o.hard?{hard:1}:{}),...(o.c?{c:o.c}:{}),rot:o.rot||0,k:o.k||0});return this}
  post(f,s,r,o={}){const c=this.at(f,s);return this.solid(o,{x:c[0],z:c[1],r,m:this.mv(o,c[0],c[1])})}
  bump(f,s,r=.3,o={}){return this.post(f,s,r,{skin:"bumper",e:.9,kick:3.1,h:.45,...o})}
  block(f,s,w,d,o={}){const c=this.at(f,s),p=poly(rectP(c[0],c[1],w,d,this.a+(o.rot||0)));return this.solid({...o,rot:this.a+(o.rot||0)},{p,x:c[0],z:c[1],w,d,bb:box(p),m:this.mv(o,c[0],c[1])})}
  /* bars that turn round a middle */
  spinner(f,s,len,n,o={}){const c=this.at(f,s),m=this.mv({mv:{k:"spin",per:6,...o.mv}},c[0],c[1]);this.solid({h:.45,...o,skin:o.hub||"hub",mv:0},{x:c[0],z:c[1],r:o.hr||.22,m});for(let i=0;i<n;i++){const a=this.a+i*360/n,q=rad(a),l=len/2+.1,x=c[0]+sin(q)*l,z=c[1]-cos(q)*l,p=poly(rectP(x,z,o.th||.24,len,a));this.solid({h:.4,skin:"bar",...o,rot:a,mv:0},{p,x,z,w:o.th||.24,d:len,bb:box(p),m})}return this}
  /* a door across the lane that opens and closes. gone: the part of the time it is open */
  gate(f,s,w,o={}){return this.block(f,s,w,o.th||.26,{h:.75,skin:"gate",hard:1,...o,mv:{k:"slide",dy:o.down?-1.05:1.15,per:o.per||4.4,hold:.82,ph:o.ph||0}})}
  /* a hanging thing that swings across */
  pend(f,s,amp,r,o={}){return this.post(f,s,r,{h:.7,skin:"axe",e:.8,kick:3.4,...o,mv:{k:"wave",rel:1,ds:amp,dy:o.lift||.0,per:o.per||3.2,ph:o.ph||0}})}
  /* things that drive or roll round and round. pts: [f,s] */
  train(pts,o={}){const P=pts.map(p=>{const c=this.at(p[0],p[1]);return[c[0],this.y+(p[2]||0),c[1]]}),n=o.n||1;for(let i=0;i<n;i++){const m=this.mover({k:"loop",pts:P.map(p=>[...p]),per:o.per||8,ph:(o.ph||0)+i/n,cx:P[0][0],cz:P[0][2]});if(o.r)this.solid(o,{x:P[0][0],z:P[0][2],r:o.r,m});else{const p=poly(rectP(P[0][0],P[0][2],o.w||.5,o.d||.8,this.a+(o.rot||0)));this.solid({...o,rot:this.a+(o.rot||0)},{p,x:P[0][0],z:P[0][2],w:o.w||.5,d:o.d||.8,bb:box(p),m})}}return this}
  /* a piece of floor that moves */
  plat(f,s,w,d,o={}){const c=this.at(f,s),y=o.y??this.y,m=this.mv(o,c[0],c[1]),pts=o.r?discP(c[0],c[1],o.r,16):rectP(c[0],c[1],w,d,this.a+(o.rot||0));this.floor(pts.map(p=>[p[0],p[1],y]),{fr:2.3,...o,m,rail:0});
    if(o.sides)for(const q of[-1,1]){const k=o.r?0:q*(w/2-.07),a=this.at(f,s+k),p=poly(rectP(a[0],a[1],.14,d,this.a+(o.rot||0)));this.solid({h:.28,skin:"prail",y,rot:this.a+(o.rot||0)},{p,x:a[0],z:a[1],w:.14,d,bb:box(p),m})}return this}
  /* ---------- zones ---------- */
  zone(k,sh,o={}){const z={k,y0:this.y-.35,y1:this.y+(o.top||.6),...o};if(sh.r){const c=this.at(sh.f||0,sh.s||0);z.x=c[0];z.z=c[1];z.r=sh.r}else if(sh.p)z.p=poly(sh.p);else{const c=this.at((sh.f||0)+sh.d/2,sh.s||0);z.x=c[0];z.z=c[1];z.p=poly(rectP(c[0],c[1],sh.w,sh.d,this.a+(sh.rot||0)));z.rot=this.a+(sh.rot||0);z.w=sh.w;z.d=sh.d}
    z.y=this.y;z.bb=z.r?[z.x-z.r,z.z-z.r,z.x+z.r,z.z+z.r]:box(z.p);if(o.slope){z.y0-=o.slope;z.y1+=o.slope}this.Z.push(z);return this}
  dir(a=0,v=1){return[sin(rad(this.a+a))*v,-cos(rad(this.a+a))*v]}
  sand(f,s,w,d,o={}){return this.zone("sand",{f,s,w,d,rot:o.rot,...(o.r?{r:o.r}:{})},{fr:6.2,...o})}
  ice(f,s,w,d,o={}){return this.zone("ice",{f,s,w,d,rot:o.rot,...(o.r?{r:o.r}:{})},{fr:.5,...o})}
  /* water that carries the ball: a direction (0 is forward) and a strength */
  flow(f,s,w,d,a,v,o={}){const q=this.dir(a,v);return this.zone(o.k||"flow",{f,s,w,d,rot:o.rot},{ax:q[0],az:q[1],fr:1.6,...o})}
  belt(f,s,w,d,a,v,o={}){return this.zone("belt",{f,s,w,d},{belt:this.dir(a,v),...o})}
  boost(f,s,o={}){return this.zone("boost",{f,s,w:o.w||.9,d:o.d||.9},{boost:this.dir(o.a||0,1),sp:o.sp||7,a:o.a||0,...o})}
  water(f,s,w,d,o={}){const c=this.y;return this.zone("water",{f,s,w,d,rot:o.rot,...(o.r?{r:o.r}:{})},{water:o.water||"splash",...o,y0:c-3,y1:c+.4,wy:c+(o.wy??-.12)})}
  /* throws the ball to a spot. to: [f,s,dy] from the pen */
  jump(f,s,to,o={}){const c=this.at(to[0],to[1]);return this.zone("jump",{f,s,r:o.r||.5},{to:[c[0],c[1],this.y+(to[2]||0)],T:o.T||.85,sched:o.sched,skin:o.skin||"spring"})}
  /* a lift: a shaft in the lane with a floor that goes up and down. The lane goes on at the other height */
  lift(d,dy,o={}){const w=o.w||this.w,y=this.y;this.y-=.03;this.go(d,{w,skin:"shaft"});this.y=y;const c=this.at(-d/2);this.plat(-d/2,0,w-.06,d-.04,{y,skin:o.skin||"lift",sides:dy>0?1:0,mv:{k:"slide",dy,per:o.per||7,hold:o.hold||.5,ph:o.ph||0,cx:c[0],cz:c[1]}});const j0=this.at(-d-.25),j1=this.at(.3);this.J.push([j0[0],y,j0[1],j1[0],y+dy,j1[1],d*1.5+2]);this.open(0,0,w);this.y=y+dy;return this}
  /* a gap that a floor crosses */
  ferry(len,o={}){const w=o.w||this.w,d=o.d||2.2,t=len-d;this.plat(d/2+.02,o.s||0,w,d-.04,{skin:"raft",sides:1,...o,mv:{k:"slide",rel:1,df:t,ds:o.ds||0,dy:o.dy||0,per:o.per||7,hold:o.hold??.5,ph:o.ph||0}});const m=this.M.length-1,y=this.y;for(const f of[.09,d-.05]){const a=this.at(f,o.s||0),P=poly(rectP(a[0],a[1],w-.1,.1,this.a));this.solid({h:.22,skin:"lip",y,rot:this.a},{p:P,x:a[0],z:a[1],w:w-.1,d:.1,bb:box(P),m,lip:1,e:.3})}for(const[f,k,dy]of[[-.08,0,0],[len+.08,1,o.dy||0]]){const a=this.at(f,0),P=poly(rectP(a[0],a[1],w,.12,this.a));this.solid({h:.3,skin:"shore",y:y+dy,rot:this.a},{p:P,x:a[0],z:a[1],w,d:.12,bb:box(P),m:-1,dock:[m,k],e:.3})}return this.gap(len,o.dy||0,w)}
  low(f,s,w,d,g=.3,o={}){return this.zone("grav",{f,s,w,d},{g,top:9,...o})}
  side(f,s,w,d,a,v,o={}){const q=this.dir(a,v);return this.zone("side",{f,s,w,d},{gx:q[0],gz:q[1],a,top:3,...o})}
  magnet(f,s,r,v,o={}){return this.zone("magnet",{f,s,r},{pull:v,sched:{per:o.per||5,on:o.on||.45,ph:o.ph||0},...o})}
  /* ---------- portals, slides, loops ---------- */
  portal(f,s,to,o={}){/* to: [f,s,direction,dy] */const a=this.at(f,s),b=this.at(to[0],to[1]),d=this.dir(to[2]||0),y=this.y+(to[3]||0);this.PT.push({x:a[0],y:this.y,z:a[1],r:o.r||.42,ox:b[0]+d[0]*.55,oy:y,oz:b[1]+d[1]*.55,ex:b[0],ez:b[1],c:d[0],s:d[1],col:o.c||0,skin:o.skin||"ring",one:o.one?1:0});if(!o.one){const e=o.back??180,q=this.dir(e);this.PT.push({x:b[0],y,z:b[1],r:o.r||.42,ox:a[0]+q[0]*.55,oy:this.y,oz:a[1]+q[1]*.55,ex:a[0],ez:a[1],c:q[0],s:q[1],col:o.c||0,skin:o.skin||"ring",back:1})}return this}
  /* a guided path. pts: [f,s,dy]. two: it can also be entered at the far end */
  slide(pts,o={}){const P=pts.map(p=>{const c=this.at(p[0],p[1]);return[c[0],this.y+(p[2]||0),c[1]]}),N=[],n=P.length;for(let i=0;i<n-1;i++){const a=P[max(0,i-1)],b=P[i],c=P[i+1],d=P[min(n-1,i+2)];for(let k=0;k<10;k++){const t=k/10,t2=t*t,t3=t2*t;N.push([0,1,2].map(q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t2+(3*b[q]-a[q]-3*c[q]+d[q])*t3)))}}N.push(P[n-1]);this.K.push({N,r:o.r||.5,two:o.two!==false,skin:o.skin||"tube",g:o.g,fr:o.fr,sp:o.sp,w:o.w||.32});return this}
  /* a full loop standing in the lane */
  looping(f,R=1.1,o={}){const p=[[f-.9,0,0],[f-.3,0,0]];for(let i=0;i<=14;i++){const a=i/14*2*PI;p.push([f+sin(a)*R,(o.side||.9)*(i/14)-(o.side||.9)/2+(o.s||0),R-cos(a)*R])}p[0][1]=p[1][1]=p[2][1];const e=p[p.length-1];p.push([f+.5,e[1],0],[f+1.1,e[1],0]);return this.slide(p,{skin:"loop",two:true,r:.45,fr:.4,...o})}
  deco(skin,f,s,o={}){const c=this.at(f,s);this.D.push({skin,x:c[0],z:c[1],y:this.y+(o.y||0),a:this.a+(o.rot||0),s:o.sc||1,...(o.c?{c:o.c}:{}),k:o.k||0});return this}
  item(f,s){const c=this.at(f,s);this.I.push([c[0],this.y,c[1]]);return this}
}

/* ---------- from the drawing to the finished hole ---------- */
export function build(id,par,draw,meta={}){const P=new Pen();draw(P);const H={id,par,...meta,...P.H,movers:P.M,portals:P.PT,zones:P.Z,deco:P.D,items:P.I,route:P.route,hops:P.J};
  H.floors=P.F.filter(f=>f.m<0);H.mfloors=P.F.filter(f=>f.m>=0);H.solids=P.S.filter(s=>s.m<0);H.msolids=P.S.filter(s=>s.m>=0);if(!H.start||!H.cup)throw new Error(id+": no start or cup");
  H.tracks=P.K.map(track);H.walls=rails(H,P.O);
  let bb=[1e9,1e9,-1e9,-1e9],lo=1e9,hi=-1e9;for(const f of P.F){bb=[min(bb[0],f.bb[0]),min(bb[1],f.bb[1]),max(bb[2],f.bb[2]),max(bb[3],f.bb[3])];for(const q of f.p){const h=f.a+f.b*q[0]+f.c*q[1];lo=min(lo,h);hi=max(hi,h)}}for(const T of H.tracks)for(const q of T.N){bb=[min(bb[0],q[0]),min(bb[1],q[2]),max(bb[2],q[0]),max(bb[3],q[2])];hi=max(hi,q[1])}
  H.bb=bb;H.lo=lo;H.hi=hi;H.kill=lo-1.6;grid(H);if(!H.items.length)H.items=spots(H);return H}
function track(K){const N=K.N,n=N.length,L=[0];for(let i=1;i<n;i++)L.push(L[i-1]+sqrt((N[i][0]-N[i-1][0])**2+(N[i][1]-N[i-1][1])**2+(N[i][2]-N[i-1][2])**2));const len=L[n-1];
  const T={N,L,len,r:K.r,skin:K.skin,g:K.g,fr:K.fr,sp:K.sp,w:K.w,at(s,o){s=s<0?0:s>len?len:s;let a=0,b=n-1;while(b-a>1){const m=(a+b)>>1;if(L[m]<=s)a=m;else b=m}const k=(s-L[a])/(L[b]-L[a]||1),p=N[a],q=N[b],l=L[b]-L[a]||1;o[0]=p[0]+(q[0]-p[0])*k;o[1]=p[1]+(q[1]-p[1])*k;o[2]=p[2]+(q[2]-p[2])*k;o[3]=(q[0]-p[0])/l;o[4]=(q[1]-p[1])/l;o[5]=(q[2]-p[2])/l}};
  const o=[0,0,0,0,0,0],E=(s,u)=>{T.at(s,o);const l=sqrt(o[3]*o[3]+o[5]*o[5])+1e-9;return{s,x:o[0],y:o[1],z:o[2],dx:o[3]/l*u,dz:o[5]/l*u}};T.ends=[E(0,1)];if(K.two)T.ends.push(E(len,-1));T.out=E(len,1);return T}
const hAt=(f,x,z)=>f.a+f.b*x+f.c*z;
/* rails: walk along every edge and look just outside of it */
function rails(H,O){const W=[],ST=.1;const F=H.floors;
  for(const f of F){const n=f.p.length;for(let i=0,j=n-1;i<n;j=i++){const a=f.p[j],b=f.p[i],len=b[2];if(len<.02)continue;const ux=(b[0]-a[0])/len,uz=(b[1]-a[1])/len,ox=uz,oz=-ux,m=max(1,Math.round(len/ST));let run=null;
      const end=k=>{if(run==null)return;const s0=run.k/m*len,s1=k/m*len,x0=a[0]+ux*s0,z0=a[1]+uz*s0,x1=a[0]+ux*s1,z1=a[1]+uz*s1,h0=hAt(f,x0,z0),h1=hAt(f,x1,z1),t=run.type==="rail"?f.rail:0;W.push({x0,z0,x1,z1,ya:h0+t,yb:h1+t,h:run.type==="rail"?t+.25:run.d,l2:(x1-x0)**2+(z1-z0)**2,nx:run.type==="rail"?-ox:ox,nz:run.type==="rail"?-oz:oz,e:.64,t:run.type,f:f.mat});run=null};
      for(let k=0;k<m;k++){const s=(k+.5)/m*len,x=a[0]+ux*s+ox*.05,z=a[1]+uz*s+oz*.05,h=hAt(f,a[0]+ux*s,a[1]+uz*s);let same=false,low=-1e9,high=false;for(const g of F){if(g===f)continue;if(x<g.bb[0]-.03||x>g.bb[2]+.03||z<g.bb[1]-.03||z>g.bb[3]+.03||!inside(g.p,x,z,.02))continue;const q=hAt(g,x,z);if(abs(q-h)<.13){same=true;break}if(q<h)low=max(low,q);else if(q-h<.9)high=true}
        let type="";if(!same){const op=f.drop||O.some(p=>inside(p,a[0]+ux*s,a[1]+uz*s));/* an open edge above another floor needs a face, so nothing rolls in under it */type=op?"face":f.rail?"rail":(low>h-2.5?"face":"void")}
        const d=type==="face"?(low>h-2.5?h-low:1.7):0;if(!type||type==="void"){end(k);continue}if(run&&run.type!==type)end(k);if(!run)run={k,type,d};run.d=max(run.d,d)}end(m)}}
  return W}
/* which floors, walls and things are near a spot */
function grid(H){const C=1.2,b=H.bb,x0=b[0]-1,z0=b[1]-1,nx=Math.ceil((b[2]-b[0]+2)/C)+1,nz=Math.ceil((b[3]-b[1]+2)/C)+1,cells=Array.from({length:nx*nz},()=>({f:[],w:[],s:[],z:[]})),put=(k,i,B,m)=>{for(let u=max(0,floor((B[0]-m-x0)/C));u<=min(nx-1,floor((B[2]+m-x0)/C));u++)for(let v=max(0,floor((B[1]-m-z0)/C));v<=min(nz-1,floor((B[3]+m-z0)/C));v++)cells[v*nx+u][k].push(i)};
  H.floors.forEach((f,i)=>put("f",i,f.bb,.02));H.walls.forEach((w,i)=>put("w",i,[min(w.x0,w.x1),min(w.z0,w.z1),max(w.x0,w.x1),max(w.z0,w.z1)],.25));H.solids.forEach((s,i)=>put("s",i,s.r?[s.x-s.r,s.z-s.r,s.x+s.r,s.z+s.r]:s.bb,.25));H.zones.forEach((z,i)=>put("z",i,z.bb,.05));
  const none=[];H.cell=(x,z)=>{const u=floor((x-x0)/C),v=floor((z-z0)/C);return u<0||v<0||u>=nx||v>=nz?null:cells[v*nx+u]};H.zoneCell=(x,z)=>{const c=H.cell(x,z);return c?c.z:none}}

/* ---------- the way to the cup ---------- */
const ST=.3;
export function nav(H){if(H.nav)return H.nav;const b=H.bb,x0=b[0]-.3,z0=b[1]-.3,nx=Math.ceil((b[2]-b[0]+.6)/ST)+1,nz=Math.ceil((b[3]-b[1]+.6)/ST)+1,N=[],at=new Map(),key=(u,v)=>v*nx+u;
  const bad=(x,z,y)=>H.zones.some(q=>q.water&&y-.0001<q.wy+.2&&y>q.y0&&(q.r?(x-q.x)**2+(z-q.z)**2<q.r*q.r:inside(q.p,x,z))&&y<q.wy),block=(x,z,y)=>H.solids.some(s=>!s.dock&&y<s.y1-.05&&y+.2>s.y0&&(s.r?(x-s.x)**2+(z-s.z)**2<(s.r+.06)**2:x>s.bb[0]-.06&&x<s.bb[2]+.06&&z>s.bb[1]-.06&&z<s.bb[3]+.06&&inside(s.p,x,z,.06)));
  const tight=(x,z,y)=>{const c=H.cell(x,z);if(!c)return false;for(const i of c.w){const w=H.walls[i];if(w.t!=="rail")continue;const dx=w.x1-w.x0,dz=w.z1-w.z0;let t=((x-w.x0)*dx+(z-w.z0)*dz)/w.l2;t=t<0?0:t>1?1:t;const h=w.ya+(w.yb-w.ya)*t;if(y>h-.05||y<h-w.h-.05)continue;if((x-w.x0-dx*t)**2+(z-w.z0-dz*t)**2<.0081)return true}return false};
  const add=(u,v,x,z,y,mv)=>{const k=key(u,v),l=at.get(k)||[];for(const i of l)if(abs(N[i].y-y)<.1)return i;l.push(N.length);at.set(k,l);N.push({x,y,z,u,v,mv,d:1e9,e:null,sl:0});return N.length-1};
  for(const f of H.floors)for(let u=max(0,floor((f.bb[0]-x0)/ST));u<=min(nx-1,Math.ceil((f.bb[2]-x0)/ST));u++)for(let v=max(0,floor((f.bb[1]-z0)/ST));v<=min(nz-1,Math.ceil((f.bb[3]-z0)/ST));v++){const x=x0+u*ST,z=z0+v*ST;if(!inside(f.p,x,z,.001))continue;const y=hAt(f,x,z);if(block(x,z,y)||bad(x,z,y)||tight(x,z,y))continue;const i=add(u,v,x,z,y,0);N[i].sl=max(N[i].sl,abs(f.b)+abs(f.c))}
  /* where a moving floor passes, there is a way, but a longer one */
  const o={};for(const f of H.mfloors){const mv=H.movers[f.m],per=mv.per||4;for(let k=0;k<20;k++){pose(mv,k/20*per,o);for(let gx=f.bb[0]+.05;gx<=f.bb[2];gx+=ST*.9)for(let gz=f.bb[1]+.05;gz<=f.bb[3];gz+=ST*.9){if(!inside(f.p,gx,gz,.02))continue;const dx=gx-mv.cx,dz=gz-mv.cz,x=mv.cx+o.c*dx-o.s*dz+o.x,z=mv.cz+o.s*dx+o.c*dz+o.z,y=hAt(f,gx,gz)+o.y,u=Math.round((x-x0)/ST),v=Math.round((z-z0)/ST);if(u<0||v<0||u>=nx||v>=nz)continue;add(u,v,x0+u*ST,z0+v*ST,y,1)}}}
  const cut=(a,c)=>{/* does a rail or a wall stand between two neighbours? */const y=max(a.y,c.y);const ce=H.cell((a.x+c.x)/2,(a.z+c.z)/2);if(!ce)return false;for(const i of ce.w){const w=H.walls[i],t=(w.ya+w.yb)/2;if(y>t-.06||y<t-w.h-.15)continue;if(cross(a.x,a.z,c.x,c.z,w.x0,w.z0,w.x1,w.z1))return true}return false};
  const E=N.map(()=>[]);const find=(x,z,y,tol=.5)=>{const u=Math.round((x-x0)/ST),v=Math.round((z-z0)/ST);let best=-1,bd=1e9;for(let a=-2;a<=2;a++)for(let c=-2;c<=2;c++)for(const i of at.get(key(u+a,v+c))||[]){const n=N[i],d=(n.x-x)**2+(n.z-z)**2+(abs(n.y-y)>tol?99:(n.y-y)**2);if(d<bd){bd=d;best=i}}return bd<50?best:-1};
  const roof=(x,z,a,b)=>{const c=H.cell(x,z);if(c)for(const i of c.f){const f=H.floors[i];if(inside(f.p,x,z)){const h=hAt(f,x,z);if(h>a&&h<=b)return true}}return false};H.roof=roof;
  /* E[to] lists where one can come from, because we search backwards from the cup */
  N.forEach((n,i)=>{for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++){if(!a&&!c)continue;const u=n.u+a,v=n.v+c;if(u<0||v<0||u>=nx||v>=nz)continue;for(const j of at.get(key(u,v))||[]){const q=N[j],dy=q.y-n.y,mv=n.mv||q.mv;if(dy>(mv?.35:.24)||dy<-3)continue;/* one can only fall onto the first floor below */if(dy<-.24&&roof(q.x,q.z,q.y+.1,n.y+.24))continue;if(!mv&&cut(n,q))continue;E[j].push([i,(a&&c?1.414:1)*ST*(mv?1.7:1)+max(0,dy)*2])}}});
  for(const p of H.portals){const a=find(p.x,p.z,p.y),c=find(p.ox,p.oz,p.oy);if(a>=0&&c>=0)E[c].push([a,.6])}
  for(const T of H.tracks)for(const e of T.ends){const a=find(e.x,e.z,e.y),f=e.s>0?0:1,c=f?find(T.out.x+T.out.dx*.3,T.out.z+T.out.dz*.3,T.out.y):find(T.ends[0].x-T.ends[0].dx*.3,T.ends[0].z-T.ends[0].dz*.3,T.ends[0].y);if(a>=0&&c>=0)E[c].push([a,1.5+T.len*.25])}
  for(const z of H.zones)if(z.to){const a=find(z.x??0,z.z??0,z.y),c=find(z.to[0],z.to[1],z.to[2]);if(a>=0&&c>=0)E[c].push([a,1.5])}
  for(const j of H.hops||[]){const a=find(j[0],j[2],j[1]),c=find(j[3],j[5],j[4]);if(a>=0&&c>=0)E[c].push([a,j[6]])}
  /* Dijkstra */const c0=find(H.cup[0],H.cup[2],H.cup[1]),Q=[];const push=(d,i)=>{Q.push([d,i]);let k=Q.length-1;while(k>0){const p=(k-1)>>1;if(Q[p][0]<=Q[k][0])break;[Q[p],Q[k]]=[Q[k],Q[p]];k=p}},pop=()=>{const r=Q[0],l=Q.pop();if(Q.length){Q[0]=l;let k=0;for(;;){let m=k;for(const c of[2*k+1,2*k+2])if(c<Q.length&&Q[c][0]<Q[m][0])m=c;if(m===k)break;[Q[m],Q[k]]=[Q[k],Q[m]];k=m}}return r};
  if(c0>=0){N[c0].d=0;push(0,c0)}while(Q.length){const[d,i]=pop();if(d>N[i].d)continue;for(const[j,w]of E[i])if(d+w<N[j].d){N[j].d=d+w;N[j].e=i;push(d+w,j)}}
  const G={N,find,/* distance to go from a spot. 99 and more: no way */dist(x,z,y){const i=find(x,z,y,.6);if(i<0)return 99;const n=N[i];return n.d>1e8?99:n.d+sqrt((n.x-x)**2+(n.z-z)**2)},
    /* the spot some way further on, following the way */ahead(x,z,y,far){let i=find(x,z,y,.6);if(i<0)return null;let d=0;while(N[i].e!=null&&d<far){const j=N[i].e;d+=sqrt((N[j].x-N[i].x)**2+(N[j].z-N[i].z)**2);i=j}return N[i]}};
  /* standing on something that moves: the best place it will bring me to */
  G.ride=(m,l,t=0,span=0)=>{const mv=H.movers[m],per=mv.per||4;let b=[1e9,0];for(let k=0;k<24;k++){const dt=k/24*(span||per);pose(mv,t+dt,o);const dx=l[0]-mv.cx,dz=l[2]-mv.cz,d=G.dist(mv.cx+o.c*dx-o.s*dz+o.x,mv.cz+o.s*dx+o.c*dz+o.z,l[1]-.11+o.y);if(d<b[0]-.15)b=[d,dt]}return b};
  H.nav=G;return G}
const cross=(ax,ay,bx,by,cx,cy,dx,dy)=>{const s=(px,py,qx,qy,rx,ry)=>(qx-px)*(ry-py)-(qy-py)*(rx-px);const a=s(ax,ay,bx,by,cx,cy),b=s(ax,ay,bx,by,dx,dy),c=s(cx,cy,dx,dy,ax,ay),d=s(cx,cy,dx,dy,bx,by);return a*b<=0&&c*d<=0&&!(a===0&&b===0)};
/* power-up boxes: two or three spots a little beside the straight way */
function spots(H){const G=nav(H),D=G.dist(H.start[0],H.start[2],H.start[1]),o=[];if(D>=99)return o;for(const k of[.3,.55,.78]){const q=G.ahead(H.start[0],H.start[2],H.start[1],D*k);if(!q||q.mv)continue;let best=null;for(const n of G.N){if(n.mv||n.d>1e8||n.sl>.02||abs(n.y-q.y)>.3)continue;const d=sqrt((n.x-q.x)**2+(n.z-q.z)**2),e=sqrt((n.x-H.start[0])**2+(n.z-H.start[2])**2);if(d>1.3||e<1.6||n.d<1.2)continue;let c=0;for(const m of G.N)if(abs(m.x-n.x)<.35&&abs(m.z-n.z)<.35&&abs(m.y-n.y)<.05)c++;if(c<5)continue;const s=-abs(d-.7);if(!best||s>best.s)best={s,n}}if(best&&!o.some(p=>(p[0]-best.n.x)**2+(p[2]-best.n.z)**2<1.4))o.push([best.n.x,best.n.y,best.n.z])}return o}
/* good places for the Teleport item: level, still, further on, not next to the cup */
export function safeSpots(H,from,far){const G=nav(H);return G.N.filter(n=>!n.mv&&n.sl<.02&&n.d<from&&n.d>max(1.6,from-far)&&H.zones.every(z=>z.r?(n.x-z.x)**2+(n.z-z.z)**2>(z.r+.3)**2:!inside(z.p,n.x,n.z,.3)))}
export const shapes={rectP,discP,poly,inside,hAt};
