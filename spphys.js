/* JUDOS SPORTS · physics. Fixed steps, the same numbers on every machine. No screen, no network. Metres, seconds, kilograms. y is up, the players look towards -z */
export const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k;
export function rng(s){s=(s>>>0)||1;const f=()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};f.g=()=>(f()+f()+f()+f()-2)*1.73;return f}

/* ================= a ball in the air: gravity, air, spin, wind ================= */
/* e: {g, k air, m spin lift, w:[x,y,z] wind} */
export function fly(b,e,dt){const p=b.p,v=b.v,s=b.s,wx=e.w?e.w[0]:0,wz=e.w?e.w[2]:0,x=v[0]-wx,y=v[1],z=v[2]-wz,l=Math.hypot(x,y,z),k=(e.k||0)*l,m=e.m||0;
  const ax=-k*x+m*(s[1]*z-s[2]*y),ay=-(e.g??9.81)-k*y+m*(s[2]*x-s[0]*z),az=-k*z+m*(s[0]*y-s[1]*x);v[0]+=ax*dt;v[1]+=ay*dt;v[2]+=az*dt;p[0]+=v[0]*dt;p[1]+=v[1]*dt;p[2]+=v[2]*dt}
/* the start speed that brings the ball to "to" after T seconds, with the same air and spin as the game itself */
export function shoot(from,to,T,s,e,dt=1/120){const v=[(to[0]-from[0])/T,(to[1]-from[1])/T+(e.g??9.81)*T/2,(to[2]-from[2])/T],n=Math.max(1,Math.round(T/dt)),h=T/n;for(let i=0;i<9;i++){const b={p:from.slice(),v:v.slice(),s};for(let k=0;k<n;k++)fly(b,e,h);let d=0;for(let a=0;a<3;a++){const q=to[a]-b.p[a];d+=Math.abs(q);v[a]+=q/T*(a===1?1:1.05)}if(d<.004)break}return v}

/* ================= ten pins ================= */
/* A pin is a stack of balls with a round foot. Every pin is its own rigid body: it slides, tips, spins and hits the others */
export const PIN={h:.381,m:1.55,c:.147,foot:.029,balls:[[.043,.040],[.085,.054],[.118,.0605],[.155,.056],[.20,.040],[.245,.026],[.29,.0275],[.342,.0325]]};
export const LANE={len:18.29,w:1.054,deck:.40,side:.78,back:19.35,ball:.1085,bm:6.6};
const IA=.0019,IT=.0136;
export const RACK=(()=>{const o=[],d=.3048,z=-LANE.len,y=d*Math.sqrt(3)/2;for(let r=0;r<4;r++)for(let i=0;i<=r;i++)o.push([(i-r/2)*d,z-r*y]);return o})();
export class Pins{
  constructor(){this.rack()}
  rack(up){this.pin=RACK.map(([x,z],i)=>({i,p:[x,PIN.c,z],q:[0,0,0,1],v:[0,0,0],w:[0,0,0],on:!up||up[i],aw:false,t:0,hit:0}));this.ball=null;this.t=0;this.ev=[]}
  /* the ball: v along the lane, c the curve it gets once it has left the oil */
  throw(x,vx,vz,c){this.ball={p:[x,LANE.ball,0],v:[vx,0,-Math.abs(vz)],c,rot:0,gut:0,on:true,hook:0};this.t=0;for(const p of this.pin)p.hit=0}
  step(dt){this.t+=dt;const b=this.ball;if(b&&b.on)this.roll(b,dt);if(b&&b.on&&b.p[2]<-LANE.len+.6||this.pin.some(p=>p.on&&p.aw)){const n=4;for(let i=0;i<n;i++)this.sub(dt/n)}else if(b&&b.on){for(let a=0;a<3;a++)b.p[a]+=b.v[a]*dt}
    if(b&&b.on&&b.p[2]<-LANE.back-.9){b.on=false;this.ev.push("pit")}}
  roll(b,dt){const z=-b.p[2],edge=LANE.w/2,back=clamp((z-10.2)/4.5,0,1);if(!b.gut&&z<LANE.len-.35){/* oil in front: almost no grip. Dry boards behind: the spin takes hold */const g=.12+.88*back;b.v[0]+=b.c*g*dt;b.v[2]+=.09*dt;if(Math.abs(b.p[0])>edge+.005){b.gut=Math.sign(b.p[0]);this.ev.push("gutter")}}
    if(b.gut){const c=b.gut*(edge+.125);b.p[0]+=(c-b.p[0])*Math.min(1,dt*9);b.v[0]*=1-Math.min(1,dt*12);b.p[1]+=(LANE.ball-.085-b.p[1])*Math.min(1,dt*14)}b.rot+=Math.hypot(b.v[0],b.v[2])*dt/LANE.ball}
  sub(dt){const b=this.ball,P=this.pin.filter(p=>p.on),C=[];
    for(const p of P)if(p.aw){p.v[1]-=9.81*dt;const f=1-dt*.25;for(let a=0;a<3;a++){p.v[a]*=f;p.w[a]*=f}}
    for(const p of P)p.pts=PIN.balls.map(([y,r])=>{const o=rot(p.q,[0,y-PIN.c,0]);return[o,r]});
    if(b&&b.on&&!b.gut)for(const p of P){const dx=p.p[0]-b.p[0],dz=p.p[2]-b.p[2];if(dx*dx+dz*dz>.2)continue;let best=null;for(const[o,r]of p.pts){const n=[p.p[0]+o[0]-b.p[0],p.p[1]+o[1]-b.p[1],p.p[2]+o[2]-b.p[2]],l=Math.hypot(...n),d=l-r-LANE.ball;if(d<0&&(!best||d<best.d))best={d,n:n.map(x=>x/l),o:o.map((x,a)=>x-n[a]/l*r)}}
      if(best){this.wake(p,1);C.push({a:null,b:p,n:best.n,ob:best.o,d:best.d,e:.52,mu:.12})}}
    for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const a=P[i],c=P[j];if(!a.aw&&!c.aw)continue;const dx=c.p[0]-a.p[0],dy=c.p[1]-a.p[1],dz=c.p[2]-a.p[2];if(dx*dx+dy*dy+dz*dz>.2)continue;let best=null;for(const[o,r]of a.pts)for(const[u,s]of c.pts){const n=[c.p[0]+u[0]-a.p[0]-o[0],c.p[1]+u[1]-a.p[1]-o[1],c.p[2]+u[2]-a.p[2]-o[2]],q=n[0]*n[0]+n[1]*n[1]+n[2]*n[2],R=r+s;if(q<R*R){const l=Math.sqrt(q)||1e-5,d=l-R;if(!best||d<best.d)best={d,n:n.map(x=>x/l),oa:o.map((x,k)=>x+n[k]/l*r),ob:u.map((x,k)=>x-n[k]/l*s)}}}
      if(best){this.wake(a);this.wake(c);C.push({a,b:c,n:best.n,oa:best.oa,ob:best.ob,d:best.d,e:.6,mu:.18})}}
    for(const p of P)if(p.aw){const floor=p.p[2]>-LANE.back&&Math.abs(p.p[0])<LANE.side;if(floor){for(let k=0;k<8;k++){const a=k*Math.PI/4,o=rot(p.q,[Math.cos(a)*PIN.foot,-PIN.c,Math.sin(a)*PIN.foot]),y=p.p[1]+o[1];if(y<.0015)C.push({a:p,n:[0,-1,0],oa:o,d:y,e:.12,mu:.32})}
        for(const[o,r]of p.pts){const y=p.p[1]+o[1]-r;if(y<.0015)C.push({a:p,n:[0,-1,0],oa:[o[0],o[1]-r,o[2]],d:y,e:.28,mu:.3})}}
      /* the walls beside the deck throw pins back in */
      if(p.p[1]>-.3)for(const[o,r]of p.pts)for(const s of[-1,1]){const x=LANE.side-(p.p[0]+o[0])*s-r;if(x<0)C.push({a:p,n:[s,0,0],oa:[o[0]+s*r,o[1],o[2]],d:x,e:.5,mu:.2})}}
    for(let it=0;it<7;it++)for(const c of C)this.push(c,it,dt);
    for(const c of C){const k=Math.min(0,c.d+.0012)*-.3;if(k>0){if(c.b&&c.a){for(let a=0;a<3;a++){c.a.p[a]-=c.n[a]*k*.5;c.b.p[a]+=c.n[a]*k*.5}}else if(c.b)for(let a=0;a<3;a++)c.b.p[a]+=c.n[a]*k;else for(let a=0;a<3;a++)c.a.p[a]-=c.n[a]*k}}
    if(b&&b.on)for(let a=0;a<3;a++)b.p[a]+=b.v[a]*dt;
    for(const p of P)if(p.aw){for(let a=0;a<3;a++)p.p[a]+=p.v[a]*dt;const w=p.w,q=p.q,h=dt/2,d=[w[0]*q[3]+w[1]*q[2]-w[2]*q[1],w[1]*q[3]+w[2]*q[0]-w[0]*q[2],w[2]*q[3]+w[0]*q[1]-w[1]*q[0],-w[0]*q[0]-w[1]*q[1]-w[2]*q[2]];let l=0;for(let a=0;a<4;a++){q[a]+=d[a]*h;l+=q[a]*q[a]}l=1/Math.sqrt(l);for(let a=0;a<4;a++)q[a]*=l;
      const e=Math.hypot(...p.v)+Math.hypot(...w)*.08;p.t=e<.05?p.t+dt:0;if(p.t>.3){p.aw=false;p.v=[0,0,0];p.w=[0,0,0]}if(p.p[1]<-.6||p.p[2]<-LANE.back-1.2){p.on=false;p.aw=false}}}
  wake(p,ball){if(!p.aw){p.aw=true;p.t=0}if(!p.hit){p.hit=1;this.ev.push(ball?"hit":"clack")}}
  push(c,it,dt){const{a,b,n}=c,va=a?at(a,c.oa):c.b&&this.ball?this.ball.v:[0,0,0],vb=b?at(b,c.ob):[0,0,0],r=[vb[0]-va[0],vb[1]-va[1],vb[2]-va[2]],vn=r[0]*n[0]+r[1]*n[1]+r[2]*n[2];if(it===0)c.vn=vn;const ball=!a,ia=a?mass(a,c.oa,n):b?1/LANE.bm:0,ib=b?mass(b,c.ob,n):0,want=c.vn<-.25?-c.e*c.vn:0;let j=(want-vn)/(ia+ib);const o=c.j||0;c.j=Math.max(0,o+j);j=c.j-o;if(j)hit(this,c,n,j,ball);
    /* friction */const t=[r[0]-vn*n[0],r[1]-vn*n[1],r[2]-vn*n[2]],l=Math.hypot(...t);if(l>1e-4&&c.j){const u=t.map(x=>-x/l),ma=a?mass(a,c.oa,u):b?1/LANE.bm:0,mb=b?mass(b,c.ob,u):0;const f=Math.min(l/(ma+mb),c.mu*c.j/3);hit(this,c,u,f,ball)}}
  get still(){return(!this.ball||!this.ball.on)&&!this.pin.some(p=>p.on&&p.aw)}
  /* a pin counts as standing if it is on the deck and upright */
  standing(){return this.pin.map(p=>p.on&&rot(p.q,[0,1,0])[1]>.94&&p.p[1]>.12)}
}
function hit(S,c,n,j,ball){if(c.b){for(let a=0;a<3;a++)c.b.v[a]+=n[a]*j/PIN.m;spin(c.b,c.ob,n,j)}if(c.a){for(let a=0;a<3;a++)c.a.v[a]-=n[a]*j/PIN.m;spin(c.a,c.oa,n,-j)}else if(ball&&c.b&&S.ball){for(const a of[0,2])S.ball.v[a]-=n[a]*j/LANE.bm}}
const X=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export function rot(q,v){const x=2*(q[1]*v[2]-q[2]*v[1]),y=2*(q[2]*v[0]-q[0]*v[2]),z=2*(q[0]*v[1]-q[1]*v[0]);return[v[0]+q[3]*x+q[1]*z-q[2]*y,v[1]+q[3]*y+q[2]*x-q[0]*z,v[2]+q[3]*z+q[0]*y-q[1]*x]}
const at=(p,o)=>{const c=X(p.w,o);return[p.v[0]+c[0],p.v[1]+c[1],p.v[2]+c[2]]};
/* turning is easy around the long axis and hard across it */
const inv=(p,t)=>{const u=rot(p.q,[0,1,0]),k=t[0]*u[0]+t[1]*u[1]+t[2]*u[2];return t.map((x,a)=>(x-u[a]*k)/IT+u[a]*k/IA)};
const mass=(p,o,n)=>{const t=X(o,n),i=X(inv(p,t),o);return 1/PIN.m+i[0]*n[0]+i[1]*n[1]+i[2]*n[2]},spin=(p,o,n,j)=>{const d=inv(p,X(o,[n[0]*j,n[1]*j,n[2]*j]));for(let a=0;a<3;a++)p.w[a]+=d[a]};

/* ================= golf ================= */
/* A hole is a small landscape: rolling ground, a fairway along a path, a green, bunkers, and the sea behind a cliff */
const N2=(x,z)=>Math.sin(x*.031+1.3)*Math.cos(z*.027-.4)*1+Math.sin(x*.071-z*.043+2.1)*.45+Math.cos(z*.083+x*.019)*.35,ss=(a,b,x)=>{const k=clamp((x-a)/(b-a),0,1);return k*k*(3-2*k)};
export const HOLES=[
  {name:"The Olive Grove",par:3,pin:[4,-128],path:[[0,0,7],[2,-95,8],[4,-128,13]],amp:1.5,green:{r:11,sx:.007,sz:.012},sand:[[-12,-116,5.5],[19,-132,5]],coast:null,rise:2.5},
  {name:"Cliff Walk",par:4,pin:[46,-262],path:[[0,0,8],[-4,-90,15],[4,-165,17],[30,-225,14],[46,-262,14]],amp:2.6,green:{r:12,sx:-.013,sz:.008},sand:[[18,-178,7],[33,-268,6],[58,-250,5]],coast:z=>lerp(30,66,ss(-150,-262,z))+Math.sin(z*.06)*3,rise:4},
  {name:"The Headland",par:4,pin:[-8,-236],path:[[0,0,8],[-30,-80,14],[-44,-150,15],[-30,-205,13],[-8,-236,14]],amp:2,green:{r:12.5,sx:.012,sz:-.01},sand:[[-26,-238,6],[4,-222,5],[-52,-120,6]],coast:z=>{const c=ss(-40,-75,z)*(1-ss(-196,-216,z));return lerp(44,-14,c)+Math.sin(z*.07)*2.5},rise:5}];
export class Course{
  constructor(h){this.h=h}
  /* nearest place on the fairway path: [how far across, half width there, share of the way] */
  along(x,z){const P=this.h.path;let b=[1e9,8,0];for(let i=1;i<P.length;i++){const[a,c,w]=P[i-1],[d,e,u]=P[i],X=d-a,Z=e-c,l=X*X+Z*Z,k=clamp(((x-a)*X+(z-c)*Z)/l,0,1),q=Math.hypot(x-a-X*k,z-c-Z*k);if(q<b[0])b=[q,lerp(w,u,k),(i-1+k)/(P.length-1)]}return b}
  sea(x,z){const c=this.h.coast;return c?x-c(z):-99}
  land(x,z){const h=this.h,G=h.green,dx=x-h.pin[0],dz=z-h.pin[1],dg=Math.hypot(dx,dz),up=h.rise*ss(0,1,clamp(-z/Math.abs(h.pin[1]),0,1.15)/1.0);let y=N2(x,z)*h.amp*ss(10,45,Math.hypot(x,z))+up;const[d,w]=this.along(x,z);y+=ss(w,w+26,d)*2.4;/* green: a gentle, readable slope */
    const flat=N2(...h.pin)*h.amp+h.rise+dx*G.sx+dz*G.sz+.35;y=lerp(flat,y,ss(G.r+1,G.r+14,dg));for(const[bx,bz,r]of h.sand){const b=Math.hypot(x-bx,z-bz);const k=ss(G.r-.5,G.r+3,dg);if(b<r)y-=.55*(1-ss(r*.55,r,b))*k;else y+=.28*(1-ss(r,r+1.6,b))*k}return y}
  y(x,z){const s=this.sea(x,z),l=this.land(x,z);return s<=-1.5?l:s>=5?-17:lerp(l,-17,ss(-1.5,5,s))}
  slope(x,z){const e=.25;return[(this.y(x+e,z)-this.y(x-e,z))/(2*e),(this.y(x,z+e)-this.y(x,z-e))/(2*e)]}
  surf(x,z){const h=this.h;if(this.sea(x,z)>1)return"sea";if(Math.hypot(x-h.pin[0],z-h.pin[1])<h.green.r)return"green";for(const[bx,bz,r]of h.sand)if(Math.hypot(x-bx,z-bz)<r*.92)return"sand";if(Math.hypot(x,z)<3)return"tee";const[d,w,k]=this.along(x,z);if(d>w+34||z>26||z<h.pin[1]-44)return"out";return d<w?"fair":"rough"}
}
/* friction while rolling, bounce, how much speed survives a bounce, what the lie does to a shot */
export const SURF={tee:{f:1.5,b:.34,k:.72,lie:1},fair:{f:1.45,b:.33,k:.7,lie:1},rough:{f:4.2,b:.2,k:.45,lie:.84},green:{f:.62,b:.27,k:.6,lie:1},sand:{f:11,b:.04,k:.2,lie:.62},sea:{f:9,b:0,k:0,lie:1},out:{f:4,b:.2,k:.5,lie:1}};
export const CLUBS=[["Driver",62,13,.95],["3 Wood",57,16.5,1.05],["5 Iron",48.5,22.5,1.25],["7 Iron",44,29,1.45],["9 Iron",39.5,37,1.6],["Pitching wedge",34.5,45,1.7],["Sand wedge",26.5,55,1.75],["Putter",0,0,0]];
export const GENV={g:9.81,k:.0042,m:.00062},CUP=.13;
/* pw 0..1 is a share of the distance, so half the power goes about half as far */
export function strike(ball,club,pw,yaw,curve,lie){const[,v,loft,sp]=CLUBS[club],u=v*Math.sqrt(clamp(pw,.03,1.08))*lie,a=(loft+(lie<.7?6:0))*Math.PI/180,s=230*sp*Math.sqrt(clamp(pw,.1,1.08));const f=[Math.sin(yaw),-Math.cos(yaw)];ball.v=[f[0]*u*Math.cos(a),u*Math.sin(a),f[1]*u*Math.cos(a)];/* backspin lifts, side spin bends */const r=[-f[1],f[0]];ball.s=[r[0]*s,-curve*s*.42,r[1]*s];ball.air=true;ball.roll=false}
export function putt(ball,dist,yaw){const v=Math.sqrt(2*SURF.green.f*Math.max(.05,dist)*1.02);ball.v=[Math.sin(yaw)*v,0,-Math.cos(yaw)*v];ball.s=[0,0,0];ball.air=false;ball.roll=true}
/* one small step. Returns "" or what happened: land, roll, stop, cup, lip, sea, out */
export function golfStep(b,C,wind,dt){const H=C.h,p=b.p;let ev="";if(b.air){fly(b,{...GENV,w:wind},dt);b.s=b.s.map(x=>x*(1-.12*dt));const y=C.y(p[0],p[2]);if(p[1]<=y+.022){const S=C.surf(p[0],p[2]),m=SURF[S];if(S==="sea")return p[1]<-9.5?"sea":"";p[1]=y+.022;const[sx,sz]=C.slope(p[0],p[2]),l=Math.hypot(sx,1,sz),n=[-sx/l,1/l,-sz/l],vn=b.v[0]*n[0]+b.v[1]*n[1]+b.v[2]*n[2];if(vn<0){const t=b.v.map((x,i)=>x-vn*n[i]),bounce=-vn*m.b*(b.hits?1:1);/* backspin bites on the green */const bite=S==="green"||S==="fair"?clamp(Math.hypot(...b.s)*.0009,0,.42):0;b.v=t.map((x,i)=>x*(m.k-bite*(b.hits?.4:1))+n[i]*bounce);b.s=b.s.map(x=>x*.35);b.hits=(b.hits||0)+1;ev="land";if(bounce<.55){b.air=false;b.roll=true}}}
      if(p[1]<-9.5)return"sea"}
  else if(b.roll){const[sx,sz]=C.slope(p[0],p[2]),S=C.surf(p[0],p[2]),m=SURF[S];if(S==="sea"){b.air=true;return""}let v=Math.hypot(b.v[0],b.v[2]);b.v[0]-=9.81*sx*.72*dt;b.v[2]-=9.81*sz*.72*dt;const f=m.f*dt,u=Math.hypot(b.v[0],b.v[2]);if(u<=f||u<.035&&Math.hypot(sx,sz)*7<m.f){b.v=[0,0,0];b.roll=false;return"stop"}b.v[0]-=b.v[0]/u*f;b.v[2]-=b.v[2]/u*f;
    /* the cup: a swept test, so a fast ball cannot jump over the measuring */
    const ox=p[0],oz=p[2];p[0]+=b.v[0]*dt;p[2]+=b.v[2]*dt;const dx=p[0]-ox,dz=p[2]-oz,L=dx*dx+dz*dz||1e-9,k=clamp(((H.pin[0]-ox)*dx+(H.pin[1]-oz)*dz)/L,0,1),d=Math.hypot(ox+dx*k-H.pin[0],oz+dz*k-H.pin[1]);v=Math.hypot(b.v[0],b.v[2]);if(d<CUP){if(v<2.1-d*6){p[0]=H.pin[0];p[2]=H.pin[1];b.v=[0,0,0];b.roll=false;return"cup"}if(!b.lip){b.lip=1;b.v[0]*=.8;b.v[2]*=.8;ev="lip"}}
    const y=C.y(p[0],p[2])+.022,drop=p[1]-y;if(drop>.12&&v>2){b.air=true;b.v[1]=0}else{p[1]=y}}
  if(C.surf(p[0],p[2])==="out"&&!b.air)return"out";return ev}
/* how far each club really goes on flat ground, worked out once with the same physics */
let REACH=null;export function reach(){if(REACH)return REACH;const flat={h:{pin:[1e4,1e4]},y:()=>0,slope:()=>[0,0],surf:()=>"fair"};return REACH=CLUBS.map((c,i)=>{if(!c[1])return 0;const b={p:[0,.022,0],v:[0,0,0],s:[0,0,0]};strike(b,i,1,0,0,1);for(let k=0;k<6000;k++)if(golfStep(b,flat,[0,0,0],1/120)==="stop")break;return-b.p[2]})}

/* ================= basketball ================= */
export const HOOP={y:3.05,r:.2286,ball:.12,rim:.009,bz:-.38,bw:.915,bh:[2.9,3.97]};
/* hoop centre at x=0, z=0. The board stands behind it. Returns what was touched. The score is one single crossing from above, inside the ring */
export function hoopStep(b,dt){const p=b.p,oy=p[1],ox=p[0],oz=p[2],H=HOOP;let ev="";fly(b,{g:9.81,k:.004,m:.0006},dt);
  const r=Math.hypot(p[0],p[2])||1e-6,cx=p[0]/r*H.r,cz=p[2]/r*H.r,dx=p[0]-cx,dy=p[1]-H.y,dz=p[2]-cz,d=Math.hypot(dx,dy,dz);if(d<H.ball+H.rim){const n=[dx/d,dy/d,dz/d],vn=b.v[0]*n[0]+b.v[1]*n[1]+b.v[2]*n[2];const k=H.ball+H.rim-d;for(let a=0;a<3;a++)p[a]+=n[a]*k;if(vn<0){for(let a=0;a<3;a++)b.v[a]=b.v[a]-1.58*vn*n[a];b.v=b.v.map(x=>x*.93);if(vn<-.6)ev="rim";b.rim=(b.rim||0)+1}}
  if(Math.abs(p[0])<H.bw+.06&&p[1]>H.bh[0]-.08&&p[1]<H.bh[1]+.08&&p[2]<H.bz+H.ball&&p[2]>H.bz-.12&&b.v[2]<0){p[2]=H.bz+H.ball;b.v[2]*=-.66;b.v[0]*=.94;ev="board"}
  if(!b.in&&oy>H.y&&p[1]<=H.y&&b.v[1]<0){const k=(oy-H.y)/(oy-p[1]),x=ox+(p[0]-ox)*k,z=oz+(p[2]-oz)*k;if(Math.hypot(x,z)<H.r){b.in=true;b.net=.35;ev=b.rim?"in":"swish"}}
  if(b.net>0){b.net-=dt;b.v[0]*=1-6*dt;b.v[2]*=1-6*dt;b.v[1]=Math.max(b.v[1],-3.2)}
  if(p[1]<H.ball){p[1]=H.ball;if(b.v[1]<0){if(b.v[1]<-1)ev=ev||"floor";b.v[1]*=-.72;b.v[0]*=.86;b.v[2]*=.86;b.floor=(b.floor||0)+1}}return ev}
