/* Ya Ard Nsha2e · movement and physics. No drawing and no network in here, so every map and every bot uses exactly the same rules.
   A world is a list of solid pieces. Each piece is a box (can lean) or an upright drum, and may move by itself:
     mv:{x,y,z,per,ph}  glides back and forth     spin:{w,ph}  turns round (w = radians a second)
     fn:(g,o)=>{…}      anything else: writes o.s o.y o.f (right, up, forward), o.yaw o.pitch o.roll, o.off (gone for now), o.r, from g = seconds since the round began
   Kinds: box, drum (upright), log (a lying drum along its own x), ball, poly (a flat slab with corners pts)
   Moving pieces depend only on the clock, so every phone sees them in the same place. sv(c,x,y,z,g) is the speed of a belt or a turning log.
   Flags: slip (slide), bounce (upward speed), hit (knocks people over), climb (its top edge can be grabbed) */
export const CFG={run:7,air:.6,accel:46,brake:52,g:20,jump:7.5,coyote:.1,buffer:.12,diveV:8.2,diveUp:3.1,diveCd:.8,grabR:1.5,grabMax:1,grabCd:.7,grabSafe:1.2,rad:.38,tall:1.62,tumMin:.6,tumMax:1.2,safe:.9,climbT:.5,maxV:26,slideV:15};
const {sin,cos,abs,min,max,hypot,PI}=Math,clamp=(v,a,b)=>v<a?a:v>b?b:v;
const angle=a=>{a=(a+PI)%(2*PI);if(a<0)a+=2*PI;return a-PI};
const O={};
export function pose(c,t){if(c.fn){const o=O;o.s=o.f=o.y=o.yaw=o.pitch=o.roll=0;o.off=false;o.r=0;c.fn(t,o,c);const a=c.fa||0,ca=cos(a),sa=sin(a);return [c.x0+o.s*ca-o.f*sa,c.y0+o.y,c.z0-o.s*sa-o.f*ca,c.yaw0+o.yaw,c.pitch0+o.pitch,c.roll0+o.roll,o.off,o.r]}
  let x=c.x0,y=c.y0,z=c.z0,w=c.yaw0;const m=c.mv,s=c.spin;
  const q=c.roll;if(q){let k=(t/q.per+(q.ph||0))%1;if(k<0)k+=1;z=q.z0+(q.z1-q.z0)*k;y=q.y0+(q.y1-q.y0)*k;if(k>.94)y-=(k-.94)*60;if(k<.05)y-=(.05-k)*70;return [q.x,y,z,0]}
  if(m){const k=sin((t/m.per+(m.ph||0))*2*PI);x+=(m.x||0)*k;y+=(m.y||0)*k;z+=(m.z||0)*k}
  if(s)w+=angle(s.w*t%(2*PI))+(s.ph||0);return [x,y,z,w]}
function turn(c){const a=cos(c.yaw),b=sin(c.yaw),p=cos(c.pitch),q=sin(c.pitch);
  /* columns: right, up, back of the piece in the world (yaw after pitch, same order as three.js "YXZ") */
  const R=[a,0,-b, b*q,p,a*q, b*p,-q,a*p],w=c.tilt;if(w){const u=cos(w),v=sin(w);c.R=[R[0]*u+R[3]*v,R[1]*u+R[4]*v,R[2]*u+R[5]*v,R[3]*u-R[0]*v,R[4]*u-R[1]*v,R[5]*u-R[2]*v,R[6],R[7],R[8]]}else c.R=R}
export function makeWorld(list,base=0){const cs=list.map((d,i)=>{const c={...d,i,x0:d.x||0,y0:d.y||0,z0:d.z||0,yaw0:d.yaw||0,pitch:d.pitch||0,pitch0:d.pitch||0,roll0:d.lean||0,tilt:d.lean||0,kind:d.kind||"box"};
    if(c.kind==="ball")c.rr=c.r;else if(c.kind==="drum"||c.kind==="log")c.rr=hypot(c.r,c.hy);else if(c.kind==="poly"){c.rr=hypot(max(...c.pts.map(p=>hypot(p[0],p[1]))),c.hy);c.ed=c.pts.map((p,k)=>{const q=c.pts[(k+1)%c.pts.length],l=hypot(q[0]-p[0],q[1]-p[1]);return [p[0],p[1],(q[0]-p[0])/l,(q[1]-p[1])/l,l]})}else c.rr=hypot(c.hx,c.hy,c.hz);
    c.vx=c.vz=0;c.live=!!(c.mv||c.spin||c.roll||c.fn||c.dyn);c.span=c.rr+(c.mv?hypot(c.mv.x||0,c.mv.z||0):0)+(c.roll||c.dyn?1e3:0);
    if(c.fn){let far=0;for(let g=-9;g<150;g+=.3){const p=pose(c,g);if(!p[6])far=max(far,abs(p[0]-c.x0),abs(p[2]-c.z0))}c.span=c.rr+far+(far?1.5:0)}
    const p=pose(c,0);[c.x,c.y,c.z,c.yaw]=p;if(c.fn){c.pitch=p[4];c.tilt=p[5];c.hid=p[6];c.r_=c.r}[c.px,c.py,c.pz,c.pyaw]=[c.x,c.y,c.z,c.yaw];turn(c);c.pR=c.R;return c});
  const lives=cs.filter(c=>c.live&&!c.dyn),q8=v=>Math.round(v/8),get=(M,x,z,ex)=>{const i=q8(x),j=q8(z),k=i*4096+j;let l=M.get(k);if(!l)M.set(k,l=cs.filter(c=>!c.off&&!c.ghost&&(c.span>900||abs(c.x0-i*8)<=c.span+ex&&abs(c.z0-j*8)<=c.span+ex)));return l};
  const W={cs,t:0,g:0,base,move(t,dt){W.t=t;const g=W.g=t-W.base;for(const c of lives){
      if(c.fn){/* where it was a moment ago is worked out again, so it does not matter how often this runs */const q=pose(c,g-dt);c.px=q[0];c.py=q[1];c.pz=q[2];c.pyaw=q[3];const p=pose(c,g),turns=p[3]!==q[3]||p[4]!==q[4]||p[5]!==q[5];if(turns){c.yaw=q[3];c.pitch=q[4];c.tilt=q[5];turn(c);c.pR=c.R}
        const old=c.ay!==p[3]||c.ap!==p[4]||c.at!==p[5];c.x=p[0];c.y=p[1];c.z=p[2];c.yaw=c.ay=p[3];c.pitch=c.ap=p[4];c.tilt=c.at=p[5];c.hid=p[6];if(p[7])c.r=p[7];if(turns||old){turn(c);if(!turns)c.pR=c.R}
        if(q[6]!==p[6]||abs(c.x-c.px)+abs(c.y-c.py)+abs(c.z-c.pz)>1+30*dt){c.px=c.x;c.py=c.y;c.pz=c.z;c.pyaw=c.yaw;c.pR=c.R}continue}
      [c.px,c.py,c.pz,c.pyaw]=pose(c,g-dt);[c.x,c.y,c.z,c.yaw]=pose(c,g);if(c.roll&&abs(c.z-c.pz)>1){c.px=c.x;c.py=c.y;c.pz=c.z}else if(c.spin){turn(c);c.pR=c.R}}},
    /* only the pieces around a spot, so forty people cost little. Broken doors drop out of the list */
    near(x,z){return get(B,x,z,5.2)},around(x,z){return get(F,x,z,24)},
    open(c){if(c.off)return false;c.off=true;B.clear();F.clear();return true}},B=new Map(),F=new Map();return W}
/* where a piece will be at another moment, for contestants who look ahead */
export function later(c,g,T={}){Object.assign(T,c);const p=pose(c,g);T.x=p[0];T.y=p[1];T.z=p[2];T.yaw=p[3];if(c.fn){T.pitch=p[4];T.tilt=p[5];T.hid=p[6];if(p[7])T.r=p[7]}turn(T);return T}
export const toLocal=(c,x,y,z)=>{const R=c.R;x-=c.x;y-=c.y;z-=c.z;return [x*R[0]+y*R[1]+z*R[2],x*R[3]+y*R[4]+z*R[5],x*R[6]+y*R[7]+z*R[8]]};
export const toWorld=(c,a,b,d)=>{const R=c.R;return [c.x+a*R[0]+b*R[3]+d*R[6],c.y+a*R[1]+b*R[4]+d*R[7],c.z+a*R[2]+b*R[5]+d*R[8]]};
const dirW=(c,a,b,d)=>{const R=c.R;return [a*R[0]+b*R[3]+d*R[6],a*R[1]+b*R[4]+d*R[7],a*R[2]+b*R[5]+d*R[8]]};
/* where a point riding on a piece was one step ago, as a movement */
function carry(c,x,y,z,dt=1/120){if(!c.live)return [0,0,0];
  if(c.fn){const l=toLocal(c,x,y,z),R=c.pR;return [x-(c.px+l[0]*R[0]+l[1]*R[3]+l[2]*R[6]),y-(c.py+l[0]*R[1]+l[1]*R[4]+l[2]*R[7]),z-(c.pz+l[0]*R[2]+l[1]*R[5]+l[2]*R[8])]}
  if(c.dyn)return [(c.vx||0)*dt,0,(c.vz||0)*dt];const da=angle(c.yaw-c.pyaw),rx=x-c.x,rz=z-c.z,ca=cos(-da),sa=sin(-da),qx=rx*ca+rz*sa,qz=-rx*sa+rz*ca;return [x-(c.px+qx),c.y-c.py,z-(c.pz+qz)]}
/* ball against piece: returns [nx,ny,nz,depth] or null */
export function touch(c,x,y,z,r){if(c.hid)return null;const dx=x-c.x,dy=y-c.y,dz=z-c.z,q=c.rr+r;if(dx*dx+dy*dy+dz*dz>q*q)return null;
  if(c.kind==="ball"){const l=hypot(dx,dy,dz)||1e-6;return l>=q?null:[dx/l,dy/l,dz/l,q-l]}
  let [a,b,d]=toLocal(c,x,y,z);let n,dep;const log=c.kind==="log";if(log){const q=a;a=b;b=q}
  if(c.kind==="poly"){const cb=clamp(b,-c.hy,c.hy);let m=-1e9,mn=null,near=1e9,np=null;for(const e of c.ed){const ux=a-e[0],uz=d-e[1],s=ux*e[3]-uz*e[2];if(s>m){m=s;mn=e}const k=clamp(ux*e[2]+uz*e[3],0,e[4]),qx=e[0]+e[2]*k,qz=e[1]+e[3]*k,l=hypot(a-qx,d-qz);if(l<near){near=l;np=[qx,qz]}}
    if(m<=0){const up=c.hy-abs(b);if(abs(b)>c.hy){const l=abs(b-cb);if(l>=r)return null;n=[0,b<0?-1:1,0];dep=r-l}else if(up<-m){n=[0,b<0?-1:1,0];dep=up+r}else{n=[mn[3],0,-mn[2]];dep=-m+r}}
    else{const ex=a-np[0],ey=b-cb,ez=d-np[1],l=hypot(ex,ey,ez);if(l>=r||l<1e-9)return null;n=[ex/l,ey/l,ez/l];dep=r-l}}
  else if(c.kind==="drum"||log){const h=hypot(a,d),cb=clamp(b,-c.hy,c.hy);
    if(h<=c.r&&abs(b)<=c.hy){const up=c.hy-abs(b),out=c.r-h;if(up<out||h<1e-6){n=[0,b<0?-1:1,0];dep=up+r}else{n=[a/h,0,d/h];dep=out+r}}
    else{const k=h>c.r?c.r/h:1,ex=a-a*k,ey=b-cb,ez=d-d*k,l=hypot(ex,ey,ez);if(l>=r)return null;n=[ex/l,ey/l,ez/l];dep=r-l}}
  else{const ca=clamp(a,-c.hx,c.hx),cb=clamp(b,-c.hy,c.hy),cd=clamp(d,-c.hz,c.hz),ex=a-ca,ey=b-cb,ez=d-cd,l=hypot(ex,ey,ez);
    if(l>=r)return null;
    if(l>1e-6){n=[ex/l,ey/l,ez/l];dep=r-l}
    else{const fx=c.hx-abs(a),fy=c.hy-abs(b),fz=c.hz-abs(d);if(fy<=fx&&fy<=fz){n=[0,b<0?-1:1,0];dep=fy+r}else if(fx<=fz){n=[a<0?-1:1,0,0];dep=fx+r}else{n=[0,0,d<0?-1:1];dep=fz+r}}}
  if(log)n=[n[1],n[0],n[2]];const w=dirW(c,n[0],n[1],n[2]);return [w[0],w[1],w[2],dep]}
/* ray against the world: returns {d,c,n} of the nearest hit */
export function ray(W,ox,oy,oz,dx,dy,dz,far,skip){let best=null;
  for(const c of W.around(ox,oz)){if(c.kind==="ball"||c.hid||skip&&skip(c))continue;const tx=c.x-ox,ty=c.y-oy,tz=c.z-oz,al=tx*dx+ty*dy+tz*dz;if(al<-c.rr||al>far+c.rr||tx*tx+ty*ty+tz*tz-al*al>c.rr*c.rr)continue;
    const o=toLocal(c,ox,oy,oz),R=c.R,v=[dx*R[0]+dy*R[1]+dz*R[2],dx*R[3]+dy*R[4]+dz*R[5],dx*R[6]+dy*R[7]+dz*R[8]];
    const log=c.kind==="log";if(log){let q=o[0];o[0]=o[1];o[1]=q;q=v[0];v[0]=v[1];v[1]=q}
    let t0=0,t1=best?best.d:far,n=null,ok=true;
    const slab=(p,u,h,ax)=>{if(abs(u)<1e-9){if(abs(p)>h)ok=false;return}let a=(-h-p)/u,b=(h-p)/u,s=-1;if(a>b){const q=a;a=b;b=q;s=1}if(a>t0){t0=a;n=[0,0,0];n[ax]=s}if(b<t1)t1=b;if(t0>t1)ok=false};
    slab(o[1],v[1],c.hy,1);
    if(ok)if(c.kind==="poly"){for(const e of c.ed){const D=(o[0]-e[0])*e[3]-(o[2]-e[1])*e[2],V=v[0]*e[3]-v[2]*e[2];if(abs(V)<1e-9){if(D>0){ok=false;break}continue}const t=-D/V;if(V<0){if(t>t0){t0=t;n=[e[3],0,-e[2]]}}else if(t<t1)t1=t;if(t0>t1){ok=false;break}}}
      else if(c.kind==="drum"||log){const A=v[0]*v[0]+v[2]*v[2],B=o[0]*v[0]+o[2]*v[2],C=o[0]*o[0]+o[2]*o[2]-c.r*c.r;
        if(A<1e-9){if(C>0)ok=false}else{const D=B*B-A*C;if(D<0)ok=false;else{const s=Math.sqrt(D),a=(-B-s)/A,b=(-B+s)/A;if(a>t0){t0=a;n=[(o[0]+v[0]*a)/c.r,0,(o[2]+v[2]*a)/c.r]}if(b<t1)t1=b;if(t0>t1)ok=false}}}
      else{slab(o[0],v[0],c.hx,0);if(ok)slab(o[2],v[2],c.hz,2)}
    if(ok&&n&&log)n=[n[1],n[0],n[2]];if(ok&&n)best={d:t0,c,n:dirW(c,n[0],n[1],n[2])}}
  return best}

/* states: 0 on your feet, 1 diving, 2 knocked over, 3 hanging from an edge, 4 climbing up */
export function makeBody(id,x,y,z,yaw=0){return {id,x,y,z,yaw,vx:0,vy:0,vz:0,st:0,tm:0,gnd:null,n:[0,1,0],l:null,air:0,buf:0,dcd:0,gcd:0,safe:0,free:0,grab:null,gt:0,by:null,byT:0,spin:0,ev:[],px:x,py:y,pz:z}}
export function place(b,x,y,z,yaw){Object.assign(b,{x,y,z,yaw,vx:0,vy:0,vz:0,st:0,tm:0,gnd:null,air:0,buf:0,grab:null,by:null,byT:0,safe:1.4,edge:null,px:x,py:y,pz:z});b.ev.push("spawn")}
export function knock(b,vx,vy,vz){if(b.st===2||b.safe>0)return false;b.st=2;b.tm=0;b.vx=vx;b.vy=vy;b.vz=vz;b.gnd=null;b.grab=null;b.edge=null;b.ev.push("hit");return true}
const free=(W,x,y,z,own)=>{for(const c of W.near(x,z)){if(c===own||c.hid)continue;for(const h of [.5,1.2])if(touch(c,x,y+h,z,.28))return false}return true};
function findEdge(b,W,ix,iz){for(const c of W.near(b.x,b.z)){if(!c.climb||c.pitch||c.hid)continue;const top=c.y+c.hy,up=top-b.y;if(up<.85||up>1.95)continue;
    const [lx,,lz]=toLocal(c,b.x,b.y,b.z),dx=abs(lx)-c.hx,dz=abs(lz)-c.hz;let n;
    if(dx>-.05&&dx<CFG.rad+.22&&dz<-.1)n=[lx<0?-1:1,0,0];else if(dz>-.05&&dz<CFG.rad+.22&&dx<-.1)n=[0,0,lz<0?-1:1];else continue;
    const w=dirW(c,n[0],0,n[2]);if(ix*w[0]+iz*w[2]>-.3)continue;
    const ex=n[0]?n[0]*(c.hx-.45):lx,ez=n[2]?n[2]*(c.hz-.45):lz,p=toWorld(c,ex,c.hy,ez);if(!free(W,p[0],p[1]+.05,p[2],c))continue;
    return {c,n,l:[n[0]?n[0]*(c.hx+CFG.rad):lx,c.hy-1.5,n[2]?n[2]*(c.hz+CFG.rad):lz],to:[ex,c.hy,ez]}}return null}
/* one small step. inp: {x,z wanted direction in the world 0..1, jump, dive (pressed just now), grab (held)}; mod: optional game modifiers */
export function step(b,inp,W,dt,mod){const C=CFG,m=mod||{};
  b.px=b.x;b.py=b.y;b.pz=b.z;if(b.gnd&&b.gnd.hid)b.gnd=null;for(const k of ["buf","dcd","gcd","safe","free","igT"])if(b[k]>0)b[k]-=dt;if(inp.jump)b.buf=C.buffer;b.tm+=dt;
  let ix=inp.x||0,iz=inp.z||0,il=hypot(ix,iz);if(il>1){ix/=il;iz/=il;il=1}
  /* hanging and climbing are guided, everything else is free movement */
  if(b.st===3||b.st===4){const e=b.edge,c=e.c;
    if(b.st===3){const p=toWorld(c,...e.l),w=dirW(c,e.n[0],0,e.n[2]);b.x=p[0];b.y=p[1];b.z=p[2];b.yaw=Math.atan2(-w[0],-w[2]);b.vx=b.vy=b.vz=0;const to=-(ix*w[0]+iz*w[2]);
      if(b.tm>.12&&(b.buf>0||to>.5&&b.tm>.22)){b.st=4;b.tm=0;b.buf=0;b.ev.push("climb")}
      else if(to<-.5&&b.tm>.2){b.st=0;b.edge=null;b.free=.45;b.vx=w[0]*2;b.vz=w[2]*2}}
    else{const k=min(1,b.tm/C.climbT),u=min(1,k*1.5),f=max(0,(k-.45)/.55),q=[0,1,2].map(i=>e.l[i]+(e.to[i]-e.l[i])*(i===1?u*(2-u):f)),p=toWorld(c,...q);b.x=p[0];b.y=p[1]+.02;b.z=p[2];if(k>=1){b.st=0;b.edge=null;b.free=.25;b.air=0}}
    return b}
  /* ride whatever we stand on */
  const g0=b.gnd;if(g0&&g0.live){const d=carry(g0,b.x,b.y,b.z,dt);b.x+=d[0];b.y+=d[1];b.z+=d[2];b.yaw+=angle(g0.yaw-g0.pyaw);b.cvx=d[0]/dt;b.cvy=d[1]/dt;b.cvz=d[2]/dt}else b.cvx=b.cvy=b.cvz=0;
  if(g0&&g0.sv){const v=g0.sv(g0,b.x,b.y,b.z,W.g);b.x+=v[0]*dt;b.y+=v[1]*dt;b.z+=v[2]*dt;b.cvx+=v[0];b.cvy+=v[1];b.cvz+=v[2]}
  /* wind, water and pulses move you along without taking your legs away */if(b.wx||b.wz){b.x+=b.wx*dt;b.z+=b.wz*dt;b.wx=b.wz=0}
  const slip=g0&&(g0.slip||m.slippery),speed=C.run*(m.speed||1)*(b.grab?.55:1)*(b.byT>0?.5:1)*(b.slow||1);
  if(b.st===0){
    if(slip){/* sliding: steer sideways, the slope does the rest */b.vx+=ix*13*dt;b.vz+=iz*13*dt}
    else{const a=(g0?(il>.05?C.accel:C.brake):C.accel*C.air*(il>.05?1:.45))*dt,k=1,tx=ix*speed,tz=iz*speed;
      if(k){const over=hypot(b.vx,b.vz),lim=over>speed&&!g0?a*.35:a,dx=tx-b.vx,dz=tz-b.vz,l=hypot(dx,dz);if(l>1e-6){const s=min(1,lim/l);b.vx+=dx*s;b.vz+=dz*s}}}
    if(il>.08){const want=Math.atan2(ix,iz);b.yaw+=angle(want-b.yaw)*min(1,dt*(g0?16:9))}
    if(b.buf>0&&b.air<C.coyote){b.buf=0;b.vy=C.jump*(b.byT>0?.8:1)+max(0,b.cvy);b.vx+=b.cvx;b.vz+=b.cvz;b.gnd=null;b.air=1;b.up=.12;b.ev.push("jump")}
    else if(inp.dive&&b.dcd<=0){const f=max(C.diveV,hypot(b.vx,b.vz)),s=il>.08?Math.atan2(ix,iz):b.yaw;b.yaw=s;b.vx=sin(s)*f+b.cvx;b.vz=cos(s)*f+b.cvz;b.vy=g0?C.diveUp:max(b.vy,1.6);b.st=1;b.tm=0;b.gnd=null;b.air=1;b.up=.1;b.dcd=C.diveCd;b.grab=null;b.ev.push("dive")}}
  else if(b.st===1){if(b.gnd){const f=max(0,1-(slip?.25:5.5)*dt);b.vx*=f;b.vz*=f;if(b.tm>.35&&(hypot(b.vx,b.vz)<3||b.tm>.75)){b.st=0;b.ev.push("up")}}else{b.vx+=ix*5*dt;b.vz+=iz*5*dt;if(b.tm>2.2)b.st=0}}
  else if(b.st===2){if(b.gnd){const f=max(0,1-(slip?.3:3.2)*dt);b.vx*=f;b.vz*=f}const lo=C.tumMin*(m.ragdoll||1),hi=C.tumMax*(m.ragdoll||1);if(b.gnd&&(b.tm>hi||b.tm>lo&&hypot(b.vx,b.vz)<2.6)||b.tm>2.4){b.st=0;b.safe=C.safe;b.ev.push("up")}}
  if(b.up>0)b.up-=dt;
  /* gravity, or stay glued to the ground when standing */
  const n=b.n,g=C.g*(m.gravity||1);
  if(b.gnd&&!slip&&b.st===0)b.vy=-(n[0]*b.vx+n[2]*b.vz)/n[1]-.6;else b.vy-=g*dt;
  const sp=hypot(b.vx,b.vy,b.vz);if(sp>C.maxV){const k=C.maxV/sp;b.vx*=k;b.vy*=k;b.vz*=k}
  if(slip){const h=hypot(b.vx,b.vz);if(h>C.slideV){b.vx*=C.slideV/h;b.vz*=C.slideV/h}}
  b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;
  /* push out of everything solid */
  if(!b.leaned)b.lean=0;b.leaned=0;const fall=b.vy;let gnd=null,gn=null;const low=b.st===1||b.st===2,hs=low?[C.rad]:[C.rad,.82,C.tall-C.rad];
  for(let pass=0;pass<3;pass++){let any=false;for(const c of W.near(b.x,b.z)){if(c.hid||b.igT>0&&b.ig===c)continue;for(const h of hs){const t=touch(c,b.x,b.y+h,b.z,C.rad);if(!t)continue;any=true;
      const [nx,ny,nz,dep]=t,cx=b.x-nx*C.rad,cy=b.y+h-ny*C.rad,cz=b.z-nz*C.rad;
      b.x+=nx*dep;b.y+=ny*dep;b.z+=nz*dep;const cv=c.live?carry(c,cx,cy,cz,dt).map(v=>v/dt):[0,0,0],push=cv[0]*nx+cv[1]*ny+cv[2]*nz,vn=b.vx*nx+b.vy*ny+b.vz*nz-push;
      if(c.bounce&&(ny>.6||b.y>c.y+c.hy-.4)&&vn<=.3){b.vy=c.bounce;b.gnd=gnd=null;b.up=.15;b.air=1;if(b.st===1)b.st=0;if(b.ev.at(-1)!=="bounce")b.ev.push("bounce");return after(b,W,ix,iz,dt)}
      /* doors: a real one bursts open, a false one throws you back */
      if(c.door&&abs(nx*c.R[6]+nz*c.R[8])>.7&&vn<-.2&&!c.off){if(!b.leaned){b.leaned=1;b.lean=(b.lean||0)+dt}if(c.real&&(vn<-1.6||b.lean>.12)){W.open(c);b.ev.push("door");b.broke=c.i;b.vx*=.82;b.vz*=.82;continue}
        if(!c.real&&(vn<-3.6||b.lean>.45)){b.lean=0;b.thud=c.i;if(b.st===1){if(knock(b,nx*5.5,3.6,nz*6))return after(b,W,ix,iz,dt)}else if(b.st===0){b.vx=b.vx*.3+nx*5.2;b.vz=b.vz*.3*abs(nx)+nz*5.2;b.vy=2.4;b.gnd=null;b.up=.1;b.air=1;b.ev.push("thud");return after(b,W,ix,iz,dt)}}}
      if(c.hit&&ny<-.5&&push>1.2){/* stamped from above: out you pop, flat as a pancake */const e=hypot(b.x-c.x,b.z-c.z)||1;b.ig=c;b.igT=.9;if(knock(b,(b.x-c.x)/e*6.5,3,(b.z-c.z)/e*6.5)){b.ev.push("flat");return after(b,W,ix,iz,dt)}continue}
      if(c.hit&&push>1.6&&ny<.75){const k=min(9,push*1.05+2.4)*(m.ragdoll?1.4:1)*(c.pow||1);if(knock(b,nx*k+cv[0]*.25,4.2,nz*k+cv[2]*.25))return after(b,W,ix,iz,dt)}
      if(vn<0){const e=b.st===2?.38:0,j=-(1+(vn<-2?e:0))*vn;b.vx+=nx*j;b.vy+=ny*j;b.vz+=nz*j}
      if(ny>.6&&!(b.up>0)&&(!gn||ny>gn[1])){gnd=c;gn=[nx,ny,nz]}}}
    if(!any)break}
  /* going downhill or over a small lip: keep the feet on the floor */
  if(!gnd&&g0&&b.st===0&&!(b.up>0)){const r=ray(W,b.x,b.y+.5,b.z,0,-1,0,.5+(slip?.12:.24),c=>c.bounce);if(r&&r.n[1]>.6){b.y+=.5-r.d+(C.rad/r.n[1]-C.rad);gnd=r.c;gn=r.n}}
  if(gnd){if(!b.gnd&&b.air>.12){if(fall<-15.5&&b.st!==2)knock(b,b.vx*.6,3,b.vz*.6);else if(b.st!==2)b.ev.push("land")}if(b.st!==2||b.vy<2.5){b.gnd=gnd;b.n=gn;b.air=0}else b.gnd=null}else{b.gnd=null;b.air+=dt}
  if(b.gnd&&!b.gnd.live&&!b.gnd.slip)b.ok=[b.x,b.y,b.z];
  return after(b,W,ix,iz,dt)}
function after(b,W,ix,iz){if(b.st<2&&!b.gnd&&b.free<=0&&b.vy<3.5&&hypot(ix,iz)>.2){const e=findEdge(b,W,ix,iz);if(e){b.st=3;b.tm=0;b.edge=e;b.gnd=null;b.vx=b.vy=b.vz=0;b.grab=null;b.ev.push("hang")}}return b}

/* people against people. me is the body this phone owns; o is anybody else ({id,x,y,z,vx,vz,st}) */
export function bump(me,o,dt){if(me.st===3||me.st===4||me.safe>1||abs(me.y-o.y)>1.35)return;const dx=me.x-o.x,dz=me.z-o.z,l=hypot(dx,dz),r=C2;if(l>=r)return;const a=l>1e-3?[dx/l,dz/l]:[1,0],p=(r-l)*.5;me.x+=a[0]*p;me.z+=a[1]*p;
  const rv=(o.vx-me.vx)*a[0]+(o.vz-me.vz)*a[1];if(rv>0){const k=o.st===1?.95:.45;me.vx+=a[0]*rv*k;me.vz+=a[1]*rv*k;if(o.st===1&&rv>5&&me.gnd&&!(me.up>0)){me.vy=3;me.gnd=null;me.up=.1;me.air=1}}}
const C2=CFG.rad*2;
/* hold somebody: at most one second, then a short rest, and nobody can be held again right away */
export function grabbing(me,want,others,dt){const C=CFG;
  if(me.grab){const o=others.find(q=>q.id===me.grab);me.gt+=dt;if(!want||!o||me.st||me.gt>C.grabMax||hypot(o.x-me.x,o.z-me.z)>2.1||abs(o.y-me.y)>1.4){me.grab=null;me.gcd=C.grabCd;me.ev.push("letgo")}}
  else if(want&&!me.st&&me.gcd<=0){let best=null,bd=C.grabR;for(const o of others){if(o.safe||o.st===2||abs(o.y-me.y)>1.2)continue;const dx=o.x-me.x,dz=o.z-me.z,d=hypot(dx,dz);if(d<bd&&(dx*sin(me.yaw)+dz*cos(me.yaw))/(d||1)>.35){bd=d;best=o}}if(best){me.grab=best.id;me.gt=0;me.ev.push("grab")}}}
/* the held person feels it on their own phone: slower, and pulled towards the hands */
export function heldBy(me,o,dt){if(o&&me.freeT>0)o=null;if(!o){if(me.byT>0){me.byT=0;me.by=null;me.freeT=CFG.grabSafe}if(me.freeT>0)me.freeT-=dt;return}
  if(me.st>2)return;me.by=o.id;me.byT+=dt;if(me.byT>CFG.grabMax+.15){me.byT=0;me.by=null;me.freeT=CFG.grabSafe;return}
  const dx=o.x-me.x,dz=o.z-me.z,d=hypot(dx,dz);if(d>.95){const k=min(16,(d-.95)*34)*dt;me.vx+=dx/d*k*2.4;me.vz+=dz/d*k*2.4}}
